# BENANG MERAH, PATOKAN TOKOH, & SISTEM PERGERAKAN NPC DINAMIS
## Game: "SANG PETANI SOLO" (TikTok LIVE Interactive Story)

---

## 1. Benang Merah Utama (Central Spine)
**Judul Premis:** *Warisan Sawah Pusaka Solo & Kartel Pangan Nusantara*

Mas Bagas (25) adalah petani muda sederhana di pinggiran Solo yang mewarisi sepetak **Sawah Pusaka ("Lumbung Emas")**. Tanpa ia sadari, tanah desa itu berada tepat di titik strategis **Mega Proyek Lumbung Pangan & Jalur Distribusi Nasional**.

Dari titik inilah **semua jalur cerita bercabang secara organik namun tetap saling terhubung**:
- **Bab 1 (Section 1–4 — Sawah Solo):** Perebutan tanah, tekanan harga gabah, dan ujian kepercayaan pertama dengan sahabat lama.
- **Bab 2 (Section 5–8 — Persimpangan Nasib):** Apakah Bagas melawannya lewat **Jalur Bisnis (Juragan Beras)**, **Jalur Kekuasaan (Kepala Desa → Bupati)**, atau **Jalur Viral/Chaotic**?
- **Bab 3 (Section 9–12 — Jaringan Kartel & Pengkhianatan):** Bagas menemukan bahwa masalah desa Solo hanyalah ujung gunung es dari **Kartel Pangan Nasional** — dan orang terdekat yang dulu ia abaikan mulai bergerak menusuk dari belakang!
- **Bab 4 (Section 13–16 — Badai Nasional):** Skandal media, OTT KPK, perang buzzer, kudeta partai, atau tawaran maju **Capres / Konglomerat #1**.
- **Bab 5 (Section 17–20 — Puncak Takdir):** Semua karakter yang masih aktif kembali berkumpul membawa konsekuensi pilihanmu dari Section 1–16 → menentukan **1 dari 28 Ending Berbeda**.

---

## 2. Patokan Jumlah Tokoh: 6 Karakter Inti Tetap (1 Utama + 5 NPC)

Mengunci 6 tokoh inti membuat produksi aset HD Pixel Art fokus & maksimal, sekaligus membuat penonton TikTok LIVE hafal, sayang, atau kesal berat dengan tiap karakter!

### Tokoh Utama (Protagonis)
- **0. Mas Bagas (25 thn) — Sang Petani Solo**
  - *Latar Belakang:* Anak petani jujur, mewarisi sawah terakhir keluarga setelah bapaknya wafat. Cerdas membaca peluang, tapi hatinya diuji oleh uang, kekuasaan, dan pengkhianatan.
  - *Evolusi Kostum (4 Sprite Sheet):* `Petani Caping` → `Pengusaha Batik/Jas` | `Bupati Solo` → `Presiden RI`.

### 5 NPC Inti dengan Agenda & Pergerakan Mandiri
1. **Kang Darmo (28 thn) — Sahabat Masa Kecil / Potensi Pengkhianat**
   - *Latar Belakang:* Tumbuh bersama Bagas di sawah yang sama. Terlilit utang biaya berobat ibunya, sehingga sangat rentan tergoda uang cepat.
   - *Pergerakan Dinamis:*
     - `trust >= 50` → Jadi tangan kanan setia (membantu koperasi/kampanye, bahkan bisa mengorbankan diri melindungimu).
     - `trust <= 15` atau Bagas terlalu egois → Status berubah ke `scheming` → **diam-diam menjual dokumen sawah ke Pak Hendra** (Bab 1) atau **bersekongkol menjatuhkanmu di Bab 3**!
2. **Pak Hendra (48 thn) — Tengkulak Elit & Investor Oligarki**
   - *Latar Belakang:* Pengusaha besar berkacamata emas dari Jakarta. Sopan di depan, dingin di belakang. Ia mengendalikan rantai pasok beras dan mendanai kursi politik.
   - *Pergerakan Dinamis:*
     - Jika Bagas terima modalnya (`hendraDebt` naik) → Ia mendongkrak kariermu dengan cepat, lalu **menagih balik dengan memaksamu jadi bonekanya**.
     - Jika Bagas melawannya → Ia tidak tinggal diam: **membeli utang Kang Darmo, mendanai lawan politikmu, atau menyewa buzzer hitam**!
3. **Mbak Sari (26 thn) — Jurnalis Investigasi Solo**
   - *Latar Belakang:* Reporter muda berani dengan kamera & buku catatan. Bapaknya dulu kehilangan tanah akibat kartel Pak Hendra, sehingga ia sangat membenci korupsi.
   - *Pergerakan Dinamis:*
     - Jika `dirtyDeals === 0` & `sariBond >= 40` → Menjadi **sekutu media terkuat** yang membersihkan namamu & membongkar Pak Hendra.
     - Jika `dirtyDeals >= 3` → Status berubah ke `rival` → **diam-diam merekam transaksimu dan memicu OTT KPK (Ending Rompi Oranye)**!
4. **Bu Retno (52 thn) — Ketua Partai & Ahli Intrik Politik**
   - *Latar Belakang:* Politisi senior berkebaya elegan yang sudah melihat 4 presiden naik-turun. Tidak punya musuh atau teman abadi — hanya kepentingan.
   - *Pergerakan Dinamis:*
     - Jika `Rakyat >= 60` atau `Kuasa >= 50` → **Meminang Bagas jadi Bupati → Capres** demi elektabilitas partainya.
     - Jika `Rakyat` anjlok di Bab 4 → Status berubah ke `scheming` → **merancang Kudeta Tengah Malam di Bab 5**!
5. **Mbah Karto (70 thn) & Kucing Oren ("Si Mpus") — Sesepuh Nyentrik & Pemicu Chaotic**
   - *Latar Belakang:* Penjaga lumbung padi tua yang dianggap agak aneh oleh warga, ditemani kucing oren keramatnya. Kata-katanya yang kocak sering jadi kenyataan aneh.
   - *Pergerakan Dinamis:*
     - Jika `Chaos >= 60` → Memicu cabang kocak & *plot twist* luar nalar (**Koin $GABAH, Kucing Oren nyalon Wali Kota, UFO di sawah, Time Loop *Andai Angin Mengulang***).
     - Jika selalu dihormati & tidak merusak desa → Membuka **Jalur Rahasia / True Golden Ending**!

---

## 3. Patokan 5 Latar Belakang Tetap (5 Fixed 2.5D Parallax Stages)
1. **`solo_sunset` — Desa & Sawah Solo Senja** *(✅ Sudah jadi 5-layer HD parallax!)*
2. **`pasar_gudang` — Pasar Tradisional & Gudang Beras Solo**
3. **`kota_malam` — Distrik Bisnis & Gedung Kantor Malam**
4. **`pendopo_dpr` — Pendopo Bupati & Gedung Parlemen**
5. **`istana_merdeka` — Istana Merdeka & Langit Epik**

---

## 4. Mekanik "NPC Bergerak Berbeda" di Tiap Pilihan
Setiap pilihan penonton (`1` vs `2`) tidak cuma mengubah 4 status, tapi juga menjalankan **`npcMoves`** di balik layar:
1. Mengubah `trust` dan `status` (`ally` / `neutral` / `suspicious` / `scheming` / `rival` / `betrayed` / `arrested`) pada 1–3 NPC sekaligus.
2. Menampilkan **Toast Konsekuensi Real-Time** di layar (contoh: *"👁️ Kang Darmo diam-diam pergi menemui Pak Hendra..."* atau *"📸 Mbak Sari mencatat kontrak gelapmu!"*).
3. **Memicu Kartu Konsekuensi Terjadwal (`queuedCardId`)**: Pilihan di Section 3 bisa otomatis menyelipkan kartu pengkhianatan atau penyelamatan khusus di Section 7, 11, atau 18!
4. **Animasi Panggung 2.5D**: NPC yang aktif muncul di sisi kanan panggung jalan desa/kantor/istana, bereaksi secara visual (melangkah mendekat, mundur menjauh, atau memicu **Cutscene 1-on-1** jika statusnya berpindah ke `betrayed`!).
