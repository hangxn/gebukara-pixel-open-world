"use strict";
/* ============================================================
   GEBUKARA v5.0 — metroidvania side-scrolling.
   Ksatria, jiwa, bangku, bayangan, jimat, empat area.
   Sprite: "Fantasy Knight" oleh aamatniekss dan
   "Legacy Fantasy: High Forest" oleh Anokolisa (itch.io).
   Suara + musik ambient WebAudio, nol dependensi JS.
   ============================================================ */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);
const clamp = (v,a,b)=>v<a?a:v>b?b:v;
const lerp = (a,b,t)=>a+(b-a)*t;
const rand = (a,b)=>a+Math.random()*(b-a);
const TAU = Math.PI*2;
const WORLD_W = 12600, WORLD_H = 1180;
const SAVE_KEY = "gebukara3_save", MUTE_KEY = "gebukara3_muted";
const AREAS = [
  {x0:0,    x1:2150, name:"GERBANG ABYSS",   sub:"bab 0 · tempat para pengembara turun", sky:["#0a2230","#123a44","#07131c"], far:"#173f4a", mid:"#102e39", glow:"#9fe8d8", ground:"#26343a", edge:"#7fc7ad", tint:"rgba(16,52,74,.34)", tree:6, groundY:790, weather:"kabut"},
  {x0:2150, x1:4320, name:"HUTAN JAMUR",     sub:"bab 1 · spora mengingat setiap langkah", sky:["#10251f","#1b4638","#071711"], far:"#1d4c3a", mid:"#14352a", glow:"#b8ffb0", ground:"#2a3a2c", edge:"#a9e58a", tint:"rgba(20,70,40,.10)", tree:0, groundY:800, weather:"spora"},
  {x0:4320, x1:6000, name:"KOTA TENGGELAM",  sub:"bab 2 · hujan tidak pernah benar-benar berhenti", sky:["#102638","#23465e","#081725"], far:"#294d66", mid:"#1a3549", glow:"#a8dcff", ground:"#2b3540", edge:"#8fc3dd", tint:"rgba(30,70,110,.32)", tree:2, groundY:820, weather:"hujan"},
  {x0:6000, x1:6820, name:"SUNGAI LUPA",     sub:"bab 3 · air yang mengambil ingatan", sky:["#0d2b33","#175263","#06161d"], far:"#1d5a6b", mid:"#123d4a", glow:"#8ff2e2", ground:"#24383d", edge:"#6fd8c9", tint:"rgba(20,110,120,.30)", tree:2, groundY:820, weather:"kabut"},
  {x0:6820, x1:8120, name:"TAMBANG KRISTAL", sub:"bab 4 · es, palu, dan pengampunan", sky:["#161a38","#2c3468","#0b0e26"], far:"#3a4480", mid:"#252c58", glow:"#bcd2ff", ground:"#2c3350", edge:"#a9c2ff", tint:"rgba(70,90,190,.30)", tree:4, groundY:760, weather:"salju"},
  {x0:8120, x1:9450, name:"LANGIT PATAH",    sub:"bab 5 · angin menelan nama", sky:["#241433","#472a63","#12081f"], far:"#553672", mid:"#38234e", glow:"#e0b0ff", ground:"#372a47", edge:"#d9a7ff", tint:"rgba(110,60,170,.32)", tree:4, groundY:790, weather:"angin"},
  {x0:9450, x1:12600, name:"SARANG RATU LEBAH", sub:"bab 6 · madu, sengat, dan sayap emas", sky:["#2a1c08","#4a320e","#170f04"], far:"#5c4214", mid:"#3d2c10", glow:"#ffd76a", ground:"#4a3517", edge:"#ffcf5e", tint:"rgba(150,100,20,.26)", tree:4, groundY:800, weather:"serbuk"}
];
const FRAGS=["Nama","Janji","Kebaikan","Keberanian","Kebenaran","Pengampunan","Perpisahan"];
const TASKS=[
 {bab:"Bab 0 · Nama yang Hilang",obj:"Tugas 1/7 Mengingat Nama: bicara Nenek Luma, hadapi Shade Kecil",babEn:"Chapter 0 · The Lost Name",objEn:"Task 1/7 Remember Your Name: talk to Grandma Luma, face the Small Shade",x:1500},
 {bab:"Bab 1 · Janji di Hutan Jamur",obj:"Tugas 2/7 Mengantar Kata Maaf: ambil surat Miro, antar ke Pak Darsa (+Dash)",babEn:"Chapter 1 · A Promise in Mushroom Forest",objEn:"Task 2/7 Deliver the Apology: take Miro's letter to Pak Darsa (+Dash)",x:3550},
 {bab:"Bab 2 · Sarang Ratu Lebah",obj:"Tugas 3/7 Menjaga yang Belum Lahir: hadapi Ratu Lebah",babEn:"Chapter 2 · The Bee Queen's Hive",objEn:"Task 3/7 Guard the Unborn: face the Bee Queen",x:12120},
 {bab:"Bab 3 · Kota yang Tenggelam",obj:"Tugas 4/7 Membangunkan Kota: kalahkan Bjorn, Penjaga Gerbang",babEn:"Chapter 3 · The Sunken City",objEn:"Task 4/7 Wake the City: defeat Bjorn, Gatekeeper",x:5850},
 {bab:"Bab 4 · Sungai Lupa",obj:"Tugas 5/7 Menyeberangi Lupa: bicara Pak Wirya, ambil Lompat Ganda",babEn:"Chapter 4 · River of Forgetting",objEn:"Task 5/7 Cross the Forgetting: talk to Pak Wirya, get Double Jump",x:6340},
 {bab:"Bab 5 · Menara Pengampunan",obj:"Tugas 6/7 Meletakkan Palu: dengarkan suara Ayah di Puncak Kristal",babEn:"Chapter 5 · Tower of Forgiveness",objEn:"Task 6/7 Lay Down the Hammer: hear Father's voice at Crystal Peak",x:7250},
 {bab:"Bab 6 · Puncak Kristal",obj:"Tugas 7/7 Mengulurkan Tangan: hadapi Penjaga Puncak, bayanganmu",babEn:"Chapter 6 · Crystal Peak",objEn:"Task 7/7 Reach Out Your Hand: face the Peak Guardian, your shadow",x:8690},
 {bab:"Bab 7 · Pintu Pulang",obj:"Kembali ke Sang Pencatat di Gerbang Abyss. Pintu pulang menunggu.",babEn:"Chapter 7 · The Door Home",objEn:"Return to the Recorder at Abyss Gate. The door home awaits.",x:640}];
const CHARMS = {
  reach:{name:"Jimat Jangkauan", icon:"⚔", notch:1, desc:"Ayunan pedang paku lebih panjang."},
  soul:{name:"Jimat Jiwa Rakus", icon:"✦", notch:1, desc:"Memukul musuh mengisi jiwa lebih cepat."},
  focus:{name:"Jimat Fokus Tenang", icon:"◎", notch:2, desc:"Fokus menyembuhkan jauh lebih cepat."},
  steps:{name:"Jimat Langkah Ringan", icon:"≫", notch:1, desc:"Berlari lebih cepat dan dash lebih sigap."},
  thorn:{name:"Jimat Kulit Duri", icon:"✿", notch:2, desc:"Duri dan jurang tidak melukai; hanya memantulkanmu."},
  honey:{name:"Jimat Madu Emas", icon:"🍯", notch:1, desc:"Jiwa terisi perlahan sendiri, semanis madu."},
  sting:{name:"Jimat Sengat Ratu", icon:"♛", notch:2, desc:"Peluang kritis jauh lebih besar."}
};
/* Pengaturan v5 (localStorage terpisah) */
const SET_KEY="gebukara5_settings";
let settings={difficulty:"normal",btnScale:1,btnOpacity:.92,lefty:false,quality:"high",vibrate:true,musicVol:.7,lang:"id",btnLayout:null};
try{settings={...settings,...JSON.parse(localStorage.getItem(SET_KEY)||"{}")};}catch(e){}

/* Bahasa ID/EN untuk UI menu/HUD/panel/dialog utama */
const I18N={
 id:{eyebrow:"METROIDVANIA · TUJUH DUNIA",tagline:"24 Jam Menuju Hidup — tujuh hari, tujuh Fragmen Hidup.",
  start:"START GAME",continue:"LANJUTKAN",settings:"PENGATURAN",how:"CARA MAIN",back:"← KEMBALI",
  credit:"hangxn · Key art menu dibuat dengan Canva · Mossy · Plant · Slimes · BlueWizard · Sample Idle/Walk · Monster sheet kiriman Farhan",
  noSave:"Belum ada simpanan. Tujuh hari menunggu, Raka.",frag:"Fragmen",
  jump:"LOMPAT",attack:"SERANG",dash:"DASH",focus:"FOKUS",act:"AKSI",
  hintNext:"Ketuk untuk lanjut ▸",hintAll:"Ketuk untuk tampilkan semua",
  setKick:"Pengaturan",setSub:"Sesuaikan perjalanan",done:"SELESAI",skin:"SKIN",
  graphics:"GRAFIK",language:"BAHASA",low:"RENDAH",med:"SEDANG",high:"TINGGI",
  difficulty:"KESULITAN",btnSize:"UKURAN TOMBOL",btnOpacity:"OPASITAS TOMBOL",lefty:"MODE KIDAL",
  vibrate:"GETAR HP",musicVol:"VOLUME MUSIK",yes:"YA",no:"TIDAK",on:"HIDUP",off:"MATI",layout:"ATUR LETAK TOMBOL",layoutHint:"Geser tombolnya",layoutReset:"RESET",layoutDone:"SELESAI",
  gfxNote:"Grafik Rendah: partikel sedikit, tanpa bayangan kabut, resolusi render 1×. Sedang: seimbang. Tinggi: semua efek + resolusi penuh.",
  pauseKick:"Jeda",pauseSub:"Bernafas sebentar",resume:"LANJUT",
  howKick:"Cara main",howSub:"Bertahan di Abyss",understand:"MENGERTI",
  welcome:"Selamat kembali, Raka.",begin:"<b>Gerbang Abyss</b> — berjalanlah ke timur."},
 en:{eyebrow:"METROIDVANIA · SEVEN WORLDS",tagline:"24 Hours to Live — seven days, seven Fragments of Life.",
  start:"START GAME",continue:"CONTINUE",settings:"SETTINGS",how:"HOW TO PLAY",back:"← BACK",
  credit:"hangxn · Menu key art made with Canva · Dark Ages UI: Hypnobius · Mossy · Plant · Slimes · BlueWizard · Sample Idle/Walk · Monster sheet kiriman Farhan",
  noSave:"No save yet. Seven days await, Raka.",frag:"Fragments",
  jump:"JUMP",attack:"ATTACK",dash:"DASH",focus:"FOCUS",act:"USE",
  hintNext:"Tap to continue ▸",hintAll:"Tap to show all",
  setKick:"Settings",setSub:"Tune your journey",done:"DONE",skin:"SKIN",
  graphics:"GRAPHICS",language:"LANGUAGE",low:"LOW",med:"MEDIUM",high:"HIGH",
  difficulty:"DIFFICULTY",btnSize:"BUTTON SIZE",btnOpacity:"BUTTON OPACITY",lefty:"LEFT-HANDED",
  vibrate:"VIBRATION",musicVol:"MUSIC VOLUME",yes:"YES",no:"NO",on:"ON",off:"OFF",layout:"CUSTOM BUTTON LAYOUT",layoutHint:"Drag buttons",layoutReset:"RESET",layoutDone:"DONE",
  gfxNote:"Low graphics: fewer particles, no fog shadows, 1× render resolution. Medium: balanced. High: all effects + full resolution.",
  pauseKick:"Paused",pauseSub:"Catch your breath",resume:"RESUME",
  howKick:"How to play",howSub:"Survive the Abyss",understand:"GOT IT",
  welcome:"Welcome back, Raka.",begin:"<b>Abyss Gate</b> — walk east."}};
function T(k){const d=I18N[settings.lang]||I18N.id;return d[k]||I18N.id[k]||k;}
function taskBab(i){const t=TASKS[i];return settings.lang==="en"?(t.babEn||t.bab):t.bab;}
function taskObj(i){const t=TASKS[i];return settings.lang==="en"?(t.objEn||t.obj):t.obj;}
function applyLang(){
  document.documentElement.lang=settings.lang==="en"?"en":"id";
  const set=(id,txt)=>{const el=document.getElementById(id);if(el)el.textContent=txt;};
  set("menuEyebrow",T("eyebrow"));set("menuTagline",T("tagline"));set("menuCredit",T("credit"));
  set("newBtn",T("start"));set("settingsBtn",T("settings"));set("howBtn",T("how"));
  set("panelBack",T("back"));
  const lbl=(id,txt)=>{const el=document.querySelector("#"+id+" span");if(el)el.textContent=txt;};
  lbl("jumpBtn",T("jump"));lbl("attackBtn",T("attack"));lbl("dashBtn",T("dash"));
  lbl("focusBtn",T("focus"));lbl("interactBtn",T("act"));
  if(typeof refreshMenu==="function")refreshMenu();
}
function saveSettings(){localStorage.setItem(SET_KEY,JSON.stringify(settings));applySettings();}
function applySettings(){
  document.documentElement.style.setProperty("--btnScale",settings.btnScale);
  document.documentElement.style.setProperty("--btnOpacity",settings.btnOpacity);
  document.body.classList.toggle("lefty",!!settings.lefty);
  if(!["low","medium","high"].includes(settings.quality))settings.quality="high";
  if(!["id","en"].includes(settings.lang))settings.lang="id";
  const vol=Number(settings.musicVol);settings.musicVol=Number.isFinite(vol)?clamp(vol,0,1):.7;
  try{applyLang();}catch(e){}
  syncAudioVolume();
  try{if(typeof applyBtnLayout==="function")applyBtnLayout();}catch(e){}
  try{if(typeof resize==="function"&&typeof canvas!=="undefined")resize();}catch(e){}
}
function gfx(){return settings.quality||"high";}
const DIFF={santai:{name:"Santai",hp:.75,geo:.8,dmg:1},normal:{name:"Normal",hp:1,geo:1,dmg:1},abyss:{name:"Abyss",hp:1.25,geo:2,dmg:2}};
function diff(){return DIFF[settings.difficulty]||DIFF.normal;}
function maxHpCalc(){const base=5+(save&&save.maskShard?1:0);
  if(settings.difficulty==="abyss")return 3;
  if(settings.difficulty==="santai")return base+1;
  return base;}
function buzz(ms){if(settings.vibrate&&navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))try{navigator.vibrate(ms);}catch(e){}}

/* ---------------- Sprite assets (v4) ----------------
   knight.png  : Fantasy Knight (aamatniekss), frame 120x80,
                 karakter x44-65 y42-80, kaki di y80, hadap kanan.
   mobs.png    : Legacy Fantasy mobs, sel 96x80 frame di bawah-tengah.
   forest.png  : tiles/buildings/tree-assets/props/hive/interior.
   background.png: langit 480x272 di (0,0), deretan pohon (0,272,896,256).
   trees.png   : 4 pohon besar 448x400 (hijau, gelap, emas, merah). */
const ASSET_FILES={knight:"assets/knight.png",mobs:"assets/mobs.png",forest:"assets/forest.png",background:"assets/background.png",trees:"assets/trees.png",hero:"assets/hero.png",creatures:"assets/creatures.png",mossy:"assets/mossy.png",mara:"assets/boss-mara.webp",queen:"assets/boss-ratu-lebah.webp",latar:"assets/dunia-latar.webp",monsters:"assets/monsters.png"};
const IMG={},IMG_OK={};
let assetsLoaded=0,assetsFailed=0;
const KNIGHT_ANIM={idle:[0,10],run:[1,10],attack:[2,4],attack2:[3,6],dash:[4,2],roll:[5,12],jump:[6,3],fall:[7,3],hit:[8,1],death:[9,10],wallslide:[10,3],crouch:[11,3],
  bossIdle:[12,10],bossRun:[13,10],bossAttack:[14,4],bossAttack2:[15,6],bossHit:[16,1],bossDeath:[17,10],
  skinIdle:[18,10],skinRun:[19,10],skinAttack:[20,4],skinAttack2:[21,6],skinDash:[22,2],skinRoll:[23,12],
  skinJump:[24,3],skinFall:[25,3],skinHit:[26,1],skinDeath:[27,10],skinWallslide:[28,3],skinCrouch:[29,3],
  wallclimb:[30,7],skinWallclimb:[31,7],
  redIdle:[32,2],redBack:[33,2],redRun:[34,4],redJump:[35,8],redCrouch:[36,6],redSpin:[37,8],
  redVanish:[38,4],redDeath:[39,8],redAttack:[40,8],
  vikEnemyIdle:[41,6],vikEnemyWalk:[42,6],vikEnemyAttack:[43,4],vikEnemyHurt:[44,2],
  vikMainIdle:[45,4],vikMainWalk:[46,6],vikMainAttack:[47,4],
  maraIdle:[48,4],maraAttack:[49,4],maraHurt:[50,5],maraDeath:[51,7],maraWalk:[52,10]};
const MOB_ANIM={boarIdle:[0,4,48,32],boarWalk:[1,6,48,32],boarRun:[2,6,48,32],boarHit:[3,4,48,32],
  beeFly:[4,4,64,64],beeAttack:[5,4,64,64],beeHit:[6,4,64,64],
  snailWalk:[7,8,48,32],snailHide:[8,8,48,32],snailDead:[9,8,48,32],
  charIdle:[10,4,64,80],charRun:[11,8,80,80],charAttack:[12,8,96,80],charDead:[13,10,64,64]};
const FOREST_OFF={tiles:[0,0],buildings:[400,0],treeAssets:[800,0],props:[1136,0],hive:[0,400],interior:[192,400],vik:[0,656]};
const VIK={sea:[0,0,384,256],mountain:[384,0,160,198],island:[544,0,224,96],ladderA:[768,0,32,128],
 ladderB:[800,0,32,64],ladderC:[832,0,32,128],pine:[864,0,75,125],house:[0,256,224,83],
 statue:[224,256,55,48],rockA:[280,256,53,41],bush:[336,256,41,24],coins:[384,256,32,21],
 spikes:[416,256,128,16],door:[544,256,19,28],ship:[576,256,31,26],groundBlock:[608,256,96,89]};
function drawVik(name,dx,dy,dw,dh,alpha=1){const v=VIK[name];if(!v)return false;
  return drawForest("vik",v[0],v[1],v[2],v[3],dx,dy,dw,dh,alpha);}
let knightWhite=null,mobsWhite=null,knightDark=null,mobsGold=null,knightGold=null,creaturesWhite=null,creaturesGold=null,heroWhite=null,maraWhite=null,queenWhite=null,monstersWhite=null,monstersGold=null;
function tintedCopy(img,color){
  const c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;
  const g=c.getContext("2d");g.drawImage(img,0,0);
  g.globalCompositeOperation="source-atop";g.fillStyle=color;g.fillRect(0,0,c.width,c.height);
  return c;
}
function assetsReady(){return IMG_OK.knight&&IMG_OK.mobs&&IMG_OK.forest;}
function loadAssets(){
  const names=Object.keys(ASSET_FILES),total=names.length;
  const fill=document.getElementById("loadFill"),lab=document.getElementById("loadPct");
  const enterBtn=document.getElementById("loadEnter");
  const t0=Date.now();let finished=false;
  const showPct=pct=>{if(fill)fill.style.width=pct+"%";if(lab)lab.textContent=pct+"%";};
  const hide=()=>{if(finished)return;finished=true;
    clearInterval(creep);clearTimeout(slowTimer);
    showPct(100);
    const el=document.getElementById("loading");
    if(el)setTimeout(()=>el.classList.add("done"),180);};
  const done=()=>{
    const pct=Math.round((assetsLoaded+assetsFailed)/total*100);
    showPct(Math.max(pct,Math.min(90,Math.floor((Date.now()-t0)/90))));
    if(assetsLoaded+assetsFailed>=total){
      hide();
      if(assetsFailed&&typeof toast==="function")
        setTimeout(()=>toast("Sebagian aset lambat/gagal dimuat — memakai gambar cadangan.",3200),400);
    }
  };
  // progres tidak pernah macet di 0 walau jaringan lambat
  const creep=setInterval(()=>{
    if(finished)return;
    const real=Math.round((assetsLoaded+assetsFailed)/total*100);
    showPct(Math.max(real,Math.min(90,Math.floor((Date.now()-t0)/90))));
  },200);
  // aset lambat >8 detik: tawarkan masuk dengan fallback prosedural
  const slowTimer=setTimeout(()=>{
    if(finished)return;
    if(enterBtn){enterBtn.classList.remove("hidden");
      const sub=document.querySelector(".loadSub");
      if(sub)sub.textContent="Aset lambat dimuat — kamu bisa masuk sekarang, gambar cadangan dipakai sementara.";}
  },8000);
  if(enterBtn)enterBtn.addEventListener("click",hide);
  names.forEach(name=>{
    const img=new Image();let settled=false;
    const settle=ok=>{if(settled)return;settled=true;
      if(ok){assetsLoaded++;}else{IMG_OK[name]=false;assetsFailed++;}
      done();};
    img.onload=()=>{IMG[name]=img;IMG_OK[name]=true;
      if(name==="knight"){knightWhite=tintedCopy(img,"#ffffff");knightDark=tintedCopy(img,"rgba(16,10,34,.90)");knightGold=tintedCopy(img,"rgba(255,190,40,.55)");}
      if(name==="mobs"){mobsWhite=tintedCopy(img,"#ffffff");mobsGold=tintedCopy(img,"rgba(255,190,40,.55)");}
      if(name==="creatures"){creaturesWhite=tintedCopy(img,"#ffffff");creaturesGold=tintedCopy(img,"rgba(255,190,40,.55)");}
      if(name==="hero"){heroWhite=tintedCopy(img,"#ffffff");}
      if(name==="mara"){maraWhite=tintedCopy(img,"#ffffff");}
      if(name==="queen"){queenWhite=tintedCopy(img,"#ffffff");}
      if(name==="monsters"){monstersWhite=tintedCopy(img,"#ffffff");monstersGold=tintedCopy(img,"rgba(255,190,40,.55)");}
      settle(true);};
    img.onerror=()=>settle(false);
    // timeout per aset: lewat 12 detik anggap gagal, pakai fallback;
    // bila gambar akhirnya tiba, onload tetap meng-upgrade tampilan.
    setTimeout(()=>settle(false),12000);
    img.src=ASSET_FILES[name]+"?v=75";
  });
}
/* Gambar frame knight: cx=center, feetY=kaki, s=skala, face=1 kanan. */
function drawKnight(anim,frame,cx,feetY,s,face,opts={}){
  const meta=KNIGHT_ANIM[anim];if(!meta||!IMG_OK.knight)return false;
  const f=clamp(Math.floor(frame),0,meta[1]-1);
  const img=opts.white?knightWhite:opts.dark?knightDark:opts.gold?knightGold:IMG.knight;
  ctx.save();
  if(opts.alpha!==undefined)ctx.globalAlpha=opts.alpha;
  ctx.translate(cx,feetY);ctx.scale(face*s,s);
  ctx.drawImage(img,f*120,meta[0]*80,120,80,-54.5,-80,120,80);
  ctx.restore();return true;
}
/* Gambar frame mob: cx=center, feetY=kaki (bee: cy tengah). */
function drawMob(anim,frame,cx,feetY,s,face,opts={}){
  const meta=MOB_ANIM[anim];if(!meta||!IMG_OK.mobs)return false;
  const[row,frames,fw,fh]=meta,f=clamp(Math.floor(frame),0,frames-1);
  const img=opts.white?mobsWhite:opts.gold?mobsGold:IMG.mobs;
  const sx=f*96+(96-fw)/2,sy=row*80+(80-fh);
  ctx.save();
  if(opts.alpha!==undefined)ctx.globalAlpha=opts.alpha;
  ctx.translate(cx,feetY);ctx.scale(face*s,s);
  const anchorY=opts.anchorY!==undefined?opts.anchorY:fh;
  ctx.drawImage(img,sx,sy,fw,fh,-fw/2,-anchorY,fw,fh);
  ctx.restore();return true;
}
/* Potongan forest.png: sheet + rect sumber -> rect dunia. */
function drawForest(sheet,sx,sy,sw,sh,dx,dy,dw,dh,alpha=1){
  if(!IMG_OK.forest)return false;
  const off=FOREST_OFF[sheet];
  ctx.save();if(alpha!==1)ctx.globalAlpha=alpha;
  ctx.drawImage(IMG.forest,off[0]+sx,off[1]+sy,sw,sh,dx,dy,dw,dh);
  ctx.restore();return true;
}
let VW=0, VH=0, DPR=1, viewW=760, viewH=900, scale=1;
let state = "menu"; // menu | play | panel | map | pause | dead | win
let panelReturn = "play";
let time = 0, lastTs = 0, hitstop = 0, shake = 0, slowmo = 0;
let cam = {x:0,y:180};
let menuBackdrop=false;
/* Jangkar vertikal kamera: layar lebar tanah utama di ~80% tinggi layar,
   portrait tetap di tengah-atas agar platform di bawah terlihat. */
function camAnchorY(){const portrait=VW<VH;
  // portrait: jendela dunia hanya di atas dek kontrol, tanah ~88% jendela
  // (~65% layar) -> karakter/NPC tidak pernah tertutup tombol.
  let base=portrait?.88:.84;
  if(typeof dlg!=="undefined"&&dlg)base=portrait?.70:.62; // hero naik, dialog tidak menutupinya
  return base;}
let currentArea = -1, areaTitleTimer = 0;
let particles = [], projectiles = [], enemyShots = [], geoDrops = [], floaters = [], afterimages = [], corpses = [];
let enemies = [], bossRef = null, bossActive = false, miniActive = false;
let muted = localStorage.getItem(MUTE_KEY)==="1";
let toastTimer = null;

const P = (x,y,w,h,type="stone")=>({x,y,w,h,type});
const solids = [
  // Gerbang Abyss
  P(-160,790,1760,390), P(1500,722,270,30), P(1830,654,250,30), P(2070,790,180,390),
  P(1180,762,190,28,"spikeBase"),
  // Hutan Jamur
  P(2250,800,760,380), P(2920,732,230,28), P(3220,664,300,28), P(3520,800,360,380),
  P(4270,790,260,390),
  // Kota Tenggelam
  P(4530,820,760,360), P(5010,690,230,28), P(5290,820,900,360), P(6190,820,300,360),
  P(6460,690,210,28), P(6600,606,260,28),
  // Puncak Kristal
  P(6860,760,520,420), P(7420,692,300,28,"crystal"), P(7720,760,520,420),
  P(8120,790,1330,390), P(7000,624,210,26,"crystal"), P(7280,540,200,26,"crystal"),
  // Sarang Ratu Lebah (area 5, via gerbang madu di Hutan Jamur)
  P(9450,800,920,380), P(10350,692,240,26,"honey"), P(10660,624,240,26,"honey"),
  P(11000,430,64,370,"hiveWall"), P(11000,402,460,28,"honey"),
  P(11460,800,1140,380), P(11720,724,220,26,"honey"), P(12120,656,220,26,"honey"),
  P(10240,800,210,380), P(10940,800,560,380)
];
const ladders=[
  {x:1472,y0:722,y1:790},{x:4972,y0:690,y1:820},{x:10286,y0:692,y1:800},{x:6460,y0:606,y1:690}
];
const portals=[
  {id:"hiveIn",x:3830,y:800,toX:9620,toY:738,label:"Gerbang Madu — ke Sarang Ratu Lebah",needDash:true},
  {id:"hiveOut",x:9540,y:800,toX:3760,toY:738,label:"Gerbang Madu — kembali ke Hutan Jamur"}
];
const movingPlatforms = [
  {x:4780,y:700,w:150,h:24,ax:4780,ay:700,bx:4780,by:560,phase:0,speed:.55,dx:0,dy:0,type:"lift"},
  {x:5560,y:650,w:150,h:24,ax:5480,ay:650,bx:5740,by:650,phase:2,speed:.5,dx:0,dy:0,type:"lift"},
  {x:7920,y:690,w:150,h:24,ax:7860,ay:690,bx:7860,by:560,phase:1,speed:.6,dx:0,dy:0,type:"crystalLift"}
];
const spikes = [
  {x:1190,y:742,w:170,h:24},{x:3060,y:772,w:150,h:24},{x:5960,y:792,w:170,h:24},
  {x:7445,y:664,w:180,h:24},{x:7800,y:732,w:220,h:24}
];
const springs = [
  {x:1268,y:742,r:34},{x:4020,y:800,r:38},{x:4920,y:792,r:34},{x:7160,y:732,r:34}
];
const benches = [
  {id:"abyss",x:540,y:790,area:0},{id:"forest",x:2520,y:800,area:1},
  {id:"city",x:4680,y:820,area:2},{id:"crystal",x:7160,y:760,area:4},
  {id:"hive",x:9780,y:800,area:6}
];
const tablets = [
  {x:330,y:790,text:"Tablet retak: “Gerak dengan analog atau A/D. Lompat dengan tombol ↑ atau Space. Pedangmu mengingat arah: tahan atas/bawah lalu serang.”"},
  {x:900,y:790,text:"Tablet berlumut: “Pukul monster untuk mengisi Jiwa. Tap FOKUS untuk menembak jiwa; tahan FOKUS sambil diam untuk menyembuhkan topeng.”"},
  {x:1600,y:722,text:"Tablet kecil: “Serang ke bawah di udara untuk memantul dari musuh, jamur, dan duri. Para pengembara menyebutnya pogo.”"},
  {x:3650,y:800,text:"Tablet jamur: “Celah di depan terlalu lebar untuk lompat biasa. Dash, lalu lompat — atau lompat, lalu dash.”"},
  {x:5050,y:690,text:"Tablet kota: “Tuas membuka gerbang penjaga. Duduklah di bangku sebelum menantang yang besar.”"},
  {x:6920,y:760,text:"Tablet kristal: “Dinding yang berdenting kosong menyembunyikan sesuatu. Pukul sampai retaknya mengaku.”"},
  {x:9900,y:800,text:"Tablet madu: “Ratu Lebah tidak jahat. Ia hanya tidak suka tamu yang datang tanpa mengetuk — dan semua tamu datang tanpa mengetuk.”"},
  {x:420,y:790,text:"Patung Pantheon: “Yang telah menumbangkan para penjaga boleh menantang mereka lagi, berurutan, tanpa bangku di antaranya.”"}
];
const npcs = [
  {id:"elder",x:760,y:790,name:"Nenek Luma",kind:"elder",lines:["Ah… ksatria kecil berbaju zirah. Sudah lama Abyss tidak kedatangan tamu yang masih berani mengetuk.","Di timur ada Hutan Jamur. Ambil Dash di altar, lalu Kota Tenggelam akan mengajarimu terbang dua kali.","Kalau kau mati, bayanganmu akan menunggu di tempat terakhir. Kalahkan dia, ambil kembali geomu. Jangan marah padanya — dia juga kau."]},
  {id:"merchant",x:2780,y:800,name:"Miro, Pedagang Spora",kind:"merchant",lines:["Sst… geo-mu berkilau. Jimatku juga. Kita cocok.","Duduk di bangku untuk memasang jimat. Takikmu terbatas, jadi pilih seperti memilih teman seperjalanan.","Oh ya — bawakan aku 5 Madu Emas dari lebah atau sarangnya. Kuberi jimat yang manis. Lihat jurnal quest di jeda."]},
  {id:"pencatat",x:640,y:790,name:"Sang Pencatat",kind:"pencatat",lines:[]},
  {id:"arwah",x:1180,y:790,name:"Arwah Miskin",kind:"elder",lines:[]},
  {id:"darsa",x:3680,y:800,name:"Pak Darsa, Kurir Tua",kind:"elder",lines:[]},
  {id:"timo",x:2450,y:800,name:"Timo, Anak Arwah",kind:"merchant",lines:[]},
  {id:"sari",x:5600,y:820,name:"Mbak Sari, Pandai Besi",kind:"merchant",lines:[]},
  {id:"ayah",x:7250,y:760,name:"Suara Ayah",kind:"pencatat",lines:[]},
  {id:"bjarni",x:4840,y:820,name:"Pak Wirya, Tukang Perahu",kind:"viking",lines:["Laut di kota ini tidak pernah surut, Nak, tapi tangga kayu kami selalu kering. Panjaaat saja.","Penjaga biru Bjorn di timur itu keras kepala. Dia menunggu raja yang tidak akan datang."]}
];
const altars = [
  {id:"dash",x:3370,y:664,ability:"dash",title:"DASH TERBUKA",text:"Tekan DASH / Shift untuk melesat menembus bahaya. Sekarang celah lebar di timur bisa dilewati."},
  {id:"double",x:6340,y:820,ability:"double",title:"SAYAP PUCUK TERBUKA",text:"Tekan LOMPAT sekali lagi di udara untuk lompat ganda. Platform tinggi menuju Puncak Kristal menunggumu."},
  {id:"climb",x:10780,y:624,ability:"climb",title:"PANJAT DINDING TERBUKA",text:"Tahan analog ke dinding dan tekan LOMPAT / arah atas untuk memanjat. Dinding tinggi sarang dan jalan rahasia kini terbuka."}
];
const geoRocks = [
  {id:"r1",x:1080,y:790,hp:3},{id:"r2",x:2980,y:800,hp:4},{id:"r3",x:4860,y:820,hp:4},
  {id:"r4",x:6680,y:606,hp:4},{id:"r5",x:7360,y:540,hp:5},{id:"r6",x:8000,y:760,hp:4}
];
const pickups = [
  {id:"charm-focus",kind:"charm",charm:"focus",x:3035,y:688,label:"Jimat Fokus Tenang"},
  {id:"charm-thorn",kind:"charm",charm:"thorn",x:5125,y:646,label:"Jimat Kulit Duri"},
  {id:"charm-reach",kind:"charm",charm:"reach",x:7650,y:716,label:"Jimat Jangkauan",secret:true},
  {id:"mask-shard",kind:"mask",x:7790,y:716,label:"Serpih Topeng",secret:true}
];
const SPORA_POS=[[620,720],[1350,650],[1960,590],[2400,720],[3050,688],[3450,600],[3900,720],[4100,700],
 [4700,740],[5150,620],[5650,560],[6350,740],[6680,542],[7050,560],[7350,476],[7900,680],
 [8300,720],[9850,720],[10470,620],[11220,330]];
const honeyPickups=[{id:"h1",x:10470,y:692},{id:"h2",x:11220,y:402},{id:"h3",x:11830,y:724}];
let secretWall = {x:7560,y:692,w:44,h:68,hp:3,broken:false};
let queenGateL={x:11590,y:620,w:32,h:180,open:true};
let queenGateR={x:12460,y:620,w:32,h:180,open:true};
let rush={active:false,idx:0,timer:0,nextBossAt:null};
let lever = {x:5140,y:690,on:false};
let cityGate = {x:5270,y:640,w:34,h:180,open:false};
let bossGate = {x:8240,y:610,w:36,h:180,open:true};
let miniGateL = {x:5330,y:640,w:30,h:180,open:true};
let miniGateR = {x:6140,y:640,w:30,h:180,open:true};

const player = {
  x:300,y:700,w:24,h:44,vx:0,vy:0,face:1,hp:5,maxHp:5,soul:0,geo:0,
  grounded:false,coyote:0,jumpBuffer:0,jumps:0,dashTime:0,dashCd:0,dashDir:1,
  slashTime:0,slashCd:0,slashDir:"side",invuln:0,focusTime:0,focusHeld:0,dead:false,
  runPhase:0,blink:rand(2,5),cloak:[],lastSafe:{x:300,y:700},safeTimer:0,wallDir:0,
  combo:0,slashAnimT:9,hurtT:0,deadT:0,anim:"idle",
  comboHits:0,comboTimer:0,chargeT:0,charging:false,dive:false,onLadder:false,climbing:false,
  comboStep:0,comboWindowT:0,attackBuffer:0,lastSlashStep:0
};
let save = null;
function defaultSave(){return {bench:"abyss",geo:0,abilities:{dash:false,double:false,climb:false},charmsOwned:[],charmsEquipped:[],visited:[0],miniboss:false,boss:false,queen:false,maskShard:false,secretWall:false,lever:false,pickups:[],rocks:[],deaths:0,startedAt:Date.now(),playTime:0,shade:null,won:false,
  honey:0,questMiro:0,spora:[],sporaRewards:[],achievements:[],skin:"ara",skinsUnlocked:["ara","red"],
  visitedBenches:["abyss"],bossRushBest:0,title:"",story:{intro:false,frags:[],choices:{},side:{},ending:"",ng:0,letter:0,seen:{},embun:[],tabletsRead:0,eliteKills:0}};}
function migrateSave(raw){
  const s={...defaultSave(),...(raw||{})};
  s.abilities={dash:false,double:false,climb:false,...(raw&&raw.abilities||{})};
  for(const k of["charmsOwned","charmsEquipped","visited","pickups","rocks","spora","sporaRewards","achievements","skinsUnlocked","visitedBenches"])
    if(!Array.isArray(s[k]))s[k]=defaultSave()[k];
  s.charmsOwned=[...new Set(s.charmsOwned.filter(id=>Object.prototype.hasOwnProperty.call(CHARMS,id)))];
  s.charmsEquipped=[...new Set(s.charmsEquipped.filter(id=>CHARMS[id]&&s.charmsOwned.includes(id)))];
  if(!s.skinsUnlocked.includes("red"))s.skinsUnlocked.push("red");
  if(!s.skinsUnlocked.includes("ara"))s.skinsUnlocked.push("ara");
  if(!SKINS[s.skin])s.skin="ara";
  if(s.miniboss&&!s.skinsUnlocked.includes("knight1"))s.skinsUnlocked.push("knight1");
  if((s.won||s.boss)&&!s.skinsUnlocked.includes("knight2"))s.skinsUnlocked.push("knight2");
  if(!s.visitedBenches.includes(s.bench))s.visitedBenches.push(s.bench);
  if(!s.story||typeof s.story!=="object")s.story=defaultSave().story;
  s.story={...defaultSave().story,...s.story};
  for(const k of["frags","embun"])if(!Array.isArray(s.story[k]))s.story[k]=[];
  for(const k of["choices","side","seen"])if(!s.story[k]||typeof s.story[k]!=="object")s.story[k]={};
  const _mf=[[2,s.abilities.dash&&s.queen],[3,s.queen],[4,s.miniboss],[5,s.abilities.double],[7,s.boss]];
  for(const[n,ok]of _mf)if(ok&&!s.story.frags.includes(n))s.story.frags.push(n);
  if(s.abilities.dash&&!s.story.frags.includes(1))s.story.frags.push(1);
  if(s.boss&&!s.story.frags.includes(6))s.story.frags.push(6);
  if(s.abilities.dash)s.story.intro=true;
  return s;
}
function unlockSkin(id,why){
  if(save.skinsUnlocked.includes(id))return false;
  save.skinsUnlocked.push(id);persist();
  toast(`<b>Skin baru terbuka!</b><br>${SKINS[id].name} — ${why}. Ganti di menu / bangku.`,4200);SFX.ability();
  return true;
}
const SKINS={ara:{name:"Ara Bertanduk",desc:"Hero baru: rambut perak, tanduk kecil, belati di pinggang."},red:{name:"Tudung Merah",desc:"Pengembara kecil bertudung merah."},
  knight1:{name:"Ksatria Baja",desc:"Fantasy Knight warna pertama."},
  knight2:{name:"Ksatria Senja",desc:"Fantasy Knight warna kedua."}};
function achieve(id,label){
  if(!save||save.achievements.includes(id))return;
  save.achievements.push(id);persist();SFX.ability();
  toast(`🏆 <b>Pencapaian: ${label}</b>`,3600);
}
function objectiveText(){
  if(!save)return"";
  if(rush.active)return`Pantheon: boss ${rush.idx+1}/3 · ${fmtTime(rush.timer)}`;
  if(save.questMiro===1)return`Quest Miro: Madu Emas ${Math.min(5,save.honey)}/5 🍯`;
  if(!save.abilities.dash)return"Objektif: ambil Dash di altar Hutan Jamur";
  if(!save.queen)return"Objektif: Gerbang Madu di Hutan Jamur → Sarang Ratu Lebah";
  if(!save.abilities.double)return"Objektif: kalahkan Penjaga Gerbang Kota";
  if(!save.boss)return"Objektif: Penjaga Puncak di Puncak Kristal";
  return"Objektif: Pantheon Gebukara / kumpulkan Spora Emas ✦ "+save.spora.length+"/20";
}
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));return s&&s.bench?migrateSave(s):null;}catch(e){return null;}}
function persist(){if(!save)return;save.geo=player.geo;save.playTime=Math.floor(runTime);localStorage.setItem(SAVE_KEY,JSON.stringify(save));refreshMenu();}
let runTime = 0;

const keys = {};
const input = {x:0,y:0,jump:false,jumpPressed:false,attackPressed:false,attackHeld:false,attackReleased:false,dashPressed:false,focus:false,focusPressed:false,focusReleased:false,interactPressed:false};
let joyVec = {x:0,y:0,active:false,id:null};
const btnState = {jump:false,attack:false,dash:false,focus:false};

function areaAt(x){for(let i=0;i<AREAS.length;i++)if(x>=AREAS[i].x0&&x<AREAS[i].x1)return i;return AREAS.length-1;}
function hasCharm(id){return save&&save.charmsEquipped.includes(id);}
function notchUsed(){return save?save.charmsEquipped.reduce((s,id)=>s+(CHARMS[id]?.notch||0),0):0;}
const toastQueue=[];let toastBusy=false;
function toast(html,ms=2600){toastQueue.push([html,ms]);if(toastQueue.length>2)toastQueue.splice(0,toastQueue.length-2);pumpToast();}
function pumpToast(){if(toastBusy||!toastQueue.length)return;toastBusy=true;const[html,ms]=toastQueue.shift();const t=$("toast");t.innerHTML=html;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.classList.remove("show");setTimeout(()=>{toastBusy=false;pumpToast();},260);},ms);}
const AREA_EN=[["ABYSS GATE","chapter 0 · where wanderers descend"],["MUSHROOM FOREST","chapter 1 · spores remember every step"],
 ["SUNKEN CITY","chapter 2 · the rain never truly stops"],["RIVER OF FORGETTING","chapter 3 · water that takes memories"],
 ["CRYSTAL MINE","chapter 4 · ice, hammer, and forgiveness"],["BROKEN SKY","chapter 5 · wind swallows names"],
 ["BEE QUEEN'S HIVE","chapter 6 · honey, sting, and golden wings"]];
function showAreaTitle(i){if(toastBusy||dlg){setTimeout(()=>{if(currentArea===i&&state==="play")showAreaTitle(i);},1300);return;}
  const en=settings.lang==="en";
  $("areaSub").textContent=en?AREA_EN[i][1]:AREAS[i].sub;
  $("areaName").textContent=en?AREA_EN[i][0]:AREAS[i].name;
  $("areaTitle").classList.add("show");areaTitleTimer=2.2;}
const PROMPT_EN={"Duduk di bangku":"Sit at the bench","Bicara":"Talk","Baca tablet":"Read tablet",
 "Ambil":"Take","Buka gerbang":"Open the gate","Naik kereta lebah":"Ride the bee cart",
 "Tantang Pantheon":"Challenge the Pantheon","Masuk sarang":"Enter the hive","Keluar sarang":"Leave the hive"};
function promptLabel(l){if(settings.lang!=="en")return l;
  for(const k in PROMPT_EN)if(l.startsWith(k))return PROMPT_EN[k]+l.slice(k.length);
  return l;}
function fmtTime(s){s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,sec=s%60;
  return h>0?(h+":"+String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0")):(String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0"));}

/* ---------------- Audio ---------------- */
let AC=null,master=null,musicTimer=0,noteIdx=0;
function ensureAudio(){if(AC){if(AC.state==="suspended")AC.resume();return;}
  try{AC=new (window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain();master.gain.value=masterAudioLevel();
    const comp=AC.createDynamicsCompressor(); // anti pecah saat SFX bertumpuk
    comp.threshold.value=-18;comp.knee.value=24;comp.ratio.value=8;
    comp.attack.value=.003;comp.release.value=.18;
    master.connect(comp);comp.connect(AC.destination);}catch(e){}}
function audioVolume(){return clamp(Number(settings.musicVol??.7),0,1);}
function masterAudioLevel(){return muted?0:.5*audioVolume();}
function syncAudioVolume(){
  if(!master)return;
  const t=AC.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(masterAudioLevel(),t);
}
function tone(f,d=.15,type="sine",v=.16,slide=0,delay=0){if(!AC||muted)return;const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.02);}
function noise(d=.12,v=.12,freq=1200){if(!AC||muted)return;const n=AC.createBufferSource(),buf=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),ch=buf.getChannelData(0);
  for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);
  const f=AC.createBiquadFilter();f.type="bandpass";f.frequency.value=freq;const g=AC.createGain();g.gain.value=v;
  n.buffer=buf;n.connect(f).connect(g).connect(master);n.start();}
const SFX={
  slash(){noise(.09,.10,2600);tone(720,.07,"triangle",.05,-420);},
  hit(){noise(.08,.14,900);tone(180,.1,"square",.07,-70);},
  hurt(){tone(220,.22,"sawtooth",.12,-130);noise(.15,.1,500);},
  jump(){tone(330,.14,"sine",.07,260);},
  dash(){noise(.18,.12,1800);tone(520,.16,"sine",.05,420);},
  soul(){tone(880,.18,"sine",.08,440);tone(1320,.22,"sine",.05,220,.05);},
  focus(){tone(523,.5,"sine",.07,262);tone(784,.55,"sine",.05,196,.08);},
  geo(){tone(1560,.09,"triangle",.07,500);},
  bench(){[523,659,784,1046].forEach((f,i)=>tone(f,.5,"sine",.07,0,i*.11));},
  ability(){[392,523,659,784,1046].forEach((f,i)=>tone(f,.6,"triangle",.09,0,i*.12));},
  roar(){tone(82,.8,"sawtooth",.2,55);tone(61,1,"square",.14,34,.08);noise(.7,.1,240);},
  death(){tone(392,.9,"sine",.12,-260);noise(.8,.08,320);},
  win(){[523,659,784,1046,1318].forEach((f,i)=>tone(f,.8,"triangle",.09,0,i*.16));}
};
function updateMusic(dt){if(!AC||muted||state==="menu")return;musicTimer-=dt;if(musicTimer>0)return;
  const boss=bossActive||miniActive||rush.active;musicTimer=boss?.42:1.15;
  const roots=[261.6,293.7,246.9,329.6,349.2];
  const root=roots[areaAt(player.x)]||261.6;
  const scaleNotes=boss?[110,130.8,164.8,196,220,261.6]:[root,root*1.26,root*1.5,root*1.89,root*2.24,root*3];
  const seq=boss?[0,0,3,2,0,4,3,1]:[0,2,4,3,5,4,2,1];
  tone(scaleNotes[seq[noteIdx%seq.length]],boss?.34:1.05,boss?"triangle":"sine",boss?.075:.045);
  if(noteIdx%4===0)tone(scaleNotes[0]/2,1.6,"sine",.05);
  noteIdx++;}

/* ---------------- Level / entities ---------------- */

/* ===== v7.4 MONSTER SHEET kiriman Farhan: 38 sprite diekstrak dari
   gambar grid berlatar ungu -> assets/monsters.png (atlas 8 kolom, sel 96px,
   sprite menapak dasar sel). Kredit: sprite dari gambar kiriman Farhan. ===== */
const MONSTERS={
 /* kind: [sprite, nama, perilaku, serangan, hp, geo, w, h, tinggiGambar, kecepatan, warnaEfek] */
 mSkeleton:[0,"Kerangka Penjaga","melee","slash",3,10,34,54,96,86,"#e8f0ea"],
 mElf:[1,"Pemanah Elf","ranged","arrow",3,14,34,54,96,96,"#b8ffb0"],
 mGunner:[2,"Penembak Karat","ranged","bullet",4,18,36,54,98,80,"#ffd76a"],
 mRedMage:[3,"Penyihir Merah","ranged","fire",5,24,38,56,104,72,"#ff7a3c"],
 mDarkKnight:[4,"Ksatria Gelap","melee","slash",9,34,42,60,112,92,"#c9a7ff"],
 mReaper:[5,"Pencabut Jiwa","teleport","soul",7,36,42,58,110,70,"#b8ffe9"],
 mGoblin:[6,"Goblin Belati","melee","slash",2,8,32,48,88,138,"#b8ffb0"],
 mOrc:[7,"Orc Kapak","melee","slash",6,20,42,58,106,96,"#8fe388"],
 mBoar:[8,"Goblin Penunggang Babi","charge","charge",5,20,52,52,100,104,"#ffb37a"],
 mOgre:[9,"Ogre Rawa","slam","shock",11,38,56,66,122,66,"#cfd8ce"],
 mBombGoblin:[10,"Goblin Bom","ranged","bomb",3,16,38,50,92,88,"#ff9a5c"],
 mGoblinGun:[11,"Goblin Senapan","ranged","bullet",3,16,34,50,92,104,"#ffd76a"],
 mTroll:[12,"Troll Kapak","charge","charge",9,32,46,60,112,84,"#7fe8d8"],
 mSpider:[13,"Laba-laba Abyss","dash","web",4,16,46,38,84,118,"#e8f0ea"],
 mSlimeG:[14,"Slime Hijau","hop","slash",2,7,38,34,76,90,"#7fe86a"],
 mSlimeO:[15,"Slime Oranye","hop","spit",3,11,40,36,80,86,"#ffb03c"],
 mSlimeR:[16,"Slime Merah","hop","fire",4,15,42,38,84,92,"#ff5a3c"],
 mDemonHead:[17,"Kepala Iblis","fly","spit",6,26,50,48,104,88,"#c9a7ff"],
 mGhost:[18,"Api Arwah","fly","soul",3,15,36,46,92,96,"#8fd8ff"],
 mSnake:[19,"Ular Pasir","slither","slash",3,12,48,34,80,132,"#ffd76a"],
 mWolf:[20,"Serigala Abu","dash","slash",4,15,48,40,88,128,"#cfe5dc"],
 mWolfDark:[21,"Serigala Bayangan","dash","slash",6,22,50,42,94,146,"#9a7fe8"],
 mBear:[22,"Beruang Gua","charge","charge",10,34,56,58,112,88,"#ffb37a"],
 mBarbarian:[23,"Barbar Sungai","melee","slash",7,24,40,58,106,108,"#ff9a7a"],
 mHarpy:[24,"Harpy Langit","fly","dive",5,22,44,52,104,118,"#7fe8d8"],
 mFireElem:[25,"Elemental Api","fly","fire",6,26,46,52,106,92,"#ff8a3c"],
 mImp:[26,"Imp Kecil","fly","fire",2,10,34,42,84,128,"#ff7a5c"],
 mDemonWing:[27,"Iblis Bersayap","teleport","fire",8,34,46,58,112,84,"#ff5a7a"],
 mDemonBrute:[28,"Iblis Raksasa","slam","shock",14,52,58,68,128,72,"#ff5a3c"],
 mHellhound:[29,"Anjing Neraka","dash","fire",7,28,52,44,96,150,"#ff7a3c"],
 mSpearKnight:[30,"Ksatria Tombak","charge","charge",8,30,42,60,112,100,"#cfe5dc"],
 mTombstone:[31,"Batu Nisan Hidup","summon","summon",8,26,40,52,96,50,"#b8ffe9"],
 mZombie:[32,"Zombie Abyss","melee","slash",5,14,36,54,98,76,"#a8e88a"],
 mWitch:[33,"Penyihir Rawa","ranged","poison",5,24,38,56,104,82,"#7fe86a"],
 mVampire:[34,"Vampir Tua","teleport","soul",8,36,40,58,110,86,"#ff5a7a"],
 mDarkMage:[35,"Penyihir Kegelapan","summon","magic",9,42,44,58,112,66,"#c9a7ff"],
 mYeti:[36,"Yeti Tambang","slam","shock",13,46,58,66,126,70,"#bcd2ff"],
 mGolem:[37,"Golem Baja","slam","shock",16,58,60,68,130,56,"#ffd76a"]};
const MONSTER_FLY=new Set(["mDemonHead","mGhost","mHarpy","mFireElem","mImp","mReaper","mDemonWing","mVampire"]);
const ENEMY_TEMPLATES=[
  {kind:"beetle",x:980,y:742},{kind:"bat",x:1420,y:560},{kind:"beetle",x:1880,y:742},
  {kind:"bat",x:2380,y:610},{kind:"spitter",x:2860,y:742},{kind:"bat",x:3180,y:500},
  {kind:"beetle",x:3660,y:752},{kind:"spitter",x:3740,y:752},
  {kind:"shield",x:4780,y:742},{kind:"bat",x:4960,y:540},{kind:"brute",x:5120,y:724},
  {kind:"shield",x:6560,y:458},{kind:"bat",x:7060,y:560},{kind:"spitter",x:7240,y:702},
  {kind:"brute",x:7860,y:664},{kind:"bat",x:7980,y:520},
  {kind:"viking",x:5420,y:742},{kind:"viking",x:6620,y:428},{kind:"viking",x:8060,y:712},
  {kind:"bat",x:9860,y:600},{kind:"spitter",x:10120,y:742},{kind:"bat",x:10520,y:520},
  {kind:"beetle",x:10860,y:742},{kind:"bat",x:11280,y:300},{kind:"spitter",x:11520,y:742},
  {kind:"jumper",x:2550,y:742},{kind:"archer",x:3980,y:742},{kind:"kamikaze",x:4680,y:560},
  {kind:"jumper",x:5650,y:762},{kind:"archer",x:6380,y:762},{kind:"kamikaze",x:7000,y:520},
  {kind:"archer",x:7580,y:702},{kind:"jumper",x:8300,y:732},{kind:"kamikaze",x:9020,y:540},
  {kind:"archer",x:10400,y:742},{kind:"jumper",x:11880,y:742},{kind:"kamikaze",x:12260,y:500},
  /* v7.4 monster sheet Farhan, tersebar per dunia makin sulit */
  {kind:"mGoblin",x:1040,y:742},{kind:"mSkeleton",x:1780,y:736},{kind:"mZombie",x:1960,y:736},
  {kind:"mSlimeG",x:2140,y:756},{kind:"mSpider",x:2680,y:762},{kind:"mSnake",x:2940,y:766},
  {kind:"mWolf",x:3660,y:760},{kind:"mWitch",x:3820,y:744},{kind:"mBombGoblin",x:2460,y:750},
  {kind:"mOrc",x:4760,y:762},{kind:"mGunner",x:5140,y:766},{kind:"mBear",x:5740,y:762},
  {kind:"mSpearKnight",x:5480,y:760},{kind:"mGhost",x:6060,y:540},{kind:"mHarpy",x:6340,y:500},
  {kind:"mBarbarian",x:6260,y:762},{kind:"mImp",x:6680,y:520},{kind:"mElf",x:6600,y:552},
  {kind:"mYeti",x:7060,y:694},{kind:"mDarkMage",x:7520,y:634},{kind:"mWolfDark",x:7860,y:718},
  {kind:"mGolem",x:8020,y:692},{kind:"mFireElem",x:8300,y:500},{kind:"mDarkKnight",x:8240,y:730},
  {kind:"mDemonHead",x:9280,y:470},{kind:"mSlimeR",x:10060,y:762},{kind:"mVampire",x:10980,y:742},
  {kind:"mHellhound",x:11660,y:756},{kind:"mDemonBrute",x:12330,y:732},{kind:"mTombstone",x:11860,y:748},
  {kind:"mBoar",x:4980,y:768},{kind:"mTroll",x:6380,y:760},{kind:"mOgre",x:7280,y:472},
  {kind:"mRedMage",x:8960,y:734},{kind:"mReaper",x:9180,y:520},{kind:"mDemonWing",x:12080,y:520},
  {kind:"mGoblinGun",x:5580,y:770},{kind:"mSlimeO",x:3160,y:764}
];
function makeEnemy(kind,x,y,opts={}){
  const base={kind,x,y,w:36,h:36,vx:0,vy:0,hp:2,maxHp:2,face:-1,t:rand(0,9),state:"idle",stateT:0,flash:0,invuln:0,dead:false,geo:6,homeX:x,homeY:y,phase:1,attackCd:rand(.6,1.4),stagger:0,animT:rand(0,9),hideT:0,...opts};
  if(kind==="bat"){base.w=34;base.h=28;base.hp=base.maxHp=1;base.geo=5;}
  if(kind==="spitter"){base.w=38;base.h=46;base.hp=base.maxHp=2;base.geo=9;}
  if(kind==="shield"){base.w=38;base.h=58;base.hp=base.maxHp=5;base.geo=16;}
  if(kind==="brute"){base.w=60;base.h=76;base.hp=base.maxHp=8;base.geo=28;}
  if(kind==="shade"){base.w=30;base.h=46;base.hp=base.maxHp=6;base.geo=opts.geo||0;}
  if(kind==="miniboss"){base.w=74;base.h=96;base.hp=base.maxHp=26;base.geo=180;base.name="PENJAGA GERBANG KOTA";}
  if(kind==="boss"){base.w=84;base.h=112;base.hp=base.maxHp=48;base.geo=450;base.name="PENJAGA PUNCAK";}
  if(kind==="viking"){base.w=38;base.h=58;base.hp=base.maxHp=6;base.geo=22;}
  if(kind==="queen"){base.w=120;base.h=102;base.hp=base.maxHp=40;base.geo=600;base.name="RATU LEBAH";}
  if(kind==="jumper"){base.w=36;base.h=40;base.hp=base.maxHp=4;base.geo=18;}
  if(kind==="archer"){base.w=36;base.h=56;base.hp=base.maxHp=4;base.geo=20;}
  if(kind==="kamikaze"){base.w=30;base.h=28;base.hp=base.maxHp=2;base.geo=14;}
  if(MONSTERS[kind]){const m=MONSTERS[kind];base.monster=true;base.w=m[6];base.h=m[7];
    base.hp=base.maxHp=m[4];base.geo=m[5];base.name=m[1];}
  // kurva kesulitan per bab: makin timur, makin keras
  const tier=areaAt(x);base.tier=tier;
  if(!["boss","miniboss","queen"].includes(kind)&&tier>0){
    base.hp=base.maxHp=Math.round(base.maxHp*(1+tier*.22));base.geo=Math.round(base.geo*(1+tier*.25));}
  if(opts.elite){base.elite=true;base.hp=base.maxHp=Math.round(base.maxHp*3);base.geo*=5;base.w=Math.round(base.w*1.18);base.h=Math.round(base.h*1.18);}
  const hm=diff().hp*(1+(save&&save.story?save.story.ng||0:0)*.3);if(hm!==1){base.hp=base.maxHp=Math.max(1,Math.round(base.maxHp*hm));}
  return base;
}
function resetEnemies(){
  enemies=ENEMY_TEMPLATES.map((t,i)=>makeEnemy(t.kind,t.x,t.y,{elite:i%7===3}));
  if(save&&save.shade)enemies.push(makeEnemy("shade",save.shade.x,save.shade.y,{geo:save.shade.geo}));
  bossRef=null;bossActive=false;miniActive=false;
  bossGate.open=true;miniGateL.open=true;miniGateR.open=true;queenGateL.open=true;queenGateR.open=true;
}
function allSolids(){
  const list=solids.concat(movingPlatforms,CRUMBLES.filter(c=>c.state!=="gone"));
  if(!secretWall.broken)list.push(secretWall);
  if(!cityGate.open)list.push(cityGate);
  if(!bossGate.open)list.push(bossGate);
  if(!miniGateL.open)list.push(miniGateL);
  if(!miniGateR.open)list.push(miniGateR);
  if(!queenGateL.open)list.push(queenGateL);
  if(!queenGateR.open)list.push(queenGateR);
  return list;
}
function spawnParticles(x,y,n,color,speed=160,life=.6,size=3,grav=300){
  const q=gfx(),cap=q==="low"?120:q==="medium"?280:460;
  n=Math.ceil(n*(q==="low"?.35:q==="medium"?.7:1));
  for(let i=0;i<n&&particles.length<cap;i++){const a=rand(0,TAU),s=rand(speed*.25,speed);
    particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:rand(life*.5,life),maxLife:life,color,size:rand(size*.5,size*1.4),grav});}
}
function floater(x,y,text,color="#fff"){floaters.push({x,y,text,color,life:1});}
function dropGeo(x,y,amount){
  let left=Math.round(amount*diff().geo);
  while(left>0&&geoDrops.length<140){const v=left>=10?10:left>=5?5:1;left-=v;
    geoDrops.push({x,y,vx:rand(-150,150),vy:rand(-330,-150),value:v,t:rand(0,9),grounded:false});}
}

/* ---------------- Input ---------------- */
function targetDPR(){return Math.min(gfx()==="low"?1:gfx()==="medium"?1.25:1.5,window.devicePixelRatio||1);}
function resize(){
  DPR=targetDPR();
  VW=canvas.clientWidth||window.innerWidth;VH=canvas.clientHeight||window.innerHeight;
  canvas.width=Math.round(VW*DPR);canvas.height=Math.round(VH*DPR);
  const aspect=VW/VH;
  viewW=aspect<0.72?470:aspect<1.15?700:980; // v7.2 skala Hollow Knight: kamera zoom-in
  viewH=viewW/aspect;scale=VW/viewW;
}
window.addEventListener("resize",resize);
if(window.visualViewport)window.visualViewport.addEventListener("resize",resize);
window.addEventListener("orientationchange",()=>setTimeout(resize,60));resize();
const keyMap={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down"};
const keyHeld=codes=>codes.some(code=>keys[code]);
const attackKeys=["KeyJ","KeyZ","KeyX"],focusKeys=["KeyC","KeyI"],jumpKeys=["Space","KeyK"];
const buttonPointers=new Map();
window.addEventListener("keydown",e=>{
  ensureAudio();
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();
  if(e.repeat)return;keys[e.code]=true;
  if(jumpKeys.includes(e.code)&&!input.jump){input.jumpPressed=true;input.jump=true;}
  if(attackKeys.includes(e.code)&&!input.attackHeld){input.attackPressed=true;input.attackHeld=true;}
  if(["ShiftLeft","ShiftRight","KeyL"].includes(e.code))input.dashPressed=true;
  if(focusKeys.includes(e.code)&&!input.focus){input.focus=true;input.focusPressed=true;}
  if(e.code==="KeyE")input.interactPressed=true;
  if(e.code==="KeyN")toggleMute();
  if(e.code==="KeyP"||e.code==="Escape"){
    if(layoutEditing)closeLayoutEditor();
    else if(state==="play")openPause();
    else if(state==="panel"||state==="pause")closePanel();
  }
});
window.addEventListener("keyup",e=>{keys[e.code]=false;
  if(attackKeys.includes(e.code)&&!keyHeld(attackKeys)&&!btnState.attack){input.attackHeld=false;input.attackReleased=true;}
  if(jumpKeys.includes(e.code)&&!keyHeld(jumpKeys)&&!btnState.jump)input.jump=false;
  if(focusKeys.includes(e.code)&&!keyHeld(focusKeys)&&!btnState.focus){input.focus=false;input.focusReleased=true;}
});
window.addEventListener("blur",()=>{
  for(const code of Object.keys(keys))keys[code]=false;
  joyVec.active=false;joyVec.x=joyVec.y=0;joyKnob.style.transform="translate(-50%,-50%)";
  for(const key of Object.keys(btnState))btnState[key]=false;
  for(const el of buttonPointers.keys())el.classList.remove("pressed");
  buttonPointers.clear();
  input.jump=input.attackHeld=input.focus=false;
  input.jumpPressed=input.attackPressed=input.dashPressed=input.focusPressed=input.interactPressed=false;
  input.attackReleased=input.focusReleased=false;
});
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden)return;
  if(state==="play")openPause();
});
function bindButton(id,prop,pressedProp){
  const el=$(id);
  const down=e=>{e.preventDefault();
    if(buttonPointers.has(el))return;
    buttonPointers.set(el,e.pointerId);
    ensureAudio();el.classList.add("pressed");btnState[prop]=true;
    if((prop==="attack"&&input.attackHeld)||(prop==="jump"&&input.jump)||(prop==="focus"&&input.focus))return;
    if(pressedProp)input[pressedProp]=true;
    if(prop==="attack")input.attackHeld=true;
    if(prop==="jump")input.jump=true;
    if(prop==="focus"){input.focus=true;input.focusPressed=true;}};
  const up=e=>{
    if(buttonPointers.get(el)!==e.pointerId)return;
    buttonPointers.delete(el);
    e.preventDefault();el.classList.remove("pressed");btnState[prop]=false;
    if(prop==="attack"&&!keyHeld(attackKeys)){input.attackHeld=false;input.attackReleased=true;}
    if(prop==="jump"&&!keyHeld(jumpKeys))input.jump=false;
    if(prop==="focus"&&!keyHeld(focusKeys)){input.focus=false;input.focusReleased=true;}};
  el.addEventListener("pointerdown",down);el.addEventListener("pointerup",up);
  el.addEventListener("pointercancel",up);el.addEventListener("pointerleave",up);
  el.addEventListener("lostpointercapture",up);
  el.addEventListener("contextmenu",e=>e.preventDefault());
}
bindButton("jumpBtn","jump","jumpPressed");
bindButton("attackBtn","attack","attackPressed");
bindButton("dashBtn","dash","dashPressed");
bindButton("focusBtn","focus",null);
$("interactBtn").addEventListener("pointerdown",e=>{e.preventDefault();ensureAudio();input.interactPressed=true;});
const joy=$("joy"),joyKnob=$("joyKnob");
let joySizeDirty=true;
function joyMove(e){
  if(joySizeDirty){joy._rect=joy.getBoundingClientRect();joySizeDirty=false;}
  const r=joy._rect,cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);
  const len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len;}
  joyVec.x=Math.abs(dx)<.2?0:dx;joyVec.y=Math.abs(dy)<.2?0:dy; // dead zone 0.2
  joyKnob.style.transform=`translate(calc(-50% + ${dx*36}px), calc(-50% + ${dy*36}px))`;
}
joy.addEventListener("pointerdown",e=>{
  e.preventDefault();
  if(joyVec.active)return;
  ensureAudio();joy.setPointerCapture(e.pointerId);
  joy._rect=joy.getBoundingClientRect();joySizeDirty=false;
  joyVec.active=true;joyVec.id=e.pointerId;joyMove(e);
});
window.addEventListener("resize",()=>{joySizeDirty=true;});
if(window.visualViewport)window.visualViewport.addEventListener("resize",()=>{joySizeDirty=true;});
joy.addEventListener("pointermove",e=>{if(joyVec.active&&e.pointerId===joyVec.id)joyMove(e);});
const joyEnd=e=>{if(e.pointerId!==joyVec.id)return;joyVec.active=false;joyVec.x=joyVec.y=0;joyKnob.style.transform="translate(-50%,-50%)";};
joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
joy.addEventListener("lostpointercapture",joyEnd);
document.addEventListener("touchmove",e=>{
  if(e.target&&e.target.closest&&e.target.closest("#panel,#menu"))return; // panel wajib bisa scroll jari
  e.preventDefault();
},{passive:false});
document.addEventListener("gesturestart",e=>{
  if(e.target&&e.target.closest&&e.target.closest("#panel,#menu"))return;
  e.preventDefault();
});

function readInput(){
  let x=joyVec.x,y=joyVec.y;
  if(keys.KeyA||keys.ArrowLeft)x-=1;
  if(keys.KeyD||keys.ArrowRight)x+=1;
  if(keys.KeyW||keys.ArrowUp)y-=1;
  if(keys.KeyS||keys.ArrowDown)y+=1;
  input.x=clamp(x,-1,1);input.y=clamp(y,-1,1);
  if(btnState.jump)input.jump=true;
  if(btnState.focus)input.focus=true;
}
function consumePressed(){input.jumpPressed=input.attackPressed=input.attackReleased=input.dashPressed=input.focusPressed=input.focusReleased=input.interactPressed=false;}

/* ---------------- Panels / flow ---------------- */
let panelBackFn=null,skinPreviewTimer=null;
function stopSkinPreview(){if(skinPreviewTimer){clearInterval(skinPreviewTimer);skinPreviewTimer=null;}}
function openPanel(kicker,title,bodyHTML,actions,returnState="play",backFn=null){
  stopSkinPreview();
  panelReturn=returnState;state="panel";panelBackFn=backFn;
  try{history.pushState({gebukaraPanel:1},"");}catch(e){}
  $("panelKicker").textContent=kicker;$("panelTitle").textContent=title;$("panelBody").innerHTML=bodyHTML;
  const box=$("panelActions");box.innerHTML="";
  actions.forEach(a=>{const b=document.createElement("button");b.className="panelBtn"+(a.main?" main":"");
    b.textContent=a.label;b.disabled=!!a.disabled;b.onclick=()=>{ensureAudio();a.fn&&a.fn();};box.appendChild(b);});
  $("panel").classList.remove("hidden");
  const sc=$("panelScroll");if(sc)sc.scrollTop=0;
}
function closePanel(){
  stopSkinPreview();panelBackFn=null;
  $("panel").classList.add("hidden");
  if(panelReturn==="menu"&&state==="panel"){state="menu";$("menu").classList.remove("hidden");refreshMenu();}
  else state="play";
}
$("panelBack").onclick=()=>{ensureAudio();const fn=panelBackFn;panelBackFn=null;if(fn)fn();else closePanel();};
window.addEventListener("popstate",()=>{
  if(!$("panel").classList.contains("hidden")){const fn=panelBackFn;panelBackFn=null;if(fn)fn();else closePanel();}
});
function refreshMenu(){
  const s=loadSave();$("continueBtn").classList.toggle("hidden",!s);
  $("saveInfo").textContent=s?`Raka · ${taskBab(s.story?Math.min(7,(s.story.frags||[]).length):0)} · ${T("frag")} ${(s.story?.frags||[]).length}/7 · ◆ ${s.geo||0} geo`:T("noSave");
  $("continueBtn").textContent=s?`${T("continue")} · ${taskBab(s.story?Math.min(7,(s.story.frags||[]).length):0).split("·")[0].trim()}`:T("continue");
  $("muteBtn").textContent=muted?"✕":"♪";
}
function toggleMute(){muted=!muted;localStorage.setItem(MUTE_KEY,muted?"1":"0");syncAudioVolume();refreshMenu();toast(muted?(settings.lang==="en"?"Sound off":"Suara mati"):(settings.lang==="en"?"Sound on":"Suara hidup"),1200);}
$("muteBtn").onclick=()=>{ensureAudio();toggleMute();};
$("pauseBtn").onclick=()=>{ensureAudio();if(state==="play")openPause();else if(state==="panel"||state==="pause")closePanel();};
$("howBtn").onclick=()=>{ensureAudio();openPanel(T("howKick"),T("howSub"),
  settings.lang==="en"
  ?`<p><b>Move</b> stick / A-D · <b>Jump</b> ↑ button / Space · <b>Attack</b> ⚔ / J. Hold up/down to strike that way; attack downward in air to <b>pogo</b>.</p>
   <p>Hitting monsters fills <b>Soul</b>. <b>Tap FOCUS</b> to shoot soul, <b>hold FOCUS</b> while still to heal 1 mask.</p>
   <p><b>Benches</b> heal, save, and equip charms. ⚠️ <b>DEATH = BACK TO THE START</b>: this run's fragments and geo reset; your shade waits where you fell holding bonus geo. Skins, settings, and achievements stay safe. Your objective is written in the pill at the top.</p>
   <p>Find <b>Dash</b>, <b>Double Jump</b>, and <b>Wall Climb</b> in the Bee Queen's Hive (Honey Gate in Mushroom Forest).</p>
   <p><b>Hold ATTACK</b> then release = Nail Art wave. <b>Stick down + tap FOCUS in air</b> = Soul Slam. Climb <b>wooden ladders</b> with stick up/down.</p>
   <p>Collect 🍯 Honey for Miro, ✦ 20 Golden Spores, beat golden elites, and challenge the <b>Pantheon</b> at the Abyss Gate statue.</p>`
  :`<p><b>Gerak</b> analog / A-D · <b>Lompat</b> tombol ↑ / Space · <b>Serang</b> ⚔ / J. Tahan arah atas/bawah untuk menyerang ke arah itu; serang ke bawah di udara untuk <b>pogo</b>.</p>
   <p>Memukul monster mengisi <b>Jiwa</b>. <b>Tap FOKUS</b> menembak jiwa, <b>tahan FOKUS</b> sambil diam menyembuhkan 1 topeng.</p>
   <p><b>Bangku</b> menyembuhkan, menyimpan, dan tempat memasang jimat. ⚠️ <b>MATI = KEMBALI KE AWAL PERJALANAN</b>: fragmen dan geo run ini reset, bayanganmu menunggu di tempat kau tumbang membawa geo bonus. Skin, pengaturan, dan pencapaian tetap aman. Objektif tertulis di pil atas layar.</p>
   <p>Temukan <b>Dash</b>, <b>Lompat Ganda</b>, dan <b>Panjat Dinding</b> di Sarang Ratu Lebah (Gerbang Madu di Hutan Jamur).</p>
   <p><b>Tahan SERANG</b> lalu lepas = Nail Art gelombang. <b>Analog bawah + tap FOKUS di udara</b> = Hantaman Jiwa. Panjat <b>tangga kayu</b> dengan analog atas/bawah.</p>
   <p>Kumpulkan 🍯 Madu untuk Miro, ✦ 20 Spora Emas, kalahkan elite emas, dan tantang <b>Pantheon</b> di patung Gerbang Abyss.</p>`,
  [{label:T("understand"),main:true,fn:closePanel}],"menu");};
$("newBtn").onclick=()=>{ensureAudio();startGame(true);};
$("settingsBtn").onclick=()=>{ensureAudio();openSettings("menu");};
$("continueBtn").onclick=()=>{ensureAudio();startGame(false);};

function benchPos(id){return benches.find(b=>b.id===id)||benches[0];}
function startGame(fresh){
  if(fresh||!loadSave()){save=defaultSave();localStorage.setItem(SAVE_KEY,JSON.stringify(save));}
  else save=loadSave();
  runTime=save.playTime||0;rush={active:false,idx:0,timer:0,nextBossAt:null};
  player.maxHp=maxHpCalc();player.hp=player.maxHp;player.soul=0;player.geo=save.geo||0;
  player.comboHits=0;player.comboTimer=0;player.chargeT=0;player.charging=false;player.dive=false;player.onLadder=false;
  player.dead=false;player.vx=player.vy=0;player.invuln=0;
  secretWall.broken=!!save.secretWall;lever.on=!!save.lever;cityGate.open=!!save.lever;
  const b=benchPos(save.bench);player.x=b.x-12;player.y=b.y-player.h;player.face=1;
  player.lastSafe={x:player.x,y:player.y};
  particles=[];projectiles=[];enemyShots=[];geoDrops=[];floaters=[];afterimages=[];corpses=[];
  player.deadT=0;player.hurtT=0;player.slashAnimT=9;
  resetEnemies();currentArea=-1;
  $("menu").classList.add("hidden");$("panel").classList.add("hidden");state="play";
  updateDashButton();snapCamera();
  if(fresh)setTimeout(()=>{if(state==="play")storyIntro();},350);
  toast(fresh?T("begin"):T("welcome"),2600);
}
function updateDashButton(){$("dashBtn").classList.toggle("locked",!(save&&save.abilities.dash));}
function openSettings(returnState="play"){
  const cyc=(label,val,fn)=>({label:`${label}: ${val}`,fn:()=>{fn();saveSettings();openSettings(returnState);}});
  const gfxName=gfx()==="low"?T("low"):gfx()==="medium"?T("med"):T("high");
  openPanel(T("setKick"),T("setSub"),
   `<p>${T("gfxNote")}</p>
    <p>${T("graphics")} <b>${gfxName}</b> · ${T("language")} <b>${settings.lang==="en"?"English":"Indonesia"}</b> · ${T("difficulty")} <b>${diff().name}</b></p>`,
   [cyc(T("graphics"),gfxName,()=>{const o=["low","medium","high"];
      settings.quality=o[(o.indexOf(gfx())+1)%3];}),
    cyc(T("language"),settings.lang==="en"?"ENGLISH":"INDONESIA",()=>{
      settings.lang=settings.lang==="en"?"id":"en";}),
    {label:T("skin"),fn:()=>{if(!save)save=loadSave()||defaultSave();openSkin("settings-"+returnState);}},
    {label:T("layout"),fn:()=>openLayoutEditor(returnState)},
    cyc(T("difficulty"),diff().name,()=>{const o=["santai","normal","abyss"];
      settings.difficulty=o[(o.indexOf(settings.difficulty)+1)%3];
      player.maxHp=maxHpCalc();player.hp=Math.min(player.hp,player.maxHp);}),
    cyc(T("btnSize"),Math.round(settings.btnScale*100)+"%",()=>{settings.btnScale=settings.btnScale>=1.3?.8:+(settings.btnScale+.15).toFixed(2);}),
    cyc(T("btnOpacity"),Math.round(settings.btnOpacity*100)+"%",()=>{settings.btnOpacity=settings.btnOpacity<=.45?1:+(settings.btnOpacity-.18).toFixed(2);}),
    cyc(T("lefty"),settings.lefty?T("yes"):T("no"),()=>settings.lefty=!settings.lefty),
    cyc(T("vibrate"),settings.vibrate?T("on"):T("off"),()=>settings.vibrate=!settings.vibrate),
    cyc(T("musicVol"),Math.round((settings.musicVol==null?.7:settings.musicVol)*100)+"%",()=>settings.musicVol=((settings.musicVol==null?.7:settings.musicVol)+.25)%1.01),
    {label:T("done"),main:true,fn:()=>{if(returnState==="menu")closePanel();else openPause();}}],returnState,
    ()=>{if(returnState==="menu")closePanel();else openPause();});
}

/* ===== v7.3 custom letak tombol: drag bebas, tersimpan localStorage ===== */
const LAYOUT_CONTROLS={joy:"joy",jump:"jumpBtn",attack:"attackBtn",dash:"dashBtn",focus:"focusBtn",act:"interactBtn"};
let layoutEditing=false,layoutReturn="play",layoutDrag=null;
function applyBtnLayout(){
  const lay=settings.btnLayout;
  document.body.classList.toggle("has-custom-layout",!!lay);
  for(const[key,id]of Object.entries(LAYOUT_CONTROLS)){
    const el=$(id);if(!el)continue;
    if(lay&&Array.isArray(lay[key])){
      el.style.left=(lay[key][0]*100)+"vw";el.style.top=(lay[key][1]*100)+"vh";
    }else{el.style.left="";el.style.top="";}
  }
}
function openLayoutEditor(returnState="play"){
  layoutReturn=returnState;layoutEditing=true;state="panel";
  $("panel").classList.add("hidden");$("menu").classList.add("hidden");
  document.body.classList.add("layout-edit");
  $("interactBtn").classList.remove("hidden");
  let bar=$("layoutBar");
  if(!bar){bar=document.createElement("div");bar.id="layoutBar";document.body.appendChild(bar);}
  bar.innerHTML=`<span>${T("layoutHint")}</span>
    <button type="button" id="layoutReset">${T("layoutReset")}</button>
    <button type="button" id="layoutDone" class="main">${T("layoutDone")}</button>`;
  bar.classList.remove("hidden");
  $("layoutReset").onclick=()=>{ensureAudio();settings.btnLayout=null;saveSettings();};
  $("layoutDone").onclick=()=>{ensureAudio();closeLayoutEditor();};
}
function closeLayoutEditor(){
  layoutEditing=false;layoutDrag=null;
  document.body.classList.remove("layout-edit");
  const bar=$("layoutBar");if(bar)bar.classList.add("hidden");
  openSettings(layoutReturn);
}
for(const[key,id]of Object.entries(LAYOUT_CONTROLS)){
  const el=$(id);if(!el)continue;
  el.addEventListener("pointerdown",e=>{
    if(!layoutEditing)return;
    e.preventDefault();e.stopPropagation();
    if(layoutDrag)return;
    layoutDrag={key,id,pointerId:e.pointerId};
    try{el.setPointerCapture(e.pointerId);}catch(err){}
    moveLayoutControl(e);
  },true);
  el.addEventListener("pointermove",e=>{
    if(!layoutEditing||!layoutDrag||layoutDrag.id!==id||e.pointerId!==layoutDrag.pointerId)return;
    e.preventDefault();e.stopPropagation();moveLayoutControl(e);
  },true);
  const end=e=>{
    if(!layoutEditing)return;
    e.preventDefault();e.stopPropagation();
    if(!layoutDrag||layoutDrag.id!==id||e.pointerId!==layoutDrag.pointerId)return;
    layoutDrag=null;
    localStorage.setItem(SET_KEY,JSON.stringify(settings));
  };
  el.addEventListener("pointerup",end,true);
  el.addEventListener("pointercancel",end,true);
  el.addEventListener("lostpointercapture",end,true);
}
function moveLayoutControl(e){
  if(!layoutDrag)return;
  if(!settings.btnLayout)settings.btnLayout={};
  // kunci posisi kontrol lain dulu agar tidak melompat saat mode custom aktif
  for(const[k,id]of Object.entries(LAYOUT_CONTROLS)){
    if(!settings.btnLayout[k]){
      const r=$(id).getBoundingClientRect();
      settings.btnLayout[k]=[(r.left+r.width/2)/window.innerWidth,(r.top+r.height/2)/window.innerHeight];
    }
  }
  const el=$(layoutDrag.id),r=el.getBoundingClientRect();
  const mx=(r.width/2+4)/window.innerWidth,my=(r.height/2+4)/window.innerHeight;
  settings.btnLayout[layoutDrag.key]=[
    clamp(e.clientX/window.innerWidth,mx,1-mx),
    clamp(e.clientY/window.innerHeight,my,1-my)];
  applyBtnLayout();
}
window.addEventListener("resize",()=>applyBtnLayout());
function openSkin(returnState="play"){
  if(!save)save=loadSave()||defaultSave();
  const animOf={ara:"araIdle",red:"redIdle",knight1:"idle",knight2:"skinIdle"};
  const rows=Object.keys(SKINS).map(id=>{
    const owned=save.skinsUnlocked.includes(id),active=save.skin===id;
    const hint=id==="knight1"?"Kalahkan miniboss atau beli di Miro (400 geo)":
               id==="knight2"?"Tamatkan game / menang Pantheon / beli di Miro (800 geo)":"Skin awal";
    return `<div class="skinCard${active?" active":""}"><canvas class="skinPreview" width="168" height="168" data-preview="${animOf[id]}" data-owned="${owned?1:0}" aria-label="Pratinjau ${SKINS[id].name}"></canvas>
      <div class="skinInfo"><b>${SKINS[id].name}</b><small>${SKINS[id].desc}</small><small>${owned?(active?"Sedang dipakai":"Sudah terbuka"):hint}</small></div>
      <button class="miniBtn" data-skin="${id}" ${owned&&!active?"":"disabled"}>${active?"DIPAKAI":owned?"PAKAI":"TERKUNCI"}</button></div>`;}).join("");
  const back=()=>{if(returnState.startsWith("settings-"))openSettings(returnState.slice(9));else if(returnState==="menu"||returnState==="bench")closePanel();else openPause();};
  openPanel("Skin ksatria","Wajah perjalananmu",rows,
    [{label:"SELESAI",main:true,fn:back}],returnState,back);
  // pratinjau sprite asli beranimasi idle dari atlas knight
  const drawPreviews=()=>{
    document.querySelectorAll("[data-preview]").forEach(cv=>{
      const g=cv.getContext("2d");g.clearRect(0,0,168,168);
      g.fillStyle="rgba(0,0,0,.35)";g.beginPath();g.ellipse(84,150,44,8,0,0,TAU);g.fill();
      if(cv.dataset.preview==="araIdle"&&IMG_OK.hero){
        const f=Math.floor(time*5)%10;g.imageSmoothingEnabled=false;
        if(cv.dataset.owned!=="1")g.filter="grayscale(1) brightness(.55)";
        g.drawImage(IMG.hero,f*48,0,48,60,84-52,152-130,104,130);g.filter="none";
      }
      const meta=KNIGHT_ANIM[cv.dataset.preview];
      if(meta&&IMG_OK.knight){
        const f=Math.floor(time*5)%meta[1],sc=cv.dataset.preview==="redIdle"?1.55:2.0;
        g.imageSmoothingEnabled=false;
        if(cv.dataset.owned!=="1")g.filter="grayscale(1) brightness(.55)";
        g.drawImage(IMG.knight,f*120,meta[0]*80,120,80,84-54.5*sc,152-80*sc,120*sc,80*sc);
        g.filter="none";
      }else{g.fillStyle="#ffe2a0";g.font="44px Georgia";g.textAlign="center";g.fillText("✦",84,96);}
    });
  };
  drawPreviews();skinPreviewTimer=setInterval(drawPreviews,140);
  document.querySelectorAll("[data-skin]").forEach(b=>b.onclick=()=>{
    save.skin=b.dataset.skin;persist();SFX.soul();
    toast(`Skin: <b>${SKINS[save.skin].name}</b>`);openSkin(returnState);});
}
function startBossRush(){
  const unlocked=save.miniboss;
  if(!unlocked){toast("Pantheon terkunci. Kalahkan Penjaga Gerbang Kota dulu.");return;}
  rush={active:true,idx:0,timer:0,nextBossAt:null};dlg=null;document.body.classList.remove("dialog-on");
  $("menu").classList.add("hidden");$("panel").classList.add("hidden");
  player.x=8450;player.y=790-player.h;player.vx=player.vy=0;player.hp=player.maxHp;
  enemies=enemies.filter(e=>!["miniboss","queen","boss"].includes(e.kind));
  closePanel();state="play";snapCamera();spawnRushBoss();
  toast("<b>PANTHEON GEBUKARA</b><br>Tiga penjaga, tanpa bangku. Semoga tudungmu kuat.",3800);
}
function spawnRushBoss(){
  const kinds=["miniboss","queen","boss"];
  const kind=kinds[rush.idx];
  const y=kind==="queen"?560:790-(kind==="boss"?138:118);
  bossRef=makeEnemy(kind,8720,y);enemies.push(bossRef);
  bossActive=kind==="boss"||kind==="queen";miniActive=kind==="miniboss";
  bossGate.open=false;SFX.roar();buzz(90);shake=Math.max(shake,9);
}
function openPause(){
  const abilities=[save.abilities.dash?"≫ Dash":null,save.abilities.double?"↑↑ Lompat Ganda":null,save.abilities.climb?"🧗 Panjat Dinding":null].filter(Boolean).join(" · ")||"Belum ada kemampuan";
  const ach=[["firstBoss","Boss pertama tumbang"],["queen","Ratu Lebah tumbang"],["win","Tamat"],["combo25","Combo 25"],["rich","Kaya 1000 geo"],["spora20","20 Spora Emas"],["rush","Juara Pantheon"]]
    .map(([id,label])=>`${save.achievements.includes(id)?"🏆":"○"} ${label}`).join("<br>");
  const charms=save.charmsEquipped.map(id=>CHARMS[id].icon+" "+CHARMS[id].name).join("<br>")||"Tidak ada jimat terpasang";
  openPanel(T("pauseKick"),T("pauseSub"),
   `<div class="stats"><div class="stat"><b>${AREAS[areaAt(player.x)].name}</b>Area</div><div class="stat"><b>◆ ${player.geo}</b>Geo</div><div class="stat"><b>${fmtTime(runTime)}</b>Waktu</div><div class="stat"><b>${save.deaths||0}</b>Kematian</div></div>
    <p>${ico("quest")}<b>${taskBab(currentTask())}</b> · Ara/Raka · Fragmen Hidup <b>${fragCount()}/7</b> (${FRAGS.filter((f,i)=>story().frags.includes(i+1)).join(", ")||"belum ada"})</p>
    <p><b>🎯 ${objectiveText()}</b></p>
    <p>${ico("heart")}<b>Pilihan moral:</b> ${goodScore()} baik / ${egoScore()} egois · <b>Quest sampingan:</b> Teh Luma ${story().side.teh===2?"✓":story().embun.length+"/3 embun"} · Roti Wirya ${story().side.roti===2?"✓":"—"} · Elite Miro ${story().side.elite===2?"✓":"—"} · Tablet Timo ${story().side.tablet===2?"✓":Math.min(3,story().tabletsRead||0)+"/3"}${story().ending?" · Ending: "+story().ending:""}${story().ng?" · NG+ "+story().ng:""}</p>
    <p><b>Jurnal:</b> 🍯 Madu Emas ${save.honey} · ✦ Spora ${save.spora.length}/20 · Quest Miro ${save.questMiro===2?"selesai ✓":save.questMiro===1?Math.min(5,save.honey)+"/5 madu":"bicara dengan Miro"}${save.title?" · Gelar: "+save.title:""}${save.bossRushBest?" · Rekor Pantheon "+fmtTime(save.bossRushBest):""}</p>
    <p><b>Kemampuan:</b> ${abilities} · <b>Skin:</b> ${SKINS[save.skin].name} · <b>Kesulitan:</b> ${diff().name}</p>
    <p><b>Jimat:</b><br>${charms}</p><p><b>Pencapaian:</b><br>${ach}</p>
    <p style="font-size:12px;color:#9db8ac">Sprite baru: Mossy Tileset · Plant Animations · Slimes · BlueWizard · Sample Idle/Walk (dari Farhan) · UI Dark Ages oleh Hypnobius · Fantasy Knight oleh aamatniekss · Legacy Fantasy: High Forest oleh Anokolisa · Vikings oleh Fernando Baroli & Jose Maria Costa · UI pack oleh nvisibles · Ikon Raven Fantasy oleh Clockwork Raven Studios</p>`,
   [{label:T("resume"),main:true,fn:closePanel},
    {label:T("skin"),fn:()=>openSkin("play")},
    {label:T("settings"),fn:()=>openSettings("play")},
    {label:"MENU UTAMA",fn:()=>{persist();state="menu";$("panel").classList.add("hidden");$("menu").classList.remove("hidden");refreshMenu();}}]);
  state="pause";
}
function showDialog(name,lines,onDone){
  let i=0;
  const render=()=>openPanel("Percakapan",name,`<p>“${lines[i]}”</p>`,
    [{label:i<lines.length-1?"LANJUT ▸":"SELESAI",main:true,fn:()=>{i++;if(i<lines.length)render();else{closePanel();onDone&&onDone();}}}]);
  render();
}
function openBench(bench){
  save.bench=bench.id;player.hp=player.maxHp;player.soul=Math.max(player.soul,33);
  if(!save.visited.includes(bench.area))save.visited.push(bench.area);
  if(!save.visitedBenches.includes(bench.id))save.visitedBenches.push(bench.id);
  resetEnemies();persist();SFX.bench();
  spawnParticles(player.x+12,player.y+20,26,"#b8ffe9",120,.9,3,-60);
  const render=()=>{
    const rows=save.charmsOwned.length?save.charmsOwned.map(id=>{const c=CHARMS[id],eq=save.charmsEquipped.includes(id);
      return `<div class="charmRow"><div class="charmIcon">${c.icon}</div><div><b>${c.name}</b> <small>${"◆".repeat(c.notch)} takik</small><small>${c.desc}</small></div>
      <button class="miniBtn" data-charm="${id}">${eq?"LEPAS":"PASANG"}</button></div>`;}).join("")
      :`<p>Belum punya jimat. Pedagang spora dan dinding rahasia menyembunyikannya.</p>`;
    const travels=benches.filter(b=>save.visitedBenches.includes(b.id)&&b.id!==bench.id)
      .map(b=>({label:"🐝 "+AREAS[b.area].name,fn:()=>{
        closePanel();toast("🐝 Kereta Lebah membawamu terbang…",1400);SFX.dash();
        spawnParticles(player.x+12,player.y+22,36,"#ffd76a",220,.9,4,-60);
        setTimeout(()=>{player.x=b.x-12;player.y=b.y-player.h;player.vx=player.vy=0;
          save.bench=b.id;player.lastSafe={x:player.x,y:player.y};resetEnemies();persist();snapCamera();
          toast("<b>"+AREAS[b.area].name+"</b>");},650);}}));
    openPanel("Bangku · tersimpan","Duduk dan bernafas",
      `<p>Topeng pulih. Perjalanan tersimpan. Takik jimat: <b>${notchUsed()} / 3</b></p>${rows}
       <p>🐝 <b>Kereta Lebah</b> — terbang ke bangku yang sudah dikunjungi:</p>`,
      [{label:"BANGKIT",main:true,fn:closePanel},{label:"GANTI SKIN",fn:()=>openSkin("bench")},...travels]);
    document.querySelectorAll("[data-charm]").forEach(btn=>btn.onclick=()=>{
      const id=btn.dataset.charm;
      if(save.charmsEquipped.includes(id))save.charmsEquipped=save.charmsEquipped.filter(x=>x!==id);
      else if(notchUsed()+CHARMS[id].notch<=3){save.charmsEquipped.push(id);SFX.soul();}
      else{toast("Takik tidak cukup. Lepas jimat lain dulu.");return;}
      persist();render();
    });
  };
  render();
}
function openShop(){
  if(save.questMiro===0){save.questMiro=1;persist();
    toast("<b>Quest baru: Madu untuk Miro</b><br>Kumpulkan 5 Madu Emas dari lebah / sarang.",4200);}
  if(save.questMiro===1&&save.honey>=5){
    save.honey-=5;save.questMiro=2;
    if(!save.charmsOwned.includes("honey"))save.charmsOwned.push("honey");
    persist();SFX.ability();
    toast("<b>Quest selesai!</b><br>Miro memberimu Jimat Madu Emas 🍯 Pasang di bangku.",4600);
  }
  const items=[
    {id:"steps",price:80},{id:"soul",price:120}
  ];
  const render=()=>{
    const rows=items.map(it=>{const c=CHARMS[it.id],owned=save.charmsOwned.includes(it.id);
      return `<div class="shopRow"><div class="charmIcon">${c.icon}</div><div><b>${c.name}</b><small>${c.desc}</small><small>${owned?"Sudah milikmu":"◆ "+it.price+" geo"}</small></div>
      <button class="miniBtn" data-buy="${it.id}" ${owned||player.geo<it.price?"disabled":""}>${owned?"DIMILIKI":"BELI"}</button></div>`;}).join("");
    const skinRows=[["knight1",400],["knight2",800]].map(([id,price])=>{
      const owned=save.skinsUnlocked.includes(id);
      return `<div class="shopRow"><div class="charmIcon">⚔</div><div><b>Skin ${SKINS[id].name}</b>
        <small>${owned?"Sudah terbuka":"◆ "+price+" geo"}</small></div>
        <button class="miniBtn" data-skinbuy="${id}" ${owned||player.geo<price?"disabled":""}>${owned?"DIMILIKI":"BELI"}</button></div>`;}).join("");
    openPanel("Miro, Pedagang Spora","Jimat berkilau, geo berkilau",
      `<p>Geomau: <b>◆ ${player.geo}</b> · 🍯 Madu ${save.honey}${save.questMiro===1?" (quest: "+Math.min(5,save.honey)+"/5)":""}. Pasang jimat di bangku.</p>${rows}${skinRows}`,
      [{label:"PERGI",main:true,fn:closePanel}]);
    document.querySelectorAll("[data-skinbuy]").forEach(btn=>btn.onclick=()=>{
      const price=btn.dataset.skinbuy==="knight1"?400:800;
      if(player.geo>=price){player.geo-=price;unlockSkin(btn.dataset.skinbuy,"dibeli dari Miro");persist();render();}});
    document.querySelectorAll("[data-buy]").forEach(btn=>btn.onclick=()=>{
      const it=items.find(x=>x.id===btn.dataset.buy);
      if(player.geo>=it.price&&!save.charmsOwned.includes(it.id)){
        player.geo-=it.price;save.charmsOwned.push(it.id);persist();SFX.geo();toast(`<b>${CHARMS[it.id].name}</b> didapat! Pasang di bangku.`);render();}
    });
  };
  render();
}
function die(){
  if(player.dead)return;player.dead=true;player.deadT=0;state="dead";SFX.death();shake=Math.max(shake,10);
  spawnParticles(player.x+12,player.y+22,70,"#101820",260,1.2,5,120);
  spawnParticles(player.x+12,player.y+22,36,"#dff7ef",180,1,3,-40);
  save.deaths=(save.deaths||0)+1;player.comboHits=0;
  if(rush.active){rush.active=false;bossGate.open=true;bossActive=miniActive=false;bossRef=null;
    toast("<b>Pantheon berakhir.</b><br>Para penjaga menunggu tantangan berikutnya.",3600);}
  save.shade={x:clamp(player.x,80,WORLD_W-120),y:clamp(player.y,120,760),geo:player.geo};
  player.geo=0;persist();
  setTimeout(()=>{
    const b=benchPos(save.bench);player.x=b.x-12;player.y=b.y-player.h;player.vx=player.vy=0;
    player.hp=player.maxHp;player.soul=0;player.dead=false;player.invuln=1.5;
    player.lastSafe={x:player.x,y:player.y};resetEnemies();state="play";snapCamera();
    toast("<b>Kau bangkit di bangku.</b><br>Bayanganmu menunggu di tempat kau tumbang, membawa geomu.",4200);
  },1500);
}
function winGame(){
  save.won=true;achieve("win","Tamat");unlockSkin("knight2","menamatkan GEBUKARA");persist();SFX.win();state="win";
  openPanel("Puncak Kristal","Jalan pulang terbuka",
   `<p>Penjaga Puncak menunduk. Di balik kristal, pagi pertama setelah seribu tahun menunggu.</p>
    <div class="stats"><div class="stat"><b>${fmtTime(runTime)}</b>Waktu</div><div class="stat"><b>◆ ${player.geo}</b>Geo</div>
    <div class="stat"><b>${save.deaths||0}</b>Kematian</div><div class="stat"><b>${save.charmsOwned.length}/7</b>Jimat</div>
    <div class="stat"><b>✦ ${save.spora.length}/20</b>Spora Emas</div><div class="stat"><b>${save.queen?"✓":"—"}</b>Ratu Lebah</div>
    <div class="stat"><b>${save.bossRushBest?fmtTime(save.bossRushBest):"—"}</b>Rekor Pantheon</div><div class="stat"><b>${diff().name}</b>Kesulitan</div></div>
    <p>Skin Ksatria Senja terbuka! Terus menjelajah, tantang Pantheon di patung Gerbang Abyss, atau pulang ke menu.</p>`,
   [{label:"LANJUT MENJELAJAH",main:true,fn:closePanel},
    {label:"MENU UTAMA",fn:()=>{state="menu";$("panel").classList.add("hidden");$("menu").classList.remove("hidden");refreshMenu();}}]);
  state="win";
}

/* ---------------- Physics & combat ---------------- */
function rectsOverlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function moveEntity(e,dt,isPlayer=false){
  e.x+=e.vx*dt;e.wallDir=0;
  for(const s of allSolids())if(rectsOverlap(e,s)){
    if(e.vx>0){e.x=s.x-e.w;e.wallDir=1;}else if(e.vx<0){e.x=s.x+s.w;e.wallDir=-1;}
    e.vx=0;
  }
  const prevBottom=e.y+e.h;
  e.y+=e.vy*dt;e.grounded=false;e.groundPlat=null;
  for(const s of allSolids())if(rectsOverlap(e,s)){
    if(e.vy>=0&&prevBottom<=s.y+18){e.y=s.y-e.h;e.vy=0;e.grounded=true;e.groundPlat=s;}
    else if(e.vy<0){ // corner correction 6px: nyaris lolos = lolos (Summer/Celeste)
      const leftGap=(e.x+e.w)-s.x,rightGap=(s.x+s.w)-e.x;
      if(isPlayer&&leftGap>0&&leftGap<=6)e.x=s.x-e.w-1;
      else if(isPlayer&&rightGap>0&&rightGap<=6)e.x=s.x+s.w+1;
      else{e.y=s.y+s.h;e.vy=0;}}
    else if(e.vy>=0){e.y=s.y-e.h;e.vy=0;e.grounded=true;e.groundPlat=s;}
  }
  if(isPlayer&&e.groundPlat&&movingPlatforms.includes(e.groundPlat)){e.x+=e.groundPlat.dx;e.y+=e.groundPlat.dy;}
}
function hurtPlayer(dmg=1,fromX=null,heavy=false){
  if(player.invuln>0||player.dead||state!=="play")return false;
  if(heavy&&settings.difficulty==="abyss")dmg=2;
  duckAudio(.45);player.hp-=dmg;player.comboHits=0;player.comboTimer=0;player.chargeT=0;player.charging=false;buzz(60);player.invuln=settings.difficulty==="santai"?1.5:1.1;player.hurtT=.28;player.focusTime=0;shake=Math.max(shake,7);hitstop=Math.max(hitstop,.045);
  if(fromX!==null)player.vx=(player.x+12<fromX?-1:1)*300;
  player.vy=Math.min(player.vy,-260);SFX.hurt();
  spawnParticles(player.x+12,player.y+22,22,"#101820",220,.7,4,260);
  if(player.hp<=0)die();
  return true;
}
function slashBox(){
  const reach=hasCharm("reach")?104:84,cx=player.x+12,cy=player.y+22;
  if(player.slashDir==="up")return{x:cx-34,y:player.y-reach+18,w:68,h:reach};
  if(player.slashDir==="down")return{x:cx-34,y:player.y+player.h-14,w:68,h:reach};
  return{x:player.face>0?cx+8:cx-8-reach,y:cy-38,w:reach,h:76};
}
function nailArt(){
  playVoice("grunt",.7);SFX.slash();
  player.slashCd=.5;player.slashTime=.3;player.slashAnimT=0;player.slashDir="side";
  SFX.slash();tone(196,.4,"triangle",.14,392);shake=Math.max(shake,6);buzz(35);
  projectiles.push({x:player.x+12+player.face*40,y:player.y+22,vx:player.face*780,vy:0,r:34,life:.55,dmg:3,hit:new Set(),wave:true});
  spawnParticles(player.x+12+player.face*44,player.y+22,36,"#ffe2a0",320,.6,4,40);
  floater(player.x+12,player.y-16,"NAIL ART!","#ffe2a0");
}
function doSlash(){
  if(player.slashCd>0){player.attackBuffer=.14;return;} // input buffer: combo tidak putus
  player.charging=true;player.chargeT=0;
  // combo 3 tebas berurutan: pose/arc berbeda, tebas ke-3 lebih berat
  player.comboStep=player.comboWindowT>0?(player.comboStep+1)%3:0;
  player.comboWindowT=.85;player.lastSlashStep=player.comboStep;
  player.combo=player.comboStep;
  player.slashCd=player.comboStep===2?.42:.30;
  player.slashTime=player.comboStep===2?.26:.20;player.slashAnimT=0;
  player.slashDir=input.y<-.45?"up":(input.y>.45&&!player.grounded)?"down":"side";
  SFX.slash();
  // partikel crescent mengikuti arah tebasan + lunge kecil agar badan ikut menyerang
  const stepCol=["#ffffff","#b8ffe9","#ffd76a"][player.comboStep];
  for(let i=0;i<(player.comboStep===2?22:13);i++){
    const a=(player.comboStep===1?-.9:.9)+rand(-.7,.7);
    particles.push({x:player.x+12+player.face*rand(24,72),y:player.y+rand(-6,52),
      vx:player.face*rand(120,340),vy:Math.sin(a)*rand(60,220),life:rand(.18,.4),maxLife:.4,
      color:stepCol,size:rand(1.8,3.6),grav:0});}
  if(player.grounded&&player.slashDir==="side")player.vx+=player.face*(player.comboStep===2?150:80);
  const box=slashBox();let hitAny=false;
  for(const e of enemies){
    if(e.dead)continue;
    if(rectsOverlap(box,e)){
      if(e.kind==="shield"&&player.slashDir==="side"&&Math.sign((player.x+12)-(e.x+e.w/2))===e.face){
        floater(e.x+e.w/2,e.y-12,"DITANGKIS","#cfe5dc");noise(.08,.12,3200);hitAny=true;continue;
      }
      damageEnemy(e,player.comboStep===2?2:1,player.slashDir);hitAny=true;
    }
  }
  for(const r of geoRocks){
    if(save.rocks.includes(r.id))continue;
    if(rectsOverlap(box,{x:r.x-24,y:r.y-58,w:48,h:58})){
      r.hp--;hitAny=true;SFX.hit();spawnParticles(r.x,r.y-30,12,"#cfd8ce",170,.5,3,420);
      if(r.hp<=0){save.rocks.push(r.id);dropGeo(r.x,r.y-40,24);persist();toast("Batu geo pecah! ◆ +24");}}
  }
  if(!secretWall.broken&&rectsOverlap(box,secretWall)){
    secretWall.hp--;hitAny=true;SFX.hit();shake=Math.max(shake,3);
    spawnParticles(secretWall.x+22,player.y+22,16,"#d9b8ff",190,.6,3,420);
    if(secretWall.hp<=0){secretWall.broken=true;save.secretWall=true;persist();
      toast("<b>Dinding rahasia terbuka!</b><br>Di dalamnya ada jimat dan serpih topeng.",3800);SFX.ability();}
    else floater(secretWall.x+22,secretWall.y-14,"Dinding ini kosong…","#e8d8ff");
  }
  if(hitAny){
    player.soul=clamp(player.soul+(hasCharm("soul")?17:11),0,99);hitstop=Math.max(hitstop,player.comboStep===2?.07:.035);shake=Math.max(shake,player.comboStep===2?5:2);
    if(player.slashDir==="down"){player.vy=-620;player.jumps=save.abilities.double?1:0;}
    else if(player.slashDir==="side"&&!player.grounded)player.vx-=player.face*90;
  }
}
function damageEnemy(e,dmg,dir="side"){
  if(e.dead||e.invuln>0)return;
  if(e.kind==="spitter"&&e.hideT>0){floater(e.x+e.w/2,e.y-12,"CANGKANG!","#cfe5dc");noise(.07,.1,2400);return;}
  const crit=Math.random()<(hasCharm("sting")?.24:.12);
  if(crit){dmg*=2;SFX.crit?SFX.crit():tone(1560,.16,"triangle",.1,600);}
  e.hp-=dmg;e.flash=.14;e.invuln=.12;SFX.hit();
  player.comboHits++;player.comboTimer=2.6;
  if(player.comboHits%10===0){dropGeo(e.x+e.w/2,e.y,15);
    floater(player.x+12,player.y-26,"COMBO "+player.comboHits+"! ◆ bonus","#ffd76a");SFX.geo();}
  if(player.comboHits>=25)achieve("combo25","Combo 25");
  if(e.kind==="spitter"&&e.hp>0){e.hideT=1.0;e.state="idle";}
  spawnParticles(e.x+e.w/2,e.y+e.h/2,14,e.kind==="shade"?"#101820":"#dff7ef",210,.55,3,260);
  floater(e.x+e.w/2,e.y-10,crit?dmg+" KRITIS!":String(dmg),crit?"#ffd76a":"#ffffff");
  if(e.kind!=="brute"&&e.kind!=="miniboss"&&e.kind!=="boss"){
    e.vx+=(dir==="side"?player.face:0)*(player.lastSlashStep===2?460:260);if(dir==="down")e.vy+=120;
  }
  if(e.kind==="boss"&&!e.mara&&e.hp>0&&e.hp<=e.maxHp*.5){
    e.mara=true;e.name="MARA — PENELAN NAMA";e.hp=e.maxHp=36;e.w=128;e.h=140;e.y=790-140;e.state="idle";e.attackCd=1.6;
    shake=Math.max(shake,16);SFX.roar();playVoice("boss",1);buzz(160);
    spawnParticles(e.x+e.w/2,e.y+e.h/2,90,"#ff5a3c",340,1.1,5,120);
    toast("<b>MARA — PENELAN NAMA</b> 👹<br>Wujud asli Penjaga Puncak! Ia menelan nama jiwa yang gagal pulang.",4600);
    if(!rush.active)say([["PENJAGA PUNCAK","Cukup bermain bayangan..."],["MARA","AKU MARA, PENELAN NAMA. Setiap jiwa yang meleleh, namanya jadi milikku. Namamu berikutnya, Raka."],
      ["RAKA","Namaku bukan makananmu. Aku pulang — dengan namaku utuh."]]);
  }
  if(e.hp<=0)killEnemy(e);
  else if((e.kind==="boss"||e.kind==="miniboss"||e.kind==="queen")&&Math.random()<.22)e.stagger=.8;
}
function killEnemy(e){
  if(typeof SFX!=="undefined"&&SFX.enemyDie)SFX.enemyDie(e.kind);
  if(e.storyShade){setTimeout(shadeKecilDown,500);}
  if(e.elite&&save){story().eliteKills=(story().eliteKills||0)+1;persist();}
  e.dead=true;shake=Math.max(shake,e.kind==="boss"?14:4);
  corpses.push({kind:e.kind,mara:!!e.mara,x:e.x,y:e.y,w:e.w,h:e.h,face:e.face,t:0,life:e.kind==="boss"?1.6:1.0});
  spawnParticles(e.x+e.w/2,e.y+e.h/2,e.kind==="boss"?130:42,e.kind==="shade"?"#101820":"#c9f5e6",300,1,4,180);
  spawnParticles(e.x+e.w/2,e.y+e.h/2,24,"#ffe2a0",220,.8,3,300);
  if(e.geo)dropGeo(e.x+e.w/2,e.y+e.h/2,e.geo);
  if((e.kind==="bat"&&Math.random()<.4)||e.elite){
    save.honey++;persist();floater(e.x+e.w/2,e.y-24,"🍯 +1 Madu Emas","#ffd76a");SFX.geo();
    if(save.questMiro===1)toast(`🍯 Madu Emas ${Math.min(5,save.honey)}/5 — bawa ke Miro di Hutan Jamur.`,2200);
  }
  if(e.elite)toast("<b>Musuh elite emas tumbang!</b> ◆◆◆",2400);
  if(e.kind==="shade"){
    save.shade=null;persist();toast("<b>Bayangan kalah.</b><br>Geomau kembali ke tanganmu.");SFX.soul();
  }
  if(rush.active&&["miniboss","queen","boss"].includes(e.kind)){
    bossRef=null;bossActive=miniActive=false;rush.idx++;
    if(rush.idx>=3){
      rush.active=false;bossGate.open=true;
      const t=Math.floor(rush.timer);
      if(!save.bossRushBest||t<save.bossRushBest)save.bossRushBest=t;
      save.title="Juara Pantheon";achieve("rush","Juara Pantheon");
      unlockSkin("knight2","memenangkan Pantheon Gebukara");persist();SFX.win();slowmo=1;
      openPanel("Pantheon Gebukara","🏆 Tiga penjaga tumbang!",
        `<div class="stats"><div class="stat"><b>${fmtTime(t)}</b>Waktumu</div>
         <div class="stat"><b>${fmtTime(save.bossRushBest)}</b>Rekor</div></div>
         <p>Gelar <b>Juara Pantheon</b> dan skin Ksatria Senja jadi milikmu.</p>`,
        [{label:"LUAR BIASA",main:true,fn:closePanel}]);
    }else{
      player.hp=Math.min(player.maxHp,player.hp+Math.ceil(player.maxHp/2));
      toast(`<b>Penjaga ${rush.idx} tumbang!</b> Topeng pulih sebagian. Berikutnya…`,3000);
      rush.nextBossAt=rush.timer+1.4;
    }
    return;
  }
  if(e.kind==="miniboss"){
    save.miniboss=true;miniActive=false;miniGateL.open=miniGateR.open=true;bossRef=null;persist();
    achieve("firstBoss","Boss pertama tumbang");unlockSkin("knight1","mengalahkan Penjaga Gerbang Kota");
    slowmo=.7;setTimeout(()=>storyAfter("miniboss"),700);toast("<b>Bjorn tumbang!</b><br>Altar Sayap Pucuk di timur terbuka. Pantheon di patung Abyss kini terbuka.",4600);SFX.ability();
  }
  if(e.kind==="queen"){
    save.queen=true;bossActive=false;queenGateL.open=queenGateR.open=true;bossRef=null;
    save.honey+=3;save.title="Penakluk Sarang";
    if(!save.charmsOwned.includes("sting"))save.charmsOwned.push("sting");
    achieve("queen","Ratu Lebah tumbang");persist();slowmo=1;
    toast("<b>RATU LEBAH TUMBANG!</b> 👑<br>+3 Madu Emas, Jimat Sengat Ratu, gelar Penakluk Sarang.",5200);SFX.ability();buzz(120);setTimeout(()=>storyAfter("queen"),800);
  }
  if(e.kind==="boss"){
    save.boss=true;bossActive=false;bossGate.open=true;bossRef=null;persist();slowmo=1.1;
    setTimeout(()=>{if(state==="play")storyAfter("boss");},900);
  }
}
function castSpell(){
  if(player.soul<33){toast("Jiwa belum cukup. Pukul monster untuk mengisinya.",1600);return;}
  if(!player.grounded&&input.y>.45){
    player.soul-=33;player.dive=true;player.vy=980;player.vx=0;SFX.dash();
    floater(player.x+12,player.y-12,"HANTAMAN JIWA!","#b8ffe9");return;
  }
  player.soul-=33;SFX.soul();
  projectiles.push({x:player.x+12+player.face*24,y:player.y+20,vx:player.face*620,vy:0,r:17,life:1.1,dmg:3,hit:new Set()});
  spawnParticles(player.x+12,player.y+20,18,"#b8ffe9",180,.5,3,-40);
}
function nearestInteract(){
  const cx=player.x+12,cy=player.y+24;let best=null,bd=92;
  const consider=(x,y,label,fn)=>{const d=Math.hypot(cx-x,cy-y);if(d<bd){bd=d;best={label,fn};}};
  benches.forEach(b=>consider(b.x,b.y-30,"Duduk di bangku",()=>openBench(b)));
  tablets.forEach(t=>consider(t.x,t.y-40,"Baca tablet",()=>{story().tabletsRead=(story().tabletsRead||0)+1;persist();openPanel("Tablet kuno","Ukiran yang tersisa",`<p>${t.text}</p>`,[{label:"TUTUP",main:true,fn:closePanel}]);}));
  npcs.forEach(n=>consider(n.x,n.y-44,`Bicara: ${n.name}`,()=>{
    if(n.id==="bjarni")story().seen.wirya=true;
    storyNPC(n);}));
  portals.forEach(pt=>consider(pt.x,pt.y-50,""+pt.label,()=>{
    if(pt.needDash&&!save.abilities.dash){toast("Gerbang Madu terkunci. Kamu butuh <b>Dash</b> dari altar Hutan Jamur.",3200);return;}
    spawnParticles(player.x+12,player.y+22,44,"#ffd76a",240,.9,4,-60);SFX.soul();
    player.x=pt.toX;player.y=pt.toY;player.vx=player.vy=0;player.lastSafe={x:player.x,y:player.y};
    snapCamera();toast("<b>"+AREAS[areaAt(player.x)].name+"</b>");}));
  consider(250,760,"Patung Pantheon Gebukara (Boss Rush)",()=>{
    openPanel("Pantheon Gebukara","Tiga penjaga, satu nafas",
      `<p>Miniboss → Ratu Lebah → Penjaga Puncak, berurutan. Topeng pulih sebagian di antaranya.</p>
       <p>${save.miniboss?(save.bossRushBest?"Rekor: <b>"+fmtTime(save.bossRushBest)+"</b>":"Belum ada rekor. Jadilah yang pertama!"):"🔒 Kalahkan Penjaga Gerbang Kota untuk membuka Pantheon."}</p>`,
      [{label:"MULAI PANTHEON",main:true,disabled:!save.miniboss,fn:startBossRush},
       {label:"NANTI SAJA",fn:closePanel}]);});
  honeyPickups.forEach(h=>{if(save.pickups.includes(h.id))return;
    consider(h.x,h.y-24,"Ambil Madu Emas 🍯",()=>{
      save.pickups.push(h.id);save.honey++;persist();SFX.geo();
      toast(`🍯 <b>Madu Emas +1</b> (total ${save.honey})`);});});
  altars.forEach(a=>{if(!save.abilities[a.ability])consider(a.x,a.y-50,"Sentuh altar",()=>{
    save.abilities[a.ability]=true;persist();updateDashButton();SFX.ability();buzz(60);
    spawnParticles(player.x+12,player.y+20,70,"#ffe2a0",260,1.2,4,-80);
    openPanel("Kemampuan baru",a.title,`<p>${a.text}</p>`,[{label:"COBA SEKARANG",main:true,fn:closePanel}]);});});
  if(!lever.on)consider(lever.x,lever.y-34,"Tarik tuas",()=>{
    lever.on=true;cityGate.open=true;save.lever=true;persist();SFX.bench();shake=Math.max(shake,5);
    toast("<b>Gerbang kota terbuka.</b><br>Penjaga Gerbang menunggu di timur.",3400);});
  pickups.forEach(p=>{if(save.pickups.includes(p.id))return;
    consider(p.x,p.y-24,`Ambil ${p.label}`,()=>{
      save.pickups.push(p.id);
      if(p.kind==="charm"){save.charmsOwned.push(p.charm);toast(`<b>${CHARMS[p.charm].name}</b> didapat!<br>Pasang di bangku.`,3600);}
      else{save.maskShard=true;player.maxHp=6;player.hp=Math.min(player.maxHp,player.hp+1);
        toast("<b>Serpih Topeng!</b><br>Topeng maksimum naik jadi 6.",3600);}
      persist();SFX.ability();spawnParticles(p.x,p.y-30,44,"#ffe2a0",220,1,3,-60);});});
  return best;
}

function updatePlayer(dt){
  // combo timer + jimat madu regen jiwa
  if(player.comboTimer>0){player.comboTimer-=dt;if(player.comboTimer<=0)player.comboHits=0;}
  if(hasCharm("honey"))player.soul=clamp(player.soul+dt*2.2,0,99);
  // tangga kayu Vikings: analog atas/bawah untuk naik-turun
  const cxp=player.x+12;
  const lad=ladders.find(l=>Math.abs(cxp-l.x)<30&&player.y+player.h>l.y0-6&&player.y<l.y1);
  if(lad&&(Math.abs(input.y)>.35||player.onLadder)){
    player.onLadder=true;player.vy=input.y*235;player.vx=clamp((lad.x-cxp)*8,-160,160);
    player.grounded=false;player.jumps=save.abilities.double?1:0;
    if(input.jumpPressed){player.onLadder=false;player.vy=-735;SFX.jump();}
    if(player.y+player.h<=lad.y0+4&&input.y<0){player.onLadder=false;player.y=lad.y0-player.h;player.vy=0;}
    if(player.y+player.h>=lad.y1&&input.y>0)player.onLadder=false;
    moveEntity(player,dt,true);
    player.runPhase+=dt*7;
    finishPlayerFrame(dt);return;
  }
  player.onLadder=false;
  const onHoney=player.grounded&&player.groundPlat&&player.groundPlat.type==="honey";
  const speed=(hasCharm("steps")?305:272)*(onHoney?.55:1);
  const onIce=player.grounded&&player.x>6820&&player.x<8120; // Tambang Kristal licin
  const accel=player.grounded?(onIce?620:2600):1690; // air control 0.65x (Summer/Celeste)
  if(player.x>8120&&player.x<9450&&!player.grounded)player.vx+=Math.sin(time*.9)*150*dt-60*dt; // angin Langit Patah
  if(player.dashTime>0){
    player.dashTime-=dt;player.vx=player.dashDir*(hasCharm("steps")?760:700);player.vy=0;
    if(gfx()!=="low")afterimages.push({x:player.x,y:player.y,face:player.face,life:.28,runPhase:player.runPhase});
  }else{
    const target=input.x*speed;
    if(player.grounded&&Math.abs(input.x)>.12&&Math.sign(input.x)!==Math.sign(player.vx)&&Math.abs(player.vx)>170&&Math.random()<.7)
      particles.push({x:player.x+12,y:player.y+44,vx:-player.vx*.25,vy:rand(-40,-8),life:.45,maxLife:.45,color:"#cfe5dc",size:rand(2,4),grav:160}); // skid
    player.vx+=clamp(target-player.vx,-accel*dt,accel*dt);
    if(Math.abs(input.x)>.12)player.face=input.x>0?1:-1;
    player.vy+=(Math.abs(player.vy)<80&&input.jump?1400:player.vy>120?3153:2102)*dt; // jump_tuner v7.1: target 2.15 tile, naik 2102, puncak 1400, jatuh 3153 (1.5x) — berat natural
    player.climbing=false;
    if(player.wallDir!==0&&Math.sign(input.x)===player.wallDir){
      if(save.abilities.climb&&(input.y<-.3||input.jump)){
        player.vy=-215;player.climbing=true;player.jumps=save.abilities.double?1:0;
        if(Math.random()<.3)spawnParticles(player.x+12+player.wallDir*18,player.y+44,2,"#ffd76a",70,.4,2,120);
      }else if(!player.grounded&&player.vy>170)player.vy=170;
    }
    player.vy=Math.min(player.vy,920);
  }
  if(player.grounded){player.coyote=.11;player.jumps=save.abilities.double?2:1;}
  else player.coyote-=dt;
  if(input.jumpPressed)player.jumpBuffer=.12;else player.jumpBuffer-=dt;
  if(player.jumpBuffer>0){
    if(player.grounded||player.coyote>0){
      player.vy=-775;player.squash=-.22; // v7.2 launch: lompat ~151px = 1,64x badan visual 92
      player.grounded=false;player.coyote=0;player.jumpBuffer=0;player.jumps=save.abilities.double?1:0;SFX.jump();
      spawnParticles(player.x+12,player.y+44,8,"#cfe5dc",90,.4,2,120);
    }else if(player.wallDir!==0){
      player.vy=-760;player.vx=-player.wallDir*380;player.face=-player.wallDir;player.jumpBuffer=0;SFX.jump();
    }else if(save.abilities.double&&player.jumps>0){
      player.vy=-735;player.jumps--;player.jumpBuffer=0;player.doubleTimer=.2;SFX.jump();
      spawnParticles(player.x+12,player.y+58,22,"#d9b8ff",170,.55,3,-30);
      floater(player.x+12,player.y-8,"SAYAP!","#e8d8ff");
    }
  }
  player.doubleTimer=Math.max(0,(player.doubleTimer||0)-dt);
  if(!input.jump&&player.vy<-260&&player.doubleTimer<=0)player.vy+=3153*dt;
  if(input.dashPressed){
    if(!save.abilities.dash)toast("Dash masih terkunci. Temukan altar di Hutan Jamur.",2000);
    else if(player.dashCd<=0){player.dashTime=.19;player.dashCd=hasCharm("steps")?.42:.55;
      player.dashDir=Math.abs(input.x)>.12?Math.sign(input.x):player.face;player.face=player.dashDir;
      player.invuln=Math.max(player.invuln,.24);SFX.dash();}
  }
  player.dashCd-=dt;player.slashCd-=dt;player.slashTime-=dt;player.invuln-=dt;
  player.comboWindowT=Math.max(0,(player.comboWindowT||0)-dt);
  if(player.comboWindowT<=0)player.comboStep=0;
  player.attackBuffer=Math.max(0,(player.attackBuffer||0)-dt);
  if(player.attackBuffer>0&&player.slashCd<=0){player.attackBuffer=0;doSlash();
    if(!input.attackHeld){player.charging=false;player.chargeT=0;}}
  player.slashAnimT+=dt;player.hurtT=Math.max(0,player.hurtT-dt);
  if(input.attackPressed)doSlash();
  if(player.charging){
    if(input.attackHeld){
      player.chargeT+=dt;
      if(player.chargeT>.3&&Math.random()<.6)
        particles.push({x:player.x+12+rand(-26,26),y:player.y+rand(0,62),vx:rand(-20,20),vy:rand(-80,-30),
          life:.4,maxLife:.4,color:"#ffd76a",size:rand(2,4),grav:-60});
      if(player.chargeT>=.55&&!player.chargeReady){player.chargeReady=true;SFX.soul();buzz(25);
        floater(player.x+12,player.y-18,"LEPAS = NAIL ART!","#ffd76a");}
    }
    if(input.attackReleased){
      if(player.chargeT>=.55)nailArt();
      player.charging=false;player.chargeT=0;player.chargeReady=false;
    }
  }

  // Focus: tap = spell, hold still = heal
  if(input.focusPressed)player.focusHeld=0.001;
  if(input.focus){
    player.focusHeld+=dt;
    if(player.focusHeld>.28&&player.grounded&&Math.abs(input.x)<.15){
      if(player.soul>=33&&player.hp<player.maxHp){
        player.focusTime+=dt;player.vx=0;
        if(Math.random()<.55)particles.push({x:player.x+12+rand(-34,34),y:player.y+rand(0,62),vx:rand(-25,25),vy:rand(-90,-35),life:.55,maxLife:.55,color:"#b8ffe9",size:rand(2,4),grav:-80});
        const need=hasCharm("focus")?.42:.82;
        if(player.focusTime>=need){player.soul-=33;player.hp++;player.focusTime=0;SFX.focus();
          spawnParticles(player.x+12,player.y+20,34,"#ffffff",170,.8,3,-60);floater(player.x+12,player.y-12,"+1 TOPENG","#ffffff");}
      }else if(player.focusHeld>.4&&player.hp>=player.maxHp){/* full */}
    }
  }else{
    if(input.focusReleased&&player.focusHeld<=.28&&player.focusHeld>0)castSpell();
    player.focusTime=0;player.focusHeld=0;
  }

  const wasAir=!player.grounded,fallV=player.vy;
  moveEntity(player,dt,true);
  if(wasAir&&player.grounded){player.squash=Math.min(.34,fallV/2400);player.landT=.16;
    if(fallV>420){SFX.land&&SFX.land();spawnParticles(player.x+12,player.y+44,10,"#cfe5dc",130,.45,3,220);}}
  player.squash=(player.squash||0)-Math.sign(player.squash||0)*Math.min(Math.abs(player.squash||0),dt*1.9);player.landT=Math.max(0,(player.landT||0)-dt);
  if(player.grounded&&Math.abs(player.vx)>190&&Math.random()<.35)
    particles.push({x:player.x+12-player.face*10,y:player.y+44,vx:-player.vx*.14,vy:rand(-46,-12),life:.5,maxLife:.5,color:"rgba(207,229,220,.8)",size:rand(1.6,3.4),grav:140}); // debu langkah
  if(player.dive&&player.grounded){
    player.dive=false;shake=Math.max(shake,11);hitstop=Math.max(hitstop,.06);buzz(70);SFX.hit();
    spawnParticles(player.x+12,player.y+44,54,"#b8ffe9",340,.8,5,420);
    for(const e of enemies)if(!e.dead&&Math.abs(e.x+e.w/2-(player.x+12))<150&&Math.abs(e.y+e.h-(player.y+44))<120)
      damageEnemy(e,3,"down");
  }
  player.x=clamp(player.x,20,WORLD_W-60);
  if(Math.abs(player.vx)>24&&player.grounded)player.runPhase+=dt*(4.5+Math.abs(player.vx)*.026);
  player.blink-=dt;if(player.blink<-.12)player.blink=rand(2.2,5);
  // cloak physics points (relative, updated in draw space)
  if(!player.cloak.length)for(let i=0;i<7;i++)player.cloak.push({x:player.x+12,y:player.y+24+i*7});
  let ax=player.x+12-player.face*6,ay=player.y+24;
  player.cloak.forEach((p,i)=>{
    const tx=ax-player.face*i*3-player.vx*.018*i,ty=ay+i*7+Math.sin(time*3+i)*1.4-(player.grounded?0:player.vy*.012*i);
    p.x+=(tx-p.x)*Math.min(1,dt*11);p.y+=(ty-p.y)*Math.min(1,dt*11);
  });

  finishPlayerFrame(dt);
}
function finishPlayerFrame(dt){
  // springs
  for(const s of springs){
    if(Math.abs(player.x+12-s.x)<s.r&&player.y+player.h>s.y-34&&player.y+player.h<s.y+24&&player.vy>=-80){
      player.vy=-980;player.jumps=save.abilities.double?1:0;SFX.jump();
      spawnParticles(s.x,s.y-8,20,"#b8ffb0",180,.55,3,180);
    }
  }
  // spikes
  for(const s of spikes){
    if(rectsOverlap(player,s)&&player.invuln<=0){
      if(hasCharm("thorn")){player.vy=-700;player.invuln=.6;floater(player.x+12,player.y-10,"DURI AMAN","#b8ffb0");}
      else{if(SFX.trap)SFX.trap();hurtPlayer(1,s.x+s.w/2);player.vy=-680;}
    }
  }
  // safe respawn point + pits
  player.safeTimer-=dt;
  if(player.grounded&&player.safeTimer<=0){player.lastSafe={x:player.x,y:player.y};player.safeTimer=.6;}
  if(player.y>WORLD_H-40){
    if(hasCharm("thorn")){player.x=player.lastSafe.x;player.y=player.lastSafe.y;player.vx=player.vy=0;player.invuln=.8;}
    else if(hurtPlayer(1)){player.x=player.lastSafe.x;player.y=player.lastSafe.y-4;player.vx=player.vy=0;}
    else{player.x=player.lastSafe.x;player.y=player.lastSafe.y-4;player.vx=player.vy=0;}
  }
  const inter=nearestInteract();
  const prompt=$("prompt"),ib=$("interactBtn");
  if(inter&&state==="play"&&!dlg){prompt.textContent=promptLabel(inter.label);prompt.classList.add("show");ib.classList.remove("hidden");
    if(input.interactPressed)inter.fn();}
  else{prompt.classList.remove("show");ib.classList.add("hidden");}
}

const SHOT_FX={arrow:"#b8ffb0",bullet:"#ffd76a",fire:"#ff8a3c",magic:"#c9a7ff",poison:"#7fe86a",soul:"#8fd8ff",web:"#e8f0ea",spit:"#c9a7ff",bomb:"#ff9a5c",shock:"#d9b8ff",slash:"#ffffff"};
function enemyShoot(e,speed=330,dmg=1,spread=0){
  const cx=e.x+e.w/2,cy=e.y+e.h/2,tx=player.x+12,ty=player.y+22;
  let a=Math.atan2(ty-cy,tx-cx)+spread;
  enemyShots.push({x:cx,y:cy,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r:9,dmg,life:3.2,kind:e.kind});
}

/* v7.4 AI monster sheet: pola gerak + serangan khas per jenis */
function monsterShoot(e,fx,speed=360,spread=0,grav=0){
  const cx=e.x+e.w/2,cy=e.y+e.h/2,tx=player.x+12,ty=player.y+22;
  const a=Math.atan2(ty-cy,tx-cx)+spread;
  enemyShots.push({x:cx+e.face*18,y:cy-4,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-(grav?150:0),
    r:fx==="bomb"?12:9,dmg:1,life:3,kind:e.kind,fx,grav});
  if(SFX.monster)SFX.monster(fx);
  spawnParticles(cx+e.face*22,cy-4,7,MONSTERS[e.kind][10],150,.3,3,0);
}
function updateMonster(e,dt,dx,dy,dist,cx,cy,px,py){
  const m=MONSTERS[e.kind],beh=m[2],atk=m[3],spd=m[9]*(1+(e.tier||0)*.06);
  const dir=Math.sign(dx)||e.face,near=dist<620;
  if(e.state==="telegraph"){
    e.vx*=MONSTER_FLY.has(e.kind)?.9:.55;
    if(e.stateT>0)return;
    e.state="attack";e.stateT=.38;
    if(beh==="melee"||beh==="slither"){e.vx=dir*(beh==="slither"?560:440);if(e.grounded)e.vy=-140;
      spawnParticles(cx+dir*30,cy,12,m[10],240,.35,3,60);if(SFX.monster)SFX.monster("slash");}
    else if(beh==="charge"){e.vx=dir*(470+spd);if(SFX.monster)SFX.monster("charge");}
    else if(beh==="dash"){e.vx=dir*640;if(SFX.monster)SFX.monster("dash");
      if(atk==="web")monsterShoot(e,"web",380);}
    else if(beh==="slam"){e.vy=-640;e.vx=clamp(dx*.85,-330,330);e.wasAir=true;if(SFX.monster)SFX.monster("charge");}
    else if(beh==="ranged"){
      if(atk==="bomb")monsterShoot(e,"bomb",330,0,900);
      else if(atk==="fire"&&e.kind==="mRedMage")[-.16,0,.16].forEach(sp=>monsterShoot(e,"fire",350,sp));
      else monsterShoot(e,atk,atk==="bullet"?560:atk==="arrow"?500:370);
    }
    else if(beh==="fly"){
      if(atk==="dive"){const a=Math.atan2(dy,dx);e.vx=Math.cos(a)*560;e.vy=Math.sin(a)*560;
        if(SFX.monster)SFX.monster("dash");}
      else if(e.kind==="mDemonHead")[-.2,0,.2].forEach(sp=>monsterShoot(e,"spit",340,sp));
      else monsterShoot(e,atk,360);
    }
    else if(beh==="teleport"){
      spawnParticles(cx,cy,26,m[10],220,.6,4,0);if(SFX.monster)SFX.monster("teleport");
      e.x=clamp(px-dir*rand(120,190)-e.w/2,40,WORLD_W-90);
      e.y=MONSTER_FLY.has(e.kind)?clamp(py-rand(70,130),120,760):e.y;
      e.vx=dir*160;monsterShoot(e,atk,390);
      spawnParticles(e.x+e.w/2,e.y+e.h/2,26,m[10],220,.6,4,0);
    }
    else if(beh==="summon"){
      const minion=e.kind==="mDarkMage"?"mImp":"mZombie";
      const alive=enemies.filter(o=>!o.dead&&o.kind===minion&&Math.abs(o.x-e.x)<520).length;
      if(alive<3){const s=makeEnemy(minion,cx+rand(-90,90),e.y-10);enemies.push(s);
        spawnParticles(s.x+s.w/2,s.y+s.h/2,30,m[10],240,.8,4,-40);
        floater(cx,e.y-18,m[1]+" memanggil bantuan!",m[10]);}
      else monsterShoot(e,"magic",380);
      if(SFX.monster)SFX.monster("summon");
    }
    else if(beh==="hop"){monsterShoot(e,atk,340);}
    return;
  }
  if(e.state==="attack"){
    if(beh==="charge"||beh==="dash")e.vx=dir*(beh==="dash"?640:470+spd);
    if(beh==="fly"&&atk==="dive"){/* velocity dive dipertahankan */}
    if(e.stateT<=0)e.state="idle";
    return;
  }
  if(e.state==="slam"||(beh==="slam"&&e.wasAir)){
    if(e.grounded&&e.vy===0){e.wasAir=false;e.state="idle";shake=Math.max(shake,7);
      spawnParticles(cx,e.y+e.h,34,m[10],320,.7,4,520);if(SFX.monster)SFX.monster("slam");
      for(const d of[-1,1])enemyShots.push({x:cx,y:e.y+e.h-14,vx:d*300,vy:0,r:14,dmg:1,life:.9,kind:e.kind,fx:"shock"});
      if(Math.abs(px-cx)<170&&player.grounded)hurtPlayer(1,cx);}
    return;
  }
  /* gerak dasar per perilaku */
  const aggro=dist<(beh==="ranged"||beh==="summon"?680:560);
  if(MONSTER_FLY.has(e.kind)){
    const tx=aggro?px-dir*190:e.homeX+Math.sin(e.t*.9)*120;
    const ty=aggro?py-120+Math.sin(e.t*2.6)*34:e.homeY+Math.sin(e.t*2.2)*40;
    e.vx+=clamp((tx-cx)*2.0-e.vx,-560*dt,560*dt);
    e.vy+=clamp((ty-cy)*2.4-e.vy,-560*dt,560*dt);
  }else if(beh==="hop"){
    if(e.grounded){e.vx*=.6;
      if(aggro&&e.attackCd<=0){e.attackCd=rand(.55,.95);
        if(atk!=="slash"&&dist>230&&!e.spitAlt){e.spitAlt=true;e.state="telegraph";e.stateT=.32;e.vx=0;}
        else{e.spitAlt=false;e.vy=-(430+spd);e.vx=dir*(170+spd);e.state="attack";e.stateT=.45;}}}
  }else if(beh==="ranged"){
    e.vx=aggro?(dist<250?-dir*spd:dist>470?dir*spd:Math.sin(e.t*1.7)*72):Math.sin(e.t*.7)*30;
  }else if(beh==="summon"||beh==="stationary"){
    e.vx=aggro?(dist>330?dir*spd:dist<180?-dir*spd*.6:Math.sin(e.t*1.3)*spd*.5):Math.sin(e.t*.7)*spd*.4;
  }else{ /* melee, charge, dash, slither, teleport darat */
    e.vx=aggro?dir*spd*(dist<70?.25:1):Math.sin(e.t*.8+e.homeX)*spd*.45;
  }
  /* pemicu serangan */
  if(!aggro||e.attackCd>0)return;
  const range={melee:112,slither:190,charge:320,dash:300,slam:205,ranged:620,fly:560,teleport:640,summon:680,hop:0}[beh]||200;
  if(dist<range&&Math.abs(dy)<(beh==="ranged"||beh==="fly"||beh==="teleport"||beh==="summon"?340:150)){
    e.state="telegraph";e.stateT=beh==="slam"?.55:beh==="charge"?.48:.4;
    e.attackCd=(beh==="summon"?4.2:beh==="ranged"?2.1:beh==="teleport"?2.6:1.7)-Math.min(.5,(e.tier||0)*.07);
    if(SFX.monster)SFX.monster("telegraph");
  }
}
function updateEnemy(e,dt){
  if(e.dead)return;
  e.t+=dt;e.animT+=dt;e.flash-=dt;e.invuln-=dt;e.attackCd-=dt;e.stateT-=dt;e.hideT=Math.max(0,e.hideT-dt);
  const cx=e.x+e.w/2,cy=e.y+e.h/2,px=player.x+12,py=player.y+22;
  const dx=px-cx,dy=py-cy,dist=Math.hypot(dx,dy);
  if(dist>1250&&(e.kind!=="boss"&&e.kind!=="miniboss"))return;
  e.face=dx>=0?1:-1;
  const gravityKind=["beetle","spitter","shield","brute","miniboss","boss","shade","viking","jumper","archer"].includes(e.kind)||(e.monster&&!MONSTER_FLY.has(e.kind));
  if(e.stagger>0){e.stagger-=dt;e.vx*=.86;}
  else if(e.monster)updateMonster(e,dt,dx,dy,dist,cx,cy,px,py);
  else switch(e.kind){
    case "jumper": case "beetle":
      e.vx=(dist<430?Math.sign(dx)*92:Math.sin(e.t*.8)*42);
      if(dist<92&&e.attackCd<=0&&e.grounded){e.vx=Math.sign(dx)*330;e.vy=-300;e.attackCd=1.5;}
      break;
    case "kamikaze": case "bat": {
      const tx=e.homeX+Math.sin(e.t*1.3)*130,ty=e.homeY+Math.sin(e.t*2.2)*42;
      const gx=dist<520?px:tx,gy=dist<520?py-8:ty;
      e.vx+=clamp((gx-cx)*2.2-e.vx,-620*dt,620*dt);
      e.vy+=clamp((gy-cy)*2.4-e.vy,-620*dt,620*dt);
      break;}
    case "spitter":
      e.vx=e.hideT>0?0:(dist<560&&dist>210?Math.sign(dx)*26:0);
      if(e.hideT<=0&&dist<560&&e.attackCd<=0){e.state="telegraph";e.stateT=.55;e.attackCd=2.25;}
      if(e.state==="telegraph"&&e.stateT<=0){enemyShoot(e,320);e.state="idle";noise(.1,.08,700);}
      break;
    case "shield":
      e.vx=dist<520?Math.sign(dx)*(dist>120?105:0):0;
      if(dist<132&&e.attackCd<=0){e.state="telegraph";e.stateT=.45;e.attackCd=1.7;}
      if(e.state==="telegraph"&&e.stateT<=0){e.vx=e.face*430;e.state="charge";e.stateT=.34;SFX.slash();}
      if(e.state==="charge")e.vx=e.face*430;
      break;
    case "brute":
      e.vx=dist<560&&dist>150?Math.sign(dx)*72:0;
      if(dist<205&&e.attackCd<=0&&e.grounded){e.state="telegraph";e.stateT=.62;e.attackCd=2.3;}
      if(e.state==="telegraph"&&e.stateT<=0){e.vy=-560;e.vx=Math.sign(dx)*210;e.state="slam";}
      if(e.state==="slam"&&e.grounded&&e.vy===0){e.state="idle";shake=Math.max(shake,8);SFX.hit();
        spawnParticles(cx,e.y+e.h,30,"#cfd8ce",280,.7,4,520);
        if(Math.abs(px-cx)<175&&player.grounded)hurtPlayer(1,cx);}
      break;
    case "viking":
      e.vx=dist<560?Math.sign(dx)*(dist>104?132:0):Math.sin(e.t*.7)*36;
      if(dist<128&&e.attackCd<=0){e.state="telegraph";e.stateT=.42;e.attackCd=1.55;}
      if(e.state==="telegraph"&&e.stateT<=0){e.state="charge";e.stateT=.3;e.vx=e.face*460;SFX.slash();}
      if(e.state==="charge")e.vx=e.face*460;
      break;
    case "jumper":
      e.vx=dist<540&&e.grounded?0:e.vx;
      if(dist<540&&e.grounded&&e.attackCd<=0){e.vy=-640;e.vx=Math.sign(dx)*(240+e.tier*22);e.attackCd=1.25;SFX.jump();}
      break;
    case "archer":
      e.vx=dist<620?(dist<240?-Math.sign(dx)*95:dist>460?Math.sign(dx)*70:0):0;
      if(dist<640&&e.attackCd<=0){e.state="telegraph";e.stateT=.5;e.attackCd=2.0-e.tier*.08;}
      if(e.state==="telegraph"&&e.stateT<=0){enemyShoot(e,470+e.tier*25);e.state="idle";noise(.08,.09,2000);}
      break;
    case "kamikaze": {
      const gx=dist<620?px:e.homeX+Math.sin(e.t*1.6)*110,gy=dist<620?py-6:e.homeY+Math.sin(e.t*2.6)*36;
      e.vx+=clamp((gx-cx)*2.8-e.vx,-780*dt,780*dt);
      e.vy+=clamp((gy-cy)*2.8-e.vy,-780*dt,780*dt);
      if(dist<64&&e.state!=="fuse"){e.state="fuse";e.stateT=.55;tone(1200,.3,"square",.07,500);}
      if(e.state==="fuse"&&e.stateT<=0){e.dead=true;shake=Math.max(shake,8);SFX.hit();buzz(50);
        spawnParticles(cx,cy,44,"#ff8a5c",320,.8,5,220);
        if(dist<118)hurtPlayer(1,cx,true);}
      break;}
    case "queen": {
      e.phase=e.hp<e.maxHp*.35?3:e.hp<e.maxHp*.68?2:1;
      const hoverY=430+Math.sin(e.t*1.7)*36;
      if(e.state==="telegraph"&&e.stateT<=0){
        const pat=e.pattern||0;
        if(pat===0){e.state="charge";e.stateT=.55;e.vx=e.face*(e.phase===3?640:520);e.vy=clamp(dy*1.6,-260,260);SFX.roar();}
        else if(pat===1){for(let i=0;i<9;i++)enemyShots.push({x:cx,y:cy+30,vx:(i-4)*95+dx*.35,vy:180,r:8,dmg:1,life:2.6,kind:"sting"});
          e.state="idle";noise(.2,.12,1400);}
        else{for(let i=0;i<2;i++)enemies.push(makeEnemy("bat",cx+rand(-160,160),cy-60));
          e.state="idle";SFX.roar();spawnParticles(cx,cy,36,"#ffd76a",240,.8,4,60);}
      }else if(e.state==="charge"){
        if(e.stateT<=0)e.state="idle";
      }else{
        e.vx+=clamp(clamp(dx*.9,-230,230)-e.vx,-520*dt,520*dt);
        e.vy+=clamp((hoverY-cy)*2.6-e.vy,-620*dt,620*dt);
        if(e.attackCd<=0&&dist<980){
          e.pattern=((e.pattern||0)+1)%3;e.state="telegraph";e.stateT=.55;
          e.attackCd=1.9-(e.phase-1)*.35;
        }
      }
      break;}
    case "shade":
      e.vx=dist<650?Math.sign(dx)*205:Math.sin(e.t)*55;
      if(dist<150&&e.attackCd<=0){e.vx=Math.sign(dx)*520;e.vy=-360;e.attackCd=1.25;SFX.dash();}
      if(Math.random()<.25)particles.push({x:cx,y:cy,vx:rand(-25,25),vy:rand(-45,5),life:.6,maxLife:.6,color:"#0a1218",size:rand(3,7),grav:-30});
      break;
    case "miniboss": case "boss": {
      const isBoss=e.kind==="boss";
      e.phase=e.hp<e.maxHp*.38?3:e.hp<e.maxHp*.7?2:1;
      if(e.state==="telegraph"&&e.stateT<=0){
        const pat=e.pattern||0;
        if(pat===0){e.vx=e.face*(isBoss?610:520);e.state="charge";e.stateT=.48;SFX.roar();}
        else if(pat===1){const n=isBoss?7:5;for(let i=0;i<n;i++)enemyShoot(e,300,1,(i-(n-1)/2)*.17);e.state="idle";noise(.18,.12,900);}
        else if(pat===2){e.vy=-760;e.vx=clamp(dx*.72,-430,430);e.state="slam";}
        else if(pat===4){for(let i=0;i<7;i++)enemyShots.push({x:px+rand(-320,320),y:e.y-160,vx:rand(-40,40),vy:430,r:14,dmg:1,life:2.2,kind:"tentacle"});
          e.state="idle";SFX.sting&&SFX.sting();toast("🌧 Hujan tentakel! Terus bergerak!",1400);}
        else{for(let i=0;i<(isBoss?3:2);i++)enemies.push(makeEnemy(i%2?"bat":"beetle",cx+rand(-190,190),e.y-80));
          e.state="idle";SFX.roar();spawnParticles(cx,cy,42,"#d9b8ff",260,.8,4,80);}
      }else if(e.state==="charge"){e.vx=e.face*(isBoss?610:520);if(e.stateT<=0)e.state="idle";}
      else if(e.state==="slam"){
        if(e.grounded&&e.vy===0){e.state="idle";shake=Math.max(shake,13);hitstop=Math.max(hitstop,.05);SFX.hit();
          spawnParticles(cx,e.y+e.h,54,"#e8d8ff",380,.9,5,560);
          for(const dir of[-1,1])enemyShots.push({x:cx,y:e.y+e.h-18,vx:dir*330,vy:0,r:15,dmg:1,life:1.15,kind:"shock"});
          if(Math.abs(px-cx)<205&&player.grounded)hurtPlayer(1,cx);}
      }else{
        e.vx=dist>185?Math.sign(dx)*(e.mara?(e.hp<e.maxHp*.3?190:145):isBoss?118:102):0;
        if(e.attackCd<=0&&dist<900){
          e.pattern=((e.pattern||0)+1)%(e.mara?5:isBoss?4:3);
          e.state="telegraph";e.stateT=e.pattern===0?.62:.5;
          e.attackCd=(isBoss?1.55:1.85)-(e.phase-1)*.28;
          if(e.pattern===3)SFX.roar();
        }
      }
      break;}
  }
  if(gravityKind)e.vy=Math.min(920,e.vy+1780*dt);
  moveEntity(e,dt,false);
  if(e.kind==="beetle"&&e.wallDir!==0)e.homeX=e.x;
  // contact damage
  if(rectsOverlap(player,e)&&player.dashTime<=0){
    if(e.kind==="boss"||e.kind==="miniboss"||e.kind==="queen"||e.state==="charge"||e.state==="attack"||e.kind==="shade"||dist<e.w*.72)
      hurtPlayer(1,cx,!!e.elite||["boss","miniboss","queen"].includes(e.kind));
  }
}
function updateProjectiles(dt){
  for(const p of projectiles){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
    particles.push({x:p.x,y:p.y,vx:rand(-35,35),vy:rand(-35,35),life:.34,maxLife:.34,color:"#b8ffe9",size:rand(2,5),grav:0});
    for(const e of enemies)if(!e.dead&&!p.hit.has(e)&&Math.abs(p.x-(e.x+e.w/2))<e.w/2+p.r&&Math.abs(p.y-(e.y+e.h/2))<e.h/2+p.r){
      p.hit.add(e);damageEnemy(e,p.dmg);p.life=0;spawnParticles(p.x,p.y,24,"#ffffff",260,.6,4,80);}
  }
  projectiles=projectiles.filter(p=>p.life>0);
  for(const s of enemyShots){
    if(s.grav)s.vy+=s.grav*dt;
    s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
    if(s.life<=0)continue;
    for(const sol of allSolids()){
      if(s.x>sol.x&&s.x<sol.x+sol.w&&s.y>sol.y&&s.y<sol.y+sol.h){s.life=0;break;}
    }
    if(s.life<=0)continue;
    if(s.fx&&Math.random()<.7)particles.push({x:s.x,y:s.y,vx:rand(-25,25),vy:rand(-25,25),life:.3,maxLife:.3,
      color:SHOT_FX[s.fx]||"#d8ffb0",size:rand(2,4.5),grav:0});
    if(Math.hypot(s.x-(player.x+12),s.y-(player.y+22))<s.r+22&&player.dashTime<=0){
      if(hurtPlayer(s.dmg,s.x))s.life=0;
    }
  }
  enemyShots=enemyShots.filter(s=>s.life>0);
  for(const g of geoDrops){
    g.t+=dt;
    const dx=player.x+12-g.x,dy=player.y+22-g.y,d=Math.hypot(dx,dy);
    if(d<128){g.vx+=dx/d*1500*dt;g.vy+=dy/d*1500*dt;}
    else g.vy+=1350*dt;
    g.x+=g.vx*dt;g.y+=g.vy*dt;
    for(const sol of solids)if(g.x>sol.x&&g.x<sol.x+sol.w&&g.y>sol.y&&g.y<sol.y+34&&g.vy>0){g.y=sol.y-5;g.vy*=-.42;g.vx*=.72;}
    if(d<34){g.collected=true;player.geo+=g.value;SFX.geo();floater(player.x+12,player.y-8,"◆ +"+g.value,"#ffe2a0");
      if(player.geo>=1000)achieve("rich","Kaya 1000 geo");}
  }
  geoDrops=geoDrops.filter(g=>!g.collected);
}
function checkTriggers(){
  const area=areaAt(player.x+12);
  if(area!==currentArea){
    currentArea=area;showAreaTitle(area);
    if(save&&!save.visited.includes(area)){save.visited.push(area);persist();}
  }
  if(!save.miniboss&&!miniActive&&!rush.active&&player.x>5480&&player.x<6000&&storyGate("bjorn",[["BJORN","Berhenti. Gerbang ini tertutup atas perintah raja."],["RAKA","Rajamu sudah meninggal seratus tahun lalu, Bjorn."],["BJORN","Kalau tugasku selesai, aku bukan siapa-siapa."],["RAKA","Kau tetap Bjorn. Itu cukup."],["BJORN","Buktikan dengan pedangmu, anak merah!"]])){
    miniActive=true;miniGateL.open=miniGateR.open=false;
    bossRef=makeEnemy("miniboss",5850,820-96);enemies.push(bossRef);SFX.roar();shake=Math.max(shake,8);
    toast("<b>PENJAGA GERBANG KOTA</b><br>Pelajari telegraph-nya. Dash menembus serangan.",3600);
  }
  if(!save.queen&&!bossActive&&!rush.active&&player.x>11820&&storyGate("queen",[["RATU LEBAH","Kau mencium bau hidup, anak merah. Anak-anakku belum menetas. Jika aku pergi, siapa yang menjaga mereka?"],["RAKA","Semua orang takut. Itu bukan alasan mengurung diri selamanya."],["RATU LEBAH","Kalau begitu buktikan. Lindungi sarangku dari diriku sendiri."]])){
    bossActive=true;queenGateL.open=queenGateR.open=false;
    bossRef=makeEnemy("queen",12120,430);enemies.push(bossRef);SFX.roar();buzz(110);shake=Math.max(shake,11);
    toast("<b>RATU LEBAH</b> 👑<br>Sengatnya cepat. Dash menembusnya, pukul saat ia melayang rendah.",4000);
  }
  SPORA_POS.forEach((pos,i)=>{
    if(save.spora.includes(i))return;
    if(Math.hypot(player.x+12-pos[0],player.y+22-pos[1])<46){
      save.spora.push(i);SFX.soul();spawnParticles(pos[0],pos[1],26,"#ffd76a",190,.8,3,-40);
      floater(pos[0],pos[1]-24,"✦ Spora Emas "+save.spora.length+"/20","#ffd76a");
      if(save.spora.length===10&&!save.sporaRewards.includes(10)){
        save.sporaRewards.push(10);
        if(!save.maskShard){save.maskShard=true;player.maxHp=maxHpCalc();player.hp=Math.min(player.maxHp,player.hp+1);
          toast("<b>10 Spora Emas!</b> Serpih Topeng — topeng maksimum naik.",4200);}
        else{dropGeo(player.x+12,player.y,300);toast("<b>10 Spora Emas!</b> ◆ +300 geo.",3600);}
      }
      if(save.spora.length>=20&&!save.sporaRewards.includes(20)){
        save.sporaRewards.push(20);achieve("spora20","20 Spora Emas");
        dropGeo(player.x+12,player.y,600);
        toast("<b>SEMUA 20 SPORA EMAS!</b> ✦ ◆ +600 geo.",4600);
      }
      persist();
    }
  });
  if(!save.boss&&!bossActive&&!rush.active&&player.x>8380&&player.x<9450&&storyGate("puncak",[["PENJAGA PUNCAK","Kau lama sekali."],["RAKA","Kau siapa?"],["PENJAGA PUNCAK","Aku kau yang tidak pulang. Di sini tenang. Di sini tidak ada yang kecewa."],["RAKA","Di sini juga tidak ada yang hidup."]])){
    bossActive=true;bossGate.open=false;
    bossRef=makeEnemy("boss",8690,790-112);enemies.push(bossRef);SFX.roar();shake=Math.max(shake,11);
    toast("<b>PENJAGA PUNCAK</b><br>Topeng retak itu mengenal namamu.",3800);
  }
}
function snapCamera(){
  cam.x=clamp(player.x+12-viewW/2,0,Math.max(0,WORLD_W-viewW));
  cam.y=clamp(player.y+22-viewH*camAnchorY(),-viewH*.45,Math.max(0,WORLD_H-viewH));
}
function updateCamera(dt){
  const tx=clamp(player.x+12+player.face*70-viewW/2,0,Math.max(0,WORLD_W-viewW));
  let ty=clamp(player.y+22-viewH*camAnchorY(),-viewH*.45,Math.max(0,WORLD_H-viewH));
  cam.x+=(tx-cam.x)*Math.min(1,dt*5.2);cam.y+=(ty-cam.y)*Math.min(1,dt*4.4);
}
function update(dt){
  time+=dt;updateMusic(dt);
  if(areaTitleTimer>0){areaTitleTimer-=dt;if(areaTitleTimer<=0)$("areaTitle").classList.remove("show");}
  for(const m of movingPlatforms){
    const px=m.x,py=m.y,t=(Math.sin(time*m.speed+m.phase)+1)/2;
    m.x=lerp(m.ax,m.bx,t);m.y=lerp(m.ay,m.by,t);m.dx=m.x-px;m.dy=m.y-py;
  }
  if(state==="play"&&dlg){const _b=Math.floor(dlg.chars/3);dlg.chars+=dt*46;if(Math.floor(dlg.chars/3)!==_b&&dlg.chars<dlg.lines[dlg.i].text.length&&SFX.dialogBlip)SFX.dialogBlip();updateCamera(dt);return;}
  if(state==="play"){
    storyTick(dt);
    runTime+=dt;
    if(rush.active){
      rush.timer+=dt;
      if(rush.nextBossAt!==null&&rush.timer>=rush.nextBossAt){
        rush.nextBossAt=null;
        spawnRushBoss();
      }
    }
    readInput();updatePlayer(dt);
    updateHazards(dt);
    enemies.forEach(e=>updateEnemy(e,dt));
    enemies=enemies.filter(e=>!e.dead||e===bossRef);
    updateProjectiles(dt);checkTriggers();updateCamera(dt);
    if(Math.random()<.35){const a=AREAS[areaAt(player.x)];
      particles.push({x:cam.x+rand(0,viewW),y:cam.y+rand(0,viewH),vx:rand(-16,22),vy:rand(-24,-4),life:rand(1.4,3),maxLife:3,color:a.glow,size:rand(1,2.6),grav:-8});}
    if((areaAt(player.x)===2||areaAt(player.x)===3)&&Math.random()<.8)
      particles.push({x:cam.x+rand(0,viewW),y:cam.y-10,vx:-90,vy:760,life:.8,maxLife:.8,color:"#a8dcff",size:1.6,grav:0,rain:true});
  }else if(state==="menu"){
    cam.x=420+Math.sin(time*.08)*130;cam.y=clamp(790-viewH*.84+Math.sin(time*.11)*16,0,Math.max(0,WORLD_H-viewH));
    if(viewH>=WORLD_H)cam.y=(WORLD_H-viewH)/2;
    if(Math.random()<.5)particles.push({x:cam.x+rand(0,viewW),y:cam.y+rand(0,viewH),vx:rand(-14,20),vy:rand(-22,-4),life:rand(1.4,3),maxLife:3,color:"#9fe8d8",size:rand(1,2.6),grav:-8});
  }
  for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.grav*dt;}
  particles=particles.filter(p=>p.life>0);
  for(const f of floaters){f.life-=dt;f.y-=42*dt;}
  floaters=floaters.filter(f=>f.life>0);
  for(const a of afterimages)a.life-=dt;
  afterimages=afterimages.filter(a=>a.life>0);
  for(const c of corpses)c.t+=dt;
  corpses=corpses.filter(c=>c.t<c.life);
  if(player.dead)player.deadT+=dt;
  shake=Math.max(0,shake-(16+shake*3.4)*dt); // trauma shake: besar cepat reda, kecil lembut
  consumePressed();
}

/* ---------------- Drawing helpers ---------------- */
function hash(n){const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);}
function pathRoundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();}
function glowCircle(x,y,r,color,alpha=.35){
  if(gfx()==="low")return; // grafik rendah: tanpa glow/bayangan kabut
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,"rgba(0,0,0,0)");
  ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.restore();
}
function drawBackgroundOld71(){
  const a=AREAS[areaAt(cam.x+viewW/2)];
  const skyBase=ctx.createLinearGradient(0,0,0,viewH);
  skyBase.addColorStop(0,a.sky[0]);skyBase.addColorStop(1,a.sky[1]);
  ctx.fillStyle=skyBase;ctx.fillRect(0,0,viewW,viewH);
  if(IMG_OK.background){
    // langit aset (480x272) tile parallax lambat
    const skyH=Math.max(viewH*.72,340),skyW=480*(skyH/272);
    let ox=-((cam.x*.06)%skyW);
    for(let x=ox-skyW;x<viewW+skyW;x+=skyW)
      ctx.drawImage(IMG.background,0,0,480,272,x,-cam.y*.04,skyW,skyH);
    ctx.fillStyle=a.tint;ctx.fillRect(0,0,viewW,viewH);
    const g2=ctx.createLinearGradient(0,viewH*.42,0,viewH);
    g2.addColorStop(0,"rgba(4,16,18,0)");g2.addColorStop(1,"rgba(4,16,18,.72)");
    ctx.fillStyle=g2;ctx.fillRect(0,0,viewW,viewH);
    // deretan pohon jauh (896x256) parallax sedang
    const th=Math.min(460,viewH*.58),tw=896*(th/256);
    const groundScreen=a.groundY-cam.y;
    const horizon=clamp(groundScreen+26,viewH*.55,viewH*1.04);
    let tx=-((cam.x*.30)%tw);
    ctx.save();ctx.globalAlpha=.92;
    for(let x=tx-tw;x<viewW+tw;x+=tw)
      ctx.drawImage(IMG.background,0,272,896,256,x,horizon-th,tw,th);
    ctx.restore();
    // laut Vikings di Kota Tenggelam (pesisir)
    if(a.name==="KOTA TENGGELAM"&&IMG_OK.forest){
      const seaH=Math.min(300,viewH*.42),seaW=384*(seaH/256);
      let sx=-((cam.x*.12)%seaW);
      ctx.save();ctx.globalAlpha=.9;
      for(let x=sx-seaW;x<viewW+seaW;x+=seaW)
        drawForest("vik",0,0,384,256,x,horizon-seaH+30,seaW,seaH);
      ctx.restore();
    }
    ctx.fillStyle=a.tint;ctx.fillRect(0,0,viewW,viewH);
    // kabut lembut
    ctx.save();
    for(let i=0;i<3;i++){const y=viewH*(.55+i*.16)+Math.sin(time*.25+i)*8;
      const mg=ctx.createLinearGradient(0,y-34,0,y+34);
      mg.addColorStop(0,"rgba(220,245,238,0)");mg.addColorStop(.5,"rgba(220,245,238,.10)");mg.addColorStop(1,"rgba(220,245,238,0)");
      ctx.fillStyle=mg;ctx.fillRect(0,y-34,viewW,68);}
    ctx.restore();
    return;
  }
  const g=ctx.createLinearGradient(0,0,0,viewH);
  g.addColorStop(0,a.sky[0]);g.addColorStop(.55,a.sky[1]);g.addColorStop(1,a.sky[2]);
  ctx.fillStyle=g;ctx.fillRect(0,0,viewW,viewH);
  // moon / crystal light
  const mx=viewW*.78-(cam.x*.015%80),my=viewH*.16;
  glowCircle(mx,my,190,a.glow,.32);ellipse(mx,my,42,42,"rgba(244,248,238,.9)");
  ellipse(mx-14,my-8,36,36,a.sky[0]+"cc");
  // god rays
  ctx.save();ctx.globalAlpha=.07;ctx.fillStyle="#ffffff";
  for(let i=0;i<4;i++){const x=((i*330-cam.x*.05)%(viewW+420)+viewW+420)%(viewW+420)-210;
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+90,0);ctx.lineTo(x+250,viewH);ctx.lineTo(x+40,viewH);ctx.closePath();ctx.fill();}
  ctx.restore();
  // far silhouettes
  drawSilhouetteLayer(.16,a.far,viewH*.78,1);
  drawSilhouetteLayer(.34,a.mid,viewH*.88,2);
  // mist bands
  ctx.save();
  for(let i=0;i<4;i++){const y=viewH*(.48+i*.14)+Math.sin(time*.25+i)*8;
    const mg=ctx.createLinearGradient(0,y-36,0,y+36);
    mg.addColorStop(0,"rgba(220,245,238,0)");mg.addColorStop(.5,"rgba(220,245,238,.10)");mg.addColorStop(1,"rgba(220,245,238,0)");
    ctx.fillStyle=mg;ctx.fillRect(0,y-36,viewW,72);}
  ctx.restore();
}
function drawSilhouetteLayer(par,color,baseY,seed){
  const area=areaAt(cam.x+viewW/2);
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-20,viewH+20);
  const step=92,start=Math.floor((cam.x*par)/step)*step;
  for(let sx=-step;sx<viewW+step;sx+=step){
    const wx=start+sx+cam.x*par,n=Math.floor(wx/step)+seed*100;
    const h=120+hash(n)*300;
    if(area===1){ // giant mushrooms
      ctx.lineTo(sx+step*.18,baseY);ctx.quadraticCurveTo(sx+step*.3,baseY-h*.72,sx+step*.42,baseY-h*.72);
      ctx.quadraticCurveTo(sx+step*.5,baseY-h,sx+step*.72,baseY-h*.72);
      ctx.quadraticCurveTo(sx+step*.82,baseY-h*.6,sx+step*.78,baseY);
    }else if(area===3){ // crystal shards
      ctx.lineTo(sx+step*.15,baseY);ctx.lineTo(sx+step*.48,baseY-h);ctx.lineTo(sx+step*.78,baseY);
    }else{ // arches / towers
      ctx.lineTo(sx+8,baseY);ctx.lineTo(sx+8,baseY-h);
      ctx.quadraticCurveTo(sx+step/2,baseY-h-58,sx+step-8,baseY-h);
      ctx.lineTo(sx+step-8,baseY);
      ctx.lineTo(sx+step*.68,baseY);ctx.lineTo(sx+step*.68,baseY-h*.48);
      ctx.quadraticCurveTo(sx+step/2,baseY-h*.68,sx+step*.32,baseY-h*.48);
      ctx.lineTo(sx+step*.32,baseY);
    }
  }
  ctx.lineTo(viewW+20,viewH+20);ctx.closePath();ctx.fill();
  // tiny lit windows / spores in silhouette
  ctx.save();ctx.fillStyle=AREAS[area].glow;ctx.globalAlpha=.5;
  for(let i=0;i<26;i++){const x=(hash(i*7+seed)* (viewW+200)-((cam.x*par)%200)+viewW)%viewW;
    const y=baseY-40-hash(i*13+seed)*280;ctx.beginPath();ctx.arc(x,y,1.6,0,TAU);ctx.fill();}
  ctx.restore();
}
function drawPlatformOld71(s){
  const a=AREAS[areaAt(s.x+s.w/2)];
  const crystal=s.type==="crystal"||s.type==="crystalLift";
  const honey=s.type==="honey"||s.type==="hiveWall";
  if(s.h<=34){ // platform tipis: lempeng bersih menyatu, tanpa tile kotak
    if(s.type==="honey"){
      ctx.fillStyle="rgba(0,0,0,.35)";pathRoundRect(s.x+3,s.y+12,s.w,16,9);ctx.fill();
      const hg=ctx.createLinearGradient(0,s.y-10,0,s.y+18);
      hg.addColorStop(0,"#ffcf5e");hg.addColorStop(1,"#b06f0e");
      ctx.fillStyle=hg;pathRoundRect(s.x,s.y-8,s.w,24,11);ctx.fill();
      for(let x=s.x+16;x<s.x+s.w;x+=52)ellipse(x,s.y-3,9,3.2,"rgba(255,240,190,.85)");
      return;
    }
    ctx.fillStyle="rgba(0,0,0,.38)";pathRoundRect(s.x+4,s.y+14,s.w,14,8);ctx.fill();
    const pg=ctx.createLinearGradient(0,s.y-6,0,s.y+24);
    pg.addColorStop(0,crystal?"#57497e":"#3d4a42");
    pg.addColorStop(.45,crystal?"#3a2f58":"#27332d");
    pg.addColorStop(1,"#101a17");
    ctx.fillStyle=pg;pathRoundRect(s.x,s.y-5,s.w,27,10);ctx.fill();
    // permukaan rumput/kristal halus di atas
    ctx.fillStyle=crystal?"rgba(201,167,255,.9)":a.edge;
    pathRoundRect(s.x+2,s.y-7,s.w-4,7,4);ctx.fill();
    ctx.fillStyle="rgba(255,255,255,.20)";pathRoundRect(s.x+6,s.y-6,s.w-12,2.5,2);ctx.fill();
    // bintik organik samar, bukan pola kotak
    for(let x=s.x+18;x<s.x+s.w-10;x+=46){
      const n=hash(x*1.31+s.y);
      ellipse(x+n*18,s.y+10+n*6,7+n*9,2.6,"rgba(255,255,255,.05)");
    }
    for(let x=s.x+14;x<s.x+s.w-8;x+=30){
      const n=hash(x*1.7);if(n<.5)continue;
      const h=6+n*9,sway=Math.sin(time*1.6+x*.05)*1.8;
      ctx.strokeStyle=n>.85?a.glow:a.edge;ctx.lineWidth=1.8;ctx.beginPath();
      ctx.moveTo(x,s.y-4);ctx.quadraticCurveTo(x+sway,s.y-4-h*.6,x+sway*1.5,s.y-4-h);ctx.stroke();
    }
    return;
  }
  // tanah besar: gradasi halus + siluet organik, TANPA tile kotak berulang
  const depth=Math.min(s.h,420);
  const g=ctx.createLinearGradient(0,s.y,0,s.y+depth);
  g.addColorStop(0,crystal?"#453a63":honey?"#5a411a":"#33413a");
  g.addColorStop(.18,crystal?"#2e2747":honey?"#3d2c11":"#222e29");
  g.addColorStop(.55,"#141e1c");
  g.addColorStop(1,"#070d10");
  ctx.fillStyle=g;ctx.fillRect(s.x,s.y,s.w,s.h);
  ctx.save();ctx.beginPath();ctx.rect(s.x,s.y,s.w,s.h);ctx.clip();
  // gumpalan tanah/batu lembut (elips samar, acak organik)
  for(let i=0;i<Math.min(90,s.w/26);i++){
    const x=s.x+hash(s.x*.7+i*13.7)*s.w;
    const y=s.y+26+hash(i*7.3+s.y)*Math.min(s.h-30,300);
    const r=14+hash(i*3.1)*42;
    ellipse(x,y,r,r*.34,i%3?"rgba(255,255,255,.016)":"rgba(0,0,0,.08)");
  }
  // akar menjuntai samar
  ctx.strokeStyle="rgba(0,0,0,.16)";ctx.lineWidth=3;ctx.lineCap="round";
  for(let x=s.x+70;x<s.x+s.w;x+=190){
    const n=hash(x*.9);
    ctx.beginPath();ctx.moveTo(x,s.y+34);
    ctx.quadraticCurveTo(x+26+n*20,s.y+110+n*60,x-10+n*24,s.y+190+n*90);ctx.stroke();
  }
  // kerikil kecil samar
  ctx.fillStyle="rgba(255,255,255,.07)";
  for(let i=0;i<Math.min(60,s.w/30);i++){
    const x=s.x+hash(s.x*3+i*11)*s.w,y=s.y+16+hash(i*7+s.y)*Math.min(s.h,210);
    ellipse(x,y,2.4,1.5,"rgba(255,255,255,.07)");
  }
  // kabut gelap ke bawah tanah
  const shade=ctx.createLinearGradient(0,s.y,0,s.y+depth);
  shade.addColorStop(0,"rgba(0,0,0,0)");shade.addColorStop(.4,"rgba(2,9,11,.42)");shade.addColorStop(1,"rgba(1,5,7,.92)");
  ctx.fillStyle=shade;ctx.fillRect(s.x,s.y,s.w,s.h);
  ctx.fillStyle=a.tint;ctx.fillRect(s.x,s.y+10,s.w,s.h-10);
  if(honey){
    ctx.fillStyle="rgba(255,170,30,.26)";ctx.fillRect(s.x,s.y,Math.min(s.w,9999),Math.min(s.h,80));
    ctx.fillStyle="rgba(255,215,106,.9)";
    for(let x=s.x+12;x<s.x+s.w;x+=44){const dl=10+hash(x)*22;
      ctx.beginPath();ctx.moveTo(x,s.y+2);ctx.lineTo(x+7,s.y+2);ctx.lineTo(x+3.5,s.y+2+dl);ctx.closePath();ctx.fill();}
  }
  // tepi samping lembut
  const sideL=ctx.createLinearGradient(s.x,0,s.x+26,0);
  sideL.addColorStop(0,"rgba(0,0,0,.42)");sideL.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=sideL;ctx.fillRect(s.x,s.y,26,s.h);
  const sideR=ctx.createLinearGradient(s.x+s.w,0,s.x+s.w-26,0);
  sideR.addColorStop(0,"rgba(0,0,0,.42)");sideR.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=sideR;ctx.fillRect(s.x+s.w-26,s.y,26,s.h);
  ctx.restore();
  // pita tanah atas + garis rumput menyala halus
  const top=ctx.createLinearGradient(0,s.y-4,0,s.y+22);
  top.addColorStop(0,crystal?"#6a5a96":honey?"#8a5f16":"#46584c");
  top.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=top;ctx.fillRect(s.x,s.y-4,s.w,26);
  ctx.strokeStyle=crystal?"rgba(216,190,255,.95)":a.edge;ctx.lineWidth=3;ctx.lineCap="round";
  ctx.beginPath();
  const seg=Math.max(2,Math.floor(s.w/110));
  ctx.moveTo(s.x,s.y+1);
  for(let i=1;i<=seg;i++)ctx.lineTo(s.x+s.w*i/seg,s.y+1+Math.sin((s.x+i*110)*.02)*1.6);
  ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.28)";ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(s.x,s.y-1.5);ctx.lineTo(s.x+s.w,s.y-1.5);ctx.stroke();
  // rumput bergoyang
  for(let x=Math.max(s.x+14,Math.floor((cam.x-40)/34)*34);x<Math.min(s.x+s.w-8,cam.x+viewW+40);x+=34){
    const n=hash(x*1.7);if(n<.45)continue;
    const h=8+n*12,sway=Math.sin(time*1.6+x*.05)*2;
    ctx.strokeStyle=n>.85?a.glow:a.edge;ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(x,s.y+3);ctx.quadraticCurveTo(x+sway,s.y-h*.6,x+sway*1.6,s.y-h);ctx.stroke();
    if(n>.9)ellipse(x+sway*1.6,s.y-h,2.6,2.6,a.glow);
  }
}
function drawSpikesOld71(s){
  ctx.fillStyle="#dfe9e4";
  for(let x=s.x;x<s.x+s.w;x+=18){
    const g=ctx.createLinearGradient(x,s.y+s.h,x+9,s.y);
    g.addColorStop(0,"#7d918a");g.addColorStop(1,"#ffffff");ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(x,s.y+s.h);ctx.lineTo(x+9,s.y);ctx.lineTo(x+18,s.y+s.h);ctx.closePath();ctx.fill();
  }
}
function drawGateOld71(g,color="#8fb7aa"){
  if(g.open)return;
  if(IMG_OK.forest){
    drawForest("buildings",336,112,48,64,g.x-14,g.y,g.w+28,g.h);
    ctx.fillStyle="rgba(20,40,60,.28)";ctx.fillRect(g.x,g.y,g.w,g.h);
    ctx.strokeStyle="rgba(232,200,119,.8)";ctx.lineWidth=2;ctx.strokeRect(g.x+3,g.y+3,g.w-6,g.h-6);
    return;
  }
  const grad=ctx.createLinearGradient(g.x,0,g.x+g.w,0);
  grad.addColorStop(0,"#16262e");grad.addColorStop(.5,color);grad.addColorStop(1,"#101e26");
  ctx.fillStyle=grad;ctx.fillRect(g.x,g.y,g.w,g.h);
  ctx.fillStyle="#e8c877";
  for(let y=g.y+14;y<g.y+g.h;y+=34)ellipse(g.x+g.w/2,y,4,4,"#e8c877");
  ctx.strokeStyle="rgba(232,200,119,.7)";ctx.lineWidth=2;ctx.strokeRect(g.x+3,g.y+3,g.w-6,g.h-6);
}
function drawV5Decor(){
  // dekor Mossy/tanaman pack baru, pangkal menempel tanah
  if(IMG_OK.mossy){
    ellipse(1120,796,190,16,"rgba(0,0,0,.42)");
    drawMossy("hillBig",940,790-170,360,180,.97);
    drawMossy("rock2",190,790-96,120,100,.97);ellipse(251,794,46,9,"rgba(0,0,0,.4)");
    drawMossy("rock",580,790-70,120,74,.97);drawMossy("bush",1430,722-64,80,68,.97);
    drawMossy("rock2",4600,820-96,120,100,.97);drawMossy("hillLow",5960,820-96,300,100,.95);
    drawMossy("hillBig",9620,800-140,340,148,.97);
    if(IMG_OK.creatures){
      drawCreature("plant5",time*6,1080,794,110,1,{});
      drawCreature("blueFlower2",time*6,1240,794,84,-1,{});
      drawCreature("plantPoison",time*6,4720,824,96,1,{});
    }
  }
  // tangga kayu
  for(const l of ladders){
    if(l.x<cam.x-80||l.x>cam.x+viewW+80)continue;
    if(IMG_OK.mossy){
      const h=l.y1-l.y0;
      drawMossy("root3",l.x-26,l.y0-6,52,h+10,.95);
      ctx.strokeStyle="rgba(255,240,190,.35)";ctx.lineWidth=2;
      for(let y=l.y0+14;y<l.y1;y+=26){ctx.beginPath();ctx.moveTo(l.x-16,y);ctx.lineTo(l.x+16,y);ctx.stroke();}
    }else if(IMG_OK.forest){
      const h=l.y1-l.y0;
      drawVik(h>100?"ladderA":"ladderB",l.x-24,l.y0,48,h);
    }else{
      ctx.strokeStyle="#8a5a2b";ctx.lineWidth=5;
      ctx.beginPath();ctx.moveTo(l.x-16,l.y0);ctx.lineTo(l.x-16,l.y1);ctx.moveTo(l.x+16,l.y0);ctx.lineTo(l.x+16,l.y1);ctx.stroke();
      ctx.lineWidth=4;for(let y=l.y0+12;y<l.y1;y+=24){ctx.beginPath();ctx.moveTo(l.x-16,y);ctx.lineTo(l.x+16,y);ctx.stroke();}
    }
  }
  // gerbang madu portal
  for(const pt of portals){
    glowCircle(pt.x,pt.y-70,110,"#ffd76a",.4);
    ctx.strokeStyle="#ffcf5e";ctx.lineWidth=5;ctx.beginPath();
    ctx.ellipse(pt.x,pt.y-72,44,72,0,0,TAU);ctx.stroke();
    ctx.strokeStyle="rgba(255,240,190,.75)";ctx.lineWidth=2;ctx.beginPath();
    ctx.ellipse(pt.x,pt.y-72,34,60,0,0,TAU);ctx.stroke();
    for(let i=0;i<6;i++){const a=time*1.6+i*TAU/6;
      ellipse(pt.x+Math.cos(a)*40,pt.y-72+Math.sin(a)*66,4,4,"#ffd76a");}
    ctx.fillStyle="rgba(255,240,190,.92)";ctx.font="700 11px Georgia";ctx.textAlign="center";
    drawWorldLabel("GERBANG MADU",pt.x,pt.y-158);
  }
  // patung pantheon label
  ctx.fillStyle="rgba(255,240,190,.9)";ctx.font="700 11px Georgia";ctx.textAlign="center";
  
  // spora emas collectible
  SPORA_POS.forEach((pos,i)=>{
    if(save&&save.spora.includes(i))return;
    if(pos[0]<cam.x-60||pos[0]>cam.x+viewW+60)return;
    const bob=Math.sin(time*2.8+i)*5;
    glowCircle(pos[0],pos[1]+bob,40,"#ffd76a",.5);
    ctx.save();ctx.translate(pos[0],pos[1]+bob);ctx.rotate(time*1.8+i);
    ctx.fillStyle="#ffd76a";ctx.beginPath();
    for(let k=0;k<8;k++){const a=k*TAU/8,r=k%2?5:13;
      ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
    ctx.closePath();ctx.fill();ctx.restore();
  });
  // madu pickup
  for(const h of honeyPickups){
    if(save&&save.pickups.includes(h.id))continue;
    const bob=Math.sin(time*2.4+h.x)*4;
    glowCircle(h.x,h.y-30+bob,52,"#ffd76a",.45);
    ctx.font="30px Georgia";ctx.textAlign="center";ctx.fillText("🍯",h.x,h.y-16+bob);
  }
}
function drawBench(b){
  const active=save&&save.bench===b.id;
  glowCircle(b.x,b.y-34,86,"#b8ffe9",active?.34:.18);
  // bangku kayu: kaki + dudukan + sandaran slat, menyatu tanah (tanpa garis melayang)
  ctx.fillStyle="#241a12";
  ctx.fillRect(b.x-44,b.y-26,10,26);ctx.fillRect(b.x+34,b.y-26,10,26);
  const wg=ctx.createLinearGradient(0,b.y-44,0,b.y-24);
  wg.addColorStop(0,"#6d4c2c");wg.addColorStop(1,"#453017");
  ctx.fillStyle=wg;pathRoundRect(b.x-56,b.y-40,112,15,6);ctx.fill();
  ctx.strokeStyle="rgba(30,20,10,.85)";ctx.lineWidth=3;
  for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(b.x+i*22,b.y-40);ctx.lineTo(b.x+i*22,b.y-74);ctx.stroke();}
  ctx.fillStyle="#5a3f22";pathRoundRect(b.x-54,b.y-80,108,11,5);ctx.fill();
  ctx.fillStyle="rgba(127,199,173,.5)";pathRoundRect(b.x-56,b.y-42,112,4,2);ctx.fill();
  ellipse(b.x-66,b.y-58,7,10,"#ffe2a0");ellipse(b.x+66,b.y-58,7,10,"#ffe2a0");
  glowCircle(b.x-66,b.y-58,34,"#ffe2a0",.35);glowCircle(b.x+66,b.y-58,34,"#ffe2a0",.35);
  ctx.fillStyle="rgba(238,243,236,.75)";ctx.font="600 11px Georgia";ctx.textAlign="center";
  
}
function drawTablet(t){
  // v6.3: panel persegi tablet DIHILANGKAN atas permintaan Farhan.
  // Tinggal batu rune sangat kecil menyatu tanah; lore tetap dibaca via prompt AKSI.
  ellipse(t.x,t.y+2,17,4,"rgba(0,0,0,.35)");
  ctx.fillStyle="#22333a";ctx.beginPath();
  ctx.moveTo(t.x-13,t.y+2);ctx.quadraticCurveTo(t.x-11,t.y-13,t.x-3,t.y-17);
  ctx.quadraticCurveTo(t.x+7,t.y-19,t.x+12,t.y-9);ctx.quadraticCurveTo(t.x+15,t.y-2,t.x+13,t.y+2);
  ctx.closePath();ctx.fill();
  ctx.fillStyle="rgba(90,160,110,.45)";ellipse(t.x-5,t.y-13,6,2.6,"rgba(90,160,110,.45)");
  ctx.strokeStyle="rgba(184,255,233,.8)";ctx.lineWidth=1.6;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(t.x+2,t.y-13);ctx.lineTo(t.x+2,t.y-4);
  ctx.moveTo(t.x-3,t.y-10);ctx.lineTo(t.x+2,t.y-7);ctx.lineTo(t.x+7,t.y-10);ctx.stroke();
}
function drawSpringOld71(s){
  const squash=1+Math.sin(time*3+s.x)*.05;
  if(IMG_OK.forest){
    glowCircle(s.x,s.y-30,62,"#ffb0a0",.28);
    drawForest("tiles",272,240,32,48,s.x-42*squash,s.y-74,84*squash,74);
    return;
  }
  ctx.fillStyle="#274d3a";ctx.fillRect(s.x-7,s.y-24,14,24);
  const g=ctx.createRadialGradient(s.x-12,s.y-38,4,s.x,s.y-30,42);
  g.addColorStop(0,"#eaffd8");g.addColorStop(.55,"#8fe58a");g.addColorStop(1,"#2e7d4f");
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(s.x,s.y-28,38*squash,20,0,Math.PI,TAU);ctx.fill();
  ellipse(s.x-14,s.y-40,6,4,"rgba(255,255,255,.75)");ellipse(s.x+13,s.y-36,4,3,"rgba(255,255,255,.6)");
  glowCircle(s.x,s.y-34,58,"#b8ffb0",.22);
}
function drawGeoRockOld71(r){
  if(save&&save.rocks.includes(r.id))return;
  if(IMG_OK.forest){
    drawForest("props",128,32,64,64,r.x-44,r.y-88,88,88);
    [[-14,-52],[10,-64],[18,-30],[-2,-24]].forEach(p=>{ellipse(r.x+p[0],r.y+p[1],5,7,"#ffe2a0");glowCircle(r.x+p[0],r.y+p[1],18,"#ffe2a0",.3);});
    return;
  }
  ctx.fillStyle="#31444b";ctx.beginPath();
  ctx.moveTo(r.x-28,r.y);ctx.lineTo(r.x-18,r.y-42);ctx.lineTo(r.x+2,r.y-60);ctx.lineTo(r.x+26,r.y-34);ctx.lineTo(r.x+30,r.y);ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.18)";ctx.stroke();
  [[-10,-34],[8,-44],[14,-20],[-2,-16]].forEach(p=>{ellipse(r.x+p[0],r.y+p[1],5,7,"#ffe2a0");glowCircle(r.x+p[0],r.y+p[1],18,"#ffe2a0",.3);});
}
function drawAltar(a){
  const got=save&&save.abilities[a.ability];
  glowCircle(a.x,a.y-70,120,got?"#8fb7aa":"#ffe2a0",got?.14:.4);
  ctx.fillStyle="#22363e";ctx.beginPath();ctx.moveTo(a.x-58,a.y);ctx.lineTo(a.x-34,a.y-54);ctx.lineTo(a.x+34,a.y-54);ctx.lineTo(a.x+58,a.y);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#e8c877";ctx.lineWidth=2;ctx.stroke();
  const bob=Math.sin(time*2.4)*6;
  ctx.save();ctx.translate(a.x,a.y-104+bob);
  ctx.fillStyle=got?"#9fb6ad":"#ffffff";
  if(a.ability==="dash"){
    ctx.beginPath();ctx.moveTo(-34,-8);ctx.quadraticCurveTo(8,-30,42,0);ctx.quadraticCurveTo(8,24,-34,14);ctx.quadraticCurveTo(-12,2,-34,-8);ctx.fill();
    ctx.fillStyle="#7fd8c7";ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(26,0);ctx.lineTo(8,10);ctx.closePath();ctx.fill();
  }else{
    for(const dir of[-1,1]){ctx.beginPath();ctx.moveTo(0,8);
      ctx.quadraticCurveTo(dir*48,-34,dir*62,-8);ctx.quadraticCurveTo(dir*34,2,dir*16,16);ctx.closePath();ctx.fill();}
    ellipse(0,4,13,17,"#ffffff");
  }
  ctx.restore();
  ctx.fillStyle="rgba(238,243,236,.85)";ctx.font="700 12px Georgia";ctx.textAlign="center";
  drawWorldLabel(got?"SUDAH DIAMBIL":a.ability==="dash"?"ALTAR DASH":"ALTAR SAYAP",a.x,a.y-118);
}
function drawPickup(p){
  if(save&&save.pickups.includes(p.id))return;
  const bob=Math.sin(time*2.6+p.x)*5;
  glowCircle(p.x,p.y-34+bob,62,p.kind==="mask"?"#ffffff":"#ffe2a0",.38);
  ctx.save();ctx.translate(p.x,p.y-34+bob);
  if(p.kind==="mask"){
    ctx.fillStyle="#f4f8f3";ctx.beginPath();ctx.moveTo(0,-24);ctx.quadraticCurveTo(22,-18,18,8);ctx.quadraticCurveTo(12,26,0,30);ctx.quadraticCurveTo(-6,8,-4,-18);ctx.closePath();ctx.fill();
    ellipse(7,-2,3.4,5.4,"#07131c");
  }else{
    ctx.fillStyle="#17343d";ctx.beginPath();ctx.arc(0,0,22,0,TAU);ctx.fill();
    ctx.strokeStyle="#e8c877";ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle="#ffe2a0";ctx.font="20px Georgia";ctx.textAlign="center";ctx.fillText(CHARMS[p.charm].icon,0,7);
  }
  ctx.restore();
}
function drawLever(){
  ctx.fillStyle="#22363e";ctx.fillRect(lever.x-24,lever.y-14,48,14);
  ctx.strokeStyle=lever.on?"#8fe58a":"#e8c877";ctx.lineWidth=6;ctx.beginPath();
  ctx.moveTo(lever.x,lever.y-12);ctx.lineTo(lever.x+(lever.on?26:-26),lever.y-58);ctx.stroke();
  ellipse(lever.x+(lever.on?26:-26),lever.y-58,9,9,lever.on?"#8fe58a":"#ffe2a0");
}
function drawTreesBackOld71(){
  if(!IMG_OK.trees)return;
  const start=Math.floor((cam.x*.82-500)/430)*430;
  for(let x=start;x<cam.x*.82+viewW+500;x+=430){
    const n=hash(x*.13),area=areaAt(x+215),a=AREAS[area];
    const h=390+n*150,w=h*112/430;
    const dx=x+cam.x*.18+(n-.5)*120;
    const variant=a.tree+(n>.5?1:0);
    const baseY=a.groundY+26; // pangkal batang tertanam di tanah, tidak mengambang
    ellipse(dx+w/2,baseY-4,w*.42,13,"rgba(0,0,0,.42)"); // bayangan kontak
    ctx.save();ctx.globalAlpha=.97;
    ctx.drawImage(IMG.trees,variant*112,0,112,430,dx,baseY-h,w,h);
    ctx.restore();
    ellipse(dx+w/2,baseY-2,w*.30,8,"rgba(0,0,0,.35)");
  }
  // pinus Vikings tertanam tanah di beberapa titik
  if(IMG_OK.forest){
    for(const px of[180,2050,4300,6750,9300,10100,11600]){
      if(px<cam.x-220||px>cam.x+viewW+220)continue;
      const gy=AREAS[areaAt(px)].groundY;
      ellipse(px+41,gy+8,46,10,"rgba(0,0,0,.42)");
      drawVik("pine",px,gy+12-150,82,150);
    }
  }
}
const PROP_DECOR=[
  {sheet:"tiles",sx:256,sy:0,sw:144,sh:64,x:90,y:790,w:230,h:102},
  {sheet:"props",sx:64,sy:80,sw:64,sh:80,x:1010,y:790,w:104,h:130},
  {sheet:"buildings",sx:160,sy:176,sw:64,sh:32,x:1880,y:790,w:150,h:75},
  {sheet:"buildings",sx:16,sy:160,sw:48,sh:16,x:1280,y:790,w:104,h:35},
  {sheet:"tiles",sx:256,sy:240,sw:96,sh:48,x:2320,y:800,w:150,h:75},
  {sheet:"tiles",sx:176,sy:104,sw:32,sh:40,x:3120,y:586,w:76,h:95},
  {sheet:"tiles",sx:272,sy:64,sw:128,sh:64,x:3860,y:800,w:210,h:105},
  {sheet:"props",sx:0,sy:80,sw:64,sh:96,x:4520,y:820,w:96,h:144},
  {sheet:"interior",sx:128,sy:64,sw:64,sh:128,x:6620,y:506,w:84,h:168},
  {sheet:"tiles",sx:288,sy:288,sw:32,sh:32,x:6920,y:760,w:58,h:58},
  {sheet:"buildings",sx:256,sy:208,sw:144,sh:144,x:7900,y:760,w:300,h:300},
  {sheet:"tiles",sx:256,sy:240,sw:96,sh:48,x:8280,y:790,w:150,h:75},
  {sheet:"hive",sx:64,sy:128,sw:64,sh:64,x:2680,y:800,w:96,h:96}
];
function drawPropsDecorOld71(){
  if(!IMG_OK.forest)return;
  for(const p of PROP_DECOR){
    if(p.x+p.w<cam.x-80||p.x>cam.x+viewW+80)continue;
    drawForest(p.sheet,p.sx,p.sy,p.sw,p.sh,p.x+p.w*.1,p.y-p.h*.8,p.w*.8,p.h*.8);
  }
}
function drawDecor(){
  // lanterns / glowing plants deterministic along world
  const start=Math.floor(cam.x/260)*260;
  for(let x=start;x<cam.x+viewW+260;x+=260){
    const n=hash(x*.37),area=areaAt(x),a=AREAS[area];
    const groundY=AREAS[area].groundY;
    if(n>.42){
      ctx.strokeStyle="rgba(10,24,30,.9)";ctx.lineWidth=5;ctx.beginPath();
      ctx.moveTo(x,groundY);ctx.quadraticCurveTo(x+6,groundY-56,x,groundY-92);ctx.stroke();
      glowCircle(x,groundY-100,42,a.glow,.3);
      ellipse(x,groundY-100,7,10,"#fff6d8");
      ctx.strokeStyle="rgba(232,200,119,.8)";ctx.lineWidth=2;ctx.beginPath();
      ctx.moveTo(x-8,groundY-88);ctx.quadraticCurveTo(x,groundY-122,x+8,groundY-88);ctx.stroke();
    }else{
      for(let i=0;i<5;i++){const px=x+i*17-30,h=22+hash(x+i)*34;
        ctx.strokeStyle=a.edge;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,groundY);
        ctx.quadraticCurveTo(px+Math.sin(time*1.4+px)*4,groundY-h*.6,px+Math.sin(time+px)*6,groundY-h);ctx.stroke();
        ellipse(px+Math.sin(time+px)*6,groundY-h,3,3,a.glow);}
    }
  }
  if(areaAt(cam.x+viewW/2)===2){ // city water sheen
    ctx.save();ctx.globalAlpha=.32;ctx.fillStyle="#7fc7e8";
    ctx.fillRect(4320,1006,2500,174);
    ctx.globalAlpha=.5;ctx.strokeStyle="#dff4ff";
    for(let x=4360;x<6820;x+=120){ctx.beginPath();ctx.moveTo(x+Math.sin(time*2+x)*12,1032+hash(x)*70);
      ctx.lineTo(x+58+Math.sin(time*2+x)*12,1032+hash(x)*70);ctx.stroke();}
    ctx.restore();
  }
}

/* ---------------- HD hero ---------------- */
function drawMask(x,y,s,face=1,opts={}){
  ctx.save();ctx.translate(x,y);ctx.scale(face*s,s);
  const crack=opts.crack||0,blink=opts.blink||0;
  // horns: long curved tapered, layered shading
  for(const dir of[-1,1]){
    const hg=ctx.createLinearGradient(dir*8,-18,dir*44,-66);
    hg.addColorStop(0,"#c9d8d0");hg.addColorStop(.55,"#f7faf5");hg.addColorStop(1,"#ffffff");
    ctx.fillStyle=hg;ctx.beginPath();
    ctx.moveTo(dir*7,-16);
    ctx.bezierCurveTo(dir*30,-24,dir*43,-46,dir*40,-72);
    ctx.bezierCurveTo(dir*31,-50,dir*20,-38,dir*13,-30);
    ctx.bezierCurveTo(dir*9,-25,dir*7,-20,dir*7,-16);
    ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(70,95,90,.35)";ctx.lineWidth=1.2;ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,.75)";ctx.beginPath();
    ctx.moveTo(dir*14,-24);ctx.bezierCurveTo(dir*28,-34,dir*35,-50,dir*37,-64);ctx.stroke();
  }
  // mask shell
  const mg=ctx.createRadialGradient(-8,-18,4,0,4,52);
  mg.addColorStop(0,"#ffffff");mg.addColorStop(.58,"#eef4ef");mg.addColorStop(.86,"#c3d4cc");mg.addColorStop(1,"#8fa9a0");
  ctx.fillStyle=mg;ctx.beginPath();
  ctx.moveTo(0,-34);
  ctx.bezierCurveTo(21,-34,30,-18,29,4);
  ctx.bezierCurveTo(28,25,17,42,0,46);
  ctx.bezierCurveTo(-17,42,-28,25,-29,4);
  ctx.bezierCurveTo(-30,-18,-21,-34,0,-34);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(62,88,82,.45)";ctx.lineWidth=1.4;ctx.stroke();
  // cheek shading + forehead sheen
  ctx.save();ctx.clip();
  ellipse(19,18,17,28,"rgba(96,130,122,.20)");
  ellipse(-13,-18,17,12,"rgba(255,255,255,.72)");
  ctx.strokeStyle="rgba(80,105,98,.28)";ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(-22,22);ctx.quadraticCurveTo(0,34,22,20);ctx.stroke();
  if(crack>0){ctx.strokeStyle="rgba(35,50,48,.75)";ctx.lineWidth=1.5;ctx.beginPath();
    ctx.moveTo(8,-30);ctx.lineTo(13,-14);ctx.lineTo(7,-2);ctx.lineTo(15,12);ctx.stroke();
    ctx.beginPath();ctx.moveTo(13,-14);ctx.lineTo(23,-8);ctx.stroke();}
  ctx.restore();
  // empty eyes
  const eyeH=blink?1.2:7.2;
  ellipse(-11,2,4.6,eyeH,"#050b10");ellipse(12,2,4.6,eyeH,"#050b10");
  if(!blink){ellipse(-12.4,-1,1.1,1.8,"rgba(160,230,220,.5)");ellipse(10.6,-1,1.1,1.8,"rgba(160,230,220,.5)");}
  ctx.restore();
}
function drawHeroFigure(cx,feetY,s,face,opts={}){
  const run=opts.run||0,air=opts.air||0,slash=opts.slash||0,slashDir=opts.slashDir||"side";
  const focus=opts.focus||0,hurt=opts.hurt||0,alpha=opts.alpha??1,sitting=opts.sitting||false;
  const bob=sitting?0:Math.sin(time*2.2)*1.6*s-(air?2*s:0);
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(cx,feetY+bob);ctx.scale(face*s,s);
  if(hurt&&Math.floor(time*24)%2===0)ctx.globalAlpha=alpha*.45;
  // cloak (layered, flowing)
  const sway=Math.sin(time*3.1)*3-(opts.vx||0)*.012;
  const flare=air?15:7;
  for(let layer=0;layer<3;layer++){
    const cg=ctx.createLinearGradient(0,-58,0,2);
    cg.addColorStop(0,layer===0?"#1d7285":layer===1?"#155263":"#0f4250");
    cg.addColorStop(1,layer===0?"#0f4250":"#0a2f3a");
    ctx.fillStyle=cg;ctx.beginPath();
    ctx.moveTo(-8+layer*3,-58+layer*3);
    ctx.bezierCurveTo(-24-flare-layer*4,-38,-27-flare+sway,-12,-19+sway*1.4,0);
    ctx.quadraticCurveTo(-8,-6-layer*2,0,-1);
    ctx.quadraticCurveTo(9,-7,17,0);
    ctx.bezierCurveTo(22,-16,18,-42,9-layer*3,-58+layer*3);
    ctx.quadraticCurveTo(0,-64,-8+layer*3,-58+layer*3);
    ctx.closePath();ctx.fill();
    ctx.strokeStyle=layer===0?"rgba(216,169,78,.75)":"rgba(127,216,199,.22)";
    ctx.lineWidth=layer===0?2:1.2;ctx.beginPath();
    ctx.moveTo(-19+sway*1.4,0);ctx.quadraticCurveTo(-8,-6,0,-1);ctx.quadraticCurveTo(9,-7,17,0);ctx.stroke();
  }
  // legs
  ctx.strokeStyle="#0a2029";ctx.lineWidth=6;ctx.lineCap="round";
  if(sitting){
    ctx.beginPath();ctx.moveTo(-5,-12);ctx.lineTo(13,-5);ctx.stroke();
    ctx.beginPath();ctx.moveTo(5,-12);ctx.lineTo(18,-8);ctx.stroke();
  }else if(air){
    ctx.beginPath();ctx.moveTo(-4,-18);ctx.lineTo(-11,-3);ctx.stroke();
    ctx.beginPath();ctx.moveTo(5,-18);ctx.lineTo(12,-7);ctx.stroke();
  }else{
    const a=Math.sin(run)*11,b=Math.cos(run)*11;
    ctx.beginPath();ctx.moveTo(-4,-18);ctx.lineTo(-4+a,-1-Math.max(0,b)*.25);ctx.stroke();
    ctx.beginPath();ctx.moveTo(5,-18);ctx.lineTo(5+b,-1-Math.max(0,-b)*.25);ctx.stroke();
  }
  // gold scarf flowing behind
  ctx.strokeStyle="#d8a94e";ctx.lineWidth=5;ctx.beginPath();
  ctx.moveTo(-4,-57);ctx.quadraticCurveTo(-24,-54+Math.sin(time*4)*3,-38-(opts.vx||0)*.02,-44+Math.sin(time*3.2)*5);ctx.stroke();
  ctx.strokeStyle="#f0cd82";ctx.lineWidth=2;ctx.beginPath();
  ctx.moveTo(-4,-59);ctx.quadraticCurveTo(-22,-57,-34,-48+Math.sin(time*3.2)*5);ctx.stroke();
  // torso shadow under mask
  ellipse(1,-48,13,17,"rgba(4,18,24,.88)");
  // arm + silver nail
  let handX=15,handY=-38,nailA=.55;
  if(slash>0){
    const t=1-slash/.18;
    if(slashDir==="up"){handX=8;handY=-62;nailA=-1.9+t*1.5;}
    else if(slashDir==="down"){handX=9;handY=-24;nailA=1.15-t*.7;}
    else{handX=19;handY=-42;nailA=-1.25+t*2.35;}
  }else if(focus>0){handX=13;handY=-34;nailA=.9;}
  else if(air){handX=16;handY=-44;nailA=-.25;}
  ctx.strokeStyle="#0d2b35";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(7,-48);ctx.lineTo(handX,handY);ctx.stroke();
  ctx.save();ctx.translate(handX,handY);ctx.rotate(nailA);
  const ng=ctx.createLinearGradient(0,0,58,0);
  ng.addColorStop(0,"#8fa9a0");ng.addColorStop(.45,"#ffffff");ng.addColorStop(1,"#cfe0da");
  ctx.fillStyle=ng;ctx.beginPath();ctx.moveTo(0,-3.4);ctx.lineTo(46,-1.6);ctx.lineTo(60,0);ctx.lineTo(46,2.2);ctx.lineTo(0,3.6);ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(70,95,90,.5)";ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle="#d8a94e";ctx.fillRect(-4,-5,5,10);
  ctx.restore();
  // slash arc
  if(slash>0){
    const t=1-slash/.18,reach=opts.reach||72;
    ctx.save();ctx.globalAlpha=.85*(1-t*.55);
    ctx.strokeStyle="#ffffff";ctx.lineWidth=7-t*3;ctx.lineCap="round";
    ctx.shadowColor="#b8ffe9";ctx.shadowBlur=16;
    ctx.beginPath();
    if(slashDir==="up")ctx.arc(2,-58,reach*.72,-2.5+t*1.7,-1.15+t*1.7);
    else if(slashDir==="down")ctx.arc(2,-8,reach*.72,.35+t*.9,1.65+t*.9);
    else ctx.arc(8,-40,reach*.82,-1.45+t*2.2,-.25+t*2.2);
    ctx.stroke();
    ctx.strokeStyle="rgba(127,216,199,.65)";ctx.lineWidth=13-t*6;ctx.stroke();
    ctx.restore();
  }
  if(focus>0)glowCircle(4,-42,54,"#b8ffe9",.35+focus*.3);
  ctx.restore();
  drawMask(cx,feetY-72*s+bob,s*.92,face,{blink:opts.blink,crack:opts.crack});
}
function skinPrefix(){return save&&save.skin==="knight2"?"skin":save&&save.skin==="knight1"?"":"red";}
function playerAnim(){
  const pre=skinPrefix();
  if(pre==="red"){
    if(player.dead)return["redDeath",Math.min(7,player.deadT*5)];
    if(player.hurtT>0)return["redAttack",6];
    if(player.slashAnimT<.30){const f=player.slashAnimT/.30*8;return["redAttack",player.lastSlashStep===1?Math.max(0,7-f):Math.min(7,f)];}
    if(player.charging&&player.chargeT>.3)return["redSpin",time*16];
    if(player.dashTime>0)return["redSpin",time*20];
    if(player.onLadder||player.climbing)return["redBack",time*6];
    if(player.focusTime>0||(player.focusHeld>.28&&player.grounded))return["redCrouch",3];
    if(!player.grounded){
      if(player.wallDir!==0&&player.vy>60)return["redBack",1];
      return["redJump",player.vy<-70?Math.min(3,Math.abs(player.vy)/220):4+Math.min(3,player.vy/240)];
    }
    if(Math.abs(player.vx)>34)return["redRun",player.runPhase*2.2];
    return["redIdle",time*3.2];
  }
  const A=n=>pre+n[0].toUpperCase()+n.slice(1);
  if(player.dead)return[A("death"),Math.min(9,player.deadT*9)];
  if(player.hurtT>0)return[A("hit"),0];
  if(player.slashAnimT<.30){
    const anim=player.lastSlashStep===1?A("attack2"):A("attack");
    const frames=KNIGHT_ANIM[anim][1];
    return[anim,Math.min(frames-1,player.slashAnimT/.30*frames)];
  }
  if(player.dashTime>0)return[player.grounded?A("roll"):A("dash"),player.grounded?(0.19-player.dashTime)/.19*12:time*14];
  if(player.onLadder||player.climbing)return[pre==="skin"?"skinWallclimb":"wallclimb",time*9];
  if(player.focusTime>0||(player.focusHeld>.28&&player.grounded))return[A("crouch"),1];
  if(!player.grounded){
    if(player.wallDir!==0&&player.vy>60)return[A("wallslide"),time*8];
    return[player.vy<-70?A("jump"):A("fall"),time*8];
  }
  if(Math.abs(player.vx)>34)return[A("run"),player.runPhase*2.6];
  return[A("idle"),time*7];
}
function heroScale(){return skinPrefix()==="red"?1.55:2.45;} // v7.2 hero besar ala HK
function drawSlashArc(){
  if(player.slashTime<=0)return;
  const dur=player.lastSlashStep===2?.26:.20;
  const t=clamp(1-player.slashTime/dur,0,1),reach=(hasCharm("reach")?104:84)*(player.lastSlashStep===2?1.14:1);
  const step=player.lastSlashStep||0;
  const cols=["#ffffff","#b8ffe9","#ffd76a"];
  ctx.save();ctx.translate(player.x+12,player.y+44);ctx.scale(player.face,1);
  ctx.lineCap="round";ctx.shadowColor=cols[step];ctx.shadowBlur=step===2?20:14;
  const arc=(r,a0,a1,w,alpha,col)=>{
    ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
    ctx.arc(10,-46,r,a0,a1);ctx.stroke();};
  if(player.slashDir==="up"){
    arc(reach*.72,-2.5+t*1.7,-1.15+t*1.7,7-t*3,.85*(1-t*.5),cols[step]);
  }else if(player.slashDir==="down"){
    arc(reach*.72,.35+t*.9,1.65+t*.9,7-t*3,.85*(1-t*.5),cols[step]);
  }else if(step===0){        // tebas 1: horizontal atas->bawah
    arc(reach*.84,-1.55+t*2.3,-.35+t*2.3,7-t*3,.9*(1-t*.5),cols[0]);
    arc(reach*.68,-1.45+t*2.3,-.45+t*2.3,3,.45*(1-t),cols[1]);
  }else if(step===1){        // tebas 2: backhand bawah->atas
    arc(reach*.84,.75-t*2.3,1.95-t*2.3,7-t*3,.9*(1-t*.5),cols[1]);
    arc(reach*.68,.85-t*2.3,1.85-t*2.3,3,.45*(1-t),cols[0]);
  }else{                     // tebas 3: putaran penuh emas
    arc(reach*.88,-1.9+t*3.6,-.4+t*3.6,10-t*4,.95*(1-t*.45),cols[2]);
    arc(reach*.72,-1.7+t*3.6,-.6+t*3.6,5,.6*(1-t),cols[0]);
    arc(reach*.55,-1.5+t*3.6,-.8+t*3.6,3,.4*(1-t),cols[1]);
  }
  ctx.restore();
}
function drawPlayerOld71(){
  ellipse(player.x+12,player.y+46,25,6,"rgba(0,0,0,.38)");
  glowCircle(player.x+12,player.y+20,104,"#b8ffe9",.14);
  if(IMG_OK.knight){
    for(const a of afterimages)
      drawKnight(skinPrefix()==="red"?"redVanish":"dash",time*14,a.x+12,a.y+44,heroScale(),a.face,{alpha:a.life*1.4});
    const[anim,frame]=playerAnim();player.anim=anim;
    const lean=clamp(player.vx*.00022,-.09,.09)+(player.grounded?Math.sin(player.runPhase*2)*.012:clamp(player.vy*.00006,-.05,.07));
    const breathe=player.grounded&&Math.abs(player.vx)<=24?Math.sin(time*2.1)*.014:0;
    const sq=player.squash||0;
    const blink=player.invuln>0&&player.dashTime<=0&&!player.dead&&Math.floor(time*18)%2===0;
    if(player.charging&&player.chargeT>.25)glowCircle(player.x+12,player.y+22,58+player.chargeT*46,"#ffd76a",.5);
    ctx.save();ctx.translate(player.x+12,player.y+44);ctx.rotate(lean);
    ctx.scale(1+sq+breathe*.4,1-sq+breathe);ctx.translate(-(player.x+12),-(player.y+44));
    drawKnight(anim,frame,player.x+12,player.y+44,heroScale(),player.face,{alpha:blink?.45:1,white:player.hurtT>.16});
    ctx.restore();
    if(player.blink<0&&skinPrefix()==="red"){ctx.fillStyle="#160a10";ctx.fillRect(player.x+8,player.y+9,3,2);ctx.fillRect(player.x+15,player.y+9,3,2);} // kedip
    drawSlashArc();
    if(player.focusTime>0){
      ctx.strokeStyle="rgba(184,255,233,.85)";ctx.lineWidth=3;ctx.beginPath();
      ctx.arc(player.x+12,player.y+22,38,-Math.PI/2,-Math.PI/2+TAU*clamp(player.focusTime/(hasCharm("focus")?.42:.82),0,1));ctx.stroke();
      glowCircle(player.x+12,player.y+24,66,"#b8ffe9",.32);
    }
    return;
  }
  if(player.dead)return;
  for(const a of afterimages)
    drawHeroFigure(a.x+12,a.y+44,1.38,a.face,{run:a.runPhase,alpha:a.life*1.5,air:true});
  drawHeroFigure(player.x+12,player.y+44,1.38,player.face,{
    run:player.runPhase,air:!player.grounded,vx:player.vx,
    slash:player.slashTime,slashDir:player.slashDir,reach:hasCharm("reach")?78:60,
    focus:player.focusTime,hurt:player.invuln>0&&player.dashTime<=0,
    blink:player.blink<0
  });
  if(player.focusTime>0){
    ctx.strokeStyle="rgba(184,255,233,.8)";ctx.lineWidth=3;ctx.beginPath();
    ctx.arc(player.x+12,player.y+22,34,-Math.PI/2,-Math.PI/2+TAU*clamp(player.focusTime/(hasCharm("focus")?.42:.82),0,1));ctx.stroke();
  }
}
function drawWorldLabel(text,x,y){
  if(menuBackdrop)return;
  const d=Math.hypot(player.x+12-x,player.y+22-y);
  const a=clamp((d-70)/90,0,1)*.85;if(a<=0.02)return; // memudar saat hero dekat: teks tidak menutupi karakter
  if(x<cam.x+64||x>cam.x+viewW-64)return; // jangan terpotong tepi layar
  ctx.save();ctx.globalAlpha=a;ctx.font="700 10.5px Georgia";ctx.textAlign="center";
  ctx.shadowColor="#000";ctx.shadowBlur=5;ctx.fillStyle="rgba(255,240,190,.95)";
  ctx.fillText(text,x,y);ctx.restore();
}
function drawNameTag(n){
  const d=Math.hypot(player.x+12-n.x,player.y+22-(n.y-40));
  const a=clamp((d-55)/80,0,1);if(a<=0.02)return;
  if(n.x<cam.x+56||n.x>cam.x+viewW-56)return;
  ctx.save();ctx.globalAlpha=a*.92;
  ctx.font="600 10px Georgia";const w=ctx.measureText(n.name).width+14;
  ctx.fillStyle="rgba(4,14,18,.55)";pathRoundRect(n.x-w/2,n.y-132,w,16,8);ctx.fill();
  ctx.fillStyle="rgba(238,243,236,.92)";ctx.textAlign="center";ctx.fillText(n.name,n.x,n.y-121);
  ctx.restore();
}
function drawNPCOld71(n){
  ellipse(n.x,n.y+3,24,6,"rgba(0,0,0,.35)");
  if(n.kind==="viking"&&IMG_OK.knight){
    const face=n.x<player.x?1:-1;
    glowCircle(n.x,n.y-44,62,"#a8dcff",.3);
    drawKnight("vikMainIdle",time*5,n.x,n.y,1.65,face,{});
    drawNameTag(n);
    return;
  }
  if(IMG_OK.mobs){
    const face=n.x<player.x?1:-1;
    glowCircle(n.x,n.y-44,62,n.kind==="elder"?"#d9b8ff":"#b8ffb0",.30);
    if(n.kind==="pencatat")drawKnight("bossIdle",time*4+n.x,n.x,n.y,2.3,face,{tint:"rgba(8,10,20,.55)"});
    else drawMob("charIdle",time*5+n.x,n.x,n.y,n.kind==="elder"?1.15:1.28,face,{anchorY:64});
    if(n.kind==="merchant")drawForest("tiles",288,288,32,32,n.x+30,n.y-44,46,46);
    drawNameTag(n);
    return;
  }
  ctx.save();ctx.translate(n.x,n.y);ctx.scale(n.x<player.x?1:-1,1);
  if(n.kind==="elder"){
    ctx.fillStyle="#3a2c4c";ctx.beginPath();ctx.moveTo(-17,0);ctx.quadraticCurveTo(-22,-48,0,-62);ctx.quadraticCurveTo(22,-48,17,0);ctx.closePath();ctx.fill();
    ctx.strokeStyle="#c9a7ff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-17,0);ctx.quadraticCurveTo(0,-8,17,0);ctx.stroke();
    ctx.strokeStyle="#6b4f35";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(19,-4);ctx.lineTo(24,-72);ctx.stroke();
    glowCircle(24,-78,30,"#d9b8ff",.4);ellipse(24,-78,6,8,"#f2e8ff");
  }else{
    ctx.fillStyle="#274d3a";ctx.beginPath();ctx.moveTo(-15,0);ctx.quadraticCurveTo(-18,-38,0,-48);ctx.quadraticCurveTo(18,-38,15,0);ctx.closePath();ctx.fill();
    const g=ctx.createRadialGradient(-8,-66,3,0,-58,34);g.addColorStop(0,"#eaffd8");g.addColorStop(1,"#4d9a5f");
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-54,31,17,0,Math.PI,TAU);ctx.fill();
    ellipse(-11,-62,5,3,"rgba(255,255,255,.7)");ellipse(10,-58,4,3,"rgba(255,255,255,.55)");
    ctx.fillStyle="#6b4f35";ctx.fillRect(15,-30,24,22);ctx.strokeStyle="#e8c877";ctx.strokeRect(15,-30,24,22);
  }
  ctx.restore();
  drawMask(n.x,n.y-66,.58,n.x<player.x?1:-1,{blink:Math.sin(time*1.3+n.x)>.96});
  drawNameTag(n);
}
/* ---------------- Enemies (sprite aset) ---------------- */
/* Boss Canva v7.2: cutout transparan, animasi transform melayang/napas/serang */
function drawBossCanva(name,e,cx,feet,h){
  if(!IMG_OK[name])return false;
  const img=e.flash>0?(name==="mara"?maraWhite:queenWhite):IMG[name];
  const w=h*img.naturalWidth/img.naturalHeight;
  const bob=Math.sin(time*(name==="queen"?3.4:1.7)+e.x)* (name==="queen"?10:7);
  const breathe=1+Math.sin(time*2.2+e.x)*.025;
  let tilt=Math.sin(time*1.3+e.x)*.03,lunge=0,squash=1;
  if(e.state==="telegraph"){tilt+=Math.sin(time*46)*.02;squash=.96;}
  if(e.state==="charge"||e.state==="slam"){lunge=e.face*26;tilt+=e.face*.10;squash=1.05;}
  ellipse(cx,feet+6,w*.30,10,"rgba(0,0,0,.42)");
  ctx.save();ctx.translate(cx+lunge,feet+bob);ctx.rotate(tilt);
  ctx.scale(e.face*breathe,squash/breathe);
  ctx.drawImage(img,-w/2,-h,w,h);
  ctx.restore();return true;
}

/* v7.4 gambar monster sheet: animasi prosedural squash/bob/tilt per perilaku */
function drawMonsterSprite(e,white,gold){
  const m=MONSTERS[e.kind];if(!m||!IMG_OK.monsters)return false;
  const cx=e.x+e.w/2,feet=e.y+e.h,fly=MONSTER_FLY.has(e.kind),beh=m[2];
  const img=white?monstersWhite:gold?monstersGold:IMG.monsters;
  const sx=(m[0]%8)*96,sy=Math.floor(m[0]/8)*96;
  const spd=Math.abs(e.vx);
  let bob=0,tilt=0,sqx=1,sqy=1,alpha=1;
  if(fly){bob=Math.sin(e.animT*3.4)*7;tilt=Math.sin(e.animT*2.2)*.05+clamp(e.vx*.00022,-.14,.14);}
  else if(beh==="hop"){const air=!e.grounded;bob=air?0:Math.abs(Math.sin(e.animT*7))*2;
    sqy=air?1.1:.9+Math.sin(e.animT*9)*.05;sqx=2-sqy;}
  else if(beh==="slither"){bob=Math.abs(Math.sin(e.animT*11))*3;tilt=Math.sin(e.animT*11)*.07;sqx=1+Math.sin(e.animT*11)*.06;}
  else if(e.kind==="mTombstone"){bob=0;tilt=Math.sin(e.animT*1.4)*.02;}
  else{bob=spd>18?Math.abs(Math.sin(e.animT*10))*4:Math.sin(e.animT*2.4)*1.6;
    tilt=spd>18?Math.sin(e.animT*10)*.045:0;sqy=1+Math.sin(e.animT*2.4)*.018;}
  if(e.state==="telegraph"){tilt+=Math.sin(time*44)*.025;sqy*=.93;sqx*=1.06;
    glowCircle(cx,e.y+e.h/2,e.w*.95,m[10],.5);}
  if(e.state==="attack"){sqx*=1.13;sqy*=.94;tilt+=e.face*.09;}
  if(e.kind==="mGhost")alpha=.72+Math.sin(e.animT*3)*.2;
  if(!fly)ellipse(cx,feet+5,e.w*.46,7,"rgba(0,0,0,.4)");
  else ellipse(cx,feet+34,e.w*.36,6,"rgba(0,0,0,.28)");
  const dh=m[8]*(e.elite?1.16:1);
  ctx.save();ctx.globalAlpha=alpha;
  ctx.translate(cx,feet+bob);ctx.rotate(tilt);ctx.scale(e.face*sqx,sqy);
  ctx.drawImage(img,sx,sy,96,96,-dh/2,-dh,dh,dh);
  ctx.restore();return true;
}
function enemySprite(e){
  const cx=e.x+e.w/2,feet=e.y+e.h,white=e.flash>0,gold=e.elite&&!white;
  if(e.elite)glowCircle(cx,e.y+e.h/2,e.w*.85,"#ffd76a",.4);
  const speed=Math.abs(e.vx);
  if(e.monster)return drawMonsterSprite(e,white,gold);
  switch(e.kind){
    case "beetle": // Slime hijau (pack Slimes)
      return drawCreature("slimeGreen",e.animT*(speed>150?14:10),cx,feet+4,124,e.face,{white,gold});
    case "brute": // Slime oranye raksasa bertanduk akar
      return drawCreature("slimeOrange",e.animT*9,cx,feet+6,176,e.face,{white,gold});
    case "jumper": // Tanaman melompat (PlantJump)
      return drawCreature(e.grounded?"plantJump":"plantJump2",e.animT*11,cx,feet+4,106,e.face,{white,gold});
    case "archer": // Bunga biru penembak (BlueFlower)
      return drawCreature(e.state==="telegraph"?"blueFlower2":"blueFlower",e.animT*8,cx,feet+4,118,e.face,{white,gold});
    case "kamikaze": { // Slime oranye kecil berkedip sebelum meledak
      const blink=e.state==="telegraph"&&Math.floor(time*14)%2===0;
      if(e.state==="telegraph")glowCircle(cx,e.y+e.h/2,64,"#ff5a3c",.55);
      return drawCreature("slimeOrange",e.animT*16,cx,feet+4,82,e.face,{white:white||blink,gold});
    }
    case "bat": { // tanaman terbang PlantJump2
      return drawCreature("plantJump2",e.animT*13,cx,e.y+e.h+22,92,e.face,{white,gold});
    }
    case "spitter": // tanaman racun penyembur (Plant 8 Poison)
      return drawCreature(e.hideT>0?"plant7":"plantPoison",e.animT*8,cx,feet+4,96,e.face,{white,gold});
    case "shield": { // Penyihir biru penjaga (BlueWizard)
      const anim=e.state==="telegraph"||e.state==="charge"?"wizDash":speed>24?"wizWalk":"wizIdle";
      return drawCreature(anim,e.animT*10,cx,feet+2,124,e.face,{white,gold});
    }
    case "miniboss": { // Penyihir biru besar
      const anim=e.state==="telegraph"||e.state==="charge"||e.state==="slam"?"wizDash":speed>24?"wizWalk":"wizIdle";
      glowCircle(cx,e.y+e.h/2,90,"#7fc7e8",.35);
      return drawCreature(anim,e.animT*9,cx,feet+2,238,e.face,{white,gold});
    }
    case "shade": {
      const anim=speed>60?"bossRun":"bossIdle";
      const ok=drawKnight(anim,e.animT*10,cx,feet,2.1,e.face,{dark:true,alpha:.94,white});
      ellipse(cx+e.face*7,feet-64,3,4.4,"#ffffff");ellipse(cx+e.face*17,feet-64,3,4.4,"#ffffff");
      return ok;
    }
    case "viking": { // Penyihir biru musuh
      const anim=e.state==="telegraph"||e.state==="charge"?"wizDash":speed>24?"wizWalk":"wizIdle";
      return drawCreature(anim,e.animT*10,cx,feet+2,132,e.face,{white,gold});
    }
    case "queen": {
      const near=e.state==="telegraph"||e.state==="charge";
      glowCircle(cx,e.y+e.h/2,120,"#ffd76a",.42);
      if(IMG_OK.queen)return drawBossCanva("queen",e,cx,e.y+e.h+96,310);
      const ok=drawMob(near?"beeAttack":"beeFly",e.animT*15,cx,e.y+e.h/2+42,3.45,-e.face,{white,gold:!white,anchorY:32});
      // mahkota ratu
      ctx.save();ctx.translate(cx,e.y-8+Math.sin(time*3)*4);
      ctx.fillStyle="#ffd76a";ctx.beginPath();
      ctx.moveTo(-24,10);ctx.lineTo(-24,-10);ctx.lineTo(-12,2);ctx.lineTo(0,-16);ctx.lineTo(12,2);ctx.lineTo(24,-10);ctx.lineTo(24,10);ctx.closePath();ctx.fill();
      ctx.strokeStyle="#a86e00";ctx.lineWidth=2;ctx.stroke();ctx.restore();
      return ok;
    }
    case "boss": {
      if(e.mara){
        glowCircle(cx,e.y+e.h/2,150,"#ff3b26",e.hp<e.maxHp*.3?.5:.3);
        let ma="maraIdle",mf=e.animT*6;
        if(e.state==="telegraph"){ma="maraAttack";mf=1;}
        else if(e.state==="charge"||e.state==="slam"){ma="maraAttack";mf=e.animT*12;}
        else if(speed>24){ma="maraWalk";mf=e.animT*10;}
        if(e.flash>.05)ma="maraHurt";
        if(IMG_OK.mara)return drawBossCanva("mara",e,cx,feet+10,350);
        return drawKnight(ma,mf,cx,feet,3.6,e.face,{white});
      }
      // Penjaga Puncak: BlueWizard raksasa gelap
      let anim="wizIdle",fr=e.animT*7;
      if(e.state==="telegraph"){anim="wizDash";fr=1;}
      else if(e.state==="charge"){anim="wizDash";fr=e.animT*14;}
      else if(e.state==="slam"){anim="wizJump";fr=3;}
      else if(speed>24){anim="wizWalk";fr=e.animT*10;}
      glowCircle(cx,e.y+e.h/2,130,"#7fc7e8",.32);
      return drawCreature(anim,fr,cx,feet+2,190,e.face,{dark:!white,white});
    }
  }
  return false;
}
function drawCorpse(c){
  const cx=c.x+c.w/2,feet=c.y+c.h,alpha=clamp(1.15-c.t/c.life,0,1);
  ctx.save();ctx.globalAlpha=alpha;
  if(MONSTERS[c.kind]){const m=MONSTERS[c.kind];
    ctx.translate(cx,feet);ctx.rotate(c.face*Math.min(.5,c.t*1.4));ctx.translate(-cx,-feet);
    drawMonsterSprite({kind:c.kind,x:c.x,y:c.y+c.t*16,w:c.w,h:c.h,face:c.face,animT:c.t*4,vx:0,vy:0,grounded:true,state:"idle",elite:false},false,false);}
  else if(c.kind==="beetle"||c.kind==="brute"||c.kind==="kamikaze")
    drawCreature(c.kind==="beetle"?"slimeGreen":"slimeOrange",c.t*8,cx,feet+4,c.kind==="brute"?138:72,c.face,{});
  else if(c.kind==="jumper"||c.kind==="bat")drawCreature("plantJump",c.t*8,cx,feet+4,80,c.face,{});
  else if(c.kind==="archer")drawCreature("blueFlower",c.t*7,cx,feet+4,90,c.face,{});
  else if(c.kind==="spitter")drawCreature("plantPoison",c.t*7,cx,feet+4,94,c.face,{});
  else if(c.kind==="shield"||c.kind==="viking")drawCreature("wizJump",Math.min(7,c.t*9),cx,feet+2,98,c.face,{});
  else if(c.kind==="miniboss")drawCreature("wizJump",Math.min(7,c.t*9),cx,feet+2,148,c.face,{});
  else if(c.kind==="bat")drawMob("beeHit",Math.min(3,c.t*9),cx,c.y+c.h/2+19,1.22,-c.face,{anchorY:32});
  else if(c.kind==="spitter")drawMob("snailDead",Math.min(7,c.t*10),cx,feet+2,1.78,-c.face,{});
  else if(c.kind==="shield"||c.kind==="miniboss")drawMob("charDead",Math.min(9,c.t*11),cx,feet,c.kind==="miniboss"?2.1:1.38,c.face,{anchorY:48});
  else if(c.kind==="boss")drawKnight(c.mara?"maraDeath":"bossDeath",Math.min(c.mara?6:9,c.t*8),cx,feet,c.mara?2.9:2.5,c.face,c.mara?{}:{dark:true});
  else if(c.kind==="viking")drawKnight("vikEnemyHurt",Math.min(1,c.t*6),cx,feet,1.7,c.face,{});
  else if(c.kind==="queen")drawMob("beeHit",Math.min(3,c.t*7),cx,c.y+c.h/2+42,3.45,-c.face,{gold:true,anchorY:32});
  else if(c.kind==="shade")drawKnight("bossDeath",Math.min(9,c.t*10),cx,feet,1.62,c.face,{dark:true,alpha:.8});
  ctx.restore();
}
function drawEnemy(e){
  if(e.dead)return;
  if(assetsReady()&&enemySprite(e)){
    const cx=e.x+e.w/2;
    // telegraph yang adil tetap digambar
    if(e.state==="telegraph"){
      ctx.save();ctx.strokeStyle="rgba(255,90,80,.8)";ctx.lineWidth=3;ctx.setLineDash([9,7]);
      if(e.kind==="boss"&&e.pattern===0){ctx.beginPath();ctx.moveTo(cx+e.face*48,e.y+62);ctx.lineTo(cx+e.face*340,e.y+62);ctx.stroke();}
      else if(e.kind==="shield"){ctx.beginPath();ctx.moveTo(cx+e.face*40,e.y+40);ctx.lineTo(cx+e.face*200,e.y+40);ctx.stroke();}
      else if(e.kind==="queen"&&e.pattern===0){ctx.beginPath();ctx.moveTo(cx+e.face*70,e.y+62);ctx.lineTo(cx+e.face*380,e.y+62);ctx.stroke();}
      else if(e.kind==="viking"){ctx.beginPath();ctx.moveTo(cx+e.face*40,e.y+40);ctx.lineTo(cx+e.face*210,e.y+40);ctx.stroke();}
      else if(e.monster){const m=MONSTERS[e.kind];
        if(m[2]==="charge"||m[2]==="dash"||m[2]==="melee"||m[2]==="slither"){
          ctx.beginPath();ctx.moveTo(cx+e.face*36,e.y+e.h/2);ctx.lineTo(cx+e.face*(m[2]==="melee"?130:300),e.y+e.h/2);ctx.stroke();}
        else if(m[2]==="slam"){ctx.beginPath();ctx.ellipse(cx,e.y+e.h+2,96,14,0,0,TAU);ctx.stroke();}
        else{ctx.beginPath();ctx.arc(cx,e.y+e.h/2,e.w*.8+Math.sin(time*18)*4,0,TAU);ctx.stroke();}}
      else if(e.kind==="brute"||e.kind==="miniboss"||(e.kind==="boss"&&e.pattern===2)){
        ctx.beginPath();ctx.ellipse(cx,e.y+e.h+2,e.kind==="boss"?118:92,14,0,0,TAU);ctx.stroke();}
      ctx.restore();
    }
    if(e.hp<e.maxHp&&e.kind!=="boss"&&e.kind!=="miniboss"&&e.kind!=="queen"){
      ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(cx-24,e.y-16,48,5);
      ctx.fillStyle=e.elite?"#ffd76a":"#b8ffe9";ctx.fillRect(cx-23,e.y-15,46*clamp(e.hp/e.maxHp,0,1),3);
    }
    if(e.elite){ctx.fillStyle="#ffd76a";ctx.font="700 11px Georgia";ctx.textAlign="center";
      ctx.fillText("★ ELITE",cx,e.y-22);}
    return;
  }
  drawEnemyOld(e);
}
function drawEnemyOld(e){
  if(e.dead)return;
  const cx=e.x+e.w/2,cy=e.y+e.h/2;
  ellipse(cx,e.y+e.h+3,e.w*.42,6,"rgba(0,0,0,.36)");
  ctx.save();ctx.translate(cx,e.y+e.h);ctx.scale(e.face,1);
  if(e.flash>0){ctx.shadowColor="#ffffff";ctx.shadowBlur=18;}
  const flash=e.flash>0;
  if(e.kind==="beetle"){
    const leg=Math.sin(e.t*16)*6;
    ctx.strokeStyle="#101c22";ctx.lineWidth=4;ctx.lineCap="round";
    for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-12+i*12,-14);ctx.lineTo(-18+i*14+(i%2?leg:-leg),0);ctx.stroke();}
    const g=ctx.createRadialGradient(-8,-38,4,0,-24,38);g.addColorStop(0,flash?"#fff":"#4d6b73");g.addColorStop(1,flash?"#fff":"#16262e");
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-24,27,19,0,0,TAU);ctx.fill();
    ctx.strokeStyle="rgba(159,232,216,.5)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-24,-30);ctx.quadraticCurveTo(0,-44,24,-30);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,-43);ctx.lineTo(0,-8);ctx.stroke();
    ctx.fillStyle="#f4f8f3";ctx.beginPath();ctx.ellipse(24,-30,11,13,0,0,TAU);ctx.fill();
    ellipse(27,-32,2.6,4,"#050b10");
    ctx.strokeStyle="#dfe9e4";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(31,-22);ctx.lineTo(42,-14);ctx.stroke();
  }else if(e.kind==="bat"){
    const flap=Math.sin(e.t*18)*.65;
    ctx.fillStyle=flash?"#fff":"#2c2440";
    for(const dir of[-1,1]){ctx.save();ctx.translate(dir*8,-24);ctx.rotate(dir*flap);
      ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(dir*34,-24,dir*46,-4);ctx.quadraticCurveTo(dir*30,2,dir*24,12);ctx.quadraticCurveTo(dir*12,4,0,8);ctx.closePath();ctx.fill();ctx.restore();}
    const g=ctx.createRadialGradient(-4,-34,3,0,-24,26);g.addColorStop(0,flash?"#fff":"#5a4a7d");g.addColorStop(1,flash?"#fff":"#211a33");
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-24,17,20,0,0,TAU);ctx.fill();
    ctx.fillStyle="#f4f8f3";ctx.beginPath();ctx.ellipse(7,-34,10,12,0,0,TAU);ctx.fill();
    ellipse(10,-36,2.4,3.8,"#050b10");
    ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(3,-24);ctx.lineTo(6,-17);ctx.lineTo(9,-24);ctx.closePath();ctx.fill();
  }else if(e.kind==="spitter"){
    ctx.fillStyle=flash?"#fff":"#274d3a";ctx.beginPath();ctx.moveTo(-15,0);ctx.quadraticCurveTo(-19,-42,0,-50);ctx.quadraticCurveTo(19,-42,15,0);ctx.closePath();ctx.fill();
    const pulse=e.state==="telegraph"?1+Math.sin(time*30)*.12:1;
    const g=ctx.createRadialGradient(-10,-68,4,0,-58,38);g.addColorStop(0,flash?"#fff":"#eaffd8");g.addColorStop(.6,flash?"#fff":"#7fc95f");g.addColorStop(1,flash?"#fff":"#2e7d4f");
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-56,32*pulse,19*pulse,0,Math.PI,TAU);ctx.fill();
    ellipse(-13,-66,6,4,"rgba(255,255,255,.7)");ellipse(12,-61,4,3,"rgba(255,255,255,.55)");
    ellipse(8,-38,4,6,"#050b10");
    if(e.state==="telegraph")glowCircle(20,-42,30,"#b8ffb0",.55);
  }else if(e.kind==="shield"){
    const step=Math.sin(e.t*8)*5;
    ctx.strokeStyle="#101c22";ctx.lineWidth=6;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(-6,-24);ctx.lineTo(-8+step,0);ctx.stroke();
    ctx.beginPath();ctx.moveTo(7,-24);ctx.lineTo(9-step,0);ctx.stroke();
    ctx.fillStyle=flash?"#fff":"#31444b";ctx.beginPath();ctx.moveTo(-17,0);ctx.quadraticCurveTo(-22,-58,0,-68);ctx.quadraticCurveTo(22,-58,17,0);ctx.closePath();ctx.fill();
    const sg=ctx.createLinearGradient(8,-66,38,-10);sg.addColorStop(0,flash?"#fff":"#9fb6ad");sg.addColorStop(.5,flash?"#fff":"#e8f0ea");sg.addColorStop(1,flash?"#fff":"#637b73");
    ctx.fillStyle=sg;ctx.beginPath();ctx.moveTo(14,-68);ctx.lineTo(38,-58);ctx.lineTo(35,-12);ctx.quadraticCurveTo(24,2,14,-8);ctx.closePath();ctx.fill();
    ctx.strokeStyle="#d8a94e";ctx.lineWidth=2.5;ctx.stroke();
    ellipse(25,-40,5,7,"#d8a94e");
    if(e.state==="telegraph"){ctx.strokeStyle="rgba(255,90,80,.75)";ctx.lineWidth=3;ctx.setLineDash([8,7]);
      ctx.beginPath();ctx.moveTo(40,-34);ctx.lineTo(190,-34);ctx.stroke();ctx.setLineDash([]);}
  }else if(e.kind==="brute"||e.kind==="miniboss"){
    const s=e.kind==="miniboss"?1.28:1;ctx.scale(s,s);
    const stomp=Math.sin(e.t*5)*3;
    ctx.strokeStyle="#101c22";ctx.lineWidth=10;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(-16,-34);ctx.lineTo(-20+stomp,0);ctx.stroke();
    ctx.beginPath();ctx.moveTo(17,-34);ctx.lineTo(21-stomp,0);ctx.stroke();
    const g=ctx.createLinearGradient(0,-104,0,0);g.addColorStop(0,flash?"#fff":"#4d5f66");g.addColorStop(1,flash?"#fff":"#1a2a31");
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-34,0);ctx.quadraticCurveTo(-44,-76,-18,-96);ctx.quadraticCurveTo(0,-108,22,-96);ctx.quadraticCurveTo(44,-74,34,0);ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(159,232,216,.4)";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-28,-70);ctx.lineTo(-8,-52);ctx.lineTo(-18,-30);ctx.stroke();
    ctx.beginPath();ctx.moveTo(24,-78);ctx.lineTo(10,-58);ctx.lineTo(22,-38);ctx.stroke();
    // huge fists
    const raise=e.state==="telegraph"?-34:0;
    ellipse(38,-42+raise,17,20,flash?"#fff":"#31444b");ellipse(-38,-38,15,18,flash?"#fff":"#26383f");
    if(e.state==="telegraph"){ctx.strokeStyle="rgba(255,90,80,.8)";ctx.lineWidth=3;ctx.setLineDash([9,7]);
      ctx.beginPath();ctx.ellipse(28,2,86,13,0,0,TAU);ctx.stroke();ctx.setLineDash([]);}
  }else if(e.kind==="shade"){
    const sway=Math.sin(e.t*4)*4;
    ctx.fillStyle=flash?"#33424b":"#070d12";ctx.beginPath();
    ctx.moveTo(-16,0);ctx.quadraticCurveTo(-24+sway,-38,-8,-56);ctx.quadraticCurveTo(8,-66,18,-50);
    ctx.quadraticCurveTo(24,-24,14,0);ctx.quadraticCurveTo(4,-8,-4,0);ctx.quadraticCurveTo(-10,-7,-16,0);ctx.closePath();ctx.fill();
    ellipse(5,-46,3.4,5.4,"#ffffff");ellipse(15,-46,3.4,5.4,"#ffffff");
    ctx.strokeStyle="#070d12";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(12,-34);ctx.lineTo(34,-24+sway);ctx.stroke();
  }else if(e.kind==="boss"){
    const sway=Math.sin(e.t*2.6)*4;
    ctx.fillStyle=flash?"#fff":"#241a3d";ctx.beginPath();
    ctx.moveTo(-42,0);ctx.quadraticCurveTo(-58+sway,-72,-24,-112);ctx.quadraticCurveTo(0,-128,28,-112);
    ctx.quadraticCurveTo(58,-70,42,0);ctx.quadraticCurveTo(18,-14,0,-2);ctx.quadraticCurveTo(-20,-15,-42,0);ctx.closePath();ctx.fill();
    ctx.strokeStyle="#c9a7ff";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-42,0);ctx.quadraticCurveTo(-18,-14,0,-2);ctx.quadraticCurveTo(20,-14,42,0);ctx.stroke();
    // long nail
    const raise=e.state==="telegraph"?-.9:.35;
    ctx.save();ctx.translate(34,-76);ctx.rotate(raise);
    const ng=ctx.createLinearGradient(0,0,92,0);ng.addColorStop(0,"#8fa9a0");ng.addColorStop(.5,"#fff");ng.addColorStop(1,"#c9a7ff");
    ctx.fillStyle=ng;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(76,-2);ctx.lineTo(96,0);ctx.lineTo(76,3);ctx.lineTo(0,5);ctx.closePath();ctx.fill();ctx.restore();
    if(e.state==="telegraph"&&e.pattern===0){ctx.strokeStyle="rgba(255,90,80,.8)";ctx.lineWidth=4;ctx.setLineDash([12,9]);
      ctx.beginPath();ctx.moveTo(48,-62);ctx.lineTo(330,-62);ctx.stroke();ctx.setLineDash([]);}
    if(e.state==="telegraph"&&e.pattern===2){ctx.strokeStyle="rgba(255,90,80,.8)";ctx.lineWidth=3;ctx.setLineDash([9,7]);
      ctx.beginPath();ctx.ellipse(0,2,118,15,0,0,TAU);ctx.stroke();ctx.setLineDash([]);}
  }
  ctx.restore();
  if(e.kind==="shield"||e.kind==="brute"||e.kind==="miniboss"||e.kind==="boss")
    drawMask(cx,e.y+(e.kind==="boss"?24:e.kind==="miniboss"?18:22),e.kind==="boss"?1.18:e.kind==="miniboss"?1:.72,e.face,{crack:e.kind==="boss"?1:0,blink:Math.sin(e.t*1.7)>.97});
  if(e.hp<e.maxHp&&e.kind!=="boss"&&e.kind!=="miniboss"){
    ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(cx-24,e.y-16,48,5);
    ctx.fillStyle="#b8ffe9";ctx.fillRect(cx-23,e.y-15,46*clamp(e.hp/e.maxHp,0,1),3);
  }
}

/* ---------------- Render ---------------- */
function drawWorld(){
  drawBackground();
  ctx.save();
  const shx=shake?rand(-shake,shake):0,shy=shake?rand(-shake,shake)*.6:0;
  ctx.translate(-cam.x+shx,-cam.y+shy);
  drawTreesBack();
  drawDecor();
  for(const s of solids)if(s.x+s.w>cam.x-80&&s.x<cam.x+viewW+80)drawPlatform(s);
  for(const m of movingPlatforms)drawPlatform(m);
  drawPropsDecor();
  spikes.forEach(drawSpikes);springs.forEach(drawSpring);drawHazards();
  benches.forEach(drawBench);tablets.forEach(drawTablet);altars.forEach(drawAltar);
  drawV5Decor();drawStoryDecor();
  geoRocks.forEach(drawGeoRock);pickups.forEach(drawPickup);drawLever();
  if(!secretWall.broken){
    if(IMG_OK.forest){
      ctx.save();ctx.beginPath();ctx.rect(secretWall.x,secretWall.y,secretWall.w,secretWall.h);ctx.clip();
      for(let y=secretWall.y;y<secretWall.y+secretWall.h;y+=48)
        drawForest("tiles",176,192,64,64,secretWall.x-10,y,64,64);
      ctx.fillStyle="rgba(84,56,150,.30)";ctx.fillRect(secretWall.x,secretWall.y,secretWall.w,secretWall.h);
      ctx.restore();
    }else{ctx.fillStyle="#3a3157";ctx.fillRect(secretWall.x,secretWall.y,secretWall.w,secretWall.h);}
    ctx.strokeStyle=secretWall.hp<3?"rgba(255,255,255,.85)":"rgba(201,167,255,.45)";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(secretWall.x+8,secretWall.y+12);ctx.lineTo(secretWall.x+26,secretWall.y+48);ctx.lineTo(secretWall.x+14,secretWall.y+82);ctx.stroke();
    for(let y=secretWall.y+18;y<secretWall.y+secretWall.h;y+=28)ellipse(secretWall.x+22,y,3,3,"#d9b8ff");
  }
  drawGate(cityGate);drawGate(miniGateL);drawGate(miniGateR);drawGate(bossGate,"#7d68b8");drawGate(queenGateL,"#c47f12");drawGate(queenGateR,"#c47f12");
  if(!menuBackdrop)npcs.forEach(drawNPC);
  // geo drops
  for(const g of geoDrops){
    glowCircle(g.x,g.y,20,"#ffe2a0",.32);
    if(IMG_OK.forest&&drawVik("coins",g.x-13,g.y-9,26,17))continue;
    ctx.save();ctx.translate(g.x,g.y);ctx.rotate(Math.sin(g.t*5)*.4);
    ctx.fillStyle="#ffe2a0";ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(6,0);ctx.lineTo(0,8);ctx.lineTo(-6,0);ctx.closePath();ctx.fill();ctx.restore();
  }
  corpses.forEach(drawCorpse);
  if(!menuBackdrop){enemies.slice().sort((a,b)=>(a.y+a.h)-(b.y+b.h)).forEach(drawEnemy);drawPlayer();}
  for(const p of projectiles){
    glowCircle(p.x,p.y,58,"#b8ffe9",.55);ellipse(p.x,p.y,p.r,p.r*.72,"#ffffff");
    ellipse(p.x,p.y,p.r*.55,p.r*.4,"#9fe8d8");
  }
  for(const s of enemyShots){
    const col=s.fx?(SHOT_FX[s.fx]||"#d8ffb0"):s.kind==="shock"?"#d9b8ff":"#b8ffb0";
    glowCircle(s.x,s.y,s.kind==="shock"||s.fx==="shock"?54:36,col,.5);
    ellipse(s.x,s.y,s.r,s.r*.75,s.fx==="bullet"?"#fff3c9":col);
    if(s.fx==="arrow"||s.fx==="web"){ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2.5;
      ctx.beginPath();ctx.moveTo(s.x-s.vx*.045,s.y-s.vy*.045);ctx.lineTo(s.x,s.y);ctx.stroke();ctx.restore();}
  }
  for(const p of particles){
    ctx.save();ctx.globalAlpha=clamp(p.life/p.maxLife,0,1);
    if(p.rain){ctx.strokeStyle=p.color;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-5,p.y+18);ctx.stroke();}
    else ellipse(p.x,p.y,p.size,p.size,p.color);
    ctx.restore();
  }
  ctx.font="700 15px Georgia";ctx.textAlign="center";
  for(const f of floaters){ctx.save();ctx.globalAlpha=clamp(f.life,0,1);ctx.fillStyle=f.color;
    ctx.shadowColor="#000";ctx.shadowBlur=6;ctx.fillText(f.text,f.x,f.y);ctx.restore();}
  // foreground silhouettes (grafik Tinggi saja)
  if(gfx()==="high"){ctx.fillStyle="rgba(3,10,14,.72)";
  const fgStart=Math.floor(cam.x/340)*340;
  for(let x=fgStart;x<cam.x+viewW+340;x+=340){
    const h=54+hash(x*.21)*90;
    ctx.beginPath();ctx.moveTo(x,cam.y+viewH+20);ctx.quadraticCurveTo(x+90,cam.y+viewH-h,x+190,cam.y+viewH+20);ctx.closePath();ctx.fill();
  }}
  ctx.restore();
  // vignette (mati di grafik Rendah)
  if(gfx()!=="low"){
  const vg=ctx.createRadialGradient(viewW/2,viewH/2,Math.min(viewW,viewH)*.34,viewW/2,viewH/2,Math.max(viewW,viewH)*.78);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.52)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,viewW,viewH);}
  if(player.hp===1&&state==="play"){ctx.fillStyle=`rgba(120,10,20,${.08+Math.sin(time*5)*.035})`;ctx.fillRect(0,0,viewW,viewH);}
}
function drawHoodIcon(x,y,filled){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle=filled?"#a51f2d":"rgba(120,90,95,.30)";
  ctx.beginPath();ctx.moveTo(0,-11);ctx.quadraticCurveTo(10,-11,10,2);ctx.quadraticCurveTo(10,10,5,13);
  ctx.lineTo(-5,13);ctx.quadraticCurveTo(-10,10,-10,2);ctx.quadraticCurveTo(-10,-11,0,-11);ctx.closePath();ctx.fill();
  ctx.fillStyle=filled?"#160a10":"rgba(20,16,18,.35)";
  ctx.beginPath();ctx.ellipse(0,1,5.6,6.6,0,0,TAU);ctx.fill();
  if(filled){ellipse(-2.2,0,1.15,1.9,"#fff");ellipse(2.2,0,1.15,1.9,"#fff");}
  ctx.restore();
}
function truncText(txt,maxW){if(ctx.measureText(txt).width<=maxW)return txt;while(txt.length>4&&ctx.measureText(txt+"…").width>maxW)txt=txt.slice(0,-1);return txt+"…";}
function wrapLines(txt,maxW){
  const words=txt.split(" "),lines=[];let cur="";
  const hardBreak=(w)=>{
    let chunk="";
    for(const ch of w){
      const test=chunk+ch;
      if(chunk&&ctx.measureText(test).width>maxW){lines.push(chunk);chunk=ch;}
      else chunk=test;
    }
    return chunk;
  };
  for(const w of words){
    if(ctx.measureText(w).width>maxW){
      if(cur){lines.push(cur);cur="";}
      cur=hardBreak(w);
      continue;
    }
    const test=cur?cur+" "+w:w;
    if(ctx.measureText(test).width<=maxW||!cur)cur=test;
    else{lines.push(cur);cur=w;}
  }
  if(cur)lines.push(cur);
  return lines;
}

let hpShown=null,hpFlashT=0;
function simpleBar(x,y,w,h,frac,c0,c1){
  ctx.fillStyle="rgba(4,12,16,.72)";pathRoundRect(x,y,w,h,h/2);ctx.fill();
  const f=clamp(frac,0,1);
  if(f>0){const g=ctx.createLinearGradient(x,0,x+w,0);
    g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;
    pathRoundRect(x+1,y+1,Math.max(h-2,(w-2)*f),h-2,(h-2)/2);ctx.fill();}
  ctx.strokeStyle="rgba(255,255,255,.28)";ctx.lineWidth=1;
  pathRoundRect(x,y,w,h,h/2);ctx.stroke();
}
function drawHUD(dt=1/60){
  if(state==="menu")return;
  const portrait=viewW<viewH;
  if(hpShown===null)hpShown=player.hp;
  if(player.hp<hpShown-.01)hpFlashT=.35;
  hpShown+=(player.hp-hpShown)*(1-Math.exp(-dt*10));if(Math.abs(player.hp-hpShown)<.02)hpShown=player.hp;
  if(hpFlashT>0)hpFlashT-=dt;
  /* v7.3 bar nyawa SIMPLE: ikon topeng kecil + bar tipis, tanpa bingkai ribet */
  const hx=14,hy=14,barW=portrait?132:152;
  ctx.fillStyle="rgba(4,14,18,.52)";pathRoundRect(hx-6,hy-6,barW+52,52,14);ctx.fill();
  for(let i=0;i<player.maxHp;i++){
    const mx=hx+7+i*17,my=hy+8,alive=i<player.hp;
    ctx.save();ctx.translate(mx,my);
    ctx.fillStyle=alive?(hpFlashT>0?"#ffffff":"#f4f7f2"):"rgba(120,140,135,.35)";
    ctx.beginPath();ctx.ellipse(0,0,6.5,8,0,0,TAU);ctx.fill();
    ctx.fillStyle="#0a1418";
    ctx.beginPath();ctx.ellipse(-2.4,-1,1.5,2.6,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(2.4,-1,1.5,2.6,0,0,TAU);ctx.fill();
    ctx.restore();
  }
  ctx.font="800 11px Georgia";ctx.textAlign="left";ctx.fillStyle="#fff";
  ctx.shadowColor="#000";ctx.shadowBlur=3;
  ctx.fillText(player.hp+"/"+player.maxHp,hx+player.maxHp*17+4,hy+12);ctx.shadowBlur=0;
  simpleBar(hx,hy+20,barW,7,hpShown/player.maxHp,
    hpFlashT>0?"#ffffff":"#c1273a",hpFlashT>0?"#ffd9d9":"#ff7a5c");
  simpleBar(hx,hy+31,barW,6,player.soul/99,"#2e5f86","#9fd8ff");
  if(player.soul>=33){ctx.strokeStyle="rgba(255,226,160,.95)";ctx.lineWidth=1.4;
    pathRoundRect(hx-1.5,hy+29.5,barW+3,9,5);ctx.stroke();}
  ctx.font="700 12px Georgia";ctx.textAlign="left";ctx.shadowColor="#000";ctx.shadowBlur=4;
  ctx.fillStyle="#ffe2a0";
  ctx.fillText("◆ "+player.geo+"   ✦ "+(save?fragCount():0)+"/7   🍯 "+(save?save.honey:0)+"   ❀ "+(save?save.spora.length:0)+"/20",hx,hy+62);
  ctx.shadowBlur=0;
  if(player.comboHits>=3){
    ctx.fillStyle=player.comboHits>=10?"#ffd76a":"#ffffff";ctx.font="800 16px Georgia";ctx.textAlign="left";
    ctx.shadowColor="#000";ctx.shadowBlur=6;ctx.fillText(player.comboHits+" COMBO",14,118);ctx.shadowBlur=0;
    simpleBar(14,124,84,4,player.comboTimer/2.6,"#c9963e","#ffd76a");
  }
  // objektif simple: pil gelap tipis, teks penuh tanpa elipsis
  const obj=rush.active?("PANTHEON "+fmtTime(rush.timer)):objectiveText();
  const ow=portrait?viewW-24:Math.min(viewW-330,540);
  let objLines=null;
  for(const fs of[12.5,11.5,10.5,9.5]){
    ctx.font="600 "+fs+"px Georgia";
    objLines=wrapLines(obj,ow-32);
    if(objLines.length<=3)break;
  }
  const oh=objLines.length*15+12;
  const ox=portrait?(viewW-ow)/2:226+(viewW-226-ow)/2,oy=portrait?92:14;
  ctx.fillStyle="rgba(4,14,18,.58)";pathRoundRect(ox,oy,ow,oh,12);ctx.fill();
  ctx.strokeStyle="rgba(255,215,106,.35)";ctx.lineWidth=1;pathRoundRect(ox,oy,ow,oh,12);ctx.stroke();
  ctx.fillStyle="rgba(255,240,190,.96)";ctx.textAlign="center";
  objLines.forEach((ln,i)=>ctx.fillText(ln,ox+ow/2,oy+18+i*15));
  if(bossRef&&!bossRef.dead&&(bossActive||miniActive||rush.active)){
    const bw=Math.min(viewW*.78,480),bx=(viewW-bw)/2,by=oy+oh+30;
    ctx.fillStyle="#f2ead8";ctx.font="700 13px Georgia";ctx.textAlign="center";
    ctx.shadowColor="#000";ctx.shadowBlur=4;
    ctx.fillText(bossRef.name,viewW/2,by-6);ctx.shadowBlur=0;
    simpleBar(bx,by,bw,8,bossRef.hp/bossRef.maxHp,"#8f1d2c","#ff5a3c");
  }
}
function drawMenuScene(){
  menuBackdrop=true;drawWorld();menuBackdrop=false;
  // hero HD besar di tebing kiri / tengah portrait
  const portrait=viewW<viewH;
  const hx=portrait?viewW*.5:viewW*.27;
  const hy=portrait?viewH*.38:viewH*.80;
  const s=portrait?1.35:1.5;
  ellipse(hx,hy+8,58,10,"rgba(0,0,0,.45)");
  ctx.fillStyle="#16262e";ctx.beginPath();
  ctx.moveTo(hx-190,viewH+20);ctx.lineTo(hx-130,hy);ctx.quadraticCurveTo(hx,hy-24,hx+140,hy);
  ctx.lineTo(hx+205,viewH+20);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#7fc7ad";ctx.lineWidth=3;ctx.beginPath();
  ctx.moveTo(hx-130,hy);ctx.quadraticCurveTo(hx,hy-24,hx+140,hy);ctx.stroke();
  glowCircle(hx,hy-62,118,"#ffb0a0",.28);
  if(IMG_OK.mossy){
    ellipse(hx-190,hy+6,80,12,"rgba(0,0,0,.45)");
    drawMossy("bgTall",hx-255,hy+10-330,130,330,.96);
    drawMossy("hillBig",hx+120,hy+10-150,230,150,.96,true);
    if(IMG_OK.creatures){
      drawCreature("plant3",time*6,hx-120,hy+8,84,1,{});
      drawCreature("blueFlower",time*6,hx+150,hy+8,72,-1,{});
      drawCreature("slimeGreen",time*8,hx+215,hy+8,58,-1,{});
    }
  }
  const menuSkin=save?save.skin:"ara";
  const menuAnim=menuSkin==="red"?"redIdle":menuSkin==="knight2"?"skinIdle":"idle";
  const menuScale=menuSkin==="red"?(portrait?1.35:1.5):(portrait?1.8:2.0);
  if(menuSkin==="ara"&&IMG_OK.hero)drawHeroNew("idle",time*5,hx,hy,portrait?118:132,1,{});
  else if(!drawKnight(menuAnim,time*(menuSkin==="red"?3.2:7),hx,hy,menuScale,1,{}))
    drawHeroFigure(hx,hy,s,1,{run:0,blink:Math.sin(time*1.1)>.96,vx:0});
  // floating soul motes around hero
  for(let i=0;i<18;i++){
    const a=time*.35+i*2.4,r=52+hash(i)*86;
    ellipse(hx+Math.cos(a)*r,hy-74+Math.sin(a*1.3)*48,2.4,2.4,"rgba(184,255,233,.75)");
  }
}
function render(dt=1/60){
  const st=document.getElementById("stage");st.classList.toggle("inMenu",state==="menu");
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.imageSmoothingEnabled=false;
  ctx.save();ctx.scale(scale,scale);
  if(state==="menu")drawMenuScene();
  else{drawWorld();drawHUD(dt);drawStoryDialog();}
  ctx.restore();
}
let acc=0,frameMsAvg=16,adaptT=0;
function frame(ts){
  requestAnimationFrame(frame);
  if(!lastTs)lastTs=ts;
  const rawMs=ts-lastTs;
  let dt=Math.min(.05,rawMs/1000);lastTs=ts;
  // DPR adaptif: turunkan resolusi render bila frame berat (HP kentang/headless)
  if(rawMs>0&&rawMs<250){frameMsAvg=frameMsAvg*.95+rawMs*.05;adaptT+=dt;
    if(adaptT>2.5){adaptT=0;
      if(frameMsAvg>26&&DPR>1){DPR=Math.max(1,DPR-.25);canvas.width=Math.round(VW*DPR);canvas.height=Math.round(VH*DPR);}}}
  const nextDPR=targetDPR();
  if(nextDPR>DPR&&frameMsAvg<21){DPR=Math.min(nextDPR,DPR+.25);canvas.width=Math.round(VW*DPR);canvas.height=Math.round(VH*DPR);}
  else if(nextDPR<DPR&&DPR>1){DPR=Math.max(nextDPR,1);canvas.width=Math.round(VW*DPR);canvas.height=Math.round(VH*DPR);}
  if(hitstop>0){hitstop-=dt;dt*=.12;}
  if(slowmo>0){slowmo-=dt;dt*=.38;}
  if(state!=="panel"&&state!=="pause")update(dt);
  else{time+=dt*.25;if(areaTitleTimer>0){areaTitleTimer-=dt;if(areaTitleTimer<=0)$("areaTitle").classList.remove("show");}}
  render(dt);
}
save=loadSave()||defaultSave();applySettings();
player.geo=save.geo||0;player.maxHp=maxHpCalc();player.hp=player.maxHp;
secretWall.broken=!!save.secretWall;lever.on=!!save.lever;cityGate.open=!!save.lever;
resetEnemies();refreshMenu();updateDashButton();
loadAssets();
requestAnimationFrame(frame);

/* Hook tes (juga berguna untuk debugging) */
window.GEBUKARA={
  get state(){return state;},player,save:()=>save,enemies:()=>enemies,boss:()=>bossRef,
  startNew:()=>startGame(true),continueGame:()=>startGame(false),
  teleport:(x,y)=>{player.x=x;player.y=y;player.vx=player.vy=0;player.grounded=false;snapCamera();},
  give:(ability)=>{save.abilities[ability]=true;persist();updateDashButton();},
  setSoul:v=>player.soul=clamp(v,0,99),setHp:v=>player.hp=v,setGeo:v=>{player.geo=v;persist();},
  hurt:()=>{player.invuln=0;return hurtPlayer(1,player.x-10);},
  killPlayer:()=>{player.hp=1;player.invuln=0;hurtPlayer(1,player.x-10);},
  damageBoss:(n=999)=>{if(bossRef)damageEnemy(bossRef,n);},
  interact:()=>{const i=nearestInteract();if(i)i.fn();return !!i;},
  area:()=>AREAS[areaAt(player.x)].name,version:"7.5.0",
  settings:()=>settings,setSettings:v=>{settings={...settings,...v};saveSettings();player.maxHp=maxHpCalc();player.hp=Math.min(player.hp,player.maxHp);},
  rush:()=>rush,startRush:startBossRush,objective:objectiveText,
  story:()=>JSON.parse(JSON.stringify(story())),fragCount:()=>fragCount(),task:()=>currentTask(),
  dialog:()=>dlg?{who:dlg.lines[dlg.i].who,text:dlg.lines[dlg.i].text,choice:dlg.choice?dlg.choice.options:null}:null,
  dlgAdvance:()=>dlgAdvance(),dlgChoose:i=>dlgChoose(i),intro:()=>storyIntro(),
  grantFrag:n=>grantFrag(n),finalChoice:()=>finalChoice(),ending:k=>ending(k),
  setStory:o=>{Object.assign(story(),o);persist();},
  setSkin:id=>{save.skin=id;if(!save.skinsUnlocked.includes(id))save.skinsUnlocked.push(id);persist();},
  giveHoney:n=>{save.honey+=n;persist();},combo:()=>player.comboHits,
  charge:()=>player.chargeT,ladder:()=>player.onLadder,climbing:()=>player.climbing,
  assetsReady,assetsLoaded:()=>assetsLoaded,assetsFailed:()=>assetsFailed,
  playerAnim:()=>player.anim,corpses:()=>corpses,comboStep:()=>player.lastSlashStep,
  slash:()=>doSlash(),layout:()=>settings.btnLayout,openLayout:()=>openLayoutEditor("play"),
  layoutEditing:()=>layoutEditing,
  spawnMonster:(kind,x,y)=>{const e=makeEnemy(kind,x,y);enemies.push(e);return e;},
  monsterKinds:()=>Object.keys(MONSTERS),monsters:()=>MONSTERS
};

/* ===== v6 CERITA: 24 Jam Menuju Hidup ===== */
function story(){if(!save.story)save.story={intro:false,frags:[],choices:{},side:{},ending:"",ng:0,letter:0,seen:{},embun:[],tabletsRead:0,eliteKills:0};return save.story;}
function fragCount(){return save?story().frags.length:0;}
function currentTask(){const f=story().frags;for(let i=0;i<7;i++)if(!f.includes(i+1))return i;return 7;}
function goodScore(){return Object.values(story().choices).filter(v=>v==="baik").length;}
function egoScore(){return Object.values(story().choices).filter(v=>v==="egois").length;}
function objectiveText(){
  if(!save)return"";
  if(rush.active)return`Pantheon: boss ${rush.idx+1}/3 · ${fmtTime(rush.timer)}`;
  if(save.questMiro===1&&currentTask()>=7)return`Quest Miro: Madu Emas ${Math.min(5,save.honey)}/5 🍯`;
  return taskObj(currentTask());
}
/* --- dialog bawah layar --- */
let dlg=null,dlgHoldT=0;
function say(lines,onDone,choice){
  dlg={lines:lines.map(l=>Array.isArray(l)?{who:l[0],text:l[1]}:{who:"",text:l}),i:0,chars:0,onDone,choice:choice||null,choiceRects:[]};
  document.body.classList.add("dialog-on");
  $("prompt").classList.remove("show");$("interactBtn").classList.add("hidden");
}
function showDialog(name,lines,onDone){say(lines.map(t=>[name,t]),onDone);}
function endDlg(){const d=dlg;dlg=null;document.body.classList.remove("dialog-on");if(d&&d.onDone)d.onDone();}
function dlgAdvance(){
  if(!dlg)return;
  const line=dlg.lines[dlg.i];
  if(dlg.chars<line.text.length){dlg.chars=line.text.length;return;}
  if(dlg.i<dlg.lines.length-1){dlg.i++;dlg.chars=0;SFX.soul();return;}
  if(dlg.choice)return; // menunggu pilihan
  endDlg();
}
function dlgChoose(idx){
  if(!dlg||!dlg.choice)return;
  const c=dlg.choice;dlg=null;document.body.classList.remove("dialog-on");
  c.fn(idx);
}
document.addEventListener("pointerdown",e=>{
  if(!dlg)return;
  if(e.target.closest&&e.target.closest("#panel,#menu,#topButtons"))return;
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)*(viewW/r.width),y=(e.clientY-r.top)*(viewH/r.height);
  if(dlg.choice&&dlg.i>=dlg.lines.length-1&&dlg.chars>=dlg.lines[dlg.i].text.length){
    for(let i=0;i<dlg.choiceRects.length;i++){const b=dlg.choiceRects[i];
      if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){dlgChoose(i);return;}}
    return;
  }
  dlgAdvance();
});
window.addEventListener("keydown",e=>{
  if(dlg&&(e.code==="Space"||e.code==="KeyE"||e.code==="Enter")){e.preventDefault();dlgAdvance();}
  if(dlg&&dlg.choice&&(e.code==="Digit1"||e.code==="Digit2"))dlgChoose(e.code==="Digit1"?0:1);
});
function drawStoryDialog(){
  if(!dlg)return;
  const line=dlg.lines[dlg.i];
  const portrait=viewW<viewH;
  const bw=Math.min(viewW-24,720),bx=(viewW-bw)/2;
  const padX=26,textW=bw-padX*2;
  // wrap teks PENUH dulu (stabil, tidak melompat saat efek ketik jalan)
  ctx.font="600 16.5px Georgia";
  const rows=wrapLines(line.text,textW);
  const done=dlg.chars>=line.text.length;
  const showChoice=done&&dlg.choice&&dlg.i>=dlg.lines.length-1;
  // pilihan: bertumpuk penuh bila portrait / teks panjang, teks di-wrap di tombol
  let choiceRows=[];
  if(showChoice){
    ctx.font="700 14px Georgia";
    const stacked=portrait||dlg.choice.options.some(o=>ctx.measureText(o).width>(bw-72)/2);
    const cw=stacked?bw-padX*2:(bw-padX*2-14)/2;
    choiceRows=dlg.choice.options.map((opt,i)=>({opt,lines:wrapLines(opt,cw-28),w:cw,
      h:Math.max(40,wrapLines(opt,cw-28).length*19+18),stacked,idx:i}));
  }
  const nameH=line.who?34:10;
  const textH=rows.length*23;
  const choiceH=showChoice?(choiceRows[0].stacked
    ?choiceRows.reduce((a,c)=>a+c.h+10,6)
    :Math.max(...choiceRows.map(c=>c.h))+14):26;
  const bh=nameH+textH+choiceH+16;
  const by=viewH-bh-12;
  // bingkai Dark Ages (ornateFrame 9-slice), fallback prosedural
  ctx.fillStyle="rgba(6,16,24,.92)";pathRoundRect(bx,by,bw,bh,18);ctx.fill();
  ctx.strokeStyle="rgba(232,200,119,.45)";ctx.lineWidth=1.5;pathRoundRect(bx,by,bw,bh,18);ctx.stroke();
  let cy=by+14;
  if(line.who){
    // papan nama Dark Ages di belakang nama pembicara
    ctx.font="800 14px Georgia";
    const nw=ctx.measureText(line.who.toUpperCase()).width+34;
    ctx.fillStyle="rgba(232,200,119,.16)";pathRoundRect(bx+padX-8,cy-2,nw,27,999);ctx.fill();
    ctx.strokeStyle="rgba(232,200,119,.5)";ctx.lineWidth=1;pathRoundRect(bx+padX-8,cy-2,nw,27,999);ctx.stroke();
    ctx.fillStyle="#ffe2a0";ctx.textAlign="left";ctx.shadowColor="#000";ctx.shadowBlur=3;
    ctx.fillText(line.who.toUpperCase(),bx+padX+9,cy+16);ctx.shadowBlur=0;
    cy+=nameH;
  }
  // teks: tampilkan per baris sesuai jumlah karakter terketik (tanpa reflow)
  ctx.fillStyle="#f7f1de";ctx.font="600 16.5px Georgia";ctx.textAlign="left";
  ctx.shadowColor="#000";ctx.shadowBlur=3;
  let remain=Math.floor(dlg.chars);
  rows.forEach((r,i)=>{
    const take=Math.max(0,Math.min(r.length,remain));
    if(take>0)ctx.fillText(r.slice(0,take),bx+padX,cy+18+i*23);
    remain-=r.length+1; // +1 spasi antar baris
  });
  ctx.shadowBlur=0;
  cy+=textH+8;
  if(showChoice){
    dlg.choiceRects=[];
    ctx.font="700 14px Georgia";ctx.textAlign="center";
    let yy=cy;
    choiceRows.forEach((c,i)=>{
      const x2=c.stacked?bx+padX:bx+padX+i*(c.w+14);
      const y2=c.stacked?yy:cy;
      ctx.fillStyle=i===0?"rgba(201,150,62,.92)":"rgba(16,36,46,.92)";
      pathRoundRect(x2,y2,c.w,c.h,999);ctx.fill();
      ctx.strokeStyle=i===0?"rgba(255,233,184,.9)":"rgba(232,200,119,.5)";ctx.lineWidth=1.2;
      pathRoundRect(x2,y2,c.w,c.h,999);ctx.stroke();
      ctx.fillStyle="#ffffff";ctx.shadowColor="#000";ctx.shadowBlur=3;
      const ty=y2+c.h/2-(c.lines.length-1)*9.5+5;
      c.lines.forEach((ln,j)=>ctx.fillText(ln,x2+c.w/2,ty+j*19));
      ctx.shadowBlur=0;
      dlg.choiceRects.push({x:x2,y:y2,w:c.w,h:c.h});
      if(c.stacked)yy+=c.h+10;
    });
  }else{
    // petunjuk lanjut yang jujur: ketuk di mana saja (tombol AKSI sembunyi saat dialog)
    ctx.fillStyle="rgba(255,226,160,.95)";ctx.font="700 12.5px Georgia";ctx.textAlign="right";
    const hint=done?T("hintNext"):T("hintAll");
    ctx.fillText(hint,bx+bw-padX,by+bh-14);
    if(done){const bob=Math.sin(time*4)*2.5; // segitiga kecil berkedip di pojok
      ctx.beginPath();ctx.moveTo(bx+bw-padX+8,by+bh-20+bob);
      ctx.lineTo(bx+bw-padX+16,by+bh-20+bob);ctx.lineTo(bx+bw-padX+12,by+bh-13+bob);
      ctx.closePath();ctx.fill();}
  }
}
/* --- fragmen & ingatan --- */
const MEMORY={
 1:[["SANG PENCATAT","Fragmen pertama: Nama. Kau mengingat siapa dirimu, Raka. Sekarang buktikan kau layak memakai nama itu."]],
 2:[["SANG PENCATAT","Fragmen kedua: Janji. Kau mengantar kata maaf orang lain. Suatu hari kau harus mengantar kata maafmu sendiri."],["RAKA","Jangan ceramah dulu. Aku baru lari sejauh ini."],["SANG PENCATAT","...Selamat."]],
 3:[["RATU LEBAH","Ambillah Fragmen Kebaikan. Kebaikan tidak diminta, anak merah. Kebaikan dibuktikan — dan kau membuktikannya."]],
 4:[["SANG PENCATAT","Fragmen keempat: Keberanian. Bukan keberanian untuk bertarung. Keberanian mengakui tugas telah selesai."]],
 5:[["SANG PENCATAT","Fragmen kelima: Kebenaran. Kau tidak meninggal karena lemah, Raka. Kau meninggal karena memilih."],["RAKA","Pilihan yang bodoh."],["SANG PENCATAT","Pilihan yang manusiawi."]],
 6:[["SANG PENCATAT","Fragmen keenam: Pengampunan. Kau tidak menghapus luka. Kau berhenti membiarkannya menentukan jalanmu."]],
 7:[["SANG PENCATAT","Fragmen ketujuh telah dekat: Perpisahan. Bentuknya ingatan Sinta tertawa. Pintu pulang menunggu di Gerbang Abyss."]]};
const MEMORY_EN={
 1:[["THE RECORDER","First fragment: Name. You remember who you are, Raka. Now prove you deserve to wear that name."]],
 2:[["THE RECORDER","Second fragment: Promise. You delivered another's apology. One day you must deliver your own."],["RAKA","No lectures yet. I just ran all this way."],["THE RECORDER","...Congratulations."]],
 3:[["BEE QUEEN","Take the Fragment of Kindness. Kindness is not asked for, red child. Kindness is proven — and you proved it."]],
 4:[["THE RECORDER","Fourth fragment: Courage. Not courage to fight. Courage to admit a task is done."]],
 5:[["THE RECORDER","Fifth fragment: Truth. You did not die because you were weak, Raka. You died because you chose."],["RAKA","A foolish choice."],["THE RECORDER","A human one."]],
 6:[["THE RECORDER","Sixth fragment: Forgiveness. You do not erase the wound. You stop letting it choose your road."]],
 7:[["THE RECORDER","The seventh fragment is near: Farewell. It looks like Sinta laughing. The door home waits at Abyss Gate."]]};
function grantFrag(n,after){
  const st=story();
  if(st.frags.includes(n)){after&&after();return;}
  st.frags.push(n);persist();SFX.ability();SFX.bell();playVoice("quest",.8);buzz(90);
  spawnParticles(player.x+12,player.y+10,50,"#ffd76a",260,1.1,4,-90);
  toast(`<b>✦ FRAGMEN ${FRAGS[n-1].toUpperCase()} (${st.frags.length}/7)</b>`,4200);
  say((settings.lang==="en"?MEMORY_EN[n]:MEMORY[n])||[],after);
}
function moral(key,val){story().choices[key]=val;persist();}
/* --- intro --- */
function storyIntro(){
  const st=story();if(st.intro)return;st.intro=true;persist();
  if(settings.lang==="en")return say([
   ["SINTA","Raka! Don't come here! The bridge is shaking!"],
   ["RAKA","Stay there. Hold on tight. I'm coming."],
   ["SINTA","RAKA!"],
   ["","Wood cracks. The river roars. Then silence. Raka wakes on rocky ground, his red hood soaked."],
   ["RAKA","...Sinta? Okay. This is not a river. And not a hospital either."],
   ["THE RECORDER","Raka."],
   ["RAKA","You know my name?"],
   ["THE RECORDER","I know the name of everyone who comes here. Except yours is not written. You died, Raka."],
   ["RAKA","I just saved my little sister!"],
   ["THE RECORDER","That is why your name is blank. You chose a path fate never recorded. Your body still lives; your soul came loose."],
   ["THE RECORDER","Seven days. Seven tasks. Seven Fragments of Life. Finish them all and the door home opens. Fail — you melt into a Shade, nameless, without Sinta."],
   ["RAKA","Fine. Seven days. But promise me one thing: don't write Sinta's name. Not for a long time. A very long time."],
   ["THE RECORDER","That is not my affair. But... I will remember. Start with Grandma Luma at the first bench."],
   ["RAKA","Dying is easy. Going home is the hard part. Let's go."]]);
  say([
   ["SINTA","Kak Raka! Kak, jangan ke sini! Jembatannya goyang!"],
   ["RAKA","Diam di situ. Pegangan yang kuat. Kakak datang."],
   ["SINTA","KAK RAKA!"],
   ["","Suara kayu patah. Air sungai bergemuruh. Lalu hening. Raka terbangun di tanah berbatu, tudung merahnya basah."],
   ["RAKA","...Sinta? Oke. Ini bukan sungai. Ini juga bukan rumah sakit."],
   ["SANG PENCATAT","Raka."],
   ["RAKA","Bapak tahu nama saya?"],
   ["SANG PENCATAT","Aku tahu nama semua yang datang ke sini. Kecuali namamu tidak tertulis. Kau meninggal, Raka."],
   ["RAKA","Saya baru saja menyelamatkan adik saya!"],
   ["SANG PENCATAT","Itu sebabnya namamu kosong. Kau memilih jalan yang tidak dicatat takdir. Tubuhmu masih hidup, jiwamu terlepas."],
   ["SANG PENCATAT","Tujuh hari. Tujuh tugas. Tujuh Fragmen Hidup. Selesaikan semuanya, pintu pulang terbuka. Gagal — kau meleleh jadi Shade, tanpa nama, tanpa Sinta."],
   ["RAKA","Baik. Tujuh hari. Tapi janji satu hal: jangan catat nama Sinta. Lama-lama saja. Lama sekali."],
   ["SANG PENCATAT","Itu bukan urusanku. Tetapi... akan kuingat. Mulailah dari Nenek Luma di bangku pertama."],
   ["RAKA","Mati itu mudah. Pulang itu yang susah. Ayo."]]);
}
/* --- gerbang dialog boss --- */
function storyGate(key,lines){
  if(key==="bjorn")playVoice("bjorn",.9);else if(key==="queen")playVoice("ratu",.9);else playVoice("boss",.8);
  const st=story();
  if(rush.active||st.seen[key])return true;
  st.seen[key]=true;persist();say(lines);return false;
}
/* --- setelah boss --- */
function storyAfter(kind){
  if(rush.active)return;
  if(kind==="queen"){
    say([["RATU LEBAH","Aku terlalu lama menjaga sampai lupa cara percaya. Telur-telurku akan menetas bila aku berhenti menahan musim."],
         ["RAKA","Lalu lebah pekerjamu yang terjebak di madu itu?"]],null,
      {options:["Bebaskan lebah pekerja","Ambil madu paksa (+150 geo)"],fn:i=>{
        if(i===0){moral("lebah","baik");toast("Lebah pekerja bebas. Dengungan sarang jadi lembut. 🐝");}
        else{moral("lebah","egois");player.geo+=150;toast("Kau mengambil madu paksa. ◆ +150 geo. Sarang terdiam.");}
        grantFrag(3);}});
  }
  if(kind==="miniboss"){
    say([["BJORN","Lonceng kota berbunyi lagi... Kota ini bangun. Kalau begitu aku boleh istirahat?"],
         ["RAKA","Boleh. Sudah lama sekali kau berjaga, Bjorn."]],()=>grantFrag(4));
  }
  if(kind==="boss"){
    save.won=true;achieve("win","Tamat");unlockSkin("knight2","menamatkan GEBUKARA");persist();
    say([["PENJAGA PUNCAK","Kalau kau pulang, kau akan sakit lagi. Gagal lagi. Membuat orang menangis lagi."],
         ["RAKA","Mungkin. Tapi aku akan mati lagi suatu hari — bukan hari ini."]],null,
      {options:["Ulurkan tangan: ikut aku","Hancurkan bayangan"],fn:i=>{
        if(i===0){moral("bayangan","baik");
          say([["RAKA","Ikut aku. Kau bagian dariku. Aku tidak membuangmu — tapi kau tidak boleh menyetir."],
               ["PENJAGA PUNCAK","...Baik."]],()=>grantFrag(7));}
        else{moral("bayangan","egois");
          say([["","Bayangan itu pecah seperti kristal. Heningnya tidak terasa seperti kemenangan."]],()=>grantFrag(7));}
      }});
  }
}
/* --- NPC cerita --- */
function storyNPC(n){
  const st=story();
  playVoice({elder:"luma",merchant:"miro",bjarni:"miro"}[n.id]||"miro",.75);
  if(n.id==="pencatat"){
    if(fragCount()>=7&&!st.ending)return finalChoice();
    const t=currentTask();
    const lines=[["SANG PENCATAT",`Fragmenmu ${fragCount()} dari tujuh, Raka. Hari arwah berjalan, halaman Buku Ajal terbakar perlahan.`],
      [settings.lang==="en"?"THE RECORDER":"SANG PENCATAT",taskObj(t).replace(/^(Tugas|Task) \d\/7 /,(m)=>settings.lang==="en"?"Your task: ":"Tugasmu: ")],
      ["RAKA","Bapak selalu sesingkat ini?"],["SANG PENCATAT","Kematian bukan hukuman. Ia hanya pintu. Masalahmu, kau berdiri di tengahnya."]];
    if(fragCount()>=4)lines.push(["SANG PENCATAT","Dulu aku juga berlari seperti itu. Bedanya, aku tidak sampai. Namaku Arun, dulu."]);
    return say(lines);
  }
  if(n.id==="elder"){
    if(!st.frags.includes(1)&&!st.seen.shadeSpawn){
      return say([["NENEK LUMA","Anak merah, sini. Duduk. Wajahmu seperti orang yang baru tahu dirinya mati."],
        ["RAKA","Saya memang baru tahu, Nek."],
        ["NENEK LUMA","Minum teh embun dulu. Duduk di bangku memulihkan topeng dan menyimpan perjalanan. Tahan FOKUS untuk menyembuhkan diri dengan mengingat alasan hidup."],
        ["NENEK LUMA","Aku menunggu suamiku. Kami janji berangkat bersama. Janji itu, Nak, kadang lebih kuat dari kematian."],
        ["","Bayangan kecil lepas dari kaki Raka dan berlari ke timur sambil memeluk cahaya: Fragmen Nama!"]],
        ()=>{st.seen.shadeSpawn=true;persist();spawnShadeKecil();});
    }
    if(st.side.teh===1&&st.embun.length>=3){st.side.teh=2;player.geo+=120;persist();
      return say([["NENEK LUMA","Embun pagi! Teh terakhirku akhirnya lengkap. Ini geo, Nak. Jangan cuma jadi tua nanti — jadi baik juga. ◆ +120"]]);}
    if(!st.side.teh){st.side.teh=1;persist();
      return say([["NENEK LUMA","Quest sampingan: kumpulkan 3 embun pagi berkilau di Abyss dan hutan untuk tehku. Hadiahnya geo dan cerita."]]);}
    return say(n.lines.map(t=>[n.name,t]));
  }
  if(n.id==="merchant"){
    if(st.letter===0&&!st.frags.includes(2)){st.letter=1;persist();
      return say([["MIRO","Berhenti! Wilayah dagang Miro, pedagang spora paling jujur di dunia arwah!"],
        ["RAKA","Aku cari Fragmen Janji."],
        ["MIRO","Bayar pakai tenaga: antar surat ini ke Pak Darsa di akar pohon besar timur. Sudah terlambat lima puluh tahun — tapi surat terlambat tetap surat. Jangan dibuka!"]],
        ()=>openShop());
    }
    if(st.side.elite===1&&st.eliteKills>=1){st.side.elite=2;player.geo+=200;persist();
      return say([["MIRO","Elite emas tumbang?! Harga teman naik kelas. ◆ +200 geo untukmu, Raka."]],()=>openShop());}
    if(!st.side.elite){st.side.elite=1;persist();
      return say([["MIRO","Quest: kalahkan 1 musuh elite emas, kuberi 200 geo. Aku tidak takut lebah, aku hanya menghormati sengatnya dari jauh."]],()=>openShop());}
    return say(n.lines.map(t=>[n.name,t]),()=>openShop());
  }
  if(n.id==="darsa"){
    if(st.letter===1){st.letter=2;persist();
      return say([["PAK DARSA","Surat ini... dari aku, untuk anakku. 'Maaf, Nak. Ayah tidak bisa datang ke pernikahanmu...' Kukira surat ini hilang."],
        ["RAKA","Orang tidak lupa pada ayahnya, Pak. Mereka hanya berhenti menunggu."],
        ["PAK DARSA","Kau bicara seperti orang yang sedang ditunggu. Jangan buat dia berhenti menunggu, Raka."]],
        ()=>{if(save.abilities.dash)grantFrag(2);else toast("Fragmen Janji menunggu: ambil <b>Dash</b> di altar hutan untuk menepati janji.",4200);});
    }
    return say([["PAK DARSA","Suratku akhirnya sampai. Akar pohon ini terasa lebih ringan. Terima kasih, Nak."]]);
  }
  if(n.id==="bjarni"){ // Pak Wirya
    if(!st.frags.includes(5)){
      return say([["PAK WIRYA","Jangan sentuh airnya, Nak. Sungai Lupa suka mengambil ingatan orang yang melamun."],
        ["RAKA","Bapak menunggu siapa di dermaga ini?"],
        ["PAK WIRYA","Istriku. Dia masih hidup, sudah tua. Aku ingin mengingat wajahnya sebelum dia datang. Cinta juga bisa lupa kalau terlalu lama menunggu — makanya harus dijaga."],
        ["RAKA","Aku ingat sekarang. Aku sudah selamat malam itu... lalu kembali mengambil obat Ibu. Jadi ini salahku."],
        ["PAK WIRYA","Kau kembali untuk ibumu. Itu bukan salah. Itu cinta yang nekat. Bedanya tipis, tapi ada."]],
        ()=>{if(save.abilities.double)grantFrag(5);else toast("Fragmen Kebenaran menunggu: raih <b>Lompat Ganda</b> di altar timur kota.",4200);});
    }
    if(st.side.roti===1){st.side.roti=2;player.geo+=100;persist();
      return say([["PAK WIRYA","Roti dari Miro? Untuk tukang perahu tua ini? Sampaikan terima kasihku. ◆ +100 geo untuk kurirnya."]]);}
    return say(n.lines.map(t=>[n.name,t]));
  }
  if(n.id==="sari"){
    if(!st.side.roti){st.side.roti=1;persist();
      return say([["MBAK SARI","Pedangmu tumpul, Raka. Tahan SERANG, rasakan beratnya, lepaskan tepat waktu — itu Nail Art. Itu juga cara meminta maaf."],
        ["MBAK SARI","Quest: antar roti ini ke Pak Wirya di dermaga barat. Dia lupa makan kalau menunggu."]]);}
    return say([["MBAK SARI","Istirahat, Raka. Pedang saja perlu diasah. Manusia juga."]]);
  }
  if(n.id==="timo"){
    if(st.side.tablet===1&&st.tabletsRead>=3){st.side.tablet=2;player.geo+=150;persist();
      return say([["TIMO","Kakak baca 3 tablet! Kakek Peta bilang tempat yang tidak digambar akan dilupakan. Sama seperti manusia. ◆ +150 geo!"]]);}
    if(!st.side.tablet){st.side.tablet=1;persist();
      return say([["TIMO","Kak Raka! Quest: baca 3 tablet kuno di dunia ini. Aku menunggu anjingku, jadi aku hafal semua tempat sembunyi."]]);}
    return say([["TIMO","Kau selalu sembunyi di balik jamur yang sama, Kak. Itu strategi, kataku."]]);
  }
  if(n.id==="arwah"){
    if(st.choices.arwah)return say([["ARWAH MISKIN",st.choices.arwah==="baik"?"Geo darimu membuatku ingat rasa kenyang. Terima kasih, anak merah.":"Tidak apa-apa. Semua orang di sini menyimpan sesuatu."]]);
    return say([["ARWAH MISKIN","Nak... geo sedikit saja. Kenangan baik adalah satu-satunya kekayaan di sini, dan milikku habis."]],null,
      {options:["Beri 50 geo","Simpan geo-ku"],fn:i=>{
        if(i===0&&player.geo>=50){player.geo-=50;moral("arwah","baik");toast("Kau memberi 50 geo. Arwah itu tersenyum seperti pagi. ◆ -50");}
        else if(i===0){moral("arwah","baik");toast("Geommu kurang dari 50, tapi niatmu tercatat baik.");}
        else{moral("arwah","egois");toast("Kau menyimpan geomu. Arwah itu mengangguk pelan.");}
        persist();}});
  }
  if(n.id==="ayah"){
    if(!st.frags.includes(6)){
      return say([["AYAH RAKA","Raka? Kau sudah besar."],
        ["RAKA","Bapak tidak berhak bilang begitu. Bapak pergi. Bapak tidak pulang."],
        ["AYAH RAKA","Karena aku sudah mati, Nak. Kecelakaan kerja. Aku malu tidak sempat mengirim uang terakhir. Setiap hari aku tahu Ibu menunggu."]],null,
        {options:["Aku belum bisa bilang tidak apa-apa. Tapi aku tidak mau membawa sakit ini pulang.","Aku masih marah. Pergi."],
         fn:i=>{
          if(i===0){moral("ayah","baik");
            say([["AYAH RAKA","Maafkan Ayah."],["RAKA","Jaga diri di sini, Pak. Jangan terlalu lama menunggu."]],()=>grantFrag(6));}
          else{moral("ayah","egois");
            say([["","Raka berbalik. Tapi ia sudah mendengar. Itu awal yang cukup untuk fragmen ini."]],()=>grantFrag(6));}
        }});
    }
    return say([["AYAH RAKA","Jaga Ibu dan Sinta, Raka. Pulang tepat waktu."]]);
  }
  say(n.lines.map(t=>[n.name,t]));
}
function spawnShadeKecil(){
  const e=makeEnemy("brute",1650,790-92);e.name="Shade Kecil";e.hp=e.maxHp=7;e.storyShade=true;e.geo=0;
  enemies.push(e);toast("<b>SHADE KECIL</b> mencuri Fragmen Nama! Kejar ke timur!",3600);SFX.roar();
}
function shadeKecilDown(){
  say([["","Shade Kecil duduk memeluk lutut, Fragmen Nama bercahaya di tangannya. Ia tidak melawan lagi."],
       ["RAKA","Hei. Itu namaku. Kau takut? Aku juga. Tapi kalau kau pegang terus, kita berdua hilang."]],null,
    {options:["Ikut aku. Kita pulang sama-sama.","Pergi. Aku tidak butuh bayangan."],fn:i=>{
      moral("shade",i===0?"baik":"egois");
      say([[i===0?"":"",i===0?"Shade Kecil memberikan fragmen dan mengikuti Raka sebagai bayangan kecil.":"Shade Kecil menjatuhkan fragmen dan kabur ke gelap."]],
        ()=>grantFrag(1));
    }});
}
/* --- ending --- */
function finalChoice(){
  const st=story();
  const secret=save.spora.length>=20&&Object.values(st.side).filter(v=>v===2).length>=3&&goodScore()>=4;
  const en=settings.lang==="en",REC=en?"THE RECORDER":"SANG PENCATAT";
  say([[REC,en?"Seven days. Seven tasks. Seven fragments. You made it to the door, Raka.":"Tujuh hari. Tujuh tugas. Tujuh fragmen. Kau berhasil sampai di pintu, Raka."],
       ["RAKA",en?"So I can go home?":"Jadi aku bisa pulang?"],
       [REC,en?"The door is open. The final price: leave the memory of Sinta laughing here. For seven days after you wake, her face will be blurry — then new memories will grow.":"Pintu terbuka. Harga terakhir: lepaskan ingatan Sinta tertawa di sini. Tujuh hari pertama setelah bangun, wajahnya akan kabur — lalu ingatan baru tumbuh."],
       ["RAKA",en?"That is a cruel price.":"Itu harga yang kejam."],
       [REC,en?"It proves you trust life to give you new memories. Choose, Raka. No soul may be forced home.":"Itu bukti kau percaya hidup akan memberimu ingatan baru. Pilih, Raka. Tidak ada jiwa yang boleh dipaksa pulang."]],null,
    {options:en?["Release the memory, go home","Force the door, keep it"]:["Lepaskan ingatan, pulang","Paksa pintu tanpa melepas"],fn:i=>{
      if(i===0)ending("hidup");
      else if(secret){
        say([["RAKA","Arun. Aku tidak datang untuk merebut. Aku datang menawarkan: biar aku yang menjaga pintu ini. Bapak istirahat, temui keluarga Bapak."],
             ["SANG PENCATAT","...Sudah lama tidak ada yang memanggil nama manusianku. Baik, Raka. Pena ini milikmu sekarang."]],
          ()=>ending("penjaga"));
      }
      else ending("shade");
    }});
}
function ending(kind){
  const st=story();st.ending=kind;persist();SFX.win();state="win";
  const titles={hidup:"🌅 ENDING: HIDUP KEMBALI",penjaga:"🕯️ ENDING RAHASIA: PENJAGA BARU",shade:"🌑 ENDING: MELELEH JADI SHADE"};
  const bodies={
   hidup:`<p>Raka melepaskan fragmen. Cahaya menyebar, tudung merah berkibar. Layar putih — suara monitor, hujan berhenti, Sinta menangis.</p>
     <p>“Kak? Kak Raka?” — “Wajahmu kabur. Tapi suaramu... suaramu pulang duluan.”</p>
     <p>“Bu, Sinta. Maaf untuk semua janji yang pernah kutunda. Ini bukan ceramah. Ini tugas pertama.”</p>
     <p><b>Raka hidup kembali. Bukan karena ia tidak pernah mati, melainkan karena ia belajar cara pulang.</b></p>`,
   penjaga:`<p>Raka memilih tinggal sebagai Penjaga baru. Arun akhirnya beristirahat dan bertemu keluarganya.</p>
     <p>Sinta tumbuh dewasa, dan sesekali merasa ada yang menjaga mimpinya — sosok kecil bertudung merah di tepi sungai.</p>
     <p><b>Mati itu mudah. Pulang itu susah. Menjaga pintu agar orang lain bisa pulang — itu pengorbanan.</b></p>`,
   shade:`<p>Raka memaksa pintu tanpa melepaskan. Ingatan yang digenggam terlalu erat menariknya kembali — bentuknya retak, meleleh, menjadi Shade bertudung merah.</p>
     <p>Ia berkeliaran di Gerbang Abyss, menunggu jiwa berikutnya. Tapi pintu belum tertutup selamanya: coba lagi dari bangku terakhir.</p>
     <p><b>Melepaskan juga bentuk mencintai.</b></p>`};
  openPanel("Bab 7 · Pintu Pulang",titles[kind],
   bodies[kind]+`<div class="stats">
     <div class="stat"><b>${fragCount()}/7</b>Fragmen</div><div class="stat"><b>${goodScore()} baik / ${egoScore()} egois</b>Pilihan moral</div>
     <div class="stat"><b>✦ ${save.spora.length}/20</b>Spora Emas</div><div class="stat"><b>${fmtTime(runTime)}</b>Waktu</div>
     <div class="stat"><b>${save.deaths||0}</b>Retak (mati)</div><div class="stat"><b>NG+ ${st.ng}</b>Putaran</div></div>
     <p>NG+ sederhana: musuh lebih kuat, geo lebih besar, kemampuan & jimat tetap. Atau lanjut eksplorasi tanpa menghapus save.</p>`,
   [{label:"LANJUT EKSPLORASI",main:true,fn:closePanel},
    {label:"MULAI NG+ (musuh kuat, geo besar)",fn:()=>{
       st.ng++;st.ending="";save.queen=false;save.miniboss=false;save.boss=false;save.won=false;
       st.frags=[];st.seen={};persist();closePanel();resetEnemies();
       toast(`<b>NG+ ${st.ng}</b> — tujuh hari dimulai lagi. Musuh lebih kuat, geo lebih besar.`,4200);}},
    {label:"MENU UTAMA",fn:()=>{state="menu";$("panel").classList.add("hidden");$("menu").classList.remove("hidden");refreshMenu();}}]);
  state="win";
}
/* --- tick cerita: embun, milestone fragmen susulan --- */
const EMBUN_POS=[[520,720],[1250,640],[2620,720]];
function storyTick(dt){
  if(!save||state!=="play")return;
  if(dlg){dlg.chars+=dt*46;return;}
  const st=story();
  EMBUN_POS.forEach((p,i)=>{
    if(st.embun.includes(i))return;
    if(Math.hypot(player.x+12-p[0],player.y+22-p[1])<44){
      st.embun.push(i);SFX.soul();persist();
      floater(p[0],p[1]-22,"💧 Embun pagi "+st.embun.length+"/3","#b8ffe9");
      spawnParticles(p[0],p[1],20,"#b8ffe9",160,.7,3,-40);
    }});
  // milestone susulan untuk save lama / urutan bebas
  if(save.abilities.dash&&st.letter===2&&!st.frags.includes(2))grantFrag(2);
  else if(save.abilities.double&&st.seen.wirya&&!st.frags.includes(5))grantFrag(5);
}
function drawStoryDecor(){
  if(!save)return;const st=story();
  EMBUN_POS.forEach((p,i)=>{if(st.embun.includes(i))return;
    glowCircle(p[0]-cam.x,p[1]-cam.y,30,"#b8ffe9",.5);
    ellipse(p[0]-cam.x,p[1]-cam.y+Math.sin(time*3+i)*4,6,9,"#dffef2");});
}
const ICON_NAMES=["fragmen", "geo", "honey", "spora", "sword", "dash", "wing", "climb", "heart", "soul", "key", "map", "quest", "trophy", "armor", "rush", "skull", "ring", "star", "potion", "shield", "tea", "bread", "scroll", "tablet", "gem", "shade", "moon", "fire", "leaf", "crown", "letter"];
const ICON_STRIP="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAAgCAMAAAC7IPqUAAAB/lBMVEX///8uHCz/////lwC93NEuIi+VrbT/wwCGcYy2QzafFzugXq26uLONLETkKDP/kUhfBhH+r/D+awi1hff/1aIAi5EAsZzLHjH/xpd8HUCKioIAnOm0sMgA4rl9mqT/4blyTmN6kHH/ODgAXmWvxd4j+OLwSSsbKjSPapK4j0iqrKRSVFHeZT/J7eFGSXll1P//UVm6Fh+mUjjY0c9feY3oaDj4sZVJGgnQfWQxDQQ+Zbh/IiJ4PHeFQI3XvpIyP0alM0f/j1tzRDj/zEUgIoQ6RTuLscVwXEr5wis0NzPcmwAwSKfOv9f/cnfo3MbQNS3/rFgAkWBfJhJTLiBZX5P4kyD/fkX/qZD/6FUlFmdgIUFh3GCn+u4AWkr/goLCSzsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0ZHlvAAAAgHRSTlMA//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALZsRIYAAAxHSURBVHja7Z2LWxvHFcVZAXKxLGPewTGOMGA7MtBiare8Ai2Fxo6TGBcTJ46d//+/6B4dXc2dmTsrHsYkYc73CT12kXZn5/w0987d1cDA71RFR/JsYmKso4mJRmPgT63hns7bZq7VoPX1dju1fru9vv772OtdpUddXXYbV7f+edr/6rySPv5/WGUAZABkAHxmAFwuQc7y7kVRKzU0JGuPKZ0PAv9QCpfd6Sl+9in3sfBkd7tffrnZVdgF7f8N2+xeKb18fn593YJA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";
const UI_DLG="data:image/png;base64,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";
const UI_BOSSBAR="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAAAjCAMAAABraPK5AAAB/lBMVEUAAACrLDNWWVvydGrUQT3OPDl4RSnUQ0JNNS+HVTZwOReESSrEhUf21pD21HRvPCROKSXyymrjqU2RZDXMmFBjJCJVKA7Rp2fotlRDREr65o/bpEzTmDfmU0bHiDFiKRHbtnN3QRuIVkO1eDPuzIWnaC2adEZ2SErmSkTwwlqDRBqabUG7hUa9hDLkvHb966VRQDl7VDirNji8lVfGnmH44XmveUbYVk89KClbXGCWMzeVcTmoU1DatVDjRzs/QkdIGQ6MR0eDUBywQkPdb2rDey/BfkLhoTw1Ihs/NDCdHyOAPxe8Qj+gUyeqaB6ob0TILzHVP0DMpT7dvsTgZV7tbmformTgvYP11V7/4+gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA21QWOAAAAgHRSTlMA//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACty7oEAAAPzSURBVHja7Zdpd5s4FIbjDAgkGQkIESpgMMZO7MRL7KxNJt07nXb2feb//5G5EjjeyJw5TXPcD30A6epK6L5IWMg7O1/4DOF0u/EpY99tM/4LJr2B2EpoQkieE/G39KQgORzkMaaXHtF7pphEinPGooipBMCfXoAD3Xp1/fJuFLWDIA7mxEPPcZycUopK1nOkqqjONKhqSZdZLVGMfz2Nb88dUvf8EzbmK5zBUBxFoKLbdTbp6nNurlfVlrqAh/eKW+ZsCsgjRxClcSGWcOYcMY3neWXGPJU6uliVdIUqsMpZtle36LNqq1vD0Zvm71iUbwg4mjCBMbbdK5dSYbsIY4QcluMl9vbwanGZ5XJlHx8fHwDHxzc3B6VxcRGcH2AcTVCtAHhs23VdTIXrXnW0AJ7ta9x9IVQGzB3ztLSgXZZVLYRwoQfhZsJdBvq2bcxupq+YtyEgI5EnKDp80e/3r+zLVuul26GIMW6Zhmn9YhqGAYaxigVO07IMq7RM5bGs8jJVavEn69giYgnz0sBdiS8mSgCy3Te/WX3r+1arZX1tdxDzyO+trx5AJeD584WCE5uxH9B5e2Wto05EooEW8I/1rA/xW5elAH75EAF/HO5uYNuxX/RSNllajsT5bUAiqQT0n5Xx5wKI+bP50RhGrQDf94PAj1i2eAHlqCBMC2gYZXxz9tLGSsDsrjc1t6tvgPKa1ewbxiKpqq17BEhZFL0fU3+xGuG4qATY+w1Tx29weGHRwCOv5w+zFFlRmqZlrFVWLaqXsU7AiZQ9wF8SsEObTQJfIISm7v4H1Wlj3+7AQjCQ2axh/S+MWm+dAC7/5CQOesvLscgqAahjXzcs07y2YSHCSMrsuvEQ1gQ8fbq7Ox36PiV+k/PVdYCqKUAUd9yG2XjtdnApgMxqup19tAAYgL1B0EzfXvy0sQ9yfAHxAViBbB0f84EksHgp3KX0ruTOy5tA1ZPSej93negj9sY5SeTm55BGIECH7XxbxYd3wCeh/jafqc90GIan4/E4DIPwLAzb4WnY1rnyn7bb7SGYwV+6rGm3q2vcHeryGXTyLkGISK9OQCx4FfewypGMiZ8kcMZJEEsJP2Cd+DLwYzg0ylOZyhnHSaxI00DXJHC/r2+KS/sVQunAy+tGwB+WG435fgD7SUCaJcNms7iz1vimeQ81FRcp5iR929z8GtI48YNer1h8U3uFLJqwTySccKWLqIzDRUAcGCrjWi/UgANx2FKiHJEKpO6DI1dttFclAYxWelS/J4QRSkdpUpIqsk++J8zU9ATTe3fFinQ0SkWWwfkIu2KhQ/z35hxGYSS2+c+EFAXf7n+zx/hD8oXPl38B1OqJ4vwp+jYAAAAASUVORK5CYII=";
const UI_SOULBAR="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAAAjCAMAAABraPK5AAAB/lBMVEUAAABzRS1Dls9SNi18VDtQKAWFyuftxnE2a6XGhzCDVTk9lc311HHQmU25fUJtNxVnOyf754+8g0fsxYTVpVfPkznqxFnXqWODWUPquVNaMRPou2yO0eu2ejR1VkbatGeCRyj62oo8aZ3hqlJPLiSmaS28gi/DhUU4cKlxQhMxqXcTJSomKi41lo5FaJRRjLXBfioHRjC6klG56vTF7PbL8vkGVSwch04nmlZKHgBmdHZ7wt03MzZcRjxkLg9vlLKNVRyOydoCOiYqOUQgg00rnGgsooNTcY5AcqlBmZZdkr5xY1lye4BthY56w+GTZS+TZEKPiYixlo6xsrSyyM7BfEnMrZb74Xr/6Kvt4cv88Jf8++02HA0hHyQ/QkcwgnY7mKAvpF1Kbn6ESBaYfFed0d6nWi6lYhu23+G78vnarTjZsVHOzs7gn0/gq2Xj4uD/9KIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOQTzeAAAAgHRSTlMA/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wAAAAAAAAAAAAAAAAAAAI5zDrgAAAQASURBVHja7ZdnY9s2EIYDUTRMCGeQFKcokmJkDVuy7HjUHY5Hdpu9V/fe7f//1AMoyZJFJ23qVP2QRwJI4EDeiwNIgOfOveN/iBBz9k89vTY/95rOfw6jzET+c98rCuF5YUjFihBvZSgakmIT/Gm9sHI4zw8r5MwFVPG+2WaBgTyzXtBaTdd1lUmyp1ZkmgRR2VnQaCwxdpdbBbFtYLepHHlSw9hrkmcZpaJKaRRRzDDRlCqqVVqNqkOo/NGomltodQo6BZaz6iFjmeWSAgFUNwkrB9rS4++ZFjBGCONUUM5Dj1MP4QgNMVGZqEpPORooRRv1qGwmTV7eIq/nFJvk10urZTVI081mpwGxaI2UGVt++OTJgwf3CWMsIDQS+geIfob8kgmfWrMChBSACvovXz5//sevGgpghIa1Ze3NMIfHZUV+KjM9snQUMPOM7+cCCEn2Ht0+ONhLVAR4aK6XKkNKp1EZNxk1qpROn4dmyKM49LPpWfBtNhRQTj7fqd9ZuByoCPBIWzimrrJ6XZ5hXl84BWxSf8WToHPKxIkHoWFZwuJ5BO7v4J2/TgIVgUg7+gi5s/BPKbMyorJJZFxNKzs04zjTJ8afc1dYnhSQ3Nrekp27niRSQFMbDUFR4MfRH9WMWU+k8xn/SoCWUSNuN7lnTyw/1BU8RAFJb2d7a1um3s0An4Km9kmpVOi+MnI4IaAyKaAYKQAgRDidEGAYhhKw/NlPa1+ufYy/L7b6ZCygoPelSf9DDZWRqkppfehuyndeDDTDaLVaPxjx0vEYsBaYGQrQ+ltra9eura6u7h5dvhgQr6kdlN6E9SnHKvTHAuA3xgAMfeotYBA5B7R+fRe9r361e6Xeu8hI2DSvd7vdxUX8q/R3GUx7VwpYHo9EB/gmBmAn3kPqTaj1j3avXn0fufJdHyOAAgY3bnQXu6/xfl6yOBgMzg8ZC8C5EMjeS4JE+Xc7ICC2tZOvYu4INQkvvYdc+LF3MymT0DG1f4dcSc0RsqKGsTcPw9nlUAnAAXrYu4BcerRHylKAAHvTcRwfbPBTcPxNcByw/XTTdlIHwFdmSNsAaWr7vp+mAKAucFJcOx2HRg6upimkUYQ1URpRIVptOivA5I6uB2Wi3f4QuaWpXYCLwXLBNdqGAUYbcwRz15BJFmFYQFSdq4qGYYyPo5JqIBva5j2A5uxiZILrwnTA7zYBhK1YGnF8lhPLKtvudGx5wPM4HjeU19mP0SjNHTtv3MJlHqBVIMA3XAzxmN8xjtCJydlimjg+zWZUuNtkGzJIGzJYGxuxKrTOfmespggrtg13DEY7jlv7eLL/NnbFOu44X3Nf7Hx8b65fRnFH/3Su32Zz+CZ6xxz5C167hMjHYiU9AAAAAElFTkSuQmCC";
const UI_PLAY="data:image/png;base64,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";
const UI_PAUSE="data:image/png;base64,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";
const UI_GEAR="data:image/png;base64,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";
const UI_MAPBTN="data:image/png;base64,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";
const UI_QUESTBTN="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAABXCAMAAAD7271uAAAB/lBMVEUAAACChIh9gYV6fYJRVFpzdXqnqKsyMjpnanAtLDSmbEOytLU2OURJS1JNNC6Ulpqrc0lLKRWXZkdtRDFYW2KdoKS7vcFIKyabnaLKtZaJWTlmOyfVxKa3iGhUMxqIXEOkaz6ZYzx7UznFxsk6IxoxGQ5dYWjqyFKzhVg9QUtwVkvy1W/42obDrI395o1sJyiSe2i2l3bqyHLQu6SRd1n55sfFjWNVGxa3SEvs1K3DhlnFpW/44nmAfoK+wMTJMzfwU1pHPEPFKy5oORliXGK0lVrFmXjTtnPpS1HqyJpoS0GTgXDXtFfVwZ3Q0tXryaHx1VReRDtvVBqRMzO3V1iscD6gn6TNrVPgvTX/66IaHSIeIi1vHR9sIR5+gH++qofIQkPdYGjAv8TlYmjgunkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACL+S4zAAAAgHRSTlMA/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMNeTt8AAAtjSURBVHja7Zppe9u4EYADgBAPEZR5yJQlW7JlSbbk29nUSRPHm83VnM0e3e32vv7/b+hgAJCgRMrO06ffPLZFWSQxL2cGgwGgBw/u5V7upSquG4K4SsLixcXPQvNGiu+7SxKai62r1JWW3AYghJjP4Tf8f0l2C0C3h9KRQjp3kV7zKdIhFaGUkHCddt/1P++jbD7fBGnDb7sNf5tKnu/L33/hKXmuPNPGC5dFf9ZuYyvYwvO1AK4I99utdrtVivW+XUjLvqBtnykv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";
const UI_TROPHYBTN="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAABXCAMAAAD7271uAAAB/lBMVEWuc0YAAAB3SjKnbUSLWDdYMybTmGT1xlFOKRXSlVpOLCKWYjuaZULIilfapG/tuEpZMxm1hWM8IhdjOiejZznPiC341mziqXT954x7UDe3g1JmNxb743rYljSLW0PjmzDoqkfyyWzqtXCCTSvlpDjWpFLwtT5xQxP32Ik9JSD+7KGJVRzTuHpEHQiqdSzCjWfUvYH40Vl4U0TFfCjesU2adziee0emZBrerYXinUP/8Zf/8aMyHBaASBy0cR6pfWOwklu8l2TdoDpgLgl1VB6TaxSshDzBf0/QjB/kt5bhy5wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB8YJwrAAAAgHRSTlP/AP////////////////////////////////////////////////////////////////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO0NdAcAAAjXSURBVHja7Zppe6M4EoBZHVggEUjAdgy+HefqdNLb09PH3Mee8/9/0FRJgDkk7OwzmdkPqSQOD4f0qqpUVRL2/vYXi/cK8Arw/wbw3XcXF+JCixCiOmyJCO8uQhABP/BZnoS/uztzfIfPhrXcVedRjgIIznmacouE+APCB+XoHeQIwI/n53l+bhevcfz05NfyVJ3M9W9Pcq8h/hGA/565xT+D3szhtCVnp8hUP3b2eQggJPxzUI0rCPCvLVEU6f++ZvGRCcHM7bV0H/ObcgZGdgIQQj6Xvff67rTVV42vu/YPt5i7G4+YT8KUA4CLc7g+nW6nelDuzhvHgW+7s6mz5tPaEpH/JLgVQIjzAAGmW++Plxyt5/swtjw6F8IKQAhAaqfSj1AUL6M0o7Wc0BO1yOEqqCDwvaXqA8AMrey63fYaHOjPjWH+t8/r8UVRrmor1ACi8Evbe16WZVXzzxp9m4x2OGkJsM3zfNkH4AVYSbs0BAs/Qva6YzrQx+lgMDj43G63fvSkuAUAwHw/zz0pQQ2MsVKVnnPwR3TTOi+ZhCkjKeoAnIrZNZBrRinBEgZAt97ugJJhaaiHNjDYklGpmFIwGSUAhH2AJK8BJGM1QHeELCWcpGkrYaWVwAWHBphaYpuKgiEkVRYNJIk2Ad6LBB1vbrTEdZoWzUQtauFps/+GIyqlEIAqBABVJF2AUCTaT0wnjB3sXA6lamrJvc1m8+239/ffXDbldrsN9me6FYdnUgUu4EE4YnJJeiYIQ3iUGgB6AKCHT7CfojAO8nE02nzT7H0+mUwuJ3G8WOwFp8ZxLRxUVgCMWQCEgLCHQaDvyrodpW0NXsa9OI4/fIg/xC1ZL35ZLALBS+8ghWNuOAHCRFELwAFDJKU8jkZlp9fxNQoexFerKwSohOxcAJFLA0MA2P1v92D3ezD2ZATqHjUGf40fV6vV6mq9mdze3l7e3t5Dc/ahOAFC3gKgPYB388s5GHwy0rIZxaNagGe0Xl2B4NFmAy4huAPg3yVAeFwDLQbB383nm4eHdw/5HrqcVyAHiNVqsVpjLH/YTv7uBogGAYLAFU1RA/Of0yQRydcugDH4APiIuNk4AWCCGABhc0Ilyzhg9YGH+fynFNwr+YgA8y7AtQGAmjwZABhwQg2gY1AlkD9aAJPJT1xAxJRODYxhGi4JT/omwHhmWjUHdg1gAC47Bxj4US0nnEzyRBBiAOZOgPcCAOZdDVATydQAQKGkzHPoFwV7Vx2A+fwjzO/UATAqAd6/Bw2M5hYT6BYVAOyAILEGIkjZdfbvJCEwwSiGRETSogSIbQAJaCBJ4usNxmRbAQE+iD7AuAMgamVB2gQ4i2OWiBlJBzUANiLFdr0VKbUXMCYU2wCKchrqnvtlgLopEi//mYnErYEoeAsA+TZBDkn7FdwpALQutVpPZxRmeL7fIsBmYtPA4gusPjTApoDM5lCAAVDLPgBPqQGodN8BkDAsAHgDoUaITVcDkAxWa7gEHvLmh18QIHMUka5syCsAZ7mvZiSI1/tgV6TF7WVHA5AGVl8ED9n323i/vzmUhn0f8M8QgDsBau13GRi0Ol6MA1YUqQVgvVgLWFwUo1GQFIeKqhsMKM4CCAcDAJ6jHGRFmkVBFG9vfhX3XQCsSNYQp71sszlzA2BFBAC2mhAAPCWjiJpooTAU9td3BRfbcbD48umf7f4Xi6v1p+x79mYcidoB8Slsq7NOjJ6sswCqqCVyS6YjYSsjVBFMAxRFtlg8PnYAoBbJsq+CwACUTlM2AC2YdvSviYQ2H+AzDWATCM+VV5+npLi5KYp/PI6uD/ofj8fg+ZiKC0plVhehFikBbLOAKeYuyWopUr0TFrKNKctGWA0DACnXKFlzZesqSpdEWAHkCQBJyvUmIMsfxyj/wY8oCEqA4tjasYwDFoAEzHQCAHgE2EolyY6NS/lq/FaIdLnUSbwRR6hZ2loBLKE4VTI7AUAvnKQqoDjyAwMQ+aAStCBavZ37LCbQ2XBmW5oplblLsr4iWPpWZOPxD58ycD8Cy85+9LWt7TXA0pKMngkA9iJCSNS/ByU9mTErQH9xW2rgjwCYAUCgAcQSZlbWBaiTGu0DWDVAnwOQgbUFl+gFAAAxR7p3SWjXCeXSEoq1BsoduhMF1uKbeB3vOaQAPdCB7Zr6Qp5HzFYTYhzASMikKUuP7D1lBiCfxFcAkHhZ1umbtjUv61JXUkqsoThshGKlQ/axbTgNMLqO90niZZW/OZ6T2LVpGwFm1noANBBFni149OUcUw2s0iawRv0gBNQKPx5GbXm8eSK3ByL0ARkcD0SmEwx9Uq+VoTKbTG7whQo5bI0M7B4OLc3kqQDUEyFMgQmISUhQJnJOHOmnl4x21pWREBCKTwLA4Yub4l/7EgDzYYB7I4lgfwYADJ+LmzyIYw2wXsNMhFKxKBKoaY6rYAiAnpCM0M6g/1G5QYKl4Hp9tcCSIAcA+j8D8BMBSg1sGrUoyikAVAcXACDHNEDr4ske0gBAyq8PVRZ49RsQmFrMGwagB4DQsk9YAyhnMNTRRnBhFQRwhKESVA4CqAaAwgrWPgkRwPVy1GECqWtrswHuAuAtEzC9KnA5IXOKoi4NmL3qQQ2UGxTVEwOBiOnIrhqLDpMKsB52+wAuyNQwACNU5pXOnvVa7JTXStUrACbxvYYFgGO5u/MjFHpCOOj0TE+JoR6Mz7xY6W9UQjIhZEZ8fD8cubv0nvv2rCWPeQQehAA87C/N4DSDmmA39afNt9WnSv1E4L7oe7ud0UAfQKQwfu3K0+nUfynxTP+ccGHVgEbIS30rl5R7iVIvd6HA1Atqy13lZiNerYoUZsaf9veIkCHVF6s5TV5IUugntb681m5YAexmLwdQ27/3BQZAW5ruyUtK8+sDbQCoTAFgBvKC3c/Ixd3Al1iWqIIGwkz/wp/5dLd6uDhriOVWPvwtmjKtlQk2xN/QfCupOnU4rr6pVJ0Lw865solOzj4BIHwRMd+Fanng65fZXgFeAUB+B+jk6dniLgy2AAAAAElFTkSuQmCC";
const UI_SLOT="data:image/png;base64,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";
const UI_PARCH="data:image/png;base64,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";
const UI_LEVELUP="data:image/png;base64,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";
const UI_STARBANNER="data:image/png;base64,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";
const UI_COIN="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAABNCAMAAAAGhxPaAAAB/lBMVEUAAAD2yVVuNxH62Wf51FrUmSjmqDbquUp6RBb85XX86IrZpTN3RSTxyGr897CCRRaRZyv+85FXKgvquGWzdBdmOiGqdi7MiBu3hTPatkldMhXZp1GERyKWZhWmaxT966WJWCetiFH42ollLgHIiSrinSyJVBTkrE3mtT26ghS8lC7Qq217USmiair//MFcOyOVcDTBfBfNm0zdw1d5VBSCPxuaeky6olWxj2G9kWK5oGfKkhvHmmHetjzUvYvexGXizIPz2agAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABvkrxDAAAAgHRSTlMA//////////////////////////////////////////////////////////////////////////////////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD38Gg8AAAQ6SURBVHja7Zdrd5s4EIYtgZBAYC42BIOJCb7WTpM07bZ77+7//1M7IwnHSbo2OPnQD36NbZJzePxKmhmNBoOLLrrop1Oa3qc0TdVbyUfdn8/zfyh6NhAeFvia+mKvNwETCkrofD6nh0rOBn79enPz641RlkWoWoizHf49HN7d3Q1BcRx7Rk0QBKOoP4xSIXZDLcC4rmu1AqKgtOgLnNZid2d4rquANsiyCSEI7DuRVEzp73uHGqiILbDvRN7W0ZdvwxnAZo3X6LESJfgK6LyXQ5+KCFjDJvC+ZXlUVdX1GPUBJXESy3I3+q2zx/vbWz/CoVqfvW2+yK41bvzp0xVIwsDRrHWT0LSbTb+uxQMYjC3iysUBEHlXDiyLRTgJ8nnXlRG3tYgMkC0W4+uWqIBczSYnpDsQ0kE8YDS7lsvGi3GFk4gaG6BaaQB2XZl/Z80/zcz7PuEll+t14LXxzB3HWXK11IAMysfHP09WgzQpBMTK0Iu9LWNXbMFYELsmsBHoMMYkI65twT+CRiRFejzhIGRmmLKxB08CzwFgm3MauIQ30XHJgxX1/ePAKRUN0LzY0kDJcMgYKZZtgMultPUkIHAqjg5ZhKLWDhWQbbc5OrR10nHOGXOW4BBmAOdgFNHjSUhpSCMF9CzON5JDGnuu4QHRshz1OzbwXBfKTjSnYXG0JFANdD1Iho38HKNahzhQADqOJMbv6CMVYdLBIQ4IguMvBfTaMoMOucSJ5PinROBciJNATwEDAHKigTqSNdB5BsygEB8H/oJADDoJ8SYnBqgLF05ib2B4AGRsEiu7Boh6E1CyiaeA5J2A7L2Aav/YA93XQMkt2+rl0CItUJWF48DiJBCy4BnQfjVkYoBBN6D75ND9MVA5nHQGWga4/F+gclgCMH9Hh/ZEAaEhOJUpTesQUoXzyYTsgVAOcEmgOLhYXjsBQ1opoC3/YFLXKv7CHQiHbHPcS2l4AjillaeB4A/qM1zPgbiNYoXsCgwNEOsUEF8BpdMCMTphlcPp8aYrpSuMPVjEjQRBOX0BxP1E1XDcVJrsxCY1SGkiAiyFqqjCcqh6eijVOcAyWUGeRQ8RHDhObvS7PM+3gW4vCTvQUocg4sD1CM8E3dqvaJFV7UZ3yDNAU79L2CE7dnRitRLkNRC3JwUkmxbodz6efFE+XgIxlLCD3WCMl7TzAQMPOwEhbUfNVYq0Aocb+IBeiQq/6OoQlhqSDlCqJ2plq66LcMnzDI5BBfUHnRVlWVWBHbO96xOAiUbG1tiBiEEvUVELjsO2VJ9kgPATHBJ8DQ1DT96AhvWqxOcJfyo1OncYKwHo9wT6IRW7kRIfGa3X65KXZfk4qpPeB0g82cLBMwxDsVLnZLgLV3jBXd/hHsTPk4S6tM4+L0M5nqLHVlTd0/QNQHrgiyIMrjcAkz2rUB+Fvi8GF1100c+m/wBKdVwKSy/dlAAAAABJRU5ErkJggg==";/* --- ikon Raven + UI pack --- */
const _iconImg=new Image();_iconImg.src=ICON_STRIP;
const _uiImgs={};for(const[k,v]of Object.entries({dlg:UI_DLG,bossbar:UI_BOSSBAR,levelup:UI_LEVELUP,starbanner:UI_STARBANNER})){const i=new Image();i.src=v;_uiImgs[k]=i;}
function drawIcon(name,x,y,size){const i=ICON_NAMES.indexOf(name);if(i<0||!_iconImg.complete)return;
  ctx.imageSmoothingEnabled=false;ctx.drawImage(_iconImg,i*32,0,32,32,x,y,size,size);ctx.imageSmoothingEnabled=true;}
function ico(name){return `<span class="ico" style="background-image:url(${ICON_STRIP});background-position:${-ICON_NAMES.indexOf(name)*22}px 0"></span>`;}

/* ===== v6 AUDIO: voice pack + musik/ambience/combat ===== */
const VOICES={luma:["luma1","luma2"],miro:["miro1","miro2"],bjorn:["bjorn1"],ratu:["ratu1"],
  grunt:["grunt1","grunt2"],hurt:["hurt1"],death:["death1"],boss:["boss1"],quest:["quest1"],bye:["bye1"]};
const _voiceCache={};let _voiceCd=0;
function playVoice(key,vol=.8){
  if(muted||performance.now()<_voiceCd)return;
  const list=VOICES[key];if(!list)return;
  _voiceCd=performance.now()+900;
  const name=list[Math.floor(Math.random()*list.length)];
  try{
    if(!_voiceCache[name]){_voiceCache[name]=new Audio("assets/audio/"+name+".ogg");_voiceCache[name].preload="auto";}
    const a=_voiceCache[name];a.volume=vol;a.currentTime=0;
    const p=a.play();if(p&&p.catch)p.catch(()=>{});
  }catch(e){}
}
document.addEventListener("click",e=>{
  if(e.target.closest&&e.target.closest("button")){ensureAudio();if(SFX.ui)SFX.ui();}
},true);
document.addEventListener("visibilitychange",()=>{
  if(!AC)return;
  if(document.hidden)AC.suspend();else if(!muted)AC.resume();
});
/* combat SFX berlapis + anti-tumpuk */
let _sfxVoices=0;
function _layer(fn){if(_sfxVoices>7)return;_sfxVoices++;fn();setTimeout(()=>_sfxVoices--,120);}
const _pitch=()=>.94+Math.random()*.12;
SFX.slash=()=>_layer(()=>{noise(.10,.13,3000*_pitch());noise(.06,.07,1400);tone(880*_pitch(),.08,"triangle",.045,-520);});
SFX.hit=()=>_layer(()=>{noise(.09,.17,750);tone(150*_pitch(),.12,"square",.09,-60);noise(.05,.08,2400);});
SFX.crit=()=>_layer(()=>{tone(2093,.22,"triangle",.10,600);tone(3136,.28,"sine",.07,300,.04);noise(.08,.12,3600);});
SFX.hurt=()=>_layer(()=>{tone(220,.22,"sawtooth",.12,-130);noise(.16,.11,460);playVoice("hurt",.55);});
SFX.dash=()=>_layer(()=>{noise(.20,.13,2100);tone(520,.17,"sine",.05,460);});
SFX.soul=()=>_layer(()=>{tone(880,.18,"sine",.08,440);tone(1320,.24,"sine",.05,220,.05);noise(.12,.04,3200);});
SFX.dive=()=>_layer(()=>{tone(180,.35,"sine",.16,-110);noise(.3,.16,380);});
SFX.charge=()=>_layer(()=>{tone(440,.5,"triangle",.06,660);});
SFX.block=()=>_layer(()=>{tone(1240,.14,"square",.06,-300);noise(.06,.09,2800);});
SFX.sting=()=>_layer(()=>{tone(1560,.12,"sawtooth",.05,-700);});
SFX.step=(surf)=>_layer(()=>{noise(.05,.035,surf==="kayu"?900:surf==="air"?700:520);});
SFX.land=()=>_layer(()=>{noise(.09,.09,420);tone(120,.1,"sine",.06,-40);});
SFX.ladder=()=>_layer(()=>{noise(.06,.05,1100);tone(300*_pitch(),.06,"triangle",.03,60);});
SFX.pickup=()=>_layer(()=>{tone(1560,.1,"triangle",.08,520);tone(2093,.14,"sine",.06,200,.05);});
SFX.bell=()=>_layer(()=>{tone(1046,1.1,"sine",.08,-12);tone(1568,.8,"sine",.04,-8,.02);});
/* v7.1 SFX berlapis lebih kaya: UI, dialog, musuh per jenis, jebakan, koin */
SFX.ui=()=>_layer(()=>{tone(660,.07,"triangle",.06,180);noise(.03,.03,3200);});
SFX.uiBack=()=>_layer(()=>{tone(520,.08,"triangle",.055,-160);});
SFX.dialogBlip=()=>{if(_sfxVoices>5)return;tone(980+Math.random()*320,.035,"sine",.018,120);};
SFX.jump=()=>_layer(()=>{noise(.10,.05,1500);tone(300*_pitch(),.16,"sine",.075,320);tone(600,.10,"triangle",.03,300,.02);});
SFX.land=()=>_layer(()=>{noise(.10,.11,380);tone(105,.12,"sine",.08,-35);noise(.05,.05,900);});
SFX.geo=()=>_layer(()=>{tone(1560*_pitch(),.09,"triangle",.075,420);tone(2340,.12,"sine",.05,300,.045);});
SFX.trap=()=>_layer(()=>{noise(.12,.12,700);tone(190,.14,"square",.07,-80);noise(.06,.07,2600);});
SFX.enemyDie=(kind)=>_layer(()=>{
  if(kind==="beetle"||kind==="brute"||kind==="kamikaze"){ // slime: squelch basah
    tone(320*_pitch(),.22,"sine",.13,-240);noise(.18,.10,520);tone(140,.2,"sine",.09,-70,.03);}
  else if(kind==="spitter"||kind==="jumper"||kind==="bat"||kind==="archer"){ // tanaman/bunga: desis daun
    noise(.22,.11,1900);noise(.14,.07,800);tone(740*_pitch(),.16,"triangle",.05,-420);}
  else if(kind==="shield"||kind==="viking"||kind==="miniboss"||kind==="boss"){ // penyihir: dengung sihir runtuh
    tone(880,.3,"triangle",.08,-560);tone(587,.34,"sine",.07,-380,.05);noise(.2,.06,2400);}
  else if(MONSTERS[kind]){tone(300*_pitch(),.26,"sawtooth",.09,-210);noise(.2,.1,760);tone(150,.24,"sine",.08,-70,.04);}
  else{tone(520,.2,"sine",.08,-300);noise(.14,.07,1000);}
});
SFX.monster=(fx)=>_layer(()=>{
  if(fx==="slash"){noise(.09,.11,2400);tone(640,.08,"triangle",.05,-380);}
  else if(fx==="arrow"){noise(.12,.07,3000);tone(1180,.12,"sine",.04,-700);}
  else if(fx==="bullet"){noise(.07,.16,900);tone(190,.09,"square",.09,-90);}
  else if(fx==="fire"||fx==="bomb"){noise(.24,.13,620);tone(240,.26,"sawtooth",.07,190);}
  else if(fx==="magic"||fx==="soul"||fx==="summon"){tone(740,.3,"sine",.07,520);tone(1110,.34,"triangle",.05,340,.05);}
  else if(fx==="poison"||fx==="spit"||fx==="web"){noise(.16,.09,1100);tone(420,.18,"sine",.06,-210);}
  else if(fx==="teleport"){tone(1320,.24,"sine",.07,-980);noise(.18,.06,2600);}
  else if(fx==="charge"||fx==="dash"){noise(.2,.1,1500);tone(300,.18,"sawtooth",.05,260);}
  else if(fx==="slam"){noise(.3,.17,300);tone(74,.34,"sine",.16,-26);}
  else if(fx==="telegraph"){tone(980,.1,"square",.028,240);}
});
SFX.roar=()=>_layer(()=>{tone(82,.9,"sawtooth",.17,55);tone(61,1.05,"square",.12,34,.08);
  tone(123,.8,"sawtooth",.08,-40,.04);noise(.75,.09,240);noise(.4,.05,900);});
/* musik per area + ambience generatif */
const AREA_MUSIC=[
 {root:196,seq:[0,2,3,2,0,-2,0,2],wave:"sine",tempo:1.5,amb:"angin"},      // Abyss muram
 {root:261.6,seq:[0,2,4,3,5,4,2,1],wave:"sine",tempo:1.15,amb:"daun"},     // Hutan lembut
 {root:220,seq:[0,3,2,3,0,3,5,3],wave:"triangle",tempo:1.0,amb:"ombak"},   // Kota laut
 {root:329.6,seq:[0,4,7,4,9,7,4,2],wave:"triangle",tempo:1.3,amb:"kristal"},// Puncak megah
 {root:293.7,seq:[0,2,5,4,2,0,-2,0],wave:"sine",tempo:1.35,amb:"ombak"},     // Sungai Lupa
 {root:349.2,seq:[0,4,7,11,7,4,2,4],wave:"triangle",tempo:1.2,amb:"kristal"}, // Tambang es
 {root:233.1,seq:[0,3,6,3,8,6,3,1],wave:"sawtooth",tempo:.9,amb:"angin"},     // Langit Patah
 {root:174.6,seq:[0,0,3,0,5,3,0,2],wave:"square",tempo:.62,amb:"lebah"}];  // Sarang dengung ritmis
let _ambTimer=0,_stepTimer=0;
function updateMusic(dt){
  if(!AC||muted)return;
  const vol=(settings.musicVol==null?.7:settings.musicVol);
  musicTimer-=dt;
  if(musicTimer<=0){
    const boss=bossActive||miniActive||rush.active;
    const m=state==="menu"?{root:261.6,seq:[0,2,4,7,4,2,1,2],wave:"sine",tempo:1.25}:AREA_MUSIC[areaAt(player.x)];
    musicTimer=boss?.42:m.tempo;
    const semi=n=>m.root*Math.pow(2,n/12);
    if(boss){tone([110,130.8,164.8,196][noteIdx%4],.34,"triangle",.075*vol);if(noteIdx%2===0)tone(55,.5,"sine",.09*vol);}
    else{
      tone(semi(m.seq[noteIdx%m.seq.length]),m.tempo*1.05,m.wave,.042*vol);
      if(noteIdx%4===0)tone(m.root/2,2.2,"sine",.05*vol);
      if(noteIdx%8===4)tone(semi(m.seq[(noteIdx+2)%m.seq.length]+12),1.4,"sine",.02*vol);
    }
    noteIdx++;
  }
  // ambience dunia per area
  _ambTimer-=dt;
  if(_ambTimer<=0&&state==="play"){
    const amb=AREA_MUSIC[areaAt(player.x)].amb;
    _ambTimer=2.2+Math.random()*2.6;
    if(amb==="angin")noise(1.6,.028,420);
    else if(amb==="daun"){noise(1.1,.024,900);if(Math.random()<.5)tone(2400+Math.random()*900,.16,"sine",.016,700);}
    else if(amb==="ombak"){noise(2.0,.04,300);if(Math.random()<.4)noise(.5,.02,1600);}
    else if(amb==="kristal"){tone(1568+Math.random()*700,.7,"sine",.018,-60);if(Math.random()<.3)noise(.4,.012,2400);}
    else if(amb==="lebah"){tone(196,.9,"sawtooth",.014,18);tone(207,.9,"sawtooth",.011,-14,.05);}
  }
  // langkah kaki sesuai permukaan
  _stepTimer-=dt;
  if(state==="play"&&player.grounded&&Math.abs(player.vx)>120&&_stepTimer<=0){
    _stepTimer=.34;
    const a=areaAt(player.x);
    SFX.step(a===2||a===3?"air":a===6?"kayu":"rumput");
  }
}

/* ===== v7.0 ROMBAK: rintangan, mati=awal ===== */
const CRUMBLES=[
 {x:1920,y:556,w:130,h:22,type:"crumble",state:"idle",t:0},{x:3380,y:556,w:130,h:22,type:"crumble",state:"idle",t:0},
 {x:5200,y:622,w:130,h:22,type:"crumble",state:"idle",t:0},{x:6520,y:520,w:130,h:22,type:"crumble",state:"idle",t:0},
 {x:7480,y:608,w:130,h:22,type:"crumble",state:"idle",t:0},{x:8560,y:640,w:140,h:22,type:"crumble",state:"idle",t:0},
 {x:10540,y:556,w:130,h:22,type:"crumble",state:"idle",t:0},{x:11960,y:588,w:130,h:22,type:"crumble",state:"idle",t:0}];
const ROCK_DROPS=[{x:1980,y:790,t:1.2},{x:3420,y:800,t:2.1},{x:5760,y:820,t:1.6},{x:7060,y:760,t:1.0},
 {x:7980,y:760,t:2.4},{x:8920,y:790,t:1.4},{x:10880,y:800,t:1.8},{x:12080,y:800,t:2.6}];
const TURRETS=[{x:3860,y:742,t:1.4,dir:-1},{x:6120,y:762,t:2.0,dir:-1},{x:7760,y:702,t:1.2,dir:-1},
 {x:9180,y:732,t:1.7,dir:-1},{x:11280,y:742,t:1.1,dir:-1}];
spikes.push({x:2380,y:776,w:130,h:24},{x:4700,y:796,w:140,h:24},{x:6300,y:796,w:150,h:24},
 {x:7060,y:736,w:150,h:24},{x:8460,y:766,w:170,h:24},{x:10060,y:776,w:150,h:24},{x:11680,y:776,w:160,h:24});
movingPlatforms.push(
 {x:1980,y:640,w:140,h:22,ax:1980,ay:640,bx:1980,by:500,phase:0,speed:.7,dx:0,dy:0,type:"lift"},
 {x:6680,y:600,w:140,h:22,ax:6600,ay:600,bx:6820,by:600,phase:1,speed:.65,dx:0,dy:0,type:"lift"},
 {x:10260,y:640,w:140,h:22,ax:10260,ay:640,bx:10260,by:500,phase:2,speed:.75,dx:0,dy:0,type:"lift"});
function updateHazards(dt){
  for(const c of CRUMBLES){
    if(c.state==="idle"&&player.groundPlat===c){c.state="shake";c.t=.55;}
    else if(c.state==="shake"){c.t-=dt;if(Math.random()<.6)spawnParticles(c.x+rand(0,c.w),c.y+c.h,2,"#cfd8ce",60,.4,2,300);
      if(c.t<=0){c.state="gone";c.t=2.2;if(SFX.trap)SFX.trap();else noise(.15,.1,500);}}
    else if(c.state==="gone"){c.t-=dt;if(c.t<=0)c.state="idle";}
  }
  for(const r of ROCK_DROPS){
    r.t-=dt;
    if(r.t<=0){r.t=rand(2.6,4.2);
      if(Math.abs(player.x-r.x)<760){enemyShots.push({x:r.x,y:r.y-430,vx:rand(-25,25),vy:60,r:17,dmg:1,life:2.4,kind:"rock"});
        floater(r.x,r.y-450,"⚠","#ffd76a");}}
  }
  for(const t of TURRETS){
    t.t-=dt;
    if(t.t<=0){t.t=rand(2.2,3.1);
      if(Math.abs(player.x-t.x)<680){enemyShots.push({x:t.x,y:t.y,vx:t.dir*430,vy:0,r:8,dmg:1,life:2.2,kind:"sting"});if(SFX.sting)SFX.sting();}}
  }
}
function drawHazards(){
  for(const c of CRUMBLES){
    if(c.state==="gone")continue;
    const jx=c.state==="shake"?rand(-2,2):0;
    ctx.save();ctx.translate(jx,0);
    const g=ctx.createLinearGradient(0,c.y,0,c.y+c.h);
    g.addColorStop(0,"#8a7a5c");g.addColorStop(1,"#4a3f2c");
    ctx.fillStyle=g;pathRoundRect(c.x,c.y,c.w,c.h,7);ctx.fill();
    ctx.strokeStyle="rgba(255,215,106,.75)";ctx.lineWidth=1.6;pathRoundRect(c.x,c.y,c.w,c.h,7);ctx.stroke();
    ctx.strokeStyle="rgba(20,14,8,.7)";ctx.beginPath();
    ctx.moveTo(c.x+18,c.y+3);ctx.lineTo(c.x+34,c.y+c.h-3);ctx.moveTo(c.x+c.w-26,c.y+3);ctx.lineTo(c.x+c.w-42,c.y+c.h-3);ctx.stroke();
    ctx.restore();
  }
  for(const r of ROCK_DROPS){ // bayangan telegraph batu jatuh
    if(Math.abs(player.x-r.x)>900)continue;
    ctx.save();ctx.globalAlpha=.35+.25*Math.sin(time*6);
    ellipse(r.x,r.y-4,30,7,"rgba(0,0,0,.8)");ctx.restore();
  }
  for(const t of TURRETS){
    ctx.save();ctx.translate(t.x,t.y);
    ctx.fillStyle="#3a2c18";pathRoundRect(-16,-34,32,36,8);ctx.fill();
    ctx.strokeStyle="#ffd76a";ctx.lineWidth=1.6;pathRoundRect(-16,-34,32,36,8);ctx.stroke();
    ctx.fillStyle=t.t<.45?"#ff5a3c":"#ffd76a";ctx.beginPath();ctx.arc(t.dir*8,-18,5,0,TAU);ctx.fill();
    ctx.strokeStyle="#c9a7ff";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(t.dir*26,-18);ctx.stroke();
    ctx.restore();
  }
}
/* MATI = KEMBALI KE AWAL PERJALANAN (override die) */
function die(){
  if(player.dead)return;player.dead=true;player.deadT=0;state="dead";SFX.death();playVoice("death",.8);
  shake=Math.max(shake,12);buzz(140);
  spawnParticles(player.x+12,player.y+22,80,"#101820",280,1.3,5,120);
  spawnParticles(player.x+12,player.y+22,40,"#dff7ef",190,1,3,-40);
  const lostGeo=player.geo,fragsLost=fragCount(),runSecs=Math.floor(runTime);
  save.deaths=(save.deaths||0)+1;
  if(rush.active){rush.active=false;bossGate.open=true;bossActive=miniActive=false;bossRef=null;}
  save.shade={x:clamp(player.x,80,WORLD_W-120),y:clamp(player.y,120,760),geo:lostGeo};
  // reset run: fragmen, kemampuan, geo, boss, quest — skin/pengaturan/pencapaian tetap
  const keep={skin:save.skin,skinsUnlocked:save.skinsUnlocked,achievements:save.achievements,
    deaths:save.deaths,bossRushBest:save.bossRushBest,shade:save.shade,ng:story().ng};
  const fresh=defaultSave();
  Object.assign(save,fresh,{skin:keep.skin,skinsUnlocked:keep.skinsUnlocked,
    achievements:keep.achievements,deaths:keep.deaths,bossRushBest:keep.bossRushBest,shade:keep.shade});
  save.story.intro=true;save.story.ng=keep.ng;
  player.geo=0;secretWall.broken=false;lever.on=false;cityGate.open=false;
  persist();
  setTimeout(()=>{
    state="panel";
    openPanel("Kau tumbang","Kembali ke awal perjalanan",
     `<p>Jiwa Raka retak dan terlempar ke <b>Gerbang Abyss</b>. Tujuh hari dimulai lagi dari nol.</p>
      <div class="stats"><div class="stat"><b>${fragsLost}/7</b>Fragmen hilang</div>
      <div class="stat"><b>◆ ${lostGeo}</b>Geo dibawa bayangan</div>
      <div class="stat"><b>${fmtTime(runSecs)}</b>Waktu run</div>
      <div class="stat"><b>${save.deaths}</b>Total kematian</div></div>
      <p>Bayanganmu menunggu di tempat kau tumbang — kalahkan dia untuk merebut geo bonus. Skin, pengaturan, dan pencapaian tetap aman.</p>`,
     [{label:"MULAI DARI AWAL",main:true,fn:()=>{player.dead=false;startGame(false);
        toast("<b>Hari pertama lagi.</b> Raka, jangan mati konyol.",3200);}},
      {label:"MENU UTAMA",fn:()=>{player.dead=false;state="menu";
        $("panel").classList.add("hidden");$("menu").classList.remove("hidden");refreshMenu();}}],
     "play",null);
    $("panelBack").style.display="none";
    const restore=()=>{$("panelBack").style.display="";};
    document.querySelectorAll("#panelActions .panelBtn").forEach(b=>b.addEventListener("click",restore));
  },1500);
}
window.GEBUKARA.version="7.5.0";
window.GEBUKARA.hazards=()=>({crumbles:CRUMBLES.length,turrets:TURRETS.length,rockDrops:ROCK_DROPS.length});

/* Summer game-feel: audio ducking sesaat saat pukulan berat */
function duckAudio(amount=.4){
  if(!AC||!master||muted)return;
  const t=AC.currentTime,base=masterAudioLevel();
  try{master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(base*(1-amount),t);
    master.gain.linearRampToValueAtTime(base,t+.28);}catch(e){}
}

/* ===== v7.1 ASET BARU: hero sample idle/walk, Slimes, Plant Animations,
   BlueWizard, Mossy Tileset (pack dari Farhan, tanpa file lisensi di zip) ===== */
const CREATURE_ROWS={slimeGreen:[0,12],slimeOrange:[1,12],plant1:[2,8],plant2:[3,8],plant3:[4,8],
  plant4:[5,8],plant5:[6,8],plant6:[7,8],plant7:[8,8],plantPoison:[9,8],plantWind:[10,8],
  plantJump:[11,8],plantJump2:[12,8],blueFlower:[13,8],blueFlower2:[14,8],
  wizIdle:[15,12],wizWalk:[16,12],wizJump:[17,8],wizDash:[18,8],wizDashFx:[19,8]};
function drawCreature(name,frame,cx,feetY,h,face=1,opts={}){
  const meta=CREATURE_ROWS[name];if(!meta||!IMG_OK.creatures)return false;
  const f=((Math.floor(frame)%meta[1])+meta[1])%meta[1];
  const img=opts.white?creaturesWhite:opts.gold?creaturesGold:IMG.creatures;
  ctx.save();
  if(opts.alpha!==undefined)ctx.globalAlpha=opts.alpha;
  if(opts.dark)ctx.filter="brightness(.45) saturate(.6)";
  ctx.translate(cx,feetY);ctx.scale(face,1);
  ctx.drawImage(img,f*128,meta[0]*128,128,128,-h/2,-h,h,h);
  ctx.restore();return true;
}
const MOSSY={bgTall:[0,0,158,606],bgHill:[158,0,302,309],bgBlob:[460,0,216,490],bgMound:[676,0,302,164],
  hillBig:[978,0,331,230],hillTop:[1309,0,331,141],hillLow:[1640,0,331,114],bush:[0,606,108,106],
  bush2:[108,606,93,114],platLong:[201,606,460,103],platMid:[661,606,403,116],platTop:[1064,606,345,148],
  platSide:[1409,606,158,329],hangLeaf:[1567,606,93,300],hangLeaf2:[1660,606,93,250],
  hangMoss:[1753,606,108,318],hangMoss2:[1861,606,108,318],hangCurl:[0,935,158,106],
  rock:[158,935,216,119],rock2:[374,935,187,162],rock3:[561,935,201,91],thorn:[762,935,244,104],
  thorn2:[1006,935,216,142],thornArch:[1222,935,172,160],root:[1394,935,86,303],root2:[1480,935,86,296],
  root3:[1566,935,86,300],grass:[1652,935,93,103],sprout:[1745,935,79,104],tileBlock:[0,1238,259,260]};
function drawMossy(name,dx,dy,dw,dh,alpha=1,flip=false){
  const m=MOSSY[name];if(!m||!IMG_OK.mossy)return false;
  ctx.save();ctx.globalAlpha=alpha;
  if(flip){ctx.translate(dx+dw,dy);ctx.scale(-1,1);ctx.drawImage(IMG.mossy,m[0],m[1],m[2],m[3],0,0,dw,dh);}
  else ctx.drawImage(IMG.mossy,m[0],m[1],m[2],m[3],dx,dy,dw,dh);
  ctx.restore();return true;
}
/* Hero baru Ara (sample idle/walk): sprite hadap kiri, kaki di dasar sel */
function drawHeroNew(anim,frame,cx,feetY,h,face=1,opts={}){
  if(!IMG_OK.hero)return false;
  const img=opts.white?heroWhite:IMG.hero;
  const w=h*48/60;
  ctx.save();
  if(opts.alpha!==undefined)ctx.globalAlpha=opts.alpha;
  if(opts.dark)ctx.filter="brightness(.4)";
  ctx.translate(cx,feetY);ctx.scale(-face,1); // sprite asli hadap kiri
  if(anim==="walk"){const f=((Math.floor(frame)%24)+24)%24;
    ctx.drawImage(img,f*48,60,48,60,-w/2,-h,w,h);}
  else{const f=((Math.floor(frame)%10)+10)%10;
    ctx.drawImage(img,f*48,0,48,60,-w/2,-h,w,h);}
  ctx.restore();return true;
}
function drawAraCloak(cx,feetY,face,opts={}){
  // jubah + syal prosedural berayun di belakang Ara (antisipasi/follow-through)
  const vx=opts.vx||0,vy=opts.vy||0,dash=opts.dash||0,slash=opts.slash||0;
  const wave=Math.sin(time*4.2)*5+Math.sin(time*7.1)*2;
  const back=face*(26+Math.min(46,Math.abs(vx)*.07)+dash*30+slash*12);
  ctx.save();ctx.translate(cx,feetY);
  for(let layer=0;layer<2;layer++){
    const g=ctx.createLinearGradient(0,-84,0,0);
    g.addColorStop(0,layer?"#1b2a4a":"#2a3f6e");g.addColorStop(1,layer?"#0a1226":"#14213f");
    ctx.fillStyle=g;ctx.beginPath();
    ctx.moveTo(-face*4,-80+layer*4);
    ctx.bezierCurveTo(-back*.7,-72,-back-wave,-38+vy*.02,-back*.82-wave*.6,-4+Math.sin(time*3.4+layer)*3);
    ctx.quadraticCurveTo(-face*14,-12-layer*3,face*8,-3);
    ctx.bezierCurveTo(face*14,-30,face*10,-62,-face*4,-80+layer*4);
    ctx.closePath();ctx.fill();
    ctx.strokeStyle=layer?"rgba(232,200,119,.35)":"rgba(232,200,119,.8)";
    ctx.lineWidth=layer?1.2:2;ctx.beginPath();
    ctx.moveTo(-back*.82-wave*.6,-4+Math.sin(time*3.4+layer)*3);
    ctx.quadraticCurveTo(-face*14,-12-layer*3,face*8,-3);ctx.stroke();
  }
  // syal merah berkibar
  ctx.strokeStyle="#c1273a";ctx.lineWidth=6;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(-face*6,-76);
  ctx.quadraticCurveTo(-back*.8,-72+wave*.5,-back*1.25,-58+wave);
  ctx.stroke();
  ctx.strokeStyle="#ff8a7a";ctx.lineWidth=2;ctx.beginPath();
  ctx.moveTo(-face*6,-78);
  ctx.quadraticCurveTo(-back*.8,-74+wave*.5,-back*1.22,-60+wave);
  ctx.stroke();
  ctx.restore();
}
function drawAraSword(cx,feetY,face,angle,alpha=1){
  // pedang cahaya di tangan: pose mengikuti combo/idle/air
  const hx=cx+face*20,hy=feetY-52;
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(hx,hy);ctx.scale(face,1);ctx.rotate(angle);
  const g=ctx.createLinearGradient(0,0,62,0);
  g.addColorStop(0,"#8fa9a0");g.addColorStop(.4,"#ffffff");g.addColorStop(1,"#b8ffe9");
  ctx.shadowColor="#b8ffe9";ctx.shadowBlur=10;
  ctx.fillStyle=g;ctx.beginPath();
  ctx.moveTo(2,-3.6);ctx.lineTo(48,-1.8);ctx.lineTo(64,0);ctx.lineTo(48,2.4);ctx.lineTo(2,3.8);
  ctx.closePath();ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle="#d8a94e";ctx.fillRect(-3,-6,5,12);
  ctx.fillStyle="#3a2c18";ctx.fillRect(-10,-2.4,7,4.8);
  ctx.restore();
}
function drawPlayer(){
  if(!(save&&save.skin==="ara")||!IMG_OK.hero)return drawPlayerOld71();
  ellipse(player.x+12,player.y+46,25,6,"rgba(0,0,0,.38)");
  glowCircle(player.x+12,player.y+20,104,"#b8ffe9",.14);
  for(const a of afterimages){
    drawAraCloak(a.x+12,a.y+44,a.face,{vx:a.face*500,dash:1});
    drawHeroNew("walk",time*18,a.x+12,a.y+44,92,a.face,{alpha:a.life*1.2});
  }
  const moving=Math.abs(player.vx)>34;
  const slashP=player.slashAnimT<.30?clamp(player.slashAnimT/.30,0,1):1;
  const slashing=player.slashTime>0;
  const step=player.lastSlashStep||0;
  let anim="idle",frame=time*5;
  if(player.dead){anim="idle";frame=9;}
  else if(player.dashTime>0){anim="walk";frame=time*26;}
  else if(slashing){anim="walk";frame=[16,6,20][step]+slashP*5;}
  else if(player.focusTime>0||(player.focusHeld>.28&&player.grounded)){anim="idle";frame=3;}
  else if(!player.grounded){anim="walk";frame=player.vy<-70?4:player.vy>260?15:10;}
  else if(moving){anim="walk";frame=player.runPhase*3.4;}
  player.anim="ara-"+anim+(slashing?"-combo"+(step+1):"");
  // pose badan: antisipasi -> ayunan -> follow-through per langkah combo
  const ease=slashP<.3?slashP/.3:1-(slashP-.3)/.7; // naik cepat, pulih halus
  const slashRot=slashing?[.34,-.30,.5][step]*Math.sin(slashP*Math.PI):0;
  const slashLunge=slashing?player.face*[9,7,15][step]*Math.sin(slashP*Math.PI):0;
  const hurtRot=player.hurtT>0?-player.face*.22*(player.hurtT/.28):0;
  const lean=clamp(player.vx*.00022,-.09,.09)
    +(player.grounded&&moving?Math.sin(player.runPhase*2)*.02:clamp(player.vy*.00006,-.05,.07))
    +slashRot+hurtRot;
  const breathe=player.grounded&&!moving&&!slashing?Math.sin(time*2.1)*.016:0;
  const focusCrouch=player.focusTime>0?.10:0;
  const dashStretch=player.dashTime>0?.16:0;
  const sq=(player.squash||0)+focusCrouch;
  const blink=player.invuln>0&&player.dashTime<=0&&!player.dead&&Math.floor(time*18)%2===0;
  if(player.charging&&player.chargeT>.25)glowCircle(player.x+12,player.y+22,58+player.chargeT*46,"#ffd76a",.5);
  const cx=player.x+12+slashLunge,feetY=player.y+44;
  drawAraCloak(cx,feetY,player.face,{vx:player.vx,vy:player.vy,
    dash:player.dashTime>0?1:0,slash:slashing?ease:0});
  ctx.save();ctx.translate(cx,feetY);
  ctx.rotate(player.dead?Math.min(1.4,player.deadT*2):lean);
  ctx.scale(1+sq+breathe*.4+dashStretch,1-sq+breathe-dashStretch*.55);
  ctx.translate(-cx,-feetY);
  drawHeroNew(anim,frame,cx,feetY,92,player.face,
    {alpha:player.dead?Math.max(.25,1-player.deadT*.5):blink?.45:1,white:player.hurtT>.16});
  ctx.restore();
  // pedang: idle terseret santai, lari berayun, udara terangkat, combo berputar
  let swordA;
  if(slashing){
    const sweep=[-1.7,1.5,-2.1][step],end=[1.15,-1.35,1.7][step];
    swordA=sweep+(end-sweep)*(slashP<.5?2*slashP*slashP:1-Math.pow(-2*slashP+2,2)/2);
    if(player.slashDir==="up")swordA=-1.9+slashP*1.5;
    if(player.slashDir==="down")swordA=1.2-slashP*.7;
  }
  else if(player.dead)swordA=1.35;
  else if(player.dashTime>0)swordA=-.25;
  else if(!player.grounded)swordA=player.vy<-70?-.85:-.15;
  else if(player.focusTime>0)swordA=.95;
  else if(moving)swordA=.55+Math.sin(player.runPhase*2)*.28;
  else swordA=.72+Math.sin(time*2.1)*.07;
  if(!player.dead||player.deadT<1.2)
    drawAraSword(cx,feetY,player.face,swordA,blink?.45:1);
  drawSlashArc();
  if(player.focusTime>0){
    ctx.strokeStyle="rgba(184,255,233,.85)";ctx.lineWidth=3;ctx.beginPath();
    ctx.arc(player.x+12,player.y+22,38,-Math.PI/2,-Math.PI/2+TAU*clamp(player.focusTime/(hasCharm("focus")?.42:.82),0,1));ctx.stroke();
    glowCircle(player.x+12,player.y+24,66,"#b8ffe9",.32);
  }
}
/* NPC: BlueWizard + tanaman */
function drawNPC(n){
  if(!IMG_OK.creatures)return drawNPCOld71(n);
  const face=n.x<player.x?1:-1;
  ellipse(n.x,n.y+3,24,6,"rgba(0,0,0,.35)");
  glowCircle(n.x,n.y-44,62,n.kind==="elder"?"#d9b8ff":n.kind==="pencatat"?"#a8dcff":"#b8ffb0",.30);
  const bob=Math.sin(time*2+n.x)*2;
  if(n.kind==="pencatat")drawCreature("wizIdle",time*7+n.x,n.x,n.y+bob,134,face,{dark:true});
  else if(n.kind==="elder")drawCreature("wizIdle",time*6+n.x,n.x,n.y+bob,114,face,{});
  else if(n.kind==="merchant"){drawCreature("wizWalk",time*4+n.x,n.x,n.y,108,face,{});
    drawCreature("blueFlower",time*6+n.x,n.x+54,n.y,66,1,{});}
  else drawCreature("wizIdle",time*6+n.x,n.x,n.y+bob,118,face,{});
  drawNameTag(n);
}
/* Latar: Mossy hills/siluet + tanaman gantung, tint per area */
function drawBackground(){
  if(!IMG_OK.mossy)return drawBackgroundOld71();
  const a=AREAS[areaAt(cam.x+viewW/2)];
  const g=ctx.createLinearGradient(0,0,0,viewH);
  g.addColorStop(0,a.sky[0]);g.addColorStop(.55,a.sky[1]);g.addColorStop(1,a.sky[2]);
  ctx.fillStyle=g;ctx.fillRect(0,0,viewW,viewH);
  const mx=viewW*.78-(cam.x*.015%80),my=viewH*.16;
  glowCircle(mx,my,190,a.glow,.30);ellipse(mx,my,40,40,"rgba(244,248,238,.88)");
  ellipse(mx-14,my-8,34,34,a.sky[0]+"cc");
  const groundScreen=a.groundY-cam.y;
  const horizon=clamp(groundScreen+30,viewH*.55,viewH*1.05);
  // latar hutan Canva v7.2: parallax lambat di area hutan
  if(IMG_OK.latar&&(a.name==="GERBANG ABYSS"||a.name==="HUTAN JAMUR"||a.name==="SARANG RATU LEBAH")){
    const lw=Math.max(viewW*1.6,viewH*1.77),lh=lw*723/1280;
    const lx=-((cam.x*.12)%lw);
    ctx.save();ctx.globalAlpha=.82;
    for(let x=lx-lw;x<viewW+lw;x+=lw)ctx.drawImage(IMG.latar,x,horizon-lh+40,lw,lh);
    ctx.restore();
    ctx.fillStyle=a.tint;ctx.fillRect(0,0,viewW,viewH);
  }
  // siluet jauh Mossy (parallax .18)
  const far=[["bgTall",190,560],["bgBlob",300,430],["bgHill",460,300],["bgMound",460,210]];
  let fx=-((cam.x*.18)%1500)-300;
  for(let k=0;k<4;k++)for(const[name,w,h]of far){
    drawMossy(name,fx,horizon-h,w,h,.55,k%2===1);fx+=w*.82;}
  // bukit Mossy dekat (parallax .38)
  const near=[["hillBig",520,300],["hillTop",520,200],["hillLow",520,170]];
  let nx=-((cam.x*.38)%1400)-260;
  for(let k=0;k<4;k++)for(const[name,w,h]of near){
    drawMossy(name,nx,horizon-h+16,w,h,.88,k%2===0);nx+=w*.8;}
  ctx.fillStyle=a.tint;ctx.fillRect(0,0,viewW,viewH);
  // tanaman gantung dari atas (parallax .5)
  const hangs=["hangLeaf","hangMoss","hangLeaf2","hangMoss2","hangCurl"];
  let hx=-((cam.x*.5)%760)-80;
  for(let i=0;hx<viewW+160;i++,hx+=190){
    const name=hangs[Math.abs(Math.floor(cam.x*.5/190)+i)%hangs.length];
    const h=name==="hangCurl"?110:230+hash(i*7+Math.floor(cam.x*.5/190))*90;
    drawMossy(name,hx,-6,h*.34,h,.8,i%2===1);
  }
  // kabut lembut
  ctx.save();
  for(let i=0;i<3;i++){const y=viewH*(.55+i*.16)+Math.sin(time*.25+i)*8;
    const mg=ctx.createLinearGradient(0,y-34,0,y+34);
    mg.addColorStop(0,"rgba(220,245,238,0)");mg.addColorStop(.5,"rgba(220,245,238,.10)");mg.addColorStop(1,"rgba(220,245,238,0)");
    ctx.fillStyle=mg;ctx.fillRect(0,y-34,viewW,68);}
  ctx.restore();
}
/* Platform/tanah: strip lumut Mossy di permukaan, tanah gelap menyatu */
function drawPlatform(s){
  if(!IMG_OK.mossy)return drawPlatformOld71(s);
  const a=AREAS[areaAt(s.x+s.w/2)];
  const crystal=s.type==="crystal"||s.type==="crystalLift";
  const honey=s.type==="honey"||s.type==="hiveWall";
  if(s.h<=34){
    ctx.fillStyle="rgba(0,0,0,.38)";pathRoundRect(s.x+4,s.y+16,s.w,13,8);ctx.fill();
    const pg=ctx.createLinearGradient(0,s.y,0,s.y+26);
    pg.addColorStop(0,crystal?"#57497e":honey?"#a8730f":"#2c3a32");pg.addColorStop(1,"#0d1613");
    ctx.fillStyle=pg;pathRoundRect(s.x,s.y+2,s.w,24,10);ctx.fill();
    // lumut Mossy menutupi permukaan, dipotong rapi selebar platform
    ctx.save();ctx.beginPath();ctx.rect(s.x-2,s.y-40,s.w+4,54);ctx.clip();
    const stripW=Math.max(240,s.w);
    for(let x=s.x-10;x<s.x+s.w;x+=stripW*.92)
      drawMossy("platMid",x,s.y-34,stripW,76,1);
    ctx.restore();
    if(crystal){ctx.fillStyle="rgba(201,167,255,.35)";pathRoundRect(s.x,s.y-4,s.w,8,4);ctx.fill();}
    if(honey){ctx.fillStyle="rgba(255,207,94,.5)";pathRoundRect(s.x,s.y-4,s.w,8,4);ctx.fill();}
    return;
  }
  const depth=Math.min(s.h,420);
  const g=ctx.createLinearGradient(0,s.y,0,s.y+depth);
  g.addColorStop(0,crystal?"#453a63":honey?"#5a411a":"#2e3d34");
  g.addColorStop(.2,crystal?"#2e2747":honey?"#3d2c11":"#1f2b25");
  g.addColorStop(.6,"#121c19");g.addColorStop(1,"#060c0f");
  ctx.fillStyle=g;ctx.fillRect(s.x,s.y,s.w,s.h);
  ctx.save();ctx.beginPath();ctx.rect(s.x,s.y,s.w,s.h);ctx.clip();
  // akar Mossy menjuntai di bawah permukaan
  for(let x=s.x+40;x<s.x+s.w-40;x+=300){
    const n=hash(x*.83);
    drawMossy(n>.5?"root":"root2",x,s.y+6,64,210+n*90,.5,n>.75);
  }
  for(let i=0;i<Math.min(70,s.w/30);i++){
    const x=s.x+hash(s.x*.7+i*13.7)*s.w;
    const y=s.y+40+hash(i*7.3+s.y)*Math.min(s.h-40,280);
    ellipse(x,y,16+hash(i*3.1)*40,7+hash(i*3.1)*12,i%3?"rgba(255,255,255,.016)":"rgba(0,0,0,.09)");
  }
  const shade=ctx.createLinearGradient(0,s.y,0,s.y+depth);
  shade.addColorStop(0,"rgba(0,0,0,0)");shade.addColorStop(.45,"rgba(2,9,11,.45)");shade.addColorStop(1,"rgba(1,5,7,.93)");
  ctx.fillStyle=shade;ctx.fillRect(s.x,s.y,s.w,s.h);
  ctx.fillStyle=a.tint;ctx.fillRect(s.x,s.y+12,s.w,s.h-12);
  ctx.restore();
  // permukaan lumut Mossy menyatu sepanjang tanah
  ctx.save();ctx.beginPath();ctx.rect(s.x-4,s.y-46,s.w+8,66);ctx.clip();
  for(let x=s.x-30;x<s.x+s.w;x+=510)
    drawMossy("platLong",x,s.y-40,560,98,1,hash(x)>.5);
  ctx.restore();
  if(crystal){ctx.fillStyle="rgba(201,167,255,.30)";ctx.fillRect(s.x,s.y-3,s.w,7);}
  if(honey){ctx.fillStyle="rgba(255,207,94,.42)";ctx.fillRect(s.x,s.y-3,s.w,7);
    ctx.fillStyle="rgba(255,215,106,.9)";
    for(let x=s.x+12;x<s.x+s.w;x+=44){const dl=10+hash(x)*20;
      ctx.beginPath();ctx.moveTo(x,s.y+3);ctx.lineTo(x+7,s.y+3);ctx.lineTo(x+3.5,s.y+3+dl);ctx.closePath();ctx.fill();}}
}
/* Pohon lama -> siluet Mossy + tanaman animasi di tanah */
function drawTreesBack(){
  if(!IMG_OK.mossy)return drawTreesBackOld71();
  const start=Math.floor((cam.x*.82-500)/430)*430;
  for(let x=start;x<cam.x*.82+viewW+500;x+=430){
    const n=hash(x*.13),area=areaAt(x+215),a=AREAS[area];
    const dx=x+cam.x*.18+(n-.5)*120,baseY=a.groundY+24;
    const name=n>.66?"bgTall":n>.33?"bgBlob":"hillBig";
    const h=410+n*210,w=name==="hillBig"?h*1.45:h*.42;
    ellipse(dx+w/2,baseY-4,w*.4,12,"rgba(0,0,0,.4)");
    drawMossy(name,dx,baseY-h,w,h,.96,n>.5);
  }
}
function drawPropsDecor(){
  if(!IMG_OK.mossy)return drawPropsDecorOld71();
  const start=Math.floor(cam.x/300)*300;
  const plants=["plant1","plant2","plant3","plant4","plant5","plant6","plant7","plantWind","blueFlower","blueFlower2"];
  for(let x=start;x<cam.x+viewW+300;x+=300){
    const n=hash(x*.61),area=areaAt(x),gy=AREAS[area].groundY;
    if(n<.72&&IMG_OK.creatures){
      const name=plants[Math.floor(hash(x*1.3)*plants.length)];
      const h=name.startsWith("blue")?94:80+hash(x*2.1)*46;
      ellipse(x+60,gy+3,26,6,"rgba(0,0,0,.35)");
      drawCreature(name,time*7+x,x+60,gy+4,h,hash(x*3)>.5?1:-1,{alpha:.96});
    }
    if(n>.35){
      const prop=n>.8?"rock2":n>.62?"bush":n>.48?"grass":"sprout";
      const w=prop.startsWith("rock")?164:106,h=prop.startsWith("rock")?108:96;
      ellipse(x+190,gy+3,w*.36,7,"rgba(0,0,0,.38)");
      drawMossy(prop,x+190-w/2,gy+4-h,w,h,.97,n>.7);
    }
  }
}
function drawSpikes(s){
  if(!IMG_OK.mossy)return drawSpikesOld71(s);
  ctx.save();ctx.beginPath();ctx.rect(s.x-4,s.y-26,s.w+8,s.h+30);ctx.clip();
  for(let x=s.x-16;x<s.x+s.w;x+=150)
    drawMossy(hash(x)>.5?"thorn":"thorn2",x,s.y-22,170,64,1,hash(x*2)>.5);
  ctx.restore();
}
function drawSpring(s){
  if(!IMG_OK.creatures)return drawSpringOld71(s);
  glowCircle(s.x,s.y-30,62,"#b8ffb0",.3);
  drawCreature("plantJump",time*9+s.x,s.x,s.y+4,86,1,{});
}
function drawGeoRock(r){
  if(save&&save.rocks.includes(r.id))return;
  if(!IMG_OK.mossy)return drawGeoRockOld71(r);
  ellipse(r.x,r.y+3,38,8,"rgba(0,0,0,.4)");
  drawMossy("rock3",r.x-52,r.y-72,104,76,1);
  [[-14,-44],[10,-56],[18,-24],[-2,-18]].forEach(p=>{ellipse(r.x+p[0],r.y+p[1],5,7,"#ffe2a0");glowCircle(r.x+p[0],r.y+p[1],18,"#ffe2a0",.3);});
}
function drawGate(g,color="#8fb7aa"){
  if(g.open)return;
  if(!IMG_OK.mossy)return drawGateOld71(g,color);
  ctx.save();ctx.beginPath();ctx.rect(g.x-8,g.y,g.w+16,g.h);ctx.clip();
  for(let y=g.y-30;y<g.y+g.h;y+=110)
    drawMossy("tileBlock",g.x-46,y,128,128,.96);
  ctx.fillStyle="rgba(10,26,30,.35)";ctx.fillRect(g.x,g.y,g.w,g.h);
  ctx.restore();
  drawMossy("thornArch",g.x-34,g.y-16,g.w+68,84,.9);
  ctx.strokeStyle="rgba(232,200,119,.8)";ctx.lineWidth=2;ctx.strokeRect(g.x+3,g.y+3,g.w-6,g.h-6);
}
