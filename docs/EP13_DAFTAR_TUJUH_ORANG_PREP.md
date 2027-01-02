# Episode 13 Production Prep — *Daftar Tujuh Orang* (`ep13`)

> **Sumber Canon:** EP13 (*Daftar Tujuh Orang*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar.
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada / Dari EP01–EP12)

- **Ruang Kerja Bupati (Malam):** `public/assets/hd-pixel/reels/ep11-ruang-kerja-bupati.png`.
- **Joko Bupati:** `public/assets/hd-pixel/reels/ep11-joko-bupati.png`.
- **Mbak Sari (membongkar arsip Proyek Garuda):** `public/assets/hd-pixel/reels/ep08-sari-jurnalis.png`.
- **Kilas Balik Kehidupan Joko (EP01):** `bg-sawah-senja.jpg`, `reels/bertiga-pematang.png`.

---

## 2. Daftar 4 Asset Baru yang Dibutuhkan Episode 13 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep13-tujuh-foto-anak.png` | Cutscene `864×1152` RGB | `ep09-foto-joko-kecil.png`, `ep03-koran-pejabat.png` | **00:00–00:38 Pembuka & Enam Nama** — Close-up berkas arsip terbuka di atas meja menampilkan **7 foto anak kecil** berjajar; **6 foto pertama dicoret silang tinta merah**, hanya foto ke-7 (Joko kecil berkalung liontin) yang dilingkari aktif! |
| 2 | `ep13-profil-manipulasi.png` | Cutscene `864×1152` RGB | `ep07-video-hendra.png`, `ep10-berkas-garuda-fase2.png` | **01:00–01:25 Kehidupan yang Dipilihkan** — Close-up layar laptop Mbak Sari di ruangan gelap menampilkan bagan cetak biru *Proyek Garuda* (ikon sawah/pedesaan, panah pemicu ekonomi, foto kecil Joko terhubung ke garis jaringan). |
| 3 | `ep13-joko-meragu-jendela.png` | Cutscene `864×1152` RGB | `ep02-sudut-meja.png`, `ep07-kereta-datang-beku.png` | **01:12–01:25 Krisis Identitas** — Siluet setengah dekat Joko berdiri terpaku di dekat jendela malam dengan bayangan halus sawah & Mbah Karto terpantul samar di kaca, mempertanyakan bagian mana hidupnya yang benar-benar miliknya. |
| 4 | `ep13-inisiator-surono.png` | Cutscene `864×1152` RGB | `ep09-subjek-07-garuda.png`, `ep03-koran-pejabat.png` | **01:45–02:00 Mega-Cliffhanger Penutup Act III** — Close-up POV proposal paling awal Proyek Garuda di layar/kertas tua dengan baris penanggung jawab tercetak jelas: **`SURONO` / `INISIATOR PROYEK GARUDA`**. |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/daftarTujuhOrang.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Pembuka (Hook)** | `00:00–00:15` | Cutscene `ep13-tujuh-foto-anak.png` (`zoom: [1.0, 1.09]`) | 7 foto anak kecil, 6 dicoret merah, hanya ke-7 (Joko) aktif → `cutToBlack`. |
| **Proyek Garuda** | `00:15–00:38` | Stage `ep11-ruang-kerja-bupati.png` (`daylight: 'night'`) | **Mbak Sari** (`ep08-sari-jurnalis` pose `2 → 3`) menjelaskan proyek 20 tahun lalu ke Joko (`ep11-joko-bupati` pose `4 → 6`). |
| **Enam Nama** | `00:38–01:00` | Cutscene `ep13-tujuh-foto-anak.png` ↔ Stage | Sari (`5`, prihatin): 6 kandidat lain gagal, menghilang, atau meninggal; hanya catatan Joko yang masih diperbarui. |
| **Kehidupan yang Dipilihkan** | `01:00–01:25` | Cutscene `ep13-profil-manipulasi.png` → `ep13-joko-meragu-jendela.png` + kilas singkat `bertiga-pematang.png` | Joko menatap lama kriteria pedesaan & ketidakadilan ekonomi, lalu diingatkan Sari bahwa rencana mereka belum tentu mengendalikan segalanya. |
| **Inisiator** | `01:25–01:50` | Stage `ep11-ruang-kerja-bupati.png` | Sari membuka halaman tanda tangan proposal paling awal lalu membeku (`6`, kaget). Joko mendesak (`7 → 6`). |
| **Penutup (Cliffhanger Act III)** | `01:50–02:00` | Cutscene `ep13-inisiator-surono.png` (`sfx: cutscene_dung`, `cutToBlack`) → Intertitle ketik **`"Bapak... apa sebenarnya yang kamu lakukan kepadaku?"`** | Plot twist terbesar Act III — Surono adalah inisiator Proyek Garuda! |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

### Prompt 1 — Cutscene Berkas 7 Foto Anak Kecil (`ep13-tujuh-foto-anak.png`)
*Lampirkan:* `ep09-foto-joko-kecil.png` + `ep03-koran-pejabat.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic overhead close-up cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-koran-pejabat.png and ep09-foto-joko-kecil.png.

SCENE: Overhead close-up of a weathered secret manila dossier laid open on a dark wooden desk under cold-warm night lamp lighting. Arranged neatly inside are SEVEN small vintage 2000s ID-style photographs of 5-year-old Indonesian children. The FIRST SIX photographs are brutally crossed out with bold red marker X marks. ONLY THE SEVENTH PHOTOGRAPH at the bottom-right is untouched and circled in green/gold ink — showing 5-year-old JOKO (messy spiky warm chestnut-brown hair #7c4e32, wearing the antique round bronze locket necklace). Abstract gray pixel lines beside each photo (ZERO readable small text). NO UI, NO watermarks.
```

### Prompt 2 — Cutscene Layar Laptop Bagan Proyek Garuda (`ep13-profil-manipulasi.png`)
*Lampirkan:* `ep07-video-hendra.png` + `ep10-berkas-garuda-fase2.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep07-video-hendra.png.

SCENE: Close-up angled view of an open dark laptop screen in a dimly lit nighttime office, casting cool cyan-blue light across the desk. On the screen is a chilling intelligence dossier schematic with a small thumbnail portrait of Joko connected by thin amber-and-cyan flow lines to small pixel icons (a rice paddy field, a humble village hut, a crowd silhouette, and a rising trend arrow) alongside abstract gray pixel text bars. STRICTLY ZERO readable words, ZERO letters, ZERO numbers, NO external UI, NO watermarks.
```

### Prompt 3 — Cutscene Joko Meragu di Jendela Malam (`ep13-joko-meragu-jendela.png`)
*Lampirkan:* `ep02-sudut-meja.png` + `ep07-kereta-datang-beku.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art atmospheric emotional cutscene matching the exact semi-chibi character design, thick #1b1429 outlines, chunky pixel clusters, and Bayer dithering of ep02-sudut-meja.png.

SCENE: Side-profile medium close-up of JOKO (spiky warm chestnut-brown hair #7c4e32, small red X scar on right cheek, crisp white rolled-sleeve official shirt) standing alone in a dark nighttime office, staring quietly out through a tall glass window into rainy/misty night city lights. His hand rests gently over the antique locket hidden beneath his shirt collar, eyes filled with quiet existential doubt and loneliness. Cool indigo moonlight outside contrasts with faint warm amber office glow behind him. NO text, NO speech bubbles, NO UI, NO watermarks.
```

### Prompt 4 — Cutscene Cliffhanger Proposal "SURONO — INISIATOR PROYEK GARUDA" (`ep13-inisiator-surono.png`)
*Lampirkan:* `ep09-subjek-07-garuda.png` + `ep03-koran-pejabat.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic close-up FIRST-PERSON POV cliffhanger cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep09-subjek-07-garuda.png and ep03-koran-pejabat.png.

SCENE: Close-up of an aged, yellowed 20-year-old formal proposal cover page held under stark night lamp light, with a faded wet-ink signature squiggle near the bottom and an official dark-red circular seal stamp. Across the upper center of the document, crisp bold typewriter pixel lettering clearly reads (EXACT SPELLING, NO TYPOS):
SURONO
INISIATOR PROYEK GARUDA
All other paragraph lines on the page must be abstract dark-gray pixel bars (ZERO garbled small text). NO UI, NO speech bubbles, NO watermarks.
```
