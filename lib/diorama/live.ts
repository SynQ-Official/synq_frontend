import type { Object3D } from "three";

/** Per-frame animation: `time` in seconds, `night` from 0 (day) to 1. */
export type Tick = (time: number, night: number) => void;

export function onTick(object: Object3D, tick: Tick) {
  // Held outside userData so the GLB export never sees functions.
  ticks.set(object, tick);
}

const ticks = new WeakMap<Object3D, Tick>();

export function collectTicks(root: Object3D) {
  const found: Tick[] = [];
  root.traverse((o) => {
    const tick = ticks.get(o);
    if (tick) found.push(tick);
  });
  return found;
}
