#!/usr/bin/env python3
"""
Harmonize Joko's hair color across all sprites to match the exact warm chestnut
brown palette of `public/assets/hd-pixel/reels/tanam-v2.png`.

Preserves exact pixel dimensions, alpha transparency, outlines, skin, eyes,
straw hats, black peci hats, and clothing.
"""
from __future__ import annotations

import colorsys
import os
from PIL import Image

BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "assets", "hd-pixel"))

# Target warm chestnut-brown hair ramp sampled directly from reels/tanam-v2.png:
#   bin 0: (65, 35, 30)  H=10.6 S=0.54 V=0.26
#   bin 1: (82, 45, 39)  H= 7.9 S=0.52 V=0.33
#   bin 2: (99, 55, 46)  H=10.3 S=0.53 V=0.39
#   bin 3: (117,66, 55)  H=11.0 S=0.53 V=0.46
#   bin 4: (132,73, 56)  H=13.1 S=0.57 V=0.52
RAMP = [
    (0.00, (65, 35, 30)),
    (0.25, (82, 45, 39)),
    (0.50, (99, 55, 46)),
    (0.75, (117, 66, 55)),
    (1.00, (132, 73, 56)),
]


def sample_ramp(t: float) -> tuple[int, int, int]:
    t = max(0.0, min(1.0, t))
    for i in range(len(RAMP) - 1):
        t0, c0 = RAMP[i]
        t1, c1 = RAMP[i + 1]
        if t <= t1:
            u = (t - t0) / max(1e-6, t1 - t0)
            return (
                int(round(c0[0] + (c1[0] - c0[0]) * u)),
                int(round(c0[1] + (c1[1] - c0[1]) * u)),
                int(round(c0[2] + (c1[2] - c0[2]) * u)),
            )
    return RAMP[-1][1]


def is_hair_pixel(r: int, g: int, b: int) -> tuple[bool, float]:
    """Return (True, luminance_t) if pixel belongs to cool/dark Joko hair (not outline/skin/hat/suit)."""
    h, s, v = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
    deg = h * 360.0
    # Exclude crisp dark outline / pupils (v < 0.215) and bright skin / shirt / eyes (v > 0.56)
    if v < 0.215 or v > 0.56:
        return False, 0.0
    # Exclude saturated straw-hat/gold/yellow/green/blue accents
    if 28.0 < deg < 260.0:
        return False, 0.0
    # Exclude bright peach/orange skin shadows if very warm & high value
    if deg > 18.0 and v > 0.44 and s > 0.42:
        return False, 0.0
    # Exclude very bright red/pink blush or tie
    if (deg <= 15.0 or deg >= 340.0) and s > 0.62 and v > 0.42:
        return False, 0.0
    # Hair pixels are cool grey/charcoal/purple-brown or slightly muted dark brown
    if s <= 0.56:
        # Map source hair V (~0.215..0.49) smoothly across the target tanam-v2 ramp
        t = (v - 0.215) / (0.49 - 0.215)
        return True, max(0.0, min(1.0, t))
    return False, 0.0


def recolor_sprite(rel_path: str, y_frac_min: float, y_frac_max: float) -> int:
    full = os.path.join(BASE, rel_path)
    if not os.path.isfile(full):
        return 0
    im = Image.open(full).convert("RGBA")
    bbox = im.getbbox()
    if not bbox:
        return 0
    x0, y0, x1, y1 = bbox
    bh = y1 - y0
    ys = y0 + int(bh * y_frac_min)
    ye = y0 + int(bh * y_frac_max)
    px = im.load()
    changed = 0
    for y in range(ys, min(y1, ye)):
        for x in range(x0, x1):
            r, g, b, a = px[x, y]
            if a < 180:
                continue
            ok, t = is_hair_pixel(r, g, b)
            if ok:
                nr, ng, nb = sample_ramp(t)
                if (nr, ng, nb) != (r, g, b):
                    px[x, y] = (nr, ng, nb, a)
                    changed += 1
    if changed > 0:
        im.save(full, format="PNG")
    return changed


# (relative_path, hair_y_start_fraction, hair_y_end_fraction)
TARGETS: list[tuple[str, float, float]] = [
    # Petani Joko sprites (no peci) — exact culprits from Reels & main game
    ("joko-petani-blush.png", 0.00, 0.36),
    ("joko-petani-harvest.png", 0.00, 0.44),
    ("joko-petani-plant.png", 0.00, 0.44),
    ("joko-petani-talk.png", 0.00, 0.36),
    ("joko-hurt.png", 0.00, 0.36),
    ("joko-fallen.png", 0.00, 0.42),
    # Pengusaha & Duka Joko sprites (no peci — head strictly above jacket/collar)
    ("joko-pengusaha-idle.png", 0.00, 0.35),
    ("joko-pengusaha-walk.png", 0.00, 0.35),
    ("joko-pengusaha-cheer.png", 0.00, 0.35),
    ("joko-pengusaha-shock.png", 0.00, 0.35),
    ("v5/joko-pengusaha-angry.png", 0.00, 0.35),
    ("v5/joko-pengusaha-blush.png", 0.00, 0.36),
    ("v5/joko-pengusaha-concerned.png", 0.00, 0.35),
    ("v5/joko-pengusaha-document.png", 0.00, 0.35),
    ("v5/joko-pengusaha-phone.png", 0.00, 0.35),
    ("v5/joko-duka-selendang.png", 0.00, 0.42),
    # Pejabat Joko sprites without peci
    ("joko-pejabat-idle.png", 0.00, 0.35),
    ("joko-pejabat-walk.png", 0.00, 0.35),
    ("joko-pejabat-cheer.png", 0.00, 0.35),
    ("joko-pejabat-shock.png", 0.00, 0.35),
    ("joko-pejabat-angry-v4.png", 0.00, 0.35),
    ("joko-pejabat-concerned-v4.png", 0.00, 0.35),
    ("joko-pejabat-document-v4.png", 0.00, 0.35),
    ("joko-pejabat-phone-v4.png", 0.00, 0.35),
    ("v5/joko-pejabat-angry-v4.png", 0.00, 0.35),
    ("v5/joko-pejabat-concerned-v4.png", 0.00, 0.35),
    ("v5/joko-pejabat-document-v4.png", 0.00, 0.35),
    ("v5/joko-pejabat-phone-v4.png", 0.00, 0.35),
    # Tangan Besi Joko sprites (no peci)
    ("joko-tangan-besi-idle.png", 0.00, 0.34),
    ("joko-tangan-besi-walk.png", 0.00, 0.34),
    ("joko-tangan-besi-cheer.png", 0.00, 0.34),
    ("joko-tangan-besi-shock.png", 0.00, 0.34),
    # Presiden Joko sprites (HAS black peci in top 0..22%, so start STRICTLY below peci rim!)
    ("joko-presiden-idle.png", 0.22, 0.37),
    ("joko-presiden-walk.png", 0.22, 0.37),
    ("joko-presiden-cheer.png", 0.22, 0.37),
    ("joko-presiden-shock.png", 0.22, 0.37),
    ("joko-presiden-diplomacy.png", 0.22, 0.37),
    ("v5/joko-presiden-angry.png", 0.22, 0.37),
    ("v5/joko-presiden-blush.png", 0.22, 0.37),
    ("v5/joko-presiden-diplomacy.png", 0.22, 0.37),
    ("v5/joko-presiden-document.png", 0.22, 0.37),
]


def main() -> None:
    total = 0
    for rel, y0, y1 in TARGETS:
        n = recolor_sprite(rel, y0, y1)
        total += 1 if n > 0 else 0
        print(f"  {rel:36s} -> {n:6d} hair pixels harmonized")
    print(f"Harmonized {total}/{len(TARGETS)} Joko sprites to match reels/tanam-v2.png!")


if __name__ == "__main__":
    main()
