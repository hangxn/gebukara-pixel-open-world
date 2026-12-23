# ⚔️ GEBUKARA — Pixel Open World Survivor

**▶️ Main sekarang: https://hangxn.github.io/gebukara-pixel-open-world/**

Game pixel open world survivor yang jalan langsung di browser (PC & HP), tanpa install, tanpa aset eksternal — semua sprite digambar prosedural di canvas dan semua suara disintesis pakai WebAudio.

Jelajahi dunia pixel raksasa **6400×6400** dengan 5 biome, gebuk gerombolan monster yang makin brutal, kumpulkan XP & gold, pilih upgrade, buka chest, aktifkan shrine, dan kalahkan **Boss Terakhir di menit 10**. Bertahan hidup adalah satu-satunya aturan.

Repo: https://github.com/hangxn/gebukara-pixel-open-world

## 🎮 Cara Main

1. Pilih 1 dari 3 hero, lalu tekan **MULAI GEBUK!**
2. Senjatamu menyerang **otomatis** — tugasmu cuma bergerak, dash menghindar, dan memilih upgrade.
3. Bunuh monster → ambil **gem XP** (tersedot magnet) dan **gold**.
4. Naik level → pilih **1 dari 3 kartu upgrade** (senjata baru / upgrade senjata / tome stat) dengan rarity Common, Rare, Epic, sampai Legendary.
5. Bayar **chest** pakai gold untuk item pasif yang bisa ditumpuk (stackable). Harga chest naik tiap kali dibuka!
6. Aktifkan **shrine**, hancurkan **pot**, dan pakai **portal** untuk teleport antar sudut dunia.
7. **Boss muncul tiap 3 menit.** Di menit 10, Boss Terakhir datang — kalahkan dia untuk menang, lalu lanjut mode **Endless** kalau berani.

## 🕹️ Kontrol

| Aksi | PC | HP |
|---|---|---|
| Gerak | `WASD` / tombol panah | Joystick virtual |
| Dash (kebal sesaat) | `Shift` / `Space` | Tombol ⚡ |
| Pilih upgrade | Klik kartu / tombol `1` `2` `3` | Tap kartu |
| Jeda | `P` / `Esc` | Tombol ⏸️ |
| Suara on/off | `M` | Tombol 🔊 |

## ✨ Fitur

- **3 hero** dengan gaya main berbeda: Bram si Ksatria Pedang (tank), Kira si Penyihir Api (damage besar, rapuh), Sena si Ranger Cepat (crit & kecepatan).
- **Open world 6400×6400** dengan 5 biome: 🌿 Padang Rumput, 🌲 Hutan Gelap, 🏜️ Gurun Pasir, ❄️ Tanah Salju, 🌋 Tanah Lava — lengkap dengan pohon, batu, kristal, kaktus, minimap, dan portal teleport.
- **6 senjata auto-attack** (maks. 4 slot): Pedang Gebuk, Tongkat Api, Kapak Orbit, Petir Langit, Panah Pemburu, Nova Es — masing-masing bisa di-upgrade sampai Lv 8.
- **Draft level-up 3 kartu** dengan rarity berwarna: senjata baru, upgrade senjata, dan 10 jenis tome stat (damage, attack speed, crit, speed, armor, magnet, XP, regen, luck, HP).
- **7 tipe musuh**: slime, goblin cepat, skeleton, kelelawar zigzag, hantu, mage penembak, orc brute — plus **elite** berkala dan **gerombolan (swarm)** dengan banner peringatan.
- **Boss tiap 3 menit** dengan HP bar besar dan serangan spesial: menyeruduk (dengan telegraph), tembakan menyebar, dan memanggil pasukan. **Boss Terakhir di menit 10** → layar kemenangan + mode Endless.
- **Chest berbayar gold** berisi 12 jenis item pasif stackable, harga naik tiap chest.
- **4 shrine**: Berkah (berdiri di lingkaran → buff permanen), Magnet (sedot semua XP), Keserakahan (musuh menguat, loot naik), Tantangan (kalahkan elite, dapat chest gratis).
- **Pot** yang bisa dihancurkan (gold/XP/hati/powerup), drop hati, dan powerup langka: magnet XP, bom layar, bekukan musuh.
- **Juice lengkap**: angka damage, crit kuning besar, partikel, screen shake, hit flash, knockback, suara synth (hit, pickup, level-up, chest, boss), banner event, toast item.
- **HUD lengkap**: HP, XP + level, timer, kill, gold, ikon senjata, cooldown dash, boss HP bar, minimap dengan ikon chest/shrine/portal/elite/boss, panah penunjuk boss.
- Skor terbaik tersimpan di `localStorage`. Ringan dan mulus di HP kentang: cap musuh/gem/partikel, delta-time, tanpa dependensi.

## 🛠️ Teknologi

HTML + CSS + JavaScript murni (vanilla). Cuma 3 file inti: `index.html`, `styles.css`, `game.js` (+ `favicon.svg`). Tidak ada CDN, font eksternal, atau gambar eksternal.

Jalankan lokal:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## 📜 Catatan

GEBUKARA adalah game orisinal yang terinspirasi genre roguelite-survivor (senjata otomatis, gerombolan musuh, draft upgrade, chest, shrine, boss berkala). Semua nama, sprite, dan suara dibuat sendiri untuk proyek ini.

Dibuat oleh [hangxn](https://github.com/hangxn) ⚔️
