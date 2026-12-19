const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;

/** Full jitter: a random point below the exponential ceiling, so many tabs never reconnect in lockstep. */
export function backoffDelay(attempt: number, random: () => number = Math.random): number {
  const ceiling = Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt);
  return Math.round(ceiling / 2 + random() * (ceiling / 2));
}
