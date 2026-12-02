import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BEATS, C, W_ } from "../lib/theme";
import { EASE, lerp, ramp, shutter, spr } from "../lib/motion";
import { DirBlur, Furniture, Grain, GridPaper, Mono, Ring, Vignette } from "../components/primitives";
import { Chars, Word, display } from "../components/type";
import { BrowserWindow, Cursor } from "../components/objects";
import { Chip, PROJECTS, PROJECT_META } from "../projects";

const SWITCH = 12.85; // project 1 → project 2
const TAP = 14.2; // the ACTION tap on a real call-to-action
const WIN = { x: 80, y: 700, w: 920, h: 472 };
const DESIGN_W = 1600;

const BigWord: React.FC<{ t: number; t0: number; t1?: number; text: string; color: string; index: number }> = ({ t, t0, t1, text, color, index }) => {
  if (t < t0 - 0.05 || (t1 !== undefined && t > t1 + 0.5)) return null;
  return (
    <div style={{ position: "absolute", left: 92, top: 300 }}>
      <Mono size={15} color="rgba(246,244,239,0.6)" style={{ marginBottom: 18, opacity: ramp(t, t0, t0 + 0.2) * (t1 ? 1 - ramp(t, t1, t1 + 0.2) : 1) }}>
        0{index} / 03
      </Mono>
      <div style={{ ...display(156, 900, color), letterSpacing: "-0.03em" }}>
        <Chars text={text} t={t} t0={t0} t1={t1} stagger={0.022} dur={0.45} trackFrom={0.3} trackTo={-0.03} trackDur={0.7} ease={EASE.expo} />
      </div>
    </div>
  );
};

/** A real UI fragment lifted off the page and floating above it. */
const FloatingChip: React.FC<{ t: number; chip: Chip; out: number; press?: number; idx: number }> = ({ t, chip, out, press = 0, idx }) => {
  const m = PROJECT_META[chip.key];
  const h = (chip.width * m.h) / m.w;
  const p = spr(t, chip.at, { damping: 15, stiffness: 150 });
  const drift = Math.sin((t - chip.at) * 1.6 + idx) * 6;
  if (t < chip.at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: chip.x,
        top: chip.y + lerp(90, 0, p) + drift + out * 60,
        width: chip.width,
        height: h,
        transform: `perspective(900px) rotateX(${lerp(40, 8, p)}deg) rotateZ(${(idx % 2 ? 2.5 : -3) * p}deg) scale(${lerp(0.6, 1, p) * (1 - press * 0.07) * (1 - out * 0.3)})`,
        opacity: Math.min(1, p * 2) * (1 - out),
        borderRadius: 999,
        overflow: "hidden",
        boxShadow: "0 40px 70px rgba(0,0,0,0.65), 0 0 0 1.5px rgba(255,255,255,0.14)",
        filter: out > 0 ? `blur(${out * 8}px)` : undefined,
      }}
    >
      <Img src={staticFile(`projects/${chip.key}.png`)} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
};

export const Scene4: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 11.0;
  const enter = ramp(t, t0, t0 + 0.75, EASE.expo);
  const winScale = (tt: number) => lerp(3.2, 1, ramp(tt, t0, t0 + 0.75, EASE.expo));
  const winBlur = shutter((tt) => winScale(tt) * 300, t, 0.08, 16);
  const punch = ["attention", "trust", "action"].reduce((acc, k) => {
    const b = BEATS[k as keyof typeof BEATS];
    return acc + (t >= b ? Math.exp(-(t - b) * 9) * 0.025 : 0);
  }, 0);
  const exit = ramp(t, 14.55, 14.8, EASE.in);

  const proj = t < SWITCH ? 0 : 1;
  const project = PROJECTS[proj];
  const wipe = ramp(t, SWITCH, SWITCH + 0.34, EASE.expo);
  const visibleH = ((WIN.h - WIN.w * 0.052) * DESIGN_W) / WIN.w;
  const stackH = (p: number) => PROJECTS[p].sections.reduce((a, k) => a + PROJECT_META[k].h, 0);
  const scrollFor = (p: number, tt: number) =>
    p === 0 ? 0 : -Math.max(0, stackH(1) - visibleH) * ramp(tt, 13.05, 14.45, EASE.inOut);
  const kenBurns = (p: number, tt: number) => (p === 0 ? 1 + ramp(tt, 11.0, 13.2, EASE.linear) * 0.09 : 1);
  const scrollBlur = proj === 1 ? shutter((tt) => scrollFor(1, tt) * (WIN.w / DESIGN_W), t, 0.35, 10) : 0;

  // cursor that delivers the ACTION tap on "LET'S CREATE"
  const target = PROJECTS[1].chips[0];
  const tm = PROJECT_META[target.key];
  const tgt = { x: target.x + target.width * 0.86, y: target.y + ((target.width * tm.h) / tm.w) * 0.55 };
  const cp = ramp(t, 13.78, 14.16, EASE.inOut);
  const cur = { x: lerp(1060, tgt.x, cp), y: lerp(1560, tgt.y, cp) + Math.sin(cp * Math.PI) * -40 };
  const press = t >= TAP ? Math.max(0, 1 - (t - TAP) / 0.18) : 0;
  const ripple = ramp(t, TAP, TAP + 0.6, EASE.out);

  const page = (p: number) => (
    <div style={{ transform: `translateY(${scrollFor(p, t)}px) scale(${kenBurns(p, t)})`, transformOrigin: "50% 45%" }}>
      {PROJECTS[p].sections.map((k) => (
        <Img key={k} src={staticFile(`projects/${k}.jpg`)} style={{ width: DESIGN_W, display: "block" }} />
      ))}
    </div>
  );

  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${(1 + punch) * lerp(1, 0.86, exit)})`, opacity: 1 - exit, filter: exit > 0 ? `blur(${exit * 10}px)` : undefined }}>
        <GridPaper color={C.ink} line="rgba(246,244,239,0.045)" offsetY={-t * 16} />
        <Ring size={1700} stroke={1.5} color="rgba(246,244,239,0.16)" x={540} y={980} rotate={t * 10} dash="2 16" />
        <Ring size={1100} stroke={1} color="rgba(246,244,239,0.10)" x={540} y={980} />
        <Ring size={1420} stroke={3} color={C.lime} x={540} y={980} progress={ramp(t, BEATS.action, BEATS.action + 0.6, EASE.out)} rotate={-90} opacity={0.9} />
        <Vignette strength={0.7} />
        <Furniture scene="SCN 04 / 05" color="rgba(246,244,239,0.55)" caption="Selected work" />

        {/* ---- real project, in a 3D browser window */}
        <div style={{ position: "absolute", inset: 0, perspective: 1800 }}>
          <DirBlur
            id="desk"
            bx={winBlur}
            by={winBlur + scrollBlur}
            style={{
              position: "absolute",
              left: WIN.x,
              top: WIN.y,
              transformOrigin: "50% 40%",
              transform: `scale(${winScale(t)}) rotateY(${lerp(0, -10, enter)}deg) rotateX(${lerp(0, 8, enter)}deg) translateY(${(t - t0) * -10}px)`,
            }}
          >
            <BrowserWindow width={WIN.w} height={WIN.h} dark url={project.name} designWidth={DESIGN_W}>
              <div style={{ position: "relative", height: visibleH, overflow: "hidden" }}>
                {proj === 1 && wipe < 1 && <div style={{ position: "absolute", inset: 0 }}>{page(0)}</div>}
                <div style={{ position: "absolute", inset: 0, clipPath: proj === 1 ? `inset(${(1 - wipe) * 100}% 0 0 0)` : undefined }}>
                  {page(proj)}
                </div>
              </div>
            </BrowserWindow>
          </DirBlur>
          <Mono size={15} color="rgba(246,244,239,0.75)" style={{ position: "absolute", left: 92, top: 652, opacity: enter }}>
            Project 0{proj + 1} — {project.name} / {project.type}
          </Mono>
        </div>

        {/* ---- floating real UI fragments */}
        {PROJECTS[0].chips.map((c, i) => (
          <FloatingChip key={c.key} t={t} chip={c} idx={i} out={ramp(t, SWITCH - 0.1, SWITCH + 0.2, EASE.in)} />
        ))}
        {PROJECTS[1].chips.map((c, i) => (
          <FloatingChip key={c.key} t={t} chip={c} idx={i + 1} out={0} press={i === 0 ? press : 0} />
        ))}
        {t >= TAP && (
          <div
            style={{
              position: "absolute",
              left: tgt.x - 190 * ripple,
              top: tgt.y - 190 * ripple,
              width: 380 * ripple,
              height: 380 * ripple,
              borderRadius: 999,
              border: `6px solid ${C.lime}`,
              opacity: 1 - ripple,
            }}
          />
        )}
        {t >= 13.75 && t < 14.6 && (
          <DirBlur id="cur4" bx={shutter((tt) => lerp(1060, tgt.x, ramp(tt, 13.78, 14.16, EASE.inOut)), t, 0.3, 12)} style={{ position: "absolute", left: cur.x - 22, top: cur.y - 8 }}>
            <Cursor size={78} hand pressed={press} />
          </DirBlur>
        )}

        {/* ---- copy */}
        {t < 12.05 && (
          <div style={{ position: "absolute", left: 92, top: 300, ...display(72, 500, C.white), letterSpacing: "-0.02em" }}>
            <div style={{ display: "flex", gap: 18 }}>
              <Word t={t} t0={W_.we} t1={11.86}>
                We
              </Word>
              <Word t={t} t0={W_.build} t1={11.88}>
                build
              </Word>
            </div>
            <div style={{ marginTop: 6 }}>
              <Word t={t} t0={W_.websites} t1={11.9}>
                <span style={{ fontWeight: 800 }}>websites.</span>
              </Word>
            </div>
          </div>
        )}
        <BigWord t={t} t0={BEATS.attention} t1={BEATS.trust - 0.34} text="ATTENTION." color={C.white} index={1} />
        <BigWord t={t} t0={BEATS.trust} t1={BEATS.action - 0.34} text="TRUST." color={C.white} index={2} />
        <BigWord t={t} t0={BEATS.action} text="ACTION." color={C.lime} index={3} />
        <div style={{ position: "absolute", left: 96, top: 540, display: "flex", flexDirection: "column", gap: 10 }}>
          <Mono size={17} color={C.white} style={{ opacity: ramp(t, W_.first, W_.first + 0.25), transform: `translateX(${(1 - ramp(t, W_.first, W_.first + 0.4)) * -30}px)` }}>
            → First impressions
          </Mono>
          <Mono size={17} color={C.lime} style={{ opacity: ramp(t, W_.paying, W_.paying + 0.25), transform: `translateX(${(1 - ramp(t, W_.paying, W_.paying + 0.4)) * -30}px)` }}>
            → Paying customers
          </Mono>
        </div>
      </AbsoluteFill>
      <Grain opacity={0.22} />
    </AbsoluteFill>
  );
};
