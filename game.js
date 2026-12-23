"use strict";
/* ============================================================
   GEBUKARA — Pixel Open World Survivor
   Game orisinal terinspirasi genre roguelite-survivor:
   senjata auto-attack, gerombolan musuh, XP/gold, draft
   upgrade 3 kartu, chest berbayar, shrine, boss berkala.
   Semua sprite digambar prosedural di canvas, suara synth
   WebAudio. Tanpa aset/dependensi eksternal.
   ============================================================ */

// ---------- Util ----------
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const choice = arr => arr[Math.floor(Math.random() * arr.length)];
const dist2 = (x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1; return dx * dx + dy * dy; };
const fmtTime = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
// Hash deterministik untuk dekorasi tile (stabil tanpa menyimpan peta)
const hash2 = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) | 0; h = Math.imul(h, 1274126177); return ((h ^ (h >> 16)) >>> 0) / 4294967295; };

const WORLD = 6400;            // ukuran dunia (px) — open world besar
const TILE = 64;
const MAX_ENEMIES = 170, MAX_GEMS = 380, MAX_PARTICLES = 320, MAX_DMGNUM = 90;

// ---------- Canvas ----------
const canvas = $("game"), ctx = canvas.getContext("2d");
const mini = $("minimap"), mctx = mini.getContext("2d");
let VW = 0, VH = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  VW = window.innerWidth; VH = window.innerHeight;
  canvas.width = Math.floor(VW * DPR); canvas.height = Math.floor(VH * DPR);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener("resize", resize); resize();

// ---------- Audio synth ----------
let AC = null, muted = localStorage.getItem("gebukara_muted") === "1";
let lastSfx = {};
function audioInit() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === "suspended") AC.resume(); }
function tone(freq, dur, type, vol, slideTo, delay) {
  if (!AC || muted) return;
  const t = AC.currentTime + (delay || 0);
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type || "square"; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(vol || 0.08, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
}
function sfx(name) {
  if (!AC || muted) return;
  const now = performance.now();
  if (lastSfx[name] && now - lastSfx[name] < 70) return; // anti spam
  lastSfx[name] = now;
  switch (name) {
    case "hit": tone(rand(180, 260), 0.06, "square", 0.035, 90); break;
    case "crit": tone(880, 0.1, "square", 0.06, 1400); break;
    case "hurt": tone(160, 0.16, "sawtooth", 0.09, 60); break;
    case "pickup": tone(rand(700, 950), 0.07, "sine", 0.05, 1300); break;
    case "gold": tone(1250, 0.08, "square", 0.04, 1700); break;
    case "levelup": [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, "square", 0.07, null, i * 0.09)); break;
    case "chest": [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, "triangle", 0.09, null, i * 0.08)); break;
    case "boss": tone(98, 0.7, "sawtooth", 0.13, 55); tone(147, 0.7, "sawtooth", 0.09, 73, 0.08); break;
    case "dash": tone(300, 0.14, "sine", 0.06, 900); break;
    case "boom": tone(120, 0.45, "sawtooth", 0.14, 35); break;
    case "shrine": [659, 880, 1318].forEach((f, i) => tone(f, 0.22, "sine", 0.08, null, i * 0.11)); break;
    case "die": [440, 349, 262, 175].forEach((f, i) => tone(f, 0.28, "triangle", 0.1, null, i * 0.18)); break;
    case "win": [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.24, "square", 0.08, null, i * 0.13)); break;
    case "zap": tone(rand(1100, 1500), 0.09, "sawtooth", 0.04, 200); break;
    case "pot": tone(240, 0.1, "square", 0.06, 70); break;
  }
}
function updateMuteBtn() { $("muteBtn").textContent = muted ? "🔇" : "🔊"; }
function toggleMute() { muted = !muted; localStorage.setItem("gebukara_muted", muted ? "1" : "0"); updateMuteBtn(); }

// ---------- Data: hero, senjata, tome, item, musuh ----------
const HEROES = [
  { id: "knight", name: "BRAM", role: "KSATRIA PEDANG", icon: "🗡️", weapon: "slash",
    desc: "Tank baja. HP tebal, armor tinggi, tebasan pedang area di sekelilingnya.",
    hp: 170, speed: 168, dmg: 1.1, armor: 3, crit: 0.05 },
  { id: "mage", name: "KIRA", role: "PENYIHIR API", icon: "🔥", weapon: "fire",
    desc: "Meriam kaca. Damage terbesar, bola api jarak jauh, tapi rapuh. Jaga jarak!",
    hp: 100, speed: 162, dmg: 1.3, armor: 0, crit: 0.08 },
  { id: "ranger", name: "SENA", role: "RANGER CEPAT", icon: "🏹", weapon: "arrows",
    desc: "Kaki angin. Paling cepat, crit tinggi, panah memburu banyak target.",
    hp: 120, speed: 208, dmg: 1.0, armor: 1, crit: 0.18 },
];
const WEAPONS = {
  slash:  { name: "Pedang Gebuk",    icon: "🗡️", desc: "Tebasan area ke arah musuh terdekat." },
  fire:   { name: "Tongkat Api",    icon: "🔥", desc: "Bola api memburu musuh terdekat." },
  axe:    { name: "Kapak Orbit",    icon: "🪓", desc: "Kapak berputar mengelilingi tubuhmu." },
  bolt:   { name: "Petir Langit",   icon: "⚡", desc: "Petir menyambar musuh acak di sekitarmu." },
  arrows: { name: "Panah Pemburu",  icon: "🏹", desc: "Panah cepat ke beberapa target sekaligus." },
  nova:   { name: "Nova Es",        icon: "❄️", desc: "Ledakan es area + memperlambat musuh." },
};
const TOMES = [
  { id: "dmg",    name: "Tome Kekuatan", icon: "💪", base: 0.10, fmt: v => "+" + Math.round(v * 100) + "% damage" },
  { id: "as",     name: "Tome Angin",    icon: "🌪️", base: 0.08, fmt: v => "+" + Math.round(v * 100) + "% kecepatan serang" },
  { id: "crit",   name: "Tome Tajam",    icon: "🎯", base: 0.05, fmt: v => "+" + Math.round(v * 100) + "% peluang crit" },
  { id: "speed",  name: "Tome Kaki",     icon: "👟", base: 0.06, fmt: v => "+" + Math.round(v * 100) + "% kecepatan gerak" },
  { id: "armor",  name: "Tome Batu",     icon: "🛡️", base: 1,    fmt: v => "+" + Math.round(v) + " armor" },
  { id: "magnet", name: "Tome Magnet",   icon: "🧲", base: 0.35, fmt: v => "+" + Math.round(v * 100) + "% radius magnet XP" },
  { id: "xp",     name: "Tome Bijak",    icon: "📚", base: 0.12, fmt: v => "+" + Math.round(v * 100) + "% XP didapat" },
  { id: "regen",  name: "Tome Hidup",    icon: "💚", base: 0.6,  fmt: v => "+" + v.toFixed(1) + " HP/detik regen" },
  { id: "luck",   name: "Tome Hoki",     icon: "🍀", base: 0.08, fmt: v => "+" + Math.round(v * 100) + "% keberuntungan" },
  { id: "hp",     name: "Tome Raksasa",  icon: "❤️", base: 25,   fmt: v => "+" + Math.round(v) + " HP maks & sembuh" },
];
const CHEST_ITEMS = [
  { name: "Sepatu Angin",      icon: "👟", desc: "+6% kecepatan gerak",       apply: p => p.speedMul += 0.06 },
  { name: "Jantung Batu",      icon: "🫀", desc: "+20 HP maks, sembuh 20",    apply: p => { p.maxHp += 20; p.hp = Math.min(p.maxHp, p.hp + 20); } },
  { name: "Sarung Petir",      icon: "🧤", desc: "+8% damage",                apply: p => p.dmgMul += 0.08 },
  { name: "Kacamata Crit",     icon: "🕶️", desc: "+6% peluang crit",          apply: p => p.crit += 0.06 },
  { name: "Magnet Raksasa",    icon: "🧲", desc: "+40% radius magnet",        apply: p => p.magnetMul += 0.4 },
  { name: "Armor Kulit Naga",  icon: "🐉", desc: "+1 armor",                  apply: p => p.armor += 1 },
  { name: "Semanggi Emas",     icon: "🍀", desc: "+10% keberuntungan",        apply: p => p.luck += 0.10 },
  { name: "Botol Regen",       icon: "🧪", desc: "+0,8 HP/detik regen",       apply: p => p.regen += 0.8 },
  { name: "Otak Encer",        icon: "🧠", desc: "+12% XP didapat",           apply: p => p.xpMul += 0.12 },
  { name: "Jantung Turbo",     icon: "⚙️", desc: "+8% kecepatan serang",      apply: p => p.atkSpeedMul += 0.08 },
  { name: "Pedang Mini",       icon: "🗡️", desc: "+5% damage, +3% crit",      apply: p => { p.dmgMul += 0.05; p.crit += 0.03; } },
  { name: "Kaki Kelinci",      icon: "🐇", desc: "+4% gerak, dash -15% CD",   apply: p => { p.speedMul += 0.04; p.dashCdMax = Math.max(0.9, p.dashCdMax * 0.85); } },
];
const ENEMY_TYPES = {
  slime:    { hp: 16,  speed: 62,  dmg: 7,  r: 17, xp: 1, gold: 0.25 },
  goblin:   { hp: 13,  speed: 128, dmg: 8,  r: 15, xp: 1, gold: 0.4 },
  skeleton: { hp: 34,  speed: 74,  dmg: 11, r: 17, xp: 2, gold: 0.35 },
  bat:      { hp: 11,  speed: 148, dmg: 7,  r: 14, xp: 1, gold: 0.3 },
  ghost:    { hp: 26,  speed: 88,  dmg: 12, r: 17, xp: 3, gold: 0.45 },
  mage:     { hp: 24,  speed: 66,  dmg: 9,  r: 16, xp: 3, gold: 0.6 },
  orc:      { hp: 115, speed: 52,  dmg: 18, r: 26, xp: 5, gold: 0.8 },
};
const RARITIES = [
  { id: "common",    name: "Common",    mult: 1,   weight: 55 },
  { id: "rare",      name: "Rare",      mult: 1.6, weight: 28 },
  { id: "epic",      name: "Epic",      mult: 2.4, weight: 12 },
  { id: "legendary", name: "Legendary", mult: 3.6, weight: 5 },
];

// ---------- Biome ----------
function biomeAt(x, y) {
  if (x < 2150 && y < 2150) return "forest";
  if (x > 4250 && y < 2150) return "snow";
  if (x < 2150 && y > 4250) return "desert";
  if (x > 4250 && y > 4250) return "lava";
  return "grass";
}
const BIOME_COLORS = {
  grass:  ["#3f9e3a", "#379133", "#46ab40"],
  forest: ["#226b34", "#1d5f2e", "#27753b"],
  desert: ["#e0c078", "#d6b46c", "#e8ca86"],
  snow:   ["#dfeef7", "#d2e6f2", "#eaf6fc"],
  lava:   ["#4a2c2c", "#422626", "#543232"],
};
const BIOME_NAMES = { grass: "🌿 Padang Rumput", forest: "🌲 Hutan Gelap", desert: "🏜️ Gurun Pasir", snow: "❄️ Tanah Salju", lava: "🌋 Tanah Lava" };

// ---------- State ----------
let S = null;             // state run aktif
let selectedHero = 0;
let gameState = "menu";   // menu | playing | levelup | paused | over | win
let cam = { x: WORLD / 2, y: WORLD / 2, shake: 0 };
let menuT = 0;

function newRun(heroIdx) {
  const h = HEROES[heroIdx];
  const p = {
    hero: h, x: WORLD / 2, y: WORLD / 2, vx: 0, vy: 0, r: 18, face: 1, moveAng: 0, moving: false,
    hp: h.hp, maxHp: h.hp, speed: h.speed, armor: h.armor, crit: h.crit, critDmg: 2,
    dmgMul: h.dmg, atkSpeedMul: 1, speedMul: 1, magnetMul: 1, xpMul: 1, regen: 0, luck: 0,
    level: 1, xp: 0, xpNext: 6, gold: 0, kills: 0,
    dashCd: 0, dashCdMax: 2.2, dashT: 0, dashDx: 1, dashDy: 0, iframes: 0, hurtT: 0, walkT: 0,
    weapons: [{ id: h.weapon, lvl: 1, cd: 0.3, ang: 0 }],
    items: [], // nama item chest (stackable)
  };
  S = {
    p, time: 0, enemies: [], projs: [], eprojs: [], gems: [], particles: [], dmgNums: [], effects: [],
    props: [], pots: [], chests: [], shrines: [], portals: [],
    spawnT: 0.5, eliteT: 70, bossT: 180, swarmT: 55, chestT: 40, boss: null, bossCount: 0,
    finalSpawned: false, endless: false, greed: 0, freezeT: 0, magnetAllT: 0,
    pendingLevels: 0, biome: "grass", portalCd: 0, score: 0, chestOpened: 0, over: false,
  };
  genWorld();
  cam.x = p.x; cam.y = p.y;
  for (let i = 0; i < 8; i++) spawnEnemy(pickEnemyType());
  updateHUD(true); updateWeaponIcons();
  banner("GEBUK! Bertahan 10 menit!", 2400);
}

function genWorld() {
  // Props dekorasi + collision ringan, tersebar di seluruh dunia
  for (let i = 0; i < 520; i++) {
    const x = rand(80, WORLD - 80), y = rand(80, WORLD - 80);
    if (dist2(x, y, WORLD / 2, WORLD / 2) < 320 * 320) continue;
    const b = biomeAt(x, y);
    let type = "tree";
    if (b === "desert") type = choice(["cactus", "rock", "cactus"]);
    else if (b === "snow") type = choice(["pine", "snowrock", "pine"]);
    else if (b === "lava") type = choice(["lavarock", "crystal", "lavarock"]);
    else if (b === "forest") type = choice(["tree", "tree", "pine", "rock"]);
    else type = choice(["tree", "rock", "crystal", "tree"]);
    S.props.push({ x, y, type, r: type === "crystal" ? 14 : 16, seed: Math.random() });
  }
  for (let i = 0; i < 90; i++) spawnPot(true);
  for (let i = 0; i < 3; i++) spawnChest(true);
  const shrineTypes = ["charge", "magnet", "greed", "challenge"];
  shrineTypes.forEach((t, i) => {
    const a = (i / 4) * Math.PI * 2 + rand(-0.3, 0.3), d = rand(850, 1500);
    S.shrines.push({ type: t, x: clamp(WORLD / 2 + Math.cos(a) * d, 200, WORLD - 200),
      y: clamp(WORLD / 2 + Math.sin(a) * d, 200, WORLD - 200), cd: 0, progress: 0, active: false, challengeLeft: 0 });
  });
  S.portals = [
    { x: 700, y: 700, pair: 1 }, { x: WORLD - 700, y: WORLD - 700, pair: 0 },
    { x: WORLD - 700, y: 700, pair: 3 }, { x: 700, y: WORLD - 700, pair: 2 },
  ];
}
function spawnPot(anywhere) {
  const p = S.p;
  const x = anywhere ? rand(100, WORLD - 100) : clamp(p.x + rand(-1100, 1100), 80, WORLD - 80);
  const y = anywhere ? rand(100, WORLD - 100) : clamp(p.y + rand(-1100, 1100), 80, WORLD - 80);
  S.pots.push({ x, y, r: 15, hp: 1, seed: Math.random() });
}
function chestCost() { return Math.round(25 * Math.pow(1.55, S.chestOpened)); }
function spawnChest(anywhere, atX, atY) {
  const p = S.p;
  let x, y;
  if (atX !== undefined) { x = atX; y = atY; }
  else if (anywhere) { x = rand(300, WORLD - 300); y = rand(300, WORLD - 300); }
  else { const a = rand(0, Math.PI * 2), d = rand(520, 950); x = clamp(p.x + Math.cos(a) * d, 120, WORLD - 120); y = clamp(p.y + Math.sin(a) * d, 120, WORLD - 120); }
  S.chests.push({ x, y, r: 24, free: false, warnCd: 0, bob: rand(0, 6) });
}

// ---------- Input ----------
const keys = {};
let joyVec = { x: 0, y: 0, active: false };
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  keys[k] = true;
  if (k === "m") toggleMute();
  if ((k === "p" || k === "escape")) {
    if (gameState === "playing") pauseGame();
    else if (gameState === "paused") resumeGame();
  }
  if ((k === "shift" || k === " ") && gameState === "playing") tryDash();
  if (gameState === "levelup" && ["1", "2", "3"].includes(k)) pickCard(parseInt(k, 10) - 1);
});
window.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });
document.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
document.addEventListener("gesturestart", e => e.preventDefault());

// Joystick sentuh
const joyEl = $("joy"), knobEl = $("knob");
let joyId = null;
function joySet(dx, dy) {
  const len = Math.hypot(dx, dy), max = 44;
  const cl = len > max ? max / len : 1;
  knobEl.style.transform = `translate(calc(-50% + ${dx * cl}px), calc(-50% + ${dy * cl}px))`;
  if (len > 10) { joyVec.x = dx / Math.max(len, 1); joyVec.y = dy / Math.max(len, 1); joyVec.active = true; }
  else { joyVec.x = 0; joyVec.y = 0; joyVec.active = false; }
}
joyEl.addEventListener("pointerdown", e => { joyId = e.pointerId; joyEl.setPointerCapture(joyId); const r = joyEl.getBoundingClientRect(); joySet(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); });
joyEl.addEventListener("pointermove", e => { if (e.pointerId !== joyId) return; const r = joyEl.getBoundingClientRect(); joySet(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); });
const joyEnd = e => { if (e.pointerId === joyId) { joyId = null; joySet(0, 0); } };
joyEl.addEventListener("pointerup", joyEnd); joyEl.addEventListener("pointercancel", joyEnd);
$("dashBtn").addEventListener("pointerdown", e => { e.preventDefault(); if (gameState === "playing") tryDash(); });
window.addEventListener("touchstart", () => { if (gameState === "playing") showTouchControls(); }, { passive: true });
function showTouchControls() { joyEl.classList.remove("hidden"); $("dashBtn").classList.remove("hidden"); }
if (window.matchMedia && window.matchMedia("(hover: none)").matches) showTouchControls();

function moveInput() {
  let x = 0, y = 0;
  if (keys["a"] || keys["arrowleft"]) x -= 1;
  if (keys["d"] || keys["arrowright"]) x += 1;
  if (keys["w"] || keys["arrowup"]) y -= 1;
  if (keys["s"] || keys["arrowdown"]) y += 1;
  if (x === 0 && y === 0 && joyVec.active) { x = joyVec.x; y = joyVec.y; }
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  return { x, y };
}
function tryDash() {
  const p = S.p;
  if (p.dashCd > 0 || p.dashT > 0) return;
  const m = moveInput();
  if (m.x !== 0 || m.y !== 0) { p.dashDx = m.x; p.dashDy = m.y; }
  else { p.dashDx = p.face; p.dashDy = 0; }
  const len = Math.hypot(p.dashDx, p.dashDy) || 1;
  p.dashDx /= len; p.dashDy /= len;
  p.dashT = 0.18; p.dashCd = p.dashCdMax; p.iframes = Math.max(p.iframes, 0.28);
  sfx("dash");
  burst(p.x, p.y, 10, "#aee9ff", 130);
}

// ---------- Musuh ----------
function difficulty() { return 1 + S.time / 75 + S.greed * 0.35 + (S.endless ? (S.time - 600) / 120 : 0); }
function pickEnemyType() {
  const t = S.time;
  const pool = [["slime", 10]];
  if (t > 20) pool.push(["goblin", 7]);
  if (t > 60) pool.push(["bat", 6], ["skeleton", 6]);
  if (t > 130) pool.push(["ghost", 5], ["mage", 4]);
  if (t > 200) pool.push(["orc", 3.5]);
  if (t > 330) pool.push(["orc", 3], ["mage", 3], ["ghost", 3]);
  let total = 0; for (const p of pool) total += p[1];
  let r = Math.random() * total;
  for (const p of pool) { r -= p[1]; if (r <= 0) return p[0]; }
  return "slime";
}
function spawnEnemy(type, opts) {
  opts = opts || {};
  if (S.enemies.length >= MAX_ENEMIES && !opts.boss) return null;
  const base = ENEMY_TYPES[type], p = S.p, d = difficulty();
  let x = opts.x, y = opts.y;
  if (x === undefined) {
    const a = rand(0, Math.PI * 2), dist = Math.max(VW, VH) / 2 + rand(60, 220);
    x = clamp(p.x + Math.cos(a) * dist, 40, WORLD - 40);
    y = clamp(p.y + Math.sin(a) * dist, 40, WORLD - 40);
  }
  const elite = !!opts.elite, boss = !!opts.boss;
  const hpMul = (1 + (d - 1) * 0.85) * (elite ? 14 : 1) * (boss ? 1 : 1);
  const e = {
    type, x, y, vx: 0, vy: 0, elite, boss, final: !!opts.final,
    r: base.r * (elite ? 1.7 : 1) * (boss ? 2.6 : 1),
    maxHp: boss ? opts.hp : base.hp * hpMul,
    speed: base.speed * rand(0.88, 1.12) * (1 + Math.min(0.45, S.time / 1400)) * (elite ? 0.85 : 1),
    dmg: base.dmg * (1 + (d - 1) * 0.32) * (elite ? 1.8 : 1) * (boss ? 2.2 : 1),
    xp: base.xp * (elite ? 12 : 1), goldChance: Math.min(0.95, base.gold + S.greed * 0.08),
    flash: 0, slowT: 0, slowMul: 1, touchCd: 0, shootCd: rand(1, 2.4), axeCd: 0,
    seed: rand(0, 100), knockX: 0, knockY: 0, dead: false, challenge: !!opts.challenge,
    atkT: 3, atkState: "", atkTimer: 0, chargeDx: 0, chargeDy: 0,
  };
  e.hp = e.maxHp;
  S.enemies.push(e);
  return e;
}
function spawnBoss(final) {
  const p = S.p, a = rand(0, Math.PI * 2);
  const n = S.bossCount + 1;
  const hp = final ? 5200 + S.greed * 600 : 750 * Math.pow(2.1, n - 1) + S.time * 2.2;
  const b = spawnEnemy(final ? "orc" : choice(["orc", "ghost", "skeleton"]), {
    boss: true, final, hp,
    x: clamp(p.x + Math.cos(a) * 560, 80, WORLD - 80),
    y: clamp(p.y + Math.sin(a) * 560, 80, WORLD - 80),
  });
  if (!b) return;
  b.name = final ? "👑 RAJA GEBUK TERAKHIR" : "👹 BOSS " + ["RAKSASA", "KUTUKAN", "KELAM", "PURBA"][Math.min(3, n - 1)];
  S.boss = b; S.bossCount++;
  banner(final ? "👑 BOSS TERAKHIR DATANG!" : "👹 BOSS DATANG!", 3000);
  sfx("boss"); cam.shake = Math.max(cam.shake, 14);
  $("bossname").textContent = b.name;
  $("bossbar").classList.remove("hidden");
}
function nearestEnemies(x, y, range, count) {
  const arr = [];
  const r2 = range * range;
  for (const e of S.enemies) {
    if (e.dead) continue;
    const d2 = dist2(x, y, e.x, e.y);
    if (d2 <= r2) arr.push([d2, e]);
  }
  arr.sort((a, b) => a[0] - b[0]);
  return arr.slice(0, count).map(v => v[1]);
}

// ---------- Efek / partikel / angka damage ----------
function burst(x, y, n, color, speed) {
  for (let i = 0; i < n && S.particles.length < MAX_PARTICLES; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(speed * 0.3, speed);
    S.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: rand(0.25, 0.6), maxLife: 0.6, color, size: randi(3, 6) });
  }
}
function dmgNum(x, y, val, crit, color) {
  if (S.dmgNums.length >= MAX_DMGNUM) S.dmgNums.shift();
  S.dmgNums.push({ x: x + rand(-10, 10), y: y - 18, val: Math.round(val), crit: !!crit, color: color || (crit ? "#ffd93b" : "#ffffff"), life: 0.75 });
}

// ---------- Damage ----------
function damageEnemy(e, raw, kx, ky) {
  if (e.dead) return;
  const p = S.p;
  const crit = Math.random() < p.crit;
  const dmg = raw * p.dmgMul * rand(0.9, 1.1) * (crit ? p.critDmg : 1);
  e.hp -= dmg; e.flash = 0.09;
  if (kx !== undefined && !e.boss) { const kb = e.elite ? 60 : 190; e.knockX += kx * kb; e.knockY += ky * kb; }
  dmgNum(e.x, e.y - e.r, dmg, crit);
  burst(e.x, e.y, crit ? 7 : 3, crit ? "#ffd93b" : "#ff8fa3", 150);
  sfx(crit ? "crit" : "hit");
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  if (e.dead) return;
  e.dead = true;
  const p = S.p;
  p.kills++;
  burst(e.x, e.y, e.boss ? 60 : e.elite ? 30 : 11, e.elite || e.boss ? "#ffd968" : "#c8f7c5", 220);
  dropGem(e.x, e.y, "xp", e.xp);
  if (Math.random() < e.goldChance || e.elite || e.boss) {
    const g = e.boss ? randi(80, 140) : e.elite ? randi(30, 55) : randi(1, 4);
    dropGem(e.x + rand(-14, 14), e.y + rand(-14, 14), "gold", Math.round(g * (1 + S.greed * 0.25)));
  }
  const luckBonus = p.luck * 0.5;
  if (e.elite || Math.random() < 0.012 + luckBonus * 0.02) dropGem(e.x, e.y, "heart", Math.round(p.maxHp * 0.22));
  else if (Math.random() < 0.008 + luckBonus * 0.015) dropGem(e.x, e.y, choice(["magnet", "bomb", "freeze"]), 1);
  if (e.elite) { toast("⭐ Elite tumbang! Loot besar jatuh!"); sfx("chest"); }
  if (e.challenge) checkChallengeDone();
  if (e.boss) onBossKilled(e);
}
function onBossKilled(e) {
  S.boss = null;
  $("bossbar").classList.add("hidden");
  cam.shake = Math.max(cam.shake, 16); sfx("boom");
  for (let i = 0; i < 5; i++) dropGem(e.x + rand(-50, 50), e.y + rand(-50, 50), "xp", 10);
  spawnChest(false, e.x + 40, e.y); S.chests[S.chests.length - 1].free = true;
  if (e.final && !S.endless) { winGame(); return; }
  banner("🎉 BOSS TUMBANG! Chest gratis jatuh!", 2800);
  sfx("win");
}
function hurtPlayer(raw) {
  const p = S.p;
  if (p.iframes > 0 || p.dashT > 0 || S.over) return;
  const dmg = Math.max(1, raw - p.armor);
  p.hp -= dmg; p.iframes = 0.35; p.hurtT = 0.25;
  cam.shake = Math.max(cam.shake, 7);
  dmgNum(p.x, p.y - 24, dmg, false, "#ff6b81");
  burst(p.x, p.y, 8, "#ff4757", 170);
  sfx("hurt");
  if (p.hp <= 0) { p.hp = 0; gameOver(); }
}

// ---------- Drop / pickup ----------
function dropGem(x, y, kind, val) {
  if (kind === "xp" && S.gems.length >= MAX_GEMS) {
    // Gabung ke gem XP pertama supaya tidak meledak jumlahnya
    for (const g of S.gems) if (g.kind === "xp") { g.val += val; return; }
  }
  S.gems.push({ x: clamp(x, 30, WORLD - 30), y: clamp(y, 30, WORLD - 30), kind, val, vx: rand(-40, 40), vy: rand(-40, 40), bob: rand(0, 6), dead: false });
}
function gainXp(amount) {
  const p = S.p;
  p.xp += amount * p.xpMul;
  while (p.xp >= p.xpNext) {
    p.xp -= p.xpNext; p.level++;
    p.xpNext = Math.round(6 + p.level * 4.5 + Math.pow(p.level, 1.55));
    S.pendingLevels++;
  }
  if (S.pendingLevels > 0 && gameState === "playing") openLevelUp();
}
function collectGem(g) {
  const p = S.p;
  g.dead = true;
  if (g.kind === "xp") { gainXp(g.val); sfx("pickup"); }
  else if (g.kind === "gold") { p.gold += g.val; dmgNum(p.x, p.y - 26, g.val, false, "#ffd968"); sfx("gold"); }
  else if (g.kind === "heart") { p.hp = Math.min(p.maxHp, p.hp + g.val); toast("❤️ +" + g.val + " HP"); burst(p.x, p.y, 14, "#7bed6a", 140); sfx("shrine"); }
  else if (g.kind === "magnet") { S.magnetAllT = 2.5; banner("🧲 MAGNET XP!", 1600); sfx("shrine"); }
  else if (g.kind === "freeze") { S.freezeT = 3; banner("🥶 MUSUH MEMBEKU!", 1600); sfx("shrine"); }
  else if (g.kind === "bomb") {
    banner("💣 BOM LAYAR!", 1600); sfx("boom"); cam.shake = 18;
    S.effects.push({ kind: "ring", x: p.x, y: p.y, r: 10, maxR: Math.max(VW, VH) * 0.75, life: 0.5, color: "#ffb347" });
    const dmg = 160 + S.time * 1.4;
    for (const e of S.enemies.slice()) if (!e.dead && dist2(p.x, p.y, e.x, e.y) < Math.pow(Math.max(VW, VH) * 0.7, 2)) damageEnemy(e, e.boss ? dmg * 2 : dmg * 4);
  }
}

// ---------- Senjata auto-attack ----------
function weaponDamage(w, base) { return base * (1 + (w.lvl - 1) * 0.38); }
function fireWeapons(dt) {
  const p = S.p;
  for (const w of p.weapons) {
    w.cd -= dt * p.atkSpeedMul;
    if (w.id === "axe") { // orbit selalu aktif
      w.ang += dt * 3.4 * Math.min(1.6, p.atkSpeedMul);
      const count = 1 + Math.floor((w.lvl + 1) / 2), radius = 82 + w.lvl * 5;
      for (let i = 0; i < count; i++) {
        const a = w.ang + (i / count) * Math.PI * 2;
        const ax = p.x + Math.cos(a) * radius, ay = p.y + Math.sin(a) * radius;
        for (const e of S.enemies) {
          if (e.dead || e.axeCd > 0) continue;
          if (dist2(ax, ay, e.x, e.y) < Math.pow(e.r + 20, 2)) {
            e.axeCd = 0.38;
            damageEnemy(e, weaponDamage(w, 17), Math.cos(a), Math.sin(a));
          }
        }
        // kapak juga menghancurkan pot
        for (const pot of S.pots) if (dist2(ax, ay, pot.x, pot.y) < 32 * 32) breakPot(pot);
      }
      continue;
    }
    if (w.cd > 0) continue;
    if (w.id === "slash") {
      const near = nearestEnemies(p.x, p.y, 150 + w.lvl * 10, 1);
      // Tetap tebas walau kosong (arah hadap) supaya terasa hidup, tapi CD penuh hanya bila kena
      const ang = near.length ? Math.atan2(near[0].y - p.y, near[0].x - p.x) : (p.face > 0 ? 0 : Math.PI);
      const range = 118 + w.lvl * 9;
      S.effects.push({ kind: "slash", x: p.x, y: p.y, ang, r: range, life: 0.16, maxLife: 0.16 });
      let hitAny = false;
      for (const e of S.enemies) {
        if (e.dead) continue;
        const d2 = dist2(p.x, p.y, e.x, e.y);
        if (d2 > Math.pow(range + e.r, 2)) continue;
        let da = Math.atan2(e.y - p.y, e.x - p.x) - ang;
        while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
        if (Math.abs(da) < 1.25) { damageEnemy(e, weaponDamage(w, 24), Math.cos(ang), Math.sin(ang)); hitAny = true; }
      }
      for (const pot of S.pots) if (dist2(p.x, p.y, pot.x, pot.y) < Math.pow(range, 2)) breakPot(pot);
      w.cd = hitAny ? 0.85 : 0.35;
    } else if (w.id === "fire") {
      const targets = nearestEnemies(p.x, p.y, 560, 1 + Math.floor(w.lvl / 3));
      if (!targets.length) { w.cd = 0.15; continue; }
      for (const t of targets) {
        const a = Math.atan2(t.y - p.y, t.x - p.x);
        S.projs.push({ x: p.x, y: p.y - 10, vx: Math.cos(a) * 540, vy: Math.sin(a) * 540, r: 11, dmg: weaponDamage(w, 20), kind: "fire", life: 1.3, pierce: w.lvl >= 5 ? 1 : 0 });
      }
      w.cd = 0.8;
    } else if (w.id === "arrows") {
      const targets = nearestEnemies(p.x, p.y, 620, 2 + w.lvl);
      if (!targets.length) { w.cd = 0.15; continue; }
      for (const t of targets) {
        const a = Math.atan2(t.y - p.y, t.x - p.x) + rand(-0.05, 0.05);
        S.projs.push({ x: p.x, y: p.y - 10, vx: Math.cos(a) * 720, vy: Math.sin(a) * 720, r: 8, dmg: weaponDamage(w, 14), kind: "arrow", life: 1.1, pierce: 0 });
      }
      w.cd = 1.05;
    } else if (w.id === "bolt") {
      const inRange = nearestEnemies(p.x, p.y, 540, 40);
      if (!inRange.length) { w.cd = 0.2; continue; }
      const strikes = Math.min(inRange.length, 2 + w.lvl);
      const shuffled = inRange.slice();
      for (let i = 0; i < strikes; i++) {
        const idx = randi(0, shuffled.length - 1);
        const t = shuffled.splice(idx, 1)[0];
        S.effects.push({ kind: "bolt", x: t.x, y: t.y, life: 0.18, maxLife: 0.18, seed: rand(0, 100) });
        damageEnemy(t, weaponDamage(w, 32));
        burst(t.x, t.y, 6, "#ffe94d", 180);
      }
      sfx("zap");
      w.cd = 1.55;
    } else if (w.id === "nova") {
      const radius = 150 + w.lvl * 22;
      S.effects.push({ kind: "ring", x: p.x, y: p.y, r: 12, maxR: radius, life: 0.4, color: "#8be9ff" });
      for (const e of S.enemies) {
        if (e.dead) continue;
        if (dist2(p.x, p.y, e.x, e.y) < Math.pow(radius + e.r, 2)) {
          e.slowT = 2.2; e.slowMul = 0.55;
          const a = Math.atan2(e.y - p.y, e.x - p.x);
          damageEnemy(e, weaponDamage(w, 17), Math.cos(a) * 0.7, Math.sin(a) * 0.7);
        }
      }
      w.cd = 3.1;
    }
  }
}
function breakPot(pot) {
  if (pot.dead) return;
  pot.dead = true;
  burst(pot.x, pot.y, 10, "#d98a4b", 160);
  sfx("pot");
  const roll = Math.random();
  if (roll < 0.55) dropGem(pot.x, pot.y, "gold", randi(3, 9));
  else if (roll < 0.8) dropGem(pot.x, pot.y, "xp", randi(2, 5));
  else if (roll < 0.9) dropGem(pot.x, pot.y, "heart", 15);
  else dropGem(pot.x, pot.y, choice(["magnet", "bomb", "freeze"]), 1);
  setTimeout(() => { if (S && !S.over) spawnPot(false); }, 4000);
}

// ---------- Level-up draft ----------
let currentCards = [];
function rollRarity() {
  const luck = S.p.luck;
  const weights = RARITIES.map((r, i) => r.weight * (1 + luck * i * 0.9));
  let total = 0; for (const w of weights) total += w;
  let roll = Math.random() * total;
  for (let i = 0; i < RARITIES.length; i++) { roll -= weights[i]; if (roll <= 0) return RARITIES[i]; }
  return RARITIES[0];
}
function makeDraft() {
  const p = S.p, pool = [];
  const owned = p.weapons.map(w => w.id);
  if (p.weapons.length < 4) for (const id in WEAPONS) if (!owned.includes(id)) pool.push({ kind: "newWeapon", id });
  for (const w of p.weapons) if (w.lvl < 8) pool.push({ kind: "upWeapon", id: w.id });
  for (const t of TOMES) pool.push({ kind: "tome", id: t.id });
  const cards = [], used = new Set();
  let guard = 0;
  while (cards.length < 3 && guard++ < 200) {
    const c = choice(pool);
    const key = c.kind + ":" + c.id;
    if (used.has(key)) continue;
    used.add(key);
    c.rarity = rollRarity();
    cards.push(c);
  }
  return cards;
}
function cardInfo(c) {
  const p = S.p, r = c.rarity;
  if (c.kind === "newWeapon") {
    const w = WEAPONS[c.id];
    const startLvl = r.id === "legendary" ? 3 : r.id === "epic" ? 2 : 1;
    return { icon: w.icon, title: w.name, desc: "SENJATA BARU Lv " + startLvl + "!\n" + w.desc + (p.weapons.length >= 3 ? "\n(Slot senjata terakhir)" : "") };
  }
  if (c.kind === "upWeapon") {
    const w = WEAPONS[c.id], cur = p.weapons.find(x => x.id === c.id);
    const bonus = r.id === "legendary" ? "\n+8% damage permanen!" : r.id === "epic" ? "\n+4% damage permanen!" : "";
    return { icon: w.icon, title: w.name + " Lv " + cur.lvl + "→" + (cur.lvl + 1), desc: "+38% damage senjata ini." + bonus };
  }
  const t = TOMES.find(x => x.id === c.id);
  return { icon: t.icon, title: t.name, desc: t.fmt(t.base * r.mult) + " (permanen)" };
}
function openLevelUp() {
  gameState = "levelup";
  currentCards = makeDraft();
  const wrap = $("cards");
  wrap.innerHTML = "";
  currentCards.forEach((c, i) => {
    const info = cardInfo(c);
    const btn = document.createElement("button");
    btn.className = "card r-" + c.rarity.id;
    btn.innerHTML = `<div class="icon">${info.icon}</div><div class="rarity">${c.rarity.name}</div><h3>${info.title}</h3><div class="desc">${info.desc.replace(/\n/g, "<br>")}</div><div class="key">Tombol ${i + 1}</div>`;
    btn.addEventListener("click", () => pickCard(i));
    wrap.appendChild(btn);
  });
  $("levelup").classList.remove("hidden");
  sfx("levelup");
  burst(S.p.x, S.p.y, 26, "#ffd968", 240);
}
function pickCard(i) {
  if (gameState !== "levelup" || !currentCards[i]) return;
  const c = currentCards[i], p = S.p, r = c.rarity;
  if (c.kind === "newWeapon") {
    const startLvl = r.id === "legendary" ? 3 : r.id === "epic" ? 2 : 1;
    p.weapons.push({ id: c.id, lvl: startLvl, cd: 0.2, ang: 0 });
  } else if (c.kind === "upWeapon") {
    const w = p.weapons.find(x => x.id === c.id);
    if (w) w.lvl = Math.min(8, w.lvl + 1);
    if (r.id === "epic") p.dmgMul += 0.04;
    if (r.id === "legendary") p.dmgMul += 0.08;
  } else {
    const t = TOMES.find(x => x.id === c.id), v = t.base * r.mult;
    if (t.id === "dmg") p.dmgMul += v;
    else if (t.id === "as") p.atkSpeedMul += v;
    else if (t.id === "crit") p.crit += v;
    else if (t.id === "speed") p.speedMul += v;
    else if (t.id === "armor") p.armor += Math.round(v);
    else if (t.id === "magnet") p.magnetMul += v;
    else if (t.id === "xp") p.xpMul += v;
    else if (t.id === "regen") p.regen += v;
    else if (t.id === "luck") p.luck += v;
    else if (t.id === "hp") { p.maxHp += Math.round(v); p.hp = Math.min(p.maxHp, p.hp + Math.round(v)); }
  }
  updateWeaponIcons();
  S.pendingLevels--;
  if (S.pendingLevels > 0) { openLevelUp(); return; }
  $("levelup").classList.add("hidden");
  gameState = "playing";
  updateHUD(true);
}

// ---------- Chest / Shrine / Portal ----------
const SHRINE_INFO = {
  charge:    { icon: "⛩️", name: "Shrine Berkah",   desc: "Berdiri di lingkaran!" },
  magnet:    { icon: "🧲", name: "Shrine Magnet",   desc: "Sedot semua XP!" },
  greed:     { icon: "💰", name: "Shrine Keserakahan", desc: "Musuh lebih kuat, loot lebih banyak!" },
  challenge: { icon: "⚔️", name: "Shrine Tantangan", desc: "Kalahkan elite, dapat chest gratis!" },
};
function openChest(chest) {
  const p = S.p;
  chest.dead = true;
  if (!chest.free) { p.gold -= chestCost(); S.chestOpened++; }
  // Item lebih bagus bila luck tinggi: peluang item kedua
  const item = choice(CHEST_ITEMS);
  item.apply(p);
  p.items.push(item.name);
  let extra = "";
  if (Math.random() < 0.12 + p.luck * 0.5) {
    const item2 = choice(CHEST_ITEMS);
    item2.apply(p); p.items.push(item2.name);
    extra = " + " + item2.icon + " " + item2.name + "!";
  }
  toast("🧰 " + item.icon + " " + item.name + " — " + item.desc + extra, 3400);
  burst(chest.x, chest.y, 30, "#ffd968", 260);
  sfx("chest");
  updateHUD(true);
}
function activateShrine(sh) {
  const p = S.p;
  sh.cd = 100; sh.progress = 0;
  if (sh.type === "magnet") { S.magnetAllT = 3; banner("🧲 SHRINE MAGNET!", 2000); }
  else if (sh.type === "greed") { S.greed++; banner("💰 KESERAKAHAN Lv " + S.greed + "! Loot naik, musuh menguat!", 2800); }
  else if (sh.type === "charge") {
    const buffs = [
      () => { p.dmgMul += 0.07; return "+7% damage permanen"; },
      () => { p.maxHp += 15; p.hp = Math.min(p.maxHp, p.hp + 30); return "+15 HP maks & sembuh 30"; },
      () => { p.speedMul += 0.05; return "+5% kecepatan gerak"; },
      () => { p.crit += 0.05; return "+5% crit"; },
      () => { p.armor += 1; return "+1 armor"; },
      () => { p.atkSpeedMul += 0.06; return "+6% kecepatan serang"; },
    ];
    toast("⛩️ Berkah shrine: " + choice(buffs)() + "!", 3200);
  } else if (sh.type === "challenge") {
    sh.active = true; sh.challengeLeft = 3;
    banner("⚔️ TANTANGAN! Kalahkan 3 elite!", 2800);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      spawnEnemy(choice(["orc", "skeleton", "ghost"]), { elite: true, challenge: true, x: sh.x + Math.cos(a) * 190, y: sh.y + Math.sin(a) * 190 });
    }
    sfx("boss");
    return; // cd diatur setelah tantangan selesai
  }
  burst(sh.x, sh.y, 34, "#cf8bff", 260);
  sfx("shrine");
}
function checkChallengeDone() {
  for (const sh of S.shrines) {
    if (sh.type === "challenge" && sh.active) {
      sh.challengeLeft--;
      if (sh.challengeLeft <= 0) {
        sh.active = false; sh.cd = 100;
        spawnChest(false, sh.x + 50, sh.y);
        S.chests[S.chests.length - 1].free = true;
        banner("🏆 TANTANGAN MENANG! Chest gratis!", 2800);
        sfx("win");
      }
    }
  }
}
function updateInteractables(dt) {
  const p = S.p;
  // Chest: sentuh untuk membuka (bayar gold)
  for (const c of S.chests) {
    if (c.dead) continue;
    c.warnCd -= dt;
    if (dist2(p.x, p.y, c.x, c.y) < Math.pow(p.r + c.r + 14, 2)) {
      if (c.free || p.gold >= chestCost()) openChest(c);
      else if (c.warnCd <= 0) { c.warnCd = 2.5; toast("🧰 Chest butuh " + chestCost() + " gold (kamu punya " + p.gold + ")", 2200); }
    }
  }
  S.chests = S.chests.filter(c => !c.dead);
  // Shrine
  for (const sh of S.shrines) {
    if (sh.cd > 0) { sh.cd -= dt; continue; }
    if (sh.active) continue;
    const d2 = dist2(p.x, p.y, sh.x, sh.y);
    if (sh.type === "charge") {
      if (d2 < 95 * 95) {
        sh.progress += dt / 3;
        if (Math.random() < 0.3) burst(p.x + rand(-30, 30), p.y + rand(-30, 30), 1, "#cf8bff", 60);
        if (sh.progress >= 1) activateShrine(sh);
      } else sh.progress = Math.max(0, sh.progress - dt * 0.4);
    } else if (d2 < Math.pow(p.r + 34, 2)) {
      activateShrine(sh);
    }
  }
  // Portal teleport berpasangan
  S.portalCd -= dt;
  if (S.portalCd <= 0) {
    for (const po of S.portals) {
      if (dist2(p.x, p.y, po.x, po.y) < 42 * 42) {
        const dest = S.portals[po.pair];
        burst(p.x, p.y, 24, "#38e1ff", 240);
        p.x = dest.x; p.y = dest.y + 60;
        cam.x = p.x; cam.y = p.y;
        S.portalCd = 2.5;
        banner("🌀 PORTAL!", 1300); sfx("shrine");
        burst(p.x, p.y, 24, "#38e1ff", 240);
        break;
      }
    }
  }
}

// ---------- Update utama ----------
function update(dt) {
  const p = S.p;
  S.time += dt;
  if (S.freezeT > 0) S.freezeT -= dt;
  if (S.magnetAllT > 0) S.magnetAllT -= dt;

  // --- Pemain ---
  const m = moveInput();
  p.moving = (m.x !== 0 || m.y !== 0);
  if (p.moving) { p.moveAng = Math.atan2(m.y, m.x); if (m.x !== 0) p.face = m.x > 0 ? 1 : -1; p.walkT += dt * 11; }
  let spd = p.speed * p.speedMul;
  if (p.dashT > 0) {
    p.dashT -= dt;
    p.x += p.dashDx * 780 * dt; p.y += p.dashDy * 780 * dt;
    burst(p.x, p.y, 2, "#aee9ff", 40);
  } else {
    p.x += m.x * spd * dt; p.y += m.y * spd * dt;
  }
  p.x = clamp(p.x, 36, WORLD - 36); p.y = clamp(p.y, 36, WORLD - 36);
  // Collision ringan dengan props
  for (const prop of S.props) {
    const dx = p.x - prop.x, dy = p.y - prop.y, rr = p.r + prop.r - 4;
    if (Math.abs(dx) > rr || Math.abs(dy) > rr) continue;
    const d2 = dx * dx + dy * dy;
    if (d2 < rr * rr && d2 > 0.01) {
      const d = Math.sqrt(d2);
      p.x = prop.x + (dx / d) * rr; p.y = prop.y + (dy / d) * rr;
    }
  }
  // Pot: tabrak untuk menghancurkan
  for (const pot of S.pots) if (!pot.dead && dist2(p.x, p.y, pot.x, pot.y) < Math.pow(p.r + pot.r, 2)) breakPot(pot);
  S.pots = S.pots.filter(pot => !pot.dead);

  if (p.dashCd > 0) p.dashCd -= dt;
  if (p.iframes > 0) p.iframes -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;
  if (p.regen > 0) p.hp = Math.min(p.maxHp, p.hp + p.regen * dt);

  const b = biomeAt(p.x, p.y);
  if (b !== S.biome) { S.biome = b; banner(BIOME_NAMES[b], 1800); }

  fireWeapons(dt);
  updateInteractables(dt);

  // --- Spawner & event ---
  S.spawnT -= dt;
  if (S.spawnT <= 0) {
    const interval = Math.max(0.22, 1.15 - S.time / 420 - S.greed * 0.06);
    S.spawnT = interval;
    const batch = 1 + Math.floor(S.time / 55) + S.greed;
    for (let i = 0; i < batch; i++) spawnEnemy(pickEnemyType());
  }
  S.eliteT -= dt;
  if (S.eliteT <= 0) {
    S.eliteT = rand(65, 85);
    spawnEnemy(choice(["orc", "skeleton", "ghost", "mage"]), { elite: true });
    banner("⭐ ELITE MUNCUL!", 2000); sfx("boss");
  }
  S.swarmT -= dt;
  if (S.swarmT <= 0) {
    S.swarmT = rand(80, 100);
    banner("⚠️ GEROMBOLAN DATANG! ⚠️", 2600); sfx("boss"); cam.shake = Math.max(cam.shake, 8);
    const n = Math.min(46, 22 + Math.floor(S.time / 18));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      spawnEnemy(choice(["slime", "goblin", "bat"]), { x: clamp(p.x + Math.cos(a) * 620, 40, WORLD - 40), y: clamp(p.y + Math.sin(a) * 620, 40, WORLD - 40) });
    }
  }
  S.chestT -= dt;
  if (S.chestT <= 0) { S.chestT = 45; if (S.chests.length < 5) spawnChest(false); }
  // Boss tiap 3 menit, final di menit 10
  if (!S.finalSpawned && S.time >= 600 && !S.boss) {
    // Tunggu boss reguler tumbang dulu bila masih hidup di menit 10
    S.finalSpawned = true;
    spawnBoss(true);
  } else if (!S.boss && (S.time < 600 || S.endless)) {
    S.bossT -= dt;
    if (S.bossT <= 0) { S.bossT = 180; spawnBoss(S.finalSpawned && S.endless ? Math.random() < 0.4 : false); }
  }

  // --- Musuh AI ---
  const frozen = S.freezeT > 0;
  for (const e of S.enemies) {
    if (e.dead) continue;
    if (e.flash > 0) e.flash -= dt;
    if (e.touchCd > 0) e.touchCd -= dt;
    if (e.axeCd > 0) e.axeCd -= dt;
    if (e.slowT > 0) e.slowT -= dt; else e.slowMul = 1;
    const dx = p.x - e.x, dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    let mx = dx / d, my = dy / d;
    if (e.type === "bat") { // zigzag
      const wob = Math.sin(S.time * 6 + e.seed) * 0.85;
      const px2 = -my * wob, py2 = mx * wob;
      mx += px2; my += py2;
      const l = Math.hypot(mx, my) || 1; mx /= l; my /= l;
    }
    if (e.type === "mage" && d < 300) { mx = -mx * 0.7; my = -my * 0.7; } // jaga jarak
    let es = e.speed * e.slowMul * (frozen ? 0 : 1);
    if (e.boss) es = bossAI(e, dt, d, mx, my, frozen);
    else { e.x += mx * es * dt; e.y += my * es * dt; }
    e.x += e.knockX * dt; e.y += e.knockY * dt;
    e.knockX *= Math.pow(0.001, dt); e.knockY *= Math.pow(0.001, dt);
    e.x = clamp(e.x, 30, WORLD - 30); e.y = clamp(e.y, 30, WORLD - 30);
    e.face = dx > 0 ? 1 : -1;
    // Mage menembak
    if (e.type === "mage" && !frozen && d < 520) {
      e.shootCd -= dt;
      if (e.shootCd <= 0) {
        e.shootCd = rand(2.1, 2.9);
        const a = Math.atan2(dy, dx);
        S.eprojs.push({ x: e.x, y: e.y - 8, vx: Math.cos(a) * 265, vy: Math.sin(a) * 265, r: 9, dmg: e.dmg * 1.15, life: 3.2, kind: "orb" });
      }
    }
    // Sentuhan = damage
    if (d < e.r + p.r && e.touchCd <= 0) {
      e.touchCd = 0.65;
      hurtPlayer(e.dmg);
    }
  }
  S.enemies = S.enemies.filter(e => !e.dead);

  // --- Proyektil pemain ---
  for (const pr of S.projs) {
    pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
    if (pr.kind === "fire" && Math.random() < 0.7) burst(pr.x, pr.y, 1, "#ff9f43", 30);
    for (const e of S.enemies) {
      if (e.dead) continue;
      if (dist2(pr.x, pr.y, e.x, e.y) < Math.pow(pr.r + e.r, 2)) {
        const a = Math.atan2(pr.vy, pr.vx);
        damageEnemy(e, pr.dmg, Math.cos(a) * 0.6, Math.sin(a) * 0.6);
        if (pr.pierce > 0) pr.pierce--; else { pr.life = 0; }
        break;
      }
    }
    for (const pot of S.pots) if (!pot.dead && dist2(pr.x, pr.y, pot.x, pot.y) < 24 * 24) { breakPot(pot); pr.life = 0; }
  }
  S.projs = S.projs.filter(pr => pr.life > 0);
  S.pots = S.pots.filter(pot => !pot.dead);
  // --- Proyektil musuh ---
  for (const pr of S.eprojs) {
    pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
    if (dist2(pr.x, pr.y, p.x, p.y) < Math.pow(pr.r + p.r - 4, 2)) { hurtPlayer(pr.dmg); pr.life = 0; }
  }
  S.eprojs = S.eprojs.filter(pr => pr.life > 0);

  // --- Gem / drop: magnet & ambil ---
  const magnetR = 105 * p.magnetMul;
  for (const g of S.gems) {
    if (g.dead) continue;
    g.bob += dt * 5;
    const d2 = dist2(p.x, p.y, g.x, g.y);
    const pull = S.magnetAllT > 0 && g.kind === "xp" ? 2600 : magnetR;
    if (d2 < pull * pull) {
      const d = Math.sqrt(d2) || 1;
      const sp = S.magnetAllT > 0 && g.kind === "xp" ? 900 : 520;
      g.vx = ((p.x - g.x) / d) * sp; g.vy = ((p.y - g.y) / d) * sp;
    } else { g.vx *= Math.pow(0.01, dt); g.vy *= Math.pow(0.01, dt); }
    g.x += g.vx * dt; g.y += g.vy * dt;
    if (d2 < Math.pow(p.r + 16, 2)) collectGem(g);
  }
  S.gems = S.gems.filter(g => !g.dead);

  // --- Partikel, angka, efek ---
  for (const pt of S.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt; }
  S.particles = S.particles.filter(pt => pt.life > 0);
  for (const dn of S.dmgNums) { dn.y -= 52 * dt; dn.life -= dt; }
  S.dmgNums = S.dmgNums.filter(dn => dn.life > 0);
  for (const ef of S.effects) {
    ef.life -= dt;
    if (ef.kind === "ring") ef.r += (ef.maxR - ef.r) * Math.min(1, dt * 14);
  }
  S.effects = S.effects.filter(ef => ef.life > 0);

  // Kamera
  cam.x += (p.x - cam.x) * Math.min(1, dt * 7);
  cam.y += (p.y - cam.y) * Math.min(1, dt * 7);
  if (cam.shake > 0) cam.shake = Math.max(0, cam.shake - dt * 42);

  updateHUD(false);
}

function bossAI(e, dt, d, mx, my, frozen) {
  const p = S.p;
  if (frozen) return 0;
  e.atkT -= dt;
  if (e.atkState === "telegraph") {
    e.atkTimer -= dt;
    if (e.atkTimer <= 0) { e.atkState = "charging"; e.atkTimer = 0.55; sfx("boss"); }
    return 0;
  }
  if (e.atkState === "charging") {
    e.atkTimer -= dt;
    e.x += e.chargeDx * 560 * dt; e.y += e.chargeDy * 560 * dt;
    burst(e.x, e.y, 2, "#ff8fa3", 90);
    if (e.atkTimer <= 0) e.atkState = "";
    return 0;
  }
  if (e.atkT <= 0) {
    e.atkT = e.final ? rand(2.2, 3.2) : rand(3, 4.2);
    const atk = choice(["charge", "spread", "summon"]);
    if (atk === "charge") {
      e.atkState = "telegraph"; e.atkTimer = 0.65;
      const a = Math.atan2(p.y - e.y, p.x - e.x);
      e.chargeDx = Math.cos(a); e.chargeDy = Math.sin(a);
      banner("⚠️ BOSS MENYERUDUK!", 1100);
    } else if (atk === "spread") {
      const base = Math.atan2(p.y - e.y, p.x - e.x), n = e.final ? 14 : 10;
      for (let i = 0; i < n; i++) {
        const a = base + (i - (n - 1) / 2) * 0.22;
        S.eprojs.push({ x: e.x, y: e.y - 10, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, r: 10, dmg: e.dmg * 0.8, life: 3.4, kind: "orb" });
      }
      sfx("zap");
    } else {
      banner("👹 BOSS MEMANGGIL PASUKAN!", 1400);
      for (let i = 0; i < (e.final ? 7 : 5); i++) {
        const a = rand(0, Math.PI * 2);
        spawnEnemy(pickEnemyType(), { x: clamp(e.x + Math.cos(a) * 130, 40, WORLD - 40), y: clamp(e.y + Math.sin(a) * 130, 40, WORLD - 40) });
      }
    }
  }
  e.x += mx * e.speed * e.slowMul * dt;
  e.y += my * e.speed * e.slowMul * dt;
  return e.speed;
}

// ---------- HUD ----------
let hudT = 0, miniT = 0, bannerTimer = null, toastTimer = null;
function banner(text, ms) {
  const el = $("banner");
  el.textContent = text;
  el.classList.remove("hidden");
  el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => el.classList.add("hidden"), ms || 2200);
}
function toast(text, ms) {
  const el = $("toast");
  el.textContent = text;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), ms || 2800);
}
function updateWeaponIcons() {
  if (!S) return;
  $("weaponIcons").innerHTML = S.p.weapons.map(w =>
    `<span class="wicon" title="${WEAPONS[w.id].name}">${WEAPONS[w.id].icon}<small>Lv${w.lvl}</small></span>`).join("");
}
function updateHUD(force) {
  if (!S) return;
  const now = performance.now();
  if (!force && now - hudT < 90) return;
  hudT = now;
  const p = S.p;
  $("hpfill").style.width = clamp(p.hp / p.maxHp * 100, 0, 100) + "%";
  $("hplabel").textContent = Math.ceil(p.hp) + " / " + Math.round(p.maxHp);
  $("xpfill").style.width = clamp(p.xp / p.xpNext * 100, 0, 100) + "%";
  $("xplabel").textContent = "Lv " + p.level + (S.greed > 0 ? "   💰 Keserakahan " + S.greed : "") + (S.endless ? "   ♾️ ENDLESS" : "");
  $("dashfill").style.width = (p.dashCd <= 0 ? 100 : clamp((1 - p.dashCd / p.dashCdMax) * 100, 0, 100)) + "%";
  $("timer").textContent = fmtTime(S.time);
  $("timer").style.color = S.time >= 570 && !S.endless ? "#ff6b81" : "#fff";
  $("killCount").textContent = "💀 " + p.kills;
  $("goldCount").textContent = "🪙 " + p.gold;
  if (S.boss && !S.boss.dead) $("bossfill").style.width = clamp(S.boss.hp / S.boss.maxHp * 100, 0, 100) + "%";
  if (now - miniT > 150) { miniT = now; drawMinimap(); }
}
function drawMinimap() {
  const W = mini.width, sc = W / WORLD;
  mctx.fillStyle = "#3f9e3a"; mctx.fillRect(0, 0, W, W);
  mctx.fillStyle = "#226b34"; mctx.fillRect(0, 0, 2150 * sc, 2150 * sc);
  mctx.fillStyle = "#dfeef7"; mctx.fillRect(4250 * sc, 0, W, 2150 * sc);
  mctx.fillStyle = "#e0c078"; mctx.fillRect(0, 4250 * sc, 2150 * sc, W);
  mctx.fillStyle = "#5a2c2c"; mctx.fillRect(4250 * sc, 4250 * sc, W, W);
  const dot = (x, y, color, size) => { mctx.fillStyle = color; mctx.fillRect(x * sc - size / 2, y * sc - size / 2, size, size); };
  for (const po of S.portals) dot(po.x, po.y, "#38e1ff", 5);
  for (const c of S.chests) dot(c.x, c.y, "#ffd968", 5);
  for (const sh of S.shrines) if (sh.cd <= 0) dot(sh.x, sh.y, "#cf8bff", 5);
  for (const e of S.enemies) if (e.elite) dot(e.x, e.y, "#ff9f43", 5);
  if (S.boss && !S.boss.dead) dot(S.boss.x, S.boss.y, "#ff2e4d", 9);
  dot(S.p.x, S.p.y, "#ffffff", 6);
  mctx.strokeStyle = "#000"; mctx.strokeRect(0.5, 0.5, W - 1, W - 1);
}

// ---------- Alur game ----------
function bestScore() { return parseInt(localStorage.getItem("gebukara_best") || "0", 10) || 0; }
function calcScore() {
  const p = S.p;
  return Math.round(p.kills * 10 + p.gold * 2 + p.level * 100 + S.time * 5 + S.bossCount * 500 + (S.finalSpawned && !S.boss ? 3000 : 0));
}
function saveBest() {
  const sc = calcScore();
  if (sc > bestScore()) localStorage.setItem("gebukara_best", String(sc));
  return sc;
}
function statsHTML() {
  const p = S.p, sc = calcScore();
  return `⏱️ Waktu bertahan <b>${fmtTime(S.time)}</b><br>` +
    `💀 Monster tumbang <b>${p.kills}</b><br>` +
    `⭐ Level <b>${p.level}</b><br>` +
    `🪙 Gold terkumpul <b>${p.gold}</b><br>` +
    `🧰 Chest dibuka <b>${S.chestOpened}</b><br>` +
    `🏆 SKOR <b>${sc.toLocaleString("id-ID")}</b><br>` +
    `👑 Skor terbaik <b>${Math.max(bestScore(), sc).toLocaleString("id-ID")}</b>`;
}
function hideAllOverlays() {
  ["menu", "levelup", "pauseOv", "overOv", "winOv"].forEach(id => $(id).classList.add("hidden"));
}
function startGame() {
  audioInit();
  hideAllOverlays();
  $("hud").classList.remove("hidden");
  if (window.matchMedia && window.matchMedia("(hover: none)").matches) showTouchControls();
  newRun(selectedHero);
  gameState = "playing";
}
function toMenu() {
  hideAllOverlays();
  $("hud").classList.add("hidden");
  joyEl.classList.add("hidden"); $("dashBtn").classList.add("hidden");
  $("menu").classList.remove("hidden");
  $("bestScore").textContent = bestScore() > 0 ? "👑 Skor terbaik: " + bestScore().toLocaleString("id-ID") : "";
  gameState = "menu";
  S = null;
}
function pauseGame() {
  if (gameState !== "playing") return;
  gameState = "paused";
  const p = S.p;
  const itemCounts = {};
  for (const n of p.items) itemCounts[n] = (itemCounts[n] || 0) + 1;
  $("buildList").innerHTML =
    "<h4>⚔️ SENJATA (" + p.weapons.length + "/4)</h4>" +
    p.weapons.map(w => WEAPONS[w.id].icon + " " + WEAPONS[w.id].name + " Lv " + w.lvl).join("<br>") +
    "<h4>📊 STAT</h4>" +
    "Damage ×" + p.dmgMul.toFixed(2) + " · Serang ×" + p.atkSpeedMul.toFixed(2) +
    " · Crit " + Math.round(p.crit * 100) + "%<br>Gerak ×" + p.speedMul.toFixed(2) +
    " · Armor " + p.armor + " · Magnet ×" + p.magnetMul.toFixed(1) +
    "<br>XP ×" + p.xpMul.toFixed(2) + " · Regen " + p.regen.toFixed(1) + "/dtk · Hoki " + Math.round(p.luck * 100) + "%" +
    "<h4>🧰 ITEM CHEST</h4>" +
    (p.items.length ? Object.entries(itemCounts).map(([n, c]) => n + (c > 1 ? " ×" + c : "")).join(", ") : "Belum ada — buka chest pakai gold!");
  $("pauseOv").classList.remove("hidden");
}
function resumeGame() { $("pauseOv").classList.add("hidden"); if (gameState === "paused") gameState = "playing"; }
function gameOver() {
  S.over = true;
  gameState = "over";
  saveBest();
  $("overStats").innerHTML = statsHTML();
  $("overOv").classList.remove("hidden");
  burst(S.p.x, S.p.y, 50, "#ff4757", 300);
  sfx("die"); cam.shake = 16;
}
function winGame() {
  gameState = "win";
  saveBest();
  $("winStats").innerHTML = statsHTML();
  $("winOv").classList.remove("hidden");
  sfx("win");
  for (let i = 0; i < 5; i++) burst(S.p.x + rand(-160, 160), S.p.y + rand(-160, 160), 26, choice(["#ffd968", "#38e1ff", "#7bed6a", "#ff8fa3"]), 280);
}
$("startBtn").addEventListener("click", startGame);
$("resumeBtn").addEventListener("click", resumeGame);
$("restartBtn").addEventListener("click", startGame);
$("quitBtn").addEventListener("click", toMenu);
$("againBtn").addEventListener("click", startGame);
$("overMenuBtn").addEventListener("click", toMenu);
$("winMenuBtn").addEventListener("click", toMenu);
$("endlessBtn").addEventListener("click", () => {
  $("winOv").classList.add("hidden");
  S.endless = true; S.bossT = 150;
  gameState = "playing";
  banner("♾️ MODE ENDLESS! Bertahan selama mungkin!", 3000);
});
$("pauseBtn").addEventListener("click", () => { if (gameState === "playing") pauseGame(); else if (gameState === "paused") resumeGame(); });
$("muteBtn").addEventListener("click", () => { audioInit(); toggleMute(); });
updateMuteBtn();

// ---------- Rendering sprite pixel prosedural ----------
// Semua sprite digambar dari kotak-kotak pixel (grid 16x16) — tanpa gambar eksternal.
function px(c, x, y, u, gx, gy, gw, gh, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x + gx * u), Math.round(y + gy * u), Math.ceil(gw * u), Math.ceil(gh * u));
}
function shadow(c, x, y, r) {
  c.fillStyle = "rgba(0,0,0,0.28)";
  c.beginPath(); c.ellipse(x, y + r * 0.82, r * 0.85, r * 0.3, 0, 0, Math.PI * 2); c.fill();
}
function drawHeroSprite(c, x, y, size, heroId, face, walkT, flash) {
  const u = size / 16, f = face >= 0 ? 1 : -1;
  const bob = Math.abs(Math.sin(walkT)) * u * 0.7;
  const legSwing = Math.sin(walkT) * 1.6;
  const P = (gx, gy, gw, gh, col) => px(c, x, y - bob, u, f > 0 ? gx : -gx - gw, gy, gw, gh, flash ? "#ffffff" : col);
  // kaki
  P(-3.4, 5.2, 2.4, 2.8, "#3b2d4f"); P(1 + legSwing * 0.4, 5.2, 2.4, 2.8, "#3b2d4f");
  P(-3.6, 7.6, 2.8, 1.2, "#241a33"); P(0.8 + legSwing * 0.4, 7.6, 2.8, 1.2, "#241a33");
  if (heroId === "knight") {
    P(-4, -1, 8, 6.4, "#3a86ff"); P(-4, -1, 8, 1.6, "#6db3ff");       // armor
    P(-4, 3.4, 8, 1.4, "#f4c542");                                     // sabuk emas
    P(-1, 0.6, 2, 2.4, "#ff4757");                                     // permata dada
    P(-6.2, -0.6, 2.2, 4.6, "#2f6fd6"); P(4, -0.6, 2.2, 4.6, "#2f6fd6"); // lengan
    P(-4.4, -7.4, 8.8, 6.6, "#c7cedb"); P(-4.4, -7.4, 8.8, 1.8, "#e8edf5"); // helm
    P(-1.2, -10, 2.4, 2.8, "#ff4757");                                 // jambul
    P(-3, -4.4, 6, 1.7, "#14101f");                                    // celah mata
    P(-2.2, -4.1, 1.3, 1.1, "#ffd93b"); P(1.2, -4.1, 1.3, 1.1, "#ffd93b");
    P(5.6, -3.4, 1.4, 6.4, "#e8edf5"); P(5.2, 2.6, 2.2, 1.2, "#8a5a2b"); // pedang
    P(-7.4, -2.6, 2.6, 6.4, "#b3541e"); P(-7.4, -2.6, 2.6, 1.4, "#f4c542"); // perisai
  } else if (heroId === "mage") {
    P(-4.4, -0.6, 8.8, 6.2, "#7b2ff7"); P(-4.4, 3.8, 8.8, 1.8, "#5b21b6"); // jubah
    P(-1.4, 0.8, 2.8, 2.8, "#ffd93b");                                  // bintang dada
    P(-3.6, -6.4, 7.2, 5.8, "#ffcf9e");                                 // wajah
    P(-2.4, -4.2, 1.4, 1.6, "#14101f"); P(1.2, -4.2, 1.4, 1.6, "#14101f");
    P(-0.8, -1.8, 1.8, 0.9, "#c96f4a");
    P(-5.6, -7.6, 11.2, 1.7, "#5b21b6");                                // pinggiran topi
    P(-3.4, -10.4, 6.8, 3, "#7b2ff7"); P(-1.8, -13, 3.6, 2.8, "#7b2ff7"); P(0.6, -14.6, 2, 1.8, "#5b21b6");
    P(-0.7, -9.6, 1.6, 1.6, "#ffd93b");
    P(5.4, -4.6, 1.3, 10.4, "#8a5a2b");                                 // tongkat
    P(4.6, -7.6, 3, 3, "#ff9f43"); P(5.3, -6.9, 1.6, 1.6, "#ffe94d");   // orb api
    P(-6.4, -0.4, 2.2, 4.2, "#5b21b6");
  } else { // ranger
    P(-4, -1, 8, 6.4, "#2e9e5b"); P(-4, 3.6, 8, 1.4, "#8a5a2b");
    P(-6.4, -1.6, 2.6, 7.6, "#1d6b3c");                                 // jubah belakang
    P(-3.6, -6.6, 7.2, 5.8, "#ffcf9e");
    P(-4.4, -8.2, 8.8, 3.2, "#2e9e5b"); P(-4.4, -8.2, 8.8, 1.2, "#3fbf72"); // tudung
    P(-4.4, -5.4, 1.8, 4.4, "#2e9e5b"); P(2.6, -5.4, 1.8, 4.4, "#2e9e5b");
    P(-2.4, -4.4, 1.4, 1.6, "#14101f"); P(1.2, -4.4, 1.4, 1.6, "#14101f");
    P(-0.8, -2, 1.8, 0.9, "#c96f4a");
    P(4, -0.6, 2.2, 4.4, "#27ae60");
    // busur
    P(6.8, -5, 1.2, 3, "#8a5a2b"); P(7.6, -2.4, 1.2, 4.6, "#8a5a2b"); P(6.8, 1.8, 1.2, 3, "#8a5a2b");
    P(6.2, -4.6, 0.7, 9.2, "#e8edf5");
  }
}
function drawEnemySprite(c, e, x, y) {
  const size = e.r * 2.5, u = size / 16, f = (e.face || 1) >= 0 ? 1 : -1;
  const t = performance.now() / 1000;
  const bob = Math.sin(t * 7 + e.seed) * u * 0.55;
  const flash = e.flash > 0;
  const P = (gx, gy, gw, gh, col) => px(c, x, y - bob, u, f > 0 ? gx : -gx - gw, gy, gw, gh, flash ? "#ffffff" : col);
  if (e.elite || e.boss) { // aura + mahkota
    c.strokeStyle = e.boss ? "rgba(255,46,77,0.75)" : "rgba(255,159,67,0.8)";
    c.lineWidth = 4;
    c.beginPath(); c.ellipse(x, y + e.r * 0.7, e.r * 1.25 + Math.sin(t * 5) * 3, e.r * 0.45, 0, 0, Math.PI * 2); c.stroke();
  }
  switch (e.type) {
    case "slime": {
      const squash = Math.sin(t * 9 + e.seed) * 0.9;
      P(-5.5 - squash * 0.4, -1 + squash * 0.4, 11 + squash * 0.8, 7 - squash * 0.4, "#57cc4d");
      P(-4, -3.6 + squash * 0.4, 8, 3.2, "#57cc4d");
      P(-4, -3.6 + squash * 0.4, 3.4, 1.6, "#a8ec9e");
      P(-2.8, -0.6, 1.7, 2.2, "#123d16"); P(1.4, -0.6, 1.7, 2.2, "#123d16");
      P(-1, 2.6, 2.4, 1, "#2e7d32");
      break;
    }
    case "goblin": {
      P(-3.4, 4.6, 2.2, 3.2, "#4a3520"); P(1.2, 4.6, 2.2, 3.2, "#4a3520");
      P(-3.8, -0.8, 7.6, 5.8, "#8a5a2b"); P(-3.8, 3.4, 7.6, 1.4, "#5d3d1c");
      P(-4, -6.8, 8, 6.2, "#6fbf3f");
      P(-7.6, -5.6, 3.8, 1.8, "#6fbf3f"); P(3.8, -5.6, 3.8, 1.8, "#6fbf3f"); // telinga panjang
      P(-2.6, -4.4, 1.5, 1.7, "#c9183a"); P(1.3, -4.4, 1.5, 1.7, "#c9183a");
      P(-1.8, -1.8, 3.8, 1.1, "#ffffff"); P(-1.2, -1.8, 0.8, 1.8, "#ffffff"); P(0.8, -1.8, 0.8, 1.8, "#ffffff");
      P(4.2, 0.4, 2, 3.6, "#6fbf3f"); P(5.8, -2.2, 1.1, 3.4, "#c7cedb"); // belati
      break;
    }
    case "skeleton": {
      P(-3.2, 4.8, 2, 3.2, "#dfe3ea"); P(1.2, 4.8, 2, 3.2, "#dfe3ea");
      P(-3.8, -0.6, 7.6, 5.4, "#39415a");
      P(-3, 0.2, 6, 0.9, "#e8edf5"); P(-3, 2, 6, 0.9, "#e8edf5"); P(-3, 3.8, 6, 0.9, "#e8edf5"); // iga
      P(-4.2, -7.6, 8.4, 7, "#f2f4f8");
      P(-2.8, -5, 2, 2.4, "#14101f"); P(1, -5, 2, 2.4, "#14101f");
      P(-2.2, -4.4, 0.9, 1.1, "#38e1ff"); P(1.6, -4.4, 0.9, 1.1, "#38e1ff");
      P(-0.5, -2.8, 1.1, 1.4, "#14101f");
      P(-2.4, -1.2, 4.8, 0.8, "#c7cedb");
      P(4.4, -1.4, 1.2, 6.4, "#c7cedb"); P(4, 4.6, 2, 1.1, "#8a5a2b"); // pedang karat
      break;
    }
    case "bat": {
      const flap = Math.sin(t * 16 + e.seed) * 2.6;
      P(-8.6, -3.4 - flap, 5.4, 2.6, "#5b3a8e"); P(-8, -1.2 - flap * 0.6, 4.6, 2.2, "#4a2d75");
      P(3.2, -3.4 - flap, 5.4, 2.6, "#5b3a8e"); P(3.4, -1.2 - flap * 0.6, 4.6, 2.2, "#4a2d75");
      P(-3.4, -4.4, 6.8, 7.6, "#7b4bb5");
      P(-3.4, -7.2, 1.8, 3, "#7b4bb5"); P(1.6, -7.2, 1.8, 3, "#7b4bb5"); // telinga
      P(-2.2, -2.8, 1.5, 1.7, "#ffd93b"); P(0.9, -2.8, 1.5, 1.7, "#ffd93b");
      P(-1.4, 0.4, 3, 1, "#3d2160"); P(-0.9, 0.4, 0.7, 1.6, "#ffffff"); P(0.5, 0.4, 0.7, 1.6, "#ffffff");
      break;
    }
    case "ghost": {
      c.globalAlpha = 0.82;
      P(-4.4, -7.6, 8.8, 11.6, "#e6f4ff");
      P(-4.4, 4, 2.2, 2.6 + Math.sin(t * 8 + e.seed) * 0.8, "#e6f4ff");
      P(-1.1, 4, 2.2, 2.6 + Math.cos(t * 8 + e.seed) * 0.8, "#e6f4ff");
      P(2.2, 4, 2.2, 2.6 + Math.sin(t * 8 + e.seed + 2) * 0.8, "#e6f4ff");
      P(-4.4, -7.6, 8.8, 2, "#ffffff");
      P(-2.8, -4.6, 1.8, 2.6, "#1c2b4a"); P(1.2, -4.6, 1.8, 2.6, "#1c2b4a");
      P(-1, -0.6, 2.2, 2.8, "#1c2b4a");
      P(-3.8, -1.6, 1.6, 1.2, "#ffb3c7"); P(2.4, -1.6, 1.6, 1.2, "#ffb3c7");
      c.globalAlpha = 1;
      break;
    }
    case "mage": {
      P(-4.6, -0.4, 9.2, 7.6, "#2d1b4e"); P(-4.6, 5.6, 9.2, 1.8, "#1d1136");
      P(-3.4, -6.2, 6.8, 5.6, "#b8a6d9");
      P(-2.4, -4.4, 1.5, 1.7, "#ff2e4d"); P(1.1, -4.4, 1.5, 1.7, "#ff2e4d");
      P(-5.8, -7.4, 11.6, 1.7, "#1d1136");
      P(-3.4, -10.6, 6.8, 3.4, "#2d1b4e"); P(-1.6, -13.2, 3.2, 2.8, "#2d1b4e");
      P(5.2, -4.4, 1.3, 10.6, "#4a3520");
      P(4.4, -7.4, 3, 3, "#b45cff"); P(5.1, -6.7, 1.6, 1.6, "#e3b3ff");
      break;
    }
    default: { // orc / boss
      P(-4.4, 5, 3, 3.2, "#3b2d4f"); P(1.6, 5, 3, 3.2, "#3b2d4f");
      P(-5.4, -1.4, 10.8, 7, "#5a4a6e"); P(-5.4, -1.4, 10.8, 2, "#77648f"); // armor besi
      P(-5.4, 4, 10.8, 1.6, "#8a5a2b"); P(-1.2, 4, 2.6, 1.6, "#f4c542");
      P(-7.6, -1, 2.6, 5.4, "#4e9e3f"); P(5, -1, 2.6, 5.4, "#4e9e3f");   // lengan otot
      P(-4.6, -8.4, 9.2, 7.2, "#4e9e3f");
      P(-4.6, -8.4, 9.2, 1.8, "#63b84f");
      P(-3.2, -5.6, 1.8, 1.8, "#ffd93b"); P(1.6, -5.6, 1.8, 1.8, "#ffd93b");
      P(-2.8, -2.6, 5.8, 1.6, "#2e5c24");
      P(-2.4, -2.6, 1, 2.2, "#ffffff"); P(1.6, -2.6, 1, 2.2, "#ffffff");  // taring
      P(6.8, -5.4, 1.6, 8, "#8a5a2b"); P(6.2, -8.6, 4.4, 3.6, "#c7cedb"); // kapak besar
      if (e.boss) { P(-5.8, -11.6, 2, 3.4, "#e8edf5"); P(3.8, -11.6, 2, 3.4, "#e8edf5"); } // tanduk
    }
  }
  if (e.elite || e.boss) { // mahkota emas
    const cy = y - bob - e.r * 1.28, cw = e.r * 0.95;
    c.fillStyle = flash ? "#fff" : "#f4c542";
    c.fillRect(x - cw / 2, cy, cw, e.r * 0.3);
    c.fillRect(x - cw / 2, cy - e.r * 0.28, e.r * 0.2, e.r * 0.3);
    c.fillRect(x - e.r * 0.1, cy - e.r * 0.36, e.r * 0.2, e.r * 0.38);
    c.fillRect(x + cw / 2 - e.r * 0.2, cy - e.r * 0.28, e.r * 0.2, e.r * 0.3);
  }
  if (S && S.freezeT > 0) { c.fillStyle = "rgba(139,233,255,0.45)"; c.fillRect(x - e.r, y - e.r * 1.3, e.r * 2, e.r * 2.2); }
  else if (e.slowT > 0) { c.fillStyle = "rgba(139,233,255,0.25)"; c.fillRect(x - e.r, y - e.r * 1.3, e.r * 2, e.r * 2.2); }
  // HP bar musuh (elite/boss/sedang terluka)
  if (e.hp < e.maxHp && !e.boss) {
    const w = e.r * 2;
    c.fillStyle = "rgba(0,0,0,0.6)"; c.fillRect(x - w / 2, y - e.r * 1.55, w, 5);
    c.fillStyle = e.elite ? "#ff9f43" : "#7bed6a";
    c.fillRect(x - w / 2 + 1, y - e.r * 1.55 + 1, (w - 2) * clamp(e.hp / e.maxHp, 0, 1), 3);
  }
  // Telegraph charge boss
  if (e.boss && e.atkState === "telegraph") {
    c.fillStyle = "rgba(255,46,77,0.25)";
    c.save(); c.translate(x, y); c.rotate(Math.atan2(e.chargeDy, e.chargeDx));
    c.fillRect(0, -e.r * 0.8, 460, e.r * 1.6); c.restore();
  }
}
function drawProp(c, prop, x, y) {
  const s = prop.seed;
  shadow(c, x, y, 20);
  const R = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x + dx), Math.round(y + dy), w, h); };
  if (prop.type === "tree" || prop.type === "pine") {
    R(-5, -16, 10, 24, "#6b4423"); R(-5, -16, 4, 24, "#7d5329");
    if (prop.type === "tree") {
      const greens = ["#2e7d32", "#388e3c", "#43a047"];
      R(-26, -58, 52, 34, greens[0]); R(-20, -70, 40, 18, greens[1]); R(-12, -80, 24, 14, greens[2]);
      R(-20, -52, 12, 8, greens[2]); R(8, -44, 12, 8, greens[1]);
      if (s > 0.6) { R(-14, -48, 6, 6, "#ff4757"); R(10, -60, 6, 6, "#ff4757"); R(2, -38, 6, 6, "#ff4757"); }
    } else {
      const col = biomeAt(prop.x, prop.y) === "snow" ? "#2e6b4f" : "#1d5f2e";
      R(-24, -34, 48, 16, col); R(-18, -52, 36, 16, col); R(-11, -68, 22, 16, col); R(-5, -80, 10, 14, col);
      if (biomeAt(prop.x, prop.y) === "snow") { R(-18, -52, 36, 5, "#ffffff"); R(-11, -68, 22, 5, "#ffffff"); }
    }
  } else if (prop.type === "cactus") {
    R(-7, -52, 14, 58, "#2e9e5b"); R(-7, -52, 5, 58, "#3fbf72");
    R(-20, -38, 8, 22, "#2e9e5b"); R(-20, -38, 13, 7, "#2e9e5b");
    R(12, -30, 8, 18, "#2e9e5b"); R(7, -30, 13, 7, "#2e9e5b");
    R(-3, -58, 7, 7, "#ff8fa3");
  } else if (prop.type === "crystal") {
    R(-6, -44, 13, 48, "#38e1ff"); R(-6, -44, 5, 48, "#aee9ff");
    R(-18, -28, 10, 32, "#25b7d6"); R(9, -32, 10, 36, "#25b7d6");
    R(-3, -52, 7, 10, "#d6f6ff");
  } else { // batu
    const base = prop.type === "lavarock" ? "#3a2a2a" : prop.type === "snowrock" ? "#9db8c7" : "#7d8590";
    const lite = prop.type === "lavarock" ? "#54383a" : prop.type === "snowrock" ? "#c7dde9" : "#9aa3b2";
    R(-22, -22, 44, 28, base); R(-16, -32, 32, 14, lite); R(-8, -38, 16, 9, lite);
    if (prop.type === "lavarock") { R(-14, -14, 16, 4, "#ff6b35"); R(4, -6, 12, 4, "#ffb347"); }
    if (prop.type === "snowrock") R(-16, -34, 32, 6, "#ffffff");
  }
}

// ---------- Render dunia ----------
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!S) { renderMenuScene(); return; }
  const p = S.p;
  const shakeX = cam.shake > 0 ? rand(-cam.shake, cam.shake) : 0;
  const shakeY = cam.shake > 0 ? rand(-cam.shake, cam.shake) : 0;
  const camX = cam.x - VW / 2 + shakeX, camY = cam.y - VH / 2 + shakeY;
  const toX = wx => wx - camX, toY = wy => wy - camY;

  // Tanah per tile sesuai biome
  const tx0 = Math.floor(camX / TILE), ty0 = Math.floor(camY / TILE);
  const tx1 = Math.ceil((camX + VW) / TILE), ty1 = Math.ceil((camY + VH) / TILE);
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      const wx = tx * TILE, wy = ty * TILE;
      if (wx < 0 || wy < 0 || wx >= WORLD || wy >= WORLD) {
        ctx.fillStyle = "#17122b"; ctx.fillRect(toX(wx), toY(wy), TILE, TILE);
        continue;
      }
      const b = biomeAt(wx + 32, wy + 32);
      const cols = BIOME_COLORS[b];
      const h = hash2(tx, ty);
      ctx.fillStyle = cols[(tx + ty) % 2 === 0 ? 0 : 1];
      if (h > 0.86) ctx.fillStyle = cols[2];
      ctx.fillRect(toX(wx), toY(wy), TILE, TILE);
      // dekorasi kecil deterministik
      const dx = toX(wx) + 8 + h * 44, dy = toY(wy) + 8 + hash2(ty, tx * 3) * 44;
      if (b === "grass" || b === "forest") {
        ctx.fillStyle = b === "grass" ? "#2e7d32" : "#174d26";
        ctx.fillRect(dx, dy, 3, 9); ctx.fillRect(dx + 6, dy + 3, 3, 7);
        if (h > 0.93) { ctx.fillStyle = choice(["#ffd93b", "#ff8fa3", "#ffffff"]); ctx.fillRect(dx + 2, dy - 4, 6, 6); }
      } else if (b === "desert") {
        ctx.fillStyle = "#c9a45c"; ctx.fillRect(dx, dy, 12, 3); ctx.fillRect(dx + 16, dy + 14, 8, 3);
      } else if (b === "snow") {
        ctx.fillStyle = "#ffffff"; ctx.fillRect(dx, dy, 5, 5); ctx.fillRect(dx + 18, dy + 16, 4, 4);
      } else if (b === "lava") {
        ctx.fillStyle = h > 0.6 ? "#ff6b35" : "#2e1d1d";
        ctx.fillRect(dx, dy, 16, 4); ctx.fillRect(dx + 6, dy + 4, 4, 10);
      }
    }
  }
  // Batas dunia
  ctx.strokeStyle = "#f4c542"; ctx.lineWidth = 6;
  ctx.strokeRect(toX(0), toY(0), WORLD, WORLD);

  // Shrine (lingkaran + pilar + ikon)
  const tNow = performance.now() / 1000;
  for (const sh of S.shrines) {
    const x = toX(sh.x), y = toY(sh.y);
    if (x < -160 || y < -160 || x > VW + 160 || y > VH + 160) continue;
    const ready = sh.cd <= 0 && !sh.active;
    ctx.fillStyle = ready ? "rgba(180,92,255,0.16)" : "rgba(120,120,140,0.12)";
    ctx.beginPath(); ctx.arc(x, y, 95, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ready ? "#b45cff" : "#666"; ctx.lineWidth = 4;
    ctx.setLineDash([12, 9]); ctx.lineDashOffset = -tNow * 30;
    ctx.beginPath(); ctx.arc(x, y, 95, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    if (sh.type === "charge" && sh.progress > 0) {
      ctx.strokeStyle = "#ffd968"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(x, y, 82, -Math.PI / 2, -Math.PI / 2 + sh.progress * Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "#4a3b6e"; ctx.fillRect(x - 34, y - 46, 12, 58); ctx.fillRect(x + 22, y - 46, 12, 58);
    ctx.fillStyle = "#6a549e"; ctx.fillRect(x - 42, y - 58, 84, 14);
    ctx.fillStyle = ready ? "#cf8bff" : "#555"; ctx.fillRect(x - 8, y - 34 + Math.sin(tNow * 3) * 4, 16, 16);
    ctx.font = "900 15px 'Courier New',monospace"; ctx.textAlign = "center";
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#000"; ctx.lineWidth = 4;
    const label = SHRINE_INFO[sh.type].icon + " " + SHRINE_INFO[sh.type].name + (sh.active ? " (bertarung!)" : ready ? "" : " (" + Math.ceil(sh.cd) + "s)");
    ctx.strokeText(label, x, y + 78); ctx.fillText(label, x, y + 78);
    if (ready) { ctx.font = "700 13px 'Courier New',monospace"; ctx.strokeText(SHRINE_INFO[sh.type].desc, x, y + 97); ctx.fillText(SHRINE_INFO[sh.type].desc, x, y + 97); }
  }
  // Portal
  for (const po of S.portals) {
    const x = toX(po.x), y = toY(po.y);
    if (x < -120 || y < -120 || x > VW + 120 || y > VH + 120) continue;
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = ["#38e1ff", "#b45cff", "#ffffff"][i];
      ctx.lineWidth = 5 - i;
      ctx.beginPath();
      ctx.ellipse(x, y - 26, 30 - i * 7 + Math.sin(tNow * 4 + i) * 3, 44 - i * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.font = "20px serif"; ctx.textAlign = "center"; ctx.fillText("🌀", x, y + 34);
  }
  // Gem / drop
  for (const g of S.gems) {
    const x = toX(g.x), y = toY(g.y) + Math.sin(g.bob) * 3;
    if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue;
    if (g.kind === "xp") {
      const big = g.val >= 5;
      ctx.fillStyle = big ? "#38e1ff" : "#57e389";
      const s = big ? 9 : 6;
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.7, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 2, y - s + 2, 4, 4);
    } else if (g.kind === "gold") {
      ctx.fillStyle = "#f4c542"; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd968"; ctx.beginPath(); ctx.arc(x - 2, y - 2, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#b3541e"; ctx.font = "900 10px 'Courier New',monospace"; ctx.textAlign = "center"; ctx.fillText("G", x, y + 3.5);
    } else {
      ctx.font = "24px serif"; ctx.textAlign = "center";
      ctx.fillText(g.kind === "heart" ? "❤️" : g.kind === "magnet" ? "🧲" : g.kind === "bomb" ? "💣" : "🥶", x, y + 8);
    }
  }
  // Pot & chest
  for (const pot of S.pots) {
    const x = toX(pot.x), y = toY(pot.y);
    if (x < -50 || y < -50 || x > VW + 50 || y > VH + 50) continue;
    shadow(ctx, x, y, 15);
    ctx.fillStyle = "#b5651d"; ctx.fillRect(x - 13, y - 16, 26, 28);
    ctx.fillStyle = "#d98a4b"; ctx.fillRect(x - 13, y - 16, 9, 28);
    ctx.fillStyle = "#8a4d14"; ctx.fillRect(x - 9, y - 22, 18, 8);
    ctx.fillStyle = "#f4c542"; ctx.fillRect(x - 13, y - 4, 26, 4);
  }
  for (const c of S.chests) {
    const x = toX(c.x), y = toY(c.y) + Math.sin(tNow * 3 + c.bob) * 3;
    if (x < -70 || y < -70 || x > VW + 70 || y > VH + 70) continue;
    shadow(ctx, x, toY(c.y), 26);
    ctx.fillStyle = "rgba(255,217,104,0.35)"; ctx.beginPath(); ctx.arc(x, y, 40 + Math.sin(tNow * 4) * 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - 26, y - 14, 52, 32);
    ctx.fillStyle = "#a06a33"; ctx.fillRect(x - 26, y - 26, 52, 16);
    ctx.fillStyle = "#f4c542"; ctx.fillRect(x - 26, y - 12, 52, 5); ctx.fillRect(x - 4, y - 26, 8, 44);
    ctx.fillStyle = "#ffd968"; ctx.fillRect(x - 7, y - 8, 14, 14);
    ctx.fillStyle = "#14101f"; ctx.fillRect(x - 2, y - 4, 4, 6);
    ctx.font = "900 15px 'Courier New',monospace"; ctx.textAlign = "center";
    ctx.strokeStyle = "#000"; ctx.lineWidth = 4; ctx.fillStyle = c.free ? "#7bed6a" : "#ffd968";
    const label = c.free ? "🧰 GRATIS!" : "🧰 " + chestCost() + " gold";
    ctx.strokeText(label, x, y - 40); ctx.fillText(label, x, y - 40);
  }

  // Entitas terurut Y: props, musuh, pemain
  const drawList = [];
  for (const prop of S.props) {
    const x = toX(prop.x), y = toY(prop.y);
    if (x > -90 && y > -110 && x < VW + 90 && y < VH + 90) drawList.push({ y: prop.y, kind: "prop", o: prop, sx: x, sy: y });
  }
  for (const e of S.enemies) {
    const x = toX(e.x), y = toY(e.y);
    if (x > -110 && y > -130 && x < VW + 110 && y < VH + 110) drawList.push({ y: e.y, kind: "enemy", o: e, sx: x, sy: y });
  }
  drawList.push({ y: p.y, kind: "player", o: p, sx: toX(p.x), sy: toY(p.y) });
  drawList.sort((a, b) => a.y - b.y);
  for (const d of drawList) {
    if (d.kind === "prop") drawProp(ctx, d.o, d.sx, d.sy);
    else if (d.kind === "enemy") { shadow(ctx, d.sx, d.sy, d.o.r); drawEnemySprite(ctx, d.o, d.sx, d.sy); }
    else {
      shadow(ctx, d.sx, d.sy, p.r);
      // radius magnet samar
      ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(d.sx, d.sy, 105 * p.magnetMul, 0, Math.PI * 2); ctx.stroke();
      if (p.iframes > 0 && p.dashT <= 0 && Math.floor(tNow * 18) % 2 === 0) ctx.globalAlpha = 0.45;
      drawHeroSprite(ctx, d.sx, d.sy, 56, p.hero.id, p.face, p.moving || p.dashT > 0 ? p.walkT : 0, p.hurtT > 0.12);
      ctx.globalAlpha = 1;
      // kapak orbit
      for (const w of p.weapons) {
        if (w.id !== "axe") continue;
        const count = 1 + Math.floor((w.lvl + 1) / 2), radius = 82 + w.lvl * 5;
        for (let i = 0; i < count; i++) {
          const a = w.ang + (i / count) * Math.PI * 2;
          const ax = d.sx + Math.cos(a) * radius, ay = d.sy + Math.sin(a) * radius;
          ctx.save(); ctx.translate(ax, ay); ctx.rotate(a + tNow * 9);
          ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-3, -16, 6, 32);
          ctx.fillStyle = "#c7cedb"; ctx.fillRect(2, -18, 15, 17); ctx.fillRect(2, 2, 15, 14);
          ctx.fillStyle = "#e8edf5"; ctx.fillRect(13, -18, 4, 17);
          ctx.restore();
        }
      }
    }
  }

  // Proyektil
  for (const pr of S.projs) {
    const x = toX(pr.x), y = toY(pr.y);
    if (pr.kind === "fire") {
      ctx.fillStyle = "#ff6b35"; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe94d"; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
    } else {
      const a = Math.atan2(pr.vy, pr.vx);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-13, -2, 22, 4);
      ctx.fillStyle = "#e8edf5"; ctx.beginPath(); ctx.moveTo(9, -5); ctx.lineTo(17, 0); ctx.lineTo(9, 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ff4757"; ctx.fillRect(-16, -6, 7, 4); ctx.fillRect(-16, 2, 7, 4);
      ctx.restore();
    }
  }
  for (const pr of S.eprojs) {
    const x = toX(pr.x), y = toY(pr.y);
    ctx.fillStyle = "#b45cff"; ctx.beginPath(); ctx.arc(x, y, 10 + Math.sin(tNow * 12) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e3b3ff"; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Efek
  for (const ef of S.effects) {
    const x = toX(ef.x), y = toY(ef.y);
    if (ef.kind === "slash") {
      const a = 1 - ef.life / ef.maxLife;
      ctx.fillStyle = "rgba(255,255,255," + (0.5 * (1 - a)) + ")";
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.arc(x, y, ef.r, ef.ang - 1.25 + a * 0.7, ef.ang + 1.25);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(174,233,255," + (0.9 * (1 - a)) + ")"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(x, y, ef.r - 6, ef.ang - 1.1 + a * 0.7, ef.ang + 1.1); ctx.stroke();
    } else if (ef.kind === "ring") {
      ctx.strokeStyle = ef.color; ctx.globalAlpha = clamp(ef.life * 2.2, 0, 1); ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(x, y, ef.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (ef.kind === "bolt") {
      ctx.strokeStyle = "#ffe94d"; ctx.lineWidth = 5; ctx.beginPath();
      let bx = x + Math.sin(ef.seed) * 26, by = y - 340;
      ctx.moveTo(bx, by);
      for (let i = 1; i <= 6; i++) {
        const yy = y - 340 + (340 / 6) * i;
        const xx = x + Math.sin(ef.seed + i * 2.7) * 30 * (1 - i / 7);
        ctx.lineTo(i === 6 ? x : xx, yy);
      }
      ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "rgba(255,233,77,0.5)"; ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Partikel
  for (const pt of S.particles) {
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
    ctx.fillStyle = pt.color;
    ctx.fillRect(toX(pt.x), toY(pt.y), pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
  // Angka damage
  ctx.textAlign = "center";
  for (const dn of S.dmgNums) {
    const x = toX(dn.x), y = toY(dn.y);
    ctx.font = "900 " + (dn.crit ? 25 : 16) + "px 'Courier New',monospace";
    ctx.globalAlpha = clamp(dn.life * 2, 0, 1);
    ctx.strokeStyle = "#000"; ctx.lineWidth = 4;
    ctx.strokeText(dn.val, x, y);
    ctx.fillStyle = dn.color; ctx.fillText(dn.val, x, y);
  }
  ctx.globalAlpha = 1;
  // Panah penunjuk boss di luar layar
  if (S.boss && !S.boss.dead) {
    const bx = toX(S.boss.x), by = toY(S.boss.y);
    if (bx < 0 || by < 0 || bx > VW || by > VH) {
      const cx = clamp(bx, 46, VW - 46), cy = clamp(by, 80, VH - 46);
      const a = Math.atan2(by - VH / 2, bx - VW / 2);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.fillStyle = "#ff2e4d";
      ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-10, -13); ctx.lineTo(-10, 13); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.font = "20px serif"; ctx.textAlign = "center"; ctx.fillText("👹", cx, cy - 20);
    }
  }
  // Vignette + HP rendah + freeze tint
  const grad = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.42, VW / 2, VH / 2, Math.max(VW, VH) * 0.78);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, p.hp / p.maxHp < 0.3 ? "rgba(180,0,30," + (0.34 + Math.sin(tNow * 6) * 0.12) + ")" : "rgba(8,5,20,0.42)");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VW, VH);
  if (S.freezeT > 0) { ctx.fillStyle = "rgba(139,233,255,0.10)"; ctx.fillRect(0, 0, VW, VH); }
  if (p.hurtT > 0) { ctx.fillStyle = "rgba(255,30,50," + p.hurtT * 0.55 + ")"; ctx.fillRect(0, 0, VW, VH); }
}

// Latar menu: dunia pixel hidup di belakang panel
function renderMenuScene() {
  const scroll = menuT * 26;
  for (let ty = -1; ty < VH / TILE + 1; ty++) {
    for (let tx = -1; tx < VW / TILE + 1; tx++) {
      const wx = tx * TILE + (scroll % TILE), wy = ty * TILE;
      const h = hash2(tx + Math.floor(scroll / TILE), ty);
      ctx.fillStyle = h > 0.86 ? BIOME_COLORS.grass[2] : BIOME_COLORS.grass[(tx + ty) % 2 === 0 ? 0 : 1];
      ctx.fillRect(wx - TILE, wy, TILE, TILE);
      if (h > 0.9) { ctx.fillStyle = "#2e7d32"; ctx.fillRect(wx - TILE + 14, wy + 20, 3, 10); ctx.fillRect(wx - TILE + 22, wy + 26, 3, 8); }
    }
  }
  // pohon & monster jalan-jalan
  for (let i = 0; i < 14; i++) {
    const x = ((hash2(i, 7) * (VW + 300) - scroll * (0.6 + hash2(i, 3) * 0.7)) % (VW + 300) + VW + 300) % (VW + 300) - 150;
    const y = 60 + hash2(i, 11) * (VH - 100);
    drawProp(ctx, { type: i % 4 === 0 ? "pine" : "tree", x: 0, y: 0, seed: hash2(i, 5) }, x, y);
  }
  const types = ["slime", "goblin", "skeleton", "bat", "ghost", "orc"];
  for (let i = 0; i < 9; i++) {
    const speed = 30 + hash2(i, 21) * 46;
    const x = ((hash2(i, 31) * (VW + 240) + menuT * speed) % (VW + 240)) - 120;
    const y = VH * 0.16 + hash2(i, 41) * VH * 0.72 + Math.sin(menuT * 2 + i) * 14;
    drawEnemySprite(ctx, { type: types[i % types.length], r: 19, seed: i * 13, face: 1, flash: 0, hp: 1, maxHp: 1 }, x, y);
  }
  HEROES.forEach((h, i) => {
    const x = VW * (0.2 + i * 0.3), y = VH * 0.9 + Math.sin(menuT * 3 + i * 2) * 5;
    drawHeroSprite(ctx, x, y, 64, h.id, 1, menuT * 8 + i, false);
  });
}

// ---------- Kartu hero di menu ----------
function buildHeroCards() {
  const wrap = $("heroCards");
  wrap.innerHTML = "";
  HEROES.forEach((h, i) => {
    const btn = document.createElement("button");
    btn.className = "heroCard" + (i === selectedHero ? " selected" : "");
    btn.innerHTML = `<canvas width="96" height="96"></canvas>
      <h3>${h.icon} ${h.name}</h3><div class="role">${h.role}</div>
      <div class="desc">${h.desc}</div>
      <div class="statsLine">❤️ ${h.hp} HP · 👟 ${h.speed}<br>🛡️ Armor ${h.armor} · 🎯 Crit ${Math.round(h.crit * 100)}%<br>${WEAPONS[h.weapon].icon} ${WEAPONS[h.weapon].name}</div>`;
    const c = btn.querySelector("canvas").getContext("2d");
    c.imageSmoothingEnabled = false;
    drawHeroSprite(c, 48, 62, 58, h.id, 1, 0, false);
    btn.addEventListener("click", () => { selectedHero = i; audioInit(); sfx("pickup"); buildHeroCards(); });
    wrap.appendChild(btn);
  });
}
buildHeroCards();
$("bestScore").textContent = bestScore() > 0 ? "👑 Skor terbaik: " + bestScore().toLocaleString("id-ID") : "";

// ---------- Loop utama ----------
let lastT = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  let dt = (now - lastT) / 1000;
  lastT = now;
  dt = Math.min(dt, 0.05);
  menuT += dt;
  if (gameState === "playing" && S) update(dt);
  else if (S && (gameState === "over" || gameState === "win")) {
    for (const pt of S.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt; }
    S.particles = S.particles.filter(pt => pt.life > 0);
    if (cam.shake > 0) cam.shake = Math.max(0, cam.shake - dt * 42);
  }
  render();
}
requestAnimationFrame(loop);

// Hook kecil untuk pengujian otomatis (tidak mengubah gameplay)
window.GEBUKARA = {
  start: startGame,
  get state() { return gameState; },
  get run() { return S; },
};
