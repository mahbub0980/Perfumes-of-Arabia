"""Prepare photographic assets for the NOFORM commercial.

Reads raw generations from assets-src/ and writes optimised files to public/img/
plus src/assets.json with measured geometry (screen rectangles etc.).

Run: python3 scripts/prepare_assets.py
"""
import json
import os

import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets-src")
OUT = os.path.join(ROOT, "public", "img")
os.makedirs(OUT, exist_ok=True)
meta = {}


def trim(im, thresh=8):
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > thresh)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def fit(im, max_side):
    im = im.copy()
    im.thumbnail((max_side, max_side), Image.LANCZOS)
    return im


def screen_rect(im):
    """Largest near-black rectangle in a device cutout (the display)."""
    a = np.asarray(im).astype(int)
    dark = (a[..., :3].max(-1) < 22) & (a[..., 3] > 200)
    h, w = dark.shape
    cy, cx = h // 2, w // 2
    # walk outward from centre while rows / cols stay mostly dark
    def run(arr, start, step):
        i = start
        while 0 <= i + step < len(arr) and arr[i + step] > 0.97:
            i += step
        return i
    row_frac = dark[:, int(w * 0.3): int(w * 0.7)].mean(1)
    col_frac = dark[int(h * 0.3): int(h * 0.7), :].mean(0)
    top, bot = run(row_frac, cy, -1), run(row_frac, cy, 1)
    left, right = run(col_frac, cx, -1), run(col_frac, cx, 1)
    return {"x": left / w, "y": top / h, "w": (right - left + 1) / w, "h": (bot - top + 1) / h}


def halftone(gray, cell=10, angle=45, ink=(10, 10, 10), paper=None, gamma=1.0):
    """Classic rotated-grid amplitude-modulated halftone. Returns RGBA."""
    g = np.asarray(gray.convert("L")).astype(float) / 255.0
    h, w = g.shape
    ss = 3  # supersample for smooth dots
    H, W = h * ss, w * ss
    yy, xx = np.mgrid[0:H, 0:W].astype(float) / ss
    t = np.deg2rad(angle)
    u = xx * np.cos(t) + yy * np.sin(t)
    v = -xx * np.sin(t) + yy * np.cos(t)
    cu = (np.floor(u / cell) + 0.5) * cell
    cv = (np.floor(v / cell) + 0.5) * cell
    # sample darkness at cell centre
    sx = cu * np.cos(t) - cv * np.sin(t)
    sy = cu * np.sin(t) + cv * np.cos(t)
    sxi = np.clip(sx.astype(int), 0, w - 1)
    syi = np.clip(sy.astype(int), 0, h - 1)
    dark = (1 - g[syi, sxi]) ** gamma
    r = np.sqrt(dark) * cell * 0.72
    d = np.hypot(u - cu, v - cv)
    dot = np.clip((r - d) * ss * 0.5 + 0.5, 0, 1)
    img = Image.fromarray((dot * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)
    alpha = np.asarray(img).astype(float) / 255
    out = np.zeros((h, w, 4), np.uint8)
    if paper is None:
        out[..., :3] = ink
        out[..., 3] = (alpha * 255).astype(np.uint8)
    else:
        col = alpha[..., None] * np.array(ink) + (1 - alpha[..., None]) * np.array(paper)
        out[..., :3] = col.astype(np.uint8)
        out[..., 3] = 255
    return Image.fromarray(out)


# --- devices -------------------------------------------------------------
mon = trim(Image.open(os.path.join(SRC, "monitor.png")).convert("RGBA"))
mon = fit(mon, 1800)
mon.save(os.path.join(OUT, "monitor.png"), optimize=True)
meta["monitor"] = {"w": mon.width, "h": mon.height, "screen": screen_rect(mon)}

ph = trim(Image.open(os.path.join(SRC, "phone.png")).convert("RGBA"))
ph = fit(ph, 1400)
ph.save(os.path.join(OUT, "phone.png"), optimize=True)
meta["phone"] = {"w": ph.width, "h": ph.height, "screen": screen_rect(ph)}

# --- objects -------------------------------------------------------------
star = fit(trim(Image.open(os.path.join(SRC, "star.png")).convert("RGBA")), 600)
star.save(os.path.join(OUT, "star.png"), optimize=True)
meta["star"] = {"w": star.width, "h": star.height}

tape = Image.open(os.path.join(SRC, "tape.png")).convert("RGBA")
# split the two strips: take the upper one
a = np.asarray(tape)[..., 3]
rows = np.where(a.max(1) > 10)[0]
gaps = np.where(np.diff(rows) > 5)[0]
cut = rows[gaps[0]] + 3 if len(gaps) else tape.height // 2
strip = trim(tape.crop((0, 0, tape.width, cut)))
strip = fit(strip, 900)
strip.save(os.path.join(OUT, "tape.png"), optimize=True)
meta["tape"] = {"w": strip.width, "h": strip.height}

# --- people --------------------------------------------------------------
man = trim(Image.open(os.path.join(SRC, "man.png")).convert("RGBA"))
man = fit(man, 1500)
man.save(os.path.join(OUT, "man.png"), optimize=True)
gray = Image.new("RGB", man.size, (255, 255, 255))
gray.paste(man, mask=man.split()[3])
ht = halftone(gray.convert("L").filter(ImageFilter.UnsharpMask(2, 80)), cell=9, ink=(10, 10, 10), gamma=0.9)
ht.putalpha(Image.fromarray((np.asarray(ht)[..., 3] * (np.asarray(man)[..., 3] / 255.0)).astype(np.uint8)))
ht.save(os.path.join(OUT, "man-halftone.png"), optimize=True)
meta["man"] = {"w": man.width, "h": man.height}

# --- storefronts (monochrome + halftone) -------------------------------
for name in ["barber", "salon", "cafe"]:
    im = Image.open(os.path.join(SRC, name + ".png")).convert("L")
    im = fit(im, 900)
    im.convert("RGB").save(os.path.join(OUT, f"{name}.jpg"), quality=90)
    halftone(ImageOps.invert(ImageOps.autocontrast(im, cutoff=1)), cell=7, ink=(232, 229, 220), paper=(16, 16, 16), gamma=1.25).convert("RGB").save(
        os.path.join(OUT, f"{name}-ht.jpg"), quality=92
    )

# --- optional extra photography ----------------------------------------
for name, side in [("hairstudio", 1200), ("musicstudio", 1200), ("crowd", 1400)]:
    p = os.path.join(SRC, name + ".png")
    if os.path.exists(p):
        im = fit(Image.open(p).convert("RGB"), side)
        im.save(os.path.join(OUT, f"{name}.jpg"), quality=90)
        if name == "crowd":
            halftone(ImageOps.invert(ImageOps.autocontrast(im.convert("L"), cutoff=1)), cell=8, ink=(70, 70, 70), paper=(8, 8, 8), gamma=1.3).convert("RGB").save(
                os.path.join(OUT, "crowd-ht.jpg"), quality=90
            )

# --- film grain tiles ----------------------------------------------------
rng = np.random.default_rng(7)
for i in range(8):
    n = rng.normal(0.5, 0.18, (512, 512))
    n = np.clip(n, 0, 1)
    Image.fromarray((n * 255).astype(np.uint8)).convert("L").save(os.path.join(OUT, f"grain{i}.png"))

with open(os.path.join(ROOT, "src", "assets.json"), "w") as f:
    json.dump(meta, f, indent=2)
print(json.dumps(meta, indent=2))
