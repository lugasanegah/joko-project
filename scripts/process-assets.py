#!/usr/bin/env python3
from __future__ import annotations
"""
Plug-and-play asset processor for "Joko: Sang Petani Solo".
Drop ANY downloaded ChatGPT images (.png, .webp, .jpg, .jpeg) into `raw-assets/`
using the filenames from `docs/CHATGPT_ONE_COMMAND_PROMPT.md`, then run:

    npm run assets

What it does automatically:
- 2x2 Hero Sheets (#1-#4): slices 4 poses + chroma-keys pure green (#00FF00) -> transparent PNGs
- 2x2 NPC Sheets (#5-#8): slices 16 NPCs + chroma-keys pure magenta (#FF00FF) -> transparent PNGs
- 4x2 Item Sheet (#27): slices 8 Pusaka icons + chroma-keys pure magenta (#FF00FF) -> transparent PNGs
- Backgrounds (#9-#15) & Cutscenes (#16-#26): converts .png/.webp/.jpg -> optimized .jpg in public/assets/hd-pixel/
- Production V2: crops the four stage backgrounds to 16:10 and extracts
  transparent sprites from sheets B–F. Use `npm run assets -- --v2-only`
  to process this batch without re-exporting the legacy assets.
"""

from argparse import ArgumentParser
from pathlib import Path
from shutil import copyfile
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "raw-assets"
OUT_DIR = ROOT / "public" / "assets" / "hd-pixel"

HERO_SHEETS = {
    "joko-pengusaha-sheet": ["joko-pengusaha-idle", "joko-pengusaha-walk", "joko-pengusaha-cheer", "joko-pengusaha-shock"],
    "joko-pejabat-sheet": ["joko-pejabat-idle", "joko-pejabat-walk", "joko-pejabat-cheer", "joko-pejabat-shock"],
    "joko-presiden-sheet": ["joko-presiden-idle", "joko-presiden-walk", "joko-presiden-cheer", "joko-presiden-shock"],
    "joko-tangan-besi-sheet": ["joko-tangan-besi-idle", "joko-tangan-besi-walk", "joko-tangan-besi-cheer", "joko-tangan-besi-shock"],
}

NPC_SHEETS = {
    "npc-sheet-1-solo": ["npc-laras", "npc-darmo", "npc-darmi", "npc-dika"],
    "npc-sheet-2-power": ["npc-hendra", "npc-sari", "npc-retno", "npc-slamet"],
    "npc-sheet-3-street": ["npc-jago", "npc-karto", "npc-raka", "npc-netizen"],
    "npc-sheet-4-world": ["npc-trump", "npc-xi", "npc-putin", "npc-mpus-mayor"],
}

V2_NPC_SHEETS = {
    "sheet-v2-b": ["npc-laras-blush", "npc-laras-happy", "npc-laras-worried", "joko-hurt"],
    "sheet-v2-c": ["joko-fallen", "npc-jago-attack", "npc-preman-1", "npc-preman-2"],
    "sheet-v2-d": ["npc-warga-1", "npc-warga-2", "npc-anak-sekolah-1", "npc-anak-sekolah-2"],
    "sheet-v2-e": ["npc-mahasiswa-1", "npc-mahasiswa-2", "npc-penyidik", "npc-politisi"],
    "sheet-v2-f": ["npc-pengawal", "npc-warga-3", "joko-petani-talk", "npc-laras-listen"],
    "sheet-revisi-sawah": ["joko-petani-plant", "joko-petani-harvest", "joko-petani-blush", "npc-mpus-sneak"],
    "sheet-revisi-joko-aksi": ["joko-pejabat-phone", "joko-pejabat-document", "joko-presiden-diplomacy", "npc-darmi-kentongan"],
    "sheet-revisi-npc": ["npc-ratih", "npc-mahasiswa-flag", "npc-preman-siluet", "npc-jago-walk"],
    "sheet-revisi-masuk": ["npc-hendra-walk", "npc-sari-walk", "npc-slamet-walk", "npc-raka-walk"],
    "sheet-tokoh-pasar": ["npc-karto-konsisten", "npc-mpus-kurus-v4", "npc-slamet-shock", "prop-karung-beras"],
    "sheet-joko-bupati": ["joko-pejabat-document-v4", "joko-pejabat-phone-v4", "joko-pejabat-angry-v4", "joko-pejabat-concerned-v4"],
    "sheet-joko-petani": ["joko-petani-idle-v4", "joko-petani-shock-v4", "joko-petani-walk-v4", "joko-petani-cheer-v4"],
}

V2_BACKGROUNDS = (
    "bg-ruang-sidang-dpr",
    "bg-ruang-vip-hotel",
    "bg-alun-alun-demo",
    "bg-ruang-ktt-global",
    "bg-sawah-garap", "bg-sawah-senja", "bg-pasar-solo-revisi", "bg-sekolah-desa-revisi",
    "bg-gudang-gabah-malam", "bg-kantor-panggilan", "bg-kantor-kpk", "bg-posko-warga",
    "bg-ruang-slamet", "bg-pelantikan-presiden",
)

V2_CUTSCENES = (
    "cs03b-luka-joko-revisi", "cs18-pelantikan", "cs19-retno", "cs20-warga-tertekan",
    "cs21-gudang", "cs22-netizen", "cs23-ratih", "cs24-debat", "cs08b-sumpah-revisi",
)

ITEM_SHEET = (
    "items-pusaka-sheet",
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

TAROT_SHEET = ("tarot-card-backs", ["tarot-back-left", "tarot-back-right"])

SINGLE_JPGS = [
    # 7 Backgrounds (#9-#15)
    "bg-kampung-tetangga",
    "bg-pasar-solo",
    "bg-sekolah-desa",
    "bg-kantor-pemda",
    "bg-kota-bisnis",
    "bg-gedung-parlemen",
    "bg-istana-merdeka",
    # 11 Cutscenes (#16-#26)
    "cs01-laras-senja",
    "cs03-preman-pasar",
    "cs04-nikah-laras",
    "cs05-hadiah-dika",
    "cs06-deal-hendra",
    "cs07-tragedi-laras",
    "cs08-joko-bangkit",
    "cs09-skandal-kpk",
    "cs10-debat-nasional",
    "cs11-kudeta-malam",
    "cs12-ending-epic",
]


def find_source(stem: str) -> Path | None:
    for folder in (RAW_DIR, OUT_DIR):
        for ext in (".png", ".webp", ".jpg", ".jpeg"):
            candidate = folder / f"{stem}{ext}"
            if candidate.exists():
                return candidate
    return None


def chroma_key_green(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, _ = px[x, y]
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
            r, g, b, _ = px[x, y]
            m_dom = min(r, b) - g
            if r > 140 and b > 140 and m_dom > 45:
                px[x, y] = (0, 0, 0, 0)
            elif b > g + 10 and r > g + 10 and m_dom > 16:
                alpha = max(0, min(255, int(255 * (1 - (m_dom - 16) / 30))))
                px[x, y] = (min(r, int(g * 1.05)), g, min(b, int(g * 0.85)), alpha)
    bbox = rgba.getbbox()
    return rgba.crop(bbox) if bbox else rgba


def slice_grid(src: Path, names: list[str], cols: int, rows: int, key_mode: str, row_split: float | None = None) -> None:
    img = Image.open(src)
    w, h = img.size
    cw, ch = w // cols, h // rows
    row_edges = (0, round(h * row_split), h) if row_split is not None else tuple(row * ch for row in range(rows + 1))
    key_fn = chroma_key_green if key_mode == "green" else chroma_key_magenta
    idx = 0
    for row in range(rows):
        for col in range(cols):
            if idx >= len(names):
                break
            crop = img.crop((col * cw, row_edges[row], (col + 1) * cw, row_edges[row + 1]))
            cleaned = key_fn(crop)
            out_path = OUT_DIR / f"{names[idx]}.png"
            cleaned.save(out_path)
            print(f"  [SPRITE] {out_path.name} ({cleaned.size[0]}x{cleaned.size[1]})")
            idx += 1


def process_legacy_assets() -> int:
    processed = 0
    for stem, names in HERO_SHEETS.items():
        src = find_source(stem)
        if src:
            print(f"Hero Sheet: {src.name}")
            slice_grid(src, names, 2, 2, "green")
            processed += 1

    for stem, names in NPC_SHEETS.items():
        src = find_source(stem)
        if src:
            print(f"NPC Sheet: {src.name}")
            slice_grid(src, names, 2, 2, "magenta")
            processed += 1

    item_stem, item_names = ITEM_SHEET
    item_src = find_source(item_stem)
    if item_src:
        print(f"Item Sheet: {item_src.name}")
        slice_grid(item_src, item_names, 4, 2, "magenta")
        processed += 1

    tarot_stem, tarot_names = TAROT_SHEET
    tarot_src = find_source(tarot_stem)
    if tarot_src:
        print(f"Tarot Card Backs: {tarot_src.name}")
        slice_grid(tarot_src, tarot_names, 2, 1, "magenta")
        processed += 1

    for stem in SINGLE_JPGS:
        src = find_source(stem)
        if src:
            out_path = OUT_DIR / f"{stem}.jpg"
            if src.resolve() != out_path.resolve():
                with Image.open(src) as image:
                    image.convert("RGB").save(out_path, quality=92)
                print(f"  [BG/CS]  {out_path.name} (from {src.name})")
                processed += 1
    return processed


def process_v2_assets() -> int:
    processed = 0
    for stem, names in V2_NPC_SHEETS.items():
        src = find_source(stem)
        if src:
            print(f"V2 Sprite Sheet: {src.name}")
            slice_grid(src, names, 2, 2, "green", row_split=0.47 if stem == "sheet-revisi-sawah" else None)
            processed += 1

    for stem in V2_BACKGROUNDS:
        src = find_source(stem)
        out_path = OUT_DIR / f"{stem}.jpg"
        if not src or src == out_path:
            continue
        with Image.open(src) as image:
            if image.width <= image.height:
                raise ValueError(f"{src.name}: expected a landscape stage background")
            units = min(image.width // 8, image.height // 5)
            width, height = 8 * units, 5 * units
            left = (image.width - width) // 2
            top = (image.height - height) // 2
            image.crop((left, top, left + width, top + height)).convert("RGB").save(out_path, quality=92)
        print(f"  [BG V2] {out_path.name} ({width}x{height})")
        processed += 1

    for stem in V2_CUTSCENES:
        source = RAW_DIR / f"{stem}.png"
        if source.is_file():
            with Image.open(source) as image:
                unit = min(image.width // 3, image.height // 4)
                width, height = 3 * unit, 4 * unit
                left, top = (image.width - width) // 2, (image.height - height) // 2
                image.crop((left, top, left + width, top + height)).convert("RGB").save(OUT_DIR / f"{stem}.jpg", quality=92)
            processed += 1

    near_field = RAW_DIR / "layer-sawah-depan.png"
    if near_field.is_file():
        copyfile(near_field, OUT_DIR / near_field.name)
        processed += 1
    return processed


def main() -> None:
    parser = ArgumentParser(description="Prepare pixel art for the game.")
    parser.add_argument("--v2-only", action="store_true", help="Process only V2 backgrounds and sprite sheets B–F.")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    processed = 0 if args.v2_only else process_legacy_assets()
    processed += process_v2_assets()

    if processed == 0:
        print("Belum ada aset baru di raw-assets/. Simpan hasil ChatGPT ke raw-assets/ lalu jalankan `npm run assets`.")
    else:
        print(f"\nBerhasil memproses {processed} paket aset! Refresh http://localhost:5173 untuk langsung melihatnya di game.")


if __name__ == "__main__":
    main()
