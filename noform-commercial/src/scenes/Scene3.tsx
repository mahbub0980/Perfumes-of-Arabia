import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FX, W_ } from "../lib/theme";
import { EASE, lerp, map, ramp, shutter, spr } from "../lib/motion";
import { DirBlur, Furniture, Grain, GridPaper, Mono, PaperTone, Ring } from "../components/primitives";
import { Chars, Highlight, Strike, Word, display } from "../components/type";
import { BrowserWindow, Cursor, Device } from "../components/objects";
import { SearchScreen, StrongSite, STRONG_BTN, WeakSite } from "../sites";

const MON = { x: 90, y: 830, w: 900 };
// Browser windows that lift out of the monitor
const WIN_W = 520;
const WIN_H = Math.round((WIN_W * 900) / 1280 + WIN_W * 0.052);
const STRONG_C = { x: 735, y: 1110 };
const WEAK_C = { x: 300, y: 955 };

const strongScale = (t: number) => lerp(1, 1.1, ramp(t, 9.4, 10.0, EASE.inOut)) + ramp(t, FX.cursorClick, FX.cursorClick + 0.4, EASE.out) * 0.04;

/** Where the BOOK NOW button lands on screen (cursor target). */
const btnPoint = (t: number) => {
  const s = strongScale(t);
  const sc = WIN_W / 1280;
  const bar = WIN_W * 0.052;
  const lx = (STRONG_BTN.x + STRONG_BTN.w * 0.62) * sc;
  const ly = bar + (STRONG_BTN.y + STRONG_BTN.h * 0.55) * sc;
  return { x: STRONG_C.x + (lx - WIN_W / 2) * s, y: STRONG_C.y + (ly - WIN_H / 2) * s };
};

const cursorPos = (t: number) => {
  const p = ramp(t, 9.15, 10.02, EASE.inOut);
  const b = btnPoint(10.02);
  const start = { x: 1010, y: 1620 };
  const ctrl = { x: 1040, y: 1180 };
  const u = 1 - p;
  return {
    x: u * u * start.x + 2 * u * p * ctrl.x + p * p * b.x,
    y: u * u * start.y + 2 * u * p * ctrl.y + p * p * b.y,
  };
};

export const Scene3: React.FC<{ t: number }> = ({ t }) => {
  // camera: gentle drift, then violent push into the chosen website
  const push = ramp(t, FX.pushIn, 11.0, EASE.in);
  const camS = 1 + ramp(t, 6.0, 10.5, EASE.inOut) * 0.03;
  const zoom = camS * lerp(1, 9, push);
  const focus = { x: STRONG_C.x, y: STRONG_C.y };

  // monitor entrance
  const m = spr(t, FX.monitorIn, { damping: 17, stiffness: 85, mass: 1 });
  const monY = lerp(760, 0, m);
  const monBlur = shutter((tt) => lerp(760, 0, spr(tt, FX.monitorIn, { damping: 17, stiffness: 85, mass: 1 })), t, 0.3);

  // customer cutout (halftone) — enters, then leaves when results land
  const manIn = spr(t, 6.08, { damping: 20, stiffness: 90 });
  const manOut = ramp(t, 7.35, 7.85, EASE.in);
  const manX = (tt: number) => lerp(-520, 0, spr(tt, 6.08, { damping: 20, stiffness: 90 })) - ramp(tt, 7.35, 7.85, EASE.in) * 700;

  // windows lift out of the monitor
  const wS = spr(t, FX.splitSites, { damping: 18, stiffness: 110 });
  const wW = spr(t, FX.splitSites + 0.1, { damping: 18, stiffness: 110 });
  const chosen = ramp(t, 9.4, 10.0, EASE.inOut);
  const after = ramp(t, FX.cursorClick, FX.cursorClick + 0.5, EASE.out);
  const sS = strongScale(t);

  const cur = cursorPos(t);
  const cursorOn = t >= 9.12 && t < FX.pushIn + 0.2;
  const press = t >= FX.cursorClick ? Math.max(0, 1 - (t - FX.cursorClick) / 0.16) : 0;
  const cbx = shutter((tt) => cursorPos(tt).x, t, 0.3, 14);
  const cby = shutter((tt) => cursorPos(tt).y, t, 0.3, 14);

  // text phases
  const phase1Out = 8.78;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.paper }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${focus.x}px ${focus.y}px`,
          transform: `scale(${zoom})`,
          filter: push > 0.05 ? `blur(${push * 6}px)` : undefined,
        }}
      >
        <GridPaper offsetY={-t * 10} />
        <PaperTone />
        <Ring size={1500} stroke={2} color="rgba(10,10,10,0.14)" x={980} y={640} rotate={t * 8} dash="6 14" />
        <Ring size={760} stroke={90} color="#E2DED5" x={1040} y={1420} rotate={-30 + t * 5} dash="900 2000" />
        <Furniture scene="SCN 03 / 05" />

        {/* ---- monitor (photographic cutout) */}
        <DirBlur id="mon" by={monBlur} style={{ position: "absolute", left: MON.x, top: MON.y, transform: `translateY(${monY}px) rotate(${(1 - m) * 6}deg)` }}>
          <Device kind="monitor" width={MON.w} designWidth={1280} shadow={0.9}>
            <SearchScreen t={t} typing={FX.typing} resultsAt={FX.results} />
          </Device>
        </DirBlur>

        {/* ---- customer (halftone cutout) */}
        {t < 8.0 && (
          <DirBlur id="man" bx={shutter(manX, t, 0.35)} style={{ position: "absolute", left: -70, top: 1150, transform: `translateX(${manX(t)}px)`, opacity: manIn > 0 ? 1 - manOut * 0.2 : 0 }}>
            <Img src={staticFile("img/man-halftone.png")} style={{ width: 520, display: "block" }} />
          </DirBlur>
        )}
        {t >= 6.3 && t < 7.6 && (
          <Mono size={15} color={C.ink} style={{ position: "absolute", left: 400, top: 1520, opacity: ramp(t, 6.3, 6.5) * (1 - ramp(t, 7.3, 7.5)) }}>
            ● Customer, searching now
          </Mono>
        )}

        {/* ---- two similar businesses, two very different websites */}
        <div style={{ position: "absolute", inset: 0, perspective: 1400 }}>
          <div
            style={{
              position: "absolute",
              left: WEAK_C.x - WIN_W / 2,
              top: WEAK_C.y - WIN_H / 2,
              transform: `translate(${lerp(110, 0, wW) - after * 160}px, ${lerp(140, 0, wW) + after * 40}px) scale(${lerp(0.55, 0.92, wW) - chosen * 0.08}) rotateY(${lerp(0, 24, wW) + chosen * 10}deg) rotateZ(${-2 - after * 4}deg)`,
              opacity: (t >= FX.splitSites + 0.1 ? 1 : 0) * lerp(1, 0.45, after),
              filter: `grayscale(${after}) brightness(${1 - after * 0.15}) blur(${after * 1.5}px)`,
            }}
          >
            <BrowserWindow width={WIN_W} height={WIN_H} dark={false} url="barbershop-no1.example">
              <WeakSite />
            </BrowserWindow>
            <Mono size={14} color={C.ink} style={{ marginTop: 16, opacity: wW }}>
              Barbershop No.1 — 4.9 ★
            </Mono>
          </div>
          <div
            style={{
              position: "absolute",
              left: STRONG_C.x - WIN_W / 2,
              top: STRONG_C.y - WIN_H / 2,
              transform: `translate(${lerp(-80, 0, wS)}px, ${lerp(140, 0, wS)}px) scale(${lerp(0.55, 1, wS) * sS}) rotateY(${lerp(0, -16, wS) * (1 - chosen)}deg) rotateZ(${lerp(3, 1.5, wS) * (1 - chosen)}deg)`,
              opacity: t >= FX.splitSites ? 1 : 0,
            }}
          >
            <BrowserWindow width={WIN_W} height={WIN_H} dark url="barbershop-no2.example">
              <StrongSite t={t} pressAt={FX.cursorClick} />
            </BrowserWindow>
            <Mono size={14} color={C.ink} style={{ marginTop: 16, opacity: wS * (1 - push) }}>
              Barbershop No.2 — 4.9 ★
            </Mono>
          </div>
        </div>

        {/* ---- cursor makes the choice */}
        {cursorOn && (
          <DirBlur id="cur" bx={cbx} by={cby} style={{ position: "absolute", left: cur.x - 14, top: cur.y - 6 }}>
            <Cursor size={70} pressed={press} hand={t > 9.9} />
          </DirBlur>
        )}
      </AbsoluteFill>

      {/* ---- typography (not affected by push so it can exit cleanly) */}
      <AbsoluteFill style={{ opacity: 1 - push }}>
        {t < 9.32 && (
          <div style={{ position: "absolute", left: 92, top: 290 }}>
            <div style={{ ...display(66, 500), letterSpacing: "-0.035em", display: "flex", gap: 16 }}>
              <Word t={t} t0={W_.yourCompetitor} t1={phase1Out}>
                Your
              </Word>
              <Word t={t} t0={W_.competitor} t1={phase1Out + 0.03}>
                competitor
              </Word>
              <Word t={t} t0={W_.doesnt} t1={phase1Out + 0.06}>
                doesn’t
              </Word>
            </div>
            <div style={{ ...display(66, 500), letterSpacing: "-0.035em", marginTop: 6 }}>
              <Word t={t} t0={W_.haveToBe} t1={phase1Out + 0.09}>
                have to be
              </Word>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 22, marginTop: 14 }}>
              <div style={{ ...display(168, 800) }}>
                <Strike t={t} t0={FX.strike} thickness={0.09}>
                  <Chars text="BETTER." t={t} t0={W_.better} t1={phase1Out + 0.12} stagger={0.03} trackFrom={0.2} trackTo={-0.022} />
                </Strike>
              </div>
              <div style={{ ...display(44, 500, C.grey), letterSpacing: "-0.02em", paddingBottom: 18 }}>
                <Word t={t} t0={W_.thanYou} t1={phase1Out + 0.15}>
                  than you.
                </Word>
              </div>
            </div>
          </div>
        )}
        {t >= 9.22 && (
          <div style={{ position: "absolute", left: 92, top: 290 }}>
            <div style={{ ...display(66, 500), letterSpacing: "-0.035em" }}>
              <Word t={t} t0={W_.just} mode="blur" dur={0.4}>
                Just
              </Word>
            </div>
            <div style={{ ...display(150, 900), marginTop: 14 }}>
              <Highlight t={t} t0={W_.easier + 0.2} inset={[0.18, 0.0]}>
                <Chars text="EASIER" t={t} t0={W_.easier} stagger={0.03} trackFrom={0.25} trackTo={-0.022} />
              </Highlight>
            </div>
            <div style={{ ...display(150, 900), marginTop: 6 }}>
              <Highlight t={t} t0={W_.choose + 0.05} inset={[0.18, 0.0]}>
                <Chars text="TO CHOOSE." t={t} t0={W_.toChoose} stagger={0.03} trackFrom={0.25} trackTo={-0.022} />
              </Highlight>
            </div>
          </div>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: C.ink, opacity: map(push, 0.55, 1, 0, 1) }} />
      <Grain opacity={0.16} />
    </AbsoluteFill>
  );
};
