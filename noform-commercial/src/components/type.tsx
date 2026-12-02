import React from "react";
import { C, F } from "../lib/theme";
import { EASE, map, ramp } from "../lib/motion";

type Mode = "rise" | "blur" | "stamp" | "drop";

interface CommonProps {
  t: number;
  t0: number;
  /** optional exit time — mask wipe upwards */
  t1?: number;
  dur?: number;
  style?: React.CSSProperties;
}

/** Transform for one unit (word or character) entering with a given mode. */
const enterStyle = (p: number, mode: Mode): React.CSSProperties => {
  switch (mode) {
    case "rise":
      return {
        transform: `translateY(${(1 - p) * 108}%) rotate(${(1 - p) * 7}deg)`,
        transformOrigin: "0% 100%",
      };
    case "drop":
      return { transform: `translateY(${(p - 1) * 108}%)` };
    case "blur":
      return {
        opacity: map(p, 0, 0.6, 0, 1),
        filter: `blur(${(1 - p) * 14}px)`,
        transform: `translateY(${(1 - p) * 26}px) scale(${1 + (1 - p) * 0.08})`,
      };
    case "stamp":
      return {
        opacity: map(p, 0, 0.25, 0, 1),
        filter: `blur(${Math.max(0, 1 - p * 1.4) * 10}px)`,
        transform: `scale(${1 + (1 - p) * 0.7})`,
      };
  }
};

/** A single masked word. */
export const Word: React.FC<
  CommonProps & { children: React.ReactNode; mode?: Mode; mask?: boolean; ease?: (x: number) => number }
> = ({ t, t0, t1, dur = 0.55, mode = "rise", mask = true, style, ease = EASE.out, children }) => {
  const p = ramp(t, t0, t0 + dur, ease);
  const out = t1 !== undefined ? ramp(t, t1, t1 + 0.45, EASE.in) : 0;
  const masked = mask && (mode === "rise" || mode === "drop");
  return (
    <span
      style={{
        display: "inline-block",
        overflow: masked ? "hidden" : "visible",
        verticalAlign: "top",
        paddingBottom: masked ? "0.08em" : 0,
        marginBottom: masked ? "-0.08em" : 0,
        ...style,
      }}
    >
      <span
        style={{
          display: "inline-block",
          ...enterStyle(p, mode),
          ...(out > 0
            ? {
                transform: `${enterStyle(p, mode).transform ?? ""} translateY(${-out * 110}%)`,
              }
            : {}),
        }}
      >
        {children}
      </span>
    </span>
  );
};

/** Character-by-character masked reveal with an optional tracking animation. */
export const Chars: React.FC<
  CommonProps & {
    text: string;
    stagger?: number;
    mode?: Mode;
    trackFrom?: number;
    trackTo?: number;
    trackDur?: number;
    ease?: (x: number) => number;
  }
> = ({
  text,
  t,
  t0,
  t1,
  dur = 0.6,
  stagger = 0.028,
  mode = "rise",
  trackFrom,
  trackTo = -0.045,
  trackDur = 0.9,
  ease = EASE.out,
  style,
}) => {
  const tp = ramp(t, t0, t0 + trackDur, EASE.out);
  const tracking = trackFrom === undefined ? trackTo : trackFrom + (trackTo - trackFrom) * tp;
  const out = t1 !== undefined ? ramp(t, t1, t1 + 0.42, EASE.in) : 0;
  return (
    <span style={{ display: "inline-block", whiteSpace: "pre", letterSpacing: `${tracking}em`, ...style }}>
      {text.split("").map((ch, i) => {
        const p = ramp(t, t0 + i * stagger, t0 + i * stagger + dur, ease);
        const e = enterStyle(p, mode);
        const masked = mode === "rise" || mode === "drop";
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              overflow: masked ? "hidden" : "visible",
              verticalAlign: "top",
              paddingBottom: masked ? "0.1em" : 0,
              marginBottom: masked ? "-0.1em" : 0,
            }}
          >
            <span
              style={{
                display: "inline-block",
                ...e,
                transform: `${e.transform ?? ""} translateY(${-out * 115}%)`,
              }}
            >
              {ch === " " ? " " : ch}
            </span>
          </span>
        );
      })}
    </span>
  );
};

/** Lime marker that sweeps in behind a word (left → right). */
export const Highlight: React.FC<{
  t: number;
  t0: number;
  color?: string;
  dur?: number;
  inset?: [number, number];
  children: React.ReactNode;
  style?: React.CSSProperties;
  t1?: number;
}> = ({ t, t0, color = C.lime, dur = 0.38, inset = [0.16, 0.06], children, style, t1 }) => {
  const p = ramp(t, t0, t0 + dur, EASE.expo);
  const out = t1 !== undefined ? ramp(t, t1, t1 + 0.35, EASE.inOut) : 0;
  return (
    <span style={{ position: "relative", display: "inline-block", ...style }}>
      <span
        style={{
          position: "absolute",
          left: "-0.06em",
          right: "-0.06em",
          top: `${inset[0] * 100}%`,
          bottom: `${inset[1] * 100}%`,
          background: color,
          transformOrigin: out > 0 ? "100% 50%" : "0% 50%",
          transform: `scaleX(${p * (1 - out)})`,
          zIndex: 0,
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/** Animated strike-through bar. */
export const Strike: React.FC<{ t: number; t0: number; color?: string; thickness?: number; children: React.ReactNode }> = ({
  t,
  t0,
  color = C.ink,
  thickness = 0.085,
  children,
}) => {
  const p = ramp(t, t0, t0 + 0.32, EASE.expo);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <span
        style={{
          position: "absolute",
          left: "-0.04em",
          right: "-0.04em",
          top: `${52 - thickness * 50}%`,
          height: `${thickness}em`,
          background: color,
          transformOrigin: "0% 50%",
          transform: `scaleX(${p}) rotate(-2deg)`,
        }}
      />
    </span>
  );
};

export const display = (size: number, weight = 800, color: string = C.ink): React.CSSProperties => ({
  fontFamily: F.display,
  fontSize: size,
  fontWeight: weight,
  color,
  lineHeight: 0.92,
  letterSpacing: "-0.045em",
});
