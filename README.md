# 🔺 GEBUKARA v7.4 — 24 Jam Menuju Hidup

**▶️ Main sekarang (versi web): https://hangxn.github.io/gebukara-pixel-open-world/?v=74**

GEBUKARA turun ke hutan Abyss sebagai pengembara **bertudung merah**. Game **metroidvania side-scrolling** yang jalan langsung di browser HP & desktop, tanpa install. V6 menambah kampanye cerita **24 Jam Menuju Hidup** (7 Tugas Penebusan, pilihan moral, 3 ending, boss terakhir MARA). **V7.4** UI dibuat simple bersih atas permintaan Farhan: tema border Kenney Fantasy UI Borders dihapus dari semua UI (tombol sentuh, dek kontrol, tombol jeda/musik, panel, prompt, menu, dialog) dan isian ornate Dark Ages disederhanakan — tombol bulat/membulat polos semi-transparan ring tipis, dek polos tanpa divider, panel simple; custom letak tombol tetap bekerja. 38 monster baru dari sheet gambar kiriman Farhan (atlas `assets/monsters.png`, latar ungu dihapus bersih): goblin, orc, kerangka, penyihir, reaper, slime 3 warna, ular, serigala, beruang, harpy, elemental api, iblis, vampir, yeti, golem, batu nisan pemanggil, dll — tersebar di tujuh dunia makin sulit, tiap jenis animasi prosedural (squash/bob/tilt), pola gerak khas (patroli/kejar, charge, lompat, terbang gelombang, teleport, summon) dan efek serangan khas (tebas, panah, peluru, api, sihir, racun, bom, jaring, gelombang tanah) dengan telegraph + partikel + SFX. **V7.3** tombol KEMBALI diam di atas panel (konten scroll di bawahnya, tidak ikut bergerak), tombol AKSI turun ke cluster tombol kanan bawah, fitur **Atur Letak Tombol** di Pengaturan (drag joystick + semua tombol ke posisi bebas, tersimpan, ada Reset), karakter utama full animasi battle: combo 3 tebas berurutan beda pose/arc (tebas ke-3 emas damage 2× + hit-stop lebih berat), input buffer combo, pedang + jubah/syal prosedural berayun, antisipasi/follow-through/squash-stretch ala Hollow Knight, bar nyawa/Jiwa simple (ikon topeng + bar tipis). **V7.2** skala Hollow Knight: kamera zoom-in (portrait viewW 620→470), hero 66→92 unit (±12,9% tinggi area main portrait), musuh/NPC/props +±30%, platform Mossy lebih tebal, lompatan 100→±148px tetap wajar relatif badan; prompt + tombol AKSI sebaris rapi di kepala dek kontrol portrait (104×48, bebas garis divider), pil objektif landscape tidak menimpa panel HP; visual boss MARA + Ratu Lebah dan latar hutan parallax dibuat dengan Canva (cutout transparan WebP `assets/boss-mara.webp` 281KB, `assets/boss-ratu-lebah.webp` 196KB, `assets/dunia-latar.webp` 128KB, animasi melayang/napas/serang via transform, fallback sprite lama bila gagal muat). **V7.1** semua aset diganti pack baru dari Farhan: hero Ara Bertanduk (Sample Idle/Walk, Raka tudung merah tetap skin), dunia Mossy Tileset, musuh Slimes + Plant Animations, NPC/boss BlueWizard — atlas `assets/hero.png` + `assets/creatures.png` + `assets/mossy.png` (zip mentah tidak masuk repo; kelima pack tidak menyertakan file lisensi/README, kredit nama pack dicantumkan). panel Cara Main/jurnal/pengaturan/skin/toko bisa di-scroll dengan jari di HP, dan mode portrait memakai dek kontrol terpisah + lompatan diturunkan jadi wajar (~2,1× tinggi badan, platform diaudit ulang): dunia diangkat ke jendela atas (tanah ~65% layar), joystick + tombol di panel bawah sendiri sehingga tidak lagi menimpa karakter/NPC; landscape kontrol kecil semi-transparan, dunia penuh tanpa bar hitam. **V6.1** fokus perbaikan versi web: karakter lebih kecil, dunia & kamera menyesuaikan, UI tombol ringkas baru, teks tidak lagi bertumpuk, dan perburuan bug menyeluruh. **V6.3** tombol ← KEMBALI besar di semua panel (skin/pengaturan/jeda/peta/jurnal/toko/bantuan) + Escape/back HP, panel skin dengan pratinjau sprite karakter asli beranimasi, prompt & toast kecil tidak lagi menutupi karakter, label NPC/dunia memudar saat hero dekat, kamera dialog bergeser agar hero terlihat, tablet lore batu berlumut menyatu dunia. **V6.2** patch kamera desktop/landscape (tanah utama ~80% tinggi layar, langit lebih terlihat), hero menu lebih kecil tanpa label dunia yang tertutup, pil objektif wrap 2 baris terbaca penuh, loading tahan lambat (timeout per aset + tombol Masuk bila aset >8 detik), tanah/platform bersih tanpa tile kotak-kotak, dan joystick + tombol sentuh premium kaca gelap ring emas.

📦 Repo: https://github.com/hangxn/gebukara-pixel-open-world

## 🌍 Tujuh dunia, satu perjalanan

1. **Gerbang Abyss** — rumah panjang Vikings, patung **Pantheon** (boss rush), tutorial, bangku pertama, Nenek Luma.
2. **Hutan Jamur** — lebah & siput, pedagang Miro (quest Madu Emas), altar **Dash**, dan **Gerbang Madu** menuju sarang.
3. **Kota Tenggelam** — pesisir laut Vikings, hujan, tangga kayu yang bisa dipanjat, penjaga viking biru, Bjarni, miniboss **Penjaga Gerbang Kota**, altar **Lompat Ganda**.
4. **Sungai Lupa** — kabut sungai, pemanah arwah, platform runtuh.
5. **Tambang Kristal** — lantai es licin, salju, dinding rahasia.
6. **Langit Patah** — angin dorong, kamikaze, **Penjaga Puncak / MARA**.
7. **Sarang Ratu Lebah** 🍯 — platform madu lengket, altar **Panjat Dinding**, boss **Ratu Lebah**.

## 🎮 Cara main

- **HP:** analog kiri, tombol **LOMPAT / SERANG / DASH / FOKUS / AKSI** kanan. Multi-touch. Mode kidal tersedia di Pengaturan.
- **Desktop:** A/D gerak · W/S arah ayunan · Space lompat · J serang · Shift dash · tahan C fokus · E interaksi · P jeda. Objektif tertulis di pil atas layar (peta dan panah arah dihapus).
- **Nail Art:** tahan SERANG sampai berkilau emas, lepas = gelombang tebasan damage 3×.
- **Hantaman Jiwa:** analog bawah + tap FOKUS di udara = menghantam tanah AoE.
- **Jiwa:** pukul monster untuk mengisi jiwa. Tap FOKUS menembak; tahan FOKUS menyembuhkan topeng.
- **Combo & kritis:** hit beruntun tanpa kena pukul menaikkan combo (bonus geo tiap 10), serangan bisa kritis emas.
- **Elite emas:** monster langka ber-aura emas, HP tebal, drop geo besar + Madu Emas.
- **Quest & koleksi:** 5 Madu Emas untuk Miro, 20 Spora Emas tersebar (hadiah serpih topeng + geo), pencapaian di jurnal jeda.
- **Pantheon Gebukara:** boss rush 3 penjaga berurutan di patung Abyss, ada timer + rekor + gelar.
- **Skin:** Tudung Merah (awal), Ksatria Baja (kalahkan miniboss / 400 geo), Ksatria Senja (tamat / menang Pantheon / 800 geo).
- **Kereta Lebah:** fast travel antar bangku yang sudah dikunjungi, dari panel bangku.
- **Pengaturan:** kesulitan Santai/Normal/Abyss (Abyss: topeng maks 3, geo 2×), ukuran & opasitas tombol, mode kidal, kualitas efek, getar HP.
- **Bangku** menyembuhkan, menyimpan, memasang jimat (7 jimat). ⚠️ **MATI = KEMBALI KE AWAL PERJALANAN**: fragmen/geo run reset, bayangan menunggu di tempat tumbang membawa geo bonus; skin/pengaturan/pencapaian tetap aman.
- **Rintangan v7:** platform runtuh, batu jatuh (bayangan peringatan), menara sengat berkala, duri, es licin, angin dorong, madu lengket. Musuh baru: pelompat, pemanah, kamikaze; makin jauh babnya makin keras.
- Simpanan v3/v4 tetap kompatibel — LANJUTKAN langsung jalan.

## ✨ Fitur teknis

- Karakter tudung merah dari animation sheet (latar putih dibersihkan flood-fill): idle, lari, lompat, putaran dash, jongkok fokus, serang, menghilang, mati meleleh.
- Sprite Fantasy Knight (2 warna: skin + boss/shade), hutan Legacy Fantasy, dan aset Vikings (rumah panjang, laut, tangga, pinus, patung, koin, musuh viking).
- Pohon parallax tertanam di tanah dengan bayangan kontak — tidak ada pohon mengambang.
- Fisika: coyote, jump buffer, wall slide/jump/climb, tangga, platform madu lengket, platform bergerak, pogo.
- Musik ambient berubah nada per area, SFX WebAudio, getar HP, layar loading aset + fallback prosedural.
- 5 atlas PNG di `assets/` (±520 KB), nol dependensi JavaScript.

## 🎨 Kredit aset

Asset pack gratis (boleh untuk game komersial, kredit dihargai):

- **Super Dialogue Audio Pack v1** oleh **Dillon Becker** (dillonbecker.com), lisensi CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) — subset klip dipilih, dikompres OGG mono, dipakai sebagai suara NPC/Raka/boss; pack mentah tidak didistribusikan ulang. Aktor: Alex Brodie, Ian Lampert, Sean Lenhart, Karen Cenon, Meghan Christian
- **Universal 16-Bit Pixel Art UI & HUD Pack** oleh **nvisibles** — https://nvisibles.itch.io (gratis personal+komersial, boleh modifikasi, jangan jual ulang sebagai aset)
- **Raven Fantasy Icons** oleh **Caio / Clockwork Raven Studios** — hanya ikon terpilih yang dipakai di game, pack tidak didistribusikan ulang
- **Fantasy Knight** oleh **aamatniekss** — https://aamatniekss.itch.io/fantasy-knight-free-pixelart-animated-character
- **Legacy Fantasy: High Forest** oleh **Anokolisa** — https://anokolisa.itch.io/sidescroller-pixelart-sprites-asset-pack-forest-16x16
- **Vikings Asset Pack** oleh **Fernando Baroli & Jose Maria Costa** — https://ferddn.itch.io/2d-platformer-free-asset-pack-vikings
- Karakter tudung merah: animation sheet yang diberikan pemilik repo.
- Monster v7.4: sprite dari gambar sheet yang dikirim Farhan (diekstrak jadi atlas `assets/monsters.png`).

---

Dibuat oleh **hangxn** · GEBUKARA v6.0

## Cerita v6 — 24 Jam Menuju Hidup

Berdasarkan naskah **"GEBUKARA: 24 Jam Menuju Hidup"** (10.206 kata). Raka, kurir bertudung merah, meninggal menyelamatkan adiknya Sinta — tetapi namanya tidak tertulis di Buku Ajal. Sang Pencatat memberinya **tujuh hari, tujuh Tugas Penebusan, tujuh Fragmen Hidup** (Nama, Janji, Kebaikan, Keberanian, Kebenaran, Pengampunan, Perpisahan). Gagal berarti meleleh jadi Shade.

- Intro cutscene kematian Raka + dialog ketik bawah layar (ketuk/AKSI lanjut, pilihan moral 2 opsi).
- Sang Pencatat di Gerbang Abyss, dialog berubah tiap fragmen; Nenek Luma, Miro, Pak Darsa, Ratu Lebah, Bjorn, Pak Wirya, Mbak Sari, Timo, Suara Ayah.
- Objektif tugas aktif di HUD + jurnal pause + penanda peta; fragmen x/7 di HUD.
- Pilihan moral tercatat (Shade Kecil, arwah miskin, lebah pekerja, Ayah, bayangan) memengaruhi ending.
- Boss terakhir dua fase: Penjaga Puncak berubah jadi **MARA — Penelan Nama**. 3 ending: **Hidup Kembali**, **Penjaga Baru** (rahasia: 20 spora + quest sampingan + pilihan baik), **Meleleh Jadi Shade**. Setelah ending: lanjut eksplorasi atau NG+ (musuh lebih kuat, geo lebih besar, save tidak dihapus).
- Quest sampingan cerita: Teh Terakhir Nenek (3 embun), Roti untuk Pak Wirya, Elite untuk Miro, Tablet Timo — selain Madu Miro & 20 Spora Emas.

Kejujuran skala: naskah dirancang 24 jam tamat 100% sebagai peta jalan bertahap (v6–v10). V6 adalah kampanye cerita lengkap yang bisa ditamatkan di browser — bukan 24 jam konten.

## 📱 APK Android (cara main utama)

GEBUKARA sekarang aplikasi Android offline. GitHub Actions membangun APK otomatis setiap push ke `main`.

1. Buka halaman **Releases** repo ini: https://github.com/hangxn/gebukara-pixel-open-world/releases
2. Unduh **GEBUKARA.apk** dari rilis v6.0.
3. Instal di HP Android. Bila diminta, izinkan "instal dari sumber tidak dikenal" untuk browser/file manager kamu.
4. Main 100% offline — tidak butuh internet, save tersimpan di HP.

Catatan tanda tangan: APK ditandatangani kunci debug dari CI (tidak ada keystore/password di repo publik). Bila suatu saat tanda tangan CI berubah, update mungkin perlu uninstall dulu sebelum instal versi baru — save bisa hilang, jadi duduk di bangku dulu.

Build manual: tab **Actions** → workflow "Build GEBUKARA APK" → **Run workflow**. APK juga tersedia sebagai artifact run tersebut.

Versi web/GitHub Pages hanya pratinjau sumber yang sama; fokus utama adalah APK. Proyek Android ada di `android/` (WebView native ringan, tanpa Capacitor/Node), workflow menyalin file game root ke assets APK saat build sehingga tidak ada duplikasi manual.

## UI Dark Ages (v7.1)

- Bar UI (HUD HP/Jiwa, bar boss, pil objektif, panel/dialog, tombol menu, dek kontrol) memakai **Dark Ages UI v1.0 oleh Hypnobius** (https://hypnobius.itch.io/), dari Farhan.
- Lisensi pack: boleh dipakai proyek komersial/personal, boleh dimodifikasi, kredit dihargai; dilarang menjual ulang/mendistribusikan pack, memasukkannya ke pack unduhan lain, NFT/blockchain, atau dataset AI.
- Yang masuk repo hanya atlas potongan terpakai `assets/ui-darkages.png` (384×204, ±12 KB) + `assets/ui-frame.png` + `assets/ui-strip.png`; zip/sheet mentah tidak didistribusikan.

## Menu & key art (v7.1)

- Menu utama simple: START GAME / LANJUTKAN, PENGATURAN, CARA MAIN. Skin ada di Pengaturan & Jeda.
- Latar menu: **key art menu dibuat dengan Canva** (hutan lumut, hero tudung merah, penyihir biru, slime, tanaman monster, bulan), dikompres ke `assets/menu-keyart.webp` (900×1594, ±76 KB) + crop landscape `assets/menu-keyart-land.webp` (1280×720, ±33 KB).
- Pengaturan grafik Rendah/Sedang/Tinggi (partikel, bayangan kabut/glow, resolusi render) dan bahasa Indonesia/English (menu/HUD/panel/dialog utama), tersimpan di localStorage.

## Border UI Kenney (v7.1)

- Tema border tombol, bar nyawa/Jiwa, panel/dialog/menu, dan dek kontrol memakai **Fantasy UI Borders oleh Kenney** (www.kenney.nl), lisensi **CC0** — kredit dicantumkan sukarela.
- Frame putih pack di-tint emas dan digabung atlas `assets/ui-kenney.png` (192×148, <1 KB) + `ui-kenney-frame.png`, `ui-kenney-btn.png`, `ui-kenney-divider.png`; selaras dengan isian Dark Ages UI.
- Bar nyawa merah berbingkai Kenney berubah halus + kilat saat kena; bar Jiwa biru; sekat per satuan nyawa.
