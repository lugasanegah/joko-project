# Episode 6 Production Prep — *Harga Sebuah Nyawa* (`ep06`)

> **Sumber Canon:** EP06 (*Harga Sebuah Nyawa*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar.
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada & Ref-Matched!)

- **Background Pasar Solo:** `public/assets/hd-pixel/reels/ep02-pasar-solo.png` (bisa dipadukan dengan `daylight: 'evening'` atau pagi sepi!).
- **Joko (dengan luka X di pipi):** `public/assets/hd-pixel/reels/ep03-joko-malam.png` + `ep02-luka.png`.
- **Bang Sura (jalan masuk & pose tegang):** `public/assets/hd-pixel/reels/ep02-langkah-sura.png`, `ep02-sura.png`, `ep02-reaksi-liontin.png`.

---

## 2. Daftar 4 Asset Baru yang Dibutuhkan Episode 6 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep06-sura-tobat.png` | Sprite Sheet `1344×756` RGBA (4×2) | `ep02-sura.png`, `ep02-reaksi-liontin.png` | 8 pose sisi manusiawi Bang Sura: 0 berdiri tenang serius, 1 membuang muka/menghindari tatapan, 2 menunduk sedih penuh sesal, 3 menunjukkan foto lama ayahnya, 4 menyodorkan amplop uang, 5 menarik kembali uang & mengangguk respek, 6 menyodorkan 2 tiket kereta, 7 menatap tajam penuh peringatan. |
| 2 | `ep06-kerah-sura.png` | Cutscene `864×1152` RGB | `ep02-pukulan-bersih.png`, `ep02-sudut-meja.png` | **00:28 Konfrontasi** — Joko menarik kerah rompi denim Bang Sura dengan emosi meledak (*"DI MANA?!"*), sementara Bang Sura tidak melawan sama sekali. |
| 3 | `ep06-foto-ayah-sura.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep02-telepon-sura.png` | **00:40 Masa Lalu Sura** — Close-up POV tangan bertato Bang Sura memegang foto usang seorang pria tua sederhana (ayahnya yang dulu menolak membakar rumah Joko dan dibunuh). |
| 4 | `ep06-tiket-laras-hendra.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep03-nisan-joko.png` | **01:48 Cliffhanger** — Close-up POV tangan muda Joko memegang 2 tiket kereta Solo–Jakarta, dengan nama penumpang kedua tercetak jelas: **`LARAS HENDRA`**. |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/hargaNyawa.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Hook** | `00:00–00:15` | Stage `ep02-pasar-solo.png` (`zoom: [1.0, 1.07]`) | Bang Sura (`6`, meletakkan uang & 2 tiket): *"Kalau kamu masih di Solo besok pagi, aku nggak bisa menjamin kamu hidup."* → `cutToBlack` |
| **Konfrontasi Pasar** | `00:15–00:40` | Stage `ep02-pasar-solo.png` → Cutscene `ep06-kerah-sura.png` | Joko marah (`5 → 6`: *"Mbah Karto di mana?"*) → Cutscene menarik kerah Sura (*"DI MANA?!"*, `sfx: cutscene_dung`). |
| **Masa Lalu Sura** | `00:40–01:05` | Cutscene `ep06-foto-ayah-sura.png` ↔ Stage | Bang Sura (`3 → 2`, menunduk: *"Dulu dia disuruh membakar rumahmu... Besoknya dia ditemukan meninggal."*). Joko terdiam (`4`). |
| **Penebusan** | `01:05–01:30` | Stage `ep02-pasar-solo.png` | Bang Sura (`4 → 5 → 6`, tawarkan uang, Joko menolak keras, Sura respek dan berikan tiket + sebut nama wartawan **Sari** di Jakarta). |
| **Dua Tiket** | `01:30–01:48` | Stage `ep02-pasar-solo.png` | Joko (`3 → 6`: *"Kenapa ada dua? Siapa yang ikut?"*) & Sura (`7`). |
| **Cliffhanger** | `01:48–02:00` | Cutscene `ep06-tiket-laras-hendra.png` (`sfx: cutscene_dung`, `cutToBlack`) → Intertitle ketik **`"Lho… dia belum cerita siapa bapaknya?"`** | Penonton langsung meledak melihat nama **`LARAS HENDRA`** di tiket kereta! |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

### Prompt 1 — Sprite Sheet 8 Pose Bang Sura Penebusan (`ep06-sura-tobat.png`)
*Lampirkan:* `ep02-sura.png` + `ep02-reaksi-liontin.png`
```text
Generate a 16:9 horizontal 4x2 chibi pixel-art sprite sheet (8 distinct full-body poses, 4 columns x 2 rows) of BANG SURA, strictly matching the EXACT chunky 32-bit HD chibi proportions, thick dark-brown pixel outlines (#1b1429), spiky dark-brown hair, red bandana headband with knot tails, sleeveless blue denim vest over black tank top, arm tattoo, belt chain, dark ripped pants, and boots from ep02-sura.png and ep02-reaksi-liontin.png.

ALL 8 sprites MUST face RIGHT in 3/4 view, same scale, same foot baseline per row, cleanly separated on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO text, ZERO drop shadows.

Row 1:
1. Standing calm and serious, arms relaxed, solemn expression (not aggressive).
2. Looking away guiltily, avoiding eye contact, somber brows.
3. Head bowed low in deep grief and regret, hands clenched down at sides.
4. Holding out a small faded old photograph gently in one hand, sorrowful eyes.

Row 2:
5. Offering a folded bundle of Indonesian rupiah notes forward.
6. Pulling the money back toward his chest with a faint respectful smirk/nod.
7. Extending two small train tickets forward in his hand, serious expression.
8. Standing firm with an intense warning gaze, gesturing cautiously.
```

### Prompt 2 — Cutscene Joko Menarik Kerah Bang Sura (`ep06-kerah-sura.png`)
*Lampirkan:* `ep02-pukulan-bersih.png` + `ep02-sudut-meja.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic cinematic cutscene matching the exact semi-chibi character designs, bold #1b1429 outlines, chunky pixel clusters, and Bayer dithering of ep02-pukulan-bersih.png and ep02-sudut-meja.png.

SCENE: Quiet early-morning empty Solo traditional market alley. JOKO (spiky warm chestnut-brown hair, red X-scratch on his cheek, loose cream peasant shirt with rolled sleeves, NO bamboo hat) is fiercely grabbing BANG SURA (red bandana, denim vest, arm tattoo) by the collar with both hands, shouting furiously in desperation. Surprisingly, Bang Sura does NOT fight back — his hands are lowered open peacefully and his eyes look heavy with guilt and sorrow. Dramatic warm dawn sidelighting across empty wooden market stalls. NO text, NO speech bubbles, NO UI, NO watermarks.
```

### Prompt 3 — Cutscene POV Foto Ayah Bang Sura (`ep06-foto-ayah-sura.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep02-telepon-sura.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cutscene matching the exact chunky pixel clusters, #1b1429 outlines, and Bayer dithering of ep03-koran-pejabat.png and ep02-telepon-sura.png.

SCENE: Close-up of Bang Sura's rugged tattooed hands (black wristband visible at wrist) carefully holding a worn, creased sepia vintage photograph of a kind-faced elderly Javanese working-class man in a simple faded shirt and peci smiling gently. Blurred quiet Solo market alleyway in cool morning shadows behind. STRICTLY ZERO readable text, ZERO letters, ZERO numbers, NO UI, NO watermarks.
```

### Prompt 4 — Cutscene Cliffhanger Tiket Kereta Laras Hendra (`ep06-tiket-laras-hendra.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep03-nisan-joko.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cliffhanger cutscene matching the exact chunky pixel clusters, #1b1429 outlines, Bayer dithering, and Joko's young warm-tan hands in rolled cream peasant shirt cuffs from ep03-koran-pejabat.png and ep03-nisan-joko.png.

SCENE: Joko's young warm-tan hands holding two vintage Indonesian railway train tickets (Solo -> Jakarta) side by side, angled clearly toward the viewer. The top/front ticket is highlighted sharply, showing bold crisp pixel printed passenger name (EXACT SPELLING, NO TYPOS):
LARAS HENDRA
All other small ticket fields (barcode, dates, seat lines) must be represented strictly as abstract dark-gray pixel bars/dots (no garbled small text). Quiet shaded Solo market ground slightly blurred behind. NO UI, NO speech bubbles, NO watermarks.
```
