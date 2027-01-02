# Episode 10 Production Prep — *Revolusi yang Dibayar* (`ep10`)

> **Sumber Canon:** EP10 (*Revolusi yang Dibayar*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar.
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada / Dari EP01–EP09)

- **Joko (luka X pipi kanan, tanpa caping):** `public/assets/hd-pixel/reels/ep03-joko-malam.png`, `ep02-luka.png`.
- **Laras:** `public/assets/hd-pixel/reels/ep05-laras-emosi.png`, `langkah-laras-v2.png`.
- **Kamar Penginapan (adegan viral 12 juta views):** `public/assets/hd-pixel/reels/ep09-kamar-penginapan.png`.

---

## 2. Daftar 6 Asset Baru yang Dibutuhkan Episode 10 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep10-auditorium-kampus.png` | Background `864×1152` RGB | `ep02-pasar-solo.png`, `ep08-kafe-sari-jakarta.png` | **00:15–01:00 Forum & Panggung Kampus** — Aula/halaman forum diskusi kampus Jakarta dengan spanduk polos mahasiswa, mikrofon berdiri, kerumunan mahasiswa di latar atas, dan panggung/lantai kayu datar 60%–100%. |
| 2 | `ep10-kantor-retno.png` | Background `864×1152` RGB | `ep08-kantor-slamet.png`, `ep03-rumah-karto.png` | **01:25–02:00 Kantor Tertutup Bu Retno (Malam)** — Ruang strategi politik gelap & dingin dengan layar monitor analitik di belakang, meja kaca gelap, pemandangan malam Jakarta, lantai datar 60%–100%. |
| 3 | `ep10-raka-aktivis.png` | Sprite Sheet `1344×756` RGBA (4×2) | `ep02-joko-pasar.png`, `ep08-sari-jurnalis.png` | **Karakter Baru Permanen (EP10–EP12): Raka (Aktivis Mahasiswa)** — 8 pose chibi: 0 berdiri santai ramah, 1 tertawa hangat, 2 mengajak bicara antusias, 3 memegang megafon/mikrofon, 4 bertepuk tangan kagum, 5 melapor serius menunduk (ke Retno), 6 ekspresi ragu/bersalah, 7 menyerahkan dokumen/flashdisk. |
| 4 | `ep10-bu-retno.png` | Sprite Sheet `1344×756` RGBA (4×2) | `ep08-pak-slamet.png`, `ep08-sari-jurnalis.png` | **Karakter Baru Antagonis Utama (EP10–EP19): Bu Retno** — 8 pose chibi: 0 berdiri dingin penuh kendali, 1 menyimak laporan sambil melipat tangan, 2 tersenyum tipis penuh perhitungan, 3 memberi perintah dengan gestur tangan, 4 membuka berkas Garuda, 5 menatap tajam menusuk, 6 berdiri membelakangi jendela kota, 7 berjalan tenang elegan. |
| 5 | `ep10-viral-12-juta.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep07-video-hendra.png` | **01:00–01:25 Pidato Viral 12 Juta** — Close-up POV ponsel yang memutar video pidato Joko di panggung dengan indikator penonton besar **`12.000.000`** sementara latar kabur memperlihatkan anak sekolah (**Dika**) dan teman-temannya menonton terpukau. |
| 6 | `ep10-berkas-garuda-fase2.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep09-subjek-07-garuda.png` | **01:45–02:00 Cliffhanger** — Close-up tangan terawat Bu Retno membuka map arsip hitam bertuliskan **`GARUDA — FASE 2`** di atas meja kaca gelap bercahaya biru monitor. |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/revolusiDibayar.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Pembuka (Hook)** | `00:00–00:15` | Stage `ep10-auditorium-kampus.png` (`zoom: [1.0, 1.06]`) | Joko berdiri di depan mikrofon dengan sorot lampu panggung (`0 → 6`). |
| **Kampus** | `00:15–00:38` | Stage `ep10-auditorium-kampus.png` | **Raka** (`1 → 2`, tertawa hangat meyakinkan Joko yang ragu `4`). |
| **Panggung** | `00:38–01:00` | Stage `ep10-auditorium-kampus.png` | Joko berbicara tulus (`6 → 5`): *"Kalau seorang petani tidak bisa membeli beras dari sawahnya sendiri, ada sesuatu yang salah dengan negeri ini."* Raka & mahasiswa bertepuk tangan (`4`). |
| **Viral** | `01:00–01:25` | Cutscene `ep10-viral-12-juta.png` → Stage `ep09-kamar-penginapan.png` | Joko kaget membaca angka 12 juta (`1 → 3`) di samping Laras yang tersenyum hangat. |
| **Kantor Tertutup** | `01:25–01:50` | Stage `ep10-kantor-retno.png` (`daylight: 'night'`) | Raka (`5 → 6`) melapor ke **Bu Retno** (`1 → 3 → 4`). Suasana dingin & penuh intrik. |
| **Penutup** | `01:50–02:00` | Cutscene `ep10-berkas-garuda-fase2.png` (`sfx: cutscene_dung`, `cutToBlack`) → Intertitle ketik **`"Seorang pahlawan tidak boleh tahu bahwa dirinya sedang diciptakan."`** | Twist besar Act III: popularitas Joko dikendalikan! |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

### Prompt 1 — Background Forum Kampus (`ep10-auditorium-kampus.png`)
*Lampirkan:* `ep02-pasar-solo.png` + `ep08-kafe-sari-jakarta.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art 2D stage background matching the chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep02-pasar-solo.png and ep08-kafe-sari-jakarta.png.

SCENE: Passionate Indonesian university student auditorium / open hall forum in Jakarta.
- TOP 0% to 58% height: Warm brick-and-wood campus hall wall with hanging blank cloth banners (NO text), warm overhead spotlights, a simple standing microphone near the upper stage edge, and silhouettes of seated college students in the distant background.
- LOWER 42% (58% to 100% height): STRICTLY A COMPLETELY FLAT, WIDE, UNOBSTRUCTED WOODEN STAGE FLOOR extending cleanly from left to right edge so chibi characters can stand and speak freely with zero foreground obstacles.
- NO main characters, NO text, NO logos, NO UI, NO watermarks.
```

### Prompt 2 — Background Kantor Tertutup Bu Retno (`ep10-kantor-retno.png`)
*Lampirkan:* `ep08-kantor-slamet.png` + `ep03-rumah-karto.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art 2D stage background matching the chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep08-kantor-slamet.png.

SCENE: Secret high-rise Jakarta political strategy war-room at midnight.
- TOP 0% to 58% height: Dark glass windows overlooking glittering midnight Jakarta city lights, a wall of muted cool-blue glowing analytics screens (abstract pixel charts/bars only, ZERO text), and a sleek dark conference table positioned cleanly in the upper background.
- LOWER 42% (58% to 100% height): STRICTLY A COMPLETELY FLAT, WIDE, UNOBSTRUCTED DARK SLATE FLOOR extending cleanly left-to-right with cool blue moonlight reflections and zero foreground obstacles.
- NO people, NO characters, NO readable text, NO UI, NO watermarks.
```

### Prompt 3 — Sprite Sheet 8 Pose Raka Aktivis (`ep10-raka-aktivis.png`)
*Lampirkan:* `ep02-joko-pasar.png` + `ep08-sari-jurnalis.png`
```text
Generate a 16:9 horizontal 4x2 chibi pixel-art sprite sheet (8 distinct full-body poses, 4 columns x 2 rows) of RAKA, a charismatic 24-year-old Indonesian university student activist, strictly matching the EXACT chunky 32-bit HD chibi proportions (~1:2.2) and thick #1b1429 pixel outlines of ep02-joko-pasar.png and ep08-sari-jurnalis.png.

Character design: Messy wavy black hair, warm approachable face, open red-and-black plaid flannel overshirt over a dark gray t-shirt, dark jeans, canvas sneakers, and a worn canvas backpack strap.
ALL 8 sprites MUST face RIGHT in 3/4 view, same scale, same foot baseline per row, cleanly separated on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO text, ZERO drop shadows.

Row 1:
1. Standing relaxed and friendly, hands loosely at sides.
2. Laughing warmly with cheerful open expression.
3. Gesturing enthusiastically while inviting someone to talk.
4. Holding a small handheld microphone/megaphone upward with passion.

Row 2:
5. Clapping hands eagerly with an impressed smile.
6. Standing stiffly with head slightly lowered, reporting seriously.
7. Hesitant, guilty expression, rubbing back of neck nervously.
8. Extending a small USB flashdrive / folded document forward solemnly.
```

### Prompt 4 — Sprite Sheet 8 Pose Bu Retno (`ep10-bu-retno.png`)
*Lampirkan:* `ep08-pak-slamet.png` + `ep08-sari-jurnalis.png`
```text
Generate a 16:9 horizontal 4x2 chibi pixel-art sprite sheet (8 distinct full-body poses, 4 columns x 2 rows) of BU RETNO, a poised, icy 50-year-old Indonesian shadow political strategist, strictly matching the EXACT chunky 32-bit HD chibi proportions (~1:2.2) and thick #1b1429 pixel outlines of ep08-pak-slamet.png and ep08-sari-jurnalis.png.

Character design: Sleek dark hair pulled into a tight elegant low bun, sharp calculating eyes, small pearl earrings, tailored dark navy blazer over an ivory silk blouse, dark tailored trousers, low heels.
ALL 8 sprites MUST face RIGHT in 3/4 view, same scale, same foot baseline per row, cleanly separated on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO text, ZERO drop shadows.

Row 1:
1. Standing cold and composed, immaculate posture.
2. Listening with arms folded calmly, unreadable expression.
3. Faint cold calculating smirk, eyes slightly narrowed.
4. Raising one hand with a subtle authoritative command gesture.

Row 2:
5. Holding open a dark official dossier folder in her hands.
6. Piercing stern glare directed sharply forward.
7. Standing pensively holding a sleek smartphone.
8. Walking smoothly mid-stride with calm dominance.
```

### Prompt 5 — Cutscene Viral 12 Juta Views (`ep10-viral-12-juta.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep07-video-hendra.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-koran-pejabat.png and ep07-video-hendra.png.

SCENE: Close-up of a smartphone held up in a warm sunlit Solo schoolyard, playing a viral video clip of JOKO (spiky chestnut hair, cream shirt) speaking passionately into a microphone on stage. Below the video player inside the phone screen, a bold crisp pixel view counter clearly displays:
12.000.000
All other small icons (heart, share, comment bars) are simple pixel icons with ZERO other text. In the softly blurred warm background, an excited Indonesian schoolboy (Dika in white-and-navy uniform) and two friends lean in watching amazed. NO external UI, NO watermarks.
```

### Prompt 6 — Cutscene Cliffhanger Berkas "GARUDA — FASE 2" (`ep10-berkas-garuda-fase2.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep09-subjek-07-garuda.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic close-up cliffhanger cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-koran-pejabat.png.

SCENE: Overhead close-up of Bu Retno's manicured hands (dark navy blazer cuffs visible) opening a heavy matte-black secret dossier folder on a dark glass conference table bathed in cold blue monitor glow. Across the top of the crisp off-white dossier cover page inside, stark bold pixel lettering clearly reads (EXACT SPELLING, NO TYPOS):
GARUDA
FASE 2
Below the title, abstract gray pixel bars and a small dark-red circular wax/ink seal mark (no tiny text). NO UI, NO speech bubbles, NO watermarks.
```
