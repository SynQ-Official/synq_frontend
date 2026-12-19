import { io, type Socket } from "socket.io-client";
import { API_BASE_URL } from "@/lib/api/config";
import { ApiError } from "@/lib/api/errors";
import { backoffDelay } from "./backoff";

/**
 * The socket.io connection to the API (`/socket.io`, see synq_backend realtime.gateway.ts), as a loop.
 *
 * Every connection, including each retry, asks `fetchTicket` for a new single-use ticket (the `auth` callback runs on
 * every connect). Reconnects are ours, not socket.io's: a server-side disconnect (`session.expired`) is not retried by
 * the library, and we want one backoff for all cases.
 *
 * Resolves when `signal` aborts (the socket is closed and every listener removed) or when the session is gone
 * (the ticket was refused with 401 after a token renewal); `onGone` runs only in that second case.
 */

export type RealtimeEnvelope = { type: string; id: number; data: unknown };

export type RealtimeHooks = {
  /** Sent with each connection so the server replays what was missed while the socket was down. */
  lastEventId: () => number | undefined;
  onEvent: (envelope: RealtimeEnvelope) => void;
  onReady: () => void;
  /** The connection was lost; a retry is scheduled. */
  onDown: () => void;
  /** The session is gone: the loop has stopped for good. */
  onGone: () => void;
};

/** The `ticket` of a `POST /realtime/ticket` answer; anything else is an answer this app cannot use. */
export function ticketFrom(payload: unknown): string {
  const ticket = (payload as { ticket?: unknown } | null)?.ticket;
  if (typeof ticket !== "string" || !ticket) throw new ApiError("The SynQ API sent an answer this app cannot read.", 0);
  return ticket;
}

export function runRealtimeSocket(signal: AbortSignal, fetchTicket: () => Promise<string>, hooks: RealtimeHooks): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  let attempt = 0;
  let ticketError: unknown = null;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let finished = false;
  let resolveDone!: () => void;
  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });

  const socket: Socket = io(API_BASE_URL, {
    path: "/socket.io",
    autoConnect: false,
    reconnection: false,
    auth: (cb) => {
      ticketError = null;
      fetchTicket().then(
        (ticket) => cb({ ticket, lastEventId: hooks.lastEventId() }),
        (error: unknown) => {
          ticketError = error;
          cb({ ticket: "" }); // refused on purpose: the server answers `unauthorized`
        },
      );
    },
  });

  const stop = (gone: boolean) => {
    if (finished) return;
    finished = true;
    clearTimeout(retry);
    signal.removeEventListener("abort", onAbort);
    socket.removeAllListeners();
    socket.disconnect();
    if (gone) hooks.onGone();
    resolveDone();
  };
  const onAbort = () => stop(false);
  signal.addEventListener("abort", onAbort, { once: true });

  const scheduleRetry = () => {
    if (finished || retry) return;
    if (ticketError instanceof ApiError && ticketError.status === 401) return stop(true);
    retry = setTimeout(() => {
      retry = undefined;
      socket.connect();
    }, backoffDelay(attempt++));
  };

  socket.on("ready", () => {
    attempt = 0;
    hooks.onReady();
  });
  socket.on("event", (raw: unknown) => {
    const envelope = raw as Partial<RealtimeEnvelope> | null;
    if (envelope && typeof envelope.type === "string" && typeof envelope.id === "number") {
      hooks.onEvent({ type: envelope.type, id: envelope.id, data: envelope.data });
    }
  });
  // `session.expired` needs no handling: the server drops the socket right after it, and the retry takes a fresh ticket.
  const lost = () => {
    if (finished) return;
    hooks.onDown();
    scheduleRetry();
  };
  socket.on("disconnect", lost);
  socket.on("connect_error", lost);

  socket.connect();
  return done;
}
