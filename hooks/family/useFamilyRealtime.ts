"use client";

import { useEffect } from "react";
import { familyRequest } from "@/lib/family/session";
import { runRealtimeSocket, ticketFrom } from "@/lib/realtime/socket-loop";

/**
 * The parent's live connection (socket.io, with the parent's own token). It is held while the parent is signed in,
 * so the server knows they are here. No event is acted on yet: the parent screens keep their own loading and no
 * refetch mechanism reads the socket. Stops on sign-out (`enabled` false) or unmount.
 */
export function useFamilyRealtime(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const idle = () => undefined;
    void runRealtimeSocket(controller.signal, () => familyRequest<unknown>("POST", "/realtime/ticket", {}).then(ticketFrom), {
      lastEventId: () => undefined,
      onEvent: idle,
      onReady: idle,
      onDown: idle,
      onGone: idle,
    });
    return () => controller.abort();
  }, [enabled]);
}
