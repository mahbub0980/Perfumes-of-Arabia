import { Easing, interpolate, spring, SpringConfig } from "remotion";
import { FPS } from "./theme";

/** Custom cubic-bezier curves (After Effects style). */
export const EASE = {
  /** Fast attack, long silky settle — the house curve. */
  out: Easing.bezier(0.16, 1, 0.3, 1),
  /** Strong expo-like out for whips and reveals. */
  expo: Easing.bezier(0.05, 0.9, 0.1, 1),
  /** Symmetric ease for camera moves. */
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  /** Anticipation into a cut. */
  in: Easing.bezier(0.6, 0, 0.9, 0.3),
  /** Slight overshoot for objects landing. */
  back: Easing.bezier(0.34, 1.45, 0.64, 1),
  linear: (x: number) => x,
};

/** 0→1 progress between two times (seconds) with easing, clamped. */
export const ramp = (t: number, t0: number, t1: number, ease: (x: number) => number = EASE.out) =>
  ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));

/** Linear map with clamping. */
export const map = (v: number, a: number, b: number, c: number, d: number) =>
  interpolate(v, [a, b], [c, d], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export const SPRINGS: Record<string, Partial<SpringConfig>> = {
  land: { damping: 16, stiffness: 140, mass: 1 },
  snap: { damping: 20, stiffness: 260, mass: 0.7 },
  soft: { damping: 26, stiffness: 90, mass: 1 },
  pop: { damping: 11, stiffness: 220, mass: 0.6 },
};

/** Spring that starts at time t0 (seconds). */
export const spr = (t: number, t0: number, cfg: Partial<SpringConfig> = SPRINGS.land) =>
  t < t0 ? 0 : spring({ frame: (t - t0) * FPS, fps: FPS, config: cfg });

/** Deterministic pseudo-random in [0,1). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Shutter-style blur amount from positional velocity (px per frame). */
export const shutter = (f: (t: number) => number, t: number, k = 0.45, max = 26) => {
  const v = f(t) - f(t - 1 / FPS);
  return Math.min(max, Math.abs(v) * k);
};
