# Pixel MYTHOS — versi web

Action RPG open world pixel-art yang bisa dimainkan langsung di browser (HP & desktop), tanpa instalasi dan tanpa aset eksternal — semua gambar, dunia, dan suara dibuat prosedural oleh kode.

> Berdasarkan profil Pixel MYTHOS — Higa Brew. Versi web ini adalah implementasi prosedural original yang terinspirasi profil tersebut; bukan game/aset aslinya.

**Tagline:** *“Setiap dosa punya asal mula.”*

## Kisah

Tujuh kerajaan jatuh ke tangan tujuh penguasa dosa. Di tiap kerajaan ada **dua catatan yang bertentangan** — baca keduanya, tentukan mana yang benar di altar. Kebenaran menembus perisai penguasa; salah pilih tetap bisa menang, tapi pertarungannya lebih berat. Urutan: Kesombongan (Raja Hampa), Keserakahan (Saudagar Emas), Iri Hati (Penyihir Cermin), Amarah (Jenderal Darah), Kemalasan (Peramal Tidur), Kerakusan (Sang Pelahap), Hawa Nafsu (Penggoda Merah) — dan terakhir **Nafsu, Asal Mula**.

## Yang benar-benar ada & bisa dimainkan

- **Dunia prosedural tanpa ujung** ke segala arah, 11 bentang alam: padang rumput, hutan kuno, taman sakura, gurun, tundra salju, lembah kristal, rawa kabut, pesisir & pelabuhan, tanah vulkanik, hutan bambu, reruntuhan kastel.
- **7 kerajaan + 7 boss** dengan mekanik khas: klon bayangan, hujan koin jebakan, pantulan cermin, dentang lonceng amarah, zona tidur (slow), sedotan pemakan cahaya, pesona pembalik kontrol. Plus boss final.
- **Sistem 2 catatan & altar kebenaran** di tiap kerajaan.
- **7 gaya bertarung**: pedang ringan, pedang berat, tombak, belati bayangan, busur, tongkat sihir, tangan kosong — masing-masing dengan jurus + ultimate, stamina & dash i-frame ala soulslike, combo counter.
- **14 jenis musuh** berperilaku beda per biome + varian elite, XP/level, emas, ramuan, drop.
- **Memancing** (mini-game timing, 8 jenis ikan), **18 buku lore**, makhluk purba langka yang melintas (naga/raksasa).
- **Ruang Cipta**: kustomisasi kulit, gaya & warna rambut, pakaian, jubah (hanya rupa).
- **Tunggangan mitos**: Serigala Bayangan (1 boss), Griffin (3 boss), Naga Langit (5 boss) dipanggil dengan siulan; griffin & naga bisa terbang melewati air. 8 tunggangan lain tampil terkunci jujur.
- **Cuaca & cahaya**: siang-malam, hujan, badai + kilat, jalan basah berkilau, lampu menyala malam hari.
- **Kontrol**: sentuh (joystick + tombol, ukuran bisa diatur), keyboard/mouse, gamepad. Portrait, landscape, desktop.
- **Bahasa Indonesia & English** untuk UI, dialog, dan objektif.
- **Simpan otomatis** di browser (localStorage). Mutu gambar Rendah/Sedang/Tinggi untuk HP sederhana.
- Suara & musik ambient sintesis WebAudio (bisa di-mute).

## Kontrol

| Aksi | HP | Keyboard |
|---|---|---|
| Bergerak | Joystick kiri | WASD / panah |
| Serang | ⚔️ SERANG | J / klik mouse |
| Jurus | 🔥 JURUS | K |
| Ultimate | 🌟 ULTI | L |
| Dash (kebal sesaat) | 💨 DASH | Spasi / Shift |
| Aksi (bicara/baca/mancing) | ✋ AKSI | E |
| Ramuan | 🧪 | Q |
| Siulan tunggangan | 🎵 | R |
| Ganti gaya | tombol ⚔️ di HUD | 1–7 |
| Jeda | ⏸️ | Esc / P |

## Yang BELUM ada (jujur)

Fitur berikut ada di profil Pixel MYTHOS tapi **tidak bisa dibuat jujur di GitHub Pages statis** karena butuh server — jadi tidak dibuatkan tombol pajangan:

- Co-op 2–4 pemain via WiFi / online
- Arena PvP & voice chat
- Narator bersuara (voice acting)
- Akun 12 kata lintas perangkat (simpanan saat ini lokal di browser)
- 256 jenis makhluk (versi ini 14 jenis musuh + 7 boss + final + makhluk purba)
- 8 dari 11 tunggangan mitos (baru 3 yang bisa didapat)

## Teknis

- `index.html`, `styles.css`, `game.js`, `favicon.svg` — tanpa build step, tanpa dependensi/CDN, bisa offline setelah termuat.
- Canvas 2.5D pixel-art prosedural; dunia digenerate per-chunk deterministik.
- Save key `pixelmythos_save`; simpanan game lama (`gebukara*`) dibersihkan otomatis.
