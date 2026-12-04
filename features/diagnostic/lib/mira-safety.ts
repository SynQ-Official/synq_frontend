import type { MiraSafety } from "../types";

/**
 * Crisis Mode opens when a successful turn moves Mira into urgent safety. The engine keeps that mode for the rest of
 * the conversation, so only the transition counts: a turn that is urgent again does not reopen it. Session restore
 * never calls this (it does not go through a turn).
 */
export function opensCrisis(previous: MiraSafety["level"] | undefined, next: MiraSafety | null | undefined): boolean {
  return next?.level === "urgent" && previous !== "urgent";
}
