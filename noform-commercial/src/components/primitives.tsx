import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, F, H, W } from "../lib/theme";
import { rand } from "../lib/motion";

/**
 * Directional (anisotropic) motion blur. bx / by are std-deviations in px,
 * normally derived from velocity with `shutter()`.
 */
export const DirBlur: React.FC<{
  id: string;
  bx?: number;
  by?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ id, bx = 0, by = 0, style, children }) => {
  const on = bx > 0.15 || by > 0.15;
  return (
    <div style={{ ...style, filter: on ? `url(#mb-${id})` : style?.filter }}>
      {on && (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={`mb-${id}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
};

/** Animated photographic film grain (pre-rendered tiles, jittered per frame). */
export const Grain: React.FC<{ opacity?: number; blend?: React.CSSProperties["mixBlendMode"] }> = ({
  opacity = 0.1,
  blend = "overlay",
}) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);
  const tile = step % 8;
  const ox = Math.floor(rand(step) * 512);
  const oy = Math.floor(rand(step + 99) * 512);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile(`img/grain${tile}.png`)})`,
        backgroundPosition: `${ox}px ${oy}px`,
        backgroundSize: "512px 512px",
        opacity,
        mixBlendMode: blend,
        pointerEvents: "none",
      }}
    />
  );
};

export const Vignette: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.55, color = "0,0,0" }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(${color},0) 40%, rgba(${color},${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** Editorial grid paper (like the reference's light scenes). */
export const GridPaper: React.FC<{ color?: string; line?: string; step?: number; offsetY?: number }> = ({
  color = C.paper,
  line = "rgba(10,10,10,0.055)",
  step = 90,
  offsetY = 0,
}) => (
  <AbsoluteFill
    style={{
      backgroundColor: color,
      backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
      backgroundSize: `${step}px ${step}px`,
      backgroundPosition: `${(W % step) / 2}px ${offsetY}px`,
    }}
  />
);

/** Soft paper tone variation so flat colour never feels digital. */
export const PaperTone: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse 80% 55% at 35% 30%, rgba(255,255,255,0.55), rgba(255,255,255,0) 70%), radial-gradient(ellipse 70% 60% at 80% 90%, rgba(120,110,90,0.10), rgba(0,0,0,0) 70%)",
      mixBlendMode: "multiply",
    }}
  />
);

/** Deterministic barcode. */
export const Barcode: React.FC<{ w?: number; h?: number; color?: string; seed?: number; label?: string }> = ({
  w = 190,
  h = 54,
  color = C.ink,
  seed = 3,
  label,
}) => {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  let i = 0;
  while (x < w) {
    const bw = 1 + Math.floor(rand(seed * 31 + i) * 4);
    const gap = 1 + Math.floor(rand(seed * 17 + i * 3) * 3);
    if (x + bw > w) break;
    bars.push({ x, w: bw });
    x += bw + gap;
    i++;
  }
  return (
    <div style={{ width: w }}>
      <svg width={w} height={h} style={{ display: "block" }}>
        {bars.map((b, k) => (
          <rect key={k} x={b.x} y={0} width={b.w} height={h} fill={color} />
        ))}
      </svg>
      {label && (
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 12,
            letterSpacing: "0.18em",
            color,
            marginTop: 6,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          {label.split("").map((ch, k) => (
            <span key={k}>{ch}</span>
          ))}
        </div>
      )}
    </div>
  );
};

/** Printer's registration mark. */
export const RegMark: React.FC<{ size?: number; color?: string; style?: React.CSSProperties }> = ({
  size = 30,
  color = C.ink,
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 30 30" style={style}>
    <circle cx={15} cy={15} r={8} fill="none" stroke={color} strokeWidth={1.2} />
    <line x1={0} y1={15} x2={30} y2={15} stroke={color} strokeWidth={1.2} />
    <line x1={15} y1={0} x2={15} y2={30} stroke={color} strokeWidth={1.2} />
  </svg>
);

export const Mono: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
  tracking?: number;
}> = ({ children, size = 15, color = C.ink, style, tracking = 0.14 }) => (
  <div
    style={{
      fontFamily: F.mono,
      fontSize: size,
      letterSpacing: `${tracking}em`,
      textTransform: "uppercase",
      color,
      lineHeight: 1.35,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Corner editorial furniture: reg marks, slate, page counter. */
export const Furniture: React.FC<{
  color?: string;
  scene: string;
  opacity?: number;
  barcode?: boolean;
  caption?: string;
}> = ({ color = C.ink, scene, opacity = 1, barcode = true, caption = "Web design & development" }) => (
  <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
    <RegMark color={color} style={{ position: "absolute", left: 62, top: 196 }} size={26} />
    <RegMark color={color} style={{ position: "absolute", right: 62, top: 196 }} size={26} />
    <RegMark color={color} style={{ position: "absolute", left: 62, top: 1548 }} size={26} />
    <RegMark color={color} style={{ position: "absolute", right: 62, top: 1548 }} size={26} />
    <Mono color={color} size={14} style={{ position: "absolute", left: 104, top: 200 }}>
      NOFORM STUDIO® / {caption}
    </Mono>
    <Mono color={color} size={14} style={{ position: "absolute", right: 104, top: 200, textAlign: "right" }}>
      {scene}
    </Mono>
    {barcode && (
      <div style={{ position: "absolute", left: 104, top: 1536 }}>
        <Barcode w={150} h={30} color={color} seed={scene.length + 4} />
      </div>
    )}
    <Mono color={color} size={14} style={{ position: "absolute", right: 104, top: 1552, textAlign: "right" }}>
      BECOME THE CHOICE — 2026
    </Mono>
  </AbsoluteFill>
);

/** Oversized circular outline / arc element. */
export const Ring: React.FC<{
  size: number;
  stroke: number;
  color: string;
  x: number;
  y: number;
  rotate?: number;
  dash?: string;
  progress?: number;
  opacity?: number;
}> = ({ size, stroke, color, x, y, rotate = 0, dash, progress = 1, opacity = 1 }) => {
  const r = size / 2 - stroke / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg
      width={size}
      height={size}
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        transform: `rotate(${rotate}deg)`,
        opacity,
        overflow: "visible",
      }}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={dash ?? `${circ * progress} ${circ}`}
        strokeLinecap="butt"
      />
    </svg>
  );
};

/** Photographic cutout with a soft, realistic contact + cast shadow. */
export const Cutout: React.FC<{
  src: string;
  width: number;
  shadow?: number;
  style?: React.CSSProperties;
  imgStyle?: React.CSSProperties;
}> = ({ src, width, shadow = 1, style, imgStyle }) => (
  <div style={{ position: "absolute", width, ...style }}>
    <Img
      src={staticFile(src)}
      style={{
        width: "100%",
        display: "block",
        filter:
          shadow > 0
            ? `drop-shadow(0 ${18 * shadow}px ${26 * shadow}px rgba(0,0,0,${0.28 * shadow})) drop-shadow(0 ${4 * shadow}px ${6 * shadow}px rgba(0,0,0,${0.22 * shadow}))`
            : undefined,
        ...imgStyle,
      }}
    />
  </div>
);

export const FullBleed: React.FC<{ color: string }> = ({ color }) => <AbsoluteFill style={{ backgroundColor: color }} />;

export const centerBox = (cx: number, cy: number, w: number, h: number): React.CSSProperties => ({
  position: "absolute",
  left: cx - w / 2,
  top: cy - h / 2,
  width: w,
  height: h,
});

export { W, H };
