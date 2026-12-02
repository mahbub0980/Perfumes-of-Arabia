import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F, FX, W_ } from "../lib/theme";
import { EASE, lerp, map, ramp, spr, SPRINGS } from "../lib/motion";
import { Furniture, Grain, GridPaper, Mono, Vignette } from "../components/primitives";
import { Chars, Word, display } from "../components/type";

// Final logo placement (preserves original 1685×438 proportions)
const LOGO_W = 860;
const LOGO_H = (LOGO_W * 438) / 1685;
const LOGO_X = 540 - LOGO_W / 2;
const LOGO_Y = 760 - LOGO_H / 2;
const K = LOGO_W / 1685;
// lime quarter-disc in the logo: flat top & right edges, centre at its top-right corner
const Q = { cx: LOGO_X + 302 * K, cy: LOGO_Y + 6 * K, r: 132 * K };
const WORDMARK_FRAC = 318 / 438; // rows above "STUDIO"

const ROWS = 14;
const ROW_H = 132;
const HERO_ROW = 6;

export const Scene5: React.FC<{ t: number }> = ({ t }) => {
  // --- lime flood (black → lime)
  const flood = ramp(t, FX.limeFlood - 0.24, FX.limeFlood + 0.08, EASE.in);
  // --- collapse (lime plane → logo quarter)
  const col = ramp(t, FX.logoCollapse, FX.logoReveal + 0.12, Easing2);
  const floodR = lerp(0, 2300, flood);
  const collapseR = lerp(2300, Q.r, col);
  const r = t < FX.logoCollapse ? floodR : collapseR;
  const cx = t < FX.logoCollapse ? 540 : lerp(540, Q.cx, ramp(t, FX.logoCollapse, FX.logoCollapse + 0.25, EASE.out));
  const cy = t < FX.logoCollapse ? 900 : lerp(900, Q.cy, ramp(t, FX.logoCollapse, FX.logoCollapse + 0.25, EASE.out));
  // insets that shrink the circle into a quarter (bottom-left quadrant of centre point)
  const qTop = t < FX.logoCollapse ? 0 : lerp(0, Q.cy, ramp(t, FX.logoCollapse + 0.08, FX.logoReveal + 0.1, EASE.inOut));
  const qRight = t < FX.logoCollapse ? 0 : lerp(0, 1080 - Q.cx, ramp(t, FX.logoCollapse + 0.08, FX.logoReveal + 0.1, EASE.inOut));
  const limeText = 1 - ramp(t, FX.logoCollapse - 0.05, FX.logoCollapse + 0.22, EASE.in);

  // --- logo reveal
  const wm = ramp(t, FX.logoReveal, FX.logoReveal + 0.55, EASE.expo);
  const studio = ramp(t, FX.logoReveal + 0.25, FX.logoReveal + 0.95, EASE.out);
  const logoPush = 1 + ramp(t, FX.logoReveal, 20, EASE.out) * 0.035;
  const ctaPill = spr(t, FX.cta - 0.06, SPRINGS.snap);
  const rule = ramp(t, FX.logoReveal + 0.35, FX.logoReveal + 0.9, EASE.expo);

  // --- STOP / BLENDING IN
  const stop = spr(t, W_.stop, SPRINGS.pop);
  const rowsIn = ramp(t, 15.0, 15.25, EASE.out);
  const blackOut = ramp(t, FX.limeFlood - 0.2, FX.limeFlood + 0.1);

  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      {/* ================= BLACK: STOP BLENDING IN ================= */}
      {t < FX.limeFlood + 0.15 && (
        <AbsoluteFill style={{ opacity: 1 - blackOut * 0.4 }}>
          {Array.from({ length: ROWS }).map((_, i) => {
            const dir = i % 2 ? 1 : -1;
            const drift = (t - 15) * 70 * dir + (i % 3) * -140;
            const isHero = i === HERO_ROW;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: -400,
                  top: 40 + i * ROW_H,
                  whiteSpace: "nowrap",
                  transform: `translateX(${drift}px) translateY(${(1 - rowsIn) * (i % 2 ? 40 : -40)}px)`,
                  opacity: rowsIn * (isHero ? 0 : 1),
                  ...display(124, 800, i % 4 === 1 ? "#202020" : "#171717"),
                  letterSpacing: "-0.025em",
                }}
              >
                BLENDING IN — BLENDING IN — BLENDING IN — BLENDING IN
              </div>
            );
          })}
          <Vignette strength={0.9} />
          {/* hero row: the one that refuses to blend */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 40 + HERO_ROW * ROW_H, textAlign: "center", ...display(124, 800, C.white), letterSpacing: "-0.025em" }}>
            <Chars text="BLENDING IN." t={t} t0={W_.blending} stagger={0.022} dur={0.45} trackFrom={0.25} trackTo={-0.022} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 40 + HERO_ROW * ROW_H - 300,
              textAlign: "center",
              ...display(300, 900, C.white),
              letterSpacing: "-0.025em",
              transform: `scale(${lerp(1.9, 1, stop)})`,
              opacity: map(stop, 0, 0.15, 0, 1),
              filter: `blur(${Math.max(0, 1 - stop * 1.3) * 12}px)`,
            }}
          >
            STOP<span style={{ color: C.lime }}>.</span>
          </div>
        </AbsoluteFill>
      )}

      {/* ================= LIME: BECOME THE CHOICE ================= */}
      {t >= FX.limeFlood - 0.24 && t < FX.logoReveal + 0.14 && (
        <AbsoluteFill
          style={{
            clipPath: `circle(${r}px at ${cx}px ${cy}px)`,
          }}
        >
          <AbsoluteFill style={{ clipPath: `inset(${qTop}px ${qRight}px 0px 0px)` }}>
            <AbsoluteFill style={{ background: C.lime }} />
            <AbsoluteFill
              style={{
                opacity: limeText,
                transformOrigin: `${Q.cx}px ${Q.cy}px`,
                transform: `scale(${lerp(1, 0.3, 1 - limeText)})`,
              }}
            >
              <GridPaper color="transparent" line="rgba(10,10,10,0.07)" />
              <Furniture scene="SCN 05 / 05" color={C.ink} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center" }}>
                <div style={{ ...display(212, 900), letterSpacing: "-0.025em" }}>
                  <Chars text="BECOME" t={t} t0={W_.become} stagger={0.03} trackFrom={0.3} trackTo={-0.022} />
                </div>
                <div style={{ ...display(78, 500), letterSpacing: "-0.04em", marginTop: 26 }}>
                  <Word t={t} t0={W_.the} mode="blur" dur={0.35}>
                    the
                  </Word>
                </div>
                <div style={{ ...display(212, 900), letterSpacing: "-0.025em", marginTop: 14, position: "relative", display: "inline-block" }}>
                  <Chars text="CHOICE." t={t} t0={W_.choice} stagger={0.03} trackFrom={0.3} trackTo={-0.022} />
                  {/* hand-drawn selection ellipse */}
                  <svg
                    width={980}
                    height={360}
                    viewBox="0 0 980 360"
                    style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%) rotate(-5deg)", overflow: "visible" }}
                  >
                    <ellipse
                      cx={490}
                      cy={180}
                      rx={470}
                      ry={160}
                      fill="none"
                      stroke={C.ink}
                      strokeWidth={7}
                      pathLength={1}
                      strokeDasharray={`${ramp(t, 17.2, 17.58, EASE.inOut) * 1.06} 2`}
                      
                    />
                  </svg>
                </div>
              </div>
            </AbsoluteFill>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* ================= LOGO + CTA ================= */}
      {t >= FX.logoReveal - 0.05 && (
        <AbsoluteFill style={{ transform: `scale(${logoPush})`, transformOrigin: "540px 860px" }}>
          <Furniture scene="NOFORM STUDIO" color="rgba(246,244,239,0.5)" barcode={false} opacity={ramp(t, 18.2, 18.6)} />
          {/* wordmark — wipe from the lime quarter outward */}
          <div style={{ position: "absolute", left: LOGO_X, top: LOGO_Y, width: LOGO_W, height: LOGO_H }}>
            <Img
              src={staticFile("brand/logo-quarter-mask.png")}
              style={{ position: "absolute", inset: 0, width: LOGO_W, height: LOGO_H, opacity: t >= FX.logoReveal + 0.1 ? 1 : 0 }}
            />
            <Img
              src={staticFile("brand/logo-white.png")}
              style={{
                position: "absolute",
                inset: 0,
                width: LOGO_W,
                height: LOGO_H,
                clipPath: `inset(0 ${(1 - wm) * 100}% ${(1 - WORDMARK_FRAC) * 100}% 0)`,
              }}
            />
            <Img
              src={staticFile("brand/logo-white.png")}
              style={{
                position: "absolute",
                inset: 0,
                width: LOGO_W,
                height: LOGO_H,
                clipPath: `inset(${WORDMARK_FRAC * 100}% 0 0 0)`,
                opacity: studio,
                transformOrigin: "50% 90%",
                transform: `scaleX(${lerp(1.18, 1, studio)})`,
                filter: `blur(${(1 - studio) * 6}px)`,
              }}
            />
          </div>
          <div style={{ position: "absolute", left: LOGO_X, top: LOGO_Y + LOGO_H + 70, width: LOGO_W, height: 2, background: "rgba(246,244,239,0.25)", transformOrigin: "0 50%", transform: `scaleX(${rule})` }} />

          {/* CTA */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative", padding: "30px 54px 34px" }}>
              <div style={{ position: "absolute", inset: 0, background: C.lime, borderRadius: 999, transform: `scaleX(${ctaPill})`, transformOrigin: "50% 50%" }} />
              <div style={{ position: "relative", ...display(76, 900, C.ink), letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>
                <Chars text="DROP A MESSAGE" t={t} t0={FX.cta} stagger={0.022} dur={0.45} trackFrom={0.15} trackTo={-0.022} />
              </div>
            </div>
          </div>
          <Mono size={17} color="rgba(246,244,239,0.75)" style={{ position: "absolute", left: 0, right: 0, top: 1230, textAlign: "center", opacity: ramp(t, FX.cta + 0.35, FX.cta + 0.7) }}>
            Websites that get you chosen
          </Mono>
        </AbsoluteFill>
      )}
      <Grain opacity={0.2} />
    </AbsoluteFill>
  );
};

// fast-in, soft-landing collapse curve
const Easing2 = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) * 0.15 + EASE.expo(x) * 0.85;
