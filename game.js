"use strict";
/* ============================================================
   GEBUKARA v4.0 — metroidvania side-scrolling.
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
const WORLD_W = 9450, WORLD_H = 1180;
const SAVE_KEY = "gebukara3_save", MUTE_KEY = "gebukara3_muted";
const AREAS = [
  {x0:0,    x1:2150, name:"GERBANG ABYSS",   sub:"tempat para pengembara turun", sky:["#0a2230","#123a44","#07131c"], far:"#173f4a", mid:"#102e39", glow:"#9fe8d8", ground:"#26343a", edge:"#7fc7ad", tint:"rgba(16,52,74,.34)", tree:2, groundY:790},
  {x0:2150, x1:4320, name:"HUTAN JAMUR",     sub:"spora mengingat setiap langkah", sky:["#10251f","#1b4638","#071711"], far:"#1d4c3a", mid:"#14352a", glow:"#b8ffb0", ground:"#2a3a2c", edge:"#a9e58a", tint:"rgba(20,70,40,.10)", tree:0, groundY:800},
  {x0:4320, x1:6820, name:"KOTA TENGGELAM",  sub:"hujan tidak pernah benar-benar berhenti", sky:["#102638","#23465e","#081725"], far:"#294d66", mid:"#1a3549", glow:"#a8dcff", ground:"#2b3540", edge:"#8fc3dd", tint:"rgba(30,70,110,.32)", tree:6, groundY:820},
  {x0:6820, x1:9450, name:"PUNCAK KRISTAL",  sub:"cahaya terakhir sebelum pulang", sky:["#211a38","#3a2c5c","#100b24"], far:"#46356e", mid:"#2d214c", glow:"#d9b8ff", ground:"#332d47", edge:"#c9a7ff", tint:"rgba(84,56,150,.30)", tree:4, groundY:760}
];
const CHARMS = {
  reach:{name:"Jimat Jangkauan", icon:"⚔", notch:1, desc:"Ayunan pedang paku lebih panjang."},
  soul:{name:"Jimat Jiwa Rakus", icon:"✦", notch:1, desc:"Memukul musuh mengisi jiwa lebih cepat."},
  focus:{name:"Jimat Fokus Tenang", icon:"◎", notch:2, desc:"Fokus menyembuhkan jauh lebih cepat."},
  steps:{name:"Jimat Langkah Ringan", icon:"≫", notch:1, desc:"Berlari lebih cepat dan dash lebih sigap."},
  thorn:{name:"Jimat Kulit Duri", icon:"✿", notch:2, desc:"Duri dan jurang tidak melukai; hanya memantulkanmu."}
};

/* ---------------- Sprite assets (v4) ----------------
   knight.png  : Fantasy Knight (aamatniekss), frame 120x80,
                 karakter x44-65 y42-80, kaki di y80, hadap kanan.
   mobs.png    : Legacy Fantasy mobs, sel 96x80 frame di bawah-tengah.
   forest.png  : tiles/buildings/tree-assets/props/hive/interior.
   background.png: langit 480x272 di (0,0), deretan pohon (0,272,896,256).
   trees.png   : 4 pohon besar 448x400 (hijau, gelap, emas, merah). */
const ASSET_FILES={knight:"assets/knight.png",mobs:"assets/mobs.png",forest:"assets/forest.png",background:"assets/background.png",trees:"assets/trees.png"};
const IMG={},IMG_OK={};
let assetsLoaded=0,assetsFailed=0;
const KNIGHT_ANIM={idle:[0,10],run:[1,10],attack:[2,4],attack2:[3,6],dash:[4,2],roll:[5,12],jump:[6,3],fall:[7,3],hit:[8,1],death:[9,10],wallslide:[10,3],crouch:[11,3],
  bossIdle:[12,10],bossRun:[13,10],bossAttack:[14,4],bossAttack2:[15,6],bossHit:[16,1],bossDeath:[17,10]};
const MOB_ANIM={boarIdle:[0,4,48,32],boarWalk:[1,6,48,32],boarRun:[2,6,48,32],boarHit:[3,4,48,32],
  beeFly:[4,4,64,64],beeAttack:[5,4,64,64],beeHit:[6,4,64,64],
  snailWalk:[7,8,48,32],snailHide:[8,8,48,32],snailDead:[9,8,48,32],
  charIdle:[10,4,64,80],charRun:[11,8,80,80],charAttack:[12,8,96,80],charDead:[13,10,64,64]};
const FOREST_OFF={tiles:[0,0],buildings:[400,0],treeAssets:[800,0],props:[1136,0],hive:[0,400],interior:[192,400]};
let knightWhite=null,mobsWhite=null,knightDark=null;
function tintedCopy(img,color){
  const c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;
  const g=c.getContext("2d");g.drawImage(img,0,0);
  g.globalCompositeOperation="source-atop";g.fillStyle=color;g.fillRect(0,0,c.width,c.height);
  return c;
}
function assetsReady(){return IMG_OK.knight&&IMG_OK.mobs&&IMG_OK.forest;}
function loadAssets(){
  const names=Object.keys(ASSET_FILES),total=names.length;
  const done=()=>{
    const pct=Math.round((assetsLoaded+assetsFailed)/total*100);
    const fill=document.getElementById("loadFill"),lab=document.getElementById("loadPct");
    if(fill)fill.style.width=pct+"%";if(lab)lab.textContent=pct+"%";
    if(assetsLoaded+assetsFailed>=total){
      const el=document.getElementById("loading");
      if(el)setTimeout(()=>el.classList.add("done"),180);
      if(assetsFailed&&typeof toast==="function")
        setTimeout(()=>toast("Sebagian aset gagal dimuat — memakai gambar cadangan.",3200),400);
    }
  };
  names.forEach(name=>{
    const img=new Image();
    img.onload=()=>{IMG[name]=img;IMG_OK[name]=true;assetsLoaded++;
      if(name==="knight"){knightWhite=tintedCopy(img,"#ffffff");knightDark=tintedCopy(img,"rgba(16,10,34,.90)");}
      if(name==="mobs")mobsWhite=tintedCopy(img,"#ffffff");
      done();};
    img.onerror=()=>{IMG_OK[name]=false;assetsFailed++;done();};
    img.src=ASSET_FILES[name];
  });
}
/* Gambar frame knight: cx=center, feetY=kaki, s=skala, face=1 kanan. */
function drawKnight(anim,frame,cx,feetY,s,face,opts={}){
  const meta=KNIGHT_ANIM[anim];if(!meta||!IMG_OK.knight)return false;
  const f=clamp(Math.floor(frame),0,meta[1]-1);
  const img=opts.white?knightWhite:opts.dark?knightDark:IMG.knight;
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
  const img=opts.white?mobsWhite:IMG.mobs;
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
let currentArea = -1, areaTitleTimer = 0;
let particles = [], projectiles = [], enemyShots = [], geoDrops = [], floaters = [], afterimages = [], corpses = [];
let enemies = [], bossRef = null, bossActive = false, miniActive = false;
let muted = localStorage.getItem(MUTE_KEY)==="1";
let toastTimer = null;

const P = (x,y,w,h,type="stone")=>({x,y,w,h,type});
const solids = [
  // Gerbang Abyss
  P(-160,790,1760,390), P(1500,706,270,30), P(1830,622,250,30), P(2070,790,180,390),
  P(1180,762,190,28,"spikeBase"),
  // Hutan Jamur
  P(2250,800,760,380), P(2920,690,230,28), P(3220,586,300,28), P(3520,800,360,380),
  P(4270,790,260,390),
  // Kota Tenggelam
  P(4530,820,760,360), P(5010,690,230,28), P(5290,820,900,360), P(6190,820,300,360),
  P(6460,664,210,28), P(6600,506,260,28),
  // Puncak Kristal
  P(6860,760,520,420), P(7420,646,300,28,"crystal"), P(7720,760,520,420),
  P(8120,790,1330,390), P(7000,560,210,26,"crystal"), P(7280,448,200,26,"crystal")
];
const movingPlatforms = [
  {x:4780,y:700,w:150,h:24,ax:4780,ay:700,bx:4780,by:560,phase:0,speed:.55,dx:0,dy:0,type:"lift"},
  {x:5560,y:650,w:150,h:24,ax:5480,ay:650,bx:5740,by:650,phase:2,speed:.5,dx:0,dy:0,type:"lift"},
  {x:7920,y:650,w:150,h:24,ax:7860,ay:650,bx:7860,by:520,phase:1,speed:.6,dx:0,dy:0,type:"crystalLift"}
];
const spikes = [
  {x:1190,y:742,w:170,h:24},{x:3060,y:772,w:150,h:24},{x:5960,y:792,w:170,h:24},
  {x:7445,y:618,w:180,h:24},{x:7800,y:732,w:220,h:24}
];
const springs = [
  {x:1268,y:742,r:34},{x:4020,y:800,r:38},{x:4920,y:792,r:34},{x:7160,y:732,r:34}
];
const benches = [
  {id:"abyss",x:540,y:790,area:0},{id:"forest",x:2520,y:800,area:1},
  {id:"city",x:4680,y:820,area:2},{id:"crystal",x:7160,y:760,area:3}
];
const tablets = [
  {x:330,y:790,text:"Tablet retak: “Gerak dengan analog atau A/D. Lompat dengan tombol ↑ atau Space. Pedangmu mengingat arah: tahan atas/bawah lalu serang.”"},
  {x:900,y:790,text:"Tablet berlumut: “Pukul monster untuk mengisi Jiwa. Tap FOKUS untuk menembak jiwa; tahan FOKUS sambil diam untuk menyembuhkan topeng.”"},
  {x:1600,y:706,text:"Tablet kecil: “Serang ke bawah di udara untuk memantul dari musuh, jamur, dan duri. Para pengembara menyebutnya pogo.”"},
  {x:3650,y:800,text:"Tablet jamur: “Celah di depan terlalu lebar untuk lompat biasa. Dash, lalu lompat — atau lompat, lalu dash.”"},
  {x:5050,y:690,text:"Tablet kota: “Tuas membuka gerbang penjaga. Duduklah di bangku sebelum menantang yang besar.”"},
  {x:6920,y:760,text:"Tablet kristal: “Dinding yang berdenting kosong menyembunyikan sesuatu. Pukul sampai retaknya mengaku.”"}
];
const npcs = [
  {id:"elder",x:760,y:790,name:"Nenek Luma",kind:"elder",lines:["Ah… ksatria kecil berbaju zirah. Sudah lama Abyss tidak kedatangan tamu yang masih berani mengetuk.","Di timur ada Hutan Jamur. Ambil Dash di altar, lalu Kota Tenggelam akan mengajarimu terbang dua kali.","Kalau kau mati, bayanganmu akan menunggu di tempat terakhir. Kalahkan dia, ambil kembali geomu. Jangan marah padanya — dia juga kau."]},
  {id:"merchant",x:2780,y:800,name:"Miro, Pedagang Spora",kind:"merchant",lines:["Sst… geo-mu berkilau. Jimatku juga. Kita cocok.","Duduk di bangku untuk memasang jimat. Takikmu terbatas, jadi pilih seperti memilih teman seperjalanan."]}
];
const altars = [
  {id:"dash",x:3370,y:586,ability:"dash",title:"DASH TERBUKA",text:"Tekan DASH / Shift untuk melesat menembus bahaya. Sekarang celah lebar di timur bisa dilewati."},
  {id:"double",x:6340,y:820,ability:"double",title:"SAYAP PUCUK TERBUKA",text:"Tekan LOMPAT sekali lagi di udara untuk lompat ganda. Platform tinggi menuju Puncak Kristal menunggumu."}
];
const geoRocks = [
  {id:"r1",x:1080,y:790,hp:3},{id:"r2",x:2980,y:800,hp:4},{id:"r3",x:4860,y:820,hp:4},
  {id:"r4",x:6680,y:506,hp:4},{id:"r5",x:7360,y:448,hp:5},{id:"r6",x:8000,y:760,hp:4}
];
const pickups = [
  {id:"charm-focus",kind:"charm",charm:"focus",x:3035,y:646,label:"Jimat Fokus Tenang"},
  {id:"charm-thorn",kind:"charm",charm:"thorn",x:5125,y:646,label:"Jimat Kulit Duri"},
  {id:"charm-reach",kind:"charm",charm:"reach",x:7650,y:716,label:"Jimat Jangkauan",secret:true},
  {id:"mask-shard",kind:"mask",x:7790,y:716,label:"Serpih Topeng",secret:true}
];
let secretWall = {x:7560,y:646,w:44,h:114,hp:3,broken:false};
let lever = {x:5140,y:690,on:false};
let cityGate = {x:5270,y:640,w:34,h:180,open:false};
let bossGate = {x:8240,y:610,w:36,h:180,open:true};
let miniGateL = {x:5330,y:640,w:30,h:180,open:true};
let miniGateR = {x:6140,y:640,w:30,h:180,open:true};

const player = {
  x:300,y:700,w:34,h:62,vx:0,vy:0,face:1,hp:5,maxHp:5,soul:0,geo:0,
  grounded:false,coyote:0,jumpBuffer:0,jumps:0,dashTime:0,dashCd:0,dashDir:1,
  slashTime:0,slashCd:0,slashDir:"side",invuln:0,focusTime:0,focusHeld:0,dead:false,
  runPhase:0,blink:rand(2,5),cloak:[],lastSafe:{x:300,y:700},safeTimer:0,wallDir:0,
  combo:0,slashAnimT:9,hurtT:0,deadT:0,anim:"idle"
};
let save = null;
function defaultSave(){return {bench:"abyss",geo:0,abilities:{dash:false,double:false},charmsOwned:[],charmsEquipped:[],visited:[0],miniboss:false,boss:false,maskShard:false,secretWall:false,lever:false,pickups:[],rocks:[],deaths:0,startedAt:Date.now(),playTime:0,shade:null,won:false};}
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));return s&&s.bench?s:null;}catch(e){return null;}}
function persist(){if(!save)return;save.geo=player.geo;save.playTime=Math.floor(runTime);localStorage.setItem(SAVE_KEY,JSON.stringify(save));refreshMenu();}
let runTime = 0;

const keys = {};
const input = {x:0,y:0,jump:false,jumpPressed:false,attackPressed:false,dashPressed:false,focus:false,focusPressed:false,focusReleased:false,interactPressed:false};
let joyVec = {x:0,y:0,active:false,id:null};
const btnState = {jump:false,attack:false,dash:false,focus:false};

function areaAt(x){for(let i=0;i<AREAS.length;i++)if(x>=AREAS[i].x0&&x<AREAS[i].x1)return i;return 3;}
function hasCharm(id){return save&&save.charmsEquipped.includes(id);}
function notchUsed(){return save?save.charmsEquipped.reduce((s,id)=>s+(CHARMS[id]?.notch||0),0):0;}
function toast(html,ms=2600){const t=$("toast");t.innerHTML=html;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),ms);}
function showAreaTitle(i){$("areaSub").textContent=AREAS[i].sub;$("areaName").textContent=AREAS[i].name;$("areaTitle").classList.add("show");areaTitleTimer=3.2;}
function fmtTime(s){s=Math.floor(s);return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}

/* ---------------- Audio ---------------- */
let AC=null,master=null,musicTimer=0,noteIdx=0;
function ensureAudio(){if(AC){if(AC.state==="suspended")AC.resume();return;}
  try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=muted?0:.5;master.connect(AC.destination);}catch(e){}}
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
  const boss=bossActive||miniActive;musicTimer=boss?.42:1.15;
  const scaleNotes=boss?[110,130.8,164.8,196,220,261.6]:[261.6,329.6,392,493.9,587.3,783.99];
  const seq=boss?[0,0,3,2,0,4,3,1]:[0,2,4,3,5,4,2,1];
  tone(scaleNotes[seq[noteIdx%seq.length]],boss?.34:1.05,boss?"triangle":"sine",boss?.075:.045);
  if(noteIdx%4===0)tone(scaleNotes[0]/2,1.6,"sine",.05);
  noteIdx++;}

/* ---------------- Level / entities ---------------- */
const ENEMY_TEMPLATES=[
  {kind:"beetle",x:980,y:742},{kind:"bat",x:1420,y:560},{kind:"beetle",x:1880,y:742},
  {kind:"bat",x:2380,y:610},{kind:"spitter",x:2860,y:742},{kind:"bat",x:3180,y:500},
  {kind:"beetle",x:3660,y:752},{kind:"spitter",x:3740,y:752},
  {kind:"shield",x:4780,y:742},{kind:"bat",x:4960,y:540},{kind:"brute",x:5120,y:724},
  {kind:"shield",x:6560,y:458},{kind:"bat",x:7060,y:560},{kind:"spitter",x:7240,y:702},
  {kind:"brute",x:7860,y:664},{kind:"bat",x:7980,y:520}
];
function makeEnemy(kind,x,y,opts={}){
  const base={kind,x,y,w:44,h:44,vx:0,vy:0,hp:2,maxHp:2,face:-1,t:rand(0,9),state:"idle",stateT:0,flash:0,invuln:0,dead:false,geo:6,homeX:x,homeY:y,phase:1,attackCd:rand(.6,1.4),stagger:0,animT:rand(0,9),hideT:0,...opts};
  if(kind==="bat"){base.w=42;base.h=34;base.hp=base.maxHp=1;base.geo=5;}
  if(kind==="spitter"){base.w=46;base.h=58;base.hp=base.maxHp=2;base.geo=9;}
  if(kind==="shield"){base.w=48;base.h=74;base.hp=base.maxHp=5;base.geo=16;}
  if(kind==="brute"){base.w=76;base.h=96;base.hp=base.maxHp=8;base.geo=28;}
  if(kind==="shade"){base.w=38;base.h=58;base.hp=base.maxHp=6;base.geo=opts.geo||0;}
  if(kind==="miniboss"){base.w=92;base.h=118;base.hp=base.maxHp=26;base.geo=180;base.name="PENJAGA GERBANG KOTA";}
  if(kind==="boss"){base.w=104;base.h=138;base.hp=base.maxHp=48;base.geo=450;base.name="PENJAGA PUNCAK";}
  return base;
}
function resetEnemies(){
  enemies=ENEMY_TEMPLATES.map(t=>makeEnemy(t.kind,t.x,t.y));
  if(save&&save.shade)enemies.push(makeEnemy("shade",save.shade.x,save.shade.y,{geo:save.shade.geo}));
  bossRef=null;bossActive=false;miniActive=false;
  bossGate.open=true;miniGateL.open=true;miniGateR.open=true;
}
function allSolids(){
  const list=solids.concat(movingPlatforms);
  if(!secretWall.broken)list.push(secretWall);
  if(!cityGate.open)list.push(cityGate);
  if(!bossGate.open)list.push(bossGate);
  if(!miniGateL.open)list.push(miniGateL);
  if(!miniGateR.open)list.push(miniGateR);
  return list;
}
function spawnParticles(x,y,n,color,speed=160,life=.6,size=3,grav=300){
  for(let i=0;i<n&&particles.length<460;i++){const a=rand(0,TAU),s=rand(speed*.25,speed);
    particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:rand(life*.5,life),maxLife:life,color,size:rand(size*.5,size*1.4),grav});}
}
function floater(x,y,text,color="#fff"){floaters.push({x,y,text,color,life:1});}
function dropGeo(x,y,amount){
  let left=amount;
  while(left>0&&geoDrops.length<140){const v=left>=10?10:left>=5?5:1;left-=v;
    geoDrops.push({x,y,vx:rand(-150,150),vy:rand(-330,-150),value:v,t:rand(0,9),grounded:false});}
}

/* ---------------- Input ---------------- */
function resize(){
  DPR=Math.min(2,window.devicePixelRatio||1);
  VW=window.innerWidth;VH=window.innerHeight;
  canvas.width=Math.round(VW*DPR);canvas.height=Math.round(VH*DPR);
  const aspect=VW/VH;
  viewW=aspect<0.72?520:aspect<1.15?780:1040;
  viewH=viewW/aspect;scale=VW/viewW;
}
window.addEventListener("resize",resize);resize();
const keyMap={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down"};
window.addEventListener("keydown",e=>{
  ensureAudio();
  if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();
  if(e.repeat)return;keys[e.code]=true;
  if(["Space","KeyK"].includes(e.code)){input.jumpPressed=true;input.jump=true;}
  if(["KeyJ","KeyZ","KeyX"].includes(e.code))input.attackPressed=true;
  if(["ShiftLeft","ShiftRight","KeyL"].includes(e.code))input.dashPressed=true;
  if(["KeyC","KeyI"].includes(e.code)){input.focus=true;input.focusPressed=true;}
  if(e.code==="KeyE")input.interactPressed=true;
  if(e.code==="KeyM"){if(state==="play")openMap();else if(state==="map")closeMap();}
  if(e.code==="KeyN")toggleMute();
  if(e.code==="KeyP"||e.code==="Escape"){if(state==="play")openPause();else if(state==="pause"||state==="map")closePanel();}
});
window.addEventListener("keyup",e=>{keys[e.code]=false;
  if(["Space","KeyK"].includes(e.code))input.jump=false;
  if(["KeyC","KeyI"].includes(e.code)){input.focus=false;input.focusReleased=true;}
});
function bindButton(id,prop,pressedProp){
  const el=$(id);
  const down=e=>{e.preventDefault();ensureAudio();el.classList.add("pressed");btnState[prop]=true;
    if(pressedProp)input[pressedProp]=true;
    if(prop==="jump")input.jump=true;
    if(prop==="focus"){input.focus=true;input.focusPressed=true;}};
  const up=e=>{e.preventDefault();el.classList.remove("pressed");btnState[prop]=false;
    if(prop==="jump")input.jump=false;
    if(prop==="focus"){input.focus=false;input.focusReleased=true;}};
  el.addEventListener("pointerdown",down);el.addEventListener("pointerup",up);
  el.addEventListener("pointercancel",up);el.addEventListener("pointerleave",up);
  el.addEventListener("contextmenu",e=>e.preventDefault());
}
bindButton("jumpBtn","jump","jumpPressed");
bindButton("attackBtn","attack","attackPressed");
bindButton("dashBtn","dash","dashPressed");
bindButton("focusBtn","focus",null);
$("interactBtn").addEventListener("pointerdown",e=>{e.preventDefault();ensureAudio();input.interactPressed=true;});
const joy=$("joy"),joyKnob=$("joyKnob");
function joyMove(e){
  const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);
  const len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len;}
  joyVec.x=Math.abs(dx)<.14?0:dx;joyVec.y=Math.abs(dy)<.22?0:dy;
  joyKnob.style.transform=`translate(calc(-50% + ${dx*36}px), calc(-50% + ${dy*36}px))`;
}
joy.addEventListener("pointerdown",e=>{e.preventDefault();ensureAudio();joyVec.active=true;joyVec.id=e.pointerId;joy.setPointerCapture(e.pointerId);joyMove(e);});
joy.addEventListener("pointermove",e=>{if(joyVec.active&&e.pointerId===joyVec.id)joyMove(e);});
const joyEnd=e=>{if(e.pointerId!==joyVec.id)return;joyVec.active=false;joyVec.x=joyVec.y=0;joyKnob.style.transform="translate(-50%,-50%)";};
joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
document.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});
document.addEventListener("gesturestart",e=>e.preventDefault());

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
function consumePressed(){input.jumpPressed=input.attackPressed=input.dashPressed=input.focusPressed=input.focusReleased=input.interactPressed=false;}

/* ---------------- Panels / flow ---------------- */
function openPanel(kicker,title,bodyHTML,actions,returnState="play"){
  panelReturn=returnState;state="panel";
  $("panelKicker").textContent=kicker;$("panelTitle").textContent=title;$("panelBody").innerHTML=bodyHTML;
  const box=$("panelActions");box.innerHTML="";
  actions.forEach(a=>{const b=document.createElement("button");b.className="panelBtn"+(a.main?" main":"");
    b.textContent=a.label;b.disabled=!!a.disabled;b.onclick=()=>{ensureAudio();a.fn&&a.fn();};box.appendChild(b);});
  $("panel").classList.remove("hidden");
}
function closePanel(){
  $("panel").classList.add("hidden");
  if(panelReturn==="menu"){state="menu";$("menu").classList.remove("hidden");}
  else state="play";
}
function refreshMenu(){
  const s=loadSave();$("continueBtn").classList.toggle("hidden",!s);
  $("saveInfo").textContent=s?`Simpanan: ${AREAS[benches.find(b=>b.id===s.bench)?.area||0].name} · ◆ ${s.geo||0} geo${s.boss?" · Penjaga Puncak telah tumbang":""}`:"Belum ada simpanan. Kerajaan menunggu.";
  $("muteBtn").textContent=muted?"✕":"♪";
}
function toggleMute(){muted=!muted;localStorage.setItem(MUTE_KEY,muted?"1":"0");if(master)master.gain.value=muted?0:.5;refreshMenu();toast(muted?"Suara mati":"Suara hidup",1200);}
$("muteBtn").onclick=()=>{ensureAudio();toggleMute();};
$("mapBtn").onclick=()=>{ensureAudio();if(state==="play")openMap();else if(state==="map")closeMap();};
$("pauseBtn").onclick=()=>{ensureAudio();if(state==="play")openPause();else if(state==="pause")closePanel();};
$("howBtn").onclick=()=>{ensureAudio();openPanel("Cara main","Bertahan di Abyss",
  `<p><b>Gerak</b> analog / A-D · <b>Lompat</b> tombol ↑ / Space · <b>Serang</b> ⚔ / J. Tahan arah atas/bawah untuk menyerang ke arah itu; serang ke bawah di udara untuk <b>pogo</b>.</p>
   <p>Memukul monster mengisi <b>Jiwa</b>. <b>Tap FOKUS</b> menembak jiwa, <b>tahan FOKUS</b> sambil diam menyembuhkan 1 topeng.</p>
   <p><b>Bangku</b> menyembuhkan, menyimpan, dan tempat memasang jimat. Mati meninggalkan <b>bayangan</b> pembawa geo — kalahkan dia untuk mengambilnya kembali.</p>
   <p>Temukan <b>Dash</b> di Hutan Jamur dan <b>Lompat Ganda</b> di Kota Tenggelam untuk membuka jalan ke Puncak Kristal.</p>`,
  [{label:"MENGERTI",main:true,fn:closePanel}],"menu");};
$("newBtn").onclick=()=>{ensureAudio();startGame(true);};
$("continueBtn").onclick=()=>{ensureAudio();startGame(false);};

function benchPos(id){return benches.find(b=>b.id===id)||benches[0];}
function startGame(fresh){
  if(fresh||!loadSave()){save=defaultSave();localStorage.setItem(SAVE_KEY,JSON.stringify(save));}
  else save={...defaultSave(),...loadSave()};
  runTime=save.playTime||0;
  player.maxHp=5+(save.maskShard?1:0);player.hp=player.maxHp;player.soul=0;player.geo=save.geo||0;
  player.dead=false;player.vx=player.vy=0;player.invuln=0;
  secretWall.broken=!!save.secretWall;lever.on=!!save.lever;cityGate.open=!!save.lever;
  const b=benchPos(save.bench);player.x=b.x-17;player.y=b.y-player.h;player.face=1;
  player.lastSafe={x:player.x,y:player.y};
  particles=[];projectiles=[];enemyShots=[];geoDrops=[];floaters=[];afterimages=[];corpses=[];
  player.deadT=0;player.hurtT=0;player.slashAnimT=9;
  resetEnemies();currentArea=-1;
  $("menu").classList.add("hidden");$("panel").classList.add("hidden");state="play";
  updateDashButton();snapCamera();
  toast(fresh?"<b>Gerbang Abyss</b><br>Berjalanlah ke timur. Bangku pertama tidak jauh.":"Selamat kembali, pengembara kecil.",3400);
}
function updateDashButton(){$("dashBtn").classList.toggle("locked",!(save&&save.abilities.dash));}
function openPause(){
  const abilities=[save.abilities.dash?"≫ Dash":null,save.abilities.double?"↑↑ Lompat Ganda":null].filter(Boolean).join(" · ")||"Belum ada kemampuan";
  const charms=save.charmsEquipped.map(id=>CHARMS[id].icon+" "+CHARMS[id].name).join("<br>")||"Tidak ada jimat terpasang";
  openPanel("Jeda","Bernafas sebentar",
   `<div class="stats"><div class="stat"><b>${AREAS[areaAt(player.x)].name}</b>Area</div><div class="stat"><b>◆ ${player.geo}</b>Geo</div><div class="stat"><b>${fmtTime(runTime)}</b>Waktu</div><div class="stat"><b>${save.deaths||0}</b>Kematian</div></div>
    <p><b>Kemampuan:</b> ${abilities}</p><p><b>Jimat:</b><br>${charms}</p>
    <p style="font-size:12px;color:#9db8ac">Sprite: Fantasy Knight oleh aamatniekss · Legacy Fantasy: High Forest oleh Anokolisa</p>`,
   [{label:"LANJUT",main:true,fn:closePanel},
    {label:"PETA",fn:()=>{closePanel();openMap();}},
    {label:"MENU UTAMA",fn:()=>{persist();state="menu";$("panel").classList.add("hidden");$("menu").classList.remove("hidden");refreshMenu();}}]);
  state="pause";
}
function openMap(){state="map";SFX.soul();$("prompt").classList.remove("show");$("interactBtn").classList.add("hidden");}
function closeMap(){if(state==="map")state="play";}
function showDialog(name,lines,onDone){
  let i=0;
  const render=()=>openPanel("Percakapan",name,`<p>“${lines[i]}”</p>`,
    [{label:i<lines.length-1?"LANJUT ▸":"SELESAI",main:true,fn:()=>{i++;if(i<lines.length)render();else{closePanel();onDone&&onDone();}}}]);
  render();
}
function openBench(bench){
  save.bench=bench.id;player.hp=player.maxHp;player.soul=Math.max(player.soul,33);
  if(!save.visited.includes(bench.area))save.visited.push(bench.area);
  resetEnemies();persist();SFX.bench();
  spawnParticles(player.x+17,player.y+20,26,"#b8ffe9",120,.9,3,-60);
  const render=()=>{
    const rows=save.charmsOwned.length?save.charmsOwned.map(id=>{const c=CHARMS[id],eq=save.charmsEquipped.includes(id);
      return `<div class="charmRow"><div class="charmIcon">${c.icon}</div><div><b>${c.name}</b> <small>${"◆".repeat(c.notch)} takik</small><small>${c.desc}</small></div>
      <button class="miniBtn" data-charm="${id}">${eq?"LEPAS":"PASANG"}</button></div>`;}).join("")
      :`<p>Belum punya jimat. Pedagang spora dan dinding rahasia menyembunyikannya.</p>`;
    openPanel("Bangku · tersimpan","Duduk dan bernafas",
      `<p>Topeng pulih. Peta diperbarui. Takik jimat: <b>${notchUsed()} / 3</b></p>${rows}`,
      [{label:"BANGKIT",main:true,fn:closePanel}]);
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
  const items=[
    {id:"steps",price:80},{id:"soul",price:120}
  ];
  const render=()=>{
    const rows=items.map(it=>{const c=CHARMS[it.id],owned=save.charmsOwned.includes(it.id);
      return `<div class="shopRow"><div class="charmIcon">${c.icon}</div><div><b>${c.name}</b><small>${c.desc}</small><small>${owned?"Sudah milikmu":"◆ "+it.price+" geo"}</small></div>
      <button class="miniBtn" data-buy="${it.id}" ${owned||player.geo<it.price?"disabled":""}>${owned?"DIMILIKI":"BELI"}</button></div>`;}).join("");
    openPanel("Miro, Pedagang Spora","Jimat berkilau, geo berkilau",
      `<p>Geomau: <b>◆ ${player.geo}</b>. Pasang jimat di bangku terdekat.</p>${rows}`,
      [{label:"PERGI",main:true,fn:closePanel}]);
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
  spawnParticles(player.x+17,player.y+30,70,"#101820",260,1.2,5,120);
  spawnParticles(player.x+17,player.y+30,36,"#dff7ef",180,1,3,-40);
  save.deaths=(save.deaths||0)+1;
  save.shade={x:clamp(player.x,80,WORLD_W-120),y:clamp(player.y,120,760),geo:player.geo};
  player.geo=0;persist();
  setTimeout(()=>{
    const b=benchPos(save.bench);player.x=b.x-17;player.y=b.y-player.h;player.vx=player.vy=0;
    player.hp=player.maxHp;player.soul=0;player.dead=false;player.invuln=1.5;
    player.lastSafe={x:player.x,y:player.y};resetEnemies();state="play";snapCamera();
    toast("<b>Kau bangkit di bangku.</b><br>Bayanganmu menunggu di tempat kau tumbang, membawa geomu.",4200);
  },1500);
}
function winGame(){
  save.won=true;persist();SFX.win();state="win";
  openPanel("Puncak Kristal","Jalan pulang terbuka",
   `<p>Penjaga Puncak menunduk. Di balik kristal, pagi pertama setelah seribu tahun menunggu.</p>
    <div class="stats"><div class="stat"><b>${fmtTime(runTime)}</b>Waktu</div><div class="stat"><b>◆ ${player.geo}</b>Geo</div>
    <div class="stat"><b>${save.deaths||0}</b>Kematian</div><div class="stat"><b>${save.charmsOwned.length}/5</b>Jimat</div></div>
    <p>Kau bisa terus menjelajah, mencari dinding rahasia, atau pulang ke menu.</p>`,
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
    else if(e.vy<0){e.y=s.y+s.h;e.vy=0;}
    else if(e.vy>=0){e.y=s.y-e.h;e.vy=0;e.grounded=true;e.groundPlat=s;}
  }
  if(isPlayer&&e.groundPlat&&movingPlatforms.includes(e.groundPlat)){e.x+=e.groundPlat.dx;e.y+=e.groundPlat.dy;}
}
function hurtPlayer(dmg=1,fromX=null){
  if(player.invuln>0||player.dead||state!=="play")return false;
  player.hp-=dmg;player.invuln=1.1;player.hurtT=.28;player.focusTime=0;shake=Math.max(shake,7);hitstop=Math.max(hitstop,.045);
  if(fromX!==null)player.vx=(player.x+17<fromX?-1:1)*300;
  player.vy=Math.min(player.vy,-260);SFX.hurt();
  spawnParticles(player.x+17,player.y+30,22,"#101820",220,.7,4,260);
  if(player.hp<=0)die();
  return true;
}
function slashBox(){
  const reach=hasCharm("reach")?92:72,cx=player.x+17,cy=player.y+30;
  if(player.slashDir==="up")return{x:cx-34,y:player.y-reach+18,w:68,h:reach};
  if(player.slashDir==="down")return{x:cx-34,y:player.y+player.h-14,w:68,h:reach};
  return{x:player.face>0?cx+8:cx-8-reach,y:cy-38,w:reach,h:76};
}
function doSlash(){
  if(player.slashCd>0)return;
  player.slashCd=.34;player.slashTime=.18;player.slashAnimT=0;player.combo=(player.combo+1)%2;
  player.slashDir=input.y<-.45?"up":(input.y>.45&&!player.grounded)?"down":"side";
  SFX.slash();
  const box=slashBox();let hitAny=false;
  for(const e of enemies){
    if(e.dead)continue;
    if(rectsOverlap(box,e)){
      if(e.kind==="shield"&&player.slashDir==="side"&&Math.sign((player.x+17)-(e.x+e.w/2))===e.face){
        floater(e.x+e.w/2,e.y-12,"DITANGKIS","#cfe5dc");noise(.08,.12,3200);hitAny=true;continue;
      }
      damageEnemy(e,1,player.slashDir);hitAny=true;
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
    spawnParticles(secretWall.x+22,player.y+30,16,"#d9b8ff",190,.6,3,420);
    if(secretWall.hp<=0){secretWall.broken=true;save.secretWall=true;persist();
      toast("<b>Dinding rahasia terbuka!</b><br>Di dalamnya ada jimat dan serpih topeng.",3800);SFX.ability();}
    else floater(secretWall.x+22,secretWall.y-14,"Dinding ini kosong…","#e8d8ff");
  }
  if(hitAny){
    player.soul=clamp(player.soul+(hasCharm("soul")?17:11),0,99);hitstop=Math.max(hitstop,.035);
    if(player.slashDir==="down"){player.vy=-620;player.jumps=save.abilities.double?1:0;}
    else if(player.slashDir==="side"&&!player.grounded)player.vx-=player.face*90;
  }
}
function damageEnemy(e,dmg,dir="side"){
  if(e.dead||e.invuln>0)return;
  if(e.kind==="spitter"&&e.hideT>0){floater(e.x+e.w/2,e.y-12,"CANGKANG!","#cfe5dc");noise(.07,.1,2400);return;}
  e.hp-=dmg;e.flash=.14;e.invuln=.12;SFX.hit();
  if(e.kind==="spitter"&&e.hp>0){e.hideT=1.0;e.state="idle";}
  spawnParticles(e.x+e.w/2,e.y+e.h/2,14,e.kind==="shade"?"#101820":"#dff7ef",210,.55,3,260);
  floater(e.x+e.w/2,e.y-10,String(dmg),"#ffffff");
  if(e.kind!=="brute"&&e.kind!=="miniboss"&&e.kind!=="boss"){
    e.vx+=(dir==="side"?player.face:0)*260;if(dir==="down")e.vy+=120;
  }
  if(e.hp<=0)killEnemy(e);
  else if((e.kind==="boss"||e.kind==="miniboss")&&e.hp%e.maxHp<e.maxHp*.34&&Math.random()<.25)e.stagger=.8;
}
function killEnemy(e){
  e.dead=true;shake=Math.max(shake,e.kind==="boss"?14:4);
  corpses.push({kind:e.kind,x:e.x,y:e.y,w:e.w,h:e.h,face:e.face,t:0,life:e.kind==="boss"?1.6:1.0});
  spawnParticles(e.x+e.w/2,e.y+e.h/2,e.kind==="boss"?130:42,e.kind==="shade"?"#101820":"#c9f5e6",300,1,4,180);
  spawnParticles(e.x+e.w/2,e.y+e.h/2,24,"#ffe2a0",220,.8,3,300);
  if(e.geo)dropGeo(e.x+e.w/2,e.y+e.h/2,e.geo);
  if(e.kind==="shade"){
    save.shade=null;persist();toast("<b>Bayangan kalah.</b><br>Geomau kembali ke tanganmu.");SFX.soul();
  }
  if(e.kind==="miniboss"){
    save.miniboss=true;miniActive=false;miniGateL.open=miniGateR.open=true;bossRef=null;persist();
    slowmo=.7;toast("<b>Penjaga Gerbang Kota tumbang!</b><br>Altar Sayap Pucuk di timur terbuka.",4200);SFX.ability();
  }
  if(e.kind==="boss"){
    save.boss=true;bossActive=false;bossGate.open=true;bossRef=null;persist();slowmo=1.1;
    setTimeout(()=>{if(state==="play")winGame();},900);
  }
}
function castSpell(){
  if(player.soul<33){toast("Jiwa belum cukup. Pukul monster untuk mengisinya.",1600);return;}
  player.soul-=33;SFX.soul();
  projectiles.push({x:player.x+17+player.face*24,y:player.y+28,vx:player.face*620,vy:0,r:17,life:1.1,dmg:3,hit:new Set()});
  spawnParticles(player.x+17,player.y+28,18,"#b8ffe9",180,.5,3,-40);
}
function nearestInteract(){
  const cx=player.x+17,cy=player.y+34;let best=null,bd=92;
  const consider=(x,y,label,fn)=>{const d=Math.hypot(cx-x,cy-y);if(d<bd){bd=d;best={label,fn};}};
  benches.forEach(b=>consider(b.x,b.y-30,"E / AKSI — Duduk di bangku",()=>openBench(b)));
  tablets.forEach(t=>consider(t.x,t.y-40,"E / AKSI — Baca tablet",()=>openPanel("Tablet kuno","Ukiran yang tersisa",`<p>${t.text}</p>`,[{label:"TUTUP",main:true,fn:closePanel}])));
  npcs.forEach(n=>consider(n.x,n.y-44,`E / AKSI — Bicara: ${n.name}`,()=>{
    if(n.kind==="merchant")showDialog(n.name,n.lines,openShop);else showDialog(n.name,n.lines);}));
  altars.forEach(a=>{if(!save.abilities[a.ability])consider(a.x,a.y-50,"E / AKSI — Sentuh altar",()=>{
    save.abilities[a.ability]=true;persist();updateDashButton();SFX.ability();
    spawnParticles(player.x+17,player.y+20,70,"#ffe2a0",260,1.2,4,-80);
    openPanel("Kemampuan baru",a.title,`<p>${a.text}</p>`,[{label:"COBA SEKARANG",main:true,fn:closePanel}]);});});
  if(!lever.on)consider(lever.x,lever.y-34,"E / AKSI — Tarik tuas",()=>{
    lever.on=true;cityGate.open=true;save.lever=true;persist();SFX.bench();shake=Math.max(shake,5);
    toast("<b>Gerbang kota terbuka.</b><br>Penjaga Gerbang menunggu di timur.",3400);});
  pickups.forEach(p=>{if(save.pickups.includes(p.id))return;
    consider(p.x,p.y-24,`E / AKSI — Ambil ${p.label}`,()=>{
      save.pickups.push(p.id);
      if(p.kind==="charm"){save.charmsOwned.push(p.charm);toast(`<b>${CHARMS[p.charm].name}</b> didapat!<br>Pasang di bangku.`,3600);}
      else{save.maskShard=true;player.maxHp=6;player.hp=Math.min(player.maxHp,player.hp+1);
        toast("<b>Serpih Topeng!</b><br>Topeng maksimum naik jadi 6.",3600);}
      persist();SFX.ability();spawnParticles(p.x,p.y-30,44,"#ffe2a0",220,1,3,-60);});});
  return best;
}

function updatePlayer(dt){
  const speed=hasCharm("steps")?305:272;
  const accel=player.grounded?2600:1750;
  if(player.dashTime>0){
    player.dashTime-=dt;player.vx=player.dashDir*(hasCharm("steps")?760:700);player.vy=0;
    afterimages.push({x:player.x,y:player.y,face:player.face,life:.28,runPhase:player.runPhase});
  }else{
    const target=input.x*speed;
    player.vx+=clamp(target-player.vx,-accel*dt,accel*dt);
    if(Math.abs(input.x)>.12)player.face=input.x>0?1:-1;
    player.vy+=1780*dt;
    if(player.wallDir!==0&&!player.grounded&&player.vy>170&&Math.sign(input.x)===player.wallDir)player.vy=170;
    player.vy=Math.min(player.vy,920);
  }
  if(player.grounded){player.coyote=.11;player.jumps=save.abilities.double?2:1;}
  else player.coyote-=dt;
  if(input.jumpPressed)player.jumpBuffer=.12;else player.jumpBuffer-=dt;
  if(player.jumpBuffer>0){
    if(player.grounded||player.coyote>0){
      player.vy=-735;player.grounded=false;player.coyote=0;player.jumpBuffer=0;player.jumps=save.abilities.double?1:0;SFX.jump();
      spawnParticles(player.x+17,player.y+62,8,"#cfe5dc",90,.4,2,120);
    }else if(player.wallDir!==0){
      player.vy=-700;player.vx=-player.wallDir*330;player.face=-player.wallDir;player.jumpBuffer=0;SFX.jump();
    }else if(save.abilities.double&&player.jumps>0){
      player.vy=-700;player.jumps--;player.jumpBuffer=0;player.doubleTimer=.2;SFX.jump();
      spawnParticles(player.x+17,player.y+58,22,"#d9b8ff",170,.55,3,-30);
      floater(player.x+17,player.y-8,"SAYAP!","#e8d8ff");
    }
  }
  player.doubleTimer=Math.max(0,(player.doubleTimer||0)-dt);
  if(!input.jump&&player.vy<-300&&player.doubleTimer<=0)player.vy+=2600*dt;
  if(input.dashPressed){
    if(!save.abilities.dash)toast("Dash masih terkunci. Temukan altar di Hutan Jamur.",2000);
    else if(player.dashCd<=0){player.dashTime=.19;player.dashCd=hasCharm("steps")?.42:.55;
      player.dashDir=Math.abs(input.x)>.12?Math.sign(input.x):player.face;player.face=player.dashDir;
      player.invuln=Math.max(player.invuln,.24);SFX.dash();}
  }
  player.dashCd-=dt;player.slashCd-=dt;player.slashTime-=dt;player.invuln-=dt;
  player.slashAnimT+=dt;player.hurtT=Math.max(0,player.hurtT-dt);
  if(input.attackPressed)doSlash();

  // Focus: tap = spell, hold still = heal
  if(input.focusPressed)player.focusHeld=0.001;
  if(input.focus){
    player.focusHeld+=dt;
    if(player.focusHeld>.28&&player.grounded&&Math.abs(input.x)<.15){
      if(player.soul>=33&&player.hp<player.maxHp){
        player.focusTime+=dt;player.vx=0;
        if(Math.random()<.55)particles.push({x:player.x+17+rand(-34,34),y:player.y+rand(0,62),vx:rand(-25,25),vy:rand(-90,-35),life:.55,maxLife:.55,color:"#b8ffe9",size:rand(2,4),grav:-80});
        const need=hasCharm("focus")?.42:.82;
        if(player.focusTime>=need){player.soul-=33;player.hp++;player.focusTime=0;SFX.focus();
          spawnParticles(player.x+17,player.y+28,34,"#ffffff",170,.8,3,-60);floater(player.x+17,player.y-12,"+1 TOPENG","#ffffff");}
      }else if(player.focusHeld>.4&&player.hp>=player.maxHp){/* full */}
    }
  }else{
    if(input.focusReleased&&player.focusHeld<=.28&&player.focusHeld>0)castSpell();
    player.focusTime=0;player.focusHeld=0;
  }

  moveEntity(player,dt,true);
  player.x=clamp(player.x,20,WORLD_W-60);
  if(Math.abs(player.vx)>30&&player.grounded)player.runPhase+=dt*Math.abs(player.vx)*.045;
  player.blink-=dt;if(player.blink<-.12)player.blink=rand(2.2,5);
  // cloak physics points (relative, updated in draw space)
  if(!player.cloak.length)for(let i=0;i<7;i++)player.cloak.push({x:player.x+17,y:player.y+34+i*7});
  let ax=player.x+17-player.face*6,ay=player.y+34;
  player.cloak.forEach((p,i)=>{
    const tx=ax-player.face*i*3-player.vx*.018*i,ty=ay+i*7+Math.sin(time*3+i)*1.4-(player.grounded?0:player.vy*.012*i);
    p.x+=(tx-p.x)*Math.min(1,dt*11);p.y+=(ty-p.y)*Math.min(1,dt*11);
  });

  // springs
  for(const s of springs){
    if(Math.abs(player.x+17-s.x)<s.r&&player.y+player.h>s.y-34&&player.y+player.h<s.y+24&&player.vy>=-80){
      player.vy=-930;player.jumps=save.abilities.double?1:0;SFX.jump();
      spawnParticles(s.x,s.y-8,20,"#b8ffb0",180,.55,3,180);
    }
  }
  // spikes
  for(const s of spikes){
    if(rectsOverlap(player,s)&&player.invuln<=0){
      if(hasCharm("thorn")){player.vy=-620;player.invuln=.6;floater(player.x+17,player.y-10,"DURI AMAN","#b8ffb0");}
      else{hurtPlayer(1,s.x+s.w/2);player.vy=-560;}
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
  if(inter&&state==="play"){prompt.textContent=inter.label;prompt.classList.add("show");ib.classList.remove("hidden");
    if(input.interactPressed)inter.fn();}
  else{prompt.classList.remove("show");ib.classList.add("hidden");}
}

function enemyShoot(e,speed=330,dmg=1,spread=0){
  const cx=e.x+e.w/2,cy=e.y+e.h/2,tx=player.x+17,ty=player.y+30;
  let a=Math.atan2(ty-cy,tx-cx)+spread;
  enemyShots.push({x:cx,y:cy,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r:9,dmg,life:3.2,kind:e.kind});
}
function updateEnemy(e,dt){
  if(e.dead)return;
  e.t+=dt;e.animT+=dt;e.flash-=dt;e.invuln-=dt;e.attackCd-=dt;e.stateT-=dt;e.hideT=Math.max(0,e.hideT-dt);
  const cx=e.x+e.w/2,cy=e.y+e.h/2,px=player.x+17,py=player.y+30;
  const dx=px-cx,dy=py-cy,dist=Math.hypot(dx,dy);
  if(dist>1250&&(e.kind!=="boss"&&e.kind!=="miniboss"))return;
  e.face=dx>=0?1:-1;
  const gravityKind=["beetle","spitter","shield","brute","miniboss","boss","shade"].includes(e.kind);
  if(e.stagger>0){e.stagger-=dt;e.vx*=.86;}
  else switch(e.kind){
    case "beetle":
      e.vx=(dist<430?Math.sign(dx)*92:Math.sin(e.t*.8)*42);
      if(dist<92&&e.attackCd<=0&&e.grounded){e.vx=Math.sign(dx)*330;e.vy=-300;e.attackCd=1.5;}
      break;
    case "bat": {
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
        else{for(let i=0;i<(isBoss?3:2);i++)enemies.push(makeEnemy(i%2?"bat":"beetle",cx+rand(-190,190),e.y-80));
          e.state="idle";SFX.roar();spawnParticles(cx,cy,42,"#d9b8ff",260,.8,4,80);}
      }else if(e.state==="charge"){e.vx=e.face*(isBoss?610:520);if(e.stateT<=0)e.state="idle";}
      else if(e.state==="slam"){
        if(e.grounded&&e.vy===0){e.state="idle";shake=Math.max(shake,13);hitstop=Math.max(hitstop,.05);SFX.hit();
          spawnParticles(cx,e.y+e.h,54,"#e8d8ff",380,.9,5,560);
          for(const dir of[-1,1])enemyShots.push({x:cx,y:e.y+e.h-18,vx:dir*330,vy:0,r:15,dmg:1,life:1.15,kind:"shock"});
          if(Math.abs(px-cx)<205&&player.grounded)hurtPlayer(1,cx);}
      }else{
        e.vx=dist>185?Math.sign(dx)*(isBoss?118:102):0;
        if(e.attackCd<=0&&dist<900){
          e.pattern=((e.pattern||0)+1)%(isBoss?4:3);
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
    if(e.kind==="boss"||e.kind==="miniboss"||e.state==="charge"||e.kind==="shade"||dist<e.w*.72)
      hurtPlayer(1,cx);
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
    s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
    if(Math.hypot(s.x-(player.x+17),s.y-(player.y+30))<s.r+22&&player.dashTime<=0){
      if(hurtPlayer(s.dmg,s.x))s.life=0;
    }
    for(const sol of allSolids())if(s.x>sol.x&&s.x<sol.x+sol.w&&s.y>sol.y&&s.y<sol.y+sol.h)s.life=0;
  }
  enemyShots=enemyShots.filter(s=>s.life>0);
  for(const g of geoDrops){
    g.t+=dt;
    const dx=player.x+17-g.x,dy=player.y+32-g.y,d=Math.hypot(dx,dy);
    if(d<128){g.vx+=dx/d*1500*dt;g.vy+=dy/d*1500*dt;}
    else g.vy+=1350*dt;
    g.x+=g.vx*dt;g.y+=g.vy*dt;
    for(const sol of solids)if(g.x>sol.x&&g.x<sol.x+sol.w&&g.y>sol.y&&g.y<sol.y+34&&g.vy>0){g.y=sol.y-5;g.vy*=-.42;g.vx*=.72;}
    if(d<34){g.collected=true;player.geo+=g.value;SFX.geo();floater(player.x+17,player.y-8,"◆ +"+g.value,"#ffe2a0");}
  }
  geoDrops=geoDrops.filter(g=>!g.collected);
}
function checkTriggers(){
  const area=areaAt(player.x+17);
  if(area!==currentArea){
    currentArea=area;showAreaTitle(area);
    if(save&&!save.visited.includes(area)){save.visited.push(area);persist();}
  }
  if(!save.miniboss&&!miniActive&&player.x>5480&&player.x<6000){
    miniActive=true;miniGateL.open=miniGateR.open=false;
    bossRef=makeEnemy("miniboss",5850,820-118);enemies.push(bossRef);SFX.roar();shake=Math.max(shake,8);
    toast("<b>PENJAGA GERBANG KOTA</b><br>Pelajari telegraph-nya. Dash menembus serangan.",3600);
  }
  if(!save.boss&&!bossActive&&player.x>8380){
    bossActive=true;bossGate.open=false;
    bossRef=makeEnemy("boss",8690,790-138);enemies.push(bossRef);SFX.roar();shake=Math.max(shake,11);
    toast("<b>PENJAGA PUNCAK</b><br>Topeng retak itu mengenal namamu.",3800);
  }
}
function snapCamera(){
  cam.x=clamp(player.x+17-viewW/2,0,Math.max(0,WORLD_W-viewW));
  cam.y=clamp(player.y+30-viewH/2,0,Math.max(0,WORLD_H-viewH));
  if(viewH>=WORLD_H)cam.y=(WORLD_H-viewH)/2;
}
function updateCamera(dt){
  const tx=clamp(player.x+17+player.face*70-viewW/2,0,Math.max(0,WORLD_W-viewW));
  let ty=clamp(player.y+30-viewH*.54,0,Math.max(0,WORLD_H-viewH));
  if(viewH>=WORLD_H)ty=(WORLD_H-viewH)/2;
  cam.x+=(tx-cam.x)*Math.min(1,dt*5.2);cam.y+=(ty-cam.y)*Math.min(1,dt*4.4);
}
function update(dt){
  time+=dt;updateMusic(dt);
  if(areaTitleTimer>0){areaTitleTimer-=dt;if(areaTitleTimer<=0)$("areaTitle").classList.remove("show");}
  for(const m of movingPlatforms){
    const px=m.x,py=m.y,t=(Math.sin(time*m.speed+m.phase)+1)/2;
    m.x=lerp(m.ax,m.bx,t);m.y=lerp(m.ay,m.by,t);m.dx=m.x-px;m.dy=m.y-py;
  }
  if(state==="play"){
    runTime+=dt;readInput();updatePlayer(dt);
    enemies.forEach(e=>updateEnemy(e,dt));
    enemies=enemies.filter(e=>!e.dead||e===bossRef);
    updateProjectiles(dt);checkTriggers();updateCamera(dt);
    if(Math.random()<.35){const a=AREAS[areaAt(player.x)];
      particles.push({x:cam.x+rand(0,viewW),y:cam.y+rand(0,viewH),vx:rand(-16,22),vy:rand(-24,-4),life:rand(1.4,3),maxLife:3,color:a.glow,size:rand(1,2.6),grav:-8});}
    if(areaAt(player.x)===2&&Math.random()<.8)
      particles.push({x:cam.x+rand(0,viewW),y:cam.y-10,vx:-90,vy:760,life:.8,maxLife:.8,color:"#a8dcff",size:1.6,grav:0,rain:true});
  }else if(state==="menu"){
    cam.x=420+Math.sin(time*.08)*130;cam.y=clamp(250+Math.sin(time*.11)*24,0,Math.max(0,WORLD_H-viewH));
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
  shake=Math.max(0,shake-42*dt);
  consumePressed();
}

/* ---------------- Drawing helpers ---------------- */
function hash(n){const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);}
function pathRoundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();}
function glowCircle(x,y,r,color,alpha=.35){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,"rgba(0,0,0,0)");
  ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.restore();
}
function drawBackground(){
  const a=AREAS[areaAt(cam.x+viewW/2)];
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
    const horizon=viewH*.94-cam.y*.10;
    let tx=-((cam.x*.30)%tw);
    ctx.save();ctx.globalAlpha=.92;
    for(let x=tx-tw;x<viewW+tw;x+=tw)
      ctx.drawImage(IMG.background,0,272,896,256,x,horizon-th,tw,th);
    ctx.restore();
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
function drawPlatform(s){
  const a=AREAS[areaAt(s.x+s.w/2)];
  if(IMG_OK.forest){
    const crystal=s.type==="crystal"||s.type==="crystalLift";
    if(s.h<=34){ // platform tipis: papan kayu / lempeng batu
      ctx.save();ctx.beginPath();ctx.rect(s.x,s.y-8,s.w,40);ctx.clip();
      for(let x=s.x-64;x<s.x+s.w+64;x+=128){
        if(crystal)drawForest("tiles",176,240,64,16,x,s.y-6,128,32);
        else drawForest("tiles",80,96,64,16,x,s.y-6,128,32);
      }
      ctx.fillStyle=a.tint;ctx.fillRect(s.x,s.y+2,s.w,24);
      ctx.restore();
      ctx.fillStyle="rgba(0,0,0,.35)";ctx.fillRect(s.x,s.y+22,s.w,5);
      return;
    }
    // tanah: tile rumput di atas, badan tanah/batu di bawah (tile 16px -> 48 dunia)
    ctx.save();ctx.beginPath();ctx.rect(s.x,s.y-18,s.w,s.h+18);ctx.clip();
    const base=ctx.createLinearGradient(0,s.y,0,s.y+Math.min(s.h,340));
    base.addColorStop(0,crystal?"#3d3358":"#3a3226");base.addColorStop(1,"#0c1410");
    ctx.fillStyle=base;ctx.fillRect(s.x,s.y-18,s.w,s.h+18);
    const T=48,x0=Math.floor(s.x/T)*T;
    for(let x=x0;x<s.x+s.w+T;x+=T){
      const col=Math.round(x/T);
      const topSx=[0,16,32,48][((col%4)+4)%4];
      drawForest("tiles",crystal?176+(col%4)*16:topSx,crystal?192:0,16,16,x,s.y-16,T,T);
      for(let y=s.y+32,row=0;y<s.y+s.h+T;y+=T,row++){
        const sx=crystal?176+((col+row)%4)*16:[0,16,32,48][(((col+row)%4)+4)%4];
        const sy=crystal?208:16+((row%3)*16);
        drawForest("tiles",sx,sy,16,16,x,y-16,T,T);
      }
    }
    const shade=ctx.createLinearGradient(0,s.y,0,s.y+Math.min(s.h,340));
    shade.addColorStop(0,"rgba(0,0,0,0)");shade.addColorStop(1,"rgba(2,10,12,.78)");
    ctx.fillStyle=shade;ctx.fillRect(s.x,s.y-18,s.w,s.h+18);
    ctx.fillStyle=a.tint;ctx.fillRect(s.x,s.y+8,s.w,s.h-8);
    // tepi gelap kiri/kanan agar platform terbaca
    ctx.fillStyle="rgba(0,0,0,.30)";ctx.fillRect(s.x,s.y-18,7,s.h+18);ctx.fillRect(s.x+s.w-7,s.y-18,7,s.h+18);
    ctx.restore();
    // rumput kecil bergoyang di permukaan
    for(let x=s.x+14;x<s.x+s.w-8;x+=34){
      const n=hash(x*1.7);if(n<.45)continue;
      const h=8+n*12,sway=Math.sin(time*1.6+x*.05)*2;
      ctx.strokeStyle=n>.85?a.glow:a.edge;ctx.lineWidth=2;ctx.beginPath();
      ctx.moveTo(x,s.y+3);ctx.quadraticCurveTo(x+sway,s.y-h*.6,x+sway*1.6,s.y-h);ctx.stroke();
      if(n>.9)ellipse(x+sway*1.6,s.y-h,2.6,2.6,a.glow);
    }
    return;
  }
  const isGround=s.h>90;
  const grad=ctx.createLinearGradient(0,s.y,0,s.y+Math.min(s.h,240));
  grad.addColorStop(0,s.type==="crystal"||s.type==="crystalLift"?"#4a3d6e":a.ground);
  grad.addColorStop(1,"#0a141b");
  ctx.fillStyle=grad;
  ctx.beginPath();
  ctx.moveTo(s.x,s.y+8);
  const seg=Math.max(2,Math.floor(s.w/90));
  for(let i=1;i<=seg;i++)ctx.lineTo(s.x+s.w*i/seg,s.y+hash(s.x+i*3)*7);
  ctx.lineTo(s.x+s.w,s.y+s.h);ctx.lineTo(s.x,s.y+s.h);ctx.closePath();ctx.fill();
  // stone courses + cracks
  ctx.save();ctx.beginPath();ctx.rect(s.x,s.y,s.w,Math.min(s.h,300));ctx.clip();
  ctx.strokeStyle="rgba(0,0,0,.28)";ctx.lineWidth=2;
  for(let y=s.y+42;y<s.y+Math.min(s.h,300);y+=42){ctx.beginPath();ctx.moveTo(s.x,y);
    for(let x=s.x;x<=s.x+s.w;x+=70)ctx.lineTo(x,y+hash(x+y)*5-2);ctx.stroke();}
  ctx.strokeStyle="rgba(255,255,255,.07)";
  for(let i=0;i<s.w/130;i++){const x=s.x+hash(s.x+i*17)*s.w,y=s.y+18+hash(i+s.y)*90;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+14,y+22);ctx.lineTo(x+4,y+42);ctx.stroke();}
  // speckles
  ctx.fillStyle="rgba(255,255,255,.08)";
  for(let i=0;i<Math.min(70,s.w/18);i++){const x=s.x+hash(s.x*3+i*11)*s.w,y=s.y+10+hash(i*7+s.y)*Math.min(s.h,190);
    ctx.fillRect(x,y,2,2);}
  ctx.restore();
  // glowing top edge + grass / moss / crystal teeth
  ctx.strokeStyle=a.edge;ctx.lineWidth=3;ctx.globalAlpha=.85;
  ctx.beginPath();ctx.moveTo(s.x,s.y+4);
  for(let i=1;i<=seg;i++)ctx.lineTo(s.x+s.w*i/seg,s.y+hash(s.x+i*3)*7+2);
  ctx.stroke();ctx.globalAlpha=1;
  for(let x=s.x+12;x<s.x+s.w-8;x+=26){
    const n=hash(x*1.7),h=7+n*13,sway=Math.sin(time*1.6+x*.05)*2;
    ctx.strokeStyle=n>.72?a.glow:a.edge;ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(x,s.y+5);ctx.quadraticCurveTo(x+sway,s.y-h*.6,x+sway*1.6,s.y-h);ctx.stroke();
    if(n>.86)ellipse(x+sway*1.6,s.y-h,2.6,2.6,a.glow);
  }
  if(isGround){ // roots hanging into dark
    ctx.strokeStyle="rgba(0,0,0,.35)";ctx.lineWidth=4;
    for(let x=s.x+60;x<s.x+s.w;x+=170){ctx.beginPath();ctx.moveTo(x,s.y+120);
      ctx.quadraticCurveTo(x+24,s.y+190,x-8,s.y+260);ctx.stroke();}
  }
}
function drawSpikes(s){
  ctx.fillStyle="#dfe9e4";
  for(let x=s.x;x<s.x+s.w;x+=18){
    const g=ctx.createLinearGradient(x,s.y+s.h,x+9,s.y);
    g.addColorStop(0,"#7d918a");g.addColorStop(1,"#ffffff");ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(x,s.y+s.h);ctx.lineTo(x+9,s.y);ctx.lineTo(x+18,s.y+s.h);ctx.closePath();ctx.fill();
  }
}
function drawGate(g,color="#8fb7aa"){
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
function drawBench(b){
  const active=save&&save.bench===b.id;
  glowCircle(b.x,b.y-34,86,"#b8ffe9",active?.34:.18);
  ctx.fillStyle="#1a2e35";ctx.fillRect(b.x-52,b.y-12,104,12);
  ctx.fillStyle="#2c4a52";ctx.fillRect(b.x-58,b.y-42,116,13);
  ctx.fillStyle="#3d666d";
  for(let i=-2;i<=2;i++)ctx.fillRect(b.x+i*22-4,b.y-78,8,38);
  ctx.fillStyle="#e8c877";ctx.fillRect(b.x-58,b.y-84,116,7);
  ellipse(b.x-66,b.y-58,7,10,"#ffe2a0");ellipse(b.x+66,b.y-58,7,10,"#ffe2a0");
  glowCircle(b.x-66,b.y-58,34,"#ffe2a0",.35);glowCircle(b.x+66,b.y-58,34,"#ffe2a0",.35);
  ctx.fillStyle="rgba(238,243,236,.75)";ctx.font="600 11px Georgia";ctx.textAlign="center";
  ctx.fillText("BANGKU",b.x,b.y+22);
}
function drawTablet(t){
  ctx.fillStyle="#22363e";pathRoundRect(t.x-27,t.y-86,54,86,18);ctx.fill();
  ctx.strokeStyle="rgba(159,232,216,.55)";ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle="rgba(220,245,238,.65)";
  for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(t.x-16,t.y-64+i*14);
    ctx.lineTo(t.x+16-hash(t.x+i)*12,t.y-64+i*14);ctx.stroke();}
  glowCircle(t.x,t.y-44,52,"#9fe8d8",.16);
}
function drawSpring(s){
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
function drawGeoRock(r){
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
  ctx.fillText(got?"SUDAH DIAMBIL":a.ability==="dash"?"ALTAR DASH":"ALTAR SAYAP",a.x,a.y+24);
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
function drawTreesBack(){
  if(!IMG_OK.trees)return;
  const start=Math.floor((cam.x*.82-500)/430)*430;
  for(let x=start;x<cam.x*.82+viewW+500;x+=430){
    const n=hash(x*.13),area=areaAt(x+215),a=AREAS[area];
    const h=560+n*240,w=h*112/430;
    const dx=x+cam.x*.18+(n-.5)*120;
    const variant=a.tree+(n>.5?1:0);
    ctx.save();ctx.globalAlpha=.97;
    ctx.drawImage(IMG.trees,variant*112,0,112,430,dx,a.groundY-h+30,w,h);
    ctx.restore();
  }
}
const PROP_DECOR=[
  {sheet:"tiles",sx:256,sy:0,sw:144,sh:64,x:90,y:790,w:230,h:102},
  {sheet:"props",sx:64,sy:80,sw:64,sh:80,x:1010,y:790,w:104,h:130},
  {sheet:"buildings",sx:160,sy:176,sw:64,sh:32,x:1880,y:790,w:150,h:75},
  {sheet:"buildings",sx:16,sy:160,sw:48,sh:16,x:1280,y:790,w:104,h:35},
  {sheet:"tiles",sx:256,sy:240,sw:96,sh:48,x:2320,y:800,w:150,h:75},
  {sheet:"tiles",sx:176,sy:104,sw:32,sh:40,x:3120,y:486,w:76,h:95},
  {sheet:"tiles",sx:272,sy:64,sw:128,sh:64,x:3860,y:800,w:210,h:105},
  {sheet:"props",sx:0,sy:80,sw:64,sh:96,x:4520,y:820,w:96,h:144},
  {sheet:"interior",sx:128,sy:64,sw:64,sh:128,x:6620,y:506,w:84,h:168},
  {sheet:"tiles",sx:288,sy:288,sw:32,sh:32,x:6920,y:760,w:58,h:58},
  {sheet:"buildings",sx:256,sy:208,sw:144,sh:144,x:7900,y:760,w:300,h:300},
  {sheet:"tiles",sx:256,sy:240,sw:96,sh:48,x:8280,y:790,w:150,h:75},
  {sheet:"hive",sx:64,sy:128,sw:64,sh:64,x:2680,y:800,w:96,h:96}
];
function drawPropsDecor(){
  if(!IMG_OK.forest)return;
  for(const p of PROP_DECOR){
    if(p.x+p.w<cam.x-80||p.x>cam.x+viewW+80)continue;
    drawForest(p.sheet,p.sx,p.sy,p.sw,p.sh,p.x,p.y-p.h,p.w,p.h);
  }
}
function drawDecor(){
  // lanterns / glowing plants deterministic along world
  const start=Math.floor(cam.x/260)*260;
  for(let x=start;x<cam.x+viewW+260;x+=260){
    const n=hash(x*.37),area=areaAt(x),a=AREAS[area];
    const groundY=area===2?820:area===3?760:area===1?800:790;
    if(n>.42){
      ctx.strokeStyle="rgba(10,24,30,.9)";ctx.lineWidth=5;ctx.beginPath();
      ctx.moveTo(x,groundY);ctx.quadraticCurveTo(x+8,groundY-78,x,groundY-128);ctx.stroke();
      glowCircle(x,groundY-138,54,a.glow,.3);
      ellipse(x,groundY-138,9,13,"#fff6d8");
      ctx.strokeStyle="#e8c877";ctx.lineWidth=2;ctx.strokeRect(x-11,groundY-154,22,32);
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
function playerAnim(){
  if(player.dead)return["death",Math.min(9,player.deadT*9)];
  if(player.hurtT>0)return["hit",0];
  if(player.slashAnimT<.30){
    const anim=player.combo===0?"attack":"attack2";
    const frames=KNIGHT_ANIM[anim][1];
    return[anim,Math.min(frames-1,player.slashAnimT/.30*frames)];
  }
  if(player.dashTime>0)return[player.grounded?"roll":"dash",player.grounded?(0.19-player.dashTime)/.19*12:time*14];
  if(player.focusTime>0||(player.focusHeld>.28&&player.grounded))return["crouch",1];
  if(!player.grounded){
    if(player.wallDir!==0&&player.vy>60)return["wallslide",time*8];
    return[player.vy<-70?"jump":"fall",time*8];
  }
  if(Math.abs(player.vx)>34)return["run",player.runPhase*2.6];
  return["idle",time*7];
}
function drawSlashArc(){
  if(player.slashTime<=0)return;
  const t=1-player.slashTime/.18,reach=hasCharm("reach")?92:72;
  ctx.save();ctx.translate(player.x+17,player.y+62);ctx.scale(player.face,1);
  ctx.globalAlpha=.8*(1-t*.55);ctx.strokeStyle="#ffffff";ctx.lineWidth=6-t*3;ctx.lineCap="round";
  ctx.shadowColor="#b8ffe9";ctx.shadowBlur=14;ctx.beginPath();
  if(player.slashDir==="up")ctx.arc(2,-66,reach*.72,-2.5+t*1.7,-1.15+t*1.7);
  else if(player.slashDir==="down")ctx.arc(2,-4,reach*.72,.35+t*.9,1.65+t*.9);
  else ctx.arc(10,-46,reach*.82,-1.45+t*2.2,-.25+t*2.2);
  ctx.stroke();ctx.restore();
}
function drawPlayer(){
  ellipse(player.x+17,player.y+64,25,6,"rgba(0,0,0,.38)");
  glowCircle(player.x+17,player.y+28,104,"#b8ffe9",.14);
  if(IMG_OK.knight){
    for(const a of afterimages)
      drawKnight("dash",time*14,a.x+17,a.y+62,2.55,a.face,{alpha:a.life*1.4});
    const[anim,frame]=playerAnim();player.anim=anim;
    const blink=player.invuln>0&&player.dashTime<=0&&!player.dead&&Math.floor(time*18)%2===0;
    drawKnight(anim,frame,player.x+17,player.y+62,2.55,player.face,{alpha:blink?.45:1,white:player.hurtT>.16});
    drawSlashArc();
    if(player.focusTime>0){
      ctx.strokeStyle="rgba(184,255,233,.85)";ctx.lineWidth=3;ctx.beginPath();
      ctx.arc(player.x+17,player.y+30,38,-Math.PI/2,-Math.PI/2+TAU*clamp(player.focusTime/(hasCharm("focus")?.42:.82),0,1));ctx.stroke();
      glowCircle(player.x+17,player.y+34,66,"#b8ffe9",.32);
    }
    return;
  }
  if(player.dead)return;
  for(const a of afterimages)
    drawHeroFigure(a.x+17,a.y+62,1,a.face,{run:a.runPhase,alpha:a.life*1.5,air:true});
  drawHeroFigure(player.x+17,player.y+62,1,player.face,{
    run:player.runPhase,air:!player.grounded,vx:player.vx,
    slash:player.slashTime,slashDir:player.slashDir,reach:hasCharm("reach")?92:72,
    focus:player.focusTime,hurt:player.invuln>0&&player.dashTime<=0,
    blink:player.blink<0
  });
  if(player.focusTime>0){
    ctx.strokeStyle="rgba(184,255,233,.8)";ctx.lineWidth=3;ctx.beginPath();
    ctx.arc(player.x+17,player.y+30,34,-Math.PI/2,-Math.PI/2+TAU*clamp(player.focusTime/(hasCharm("focus")?.42:.82),0,1));ctx.stroke();
  }
}
function drawNPC(n){
  ellipse(n.x,n.y+3,24,6,"rgba(0,0,0,.35)");
  if(IMG_OK.mobs){
    const face=n.x<player.x?1:-1;
    glowCircle(n.x,n.y-44,62,n.kind==="elder"?"#d9b8ff":"#b8ffb0",.30);
    drawMob("charIdle",time*5+n.x,n.x,n.y,n.kind==="elder"?1.45:1.6,face,{anchorY:64});
    if(n.kind==="merchant")drawForest("tiles",288,288,32,32,n.x+30,n.y-44,46,46);
    ctx.fillStyle="rgba(238,243,236,.88)";ctx.font="600 11px Georgia";ctx.textAlign="center";
    ctx.shadowColor="#000";ctx.shadowBlur=5;ctx.fillText(n.name,n.x,n.y+20);ctx.shadowBlur=0;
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
  ctx.fillStyle="rgba(238,243,236,.82)";ctx.font="600 11px Georgia";ctx.textAlign="center";
  ctx.fillText(n.name,n.x,n.y+20);
}
/* ---------------- Enemies (sprite aset) ---------------- */
function enemySprite(e){
  const cx=e.x+e.w/2,feet=e.y+e.h,white=e.flash>0;
  const speed=Math.abs(e.vx);
  switch(e.kind){
    case "beetle": // boar charger
      return drawMob(speed>150?"boarRun":"boarWalk",e.animT*(speed>150?13:9),cx,feet+2,2.05,e.face,{white});
    case "brute": // boar raksasa
      return drawMob(speed>40?"boarRun":"boarIdle",e.animT*9,cx,feet+4,3.5,e.face,{white});
    case "bat": { // lebah
      const near=Math.hypot(player.x+17-cx,player.y+30-(e.y+e.h/2))<170;
      return drawMob(near?"beeAttack":"beeFly",e.animT*16,cx,e.y+e.h/2+24,1.55,-e.face,{white,anchorY:32});
    }
    case "spitter": // siput: sembunyi di cangkang setelah kena
      if(e.hideT>0)return drawMob("snailHide",Math.min(7,(1-e.hideT)*10),cx,feet+2,2.25,-e.face,{white});
      return drawMob(e.state==="telegraph"?"snailHide":"snailWalk",e.state==="telegraph"?2:e.animT*7,cx,feet+2,2.25,-e.face,{white});
    case "shield": { // penjaga humanoid hutan
      const anim=e.state==="telegraph"||e.state==="charge"?"charAttack":speed>24?"charRun":"charIdle";
      return drawMob(anim,e.animT*(anim==="charRun"?11:8),cx,feet,1.75,e.face,{white,anchorY:64});
    }
    case "miniboss": {
      const anim=e.state==="telegraph"||e.state==="charge"||e.state==="slam"?"charAttack":speed>24?"charRun":"charIdle";
      return drawMob(anim,e.animT*9,cx,feet,2.65,e.face,{white,anchorY:64});
    }
    case "shade": {
      const anim=speed>60?"bossRun":"bossIdle";
      const ok=drawKnight(anim,e.animT*10,cx,feet,2.05,e.face,{dark:true,alpha:.94,white});
      ellipse(cx+e.face*7,feet-64,3,4.4,"#ffffff");ellipse(cx+e.face*17,feet-64,3,4.4,"#ffffff");
      return ok;
    }
    case "boss": {
      let anim="bossIdle",fr=e.animT*7;
      if(e.state==="telegraph"){anim="bossAttack";fr=1;}
      else if(e.state==="charge"){anim="bossRun";fr=e.animT*15;}
      else if(e.state==="slam"){anim="bossAttack2";fr=3;}
      else if(speed>24){anim="bossRun";fr=e.animT*11;}
      return drawKnight(anim,fr,cx,feet,3.15,e.face,{dark:true,white});
    }
  }
  return false;
}
function drawCorpse(c){
  const cx=c.x+c.w/2,feet=c.y+c.h,alpha=clamp(1.15-c.t/c.life,0,1);
  ctx.save();ctx.globalAlpha=alpha;
  if(c.kind==="beetle"||c.kind==="brute")drawMob("boarHit",Math.min(3,c.t*9),cx,feet+2,c.kind==="brute"?3.5:2.05,c.face,{});
  else if(c.kind==="bat")drawMob("beeHit",Math.min(3,c.t*9),cx,c.y+c.h/2+24,1.55,-c.face,{anchorY:32});
  else if(c.kind==="spitter")drawMob("snailDead",Math.min(7,c.t*10),cx,feet+2,2.25,-c.face,{});
  else if(c.kind==="shield"||c.kind==="miniboss")drawMob("charDead",Math.min(9,c.t*11),cx,feet,c.kind==="miniboss"?2.65:1.75,c.face,{anchorY:48});
  else if(c.kind==="boss")drawKnight("bossDeath",Math.min(9,c.t*8),cx,feet,3.15,c.face,{dark:true});
  else if(c.kind==="shade")drawKnight("bossDeath",Math.min(9,c.t*10),cx,feet,2.05,c.face,{dark:true,alpha:.8});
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
      else if(e.kind==="brute"||e.kind==="miniboss"||(e.kind==="boss"&&e.pattern===2)){
        ctx.beginPath();ctx.ellipse(cx,e.y+e.h+2,e.kind==="boss"?118:92,14,0,0,TAU);ctx.stroke();}
      ctx.restore();
    }
    if(e.hp<e.maxHp&&e.kind!=="boss"&&e.kind!=="miniboss"){
      ctx.fillStyle="rgba(0,0,0,.55)";ctx.fillRect(cx-24,e.y-16,48,5);
      ctx.fillStyle="#b8ffe9";ctx.fillRect(cx-23,e.y-15,46*clamp(e.hp/e.maxHp,0,1),3);
    }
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
  spikes.forEach(drawSpikes);springs.forEach(drawSpring);
  benches.forEach(drawBench);tablets.forEach(drawTablet);altars.forEach(drawAltar);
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
  drawGate(cityGate);drawGate(miniGateL);drawGate(miniGateR);drawGate(bossGate,"#7d68b8");
  npcs.forEach(drawNPC);
  // geo drops
  for(const g of geoDrops){
    glowCircle(g.x,g.y,20,"#ffe2a0",.32);
    ctx.save();ctx.translate(g.x,g.y);ctx.rotate(Math.sin(g.t*5)*.4);
    ctx.fillStyle="#ffe2a0";ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(6,0);ctx.lineTo(0,8);ctx.lineTo(-6,0);ctx.closePath();ctx.fill();ctx.restore();
  }
  corpses.forEach(drawCorpse);
  enemies.slice().sort((a,b)=>(a.y+a.h)-(b.y+b.h)).forEach(drawEnemy);
  drawPlayer();
  for(const p of projectiles){
    glowCircle(p.x,p.y,58,"#b8ffe9",.55);ellipse(p.x,p.y,p.r,p.r*.72,"#ffffff");
    ellipse(p.x,p.y,p.r*.55,p.r*.4,"#9fe8d8");
  }
  for(const s of enemyShots){
    glowCircle(s.x,s.y,s.kind==="shock"?54:34,s.kind==="shock"?"#d9b8ff":"#b8ffb0",.45);
    ellipse(s.x,s.y,s.r,s.r*.75,s.kind==="shock"?"#e8d8ff":"#d8ffb0");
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
  // foreground silhouettes
  ctx.fillStyle="rgba(3,10,14,.72)";
  const fgStart=Math.floor(cam.x/340)*340;
  for(let x=fgStart;x<cam.x+viewW+340;x+=340){
    const h=54+hash(x*.21)*90;
    ctx.beginPath();ctx.moveTo(x,cam.y+viewH+20);ctx.quadraticCurveTo(x+90,cam.y+viewH-h,x+190,cam.y+viewH+20);ctx.closePath();ctx.fill();
  }
  ctx.restore();
  // vignette
  const vg=ctx.createRadialGradient(viewW/2,viewH/2,Math.min(viewW,viewH)*.34,viewW/2,viewH/2,Math.max(viewW,viewH)*.78);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.52)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,viewW,viewH);
  if(player.hp===1&&state==="play"){ctx.fillStyle=`rgba(120,10,20,${.08+Math.sin(time*5)*.035})`;ctx.fillRect(0,0,viewW,viewH);}
}
function drawMaskIcon(x,y,filled,s=1){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.fillStyle=filled?"#f7faf5":"rgba(180,200,194,.28)";
  ctx.beginPath();ctx.moveTo(0,-15);ctx.bezierCurveTo(12,-15,16,-5,15,5);ctx.bezierCurveTo(14,15,8,21,0,23);
  ctx.bezierCurveTo(-8,21,-14,15,-15,5);ctx.bezierCurveTo(-16,-5,-12,-15,0,-15);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(-8,-11);ctx.quadraticCurveTo(-20,-18,-19,-29);ctx.quadraticCurveTo(-12,-20,-5,-16);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(8,-11);ctx.quadraticCurveTo(20,-18,19,-29);ctx.quadraticCurveTo(12,-20,5,-16);ctx.closePath();ctx.fill();
  if(filled){ellipse(-5,1,2.3,3.8,"#050b10");ellipse(5,1,2.3,3.8,"#050b10");}
  ctx.restore();
}
function drawHUD(){
  if(state==="menu"||state==="map")return;
  // soul vessel
  const vx=48,vy=58;
  glowCircle(vx,vy,48,"#b8ffe9",.28);
  ctx.strokeStyle="rgba(238,243,236,.85)";ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(vx,vy,27,0,TAU);ctx.stroke();
  ctx.save();ctx.beginPath();ctx.arc(vx,vy,24,0,TAU);ctx.clip();
  const fill=player.soul/99;
  const sg=ctx.createLinearGradient(0,vy+24,0,vy-24);sg.addColorStop(0,"#4da894");sg.addColorStop(1,"#eafff8");
  ctx.fillStyle=sg;ctx.fillRect(vx-24,vy+24-48*fill,48,48*fill);
  ctx.fillStyle="rgba(255,255,255,.35)";
  ctx.beginPath();ctx.ellipse(vx,vy+24-48*fill,24,5+Math.sin(time*4)*1.5,0,0,TAU);ctx.fill();
  ctx.restore();
  if(player.soul>=33){ctx.strokeStyle="rgba(255,226,160,.9)";ctx.beginPath();ctx.arc(vx,vy,31,0,TAU);ctx.stroke();}
  for(let i=0;i<player.maxHp;i++)drawMaskIcon(102+i*37,54,i<player.hp,.92);
  ctx.fillStyle="#ffe2a0";ctx.font="700 19px Georgia";ctx.textAlign="left";
  ctx.shadowColor="#000";ctx.shadowBlur=7;
  ctx.fillText("◆ "+player.geo,92,102);
  ctx.fillStyle="rgba(238,243,236,.88)";ctx.font="600 13px Georgia";
  const ab=[save?.abilities.dash?"≫ Dash":null,save?.abilities.double?"↑↑ Sayap":null].filter(Boolean).join("  ");
  if(ab)ctx.fillText(ab,92,124);
  ctx.textAlign="right";ctx.fillStyle="rgba(238,243,236,.82)";
  ctx.fillText(AREAS[areaAt(player.x)].name,viewW-18,96);
  ctx.fillText(fmtTime(runTime),viewW-18,118);
  ctx.shadowBlur=0;
  if(bossRef&&!bossRef.dead&&(bossActive||miniActive)){
    const bw=Math.min(viewW*.72,560),bx=(viewW-bw)/2,by=viewH-34;
    ctx.fillStyle="rgba(238,243,236,.94)";ctx.font="600 15px Georgia";ctx.textAlign="center";
    ctx.shadowColor="#000";ctx.shadowBlur=8;ctx.fillText(bossRef.name,viewW/2,by-12);ctx.shadowBlur=0;
    ctx.fillStyle="rgba(0,0,0,.62)";pathRoundRect(bx,by,bw,11,6);ctx.fill();
    const bg=ctx.createLinearGradient(bx,0,bx+bw,0);bg.addColorStop(0,"#7fd8c7");bg.addColorStop(1,"#e8c877");
    ctx.fillStyle=bg;pathRoundRect(bx+2,by+2,(bw-4)*clamp(bossRef.hp/bossRef.maxHp,0,1),7,4);ctx.fill();
    ctx.strokeStyle="rgba(232,200,119,.75)";pathRoundRect(bx,by,bw,11,6);ctx.stroke();
  }
}
function drawMap(){
  ctx.fillStyle="rgba(3,12,17,.88)";ctx.fillRect(0,0,viewW,viewH);
  ctx.fillStyle="#f8f3e3";ctx.font="600 30px Georgia";ctx.textAlign="center";
  ctx.fillText("PETA ABYSS",viewW/2,116);
  ctx.font="13px Georgia";ctx.fillStyle="#bcd2c7";
  ctx.fillText("Area yang sudah dikunjungi · ✦ bangku · ● kamu",viewW/2,142);
  const mx=viewW*.08,mw=viewW*.84,my=viewH*.40,mh=Math.min(190,viewH*.3);
  AREAS.forEach((a,i)=>{
    const x=mx+mw*a.x0/WORLD_W,w=mw*(a.x1-a.x0)/WORLD_W;
    const visited=save.visited.includes(i);
    ctx.fillStyle=visited?a.mid:"rgba(30,45,52,.55)";
    pathRoundRect(x+4,my,w-8,mh,16);ctx.fill();
    ctx.strokeStyle=visited?a.edge:"rgba(160,180,172,.3)";ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle=visited?"#f8f3e3":"rgba(220,235,228,.38)";
    ctx.font="700 13px Georgia";ctx.textAlign="center";
    const words=a.name.split(" ");
    words.forEach((word,wi)=>ctx.fillText(visited?word:"???",x+w/2,my+34+wi*18));
    if(visited){
      ctx.strokeStyle=a.edge;ctx.lineWidth=4;ctx.beginPath();
      ctx.moveTo(x+16,my+mh-42);ctx.lineTo(x+w*.38,my+mh-76);ctx.lineTo(x+w*.62,my+mh-52);ctx.lineTo(x+w-16,my+mh-88);ctx.stroke();
    }
  });
  benches.forEach(b=>{if(!save.visited.includes(b.area))return;
    const x=mx+mw*b.x/WORLD_W;ctx.fillStyle="#ffe2a0";ctx.font="18px Georgia";ctx.textAlign="center";
    ctx.fillText("✦",x,my+mh-18);});
  const px=mx+mw*(player.x+17)/WORLD_W;
  glowCircle(px,my+mh/2,34,"#ffffff",.5);ellipse(px,my+mh/2,7,7,"#ffffff");
  ctx.fillStyle="#dcebe2";ctx.font="14px Georgia";ctx.textAlign="center";
  ctx.fillText("Ketuk PETA atau tekan M / Esc untuk kembali",viewW/2,my+mh+52);
}
function drawMenuScene(){
  drawWorld();
  // hero HD besar di tebing kiri / tengah portrait
  const portrait=viewW<viewH;
  const hx=portrait?viewW*.5:viewW*.30;
  const hy=portrait?viewH*.56:viewH*.82;
  const s=portrait?2.15:2.5;
  ellipse(hx,hy+8,120,18,"rgba(0,0,0,.45)");
  ctx.fillStyle="#16262e";ctx.beginPath();
  ctx.moveTo(hx-190,viewH+20);ctx.lineTo(hx-130,hy);ctx.quadraticCurveTo(hx,hy-24,hx+140,hy);
  ctx.lineTo(hx+205,viewH+20);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#7fc7ad";ctx.lineWidth=3;ctx.beginPath();
  ctx.moveTo(hx-130,hy);ctx.quadraticCurveTo(hx,hy-24,hx+140,hy);ctx.stroke();
  glowCircle(hx,hy-120,230,"#9fe8d8",.28);
  if(IMG_OK.trees)ctx.drawImage(IMG.trees,0,0,448,400,hx-330,hy-430,560,500);
  if(!drawKnight("idle",time*7,hx,hy,4.4,1,{}))
    drawHeroFigure(hx,hy,s,1,{run:0,blink:Math.sin(time*1.1)>.96,vx:0});
  // floating soul motes around hero
  for(let i=0;i<18;i++){
    const a=time*.35+i*2.4,r=80+hash(i)*130;
    ellipse(hx+Math.cos(a)*r,hy-110+Math.sin(a*1.3)*72,2.4,2.4,"rgba(184,255,233,.75)");
  }
}
function render(){
  const st=document.getElementById("stage");st.classList.toggle("inMenu",state==="menu");st.classList.toggle("inMap",state==="map");
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.imageSmoothingEnabled=false;
  ctx.save();ctx.scale(scale,scale);
  if(state==="menu")drawMenuScene();
  else{drawWorld();drawHUD();if(state==="map")drawMap();}
  ctx.restore();
}
let acc=0;
function frame(ts){
  requestAnimationFrame(frame);
  if(!lastTs)lastTs=ts;
  let dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
  if(hitstop>0){hitstop-=dt;dt*=.12;}
  if(slowmo>0){slowmo-=dt;dt*=.38;}
  if(state!=="panel"&&state!=="pause"&&state!=="map")update(dt);
  else{time+=dt*.25;if(areaTitleTimer>0){areaTitleTimer-=dt;if(areaTitleTimer<=0)$("areaTitle").classList.remove("show");}}
  render();
}
save=loadSave()||defaultSave();
player.geo=save.geo||0;player.maxHp=5+(save.maskShard?1:0);player.hp=player.maxHp;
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
  openMap,closeMap,interact:()=>{const i=nearestInteract();if(i)i.fn();return !!i;},
  area:()=>AREAS[areaAt(player.x)].name,version:"4.0.0",
  assetsReady,assetsLoaded:()=>assetsLoaded,assetsFailed:()=>assetsFailed,
  playerAnim:()=>player.anim,corpses:()=>corpses
};
