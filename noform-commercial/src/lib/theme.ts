import TL from "../timeline.json";
import ASSETS from "../assets.json";

export { TL, ASSETS };

export const W = 1080;
export const H = 1920;
export const FPS = TL.fps;

/** NOFORM STUDIO palette — lime sampled from the official logo artwork. */
export const C = {
  lime: "#D6F802",
  ink: "#0A0A0A",
  ink2: "#141414",
  ink3: "#1E1E1E",
  paper: "#F1EEE7",
  paper2: "#E7E3DA",
  white: "#F6F4EF",
  grey: "#8C8A84",
  greyLight: "#CFCBC2",
  greyDark: "#3A3A3A",
};

export const F = {
  display: "'Inter Tight', 'Helvetica Neue', Arial, sans-serif",
  mono: "'Space Mono', 'Courier New', monospace",
};

/** Instagram Reels safe zone (keep key content inside). */
export const SAFE = { top: 250, bottom: 1500, left: 70, right: 1010 };

export const W_ = TL.words;
export const FX = TL.fx;
export const BEATS = TL.beats;
