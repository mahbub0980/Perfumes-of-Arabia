import React from "react";
import { AbsoluteFill } from "remotion";
import { BEATS, C, W_ } from "../lib/theme";
import { EASE, lerp, map, ramp, shutter, spr } from "../lib/motion";
import { DirBlur, Furniture, Grain, GridPaper, Mono, Ring, Vignette } from "../components/primitives";
import { Chars, Word, display } from "../components/type";
import { BrowserWindow, Device } from "../components/objects";
import { ProjectPage } from "../sites";
import { PROJECTS } from "../projects";

const SWITCH = 12.85; // project 1 → project 2
const TAP = 14.2; // booking button tap on the phone

const BigWord: React.FC<{ t: number; t0: number; t1?: number; text: string; color: string; index: number }> = ({ t, t0, t1, text, color, index }) => {
  if (t < t0 - 0.05 || (t1 !== undefined && t > t1 + 0.5)) return null;
  return (
    <div style={{ position: "absolute", left: 92, top: 300 }}>
      <Mono size={15} color="rgba(246,244,239,0.6)" style={{ marginBottom: 18, opacity: ramp(t, t0, t0 + 0.2) * (t1 ? 1 - ramp(t, t1, t1 + 0.2) : 1) }}>
        0{index} / 03
      </Mono>
      <div style={{ ...display(162, 900, color), letterSpacing: "-0.06em" }}>
        <Chars text={text} t={t} t0={t0} t1={t1} stagger={0.022} dur={0.45} trackFrom={0.3} trackTo={-0.06} trackDur={0.7} ease={EASE.expo} />
      </div>
    </div>
  );
};

export const Scene4: React.FC<{ t: number }> = ({ t }) => {
  const t0 = 11.0;
  // entrance: continues the push from scene 3 (match cut) — big → settled
  const enter = ramp(t, t0, t0 + 0.75, EASE.expo);
  const winScale = (tt: number) => lerp(3.2, 1, ramp(tt, t0, t0 + 0.75, EASE.expo));
  const winBlur = shutter((tt) => winScale(tt) * 300, t, 0.08, 16);
  // beat punches
  const punch = ["attention", "trust", "action"].reduce((acc, k) => {
    const b = BEATS[k as keyof typeof BEATS];
    return acc + (t >= b ? Math.exp(-(t - b) * 9) * 0.025 : 0);
  }, 0);
  const exit = ramp(t, 14.55, 14.8, EASE.in);

  const proj = t < SWITCH ? 0 : 1;
  const project = PROJECTS[proj];
  const scrollD =
    proj === 0 ? lerp(0, -880, ramp(t, 11.55, 12.75, EASE.inOut)) : lerp(0, -620, ramp(t, 13.25, 14.3, EASE.inOut));
  const wipe = ramp(t, SWITCH, SWITCH + 0.32, EASE.expo);
  // phone
  const ph = spr(t, 11.3, { damping: 17, stiffness: 95 });
  const phX = (tt: number) => lerp(520, 0, spr(tt, 11.3, { damping: 17, stiffness: 95 }));
  const scrollM = proj === 0 ? lerp(0, -300, ramp(t, 11.9, 12.7, EASE.inOut)) : lerp(-240, 0, ramp(t, 13.4, 14.05, EASE.inOut));
  const tapP = ramp(t, TAP, TAP + 0.55, EASE.out);

  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${(1 + punch) * lerp(1, 0.86, exit)})`, opacity: 1 - exit, filter: exit > 0 ? `blur(${exit * 10}px)` : undefined }}>
        <GridPaper color={C.ink} line="rgba(246,244,239,0.045)" offsetY={-t * 16} />
        <Ring size={1700} stroke={1.5} color="rgba(246,244,239,0.16)" x={540} y={980} rotate={t * 10} dash="2 16" />
        <Ring size={1100} stroke={1} color="rgba(246,244,239,0.10)" x={540} y={980} />
        <Ring size={1420} stroke={3} color={C.lime} x={540} y={980} progress={ramp(t, BEATS.action, BEATS.action + 0.6, EASE.out)} rotate={-90} opacity={0.9} />
        <Vignette strength={0.7} />
        <Furniture scene="SCN 04 / 05" color="rgba(246,244,239,0.55)" caption="Selected work" />

        {/* ---- desktop browser (3D, parallax) */}
        <div style={{ position: "absolute", inset: 0, perspective: 1800 }}>
          <DirBlur
            id="desk"
            bx={winBlur}
            by={winBlur}
            style={{
              position: "absolute",
              left: 70,
              top: 690,
              transformOrigin: "50% 40%",
              transform: `scale(${winScale(t)}) rotateY(${lerp(0, -13, enter)}deg) rotateX(${lerp(0, 7, enter)}deg) translateY(${(t - t0) * -10}px)`,
            }}
          >
            <BrowserWindow width={860} height={590} dark url={project.url} designWidth={1280}>
              <div style={{ position: "relative" }}>
                {/* previous project under the wipe */}
                {proj === 1 && wipe < 1 && (
                  <div style={{ position: "absolute", inset: 0, transform: `translateY(-880px)` }}>
                    <ProjectPage project={PROJECTS[0]} t={t} />
                  </div>
                )}
                <div
                  style={{
                    transform: `translateY(${scrollD}px)`,
                    clipPath: proj === 1 ? `inset(${(1 - wipe) * 100}% 0 0 0)` : undefined,
                    position: "relative",
                  }}
                >
                  <ProjectPage project={project} t={t} />
                </div>
              </div>
            </BrowserWindow>
          </DirBlur>
          <Mono size={14} color="rgba(246,244,239,0.7)" style={{ position: "absolute", left: 92, top: 650, opacity: enter }}>
            Project 0{proj + 1} — {project.name} / {project.type}
          </Mono>
        </div>

        {/* ---- phone (photographic cutout) with mobile layout */}
        <DirBlur
          id="phone"
          bx={shutter(phX, t, 0.35)}
          style={{
            position: "absolute",
            left: 705,
            top: 880,
            transform: `translateX(${phX(t)}px) rotate(${lerp(14, 5, ph)}deg) translateY(${(t - t0) * -14}px)`,
          }}
        >
          <Device kind="phone" width={320} designWidth={390} shadow={1.2}>
            <div style={{ transform: `translateY(${scrollM}px)` }}>
              <ProjectPage project={project} mobile t={t} pressAt={TAP} />
            </div>
            {t >= TAP - 0.25 && (
              <>
                <div
                  style={{
                    position: "absolute",
                    left: 120 - 26,
                    top: 672 - 26,
                    width: 52,
                    height: 52,
                    borderRadius: 99,
                    background: "rgba(255,255,255,0.55)",
                    transform: `scale(${t < TAP ? map(t, TAP - 0.25, TAP, 1.6, 1) : 1 - tapP * 0.3})`,
                    opacity: t < TAP ? map(t, TAP - 0.25, TAP, 0, 1) : 1 - tapP,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 120 - 160 * tapP,
                    top: 672 - 160 * tapP,
                    width: 320 * tapP,
                    height: 320 * tapP,
                    boxShadow: `0 0 0 ${8 * (1 - tapP)}px rgba(214,248,2,0.35)`,
                    borderRadius: 999,
                    border: `6px solid ${C.lime}`,
                    opacity: t >= TAP ? 1 - tapP : 0,
                  }}
                />
              </>
            )}
          </Device>
        </DirBlur>

        {/* ---- copy */}
        {t < 12.05 && (
          <div style={{ position: "absolute", left: 92, top: 300, ...display(72, 500, C.white), letterSpacing: "-0.035em" }}>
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
