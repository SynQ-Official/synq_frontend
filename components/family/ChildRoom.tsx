"use client";

import dynamic from "next/dynamic";
import { Component, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowRight, BedDouble, Lightbulb, Pause, Play, Ruler, Sofa } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBrownNoise } from "@/hooks/family/useBrownNoise";
import { familyApi, type RoomSceneConfig } from "@/lib/family/api";
import { pickLocalized, sceneAppearance } from "@/lib/family/logic";
import { FOOTPRINT, kelvinToHex, WALL_COLORS } from "@/lib/parent-pack/room";
import { ROOM_ITEMS, type RoomConfig, type RoomItemKey } from "@/lib/parent-pack/types";
import { cn } from "@/lib/utils";
import { Card, CardTitle, Empty, LoadError, skeletonClass, useFamilyCopy, useLoad } from "./ui";

const RoomScene = dynamic(() => import("@/components/parent-pack/RoomScene"), { ssr: false, loading: () => <div className="size-full animate-pulse bg-surface-muted" /> });

let webglSupport: boolean | undefined;
function hasWebGL(): boolean {
  if (webglSupport === undefined) {
    try {
      const canvas = document.createElement("canvas");
      webglSupport = !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}
const noSubscription = () => () => undefined;
/** null on the server and during hydration, then the browser's answer (it never changes). */
const useWebGL = () => useSyncExternalStore(noSubscription, hasWebGL, () => null);

/** If the 3D scene fails (no GPU, a driver error), the plan view takes over instead of a blank area. */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * The child's room, generated automatically from the answers recorded (no manual editing). Suggestion only.
 */
export function ChildRoom({ childId, allowNoise }: { childId: string; allowNoise: boolean }) {
  const { t } = useFamilyCopy();
  const recs = useLoad(() => familyApi.recommendations(childId), [childId]);
  if (recs.error) return <LoadError error={recs.error} retry={recs.reload} />;
  if (recs.loading) return <div className={cn(skeletonClass, "h-[38rem]")} aria-busy aria-label={t.loading} />;
  const scene = recs.data?.data.roomScene;
  if (!scene) return <LoadError error={undefined} retry={recs.reload} />;
  return <RoomSuggestion scene={scene} allowNoise={allowNoise} />;
}

const isRoomKey = (k: string | null): k is RoomItemKey => !!k && (ROOM_ITEMS as readonly string[]).includes(k);

/** The suggested room: the same 3D room with the suggested look. Hotspots select in 3D and in the list, both ways. Suggestion only. */
function RoomSuggestion({ scene, allowNoise }: { scene: RoomSceneConfig; allowNoise: boolean }) {
  const { t, lang } = useFamilyCopy();
  const copy = t.suggest;
  const [evening, setEvening] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const webgl = useWebGL();
  const objectPoints = scene.objects.flatMap((o) => (o.hotspot ? [{ key: o.id as string, hotspot: o.hotspot }] : []));
  const points = [...objectPoints, ...scene.environment.hotspots.map((hotspot, i) => ({ key: `env:${i}`, hotspot }))];
  const marked = objectPoints.flatMap((p) => (isRoomKey(p.key) ? [p.key] : []));
  const sceneSelected = isRoomKey(selected) ? selected : null;
  const plan = <RoomPlan2D room={scene.room} selected={sceneSelected} onSelect={setSelected} />;

  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">{copy.lead}</p>
      <Card className="flex min-w-0 flex-col overflow-hidden p-0 sm:p-0">
        <div className="relative h-[min(60vh,32rem)] min-h-72 w-full bg-surface-muted">
          {webgl === null ? <div className="size-full animate-pulse bg-surface-muted" /> : webgl ? (
            <SceneBoundary fallback={plan}>
              <RoomScene config={scene.room} appearance={sceneAppearance(scene, evening)} hotspots={marked} selected={sceneSelected} onSelect={setSelected} />
            </SceneBoundary>
          ) : plan}
          <div role="group" aria-label={copy.tab} className="absolute end-3 top-3 flex gap-1 rounded-lg border border-line bg-white p-1">
            <Button size="sm" className="min-h-11 rounded-lg" variant={evening ? "ghost" : "default"} aria-pressed={!evening} onClick={() => setEvening(false)}>{copy.day}</Button>
            <Button size="sm" className="min-h-11 rounded-lg" variant={evening ? "default" : "ghost"} aria-pressed={evening} onClick={() => setEvening(true)}>{copy.evening}</Button>
          </div>
          {/* Coloured noise is ADHD only, as for the child's own player. */}
          {evening && allowNoise && <EveningSound />}
        </div>
      </Card>

      <section aria-labelledby="room-points">
        <Card>
          <CardTitle id="room-points" icon={Lightbulb} title={copy.points} subtitle={points.length ? copy.pointsLead : undefined} />
          {points.length === 0 ? <Empty icon={Lightbulb}>{copy.noPoints}</Empty> : (
            <ol className="grid gap-3 md:grid-cols-2">
              {points.map((p, i) => (
                <li key={p.key}>
                  <button type="button" aria-pressed={selected === p.key} onClick={() => setSelected(p.key)}
                    className={cn("flex h-full w-full items-start gap-3 rounded-2xl border p-4 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500",
                      selected === p.key ? "border-teal-700 bg-teal-50" : "border-line bg-white hover:border-teal-300")}>
                    <span aria-hidden className={cn("inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums", selected === p.key ? "bg-teal-700 text-white" : "bg-teal-50 text-teal-800")}>{i + 1}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-ink">{pickLocalized(p.hotspot.title, lang)}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{pickLocalized(p.hotspot.reason, lang)}</span>
                      {p.hotspot.count !== null && <span className="mt-2 block text-xs text-ink-muted">{copy.noteDays(p.hotspot.count)}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </section>
      <p className="text-xs text-ink-muted">{copy.notice}</p>
    </div>
  );
}

/** Soft brown noise for the evening view. Mounted only in evening mode, so switching back to Day stops and closes it. */
function EveningSound() {
  const { t } = useFamilyCopy();
  const { supported, playing, toggle, volume, setVolume } = useBrownNoise();
  if (!supported) return null;
  return (
    <div className="absolute bottom-3 start-3 flex items-center gap-2 rounded-lg border border-line bg-white p-1.5 pe-4">
      <Button size="sm" className="min-h-11 rounded-lg" aria-pressed={playing} onClick={toggle}>
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        {playing ? t.sound.pause : t.sound.play}
      </Button>
      <label className="flex items-center gap-2 text-xs text-ink-soft">
        <span>{t.sound.volume}</span>
        <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-24 accent-teal-700" />
      </label>
    </div>
  );
}

/** Size, light and pieces of a room, read at a glance (the dashboard card). */
function RoomStats({ room, className }: { room: RoomConfig; className?: string }) {
  const { t } = useFamilyCopy();
  const shown = ROOM_ITEMS.filter((k) => room.items[k].visible).length;
  const stats = [
    { icon: Ruler, label: t.overview.room.size, value: <span dir="ltr">{room.width} × {room.depth} m</span> },
    { icon: Lightbulb, label: t.overview.room.light, value: <span className="inline-flex flex-wrap items-center gap-x-1.5">
      <span aria-hidden className="size-2.5 rounded-full ring-1 ring-black/5" style={{ background: kelvinToHex(room.light.temperature) }} />
      {t.room.light[room.light.mode]} <span dir="ltr" className="font-medium text-ink-muted">{room.light.temperature} K</span></span> },
    { icon: Sofa, label: t.overview.room.pieces, value: <span dir="ltr">{shown} / {ROOM_ITEMS.length}</span> },
  ];
  return (
    <dl className={cn("grid grid-cols-3 divide-x divide-line", className)}>
      {stats.map(({ icon: Icon, label, value }) => (
        <div key={label} className="min-w-0 px-3 py-3 sm:px-5">
          <dt className="flex items-center gap-1.5 text-xs leading-tight text-ink-muted"><Icon aria-hidden className="size-3.5 shrink-0" /><span>{label}</span></dt>
          <dd className="mt-1 text-sm font-medium leading-snug tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The room on the child's dashboard: the suggested room, live in 3D and turning slowly, with its
 * numbers and the way into the room tab. Read-only.
 */
export function RoomPreviewCard({ childId, onOpen, className }: { childId: string; onOpen: () => void; className?: string }) {
  const { t } = useFamilyCopy();
  const copy = t.overview.room;
  return (
    <Card className={cn("flex min-w-0 flex-col overflow-hidden p-0 sm:p-0", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-semibold"><BedDouble aria-hidden strokeWidth={1.75} className="size-[1.1rem] text-teal-700" />{copy.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{copy.lead}</p>
        </div>
        <Button className="min-h-11 rounded-lg" onClick={onOpen}>{copy.open}<ArrowRight aria-hidden className="rtl:-scale-x-100" /></Button>
      </div>
      <RoomLive childId={childId} onOpen={onOpen} className="min-h-72 flex-1" />
    </Card>
  );
}

/** The suggested room live in 3D, turning slowly, with its numbers underneath. Shared by the dashboards. */
export function RoomLive({ childId, onOpen, className }: { childId: string; onOpen: () => void; className?: string }) {
  const { t } = useFamilyCopy();
  const recs = useLoad(() => familyApi.recommendations(childId), [childId]);
  const webgl = useWebGL();
  const scene = recs.data?.data.roomScene;
  if (recs.loading) return <div className={cn("animate-pulse bg-surface-muted", className)} aria-busy aria-label={t.loading} />;
  if (!scene) return <div className={cn("p-5", className)}><LoadError error={recs.error} retry={recs.reload} /></div>;
  const room = scene.room;
  const plan = <RoomPlan2D room={room} selected={null} onSelect={onOpen} />;
  return (
    <>
      <div className={cn("relative bg-surface-muted", className)}>
        <div className="absolute inset-0">
          {webgl === null ? <div className="size-full animate-pulse bg-surface-muted" aria-busy aria-label={t.loading} />
            : webgl ? <SceneBoundary fallback={plan}><RoomScene config={room} appearance={sceneAppearance(scene, false)} preview /></SceneBoundary> : plan}
        </div>
        <p className="pointer-events-none absolute start-3 top-3 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink-soft">{t.suggest.tab}</p>
      </div>
      <RoomStats room={room} className="border-t border-line" />
    </>
  );
}

/** Top-down plan: the fallback without WebGL, and a precise alternative view. Same data as the 3D scene. */
function RoomPlan2D({ room, selected, onSelect }: { room: RoomConfig; selected: RoomItemKey | null; onSelect: (k: RoomItemKey) => void }) {
  const { t } = useFamilyCopy();
  const pad = 0.3;
  const fill: Record<RoomItemKey, string> = { bed: "#d6cbbd", desk: "#c9b08f", calmCorner: "#a3cdd1", storage: "#efe9df", lamp: kelvinToHex(room.light.temperature) };
  return (
    <svg viewBox={`${-room.width / 2 - pad} ${-room.depth / 2 - pad} ${room.width + pad * 2} ${room.depth + pad * 2}`} className="size-full" role="group" aria-label={t.room.planLabel}>
      <rect x={-room.width / 2} y={-room.depth / 2} width={room.width} height={room.depth} fill="#e8dccb" stroke={WALL_COLORS[room.wallTone]} strokeWidth={0.08} />
      {ROOM_ITEMS.filter((k) => room.items[k].visible).map((k) => {
        const it = room.items[k];
        const { w, d } = FOOTPRINT[k];
        return (
          <g key={k} transform={`translate(${it.x} ${it.z}) rotate(${it.rotation})`} onClick={() => onSelect(k)} className="cursor-pointer" role="button" tabIndex={0} aria-label={t.room.item[k]} aria-pressed={selected === k}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(k)}>
            {k === "calmCorner" || k === "lamp" ? <circle r={w / 2} fill={fill[k]} stroke={selected === k ? "#2b7080" : "#7c929b"} strokeWidth={selected === k ? 0.05 : 0.02} />
              : <rect x={-w / 2} y={-d / 2} width={w} height={d} rx={0.04} fill={fill[k]} stroke={selected === k ? "#2b7080" : "#7c929b"} strokeWidth={selected === k ? 0.05 : 0.02} />}
            <text y={0.05} textAnchor="middle" fontSize={0.13} fill="#114c61">{t.room.item[k]}</text>
          </g>
        );
      })}
    </svg>
  );
}
