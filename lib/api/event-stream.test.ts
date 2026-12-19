import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "./errors";
import { FALLBACK_AFTER_MS, runEventStream, type LiveEvent, type StreamState } from "./event-stream";

type Listener = (...args: unknown[]) => void;
type AuthOpts = { auth: (cb: (payload: unknown) => void) => void };

const h = vi.hoisted(() => {
  class FakeSocket {
    listeners = new Map<string, Listener[]>();
    authPayloads: unknown[] = [];
    connects = 0;
    disconnects = 0;
    constructor(public opts: AuthOpts) {}
    connect() {
      this.connects += 1;
      this.opts.auth((payload) => this.authPayloads.push(payload));
    }
    disconnect() {
      this.disconnects += 1;
    }
    removeAllListeners() {
      this.listeners.clear();
    }
    on(name: string, fn: Listener) {
      this.listeners.set(name, [...(this.listeners.get(name) ?? []), fn]);
      return this;
    }
    emit(name: string, ...args: unknown[]) {
      for (const fn of [...(this.listeners.get(name) ?? [])]) fn(...args);
    }
  }
  return { FakeSocket, sockets: [] as FakeSocket[] };
});

vi.mock("socket.io-client", () => ({
  io: (_url: string, opts: AuthOpts) => {
    const socket = new h.FakeSocket(opts);
    h.sockets.push(socket);
    return socket;
  },
}));

// The SSE fallback: the mock records its options and stays open until its signal aborts.
vi.mock("@microsoft/fetch-event-source", () => ({
  EventStreamContentType: "text/event-stream",
  fetchEventSource: vi.fn((_url: string, options: { signal: AbortSignal }) => new Promise<void>((resolve) => {
    options.signal.addEventListener("abort", () => resolve());
  })),
}));

vi.mock("./client", () => ({ api: { post: vi.fn() }, refreshSession: vi.fn(async () => false) }));
vi.mock("./tokens", () => ({ getAccessToken: () => "access-token" }));

import { fetchEventSource } from "@microsoft/fetch-event-source";
import { api } from "./client";

const sse = vi.mocked(fetchEventSource);
const post = vi.mocked(api.post);
const socket = () => h.sockets[h.sockets.length - 1];

function handlers() {
  const events: LiveEvent[] = [];
  const states: StreamState[] = [];
  return {
    events,
    states,
    handlers: { onEvent: (event: LiveEvent) => events.push(event), onState: (state: StreamState) => states.push(state) },
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(1); // backoff ceiling exactly, so the timings below are exact
  vi.stubGlobal("window", { addEventListener: () => undefined, removeEventListener: () => undefined });
  vi.stubGlobal("navigator", { onLine: true });
  h.sockets.length = 0;
  sse.mockClear();
  post.mockReset();
  post.mockResolvedValue({ ticket: "ticket-1" });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("patient live events: socket first, SSE fallback", () => {
  it("starts the SSE fallback only after 10 s without ready", async () => {
    const ac = new AbortController();
    const run = runEventStream(ac.signal, handlers().handlers);
    expect(FALLBACK_AFTER_MS).toBe(10_000);
    await vi.advanceTimersByTimeAsync(FALLBACK_AFTER_MS - 1);
    expect(sse).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(sse).toHaveBeenCalledTimes(1);
    ac.abort();
    await run;
  });

  it("asks for a new ticket on every connection and sends it with the last event id", async () => {
    const ac = new AbortController();
    const { handlers: h2, events } = handlers();
    const run = runEventStream(ac.signal, h2);
    await vi.advanceTimersByTimeAsync(0);
    expect(post).toHaveBeenCalledWith("/realtime/ticket");
    expect(socket().authPayloads).toEqual([{ ticket: "ticket-1", lastEventId: undefined }]);
    socket().emit("ready");
    socket().emit("event", { type: "notification", id: 7, ts: "", data: { x: 1 } });
    expect(events).toEqual([{ type: "notification", id: 7, data: { x: 1 } }]);
    socket().emit("disconnect", "transport close");
    await vi.advanceTimersByTimeAsync(1_000);
    expect(socket().authPayloads[1]).toEqual({ ticket: "ticket-1", lastEventId: 7 });
    ac.abort();
    await run;
  });

  it("stops the fallback as soon as the socket is ready", async () => {
    const ac = new AbortController();
    const { handlers: h2, states } = handlers();
    const run = runEventStream(ac.signal, h2);
    await vi.advanceTimersByTimeAsync(FALLBACK_AFTER_MS);
    const sseSignal = sse.mock.calls[0][1].signal as AbortSignal;
    expect(sseSignal.aborted).toBe(false);
    socket().emit("ready");
    expect(sseSignal.aborted).toBe(true);
    expect(states.at(-1)).toBe("open");
    ac.abort();
    await run;
  });

  it("does not start the fallback when the socket recovers within 10 s", async () => {
    const ac = new AbortController();
    const run = runEventStream(ac.signal, handlers().handlers);
    socket().emit("ready");
    socket().emit("disconnect", "transport close");
    await vi.advanceTimersByTimeAsync(1_000);
    socket().emit("ready");
    await vi.advanceTimersByTimeAsync(FALLBACK_AFTER_MS * 2);
    expect(sse).not.toHaveBeenCalled();
    ac.abort();
    await run;
  });

  it("abort closes the socket, stops the fallback and leaves no timer behind", async () => {
    const ac = new AbortController();
    const run = runEventStream(ac.signal, handlers().handlers);
    await vi.advanceTimersByTimeAsync(FALLBACK_AFTER_MS);
    const sseSignal = sse.mock.calls[0][1].signal as AbortSignal;
    ac.abort();
    await run;
    expect(socket().disconnects).toBeGreaterThan(0);
    expect(socket().listeners.size).toBe(0);
    expect(sseSignal.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("delivers each event id once, whichever transport brings it", async () => {
    const ac = new AbortController();
    const { handlers: h2, events } = handlers();
    const run = runEventStream(ac.signal, h2);
    await vi.advanceTimersByTimeAsync(FALLBACK_AFTER_MS);
    const envelope = { id: 5, type: "notification", ts: "", data: { a: 1 } };
    socket().emit("event", envelope);
    socket().emit("event", envelope);
    const sseOptions = sse.mock.calls[0][1] as unknown as { onmessage: (m: { event: string; id: string; data: string }) => void };
    sseOptions.onmessage({ event: "notification", id: "5", data: JSON.stringify(envelope) });
    expect(events).toEqual([{ type: "notification", id: 5, data: { a: 1 } }]);
    ac.abort();
    await run;
  });

  it("reconnects after a server disconnect with a fresh ticket, after a backoff", async () => {
    const ac = new AbortController();
    const { handlers: h2, states } = handlers();
    const run = runEventStream(ac.signal, h2);
    socket().emit("ready");
    socket().emit("disconnect", "io server disconnect");
    expect(states.at(-1)).toBe("reconnecting");
    expect(socket().connects).toBe(1);
    await vi.advanceTimersByTimeAsync(999);
    expect(socket().connects).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(socket().connects).toBe(2);
    expect(post).toHaveBeenCalledTimes(2);
    ac.abort();
    await run;
  });

  it("stops for good when the session is gone, without retrying", async () => {
    post.mockRejectedValue(new ApiError("expired", 401));
    const ac = new AbortController();
    const run = runEventStream(ac.signal, handlers().handlers);
    await vi.advanceTimersByTimeAsync(0);
    socket().emit("connect_error", new Error("unauthorized"));
    await run;
    await vi.advanceTimersByTimeAsync(120_000);
    expect(socket().connects).toBe(1);
    expect(sse).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
