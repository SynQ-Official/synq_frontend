"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

/**
 * The material of the hero's landscape, thin translucent sheets that fold over each other, given one form per section:
 * - `stream`: loose sheets gather into a single gold thread, from the start edge to the end edge;
 * - `steps`: a relief with three treads, each higher than the last;
 * - `ring`: sheets turning around a centre left free for words;
 * - `tide`: swells that add up until they are the ground below, in the canvas's own text colour.
 * The condition pages add one form each, and `crests` under the three tools they list:
 * - `leaps` (ADHD): loose strands everywhere, and one gold thread that leaps from one to another;
 * - `waves` (bipolar disorder): highs and lows on either side of the usual range, in gold;
 * - `echoes` (psychosis): sheets that part and come back together around a gold thread that holds. It comes to rest.
 * The pages of the assistants, of privacy and of support each have theirs:
 * - `voices` (Mira): a question and its answer, in gold, that swell in turn;
 * - `days` (Lumina): one fold a day, the last one in gold, at the height `level` gives it;
 * - `chosen` (clinicians): many strands set out, only the gold ones, the shared ones, arrive;
 * - `shelter` (privacy): domes over a gold core;
 * - `reply` (support): a message that leaves, turns round and comes back;
 * - `door` (sign-in and sign-up): two curtains on a gold light, as far apart as `level` says.
 */
export type VeilForm = "stream" | "steps" | "ring" | "tide" | "leaps" | "waves" | "echoes" | "crests" | "voices" | "days" | "chosen" | "shelter" | "reply" | "door";

type Edge = (u: number, sheet: number, side: -1 | 1) => [x: number, y: number];
type Scene = { width: number; height: number; time: number; grow: number; level: number };

const TAU = Math.PI * 2;
const SHEETS: Record<VeilForm, number> = { stream: 30, steps: 30, ring: 26, tide: 18, leaps: 32, waves: 32, echoes: 31, crests: 28, voices: 34, days: 30, chosen: 34, shelter: 34, reply: 28, door: 40 };
/** The last sheets of these forms are the gold ones. */
const GOLD: Partial<Record<VeilForm, number>> = { leaps: 5, waves: 6, echoes: 4, voices: 11, days: 1, chosen: 6, shelter: 4, reply: 3, door: 8 };
/** Sheets on a light ground, then on the deep one. */
const TONES = {
  light: { cool: "91 144 145", warm: "198 160 79", fill: 0.085, line: 0.3 },
  dark: { cool: "134 186 188", warm: "218 191 128", fill: 0.075, line: 0.34 },
} as const;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** Slow folds plus a little grain, so an edge reads as torn paper rather than as a sine. */
const fold = (x: number, sheet: number, time: number) =>
  Math.sin(x * 1.7 + sheet * 0.91 + time) * 0.5 + Math.sin(x * 3.9 - sheet * 1.37 - time * 0.7) * 0.28 + Math.sin(x * 9.3 + sheet * 2.3 + time * 0.5) * 0.1 + Math.sin(x * 23 + sheet * 5.1) * 0.035;

/** Height of the treads, as shares of the canvas. `HowSection` sets its words on the same numbers. */
export const TREADS = [0.2, 0.38, 0.56] as const;

/** Where the gold thread leaves a strand, and the height it lands on. */
const LEAPS = [[0.15, 0.24], [0.31, 0.76], [0.44, 0.44], [0.62, 0.8], [0.83, 0.3]] as const;

function edges(form: VeilForm, count: number, { width, height, time, grow, level }: Scene): Edge {
  if (form === "stream")
    return (u, sheet, side) => {
      const spread = height * (0.33 * (1 - smooth(0.02, 0.8, u)) ** 1.25 + 0.006);
      const place = (sheet / (count - 1)) * 2 - 1;
      const day = Math.sin(u * TAU * 2.6 - time * 1.4) * height * 0.11 * smooth(0.22, 0.5, u) * (1 - smooth(0.66, 0.92, u));
      const x = u * 8;
      const thickness = spread * 0.24 * Math.sin(u * 7 + sheet * 1.9 + time) + 0.5;
      return [u * width, height * 0.5 + day + (place * 0.72 + fold(x, sheet, time) * 0.5) * spread + side * thickness];
    };
  if (form === "steps")
    return (u, sheet, side) => {
      const level = TREADS[0] + (TREADS[1] - TREADS[0]) * smooth(0.3, 0.4, u) + (TREADS[2] - TREADS[1]) * smooth(0.63, 0.73, u);
      const depth = sheet / (count - 1);
      const top = height * (1 - level * grow * (1 - depth * 0.92));
      const loose = height * (0.012 + depth * 0.06);
      const thickness = height * 0.035 * Math.sin(u * 9 + sheet * 1.7 + time) + 1;
      return [u * width, top + fold(u * 9, sheet, time) * loose + side * thickness];
    };
  if (form === "ring") {
    const wide = width >= 768;
    const rx = wide ? Math.min(width * 0.43, 760) : width * 0.62;
    const ry = height * (wide ? 0.4 : 0.42);
    return (u, sheet, side) => {
      const angle = u * TAU;
      // Whole numbers of folds only: the sheet must meet itself.
      const ripple = Math.sin(angle * 2 + sheet * 0.8 + time) * 0.05 + Math.sin(angle * 3 - sheet * 1.3 - time * 0.8) * 0.035 + Math.sin(angle * 7 + sheet * 2.1 + time * 0.6) * 0.01 + Math.sin(angle * 19 + sheet * 4.7) * 0.003;
      const thickness = 0.022 * Math.sin(angle * 2 + sheet * 1.7 + time);
      const radius = (1 + ripple + (sheet / count - 0.5) * 0.1 + side * thickness) * (1.25 - 0.25 * grow);
      return [width / 2 + Math.cos(angle) * rx * radius, height / 2 + Math.sin(angle) * ry * radius];
    };
  }
  const cool = count - (GOLD[form] ?? 0);
  // The same folds on a narrow screen would be crumpled: half as many there.
  const folds = width < 768 ? 0.5 : 1;
  if (form === "leaps")
    return (u, sheet, side) => {
      if (sheet >= cool) {
        let level = 0.56;
        LEAPS.forEach(([at, to], index) => {
          const start = at + Math.sin(time * 0.9 + index * 2) * 0.02;
          level += (to - (index ? LEAPS[index - 1][1] : 0.56)) * smooth(start - 0.05, start + 0.05, u);
        });
        // Loose on a strand, tight while it leaps: the threads fan out a little, then gather.
        const near = sheet - cool - 2;
        return [u * width, height * (level + near * (0.008 + 0.012 * Math.sin(u * 9 + time) ** 2) + fold(u * 11 * folds, near * 0.5, time) * 0.085) + side * (1 + height * 0.012 * Math.sin(u * 11 + near + time))];
      }
      const place = sheet / (cool - 1);
      const thickness = height * 0.04 * Math.sin(u * 6 + sheet * 1.9 + time) + 0.5;
      return [u * width, height * (0.18 + place * 0.64 + fold(u * 7 * folds, sheet * 2.6, time) * 0.15) + side * thickness];
    };
  if (form === "waves")
    return (u, sheet, side) => {
      if (sheet >= cool) return [u * width, height * (0.5 + (sheet - cool - 2.5) * 0.016 + fold(u * 5, sheet, time) * 0.012) + side * height * 0.008];
      const depth = sheet / (cool - 1);
      // Steadier stretches between the episodes.
      const reach = 0.1 + 0.3 * Math.abs(Math.sin(u * TAU * 0.75 + 0.35));
      const wave = -Math.sin(u * TAU * (width < 768 ? 1.25 : 2) + 0.2 - time * 0.5) * reach * grow * (0.2 + depth * 0.8);
      const thickness = height * 0.03 * Math.sin(u * 8 + sheet * 1.7 + time) + 0.5;
      return [u * width, height * (0.5 + wave + fold(u * 8 * folds, sheet, time) * 0.05) + side * thickness];
    };
  if (form === "echoes")
    return (u, sheet, side) => {
      const apart = smooth(0.1, 0.42, u) * (1 - smooth(0.66, 0.95, u)) * grow;
      const ground = 0.5 + Math.sin(u * TAU * 0.8 + 0.5) * 0.05;
      if (sheet >= cool) return [u * width, height * (ground + (sheet - cool - 1.5) * 0.008 + fold(u * 4, sheet * 0.5, time) * 0.014) + side * height * 0.005];
      const family = (sheet % 3) - 1;
      const away = family * 0.3 + Math.sin(u * TAU * 1.3 + family * 2.2 + time * 0.6) * 0.06;
      const thickness = height * 0.02 * Math.sin(u * 7 + sheet * 1.9 + time) + 0.5;
      return [u * width, height * (ground + away * apart + fold(u * 7 * folds, sheet, time) * (0.035 + 0.06 * apart)) + side * thickness];
    };
  if (form === "voices")
    return (u, sheet, side) => {
      const answer = sheet >= cool;
      const [place, turn] = answer ? [((sheet - cool) / (count - cool - 1)) * 2 - 1, 1] : [(sheet / (cool - 1)) * 2 - 1, -1];
      const beat = Math.sin(u * TAU * (width < 768 ? 1 : 2) - time * 0.6) * turn;
      const spread = (0.025 + 0.2 * smooth(-0.15, 1, beat)) * grow;
      const centre = 0.5 - beat * 0.15 * grow;
      const thickness = height * 0.02 * Math.sin(u * 8 + sheet * 1.9 + time) + 0.5;
      return [u * width, height * (centre + (place * 0.85 + fold(u * 9 * folds, sheet, time) * 0.6) * spread) + side * thickness];
    };
  if (form === "days")
    return (u, sheet, side) => {
      const narrow = width < 768;
      const at = sheet / (count - 1);
      const today = sheet >= cool;
      // The days add up from the start edge to today; their tops settle into the usual range, where `level` is 0.5.
      const usual = 0.2 + 0.36 * smooth(0, 0.7, at) + Math.sin(sheet * 2.4) * 0.05 + Math.sin(sheet * 5.3 + time) * 0.025;
      const top = (today ? 0.24 + level * 0.64 : usual) * smooth(at * 0.6, at * 0.6 + 0.4, grow);
      const x = -0.02 + at * 0.86 + (u - 0.5) * (narrow ? 0.46 : 0.26) * (0.8 + 0.4 * Math.abs(Math.sin(sheet * 1.7)));
      const bell = Math.sin(u ** (1 + Math.sin(sheet * 3.1) * 0.22) * Math.PI) ** 2.2;
      const grain = fold(u * 7, sheet, time) * 0.05 * bell;
      return [x * width, side === 1 ? height + 2 : height * (1 - top * bell - grain) + 1];
    };
  if (form === "chosen")
    return (u, sheet, side) => {
      const shared = sheet >= cool;
      const place = shared ? (sheet - cool) / (count - cool - 1) : sheet / (cool - 1);
      const from = shared ? 0.24 + place * 0.4 : 0.1 + place * 0.62;
      const loose = fold(u * 8 * folds, sheet, time) * 0.1;
      const thickness = height * 0.018 * Math.sin(u * 8 + sheet * 1.9 + time) + 0.5;
      // What was not shared falls before it arrives; the rest comes in order.
      const turn = 0.34 + 0.14 * Math.abs(Math.sin(sheet * 1.9));
      const y = shared ? from + (0.4 + (place - 0.5) * 0.16 - from) * smooth(0.3, 0.72, u) + loose * (1 - 0.85 * smooth(0.3, 0.75, u)) : from + loose + 1.3 * smooth(turn, turn + 0.34, u) ** 1.5;
      return [u * width, height * y + side * (shared ? 1.5 + thickness * 0.5 * (1 - u) : thickness)];
    };
  if (form === "shelter")
    return (u, sheet, side) => {
      const angle = Math.PI * (1 - u);
      const core = sheet >= cool;
      const size = core ? 0.15 + (sheet - cool) * 0.016 : 0.4 + 0.6 * (sheet / (cool - 1));
      const ripple = fold(u * 6 * folds, sheet, time) * 0.06 * (core ? 0.5 : 1);
      const radius = (size + ripple * size + side * (core ? 0.008 : 0.03) * Math.sin(u * 5 + sheet * 1.7 + time)) * (0.7 + 0.3 * grow);
      return [width / 2 + Math.cos(angle) * Math.min(width * (width < 768 ? 0.6 : 0.47), 860) * radius, height * 1.01 - Math.sin(angle) * height * 0.9 * radius];
    };
  if (form === "reply")
    return (u, sheet, side) => {
      const angle = u * Math.PI;
      const gold = sheet >= cool;
      const place = gold ? (sheet - cool - 1) * 0.08 : (sheet / (cool - 1)) * 2 - 1;
      // Tight when it leaves, wide and generous when it comes back.
      const radius = 1 + (place * 0.2 + fold(u * 7 * folds, sheet, time) * 0.16) * (0.25 + 0.75 * smooth(0.1, 0.7, u)) + side * 0.012 * (gold ? 0.4 : 1 + Math.sin(u * 8 + sheet * 1.7 + time));
      return [width * -0.01 + Math.sin(angle) * width * 0.84 * radius, height * (0.48 - Math.cos(angle) * 0.3 * radius)];
    };
  if (form === "door")
    return (u, sheet, side) => {
      const apart = (0.05 + 0.27 * level) * (0.2 + 0.8 * grow) * (0.5 + 0.7 * smooth(0, 1, u));
      const thin = width * 0.034 * Math.sin(u * 5 + sheet * 1.9 + time);
      if (sheet >= cool) {
        const place = ((sheet - cool) / (count - cool - 1)) * 2 - 1;
        return [width * (0.5 + place * apart * 0.72 + fold(u * 4, sheet, time) * 0.02) + side * (1 + thin * 0.12), u * height];
      }
      const hand = sheet % 2 ? 1 : -1;
      const place = Math.floor(sheet / 2) / (cool / 2 - 1);
      return [width * (0.5 + hand * (apart + place * (0.54 - apart)) + fold(u * 5, sheet, time) * 0.035) + side * thin, u * height];
    };
  if (form === "crests")
    return (u, sheet, side) => {
      const depth = sheet / (count - 1);
      const crest = 0.5 - 0.5 * Math.cos(u * TAU * (width < 768 ? 1 : 3));
      const top = 1 - (0.36 + 0.42 * crest) * grow * (1 - depth * 0.92);
      const thickness = height * 0.035 * Math.sin(u * 9 + sheet * 1.7 + time) + 1;
      return [u * width, height * (top + fold(u * 9 * folds, sheet, time) * (0.02 + depth * 0.06)) + side * thickness];
    };
  return (u, sheet, side) => {
    if (side === 1) return [u * width, height];
    const depth = sheet / (count - 1);
    const swell = Math.sin(u * TAU * 0.8 + 0.4 + sheet * 0.22 + time * 0.5) * 0.13 * (1 - depth * 0.75);
    return [u * width, height * (0.24 + (1 - grow) * 0.25 + depth * 0.62 + swell + fold(u * (width < 768 ? 4 : 8), sheet, time) * 0.07)];
  };
}

function paint(context: CanvasRenderingContext2D, form: VeilForm, tone: keyof typeof TONES, scene: Scene) {
  const { width, height, grow } = scene;
  const { cool, warm, fill, line } = TONES[tone];
  const count = SHEETS[form];
  const points = width < 768 ? 90 : form === "ring" ? 220 : 170;
  const edge = edges(form, count, scene);

  // Teal everywhere, gold only where the light falls: the thread's end, the highest tread, the top of the ring, the crests.
  const light = (alpha: number) => {
    if (GOLD[form]) return `rgb(${cool} / ${alpha})`;
    const gradient = form === "stream" || form === "steps" ? context.createLinearGradient(0, 0, width, 0) : context.createLinearGradient(0, 0, 0, height);
    const stops: [number, string][] = form === "ring" ? [[0.02, warm], [0.4, cool], [1, cool]] : form === "crests" ? [[0.2, warm], [0.52, cool], [1, cool]] : [[0, cool], [form === "stream" ? 0.5 : 0.62, cool], [form === "stream" ? 0.8 : 0.9, warm], [1, warm]];
    stops.forEach(([at, colour]) => gradient.addColorStop(at, `rgb(${colour} / ${alpha})`));
    return gradient;
  };
  const ink = getComputedStyle(context.canvas).color;
  const body = light(fill * (form === "ring" ? grow : 1));
  const hairline = light(line * (form === "ring" ? grow : 1));

  context.clearRect(0, 0, width, height);
  context.save();
  if (form === "stream" || (GOLD[form] && form !== "door")) {
    context.beginPath();
    context.rect(0, 0, width * grow, height);
    context.clip();
  }
  context.lineWidth = 0.75;
  for (let sheet = 0; sheet < count; sheet++) {
    const upper = new Path2D();
    const whole = new Path2D();
    for (let i = 0; i <= points; i++) {
      const [x, y] = edge(i / points, sheet, -1);
      if (i) {
        upper.lineTo(x, y);
        whole.lineTo(x, y);
      } else {
        upper.moveTo(x, y);
        whole.moveTo(x, y);
      }
    }
    for (let i = points; i >= 0; i--) whole.lineTo(...edge(i / points, sheet, 1));
    whole.closePath();
    if (form === "tide") {
      // The deeper the swell, the more it covers: the last ones are the ground itself.
      const depth = sheet / (count - 1);
      context.globalAlpha = 0.07 + 0.75 * depth ** 2.5;
      context.fillStyle = `rgb(${cool})`;
      context.fillStyle = `color-mix(in srgb, ${ink} ${Math.round(Math.min(1, depth * 1.5) * 100)}%, rgb(${cool}))`;
      context.fill(whole);
      context.globalAlpha = 1;
      context.strokeStyle = `rgb(${cool} / ${line * (1 - depth)})`;
      context.stroke(upper);
      continue;
    }
    const gold = sheet >= count - (GOLD[form] ?? 0);
    context.fillStyle = gold ? `rgb(${warm} / 0.22)` : body;
    context.fill(whole);
    context.strokeStyle = gold ? `rgb(${warm} / 0.7)` : hairline;
    context.stroke(upper);
  }
  context.restore();
}

export function Veil({ form, tone = "light", level = 0.5, still: held = false, className }: { form: VeilForm; tone?: keyof typeof TONES; /** 0 to 1. `days`: how high today stands; `door`: how far it is open. */ level?: number; /** Draws one frame and never moves, whatever the visitor's settings. */ still?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const target = useRef(level);
  const redraw = useRef<() => void>(undefined);

  useEffect(() => {
    target.current = level;
    redraw.current?.();
  }, [level]);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const still = held || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let elapsed = 0;
    let last = 0;
    let request = 0;
    let visible = false;
    let today = target.current;

    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)];
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      // Today glides to its new height; without motion it is simply there.
      today = still ? target.current : today + (target.current - today) * 0.09;
      paint(context, form, tone, { width, height, level: today, // `echoes` slows down until it is still: nothing keeps moving on that page.
        time: form === "echoes" ? 1 - Math.exp(-elapsed * 0.16) : elapsed * 0.16, grow: still ? 1 : 1 - (1 - Math.min(1, elapsed / 2.4)) ** 3 });
    };
    redraw.current = () => void (still && draw());
    // Thirty frames a second are enough for something this slow.
    const tick = (now: number) => {
      request = requestAnimationFrame(tick);
      if (now - last < 32) return;
      elapsed += Math.min(now - last, 60) / 1000;
      last = now;
      draw();
    };
    const sync = () => {
      cancelAnimationFrame(request);
      if (visible && !document.hidden && !still) {
        last = performance.now();
        request = requestAnimationFrame(tick);
      }
    };
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.15 });
    const size = new ResizeObserver(draw);
    onScreen.observe(canvas);
    size.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(request);
      onScreen.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [form, tone, held]);

  return <canvas ref={ref} aria-hidden className={cn("pointer-events-none block rtl:-scale-x-100", className)} />;
}
