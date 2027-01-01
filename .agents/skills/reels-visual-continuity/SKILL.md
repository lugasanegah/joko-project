---
name: reels-visual-continuity
description: Wajib dijalankan sebelum men-generate sprite, background, parallax, atau cutscene baru untuk serial Reels "Joko: Sang Petani Solo", dan saat menyusun adegan di src/reels/. Memastikan 100% keselarasan gaya, proporsi, wajah, kostum, dan emosi dengan referensi episode sebelumnya.
---

# Reels Visual Continuity & Reference-First Workflow

Selalu ikuti urutan kerja ini setiap kali membuat asset baru atau menyusun episode baru di `src/reels/`. **Jangan pernah men-generate sprite atau cutscene dari ingatan tanpa melihat file referensi episode sebelumnya terlebih dahulu.**

## 1. Wajib Baca Katalog & Lihat Referensi Sebelum Generate

1. Baca [docs/REELS_ASSET_REFERENCE.md](../../../docs/REELS_ASSET_REFERENCE.md) untuk melihat daftar lengkap sprite, background, parallax, dan cutscene yang sudah dipakai di episode-episode sebelumnya.
2. Gunakan `read_file` untuk melihat secara visual minimal 1–2 file referensi terkuat untuk setiap karakter/jenis asset yang akan dibuat:
   - **Sprite Joko:** `public/assets/hd-pixel/reels/ep02-luka.png` dan `public/assets/hd-pixel/reels/ep02-joko-pasar.png`
   - **Sprite Mbah Karto:** `public/assets/hd-pixel/reels/ep02-panen.png` (baris bawah) dan `public/assets/hd-pixel/reels/ep03-karto-malam.png`
   - **Sprite Si Mpus / Oyen:** `public/assets/hd-pixel/reels/jaga-oyen-v2.png` dan `public/assets/hd-pixel/reels/oyen-meringkuk-v3.png`
   - **Sprite Laras:** `public/assets/hd-pixel/reels/ep02-lapak.png` dan `public/assets/hd-pixel/reels/laras-pematang.png`
   - **Cutscene:** `public/assets/hd-pixel/reels/ep02-sudut-meja.png`, `public/assets/hd-pixel/reels/ep02-telepon-sura.png`, dan `public/assets/hd-pixel/reels/ep03-nisan-joko.png`
3. **Sertakan path absolut file referensi tersebut langsung di dalam prompt `image-generator`** dan instruksikan secara eksplisit agar menyalin proporsi chibi/semi-chibi, ketebalan outline (`#1b1429`), bentuk wajah, warna rambut, dan palet warna dari file referensi.

## 2. Checklist Kontinuitas Karakter (Zero-Drift Rules)

- **Joko:** Rambut spiky cokelat kastanye hangat (`#7c4e32`), outline tebal, proporsi chibi gempal (`~1:2.2`), **luka gores X merah di pipi kanan** selalu ada sejak pasca-pasar EP02, baju petani krem longgar (bukan kemeja berkancing modern).
- **Mbah Karto:** Proporsi chibi gempal pendek, **jenggot putih di dagu SAJA (TANPA kumis)**, blangkon batik cokelat-emas berekor, lurik garis vertikal cokelat-tan, sarung batik cokelat-emas.
- **Si Mpus / Oyen:** Hadirkan sesekali secara diam di adegan rumah/sawah (mendengarkan/meringkuk) agar penonton selalu mengingat karakternya.
- **Cutscene:** Wajib bergaya 32-bit semi-chibi ber-outline tebal (seperti `ep02-sudut-meja.png` & `ep03-nisan-joko.png`), **tanpa teks/huruf/angka/watermark**.

## 3. Verifikasi Emosi, Transparansi & Frame Render

1. Setelah men-generate sprite sheet baru:
   - Hapus latar putih/chroma-key hingga bersih tanpa halo dan tanpa lubang putih terperangkap (di ketiak, antara tongkat & sarung, dll.).
   - Ukur `head`, `x`, dan `floor` setiap frame secara presisi lalu daftarkan di `src/reels/motion.ts`.
   - Cek visual sheet RGBA di atas papan catur gelap dengan `read_file`.
2. Saat menyusun adegan di `src/reels/<episode>.ts`:
   - Cocokkan **setiap beat dialog** dengan frame emosi yang tepat (tenang, kaget, sedih, marah, tegas, berdoa, dll.) — hindari memakai satu pose statis untuk dialog yang emosinya berubah.
   - Cek ulang arah hadap (`left: true/false`) agar karakter yang berdialog selalu saling menghadap.
3. Setelah `npm test && npm run build`:
   - Render sample frame 9:16 dari `ReelsEngine` dan cek visual dengan `read_file` untuk memastikan posisi kaki menapak lantai, skala antar karakter seimbang, parallax tidak menutupi karakter/subtitle, dan tidak ada asset off-style.
4. Perbarui `docs/REELS_ASSET_REFERENCE.md` setiap kali episode baru selesai dibuat agar menjadi referensi bagi episode selanjutnya.
