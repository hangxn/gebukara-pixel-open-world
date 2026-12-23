# ⚔️ GEBUKARA v4 — Metroidvania Hutan Abyss

**▶️ Main sekarang: https://hangxn.github.io/gebukara-pixel-open-world/**

GEBUKARA turun ke hutan Abyss sebagai ksatria pengembara. Game **metroidvania side-scrolling** yang jalan langsung di browser HP & desktop, tanpa install. Di v4, visualnya memakai sprite asli: ksatria berzirah dengan animasi lari, combo pedang, roll, dan mati; hutan parallax berlapis dengan pohon raksasa; serta monster babi hutan, lebah, siput raksasa, dan penjaga humanoid.

Terinspirasi mekanik genre metroidvania: dunia saling terhubung, kemampuan baru membuka jalan lama, bangku untuk bernafas, dan boss yang polanya harus dipelajari. Nama, tempat, dan cerita orisinal.

📦 Repo: https://github.com/hangxn/gebukara-pixel-open-world

## 🗺️ Empat area, satu dunia

1. **Gerbang Abyss** — tutorial: gerak, lompat, serang 4 arah, pogo di jamur, bangku pertama, Nenek Luma.
2. **Hutan Jamur** — lebah & siput penyembur, sarang lebah, pedagang jimat Miro, altar **Dash** untuk melewati celah lebar.
3. **Kota Tenggelam** — hujan abadi, platform bergerak, penjaga humanoid, tuas gerbang, miniboss **Penjaga Gerbang Kota**, altar **Lompat Ganda**.
4. **Puncak Kristal** — pohon emas, platform kristal, duri, dinding rahasia berisi jimat + serpih topeng, dan **Penjaga Puncak** — ksatria gelap multi-fase.

## 🎮 Cara main

- **HP:** analog kiri (gerak + arah atas/bawah untuk ayunan), tombol **LOMPAT / SERANG / DASH / FOKUS** kanan. Multi-touch: gerak sambil menyerang bisa.
- **Desktop:** A/D atau panah gerak · W/S arah ayunan · Space/K lompat · J/Z serang · Shift/L dash · tahan C/I fokus · E interaksi · M peta · P/Esc jeda · N suara.
- **Jiwa:** memukul monster mengisi wadah jiwa. **Tap FOKUS** menembak jiwa; **tahan FOKUS** sambil diam menyembuhkan 1 topeng.
- **Pogo:** serang ke bawah di udara untuk memantul dari monster, jamur pegas, dan duri.
- **Bangku:** menyembuhkan, menyimpan permainan, memperbarui peta, dan tempat memasang **jimat** (takik terbatas: jangkauan, jiwa rakus, fokus tenang, langkah ringan, kulit duri).
- **Mati bukan akhir:** bayangan gelapmu menunggu di tempat kau tumbang sambil membawa semua geo. Kalahkan dia untuk mengambilnya kembali.
- **Geo** dari monster dan batu geo bisa dibelanjakan jimat di Miro, Pedagang Spora.
- Permainan tersimpan otomatis di browser (bangku, geo, kemampuan, jimat, boss yang tumbang) dan kompatibel dengan simpanan v3. Tombol **LANJUTKAN** muncul di menu bila ada simpanan.

## ✨ Fitur

- Hero sprite **Fantasy Knight**: idle, run, combo pedang bergantian, dash/roll, lompat/jatuh, wall slide, crouch fokus, kena pukul, mati — semua animasi asli dari asset pack.
- Dunia **Legacy Fantasy: High Forest**: langit + deretan pohon parallax, pohon besar hijau/gelap/emas/merah per area, tile tanah berumput, jembatan papan, batu berlumut, jamur, sarang lebah, pagar, peti, gerbang tambang, rak buku kota.
- Monster aset: **babi hutan** charger, **lebah** terbang menyengat, **siput** yang bersembunyi di cangkang setelah kena pukul, **penjaga humanoid**, babi raksasa, miniboss, dan boss ksatria gelap — lengkap dengan animasi hit/mati.
- Fisika platformer enak: coyote time, jump buffer, lompat variabel, wall slide/jump, dash, lompat ganda, platform bergerak, jamur pegas.
- Peta area yang sudah dikunjungi, tablet lore, NPC berdialog Bahasa Indonesia, dinding rahasia, serpih topeng (+1 HP maksimum).
- Layar loading aset dengan progress; bila aset gagal dimuat, game tetap jalan dengan gambar prosedural cadangan.
- Suara + musik ambient prosedural WebAudio, intensitas naik saat boss. Tanpa dependensi JavaScript, ringan di HP.

## 🛠️ Teknologi

HTML + CSS + JavaScript canvas murni, tanpa build step. Aset digabung jadi 5 atlas PNG di folder `assets/` (total ±330 KB) supaya loading cepat. Buka `index.html` lewat server lokal atau main versi live di GitHub Pages.

## 🎨 Kredit aset

Sprite dan lingkungan memakai asset pack gratis berikut (boleh untuk game komersial, kredit dihargai):

- **Fantasy Knight** oleh **aamatniekss** — https://aamatniekss.itch.io/fantasy-knight-free-pixelart-animated-character
- **Legacy Fantasy: High Forest** oleh **Anokolisa** — https://anokolisa.itch.io/sidescroller-pixelart-sprites-asset-pack-forest-16x16

---

Dibuat oleh **hangxn** · GEBUKARA v4.0
