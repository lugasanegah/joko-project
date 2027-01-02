# Episode 4 Production Prep — *Warisan Bapak* (`ep04`)

> **Sumber Canon:** EP04 (*Warisan Bapak*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar.
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar tanpa halangan).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada & Ref-Matched!)

Tidak perlu generate ulang sprite karakter utama karena seluruh adegan Episode 4 berlangsung di malam hari yang sama (kelanjutan langsung setelah pemakaman di Episode 3):
- **Joko malam (tanpa caping, luka X di semua 8 pose):** `public/assets/hd-pixel/reels/ep03-joko-malam.png`
- **Mbah Karto malam (8 pose lentera, tongkat, sendu, kaget):** `public/assets/hd-pixel/reels/ep03-karto-malam.png`

---

## 2. Daftar 6 Asset Baru yang Dibutuhkan Episode 4 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep04-rumah-tua-hangus.png` | Background `864×1152` RGB | `ep03-rumah-karto.png`, `ep03-pemakaman-tua.png` | Interior rumah tua bekas terbakar 20 tahun lalu (dinding gosong, jendela berdebu, meja kayu tua; **lantai kayu 60%–100% datar & bersih**). |
| 2 | `ep04-parallax-kayu-hangus.png` | Foreground Parallax `864×1152` RGBA | `ep03-parallax-pohon-malam.png` | Bingkai tiang kayu hangus & sarang laba-laba samar di tepi kiri/kanan atas untuk efek 2.5D di dalam rumah tua. |
| 3 | `ep04-kotak-foto-surono.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep03-nisan-joko.png` | **Hook & 00:40** — POV 1st-person tangan muda Joko membuka kotak kayu berdebu berisi foto lama Surono bersama Pak Hendra, Pak Slamet & pejabat. |
| 4 | `ep04-surat-surono.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png` | **01:05** — POV 1st-person tangan muda Joko memegang surat tua dari Bapak diterangi lentera, saat voice-over Surono membacakan pesannya. |
| 5 | `ep04-pintu-belakang-kosong.png` | Cutscene `864×1152` RGB | `ep03-karto-keluar-malam.png` | **01:30** — Setelah kaca pecah & lampu padam: pintu belakang rumah tua terbuka lebar ke malam berkabut, pecahan kaca di lantai, Mbah Karto hilang! |
| 6 | `ep04-ancaman-laras.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep02-lapak.png` | **01:48 Cliffhanger** — POV tangan muda Joko membalik kertas ancaman di meja, menampakkan **foto candid Laras** di baliknya! |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/warisanBapak.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Hook** | `00:00–00:15` | Cutscene `ep04-kotak-foto-surono.png` (`zoom: [1.0, 1.09]`) | Narasi: *"Selama dua puluh tahun, Joko percaya bahwa ayahnya meninggal karena kecelakaan."* → `cutToBlack` |
| **Rumah Tua** | `00:15–00:40` | Stage `ep04-rumah-tua-hangus.png` + parallax `ep04-parallax-kayu-hangus.png` | Joko (`0 → 3 → 4`, tertegun melihat bekas hangus) & Mbah Karto (`3 → 6`, membawa lentera lalu diam mengangkat papan lantai). |
| **Foto Lama** | `00:40–01:05` | Cutscene `ep04-kotak-foto-surono.png` ↔ Stage dialog Joko & Mbah Karto | Joko syok (`3 → 5`: *"Pak Hendra?"*, *"Dicuri?"*), Mbah Karto berat hati (`6`: *"Dicuri dengan dokumen yang terlihat sah."*). |
| **Surat Surono** | `01:05–01:30` | Cutscene `ep04-surat-surono.png` (`zoom: [1.0, 1.07]`) → Stage | Sena mengutip surat Surono (*"Le, jangan cepat percaya sama orang..."*). Joko mendesak (`6`) → **SFX kaca pecah!** |
| **Pemadaman** | `01:30–01:48` | Effect `blackout` (layar gelap total: *"Mbah?"* + langkah kaki) → Stage hanya Joko sendiri (`1 → 5`: *"MBAH!"*) → Cutscene `ep04-pintu-belakang-kosong.png` | Efek lampu padam total lalu nyala korek api/lentera (bisa reuse radial glow seperti `lanternReveal`!), Mbah Karto lenyap! |
| **Cliffhanger** | `01:48–02:00` | Intertitle ketik ancaman (`BERHENTI MENCARI ORANG MATI, JIKA KAMU MASIH INGIN HIDUP.`) → Cutscene `ep04-ancaman-laras.png` (`sfx: cutscene_dung`, `cutToBlack`) | Joko membalik kertas → **foto Laras** terungkap → *CUT TO BLACK!* |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

> Saat generate di Gemini/Nano Banana, selalu lampirkan file referensi yang tertulis di tiap prompt agar 100% satu gaya.

### Prompt 1 — Background Rumah Tua Terbakar (`ep04-rumah-tua-hangus.png`)
*Lampirkan:* `ep03-rumah-karto.png` + `ep03-pemakaman-tua.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art gameplay stage background of an abandoned fire-damaged Javanese village house interior at night, strictly matching the chunky pixel grid, #1b1429 stair-stepped outlines, Bayer dithering, and architecture of the attached references (ep03-rumah-karto.png and ep03-pemakaman-tua.png).

CRITICAL SPATIAL COMPOSITION (FOR 2.5D SIDE-VIEW CHIBI CHARACTERS):
- TOP 0% to 58% height: Charred dark wooden roof rafters, weathered woven bamboo gedek walls with dramatic black soot and fire-burn scorch marks from an old fire 20 years ago, a broken dusty wooden window showing cool blue moonlight outside, a dusty old wooden table pushed cleanly against the far back wall (~52% height), and faint cobwebs.
- LOWER 42% (from 60% height ALL THE WAY DOWN to 100% bottom edge): STRICTLY A COMPLETELY OPEN, WIDE, FLAT, UNOBSTRUCTED HORIZONTAL DUSTY OLD WOODEN PLANK FLOOR (with one slightly loose floorboard seam flush with the floor, zero protruding obstacles, zero furniture, zero debris blocking the floor) so chibi characters standing at 75% height stand squarely on flat ground!
- NO characters, NO lanterns, NO text, NO UI, NO watermarks.
```

### Prompt 2 — Foreground Parallax Kayu Hangus (`ep04-parallax-kayu-hangus.png`)
*Lampirkan:* `ep03-parallax-pohon-malam.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art foreground parallax framing layer on a PURE SOLID BRIGHT GREEN (#00FF00) chroma-key background, matching the exact pixel density and #1b1429 outlines of ep03-parallax-pohon-malam.png.

Draw ONLY foreground framing elements along the extreme outer edges (leaving the entire central 75% completely empty pure #00FF00 green):
- Left edge: a dark charred vertical wooden house pillar with subtle pixel cobwebs and an overhanging charred roof beam across the very top edge.
- Bottom corners: faint dark dusty floorboards and tiny splintered wood edges.
- ZERO characters, ZERO text, ZERO shadows or fog on the green background.
```

### Prompt 3 — Cutscene Kotak Kayu & Foto Lama Surono (`ep04-kotak-foto-surono.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep03-nisan-joko.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cutscene matching the exact chunky pixel clusters, #1b1429 outlines, Bayer dithering, Joko's young warm-tan hands in rolled cream peasant shirt cuffs, and warm brass oil-lantern lighting of ep03-koran-pejabat.png and ep03-nisan-joko.png.

SCENE: Inside a dusty abandoned fire-charred Javanese house at night. Joko's young warm-tan hands (rolled cream peasant sleeves) open an old weathered dusty wooden keepsake box resting on the dark floorboards beside a glowing brass oil lantern. Inside the open box lies a yellowed, creased vintage sepia photograph (in chunky pixel halftone) showing a kind-faced Javanese farmer (Surono, resembling an older Joko) standing alongside powerful elite officials in formal suits and batik (including a distinguished man in glasses and a stern official) in front of a cooperative building. Next to the photo is a folded aged envelope. STRICTLY ZERO readable text, ZERO letters, ZERO numbers anywhere. No UI, no watermark.
```

### Prompt 4 — Cutscene Surat Surono (`ep04-surat-surono.png`)
*Lampirkan:* `ep03-koran-pejabat.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cutscene matching the exact chunky pixel clusters, #1b1429 outlines, Bayer dithering, and Joko's young warm-tan hands in rolled cream peasant shirt cuffs from ep03-koran-pejabat.png.

SCENE: Joko's young warm-tan hands gently holding open an aged, yellowed handwritten folded letter illuminated warmly by a vintage brass oil lantern resting on a dusty charred wooden table below. Represent the handwritten lines on the paper purely as delicate abstract dark-sepia pixel squiggles and bars (STRICTLY ZERO readable letters, ZERO words, ZERO garbled text). Dim fire-charred gedek house walls in deep blue-brown night shadow behind. No UI, no speech bubbles, no watermark.
```

### Prompt 5 — Cutscene Pintu Belakang Terbuka Kosong (`ep04-pintu-belakang-kosong.png`)
*Lampirkan:* `ep03-karto-keluar-malam.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art cinematic cutscene matching the exact chunky pixel clusters, #1b1429 outlines, and Bayer dithering of ep03-karto-keluar-malam.png.

SCENE: Inside the dark, fire-charred abandoned Javanese house at night right after a sudden blackout and break-in. The wooden back door stands wide open into pitch-dark misty Javanese village trees and moonlight — completely EMPTY, Mbah Karto has vanished without a trace! On the dusty wooden floor near a shattered windowpane lie glinting pixel shards of broken glass, dimly lit by a flickering tiny match flame / low oil lantern glow from the foreground. Deep suspenseful blue-black shadows. NO characters, NO text, NO UI, NO watermark.
```

### Prompt 6 — Cutscene Cliffhanger Kertas Ancaman & Foto Laras (`ep04-ancaman-laras.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep02-lapak.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cliffhanger cutscene matching the exact chunky pixel clusters, #1b1429 outlines, Bayer dithering, and Joko's young warm-tan hands in rolled cream peasant shirt cuffs from ep03-koran-pejabat.png.

SCENE: Joko's trembling young warm-tan hands flipping over a mysterious crumpled sheet of paper above a dusty charred wooden table lit from below by a warm glowing oil lantern. Taped/printed on the back of the paper is a candid sepia/color vintage photograph of LARAS (strictly matching Laras from ep02-lapak.png: dark-brown hair in a neat Javanese bun with white jasmine melati flowers, cream brocade kebaya, warm gentle eyes) — creating a shocking betrayal cliffhanger! Dark fire-charred house shadows in the background. STRICTLY ZERO readable text, ZERO letters, ZERO numbers, NO UI, NO watermark.
```
