# Episode 7 Production Prep — *Anak Musuh* (`ep07`)

> **Sumber Canon:** EP07 (*Anak Musuh*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar (termasuk saat mengutip permohonan Hendra dan suara Surono di akhir).
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada / Dari EP01–EP06)

- **Joko (luka X pipi kanan, tanpa caping):** `public/assets/hd-pixel/reels/ep03-joko-malam.png`, `ep02-luka.png`, `langkah-joko-v2.png`.
- **Laras (emosi menangis & memohon):** `public/assets/hd-pixel/reels/ep05-laras-emosi.png`, `langkah-laras-v2.png`.
- **Flashback Kenangan Joko & Laras:** `public/assets/hd-pixel/reels/ep05-kenangan-gerobak.png` (dorong gerobak) dan `bg-sawah-senja.jpg` + `laras-pematang.png` (sapa di pematang).
- **Kait Cliffhanger EP06:** `public/assets/hd-pixel/reels/ep06-tiket-laras-hendra.png` (bisa dipakai 2–3 detik di pembuka).

---

## 2. Daftar 3 Asset Baru yang Dibutuhkan Episode 7 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep07-stasiun-solo.png` | Background `864×1152` RGB | `ep02-pasar-solo.png`, `ep03-pemakaman-tua.png` | **00:00–01:50 Peron Stasiun Solo Balapan** — Peron stasiun kereta Jawa klasik (kanopi besi kolonial, tiang kayu-hijau, lampu peron hangat, rel kereta di kejauhan) dengan lantai peron ubin datar di 60%–100% tinggi untuk adegan dialog & keberangkatan. |
| 2 | `ep07-video-hendra.png` | Cutscene `864×1152` RGB | `ep03-koran-pejabat.png`, `ep02-telepon-sura.png` | **01:00–01:25 Rekaman Ponsel** — Close-up POV tangan Laras & Joko menatap layar ponsel yang memutar rekaman video tua buram/berbintik: sosok **Hendra muda** tampak ketakutan memohon ke arah seseorang di luar bingkai (*"Tolong. Jangan bunuh anaknya."*). |
| 3 | `ep07-kereta-datang-beku.png` | Cutscene `864×1152` RGB | `ep02-sudut-meja.png`, `ep03-nisan-joko.png` | **01:45–02:00 Cliffhanger** — Kereta malam meluncur masuk di belakang peron dengan sorot lampu depan menyilaukan, sementara close-up wajah Joko membeku penuh syok menatap layar ponsel yang baru saja memutar suara bapaknya sendiri. |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/anakMusuh.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Pembuka** | `00:00–00:15` | Cutscene singkat `ep06-tiket-laras-hendra.png` → Stage `ep07-stasiun-solo.png` (`daylight: 'evening'`) | Joko berdiri menunggu di peron (`ep03-joko-malam` pose `0 → 6`, menatap tiket). |
| **Pertanyaan** | `00:15–00:38` | Stage `ep07-stasiun-solo.png` + kilas balik cepat `ep05-kenangan-gerobak.png` | Laras masuk (`langkah-laras-v2` → `ep05-laras-emosi` tertunduk). Joko dingin/terluka (`4 → 6`): *"Waktu kamu bilang sayang sama aku?"* |
| **Jawaban** | `00:38–01:00` | Stage `ep07-stasiun-solo.png` | Laras menangis (`ep05-laras-emosi` menangis: *"Itu bukan perintah siapa-siapa."*). Joko berbalik hendak pergi, Laras menahan & mengeluarkan ponsel. |
| **Rekaman** | `01:00–01:25` | Cutscene `ep07-video-hendra.png` (`zoom: [1.0, 1.09]`) | Tampilkan pemutar video di ponsel Laras. Suara Hendra muda: *"Tolong. Jangan bunuh anaknya."* (`sfx: tension_drone`). |
| **Suara yang Dikenal** | `01:25–01:50` | Stage `ep07-stasiun-solo.png` → Cutscene `ep07-kereta-datang-beku.png` | Suara peluit/gemuruh kereta datang (`sfx: train_rumble`), lampu peron berkedip. Tepat saat Joko hendak menutup video, suara lain terdengar dari belakang kamera. |
| **Penutup** | `01:50–02:00` | `ep07-kereta-datang-beku.png` (`sfx: cutscene_dung`, `cutToBlack`) → Intertitle ketik **`"Sudah cukup. Biarkan anakku hidup."`** | Suara bapaknya sendiri (Surono). Layar gelap total. |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

### Prompt 1 — Background Peron Stasiun Solo Balapan (`ep07-stasiun-solo.png`)
*Lampirkan:* `ep02-pasar-solo.png` + `ep03-pemakaman-tua.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art 2D stage background matching the chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep02-pasar-solo.png and ep03-pemakaman-tua.png.

SCENE: Atmospheric twilight/early-evening Indonesian heritage train station platform in Solo (inspired by Stasiun Solo Balapan).
- TOP 0% to 58% height: Classic Javanese colonial green iron platform canopy with ornate pillars, warm glowing hanging station lamps, wooden waiting benches pushed back against the station wall, and distant dark railway tracks under a deep dusk indigo-orange sky.
- LOWER 42% (58% to 100% height): STRICTLY A COMPLETELY FLAT, WIDE, UNOBSTRUCTED TERRACOTTA/GRAY TILED PLATFORM FLOOR extending cleanly from left to right edge so chibi characters can stand and walk cleanly without overlapping obstacles.
- NO people, NO characters, NO trains in foreground, NO readable text/signs, NO UI, NO watermarks.
```

### Prompt 2 — Cutscene POV Video Rekaman Hendra Muda (`ep07-video-hendra.png`)
*Lampirkan:* `ep03-koran-pejabat.png` + `ep02-telepon-sura.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art close-up FIRST-PERSON POV cinematic cutscene matching the exact chunky pixel clusters, thick #1b1429 outlines, and Bayer dithering of ep03-koran-pejabat.png and ep02-telepon-sura.png.

SCENE: Close-up of a slim female hand (Laras) holding an older smartphone tilted toward the viewer on a dim evening train station platform. On the glowing phone screen is a grainy, slightly desaturated vintage video recording with subtle scanlines showing a YOUNGER JAVANESE MAN (Hendra in his late 30s, neat hair, white collared shirt) looking terrified and desperate, hands raised slightly in plea toward an unseen looming shadow off-camera. Minimal non-text video player progress bar and play/pause icon at bottom of phone screen. STRICTLY ZERO readable text, ZERO letters, ZERO numbers, NO UI overlays outside the phone, NO watermarks.
```

### Prompt 3 — Cutscene Cliffhanger Kereta Datang & Joko Membeku (`ep07-kereta-datang-beku.png`)
*Lampirkan:* `ep02-sudut-meja.png` + `ep03-nisan-joko.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art dramatic cinematic cliffhanger cutscene matching the exact semi-chibi character design, thick #1b1429 outlines, chunky pixel clusters, and Bayer dithering of ep02-sudut-meja.png.

SCENE: Dramatic close-up of JOKO (spiky warm chestnut-brown hair #7c4e32, small red X-scratch on his right cheek, loose cream peasant shirt, NO bamboo hat) standing frozen on the evening Solo train platform, wide-eyed in complete disbelief and shock as he stares down at the glowing smartphone screen in his hands (cool cyan-white phone glow illuminating his face from below). Behind him in the blurred background, the bright warm headlight beam of an arriving Indonesian night train slices through mist along the station canopy. NO text, NO speech bubbles, NO UI, NO watermarks.
```
