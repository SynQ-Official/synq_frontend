"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Graph = { ctx: AudioContext; gain: GainNode; source: AudioBufferSourceNode };

/** The slider goes 0..1; the loudest the sound ever gets is this gain, so it stays soft. */
const MAX_GAIN = 0.6;

/** Brown noise generated in the browser (no file). The context is created on the first play, closed on unmount. */
export function useBrownNoise() {
  const supported = typeof window !== "undefined" && "AudioContext" in window;
  const graph = useRef<Graph | null>(null);
  const volumeRef = useRef(0.5);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.5);

  const create = useCallback((): Graph => {
    if (graph.current) return graph.current;
    const ctx = new AudioContext();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < data.length; i++) {
      lastOut = (lastOut + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = lastOut * 3.5;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = volumeRef.current * MAX_GAIN;
    source.connect(gain).connect(ctx.destination);
    source.start();
    graph.current = { ctx, gain, source };
    return graph.current;
  }, []);

  const toggle = useCallback(() => {
    let g: Graph;
    try {
      g = create();
    } catch {
      setPlaying(false);
      return;
    }
    // State changes only once the browser has actually suspended or resumed the context.
    if (playing) g.ctx.suspend().then(() => setPlaying(false), () => undefined);
    else g.ctx.resume().then(() => setPlaying(true), () => undefined);
  }, [create, playing]);

  const setVolume = useCallback((value: number) => {
    volumeRef.current = value;
    setVolumeState(value);
    if (graph.current) graph.current.gain.gain.setTargetAtTime(value * MAX_GAIN, graph.current.ctx.currentTime, 0.05);
  }, []);

  useEffect(() => () => {
    const current = graph.current;
    if (!current) return;
    graph.current = null;
    try { current.source.stop(); } catch { /* already stopped */ }
    void current.ctx.close().catch(() => undefined);
  }, []);

  return { supported, playing, toggle, volume, setVolume };
}
