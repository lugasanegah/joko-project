#!/usr/bin/env python3
"""
Auto-processor for ChatGPT / Image-Gen HD Pixel Art asset sheets.
Drop generated sheets into `raw-assets/` using the filenames in `docs/ASSET_PROMPTS_BATCH.md`,
then run:
    python3 scripts/process-assets.py

Outputs crisp chroma-keyed transparent PNGs directly into `public/assets/hd-pixel/`.
"""

import os
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "raw-assets"
OUT_DIR = ROOT / "public" / "assets" / "hd-pixel"

# 2x2 Hero Evolution Sheets (Green Chroma #00FF00)
HERO_SHEETS = {
    "joko-pengusaha-sheet.png": ["joko-pengusaha-idle", "joko-pengusaha-walk", "joko-pengusaha-cheer", "joko-pengusaha-shock"],
    "joko-pejabat-sheet.png": ["joko-pejabat-idle", "joko-pejabat-walk", "joko-pejabat-cheer", "joko-pejabat-shock"],
    "joko-presiden-sheet.png": ["joko-presiden-idle", "joko-presiden-walk", "joko-presiden-cheer", "joko-presiden-shock"],
    "joko-tangan-besi-sheet.png": ["joko-tangan-besi-idle", "joko-tangan-besi-walk", "joko-tangan-besi-cheer", "joko-tangan-besi-shock"],
}

# 2x2 NPC Sheets (Magenta Chroma #FF00FF)
NPC_SHEETS = {
    "npc-sheet-1-solo.png": ["npc-laras", "npc-darmo", "npc-darmi", "npc-dika"],
    "npc-sheet-2-power.png": ["npc-hendra", "npc-sari", "npc-retno", "npc-slamet"],
    "npc-sheet-3-street.png": ["npc-jago", "npc-karto", "npc-raka", "npc-netizen"],
    "npc-sheet-4-world.png": ["npc-trump", "npc-xi", "npc-putin", "npc-mpus-mayor"],
}

# 4x2 Key Object Icons Sheet (Magenta Chroma #FF00FF)
ITEM_SHEET = (
    "items-pusaka-sheet.png",
    [
        "item-selendang_laras",
        "item-buku_bapak",
        "item-sertifikat_sawah",
        "item-kalung_mpus",
        "item-flashdisk_bukti",
        "item-kunci_sepeda_dika",
        "item-lencana_jago",
        "item-pin_garuda",
    ],
)


def chroma_key_green(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            g_dom = g - max(r, b)
            if g > 120 and g_dom > 55:
                px[x, y] = (0, 0, 0, 0)
            elif g > 80 and g_dom > 22:
                alpha = max(0, min(255, int(255 * (1 - (g_dom - 22) / 36))))
                px[x, y] = (r, min(g, max(r, b)), b, alpha)
    bbox = rgba.getbbox()
    return rgba.crop(bbox) if bbox else rgba


def chroma_key_magenta(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            m_dom = min(r, b) - g
            if r > 140 and b > 140 and m_dom > 45:
                px[x, y] = (0, 0, 0, 0)
            elif b > g + 10 and r > g + 10 and m_dom > 16:
                alpha = max(0, min(255, int(255 * (1 - (m_dom - 16) / 30))))
                px[x, y] = (min(r, int(g * 1.05)), g, min(b, int(g * 0.85)), alpha)
    bbox = rgba.getbbox()
    return rgba.crop(bbox) if bbox else rgba


def slice_grid(src: Path, names: list[str], cols: int, rows: int, key_mode: str) -> None:
    img = Image.open(src)
    w, h = img.size
    cw, ch = w // cols, h // rows
    key_fn = chroma_key_green if key_mode == "green" else chroma_key_magenta

    idx = 0
    for row in range(rows):
        for col in range(cols):
            if idx >= len(names):
                break
            crop = img.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))
            cleaned = key_fn(crop)
            out_path = OUT_DIR / f"{names[idx]}.png"
            cleaned.save(out_path)
            print(f"  [OK] {out_path.relative_to(ROOT)} ({cleaned.size[0]}x{cleaned.size[1]})")
            idx += 1


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    processed = 0
    for fname, names in HERO_SHEETS.items():
        src = RAW_DIR / fname
        if not src.exists():
            # Also accept .jpg/.webp
            for ext in (".jpg", ".jpeg", ".webp"):
                alt = src.with_suffix(ext)
                if alt.exists():
                    src = alt
                    break
        if src.exists():
            print(f"Processing Hero Sheet: {src.name}")
            slice_grid(src, names, 2, 2, "green")
            processed += 1

    for fname, names in NPC_SHEETS.items():
        src = RAW_DIR / fname
        if not src.exists():
            for ext in (".jpg", ".jpeg", ".webp"):
                alt = src.with_suffix(ext)
                if alt.exists():
                    src = alt
                    break
        if src.exists():
            print(f"Processing NPC Sheet: {src.name}")
            slice_grid(src, names, 2, 2, "magenta")
            processed += 1

    item_fname, item_names = ITEM_SHEET
    item_src = RAW_DIR / item_fname
    if not item_src.exists():
        for ext in (".jpg", ".jpeg", ".webp"):
            alt = item_src.with_suffix(ext)
            if alt.exists():
                item_src = alt
                break
    if item_src.exists():
        print(f"Processing Item Sheet: {item_src.name}")
        slice_grid(item_src, item_names, 4, 2, "magenta")
        processed += 1

    if processed == 0:
        print(f"Belum ada sheet di {RAW_DIR}. Simpan hasil ChatGPT ke raw-assets/ sesuai docs/ASSET_PROMPTS_BATCH.md lalu jalankan script ini lagi.")
    else:
        print(f"\nSelesai! {processed} sheet berhasil dipotong & dibersihkan ke public/assets/hd-pixel/.")


if __name__ == "__main__":
    main()
