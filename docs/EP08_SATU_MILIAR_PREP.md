# Episode 8 Production Prep — *Satu Miliar untuk Diam* (`ep08`)

> **Sumber Canon:** EP08 (*Satu Miliar untuk Diam*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar.
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada / Dari EP01–EP07)

- **Joko (luka X pipi kanan, tanpa caping):** `public/assets/hd-pixel/reels/ep03-joko-malam.png`, `ep02-luka.png`, `langkah-joko-v2.png`.
- **Laras (mendampingi Joko di Jakarta):** `public/assets/hd-pixel/reels/ep05-laras-emosi.png`, `langkah-laras-v2.png`.

---

## 2. Daftar 6 Asset Baru yang Dibutuhkan Episode 8 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep08-kafe-sari-jakarta.png` | Background `864×1152` RGB | `ep03-rumah-karto.png`, `ep02-pasar-solo.png` | **00:15–00:38 Pertemuan dengan Mbak Sari** — Sudut kedai kopi / ruang kerja sederhana di Jakarta dengan jendela menghadap gedung kota, meja kayu berarsip koran, lantai datar 60%–100%. |
| 2 | `ep08-kantor-slamet.png` | Background `864×1152` RGB | `ep02-pasar-solo.png`, `ep03-rumah-karto.png` | **00:38–02:00 Kantor Mewah Pak Slamet** — Ruang kantor pejabat/pengusaha elit Jakarta: jendela kaca tinggi panorama langit kota Jakarta, panel kayu gelap, meja eksekutif besar, lantai marmer gelap datar 60%–100%. |
| 3 | `ep08-sari-jurnalis.png` | Sprite Sheet `1344×756` RGBA (4×2) | `ep02-darmi-pasar.png`, `ep02-joko-pasar.png` | **Karakter Baru Permanen (EP08–EP20): Mbak Sari (Jurnalis)** — 8 pose chibi: 0 berdiri tenang profesional, 1 bicara serius, 2 memegang map arsip, 3 menyodorkan dokumen, 4 melirik waspada, 5 ekspresi prihatin/sedih, 6 kaget, 7 jalan/langkah. |
| 4 | `ep08-pak-slamet.png` | Sprite Sheet `1344×756` RGBA (4×2) | `ep02-sura.png`, `ep03-karto-malam.png` | **Karakter Baru Antagonis: Pak Slamet** — 8 pose chibi: 0 berdiri ramah berwibawa, 1 senyum licik dingin, 2 mempersilakan/membuka koper, 3 menggeleng kagum (*"mirip Surono"*), 4 memanggil kembali, 5 menyodorkan catatan bank, 6 melangkah mendekat intimidatif, 7 tatapan tajam menusuk. |
| 5 | `ep08-koper-satu-miliar.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep02-sudut-meja.png` | **00:00–00:15 & 00:45–01:15 Koper Rp1 Miliar** — Close-up dramatis koper kulit hitam terbuka di atas meja eksekutif berisi tumpukan rapi uang kertas merah Rp100.000, lalu tangan Joko menutupnya dengan tegas. |
| 6 | `ep08-bukti-transaksi-2m.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep06-tiket-laras-hendra.png` | **01:30–02:00 Cliffhanger Bukti Bank** — Close-up POV tangan Joko gemetar memegang lembar catatan transaksi bank resmi dengan stempel & tulisan jelas: **`SURONO`** — **`RP 2.000.000.000`**. |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/satuMiliar.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Pembuka (Hook)** | `00:00–00:15` | Cutscene `ep08-koper-satu-miliar.png` (`zoom: [1.0, 1.08]`) | Narasi langsung menyambar: *"Hari pertama Joko di Jakarta, seorang pejabat menawarkan satu miliar rupiah kepadanya..."* → `cutToBlack`. |
| **Jurnalis** | `00:15–00:38` | Stage `ep08-kafe-sari-jakarta.png` | Joko (`0 → 6`), Laras (`ep05-laras-emosi`), dan **Mbak Sari** (`2 → 3`, menyodorkan berkas arsip penyelidikan lahan petani yang tak pernah terbit). |
| **Pak Slamet** | `00:38–01:00` | Stage `ep08-kantor-slamet.png` → Cutscene `ep08-koper-satu-miliar.png` | **Pak Slamet** (`0 → 2`, menyambut ramah & membuka koper uang 1 miliar). Joko menatap koper terdiam (`4`). |
| **Penolakan** | `01:00–01:25` | Stage `ep08-kantor-slamet.png` | Joko tegas (`5 → 6`), menutup koper & berbalik hendak pergi. Slamet tersenyum dingin (`1 → 3`). |
| **Bukti Transaksi** | `01:25–01:50` | Stage `ep08-kantor-slamet.png` → Cutscene `ep08-bukti-transaksi-2m.png` | Slamet memanggil (`4 → 5`) dan menyerahkan lembar bank. Close-up bukti transaksi **`SURONO — RP 2.000.000.000`** (`sfx: cutscene_dung`). |
| **Penutup** | `01:50–02:00` | Stage close-up Slamet mendekat (`6 → 7`) → `cutToBlack` → Intertitle ketik **`"Bapakmu bukan pahlawan, Joko. Dia bagian dari kami."`** | Klimaks keraguan Joko terhadap ayahnya sendiri! |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

### Prompt 1 — Background Kedai Kopi / Ruang Arsip Mbak Sari (`ep08-kafe-sari-jakarta.png`)
*Lampirkan:* `ep03-rumah-karto.png` + `ep02-pasar-solo.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art 2D stage background matching the chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-rumah-karto.png and ep02-pasar-solo.png.

SCENE: Cozy quiet indie Jakarta coffee shop / journalist hideout corner in late afternoon.
- TOP 0% to 58% height: Warm wooden paneled wall with framed vintage photos, bookshelves stacked with newspapers and manila folders, a large window showing hazy Jakarta city skyline in warm golden afternoon light, and a small cafe counter pushed far back.
- LOWER 42% (58% to 100% height): STRICTLY A COMPLETELY FLAT, WIDE, UNOBSTRUCTED WARM WOOD/TILE CAFE FLOOR extending cleanly left-to-right so chibi characters can stand and converse cleanly without overlapping furniture.
- NO people, NO characters, NO text, NO logos, NO UI, NO watermarks.
```

### Prompt 2 — Background Kantor Mewah Pak Slamet (`ep08-kantor-slamet.png`)
*Lampirkan:* `ep02-pasar-solo.png` + `ep03-rumah-karto.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art 2D stage background matching the chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep02-pasar-solo.png and ep03-rumah-karto.png.

SCENE: Luxurious high-rise Jakarta government/tycoon executive office overlooking the city.
- TOP 0% to 58% height: Floor-to-ceiling tinted glass windows revealing sleek Jakarta skyscrapers under dramatic late-afternoon clouds, dark mahogany wood wall panels, warm brass wall sconces, and an executive desk positioned cleanly at the upper-middle background.
- LOWER 42% (58% to 100% height): STRICTLY A COMPLETELY FLAT, WIDE, UNOBSTRUCTED DARK POLISHED MARBLE FLOOR extending cleanly left-to-right so chibi characters stand cleanly with zero foreground clutter.
- NO people, NO characters, NO text, NO flags/emblems, NO UI, NO watermarks.
```

### Prompt 3 — Sprite Sheet 8 Pose Mbak Sari Jurnalis (`ep08-sari-jurnalis.png`)
*Lampirkan:* `ep02-darmi-pasar.png` + `ep02-joko-pasar.png`
```text
Generate a 16:9 horizontal 4x2 chibi pixel-art sprite sheet (8 distinct full-body poses, 4 columns x 2 rows) of MBAK SARI, a sharp 30-year-old Indonesian investigative journalist in Jakarta, strictly matching the EXACT chunky 32-bit HD chibi proportions (~1:2.2), thick #1b1429 pixel outlines, and warm color shading of ep02-darmi-pasar.png and ep02-joko-pasar.png.

Character design: Neat shoulder-length dark hair tucked behind ears, thin dark-rimmed glasses, olive-khaki utility jacket over a dark navy blouse, dark trousers, practical brown sneakers, and a worn leather crossbody messenger bag.
ALL 8 sprites MUST face RIGHT in 3/4 view, same scale, same foot baseline per row, cleanly separated on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO text, ZERO drop shadows.

Row 1:
1. Standing calm and alert, hands at sides, intelligent steady gaze.
2. Speaking seriously, gesturing thoughtfully with one hand.
3. Holding a thick tan manila archive folder against her chest.
4. Extending an open document folder forward toward someone.

Row 2:
5. Glancing cautiously sideways, wary investigative expression.
6. Sympathetic, somber expression, head slightly tilted.
7. Shocked/startled reaction, eyes wide behind glasses.
8. Walking briskly mid-stride holding her messenger bag strap.
```

### Prompt 4 — Sprite Sheet 8 Pose Pak Slamet (`ep08-pak-slamet.png`)
*Lampirkan:* `ep02-sura.png` + `ep03-karto-malam.png`
```text
Generate a 16:9 horizontal 4x2 chibi pixel-art sprite sheet (8 distinct full-body poses, 4 columns x 2 rows) of PAK SLAMET, a wealthy 55-year-old Indonesian senior official / political power-broker, strictly matching the EXACT chunky 32-bit HD chibi proportions (~1:2.2) and thick #1b1429 pixel outlines of ep02-sura.png and ep03-karto-malam.png.

Character design: Slicked-back black hair with silver-gray temples, clean-shaven stern face, tailored dark charcoal suit jacket over a subtle dark-gold Javanese batik shirt, black trousers, polished black leather shoes, and a small gold wristwatch.
ALL 8 sprites MUST face RIGHT in 3/4 view, same scale, same foot baseline per row, cleanly separated on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO text, ZERO drop shadows.

Row 1:
1. Standing composed and authoritative, hands clasped calmly in front.
2. Cold, confident smirk with narrowed calculating eyes.
3. Gesturing welcomingly with one palm open (presenting an offer).
4. Slightly amused nod, one eyebrow raised knowingly.

Row 2:
5. Raising one hand slightly to call someone back.
6. Holding out an official white bank statement sheet calmly.
7. Stepping forward with quiet intimidating posture, hands in pockets.
8. Intense piercing close-range stare, cold serious expression.
```

### Prompt 5 — Cutscene Koper Satu Miliar (`ep08-koper-satu-miliar.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep02-sudut-meja.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic close-up cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-koran-pejabat.png and ep02-sudut-meja.png.

SCENE: Overhead 3/4 angle close-up of a sleek black leather executive briefcase opened wide on a dark polished mahogany desk, packed tightly with neat stacked bundles of reddish-pink Indonesian banknotes (abstract pixel bill details, NO readable numbers or text). Warm dramatic office window light reflects off the gold briefcase clasps. A young warm-tan peasant hand (Joko's hand in rolled cream shirt cuff) rests firmly on the edge of the open lid, about to slam it shut. NO text, NO letters, NO numbers, NO UI, NO watermarks.
```

### Prompt 6 — Cutscene Cliffhanger Bukti Transaksi 2 Miliar (`ep08-bukti-transaksi-2m.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep06-tiket-laras-hendra.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cliffhanger cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, Bayer dithering, and Joko's young warm-tan hands in rolled cream shirt cuffs from ep03-koran-pejabat.png.

SCENE: Joko's slightly trembling young hands holding an official aged bank transfer statement sheet with a faded blue bank ink stamp in the corner, angled clearly toward the viewer against a dark blurred executive office background. In the middle of the sheet, crisp bold dark pixel print clearly reads (EXACT SPELLING, NO TYPOS):
SURONO
RP 2.000.000.000
All other small table rows, account lines, and headers on the document must be represented strictly as abstract gray pixel bars/dashes (NO garbled small text). NO UI, NO speech bubbles, NO watermarks.
```
