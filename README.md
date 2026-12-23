# ⚔️ GEBUKARA v2 — Roguelike Chamber Vertikal Analog

**▶️ Main sekarang: https://hangxn.github.io/gebukara-pixel-open-world/**

GEBUKARA turun ke Abyss. Game roguelike aksi **vertikal (portrait)** dengan **kontrol analog** yang jalan langsung di browser HP & desktop, tanpa install dan tanpa aset eksternal — semua grafik digambar prosedural di canvas (arena pseudo-isometrik, obor berapi, jubah & syal berkibar), semua suara + musik disintesis pakai WebAudio.

Terinspirasi mekanik genre roguelike aksi chamber: **Attack combo / Special / Cast / Dash / Call Dewa**, chamber terkunci, pintu hadiah, dan berkat dewa yang mengubah cara bertarungmu. Semua karakter, dewa, dan nama orisinal.

📦 Repo: https://github.com/hangxn/gebukara-pixel-open-world

## 🎮 Cara main

1. Pilih 1 dari 3 senjata: **🗡️ Pedang Aruna** (combo area + Nova Api), **🔱 Tombak Bayu** (tusukan jauh + lempar-kembali), **🏹 Busur Candra** (panah cepat + hujan panah).
2. Masuk chamber → pintu terkunci → gebuk semua roh penjaga.
3. Chamber bersih → pilih 1 dari 2 **pintu hadiah**: ✦ Berkat Dewa, 🪙 Gold, ❤️ Sembuh, 🔨 Palu Senjata, 🌑 Kegelapan. Jalan ke pintunya atau ketuk pintunya.
4. **Berkat 6 dewa** (Aruna Api 🔥, Bayu Angin 🌪️, Guntur Petir ⚡, Segara Es ❄️, Pertiwi Bumi ⛰️, Candra Bulan 🌙) menempel di socket Serangan/Spesial/Cast/Dash/Pasif dengan rarity Biasa→Legendaris, bisa ditumpuk levelnya.
5. **Cast** Batu Jiwa (3) menempel di musuh dan kembali setelahnya; **Dash** 2 charge kebal sesaat; **Call Dewa** saat gauge penuh = serangan area raksasa.
6. Tiap 4 chamber zona berganti (Lorong Abyss → Sungai Api → Taman Beku → Kuil Emas) dan ada **🏺 Toko Roh**. Chamber 5 miniboss, **Chamber 10 BOSS Raksasa Kuil Emas** multi-fase. Menang bisa lanjut **Tanpa Akhir**.
7. Mati bukan akhir: **🌑 Kegelapan** yang terkumpul jadi upgrade permanen di menu (+HP, +damage, +dash, bangkit 1x).

Musuh: Roh Pedang, Pemanah Roh, Brute Golem (slam AoE), Bomber, Penyihir Abyss (teleport + proyektil homing), Penjaga Perisai (blok frontal — serang dari belakang!), plus varian Elite ber-aura emas.

## 🕹️ Kontrol

| Aksi | HP | Desktop |
|---|---|---|
| Gerak | Analog virtual kiri (sentuh & seret) | WASD / panah |
| Serang combo | Tombol ⚔ SERANG (tahan = combo) | Klik kiri / J |
| Spesial | Tombol ✸ SPESIAL | Klik kanan / E |
| Cast Batu Jiwa | Tombol ◆ CAST | Q |
| Dash kebal | Tombol ➤ DASH | Space / Shift |
| Call Dewa | Tombol ✦ CALL (saat gauge penuh) | F / R |
| Jeda / build | Tombol ⏸ | P / Esc |
| Suara | Tombol 🔊 | M |

Multi-touch didukung: gerak analog sambil serang + dash bersamaan bisa. Di desktop mouse membidik, di HP ada soft lock-on ke musuh terdekat.

## ✨ Fitur

- Arena portrait 540×960, fullscreen di HP, frame portrait + panel info di desktop
- Grafik prosedural: lantai ubin batu pseudo-isometrik bertekstur, dinding gerbang berornamen, pilar rune, obor api flicker + glow, sungai energi, kabut partikel, vignette, bayangan & depth-sort
- Animasi kaya: hero berlari/idle bernapas, jubah + syal fisika, combo 3 tahap dengan arc trail, dash afterimage, musuh melayang/merayap/terbang, telegraph serangan, portal spawn, hitstop, screen shake, slow-mo boss mati, damage number & crit
- 6 dewa × 5 socket boon berefek nyata (burn, hempasan, petir berantai, slow/beku, perisai, lifesteal/crit), Palu Senjata, shop, meta-progression persisten
- Musik latar prosedural + SFX synth, bisa mute; hormati `prefers-reduced-motion`
- Ringan: 5 file, nol dependensi, lantai di-pre-render, cap partikel, DPR dibatasi

## 🛠️ Teknologi

HTML + CSS + JavaScript vanilla, Canvas 2D, WebAudio. Buka `index.html` lewat server statis apa pun, atau main langsung di link di atas.
