# Joko Si Petani Solo • Pedoman kerja bersama

Sebelum mengedit, jalankan `git branch --show-current` dan `git status --short`. Baca [serah terima Codex dan Gemini](docs/AGENT_HANDOFF.md), lalu periksa kode dan tes untuk mode yang akan diubah. Gunakan bahasa Indonesia saat berbicara dengan pemilik proyek.

- Jika ada perubahan dari agen lain, baca selisihnya. Pertahankan pekerjaan yang sudah ada dan sepakati berkas yang sedang disentuh jika pekerjaan bertumpuk. Periksa kembali sebelum menulis dan sebelum selesai.
- Bedakan game cerita bercabang, Reels, dan arena Little Fighter. Konfirmasi permintaan terbaru dari pemilik bila keputusan bertentangan dan tidak bisa diselesaikan dari konteks. Jangan menghidupkan versi lama hanya karena asetnya masih ada.
- Catat rencana, hasil, berkas, risiko dan pemulihan di `.Codex/<jenis>/<tiket-deskripsi>/readme.md`. Catat prasyarat, langkah, harapan dan hasil tes di `test.md` pada folder yang sama. Ikuti folder yang ada untuk pekerjaan lanjutan di main. Simpan dokumentasi otomatis di `.Codex/`, termasuk pembaruan steering bila arsitektur, API atau basis data berubah.
- Buat atau perbarui tes di `test/game/` atau `test/story/`. Jalankan tes relevan, `npm test` dan `npm run build`. Periksa perubahan visual di web. Laporkan tes yang belum terjalankan.
- **Sebelum serah terima**, perbarui keputusan aktif dan riwayat di `docs/AGENT_HANDOFF.md` yang disetujui pemilik. Cantumkan apa yang menggantikan aturan lama, lokasi implementasi, bukti tes, batasan dan langkah berikut. Simpan hanya ringkasan bersama di sana. Arsip lokal di `.Codex/` tidak ikut Git.
- Jangan salin kunci layanan, berkas .env, identitas penonton atau tautan privat ke catatan. Jangan kirim materi, gunakan kuota berbayar, commit atau push tanpa arahan pemilik.
