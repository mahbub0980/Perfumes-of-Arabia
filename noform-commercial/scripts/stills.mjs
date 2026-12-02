// QA helper: render stills at given times (seconds) and tile them into a contact sheet.
// Usage: node scripts/stills.mjs <outDir> <comp> t1 t2 t3 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, compId, ...times] = process.argv.slice(2);
const browserExecutable =
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: compId, browserExecutable });
for (const s of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(s) * composition.fps));
  const output = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
  await renderStill({ serveUrl, composition, frame, output, browserExecutable, scale: parseFloat(process.env.SCALE || "0.5"), chromiumOptions: { gl: "swangle" } });
  console.log("rendered", s, output);
}
