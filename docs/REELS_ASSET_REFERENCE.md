# JOKO: SANG PETANI SOLO — Reels Visual Asset Reference Catalog (EP01–EP03)

> **WAJIB DIBACA SEBELUM GENERATE ASSET REELS BARU.**
> Semua sprite, background, parallax, dan cutscene untuk episode berikutnya (**EP04 dst.**) HARUS mengacu langsung pada file-file referensi di bawah ini agar gaya pixel-art, proporsi chibi, ketebalan outline, warna rambut, wajah, dan kostum 100% konsisten lintas episode.

---

## 1. Aturan Gaya Visual Global (Canon Lock)

- **Gaya:** 32-bit HD Indonesian pixel art (terinspirasi *A Space for the Unbound* & *Eastward*), **BUKAN** anime tipis/tinggi modern.
- **Outline:** Tebal, tajam, dark purplish-brown (`#1b1429`).
- **Proporsi Sprite Gameplay (Chibi):** Gempal/compact (`~1:2.1` – `1:2.2` rasio kepala-ke-badan), mata besar ekspresif, alis tebal, tangan & kaki jelas.
- **Proporsi Cutscene (Semi-Chibi Anime-Pixel):** Tetap ber-outline tebal (`#1b1429`) dengan shading pixel & hand-dithered lighting — **EXACT MATCH** ke `ep02-sudut-meja.png`, `ep02-pukulan-bersih.png`, `ep02-telepon-sura.png`, dan `ep03-nisan-joko.png`.
- **Format Sprite Sheet:** Horizontal 16:9, grid `4×2` (8 frame) atau `4×1` (4 frame), **background putih solid `#FFFFFF`** (atau pure chroma-key), tanpa teks/grid/shadow latar.
- **Format Background & Cutscene:** Portrait `3:4` (`864×1152`), **ZERO teks / huruf / angka / watermark / speech bubble**.

---

## 2. Canon Desain Karakter Utama (Wajib Cocok 100%)

| Karakter | File Referensi Utama (WAJIB pakai saat generate!) | Ciri Kunci yang Tidak Boleh Berubah |
|---|---|---|
| **Joko (Petani)** | `public/assets/hd-pixel/reels/ep02-luka.png`<br>`public/assets/hd-pixel/reels/ep02-joko-pasar.png`<br>`public/assets/hd-pixel/reels/ep02-sudut-meja.png` (cutscene) | Rambut spiky **cokelat kastanye hangat** (`#7c4e32`), alis tebal, mata cokelat besar, **luka gores X merah kecil di pipi kanan** (wajib ada sejak pasca-pasar EP02!), baju petani krem longgar leher V lengan digulung, celana cokelat tua lipatan bawah, sandal cokelat. Caping bambu di punggung hanya saat siang/outdoor sawah/pasar (lepas saat malam/indoor). |
| **Mbah Karto** | `public/assets/hd-pixel/reels/ep02-panen.png` (baris bawah)<br>`public/assets/hd-pixel/reels/ep03-karto-malam.png` | Proporsi chibi gempal pendek (~435px), **jenggot putih di dagu SAJA (TANPA kumis!)**, alis & cambang putih, **blangkon batik cokelat-emas dengan ekor simpul di belakang**, baju **lurik garis vertikal cokelat-tan**, sarung **batik cokelat-emas**, sandal cokelat, tongkat kayu. |
| **Si Mpus / Oyen** | `public/assets/hd-pixel/reels/jaga-oyen-v2.png`<br>`public/assets/hd-pixel/reels/oyen-meringkuk-v3.png`<br>`public/assets/hd-pixel/npc-mpus.png` | Kucing oren tabby belang cerah, pipi bulat, mata kuning-emas besar, ekor melengkung. Sering hadir diam mendengarkan di rumah/sawah sebagai pengingat kontinuitas. |
| **Laras** | `public/assets/hd-pixel/reels/ep02-lapak.png` (baris bawah)<br>`public/assets/hd-pixel/reels/laras-pematang.png`<br>`public/assets/hd-pixel/reels/langkah-laras-v2.png` | Rambut sanggul cokelat gelap dengan **bunga melati putih di sanggul**, kebaya brokat krem, jarik/selendang batik cokelat-emas. |
| **Bu Darmi** | `public/assets/hd-pixel/reels/ep02-darmi-pasar.png` | Sanggul rapi, baju kebaya/batik pasar, ekspresif dan ramah. |
| **Bang Sura & Anak Buah** | `public/assets/hd-pixel/reels/ep02-sura.png`<br>`public/assets/hd-pixel/reels/ep02-reaksi-liontin.png`<br>`public/assets/hd-pixel/reels/ep02-telepon-sura.png` (cutscene) | Ikat kepala merah, rompi denim tanpa lengan, tato lengan, rantai pinggang, celana hitam sobek. |

---

## 3. Inventaris Asset Terpakai per Episode

### Episode 1 — *Di Ujung Pematang* (`ep01` / `src/reels/pematang.ts`)
- **Backgrounds & Parallax:**
  - `bg-sawah-garap.jpg` (Sawah pagi/siang), `bg-sawah-senja.jpg` (Pematang senja), `reels/dalam-lumbung-v3.png` (Interior lumbung), `reels/halaman-jemur-v2.png` (Halaman jemur gabah), `layer-far-sky.jpg` + `layer-mid-village.png` + `layer-foreground.png` + `layer-sawah-depan.png` (Parallax sawah & desa).
- **Sprite Sheets:**
  - Joko: `reels/tanam-v2.png`, `reels/joko-rehat-v4.png`, `reels/langkah-joko-v2.png`, `reels/joko-pematang.png`, `reels/jaga-joko-v2.png`, `reels/joko-liontin.png`, `reels/pangku-tatap-v3.png`, `reels/tatap-jerami-v1.png`, `reels/menoleh-v2.png`, `reels/rawat-padi-v5.png`.
  - Mbah Karto: `reels/sapa-karto-v2.png`, `reels/karto-pematang.png`, `reels/langkah-karto-v2.png`.
  - Laras: `reels/laras-pematang.png`, `reels/laras-tatap-joko-v3.png`, `reels/langkah-laras-v2.png`.
  - Si Mpus / Oyen: `reels/oyen-meringkuk-v3.png`, `reels/jaga-oyen-v2.png`.
- **Cutscenes & Props:**
  - `reels/bertiga-pematang.png`, `reels/pangku-oyen-v2.png`, `reels/kalung-senja.png`, `reels/bekal-pematang.png`, `reels/jerami.png`.

### Episode 2 — *Petani yang Seharusnya Mati* (`ep02` / `src/reels/pasarSolo.ts`)
- **Backgrounds:**
  - `reels/ep02-rumah-terbakar.png` (Prolog kebakaran 20 tahun lalu), `bg-sawah-garap.jpg`, `reels/ep02-pasar-solo.png` + `reels/ep02-lapak-beras.png`.
- **Sprite Sheets:**
  - Prolog: `reels/ep02-siluet.png` (Pria misterius & Pria kedua).
  - Sawah: `reels/ep02-panen.png` (Joko baris atas, Mbah Karto baris bawah), `reels/joko-liontin.png`, `reels/jaga-oyen-v2.png`.
  - Pasar: `reels/ep02-joko-pasar.png`, `reels/ep02-darmi-pasar.png`, `reels/ep02-sura.png`, `reels/ep02-langkah-sura.png`, `reels/ep02-langkah-rekan.png`, `reels/ep02-tersungkur.png`, `reels/ep02-reaksi-liontin.png`, `reels/ep02-luka.png` (Joko dengan luka X!), `reels/ep02-lapak.png` (Laras & Darmi), `reels/langkah-laras-v2.png`.
- **Cutscenes:**
  - `reels/ep02-sisir-lapak.png`, `reels/ep02-pukulan-bersih.png`, `reels/ep02-sudut-meja.png`, `reels/ep02-lambang-buka.png`, `reels/ep02-keluar-pasar.png`, `reels/ep02-telepon-sura.png`.

### Episode 3 — *Makam Tanpa Mayat* (`ep03` / `src/reels/makamTanpaMayat.ts`)
- **Backgrounds & Parallax:**
  - `reels/ep03-rumah-karto.png` (Interior rumah Mbah Karto malam: lampu teplok, meja kayu, jendela malam, TV tabung sudut).
  - `reels/ep03-pemakaman-tua.png` (Pemakaman tua desa Jawa/Solo autentik: deretan kijing bata/batu rendah + sepasang pathok nisan Jawa, pohon kamboja, bambu, cungkup joglo di kabut, jalan tanah lebar).
  - `reels/ep03-parallax-pohon-malam.png` (Foreground parallax kamboja + daun + rumput + kelopak melati, RGBA transparan).
- **Sprite Sheets:**
  - Joko malam (ref-matched `ep02-luka.png` + `ep02-joko-pasar.png`, tanpa caping, luka X di semua 8 pose): `reels/ep03-joko-malam.png` (0 tenang, 1 kaget, 2 mengendap, 3 syok, 4 sedih pegang dada, 5 marah berteriak, 6 tegang, 7 pegang koran lama syok).
  - Mbah Karto malam (ref-matched `ep02-panen.png`): `reels/ep03-karto-malam.png` (8 pose: 0 perbaiki liontin, 1 liontin jatuh, 2 melarang tegas, 3 jalan bawa lentera+melati, 4 berdoa mata terpejam, 5 kaget pegang tongkat, 6 sendu tertunduk, 7 sodorkan koran lama).
  - Si Mpus / Oyen (cameo diam mendengarkan di rumah): `reels/oyen-meringkuk-v3.png`, `reels/jaga-oyen-v2.png`.
- **Cutscenes:**
  - `reels/ep03-karto-keluar-malam.png` (Mbah Karto keluar sendirian lewat pintu kayu rumah tengah malam membawa lentera & melati).
  - `reels/ep03-nisan-joko.png` (POV 1st-person mata Joko — tangan gemetar berlengan baju petani krem menatap makam Jawa kijing + pathok nisan berlumut tanpa teks, lentera minyak, taburan melati).
  - `reels/ep03-nisan-detail.png` (Close-up POV tangan Joko mengangkat lentera menyibak kegelapan di nisan Jawa bertuliskan `JOKO SURONO / 17 AGUSTUS 2006 / USIA 5 TAHUN`, dipadukan dengan efek real-time `lanternReveal` di `ReelsEngine`).
  - `reels/ep03-koran-pejabat.png` (POV 1st-person tangan muda Joko berlengan baju petani krem memegang kliping koran tua foto pelantikan pejabat tinggi misterius diterangi lentera, latar kijing Jawa, tanpa teks AI).
