# NOFORM STUDIO — "Become the Choice" (20s Reel)

Remotion + React + TypeScript. 1080×1920, 60 fps, 1,200 frames, H.264 MP4.

```
npm install
npm run audio      # rebuild public/audio/soundtrack.wav from src/timeline.json
npm run studio     # preview (composition "NoformCommercialSafeZone" shows the Reels safe zone)
npm run render     # → out/NOFORM-STUDIO-BECOME-THE-CHOICE.mp4
```

## Structure

| Path | What |
| --- | --- |
| `src/timeline.json` | Single source of truth for timing: scenes, VO clip placement, word times, beats, SFX cues. Audio and picture both read it. |
| `src/lib/motion.ts` | Custom cubic-bézier curves, springs, ramps, and a shutter-based motion-blur helper. |
| `src/components/primitives.tsx` | Directional motion blur (SVG), animated film grain, grid paper, barcodes, registration marks, micro-type, rings, cutouts. |
| `src/components/type.tsx` | Word and character reveals (masked rise, blur-in, stamp), tracking animation, lime highlight, strike-through. |
| `src/components/objects.tsx` | Review card, 3D star pop, cursor, browser window, and photographic device (monitor/phone) with live screens. |
| `src/sites/` | Search UI, the weak and premium competitor sites, and the portfolio layouts. |
| `src/projects.ts` | **Portfolio slots for Scene 04.** Drop real screenshots into `public/projects/` and set their paths here. |
| `src/scenes/Scene1-5.tsx` | The five scenes. |
| `scripts/prepare_assets.py` | Trims and optimises the generated cutouts, measures screen rectangles, and makes the halftone and grain textures. |
| `scripts/build_audio.py` | Places the VO, synthesises the score, places the licensed SFX on their visual cues, and handles ducking and mastering. |
| `scripts/stills.mjs` | Renders QA stills. |

## Assets

* Logo: the official artwork (`public/brand/logo-original.png`). White and black variants keep its original proportions.
* Lime: `#D6F802`, sampled from the logo.
* Photographic cutouts (monitor, phone, star, tape, person, storefronts, studio interiors, crowd) were generated for this project with GPT Image 2.6 via Higgsfield. The raw files are in `assets-src/`.
* Voiceover: ElevenLabs v4 (preset voice "Callum", chosen by the studio) via Higgsfield. The take is `assets-src/vo-auditions/1-callum.mp3` (48 kHz copy: `assets-src/vo-callum.wav`). To swap the voice, replace `assets-src/vo.wav` (48 kHz mono), re-time `voClips` and `words` in `timeline.json`, then run `npm run audio`.
* Fonts: Inter Tight and Space Mono (SIL OFL), from Fontsource.
* Sound effects: Epidemic Sound catalogue via Higgsfield (`assets-src/sfx/`). They were downloaded for this video under that service's licence, so download them again for any other video. The score is original and synthesised in `scripts/build_audio.py`.
* Scene 04 uses the studio's own screenshots of Noir Hair Studios and YNG ACE Production (`assets-src/projects/`, prepared by `scripts/prepare_projects.py`).
