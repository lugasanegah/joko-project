# Episode 12 Production Prep — *Pengkhianat* (`ep12`)

> **Sumber Canon:** EP12 (*Pengkhianat*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar.
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada / Dari EP10–EP11)

- **Ruang Kerja Bupati (Malam):** `public/assets/hd-pixel/reels/ep11-ruang-kerja-bupati.png` (latar utama seluruh episode — super hemat asset!).
- **Joko Bupati (marah, kecewa, kaget):** `public/assets/hd-pixel/reels/ep11-joko-bupati.png`.
- **Raka Aktivis (ragu, bersalah, serahkan flashdisk):** `public/assets/hd-pixel/reels/ep10-raka-aktivis.png`.

---

## 2. Daftar 3 Asset Baru yang Dibutuhkan Episode 12 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep12-lempar-berkas.png` | Cutscene `864×1152` RGB | `ep02-pukulan-bersih.png`, `ep06-kerah-sura.png` | **00:15–00:38 Konfrontasi** — Joko melempar bundel berkas pendanaan kampanye hingga berhamburan di atas meja kayu di hadapan Raka (*"Berapa harga persahabatan kita?"*). |
| 2 | `ep12-flashdisk-fase3.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep10-berkas-garuda-fase2.png` | **01:00–01:25 Flashdisk & Pesan Fase 3** — Close-up POV tangan Raka mendorong sebuah flashdisk metal perak di atas meja di samping layar ponsel yang menampilkan pesan dingin: **`FASE 3` / `PENURUNAN KEPERCAYAAN`**. |
| 3 | `ep12-tatapan-raka.png` | Cutscene `864×1152` RGB | `ep02-sudut-meja.png`, `ep07-kereta-datang-beku.png` | **01:45–02:00 Cliffhanger** — Close-up wajah Raka diterangi lampu meja kuning-gelap, penuh rasa bersalah dan ketakutan (*"Sekarang mereka membayarku untuk membuatmu menjadi korban."*). |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/pengkhianat.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Pembuka (Hook)** | `00:00–00:15` | Stage `ep11-ruang-kerja-bupati.png` (`daylight: 'night'`) | Joko berdiri menatap berkas (`ep11-joko-bupati` pose `4 → 7`) saat Raka memasuki ruangan (`ep10-raka-aktivis` pose `5`). |
| **Konfrontasi** | `00:15–00:38` | Cutscene `ep12-lempar-berkas.png` (`sfx: slam_thud`) → Stage | Joko melempar berkas (*"Berapa harga persahabatan kita?"*). Raka menunduk mengaku (`5 → 6`). |
| **Motif** | `00:38–01:00` | Stage `ep11-ruang-kerja-bupati.png` | Raka menjelaskan operasi ibunya (`6`), tetapi Joko tetap kecewa dingin (`7 → 4`). |
| **Flashdisk** | `01:00–01:25` | Stage → Cutscene `ep12-flashdisk-fase3.png` (`zoom: [1.0, 1.08]`) | Raka mengeluarkan flashdisk (`7`) & memperlihatkan pesan **`FASE 3: PENURUNAN KEPERCAYAAN`** (`sfx: tension_drone`). |
| **Kontradiksi** | `01:25–01:50` | Stage `ep11-ruang-kerja-bupati.png` | Joko bingung & syok (`6`), Raka mendorong flashdisk ke arah Joko (`7`). |
| **Penutup** | `01:50–02:00` | Cutscene `ep12-tatapan-raka.png` (`sfx: cutscene_dung`, `cutToBlack`) → Intertitle ketik **`"Sekarang mereka membayarku untuk membuatmu menjadi korban."`** | Penonton terhenyak melihat jebakan Fase 3! |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

### Prompt 1 — Cutscene Joko Melempar Berkas ke Meja (`ep12-lempar-berkas.png`)
*Lampirkan:* `ep02-pukulan-bersih.png` + `ep02-sudut-meja.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic cinematic cutscene matching the exact semi-chibi character designs, bold #1b1429 outlines, chunky pixel clusters, and Bayer dithering of ep02-pukulan-bersih.png and ep02-sudut-meja.png.

SCENE: Dimly lit Indonesian regent's office at night under a warm desk lamp. JOKO (spiky warm chestnut-brown hair #7c4e32, small red X scar on right cheek, crisp white rolled-sleeve official shirt) leans forward angrily across a wooden desk, having just slammed and scattered a thick bundle of paper funding files across the tabletop. Opposite him, RAKA (wavy black hair, red-black plaid flannel overshirt) flinches back with deep guilt and downcast eyes. Papers flutter mid-air in dramatic warm-and-shadow lighting. NO text, NO speech bubbles, NO UI, NO watermarks.
```

### Prompt 2 — Cutscene POV Flashdisk & Pesan "FASE 3" (`ep12-flashdisk-fase3.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep10-berkas-garuda-fase2.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-koran-pejabat.png.

SCENE: Top-angled close-up of a wooden office desk under warm dim night lamp light. A hand (in red-and-black flannel sleeve cuff — Raka) pushes a small metallic silver USB flashdrive across the desk toward the viewer. Right next to the flashdrive lies a glowing smartphone displaying a dark-mode secret text message with crisp bold pixel lettering clearly reading (EXACT SPELLING, NO TYPOS):
FASE 3
PENURUNAN KEPERCAYAAN
All other message bubbles and headers are abstract dark-gray pixel bars (ZERO garbled small text). NO external UI, NO watermarks.
```

### Prompt 3 — Cutscene Cliffhanger Tatapan Raka (`ep12-tatapan-raka.png`)
*Lampirkan:* `ep02-sudut-meja.png` + `ep07-kereta-datang-beku.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic close-up cliffhanger cutscene matching the exact semi-chibi character design, thick #1b1429 outlines, chunky pixel clusters, and Bayer dithering of ep02-sudut-meja.png.

SCENE: Intense close-up portrait of RAKA (wavy black hair, red-and-black plaid flannel overshirt over dark t-shirt) in a dark office at night, half his face lit by warm amber desk lamp and half in deep shadow. His eyes look haunted, solemn, and deeply regretful as he delivers a chilling warning directly forward. NO text, NO speech bubbles, NO UI, NO watermarks.
```
