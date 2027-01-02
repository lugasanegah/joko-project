# Episode 9 Production Prep — *Dosa Seorang Ayah* (`ep09`)

> **Sumber Canon:** EP09 (*Dosa Seorang Ayah*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar.
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada / Dari EP01–EP08)

- **Joko (luka X pipi kanan, tanpa caping):** `public/assets/hd-pixel/reels/ep03-joko-malam.png`, `ep02-luka.png`.
- **Laras (tenang & emosional):** `public/assets/hd-pixel/reels/ep05-laras-emosi.png`.
- **Mbak Sari (jurnalis):** `public/assets/hd-pixel/reels/ep08-sari-jurnalis.png`.
- **Bukti Transaksi Rp2 Miliar (Pembuka):** `public/assets/hd-pixel/reels/ep08-bukti-transaksi-2m.png`.

---

## 2. Daftar 4 Asset Baru yang Dibutuhkan Episode 9 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep09-kamar-penginapan.png` | Background `864×1152` RGB | `ep03-rumah-karto.png`, `ep08-kafe-sari-jakarta.png` | **00:00–01:50 Kamar Penginapan Sederhana Jakarta** — Kamar losmen/penginapan malam sederhana (dinding krem kusam, jendela tirai tipis dengan cahaya lampu kota Jakarta masuk, ranjang kayu & meja kecil di belakang, lantai ubin datar 60%–100%). |
| 2 | `ep09-catatan-surono.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep04-surat-surono.png` | **01:05–01:25 Buku Catatan Surono** — Close-up POV tangan Joko membuka buku catatan tua bersampul kulit cokelat usang milik Surono di bawah lampu meja hangat, dengan halaman penuh garis tulisan tangan abstrak & sebuah foto kecil terselip di halaman terakhir. |
| 3 | `ep09-foto-joko-kecil.png` | Cutscene `864×1152` RGB | `ep02-sudut-meja.png`, `ep03-koran-pejabat.png` | **01:25–01:45 Foto Anak Usia 5 Tahun** — Close-up POV tangan Joko memegang foto cetak tua warna agak pudar: **Joko kecil usia 5 tahun** tersenyum polos mengenakan **kalung liontin yang persis sama** dengan kalungnya sekarang. |
| 4 | `ep09-subjek-07-garuda.png` | Cutscene `864×1152` RGB | `ep03-nisan-detail.png`, `ep03-koran-pejabat.png` | **01:45–02:00 Cliffhanger Besar Act II** — Close-up POV tangan Joko membalik bagian belakang foto lama tersebut; di atas kertas foto pudar tercetak cap/tulisan mesin tik dingin: **`PROYEK GARUDA` / `SUBJEK 07 — JOKO` / `STATUS AKTIF`**. |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/dosaAyah.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Pembuka** | `00:00–00:15` | Cutscene `ep08-bukti-transaksi-2m.png` → Stage `ep09-kamar-penginapan.png` (`daylight: 'night'`) | Joko duduk/berdiri terpukul (`ep03-joko-malam` pose `4`, menunduk pegang dada). |
| **Penginapan** | `00:15–00:38` | Stage `ep09-kamar-penginapan.png` | Laras (`ep05-laras-emosi`, menenangkan) ↔ Joko sempat membentak (`5`) lalu langsung menunduk menyesal meminta maaf (`4`). |
| **Rekening Koperasi** | `00:38–01:00` | Stage `ep09-kamar-penginapan.png` | **Mbak Sari** masuk membawa map (`ep08-sari-jurnalis` pose `2 → 3`): sebagian besar uang Rp2M dibelikan kembali tanah warga lewat koperasi. Joko sedikit lega (`0`). |
| **Selisih & Catatan** | `01:00–01:25` | Stage → Cutscene `ep09-catatan-surono.png` (`zoom: [1.0, 1.08]`) | Sari (`5`): ada **Rp300 juta** tak terlacak. Joko membuka buku catatan Surono → Kutipan layar: **`"Ada satu kesalahan yang tidak akan pernah bisa kutebus."`** |
| **Foto Anak Kecil** | `01:25–01:50` | Cutscene `ep09-foto-joko-kecil.png` | Joko menemukan foto dirinya usia 5 tahun dengan kalung liontin yang sama. Sari memperhatikan tulisan di balik foto. |
| **Penutup (Cliffhanger Act II)** | `01:50–02:00` | Cutscene `ep09-subjek-07-garuda.png` (`sfx: cutscene_dung`, `cutToBlack`) → Intertitle ketik **`"Mbak... kenapa aku disebut subjek?"`** | Pengungkapan pertama **PROYEK GARUDA — SUBJEK 07**! Menutup Act II dengan twist paling keras sejauh ini. |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

### Prompt 1 — Background Kamar Penginapan Sederhana Jakarta (`ep09-kamar-penginapan.png`)
*Lampirkan:* `ep03-rumah-karto.png` + `ep08-kafe-sari-jakarta.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art 2D stage background matching the chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-rumah-karto.png.

SCENE: Modest, quiet budget Jakarta guesthouse/inn bedroom at night.
- TOP 0% to 58% height: Muted cream plastered walls, a simple wooden bedframe pushed back against the left wall, a small desk with a warm glowing bedside lamp against the right wall, and a curtained window revealing distant blurred warm/blue Jakarta city night lights.
- LOWER 42% (58% to 100% height): STRICTLY A COMPLETELY FLAT, WIDE, UNOBSTRUCTED RETRO CERAMIC TILED FLOOR extending cleanly from left to right edge so chibi characters can stand and converse without overlapping furniture.
- NO people, NO characters, NO text, NO UI, NO watermarks.
```

### Prompt 2 — Cutscene POV Buku Catatan Surono (`ep09-catatan-surono.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep04-surat-surono.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, Bayer dithering, and Joko's young warm-tan hands in rolled cream shirt cuffs from ep03-koran-pejabat.png.

SCENE: Joko's young hands holding open a worn, weathered dark-brown leather pocket notebook under warm dim bedside lamp light. The yellowed lined pages are filled with messy handwritten ink lines represented strictly as abstract dark-blue/brown pixel squiggles (ZERO readable words), with the corner of an old glossy photograph peeking out from the back page. Dimly lit modest inn table blurred below. NO readable text, NO letters, NO numbers, NO UI, NO watermarks.
```

### Prompt 3 — Cutscene POV Foto Joko Usia 5 Tahun (`ep09-foto-joko-kecil.png`)
*Lampirkan:* `ep02-sudut-meja.png` + `ep03-koran-pejabat.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, Bayer dithering, and Joko's young hands from ep03-koran-pejabat.png.

SCENE: Joko's young warm-tan hands holding a slightly faded vintage 2000s color photograph with soft white photo border. Inside the photograph is a cute 5-YEAR-OLD JAVANESE BOY (young Joko with the exact same messy warm chestnut-brown spiky hair #7c4e32 and bright brown eyes, wearing a simple light shirt) smiling innocently while wearing the EXACT SAME antique bronze-gold round locket necklace around his neck. Warm dim bedroom lamp lighting. STRICTLY ZERO text, ZERO dates, ZERO numbers, NO UI, NO watermarks.
```

### Prompt 4 — Cutscene Cliffhanger Balik Foto "PROYEK GARUDA — SUBJEK 07" (`ep09-subjek-07-garuda.png`)
*Lampirkan:* `ep03-nisan-detail.png` + `ep03-koran-pejabat.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic close-up FIRST-PERSON POV cliffhanger cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, Bayer dithering, and Joko's young hands from ep03-koran-pejabat.png.

SCENE: Joko's trembling young warm-tan hands holding the FLIPPED BACK SIDE of the aged glossy photograph under stark cold-and-warm bedside lamp contrast in a dark room. Stamped/typed across the off-white aged photo back in stark, chilling dark typewriter/stamp pixel lettering (EXACT SPELLING, NO TYPOS, THREE CLEAN LINES):
PROYEK GARUDA
SUBJEK 07 - JOKO
STATUS AKTIF
Add a faint weathered dark-red official circular ink seal mark (abstract emblem only, no tiny text) in the lower corner. NO other text, NO UI, NO speech bubbles, NO watermarks.
```
