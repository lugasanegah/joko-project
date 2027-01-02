# Little Fighter • Pasar Solo — Complete Asset Generation Brief (`?lf=1`)

Dokumen ini disusun **self-contained** agar bisa langsung diberikan ke AI lain (ChatGPT / Gemini / Claude / Image Generator lain) untuk men-generate seluruh sprite, background, prop, item, dan potret cut-in mode **Little Fighter • Pasar Solo** dengan gaya pixel-art yang 100% seragam dengan episode sebelumnya.

---

## Aturan Gaya Visual Wajib (Global Style Lock)

- **Gaya:** Chunky 16-bit/32-bit HD Pixel-Art Chibi (bukan smooth vector, bukan 3D render, bukan painterly realistis).
- **Outline:** Garis tepi piksel tebal warna ungu-gelap `#1b1429`.
- **Proporsi Chibi Karakter:** Gempal `~1:2.2` (kepala besar ekspresif, tubuh pendek kokoh).
- **Palet Warna:** Hangat khas Pasar Tradisional Solo di siang hari (terakota genteng, kayu cokelat tua, krem karung beras, batik sogan emas-cokelat, merah kain tenda).
- **Aturan Sprite Sheet:**
  - Latar **PUTIH POLOS MURNI (`#FFFFFF`)**.
  - **TANPA** garis grid, kotak pembatas, bayangan lantai (drop shadow), teks, label, angka, atau watermark.
  - Semua 8 pose **WAJIB menghadap KANAN** dalam sudut 3/4 konsisten.
- **Folder Output Target:** `public/assets/hd-pixel/lf/`

### File Referensi Canon (Wajib Dilampirkan ke AI Generator)
- `public/assets/hd-pixel/reels/ep02-pasar-solo.png` (arsitektur, warna, suasana Pasar Solo)
- `public/assets/hd-pixel/reels/ep02-pukulan-bersih.png` (gaya warga Solo & proporsi chibi)
- `public/assets/hd-pixel/reels/ep02-joko-pasar.png` (proporsi, wajah, rambut spiky cokelat kastanye `#7c4e32` & luka X merah pipi kanan Joko)
- `public/assets/hd-pixel/reels/ep02-darmi-pasar.png` (proporsi & kebaya ibu pasar Solo)
- `public/assets/hd-pixel/reels/ep02-sura.png` (wajah, ikat kepala, kumis/rahang garang Bang Sura)

---

## Checklist Asset Target

| # | Prioritas | File Target | Rasio / Grid | Jenis |
|---|---|---|---|---|
| 1 | Utama | `lf-bg-pasar-loop.png` | `16:9` (seamless horizontal) | Background arena 2.5D |
| 2 | Utama | `lf-warga-pria.png` | `16:9` (4×2, 8 pose, `#FFFFFF`) | Sprite sheet NPC Kubu Joko |
| 3 | Utama | `lf-pedagang-solo.png` | `16:9` (4×2, 8 pose, `#FFFFFF`) | Sprite sheet NPC Kubu Joko |
| 4 | Utama | `lf-ibu-pasar.png` | `16:9` (4×2, 8 pose, `#FFFFFF`) | Sprite sheet NPC Kubu Joko |
| 5 | Utama | `lf-gerbang-pasar.png` | `3:4` vertikal (`#FFFFFF`) | Prop Markas Bang Sura |
| 6 | Opsional | `lf-gudang-beras.png` | `3:4` vertikal (`#FFFFFF`) | Prop Markas Joko |
| 7 | Opsional | `lf-items-sheet.png` | `16:9` (3×2, 6 item, `#FFFFFF`) | Sprite sheet Item LF2 |
| 8 | Opsional | `lf-cutin-joko.png` | `1:1` (`#FFFFFF` / transparan) | Potret Mini Cutscene Joko |
| 9 | Opsional | `lf-cutin-sura.png` | `1:1` (`#FFFFFF` / transparan) | Potret Mini Cutscene Bang Sura |

---

# BAGIAN A — PRIORITAS UTAMA (5 ASSET INTI)

## 1. Background Jalan Pasar Solo Seamless Loop — `lf-bg-pasar-loop.png`
- **Rasio:** `16:9` horizontal
- **Referensi dilampirkan:** `ep02-pasar-solo.png`, `ep02-pukulan-bersih.png`

```text
Horizontal 16:9 TRUE CHUNKY 16-bit/32-bit pixel-art SEAMLESSLY HORIZONTALLY TILEABLE 2.5D beat-'em-up stage background of a traditional Solo Javanese market street (Pasar Klewer / Pasar Gede Solo), strictly matching the chunky pixel clusters, thick #1b1429 outlines, warm Indonesian daylight palette, and architecture of ep02-pasar-solo.png and ep02-pukulan-bersih.png.

CRITICAL SEAMLESS & GAMEPLAY LAYOUT RULES:
- LEFT EDGE AND RIGHT EDGE MUST CONNECT SEAMLESSLY when tiled horizontally side-by-side (continuous terracotta stall awnings, continuous cobblestone/packed-earth market road, continuous distant Javanese joglo rooftops and trees).
- TOP 0% to 56% height: Traditional Javanese wooden market stalls with red/cream cloth awnings, woven baskets of rice/bananas/chilies pushed cleanly behind the stall counters, Javanese clay-tile roofs, and warm sunny blue sky.
- LOWER 44% (56% to 100% height): STRICTLY A COMPLETELY FLAT, WIDE, UNOBSTRUCTED HORIZONTAL COBBLESTONE & PACKED-EARTH MARKET STREET (2.5D belt-scroller arena like Little Fighter 2!) with ZERO foreground obstacles so fighters can brawl freely left, right, up, and down.
- NO characters, NO people, NO text, NO UI, NO watermarks.
```

---

## 2. Sprite Sheet Warga Solo Pria — `lf-warga-pria.png`
- **Rasio / Grid:** `16:9`, 4 kolom × 2 baris (8 pose), background `#FFFFFF`
- **Referensi dilampirkan:** `ep02-joko-pasar.png`, `ep02-pukulan-bersih.png`

```text
Generate a 16:9 horizontal 4x2 chibi pixel-art combat sprite sheet (8 full-body poses, 4 columns x 2 rows) of a MALE SOLO VILLAGER / MARKET WORKER (Warga Solo) inspired by the background villagers in ep02-pukulan-bersih.png, strictly matching the chunky 32-bit HD chibi proportions (~1:2.2), thick #1b1429 pixel outlines, and colors of ep02-joko-pasar.png.

Character design: Friendly sturdy Indonesian man wearing a faded blue-gray traditional village shirt with rolled sleeves, woven batik blangkon/headscarf, dark rolled trousers, and brown sandals.
ALL 8 sprites MUST face RIGHT in 3/4 view on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO borders, ZERO text, ZERO ground shadows.

Row 1 (left to right): 1. Idle fighting stance, 2. Walk stride A, 3. Walk stride B, 4. Walk stride C.
Row 2 (left to right): 5. Forward punch attack, 6. Heavy palm/kick finisher, 7. Hit/hurt recoil, 8. Knocked down on ground.
```

---

## 3. Sprite Sheet Pedagang Solo — `lf-pedagang-solo.png`
- **Rasio / Grid:** `16:9`, 4 kolom × 2 baris (8 pose), background `#FFFFFF`
- **Referensi dilampirkan:** `ep02-joko-pasar.png`, `ep02-pukulan-bersih.png`

```text
Generate a 16:9 horizontal 4x2 chibi pixel-art combat sprite sheet (8 full-body poses, 4 columns x 2 rows) of a SOLO MARKET MERCHANT (Pedagang Beras/Sayur Solo), strictly matching the chunky 32-bit HD chibi proportions (~1:2.2), thick #1b1429 pixel outlines, and warm color style of ep02-joko-pasar.png.

Character design: Mustachioed cheerful Javanese market merchant wearing a brown batik apron/vest over a cream shirt, small dark peci cap, brown trousers, and sandals.
ALL 8 sprites MUST face RIGHT in 3/4 view on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO borders, ZERO text, ZERO ground shadows.

Row 1 (left to right): 1. Idle fighting stance, 2. Walk stride A, 3. Walk stride B, 4. Walk stride C.
Row 2 (left to right): 5. Forward punch/swing attack, 6. Heavy dash tackle, 7. Hit/hurt recoil, 8. Knocked down on ground.
```

---

## 4. Sprite Sheet Ibu-Ibu Pasar Solo — `lf-ibu-pasar.png`
- **Rasio / Grid:** `16:9`, 4 kolom × 2 baris (8 pose), background `#FFFFFF`
- **Referensi dilampirkan:** `ep02-darmi-pasar.png`, `ep02-pukulan-bersih.png`

```text
Generate a 16:9 horizontal 4x2 chibi pixel-art combat sprite sheet (8 full-body poses, 4 columns x 2 rows) of a FIERCE JAVANESE MARKET AUNTIE (Ibu-Ibu Pasar Solo) inspired by ep02-darmi-pasar.png and the market woman in ep02-pukulan-bersih.png, strictly matching the chunky 32-bit HD chibi proportions (~1:2.2) and thick #1b1429 pixel outlines.

Character design: Spirited Javanese market auntie with a neat hair bun (sanggul), green floral batik kebaya blouse, brown batik jarik skirt, and sandals, wielding a rolled woven market basket defensively.
ALL 8 sprites MUST face RIGHT in 3/4 view on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO borders, ZERO text, ZERO ground shadows.

Row 1 (left to right): 1. Ready fighting stance holding basket, 2. Walk stride A, 3. Walk stride B, 4. Walk stride C.
Row 2 (left to right): 5. Swinging market basket attack, 6. Fierce slap/shove finisher, 7. Hit/hurt recoil, 8. Knocked down sitting/dazed.
```

---

## 5. Prop Gerbang Pasar Solo (Markas Preman) — `lf-gerbang-pasar.png`
- **Rasio:** `3:4` vertikal, background `#FFFFFF`
- **Referensi dilampirkan:** `ep02-pasar-solo.png`

```text
Vertical 3:4 TRUE CHUNKY 16-bit/32-bit pixel-art prop sprite on a PURE SOLID WHITE (#FFFFFF) background matching ep02-pasar-solo.png (#1b1429 thick outlines):
A weathered traditional Javanese wooden-and-brick Pasar Solo entrance archway (gapura pasar Jawa dengan atap genteng joglo kecil) reinforced with rough wooden plank barricades and red cloth gang banners tied by market thugs. Cleanly isolated, zero background clutter, zero ground shadow, zero text.
```

---

# BAGIAN B — OPSIONAL / BONUS POLISH (4 ASSET)

## 6. Prop Gudang Beras (Markas Joko) — `lf-gudang-beras.png`
- **Rasio:** `3:4` vertikal, background `#FFFFFF`
- **Referensi dilampirkan:** `ep02-pasar-solo.png`, `ep02-lapak-beras.png`

```text
Vertical 3:4 TRUE CHUNKY 16-bit/32-bit pixel-art prop sprite on a PURE SOLID WHITE (#FFFFFF) background matching ep02-pasar-solo.png (#1b1429 thick outlines):
A traditional Javanese wooden rice storehouse canopy (Gudang Beras Pasar Solo) with terracotta clay-tile roof, woven bamboo gedek back wall, sturdy wooden pillars, and large double-stacked burlap rice sacks piled warmly underneath. Cleanly isolated, zero background clutter, zero ground shadow, zero text.
```

---

## 7. Sprite Sheet Item LF2 (3×2) — `lf-items-sheet.png`
- **Rasio / Grid:** `16:9`, 3 kolom × 2 baris (6 item), background `#FFFFFF`
- **Referensi dilampirkan:** `ep02-joko-pasar.png`, `ep02-pasar-solo.png`

```text
Horizontal 16:9 TRUE CHUNKY 16-bit/32-bit pixel-art 3x2 prop item sheet (6 game items, 3 columns x 2 rows) on a PURE SOLID WHITE (#FFFFFF) background with thick #1b1429 pixel outlines matching Little Fighter 2 & ep02-pasar-solo.png. ZERO grid lines, ZERO text, ZERO shadows.

Row 1 (left to right):
1. Wooden bamboo club (pentungan bambu)
2. Javanese farmer steel hoe (cangkul)
3. Heavy round river boulder (batu kali besar)

Row 2 (left to right):
4. Sturdy wooden market crate (peti kayu)
5. Classic white glass milk bottle with blue cap and red label (susu segar LF2)
6. Traditional green-gold Javanese Jamu herbal bottle (botol jamu)
```

---

## 8. Potret Close-Up Mini Cutscene Joko — `lf-cutin-joko.png`
- **Rasio:** `1:1` persegi, background `#FFFFFF`
- **Referensi dilampirkan:** `ep02-joko-pasar.png`, `ep02-luka.png`

```text
Square 1:1 TRUE CHUNKY 32-bit HD pixel-art close-up bust portrait (shoulders and head, facing RIGHT) of JOKO from ep02-joko-pasar.png for a fighting-game super skill cut-in banner.
MUST strictly preserve Joko's spiky chestnut-brown hair (#7c4e32), thick #1b1429 pixel outlines, red X scratch on his right cheek, loose cream farmer shirt, determined fierce battle expression shouting a battle cry, dynamic glowing cyan-gold aura rim light. Isolated on PURE SOLID WHITE (#FFFFFF) background, ZERO text, ZERO UI.
```

---

## 9. Potret Close-Up Mini Cutscene Bang Sura — `lf-cutin-sura.png`
- **Rasio:** `1:1` persegi, background `#FFFFFF`
- **Referensi dilampirkan:** `ep02-sura.png`

```text
Square 1:1 TRUE CHUNKY 32-bit HD pixel-art close-up bust portrait (shoulders and head, facing LEFT) of BANG SURA from ep02-sura.png for a fighting-game super skill cut-in banner.
MUST strictly preserve Bang Sura's menacing expression, rugged Javanese market thug boss design, headband/outfit, thick #1b1429 pixel outlines, fierce roaring battle expression, dynamic glowing crimson-gold rim light. Isolated on PURE SOLID WHITE (#FFFFFF) background, ZERO text, ZERO UI.
```
