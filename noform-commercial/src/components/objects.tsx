import React from "react";
import { Img, staticFile } from "remotion";
import { ASSETS, C, F } from "../lib/theme";
import { EASE, ramp, spr, SPRINGS } from "../lib/motion";

export const STAR_PATH =
  "M50 6 L61.8 36.9 L94.6 38.6 L69.1 59.4 L77.6 91.4 L50 73.4 L22.4 91.4 L30.9 59.4 L5.4 38.6 L38.2 36.9 Z";

export const StarShape: React.FC<{ size: number; fill?: string; stroke?: string; strokeWidth?: number }> = ({
  size,
  fill = "none",
  stroke = "none",
  strokeWidth = 4,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", overflow: "visible" }}>
    <path d={STAR_PATH} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
  </svg>
);

/** A star slot that pops a photographic 3D lime star in at `at`. */
export const StarPop: React.FC<{ t: number; at: number; size: number; slot?: string; seed?: number }> = ({
  t,
  at,
  size,
  slot = C.greyLight,
  seed = 0,
}) => {
  const s = spr(t, at, SPRINGS.pop);
  const rot = (1 - s) * (seed % 2 ? 40 : -40);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - Math.min(1, s * 1.5) }}>
        <StarShape size={size} stroke={slot} strokeWidth={3.5} />
      </div>
      <Img
        src={staticFile("img/star.png")}
        style={{
          position: "absolute",
          left: -size * 0.08,
          top: -size * 0.09,
          width: size * 1.16,
          transform: `scale(${s}) rotate(${rot}deg)`,
          filter: "drop-shadow(0 6px 8px rgba(40,50,0,0.28))",
          opacity: t >= at ? 1 : 0,
        }}
      />
    </div>
  );
};

/** Five-star review card. Light = hero card (scene 1). Dark = competitor clones (scene 2). */
export const ReviewCard: React.FC<{
  t: number;
  variant: "light" | "dark";
  starTimes?: number[];
  photo?: string;
  scoreAt?: number;
  label?: string;
  showTape?: boolean;
}> = ({ t, variant, starTimes = [], photo, scoreAt = -1, label = "Verified review", showTape }) => {
  const dark = variant === "dark";
  const W = 820;
  const Hh = dark ? 560 : 470;
  const score = scoreAt < 0 ? 1 : ramp(t, scoreAt, scoreAt + 0.45, EASE.out);
  const ink = dark ? C.white : C.ink;
  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: Hh,
        borderRadius: 34,
        background: dark ? "#141414" : "#FBFAF6",
        border: dark ? "1.5px solid #2A2A2A" : "1px solid rgba(0,0,0,0.06)",
        boxShadow: dark
          ? "0 40px 80px rgba(0,0,0,0.55)"
          : "0 50px 70px -20px rgba(40,35,25,0.30), 0 12px 24px rgba(40,35,25,0.12)",
        overflow: "hidden",
      }}
    >
      {dark && photo && (
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 210, overflow: "hidden" }}>
          <Img src={staticFile(photo)} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, rgba(20,20,20,0) 50%, rgba(20,20,20,1) 100%)",
            }}
          />
        </div>
      )}
      <div style={{ position: "absolute", left: 48, top: dark ? 230 : 46, right: 48 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {!dark && (
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                overflow: "hidden",
                background: C.paper2,
                flex: "none",
              }}
            >
              <Img
                src={staticFile("img/man-halftone.png")}
                style={{ width: 210, marginLeft: -48, marginTop: -6 }}
              />
            </div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ width: 230, height: 22, borderRadius: 11, background: ink, opacity: 0.88 }} />
            <div
              style={{
                fontFamily: F.mono,
                fontSize: 15,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: dark ? "#8A8A8A" : C.grey,
                marginTop: 14,
              }}
            >
              {label}
            </div>
          </div>
          <div
            style={{
              fontFamily: F.display,
              fontWeight: 800,
              fontSize: 112,
              letterSpacing: "-0.06em",
              color: ink,
              lineHeight: 0.8,
              opacity: score,
              transform: `translateY(${(1 - score) * 30}px)`,
            }}
          >
            5.0
          </div>
        </div>
        <div style={{ display: "flex", gap: dark ? 14 : 20, marginTop: dark ? 34 : 50 }}>
          {[0, 1, 2, 3, 4].map((i) =>
            dark ? (
              <StarShape key={i} size={74} fill="#E9E6DF" />
            ) : (
              <StarPop key={i} t={t} at={starTimes[i] ?? 0} size={104} seed={i} />
            ),
          )}
        </div>
        <div style={{ marginTop: dark ? 30 : 48, display: "flex", flexDirection: "column", gap: 16 }}>
          {[0.94, 0.82, 0.58].map((w, i) => (
            <div
              key={i}
              style={{
                width: `${w * 100}%`,
                height: 15,
                borderRadius: 8,
                background: dark ? "#2A2A2A" : "#E2DED4",
              }}
            />
          ))}
        </div>
      </div>
      {showTape && (
        <Img
          src={staticFile("img/tape.png")}
          style={{ position: "absolute", width: 260, left: W / 2 - 130, top: -40, transform: "rotate(-4deg)", opacity: 0.92 }}
        />
      )}
    </div>
  );
};

/** macOS-style pointer. */
export const Cursor: React.FC<{ size?: number; pressed?: number; hand?: boolean }> = ({ size = 64, pressed = 0, hand }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    style={{
      display: "block",
      transform: `scale(${1 - pressed * 0.14})`,
      transformOrigin: "20% 15%",
      filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.35))",
      overflow: "visible",
    }}
  >
    {hand ? (
      <path
        d="M11 3.5c1.2 0 2 .9 2 2.1V14l.6-.3c.2-1.1 1-1.7 2-1.7 1 0 1.8.7 2 1.6.4-.6 1-.9 1.8-.9 1.1 0 2 .8 2.1 1.9.4-.3.9-.5 1.5-.5 1.2 0 2.1 1 2.1 2.2v6.1c0 4.1-3 7.1-7.2 7.1h-1.6c-2.4 0-4.2-1-5.6-3l-4.6-6.6c-.6-.9-.4-2.1.5-2.7.8-.5 1.8-.4 2.5.3L9 19.3V5.6c0-1.2.8-2.1 2-2.1z"
        fill="#fff"
        stroke="#0A0A0A"
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
    ) : (
      <path d="M6 2 L6 25 L11.5 19.6 L15.4 28.4 L19 26.8 L15.2 18.2 L22.6 18.2 Z" fill="#0A0A0A" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" />
    )}
  </svg>
);

/** Browser chrome window. Content is rendered at `designWidth` and scaled to fit `width`. */
export const BrowserWindow: React.FC<{
  width: number;
  height: number;
  dark?: boolean;
  url?: string;
  designWidth?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  radius?: number;
}> = ({ width, height, dark = true, url = "", designWidth = 1280, children, style, radius = 18 }) => {
  const bar = Math.round(width * 0.052);
  const scale = width / designWidth;
  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        borderRadius: radius,
        overflow: "hidden",
        background: dark ? "#0C0C0C" : "#FFFFFF",
        boxShadow: dark
          ? "0 60px 120px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.08)"
          : "0 50px 90px -20px rgba(30,25,15,0.35), 0 0 0 1px rgba(0,0,0,0.08)",
        ...style,
      }}
    >
      <div
        style={{
          height: bar,
          background: dark ? "#1A1A1A" : "#ECEAE5",
          display: "flex",
          alignItems: "center",
          padding: `0 ${bar * 0.45}px`,
          gap: bar * 0.18,
          borderBottom: dark ? "1px solid #262626" : "1px solid #DAD7D0",
        }}
      >
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: bar * 0.26, height: bar * 0.26, borderRadius: 99, background: c, opacity: 0.9 }} />
        ))}
        <div
          style={{
            marginLeft: bar * 0.4,
            flex: 1,
            height: bar * 0.56,
            borderRadius: 99,
            background: dark ? "#262626" : "#FFFFFF",
            display: "flex",
            alignItems: "center",
            paddingLeft: bar * 0.4,
            fontFamily: F.mono,
            fontSize: bar * 0.27,
            color: dark ? "#9A9A9A" : "#6C6A65",
            letterSpacing: "0.02em",
          }}
        >
          {url}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: bar, width, height: height - bar, overflow: "hidden" }}>
        <div style={{ width: designWidth, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{children}</div>
      </div>
    </div>
  );
};

/** Photographic device cutout (monitor / phone) with live screen content. */
export const Device: React.FC<{
  kind: "monitor" | "phone";
  width: number;
  designWidth: number;
  children: React.ReactNode;
  shadow?: number;
  screenRadius?: number;
  style?: React.CSSProperties;
}> = ({ kind, width, designWidth, children, shadow = 1, screenRadius, style }) => {
  const m = ASSETS[kind];
  const height = (width * m.h) / m.w;
  const sx = m.screen.x * width;
  const sy = m.screen.y * height;
  const sw = m.screen.w * width;
  const sh = m.screen.h * height;
  const scale = sw / designWidth;
  const r = screenRadius ?? (kind === "phone" ? sw * 0.13 : 2);
  return (
    <div style={{ position: "relative", width, height, ...style }}>
      <Img
        src={staticFile(`img/${kind}.png`)}
        style={{
          position: "absolute",
          inset: 0,
          width,
          height,
          filter:
            shadow > 0
              ? `drop-shadow(0 ${30 * shadow}px ${40 * shadow}px rgba(0,0,0,${0.32 * shadow})) drop-shadow(0 6px 10px rgba(0,0,0,${0.2 * shadow}))`
              : undefined,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: sx,
          top: sy,
          width: sw,
          height: sh,
          overflow: "hidden",
          borderRadius: r,
          background: "#000",
        }}
      >
        <div style={{ position: "relative", width: designWidth, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{children}</div>
        {/* glass sheen */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(125deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 38%)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

export const deviceHeight = (kind: "monitor" | "phone", width: number) => (width * ASSETS[kind].h) / ASSETS[kind].w;
export const screenSize = (kind: "monitor" | "phone", width: number, designWidth: number) => {
  const m = ASSETS[kind];
  const sw = m.screen.w * width;
  const sh = m.screen.h * ((width * m.h) / m.w);
  return { sw, sh, designHeight: (sh / sw) * designWidth };
};
