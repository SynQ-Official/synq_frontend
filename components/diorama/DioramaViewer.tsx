"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Download, Focus, Moon, Orbit, Pause, Play, RotateCcw, Sun, X } from "lucide-react";
import type { Picked, Viewer, ViewName } from "@/lib/diorama/viewer";

// Kept here (not imported as a value) so three.js stays out of the initial bundle.
const VIEWS: readonly ViewName[] = ["Overview", "Developer", "Desk", "Lounge", "SynQ sign", "Shelf", "Floor"];

const BUTTON = "inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 text-sm text-white backdrop-blur transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d5aa] disabled:opacity-50";

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });
}

export default function DioramaViewer() {
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [picked, setPicked] = useState<Picked>(null);
  const [view, setView] = useState<ViewName>("Overview");
  const [exporting, setExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [night, setNight] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [tour, setTour] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [{ createViewer }, avatar, logo, logoImage, synq, lumina, mira] = await Promise.all([
        import("@/lib/diorama/viewer"),
        import("@/lib/diorama/avatar").then((m) => m.loadAvatar()),
        fetch("/assets/logo.svg").then((r) => {
          if (!r.ok) throw new Error(`logo.svg: ${r.status}`);
          return r.text();
        }),
        loadImage("/assets/logo.svg"),
        loadImage("/assets/synq-mark.png"),
        loadImage("/assets/lumina-mark.png"),
        loadImage("/assets/mira-mark.png"),
      ]);
      const font = getComputedStyle(document.body).fontFamily;
      await document.fonts.ready;
      // Let the loading message paint before the model is built.
      await new Promise((resolve) => setTimeout(resolve, 30));
      if (cancelled || !host.current) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      viewer.current = createViewer(host.current, { avatar, logoSvg: logo, logoImage, marks: { synq, lumina, mira }, font }, setPicked, reduced);
      setPlaying(!reduced);
      setReducedMotion(reduced);
      setNames(viewer.current.names());
      setNight(false);
      setTour(false);
      setStatus("ready");
    })().catch((error) => {
      console.error(error);
      if (!cancelled) setStatus("error");
    });
    return () => {
      cancelled = true;
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [attempt]);

  function show(name: ViewName) {
    setView(name);
    setTour(false);
    viewer.current?.setTour(false);
    viewer.current?.view(name);
  }

  function onKey(event: KeyboardEvent) {
    const moves: Record<string, [number, number, number?]> = {
      ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08],
      "+": [0, 0, 0.88], "=": [0, 0, 0.88], "-": [0, 0, 1.14],
    };
    // Only keys that move the camera end the tour, in the button and in the scene alike.
    if (event.key in moves || event.key === "Enter") {
      setTour(false);
      viewer.current?.setTour(false);
    }
    if (event.key === "Escape") return viewer.current?.clear();
    if (event.key === "Enter") return viewer.current?.inspect();
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    viewer.current?.nudge(...move);
  }

  async function download() {
    setExporting(true);
    setExportFailed(false);
    try {
      const blob = await viewer.current!.exportGlb();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "synq-diorama.glb";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (error) {
      console.error(error);
      setExportFailed(true);
    } finally {
      setExporting(false);
    }
  }

  const ready = status === "ready";

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#0c141a] text-white">
      <div
        ref={host}
        tabIndex={0}
        onKeyDown={onKey}
        role="application"
        aria-label="3D model of a SynQ developer workspace. Arrow keys rotate, plus and minus zoom, Enter inspects the selection, Escape clears it."
        onPointerDown={() => setTour(false)}
        onWheel={() => setTour(false)}
        className="peer absolute inset-0 cursor-grab outline-none active:cursor-grabbing"
      />
      {/* Drawn above the canvas: an inset ring on the host itself would be hidden behind it. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden ring-2 ring-inset ring-[#e6d5aa] peer-focus-visible:block" />

      <header className="pointer-events-none absolute inset-x-0 top-0 p-4 sm:p-6">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">SynQ workspace</h1>
        <p className="mt-1 hidden max-w-xs text-sm text-white/70 sm:block">Drag to rotate · scroll or pinch to zoom · right-drag or two fingers to pan · double-click to look closer</p>
      </header>

      {!ready && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center" role={status === "error" ? "alert" : "status"}>
          {status === "loading" ? (
            <p className="text-white/80">Building the model…</p>
          ) : (
            <div>
              <p className="max-w-sm text-white/80">The 3D model could not be shown. Your browser needs WebGL 2 and hardware acceleration.</p>
              <button type="button" className={`${BUTTON} mt-4`} onClick={() => { setStatus("loading"); setAttempt((n) => n + 1); }}>Try again</button>
            </div>
          )}
        </div>
      )}

      {picked && (
        <aside className="absolute bottom-40 left-4 right-4 rounded-2xl border border-white/15 bg-[#0c1d26]/85 p-4 backdrop-blur sm:bottom-auto sm:left-auto sm:right-6 sm:top-6 sm:w-72" aria-live="polite">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-semibold">{picked.name}</h2>
            <button type="button" aria-label="Clear selection" className="rounded-full p-1 hover:bg-white/15" onClick={() => viewer.current?.clear()}><X className="size-4" /></button>
          </div>
          <p className="mt-1 text-sm text-white/75">{picked.description}</p>
          <button type="button" className={`${BUTTON} mt-3`} onClick={() => { setTour(false); viewer.current?.setTour(false); viewer.current?.inspect(); }}><Focus className="size-4" />Inspect closely</button>
          {picked.switchable && <button type="button" className={`${BUTTON} ml-2 mt-3`} onClick={() => viewer.current?.toggle()}>Switch</button>}
        </aside>
      )}

      {ready && (
        <nav aria-label="Camera views" className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-2 p-4">
          {VIEWS.map((name) => (
            <button key={name} type="button" aria-pressed={view === name} className={`${BUTTON} aria-pressed:border-[#e6d5aa]`} onClick={() => show(name)}>{name}</button>
          ))}
          <button type="button" className={BUTTON} onClick={() => { setView("Overview"); setTour(false); viewer.current?.setTour(false); viewer.current?.reset(); }}><RotateCcw className="size-4" />Reset camera</button>
          <button type="button" className={BUTTON} onClick={() => { viewer.current?.setNight(!night); setNight(!night); }}>{night ? <Sun className="size-4" /> : <Moon className="size-4" />}{night ? "Day" : "Night"}</button>
          <button type="button" className={BUTTON} onClick={() => { viewer.current?.setPlaying(!playing); setPlaying(!playing); }}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}{playing ? "Pause motion" : "Play motion"}</button>
          {!reducedMotion && <button type="button" aria-pressed={tour} className={`${BUTTON} aria-pressed:border-[#e6d5aa]`} onClick={() => { viewer.current?.setTour(!tour); setTour(!tour); }}><Orbit className="size-4" />Tour</button>}
          <select aria-label="Choose an object" className={`${BUTTON} [&>option]:text-black`} value={picked?.name ?? ""} onChange={(e) => viewer.current?.choose(e.target.value)}>
            <option value="">Objects…</option>
            {names.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <button type="button" className={BUTTON} onClick={download} disabled={exporting}><Download className="size-4" />{exporting ? "Exporting…" : "Download GLB"}</button>
          {exportFailed && <p role="alert" className="w-full text-center text-sm text-[#f0b4b4]">The GLB file could not be created. Please try again.</p>}
        </nav>
      )}
    </main>
  );
}
