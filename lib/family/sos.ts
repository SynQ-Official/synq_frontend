import { ApiError } from "@/lib/api/errors";
import { familyApi, type SosKit } from "./api";
import { clinicianFollows, hasOpenSpace } from "./logic";

/**
 * What SOS mode needs without a network: the children's kits (cached in a calm moment) and a queue of openings to send.
 * It holds phone numbers and a child's first name, so it is wiped when the parent session ends.
 */
const KITS = "synq.family.sos.kits";
const QUEUE = "synq.family.sos.queue";

export interface SosEvent { id: string; childId: string; openedAt: string; date: string; closedAt?: string; sent?: boolean }

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage refused (private window, quota): SOS still works from the network and the built-in numbers.
  }
}

export const cachedKits = (): SosKit[] => read<SosKit[]>(KITS, []);
export function cacheKit(kit: SosKit) {
  write(KITS, [...cachedKits().filter((k) => k.childId !== kit.childId), kit]);
}
export function clearSosCache() {
  try {
    window.localStorage.removeItem(KITS);
    window.localStorage.removeItem(QUEUE);
  } catch {
    // nothing stored
  }
}

/** Refreshes every open space's kit. A failure keeps the previous copy; a child no longer open is dropped. */
export async function refreshKits(): Promise<SosKit[]> {
  try {
    const open = (await familyApi.children()).data.filter((c) => hasOpenSpace(c));
    write(KITS, cachedKits().filter((k) => open.some((c) => c.childId === k.childId)));
    await Promise.all(open.map((c) => familyApi.sosKit(c.childId).then((r) => cacheKit({ ...r.data, autonomous: !clinicianFollows(c.status) })).catch(() => undefined)));
  } catch {
    // offline: keep what is cached
  }
  return cachedKits();
}

const queue = (): SosEvent[] => read<SosEvent[]>(QUEUE, []);
const find = (id: string) => queue().find((e) => e.id === id);
const put = (event: SosEvent) => write(QUEUE, [...queue().filter((e) => e.id !== event.id), event]);
const drop = (id: string) => write(QUEUE, queue().filter((e) => e.id !== id));

let chain: Promise<void> = Promise.resolve();

/** Sends what is queued, one flush at a time. A refusal that can never succeed is dropped; an outage is retried later. */
export function flushSos(): Promise<void> {
  chain = chain.then(async () => {
    for (const { id } of queue()) {
      const event = find(id);
      if (!event) continue;
      try {
        if (!event.sent) {
          await familyApi.sosOpen(event.childId, { id: event.id, openedAt: event.openedAt, date: event.date });
          put({ ...(find(id) ?? event), sent: true });
        }
        const latest = find(id);
        if (latest?.closedAt) {
          await familyApi.sosClose(latest.childId, latest.id, latest.closedAt);
          drop(id);
        }
      } catch (error) {
        if (error instanceof ApiError && [400, 403, 404].includes(error.status)) drop(id);
      }
    }
  });
  return chain;
}

/** Records the opening locally first, then sends it in the background: the screen never waits for the network. */
export function recordSosOpen(childId: string, openedAt: Date, date: string): string {
  const id = crypto.randomUUID();
  put({ id, childId, openedAt: openedAt.toISOString(), date });
  void flushSos();
  return id;
}

export function recordSosClose(id: string, closedAt = new Date()) {
  const event = find(id);
  if (event) put({ ...event, closedAt: closedAt.toISOString() });
  void flushSos();
}
