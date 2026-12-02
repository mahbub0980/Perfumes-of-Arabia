import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FX, W_ } from "../lib/theme";
import { EASE, lerp, map, rand, ramp, spr } from "../lib/motion";
import { Furniture, Grain, Mono, Ring, Vignette } from "../components/primitives";
import { Chars, Word, display } from "../components/type";
import { ReviewCard } from "../components/objects";

const PHOTOS = ["img/barber-ht.jpg", "img/salon-ht.jpg", "img/cafe-ht.jpg"];
// 3x3 grid slots (centre first), in px relative to grid centre
const SLOTS = [
  [0, 0],
  [-372, -262],
  [372, 262],
  [372, -262],
  [-372, 262],
  [0, -262],
  [0, 262],
  [-372, 0],
  [372, 0],
];
const LABELS = ["Business 01", "Business 02", "Business 03", "Business 04", "Business 05", "Business 06", "Business 07", "Business 08", "Business 09"];

export const Scene2: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 3.0;
  const dim = ramp(t, W_.competition - 0.05, W_.competition + 0.6, EASE.inOut);
  const tension = ramp(t, 4.3, 5.7, EASE.in);
  // 3D camera on the card wall
  const tiltX = lerp(0, 24, ramp(t, 3.05, 4.2, EASE.inOut)) + tension * 6;
  const rotZ = lerp(-4.5, -9, ramp(t, 3.05, 4.4, EASE.inOut));
  const push = 1 + ramp(t, 3.0, 5.9, EASE.linear) * 0.16;
  // shake grows with tension
  const sh = tension * 3.2;
  const shx = (rand(Math.floor(t * 60)) - 0.5) * sh;
  const shy = (rand(Math.floor(t * 60) + 7) - 0.5) * sh;
  const beatStep = Math.floor((t - 3) / 0.5);
  const ringRot = beatStep * 15 + ramp((t - 3) % 0.5, 0, 0.12, EASE.out) * 15;

  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      {/* monochrome halftone crowd */}
      <AbsoluteFill style={{ opacity: 0.32 + dim * 0.1, transform: `scale(${1.15 + (t - t0) * 0.03}) translateY(${(t - t0) * -12}px)` }}>
        <Img src={staticFile("img/crowd-ht.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <Vignette strength={0.85} />

      {/* the wall of identical five-star businesses */}
      <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 40%" }}>
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 1140,
            transformStyle: "preserve-3d",
            transform: `translate(${shx * 0.5}px, ${shy * 0.5}px) scale(${push}) rotateX(${tiltX}deg) rotateZ(${rotZ}deg)`,
            opacity: lerp(1, 0.34, dim),
            filter: `blur(${dim * 5 + tension * 2}px)`,
          }}
        >
          {SLOTS.map(([sx, sy], i) => {
            const at = i === 0 ? t0 : FX.cardsSpread[i - 1];
            const p = i === 0 ? spr(t, 3.02, { damping: 22, stiffness: 120 }) : spr(t, at, { damping: 15, stiffness: 150 });
            const scale = i === 0 ? lerp(1.0, 0.42, p) : lerp(0.08, 0.42, p);
            const x = i === 0 ? 0 : lerp(0, sx, p);
            const y = i === 0 ? lerp(0, 0, p) : lerp(0, sy, p);
            const flicker = tension > 0 && rand(i * 13 + Math.floor(t * 12)) < tension * 0.25 ? 0.55 : 1;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: -410,
                  top: -280,
                  transform: `translate(${x}px, ${y}px) scale(${scale}) translateZ(${i === 0 ? 40 : 0}px)`,
                  opacity: (t >= at ? 1 : 0) * flicker,
                }}
              >
                <ReviewCard t={t} variant="dark" photo={PHOTOS[i % 3]} label={LABELS[i]} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* oversized mechanical ring — ticks on every beat */}
      <Ring size={1180} stroke={2} color="rgba(214,248,2,0.55)" x={540} y={880} rotate={ringRot} dash="3 22" opacity={dim * 0.9} />
      <Ring size={1320} stroke={1} color="rgba(255,255,255,0.18)" x={540} y={880} rotate={-ringRot * 0.5} opacity={dim} />

      {/* typography takes over */}
      <AbsoluteFill style={{ transform: `translate(${shx}px, ${shy}px)` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center" }}>
          <div style={{ ...display(70, 500, C.white), letterSpacing: "-0.035em", display: "flex", gap: 18, justifyContent: "center" }}>
            <Word t={t} t0={W_.so} mode="blur" dur={0.4}>
              So
            </Word>
            <Word t={t} t0={W_.does} mode="blur" dur={0.4}>
              does
            </Word>
            <Word t={t} t0={W_.your} mode="blur" dur={0.4}>
              your
            </Word>
          </div>
          <div
            style={{
              ...display(138, 800, C.lime),
              marginTop: 22,
              transform: `scale(${1 + tension * 0.07})`,
              textShadow: dim > 0 ? `0 0 ${40 * dim}px rgba(214,248,2,0.18)` : undefined,
            }}
          >
            <Chars text="competition." t={t} t0={W_.competition} stagger={0.028} trackFrom={0.35} trackTo={-0.05} trackDur={1.1} />
          </div>
        </div>
        <Mono
          color="rgba(246,244,239,0.6)"
          size={15}
          style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center", opacity: ramp(t, 4.3, 4.7) }}
        >
          5.0 · 5.0 · 5.0 · 5.0 · 5.0 · 5.0 · 5.0 · 5.0 · 5.0
        </Mono>
      </AbsoluteFill>
      <Furniture scene="SCN 02 / 05" color="rgba(246,244,239,0.55)" opacity={map(t, 3.0, 3.3, 0, 1)} />
      <Grain opacity={0.22} />
    </AbsoluteFill>
  );
};
