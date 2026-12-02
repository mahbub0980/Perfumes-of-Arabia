"""Prepare real NOFORM STUDIO project screenshots for Scene 04.

Sources (assets-src/projects/): full-width desktop sections supplied by the studio.
Outputs (public/projects/): sections resized to 1600px wide, plus cropped UI fragments
(buttons) that animate as floating layers. Crop boxes are in source pixels (2000px wide).
"""
import json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets-src", "projects")
OUT = os.path.join(ROOT, "public", "projects")
os.makedirs(OUT, exist_ok=True)
meta = {}

for name in ["noir-hero.png", "yng-hero.jpg", "yng-gallery.png", "yng-energy.png"]:
    im = Image.open(os.path.join(SRC, name)).convert("RGB")
    k = 1600 / im.width
    im2 = im.resize((1600, round(im.height * k)), Image.LANCZOS)
    base = os.path.splitext(name)[0]
    im2.save(os.path.join(OUT, base + ".jpg"), quality=92)
    meta[base] = {"w": im2.width, "h": im2.height, "srcW": im.width, "srcH": im.height}

CROPS = {
    "noir-book": ("noir-hero.png", (236, 495, 770, 621)),
    "noir-call": ("noir-hero.png", (794, 495, 1258, 621)),
    "yng-create": ("yng-hero.jpg", (1312, 44, 1678, 142)),
    "yng-explore": ("yng-hero.jpg", (76, 812, 699, 959)),
}
for key, (name, box) in CROPS.items():
    im = Image.open(os.path.join(SRC, name)).convert("RGB")
    sx = im.width / 2000
    box = tuple(round(v * sx) for v in box)
    c = im.crop(box)
    c.save(os.path.join(OUT, key + ".png"))
    meta[key] = {"w": c.width, "h": c.height}

with open(os.path.join(ROOT, "src", "projects.json"), "w") as f:
    json.dump(meta, f, indent=2)
print(json.dumps(meta, indent=2))
