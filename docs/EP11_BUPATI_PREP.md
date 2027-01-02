# Episode 11 Production Prep — *Bupati* (`ep11`)

> **Sumber Canon:** EP11 (*Bupati*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar.
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada / Dari EP01–EP10)

- **Raka (memimpin tuntutan mahasiswa di depan pendopo):** `public/assets/hd-pixel/reels/ep10-raka-aktivis.png`.
- **Mbak Sari (menelusuri donatur via telepon/berkas):** `public/assets/hd-pixel/reels/ep08-sari-jurnalis.png`.

---

## 2. Daftar 5 Asset Baru yang Dibutuhkan Episode 11 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep11-pendopo-bupati.png` | Background `864×1152` RGB | `ep02-pasar-solo.png`, `ep07-stasiun-solo.png` | **00:15–01:00 Halaman Pendopo Kabupaten Solo** — Pendopo joglo Jawa megah berukir kayu cokelat-emas di siang cerah, halaman paving luas datar 60%–100% untuk adegan Dika bersepeda & Joko duduk bersama mahasiswa. |
| 2 | `ep11-ruang-kerja-bupati.png` | Background `864×1152` RGB | `ep03-rumah-karto.png`, `ep08-kafe-sari-jakarta.png` | **01:00–02:00 Ruang Kerja Bupati (Malam)** — Ruang kerja hangat & sederhana untuk ukuran pejabat (meja kayu jati penuh berkas laporan anggaran, lampu meja hangat, foto pernikahan berbingkai di belakang, lantai datar 60%–100%). **Dipakai ulang di EP12 & EP13!** |
| 3 | `ep11-joko-bupati.png` | Sprite Sheet `1344×756` RGBA (4×2) | `ep02-luka.png`, `ep03-joko-malam.png` | **Sprite Permanen Act III–IV: Joko (Bupati)** — Wajah, rambut spiky cokelat `#7c4e32`, & **luka X merah pipi kanan** tetap identik, kini memakai kemeja batik/dinas putih bersih lengan digulung: 0 berdiri ramah berwibawa, 1 tertawa hangat (ke Dika), 2 berjalan tenang, 3 membawa map anggaran terbuka, 4 membaca dokumen serius, 5 menatap foto pernikahan sendu, 6 kaget/syok menatap ponsel, 7 marah tegas (untuk EP12). |
| 4 | `ep11-duduk-bersama-mahasiswa.png` | Cutscene `864×1152` RGB | `ep02-pukulan-bersih.png`, `ep02-sudut-meja.png` | **00:38–01:00 Turun ke Jalan** — Joko Bupati duduk bersila langsung di paving halaman pendopo di tengah kerumunan mahasiswa & Raka, membuka bundel laporan anggaran pasar dengan jujur (*"Itu uang kalian."*). |
| 5 | `ep11-foto-nikah-hendra.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep07-video-hendra.png` | **01:35–02:00 Cliffhanger** — Close-up POV di meja kerja malam: di sebelah bingkai foto pernikahan Jawa **Joko & Laras**, layar ponsel menyala menampilkan berkas kepemilikan jaringan perusahaan donatur dengan satu nama tegas: **`HENDRA`**. |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/bupati.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Pembuka (Hook)** | `00:00–00:15` | Stage `ep11-pendopo-bupati.png` (`zoom: [1.0, 1.06]`) | Joko Bupati (`ep11-joko-bupati` pose `0 → 2`) melangkah di depan pendopo (+4 tahun sejak Solo). |
| **Pendopo** | `00:15–00:38` | Stage `ep11-pendopo-bupati.png` | Joko tertawa akrab (`1`) menyapa Dika, lalu langsung serius (`3`) ketika mendengar mahasiswa datang menuntut transparansi pasar. |
| **Turun ke Jalan** | `00:38–01:00` | Cutscene `ep11-duduk-bersama-mahasiswa.png` (`zoom: [1.0, 1.07]`) | Joko membuka laporan pembangunan di depan mahasiswa & Raka: *"Itu uang kalian. Kenapa harus disembunyikan dari kalian?"* |
| **Donatur** | `01:00–01:25` | Stage `ep11-ruang-kerja-bupati.png` (`daylight: 'night'`) | Joko (`4`) memeriksa laporan kampanye: beberapa perusahaan berbeda tapi alamat sama — diperkenalkan Raka. Joko menelepon Mbak Sari. |
| **Pernikahan** | `01:25–01:50` | Stage `ep11-ruang-kerja-bupati.png` → Cutscene `ep11-foto-nikah-hendra.png` | Joko menatap bingkai foto pernikahan bersama Laras (`5`). Ponsel bergetar, berkas dari Sari masuk. |
| **Penutup** | `01:50–02:00` | Cutscene `ep11-foto-nikah-hendra.png` (`sfx: cutscene_dung`, `cutToBlack`) → Intertitle ketik **`"Mertuamu sendiri."`** | Nama **`HENDRA`** di layar tepat di sebelah foto pernikahan Joko & Laras! |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

### Prompt 1 — Background Pendopo Kabupaten Solo (`ep11-pendopo-bupati.png`)
*Lampirkan:* `ep02-pasar-solo.png` + `ep07-stasiun-solo.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art 2D stage background matching the chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep02-pasar-solo.png.

SCENE: Grand traditional Javanese Pendopo regent hall (Pendopo Bupati Jawa) in warm bright morning sunlight.
- TOP 0% to 58% height: Ornate carved brown teakwood Joglo pillars with golden Javanese trim, terracotta tiered clay-tile roof, lush green banyan trees flanking the sides, and crisp bright blue sky with soft clouds.
- LOWER 42% (58% to 100% height): STRICTLY A COMPLETELY FLAT, WIDE, UNOBSTRUCTED STONE-PAVED COURTYARD FLOOR extending cleanly left-to-right so chibi characters can stand and walk freely with zero foreground obstacles.
- NO people, NO characters, NO text, NO flags/emblems, NO UI, NO watermarks.
```

### Prompt 2 — Background Ruang Kerja Bupati Malam (`ep11-ruang-kerja-bupati.png`)
*Lampirkan:* `ep03-rumah-karto.png` + `ep08-kafe-sari-jakarta.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art 2D stage background matching the chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-rumah-karto.png.

SCENE: Humble, warm Indonesian regent's private office (Ruang Kerja Bupati) late at night.
- TOP 0% to 58% height: Warm teak wood wall paneling, bookshelves filled with budget binders, a dark night window overlooking quiet Solo town lights, and a tidy wooden work desk in the upper-middle background lit by a warm golden desk lamp (with stacks of folders and a small framed couple portrait on the desk).
- LOWER 42% (58% to 100% height): STRICTLY A COMPLETELY FLAT, WIDE, UNOBSTRUCTED POLISHED WOODEN FLOOR extending cleanly left-to-right with zero foreground furniture.
- NO people, NO characters, NO text, NO UI, NO watermarks.
```

### Prompt 3 — Sprite Sheet 8 Pose Joko Bupati (`ep11-joko-bupati.png`)
*Lampirkan:* `ep02-luka.png` + `ep03-joko-malam.png`
```text
Generate a 16:9 horizontal 4x2 chibi pixel-art sprite sheet (8 distinct full-body poses, 4 columns x 2 rows) of JOKO (now 4 years older as a humble Indonesian Regent / Bupati), strictly matching the EXACT chunky 32-bit HD chibi proportions (~1:2.2), thick #1b1429 pixel outlines, spiky warm chestnut-brown hair (#7c4e32), thick brows, big warm brown eyes, and the SMALL RED X-SHAPED SCAR ON HIS RIGHT CHEEK from ep02-luka.png and ep03-joko-malam.png.

Character design: Crisp white short-sleeve/rolled-sleeve official collared shirt (or subtle neat dark-brown Solo batik shirt), dark charcoal formal trousers, simple black leather shoes (NO bamboo hat, NO flashy medals).
ALL 8 sprites MUST face RIGHT in 3/4 view, same scale, same foot baseline per row, cleanly separated on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO text, ZERO drop shadows.

Row 1:
1. Standing calm, approachable, and dignified.
2. Laughing warmly with a genuine friendly smile.
3. Walking steadily forward mid-stride.
4. Holding an open public budget binder forward transparently.

Row 2:
5. Looking down seriously reading a paper report in his hands.
6. Holding a small picture frame tenderly with a soft wistful smile.
7. Shocked wide-eyed reaction staring at a glowing smartphone in his hand.
8. Fierce angry confrontation pose slamming/throwing a folder forward.
```

### Prompt 4 — Cutscene Joko Duduk Bersama Mahasiswa (`ep11-duduk-bersama-mahasiswa.png`)
*Lampirkan:* `ep02-pukulan-bersih.png` + `ep02-sudut-meja.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic cinematic cutscene matching the exact semi-chibi character designs, bold #1b1429 outlines, chunky pixel clusters, and Bayer dithering of ep02-pukulan-bersih.png and ep02-sudut-meja.png.

SCENE: Sunlit stone courtyard outside a traditional Javanese Pendopo. JOKO (spiky chestnut-brown hair #7c4e32, small red X scar on right cheek, crisp white rolled-sleeve shirt) is sitting cross-legged right on the pavement among Indonesian university students, holding open a thick public budget report book and speaking earnestly. Beside him, RAKA (wavy black hair, red-black plaid flannel overshirt) and diverse college students listen closely and begin smiling/applauding in respect. NO text, NO speech bubbles, NO UI, NO watermarks.
```

### Prompt 5 — Cutscene Cliffhanger Foto Pernikahan & Nama "HENDRA" (`ep11-foto-nikah-hendra.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep07-video-hendra.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic close-up cliffhanger cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-koran-pejabat.png.

SCENE: Nighttime wooden desk under warm golden desk-lamp light. On the left stands a wooden framed Javanese wedding photograph of JOKO and LARAS smiling happily in traditional Solo wedding attire (batik & white jasmine melati). Beside it on the right, Joko's hand holds a brightly glowing smartphone displaying a corporate donor ownership document with bold crisp pixel lettering clearly reading (EXACT SPELLING, NO TYPOS):
HENDRA
All other small rows and fields on the phone screen are abstract gray pixel bars (ZERO garbled small text). NO external UI, NO speech bubbles, NO watermarks.
```
