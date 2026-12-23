"use strict";
/* ============================================================
   GEBUKARA v2 — Roguelike chamber vertikal analog.
   Terinspirasi mekanik genre roguelike aksi (Attack combo /
   Special / Cast / Dash / Call, chamber terkunci, pintu reward,
   boon dewa, meta-progression). Semua karakter, dewa, nama, dan
   aset orisinal, digambar prosedural di canvas, suara WebAudio.
   ============================================================ */
const W = 540;
let H = 960; // tinggi logis adaptif mengikuti rasio layar (fullscreen portrait)
const ARENA = { x0: 46, x1: 494, y0: 168, y1: 856 };
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);
const clamp = (v,a,b)=>v<a?a:v>b?b:v;
const lerp = (a,b,t)=>a+(b-a)*t;
const rand = (a,b)=>a+Math.random()*(b-a);
const randi = (a,b)=>Math.floor(rand(a,b+1));
const choice = arr=>arr[Math.floor(Math.random()*arr.length)];
const dist2 = (x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1;return dx*dx+dy*dy;};
const angDiff = (a,b)=>{let d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};
const fmtTime = s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0");
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- Data ---------------- */
const WEAPONS = {
  sword:{id:"sword",icon:"🗡️",name:"Pedang Aruna",desc:"Combo 3 tebasan area. Spesial: Nova Api melingkar.",stat:"Damage ⚔⚔ · Jangkauan pendek",
    dmg:26,specialDmg:44,rate:.34,range:104,speed:248,hp:115},
  spear:{id:"spear",icon:"🔱",name:"Tombak Bayu",desc:"Tusukan jauh menembus barisan. Spesial: lempar & kembali.",stat:"Damage ⚔⚔⚔ · Jangkauan jauh",
    dmg:34,specialDmg:52,rate:.46,range:168,speed:238,hp:105},
  bow:{id:"bow",icon:"🏹",name:"Busur Candra",desc:"Panah cepat jarak jauh. Spesial: hujan panah area.",stat:"Damage ⚔ · Paling cepat & aman",
    dmg:19,specialDmg:30,rate:.26,range:430,speed:262,hp:95},
};
const GODS = {
  aruna:{name:"Aruna",title:"Dewa Api",icon:"🔥",color:"#ff7a2f"},
  bayu:{name:"Bayu",title:"Dewa Angin",icon:"🌪️",color:"#7be0a3"},
  guntur:{name:"Guntur",title:"Dewa Petir",icon:"⚡",color:"#ffd83d"},
  segara:{name:"Segara",title:"Dewa Es",icon:"❄️",color:"#6fd8ff"},
  pertiwi:{name:"Pertiwi",title:"Dewi Bumi",icon:"⛰️",color:"#c9a06a"},
  candra:{name:"Candra",title:"Dewi Bulan",icon:"🌙",color:"#c9a7ff"},
};
const SOCKETS = {attack:"Serangan",special:"Spesial",cast:"Cast",dash:"Dash",passive:"Pasif"};
const RARITIES = [
  {name:"Biasa",color:"#b8b0cc",mult:1,w:52},
  {name:"Langka",color:"#4da3ff",mult:1.55,w:30},
  {name:"Epik",color:"#b45cff",mult:2.3,w:13},
  {name:"Legendaris",color:"#ffb03a",mult:3.4,w:5},
];
const ZONES = [
  {name:"Lorong Abyss",floor:"#2a1b4a",floor2:"#241640",tile:"#3a2766",accent:"#7a3fff",glow:"#9a6bff",wall:"#1a0f33",liquid:"#5b2ee5"},
  {name:"Sungai Api",floor:"#3d1a14",floor2:"#331510",tile:"#55241a",accent:"#ff6a2f",glow:"#ff9a3d",wall:"#260d08",liquid:"#ff5a1e"},
  {name:"Taman Beku",floor:"#16303f",floor2:"#122836",tile:"#1f4457",accent:"#6fd8ff",glow:"#aee9ff",wall:"#0b1e29",liquid:"#2fb9e8"},
  {name:"Kuil Emas",floor:"#3a2c12",floor2:"#31250f",tile:"#52401c",accent:"#f4c542",glow:"#ffe9a8",wall:"#241a08",liquid:"#e8a812"},
];
const ENEMY_TYPES = {
  wraith:{hp:52,speed:104,dmg:11,r:20,name:"Roh Pedang"},
  archer:{hp:40,speed:88,dmg:10,r:19,name:"Pemanah Roh"},
  golem:{hp:190,speed:46,dmg:22,r:32,name:"Brute Golem"},
  bomber:{hp:34,speed:138,dmg:20,r:18,name:"Bomber Roh"},
  witch:{hp:58,speed:76,dmg:14,r:20,name:"Penyihir Abyss"},
  shield:{hp:120,speed:66,dmg:15,r:24,name:"Penjaga Perisai"},
};
const META_DEFS = [
  {id:"hp",name:"❤️ Jantung Abyss",desc:"+15 HP maks / level",max:5,cost:l=>20+l*25},
  {id:"dmg",name:"⚔️ Tangan Kegelapan",desc:"+8% damage / level",max:5,cost:l=>25+l*30},
  {id:"dash",name:"➤ Langkah Bayangan",desc:"+1 charge Dash",max:1,cost:()=>90},
  {id:"revive",name:"🌙 Berkah Candra",desc:"Bangkit 1x per run (50% HP)",max:1,cost:()=>140},
];

/* ---------------- Meta (persisten) ---------------- */
let meta = {darkness:0,bestChamber:0,bestKills:0,up:{hp:0,dmg:0,dash:0,revive:0},muted:false};
try{ const m = JSON.parse(localStorage.getItem("gebukara2_meta")||"null"); if(m) meta = Object.assign(meta,m); }catch(e){}
function saveMeta(){ try{ localStorage.setItem("gebukara2_meta",JSON.stringify(meta)); }catch(e){} }

/* ---------------- State ---------------- */
let state = "menu"; // menu | playing | draft | shop | paused | dead | win
let selectedWeapon = "sword";
let run = null, player = null;
let enemies=[], projs=[], eprojs=[], parts=[], floaters=[], hazards=[], pickups=[], afterimages=[], rings=[], slashes=[];
let doors=[], props=[], torches=[];
let chamber=1, zone=ZONES[0], chamberState="combat", spawnQueue=[], spawnTimer=0;
let shake=0, hitstop=0, slowmo=1, slowmoT=0, flashT=0, timeGlobal=0;
let floorCanvas=null, vignetteCanvas=null;
let draftChoices=[], draftKind="boon", shopItems=[];
let bannerTimer=null, toastTimer=null;

function newPlayer(weaponId){
  const w = WEAPONS[weaponId];
  const maxHp = w.hp + meta.up.hp*15;
  return {
    x:W/2,y:700,vx:0,vy:0,r:19,face:-Math.PI/2,aim:-Math.PI/2,moving:0,runPhase:0,
    hp:maxHp,maxHp,weapon:weaponId,speed:w.speed,
    combo:0,comboT:0,atkCd:0,atkAnim:0,atkStage:0,specialCd:0,specialAnim:0,castAnim:0,
    dashCharges:2+meta.up.dash,dashMax:2+meta.up.dash,dashRegen:0,dashT:0,dashDir:0,iframes:0,hurtT:0,dead:false,deathT:0,
    castStones:3,call:0,shield:0,regen:0,armor:0,crit:0.05,lifesteal:0,hasteT:0,
    dmgMult:1+meta.up.dmg*0.08,atkSpeedMult:1,projBonus:0,rangeMult:1,revived:false,
    scarf:Array.from({length:7},()=>({x:W/2,y:716})),
  };
}
function newRun(weaponId){
  run = {weapon:weaponId,gold:0,darkness:0,kills:0,time:0,boons:[],hammer:{},endless:false,callGod:null};
  player = newPlayer(weaponId);
  chamber = 0;
}
function boonOf(god,socket){ return run.boons.find(b=>b.god===god&&b.socket===socket); }
function boonPower(god,socket){ const b=boonOf(god,socket); return b? b.mult*(1+(b.level-1)*0.55):0; }

/* ---------------- Audio synth ---------------- */
let AC=null, masterGain=null, musicTimer=null, musicStep=0;
function initAudio(){
  if(AC){ if(AC.state==="suspended") AC.resume(); return; }
  try{
    AC = new (window.AudioContext||window.webkitAudioContext)();
    masterGain = AC.createGain(); masterGain.gain.value = meta.muted?0:0.5; masterGain.connect(AC.destination);
    startMusic();
  }catch(e){}
}
function tone(f0,f1,dur,type,vol,when=0){
  if(!AC||meta.muted) return;
  const t=AC.currentTime+when, o=AC.createOscillator(), g=AC.createGain();
  o.type=type; o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g); g.connect(masterGain); o.start(t); o.stop(t+dur+0.02);
}
function noise(dur,vol,freq=1200,when=0){
  if(!AC||meta.muted) return;
  const t=AC.currentTime+when, len=Math.floor(AC.sampleRate*dur);
  const buf=AC.createBuffer(1,len,AC.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const src=AC.createBufferSource(); src.buffer=buf;
  const f=AC.createBiquadFilter(); f.type="bandpass"; f.frequency.value=freq;
  const g=AC.createGain(); g.gain.value=vol;
  src.connect(f); f.connect(g); g.connect(masterGain); src.start(t);
}
const SFX = {
  slash(){noise(.11,.16,2600);tone(700,180,.09,"sawtooth",.035);},
  hit(){noise(.07,.2,900);tone(180,70,.08,"square",.09);},
  crit(){tone(1200,2400,.12,"square",.08);noise(.1,.18,3400);},
  dash(){noise(.18,.13,700);},
  cast(){tone(500,1100,.18,"sine",.12);},
  special(){tone(220,660,.22,"sawtooth",.1);noise(.2,.14,1500);},
  hurt(){tone(300,90,.18,"sawtooth",.16);},
  pickup(){tone(880,1320,.1,"sine",.1);},
  boon(){[523,659,784,1046].forEach((f,i)=>tone(f,f,.35,"sine",.11,i*.09));},
  door(){tone(140,70,.5,"triangle",.18);noise(.4,.07,300);},
  boss(){tone(90,45,.9,"sawtooth",.28);tone(135,60,.9,"square",.14,.08);noise(.8,.12,240);},
  die(){tone(400,40,1.1,"triangle",.22);},
  win(){[392,523,659,784,1046].forEach((f,i)=>tone(f,f,.5,"triangle",.13,i*.13));},
  call(){tone(196,784,.6,"sawtooth",.14);noise(.55,.16,2000);},
  boom(){noise(.45,.3,220);tone(120,35,.45,"sine",.3);},
};
function startMusic(){
  if(musicTimer) return;
  const bass=[110,110,130.8,98,110,110,164.8,146.8];
  const pluck=[440,523,659,523,587,659,784,659,440,523,659,880,784,659,587,523];
  musicTimer=setInterval(()=>{
    if(!AC||meta.muted||state==="menu"&&false) return;
    if(state==="paused") return;
    const s=musicStep++;
    if(s%2===0) tone(bass[(s/2)%8|0],bass[(s/2)%8|0],.5,"triangle",.055);
    if(Math.random()<.82) tone(pluck[s%16],pluck[s%16]*.995,.32,"sine",.032);
  },340);
}

/* ---------------- Input: analog + tombol + keyboard/mouse ---------------- */
const keys={};
const joy={active:false,id:null,ox:0,oy:0,dx:0,dy:0,mag:0};
let mouseAim=null, attackHeld=false;
const frame=$("frame");
function framePos(e){ const r=frame.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*W, y:(e.clientY-r.top)/r.height*H}; }

const joyZone=$("joy-zone"), joyBase=$("joy-base"), joyKnob=$("joy-knob");
function joySetBase(x,y){
  const r=frame.getBoundingClientRect();
  joyBase.style.left=(x/W*r.width-62)+"px";
  joyBase.style.top=(y/H*r.height-62)+"px";
  joyBase.style.bottom="auto";
}
joyZone.addEventListener("pointerdown",e=>{
  initAudio(); if(joy.active) return;
  const p=framePos(e); joy.active=true; joy.id=e.pointerId; joy.ox=p.x; joy.oy=p.y; joy.dx=joy.dy=joy.mag=0;
  joySetBase(p.x,p.y); joyBase.classList.add("active");
  joyKnob.style.transform="translate(-50%,-50%)";
  joyZone.setPointerCapture(e.pointerId); e.preventDefault();
});
joyZone.addEventListener("pointermove",e=>{
  if(!joy.active||e.pointerId!==joy.id) return;
  const p=framePos(e); let dx=p.x-joy.ox, dy=p.y-joy.oy;
  const d=Math.hypot(dx,dy), max=56;
  if(d>max){ dx=dx/d*max; dy=dy/d*max; }
  const dead=7;
  joy.mag = d<dead?0:clamp((d-dead)/(max-dead),0,1);
  if(d>0.01){ joy.dx=dx/(d||1); joy.dy=dy/(d||1); }
  joyKnob.style.transform=`translate(calc(-50% + ${dx*0.72}px), calc(-50% + ${dy*0.72}px))`;
  e.preventDefault();
});
function joyEnd(e){
  if(e.pointerId!==joy.id) return;
  joy.active=false; joy.id=null; joy.dx=joy.dy=joy.mag=0;
  joyBase.classList.remove("active");
  joyBase.style.left="26px"; joyBase.style.top="auto"; joyBase.style.bottom="calc(34px + env(safe-area-inset-bottom))";
  joyKnob.style.transform="translate(-50%,-50%)";
}
joyZone.addEventListener("pointerup",joyEnd);
joyZone.addEventListener("pointercancel",joyEnd);

function bindBtn(id,fn,hold=false){
  const el=$(id);
  el.addEventListener("pointerdown",e=>{
    initAudio(); el.classList.add("pressed"); el.setPointerCapture(e.pointerId);
    if(hold) attackHeld=true;
    fn(); e.preventDefault(); e.stopPropagation();
  });
  const off=e=>{ el.classList.remove("pressed"); if(hold) attackHeld=false; };
  el.addEventListener("pointerup",off); el.addEventListener("pointercancel",off);
}
bindBtn("btn-attack",()=>tryAttack(),true);
bindBtn("btn-special",()=>trySpecial());
bindBtn("btn-cast",()=>tryCast());
bindBtn("btn-dash",()=>tryDash());
bindBtn("btn-call",()=>tryCall());

canvas.addEventListener("pointermove",e=>{ if(e.pointerType==="mouse") mouseAim=framePos(e); });
canvas.addEventListener("pointerdown",e=>{
  initAudio();
  const p=framePos(e);
  if(state==="playing"&&chamberState==="reward"){
    for(const d of doors){ if(Math.abs(p.x-d.x)<62&&Math.abs(p.y-d.y)<78){ chooseDoor(d); return; } }
  }
  if(e.pointerType==="mouse"&&state==="playing"){
    mouseAim=p;
    if(e.button===0){ attackHeld=true; tryAttack(); }
    if(e.button===2) trySpecial();
  }
});
addEventListener("pointerup",e=>{ if(e.pointerType==="mouse") attackHeld=false; });
canvas.addEventListener("contextmenu",e=>e.preventDefault());
document.addEventListener("gesturestart",e=>e.preventDefault());
document.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});

addEventListener("keydown",e=>{
  const k=e.key.toLowerCase();
  if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(k)) e.preventDefault();
  keys[k]=true; initAudio();
  if(state==="draft"&&["1","2","3"].includes(k)){ pickDraft(+k-1); return; }
  if(k==="m"){ toggleMute(); return; }
  if(k==="p"||k==="escape"){
    if(state==="playing") pauseGame();
    else if(state==="paused") resumeGame();
    return;
  }
  if(state!=="playing") return;
  if(k==="e") trySpecial();
  if(k==="q") tryCast();
  if(k===" "||k==="shift") tryDash();
  if(k==="f"||k==="r") tryCall();
  if(k==="j") tryAttack();
});
addEventListener("keyup",e=>{ keys[e.key.toLowerCase()]=false; });

function moveInput(){
  let x=0,y=0,mag=0;
  if(joy.active&&joy.mag>0){ x=joy.dx; y=joy.dy; mag=joy.mag; }
  else{
    if(keys["a"]||keys["arrowleft"]) x-=1;
    if(keys["d"]||keys["arrowright"]) x+=1;
    if(keys["w"]||keys["arrowup"]) y-=1;
    if(keys["s"]||keys["arrowdown"]) y+=1;
    const d=Math.hypot(x,y); if(d>0){ x/=d; y/=d; mag=1; }
  }
  return {x,y,mag};
}
function nearestEnemy(x,y,maxD=1e9,cone=null){
  let best=null,bd=maxD*maxD;
  for(const e of enemies){
    if(e.spawnT>0||e.hp<=0) continue;
    const d=dist2(x,y,e.x,e.y);
    if(cone!==null&&Math.abs(angDiff(Math.atan2(e.y-y,e.x-x),cone))>1.25) continue;
    if(d<bd){ bd=d; best=e; }
  }
  return best;
}
function aimAngle(){
  if(mouseAim&&matchMedia("(pointer:fine)").matches&&player)
    return Math.atan2(mouseAim.y-player.y,mouseAim.x-player.x);
  const t=nearestEnemy(player.x,player.y,470,player.face);
  if(t) return Math.atan2(t.y-player.y,t.x-player.x);
  return player.face;
}

/* ---------------- Chamber ---------------- */
function zoneFor(ch){ return ZONES[Math.floor((ch-1)/4)%ZONES.length]; }
function scaleFor(ch){ return {hp:1+(ch-1)*0.16,dmg:1+(ch-1)*0.07}; }
function startChamber(ch){
  chamber=ch; zone=zoneFor(ch); chamberState="combat";
  enemies=[]; projs=[]; eprojs=[]; hazards=[]; doors=[]; pickups=pickups.filter(p=>p.kind==="stone");
  player.x=W/2; player.y=ARENA.y1-96; player.vx=player.vy=0; player.face=-Math.PI/2;
  player.scarf.forEach(s=>{s.x=player.x;s.y=player.y+16;});
  // props: pilar + obor
  props=[]; torches=[];
  const layouts=[
    [{x:110,y:330},{x:430,y:330},{x:110,y:600},{x:430,y:600}],
    [{x:270,y:400},{x:105,y:560},{x:435,y:560}],
    [{x:120,y:280},{x:420,y:280},{x:270,y:540},{x:120,y:720},{x:420,y:720}],
    [{x:150,y:450},{x:390,y:450}],
  ];
  props=choice(layouts).map(p=>({x:p.x,y:p.y,r:26,kind:"pillar"}));
  torches=[{x:66,y:230},{x:474,y:230},{x:66,y:ARENA.y1-66},{x:474,y:ARENA.y1-66}].map(t=>({...t,ph:rand(0,9)}));
  renderFloor();
  // susun gelombang musuh
  spawnQueue=[];
  if(ch===10&&!run.endless){ spawnQueue.push({type:"boss",delay:.6}); }
  else if(ch===5){ spawnQueue.push({type:"miniboss",delay:.6}); }
  else{
    const pool=["wraith","wraith","archer","bomber"];
    if(ch>=2) pool.push("witch","shield");
    if(ch>=3) pool.push("golem","archer","wraith");
    if(ch>=6) pool.push("golem","witch","shield","bomber");
    const n=Math.min(4+ch,13);
    for(let i=0;i<n;i++) spawnQueue.push({type:choice(pool),delay:.4+i*.55,elite:ch>=4&&Math.random()<.1});
    if(ch>10&&ch%5===0) spawnQueue.push({type:"miniboss",delay:2});
  }
  spawnTimer=0;
  const label = ch===10&&!run.endless ? "⚠ BOSS KUIL EMAS ⚠" : ch===5 ? "⚠ MINIBOSS ⚠" : `Chamber ${ch} — ${zone.name}`;
  showBanner(label);
  SFX.door();
  updateHUD();
}
function spawnEnemy(type,elite=false){
  const sc=scaleFor(chamber);
  const side=randi(0,2);
  let x,y;
  if(side===0){ x=rand(90,450); y=rand(215,300); }
  else if(side===1){ x=rand(80,150); y=rand(300,560); }
  else{ x=rand(390,460); y=rand(300,560); }
  if(type==="boss"||type==="miniboss"){ x=W/2; y=300; }
  const base = type==="boss" ? {hp:1050,speed:72,dmg:24,r:52,name:"RAKSASA KUIL EMAS"}
    : type==="miniboss" ? {hp:520,speed:82,dmg:18,r:40,name:"PENJAGA GERBANG"}
    : ENEMY_TYPES[type];
  const hpMul=(elite?2.6:1)*sc.hp*(run.endless?1+(chamber-10)*.12:1);
  const e={
    type,x,y,vx:0,vy:0,r:base.r*(elite?1.3:1),hp:base.hp*hpMul,maxHp:base.hp*hpMul,
    speed:base.speed*rand(.9,1.1)*(elite?1.15:1),dmg:base.dmg*sc.dmg*(elite?1.35:1),
    name:base.name,elite,spawnT:.75,flash:0,animT:rand(0,9),face:Math.PI/2,
    state:"chase",stateT:rand(.4,1.2),atkCd:rand(.6,1.6),teleT:0,burnT:0,burnDps:0,slowT:0,freezeT:0,
    castStones:0,phase:1,patternT:2.2,hitByDash:false,
  };
  enemies.push(e);
  burst(x,y,elite?"#ffb03a":zone.accent,16,150,.5,3);
  ringFx(x,y,elite?"#ffb03a":zone.glow,54);
  if(type==="boss"||type==="miniboss"){ SFX.boss(); shakeIt(7); }
  return e;
}
function chamberCleared(){
  chamberState="reward";
  const rewardPool=["boon","gold","heal","hammer","darkness","boon"];
  let a=choice(rewardPool), b=choice(rewardPool);
  if(b===a) b = a==="boon"?"gold":"boon";
  doors=[{x:150,y:212,kind:a},{x:390,y:212,kind:b}];
  showBanner("Chamber Bersih!");
  SFX.boon();
  // hadiah kecil: gold beterbangan
  for(let i=0;i<5;i++) dropPickup(player.x+rand(-70,70),player.y+rand(-90,30),"gold",randi(2,6));
}
const REWARD_INFO={
  boon:{icon:"✦",label:"Berkat Dewa",color:"#c9a7ff"},
  gold:{icon:"🪙",label:"Harta Gold",color:"#ffd83d"},
  heal:{icon:"❤️",label:"Sembuh",color:"#ff8a7a"},
  hammer:{icon:"🔨",label:"Palu Senjata",color:"#ffb03a"},
  darkness:{icon:"🌑",label:"Kegelapan",color:"#9a6bff"},
};
function chooseDoor(d){
  if(chamberState!=="reward") return;
  chamberState="transition"; doors=[];
  SFX.door(); burst(d.x,d.y,REWARD_INFO[d.kind].color,26,220,.7,3.5);
  if(d.kind==="gold"){ const g=randi(35,60)+chamber*4; run.gold+=g; toast(`🪙 +${g} gold`); nextChamber(); }
  else if(d.kind==="heal"){ const h=Math.round(player.maxHp*.35); healPlayer(h); toast(`❤️ Sembuh +${h}`); nextChamber(); }
  else if(d.kind==="darkness"){ const n=randi(14,24)+chamber*2; run.darkness+=n; toast(`🌑 +${n} kegelapan`); nextChamber(); }
  else if(d.kind==="boon") openDraft("boon");
  else if(d.kind==="hammer") openDraft("hammer");
  updateHUD();
}
function nextChamber(){
  if(chamber%4===0&&chamberState!=="shopDone"){ openShop(); return; }
  startChamber(chamber+1);
}

/* ---------------- Efek / partikel ---------------- */
function burst(x,y,color,n=12,speed=180,life=.5,size=3,grav=0){
  for(let i=0;i<n;i++){
    if(parts.length>420) return;
    const a=rand(0,Math.PI*2), s=rand(speed*.25,speed);
    parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,life:rand(life*.5,life),maxLife:life,color,size:rand(size*.5,size*1.4),grav});
  }
}
function ringFx(x,y,color,maxR=70,width=4){ rings.push({x,y,r:8,maxR,color,width,life:.38,maxLife:.38}); }
function floater(x,y,text,color="#fff",size=17){ floaters.push({x:x+rand(-8,8),y,text,color,size,life:.85,vy:-72}); }
function shakeIt(n){ if(!REDUCED) shake=Math.max(shake,n); }
function hitstopIt(t){ if(!REDUCED) hitstop=Math.max(hitstop,t); }
function dropPickup(x,y,kind,val=1){
  pickups.push({x:clamp(x,ARENA.x0+14,ARENA.x1-14),y:clamp(y,ARENA.y0+14,ARENA.y1-14),vx:rand(-70,70),vy:rand(-120,-30),kind,val,t:0});
}
function healPlayer(n){
  player.hp=clamp(player.hp+n,0,player.maxHp);
  floater(player.x,player.y-44,"+"+Math.round(n),"#7be0a3",18);
  burst(player.x,player.y-10,"#7be0a3",14,110,.7,3,-60);
  updateHUD();
}

/* ---------------- Boon efek ---------------- */
function applyGodHit(e,god,power,baseDmg,srcX,srcY){
  if(power<=0||e.hp<=0) return;
  const a=Math.atan2(e.y-srcY,e.x-srcX);
  if(god==="aruna"){ e.burnT=3; e.burnDps=Math.max(e.burnDps,baseDmg*.16*power); burst(e.x,e.y,"#ff7a2f",6,130,.4,3); }
  else if(god==="bayu"){ e.vx+=Math.cos(a)*260*power; e.vy+=Math.sin(a)*260*power; player.hasteT=Math.max(player.hasteT,.8*power); burst(e.x,e.y,"#7be0a3",6,170,.35,2.6); }
  else if(god==="guntur"){
    let from=e,hit=new Set([e]);
    for(let i=0;i<2+Math.floor(power);i++){
      const t=enemies.filter(o=>o.hp>0&&o.spawnT<=0&&!hit.has(o)&&dist2(from.x,from.y,o.x,o.y)<190*190)
        .sort((p,q)=>dist2(from.x,from.y,p.x,p.y)-dist2(from.x,from.y,q.x,q.y))[0];
      if(!t) break;
      slashes.push({kind:"bolt",x1:from.x,y1:from.y-14,x2:t.x,y2:t.y-14,life:.16,maxLife:.16,color:"#ffd83d"});
      damageEnemy(t,baseDmg*.45*power,{noProc:true,srcX:from.x,srcY:from.y});
      hit.add(t); from=t;
    }
    burst(e.x,e.y-14,"#ffd83d",8,190,.3,2.6);
  }
  else if(god==="segara"){ e.slowT=Math.max(e.slowT,1.6*power); if(Math.random()<.12*power) e.freezeT=Math.max(e.freezeT,.9); burst(e.x,e.y,"#6fd8ff",7,120,.45,3); }
  else if(god==="pertiwi"){ player.shield=Math.min(40,player.shield+3*power); burst(player.x,player.y-16,"#c9a06a",5,90,.5,3,-40); }
  else if(god==="candra"){ healPlayer(baseDmg*.06*power); burst(e.x,e.y,"#c9a7ff",6,110,.45,3,-50); }
}
function procBoons(e,socket,baseDmg,srcX,srcY){
  for(const god of Object.keys(GODS)){
    const p=boonPower(god,socket);
    if(p>0) applyGodHit(e,god,p,baseDmg,srcX,srcY);
  }
}

/* ---------------- Damage ---------------- */
function damageEnemy(e,dmg,opt={}){
  if(e.hp<=0||e.spawnT>0) return;
  let crit=false;
  if(!opt.noCrit&&Math.random()<player.crit+boonPower("candra","passive")*.06){ crit=true; dmg*=1.9; }
  // perisai: blok frontal
  if(e.type==="shield"&&!opt.ignoreShield){
    const fromA=Math.atan2((opt.srcY??player.y)-e.y,(opt.srcX??player.x)-e.x);
    if(Math.abs(angDiff(fromA,e.face))<1.05){
      dmg*=.18; floater(e.x,e.y-e.r-16,"BLOK!","#bcd6ff",14); burst(e.x+Math.cos(fromA)*24,e.y+Math.sin(fromA)*24,"#bcd6ff",7,170,.3,2.6); SFX.hit();
    }
  }
  e.hp-=dmg; e.flash=.12;
  const kb=opt.kb??120, a=Math.atan2(e.y-(opt.srcY??player.y),e.x-(opt.srcX??player.x));
  if(e.type!=="golem"&&e.type!=="boss"&&e.type!=="miniboss"){ e.vx+=Math.cos(a)*kb; e.vy+=Math.sin(a)*kb; }
  floater(e.x,e.y-e.r-12,Math.round(dmg),crit?"#ffd83d":"#ffffff",crit?25:16);
  burst(e.x,e.y-8,crit?"#ffd83d":"#e8dcff",crit?12:6,200,.35,2.8);
  player.call=clamp(player.call+dmg*.045,0,100);
  if(player.lifesteal>0) healPlayer(dmg*player.lifesteal);
  if(!opt.noProc&&opt.socket) procBoons(e,opt.socket,dmg,opt.srcX??player.x,opt.srcY??player.y);
  if(crit){ SFX.crit(); hitstopIt(.045); } else SFX.hit();
  if(e.hp<=0) killEnemy(e);
  updateHUD();
}
function killEnemy(e){
  e.hp=0; run.kills++;
  burst(e.x,e.y-10,e.elite?"#ffb03a":zone.glow,30,260,.8,3.6);
  ringFx(e.x,e.y,zone.glow,64);
  shakeIt(e.type==="boss"?14:e.type==="golem"?5:2.5);
  // batu jiwa kembali
  for(let i=0;i<e.castStones;i++) dropPickup(e.x,e.y,"stone",1);
  e.castStones=0;
  const goldN=e.type==="boss"?90:e.type==="miniboss"?55:e.elite?22:randi(2,7);
  for(let i=0;i<Math.min(6,Math.ceil(goldN/8));i++) dropPickup(e.x,e.y,"gold",Math.ceil(goldN/Math.min(6,Math.ceil(goldN/8))));
  if(Math.random()<.14) dropPickup(e.x,e.y,"heart",14);
  if(e.elite||e.type==="miniboss") { const d=randi(8,14); run.darkness+=d; toast(`🌑 +${d} kegelapan`); }
  if(e.type==="boss"&&!run.endless){
    slowmo=.22; slowmoT=1.1; SFX.boom(); SFX.win();
    setTimeout(()=>{ if(state==="playing") winRun(); },1150);
  }
  updateHUD();
}
function hurtPlayer(dmg,srcX,srcY){
  if(player.dead||player.iframes>0||player.dashT>0||state!=="playing") return;
  dmg=Math.max(1,dmg-player.armor-boonPower("pertiwi","passive")*2);
  if(player.shield>0){ const absorbed=Math.min(player.shield,dmg); player.shield-=absorbed; dmg-=absorbed; }
  if(dmg>0){
    player.hp-=dmg; player.hurtT=.3; player.iframes=.55;
    const a=Math.atan2(player.y-srcY,player.x-srcX);
    player.vx+=Math.cos(a)*300; player.vy+=Math.sin(a)*300;
    floater(player.x,player.y-46,"-"+Math.round(dmg),"#ff8a7a",19);
    burst(player.x,player.y-12,"#ff5a4a",14,220,.5,3.2);
    player.call=clamp(player.call+9,0,100);
    shakeIt(6); SFX.hurt();
    if(player.hp<=0){
      if(meta.up.revive>0&&!player.revived){
        player.revived=true; player.hp=player.maxHp*.5; player.iframes=2;
        ringFx(player.x,player.y,"#c9a7ff",130,6); burst(player.x,player.y,"#c9a7ff",42,300,1,4);
        showBanner("🌙 Berkah Candra!"); SFX.boon();
      }else{ player.hp=0; player.dead=true; player.deathT=0; SFX.die(); slowmo=.3; slowmoT=1.2; }
    }
  }else{
    floater(player.x,player.y-46,"PERISAI","#c9a06a",13); SFX.hit();
  }
  updateHUD();
}

/* ---------------- Aksi pemain ---------------- */
function weaponDef(){ return WEAPONS[player.weapon]; }
function tryAttack(){
  if(state!=="playing"||player.dead||player.atkCd>0) return;
  const w=weaponDef();
  player.combo = player.comboT>0 ? (player.combo+1)%3 : 0;
  player.comboT=.85;
  player.atkStage=player.combo;
  player.atkCd=w.rate/player.atkSpeedMult;
  player.atkAnim=.24;
  const aim=aimAngle(); player.face=aim; player.aim=aim;
  const dashStrike = player.dashT>0||player.iframes>.32;
  const mult=(player.combo===2?1.55:1)*(dashStrike?1.5:1)*player.dmgMult;
  const dmg=w.dmg*mult;
  SFX.slash();
  // lunge kecil
  player.vx+=Math.cos(aim)*(player.weapon==="bow"?-40:150);
  player.vy+=Math.sin(aim)*(player.weapon==="bow"?-40:150);
  if(player.weapon==="sword"){
    const range=w.range*player.rangeMult*(player.combo===2?1.22:1);
    slashes.push({kind:"arc",x:player.x,y:player.y-14,a:aim,stage:player.combo,range,life:.2,maxLife:.2,color:"#ffd83d"});
    let hitAny=false;
    for(const e of [...enemies]){
      const d=Math.hypot(e.x-player.x,e.y-player.y);
      if(d<range+e.r&&Math.abs(angDiff(Math.atan2(e.y-player.y,e.x-player.x),aim))<1.15){
        damageEnemy(e,dmg,{socket:"attack",kb:player.combo===2?330:170}); hitAny=true;
      }
    }
    if(hitAny) hitstopIt(player.combo===2?.06:.03);
  }else if(player.weapon==="spear"){
    const range=w.range*player.rangeMult;
    slashes.push({kind:"thrust",x:player.x,y:player.y-14,a:aim,stage:player.combo,range,life:.18,maxLife:.18,color:"#7be0a3"});
    for(const e of [...enemies]){
      const dx=e.x-player.x, dy=e.y-player.y, d=Math.hypot(dx,dy);
      const along=dx*Math.cos(aim)+dy*Math.sin(aim), perp=Math.abs(-dx*Math.sin(aim)+dy*Math.cos(aim));
      if(along>0&&along<range+e.r&&perp<34+e.r*.6) damageEnemy(e,dmg,{socket:"attack",kb:210});
    }
  }else{ // bow
    const n=1+player.projBonus+(player.combo===2?1:0);
    for(let i=0;i<n;i++){
      const a=aim+(i-(n-1)/2)*.11;
      projs.push({kind:"arrow",x:player.x+Math.cos(a)*22,y:player.y-18+Math.sin(a)*22,vx:Math.cos(a)*760,vy:Math.sin(a)*760,
        dmg,r:7,life:.62,socket:"attack",pierce:player.combo===2?2:0,hitSet:new Set()});
    }
  }
}
function trySpecial(){
  if(state!=="playing"||player.dead||player.specialCd>0) return;
  const w=weaponDef();
  player.specialCd=3.2; player.specialAnim=.4;
  const aim=aimAngle(); player.face=aim;
  const dmg=w.specialDmg*player.dmgMult;
  SFX.special();
  if(player.weapon==="sword"){
    ringFx(player.x,player.y,"#ff7a2f",150,7);
    burst(player.x,player.y-10,"#ff7a2f",34,320,.6,3.6);
    shakeIt(5);
    for(const e of [...enemies])
      if(Math.hypot(e.x-player.x,e.y-player.y)<152+e.r) damageEnemy(e,dmg,{socket:"special",kb:420});
  }else if(player.weapon==="spear"){
    projs.push({kind:"spearThrow",x:player.x,y:player.y-18,vx:Math.cos(aim)*680,vy:Math.sin(aim)*680,
      dmg,r:13,life:1.15,socket:"special",pierce:99,hitSet:new Set(),returning:false,a:aim});
  }else{
    const t=nearestEnemy(player.x,player.y,560)||{x:player.x+Math.cos(aim)*240,y:player.y+Math.sin(aim)*240};
    hazards.push({kind:"arrowRain",x:t.x,y:t.y,r:118,t:.55,dmg,socket:"special",friendly:true});
  }
  updateHUD();
}
function tryCast(){
  if(state!=="playing"||player.dead||player.castStones<=0) { if(player&&player.castStones<=0) toast("◆ Batu Jiwa habis — ambil lagi!"); return; }
  player.castStones--; player.castAnim=.3;
  const aim=aimAngle(); player.face=aim;
  SFX.cast();
  projs.push({kind:"stone",x:player.x,y:player.y-22,vx:Math.cos(aim)*620,vy:Math.sin(aim)*620,
    dmg:22*player.dmgMult,r:11,life:.8,socket:"cast",pierce:0,hitSet:new Set()});
  updateHUD();
}
function tryDash(){
  if(state!=="playing"||player.dead||player.dashCharges<=0||player.dashT>0) return;
  const mv=moveInput();
  const dir=(mv.mag>0)?Math.atan2(mv.y,mv.x):player.face;
  player.dashCharges--; player.dashT=.21; player.dashDir=dir; player.iframes=Math.max(player.iframes,.3);
  player.face=dir;
  SFX.dash();
  burst(player.x,player.y-8,"#9be8ff",10,150,.35,2.8);
  updateHUD();
}
function tryCall(){
  if(state!=="playing"||player.dead||player.call<100) return;
  player.call=0;
  const god=run.callGod||"guntur", g=GODS[god];
  SFX.call(); shakeIt(10); flashT=.25;
  showBanner(`${g.icon} CALL ${g.name.toUpperCase()}!`);
  ringFx(player.x,player.y,g.color,340,9);
  burst(player.x,player.y-20,g.color,70,420,1,4.2);
  for(const e of [...enemies]){
    const d=Math.hypot(e.x-player.x,e.y-player.y);
    if(d<360+e.r){
      damageEnemy(e,150*player.dmgMult,{socket:"special",kb:520,ignoreShield:true});
      applyGodHit(e,god,2.2,150,player.x,player.y);
    }
  }
  updateHUD();
}

/* ---------------- Draft boon & palu ---------------- */
function rollRarity(){
  const total=RARITIES.reduce((s,r)=>s+r.w,0); let x=Math.random()*total;
  for(const r of RARITIES){ x-=r.w; if(x<=0) return r; }
  return RARITIES[0];
}
const BOON_TEXT={
  aruna:{attack:"Serangan membakar musuh (damage api per detik).",special:"Spesial membakar musuh lebih ganas.",cast:"Cast membakar musuh yang kena.",dash:"Dash meninggalkan jejak api pembakar.",passive:"Musuh di dekatmu perlahan terbakar."},
  bayu:{attack:"Serangan menghempas musuh + kau bergerak lebih cepat sesaat.",special:"Spesial menghempas musuh jauh + haste.",cast:"Cast menghempas musuh + haste.",dash:"Dash lebih jauh & menghempas musuh yang dilewati.",passive:"+Kecepatan gerak permanen."},
  guntur:{attack:"Serangan menyambar petir berantai ke musuh lain.",special:"Spesial memicu petir berantai.",cast:"Cast memicu petir berantai.",dash:"Dash menyambar musuh di sekitarmu.",passive:"Petir sesekali menyambar musuh acak."},
  segara:{attack:"Serangan memperlambat, kadang membekukan musuh.",special:"Spesial memperlambat & membekukan.",cast:"Cast memperlambat & membekukan.",dash:"Dash membekukan musuh yang dilewati.",passive:"Musuh di dekatmu bergerak lebih lambat."},
  pertiwi:{attack:"Serangan memberimu perisai batu.",special:"Spesial memberimu perisai batu besar.",cast:"Cast memberimu perisai batu.",dash:"Dash memberimu perisai batu.",passive:"+Armor & regenerasi HP."},
  candra:{attack:"Serangan menghisap HP musuh untukmu.",special:"Spesial menghisap HP lebih banyak.",cast:"Cast menghisap HP musuh.",dash:"Dash menghisap HP musuh yang dilewati.",passive:"+Peluang crit & lifesteal."},
};
function makeBoonChoices(){
  const out=[], used=new Set();
  while(out.length<3){
    const god=choice(Object.keys(GODS)), socket=choice(Object.keys(SOCKETS));
    const key=god+socket; if(used.has(key)) continue; used.add(key);
    const rar=rollRarity(), existing=boonOf(god,socket);
    out.push({kind:"boon",god,socket,rarity:rar,level:existing?existing.level+1:1});
  }
  return out;
}
const HAMMERS=[
  {id:"dmg",icon:"🔨",name:"Palu Kehancuran",desc:"+18% semua damage.",apply(){player.dmgMult*=1.18;}},
  {id:"speed",icon:"🌀",name:"Palu Badai",desc:"+16% kecepatan serangan & spesial lebih cepat.",apply(){player.atkSpeedMult*=1.16;}},
  {id:"proj",icon:"🎯",name:"Palu Ganda",desc:"+1 proyektil (panah/cast menyebar) & +10% damage.",apply(){player.projBonus+=1;player.dmgMult*=1.1;}},
  {id:"range",icon:"📏",name:"Palu Jangkauan",desc:"+22% jangkauan serangan & +8% kecepatan gerak.",apply(){player.rangeMult*=1.22;player.speed*=1.08;}},
  {id:"hp",icon:"❤️",name:"Palu Kehidupan",desc:"+30 HP maks & sembuh 30.",apply(){player.maxHp+=30;healPlayer(30);}},
  {id:"crit",icon:"💥",name:"Palu Presisi",desc:"+12% peluang crit.",apply(){player.crit+=.12;}},
];
function openDraft(kind){
  draftKind=kind; state="draft";
  draftChoices = kind==="boon" ? makeBoonChoices() : [...HAMMERS].sort(()=>Math.random()-.5).slice(0,3).map(h=>({kind:"hammer",hammer:h}));
  $("draft-kicker").textContent = kind==="boon"?"✦ BERKAT DEWA ✦":"🔨 PALU SENJATA 🔨";
  $("draft-title").textContent = kind==="boon"?"Pilih Berkat":"Pilih Tempaan";
  const wrap=$("draft-cards"); wrap.innerHTML="";
  draftChoices.forEach((c,i)=>{
    const btn=document.createElement("button"); btn.className="boon-card";
    if(c.kind==="boon"){
      const g=GODS[c.god];
      btn.style.setProperty("--rc",c.rarity.color); btn.style.setProperty("--gc",g.color);
      btn.innerHTML=`<div class="boon-orb">${g.icon}</div><div>
        <h3>${g.name} — ${SOCKETS[c.socket]}${c.level>1?" Lv"+c.level:""}</h3>
        <div class="b-meta">${c.rarity.name} · ${g.title}</div><p>${BOON_TEXT[c.god][c.socket]}</p></div>`;
    }else{
      btn.style.setProperty("--rc","#ffb03a"); btn.style.setProperty("--gc","#ffb03a");
      btn.innerHTML=`<div class="boon-orb">${c.hammer.icon}</div><div>
        <h3>${c.hammer.name}</h3><div class="b-meta">Tempaan Senjata</div><p>${c.hammer.desc}</p></div>`;
    }
    btn.addEventListener("click",()=>{initAudio();pickDraft(i);});
    wrap.appendChild(btn);
  });
  $("draft").classList.remove("hidden");
  $("controls").classList.add("hidden");
}
function pickDraft(i){
  if(state!=="draft"||!draftChoices[i]) return;
  const c=draftChoices[i];
  if(c.kind==="boon"){
    const existing=boonOf(c.god,c.socket);
    if(existing){ existing.level=c.level; existing.mult=Math.max(existing.mult,c.rarity.mult); }
    else run.boons.push({god:c.god,socket:c.socket,rarity:c.rarity.name,mult:c.rarity.mult,level:1});
    run.callGod=c.god;
    applyPassiveBoons();
    toast(`${GODS[c.god].icon} Berkat ${GODS[c.god].name} — ${SOCKETS[c.socket]}!`);
  }else{
    c.hammer.apply(); run.hammer[c.hammer.id]=(run.hammer[c.hammer.id]||0)+1;
    toast(`${c.hammer.icon} ${c.hammer.name}!`);
  }
  SFX.boon();
  $("draft").classList.add("hidden");
  state="playing";
  $("controls").classList.remove("hidden");
  nextChamber();
  updateHUD();
}
function applyPassiveBoons(){
  player.regen=boonPower("pertiwi","passive")*0.9;
  player.armor=boonPower("pertiwi","passive")*1.5;
  player.lifesteal=boonPower("candra","passive")*0.02;
}

/* ---------------- Shop ---------------- */
function openShop(){
  state="shop"; chamberState="shopDone";
  const boonPrice=70+chamber*8;
  shopItems=[
    {id:"heal",icon:"❤️",name:"Ramuan Sembuh",desc:"Sembuh 45% HP maks",price:45,sold:false,buy(){healPlayer(player.maxHp*.45);}},
    {id:"boon",icon:"✦",name:"Berkat Acak",desc:"1 berkat dewa acak (langsung)",price:boonPrice,sold:false,buy(){
      const god=choice(Object.keys(GODS)), socket=choice(Object.keys(SOCKETS)), rar=rollRarity();
      const ex=boonOf(god,socket);
      if(ex){ex.level++;ex.mult=Math.max(ex.mult,rar.mult);}
      else run.boons.push({god,socket,rarity:rar.name,mult:rar.mult,level:1});
      run.callGod=god; applyPassiveBoons();
      toast(`${GODS[god].icon} ${GODS[god].name} — ${SOCKETS[socket]} (${rar.name})`);
    }},
    {id:"dark",icon:"🌑",name:"Gumpalan Kegelapan",desc:"+25 kegelapan meta",price:60,sold:false,buy(){run.darkness+=25;}},
    {id:"call",icon:"✦",name:"Bara Call",desc:"Isi penuh Call Dewa",price:40,sold:false,buy(){player.call=100;}},
  ];
  renderShop();
  $("shop").classList.remove("hidden");
  $("controls").classList.add("hidden");
  showBanner("🏺 Toko Roh");
}
function renderShop(){
  $("shop-gold").textContent=`🪙 ${run.gold} gold`;
  const wrap=$("shop-items"); wrap.innerHTML="";
  shopItems.forEach(it=>{
    const btn=document.createElement("button"); btn.className="shop-item"+(it.sold?" sold":"");
    btn.disabled=it.sold||run.gold<it.price;
    btn.innerHTML=`<span><b>${it.icon} ${it.name}</b><small>${it.desc}</small></span><span class="price">${it.sold?"TERJUAL":"🪙 "+it.price}</span>`;
    btn.addEventListener("click",()=>{
      initAudio();
      if(it.sold||run.gold<it.price) return;
      run.gold-=it.price; it.sold=true; it.buy(); SFX.pickup(); renderShop(); updateHUD();
    });
    wrap.appendChild(btn);
  });
}
$("btn-shop-leave").addEventListener("click",()=>{
  initAudio(); $("shop").classList.add("hidden");
  state="playing"; $("controls").classList.remove("hidden");
  startChamber(chamber+1);
});

/* ---------------- Menu / meta / flow ---------------- */
function renderMenu(){
  const wrap=$("weapon-cards"); wrap.innerHTML="";
  for(const w of Object.values(WEAPONS)){
    const btn=document.createElement("button");
    btn.className="weapon-card"+(selectedWeapon===w.id?" selected":"");
    btn.innerHTML=`<span class="w-icon">${w.icon}</span><h3>${w.name}</h3><p>${w.desc}</p><div class="w-stat">${w.stat}<br>❤️ ${w.hp} HP</div>`;
    btn.addEventListener("click",()=>{initAudio();selectedWeapon=w.id;renderMenu();SFX.pickup();});
    wrap.appendChild(btn);
  }
  $("meta-dark").textContent=meta.darkness;
  $("meta-best").textContent=`Rekor Chamber: ${meta.bestChamber} · Kill: ${meta.bestKills}`;
  const mu=$("meta-upgrades"); mu.innerHTML="";
  for(const def of META_DEFS){
    const lvl=meta.up[def.id], maxed=lvl>=def.max, cost=maxed?0:def.cost(lvl);
    const btn=document.createElement("button");
    btn.className="meta-btn"+(maxed?" maxed":"");
    btn.disabled=maxed||meta.darkness<cost;
    btn.innerHTML=`<b>${def.name} ${lvl>0?"Lv"+lvl:""}</b>${def.desc}<br><span class="cost">${maxed?"MAKS":"🌑 "+cost}</span>`;
    btn.addEventListener("click",()=>{
      initAudio();
      if(maxed||meta.darkness<cost) return;
      meta.darkness-=cost; meta.up[def.id]++; saveMeta(); renderMenu(); SFX.boon();
    });
    mu.appendChild(btn);
  }
  $("btn-mute").textContent=meta.muted?"🔇":"🔊";
}
function startRun(){
  initAudio();
  newRun(selectedWeapon);
  $("menu").classList.add("hidden"); $("end").classList.add("hidden");
  $("pause").classList.add("hidden"); $("draft").classList.add("hidden"); $("shop").classList.add("hidden");
  $("hud").classList.remove("hidden"); $("controls").classList.remove("hidden");
  state="playing";
  startChamber(1);
  toast("⚔ Gebuk semua roh untuk membuka pintu!");
}
function bankMeta(){
  meta.darkness+=run.darkness;
  meta.bestChamber=Math.max(meta.bestChamber,chamber);
  meta.bestKills=Math.max(meta.bestKills,run.kills);
  saveMeta();
}
function endStatsHTML(){
  return `<div><b>${chamber}</b><span>CHAMBER</span></div>
    <div><b>${run.kills}</b><span>ROH TUMBANG</span></div>
    <div><b>${fmtTime(run.time)}</b><span>WAKTU</span></div>
    <div><b>🌑 ${run.darkness}</b><span>KEGELAPAN DIDAPAT</span></div>`;
}
function dieRun(){
  state="dead"; bankMeta();
  $("end").classList.remove("hidden","win");
  $("end-kicker").textContent="KAU TUMBANG DI CHAMBER "+chamber;
  $("end-title").textContent="Abyss Menelanmu";
  $("end-quote").textContent="“Tidak apa. Kegelapan yang kau bawa pulang membuatmu lebih kuat. Turun lagi.”";
  $("end-stats").innerHTML=endStatsHTML();
  $("btn-endless").classList.add("hidden");
  $("controls").classList.add("hidden");
}
function winRun(){
  state="win"; bankMeta();
  $("end").classList.remove("hidden"); $("end").classList.add("win");
  $("end-kicker").textContent="🏆 BOSS KUIL EMAS TUMBANG 🏆";
  $("end-title").textContent="Jalan Pulang Terbuka!";
  $("end-quote").textContent="Kau menembus 10 chamber Abyss dan menggebuk Raksasa Kuil Emas. Legenda!";
  $("end-stats").innerHTML=endStatsHTML();
  $("btn-endless").classList.remove("hidden");
  $("controls").classList.add("hidden");
}
function toMenu(){
  state="menu";
  $("end").classList.add("hidden"); $("pause").classList.add("hidden");
  $("hud").classList.add("hidden"); $("controls").classList.add("hidden");
  $("menu").classList.remove("hidden");
  enemies=[]; projs=[]; eprojs=[]; doors=[];
  zone=ZONES[0]; chamber=1; renderFloor(); renderMenu();
  player=newPlayer(selectedWeapon); player.x=W/2; player.y=Math.round(H*.355);
  player.scarf.forEach(s=>{s.x=player.x;s.y=player.y+16;});
}
function pauseGame(){
  if(state!=="playing") return;
  state="paused";
  const bl=$("build-list");
  let html=`<div class="b-row"><span>${WEAPONS[player.weapon].icon}</span><b>${WEAPONS[player.weapon].name}</b><span>· DMG x${player.dmgMult.toFixed(2)} · Crit ${Math.round(player.crit*100)}%</span></div>`;
  if(run.boons.length===0) html+=`<div class="empty">Belum ada berkat dewa. Pilih pintu ✦ Berkat Dewa!</div>`;
  for(const b of run.boons){
    const g=GODS[b.god];
    html+=`<div class="b-row"><span class="dot" style="background:${g.color};box-shadow:0 0 8px ${g.color}"></span>
      <span>${g.icon} <b>${g.name} — ${SOCKETS[b.socket]}</b> Lv${b.level} <small>(${b.rarity})</small></span></div>`;
  }
  bl.innerHTML=html;
  $("pause").classList.remove("hidden");
  $("controls").classList.add("hidden");
}
function resumeGame(){
  if(state!=="paused") return;
  state="playing";
  $("pause").classList.add("hidden");
  $("controls").classList.remove("hidden");
}
function toggleMute(){
  meta.muted=!meta.muted; saveMeta();
  if(masterGain) masterGain.gain.value=meta.muted?0:0.5;
  $("btn-mute").textContent=meta.muted?"🔇":"🔊";
}
$("btn-start").addEventListener("click",startRun);
$("btn-again").addEventListener("click",startRun);
$("btn-end-menu").addEventListener("click",toMenu);
$("btn-endless").addEventListener("click",()=>{
  initAudio(); run.endless=true; run.darkness=0; // kegelapan sudah dibank
  $("end").classList.add("hidden"); state="playing";
  $("controls").classList.remove("hidden");
  player.hp=clamp(player.hp+player.maxHp*.4,0,player.maxHp);
  startChamber(chamber+1);
  toast("∞ Mode Tanpa Akhir — sejauh mana kau bisa?");
});
$("btn-resume").addEventListener("click",resumeGame);
$("btn-restart").addEventListener("click",startRun);
$("btn-quit").addEventListener("click",toMenu);
$("btn-pause").addEventListener("click",()=>{initAudio();pauseGame();});
$("btn-mute").addEventListener("click",()=>{initAudio();toggleMute();});

function showBanner(text){
  const b=$("banner"); b.textContent=text; b.classList.remove("hidden");
  b.style.animation="none"; void b.offsetWidth; b.style.animation="";
  clearTimeout(bannerTimer);
  bannerTimer=setTimeout(()=>b.classList.add("hidden"),1900);
}
function toast(text){
  const t=$("toast"); t.textContent=text; t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.add("hidden"),2300);
}
function updateHUD(){
  if(!player||!run) return;
  $("hp-fill").style.width=clamp(player.hp/player.maxHp*100,0,100)+"%";
  $("hp-text").textContent=`${Math.ceil(player.hp)}/${player.maxHp}${player.shield>0?" 🛡"+Math.round(player.shield):""}`;
  $("call-fill").style.width=player.call+"%";
  $("dash-pips").textContent="➤".repeat(player.dashCharges)+"·".repeat(Math.max(0,player.dashMax-player.dashCharges));
  $("cast-pips").textContent="◆".repeat(player.castStones)+"◇".repeat(Math.max(0,3-player.castStones));
  $("chamber-label").textContent=(run.endless?"∞ ":"")+"Chamber "+chamber;
  $("gold-label").textContent="🪙 "+run.gold;
  $("dark-label").textContent="🌑 "+(meta.darkness+run.darkness);
  $("timer-label").textContent=fmtTime(run.time);
  const boss=enemies.find(e=>(e.type==="boss"||e.type==="miniboss")&&e.hp>0);
  if(boss){
    $("boss-wrap").classList.remove("hidden");
    $("boss-name").textContent="☠ "+boss.name+" ☠";
    $("boss-fill").style.width=clamp(boss.hp/boss.maxHp*100,0,100)+"%";
  }else $("boss-wrap").classList.add("hidden");
  $("btn-call").classList.toggle("hidden-btn",player.call<100);
  $("btn-special").classList.toggle("cooling",player.specialCd>0);
  $("btn-cast").classList.toggle("cooling",player.castStones<=0);
  $("btn-dash").classList.toggle("cooling",player.dashCharges<=0);
}

/* ---------------- Update ---------------- */
function collideArena(o){
  o.x=clamp(o.x,ARENA.x0+o.r,ARENA.x1-o.r);
  o.y=clamp(o.y,ARENA.y0+o.r,ARENA.y1-o.r);
  for(const p of props){
    const d=Math.hypot(o.x-p.x,o.y-p.y), min=o.r+p.r-6;
    if(d<min&&d>0.01){ o.x=p.x+(o.x-p.x)/d*min; o.y=p.y+(o.y-p.y)/d*min; }
  }
}
let passiveTick=0;
function update(dt){
  timeGlobal+=dt;
  // partikel & efek selalu jalan (menu juga hidup)
  updateFx(dt);
  if(state==="menu"){ updateMenuScene(dt); return; }
  if(state!=="playing") return;
  run.time+=dt;
  if(attackHeld) tryAttack();

  /* --- pemain --- */
  const p=player;
  p.atkCd-=dt; p.comboT-=dt; if(p.comboT<=0) p.combo=0;
  p.specialCd-=dt; p.atkAnim-=dt; p.specialAnim-=dt; p.castAnim-=dt;
  p.iframes-=dt; p.hurtT-=dt; p.hasteT-=dt;
  if(p.dashCharges<p.dashMax){ p.dashRegen+=dt; if(p.dashRegen>1.15){p.dashRegen=0;p.dashCharges++;updateHUD();} }
  if(p.regen>0&&!p.dead) p.hp=clamp(p.hp+p.regen*dt,0,p.maxHp);
  if(p.dead){
    p.deathT+=dt;
    if(p.deathT>1.5) dieRun();
  }else{
    const mv=moveInput();
    const spd=p.speed*(p.hasteT>0?1.22:1)*(1+boonPower("bayu","passive")*.07);
    if(p.dashT>0){
      p.dashT-=dt;
      const dashSpd=880*(1+boonPower("bayu","dash")*.18);
      p.vx=Math.cos(p.dashDir)*dashSpd; p.vy=Math.sin(p.dashDir)*dashSpd;
      afterimages.push({x:p.x,y:p.y,face:p.face,life:.3,maxLife:.3,weapon:p.weapon});
      // boon dash: efek ke musuh dilewati
      for(const e of enemies){
        if(e.hp>0&&e.spawnT<=0&&!e.hitByDash&&Math.hypot(e.x-p.x,e.y-p.y)<e.r+34){
          e.hitByDash=true;
          for(const god of Object.keys(GODS)){
            const pw=boonPower(god,"dash");
            if(pw>0){ damageEnemy(e,16*pw*p.dmgMult,{noProc:true,kb:260}); applyGodHit(e,god,pw,30,p.x,p.y); }
          }
        }
      }
    }else{
      enemies.forEach(e=>e.hitByDash=false);
      p.vx=lerp(p.vx,mv.x*spd*mv.mag,1-Math.pow(.0001,dt));
      p.vy=lerp(p.vy,mv.y*spd*mv.mag,1-Math.pow(.0001,dt));
    }
    p.x+=p.vx*dt; p.y+=p.vy*dt;
    collideArena(p);
    p.moving=clamp(Math.hypot(p.vx,p.vy)/p.speed,0,1.4);
    p.runPhase+=dt*(4+p.moving*9);
    if(mv.mag>0&&p.dashT<=0) p.face=lerpAngle(p.face,Math.atan2(mv.y,mv.x),1-Math.pow(.000001,dt));
    if(mouseAim&&matchMedia("(pointer:fine)").matches) p.aim=aimAngle();
    // syal fisika
    let prev={x:p.x-Math.cos(p.face)*8,y:p.y-30};
    for(const s of p.scarf){
      s.x=lerp(s.x,prev.x-p.vx*.05-Math.cos(p.face)*5,1-Math.pow(.00001,dt));
      s.y=lerp(s.y,prev.y+6-p.vy*.025,1-Math.pow(.00001,dt));
      prev=s;
    }
  }

  /* --- spawn --- */
  if(spawnQueue.length){
    spawnTimer+=dt;
    while(spawnQueue.length&&spawnQueue[0].delay<=spawnTimer){
      const s=spawnQueue.shift(); spawnEnemy(s.type,s.elite);
    }
  }

  /* --- pasif boon berkala --- */
  passiveTick+=dt;
  if(passiveTick>.5){
    passiveTick=0;
    const fireP=boonPower("aruna","passive"), iceP=boonPower("segara","passive"), boltP=boonPower("guntur","passive");
    for(const e of [...enemies]){
      if(e.hp<=0||e.spawnT>0) continue;
      const d=Math.hypot(e.x-p.x,e.y-p.y);
      if(fireP>0&&d<130) damageEnemy(e,7*fireP,{noProc:true,noCrit:true});
      if(iceP>0&&d<150) e.slowT=Math.max(e.slowT,.7);
    }
    if(boltP>0&&enemies.some(e=>e.hp>0&&e.spawnT<=0)&&Math.random()<.55){
      const t=choice(enemies.filter(e=>e.hp>0&&e.spawnT<=0));
      slashes.push({kind:"bolt",x1:t.x+rand(-30,30),y1:t.y-260,x2:t.x,y2:t.y-14,life:.18,maxLife:.18,color:"#ffd83d"});
      damageEnemy(t,26*boltP*p.dmgMult,{noProc:true});
      burst(t.x,t.y-14,"#ffd83d",12,220,.35,3);
    }
  }

  /* --- musuh --- */
  for(const e of enemies) updateEnemy(e,dt);
  enemies=enemies.filter(e=>e.hp>0);

  /* --- proyektil pemain --- */
  for(const pr of projs){
    pr.life-=dt;
    if(pr.kind==="spearThrow"&&!pr.returning&&pr.life<.55){ pr.returning=true; pr.hitSet.clear(); }
    if(pr.kind==="spearThrow"&&pr.returning){
      const a=Math.atan2(p.y-16-pr.y,p.x-pr.x);
      pr.vx=lerp(pr.vx,Math.cos(a)*820,1-Math.pow(.0001,dt));
      pr.vy=lerp(pr.vy,Math.sin(a)*820,1-Math.pow(.0001,dt));
      pr.a=a;
      if(Math.hypot(p.x-pr.x,p.y-16-pr.y)<30) pr.life=0;
    }
    pr.x+=pr.vx*dt; pr.y+=pr.vy*dt;
    if(pr.kind==="arrow"&&parts.length<400) parts.push({x:pr.x,y:pr.y,vx:0,vy:0,life:.18,maxLife:.18,color:"#c9a7ff",size:2.4,grav:0});
    if(pr.kind==="stone"&&parts.length<400) parts.push({x:pr.x,y:pr.y,vx:rand(-20,20),vy:rand(-20,20),life:.3,maxLife:.3,color:"#7be0a3",size:3,grav:0});
    for(const e of [...enemies]){
      if(e.hp<=0||e.spawnT>0||pr.hitSet.has(e)) continue;
      if(Math.hypot(e.x-pr.x,e.y-12-pr.y)<e.r+pr.r){
        pr.hitSet.add(e);
        damageEnemy(e,pr.dmg,{socket:pr.socket,kb:180,srcX:pr.x-pr.vx*.05,srcY:pr.y-pr.vy*.05});
        if(pr.kind==="stone"){
          e.castStones++;
          setTimeout(()=>{ if(e.hp>0&&e.castStones>0){ e.castStones--; dropPickup(e.x,e.y,"stone",1);} },5200);
          pr.life=0;
        }else if(pr.pierce>0) pr.pierce--;
        else pr.life=0;
        break;
      }
    }
    if(pr.life<=0&&pr.kind==="stone"&&!pr.landed){ pr.landed=true; dropPickup(pr.x,pr.y,"stone",1); }
  }
  projs=projs.filter(pr=>pr.life>0&&pr.x>-60&&pr.x<W+60&&pr.y>-60&&pr.y<H+60);

  /* --- proyektil musuh --- */
  for(const pr of eprojs){
    pr.life-=dt;
    if(pr.homing&&!p.dead){
      const a=Math.atan2(p.y-14-pr.y,p.x-pr.x), cur=Math.atan2(pr.vy,pr.vx);
      const na=cur+clamp(angDiff(a,cur),-1.5*dt,1.5*dt), sp=Math.hypot(pr.vx,pr.vy);
      pr.vx=Math.cos(na)*sp; pr.vy=Math.sin(na)*sp;
    }
    pr.x+=pr.vx*dt; pr.y+=pr.vy*dt;
    if(parts.length<400) parts.push({x:pr.x,y:pr.y,vx:0,vy:0,life:.22,maxLife:.22,color:pr.color,size:3,grav:0});
    if(!p.dead&&Math.hypot(p.x-pr.x,p.y-14-pr.y)<p.r+pr.r-4){
      hurtPlayer(pr.dmg,pr.x-pr.vx*.05,pr.y-pr.vy*.05); pr.life=0;
    }
  }
  eprojs=eprojs.filter(pr=>pr.life>0&&pr.x>0&&pr.x<W&&pr.y>0&&pr.y<H);

  /* --- hazard --- */
  for(const hz of hazards){
    hz.t-=dt;
    if(hz.t<=0&&!hz.done){
      hz.done=true;
      if(hz.kind==="arrowRain"){
        for(let i=0;i<26;i++) burst(hz.x+rand(-hz.r,hz.r),hz.y+rand(-hz.r*.7,hz.r*.7),"#c9a7ff",1,60,.4,3,500);
        ringFx(hz.x,hz.y,"#c9a7ff",hz.r,5); SFX.special(); shakeIt(3);
        for(const e of [...enemies]) if(Math.hypot(e.x-hz.x,e.y-hz.y)<hz.r+e.r) damageEnemy(e,hz.dmg,{socket:hz.socket,kb:160});
      }else if(hz.kind==="slam"||hz.kind==="bossSlam"){
        ringFx(hz.x,hz.y,"#ff5a4a",hz.r,7); burst(hz.x,hz.y,"#c9a06a",30,300,.7,4,300); SFX.boom(); shakeIt(8);
        if(!p.dead&&Math.hypot(p.x-hz.x,p.y-hz.y)<hz.r+p.r-6) hurtPlayer(hz.dmg,hz.x,hz.y);
      }else if(hz.kind==="erupt"){
        ringFx(hz.x,hz.y,zone.liquid,hz.r,6); burst(hz.x,hz.y,zone.glow,26,280,.7,4,260); SFX.boom();
        if(!p.dead&&Math.hypot(p.x-hz.x,p.y-hz.y)<hz.r+p.r-6) hurtPlayer(hz.dmg,hz.x,hz.y);
      }
    }
  }
  hazards=hazards.filter(hz=>!hz.done);

  /* --- pickup --- */
  for(const pk of pickups){
    pk.t+=dt;
    pk.x+=pk.vx*dt; pk.y+=pk.vy*dt; pk.vx*=.88; pk.vy=pk.vy*.88+ (pk.kind==="gold"?160*dt:0);
    pk.x=clamp(pk.x,ARENA.x0+12,ARENA.x1-12); pk.y=clamp(pk.y,ARENA.y0+12,ARENA.y1-12);
    const d=Math.hypot(p.x-pk.x,p.y-pk.y);
    if(!p.dead&&pk.t>.25&&d<105&&pk.kind!=="stone"){ pk.x=lerp(pk.x,p.x,.22); pk.y=lerp(pk.y,p.y,.22); }
    if(!p.dead&&d<34){
      pk.got=true;
      if(pk.kind==="gold"){ run.gold+=pk.val; floater(p.x,p.y-40,"+"+pk.val+" 🪙","#ffd83d",14); SFX.pickup(); }
      else if(pk.kind==="heart"){ healPlayer(pk.val); SFX.pickup(); }
      else if(pk.kind==="stone"){ p.castStones=Math.min(3,p.castStones+1); floater(p.x,p.y-40,"◆ Batu Jiwa","#7be0a3",14); SFX.pickup(); }
      updateHUD();
    }
  }
  pickups=pickups.filter(pk=>!pk.got);

  /* --- pintu reward: jalan ke pintu --- */
  if(chamberState==="reward"&&!p.dead){
    for(const d of doors) if(Math.hypot(p.x-d.x,p.y-(d.y+34))<52){ chooseDoor(d); break; }
  }
  /* --- chamber clear? --- */
  if(chamberState==="combat"&&spawnQueue.length===0&&enemies.length===0&&!p.dead){
    if(chamber===10&&!run.endless){ /* win ditangani killEnemy */ }
    else chamberCleared();
  }
  updateHUD();
}
function lerpAngle(a,b,t){ return a+angDiff(b,a)*clamp(t,0,1); }

function updateEnemy(e,dt){
  e.animT+=dt; e.flash-=dt;
  if(e.spawnT>0){ e.spawnT-=dt; return; }
  const p=player;
  // status
  if(e.burnT>0){ e.burnT-=dt; e.hp-=e.burnDps*dt;
    if(Math.random()<.4) burst(e.x+rand(-12,12),e.y-rand(0,34),"#ff7a2f",1,50,.4,3,-90);
    if(e.hp<=0){ killEnemy(e); return; } }
  e.slowT-=dt; e.freezeT-=dt;
  const slowMul=e.freezeT>0?0:(e.slowT>0?.45:1);
  const dx=p.x-e.x, dy=p.y-e.y, d=Math.hypot(dx,dy)||1;
  const toPlayer=Math.atan2(dy,dx);
  e.face=lerpAngle(e.face,toPlayer,1-Math.pow(.001,dt));
  e.atkCd-=dt; e.stateT-=dt;
  let mvx=0,mvy=0;
  const spd=e.speed*slowMul;

  if(e.type==="wraith"||e.type==="shield"){
    if(e.state==="chase"){
      if(d>e.r+p.r+16){ mvx=Math.cos(toPlayer)*spd; mvy=Math.sin(toPlayer)*spd; }
      else if(e.atkCd<=0){ e.state="tele"; e.stateT=e.type==="shield"?.5:.38; }
    }else if(e.state==="tele"){
      if(e.stateT<=0){ e.state="strike"; e.stateT=.22; e.strikeDir=toPlayer; e.didHit=false;
        slashes.push({kind:"arc",x:e.x,y:e.y-14,a:toPlayer,stage:0,range:e.r+58,life:.18,maxLife:.18,color:"#b45cff"}); SFX.slash(); }
    }else if(e.state==="strike"){
      mvx=Math.cos(e.strikeDir)*430; mvy=Math.sin(e.strikeDir)*430;
      if(!e.didHit&&d<e.r+p.r+30){ e.didHit=true; hurtPlayer(e.dmg,e.x,e.y); }
      if(e.stateT<=0){ e.state="chase"; e.atkCd=e.type==="shield"?1.5:1.05; }
    }
  }
  else if(e.type==="archer"){
    const want=300;
    if(d<want-60){ mvx=-Math.cos(toPlayer)*spd; mvy=-Math.sin(toPlayer)*spd; }
    else if(d>want+70){ mvx=Math.cos(toPlayer)*spd; mvy=Math.sin(toPlayer)*spd; }
    else { mvx=Math.cos(toPlayer+Math.PI/2)*spd*.5*Math.sin(e.animT*.9); mvy=Math.sin(toPlayer+Math.PI/2)*spd*.5*Math.sin(e.animT*.9); }
    if(e.atkCd<=0&&d<460){
      e.atkCd=2.1; e.teleT=.45;
      setTimeout(()=>{ if(e.hp>0&&state==="playing"){
        const a=Math.atan2(p.y-14-(e.y-26),p.x-e.x);
        eprojs.push({x:e.x,y:e.y-26,vx:Math.cos(a)*360,vy:Math.sin(a)*360,dmg:e.dmg,r:7,life:2.4,color:"#c9a7ff"});
        SFX.slash();
      }},450);
    }
  }
  else if(e.type==="golem"){
    if(e.state==="chase"){
      if(d>e.r+p.r+34){ mvx=Math.cos(toPlayer)*spd; mvy=Math.sin(toPlayer)*spd; }
      else if(e.atkCd<=0){ e.state="tele"; e.stateT=.75;
        hazards.push({kind:"slam",x:e.x+Math.cos(toPlayer)*46,y:e.y+Math.sin(toPlayer)*46,r:104,t:.78,dmg:e.dmg}); }
    }else if(e.state==="tele"&&e.stateT<=0){ e.state="recover"; e.stateT=.9; e.atkCd=2.2; }
    else if(e.state==="recover"&&e.stateT<=0) e.state="chase";
  }
  else if(e.type==="bomber"){
    mvx=Math.cos(toPlayer)*spd; mvy=Math.sin(toPlayer)*spd;
    if(d<e.r+p.r+22&&e.state!=="fuse"){ e.state="fuse"; e.stateT=.55; }
    if(e.state==="fuse"){
      mvx*=.25; mvy*=.25;
      if(e.stateT<=0){
        burst(e.x,e.y-12,"#ff7a2f",36,340,.7,4); ringFx(e.x,e.y,"#ff7a2f",96,6); SFX.boom(); shakeIt(6);
        if(d<104) hurtPlayer(e.dmg,e.x,e.y);
        e.hp=0; run.kills++;
        for(let i=0;i<e.castStones;i++) dropPickup(e.x,e.y,"stone",1);
        return;
      }
    }
  }
  else if(e.type==="witch"){
    const want=265;
    if(d<want-70){ mvx=-Math.cos(toPlayer)*spd; mvy=-Math.sin(toPlayer)*spd; }
    else if(d>want+80){ mvx=Math.cos(toPlayer)*spd; mvy=Math.sin(toPlayer)*spd; }
    if(e.atkCd<=0&&d<480){
      e.atkCd=2.7;
      const a=Math.atan2(p.y-14-(e.y-30),p.x-e.x);
      eprojs.push({x:e.x,y:e.y-30,vx:Math.cos(a)*215,vy:Math.sin(a)*215,dmg:e.dmg,r:10,life:3.4,color:"#7be0a3",homing:true});
      SFX.cast();
      if(Math.random()<.45){ // teleport
        burst(e.x,e.y-16,"#7be0a3",18,200,.5,3);
        e.x=clamp(p.x+rand(-230,230),ARENA.x0+40,ARENA.x1-40);
        e.y=clamp(p.y+rand(-280,120),ARENA.y0+50,ARENA.y1-60);
        burst(e.x,e.y-16,"#7be0a3",18,200,.5,3);
      }
    }
  }
  else if(e.type==="boss"||e.type==="miniboss"){
    updateBoss(e,dt,d,toPlayer,spd);
    mvx=e.bvx||0; mvy=e.bvy||0;
  }
  // pisah antar musuh
  for(const o of enemies){
    if(o===e||o.spawnT>0) continue;
    const dd=Math.hypot(e.x-o.x,e.y-o.y), min=e.r+o.r-4;
    if(dd<min&&dd>0.01){ mvx+=(e.x-o.x)/dd*70; mvy+=(e.y-o.y)/dd*70; }
  }
  e.vx=lerp(e.vx,mvx,1-Math.pow(.0005,dt));
  e.vy=lerp(e.vy,mvy,1-Math.pow(.0005,dt));
  e.x+=e.vx*dt; e.y+=e.vy*dt;
  collideArena(e);
  // kontak
  if(!p.dead&&d<e.r+p.r-2&&e.type!=="bomber") hurtPlayer(e.dmg*.7,e.x,e.y);
}
function updateBoss(e,dt,d,toPlayer,spd){
  const p=player;
  e.patternT-=dt;
  if(e.hp<e.maxHp*.5&&e.phase===1){
    e.phase=2; showBanner("☠ "+e.name+" MENGAMUK! ☠"); SFX.boss(); shakeIt(9);
    ringFx(e.x,e.y,"#ff5a4a",170,8);
  }
  const speedMul=e.phase===2?1.35:1;
  if(e.state==="chargeTele"){
    e.bvx=e.bvy=0;
    if(e.stateT<=0){ e.state="charge"; e.stateT=.62; e.chargeDir=toPlayer; SFX.dash(); }
    return;
  }
  if(e.state==="charge"){
    e.bvx=Math.cos(e.chargeDir)*560*speedMul; e.bvy=Math.sin(e.chargeDir)*560*speedMul;
    if(parts.length<400) parts.push({x:e.x+rand(-24,24),y:e.y+rand(-8,16),vx:0,vy:-30,life:.4,maxLife:.4,color:"#ff8a7a",size:4,grav:0});
    if(d<e.r+p.r+8) hurtPlayer(e.dmg*1.25,e.x,e.y);
    if(e.stateT<=0){ e.state="chase"; e.patternT=e.phase===2?1.5:2.1; }
    return;
  }
  // chase
  if(d>e.r+p.r+52){ e.bvx=Math.cos(toPlayer)*spd*speedMul; e.bvy=Math.sin(toPlayer)*spd*speedMul; }
  else { e.bvx=0; e.bvy=0; }
  if(e.patternT<=0){
    const moves=e.type==="boss"?["charge","spread","summon","erupt","slam"]:["charge","spread","slam"];
    const move=choice(moves);
    e.patternT=(e.phase===2?1.7:2.4)*rand(.85,1.15);
    if(move==="charge"){ e.state="chargeTele"; e.stateT=.65; }
    else if(move==="spread"){
      const n=e.phase===2?14:10;
      for(let i=0;i<n;i++){
        const a=toPlayer+(i/(n-1)-.5)*1.9;
        eprojs.push({x:e.x,y:e.y-34,vx:Math.cos(a)*300,vy:Math.sin(a)*300,dmg:e.dmg*.75,r:9,life:2.6,color:"#ffb03a"});
      }
      SFX.special();
    }
    else if(move==="summon"){
      showBanner("Roh penjaga dipanggil!");
      for(let i=0;i<3;i++) spawnQueue.push({type:choice(["wraith","bomber","archer"]),delay:spawnTimer+.3+i*.4});
      SFX.boss();
    }
    else if(move==="erupt"){
      for(let i=0;i<5;i++)
        hazards.push({kind:"erupt",x:clamp(p.x+rand(-170,170),ARENA.x0+50,ARENA.x1-50),
          y:clamp(p.y+rand(-200,200),ARENA.y0+60,ARENA.y1-50),r:74,t:.95+i*.14,dmg:e.dmg});
      SFX.boss();
    }
    else if(move==="slam"){
      hazards.push({kind:"bossSlam",x:e.x+Math.cos(toPlayer)*70,y:e.y+Math.sin(toPlayer)*70,r:138,t:.8,dmg:e.dmg*1.3});
      e.state="slamTele"; e.stateT=.8;
      setTimeout(()=>{ if(e.state==="slamTele") e.state="chase"; },820);
    }
  }
}
function updateFx(dt){
  for(const pt of parts){ pt.life-=dt; pt.x+=pt.vx*dt; pt.y+=pt.vy*dt; pt.vy+=(pt.grav||0)*dt; pt.vx*=.94; }
  parts=parts.filter(pt=>pt.life>0);
  for(const f of floaters){ f.life-=dt; f.y+=f.vy*dt; f.vy*=.9; }
  floaters=floaters.filter(f=>f.life>0);
  for(const r of rings){ r.life-=dt; r.r=lerp(r.maxR,r.r,.78); }
  rings=rings.filter(r=>r.life>0);
  for(const s of slashes) s.life-=dt;
  slashes=slashes.filter(s=>s.life>0);
  for(const a of afterimages) a.life-=dt;
  afterimages=afterimages.filter(a=>a.life>0);
  shake=Math.max(0,shake-dt*34);
  flashT=Math.max(0,flashT-dt);
  // ambient motes
  if(parts.length<360&&Math.random()<.5)
    parts.push({x:rand(30,510),y:rand(150,900),vx:rand(-14,14),vy:rand(-26,-8),life:rand(1.6,3),maxLife:3,color:zone.glow,size:rand(1.2,2.6),grav:0,ambient:true});
}
let menuEnemies=[];
function updateMenuScene(dt){
  if(!player) return;
  player.runPhase+=dt*2.2;
  let prev={x:player.x,y:player.y-30};
  for(const s of player.scarf){ s.x=lerp(s.x,prev.x+Math.sin(timeGlobal*2+s.y*.05)*4,.08); s.y=lerp(s.y,prev.y+8,.08); prev=s; }
  if(menuEnemies.length<4&&Math.random()<.01){
    const t=choice(Object.keys(ENEMY_TYPES));
    menuEnemies.push({type:t,x:rand(70,470),y:rand(240,760),r:ENEMY_TYPES[t].r,animT:rand(0,9),face:rand(0,6.28),vx:rand(-24,24),vy:rand(-16,16),flash:0,spawnT:0,elite:false,state:"chase",slowT:0,freezeT:0,burnT:0});
  }
  for(const e of menuEnemies){ e.animT+=dt; e.x+=e.vx*dt; e.y+=e.vy*dt;
    if(e.x<70||e.x>470) e.vx*=-1; if(e.y<220||e.y>800) e.vy*=-1; e.face=Math.atan2(e.vy,e.vx); }
}

/* ---------------- Render: lantai & arena ---------------- */
function seededRand(seed){ let s=seed; return ()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }; }
function renderFloor(){
  floorCanvas=document.createElement("canvas"); floorCanvas.width=W; floorCanvas.height=H;
  const c=floorCanvas.getContext("2d"), z=zone, rnd=seededRand(chamber*7919+13);
  // latar luar arena
  const bg=c.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,"#0d0620"); bg.addColorStop(.5,z.wall); bg.addColorStop(1,"#08040f");
  c.fillStyle=bg; c.fillRect(0,0,W,H);
  // sungai energi di tepi bawah & samping
  c.fillStyle=z.liquid;
  c.globalAlpha=.85; c.fillRect(0,H-46,W,46); c.fillRect(0,0,20,H); c.fillRect(W-20,0,20,H);
  c.globalAlpha=.35; c.fillStyle="#ffffff";
  for(let i=0;i<46;i++) c.fillRect(rnd()*W,H-44+rnd()*40,rnd()*36+8,2.4);
  c.globalAlpha=1;
  // lantai arena: ubin batu pseudo-isometrik
  c.save();
  c.beginPath(); c.rect(ARENA.x0-14,ARENA.y0-30,ARENA.x1-ARENA.x0+28,ARENA.y1-ARENA.y0+44); c.clip();
  c.fillStyle=z.floor; c.fillRect(ARENA.x0-14,ARENA.y0-30,ARENA.x1-ARENA.x0+28,ARENA.y1-ARENA.y0+44);
  const tw=62,th=34;
  for(let row=0;row<26;row++){
    for(let col=-1;col<10;col++){
      const x=ARENA.x0-20+col*tw+(row%2?tw/2:0), y=ARENA.y0-34+row*th;
      const v=rnd();
      c.fillStyle=v<.5?z.floor:z.floor2;
      c.beginPath();
      c.moveTo(x+tw/2,y); c.lineTo(x+tw,y+th/2); c.lineTo(x+tw/2,y+th); c.lineTo(x,y+th/2); c.closePath();
      c.fill();
      c.strokeStyle="rgba(0,0,0,.34)"; c.lineWidth=1.4; c.stroke();
      c.strokeStyle="rgba(255,255,255,.05)"; c.beginPath();
      c.moveTo(x+tw/2,y+2); c.lineTo(x+tw-3,y+th/2); c.stroke();
      if(rnd()<.16){ // retakan
        c.strokeStyle="rgba(0,0,0,.4)"; c.lineWidth=1.2; c.beginPath();
        let cx=x+tw/2+ (rnd()-.5)*22, cy=y+th/2+(rnd()-.5)*10; c.moveTo(cx,cy);
        for(let k=0;k<3;k++){ cx+=(rnd()-.5)*20; cy+=(rnd()-.5)*11; c.lineTo(cx,cy); }
        c.stroke();
      }
      if(rnd()<.05){ // rune bercahaya
        c.fillStyle=z.accent; c.globalAlpha=.5;
        c.save(); c.translate(x+tw/2,y+th/2); c.rotate(Math.PI/4); c.fillRect(-4,-4,8,8); c.restore();
        c.globalAlpha=1;
      }
      for(let k=0;k<3;k++){ c.fillStyle=rnd()<.5?"rgba(255,255,255,.05)":"rgba(0,0,0,.16)";
        c.fillRect(x+rnd()*tw,y+rnd()*th,2.4,2.4); }
    }
  }
  // lingkaran ritual tengah
  c.strokeStyle=z.accent; c.globalAlpha=.34; c.lineWidth=3;
  c.beginPath(); c.ellipse(W/2,512,150,86,0,0,Math.PI*2); c.stroke();
  c.lineWidth=1.6; c.beginPath(); c.ellipse(W/2,512,118,66,0,0,Math.PI*2); c.stroke();
  for(let i=0;i<12;i++){
    const a=i/12*Math.PI*2;
    c.save(); c.translate(W/2+Math.cos(a)*150,512+Math.sin(a)*86); c.rotate(a+Math.PI/4);
    c.fillStyle=z.glow; c.fillRect(-4,-4,8,8); c.restore();
  }
  c.globalAlpha=1;
  // cahaya tengah lembut
  const lg=c.createRadialGradient(W/2,500,60,W/2,500,430);
  lg.addColorStop(0,"rgba(255,240,210,.13)"); lg.addColorStop(1,"rgba(0,0,0,.28)");
  c.fillStyle=lg; c.fillRect(ARENA.x0-14,ARENA.y0-30,ARENA.x1-ARENA.x0+28,ARENA.y1-ARENA.y0+44);
  c.restore();
  // dinding atas + gerbang
  drawWall(c,z,rnd);
  // bingkai emas arena
  c.strokeStyle="rgba(212,175,55,.5)"; c.lineWidth=2.4;
  c.strokeRect(ARENA.x0-14,ARENA.y0-30,ARENA.x1-ARENA.x0+28,ARENA.y1-ARENA.y0+44);
}
function drawWall(c,z,rnd){
  const y0=ARENA.y0-92;
  const g=c.createLinearGradient(0,y0,0,ARENA.y0-24);
  g.addColorStop(0,"#0a0518"); g.addColorStop(1,z.wall);
  c.fillStyle=g; c.fillRect(ARENA.x0-14,y0,ARENA.x1-ARENA.x0+28,ARENA.y0-24-y0);
  // bata dinding
  for(let row=0;row<3;row++) for(let col=0;col<9;col++){
    const x=ARENA.x0-10+col*54+(row%2?27:0), y=y0+8+row*22;
    c.fillStyle=rnd()<.5?"rgba(255,255,255,.045)":"rgba(0,0,0,.22)";
    c.fillRect(x,y,50,19);
    c.strokeStyle="rgba(0,0,0,.4)"; c.strokeRect(x,y,50,19);
  }
  // ornamen segitiga emas
  c.fillStyle="rgba(212,175,55,.75)";
  for(let i=0;i<9;i++){
    const x=ARENA.x0+22+i*52;
    c.beginPath(); c.moveTo(x,y0+2); c.lineTo(x+13,y0+16); c.lineTo(x+26,y0+2); c.closePath(); c.fill();
  }
  // dua gerbang terkunci (visual)
  for(const gx of [150,390]){
    const gw=76,gh=86,gy=ARENA.y0-30-gh+34;
    c.fillStyle="#120826";
    c.beginPath();
    c.moveTo(gx-gw/2,gy+gh); c.lineTo(gx-gw/2,gy+26);
    c.quadraticCurveTo(gx,gy-16,gx+gw/2,gy+26); c.lineTo(gx+gw/2,gy+gh); c.closePath(); c.fill();
    c.strokeStyle="rgba(212,175,55,.8)"; c.lineWidth=3; c.stroke();
    c.strokeStyle="rgba(160,120,255,.4)"; c.lineWidth=2;
    for(let i=-2;i<=2;i++){ c.beginPath(); c.moveTo(gx+i*14,gy+14); c.lineTo(gx+i*14,gy+gh); c.stroke(); }
    c.fillStyle="#f4c542";
    c.beginPath(); c.arc(gx,gy+44,7,0,Math.PI*2); c.fill();
    c.fillRect(gx-2.4,gy+44,4.8,13);
  }
}
function makeVignette(){
  vignetteCanvas=document.createElement("canvas"); vignetteCanvas.width=W; vignetteCanvas.height=H;
  const c=vignetteCanvas.getContext("2d");
  const g=c.createRadialGradient(W/2,H/2,H*.32,W/2,H/2,H*.72);
  g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(4,0,12,.62)");
  c.fillStyle=g; c.fillRect(0,0,W,H);
}
function drawTorch(t){
  const fl=Math.sin(timeGlobal*11+t.ph)*3+Math.sin(timeGlobal*23+t.ph*2)*1.6;
  const glow=ctx.createRadialGradient(t.x,t.y-34,4,t.x,t.y-34,86+fl*3);
  glow.addColorStop(0,"rgba(255,170,60,.42)"); glow.addColorStop(1,"rgba(255,120,30,0)");
  ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(t.x,t.y-34,86+fl*3,0,Math.PI*2); ctx.fill();
  ctx.fillStyle="#3a2410"; ctx.fillRect(t.x-3,t.y-26,6,30);
  ctx.fillStyle="#5a3a16"; ctx.beginPath(); ctx.moveTo(t.x-10,t.y-24); ctx.lineTo(t.x+10,t.y-24); ctx.lineTo(t.x+5,t.y-14); ctx.lineTo(t.x-5,t.y-14); ctx.closePath(); ctx.fill();
  for(const [col,s,off] of [["#ff6a1e",15,0],["#ffb03a",10,3],["#ffe9a8",5.5,6]]){
    ctx.fillStyle=col; ctx.beginPath();
    ctx.moveTo(t.x-s*.62,t.y-24);
    ctx.quadraticCurveTo(t.x-s*.7+fl*.5,t.y-24-s*1.15,t.x+fl,t.y-24-s*2.05-off);
    ctx.quadraticCurveTo(t.x+s*.7+fl*.5,t.y-24-s*1.15,t.x+s*.62,t.y-24);
    ctx.closePath(); ctx.fill();
  }
}
function drawPillar(p){
  ctx.fillStyle="rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(p.x,p.y+8,34,12,0,0,Math.PI*2); ctx.fill();
  const g=ctx.createLinearGradient(p.x-24,0,p.x+24,0);
  g.addColorStop(0,"#241640"); g.addColorStop(.45,"#4a3577"); g.addColorStop(1,"#1a0f33");
  ctx.fillStyle=g;
  ctx.fillRect(p.x-21,p.y-96,42,100);
  ctx.fillStyle="#5a4491"; ctx.fillRect(p.x-27,p.y-108,54,15);
  ctx.fillStyle="#31205c"; ctx.fillRect(p.x-27,p.y-6,54,13);
  ctx.strokeStyle="rgba(212,175,55,.65)"; ctx.lineWidth=2;
  ctx.strokeRect(p.x-27,p.y-108,54,15);
  ctx.beginPath(); ctx.moveTo(p.x-21,p.y-78); ctx.lineTo(p.x+21,p.y-78); ctx.stroke();
  ctx.fillStyle=zone.glow; ctx.globalAlpha=.75+.25*Math.sin(timeGlobal*3+p.x);
  ctx.save(); ctx.translate(p.x,p.y-52); ctx.rotate(Math.PI/4); ctx.fillRect(-6,-6,12,12); ctx.restore();
  ctx.globalAlpha=1;
  ctx.strokeStyle="rgba(0,0,0,.4)"; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(p.x-8,p.y-92); ctx.lineTo(p.x-3,p.y-40); ctx.lineTo(p.x-9,p.y-12); ctx.stroke();
}
function drawDoors(){
  for(const d of doors){
    const info=REWARD_INFO[d.kind];
    const bob=Math.sin(timeGlobal*3.2+d.x)*4;
    const glow=ctx.createRadialGradient(d.x,d.y,6,d.x,d.y,104);
    glow.addColorStop(0,info.color+"66"); glow.addColorStop(1,info.color+"00");
    ctx.fillStyle=glow; ctx.beginPath(); ctx.arc(d.x,d.y,104,0,Math.PI*2); ctx.fill();
    // portal
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(d.x-40,d.y+58); ctx.lineTo(d.x-40,d.y-16);
    ctx.quadraticCurveTo(d.x,d.y-72,d.x+40,d.y-16); ctx.lineTo(d.x+40,d.y+58); ctx.closePath();
    const pg=ctx.createLinearGradient(0,d.y-60,0,d.y+58);
    pg.addColorStop(0,"#ffffff"); pg.addColorStop(.35,info.color); pg.addColorStop(1,"#160a30");
    ctx.fillStyle=pg; ctx.globalAlpha=.92; ctx.fill(); ctx.globalAlpha=1;
    ctx.clip();
    ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=3;
    for(let i=0;i<3;i++){
      ctx.beginPath();
      ctx.ellipse(d.x,d.y+6,30-i*8,52-i*11,Math.sin(timeGlobal*2+i)*.24,0,Math.PI*2); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle="#f4c542"; ctx.lineWidth=3.4;
    ctx.beginPath();
    ctx.moveTo(d.x-40,d.y+58); ctx.lineTo(d.x-40,d.y-16);
    ctx.quadraticCurveTo(d.x,d.y-72,d.x+40,d.y-16); ctx.lineTo(d.x+40,d.y+58); ctx.stroke();
    ctx.font="34px Georgia"; ctx.textAlign="center";
    ctx.fillText(info.icon,d.x,d.y+8+bob);
    ctx.font="bold 16px Georgia";
    ctx.fillStyle="#160a30"; ctx.fillText(info.label,d.x+1.6,d.y+82.6);
    ctx.fillStyle="#ffe9a8"; ctx.fillText(info.label,d.x,d.y+81);
    // panah penunjuk
    const ay=d.y-92+Math.sin(timeGlobal*4)*5;
    ctx.fillStyle=info.color;
    ctx.beginPath(); ctx.moveTo(d.x-11,ay); ctx.lineTo(d.x+11,ay); ctx.lineTo(d.x,ay+15); ctx.closePath(); ctx.fill();
  }
}

/* ---------------- Render: hero ---------------- */
function shadow(x,y,rx){ ctx.fillStyle="rgba(0,0,0,.38)"; ctx.beginPath(); ctx.ellipse(x,y,rx,rx*.34,0,0,Math.PI*2); ctx.fill(); }
function drawHero(p,scale=1,ghost=false){
  const bob=p.moving>0.08?Math.abs(Math.sin(p.runPhase))*3.4:Math.sin(timeGlobal*2.4)*1.6;
  const flip=Math.cos(p.face)<0?-1:1;
  ctx.save();
  ctx.translate(p.x,p.y);
  if(ghost) ctx.globalAlpha=.34;
  if(p.dead) ctx.rotate(Math.min(1,p.deathT*2)*1.35*flip);
  ctx.scale(flip*scale,scale);
  const hurt=p.hurtT>0&&!ghost;
  // jubah berkibar
  const sway=Math.sin(timeGlobal*5+p.runPhase*.6)*5-p.moving*7;
  ctx.fillStyle=hurt?"#ff8a7a":"#2c1654";
  ctx.beginPath();
  ctx.moveTo(-6,-52-bob);
  ctx.quadraticCurveTo(-30+sway,-34-bob,-26+sway*1.5,-2);
  ctx.quadraticCurveTo(-14,-9,-4,-4);
  ctx.quadraticCurveTo(2,-30,4,-50-bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle="rgba(122,63,255,.5)";
  ctx.beginPath(); ctx.moveTo(-6,-52-bob); ctx.quadraticCurveTo(-22+sway,-32-bob,-18+sway*1.4,-6);
  ctx.quadraticCurveTo(-10,-12,-4,-6); ctx.closePath(); ctx.fill();
  // kaki berlari
  const legSwing=p.moving>0.08?Math.sin(p.runPhase)*13:0;
  ctx.strokeStyle="#1c1233"; ctx.lineWidth=8; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-3,-24-bob); ctx.lineTo(-3+legSwing,-9-Math.max(0,Math.cos(p.runPhase))*5); ctx.lineTo(-3+legSwing+4,-1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5,-24-bob); ctx.lineTo(5-legSwing,-9-Math.max(0,-Math.cos(p.runPhase))*5); ctx.lineTo(5-legSwing+4,-1); ctx.stroke();
  // badan / armor
  const armor=ctx.createLinearGradient(-14,-58,16,-20);
  armor.addColorStop(0,hurt?"#ffb0a0":"#8a6fd8"); armor.addColorStop(.5,hurt?"#ff7a66":"#4a2f8f"); armor.addColorStop(1,"#2c1654");
  ctx.fillStyle=armor;
  ctx.beginPath();
  ctx.moveTo(-12,-24-bob); ctx.quadraticCurveTo(-15,-50-bob,-7,-57-bob);
  ctx.lineTo(10,-57-bob); ctx.quadraticCurveTo(16,-44-bob,13,-24-bob);
  ctx.quadraticCurveTo(0,-19-bob,-12,-24-bob); ctx.closePath(); ctx.fill();
  ctx.strokeStyle="#f4c542"; ctx.lineWidth=2.2;
  ctx.beginPath(); ctx.moveTo(-11,-38-bob); ctx.quadraticCurveTo(1,-33-bob,13,-38-bob); ctx.stroke();
  ctx.fillStyle="#6fd8ff";
  ctx.save(); ctx.translate(1,-46-bob); ctx.rotate(Math.PI/4); ctx.fillRect(-4.4,-4.4,8.8,8.8); ctx.restore();
  // syal
  if(!ghost&&p.scarf){
    ctx.strokeStyle="#e03a4a"; ctx.lineWidth=6; ctx.lineCap="round";
    ctx.beginPath();
    const sx=(p.scarf[0].x-p.x)*flip, sy=p.scarf[0].y-p.y;
    ctx.moveTo(0,-54-bob); ctx.lineTo(sx*.6,sy);
    for(let i=1;i<p.scarf.length;i++) ctx.lineTo((p.scarf[i].x-p.x)*flip,p.scarf[i].y-p.y);
    ctx.stroke();
    ctx.strokeStyle="#ff7a66"; ctx.lineWidth=2.4; ctx.stroke();
  }
  // kepala + rambut
  const hy=-68-bob;
  ctx.fillStyle=hurt?"#ffd0c4":"#f2c49b";
  ctx.beginPath(); ctx.arc(2,hy,12.5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle="#241038";
  ctx.beginPath();
  ctx.moveTo(-11,hy+3);
  ctx.quadraticCurveTo(-13,hy-13,0,hy-14);
  ctx.quadraticCurveTo(14,hy-14,14,hy+1);
  ctx.lineTo(9,hy-5); ctx.lineTo(5,hy+2); ctx.lineTo(1,hy-6); ctx.lineTo(-4,hy+1); ctx.lineTo(-8,hy-5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle="#f4c542"; ctx.fillRect(-9,hy-8,22,3.4); // ikat kepala emas
  ctx.fillStyle="#1c1233";
  ctx.beginPath(); ctx.arc(8,hy+2,1.9,0,Math.PI*2); ctx.fill();
  // lengan + senjata
  drawHeroWeapon(p,bob,hurt);
  ctx.restore();
  // perisai bumi
  if(!ghost&&p.shield>1){
    ctx.strokeStyle="rgba(201,160,106,.75)"; ctx.lineWidth=2.6;
    ctx.beginPath(); ctx.ellipse(p.x,p.y-34,34,44,0,0,Math.PI*2); ctx.stroke();
  }
  if(!ghost&&p.iframes>0&&p.dashT<=0&&state==="playing"){
    ctx.strokeStyle="rgba(155,232,255,.5)"; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(p.x,p.y-34,30,42,0,0,Math.PI*2); ctx.stroke();
  }
}
function drawHeroWeapon(p,bob,hurt){
  const skin=hurt?"#ffd0c4":"#f2c49b";
  let armA=.5, weaponA=-.7;
  const atk=p.atkAnim>0?1-p.atkAnim/.24:0;
  if(p.atkAnim>0){
    const stages=[[-2.1,.9],[.9,-2.0],[-2.6,1.5]][p.atkStage]||[-2.1,.9];
    weaponA=lerp(stages[0],stages[1],atk*atk);
    armA=lerp(-.7,.8,atk);
  }else if(p.specialAnim>0){
    weaponA=lerp(-2.8,1.2,1-p.specialAnim/.4); armA=.4;
  }else if(p.castAnim>0){
    weaponA=-1.9; armA=-1.1;
  }else{
    armA=.45+Math.sin(p.runPhase)*(p.moving>0.08?.5:.08);
    weaponA=-.65+Math.sin(timeGlobal*2.4)*.07;
  }
  const shX=9, shY=-52-bob;
  const handX=shX+Math.cos(armA)*19, handY=shY+Math.sin(armA)*19;
  ctx.strokeStyle="#4a2f8f"; ctx.lineWidth=8; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(shX,shY); ctx.lineTo(handX,handY); ctx.stroke();
  ctx.fillStyle=skin; ctx.beginPath(); ctx.arc(handX,handY,4.6,0,Math.PI*2); ctx.fill();
  ctx.save(); ctx.translate(handX,handY); ctx.rotate(weaponA);
  if(p.weapon==="sword"){
    const g=ctx.createLinearGradient(0,-4,58,4);
    g.addColorStop(0,"#fff3d6"); g.addColorStop(.5,"#ffd83d"); g.addColorStop(1,"#ff8a2f");
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.moveTo(6,-4.6); ctx.lineTo(48,-2.6); ctx.lineTo(60,0); ctx.lineTo(48,2.6); ctx.lineTo(6,4.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle="#7a5510"; ctx.fillRect(2,-9,5,18);
    ctx.fillStyle="#3a2410"; ctx.fillRect(-9,-3,12,6);
    ctx.fillStyle="#ff7a2f"; ctx.beginPath(); ctx.arc(-11,0,4.4,0,Math.PI*2); ctx.fill();
  }else if(p.weapon==="spear"){
    ctx.strokeStyle="#5a3a16"; ctx.lineWidth=4.6;
    ctx.beginPath(); ctx.moveTo(-26,0); ctx.lineTo(58,0); ctx.stroke();
    const g=ctx.createLinearGradient(52,-6,86,6);
    g.addColorStop(0,"#d8ffe9"); g.addColorStop(1,"#2fbf71");
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.moveTo(54,-6.4); ctx.lineTo(88,0); ctx.lineTo(54,6.4); ctx.quadraticCurveTo(63,0,54,-6.4); ctx.fill();
    ctx.fillStyle="#7be0a3";
    ctx.beginPath(); ctx.moveTo(50,0); ctx.lineTo(38,-13); ctx.lineTo(44,2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(50,0); ctx.lineTo(38,13); ctx.lineTo(44,-2); ctx.closePath(); ctx.fill();
  }else{
    ctx.strokeStyle="#8a5a2b"; ctx.lineWidth=4.6;
    ctx.beginPath(); ctx.arc(4,0,30,-1.25,1.25); ctx.stroke();
    ctx.strokeStyle="rgba(255,255,255,.8)"; ctx.lineWidth=1.6;
    const pull=p.atkAnim>0?-12:0;
    ctx.beginPath();
    ctx.moveTo(4+Math.cos(-1.25)*30,Math.sin(-1.25)*30);
    ctx.lineTo(4+pull,0);
    ctx.lineTo(4+Math.cos(1.25)*30,Math.sin(1.25)*30); ctx.stroke();
    if(p.atkAnim<=0){
      ctx.strokeStyle="#e8dcff"; ctx.lineWidth=2.6;
      ctx.beginPath(); ctx.moveTo(pull-2,0); ctx.lineTo(38,0); ctx.stroke();
      ctx.fillStyle="#c9a7ff";
      ctx.beginPath(); ctx.moveTo(38,-4); ctx.lineTo(50,0); ctx.lineTo(38,4); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle="#c9a7ff"; ctx.beginPath(); ctx.arc(34,0,4,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
  // tangan kiri
  ctx.strokeStyle="#3a2370"; ctx.lineWidth=7.4;
  const la=.9-Math.sin(p.runPhase)*(p.moving>0.08?.45:.06);
  ctx.beginPath(); ctx.moveTo(-9,-50-bob); ctx.lineTo(-9+Math.cos(la)*16,-50-bob+Math.sin(la)*16); ctx.stroke();
}

/* ---------------- Render: musuh ---------------- */
function drawEnemy(e){
  const spawnScale=e.spawnT>0?1-e.spawnT/.75:1;
  if(e.spawnT>0){
    ctx.save(); ctx.globalAlpha=.85;
    ctx.strokeStyle=zone.glow; ctx.lineWidth=3.4;
    ctx.beginPath(); ctx.ellipse(e.x,e.y,44*spawnScale+8,17*spawnScale+4,0,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(e.x,e.y-38*spawnScale,30*spawnScale,44*spawnScale,0,0,Math.PI*2); ctx.stroke();
    ctx.restore();
    if(spawnScale<.35) return;
  }
  const flip=Math.cos(e.face)<0?-1:1;
  const flash=e.flash>0, frozen=e.freezeT>0;
  ctx.save();
  ctx.translate(e.x,e.y);
  ctx.scale(flip*spawnScale,spawnScale);
  if(e.elite){ ctx.shadowColor="#ffb03a"; ctx.shadowBlur=18; }
  const t=e.animT;
  if(e.type==="wraith") drawWraith(e,t,flash);
  else if(e.type==="archer") drawArcher(e,t,flash);
  else if(e.type==="golem") drawGolem(e,t,flash);
  else if(e.type==="bomber") drawBomber(e,t,flash);
  else if(e.type==="witch") drawWitch(e,t,flash);
  else if(e.type==="shield") drawShield(e,t,flash);
  else drawBoss(e,t,flash);
  ctx.restore();
  if(frozen){
    ctx.fillStyle="rgba(160,230,255,.4)";
    ctx.beginPath(); ctx.ellipse(e.x,e.y-e.r,e.r+8,e.r+20,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle="#aee9ff"; ctx.lineWidth=2; ctx.stroke();
  }
  if(e.castStones>0){
    ctx.font="15px Georgia"; ctx.textAlign="center";
    ctx.fillText("◆".repeat(e.castStones),e.x,e.y-e.r*2-14);
  }
  // HP bar musuh (bukan boss)
  if(e.type!=="boss"&&e.type!=="miniboss"&&e.hp<e.maxHp&&e.spawnT<=0){
    const w=e.r*2.1;
    ctx.fillStyle="rgba(0,0,0,.55)"; ctx.fillRect(e.x-w/2,e.y-e.r*2.15,w,5.4);
    ctx.fillStyle=e.elite?"#ffb03a":"#ff5a4a";
    ctx.fillRect(e.x-w/2,e.y-e.r*2.15,w*clamp(e.hp/e.maxHp,0,1),5.4);
  }
  // telegraph charge boss / strike
  if((e.type==="boss"||e.type==="miniboss")&&e.state==="chargeTele"){
    ctx.save();
    ctx.translate(e.x,e.y-16); ctx.rotate(e.face);
    ctx.fillStyle=`rgba(255,60,40,${.16+.13*Math.sin(timeGlobal*22)})`;
    ctx.fillRect(0,-e.r-8,330,(e.r+8)*2);
    ctx.restore();
  }
}
function ghostBody(color,dark,bob,w=34,h=58){
  const g=ctx.createLinearGradient(0,-h,0,0);
  g.addColorStop(0,color); g.addColorStop(1,dark);
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(-w/2,-bob);
  ctx.quadraticCurveTo(-w/2-4,-h*.62-bob,0,-h-bob);
  ctx.quadraticCurveTo(w/2+4,-h*.62-bob,w/2,-bob);
  for(let i=0;i<4;i++){
    const x=w/2-(i+.5)*(w/4);
    ctx.quadraticCurveTo(x,-bob+9+Math.sin(timeGlobal*7+i*1.7)*3.4,w/2-(i+1)*(w/4),-bob);
  }
  ctx.closePath(); ctx.fill();
}
function ghostFace(y,eye="#aef",angry=true){
  ctx.fillStyle=eye;
  ctx.shadowColor=eye; ctx.shadowBlur=9;
  ctx.beginPath(); ctx.ellipse(4,y,3.4,5,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14,y,3.4,5,0,0,Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;
  ctx.strokeStyle="rgba(0,0,0,.65)"; ctx.lineWidth=2.2;
  ctx.beginPath();
  if(angry){ ctx.moveTo(0,y-8); ctx.lineTo(8,y-4); ctx.moveTo(18,y-8); ctx.lineTo(11,y-4); }
  ctx.stroke();
  ctx.fillStyle="rgba(0,0,0,.7)";
  ctx.beginPath(); ctx.ellipse(9,y+11,4,6,0,0,Math.PI*2); ctx.fill();
}
function drawWraith(e,t,flash){
  const bob=8+Math.sin(t*4.4)*4;
  ghostBody(flash?"#ffffff":"#7a5fd0",flash?"#ddd":"#2c1654",bob,38,64);
  ghostFace(-46-bob,"#c9a7ff");
  // pedang roh
  const swing=e.state==="strike"?.9:e.state==="tele"?-1.7:-.5+Math.sin(t*3)*.16;
  ctx.save(); ctx.translate(17,-38-bob); ctx.rotate(swing);
  ctx.strokeStyle="#5a4491"; ctx.lineWidth=7; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-8,4); ctx.lineTo(4,0); ctx.stroke();
  const g=ctx.createLinearGradient(4,0,52,0);
  g.addColorStop(0,"#e8dcff"); g.addColorStop(1,"#9a6bff");
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(6,-4); ctx.lineTo(44,-2); ctx.lineTo(55,0); ctx.lineTo(44,2); ctx.lineTo(6,4); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawArcher(e,t,flash){
  const bob=7+Math.sin(t*3.8)*3.4;
  ghostBody(flash?"#fff":"#3f7a5c",flash?"#ddd":"#123526",bob,36,60);
  // tudung
  ctx.fillStyle=flash?"#fff":"#1e4d36";
  ctx.beginPath(); ctx.moveTo(-13,-44-bob); ctx.quadraticCurveTo(4,-76-bob,20,-46-bob);
  ctx.quadraticCurveTo(4,-54-bob,-13,-44-bob); ctx.fill();
  ghostFace(-44-bob,"#7be0a3");
  // busur
  ctx.save(); ctx.translate(22,-36-bob);
  ctx.strokeStyle="#8a5a2b"; ctx.lineWidth=4;
  ctx.beginPath(); ctx.arc(0,0,25,-1.3,1.3); ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.75)"; ctx.lineWidth=1.4;
  ctx.beginPath();
  ctx.moveTo(Math.cos(-1.3)*25,Math.sin(-1.3)*25);
  ctx.lineTo(e.teleT>0?-13:-2,0);
  ctx.lineTo(Math.cos(1.3)*25,Math.sin(1.3)*25); ctx.stroke();
  ctx.restore();
  if(e.teleT>0){ ctx.strokeStyle="rgba(255,90,74,.5)"; ctx.setLineDash([6,7]); ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(26,-36-bob); ctx.lineTo(190,-36-bob); ctx.stroke(); ctx.setLineDash([]); }
}
function drawGolem(e,t,flash){
  const stomp=Math.sin(t*5)*2.4, tele=e.state==="tele";
  const raise=tele?-34:-8;
  ctx.fillStyle=flash?"#fff":"#4a4238";
  ctx.fillRect(-26,-26,19,26); ctx.fillRect(9,-26+stomp*.4,19,26-stomp*.4); // kaki
  const g=ctx.createLinearGradient(-36,-96,36,-20);
  g.addColorStop(0,flash?"#fff":"#7a6f5e"); g.addColorStop(.55,flash?"#eee":"#554a3c"); g.addColorStop(1,"#332b21");
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(-34,-24); ctx.quadraticCurveTo(-40,-78,-20,-92);
  ctx.lineTo(24,-92); ctx.quadraticCurveTo(40,-74,34,-24);
  ctx.quadraticCurveTo(0,-15,-34,-24); ctx.closePath(); ctx.fill();
  // retakan lava
  ctx.strokeStyle="#ff7a2f"; ctx.lineWidth=2.6; ctx.shadowColor="#ff7a2f"; ctx.shadowBlur=8;
  ctx.beginPath(); ctx.moveTo(-14,-84); ctx.lineTo(-6,-58); ctx.lineTo(-16,-34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18,-80); ctx.lineTo(10,-52); ctx.lineTo(20,-30); ctx.stroke();
  ctx.shadowBlur=0;
  // lengan raksasa
  ctx.strokeStyle=flash?"#fff":"#554a3c"; ctx.lineWidth=19; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-30,-78); ctx.lineTo(-46,-44+raise*.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30,-78); ctx.lineTo(48,-42+raise); ctx.stroke();
  ctx.fillStyle=flash?"#fff":"#6a5f4e";
  ctx.beginPath(); ctx.arc(50,-40+raise,16,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(-48,-42+raise*.4,14,0,Math.PI*2); ctx.fill();
  // kepala batu + mata
  ctx.fillStyle=flash?"#fff":"#6a5f4e";
  ctx.beginPath(); ctx.moveTo(-15,-92); ctx.lineTo(-11,-114); ctx.lineTo(15,-114); ctx.lineTo(18,-92); ctx.closePath(); ctx.fill();
  ctx.fillStyle="#ffb03a"; ctx.shadowColor="#ffb03a"; ctx.shadowBlur=11;
  ctx.beginPath(); ctx.arc(0,-103,4,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(12,-103,4,0,Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle="#241c12"; ctx.fillRect(-4,-93,20,4.4);
}
function drawBomber(e,t,flash){
  const bob=6+Math.abs(Math.sin(t*10))*7;
  const fuse=e.state==="fuse";
  const squash=fuse?1+Math.sin(timeGlobal*40)*.09:1;
  ctx.scale(squash,2-squash>0?1/Math.sqrt(squash):1);
  const g=ctx.createRadialGradient(-8,-44-bob,6,0,-30-bob,36);
  g.addColorStop(0,flash||fuse&&Math.sin(timeGlobal*30)>0?"#ffffff":"#ff9a5a");
  g.addColorStop(.6,"#e05a1e"); g.addColorStop(1,"#7a2408");
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.arc(2,-30-bob,27,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle="rgba(60,20,0,.55)"; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(2,-30-bob,20,.4,2.4); ctx.stroke();
  // sumbu + percik
  ctx.strokeStyle="#3a2410"; ctx.lineWidth=3.4;
  ctx.beginPath(); ctx.moveTo(2,-56-bob); ctx.quadraticCurveTo(12,-70-bob,20,-66-bob); ctx.stroke();
  ctx.fillStyle="#ffd83d"; ctx.shadowColor="#ffd83d"; ctx.shadowBlur=14;
  ctx.beginPath(); ctx.arc(21,-66-bob,4+Math.sin(timeGlobal*26)*1.6,0,Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;
  ghostFace(-38-bob,"#fff3b0");
  // kaki kecil
  ctx.strokeStyle="#7a2408"; ctx.lineWidth=6; ctx.lineCap="round";
  const ls=Math.sin(t*13)*9;
  ctx.beginPath(); ctx.moveTo(-7,-8); ctx.lineTo(-7+ls,0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11,-8); ctx.lineTo(11-ls,0); ctx.stroke();
}
function drawWitch(e,t,flash){
  const bob=13+Math.sin(t*3.2)*5;
  ghostBody(flash?"#fff":"#2f8f6a",flash?"#ddd":"#0d3325",bob,38,62);
  ghostFace(-44-bob,"#a7ffd8",false);
  // topi penyihir
  ctx.fillStyle=flash?"#fff":"#173d2c";
  ctx.beginPath(); ctx.ellipse(4,-56-bob,24,6.4,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12,-56-bob); ctx.quadraticCurveTo(2,-98-bob,24,-88-bob);
  ctx.quadraticCurveTo(12,-72-bob,16,-56-bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle="#7be0a3"; ctx.fillRect(-9,-61-bob,27,5);
  // tongkat
  ctx.save(); ctx.translate(19,-36-bob); ctx.rotate(-.5+Math.sin(t*2.6)*.14);
  ctx.strokeStyle="#5a3a16"; ctx.lineWidth=4.4;
  ctx.beginPath(); ctx.moveTo(0,20); ctx.lineTo(8,-34); ctx.stroke();
  ctx.fillStyle="#7be0a3"; ctx.shadowColor="#7be0a3"; ctx.shadowBlur=15;
  ctx.beginPath(); ctx.arc(9,-39,7.4,0,Math.PI*2); ctx.fill();
  ctx.shadowBlur=0; ctx.restore();
}
function drawShield(e,t,flash){
  const bob=Math.abs(Math.sin(t*6))*2.6;
  ctx.strokeStyle="#241640"; ctx.lineWidth=8; ctx.lineCap="round";
  const ls=Math.sin(t*6)*8;
  ctx.beginPath(); ctx.moveTo(-4,-22-bob); ctx.lineTo(-4+ls,-1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7,-22-bob); ctx.lineTo(7-ls,-1); ctx.stroke();
  const g=ctx.createLinearGradient(-16,-62,18,-20);
  g.addColorStop(0,flash?"#fff":"#7a86a8"); g.addColorStop(1,"#39415e");
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(-14,-22-bob); ctx.quadraticCurveTo(-17,-54-bob,-6,-60-bob);
  ctx.lineTo(12,-60-bob); ctx.quadraticCurveTo(18,-42-bob,15,-22-bob);
  ctx.quadraticCurveTo(0,-17-bob,-14,-22-bob); ctx.closePath(); ctx.fill();
  // helm
  ctx.fillStyle=flash?"#fff":"#9aa6c4";
  ctx.beginPath(); ctx.arc(3,-70-bob,13,Math.PI,0); ctx.lineTo(16,-62-bob); ctx.lineTo(-10,-62-bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle="#e03a4a";
  ctx.beginPath(); ctx.moveTo(3,-84-bob); ctx.quadraticCurveTo(-16,-80-bob,-19,-66-bob);
  ctx.quadraticCurveTo(-6,-72-bob,3,-74-bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle="#141c30"; ctx.fillRect(2,-69-bob,13,4.6);
  // perisai besar frontal
  const sg=ctx.createLinearGradient(12,-76,44,-14);
  sg.addColorStop(0,flash?"#fff":"#c7d2ee"); sg.addColorStop(.5,"#7a86a8"); sg.addColorStop(1,"#39415e");
  ctx.fillStyle=sg;
  ctx.beginPath();
  ctx.moveTo(16,-78-bob); ctx.lineTo(42,-72-bob); ctx.lineTo(42,-34-bob);
  ctx.quadraticCurveTo(42,-14-bob,29,-6-bob);
  ctx.quadraticCurveTo(16,-14-bob,16,-34-bob); ctx.closePath(); ctx.fill();
  ctx.strokeStyle="#f4c542"; ctx.lineWidth=2.6; ctx.stroke();
  ctx.fillStyle="#f4c542";
  ctx.save(); ctx.translate(29,-46-bob); ctx.rotate(Math.PI/4); ctx.fillRect(-7,-7,14,14); ctx.restore();
  // tombak samping
  ctx.strokeStyle="#5a3a16"; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(-14,-16-bob); ctx.lineTo(-20,-86-bob); ctx.stroke();
  ctx.fillStyle="#dfe8ff";
  ctx.beginPath(); ctx.moveTo(-25,-84-bob); ctx.lineTo(-19,-104-bob); ctx.lineTo(-14,-84-bob); ctx.closePath(); ctx.fill();
}
function drawBoss(e,t,flash){
  const big=e.type==="boss", s=big?1.55:1.18;
  ctx.scale(s,s);
  const bob=Math.sin(t*3.4)*3, tele=e.state==="chargeTele"||e.state==="slamTele";
  // sayap
  const flap=Math.sin(t*(tele?13:5.5))*.42;
  ctx.fillStyle=flash?"#fff":"rgba(60,20,90,.92)";
  for(const dir of [-1,1]){
    ctx.save(); ctx.translate(dir*20,-78+bob); ctx.scale(dir,1); ctx.rotate(-.35-flap*.6);
    ctx.beginPath();
    ctx.moveTo(0,0); ctx.quadraticCurveTo(44,-34,74,-22);
    ctx.quadraticCurveTo(52,-8,58,10); ctx.quadraticCurveTo(38,2,36,20);
    ctx.quadraticCurveTo(18,8,0,14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // ekor
  ctx.strokeStyle=flash?"#fff":"#3a1654"; ctx.lineWidth=9; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-16,-18);
  ctx.quadraticCurveTo(-52,-8+Math.sin(t*4)*7,-62,-34+Math.sin(t*4+1)*8); ctx.stroke();
  ctx.fillStyle="#f4c542";
  ctx.beginPath(); ctx.moveTo(-62,-46+Math.sin(t*4+1)*8); ctx.lineTo(-52,-28+Math.sin(t*4+1)*8); ctx.lineTo(-72,-28+Math.sin(t*4+1)*8); ctx.closePath(); ctx.fill();
  // kaki
  ctx.strokeStyle="#2c1145"; ctx.lineWidth=13;
  const ls=Math.sin(t*5)*9;
  ctx.beginPath(); ctx.moveTo(-12,-30); ctx.lineTo(-12+ls,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14,-30); ctx.lineTo(14-ls,-2); ctx.stroke();
  // badan berotot
  const g=ctx.createLinearGradient(-34,-104,36,-24);
  g.addColorStop(0,flash?"#fff":"#8f3a6a"); g.addColorStop(.55,flash?"#ffe":"#5e2148"); g.addColorStop(1,"#33102c");
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(-30,-26+bob); ctx.quadraticCurveTo(-40,-82+bob,-18,-98+bob);
  ctx.lineTo(24,-98+bob); ctx.quadraticCurveTo(42,-78+bob,32,-26+bob);
  ctx.quadraticCurveTo(0,-16+bob,-30,-26+bob); ctx.closePath(); ctx.fill();
  // armor emas
  ctx.fillStyle="#c9972e";
  ctx.beginPath(); ctx.moveTo(-24,-92+bob); ctx.lineTo(28,-92+bob); ctx.lineTo(22,-66+bob);
  ctx.quadraticCurveTo(2,-58+bob,-18,-66+bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle="#ff5a4a"; ctx.shadowColor="#ff5a4a"; ctx.shadowBlur=13;
  ctx.save(); ctx.translate(2,-78+bob); ctx.rotate(Math.PI/4); ctx.fillRect(-7,-7,14,14); ctx.restore();
  ctx.shadowBlur=0;
  // lengan + cakar
  const raise=tele?-46:-14;
  ctx.strokeStyle=flash?"#fff":"#5e2148"; ctx.lineWidth=16;
  ctx.beginPath(); ctx.moveTo(30,-84+bob); ctx.lineTo(54,-52+bob+raise); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30,-84+bob); ctx.lineTo(-52,-50+bob+raise*.55); ctx.stroke();
  ctx.strokeStyle="#e8dcff"; ctx.lineWidth=3.6;
  for(let i=-1;i<=1;i++){
    ctx.beginPath(); ctx.moveTo(54+i*7,-50+bob+raise); ctx.lineTo(60+i*9,-34+bob+raise); ctx.stroke();
  }
  // kepala bertanduk + mahkota
  ctx.fillStyle=flash?"#fff":"#7a2f5c";
  ctx.beginPath(); ctx.arc(4,-112+bob,19,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle="#e8dcc0"; ctx.lineWidth=6.4; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-10,-124+bob); ctx.quadraticCurveTo(-30,-136+bob,-32,-116+bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18,-124+bob); ctx.quadraticCurveTo(38,-136+bob,40,-116+bob); ctx.stroke();
  if(big){
    ctx.fillStyle="#f4c542";
    ctx.beginPath();
    ctx.moveTo(-13,-128+bob); ctx.lineTo(-13,-142+bob); ctx.lineTo(-5,-133+bob);
    ctx.lineTo(3,-146+bob); ctx.lineTo(11,-133+bob); ctx.lineTo(19,-142+bob); ctx.lineTo(19,-128+bob);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle="#ffd83d"; ctx.shadowColor="#ffd83d"; ctx.shadowBlur=12;
  ctx.beginPath(); ctx.ellipse(0,-114+bob,3.6,5.4,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(13,-114+bob,3.6,5.4,0,0,Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle="#fff";
  for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(-4+i*7,-100+bob); ctx.lineTo(-1+i*7,-92+bob); ctx.lineTo(2+i*7,-100+bob); ctx.fill(); }
}

/* ---------------- Render: scene ---------------- */
function drawPickup(pk){
  const bob=Math.sin(timeGlobal*5+pk.x)*3;
  ctx.save(); ctx.translate(pk.x,pk.y+bob);
  if(pk.kind==="gold"){
    ctx.fillStyle="#ffd83d"; ctx.shadowColor="#ffd83d"; ctx.shadowBlur=9;
    ctx.beginPath(); ctx.ellipse(0,0,8,10,Math.sin(timeGlobal*6+pk.x)*.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle="#b97e08"; ctx.font="bold 10px Georgia"; ctx.textAlign="center"; ctx.fillText("G",0,3.6);
  }else if(pk.kind==="heart"){
    ctx.fillStyle="#ff5a6a"; ctx.shadowColor="#ff5a6a"; ctx.shadowBlur=12;
    ctx.beginPath();
    ctx.moveTo(0,10); ctx.bezierCurveTo(-15,-2,-9,-14,0,-6); ctx.bezierCurveTo(9,-14,15,-2,0,10); ctx.fill();
  }else{ // batu jiwa
    ctx.fillStyle="#12b76a"; ctx.shadowColor="#7be0a3"; ctx.shadowBlur=14;
    ctx.rotate(Math.PI/4+Math.sin(timeGlobal*3)*.2); ctx.fillRect(-8,-8,16,16);
    ctx.fillStyle="#d8ffe9"; ctx.fillRect(-3.4,-3.4,6.8,6.8);
  }
  ctx.restore();
}
function drawProjectile(pr){
  ctx.save(); ctx.translate(pr.x,pr.y);
  if(pr.kind==="arrow"){
    ctx.rotate(Math.atan2(pr.vy,pr.vx));
    ctx.strokeStyle="#e8dcff"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(-15,0); ctx.lineTo(13,0); ctx.stroke();
    ctx.fillStyle="#c9a7ff";
    ctx.beginPath(); ctx.moveTo(11,-4.6); ctx.lineTo(23,0); ctx.lineTo(11,4.6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-15,0); ctx.lineTo(-23,-6); ctx.lineTo(-19,0); ctx.lineTo(-23,6); ctx.closePath(); ctx.fill();
  }else if(pr.kind==="spearThrow"){
    ctx.rotate(pr.a||Math.atan2(pr.vy,pr.vx));
    ctx.strokeStyle="#5a3a16"; ctx.lineWidth=4.6;
    ctx.beginPath(); ctx.moveTo(-34,0); ctx.lineTo(26,0); ctx.stroke();
    ctx.fillStyle="#7be0a3"; ctx.shadowColor="#7be0a3"; ctx.shadowBlur=13;
    ctx.beginPath(); ctx.moveTo(24,-7); ctx.lineTo(52,0); ctx.lineTo(24,7); ctx.quadraticCurveTo(33,0,24,-7); ctx.fill();
  }else if(pr.kind==="stone"){
    ctx.rotate(timeGlobal*9);
    ctx.fillStyle="#12b76a"; ctx.shadowColor="#7be0a3"; ctx.shadowBlur=16;
    ctx.fillRect(-9,-9,18,18);
    ctx.fillStyle="#d8ffe9"; ctx.fillRect(-4,-4,8,8);
  }
  ctx.restore();
}
function drawEProjectile(pr){
  ctx.save(); ctx.translate(pr.x,pr.y);
  ctx.fillStyle=pr.color; ctx.shadowColor=pr.color; ctx.shadowBlur=15;
  ctx.beginPath(); ctx.arc(0,0,pr.r,0,Math.PI*2); ctx.fill();
  ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(-2,-2,pr.r*.42,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
function drawHazard(hz){
  const prog=1-clamp(hz.t/(hz.kind==="arrowRain"?.55:.95),0,1);
  const col=hz.friendly?"#c9a7ff":hz.kind==="erupt"?zone.liquid:"#ff5a4a";
  ctx.save();
  ctx.fillStyle=col; ctx.globalAlpha=.13+.1*Math.sin(timeGlobal*18);
  ctx.beginPath(); ctx.ellipse(hz.x,hz.y,hz.r,hz.r*.62,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=.9; ctx.strokeStyle=col; ctx.lineWidth=2.8;
  ctx.beginPath(); ctx.ellipse(hz.x,hz.y,hz.r,hz.r*.62,0,0,Math.PI*2); ctx.stroke();
  ctx.globalAlpha=.55;
  ctx.beginPath(); ctx.ellipse(hz.x,hz.y,hz.r*prog,hz.r*.62*prog,0,0,Math.PI*2); ctx.stroke();
  ctx.restore();
}
function drawSlash(s){
  const a=clamp(s.life/s.maxLife,0,1);
  ctx.save(); ctx.globalAlpha=a;
  if(s.kind==="arc"){
    ctx.translate(s.x,s.y); ctx.rotate(s.a);
    const sweep=s.stage===2?2.5:2.0, dir=s.stage===1?-1:1;
    const g=ctx.createRadialGradient(0,0,s.range*.25,0,0,s.range);
    g.addColorStop(0,s.color+"00"); g.addColorStop(.72,s.color+"aa"); g.addColorStop(1,"#ffffff");
    ctx.fillStyle=g;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.arc(0,0,s.range,-sweep/2*dir,sweep/2*dir,dir<0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle="#fff"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(0,0,s.range*.94,-sweep/2*dir,sweep/2*dir,dir<0); ctx.stroke();
  }else if(s.kind==="thrust"){
    ctx.translate(s.x,s.y); ctx.rotate(s.a);
    const g=ctx.createLinearGradient(0,0,s.range,0);
    g.addColorStop(0,s.color+"00"); g.addColorStop(1,"#ffffff");
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.moveTo(8,-13); ctx.lineTo(s.range,0); ctx.lineTo(8,13); ctx.closePath(); ctx.fill();
  }else if(s.kind==="bolt"){
    ctx.strokeStyle=s.color; ctx.lineWidth=3.4; ctx.shadowColor=s.color; ctx.shadowBlur=13;
    ctx.beginPath(); ctx.moveTo(s.x1,s.y1);
    const seg=5;
    for(let i=1;i<seg;i++){
      const t=i/seg;
      ctx.lineTo(lerp(s.x1,s.x2,t)+rand(-13,13),lerp(s.y1,s.y2,t)+rand(-9,9));
    }
    ctx.lineTo(s.x2,s.y2); ctx.stroke();
    ctx.strokeStyle="#fff"; ctx.lineWidth=1.5; ctx.stroke();
  }
  ctx.restore();
}
function render(){
  ctx.setTransform(dprScale,0,0,dprScale,0,0);
  if(shake>0) ctx.translate(rand(-shake,shake),rand(-shake,shake));
  if(floorCanvas) ctx.drawImage(floorCanvas,0,0,W,H);
  // sungai energi beranimasi di bawah
  ctx.save(); ctx.globalAlpha=.5;
  ctx.fillStyle="#ffffff";
  for(let i=0;i<14;i++){
    const x=((i*97+timeGlobal*66)%(W+80))-40;
    ctx.fillRect(x,H-40+((i*29)%30),34,2.6);
  }
  ctx.restore();
  for(const t of torches) drawTorch(t);
  if(chamberState==="reward") drawDoors();
  for(const hz of hazards) drawHazard(hz);
  for(const pk of pickups) drawPickup(pk);

  // entitas depth-sort y
  const drawables=[];
  for(const p of props) drawables.push({y:p.y+6,fn:()=>drawPillar(p)});
  const list = state==="menu" ? menuEnemies : enemies;
  for(const e of list) drawables.push({y:e.y,fn:()=>{shadow(e.x,e.y+3,e.r*1.05);drawEnemy(e);}});
  if(player) drawables.push({y:player.y,fn:()=>{
    shadow(player.x,player.y+3,24);
    drawHero(player,state==="menu"?1.5:1);
  }});
  drawables.sort((a,b)=>a.y-b.y).forEach(d=>d.fn());

  for(const a of afterimages){
    ctx.save(); ctx.globalAlpha=a.life/a.maxLife*.4;
    drawHero({x:a.x,y:a.y,face:a.face,moving:1,runPhase:timeGlobal*10,weapon:a.weapon,atkAnim:0,specialAnim:0,castAnim:0,hurtT:0,dead:false,shield:0,iframes:0,dashT:0,scarf:null},1,true);
    ctx.restore();
  }
  for(const pr of projs) drawProjectile(pr);
  for(const pr of eprojs) drawEProjectile(pr);
  for(const s of slashes) drawSlash(s);
  for(const r of rings){
    ctx.save(); ctx.globalAlpha=clamp(r.life/r.maxLife,0,1);
    ctx.strokeStyle=r.color; ctx.lineWidth=r.width; ctx.shadowColor=r.color; ctx.shadowBlur=12;
    ctx.beginPath(); ctx.ellipse(r.x,r.y,r.r,r.r*.66,0,0,Math.PI*2); ctx.stroke();
    ctx.restore();
  }
  for(const pt of parts){
    ctx.save();
    ctx.globalAlpha=clamp(pt.life/pt.maxLife,0,1)*(pt.ambient?.55:1);
    ctx.fillStyle=pt.color;
    if(!pt.ambient){ ctx.shadowColor=pt.color; ctx.shadowBlur=7; }
    ctx.beginPath(); ctx.arc(pt.x,pt.y,pt.size,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  // cahaya pemain
  if(player&&state!=="menu"){
    const g=ctx.createRadialGradient(player.x,player.y-30,20,player.x,player.y-30,190);
    g.addColorStop(0,"rgba(255,236,190,.14)"); g.addColorStop(1,"rgba(255,236,190,0)");
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(player.x,player.y-30,190,0,Math.PI*2); ctx.fill();
  }
  if(flashT>0){ ctx.fillStyle=`rgba(255,244,200,${flashT*1.5})`; ctx.fillRect(0,0,W,H); }
  if(player&&state==="playing"&&player.hp<player.maxHp*.3&&!player.dead){
    const g=ctx.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.66);
    g.addColorStop(0,"rgba(180,0,20,0)");
    g.addColorStop(1,`rgba(180,0,20,${.34+.16*Math.sin(timeGlobal*6)})`);
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  }
  if(vignetteCanvas) ctx.drawImage(vignetteCanvas,0,0,W,H);
  // damage number
  ctx.textAlign="center";
  for(const f of floaters){
    ctx.save();
    ctx.globalAlpha=clamp(f.life/.85,0,1);
    ctx.font=`bold ${f.size}px Georgia`;
    ctx.fillStyle="#160a30"; ctx.fillText(f.text,f.x+1.6,f.y+1.6);
    ctx.fillStyle=f.color; ctx.fillText(f.text,f.x,f.y);
    ctx.restore();
  }
}

/* ---------------- Loop & resize ---------------- */
let dprScale=1, lastT=performance.now();
function resize(){
  const r=frame.getBoundingClientRect();
  const newH=Math.round(clamp(540*r.height/Math.max(1,r.width),900,1260));
  if(Math.abs(newH-H)>4){
    H=newH; ARENA.y1=H-104;
    if(torches.length===4){ torches[2].y=ARENA.y1-66; torches[3].y=ARENA.y1-66; }
    if(floorCanvas){ renderFloor(); makeVignette(); }
    if(state==="menu"&&player) player.y=Math.round(H*.355);
  }
  dprScale=clamp(Math.min(devicePixelRatio||1,2)*r.width/W,.5,2.6);
  canvas.width=Math.round(W*dprScale);
  canvas.height=Math.round(H*dprScale);
}
addEventListener("resize",resize);
function loop(now){
  requestAnimationFrame(loop);
  let dt=Math.min(.05,(now-lastT)/1000); lastT=now;
  if(hitstop>0){ hitstop-=dt; dt*=.06; }
  if(slowmoT>0){ slowmoT-=dt; dt*=slowmo; if(slowmoT<=0) slowmo=1; }
  update(dt);
  render();
}

/* ---------------- Init ---------------- */
zone=ZONES[0]; chamber=1;
props=[{x:110,y:330,r:26},{x:430,y:330,r:26},{x:110,y:600,r:26},{x:430,y:600,r:26}];
torches=[{x:66,y:230,ph:1},{x:474,y:230,ph:3},{x:66,y:790,ph:5},{x:474,y:790,ph:7}];
player=newPlayer(selectedWeapon); player.x=W/2; player.y=Math.round(H*.355);
player.scarf.forEach(s=>{s.x=player.x;s.y=player.y+16;});
renderFloor(); makeVignette(); renderMenu(); resize();
requestAnimationFrame(loop);

/* Hook tes */
window.GEBUKARA={
  get state(){return state;}, get player(){return player;}, get run(){return run;},
  get enemies(){return enemies;}, get chamber(){return chamber;},
  get chamberState(){return chamberState;}, get doors(){return doors;},
  start:startRun,
  selectWeapon(id){selectedWeapon=id;renderMenu();},
  attack:tryAttack, special:trySpecial, cast:tryCast, dash:tryDash, call:tryCall,
  clearChamber(){ enemies.forEach(e=>{e.spawnT=0;e.hp=1;damageEnemy(e,99999,{noProc:true});}); spawnQueue=[]; },
  gotoChamber(n){ if(state==="menu") startRun(); state="playing";
    $("menu").classList.add("hidden");$("end").classList.add("hidden");
    $("hud").classList.remove("hidden");$("controls").classList.remove("hidden");
    startChamber(n); },
  fillCall(){ player.call=100; updateHUD(); },
  hurt(n){ player.iframes=0; hurtPlayer(n,player.x+60,player.y); },
  giveGold(n){ run.gold+=n; updateHUD(); },
  meta:()=>meta,
};
