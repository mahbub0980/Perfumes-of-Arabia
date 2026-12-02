import React from "react";
import { Img, staticFile } from "remotion";
import { C, F } from "../lib/theme";
import { EASE, map, ramp } from "../lib/motion";
import { StarShape } from "../components/objects";

const disp = (size: number, weight = 800, color = "#fff", tracking = -0.045): React.CSSProperties => ({
  fontFamily: F.display,
  fontSize: size,
  fontWeight: weight,
  color,
  letterSpacing: `${tracking}em`,
  lineHeight: 0.92,
});
const mono = (size: number, color: string, tracking = 0.12): React.CSSProperties => ({
  fontFamily: F.mono,
  fontSize: size,
  color,
  letterSpacing: `${tracking}em`,
  textTransform: "uppercase",
});

const Stars: React.FC<{ size: number; color: string; gap?: number }> = ({ size, color, gap = 4 }) => (
  <div style={{ display: "flex", gap }}>
    {[0, 1, 2, 3, 4].map((i) => (
      <StarShape key={i} size={size} fill={color} />
    ))}
  </div>
);

/* ------------------------------------------------------------------ SEARCH */
export const SEARCH_QUERY = "barber near me";

export const SearchScreen: React.FC<{ t: number; typing: number[]; resultsAt: number }> = ({ t, typing, resultsAt }) => {
  const typed = typing.filter((k) => t >= k).length;
  const text = SEARCH_QUERY.slice(0, typed);
  const caretOn = Math.floor(t * 2.4) % 2 === 0 || (typed > 0 && typed < SEARCH_QUERY.length);
  const lift = ramp(t, resultsAt - 0.1, resultsAt + 0.45, EASE.out);
  const res = (i: number) => ramp(t, resultsAt + 0.08 + i * 0.12, resultsAt + 0.6 + i * 0.12, EASE.out);
  const boxY = 290 - lift * 236;
  return (
    <div style={{ width: 1280, height: 706, background: "#FAF9F6", position: "relative", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 190 - lift * 170,
          textAlign: "center",
          ...disp(44, 800, C.ink, -0.05),
          opacity: 1 - lift,
        }}
      >
        find<span style={{ color: "#9DB800" }}>.</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 260 - lift * 180,
          width: 760 + lift * 360,
          top: boxY,
          height: 72,
          borderRadius: 40,
          background: "#fff",
          boxShadow: "0 6px 20px rgba(0,0,0,0.08), 0 0 0 1.5px #E3E0D8",
          display: "flex",
          alignItems: "center",
          padding: "0 30px",
          gap: 18,
        }}
      >
        <svg width={26} height={26} viewBox="0 0 24 24">
          <circle cx={10} cy={10} r={7} fill="none" stroke="#777" strokeWidth={2.4} />
          <line x1={15.5} y1={15.5} x2={22} y2={22} stroke="#777" strokeWidth={2.4} strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: F.display, fontSize: 30, fontWeight: 500, color: "#1A1A1A", letterSpacing: "-0.01em" }}>
          {text}
          <span style={{ display: "inline-block", width: 2.5, height: 32, background: "#1A1A1A", marginLeft: 3, verticalAlign: -5, opacity: caretOn ? 1 : 0 }} />
        </div>
      </div>
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 170 + i * 250,
            height: 220,
            borderRadius: 22,
            background: "#fff",
            boxShadow: "0 0 0 1.5px #E7E4DD",
            opacity: res(i),
            transform: `translateY(${(1 - res(i)) * 60}px)`,
            display: "flex",
            alignItems: "center",
            padding: "0 40px",
            gap: 34,
          }}
        >
          <div style={{ width: 150, height: 150, borderRadius: 16, overflow: "hidden", flex: "none" }}>
            <Img src={staticFile(i === 0 ? "img/barber.jpg" : "img/salon.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ ...disp(40, 700, C.ink, -0.03) }}>Barbershop No.{i + 1}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18 }}>
              <div style={{ ...disp(30, 700, C.ink, -0.02) }}>{i === 0 ? "4.9" : "4.9"}</div>
              <Stars size={28} color="#F2B705" />
              <div style={{ ...mono(18, "#888"), letterSpacing: "0.04em" }}>{i === 0 ? "(212)" : "(204)"}</div>
            </div>
            <div style={{ ...mono(17, "#8A877F"), marginTop: 16 }}>Barber · 0.{4 + i} mi · Open now</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {["Website", "Directions"].map((b) => (
              <div key={b} style={{ padding: "12px 26px", borderRadius: 30, boxShadow: "0 0 0 1.5px #D8D5CD", fontFamily: F.display, fontWeight: 600, fontSize: 20, color: "#333", textAlign: "center" }}>
                {b}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

/* ----------------------------------------------------------- WEAK WEBSITE */
export const WeakSite: React.FC = () => (
  <div style={{ width: 1280, height: 900, background: "#FFFFFF", fontFamily: "'Times New Roman', Times, serif", color: "#222", position: "relative" }}>
    <div style={{ background: "#D9D9D9", padding: "18px 30px", fontSize: 40, fontWeight: 700, color: "#3A3A9A" }}>
      Welcome to Barbershop No.1 !!!
    </div>
    <div style={{ padding: "10px 30px", fontSize: 24, color: "#1A0DAB", textDecoration: "underline", display: "flex", gap: 24 }}>
      <span>Home</span>|<span>Prices</span>|<span>Gallery</span>|<span>Contact Us</span>
    </div>
    <div
      style={{
        margin: "16px 30px",
        height: 64,
        background: "repeating-linear-gradient(-45deg, #F7D417 0 26px, #1A1A1A 26px 52px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span style={{ background: "#F7D417", padding: "4px 18px", fontSize: 28, fontWeight: 700 }}>SITE UNDER CONSTRUCTION</span>
    </div>
    <div style={{ display: "flex", gap: 30, padding: "10px 30px" }}>
      <div style={{ width: 380, height: 300, border: "2px solid #999", display: "flex", alignItems: "center", justifyContent: "center", background: "#F2F2F2" }}>
        <svg width={90} height={90} viewBox="0 0 24 24">
          <rect x={2} y={3} width={20} height={18} fill="#fff" stroke="#9A9A9A" strokeWidth={1.2} />
          <path d="M4 18 L9 12 L12 15 L15 11 L20 18 Z" fill="#B9B9B9" />
          <path d="M14 3 L12 8 L15 10 L13 14" stroke="#E33" strokeWidth={1.4} fill="none" />
        </svg>
      </div>
      <div style={{ flex: 1, fontSize: 25, lineHeight: 1.35 }}>
        <p style={{ margin: 0 }}>We are a barber shop. We do haircuts for men and boys. Walk ins welcome at most times, or please call to check.</p>
        <p style={{ color: "#C00", fontWeight: 700 }}>*** NEW: we now take cards ***</p>
        <p style={{ margin: 0 }}>Opening times may vary. For prices please ask in store.</p>
        <p style={{ fontSize: 20, color: "#666" }}>Click here for more info &gt;&gt;</p>
      </div>
    </div>
    <div style={{ position: "absolute", bottom: 26, left: 30, right: 30, display: "flex", justifyContent: "space-between", fontSize: 20, color: "#777" }}>
      <span>© 2011 All rights reserved. Best viewed in 800×600.</span>
      <span style={{ fontFamily: "monospace", background: "#000", color: "#0F0", padding: "2px 8px" }}>Visitors: 000417</span>
    </div>
  </div>
);

/* --------------------------------------------------------- STRONG WEBSITE */
/** Book-now button position in StrongSite design coords (used for cursor targeting). */
export const STRONG_BTN = { x: 80, y: 600, w: 330, h: 92 };

export const StrongSite: React.FC<{ t: number; pressAt: number }> = ({ t, pressAt }) => {
  const press = t >= pressAt ? Math.max(0, 1 - (t - pressAt) / 0.18) : 0;
  const ripple = ramp(t, pressAt, pressAt + 0.6, EASE.out);
  const hover = ramp(t, pressAt - 0.35, pressAt - 0.1, EASE.out);
  return (
    <div style={{ width: 1280, height: 900, background: "#0B0B0B", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: 0, top: 0, width: 640, height: 900 }}>
        <Img src={staticFile("img/barber.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% 50%", filter: "contrast(1.15) brightness(0.8)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #0B0B0B 0%, rgba(11,11,11,0.2) 45%, rgba(11,11,11,0) 100%)" }} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 46, display: "flex", alignItems: "center" }}>
        <div style={{ ...disp(28, 800, "#fff", -0.03) }}>BARBERSHOP NO.2</div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 40, ...mono(16, "#BDBDBD") }}>
          <span>Cuts</span>
          <span>Team</span>
          <span>Prices</span>
        </div>
        <div style={{ marginLeft: 44, padding: "12px 24px", borderRadius: 30, background: C.lime, ...disp(18, 700, C.ink, -0.01) }}>Book now</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 200 }}>
        <div style={{ ...mono(16, C.lime) }}>Est. barbers — walk-ins & online booking</div>
        <div style={{ ...disp(132, 900, "#fff", -0.055), marginTop: 26 }}>
          SHARP
          <br />
          CUTS.
        </div>
        <div style={{ ...disp(40, 500, "#BDBDBD", -0.02), marginTop: 22 }}>Pick a time. Done in 30 seconds.</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: STRONG_BTN.x,
          top: STRONG_BTN.y,
          width: STRONG_BTN.w,
          height: STRONG_BTN.h,
          borderRadius: 50,
          background: C.lime,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          transform: `scale(${1 + hover * 0.04 - press * 0.08})`,
          boxShadow: `0 0 0 ${hover * 6}px rgba(214,248,2,0.25)`,
          ...disp(32, 800, C.ink, -0.02),
        }}
      >
        BOOK NOW <span style={{ fontSize: 36 }}>→</span>
      </div>
      {t >= pressAt && (
        <div
          style={{
            position: "absolute",
            left: STRONG_BTN.x + STRONG_BTN.w * 0.62 - 220 * ripple,
            top: STRONG_BTN.y + STRONG_BTN.h * 0.55 - 220 * ripple,
            width: 440 * ripple,
            height: 440 * ripple,
            borderRadius: 999,
            border: `4px solid ${C.lime}`,
            opacity: 1 - ripple,
          }}
        />
      )}
      <div style={{ position: "absolute", left: 80, bottom: 60, display: "flex", alignItems: "center", gap: 16 }}>
        <Stars size={26} color={C.lime} />
        <span style={{ ...mono(16, "#BDBDBD") }}>4.9 on reviews</span>
      </div>
    </div>
  );
};

/* ----------------------------------------------- PORTFOLIO: HAIR STUDIO */
const HAIR_SERVICES = ["Cut & Finish", "Colour", "Treatments", "Styling"];

export const HairSite: React.FC<{ mobile?: boolean; t: number; pressAt?: number }> = ({ mobile, t, pressAt = 999 }) => {
  const w = mobile ? 390 : 1280;
  const pad = mobile ? 24 : 80;
  const press = t >= pressAt ? Math.max(0, 1 - (t - pressAt) / 0.2) : 0;
  return (
    <div style={{ width: w, background: "#0D0B0A", color: "#F1ECE3", position: "relative" }}>
      <div style={{ position: "relative", height: mobile ? 760 : 820, overflow: "hidden" }}>
        <Img src={staticFile("img/hairstudio.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(13,11,10,0.55) 0%, rgba(13,11,10,0) 30%, rgba(13,11,10,0.15) 55%, #0D0B0A 100%)" }} />
        <div style={{ position: "absolute", left: pad, right: pad, top: mobile ? 22 : 40, display: "flex", alignItems: "center" }}>
          <div style={{ ...disp(mobile ? 22 : 28, 800, "#F1ECE3", -0.04) }}>STUDIO—HAIR</div>
          <div style={{ flex: 1 }} />
          {mobile ? (
            <div style={{ width: 30, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ height: 2, background: "#F1ECE3" }} />
              <div style={{ height: 2, background: "#F1ECE3" }} />
            </div>
          ) : (
            <div style={{ display: "flex", gap: 38, ...mono(15, "#CFC7BA") }}>
              <span>Services</span>
              <span>Team</span>
              <span>Journal</span>
              <span>Visit</span>
            </div>
          )}
        </div>
        <div style={{ position: "absolute", left: pad, right: pad, bottom: mobile ? 70 : 90 }}>
          <div style={{ ...mono(mobile ? 12 : 15, "#CFC7BA") }}>Hair studio — by appointment</div>
          <div style={{ ...disp(mobile ? 66 : 128, 600, "#F4EFE6", -0.055), marginTop: mobile ? 14 : 20 }}>
            Hair,
            <br />
            considered.
          </div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              marginTop: mobile ? 26 : 36,
              padding: mobile ? "16px 26px" : "20px 34px",
              borderRadius: 60,
              background: C.lime,
              transform: `scale(${1 - press * 0.08})`,
              ...disp(mobile ? 19 : 24, 700, "#0A0A0A", -0.01),
            }}
          >
            Book an appointment →
          </div>
        </div>
      </div>
      <div style={{ padding: `${mobile ? 40 : 80}px ${pad}px` }}>
        <div style={{ ...mono(mobile ? 12 : 15, "#8E877C") }}>(01) Services</div>
        {HAIR_SERVICES.map((s, i) => (
          <div
            key={s}
            style={{
              display: "flex",
              alignItems: "center",
              borderBottom: "1px solid #2B2724",
              padding: mobile ? "20px 0" : "30px 0",
            }}
          >
            <span style={{ ...mono(mobile ? 12 : 14, "#8E877C"), width: mobile ? 44 : 90 }}>0{i + 1}</span>
            <span style={{ ...disp(mobile ? 32 : 58, 600, "#F1ECE3", -0.04), flex: 1 }}>{s}</span>
            <span style={{ ...mono(mobile ? 12 : 15, C.lime) }}>Book →</span>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr 1fr" : "1fr 1fr 1fr", gap: mobile ? 8 : 16, padding: `0 ${pad}px ${mobile ? 40 : 80}px` }}>
        {["20% 30%", "70% 40%", "40% 80%", "85% 20%", "10% 60%", "55% 55%"].slice(0, mobile ? 4 : 6).map((pos, i) => (
          <div key={i} style={{ height: mobile ? 170 : 300, overflow: "hidden", borderRadius: 6 }}>
            <Img src={staticFile("img/hairstudio.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: "scale(1.6)", filter: i % 2 ? "grayscale(1) contrast(1.1)" : undefined }} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ----------------------------------------- PORTFOLIO: MUSIC PRODUCTION */
export const ProductionSite: React.FC<{ mobile?: boolean; t: number; pressAt?: number }> = ({ mobile, t, pressAt = 999 }) => {
  const w = mobile ? 390 : 1280;
  const pad = mobile ? 24 : 80;
  const press = t >= pressAt ? Math.max(0, 1 - (t - pressAt) / 0.2) : 0;
  const bars = 64;
  return (
    <div style={{ width: w, background: "#060708", color: "#EDEFF2", position: "relative" }}>
      <div style={{ position: "relative", height: mobile ? 760 : 820, overflow: "hidden" }}>
        <Img src={staticFile("img/musicstudio.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% 40%" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6,7,8,0.6) 0%, rgba(6,7,8,0.1) 35%, #060708 100%)" }} />
        <div style={{ position: "absolute", left: pad, right: pad, top: mobile ? 22 : 40, display: "flex", alignItems: "center" }}>
          <div style={{ ...disp(mobile ? 22 : 28, 900, "#EDEFF2", -0.04) }}>PRODUCTION®</div>
          <div style={{ flex: 1 }} />
          {!mobile && (
            <div style={{ display: "flex", gap: 38, ...mono(15, "#A9AFB8") }}>
              <span>Work</span>
              <span>Studio</span>
              <span>Sessions</span>
              <span>Contact</span>
            </div>
          )}
        </div>
        <div style={{ position: "absolute", left: pad, right: pad, bottom: mobile ? 60 : 90 }}>
          <div style={{ ...mono(mobile ? 12 : 15, C.lime) }}>Recording / Mixing / Mastering</div>
          <div style={{ ...disp(mobile ? 70 : 150, 900, "#EDEFF2", -0.06), marginTop: mobile ? 14 : 20 }}>
            SOUND
            <br />
            THAT MOVES.
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: mobile ? 14 : 22, marginTop: mobile ? 24 : 36 }}>
            <div
              style={{
                padding: mobile ? "16px 24px" : "20px 34px",
                borderRadius: 60,
                background: C.lime,
                transform: `scale(${1 - press * 0.08})`,
                ...disp(mobile ? 19 : 24, 700, "#0A0A0A", -0.01),
              }}
            >
              Book a session →
            </div>
            <div style={{ width: mobile ? 52 : 70, height: mobile ? 52 : 70, borderRadius: 99, border: "2px solid #EDEFF2", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={mobile ? 16 : 22} height={mobile ? 16 : 22} viewBox="0 0 10 10">
                <path d="M2 1 L9 5 L2 9 Z" fill="#EDEFF2" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div style={{ padding: `${mobile ? 30 : 70}px ${pad}px` }}>
        <div style={{ ...mono(mobile ? 12 : 15, "#7D848E") }}>(01) Latest work</div>
        {[0, 1, 2].map((r) => (
          <div key={r} style={{ display: "flex", alignItems: "center", gap: mobile ? 12 : 30, padding: mobile ? "18px 0" : "28px 0", borderBottom: "1px solid #1F2226" }}>
            <span style={{ ...mono(mobile ? 12 : 14, "#7D848E"), width: mobile ? 30 : 60 }}>0{r + 1}</span>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: mobile ? 2 : 4, height: mobile ? 36 : 56 }}>
              {Array.from({ length: mobile ? 34 : bars }).map((_, i) => {
                const h = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.7 + r * 2.1) * Math.cos(i * 0.23 + r));
                const playing = r === 0 && i / bars < map(t % 4, 0, 4, 0, 1);
                return <div key={i} style={{ flex: 1, height: `${h * 100}%`, borderRadius: 2, background: playing ? C.lime : "#3A3F46" }} />;
              })}
            </div>
            <span style={{ ...mono(mobile ? 12 : 14, "#A9AFB8") }}>{["3:12", "2:48", "4:05"][r]}</span>
          </div>
        ))}
      </div>
      <div style={{ padding: `0 ${pad}px ${mobile ? 40 : 80}px` }}>
        <div style={{ height: mobile ? 260 : 420, overflow: "hidden", borderRadius: 8 }}>
          <Img src={staticFile("img/musicstudio.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "30% 80%", filter: "grayscale(1) contrast(1.2)" }} />
        </div>
      </div>
    </div>
  );
};

/** Renders a project either from a real screenshot or from the built-in concept layout. */
export const ProjectPage: React.FC<{
  project: { id: string; desktop: string | null; mobile: string | null };
  mobile?: boolean;
  t: number;
  pressAt?: number;
}> = ({ project, mobile, t, pressAt }) => {
  const shot = mobile ? project.mobile : project.desktop;
  if (shot) return <Img src={staticFile(shot)} style={{ width: mobile ? 390 : 1280, display: "block" }} />;
  return project.id === "hair" ? (
    <HairSite mobile={mobile} t={t} pressAt={pressAt} />
  ) : (
    <ProductionSite mobile={mobile} t={t} pressAt={pressAt} />
  );
};
