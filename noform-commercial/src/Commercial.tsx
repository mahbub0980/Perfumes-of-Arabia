import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import "@fontsource/inter-tight/400.css";
import "@fontsource/inter-tight/500.css";
import "@fontsource/inter-tight/600.css";
import "@fontsource/inter-tight/700.css";
import "@fontsource/inter-tight/800.css";
import "@fontsource/inter-tight/900.css";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import { C, FPS, SAFE } from "./lib/theme";
import { EASE, lerp, ramp } from "./lib/motion";
import { Scene1 } from "./scenes/Scene1";
import { Scene2 } from "./scenes/Scene2";
import { Scene3 } from "./scenes/Scene3";
import { Scene4 } from "./scenes/Scene4";
import { Scene5 } from "./scenes/Scene5";

const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const faces = [400, 500, 600, 700, 800, 900].map((w) => `${w} 40px "Inter Tight"`).concat(['400 20px "Space Mono"', '700 20px "Space Mono"']);
    Promise.all(faces.map((f) => document.fonts.load(f)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

/** Circle wipe: next scene expands from a point, with a lime leading edge. */
const CircleWipe: React.FC<{ t: number; t0: number; t1: number; x: number; y: number; children: React.ReactNode }> = ({
  t,
  t0,
  t1,
  x,
  y,
  children,
}) => {
  const p = ramp(t, t0, t1, EASE.in);
  const r = lerp(0, 2300, p);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: p >= 1 ? undefined : `circle(${r}px at ${x}px ${y}px)` }}>{children}</AbsoluteFill>
      {p > 0 && p < 1 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={x} cy={y} r={r} fill="none" stroke={C.lime} strokeWidth={10 * (1 - p) + 2} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

export const Commercial: React.FC<{ showSafeZone?: boolean }> = ({ showSafeZone = false }) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;

  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {t < 3.0 && <Scene1 t={t} />}
      {t >= 3.0 && t < 6.0 && <Scene2 t={t} />}
      {t >= 5.7 && t < 11.0 && (
        <CircleWipe t={t} t0={5.7} t1={6.0} x={540} y={880}>
          <Scene3 t={t} />
        </CircleWipe>
      )}
      {t >= 11.0 && t < 15.0 && <Scene4 t={t} />}
      {t >= 15.0 && <Scene5 t={t} />}

      <Audio src={staticFile("audio/soundtrack.wav")} />

      {showSafeZone && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: SAFE.left,
              top: SAFE.top,
              width: SAFE.right - SAFE.left,
              height: SAFE.bottom - SAFE.top,
              outline: "3px dashed rgba(255,0,128,0.9)",
            }}
          />
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: SAFE.top, background: "rgba(255,0,128,0.12)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: SAFE.bottom, bottom: 0, background: "rgba(255,0,128,0.12)" }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
