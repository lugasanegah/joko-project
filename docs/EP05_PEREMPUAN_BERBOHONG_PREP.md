# Episode 5 Production Prep — *Perempuan yang Berbohong* (`ep05`)

> **Sumber Canon:** EP05 (*Perempuan yang Berbohong*) di [REELS_MASTER_STORY_BIBLE.md](./REELS_MASTER_STORY_BIBLE.md)
> **Suara** · Sena membacakan seluruh naskah. Gunakan teks master untuk rekaman. Kutipan di tabel di bawah memandu ekspresi dan label tokoh di layar.
>
> **Aturan Visual:** Wajib mengikuti [REELS_ASSET_REFERENCE.md](./REELS_ASSET_REFERENCE.md) dan skill [reels-visual-continuity](../.agents/skills/reels-visual-continuity/SKILL.md) (true chunky 16-bit/32-bit pixel art, outline `#1b1429`, Bayer dithering, ground plane 60%–100% datar).

---

## 1. Asset yang Bisa Langsung Dipakai Ulang (Sudah Ada & Ref-Matched!)

- **Joko (dengan luka X di pipi):** `public/assets/hd-pixel/reels/ep03-joko-malam.png` (tanpa caping — pas untuk dialog emosional serius!) + `ep02-luka.png`.
- **Laras (jalan masuk):** `public/assets/hd-pixel/reels/langkah-laras-v2.png`.
- **Background sawah (untuk transisi kenangan):** `public/assets/hd-pixel/bg-sawah-senja.jpg`.

---

## 2. Daftar 5 Asset Baru yang Dibutuhkan Episode 5 (`public/assets/hd-pixel/reels/`)

| No | Filename Target | Jenis & Dimensi | Referensi Gaya Wajib | Fungsi Adegan |
|---|---|---|---|---|
| 1 | `ep05-bawah-pohon-senja.png` | Background `864×1152` RGB | `bg-sawah-senja.jpg`, `ep03-pemakaman-tua.png` | Di bawah pohon rindang pinggir desa Solo menjelang senja; **tanah lapang 60%–100% datar tanpa halangan**. |
| 2 | `ep05-laras-emosi.png` | Sprite Sheet `1344×756` RGBA (4×2) | `ep02-lapak.png` (baris bawah), `laras-pematang.png` | 8 pose emosi Laras: 0 khawatir, 1 pegang tangan/menenangkan, 2 terdiam cemas, 3 kaget ditanya foto, 4 terluka batin, 5 menangis menahan haru, 6 senyum sedih, 7 menelepon rahasia dengan gelisah. |
| 3 | `ep05-hook-cermin-laras.png` | Cutscene `864×1152` RGB | `ep02-telepon-sura.png`, `ep02-lapak.png` | **00:00 Hook** — Laras berdiri di depan cermin kamarnya, jari ragu menghapus foto Joko dari layar HP sambil suara misterius terdengar. |
| 4 | `ep05-kenangan-gerobak.png` | Cutscene `864×1152` RGB | `ep02-sudut-meja.png`, `ep02-lapak.png` | **01:05 Flashback** — Kenangan hangat (efek `memory` / warna keemasan): Laras membantu Joko memperbaiki gerobak padi di sawah, tertawa bersama. |
| 5 | `ep05-telepon-hendra.png` | Cutscene `864×1152` RGB | `ep02-telepon-sura.png`, `ep03-koran-pejabat.png` | **01:48 Cliffhanger** — Close-up dramatis Laras menangis di senja/malam sambil menatap layar HP menyala bertuliskan kontak **`BAPAK — HENDRA`**. |

---

## 3. Rencana Alur & Efek Mesin (`src/reels/perempuanBerbohong.ts`)

| Segmen | Waktu | Mode & Visual | Emosi Sprite / Efek Khusus |
|---|---|---|---|
| **Hook** | `00:00–00:15` | Cutscene `ep05-hook-cermin-laras.png` (`zoom: [1.0, 1.08]`) | Offscreen `Suara misterius`: *"Kamu terlalu dekat dengannya."* — Laras: *"Aku tahu."* → `cutToBlack` |
| **Di Bawah Pohon** | `00:15–00:40` | Stage `ep05-bawah-pohon-senja.png` | Joko (`4 → 6`: *"Mbah hilang. Ada orang yang mengambilnya."*) & Laras (`0 → 1 → 2`: terdiam saat Joko menyebut kekuasaan lebih besar dari polisi). |
| **Konfrontasi Foto** | `00:40–01:05` | Stage `ep05-bawah-pohon-senja.png` | Joko (`7 → 6`, memegang foto/kertas: *"Kenapa fotomu ada di sana?"*) & Laras (`3 → 4 → 5`: *"Selama ini aku pernah menyakitimu?"*). |
| **Kenangan** | `01:05–01:30` | Cutscene `ep05-kenangan-gerobak.png` (`effect: 'memory'`) → kembali ke Stage | Joko (`0 → 4`: *"Kalau semua ini selesai, kita pergi dari Solo... Kita bikin sawah baru."*) & Laras (`6`, senyum menahan tangis). |
| **Telepon Rahasia** | `01:30–01:48` | Stage solo Laras (`7`, menelepon gelisah setelah Joko pergi) | Laras & offscreen `Suara pria`: *"Dia menemukan rumah itu... Belum."* |
| **Cliffhanger** | `01:48–02:00` | Cutscene `ep05-telepon-hendra.png` (`sfx: cutscene_dung`, `cutToBlack`) → Intertitle ketik **`BAPAK — HENDRA`** | Layar HP menyala menampakkan kontak **`BAPAK — HENDRA`** saat Laras menangis! |

---

## 4. Prompt Siap Pakai (True Chunky Pixel-Art — Ref-Matched EP02/EP03)

### Prompt 1 — Background Di Bawah Pohon Senja (`ep05-bawah-pohon-senja.png`)
*Lampirkan:* `bg-sawah-senja.jpg` + `ep03-pemakaman-tua.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art gameplay stage background under a large shady Javanese banyan/trembesi tree at the edge of a Solo village during warm golden-orange sunset, matching the chunky pixel clusters, #1b1429 outlines, and Bayer dithering of bg-sawah-senja.jpg and ep03-pemakaman-tua.png.

CRITICAL SPATIAL COMPOSITION (FOR 2.5D SIDE-VIEW CHIBI CHARACTERS):
- TOP 0% to 58% height: Overhanging leafy branches of a huge village tree on the left, warm sunset orange-violet dithered sky, distant golden rice fields and Mount Lawu silhouette, and a low rustic wooden village fence / grassy bank at ~58% height.
- LOWER 42% (from 60% height ALL THE WAY DOWN to 100% bottom edge): STRICTLY A COMPLETELY OPEN, WIDE, FLAT, UNOBSTRUCTED HORIZONTAL PACKED-EARTH VILLAGE PATHWAY with soft dappled sunset shadows and a few fallen leaves — ZERO rocks, ZERO roots, ZERO obstacles blocking the floor so chibi characters standing at 75% height stand squarely on flat ground!
- NO characters, NO text, NO UI, NO watermarks.
```

### Prompt 2 — Sprite Sheet 8 Pose Emosi Laras (`ep05-laras-emosi.png`)
*Lampirkan:* `ep02-lapak.png` + `laras-pematang.png`
```text
Generate a 16:9 horizontal 4x2 chibi pixel-art sprite sheet (8 distinct full-body poses, 4 columns x 2 rows) of LARAS, strictly matching the EXACT chunky 32-bit HD chibi proportions (~1:2.2 head-to-body ratio), thick dark-brown pixel outlines (#1b1429), face, dark-brown hair bun with white jasmine (melati) flowers, cream brocade kebaya, golden-brown batik jarik skirt, and sandals from the reference sprites (ep02-lapak.png bottom row and laras-pematang.png).

ALL 8 sprites MUST face RIGHT in 3/4 view, same scale, same foot baseline per row, cleanly separated on a PURE SOLID WHITE (#FFFFFF) background with ZERO grid lines, ZERO text, ZERO drop shadows.

Row 1:
1. Worried and concerned, gentle furrowed brows, hands clasped near chest.
2. Comforting / reaching both hands gently forward to hold someone's hand.
3. Silent and uneasy, looking slightly down/away with guilt.
4. Startled / shocked when confronted, wide eyes, slight step back.

Row 2:
5. Deeply hurt and wounded emotionally, sad eyes, one hand over heart.
6. Crying softly, glistening pixel tears on cheeks, pleading expression.
7. Bittersweet sad smile while holding back tears.
8. Holding a smartphone up to her ear on a tense secret phone call, anxious expression.
```

### Prompt 3 — Cutscene Hook Cermin Laras (`ep05-hook-cermin-laras.png`)
*Lampirkan:* `ep02-telepon-sura.png` + `ep02-lapak.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art cinematic cutscene matching the exact bold #1b1429 outlines, chunky pixel clusters, and Bayer dithering of ep02-telepon-sura.png, and Laras's exact character design (dark-brown hair bun with white melati flowers, cream kebaya, batik) from ep02-lapak.png.

SCENE: Inside a dimly lit traditional Javanese wooden bedroom at twilight. Over-the-shoulder / mirror reflection composition showing LARAS standing before a vintage wooden wall mirror, her reflection looking deeply conflicted and guilty as she holds a glowing smartphone in her hands, her thumb hesitating over deleting a small pixel photo of Joko on the screen. Cool blue-violet shadows contrasted with warm bedside lamp light. ZERO readable text, ZERO letters, NO UI, NO watermarks.
```

### Prompt 4 — Cutscene Flashback Kenangan Gerobak (`ep05-kenangan-gerobak.png`)
*Lampirkan:* `ep02-sudut-meja.png` + `ep02-lapak.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art cinematic cutscene matching the exact semi-chibi character designs, bold #1b1429 outlines, and chunky pixel clusters of ep02-sudut-meja.png (Joko: spiky warm chestnut-brown hair, cream peasant shirt, brown rolled trousers — NO X-scar on cheek yet because this is a past happy memory!) and ep02-lapak.png (Laras: hair bun with white melati, cream kebaya, batik jarik).

SCENE: Warm nostalgic golden-hour memory at the Solo rice fields. JOKO and LARAS are laughing joyfully together beside a rustic wooden farm handcart (gerobak padi) with a loose wheel on a sunny dirt embankment — Joko kneeling fixing the wheel while Laras hands him a wooden peg with a bright genuine smile. Lush green-gold paddy terraces and Mount Lawu in the sunny background. Warm nostalgic lighting, NO text, NO UI, NO watermarks.
```

### Prompt 5 — Cutscene Cliffhanger Telepon Bapak Hendra (`ep05-telepon-hendra.png`)
*Lampirkan:* `ep02-telepon-sura.png` + `ep02-lapak.png`
```text
Vertical 3:4 portrait TRUE CHUNKY 16-bit/32-bit pixel-art cinematic cliffhanger cutscene matching the exact bold #1b1429 outlines, chunky pixel clusters, and dramatic twilight Bayer dithering of ep02-telepon-sura.png and Laras's design from ep02-lapak.png.

SCENE: Dramatic close-up at dusk under dark village trees. In the background/upper-right, LARAS is crying silently with tears streaming down her cheeks, holding her hand near her mouth in heartbreak. In the lower-left foreground, her hand holds a glowing smartphone screen angled clearly toward the viewer showing an active call screen with crisp bold pixel letters (EXACT SPELLING, NO TYPOS):
BAPAK - HENDRA
Warm-blue phone screen glow illuminates her tearful face against the dark twilight shadows. NO extra random text, NO watermarks, NO speech bubbles.
```
