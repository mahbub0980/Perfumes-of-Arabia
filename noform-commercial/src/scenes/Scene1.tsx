import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F, FX, W_ } from "../lib/theme";
import { EASE, lerp, map, ramp, shutter, spr, SPRINGS } from "../lib/motion";
import { Barcode, DirBlur, Furniture, Grain, GridPaper, Mono, PaperTone, Ring } from "../components/primitives";
import { Chars, Highlight, Word, display } from "../components/type";
import { ReviewCard } from "../components/objects";

/** Card flight path — enters from beyond the bottom-right corner. */
const cardPos = (t: number) => {
  const p = spr(t, FX.cardIn, { damping: 18, stiffness: 70, mass: 1.1 });
  return {
    x: lerp(980, 0, p),
    y: lerp(1100, 0, p),
    r: lerp(32, -4.5, p),
    s: lerp(1.25, 1, p),
  };
};

export const Scene1: React.FC<{ t: number }> = ({ t }) => {
  // slow camera push-in for the whole scene
  const cam = 1 + ramp(t, 0, 3, EASE.inOut) * 0.055;
  const c = cardPos(t);
  const bx = shutter((tt) => cardPos(tt).x, t, 0.35);
  const by = shutter((tt) => cardPos(tt).y, t, 0.35);
  // oversized star (parallax layer)
  const bigStar = spr(t, 1.02, { damping: 20, stiffness: 60 });
  // "Great." stamp
  const g = spr(t, W_.great, SPRINGS.pop);
  const gBlur = Math.max(0, 1 - g) * 10;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <GridPaper offsetY={t * -14} />
        <PaperTone />
        {/* oversized grey arc, slowly rotating (reference: big curved band) */}
        <Ring size={1900} stroke={120} color="#D9D5CC" x={-260} y={1250} rotate={-40 + t * 6} dash="1500 6000" />
        <Furniture scene="SCN 01 / 05" />
        <div style={{ position: "absolute", right: 104, top: 262 }}>
          <Barcode w={180} h={58} seed={7} label="NFS0012026" />
        </div>
      </AbsoluteFill>

      {/* oversized 3D star — depth layer behind the card */}
      <AbsoluteFill style={{ transform: `scale(${cam * 1.02}) translateY(${-t * 18}px)` }}>
        <Img
          src={staticFile("img/star.png")}
          style={{
            position: "absolute",
            width: 560,
            left: 700,
            top: 1240,
            transform: `scale(${bigStar}) rotate(${lerp(-60, 14, bigStar)}deg)`,
            filter: "drop-shadow(0 30px 40px rgba(60,70,0,0.25)) blur(1.2px)",
            opacity: bigStar > 0 ? 1 : 0,
          }}
        />
      </AbsoluteFill>

      {/* hero review card */}
      <AbsoluteFill style={{ transform: `scale(${cam * 1.04})` }}>
        <DirBlur
          id="s1card"
          bx={bx}
          by={by}
          style={{
            position: "absolute",
            left: 130,
            top: 905,
            transform: `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${c.s})`,
            transformOrigin: "50% 50%",
          }}
        >
          <ReviewCard t={t} variant="light" starTimes={FX.starClicks} scoreAt={1.12} showTape label="Verified review · 2 days ago" />
        </DirBlur>
        {/* "Great." — a deadpan stamp */}
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 812,
            transform: `rotate(${lerp(-18, -7, g)}deg) scale(${lerp(1.8, 1, g)})`,
            opacity: map(g, 0, 0.2, 0, 1),
            filter: `blur(${gBlur}px)`,
          }}
        >
          <div
            style={{
              background: C.ink,
              color: C.white,
              borderRadius: 999,
              padding: "16px 40px 22px",
              ...display(84, 800, C.white),
              letterSpacing: "-0.025em",
              boxShadow: "0 20px 30px rgba(0,0,0,0.25)",
            }}
          >
            Great<span style={{ color: C.lime }}>.</span>
          </div>
        </div>
      </AbsoluteFill>

      {/* typography */}
      <AbsoluteFill style={{ transform: `scale(${cam * 1.01})` }}>
        <div style={{ position: "absolute", left: 92, top: 300 }}>
          <div style={{ ...display(68, 500), letterSpacing: "-0.035em", display: "flex", gap: 18 }}>
            <Word t={t} t0={W_.youve} mode="blur" dur={0.45}>
              You’ve
            </Word>
            <Word t={t} t0={W_.got} mode="blur" dur={0.45}>
              got
            </Word>
          </div>
          <div style={{ ...display(196, 800), marginTop: 18 }}>
            <Highlight t={t} t0={W_.fiveStar + 0.22} inset={[0.2, 0.02]}>
              <Chars text="five-star" t={t} t0={W_.fiveStar} stagger={0.03} trackFrom={0.12} trackTo={-0.022} />
            </Highlight>
          </div>
          <div style={{ ...display(196, 800), marginTop: 4 }}>
            <Chars text="reviews." t={t} t0={W_.reviews} stagger={0.03} trackFrom={0.12} trackTo={-0.022} />
          </div>
        </div>
        <Mono
          size={15}
          color={C.grey}
          style={{ position: "absolute", left: 96, top: 780, opacity: ramp(t, 1.3, 1.7) }}
        >
          ★★★★★ — the bare minimum
        </Mono>
      </AbsoluteFill>
      <Grain opacity={0.16} />
    </AbsoluteFill>
  );
};
