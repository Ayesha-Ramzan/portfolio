"use client";

import { useSyncExternalStore } from "react";

/* ---------- tiny external stores for theme + sound ---------- */

type Theme = "dark" | "light";
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function getTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return (document.documentElement.dataset.theme as Theme) || "light";
}
export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem("theme", t);
  } catch {}
  emit();
}
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => "light");
}

let soundOn = false;
export function isSoundOn() {
  return soundOn;
}
export function setSound(on: boolean) {
  soundOn = on;
  if (on) ensureCtx();
  emit();
}
export function useSound(): boolean {
  return useSyncExternalStore(subscribe, isSoundOn, () => false);
}

/* ---------- synthesized UI sounds (no audio files) ---------- */

let ctx: AudioContext | null = null;
function ensureCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, slideTo?: number) {
  const c = ensureCtx();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur + 0.02);
}

export type Sfx = "tick" | "click" | "whoosh" | "lamp" | "go" | "rev" | "toggle";

/** Play a UI sound. Silent unless the visitor switched sound on. */
export function sfx(kind: Sfx, force = false) {
  if (!soundOn && !force) return;
  switch (kind) {
    case "tick":
      return tone(2200, 0.03, "square", 0.015);
    case "click":
      return tone(900, 0.07, "triangle", 0.05, 500);
    case "toggle":
      return tone(660, 0.09, "sine", 0.06, 990);
    case "whoosh":
      return tone(300, 0.35, "sawtooth", 0.025, 80);
    case "lamp":
      return tone(880, 0.16, "square", 0.04);
    case "go":
      return tone(1320, 0.4, "square", 0.05);
    case "rev":
      return tone(70, 0.5, "sawtooth", 0.05, 220);
  }
}
