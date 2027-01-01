'use strict';
/* ============================================================
   Pixel MYTHOS — web version (procedural, original code & art)
   Based on the Pixel MYTHOS profile by Higa Brew.
   Single-player action RPG: endless procedural world, 7 sin
   kingdoms, truth tablets, boss fights. No external assets.
   ============================================================ */
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const dist2=(x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1;return dx*dx+dy*dy};
const dist=(x1,y1,x2,y2)=>Math.hypot(x2-x1,y2-y1);
const TAU=Math.PI*2;
function hash2(x,y){let h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967295}
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* value noise, smooth */
function vnoise(x,y){
  const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
  const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  return lerp(lerp(hash2(xi,yi),hash2(xi+1,yi),u),lerp(hash2(xi,yi+1),hash2(xi+1,yi+1),u),v);
}
function fbm(x,y){return vnoise(x,y)*.55+vnoise(x*2.13+7.3,y*2.13+3.1)*.3+vnoise(x*4.7+13.7,y*4.7+9.2)*.15}
const pick=(arr,r)=>arr[Math.floor(r()*arr.length)];

/* ---------------- i18n ---------------- */
const L={
id:{continue:'Lanjut',newgame:'Mulai Baru',create:'Ruang Cipta',settings:'Pengaturan',howto:'Cara Main',
 tagline:'“Setiap dosa punya asal mula.”',kicker:'ACTION RPG · OPEN WORLD',
 atk:'SERANG',skill:'JURUS',act:'AKSI',whistle:'Siul',potion:'Ramuan',
 back:'Kembali',close:'Tutup',resume:'Lanjut Main',savequit:'Simpan & Menu',
 confirmNew:'Mulai baru akan menghapus progres lama. Yakin?',yes:'Ya, mulai baru',cancel:'Batal',
 noSave:'Belum ada simpanan',progress:n=>`👑 ${n}/7 penguasa dosa dikalahkan`,
 objVillage:'Bicara dengan Kepala Desa Laras di desa awal',
 objTablet:(k,n)=>`Selidiki 2 catatan di ${k} (${n}/2 terbaca)`,
 objTruth:k=>`Tentukan kebenaran di altar ${k}, lalu hadapi penguasanya`,
 objBoss:b=>`Kalahkan ${b}!`,
 objFinal:'Pergi ke Altar Asal Mula di utara desa — Nafsu menunggumu',
 objFree:'Dunia bebas: jelajahi, memancing, lengkapi 18 buku lore',
 meters:m=>`${m} m`,here:'di sini',
 talk:'Bicara',read:'Baca',fish:'Memancing',enter:'Masuk arena',altar:'Altar Kebenaran',book:'Baca buku',shrine:'Altar Asal Mula',
 styleTitle:'⚔️ Gaya Bertarung',kingTitle:'👑 Tujuh Kerajaan Dosa',pauseTitle:'⏸️ Jeda',
 setTitle:'⚙️ Pengaturan',helpTitle:'📖 Cara Main',createTitle:'🎨 Ruang Cipta',
 graphics:'Mutu Gambar',low:'Rendah',med:'Sedang',high:'Tinggi',
 language:'Bahasa',sound:'Suara',on:'Nyala',off:'Mati',touchSize:'Ukuran Tombol Sentuh',
 small:'Kecil',normal:'Normal',large:'Besar',
 defeated:'Dikalahkan',shielded:'Perisai utuh',truthKnown:'Kebenaran terungkap',unexplored:'Belum diselidiki',
 mountTitle:'🐺 Tunggangan',mountLocked:n=>`Terkunci — kalahkan ${n} penguasa`,mountReady:'Siap dipanggil (siulan)',
 statsTitle:'📊 Statistik',loreTitle:'📚 Buku Lore',
 deathTitle:'Kau Tumbang…',deathText:'Dosa-dosa lama berbisik. Tapi asal mula belum selesai. Bangkit di desa?',
 revive:'Bangkit di Desa',
 endingTitle:'🌅 Asal Mula Terungkap',
 fishWait:'Tunggu… tekan Tarik saat penanda di zona hijau!',
 fishGot:(n,g)=>`Dapat ${n}! +${g} emas`,fishMiss:'Ikan lepas…',
 levelUp:l=>`Naik level ${l}!`,bossDown:b=>`${b} tumbang!`,truthRight:'Kebenaran menembus perisai penguasa!',
 truthWrong:'Catatan itu dusta… perisai penguasa tetap utuh. Pertarungan akan lebih berat.',
 mountUnlock:m=>`Tunggangan baru: ${m}! Tekan siulan untuk memanggil.`,
 saved:'Tersimpan otomatis',potionUsed:'Ramuan diminum',noPotion:'Ramuan habis!',
 ultReady:'ULTIMATE SIAP!',needUlt:'Gauge ultimate belum penuh',
 readBoth:'Baca kedua catatan dulu sebelum menentukan kebenaran.',
 chooseTruth:'Catatan mana yang benar?',tabletA:'Catatan Pertama',tabletB:'Catatan Kedua',
 day:'Siang',night:'Malam',rain:'Hujan',storm:'Badai',clear:'Cerah',
 styleEquipped:s=>`Gaya: ${s}`,bookFound:(a,b)=>`Buku lore ${a}/${b}`,
 hpFull:'HP sudah penuh',cannotMount:'Tidak bisa naik tunggangan saat bertarung boss',
 finalLocked:'Kalahkan ketujuh penguasa dulu.'},
en:{continue:'Continue',newgame:'New Game',create:'Creation Room',settings:'Settings',howto:'How to Play',
 tagline:'“Every sin has an origin.”',kicker:'ACTION RPG · OPEN WORLD',
 atk:'ATTACK',skill:'SKILL',act:'ACT',whistle:'Whistle',potion:'Potion',
 back:'Back',close:'Close',resume:'Resume',savequit:'Save & Menu',
 confirmNew:'Starting over deletes your old progress. Sure?',yes:'Yes, start over',cancel:'Cancel',
 noSave:'No save yet',progress:n=>`👑 ${n}/7 sin lords defeated`,
 objVillage:'Talk to Elder Laras in the starting village',
 objTablet:(k,n)=>`Investigate 2 records in ${k} (${n}/2 read)`,
 objTruth:k=>`Decide the truth at the altar of ${k}, then face its lord`,
 objBoss:b=>`Defeat ${b}!`,
 objFinal:'Go to the Origin Altar north of the village — Lust awaits',
 objFree:'Free roam: explore, fish, complete 18 lore books',
 meters:m=>`${m} m`,here:'here',
 talk:'Talk',read:'Read',fish:'Fish',enter:'Enter arena',altar:'Altar of Truth',book:'Read book',shrine:'Origin Altar',
 styleTitle:'⚔️ Fighting Styles',kingTitle:'👑 Seven Sin Kingdoms',pauseTitle:'⏸️ Paused',
 setTitle:'⚙️ Settings',helpTitle:'📖 How to Play',createTitle:'🎨 Creation Room',
 graphics:'Graphics Quality',low:'Low',med:'Medium',high:'High',
 language:'Language',sound:'Sound',on:'On',off:'Off',touchSize:'Touch Button Size',
 small:'Small',normal:'Normal',large:'Large',
 defeated:'Defeated',shielded:'Shield intact',truthKnown:'Truth revealed',unexplored:'Unexplored',
 mountTitle:'🐺 Mounts',mountLocked:n=>`Locked — defeat ${n} lords`,mountReady:'Ready (whistle)',
 statsTitle:'📊 Statistics',loreTitle:'📚 Lore Books',
 deathTitle:'You Have Fallen…',deathText:'Old sins whisper. But the origin is not finished. Rise in the village?',
 revive:'Rise in the Village',
 endingTitle:'🌅 The Origin Revealed',
 fishWait:'Wait… press Reel when the marker is in the green zone!',
 fishGot:(n,g)=>`Caught ${n}! +${g} gold`,fishMiss:'It got away…',
 levelUp:l=>`Level up! Lv ${l}`,bossDown:b=>`${b} has fallen!`,truthRight:'The truth pierces the lord’s shield!',
 truthWrong:'That record was a lie… the shield holds. The fight will be harder.',
 mountUnlock:m=>`New mount: ${m}! Whistle to call it.`,
 saved:'Autosaved',potionUsed:'Potion used',noPotion:'No potions left!',
 ultReady:'ULTIMATE READY!',needUlt:'Ultimate gauge not full yet',
 readBoth:'Read both records before deciding the truth.',
 chooseTruth:'Which record is true?',tabletA:'First Record',tabletB:'Second Record',
 day:'Day',night:'Night',rain:'Rain',storm:'Storm',clear:'Clear',
 styleEquipped:s=>`Style: ${s}`,bookFound:(a,b)=>`Lore books ${a}/${b}`,
 hpFull:'HP already full',cannotMount:'Cannot mount during a boss fight',
 finalLocked:'Defeat all seven lords first.'}
};
let lang='id';
const t=k=>L[lang][k];

/* ---------------- world data ---------------- */
const TILE=32;
/* 11 biomes: ground palette [base, alt, detail], prop set, enemy pool */
const BIOMES=[
 {id:'meadow', idn:'Padang Rumput', en:'Meadow', g:['#5da24e','#549647','#79c267'], water:'#2e6fb7', props:['tree','tree','flower','rock','bush']},
 {id:'forest', idn:'Hutan Kuno', en:'Ancient Forest', g:['#3c7a3e','#356e37','#4c9150'], water:'#27639f', props:['pine','tree','tree','mushroom','rock']},
 {id:'sakura', idn:'Taman Sakura', en:'Sakura Garden', g:['#7fae5c','#74a252','#a8c97e'], water:'#3d84c4', props:['sakura','sakura','flower','lamp','rock']},
 {id:'desert', idn:'Gurun Pasir', en:'Desert', g:['#dcb96e','#d2ae5e','#eed28d'], water:'#2e8fb7', props:['cactus','rock','bone','cactus','drybush']},
 {id:'tundra', idn:'Tundra Salju', en:'Snow Tundra', g:['#dfe9f2','#d2dfea','#ffffff'], water:'#7db8dd', props:['pine','ice','rock','pine','snowman']},
 {id:'crystal',idn:'Lembah Kristal',en:'Crystal Valley',g:['#5a5f8e','#51567f','#7a80b5'], water:'#4a5fc9', props:['crystal','crystal','rock','mushroom','lamp']},
 {id:'swamp',  idn:'Rawa Kabut', en:'Mist Swamp', g:['#4d6b46','#435f3d','#62855a'], water:'#2f5d50', props:['deadtree','mushroom','bush','rock','lamp']},
 {id:'coast',  idn:'Pesisir & Pelabuhan',en:'Coast & Harbor',g:['#e3cd8f','#d9c07e','#f2e0aa'], water:'#1f7fa8', props:['palm','palm','rock','crate','lamp']},
 {id:'volcano',idn:'Tanah Vulkanik',en:'Volcanic Land',g:['#4a3a3c','#403133','#5d4a4a'], water:'#c94f1e', props:['obsidian','rock','deadtree','crystal','bone']},
 {id:'bamboo', idn:'Hutan Bambu', en:'Bamboo Grove', g:['#69a854','#5e9a4b','#8cc474'], water:'#2e7fb7', props:['bamboo','bamboo','bamboo','rock','lamp']},
 {id:'ruins',  idn:'Reruntuhan Kastel',en:'Castle Ruins',g:['#8a8d7a','#7d806c','#a3a68f'], water:'#3a6d9e', props:['pillar','ruin','pillar','deadtree','rock']},
];
/* 7 kingdoms: angle (rad), distance from village, theme color, truth = which tablet (0/1) is true */
const KINGDOMS=[
 {sin:'Kesombongan',sinEn:'Pride',boss:'Raja Hampa',bossEn:'The Hollow King',place:'Negeri Puncak Arka',placeEn:'Arka Peak Realm',
  ang:-1.35,dist:1250,color:'#c9a227',accent:'#f5e6b8',mech:'clone',truth:1,biome:10,
  tabA:{title:'Catatan Istana Arka',text:'“Raja Hampa merebut takhta dari langit itu sendiri. Tak ada yang berani menatapnya, sebab wajahnya adalah wajah dewa.” — Segel emas istana, tanpa tanggal.'},
  tabB:{title:'Catatan Penjaga Tangga',text:'“Raja kami dulu penjaga tangga istana. Ia menaiki 1.000 anak tangga tiap hari, lalu suatu malam ia menolak turun. Mahkota itu kosong sejak awal — ia yang mengisinya dengan kesombongan.” — Ditulis tangan, bertanggal hari kejatuhan.'},
  hint:'Perhatikan: catatan mana yang punya tanggal dan saksi mata?'},
 {sin:'Keserakahan',sinEn:'Greed',boss:'Saudagar Emas',bossEn:'The Golden Merchant',place:'Bandar Timbang Emas',placeEn:'Goldscale Port',
  ang:-0.45,dist:1650,color:'#e8a33d',accent:'#ffe9b0',mech:'coins',truth:0,biome:7,
  tabA:{title:'Buku Kas Bandar',text:'“Saudagar Emas menimbang segalanya, bahkan bayangannya sendiri. Utang bandar lunas hari ia berhenti memberi — bukan hari ia mulai mengambil.” — Buku kas resmi, angka-angkanya cocok dengan gudang kosong.'},
  tabB:{title:'Pamflet Pasar',text:'“Saudagar Emas adalah dermawan terbesar! Emasnya mengalir ke semua orang!” — Pamflet dicetak dengan tinta emas, dibayar lunas oleh sang Saudagar sendiri.'},
  hint:'Siapa yang membayar pamflet itu?'},
 {sin:'Iri Hati',sinEn:'Envy',boss:'Penyihir Cermin',bossEn:'The Mirror Witch',place:'Negeri Kaca Wening',placeEn:'Wening Glass Realm',
  ang:0.5,dist:2050,color:'#7ab8d9',accent:'#dff3ff',mech:'reflect',truth:1,biome:5,
  tabA:{title:'Cermin Istana',text:'“Penyihir Cermin adalah yang tercantik di negeri ini. Semua cermin sepakat.” — Terukir di bingkai cermin yang dibuat oleh sang Penyihir.'},
  tabB:{title:'Surat Adiknya',text:'“Kakakku dulu melukis wajah orang lain dengan gembira. Sejak ia membuat cermin yang hanya memantulkan kekurangan, ia tak pernah lagi melukis. Iri hatinya bukan pada wajah — tapi pada ketenangan orang lain.” — Surat pribadi, tak pernah terkirim.'},
  hint:'Cermin buatan siapa yang memuji pembuatnya?'},
 {sin:'Amarah',sinEn:'Wrath',boss:'Jenderal Darah',bossEn:'The Blood General',place:'Benteng Lonceng Merah',placeEn:'Red Bell Fortress',
  ang:1.45,dist:2450,color:'#c62f3b',accent:'#ffb3ab',mech:'rage',truth:0,biome:8,
  tabA:{title:'Laporan Medis Benteng',text:'“Jenderal Darah tidak pernah kalah perang. Ia kalah oleh lonceng: setiap dentang mengingatkannya pada prajurit yang tak pulang. Amarahnya adalah duka yang tak diizinkan menangis.” — Laporan tabib benteng, ditandatangani tiga saksi.'},
  tabB:{title:'Pidato Jenderal',text:'“AKU ADALAH PERANG ITU SENDIRI! TAK ADA DUKA, HANYA MUSUH!” — Pidato yang ia teriakkan tiap fajar, makin keras tiap tahun.'},
  hint:'Teriakan paling keras biasanya menyembunyikan apa?'},
 {sin:'Kemalasan',sinEn:'Sloth',boss:'Peramal Tidur',bossEn:'The Sleeping Oracle',place:'Kota Jam Tidur',placeEn:'Sleeping Clock City',
  ang:2.35,dist:2850,color:'#8a7bd9',accent:'#e2dcff',mech:'sleep',truth:1,biome:1,
  tabA:{title:'Ramalan Resmi Kota',text:'“Peramal Tidur melihat masa depan dalam mimpi dan kota ini makmur karenanya. Jangan bangunkan dia.” — Diumumkan dewan kota yang sudah 40 tahun tidak rapat.'},
  tabB:{title:'Catatan Pembuat Jam',text:'“Dulu Peramal memperingatkan badai dan menyelamatkan kota. Lalu ia melihat satu masa depan yang terlalu menyakitkan, dan memilih tidur selamanya. Jam-jam kota berhenti bukan karena rusak — karena tak ada yang berani membangunkannya.” — Diukir di belakang jam menara.'},
  hint:'Dewan yang tak pernah rapat membela siapa?'},
 {sin:'Kerakusan',sinEn:'Gluttony',boss:'Sang Pelahap',bossEn:'The Devourer',place:'Teluk Tanpa Dasar',placeEn:'Bottomless Bay',
  ang:3.3,dist:3250,color:'#4d9e6b',accent:'#c8f0d4',mech:'devour',truth:0,biome:6,
  tabA:{title:'Jurnal Nelayan Tua',text:'“Sang Pelahap dulu koki kapal yang memberi makan semua orang. Suatu malam ia memasak untuk dirinya sendiri dan tak bisa berhenti. Yang ia telan bukan makanan — tapi rasa cukup.” — Jurnal basah, halaman terakhir robek.'},
  tabB:{title:'Menu Restoran Teluk',text:'“SANG PELAHAP: Makan sepuasnya, bayar seikhlasnya, pulang sekenyangnya!” — Menu restoran yang pemiliknya hilang tahun lalu.'},
  hint:'Ke mana perginya pemilik restoran itu?'},
 {sin:'Hawa Nafsu',sinEn:'Lust',boss:'Penggoda Merah',bossEn:'The Red Tempter',place:'Taman Seribu Janji',placeEn:'Garden of a Thousand Promises',
  ang:-2.35,dist:3650,color:'#e8547a',accent:'#ffd3e0',mech:'charm',truth:1,biome:2,
  tabA:{title:'Seribu Janji Taman',text:'“Di taman ini semua janji ditepati. Penggoda Merah mencintai semua orang, dan semua orang bahagia.” — Terukir di gerbang, hurufnya diganti tiap musim.'},
  tabB:{title:'Janji Pertama',text:'“Ia hanya pernah berjanji sekali: pada seseorang yang pergi. Seribu janji sesudahnya adalah cara ia tidak menepati yang pertama. Nafsu bukan ingin memiliki semua orang — tapi takut ditinggal satu orang.” — Ditulis di bawah bangku taman, dengan nama yang dihapus.'},
  hint:'Huruf yang diganti tiap musim menyembunyikan apa?'},
];
KINGDOMS.forEach(k=>{k.x=Math.cos(k.ang)*k.dist;k.y=Math.sin(k.ang)*k.dist});
const FINAL={boss:'Nafsu, Asal Mula',bossEn:'Lust, the Origin',x:0,y:-620,color:'#e8547a'};

/* 7 fighting styles */
const STYLES=[
 {id:'light',icon:'🗡️',name:'Pedang Ringan',nameEn:'Light Blade',dmg:14,range:74,arc:1.9,cd:.30,spd:1.0,proj:0,
  desc:'Combo cepat, seimbang.',descEn:'Fast combos, balanced.',skill:'Tebasan Berputar',skillEn:'Whirl Slash',ult:'Seribu Sayatan',ultEn:'Thousand Cuts',color:'#ffd782'},
 {id:'heavy',icon:'🪓',name:'Pedang Berat',nameEn:'Greatsword',dmg:30,range:84,arc:2.2,cd:.62,spd:.88,proj:0,
  desc:'Lambat, damage besar, knockback.',descEn:'Slow, huge damage, knockback.',skill:'Hantaman Bumi',skillEn:'Earth Slam',ult:'Penghakiman',ultEn:'Judgment',color:'#ff9d5c'},
 {id:'spear',icon:'🔱',name:'Tombak',nameEn:'Spear',dmg:18,range:104,arc:.85,cd:.42,spd:.97,proj:0,
  desc:'Jangkauan panjang, tusukan lurus.',descEn:'Long reach, straight thrusts.',skill:'Hujan Tombak',skillEn:'Spear Rain',ult:'Naga Menusuk',ultEn:'Dragon Pierce',color:'#7ed957'},
 {id:'dagger',icon:'🔪',name:'Belati Bayangan',nameEn:'Shadow Daggers',dmg:10,range:60,arc:1.6,cd:.20,spd:1.12,proj:0,crit:.3,
  desc:'Sangat cepat, peluang kritis tinggi.',descEn:'Very fast, high crit chance.',skill:'Bayangan Menari',skillEn:'Shadow Dance',ult:'Eksekusi Senyap',ultEn:'Silent Execution',color:'#b49aff'},
 {id:'bow',icon:'🏹',name:'Busur',nameEn:'Bow',dmg:16,range:420,arc:0,cd:.48,spd:.95,proj:560,
  desc:'Serangan jarak jauh.',descEn:'Ranged attacks.',skill:'Panah Beruntun',skillEn:'Arrow Volley',ult:'Hujan Bintang',ultEn:'Star Rain',color:'#7ab8ff'},
 {id:'staff',icon:'🔮',name:'Tongkat Sihir',nameEn:'Magic Staff',dmg:20,range:380,arc:0,cd:.55,spd:.93,proj:430,splash:70,
  desc:'Bola sihir meledak area.',descEn:'Explosive magic orbs.',skill:'Nova Api',skillEn:'Fire Nova',ult:'Meteor Dosa',ultEn:'Sin Meteor',color:'#ff7ab8'},
 {id:'fist',icon:'👊',name:'Tangan Kosong',nameEn:'Bare Fists',dmg:12,range:56,arc:1.7,cd:.24,spd:1.08,proj:0,leech:.06,
  desc:'Pukulan cepat, menyerap HP.',descEn:'Fast punches, lifesteal.',skill:'Pukulan Gelombang',skillEn:'Wave Fist',ult:'Seratus Pukulan',ultEn:'Hundred Fists',color:'#ffe9b0'},
];
/* 14 enemy types, behavior-driven */
const ENEMIES=[
 {id:'slime',name:'Slime Liar',hp:34,dmg:7,spd:52,r:15,color:'#6fce62',dark:'#3f8a38',beh:'hop',xp:12,gold:6,biomes:[0,1,9,2]},
 {id:'wolf',name:'Serigala Rimba',hp:44,dmg:10,spd:118,r:15,color:'#8a8f9e',dark:'#565b6b',beh:'chase',xp:18,gold:8,biomes:[1,4,9,0]},
 {id:'boar',name:'Babi Hutan',hp:58,dmg:12,spd:70,r:17,color:'#9e6b4a',dark:'#6b4530',beh:'charge',xp:20,gold:10,biomes:[0,1,9,6]},
 {id:'skeleton',name:'Tengkorak Bangkit',hp:48,dmg:12,spd:66,r:15,color:'#e8e2d0',dark:'#a89f88',beh:'chase',xp:24,gold:14,biomes:[10,8,6,3]},
 {id:'spitter',name:'Kodok Racun',hp:38,dmg:9,spd:44,r:15,color:'#5da24e',dark:'#38662f',beh:'spit',xp:22,gold:12,biomes:[6,7,1]},
 {id:'scorpion',name:'Kalajengking Gurun',hp:52,dmg:14,spd:84,r:16,color:'#d9a441',dark:'#9e7226',beh:'strafe',xp:26,gold:16,biomes:[3,8]},
 {id:'bat',name:'Kelelawar Gua',hp:28,dmg:8,spd:132,r:12,color:'#6b5a8e',dark:'#453a5e',beh:'fly',xp:16,gold:9,biomes:[5,10,6]},
 {id:'golem',name:'Golem Batu',hp:150,dmg:20,spd:36,r:24,color:'#8d929e',dark:'#5c6069',beh:'tank',xp:46,gold:34,biomes:[5,10,4,8]},
 {id:'foxfire',name:'Rubah Api',hp:42,dmg:13,spd:126,r:14,color:'#f08a3c',dark:'#b35a1e',beh:'dash',xp:28,gold:18,biomes:[2,8,0]},
 {id:'crab',name:'Kepiting Baja',hp:84,dmg:13,spd:52,r:19,color:'#d96a5c',dark:'#9e4238',beh:'strafe',xp:30,gold:22,biomes:[7,6]},
 {id:'wraith',name:'Arwah Kabut',hp:56,dmg:16,spd:78,r:15,color:'#b8c9e8',dark:'#7488ad',beh:'phase',xp:36,gold:26,biomes:[6,5,10,4]},
 {id:'yetiling',name:'Anak Yeti',hp:96,dmg:17,spd:58,r:21,color:'#eef4fa',dark:'#a9bfd4',beh:'charge',xp:40,gold:28,biomes:[4]},
 {id:'mimic',name:'Peti Mimik',hp:70,dmg:18,spd:88,r:16,color:'#a86b3c',dark:'#6e4525',beh:'ambush',xp:44,gold:60,biomes:[10,3,5,7]},
 {id:'cultist',name:'Pemuja Dosa',hp:62,dmg:15,spd:72,r:15,color:'#5e3a6e',dark:'#3c2547',beh:'spit',xp:42,gold:38,biomes:[2,8,5,10]},
];
const FISH=[
 {name:'Ikan Kecil',nameEn:'Small Fish',gold:4,w:40},{name:'Ikan Sungai',nameEn:'River Fish',gold:9,w:30},
 {name:'Ikan Emas',nameEn:'Goldfish',gold:26,w:12},{name:'Belut Listrik',nameEn:'Electric Eel',gold:34,w:8},
 {name:'Koi Sakura',nameEn:'Sakura Koi',gold:48,w:6},{name:'Ikan Purba',nameEn:'Ancient Fish',gold:120,w:2},
 {name:'Bintang Laut',nameEn:'Starfish',gold:18,w:10},{name:'Gurita Kecil',nameEn:'Baby Octopus',gold:22,w:9},
];
const MOUNTS=[
 {id:'wolf',icon:'🐺',name:'Serigala Bayangan',nameEn:'Shadow Wolf',need:1,spd:1.55,fly:false,color:'#4a4a5e',desc:'Cepat di darat, setia mengikuti siulan.',descEn:'Fast on land, loyal to your whistle.'},
 {id:'griffin',icon:'🦅',name:'Griffin',nameEn:'Griffin',need:3,spd:1.8,fly:true,color:'#d9a441',desc:'Terbang melewati air dan rintangan.',descEn:'Flies over water and obstacles.'},
 {id:'dragon',icon:'🐉',name:'Naga Langit',nameEn:'Sky Dragon',need:5,spd:2.15,fly:true,color:'#3f9e8e',desc:'Tercepat. Napasnya menghangatkan punggungmu.',descEn:'The fastest. Its breath warms your back.'},
 {id:'stag',icon:'🦌',name:'Rusa Bintang',nameEn:'Star Stag',need:99,spd:1.6,fly:false,color:'#b8c9e8',desc:'Belum bisa didapat di versi web ini.',descEn:'Not obtainable in this web version yet.'},
 {id:'turtle',icon:'🐢',name:'Kura Raksasa',nameEn:'Giant Turtle',need:99,spd:1.2,fly:false,color:'#5da24e',desc:'Belum bisa didapat di versi web ini.',descEn:'Not obtainable in this web version yet.'},
 {id:'phoenix',icon:'🔥',name:'Phoenix',nameEn:'Phoenix',need:99,spd:2.0,fly:true,color:'#f08a3c',desc:'Belum bisa didapat di versi web ini.',descEn:'Not obtainable in this web version yet.'},
 {id:'unicorn',icon:'🦄',name:'Unicorn',nameEn:'Unicorn',need:99,spd:1.7,fly:false,color:'#f2e6f5',desc:'Belum bisa didapat di versi web ini.',descEn:'Not obtainable in this web version yet.'},
 {id:'bear',icon:'🐻',name:'Beruang Kabut',nameEn:'Mist Bear',need:99,spd:1.45,fly:false,color:'#8a8f9e',desc:'Belum bisa didapat di versi web ini.',descEn:'Not obtainable in this web version yet.'},
 {id:'whale',icon:'🐋',name:'Paus Langit',nameEn:'Sky Whale',need:99,spd:1.9,fly:true,color:'#7ab8d9',desc:'Belum bisa didapat di versi web ini.',descEn:'Not obtainable in this web version yet.'},
 {id:'fox',icon:'🦊',name:'Rubah Sembilan Ekor',nameEn:'Nine-Tailed Fox',need:99,spd:1.85,fly:false,color:'#f5e6c4',desc:'Belum bisa didapat di versi web ini.',descEn:'Not obtainable in this web version yet.'},
 {id:'kraken',icon:'🦑',name:'Kraken Kecil',nameEn:'Young Kraken',need:99,spd:1.5,fly:false,color:'#8a5aa8',desc:'Belum bisa didapat di versi web ini.',descEn:'Not obtainable in this web version yet.'},
];
const NPCS=[
 {name:'Kepala Desa Laras',nameEn:'Elder Laras',x:60,y:40,color:'#7a4a8e',hair:'#e8e2d0',
  lines:['Tujuh kerajaan, tujuh penguasa, tujuh dusta yang menjaga mereka.','Di tiap kerajaan ada dua catatan yang bertentangan. Baca keduanya, tentukan mana yang benar — kebenaran menembus perisai penguasa.','Salah pilih bukan akhir: kau tetap bisa menang, hanya lebih berat. Mulailah dari Negeri Puncak Arka di barat laut.'],
  linesEn:['Seven kingdoms, seven lords, seven lies guarding them.','Each kingdom holds two conflicting records. Read both, decide which is true — truth pierces a lord’s shield.','A wrong choice is not the end: you can still win, only harder. Start with Arka Peak in the northwest.']},
 {name:'Bima si Pandai Besi',nameEn:'Bima the Smith',x:-90,y:70,color:'#8e5a3a',hair:'#2e2e2e',
  lines:['Ganti gaya bertarungmu di tombol ⚔️. Tiap gaya punya jurus dan ultimate sendiri.','Dash membuatmu kebal sesaat. Soulslike sejati: sabar, lalu hukum.','Ramuan: tombol 🧪. Jangan pelit, jangan boros.'],
  linesEn:['Swap fighting styles with the ⚔️ button. Each has its own skill and ultimate.','Dashing makes you briefly invincible. True soulslike: be patient, then punish.','Potions: the 🧪 button. Neither stingy nor wasteful.']},
 {name:'Sari si Nelayan',nameEn:'Sari the Fisher',x:150,y:150,color:'#3a7a8e',hair:'#5e3a1e',
  lines:['Di tepi air, tekan AKSI untuk memancing. Ikan purba harganya gila.','Kalahkan penguasa, dan tunggangan mitos akan menjawab siulanmu.','Hujan membuat jalan berkilau. Indah, tapi licin buat musuh juga.'],
  linesEn:['At the water’s edge, press ACT to fish. Ancient fish sell for a fortune.','Defeat lords, and mythic mounts will answer your whistle.','Rain makes paths glisten. Pretty — and slippery for enemies too.']},
 {name:'Tua Raka',nameEn:'Old Raka',x:-40,y:-80,color:'#5e6b4a',hair:'#c9c9c9',
  lines:['18 buku lore tersebar di dunia. Baca semuanya, dan kau akan tahu siapa yang menulis dosa pertama.','Makhluk purba kadang melintas jauh di sana. Hormati, atau tantang — pilihanmu.','Nafsu selalu terakhir. Selalu.'],
  linesEn:['18 lore books lie scattered across the world. Read them all, and you will know who wrote the first sin.','Ancient creatures sometimes pass in the far distance. Honor them, or challenge them — your choice.','Lust is always last. Always.']},
];
const LORE=[
 ['Dosa Pertama','Sebelum ada kerajaan, ada satu janji yang diingkari. Semua dosa lain hanyalah gema.'],
 ['Tangga Arka','1.000 anak tangga menuju takhta kosong. Penjaganya menghitungnya setiap hari, sampai ia berhenti menghitung dan mulai merasa berhak.'],
 ['Timbangan Emas','Di Bandar Timbang Emas, bayangan pun ditimbang. Yang ringan dibuang, yang berat dibeli.'],
 ['Cermin Wening','Cermin pertama Wening hanya memantulkan kekurangan. Pembuatnya menatapnya paling lama.'],
 ['Lonceng Merah','Lonceng benteng dibunyikan untuk yang gugur. Jenderal Darah melarangnya — lalu mendengarnya di kepalanya selamanya.'],
 ['Jam Tidur','Jam-jam Kota Jam Tidur berhenti pada jam yang sama: jam ketika Peramal memilih tidur.'],
 ['Teluk Tanpa Dasar','Nelayan berkata teluk itu tak berdasar. Yang benar: dasarnya penuh piring kosong.'],
 ['Seribu Janji','Taman itu punya seribu janji terukir, dan satu janji yang dihapus. Yang dihapus itulah yang asli.'],
 ['Siulan Pertama','Tunggangan mitos tidak ditaklukkan. Mereka menjawab siulan orang yang sudah mengalahkan dosanya sendiri.'],
 ['Hujan di Jalan Batu','Jalan basah memantulkan langit. Orang tua bilang: dosa yang diakui berkilau, yang disembunyi menggenang.'],
 ['Kraken Tua','Di perairan jauh, Kraken tua tidur. Ia bukan musuh. Ia pengingat bahwa dunia lebih tua dari dosa.'],
 ['Naga Langit','Naga tidak memilih penunggang terkuat, tapi yang paling jujur pada dirinya.'],
 ['Ruang Cipta','Di Ruang Cipta, rupa bisa diganti sesuka hati. Jiwa tidak. Itu sebabnya tempat itu aman.'],
 ['Tujuh Gaya','Pedang, tombak, busur, sihir, tangan kosong — semua gaya hanyalah cara berbeda berkata: aku tidak mundur.'],
 ['Buku yang Robek','Halaman terakhir jurnal nelayan robek. Mungkin Sang Pelahap memakannya. Mungkin nelayan itu sendiri.'],
 ['Nama yang Dihapus','Di bawah bangku taman, sebuah nama dihapus. Menghapus nama tidak menghapus janji.'],
 ['Dewa yang Diam','Tidak ada catatan tentang dewa yang menghukum tujuh kerajaan. Mungkin hukumannya adalah membiarkan mereka.'],
 ['Asal Mula','Setiap dosa punya asal mula. Dan asal mula, kalau dihadapi, bisa diakhiri.'],
];

/* ---------------- state & save ---------------- */
const SAVE_KEY='pixelmythos_save';
function defaultSave(){return{
  v:1,px:0,py:120,level:1,xp:0,gold:30,potions:3,fish:0,style:0,
  look:{skin:'#f0c8a0',hair:'#2e2e3e',hairStyle:0,outfit:'#3a5a8e',cape:'#7e2230'},
  kingdoms:KINGDOMS.map(()=>({readA:false,readB:false,truth:null,defeated:false})),
  finalDefeated:false,talkedElder:false,lore:[],mounts:[],mountSel:0,
  stats:{kills:0,deaths:0,fishCaught:0,playSec:0,bosses:0},
  settings:{gfx:'med',lang:'id',sound:true,touch:'normal'},
  dayT:.32,ended:false}}
let S=defaultSave();
function loadSave(){
  try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);
    if(k&&k.toLowerCase().startsWith('gebukara'))localStorage.removeItem(k)}}catch(e){}
  try{const raw=localStorage.getItem(SAVE_KEY);if(!raw)return false;
    const d=JSON.parse(raw);const base=defaultSave();
    S=Object.assign(base,d);S.look=Object.assign(base.look,d.look||{});
    S.settings=Object.assign(base.settings,d.settings||{});
    S.stats=Object.assign(base.stats,d.stats||{});
    if(!Array.isArray(S.kingdoms)||S.kingdoms.length!==7)S.kingdoms=base.kingdoms;
    lang=S.settings.lang||'id';return true}catch(e){return false}
}
let saveTimer=0;
function saveGame(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
function hasSave(){try{return !!localStorage.getItem(SAVE_KEY)}catch(e){return false}}

/* runtime (not saved) */
const G={mode:'menu',time:0,dayT:.32,weather:'clear',weatherT:40,lightning:0,
  cam:{x:0,y:0,shake:0},enemies:[],projs:[],parts:[],floats:[],pickups:[],
  boss:null,arena:null,combo:0,comboT:0,spawnT:0,ancient:null,ancientT:50,
  panel:null,paused:false,fishing:null,mounted:false,mountAnim:0,whistleCd:0};
const P={x:0,y:120,vx:0,vy:0,r:14,face:1,aim:Math.PI/2,hp:100,maxhp:100,st:100,ult:0,
  atkCd:0,skillCd:0,dashT:0,dashCd:0,iframe:0,hurtT:0,walkT:0,swing:0,swingDir:0,charmT:0,slowT:0,dead:false};
function playerStats(){const lv=S.level;return{maxhp:100+(lv-1)*16,dmgMul:1+(lv-1)*.09,spd:212}}
function syncPlayer(){const st=playerStats();P.maxhp=st.maxhp;P.hp=clamp(P.hp,1,P.maxhp)}

/* ---------------- audio (WebAudio synth) ---------------- */
const AU={ctx:null,master:null,ambientT:0,note:0,
 init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();
   this.master=this.ctx.createGain();this.master.gain.value=.5;this.master.connect(this.ctx.destination)}catch(e){}},
 tone(f,dur,type='sine',vol=.2,slide=0){if(!this.ctx||!S.settings.sound)return;
   const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;
   if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),c.currentTime+dur);
   g.gain.setValueAtTime(vol,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);
   o.connect(g);g.connect(this.master);o.start();o.stop(c.currentTime+dur)},
 noise(dur,vol=.15,freq=900){if(!this.ctx||!S.settings.sound)return;const c=this.ctx;
   const buf=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),d=buf.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
   const src=c.createBufferSource();src.buffer=buf;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;
   const g=c.createGain();g.gain.value=vol;src.connect(f);f.connect(g);g.connect(this.master);src.start()},
 sfx(name){if(!this.ctx||!S.settings.sound)return;const T=(f,d,ty,v,s)=>this.tone(f,d,ty,v,s);
   switch(name){
    case 'swing':this.noise(.12,.10,1800);break;
    case 'hit':T(160,.1,'square',.14,-70);this.noise(.08,.1,700);break;
    case 'crit':T(880,.16,'square',.16,500);break;
    case 'hurt':T(220,.18,'sawtooth',.16,-120);break;
    case 'dash':this.noise(.18,.09,2400);break;
    case 'skill':T(520,.25,'triangle',.2,420);break;
    case 'ult':T(392,.5,'triangle',.24,392);setTimeout(()=>T(784,.5,'triangle',.22,392),120);break;
    case 'coin':T(1320,.09,'square',.08);setTimeout(()=>T(1760,.14,'square',.08),70);break;
    case 'potion':T(440,.3,'sine',.18,330);break;
    case 'level':[523,659,784,1046].forEach((f,i)=>setTimeout(()=>T(f,.3,'triangle',.2),i*110));break;
    case 'boss':T(98,.9,'sawtooth',.26,-30);T(147,.9,'sawtooth',.18,-40);break;
    case 'truth':[659,880,1318].forEach((f,i)=>setTimeout(()=>T(f,.45,'sine',.2),i*140));break;
    case 'whistle':T(1568,.14,'sine',.16,300);setTimeout(()=>T(2093,.2,'sine',.16,-200),150);break;
    case 'fish':T(700,.15,'sine',.16,500);break;
    case 'thunder':this.noise(1.1,.3,240);break;
    case 'ui':T(660,.06,'triangle',.1);break;
    case 'die':T(330,.7,'triangle',.2,-220);break;
   }},
 ambient(dt,biomeIdx,night){if(!this.ctx||!S.settings.sound||G.mode==='menu')return;
   this.ambientT-=dt;if(this.ambientT>0)return;this.ambientT=2.6+Math.random()*1.6;
   const scales=[[262,294,330,392,440],[220,262,330,392],[294,349,440,523],[196,247,294,392]];
   const sc=scales[biomeIdx%scales.length];const f=sc[this.note%sc.length]*(night?.5:1);
   this.note+=(Math.random()<.5?1:2);this.tone(f,2.4,'triangle',.045);
   if(Math.random()<.4)this.tone(f*1.5,2.8,'sine',.028)}
};

/* ---------------- world generation ---------------- */
function biomeAt(x,y){
  /* village meadow */
  if(dist(x,y,0,0)<430)return 0;
  for(const k of KINGDOMS)if(dist(x,y,k.x,k.y)<430)return k.biome;
  const e=fbm(x*.00042+11.7,y*.00042+4.2);      /* elevation */
  const m=fbm(x*.00055+71.3,y*.00055+29.8);     /* moisture */
  const tmp=fbm(x*.0003+131.9,y*.0003+87.4);    /* temperature */
  if(e<.335)return 7;                            /* coast */
  if(tmp<.30)return 4;                           /* tundra */
  if(tmp>.72&&m<.45)return 3;                    /* desert */
  if(tmp>.68&&e>.62)return 8;                    /* volcano */
  if(e>.74)return 5;                             /* crystal */
  if(m>.72)return 6;                             /* swamp */
  if(m>.58&&tmp>.45)return 9;                    /* bamboo */
  if(hash2(Math.floor(x/900),Math.floor(y/900))>.86)return 10; /* ruins patches */
  if(m>.46)return 1;                             /* forest */
  if(hash2(Math.floor(x/700)+40,Math.floor(y/700))>.82)return 2; /* sakura patches */
  return 0;
}
function waterAt(x,y){
  if(dist(x,y,0,0)<430)return false;
  for(const k of KINGDOMS)if(dist(x,y,k.x,k.y)<400)return false;
  const e=fbm(x*.00042+11.7,y*.00042+4.2);
  if(e<.285)return true;
  /* rivers / lakes */
  const r=Math.abs(fbm(x*.0009+55.1,y*.0009+21.7)-.5);
  return r<.016&&e<.55;
}
const CHUNK=512,chunkCache=new Map();
function chunkKey(cx,cy){return cx+','+cy}
function genChunk(cx,cy){
  const key=chunkKey(cx,cy);let c=chunkCache.get(key);if(c)return c;
  const rng=mulberry((cx*73856093)^(cy*19349663)^0x9e3779b9);
  const objs=[];const n=26;
  for(let i=0;i<n;i++){
    const x=cx*CHUNK+rng()*CHUNK,y=cy*CHUNK+rng()*CHUNK;
    if(waterAt(x,y)){if(rng()<.16)objs.push({type:'reed',x,y,s:.8+rng()*.5,seed:rng()});continue}
    if(dist(x,y,0,0)<300)continue;
    let nearKing=false;for(const k of KINGDOMS)if(dist(x,y,k.x,k.y)<330)nearKing=true;
    if(nearKing&&rng()<.72)continue;
    const b=BIOMES[biomeAt(x,y)];
    const type=pick(b.props,rng);
    objs.push({type,x,y,s:.8+rng()*.7,seed:rng(),biome:biomeAt(x,y)});
  }
  c={objs};chunkCache.set(key,c);
  if(chunkCache.size>90){const first=chunkCache.keys().next().value;chunkCache.delete(first)}
  return c;
}
function propsNear(x,y,rad){
  const out=[];const c0x=Math.floor((x-rad)/CHUNK),c1x=Math.floor((x+rad)/CHUNK);
  const c0y=Math.floor((y-rad)/CHUNK),c1y=Math.floor((y+rad)/CHUNK);
  for(let cx=c0x;cx<=c1x;cx++)for(let cy=c0y;cy<=c1y;cy++){
    for(const o of genChunk(cx,cy).objs)if(Math.abs(o.x-x)<rad&&Math.abs(o.y-y)<rad)out.push(o)}
  return out;
}
/* fixed structures */
const HOUSES=[[-150,-30],[150,-60],[-170,130],[190,90],[-60,-170],[90,210],[-230,10],[240,-160]];
const TABLETS=[];KINGDOMS.forEach((k,i)=>{
  TABLETS.push({king:i,idx:0,x:k.x+Math.cos(k.ang+2.4)*300,y:k.y+Math.sin(k.ang+2.4)*300});
  TABLETS.push({king:i,idx:1,x:k.x+Math.cos(k.ang-2.4)*300,y:k.y+Math.sin(k.ang-2.4)*300});
});
const LORE_SPOTS=[];
{const rng=mulberry(424242);
 LORE_SPOTS.push({x:-120,y:-140},{x:230,y:190});
 KINGDOMS.forEach(k=>{LORE_SPOTS.push({x:k.x+Math.cos(k.ang+1.2)*380,y:k.y+Math.sin(k.ang+1.2)*380});
                      LORE_SPOTS.push({x:k.x+Math.cos(k.ang-1.2)*380,y:k.y+Math.sin(k.ang-1.2)*380})});
 LORE_SPOTS.push({x:900,y:900},{x:-1100,y:600});
}
const SOLID={tree:13,pine:12,sakura:13,palm:11,bamboo:9,deadtree:11,rock:15,crystal:13,cactus:11,
  pillar:14,ruin:20,obsidian:13,ice:14,bone:12,lamp:7,crate:13};
function collide(x,y,r){
  if(waterAt(x,y)&&!isFlying())return true;
  for(const h of HOUSES)if(dist(x,y,h[0],h[1])<r+44)return true;
  for(const k of KINGDOMS){
    if(dist(x,y,k.x-150,k.y-120)<r+40||dist(x,y,k.x+150,k.y-120)<r+40)return true;
  }
  for(const o of propsNear(x,y,90)){const sr=SOLID[o.type];if(sr&&dist(x,y,o.x,o.y)<r+sr*o.s)return true}
  return false;
}
function isFlying(){return G.mounted&&MOUNTS[S.mountSel]&&MOUNTS[S.mountSel].fly}
function moveEntity(e,dx,dy){
  if(!collide(e.x+dx,e.y,e.r))e.x+=dx;else if(e===P&&G.mounted&&!isFlying()){/* blocked */}
  if(!collide(e.x,e.y+dy,e.r))e.y+=dy;
}

/* ---------------- procedural pixel art ---------------- */
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=(n>>16)&255,g=(n>>8)&255,b=n&255;
  r=clamp(Math.round(r*f),0,255);g=clamp(Math.round(g*f),0,255);b=clamp(Math.round(b*f),0,255);
  return `rgb(${r},${g},${b})`}
function shadow(c,x,y,w){c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(x,y,w,w*.32,0,0,TAU);c.fill()}
/* humanoid: opts {skin,hair,hairStyle,outfit,cape,face,walk,scale,weapon,swing,hurt,fly} */
function drawHumanoid(c,x,y,U,o){
  const s=(o.scale||1)*U,face=o.face||1,walk=o.walk||0;
  const bob=Math.abs(Math.sin(walk))*2.2*s,lift=(o.fly?10+Math.sin(G.time*3)*2:0)*s;
  if(!o.noShadow)shadow(c,x,y+2*s,15*s);
  const gy=y-lift-bob;
  c.save();c.translate(x,gy);c.scale(face*s,s);
  const hurt=o.hurt>0;
  const skin=hurt?'#fff':o.skin,outfit=hurt?'#fff':o.outfit,hair=hurt?'#fff':o.hair;
  /* cape */
  if(o.cape){c.fillStyle=hurt?'#fff':shade(o.cape,.85);
    const sway=Math.sin(walk*1.3)*2;
    c.beginPath();c.moveTo(-6,-26);c.lineTo(-15+sway,-2);c.lineTo(-4,-4);c.lineTo(-2,-24);c.closePath();c.fill()}
  /* legs */
  const lp=Math.sin(walk)*6;
  c.fillStyle=shade(outfit,.55);
  c.fillRect(-7+lp*.4,-14,6,13-Math.max(0,lp)*.4);
  c.fillRect(2-lp*.4,-14,6,13-Math.max(0,-lp)*.4);
  c.fillStyle='#3a2c20';c.fillRect(-8+lp*.4,-2.5,8,3);c.fillRect(1-lp*.4,-2.5,8,3);
  /* body */
  c.fillStyle=outfit;c.fillRect(-9,-30,18,17);
  c.fillStyle=shade(outfit,1.25);c.fillRect(-9,-30,18,4);
  c.fillStyle='#5e4526';c.fillRect(-9,-16,18,3.4);
  c.fillStyle='#ffd782';c.fillRect(-2.4,-16.2,4.8,3.8);
  /* back arm */
  c.fillStyle=shade(outfit,.8);c.fillRect(-13,-28+Math.sin(walk)*2,5,13);
  c.fillStyle=skin;c.fillRect(-13,-16+Math.sin(walk)*2,5,4);
  /* head */
  c.fillStyle=skin;c.fillRect(-8,-46,16,16);
  c.fillStyle=shade(skin,.88);c.fillRect(-8,-33,16,3);
  /* eyes */
  c.fillStyle='#1c1c26';c.fillRect(2,-39,3,4.4);c.fillRect(-5,-39,3,4.4);
  c.fillStyle='#fff';c.fillRect(3.4,-39,1.4,1.6);
  /* hair styles */
  c.fillStyle=hair;
  if(o.hairStyle===0){c.fillRect(-9,-48,18,7);c.fillRect(-9,-44,4,8);c.fillRect(5,-44,4,5)}
  else if(o.hairStyle===1){c.fillRect(-9,-48,18,7);c.fillRect(-11,-46,5,26);c.fillRect(6,-46,4,10)}
  else if(o.hairStyle===2){c.fillRect(-4,-58,8,12);c.fillRect(-8,-50,16,6);c.fillRect(-2,-62,4,6)}
  else{c.fillStyle=shade(outfit,.7);c.beginPath();c.moveTo(-10,-30);c.lineTo(-10,-46);
    c.quadraticCurveTo(0,-56,10,-46);c.lineTo(10,-30);c.lineTo(6,-34);c.lineTo(-6,-34);c.closePath();c.fill();
    c.fillStyle=skin;c.fillRect(-6,-44,12,12);c.fillStyle='#1c1c26';c.fillRect(2,-39,3,4.4);c.fillRect(-5,-39,3,4.4)}
  if(o.crown){c.fillStyle='#ffd700';c.fillRect(-8,-54,16,5);
    [-8,-3,2,7].forEach(px=>c.fillRect(px,-59,3.4,6));c.fillStyle='#e8544f';c.fillRect(-1.6,-53,3.2,3.2)}
  if(o.horns){c.fillStyle='#e8e2d0';c.beginPath();c.moveTo(-8,-46);c.quadraticCurveTo(-17,-54,-15,-64);
    c.quadraticCurveTo(-9,-56,-5,-50);c.closePath();c.fill();
    c.beginPath();c.moveTo(8,-46);c.quadraticCurveTo(17,-54,15,-64);c.quadraticCurveTo(9,-56,5,-50);c.closePath();c.fill()}
  /* front arm + weapon */
  const sw=o.swing||0; /* 0..1 swing progress, -1 idle */
  let armA=sw>=0?lerp(-2.2,.9,sw):Math.sin(walk)*.35-.25;
  c.save();c.translate(8,-27);c.rotate(armA);
  c.fillStyle=outfit;c.fillRect(-2.4,0,5.4,12);
  c.fillStyle=skin;c.fillRect(-2.4,11,5.4,4.6);
  if(o.weapon)drawWeapon(c,o.weapon);
  c.restore();
  c.restore();
}
function drawWeapon(c,id){
  c.save();c.translate(0,14);
  const steel='#cfd8e6',dark='#5c6069';
  if(id==='light'||id==='dagger'){const L=id==='dagger'?15:24;
    c.fillStyle='#5e4526';c.fillRect(-1.6,0,3.2,6);c.fillStyle='#ffd782';c.fillRect(-4,5,8,2.6);
    c.fillStyle=steel;c.beginPath();c.moveTo(-2.4,7);c.lineTo(2.4,7);c.lineTo(0,7+L);c.closePath();c.fill()}
  else if(id==='heavy'){c.fillStyle='#5e4526';c.fillRect(-1.8,0,3.6,10);
    c.fillStyle=dark;c.fillRect(-6,9,12,20);c.fillStyle=steel;c.fillRect(-6,9,12,4);c.fillRect(-1.6,27,3.2,6)}
  else if(id==='spear'){c.fillStyle='#7a5a36';c.fillRect(-1.5,-8,3,40);
    c.fillStyle=steel;c.beginPath();c.moveTo(-3.4,30);c.lineTo(3.4,30);c.lineTo(0,44);c.closePath();c.fill();
    c.fillStyle='#c62f3b';c.fillRect(-3,25,6,4)}
  else if(id==='bow'){c.strokeStyle='#7a5a36';c.lineWidth=3;c.beginPath();
    c.arc(2,8,17,-1.25,1.25);c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.2;
    c.beginPath();const a=1.25;c.moveTo(2+Math.cos(-a)*17,8+Math.sin(-a)*17);
    c.lineTo(2+Math.cos(a)*17,8+Math.sin(a)*17);c.stroke()}
  else if(id==='staff'){c.fillStyle='#5e3a6e';c.fillRect(-1.7,-4,3.4,36);
    c.fillStyle='#ff7ab8';c.beginPath();c.arc(0,36,6.4,0,TAU);c.fill();
    c.fillStyle='#ffd3e0';c.beginPath();c.arc(-2,34,2.4,0,TAU);c.fill()}
  else if(id==='fist'){c.fillStyle='#c62f3b';c.fillRect(-4,10,8,4)}
  c.restore();
}
function drawMountBody(c,x,y,U,m,face,walk){
  const s=U;shadow(c,x,y+4*s,(m.fly?26:24)*s);
  const lift=m.fly?(26+Math.sin(G.time*2.6)*4)*s:0,gy=y-lift;
  c.save();c.translate(x,gy);c.scale(face*s,s);
  const col=m.color,dark=shade(col,.62),leg=Math.sin(walk)*7;
  if(m.id==='wolf'||m.id==='fox'||m.id==='bear'||m.id==='stag'||m.id==='unicorn'){
    c.fillStyle=dark;[[-16,leg],[12,-leg],[-10,-leg],[18,leg]].forEach(([lx,lo])=>c.fillRect(lx,-16+Math.max(0,lo)*.3,6,16));
    c.fillStyle=col;c.fillRect(-24,-34,48,20);c.fillRect(-24,-38,40,8);
    c.fillRect(18,-46,18,16);c.fillStyle=dark;c.fillRect(32,-38,10,8); /* snout */
    c.fillStyle=col;c.beginPath();c.moveTo(20,-46);c.lineTo(24,-58);c.lineTo(28,-46);c.closePath();c.fill();
    c.beginPath();c.moveTo(28,-46);c.lineTo(33,-56);c.lineTo(36,-45);c.closePath();c.fill();
    c.fillStyle='#ffd782';c.fillRect(27,-42,3.6,3.6);
    c.fillStyle=dark;c.beginPath();c.moveTo(-24,-32);c.quadraticCurveTo(-40,-26,-38,-10);
    c.quadraticCurveTo(-30,-16,-23,-20);c.closePath();c.fill();
    if(m.id==='stag'||m.id==='unicorn'){c.strokeStyle='#e8e2d0';c.lineWidth=3;
      c.beginPath();c.moveTo(24,-52);c.lineTo(16,-70);c.moveTo(20,-62);c.lineTo(10,-66);c.stroke()}
  }else{ /* winged: griffin / dragon / phoenix / whale */
    const flap=Math.sin(G.time*7)*16;
    c.fillStyle=shade(col,.75);
    c.beginPath();c.moveTo(-4,-34);c.quadraticCurveTo(-34,-58-flap,-52,-40-flap);
    c.quadraticCurveTo(-30,-30,-8,-24);c.closePath();c.fill();
    c.fillStyle=col;c.fillRect(-26,-36,52,20);c.fillRect(-26,-40,42,8);
    c.fillRect(20,-48,18,15);
    if(m.id==='dragon'){c.fillStyle=dark;c.fillRect(34,-40,12,8);
      c.fillStyle='#e8e2d0';c.beginPath();c.moveTo(22,-48);c.lineTo(14,-62);c.lineTo(28,-52);c.closePath();c.fill();
      c.fillStyle='#ffd782';for(let i=0;i<5;i++)c.fillRect(-20+i*11,-44,5,6);
      c.strokeStyle=col;c.lineWidth=7;c.beginPath();c.moveTo(-26,-28);
      c.quadraticCurveTo(-48,-20+Math.sin(G.time*3)*5,-58,-34);c.stroke()}
    else{c.fillStyle='#f5b83d';c.beginPath();c.moveTo(36,-44);c.lineTo(50,-38);c.lineTo(36,-33);c.closePath();c.fill();
      c.fillStyle='#fff';c.fillRect(14,-52,16,10)}
    c.fillStyle='#1c1c26';c.fillRect(29,-44,3.6,3.6);
    c.fillStyle=dark;c.fillRect(-14,-16,6,12);c.fillRect(12,-16,6,12);
    c.fillStyle=shade(col,1.2);c.beginPath();c.moveTo(2,-34);
    c.quadraticCurveTo(26,-66-flap,44,-48-flap);c.quadraticCurveTo(24,-28,6,-22);c.closePath();c.fill();
  }
  /* saddle */
  c.fillStyle='#7e2230';c.fillRect(-11,-42,22,7);c.fillStyle='#ffd782';c.fillRect(-11,-36,22,2.4);
  c.restore();
  return lift;
}
function drawEnemyBody(c,e,x,y,U){
  const d=e.def,s=U*(e.elite?1.35:1),face=e.face||1;
  const fly=d.beh==='fly'||d.id==='wraith';
  const lift=fly?(14+Math.sin(G.time*4+e.seed*9)*4)*s:0;
  shadow(c,x,y+3*s,e.r*s*1.05);
  c.save();c.translate(x,y-lift);c.scale(face*s,s);
  const col=e.hurtT>0?'#ffffff':d.color,dark=e.hurtT>0?'#fff':d.dark;
  const wob=Math.sin(G.time*6+e.seed*20),walk=e.walkT||0;
  if(d.id==='slime'){const sq=1+Math.sin(G.time*7+e.seed*9)*.16;
    c.fillStyle=col;c.beginPath();c.ellipse(0,-11*sq,16,13*sq,0,Math.PI,0);c.fill();c.fillRect(-16,-12*sq,32,12*sq);
    c.fillStyle=shade(d.color,1.3);c.beginPath();c.ellipse(-6,-18*sq,6,4,-.5,0,TAU);c.fill();
    c.fillStyle='#1c2b1c';c.fillRect(3,-14,3.4,5);c.fillRect(-7,-14,3.4,5)}
  else if(d.id==='bat'){const flap=Math.sin(G.time*16+e.seed*9)*10;
    c.fillStyle=dark;c.beginPath();c.moveTo(0,-16);c.quadraticCurveTo(-24,-26-flap,-30,-12-flap);
    c.quadraticCurveTo(-16,-14,-4,-8);c.closePath();c.fill();
    c.beginPath();c.moveTo(0,-16);c.quadraticCurveTo(24,-26-flap,30,-12-flap);
    c.quadraticCurveTo(16,-14,4,-8);c.closePath();c.fill();
    c.fillStyle=col;c.beginPath();c.ellipse(0,-13,10,11,0,0,TAU);c.fill();
    c.beginPath();c.moveTo(-7,-22);c.lineTo(-9,-31);c.lineTo(-3,-24);c.closePath();c.fill();
    c.beginPath();c.moveTo(7,-22);c.lineTo(9,-31);c.lineTo(3,-24);c.closePath();c.fill();
    c.fillStyle='#ff5c5c';c.fillRect(-5,-17,3,3);c.fillRect(3,-17,3,3);
    c.fillStyle='#fff';c.fillRect(-3,-9,2.4,4);c.fillRect(2,-9,2.4,4)}
  else if(d.id==='golem'||d.id==='yetiling'||d.id==='crab'){
    const lp=Math.sin(walk)*4;
    c.fillStyle=dark;c.fillRect(-15+lp*.4,-14,10,14);c.fillRect(6-lp*.4,-14,10,14);
    c.fillStyle=col;c.fillRect(-19,-42,38,30);
    c.fillStyle=shade(d.color,1.18);c.fillRect(-19,-42,38,7);
    c.fillStyle=dark;c.fillRect(-27,-38+Math.sin(walk)*3,9,26);c.fillRect(18,-38-Math.sin(walk)*3,9,26);
    c.fillStyle=col;c.fillRect(-11,-56,22,16);
    c.fillStyle='#ff5c5c';c.fillRect(-7,-49,4,4);c.fillRect(4,-49,4,4);
    if(d.id==='golem'){c.fillStyle='#7ab8ff';c.beginPath();c.moveTo(0,-56);c.lineTo(6,-70);c.lineTo(11,-56);c.closePath();c.fill()}
    if(d.id==='crab'){c.fillStyle=dark;c.beginPath();c.arc(-26,-16,10,0,TAU);c.fill();
      c.beginPath();c.arc(26,-16,10,0,TAU);c.fill()}
  }
  else if(d.id==='mimic'){
    c.fillStyle=col;c.fillRect(-17,-26,34,26);c.fillStyle=dark;c.fillRect(-17,-26,34,6);
    const open=e.aggro?6+Math.sin(G.time*10)*3:0;
    c.fillStyle='#7e2230';c.fillRect(-15,-20-open,30,7+open);
    c.fillStyle='#fff';for(let i=0;i<6;i++){c.beginPath();c.moveTo(-14+i*5.4,-20-open);
      c.lineTo(-11.4+i*5.4,-13-open);c.lineTo(-8.8+i*5.4,-20-open);c.closePath();c.fill()}
    c.fillStyle='#ffd782';c.fillRect(-3,-24,6,7);
    c.fillStyle='#ff5c5c';c.fillRect(-9,-32,4,4);c.fillRect(6,-32,4,4);
  }
  else{ /* humanoid-ish beasts */
    const lp=Math.sin(walk)*6;
    c.fillStyle=dark;c.fillRect(-8+lp*.4,-15,6.4,15);c.fillRect(2.4-lp*.4,-15,6.4,15);
    c.fillStyle=col;c.fillRect(-10,-33,20,19);
    c.fillStyle=shade(d.color,1.2);c.fillRect(-10,-33,20,5);
    c.fillStyle=dark;c.fillRect(-15,-31+Math.sin(walk)*2.4,5.4,15);c.fillRect(10,-31-Math.sin(walk)*2.4,5.4,15);
    c.fillStyle=col;c.fillRect(-8.4,-49,16.8,16.8);
    const eye=d.id==='skeleton'?'#ff5c5c':'#1c1c26';
    c.fillStyle=eye;c.fillRect(-5.4,-42,3.6,4.4);c.fillRect(2.4,-42,3.6,4.4);
    if(d.id==='wolf'||d.id==='foxfire'){c.fillStyle=dark;c.fillRect(4,-36,11,6);
      c.beginPath();c.moveTo(-8,-49);c.lineTo(-6,-60);c.lineTo(-2,-49);c.closePath();c.fill();
      c.beginPath();c.moveTo(2,-49);c.lineTo(6,-60);c.lineTo(9,-49);c.closePath();c.fill();
      c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.moveTo(-10,-22);
      c.quadraticCurveTo(-24,-16,-22,-4);c.stroke();
      if(d.id==='foxfire'){c.fillStyle='#ffd782';c.beginPath();c.arc(-22,-6,4.4,0,TAU);c.fill()}}
    if(d.id==='boar'){c.fillStyle=dark;c.fillRect(3,-37,12,8);
      c.fillStyle='#fff';c.beginPath();c.moveTo(12,-30);c.lineTo(17,-38);c.lineTo(15,-29);c.closePath();c.fill();
      c.fillStyle=dark;c.fillRect(-9,-53,6,6);c.fillRect(3,-53,6,6)}
    if(d.id==='scorpion'){c.strokeStyle=dark;c.lineWidth=6;c.beginPath();c.moveTo(-10,-26);
      c.quadraticCurveTo(-28,-44,-18,-58);c.stroke();
      c.fillStyle='#c62f3b';c.beginPath();c.moveTo(-18,-66);c.lineTo(-12,-54);c.lineTo(-24,-54);c.closePath();c.fill();
      c.fillStyle=col;c.beginPath();c.arc(16,-18,8,0,TAU);c.fill();c.beginPath();c.arc(-16,-18,8,0,TAU);c.fill()}
    if(d.id==='spitter'){c.fillStyle=shade(d.color,1.35);c.beginPath();c.ellipse(0,-20,9,7,0,0,TAU);c.fill();
      c.fillStyle=col;c.beginPath();c.arc(-6,-50,5,0,TAU);c.fill();c.beginPath();c.arc(6,-50,5,0,TAU);c.fill();
      c.fillStyle='#1c2b1c';c.fillRect(-7.4,-52,3,3);c.fillRect(4.6,-52,3,3)}
    if(d.id==='skeleton'){c.fillStyle='#3a3a44';c.fillRect(-6,-31,12,3);c.fillRect(-6,-25,12,3);
      c.fillStyle=dark;c.fillRect(-2,-36,4,4)}
    if(d.id==='wraith'){c.globalAlpha=.82;c.fillStyle=col;
      c.beginPath();c.moveTo(-11,-14);c.lineTo(-11,-40);c.quadraticCurveTo(0,-56,11,-40);
      c.lineTo(11,-14);c.lineTo(6,-20);c.lineTo(0,-13);c.lineTo(-6,-20);c.closePath();c.fill();
      c.fillStyle='#22304d';c.fillRect(-6,-42,4,6);c.fillRect(3,-42,4,6);c.globalAlpha=1}
    if(d.id==='cultist'){c.fillStyle=dark;c.beginPath();c.moveTo(-10,-32);c.lineTo(-9,-48);
      c.quadraticCurveTo(0,-58,9,-48);c.lineTo(10,-32);c.lineTo(5,-37);c.lineTo(-5,-37);c.closePath();c.fill();
      c.fillStyle='#ffd782';c.beginPath();c.arc(0,-24,3.4,0,TAU);c.fill()}
  }
  if(e.elite){c.strokeStyle='rgba(255,215,0,.85)';c.lineWidth=2.4;
    c.beginPath();c.ellipse(0,-24,24,30,0,0,TAU);c.stroke();
    c.fillStyle='#ffd700';c.font='bold 13px system-ui';c.textAlign='center';c.fillText('★',0,-58)}
  c.restore();
  /* hp bar */
  if(e.hp<e.maxhp){const w=44*U;c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x-w/2,y-(fly?66:60)*s,w,5*U);
    c.fillStyle=e.elite?'#ffd700':'#e8544f';c.fillRect(x-w/2,y-(fly?66:60)*s,w*clamp(e.hp/e.maxhp,0,1),5*U)}
}
function drawBossBody(c,b,x,y,U){
  const k=b.king>=0?KINGDOMS[b.king]:null;
  const col=b.hurtT>0?'#fff':(k?k.color:FINAL.color);
  const outfit=b.hurtT>0?'#fff':shade(k?k.color:FINAL.color,.55);
  if(b.shielded){c.strokeStyle=`rgba(150,200,255,${.55+Math.sin(G.time*4)*.25})`;c.lineWidth=3;
    c.beginPath();c.ellipse(x,y-52*U,52*U,66*U,0,0,TAU);c.stroke()}
  if(b.mech==='charm'||b.final){ /* wings */
    const flap=Math.sin(G.time*5)*12*U;c.fillStyle=shade(col,.8);
    c.beginPath();c.moveTo(x-8*U,y-78*U);c.quadraticCurveTo(x-64*U,y-116*U-flap,x-78*U,y-70*U-flap);
    c.quadraticCurveTo(x-40*U,y-62*U,x-10*U,y-52*U);c.closePath();c.fill();
    c.beginPath();c.moveTo(x+8*U,y-78*U);c.quadraticCurveTo(x+64*U,y-116*U-flap,x+78*U,y-70*U-flap);
    c.quadraticCurveTo(x+40*U,y-62*U,x+10*U,y-52*U);c.closePath();c.fill()}
  drawHumanoid(c,x,y,U,{skin:b.hurtT>0?'#fff':'#e8d8c8',hair:col,hairStyle:b.mech==='reflect'||b.mech==='charm'?1:2,
    outfit,cape:col,face:b.face,walk:b.walkT,scale:2.05,weapon:b.mech==='rage'?'heavy':b.mech==='coins'?'staff':'light',
    swing:b.swing,hurt:0,crown:b.mech==='clone'||b.mech==='coins',horns:b.mech==='rage'||b.mech==='devour'||b.final});
  if(b.mech==='sleep'){c.fillStyle='#cfe0ff';c.font=`bold ${17*U}px system-ui`;c.textAlign='center';
    c.fillText('Z z',x+30*U,y-118*U+Math.sin(G.time*2)*4*U)}
  if(b.mech==='devour'){c.fillStyle='rgba(77,158,107,.35)';c.beginPath();
    c.ellipse(x,y-40*U,(54+Math.sin(G.time*6)*7)*U,60*U,0,0,TAU);c.fill()}
}

function drawProp(c,o,x,y,U,night){
  const s=o.s*U,seed=o.seed;
  c.save();c.translate(x,y);c.scale(s,s);
  switch(o.type){
   case 'tree':case 'sakura':case 'palm':case 'deadtree':{
     shadow(c,0,2,20);
     c.fillStyle=o.type==='sakura'?'#5e4030':'#6b4a2e';c.fillRect(-3.4,-30,6.8,30);
     if(o.type==='deadtree'){c.strokeStyle='#4a4038';c.lineWidth=4.4;c.beginPath();
       c.moveTo(0,-28);c.lineTo(-17,-46);c.moveTo(0,-32);c.lineTo(15,-52);c.moveTo(0,-36);c.lineTo(2,-56);c.stroke();break}
     if(o.type==='palm'){c.strokeStyle='#3f9e4d';c.lineWidth=5;c.lineCap='round';
       for(let i=0;i<6;i++){const a=-Math.PI*(.08+i*.17);c.beginPath();c.moveTo(0,-32);
         c.quadraticCurveTo(Math.cos(a)*24,-32+Math.sin(a)*24,Math.cos(a)*36,-32+Math.sin(a)*30+13);c.stroke()}
       c.fillStyle='#8a6b3c';c.beginPath();c.arc(-4,-30,4,0,TAU);c.fill();c.beginPath();c.arc(5,-29,4,0,TAU);c.fill();break}
     const cols=o.type==='sakura'?['#f2a8c4','#f7c3d6','#e88cae']:['#3f8a38','#4da344','#35702f'];
     const sway=Math.sin(G.time*1.4+seed*20)*1.6;
     [[0,-52,24],[-17,-40,17],[17,-40,17],[0,-38,19]].forEach(([cx,cy,r],i)=>{
       c.fillStyle=cols[i%3];c.beginPath();c.arc(cx+sway*(i===0?1:.5),cy,r,0,TAU);c.fill()});
     c.fillStyle=o.type==='sakura'?'#ffe3ee':'#79c267';
     for(let i=0;i<6;i++){const a=hash2(seed*91,i)*TAU,r=8+hash2(i,seed*57)*15;
       c.fillRect(Math.cos(a)*r+sway,-48+Math.sin(a)*r*.7,3.4,3.4)}
     break}
   case 'pine':{shadow(c,0,2,17);c.fillStyle='#5e4030';c.fillRect(-3,-16,6,16);
     const snow=BIOMES[o.biome]&&BIOMES[o.biome].id==='tundra';
     [[26,-14],[20,-32],[13,-48]].forEach(([w,ty],i)=>{
       c.fillStyle=i%2?'#2e6b3a':'#357a42';c.beginPath();
       c.moveTo(-w,ty);c.lineTo(w,ty);c.lineTo(0,ty-26);c.closePath();c.fill();
       if(snow){c.fillStyle='#fff';c.beginPath();c.moveTo(-w*.42,ty-15);c.lineTo(w*.42,ty-15);
         c.lineTo(0,ty-26);c.closePath();c.fill()}});
     break}
   case 'bamboo':{shadow(c,0,2,13);
     for(let i=-1;i<=1;i++){const bx=i*9+ (seed*6-3),h=58+hash2(seed*31,i+2)*26;
       c.fillStyle=i===0?'#5da24e':'#4d8f40';c.fillRect(bx-2.6,-h,5.2,h);
       c.fillStyle='#79c267';for(let j=1;j<5;j++)c.fillRect(bx-2.6,-h*j/5,5.2,2.4);
       c.strokeStyle='#69a854';c.lineWidth=3;c.beginPath();
       c.moveTo(bx,-h+4);c.quadraticCurveTo(bx+13,-h-4,bx+19,-h+8);c.stroke()}
     break}
   case 'cactus':{shadow(c,0,2,13);c.fillStyle='#3f8a4d';
     c.fillRect(-5,-42,10,42);c.fillRect(-15,-32,6,16);c.fillRect(-15,-18,10,5);
     c.fillRect(9,-38,6,18);c.fillRect(5,-24,10,5);
     c.fillStyle='#f2a8c4';c.beginPath();c.arc(0,-44,4.4,0,TAU);c.fill();break}
   case 'rock':case 'obsidian':case 'ice':{shadow(c,0,2,17);
     const col=o.type==='obsidian'?'#33262e':o.type==='ice'?'#bfe0f2':'#8d929e';
     c.fillStyle=col;c.beginPath();c.moveTo(-17,0);c.lineTo(-11,-17);c.lineTo(2,-24);
     c.lineTo(15,-13);c.lineTo(17,0);c.closePath();c.fill();
     c.fillStyle=shade(col.startsWith('#')?col:'#8d929e',1.25);
     c.beginPath();c.moveTo(-11,-17);c.lineTo(2,-24);c.lineTo(6,-10);c.lineTo(-6,-6);c.closePath();c.fill();
     if(o.type==='obsidian'){c.fillStyle='#f08a3c';c.fillRect(-2,-13,3,9)}
     break}
   case 'crystal':{shadow(c,0,2,15);const glow=.6+Math.sin(G.time*2.4+seed*20)*.3;
     [[-9,26,'#7ab8ff'],[2,40,'#b49aff'],[11,22,'#7ae8d9']].forEach(([cx,h,col])=>{
       c.globalAlpha=.92;c.fillStyle=col;c.beginPath();c.moveTo(cx-6,0);c.lineTo(cx,-h);
       c.lineTo(cx+6,0);c.closePath();c.fill();
       c.globalAlpha=glow*.5;c.fillStyle='#fff';c.beginPath();c.moveTo(cx-2,0);c.lineTo(cx,-h);
       c.lineTo(cx+2,0);c.closePath();c.fill();c.globalAlpha=1});
     break}
   case 'mushroom':{shadow(c,0,2,11);c.fillStyle='#f0e6d2';c.fillRect(-3.4,-13,6.8,13);
     c.fillStyle=seed>.5?'#c62f3b':'#7a5aa8';c.beginPath();c.arc(0,-13,12,Math.PI,0);c.fill();
     c.fillStyle='#fff';c.beginPath();c.arc(-5,-18,2.6,0,TAU);c.fill();c.beginPath();c.arc(4,-20,2,0,TAU);c.fill();break}
   case 'flower':{const cols=['#f2a8c4','#ffd782','#ff8a7a','#c3b2ff'];
     for(let i=0;i<5;i++){const fx=(hash2(seed*77,i)-.5)*30,fy=(hash2(i,seed*33)-.5)*12;
       c.strokeStyle='#3f8a38';c.lineWidth=2;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx,fy-8);c.stroke();
       c.fillStyle=cols[Math.floor(hash2(i*3,seed*9)*4)];c.beginPath();c.arc(fx,fy-10,3.6,0,TAU);c.fill();
       c.fillStyle='#fff3b0';c.beginPath();c.arc(fx,fy-10,1.5,0,TAU);c.fill()}
     break}
   case 'bush':case 'drybush':{shadow(c,0,2,15);
     const col=o.type==='drybush'?'#b39a5c':'#3f8a38';
     [[-9,-8,11],[8,-8,12],[0,-15,13]].forEach(([cx,cy,r])=>{c.fillStyle=col;
       c.beginPath();c.arc(cx,cy,r,0,TAU);c.fill()});
     if(o.type==='bush'){c.fillStyle='#e8544f';for(let i=0;i<4;i++)
       c.beginPath(),c.arc((hash2(seed*13,i)-.5)*22,-10-hash2(i,seed*7)*10,2.4,0,TAU),c.fill()}
     break}
   case 'bone':{c.strokeStyle='#e8e2d0';c.lineWidth=4.4;c.lineCap='round';
     c.beginPath();c.arc(0,2,17,Math.PI*1.08,Math.PI*1.92);c.stroke();
     c.beginPath();c.arc(0,4,11,Math.PI*1.1,Math.PI*1.9);c.stroke();break}
   case 'pillar':case 'ruin':{shadow(c,0,2,16);const h=o.type==='ruin'?26+seed*16:44+seed*22;
     c.fillStyle='#a8a294';c.fillRect(-9,-h,18,h);c.fillStyle='#8d897c';c.fillRect(3,-h,6,h);
     c.fillStyle='#bcb8a8';c.fillRect(-12,-h-6,24,7);c.fillRect(-12,-4,24,5);
     c.fillStyle='rgba(90,140,70,.8)';c.fillRect(-9,-h+8,5,14);break}
   case 'lamp':{c.fillStyle='#3a3a44';c.fillRect(-1.8,-40,3.6,40);
     const on=night||G.weather!=='clear';
     c.fillStyle=on?'#ffd782':'#8d929e';c.fillRect(-5,-50,10,11);
     c.fillStyle='#3a3a44';c.beginPath();c.moveTo(-7,-50);c.lineTo(7,-50);c.lineTo(0,-57);c.closePath();c.fill();
     if(on){const g=c.createRadialGradient(0,-44,2,0,-44,44);
       g.addColorStop(0,'rgba(255,200,90,.5)');g.addColorStop(1,'rgba(255,200,90,0)');
       c.fillStyle=g;c.beginPath();c.arc(0,-44,44,0,TAU);c.fill()}
     break}
   case 'crate':{shadow(c,0,2,15);c.fillStyle='#a87a4a';c.fillRect(-14,-26,28,26);
     c.strokeStyle='#7a5a36';c.lineWidth=3;c.strokeRect(-14,-26,28,26);
     c.beginPath();c.moveTo(-14,-26);c.lineTo(14,0);c.moveTo(14,-26);c.lineTo(-14,0);c.stroke();break}
   case 'snowman':{shadow(c,0,2,14);c.fillStyle='#fff';
     c.beginPath();c.arc(0,-11,13,0,TAU);c.fill();c.beginPath();c.arc(0,-30,9,0,TAU);c.fill();
     c.fillStyle='#1c1c26';c.fillRect(-4,-33,2.6,2.6);c.fillRect(2,-33,2.6,2.6);
     c.fillStyle='#f08a3c';c.beginPath();c.moveTo(0,-29);c.lineTo(10,-27);c.lineTo(0,-25);c.closePath();c.fill();
     c.fillStyle='#c62f3b';c.fillRect(-8,-23,16,4);break}
   case 'reed':{c.strokeStyle='#4d8f5a';c.lineWidth=2.6;
     for(let i=-1;i<=1;i++){const sway=Math.sin(G.time*2+seed*20+i)*3;
       c.beginPath();c.moveTo(i*6,2);c.quadraticCurveTo(i*6+sway,-16,i*6+sway*1.6,-30);c.stroke();
       c.fillStyle='#7a5a36';c.fillRect(i*6+sway*1.6-2,-36,4,8)}break}
  }
  c.restore();
}
function drawHouse(c,x,y,U,seed,night){
  const s=U;c.save();c.translate(x,y);c.scale(s,s);shadow(c,0,4,52);
  c.fillStyle='#e8dcc2';c.fillRect(-46,-58,92,58);
  c.fillStyle='#d9c9a8';c.fillRect(26,-58,20,58);
  c.fillStyle='#8e4a3a';c.beginPath();c.moveTo(-56,-56);c.lineTo(0,-96);c.lineTo(56,-56);c.closePath();c.fill();
  c.fillStyle='#a85a44';c.beginPath();c.moveTo(-56,-56);c.lineTo(0,-96);c.lineTo(10,-56);c.closePath();c.fill();
  c.fillStyle='#6b4a2e';c.fillRect(-11,-38,22,38);
  c.fillStyle='#ffd782';c.beginPath();c.arc(6,-19,2.6,0,TAU);c.fill();
  const win=night?'#ffd782':'#9fc6dd';
  c.fillStyle=win;c.fillRect(-36,-46,16,16);c.fillRect(20,-46,16,16);
  c.strokeStyle='#6b4a2e';c.lineWidth=2.4;c.strokeRect(-36,-46,16,16);c.strokeRect(20,-46,16,16);
  c.beginPath();c.moveTo(-28,-46);c.lineTo(-28,-30);c.moveTo(28,-46);c.lineTo(28,-30);c.stroke();
  if(night){const g=c.createRadialGradient(0,-38,4,0,-38,70);
    g.addColorStop(0,'rgba(255,200,90,.35)');g.addColorStop(1,'rgba(255,200,90,0)');
    c.fillStyle=g;c.beginPath();c.arc(0,-38,70,0,TAU);c.fill()}
  c.restore();
}
function drawTower(c,x,y,U,color,night){
  const s=U;c.save();c.translate(x,y);c.scale(s,s);shadow(c,0,4,46);
  c.fillStyle='#9a958a';c.fillRect(-34,-150,68,150);
  c.fillStyle='#7f7a70';c.fillRect(12,-150,22,150);
  c.fillStyle='#b0aa9e';for(let i=0;i<5;i++)c.fillRect(-34,-150+i*30,68,3);
  c.fillStyle=shade(color,.8);c.beginPath();c.moveTo(-44,-148);c.lineTo(0,-208);c.lineTo(44,-148);c.closePath();c.fill();
  c.fillStyle=color;c.beginPath();c.moveTo(0,-208);c.lineTo(30,-196+Math.sin(G.time*3)*3);c.lineTo(0,-186);c.closePath();c.fill();
  c.fillStyle=night?'#ffd782':'#3a3a4a';c.fillRect(-8,-128,16,24);c.fillRect(-8,-84,16,24);
  c.restore();
}
function drawTablet(c,x,y,U,color,read){
  const s=U;c.save();c.translate(x,y);c.scale(s,s);shadow(c,0,3,20);
  c.fillStyle='#8d897c';c.fillRect(-15,-52,30,52);
  c.fillStyle='#a8a294';c.fillRect(-15,-52,30,8);
  c.fillStyle=read?'#ffd782':color;
  for(let i=0;i<4;i++)c.fillRect(-10,-42+i*10,20-(i%2)*6,3.4);
  if(!read){const p=.5+Math.sin(G.time*3.4)*.5;
    c.fillStyle=`rgba(255,215,130,${.35+p*.4})`;c.font='bold 17px system-ui';c.textAlign='center';
    c.fillText('?',0,-62-Math.sin(G.time*2.4)*3)}
  c.restore();
}
function drawAltar(c,x,y,U,color,active){
  const s=U;c.save();c.translate(x,y);c.scale(s,s);shadow(c,0,4,34);
  c.fillStyle='#8d897c';c.fillRect(-30,-14,60,14);c.fillStyle='#a8a294';c.fillRect(-22,-26,44,12);
  const fl=Math.sin(G.time*6)*2;
  c.fillStyle=active?color:'#6b6f7a';
  c.beginPath();c.moveTo(0,-66-fl);c.quadraticCurveTo(11,-46,6,-28);c.lineTo(-6,-28);
  c.quadraticCurveTo(-11,-46,0,-66-fl);c.fill();
  c.fillStyle=active?'#ffe9b0':'#9aa0ad';
  c.beginPath();c.moveTo(0,-52-fl);c.quadraticCurveTo(6,-40,3.4,-28);c.lineTo(-3.4,-28);
  c.quadraticCurveTo(-6,-40,0,-52-fl);c.fill();
  if(active){const g=c.createRadialGradient(0,-44,3,0,-44,64);
    g.addColorStop(0,'rgba(255,215,130,.45)');g.addColorStop(1,'rgba(255,215,130,0)');
    c.fillStyle=g;c.beginPath();c.arc(0,-44,64,0,TAU);c.fill()}
  c.restore();
}
function drawBookSpot(c,x,y,U,found){
  const s=U;c.save();c.translate(x,y);c.scale(s,s);shadow(c,0,3,16);
  c.fillStyle='#8d897c';c.fillRect(-9,-24,18,24);
  if(!found){const bobY=Math.sin(G.time*2.6)*3;
    c.fillStyle='#7e2230';c.fillRect(-10,-40+bobY,20,15);
    c.fillStyle='#f5e6c4';c.fillRect(-8,-38+bobY,16,11);
    c.fillStyle='#ffd782';c.fillRect(-1.4,-40+bobY,2.8,15);
    const g=c.createRadialGradient(0,-32+bobY,2,0,-32+bobY,36);
    g.addColorStop(0,'rgba(255,215,130,.5)');g.addColorStop(1,'rgba(255,215,130,0)');
    c.fillStyle=g;c.beginPath();c.arc(0,-32+bobY,36,0,TAU);c.fill()}
  c.restore();
}

/* ---------------- combat & entities ---------------- */
function style(){return STYLES[S.style]}
function burst(x,y,color,n=10,spd=150,life=.5,size=4){
  if(S.settings.gfx==='low')n=Math.ceil(n/3);
  for(let i=0;i<n;i++){const a=Math.random()*TAU,v=spd*(.3+Math.random()*.7);
    G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:life*(.6+Math.random()*.7),
      t:0,color,size:size*(.6+Math.random()*.8),grav:260})}
}
function floatText(x,y,txt,color='#ffe9b0',big=false){
  G.floats.push({x,y,txt,color,t:0,life:1.05,big})}
function toast(msg,ms=2600){const el=$('toast');el.textContent=msg;el.classList.remove('hidden');
  clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.add('hidden'),ms)}
function gainXP(n){S.xp+=n;let need=60+(S.level-1)*45;
  while(S.xp>=need){S.xp-=need;S.level++;need=60+(S.level-1)*45;syncPlayer();P.hp=P.maxhp;
    AU.sfx('level');toast(t('levelUp')(S.level));burst(P.x,P.y-30,'#ffd782',26,190,.8,5)}
}
function damagePlayer(dmg,srcX,srcY){
  if(P.iframe>0||P.dead||G.mode!=='play')return;
  if(G.mounted){G.mounted=false;toast(lang==='id'?'Kau terjatuh dari tunggangan!':'Knocked off your mount!')}
  P.hp-=dmg;P.hurtT=.25;P.iframe=.55;G.cam.shake=Math.max(G.cam.shake,5);
  AU.sfx('hurt');burst(P.x,P.y-24,'#e8544f',8,130,.4,4);
  if(srcX!==undefined){const a=Math.atan2(P.y-srcY,P.x-srcX);
    moveEntity(P,Math.cos(a)*26,Math.sin(a)*26)}
  if(P.hp<=0){P.hp=0;P.dead=true;S.stats.deaths++;AU.sfx('die');
    setTimeout(()=>showDeath(),700)}
  updateHUD();
}
function damageEnemy(e,dmg,crit=false,kx=0,ky=0){
  let mul=1;
  if(e.isBoss&&e.shielded)mul=.35;
  if(e.isBoss&&e.mech==='reflect'&&e.reflectT>0&&!crit){
    floatText(P.x,P.y-56,'↩ '+Math.round(dmg*.5),'#7ab8ff');damagePlayer(dmg*.5,e.x,e.y);
    burst(e.x,e.y-40,'#bfe0f2',12,160,.4,4);return}
  dmg*=mul;e.hp-=dmg;e.hurtT=.16;e.aggro=true;
  floatText(e.x+(Math.random()-.5)*24,e.y-(e.isBoss?128:62),Math.round(dmg)+(crit?'!':''),
    crit?'#ffd700':'#fff',crit);
  burst(e.x,e.y-(e.isBoss?60:26),crit?'#ffd700':'#f5e6c4',crit?14:7,150,.4,4);
  AU.sfx(crit?'crit':'hit');
  if(!e.isBoss&&(kx||ky))moveEntity(e,kx,ky);
  P.ult=clamp(P.ult+dmg*.14,0,100);
  if(e.hp<=0)killEnemy(e);
}
function killEnemy(e){
  e.dead=true;S.stats.kills++;
  burst(e.x,e.y-24,e.isBoss?'#ffd782':e.def.color,e.isBoss?70:20,e.isBoss?300:190,.8,5);
  if(e.isBoss){bossDefeated(e);return}
  gainXP(e.xp);const g=e.gold+Math.floor(Math.random()*6);
  G.pickups.push({x:e.x,y:e.y-8,type:'gold',val:g,t:0});
  if(Math.random()<.16)G.pickups.push({x:e.x+18,y:e.y,type:'potion',val:1,t:0});
  if(Math.random()<.10)G.pickups.push({x:e.x-18,y:e.y,type:'heart',val:26,t:0});
  G.combo++;G.comboT=2.4;
}
function nearestEnemy(maxD=520){let best=null,bd=maxD;
  for(const e of G.enemies){if(e.dead)continue;const d=dist(P.x,P.y,e.x,e.y);
    if(d<bd){bd=d;best=e}}
  if(G.boss&&!G.boss.dead){const d=dist(P.x,P.y,G.boss.x,G.boss.y);if(d<bd)best=G.boss}
  return best}
function playerAttack(){
  if(G.mode!=='play'||P.dead||G.panel||P.atkCd>0||G.mounted)return;
  const st=style();if(P.st<12)return;
  P.st-=12;P.atkCd=st.cd;P.swing=0;P.swingDir=(P.swingDir+1)%2;
  const tgt=nearestEnemy(st.proj?460:190);
  if(tgt)P.aim=Math.atan2(tgt.y-P.y,tgt.x-P.x);
  P.face=Math.cos(P.aim)>=0?1:-1;
  AU.sfx('swing');
  const dmgBase=st.dmg*playerStats().dmgMul;
  if(st.proj){
    G.projs.push({x:P.x+Math.cos(P.aim)*20,y:P.y-26+Math.sin(P.aim)*20,
      vx:Math.cos(P.aim)*st.proj,vy:Math.sin(P.aim)*st.proj,
      dmg:dmgBase,from:'player',color:st.color,r:st.splash?9:5,splash:st.splash||0,life:1.1,style:st.id});
  }else{
    const targets=[...G.enemies];if(G.boss)targets.push(G.boss);
    let hitAny=false;
    for(const e of targets){if(e.dead)continue;
      const d=dist(P.x,P.y,e.x,e.y);if(d>st.range+e.r)continue;
      let da=Math.atan2(e.y-P.y,e.x-P.x)-P.aim;
      while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;
      if(Math.abs(da)>st.arc/2&&d>40)continue;
      const crit=Math.random()<(st.crit||.08);
      const kb=st.id==='heavy'?34:13;
      damageEnemy(e,dmgBase*(crit?1.9:1)*(.9+Math.random()*.2),crit,
        Math.cos(P.aim)*kb,Math.sin(P.aim)*kb);
      hitAny=true;
      if(st.leech)P.hp=clamp(P.hp+dmgBase*st.leech,0,P.maxhp);
    }
    if(hitAny){G.combo++;G.comboT=2.4}
  }
  updateHUD();
}
function playerSkill(){
  if(G.mode!=='play'||P.dead||G.panel||P.skillCd>0||G.mounted)return;
  const st=style();P.skillCd=4.2;AU.sfx('skill');
  const dmg=st.dmg*2.1*playerStats().dmgMul;
  const tgt=nearestEnemy(480);if(tgt)P.aim=Math.atan2(tgt.y-P.y,tgt.x-P.x);
  P.face=Math.cos(P.aim)>=0?1:-1;P.swing=0;
  burst(P.x,P.y-26,st.color,18,210,.5,5);
  if(st.id==='bow'){for(let i=-2;i<=2;i++){const a=P.aim+i*.13;
      G.projs.push({x:P.x,y:P.y-26,vx:Math.cos(a)*600,vy:Math.sin(a)*600,dmg:dmg*.7,
        from:'player',color:st.color,r:5,life:1,style:'bow'})}}
  else if(st.id==='staff'||st.id==='heavy'){
    const tx=st.id==='heavy'?P.x:P.x+Math.cos(P.aim)*190,ty=st.id==='heavy'?P.y:P.y+Math.sin(P.aim)*190;
    aoeDamage(tx,ty,st.id==='heavy'?130:110,dmg,st.color);G.cam.shake=Math.max(G.cam.shake,6)}
  else if(st.id==='dagger'){if(tgt){P.x=tgt.x-Math.cos(P.aim)*36;P.y=tgt.y-Math.sin(P.aim)*36;
      damageEnemy(tgt,dmg*1.3,true);burst(tgt.x,tgt.y-26,st.color,16,180,.45,4)}}
  else if(st.id==='spear'){for(let i=0;i<7;i++){const a=P.aim+(i-3)*.16;
      G.projs.push({x:P.x,y:P.y-26,vx:Math.cos(a)*640,vy:Math.sin(a)*640,dmg:dmg*.55,
        from:'player',color:st.color,r:5,life:.55,style:'spear'})}}
  else{aoeDamage(P.x,P.y,120,dmg,st.color)}
  updateHUD();
}
function aoeDamage(x,y,rad,dmg,color){
  burst(x,y-10,color,30,260,.6,6);
  G.parts.push({ring:true,x,y,r:10,maxR:rad,t:0,life:.38,color});
  const targets=[...G.enemies];if(G.boss)targets.push(G.boss);
  for(const e of targets){if(!e.dead&&dist(x,y,e.x,e.y)<rad+e.r)
    damageEnemy(e,dmg*(.9+Math.random()*.2),false,(e.x-x)*.12,(e.y-y)*.12)}
}
function playerUlt(){
  if(G.mode!=='play'||P.dead||G.panel||G.mounted)return;
  if(P.ult<100){toast(t('needUlt'),1400);return}
  P.ult=0;const st=style();AU.sfx('ult');G.cam.shake=9;
  const dmg=st.dmg*5.2*playerStats().dmgMul;
  toast('🌟 '+(lang==='id'?st.ult:st.ultEn),1800);
  if(st.id==='bow'||st.id==='staff'){
    for(let i=0;i<26;i++){const a=Math.random()*TAU,r=60+Math.random()*240;
      const tx=P.x+Math.cos(a)*r,ty=P.y+Math.sin(a)*r;
      setTimeout(()=>{if(G.mode==='play')aoeDamage(tx,ty,74,dmg*.4,st.color)},i*55)}}
  else{aoeDamage(P.x,P.y,230,dmg,st.color);
    setTimeout(()=>{if(G.mode==='play')aoeDamage(P.x,P.y,260,dmg*.6,st.color)},260)}
  updateHUD();
}
function playerDash(){
  if(G.mode!=='play'||P.dead||G.panel||P.dashCd>0||P.st<18)return;
  P.st-=18;P.dashT=.22;P.dashCd=.75;P.iframe=Math.max(P.iframe,.3);
  AU.sfx('dash');burst(P.x,P.y-14,'#cfe0ff',10,120,.35,4);
}
function usePotion(){
  if(G.mode!=='play'||P.dead)return;
  if(S.potions<=0){toast(t('noPotion'));return}
  if(P.hp>=P.maxhp){toast(t('hpFull'));return}
  S.potions--;P.hp=clamp(P.hp+P.maxhp*.55,0,P.maxhp);
  AU.sfx('potion');toast(t('potionUsed'),1300);
  burst(P.x,P.y-30,'#7ed957',16,130,.6,4);updateHUD();saveGame();
}
function whistle(){
  if(G.mode!=='play'||P.dead||G.panel)return;
  if(G.boss&&!G.boss.dead){toast(t('cannotMount'));return}
  if(G.mounted){G.mounted=false;AU.sfx('ui');return}
  const unlocked=MOUNTS.filter(m=>S.mounts.includes(m.id));
  if(!unlocked.length){toast(lang==='id'?'Belum punya tunggangan. Kalahkan 1 penguasa dulu.':'No mount yet. Defeat 1 lord first.');return}
  if(!S.mounts.includes(MOUNTS[S.mountSel].id))S.mountSel=MOUNTS.indexOf(unlocked[0]);
  G.mounted=true;G.mountAnim=0;AU.sfx('whistle');
  burst(P.x,P.y-10,'#ffd782',18,170,.55,4);
  toast((lang==='id'?'Memanggil ':'Calling ')+(lang==='id'?MOUNTS[S.mountSel].name:MOUNTS[S.mountSel].nameEn),1500);
}

/* enemy spawning */
function spawnEnemy(force){
  const a=Math.random()*TAU,r=force?260:480+Math.random()*220;
  const x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;
  if(dist(x,y,0,0)<330||waterAt(x,y))return;
  for(const k of KINGDOMS)if(dist(x,y,k.x,k.y)<300)return;
  const biome=biomeAt(x,y);
  const pool=ENEMIES.filter(e=>e.biomes.includes(biome));
  const def=pool.length?pick(pool,Math.random):ENEMIES[0];
  const distScale=1+Math.min(2.2,dist(P.x,P.y,0,0)/1600);
  const elite=Math.random()<.07;
  G.enemies.push({def,x,y,r:def.r,hp:def.hp*distScale*(elite?3.4:1),
    maxhp:def.hp*distScale*(elite?3.4:1),dmg:def.dmg*(1+distScale*.35)*(elite?1.7:1),
    xp:Math.round(def.xp*distScale*(elite?4:1)),gold:def.gold*(elite?5:1),
    face:1,walkT:Math.random()*9,seed:Math.random(),aggro:false,hurtT:0,atkCd:0,
    stateT:Math.random()*2,elite,dead:false,vx:0,vy:0});
}
function updateEnemy(e,dt){
  if(e.dead)return;
  e.hurtT=Math.max(0,e.hurtT-dt);e.atkCd-=dt;e.stateT-=dt;
  const d=dist(e.x,e.y,P.x,P.y);
  if(d>980){e.dead=true;e.gone=true;return}
  if(d<300)e.aggro=true;
  if(!e.aggro||P.dead){ /* wander */
    if(e.stateT<=0){e.stateT=1.6+Math.random()*2;e.wa=Math.random()*TAU}
    const sp=e.def.spd*.32;moveEntity(e,Math.cos(e.wa||0)*sp*dt,Math.sin(e.wa||0)*sp*dt);
    e.walkT+=dt*6;e.face=Math.cos(e.wa||0)>=0?1:-1;return;
  }
  const a=Math.atan2(P.y-e.y,P.x-e.x);e.face=Math.cos(a)>=0?1:-1;
  const beh=e.def.beh;let sp=e.def.spd,mx=0,my=0;
  if(beh==='hop'){const ph=(G.time*1.6+e.seed*7)%1;sp=ph<.45?e.def.spd*1.9:0;mx=Math.cos(a)*sp;my=Math.sin(a)*sp}
  else if(beh==='charge'){if(e.stateT<=0){e.stateT=e.charging?1.5:.9;e.charging=!e.charging;e.ca=a}
    if(e.charging){mx=Math.cos(e.ca)*sp*2.5;my=Math.sin(e.ca)*sp*2.5}else{mx=Math.cos(a)*sp*.7;my=Math.sin(a)*sp*.7}}
  else if(beh==='spit'){if(d<210){mx=-Math.cos(a)*sp;my=-Math.sin(a)*sp}
    else if(d>300){mx=Math.cos(a)*sp;my=Math.sin(a)*sp}
    if(e.atkCd<=0&&d<360){e.atkCd=2.1;
      G.projs.push({x:e.x,y:e.y-30,vx:Math.cos(a)*300,vy:Math.sin(a)*300,dmg:e.dmg,
        from:'enemy',color:'#7ed957',r:6,life:1.6})}}
  else if(beh==='strafe'){const dir=e.seed>.5?1:-1;
    if(d>120){mx=Math.cos(a)*sp;my=Math.sin(a)*sp}
    mx+=Math.cos(a+Math.PI/2)*sp*.75*dir;my+=Math.sin(a+Math.PI/2)*sp*.75*dir}
  else if(beh==='fly'){const wob=Math.sin(G.time*5+e.seed*20)*.8;
    mx=Math.cos(a+wob)*sp;my=Math.sin(a+wob)*sp}
  else if(beh==='dash'){if(e.stateT<=0){e.stateT=1.7;e.dashA=a;e.dashing=.28}
    if(e.dashing>0){e.dashing-=dt;mx=Math.cos(e.dashA)*sp*3.1;my=Math.sin(e.dashA)*sp*3.1}
    else{mx=Math.cos(a)*sp*.8;my=Math.sin(a)*sp*.8}}
  else if(beh==='phase'){e.phaseT=(e.phaseT||0)-dt;
    if(e.phaseT<=0){e.phaseT=2.6;burst(e.x,e.y-26,'#b8c9e8',12,130,.4,4);
      const na=Math.random()*TAU;e.x=P.x+Math.cos(na)*130;e.y=P.y+Math.sin(na)*130;
      burst(e.x,e.y-26,'#b8c9e8',12,130,.4,4)}
    mx=Math.cos(a)*sp;my=Math.sin(a)*sp}
  else{mx=Math.cos(a)*sp;my=Math.sin(a)*sp}
  if(beh==='fly'||beh==='phase'){e.x+=mx*dt;e.y+=my*dt}
  else moveEntity(e,mx*dt,my*dt);
  e.walkT+=dt*(Math.hypot(mx,my)>10?9:2);
  if(d<e.r+P.r+8&&e.atkCd<=0&&beh!=='spit'){e.atkCd=.95;damagePlayer(e.dmg,e.x,e.y)}
}

/* ---------------- bosses ---------------- */
function startBoss(kingIdx){
  if(G.boss&&!G.boss.dead)return;
  const isFinal=kingIdx<0;
  const k=isFinal?null:KINGDOMS[kingIdx];
  const cx=isFinal?FINAL.x:k.x,cy=isFinal?FINAL.y:k.y;
  const ks=isFinal?null:S.kingdoms[kingIdx];
  const truthRight=ks&&ks.truth===k.truth;
  const tier=isFinal?8:kingIdx+1;
  const hp=(isFinal?2400:620+tier*260)*(truthRight?.8:1);
  G.boss={isBoss:true,king:kingIdx,final:isFinal,mech:isFinal?'final':k.mech,
    name:isFinal?(lang==='id'?FINAL.boss:FINAL.bossEn):(lang==='id'?k.boss:k.bossEn),
    x:cx,y:cy-90,r:30,hp,maxhp:hp,dmg:(isFinal?30:15+tier*2.6)*(truthRight?1:1.3),
    shielded:isFinal?false:!truthRight,face:-1,walkT:0,seed:Math.random(),aggro:true,
    hurtT:0,atkCd:1.2,mechT:3.2,swing:-1,dead:false,phase:1,reflectT:0,rageT:0,clones:[]};
  G.arena={x:cx,y:cy,r:300,king:kingIdx};
  G.enemies.length=0;G.mounted=false;
  AU.sfx('boss');G.cam.shake=10;
  $('bossbar').classList.remove('hidden');
  $('boss-name').textContent=(isFinal?'🌹 ':'👑 ')+G.boss.name+
    (G.boss.shielded?' — 🛡️ '+(lang==='id'?'Perisai Dusta':'Shield of Lies'):'');
  toast('⚔️ '+G.boss.name,2400);
  updateHUD();
}
function bossDefeated(b){
  G.boss=null;G.arena=null;$('bossbar').classList.add('hidden');
  S.stats.bosses++;AU.sfx('truth');G.cam.shake=12;
  gainXP(b.final?600:220+b.king*60);S.gold+=b.final?800:200+b.king*70;S.potions+=2;
  if(b.final){S.finalDefeated=true;saveGame();setTimeout(showEnding,900);updateHUD();return}
  S.kingdoms[b.king].defeated=true;
  toast('👑 '+t('bossDown')(b.name),3400);
  const defeated=S.kingdoms.filter(k=>k.defeated).length;
  for(const m of MOUNTS){if(m.need===defeated&&!S.mounts.includes(m.id)){
    S.mounts.push(m.id);S.mountSel=MOUNTS.indexOf(m);
    setTimeout(()=>toast('🎵 '+t('mountUnlock')(lang==='id'?m.name:m.nameEn),3600),1800)}}
  if(defeated===7)setTimeout(()=>toast('🌹 '+t('objFinal'),4200),2000);
  saveGame();updateHUD();
}
function updateBoss(b,dt){
  if(!b||b.dead)return;
  b.hurtT=Math.max(0,b.hurtT-dt);b.atkCd-=dt;b.mechT-=dt;
  b.reflectT=Math.max(0,b.reflectT-dt);
  if(b.swing>=0){b.swing+=dt*2.6;if(b.swing>1)b.swing=-1}
  const d=dist(b.x,b.y,P.x,P.y),a=Math.atan2(P.y-b.y,P.x-b.x);
  b.face=Math.cos(a)>=0?1:-1;
  const hpFrac=b.hp/b.maxhp;
  if(hpFrac<.5&&b.phase===1){b.phase=2;b.dmg*=1.25;
    toast('🔥 '+b.name+(lang==='id'?' mengamuk!':' is enraged!'),2000);AU.sfx('boss')}
  let sp=(b.mech==='rage'&&b.phase===2)?150:92;
  if(b.mech==='sleep')sp=58;
  if(P.slowT>0&&b.mech==='sleep')sp=80;
  /* keep player inside arena */
  if(G.arena){const pd=dist(P.x,P.y,G.arena.x,G.arena.y);
    if(pd>G.arena.r){const pa=Math.atan2(P.y-G.arena.y,P.x-G.arena.x);
      P.x=G.arena.x+Math.cos(pa)*G.arena.r;P.y=G.arena.y+Math.sin(pa)*G.arena.r}}
  /* movement */
  const want=b.mech==='coins'||b.mech==='reflect'?230:64;
  if(d>want+14){b.x+=Math.cos(a)*sp*dt;b.y+=Math.sin(a)*sp*dt;b.walkT+=dt*7}
  else if(d<want-40&&(b.mech==='coins'||b.mech==='reflect')){
    b.x-=Math.cos(a)*sp*.8*dt;b.y-=Math.sin(a)*sp*.8*dt;b.walkT+=dt*7}
  /* melee */
  if(d<96&&b.atkCd<=0){b.atkCd=b.phase===2?1.05:1.45;b.swing=0;AU.sfx('swing');
    setTimeout(()=>{if(G.boss===b&&!b.dead&&dist(b.x,b.y,P.x,P.y)<118)
      damagePlayer(b.dmg,b.x,b.y)},240)}
  /* signature mechanics */
  if(b.mechT<=0){
    const cd=b.phase===2?3.1:4.3;b.mechT=cd;
    const mech=b.mech==='final'?['clone','coins','sleep','charm'][Math.floor(Math.random()*4)]:b.mech;
    if(mech==='clone'){ /* shadow clones */
      for(let i=0;i<2;i++){const ca=Math.random()*TAU;
        const def=ENEMIES.find(e=>e.id==='wraith');
        G.enemies.push({def,x:b.x+Math.cos(ca)*120,y:b.y+Math.sin(ca)*120,r:16,
          hp:b.maxhp*.07,maxhp:b.maxhp*.07,dmg:b.dmg*.55,xp:40,gold:30,face:1,walkT:0,
          seed:Math.random(),aggro:true,hurtT:0,atkCd:0,stateT:0,elite:false,dead:false,clone:true})}
      burst(b.x,b.y-50,'#c9a227',24,220,.6,5);
      floatText(b.x,b.y-140,lang==='id'?'Klon Bayangan!':'Shadow Clones!','#f5e6b8',true);
    }
    else if(mech==='coins'){ /* coin rain traps */
      for(let i=0;i<9;i++){const ca=Math.random()*TAU,cr=Math.random()*230;
        G.parts.push({trap:true,x:P.x+Math.cos(ca)*cr,y:P.y+Math.sin(ca)*cr,
          t:0,life:1.05,dmg:b.dmg*.85,color:'#ffd700'})}
      floatText(b.x,b.y-140,lang==='id'?'Hujan Koin!':'Coin Rain!','#ffe9b0',true);AU.sfx('coin');
    }
    else if(mech==='reflect'){b.reflectT=2.6;
      floatText(b.x,b.y-140,lang==='id'?'Cermin Pantulan!':'Mirror Reflect!','#bfe0f2',true);
      burst(b.x,b.y-50,'#bfe0f2',20,200,.5,5);
    }
    else if(mech==='rage'){ /* bell shockwave + charge */
      G.parts.push({ring:true,x:b.x,y:b.y,r:16,maxR:240,t:0,life:.55,color:'#e8544f',dmg:b.dmg*.8,fromBoss:true});
      AU.sfx('boss');G.cam.shake=8;
      floatText(b.x,b.y-140,lang==='id'?'Dentang Lonceng!':'Bell Toll!','#ffb3ab',true);
    }
    else if(mech==='sleep'){ /* slow zones */
      for(let i=0;i<3;i++){const ca=Math.random()*TAU,cr=60+Math.random()*170;
        G.parts.push({zone:true,x:P.x+Math.cos(ca)*cr,y:P.y+Math.sin(ca)*cr,r:86,
          t:0,life:5.5,color:'#8a7bd9'})}
      floatText(b.x,b.y-140,lang==='id'?'Zona Tidur!':'Sleep Zones!','#e2dcff',true);
    }
    else if(mech==='devour'){ /* suction */
      b.suckT=2.2;floatText(b.x,b.y-140,lang==='id'?'Sedotan Pelahap!':'Devouring Pull!','#c8f0d4',true);
    }
    else if(mech==='charm'){P.charmT=2.4;
      floatText(b.x,b.y-140,lang==='id'?'Pesona Merah! Kontrol terbalik!':'Red Charm! Controls reversed!','#ffd3e0',true);
      burst(P.x,P.y-40,'#e8547a',22,180,.6,5);
    }
    /* ranged poke for caster bosses */
    if(b.mech==='coins'||b.mech==='reflect'||b.mech==='sleep'||b.final){
      for(let i=-1;i<=1;i++){const pa=a+i*.22;
        G.projs.push({x:b.x,y:b.y-70,vx:Math.cos(pa)*330,vy:Math.sin(pa)*330,
          dmg:b.dmg*.7,from:'enemy',color:KINGDOMS[Math.max(0,b.king)].color,r:7,life:2})}
    }
  }
  if(b.suckT>0){b.suckT-=dt;const sa=Math.atan2(b.y-P.y,b.x-P.x);
    P.x+=Math.cos(sa)*165*dt;P.y+=Math.sin(sa)*165*dt;
    if(Math.random()<.5)burst(P.x,P.y-20,'#4d9e6b',2,90,.35,4);
    if(d<64&&b.atkCd<=0){b.atkCd=1.2;damagePlayer(b.dmg*1.15,b.x,b.y);
      P.hp=clamp(P.hp,1,P.maxhp);b.hp=clamp(b.hp+b.maxhp*.02,0,b.maxhp);
      floatText(b.x,b.y-140,lang==='id'?'Ia memakan cahayamu!':'It feeds on your light!','#c8f0d4')}}
  $('boss-fill').style.transform=`scaleX(${clamp(b.hp/b.maxhp,0,1)})`;
  $('boss-shield').style.display=b.shielded?'block':'none';
}
/* objective */
function currentObjective(){
  if(!S.talkedElder)return{txt:t('objVillage'),x:NPCS[0].x,y:NPCS[0].y};
  if(G.boss&&!G.boss.dead)return{txt:t('objBoss')(G.boss.name),x:G.boss.x,y:G.boss.y};
  const idx=S.kingdoms.findIndex(k=>!k.defeated);
  if(idx===-1){
    if(!S.finalDefeated)return{txt:t('objFinal'),x:FINAL.x,y:FINAL.y};
    return{txt:t('objFree'),x:null,y:null};
  }
  const k=KINGDOMS[idx],ks=S.kingdoms[idx];
  const read=(ks.readA?1:0)+(ks.readB?1:0);
  if(read<2){const tab=TABLETS.find(tb=>tb.king===idx&&((tb.idx===0&&!ks.readA)||(tb.idx===1&&!ks.readB)));
    return{txt:t('objTablet')(lang==='id'?k.place:k.placeEn,read),x:tab.x,y:tab.y}}
  if(ks.truth===null)return{txt:t('objTruth')(lang==='id'?k.place:k.placeEn),x:k.x,y:k.y};
  return{txt:t('objBoss')(lang==='id'?k.boss:k.bossEn),x:k.x,y:k.y};
}

/* ---------------- rendering ---------------- */
const cv=$('game'),ctx=cv.getContext('2d');
let VW=0,VH=0,U=1; /* css size, unit scale */
function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const pix=S.settings.gfx==='low'?3:S.settings.gfx==='med'?2.4:2;
  VW=window.innerWidth;VH=window.innerHeight;
  cv.width=Math.max(320,Math.round(VW/pix));cv.height=Math.max(240,Math.round(VH/pix));
  /* world units visible: portrait sees less width, more height */
  const viewW=VW<VH?560:860;
  U=cv.width/viewW;
}
window.addEventListener('resize',resize);
function nightFactor(){ /* dayT 0..1, .25 sunrise .75 sunset */
  const t=G.dayT;if(t>.3&&t<.7)return 0;
  if(t>=.7&&t<.8)return(t-.7)/.1;if(t>=.8||t<.2)return 1;
  return 1-(t-.2)/.1;
}
function render(){
  const W=cv.width,H=cv.height;
  const camX=G.cam.x+(Math.random()-.5)*G.cam.shake,camY=G.cam.y+(Math.random()-.5)*G.cam.shake;
  const toX=wx=>(wx-camX)*U+W/2,toY=wy=>(wy-camY)*U+H/2;
  const viewR=Math.hypot(W,H)/2/U+90;
  const night=nightFactor();
  /* ground tiles */
  const t0x=Math.floor((camX-W/2/U)/TILE),t1x=Math.ceil((camX+W/2/U)/TILE);
  const t0y=Math.floor((camY-H/2/U)/TILE),t1y=Math.ceil((camY+H/2/U)/TILE);
  for(let ty=t0y;ty<=t1y;ty++)for(let tx=t0x;tx<=t1x;tx++){
    const wx=tx*TILE+TILE/2,wy=ty*TILE+TILE/2;
    const sx=toX(tx*TILE),sy=toY(ty*TILE),sz=TILE*U+1;
    if(waterAt(wx,wy)){
      const b=BIOMES[biomeAt(wx,wy)];
      ctx.fillStyle=b.water;ctx.fillRect(sx,sy,sz,sz);
      const wv=Math.sin(G.time*2.2+tx*1.3+ty*2.1);
      ctx.fillStyle=`rgba(255,255,255,${.10+wv*.07})`;
      ctx.fillRect(sx+4*U,sy+(10+wv*4)*U,16*U,2.4*U);
      if(hash2(tx,ty)>.82){ctx.fillStyle='rgba(255,255,255,.16)';
        ctx.fillRect(sx+18*U,sy+22*U,10*U,2*U)}
      continue;
    }
    const b=BIOMES[biomeAt(wx,wy)];
    ctx.fillStyle=b.g[0];ctx.fillRect(sx,sy,sz,sz);
    if((tx+ty)%2===0){ctx.fillStyle=b.g[1];ctx.globalAlpha=.55;
      ctx.fillRect(sx,sy,sz,sz);ctx.globalAlpha=1}
    const h=hash2(tx*3.1,ty*1.7);
    if(h>.62){ctx.fillStyle=b.g[2];ctx.globalAlpha=.5;
      ctx.fillRect(sx+h*18*U,sy+((h*37)%1)*20*U,5*U,3*U);ctx.globalAlpha=1}
    /* village & kingdom plazas: circular blend over biome ground */
    const dv=dist(wx,wy,0,0);
    if(dv<320){ctx.fillStyle='#c9b18a';
      ctx.globalAlpha=dv<170?.92:Math.max(0,.92*(320-dv)/150);
      if(dv<170||Math.abs(wx)<26||Math.abs(wy-40)<26||dv<320)ctx.fillRect(sx,sy,sz,sz);
      ctx.globalAlpha=1}
    for(const k of KINGDOMS){const dk=dist(wx,wy,k.x,k.y);
      if(dk<330){ctx.fillStyle=shade(k.color,.5);
        ctx.globalAlpha=dk<240?.78:Math.max(0,.78*(330-dk)/90);
        ctx.fillRect(sx,sy,sz,sz);ctx.globalAlpha=1;
        if(dk>288&&dk<312){ctx.fillStyle=k.color;ctx.globalAlpha=.5;
          ctx.fillRect(sx,sy,sz,sz);ctx.globalAlpha=1}}}
    const df=dist(wx,wy,FINAL.x,FINAL.y);
    if(df<190){ctx.fillStyle=df<150?'#4a2c3d':'rgba(232,84,122,.4)';ctx.fillRect(sx,sy,sz,sz)}
    /* wet sheen */
    if(G.weather!=='clear'&&S.settings.gfx!=='low'&&h>.8){
      ctx.fillStyle='rgba(200,225,255,.13)';ctx.fillRect(sx+3*U,sy+14*U,22*U,2.6*U)}
  }
  /* arena ring */
  if(G.arena){ctx.strokeStyle='rgba(255,215,130,.8)';ctx.lineWidth=3*U;
    ctx.setLineDash([14*U,10*U]);ctx.beginPath();
    ctx.ellipse(toX(G.arena.x),toY(G.arena.y),G.arena.r*U,G.arena.r*U*.92,0,0,TAU);ctx.stroke();
    ctx.setLineDash([])}
  /* collect drawables, y-sort */
  const draw=[];
  for(const o of propsNear(camX,camY,viewR))
    if(Math.abs(o.x-camX)<viewR&&Math.abs(o.y-camY)<viewR)draw.push({y:o.y,f:()=>drawProp(ctx,o,toX(o.x),toY(o.y),U,night>.4)});
  for(const h of HOUSES)if(dist(h[0],h[1],camX,camY)<viewR+200)
    draw.push({y:h[1]+10,f:()=>drawHouse(ctx,toX(h[0]),toY(h[1]),U,0,night>.4)});
  KINGDOMS.forEach((k,i)=>{if(dist(k.x,k.y,camX,camY)<viewR+260){
    draw.push({y:k.y-110,f:()=>drawTower(ctx,toX(k.x-150),toY(k.y-110),U,k.color,night>.4)});
    draw.push({y:k.y-110,f:()=>drawTower(ctx,toX(k.x+150),toY(k.y-110),U,k.color,night>.4)});
    draw.push({y:k.y+150,f:()=>drawAltar(ctx,toX(k.x),toY(k.y+150),U,k.color,S.kingdoms[i].truth!==null&&!S.kingdoms[i].defeated)});
    /* banners */
    draw.push({y:k.y+40,f:()=>{const bx=toX(k.x),by=toY(k.y+40);
      ctx.fillStyle='#3a3a44';ctx.fillRect(bx-2*U,by-120*U,4*U,120*U);
      ctx.fillStyle=k.color;ctx.beginPath();ctx.moveTo(bx,by-120*U);
      ctx.lineTo(bx+44*U,by-108*U+Math.sin(G.time*3+i)*3*U);ctx.lineTo(bx,by-94*U);ctx.closePath();ctx.fill()}});
  }});
  for(const tb of TABLETS)if(dist(tb.x,tb.y,camX,camY)<viewR){
    const ks=S.kingdoms[tb.king],read=tb.idx===0?ks.readA:ks.readB;
    draw.push({y:tb.y,f:()=>drawTablet(ctx,toX(tb.x),toY(tb.y),U,KINGDOMS[tb.king].color,read)})}
  LORE_SPOTS.forEach((sp,i)=>{if(dist(sp.x,sp.y,camX,camY)<viewR)
    draw.push({y:sp.y,f:()=>drawBookSpot(ctx,toX(sp.x),toY(sp.y),U,S.lore.includes(i))})});
  if(dist(FINAL.x,FINAL.y,camX,camY)<viewR+200)
    draw.push({y:FINAL.y,f:()=>drawAltar(ctx,toX(FINAL.x),toY(FINAL.y),U*1.5,FINAL.color,
      S.kingdoms.every(k=>k.defeated)&&!S.finalDefeated)});
  for(const n of NPCS)if(dist(n.x,n.y,camX,camY)<viewR)
    draw.push({y:n.y,f:()=>{drawHumanoid(ctx,toX(n.x),toY(n.y),U,
      {skin:'#f0c8a0',hair:n.hair,hairStyle:0,outfit:n.color,cape:null,
       face:P.x>=n.x?1:-1,walk:0,swing:-1});
      ctx.fillStyle='rgba(0,0,0,.5)';const label=lang==='id'?n.name:n.nameEn;
      ctx.font=`bold ${12.5*U}px system-ui`;ctx.textAlign='center';
      const tw=ctx.measureText(label).width;
      ctx.beginPath();ctx.roundRect(toX(n.x)-tw/2-7*U,toY(n.y)-72*U,tw+14*U,19*U,8*U);ctx.fill();
      ctx.fillStyle='#ffe9b0';ctx.fillText(label,toX(n.x),toY(n.y)-58*U);
      if(!S.talkedElder&&n===NPCS[0]){ctx.fillStyle='#ffd700';
        ctx.font=`bold ${22*U}px system-ui`;
        ctx.fillText('!',toX(n.x),toY(n.y)-80*U+Math.sin(G.time*4)*3*U)}}});
  for(const pk of G.pickups)draw.push({y:pk.y,f:()=>{
    const bobY=Math.sin(G.time*5+pk.x)*3*U;
    ctx.font=`${19*U}px system-ui`;ctx.textAlign='center';
    ctx.fillText(pk.type==='gold'?'🪙':pk.type==='potion'?'🧪':'❤️',toX(pk.x),toY(pk.y)+bobY)}});
  for(const e of G.enemies)if(!e.dead)
    draw.push({y:e.y,f:()=>drawEnemyBody(ctx,e,toX(e.x),toY(e.y),U)});
  if(G.boss&&!G.boss.dead)draw.push({y:G.boss.y,f:()=>drawBossBody(ctx,G.boss,toX(G.boss.x),toY(G.boss.y),U)});
  if(G.ancient)draw.push({y:G.ancient.y,f:()=>drawAncient(ctx,toX(G.ancient.x),toY(G.ancient.y),U)});
  if(G.mode!=='menu')draw.push({y:P.y+1,f:()=>drawPlayer(toX(P.x),toY(P.y))});
  draw.sort((a,b)=>a.y-b.y).forEach(d=>d.f());
  /* projectiles */
  for(const pr of G.projs){ctx.fillStyle=pr.color;ctx.beginPath();
    ctx.arc(toX(pr.x),toY(pr.y),pr.r*U,0,TAU);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();
    ctx.arc(toX(pr.x)-pr.vx*.012*U,toY(pr.y)-pr.vy*.012*U,pr.r*.55*U,0,TAU);ctx.fill()}
  /* particles / traps / zones / rings */
  for(const p of G.parts){
    if(p.ring){ctx.strokeStyle=p.color;ctx.globalAlpha=1-p.t/p.life;ctx.lineWidth=5*U;
      ctx.beginPath();ctx.ellipse(toX(p.x),toY(p.y),p.r*U,p.r*U*.9,0,0,TAU);ctx.stroke();ctx.globalAlpha=1}
    else if(p.trap){const warn=p.t<.72;
      ctx.fillStyle=warn?'rgba(255,80,80,.4)':'rgba(255,215,0,.9)';
      ctx.beginPath();ctx.ellipse(toX(p.x),toY(p.y),34*U,30*U,0,0,TAU);ctx.fill();
      ctx.font=`${20*U}px system-ui`;ctx.textAlign='center';
      ctx.fillText('🪙',toX(p.x),toY(p.y)-Math.max(0,(1-p.t/.72))*90*U)}
    else if(p.zone){ctx.fillStyle='rgba(138,123,217,.30)';
      ctx.beginPath();ctx.ellipse(toX(p.x),toY(p.y),p.r*U,p.r*U*.9,0,0,TAU);ctx.fill();
      ctx.fillStyle='#e2dcff';ctx.font=`bold ${16*U}px system-ui`;ctx.textAlign='center';
      ctx.fillText('💤',toX(p.x),toY(p.y)-8*U)}
    else{ctx.globalAlpha=1-p.t/p.life;ctx.fillStyle=p.color;
      ctx.fillRect(toX(p.x)-p.size*U/2,toY(p.y)-p.size*U/2,p.size*U,p.size*U);ctx.globalAlpha=1}
  }
  /* slash arc */
  if(P.swing>=0&&P.swing<1&&!style().proj&&G.mode==='play'){
    const st=style(),a0=P.aim-st.arc/2,a1=P.aim+st.arc/2;
    ctx.fillStyle=st.color;ctx.globalAlpha=.34*(1-P.swing);
    ctx.beginPath();ctx.moveTo(toX(P.x),toY(P.y)-26*U);
    ctx.arc(toX(P.x),toY(P.y)-26*U,st.range*U,lerp(a0,a1,P.swingDir?1-P.swing:P.swing)-.5,
      lerp(a0,a1,P.swingDir?1-P.swing:P.swing)+.5);ctx.closePath();ctx.fill();ctx.globalAlpha=1}
  /* floating texts */
  ctx.textAlign='center';
  for(const f of G.floats){ctx.globalAlpha=1-f.t/f.life;
    ctx.font=`900 ${(f.big?21:16)*U}px system-ui`;
    ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3.4*U;
    const fy=toY(f.y)-f.t*44*U;
    ctx.strokeText(f.txt,toX(f.x),fy);ctx.fillStyle=f.color;ctx.fillText(f.txt,toX(f.x),fy)}
  ctx.globalAlpha=1;
  /* objective edge arrow */
  if(G.mode==='play'){const obj=currentObjective();
    if(obj.x!==null){const d=dist(P.x,P.y,obj.x,obj.y);
      if(d>340){const a=Math.atan2(obj.y-P.y,obj.x-P.x);
        const ex=W/2+Math.cos(a)*Math.min(W,H)*.40,ey=H/2+Math.sin(a)*Math.min(W,H)*.40;
        ctx.save();ctx.translate(ex,ey);ctx.rotate(a);
        ctx.fillStyle='rgba(255,215,130,.92)';ctx.beginPath();
        ctx.moveTo(15*U,0);ctx.lineTo(-9*U,-10*U);ctx.lineTo(-9*U,10*U);ctx.closePath();ctx.fill();
        ctx.restore();
        ctx.fillStyle='#ffe9b0';ctx.font=`bold ${13*U}px system-ui`;
        ctx.fillText(Math.round(d/10)+'m',ex,ey+26*U)}}}
  /* day/night + weather overlays */
  if(night>0){ctx.fillStyle=`rgba(10,14,44,${night*.52})`;ctx.fillRect(0,0,W,H);
    /* player light */
    const g=ctx.createRadialGradient(W/2,H/2,30*U,W/2,H/2,300*U);
    g.addColorStop(0,'rgba(255,190,100,.20)');g.addColorStop(1,'rgba(255,190,100,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  const dusk=clamp(1-Math.abs(G.dayT-.72)/.06,0,1)+clamp(1-Math.abs(G.dayT-.27)/.06,0,1);
  if(dusk>0){ctx.fillStyle=`rgba(240,130,60,${dusk*.16})`;ctx.fillRect(0,0,W,H)}
  if(G.weather!=='clear'){
    ctx.fillStyle=G.weather==='storm'?'rgba(30,40,70,.30)':'rgba(60,80,120,.16)';
    ctx.fillRect(0,0,W,H);
    const n=S.settings.gfx==='low'?40:S.settings.gfx==='med'?90:150;
    ctx.strokeStyle='rgba(190,220,255,.55)';ctx.lineWidth=Math.max(1,U);
    ctx.beginPath();
    for(let i=0;i<n;i++){const rx=((hash2(i,7)*W+G.time*260*(1+i%3*.2))%W);
      const ry=((hash2(i,13)*H+G.time*620*(1+i%4*.15))%H);
      ctx.moveTo(rx,ry);ctx.lineTo(rx-4*U,ry+13*U)}
    ctx.stroke();
    if(G.lightning>0){ctx.fillStyle=`rgba(255,255,240,${G.lightning*.55})`;ctx.fillRect(0,0,W,H)}
  }
}
function drawPlayer(sx,sy){
  const st=style();
  let lift=0;
  if(G.mounted){lift=drawMountBody(ctx,sx,sy,U,MOUNTS[S.mountSel],P.face,P.walkT)}
  drawHumanoid(ctx,sx,sy-lift-(G.mounted?34*U:0),U,{
    skin:S.look.skin,hair:S.look.hair,hairStyle:S.look.hairStyle,outfit:S.look.outfit,
    cape:S.look.cape,face:P.face,walk:P.walkT,weapon:G.mounted?null:st.id,
    swing:P.swing>=0&&P.swing<1?P.swing:-1,hurt:P.hurtT>0?1:0,noShadow:G.mounted,
    fly:isFlying()});
  if(P.iframe>0&&P.dashT>0){ctx.strokeStyle='rgba(160,210,255,.8)';ctx.lineWidth=2.4*U;
    ctx.beginPath();ctx.ellipse(sx,sy-26*U,24*U,34*U,0,0,TAU);ctx.stroke()}
  if(P.charmT>0){ctx.font=`${19*U}px system-ui`;ctx.textAlign='center';
    ctx.fillText('💗',sx,sy-66*U+Math.sin(G.time*6)*3*U)}
  if(P.slowT>0){ctx.font=`${17*U}px system-ui`;ctx.textAlign='center';
    ctx.fillText('💤',sx+18*U,sy-60*U)}
}
function drawAncient(c,x,y,U){
  const a=G.ancient,s=U*2.6;shadow(c,x,y+4*s,44*s);
  c.save();c.translate(x,y-30*s);c.scale(a.face*s,s);
  c.globalAlpha=.92;
  if(a.kind==='dragon'){const flap=Math.sin(G.time*2.4)*14;
    c.fillStyle='#3a6b8e';c.beginPath();c.moveTo(0,-20);
    c.quadraticCurveTo(-52,-58-flap,-78,-34-flap);c.quadraticCurveTo(-40,-22,-6,-10);c.closePath();c.fill();
    c.fillStyle='#4a84ad';c.fillRect(-34,-30,68,22);c.fillRect(28,-42,24,17);
    c.fillStyle='#e8e2d0';c.beginPath();c.moveTo(30,-42);c.lineTo(20,-58);c.lineTo(38,-46);c.closePath();c.fill();
    c.fillStyle='#ffd782';c.fillRect(40,-36,4,4);
    c.strokeStyle='#4a84ad';c.lineWidth=8;c.beginPath();c.moveTo(-34,-20);
    c.quadraticCurveTo(-62,-12,-72,-30);c.stroke();
    c.fillStyle=shade('#4a84ad',1.25);c.beginPath();c.moveTo(6,-28);
    c.quadraticCurveTo(38,-64-flap,62,-44-flap);c.quadraticCurveTo(34,-20,10,-14);c.closePath();c.fill();
  }else{ /* giant */
    c.fillStyle='#6b7a5e';c.fillRect(-20,-16,14,16);c.fillRect(8,-16,14,16);
    c.fillRect(-26,-64,52,50);c.fillStyle='#7d8f6e';c.fillRect(-26,-64,52,12);
    c.fillRect(-38,-58+Math.sin(G.time*1.6)*3,12,44);c.fillRect(26,-58-Math.sin(G.time*1.6)*3,12,44);
    c.fillStyle='#8a9a7a';c.fillRect(-15,-88,30,26);
    c.fillStyle='#2e3a26';c.fillRect(-9,-78,5,5);c.fillRect(5,-78,5,5);
    c.fillStyle='#4d6b3a';c.beginPath();c.arc(-18,-66,10,0,TAU);c.fill();
    c.beginPath();c.arc(16,-70,8,0,TAU);c.fill();
  }
  c.restore();c.globalAlpha=1;
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.font=`bold ${12.5*U}px system-ui`;ctx.textAlign='center';
  const label=a.kind==='dragon'?(lang==='id'?'🐉 Naga Purba':'🐉 Ancient Dragon')
    :(lang==='id'?'🌲 Raksasa Purba':'🌲 Ancient Giant');
  const tw=ctx.measureText(label).width;
  ctx.beginPath();ctx.roundRect(x-tw/2-8*U,y-150*U,tw+16*U,20*U,9*U);ctx.fill();
  ctx.fillStyle='#ffe9b0';ctx.fillText(label,x,y-135*U);
}
function drawMinimap(){
  const mm=$('minimap'),c=mm.getContext('2d'),W=mm.width,H=mm.height;
  c.clearRect(0,0,W,H);
  c.save();c.beginPath();c.arc(W/2,H/2,W/2-2,0,TAU);c.clip();
  const scale=W/2/1500;
  for(let ty=-8;ty<=8;ty++)for(let tx=-8;tx<=8;tx++){
    const wx=P.x+tx*190,wy=P.y+ty*190;
    const b=BIOMES[biomeAt(wx,wy)];
    c.fillStyle=waterAt(wx,wy)?b.water:b.g[1];
    c.fillRect(W/2+tx*190*scale-95*scale,H/2+ty*190*scale-95*scale,190*scale+1,190*scale+1)}
  const dot=(x,y,col,r)=>{const dx=(x-P.x)*scale,dy=(y-P.y)*scale;
    if(Math.hypot(dx,dy)>W/2-6)return;c.fillStyle=col;
    c.beginPath();c.arc(W/2+dx,H/2+dy,r,0,TAU);c.fill()};
  dot(0,0,'#ffe9b0',4);
  KINGDOMS.forEach((k,i)=>dot(k.x,k.y,S.kingdoms[i].defeated?'#7ed957':k.color,4.6));
  if(S.kingdoms.every(k=>k.defeated)&&!S.finalDefeated)dot(FINAL.x,FINAL.y,'#e8547a',5);
  const obj=currentObjective();
  if(obj.x!==null){const dx=(obj.x-P.x)*scale,dy=(obj.y-P.y)*scale;
    const dd=Math.hypot(dx,dy),max=W/2-9;
    const px=W/2+dx*(dd>max?max/dd:1),py=H/2+dy*(dd>max?max/dd:1);
    c.fillStyle='#ffd700';c.beginPath();c.arc(px,py,4.6+Math.sin(G.time*5)*1.2,0,TAU);c.fill();
    c.strokeStyle='#7a5a00';c.lineWidth=1.6;c.stroke()}
  /* player arrow */
  c.save();c.translate(W/2,H/2);c.rotate(P.aim);
  c.fillStyle='#fff';c.beginPath();c.moveTo(7,0);c.lineTo(-5,-4.6);c.lineTo(-5,4.6);
  c.closePath();c.fill();c.restore();
  c.restore();
}
function updateHUD(){
  if(G.mode==='menu')return;
  $('lvl-badge').textContent='Lv '+S.level;
  document.querySelector('#bar-hp .bar-fill').style.transform=`scaleX(${clamp(P.hp/P.maxhp,0,1)})`;
  document.querySelector('#bar-hp .bar-txt').textContent=`${Math.ceil(P.hp)} / ${P.maxhp}`;
  document.querySelector('#bar-st .bar-fill').style.transform=`scaleX(${clamp(P.st/100,0,1)})`;
  document.querySelector('#bar-ult .bar-fill').style.transform=`scaleX(${clamp(P.ult/100,0,1)})`;
  $('bar-ult').classList.toggle('full',P.ult>=100);
  $('tb-ult').classList.toggle('ready',P.ult>=100);
  const need=60+(S.level-1)*45;
  document.querySelector('#bar-xp .bar-fill').style.transform=`scaleX(${clamp(S.xp/need,0,1)})`;
  $('res-gold').textContent='🪙 '+S.gold;
  $('res-pot').textContent='🧪 '+S.potions;
  $('res-fish').textContent='🐟 '+S.fish;
  const obj=currentObjective();
  $('obj-title').textContent='🎯 '+obj.txt;
  $('obj-dist').textContent=obj.x===null?'':(dist(P.x,P.y,obj.x,obj.y)<60?t('here')
    :t('meters')(Math.round(dist(P.x,P.y,obj.x,obj.y)/10)));
  const hh=Math.floor(G.dayT*24),mm2=Math.floor((G.dayT*24-hh)*60);
  const wIcon=G.weather==='storm'?'⛈️':G.weather==='rain'?'🌧️':nightFactor()>.5?'🌙':'☀️';
  $('clock').textContent=`${wIcon} ${String(hh).padStart(2,'0')}:${String(mm2).padStart(2,'0')}`;
}

/* ---------------- input ---------------- */
const keys={};let joyVec={x:0,y:0,active:false};
window.addEventListener('keydown',e=>{
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  keys[e.key.toLowerCase()]=true;AU.init();
  if(G.mode!=='play')return;
  const k=e.key.toLowerCase();
  if(k==='j'||k==='z')playerAttack();
  else if(k==='k'||k==='x')playerSkill();
  else if(k==='l'||k==='c')playerUlt();
  else if(k===' '||k==='shift')playerDash();
  else if(k==='e'||k==='f')doInteract();
  else if(k==='q')usePotion();
  else if(k==='r')whistle();
  else if(k==='escape'||k==='p')togglePause();
  else if(k>='1'&&k<='7')equipStyle(+k-1);
});
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
cv.addEventListener('pointerdown',e=>{AU.init();
  if(G.mode!=='play'||G.panel)return;
  if(e.pointerType==='mouse'){playerAttack()}});
cv.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||G.mode!=='play')return;
  const dx=e.clientX-window.innerWidth/2,dy=e.clientY-window.innerHeight/2;
  if(Math.hypot(dx,dy)>30)P.aim=Math.atan2(dy,dx)});
/* touch joystick */
(function(){
  const zone=$('joy-zone'),base=$('joy-base'),knob=$('joy-knob');
  let id=null;
  function setKnob(dx,dy){knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`}
  zone.addEventListener('pointerdown',e=>{AU.init();id=e.pointerId;
    zone.setPointerCapture(id);move(e)});
  zone.addEventListener('pointermove',e=>{if(e.pointerId===id)move(e)});
  const end=e=>{if(e.pointerId===id){id=null;joyVec={x:0,y:0,active:false};setKnob(0,0)}};
  zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);
  function move(e){const r=base.getBoundingClientRect();
    let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
    const d=Math.hypot(dx,dy),max=r.width/2-8;
    if(d>max){dx*=max/d;dy*=max/d}
    setKnob(dx,dy);joyVec={x:dx/max,y:dy/max,active:d>9}}
  document.querySelectorAll('.tbtn').forEach(btn=>{
    const act=btn.dataset.act;
    btn.addEventListener('pointerdown',e=>{e.preventDefault();AU.init();
      if(act==='atk'){playerAttack();btn._iv=setInterval(playerAttack,190)}
      else if(act==='skill')playerSkill();
      else if(act==='ult')playerUlt();
      else if(act==='dash')playerDash();
      else if(act==='act')doInteract();
      else if(act==='potion')usePotion();
      else if(act==='whistle')whistle()});
    const stop=()=>{if(btn._iv){clearInterval(btn._iv);btn._iv=null}};
    btn.addEventListener('pointerup',stop);btn.addEventListener('pointercancel',stop);
    btn.addEventListener('pointerleave',stop);
  });
})();
function pollGamepad(){
  const gp=navigator.getGamepads&&[...navigator.getGamepads()].find(g=>g&&g.connected);
  if(!gp||G.mode!=='play'||G.panel)return{x:0,y:0};
  const dz=v=>Math.abs(v)<.18?0:v;
  const x=dz(gp.axes[0]||0),y=dz(gp.axes[1]||0);
  const pressed=i=>gp.buttons[i]&&gp.buttons[i].pressed;
  if(pressed(2)&&!pollGamepad._a)playerAttack();pollGamepad._a=pressed(2);
  if(pressed(3)&&!pollGamepad._b)playerSkill();pollGamepad._b=pressed(3);
  if(pressed(1)&&!pollGamepad._c)playerDash();pollGamepad._c=pressed(1);
  if(pressed(0)&&!pollGamepad._d)doInteract();pollGamepad._d=pressed(0);
  if(pressed(5)&&!pollGamepad._e)playerUlt();pollGamepad._e=pressed(5);
  return{x,y};
}
function equipStyle(i){S.style=i;AU.sfx('ui');
  toast('⚔️ '+t('styleEquipped')(lang==='id'?STYLES[i].name:STYLES[i].nameEn),1500);
  saveGame();updateHUD()}

/* ---------------- interaction ---------------- */
function nearestInteract(){
  if(G.boss&&!G.boss.dead)return null;
  for(const n of NPCS)if(dist(P.x,P.y,n.x,n.y)<86)
    return{label:t('talk')+': '+(lang==='id'?n.name:n.nameEn),fn:()=>showDialog(n)};
  for(const tb of TABLETS){const ks=S.kingdoms[tb.king];
    if(!ks.defeated&&dist(P.x,P.y,tb.x,tb.y)<84)
      return{label:t('read')+' — '+(tb.idx===0?t('tabletA'):t('tabletB')),fn:()=>showTablet(tb)}}
  for(let i=0;i<KINGDOMS.length;i++){const k=KINGDOMS[i],ks=S.kingdoms[i];
    if(ks.defeated)continue;
    if(dist(P.x,P.y,k.x,k.y+150)<92&&ks.truth===null)
      return{label:t('altar'),fn:()=>showTruthChoice(i)};
    if(dist(P.x,P.y,k.x,k.y)<250&&ks.truth!==null)
      return{label:t('enter')+': '+(lang==='id'?k.boss:k.bossEn),fn:()=>startBoss(i)};
    if(dist(P.x,P.y,k.x,k.y)<250&&ks.truth===null)
      return{label:t('altar'),fn:()=>showTruthChoice(i)}}
  if(S.kingdoms.every(k=>k.defeated)&&!S.finalDefeated&&dist(P.x,P.y,FINAL.x,FINAL.y)<110)
    return{label:t('shrine'),fn:()=>startBoss(-1)};
  for(let i=0;i<LORE_SPOTS.length;i++){const sp=LORE_SPOTS[i];
    if(dist(P.x,P.y,sp.x,sp.y)<80)
      return{label:t('book')+(S.lore.includes(i)?' ✓':''),fn:()=>showLore(i)}}
  /* fishing: water nearby */
  const dirs=[[70,0],[-70,0],[0,70],[0,-70],[50,50],[-50,50],[50,-50],[-50,-50]];
  if(!G.mounted&&dirs.some(([dx,dy])=>waterAt(P.x+dx,P.y+dy)))
    return{label:t('fish'),fn:startFishing};
  return null;
}
function doInteract(){if(G.mode!=='play'||P.dead||G.panel)return;
  const it=nearestInteract();if(it){AU.init();it.fn()}}

/* ---------------- main loop ---------------- */
let lastTs=0,hudT=0,mmT=0;
function loop(ts){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(ts-lastTs)/1000||.016);lastTs=ts;
  G.time+=dt;
  if(G.mode==='menu'){
    G.dayT=(G.dayT+dt/420)%1;
    G.cam.x=Math.sin(G.time*.07)*260;G.cam.y=60+Math.cos(G.time*.05)*160;
    updateWeather(dt);render();return;
  }
  if(G.paused||G.panel){render();return}
  /* timers */
  P.atkCd-=dt;P.skillCd-=dt;P.dashCd-=dt;P.iframe-=dt;P.hurtT-=dt;
  P.charmT=Math.max(0,P.charmT-dt);P.slowT=Math.max(0,P.slowT-dt);
  if(P.swing>=0){P.swing+=dt/Math.max(.16,style().cd*.85);if(P.swing>1)P.swing=-1}
  P.st=clamp(P.st+dt*(P.dashT>0?6:26),0,100);
  if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)G.combo=0}
  S.stats.playSec+=dt;
  G.dayT=(G.dayT+dt/360)%1;S.dayT=G.dayT;
  updateWeather(dt);
  /* movement */
  let mx=0,my=0;
  if(keys['w']||keys['arrowup'])my-=1;if(keys['s']||keys['arrowdown'])my+=1;
  if(keys['a']||keys['arrowleft'])mx-=1;if(keys['d']||keys['arrowright'])mx+=1;
  if(joyVec.active){mx=joyVec.x;my=joyVec.y}
  const gp=pollGamepad();if(gp.x||gp.y){mx=gp.x;my=gp.y}
  if(P.charmT>0){mx=-mx;my=-my}
  const mag=Math.hypot(mx,my);
  if(mag>.12&&!P.dead){
    mx/=Math.max(1,mag);my/=Math.max(1,mag);
    let spd=playerStats().spd*style().spd;
    if(G.mounted)spd*=MOUNTS[S.mountSel].spd;
    if(P.slowT>0)spd*=.45;
    if(P.dashT>0)spd*=3.1;
    moveEntity(P,mx*spd*dt,my*spd*dt);
    P.walkT+=dt*(G.mounted?11:10);
    P.face=mx>=0?1:-1;
    if(!nearestEnemy(300))P.aim=Math.atan2(my,mx);
    if(G.mounted&&Math.random()<.3)burst(P.x,P.y+4,'#d8cdb2',1,40,.4,3.4);
  }
  P.dashT=Math.max(0,P.dashT-dt);
  S.px=P.x;S.py=P.y;
  /* camera */
  G.cam.x=lerp(G.cam.x,P.x,1-Math.pow(.0018,dt));
  G.cam.y=lerp(G.cam.y,P.y,1-Math.pow(.0018,dt));
  G.cam.shake=Math.max(0,G.cam.shake-dt*26);
  /* spawning */
  G.spawnT-=dt;
  if(G.spawnT<=0){G.spawnT=1.15;
    if(G.enemies.filter(e=>!e.dead).length<11&&!G.boss)spawnEnemy()}
  for(const e of G.enemies)updateEnemy(e,dt);
  G.enemies=G.enemies.filter(e=>!e.dead);
  if(G.boss)updateBoss(G.boss,dt);
  /* ancient creature */
  G.ancientT-=dt;
  if(!G.ancient&&G.ancientT<=0){G.ancientT=90+Math.random()*70;
    const a=Math.random()*TAU;
    G.ancient={kind:Math.random()<.5?'dragon':'giant',
      x:P.x+Math.cos(a)*760,y:P.y+Math.sin(a)*760,face:Math.cos(a)>0?-1:1,t:26};
    toast(lang==='id'?'✨ Makhluk purba melintas di kejauhan…':'✨ An ancient creature passes in the distance…',3200)}
  if(G.ancient){const an=G.ancient;an.t-=dt;
    an.x+=an.face*(an.kind==='dragon'?62:26)*dt;
    if(an.t<=0||dist(an.x,an.y,P.x,P.y)>1500)G.ancient=null}
  /* projectiles */
  for(const pr of G.projs){pr.life-=dt;pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;
    if(pr.from==='player'){
      const targets=[...G.enemies];if(G.boss)targets.push(G.boss);
      for(const e of targets){if(e.dead)continue;
        if(dist(pr.x,pr.y,e.x,e.y-24)<pr.r+e.r){
          if(pr.splash)aoeDamage(pr.x,pr.y,pr.splash,pr.dmg,pr.color);
          else damageEnemy(e,pr.dmg,Math.random()<.1,pr.vx*.02,pr.vy*.02);
          pr.life=0;break}}
    }else if(!P.dead&&dist(pr.x,pr.y,P.x,P.y-24)<pr.r+P.r){
      damagePlayer(pr.dmg,pr.x-pr.vx*.1,pr.y-pr.vy*.1);pr.life=0}
  }
  G.projs=G.projs.filter(p=>p.life>0);
  /* particles */
  for(const p of G.parts){p.t+=dt;
    if(p.ring){p.r=lerp(10,p.maxR,p.t/p.life);
      if(p.fromBoss&&!p.hitDone&&Math.abs(dist(P.x,P.y,p.x,p.y)-p.r)<46&&P.dashT<=0){
        p.hitDone=true;damagePlayer(p.dmg,p.x,p.y)}}
    else if(p.trap){if(p.t>=p.life&&!p.done){p.done=true;
      burst(p.x,p.y,'#ffd700',14,200,.45,5);
      if(dist(P.x,P.y,p.x,p.y)<46)damagePlayer(p.dmg,p.x,p.y-40)}}
    else if(p.zone){if(dist(P.x,P.y,p.x,p.y)<p.r)P.slowT=Math.max(P.slowT,.4)}
    else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.grav||0)*dt}
  }
  G.parts=G.parts.filter(p=>p.t<p.life);
  for(const f of G.floats)f.t+=dt;
  G.floats=G.floats.filter(f=>f.t<f.life);
  /* pickups */
  for(const pk of G.pickups){pk.t+=dt;
    const d=dist(P.x,P.y,pk.x,pk.y);
    if(d<120){pk.x=lerp(pk.x,P.x,dt*7);pk.y=lerp(pk.y,P.y,dt*7)}
    if(d<30){pk.got=true;
      if(pk.type==='gold'){S.gold+=pk.val;AU.sfx('coin');floatText(P.x,P.y-58,'+'+pk.val+' 🪙','#ffd782')}
      else if(pk.type==='potion'){S.potions++;floatText(P.x,P.y-58,'+1 🧪','#7ed957')}
      else{P.hp=clamp(P.hp+pk.val,0,P.maxhp);floatText(P.x,P.y-58,'+'+pk.val+' ❤️','#ff8a9a')}
      updateHUD()}}
  G.pickups=G.pickups.filter(p=>!p.got&&p.t<26);
  /* combo + interact hint */
  const comboEl=$('combo');
  if(G.combo>=3){comboEl.textContent=G.combo+' HIT!';comboEl.classList.remove('hidden')}
  else comboEl.classList.add('hidden');
  const it=nearestInteract(),hint=$('interact-hint');
  if(it&&!G.panel){hint.textContent='✋ '+it.label;hint.classList.remove('hidden')}
  else hint.classList.add('hidden');
  /* ambient audio + autosave + hud */
  AU.ambient(dt,biomeAt(P.x,P.y),nightFactor()>.5);
  saveTimer+=dt;if(saveTimer>9){saveTimer=0;saveGame()}
  hudT-=dt;if(hudT<=0){hudT=.22;updateHUD()}
  mmT-=dt;if(mmT<=0){mmT=.3;drawMinimap()}
  render();
}
function updateWeather(dt){
  G.weatherT-=dt;G.lightning=Math.max(0,G.lightning-dt*3.2);
  if(G.weatherT<=0){G.weatherT=55+Math.random()*70;
    const r=Math.random();
    G.weather=r<.55?'clear':r<.85?'rain':'storm'}
  if(G.weather==='storm'&&Math.random()<dt*.14){
    G.lightning=1;setTimeout(()=>AU.sfx('thunder'),280)}
}

/* ---------------- UI panels ---------------- */
function openPanel(title,bodyHTML,footBtns=[]){
  G.panel=title;$('panel-title').textContent=title;
  $('panel-body').innerHTML=bodyHTML;$('panel-body').scrollTop=0;
  const foot=$('panel-foot');foot.innerHTML='';
  footBtns.forEach(([label,fn,primary])=>{
    const b=document.createElement('button');
    b.className='menu-btn'+(primary?' primary':'');b.textContent=label;
    b.onclick=()=>{AU.init();AU.sfx('ui');fn()};foot.appendChild(b)});
  $('panel').classList.remove('hidden');
}
function closePanel(){G.panel=null;$('panel').classList.add('hidden');
  if(G.mode==='menu')showMenu()}
$('panel-close').onclick=()=>{AU.sfx('ui');closePanel()};
function segHTML(id,options,cur){
  return `<div class="seg" id="${id}">`+options.map(([v,label])=>
    `<button data-v="${v}" class="${String(v)===String(cur)?'sel':''}">${label}</button>`).join('')+'</div>'}
function wireSeg(id,fn){const el=$(id);if(!el)return;
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    el.querySelectorAll('button').forEach(x=>x.classList.remove('sel'));
    b.classList.add('sel');AU.sfx('ui');fn(b.dataset.v)})}

function showDialog(npc){
  G.panel='dialog';
  $('dialog-name').textContent=lang==='id'?npc.name:npc.nameEn;
  const lines=lang==='id'?npc.lines:npc.linesEn;let i=0;
  $('dialog-text').textContent=lines[0];
  const act=$('dialog-actions');act.innerHTML='';
  const next=document.createElement('button');next.className='menu-btn primary';
  next.textContent=lines.length>1?'▶':'✕ '+t('close');
  next.onclick=()=>{AU.sfx('ui');i++;
    if(i<lines.length){$('dialog-text').textContent=lines[i];
      if(i===lines.length-1)next.textContent='✕ '+t('close')}
    else{$('dialog').classList.add('hidden');G.panel=null;
      if(npc===NPCS[0]&&!S.talkedElder){S.talkedElder=true;saveGame();updateHUD();
        toast('🎯 '+currentObjective().txt,3600)}}};
  act.appendChild(next);
  $('dialog').classList.remove('hidden');
}
function showTablet(tb){
  const k=KINGDOMS[tb.king],ks=S.kingdoms[tb.king];
  if(tb.idx===0)ks.readA=true;else ks.readB=true;
  AU.sfx('truth');saveGame();
  const tab=tb.idx===0?k.tabA:k.tabB;
  const read=(ks.readA?1:0)+(ks.readB?1:0);
  openPanel('🪨 '+(lang==='id'?k.place:k.placeEn),
   `<p><b>${tab.title}</b></p><div class="tablet-text">${tab.text}</div>
    <p>📜 ${read}/2 ${lang==='id'?'catatan terbaca.':'records read.'}
    ${read===2?(lang==='id'?'Pergi ke altar di selatan kastel untuk menentukan kebenaran.':'Go to the altar south of the castle to decide the truth.')
      :(lang==='id'?'Cari catatan satunya di sisi lain kerajaan.':'Find the other record on the far side of the kingdom.')}</p>`,
   [[t('close'),closePanel,true]]);
  updateHUD();
}
function showTruthChoice(i){
  const k=KINGDOMS[i],ks=S.kingdoms[i];
  const read=(ks.readA?1:0)+(ks.readB?1:0);
  if(read<2){toast(t('readBoth'));return}
  openPanel('🔥 '+t('altar')+' — '+(lang==='id'?k.place:k.placeEn),
   `<p>${t('chooseTruth')}</p>
    <p style="color:#ffd782">💡 ${k.hint}</p>
    <div class="tablet-text"><b>${t('tabletA')} — ${k.tabA.title}</b><br>${k.tabA.text}</div>
    <div class="tablet-text"><b>${t('tabletB')} — ${k.tabB.title}</b><br>${k.tabB.text}</div>`,
   [[t('tabletA')+' ✓',()=>decideTruth(i,0),false],
    [t('tabletB')+' ✓',()=>decideTruth(i,1),true]]);
}
function decideTruth(i,choice){
  const k=KINGDOMS[i];S.kingdoms[i].truth=choice;closePanel();saveGame();
  if(choice===k.truth){AU.sfx('truth');toast('✨ '+t('truthRight'),3800);
    burst(P.x,P.y-40,'#ffd782',36,240,.8,5)}
  else{AU.sfx('boss');toast('🛡️ '+t('truthWrong'),4200)}
  updateHUD();
}
function showLore(i){
  const isNew=!S.lore.includes(i);
  if(isNew){S.lore.push(i);gainXP(30);AU.sfx('truth');saveGame()}
  openPanel('📚 '+LORE[i][0],
   `<div class="tablet-text">${LORE[i][1]}</div>
    <p>${t('bookFound')(S.lore.length,18)}${isNew?' · +30 XP':''}</p>`,
   [[t('close'),closePanel,true]]);
}
function showStyles(){
  const cards=STYLES.map((st,i)=>`
   <button class="opt-card ${S.style===i?'sel':''}" data-style="${i}">
     <b>${st.icon} ${lang==='id'?st.name:st.nameEn}</b>
     ${lang==='id'?st.desc:st.descEn}<br>
     <small>DMG ${st.dmg} · ${lang==='id'?'Jurus':'Skill'}: ${lang==='id'?st.skill:st.skillEn}<br>
     Ulti: ${lang==='id'?st.ult:st.ultEn}</small>
   </button>`).join('');
  openPanel(t('styleTitle'),`<div class="opt-grid">${cards}</div>
    <p>${lang==='id'?'Tombol angka 1–7 juga bisa mengganti gaya.':'Number keys 1–7 also swap styles.'}</p>`,
    [[t('close'),closePanel,true]]);
  document.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{
    equipStyle(+b.dataset.style);showStyles()});
}
function showKingdoms(){
  const rows=KINGDOMS.map((k,i)=>{const ks=S.kingdoms[i];
    const read=(ks.readA?1:0)+(ks.readB?1:0);
    const badge=ks.defeated?`<span class="badge done">✓ ${t('defeated')}</span>`
      :ks.truth!==null?(ks.truth===k.truth?`<span class="badge truth">✨ ${t('truthKnown')}</span>`
        :`<span class="badge">🛡️ ${t('shielded')}</span>`)
      :read>0?`<span class="badge">📜 ${read}/2</span>`
      :`<span class="badge">${t('unexplored')}</span>`;
    const d=Math.round(dist(P.x,P.y,k.x,k.y)/10);
    return `<div class="king-row"><div class="king-dot" style="background:${k.color}">${ks.defeated?'✓':'👑'}</div>
      <div class="grow"><b>${lang==='id'?k.sin:k.sinEn} — ${lang==='id'?k.boss:k.bossEn}</b>
      <small>${lang==='id'?k.place:k.placeEn} · ${d} m</small></div>${badge}</div>`}).join('');
  const finalRow=`<div class="king-row"><div class="king-dot" style="background:${FINAL.color}">${S.finalDefeated?'✓':'🌹'}</div>
    <div class="grow"><b>${lang==='id'?FINAL.boss:FINAL.bossEn}</b>
    <small>${lang==='id'?'Altar Asal Mula, utara desa':'Origin Altar, north of village'}</small></div>
    ${S.finalDefeated?`<span class="badge done">✓ ${t('defeated')}</span>`
      :S.kingdoms.every(k=>k.defeated)?`<span class="badge truth">⚔️</span>`
      :`<span class="badge">🔒</span>`}</div>`;
  const mountRows=MOUNTS.map((m,i)=>{
    const owned=S.mounts.includes(m.id);
    return `<div class="king-row"><div class="king-dot" style="background:${m.color}">${m.icon}</div>
     <div class="grow"><b>${lang==='id'?m.name:m.nameEn}</b>
     <small>${lang==='id'?m.desc:m.descEn}</small></div>
     ${owned?`<button class="badge ${S.mountSel===i?'truth':''}" data-mount="${i}">${S.mountSel===i?'★ ':''}${t('mountReady')}</button>`
       :`<span class="badge">🔒 ${m.need>7?(lang==='id'?'Belum ada di versi web':'Not in web version yet'):t('mountLocked')(m.need)}</span>`}
    </div>`}).join('');
  openPanel(t('kingTitle'),rows+finalRow+
    `<h3>${t('mountTitle')} (${S.mounts.length}/11)</h3>`+mountRows+
    `<h3>${t('loreTitle')}</h3><p>${t('bookFound')(S.lore.length,18)}</p>`,
    [[t('close'),closePanel,true]]);
  document.querySelectorAll('[data-mount]').forEach(b=>b.onclick=()=>{
    S.mountSel=+b.dataset.mount;saveGame();AU.sfx('whistle');showKingdoms()});
}
function showSettings(){
  openPanel(t('setTitle'),
   `<h3>🎨 ${t('graphics')}</h3>${segHTML('seg-gfx',[['low',t('low')],['med',t('med')],['high',t('high')]],S.settings.gfx)}
    <h3>🌐 ${t('language')}</h3>${segHTML('seg-lang',[['id','Bahasa Indonesia'],['en','English']],lang)}
    <h3>🔊 ${t('sound')}</h3>${segHTML('seg-snd',[['on',t('on')],['off',t('off')]],S.settings.sound?'on':'off')}
    <h3>👆 ${t('touchSize')}</h3>${segHTML('seg-touch',[['small',t('small')],['normal',t('normal')],['large',t('large')]],S.settings.touch)}`,
   [[t('back'),closePanel,true]]);
  wireSeg('seg-gfx',v=>{S.settings.gfx=v;resize();saveGame()});
  wireSeg('seg-lang',v=>{lang=v;S.settings.lang=v;saveGame();applyLang();showSettings();updateHUD()});
  wireSeg('seg-snd',v=>{S.settings.sound=v==='on';saveGame();if(S.settings.sound){AU.init();AU.sfx('ui')}});
  wireSeg('seg-touch',v=>{S.settings.touch=v;applyTouchSize();saveGame()});
}
function showHelp(){
  const id=lang==='id';
  openPanel(t('helpTitle'),id?`
   <p><b>Tujuan:</b> ungkap kebenaran 7 kerajaan dosa dan kalahkan penguasanya. Di tiap kerajaan baca <b>2 catatan bertentangan</b>, tentukan mana yang benar di altar — kebenaran menembus perisai boss. Salah pilih tetap bisa menang, tapi lebih berat. Terakhir: Nafsu, Asal Mula.</p>
   <h3>🎮 Kontrol</h3><ul>
   <li>HP: joystick kiri + tombol SERANG/JURUS/ULTI/DASH/AKSI</li>
   <li>Keyboard: WASD/panah gerak · J serang · K jurus · L ulti · Spasi dash · E aksi · Q ramuan · R siulan tunggangan · 1–7 ganti gaya · Esc jeda</li>
   <li>Mouse: klik untuk menyerang, arahkan untuk membidik. Gamepad juga didukung.</li></ul>
   <h3>⚔️ Bertarung</h3><ul>
   <li>7 gaya bertarung, masing-masing jurus + ultimate (gauge emas penuh = siap).</li>
   <li>Dash membuatmu kebal sesaat — kunci melawan boss.</li>
   <li>Tiap penguasa punya mekanik khas: klon, hujan koin, pantulan cermin, lonceng amarah, zona tidur, sedotan, pesona pembalik kontrol.</li></ul>
   <h3>🌍 Dunia</h3><ul>
   <li>Dunia prosedural tanpa ujung, 11 bentang alam, siang-malam & cuaca.</li>
   <li>Memancing di tepi air, 18 buku lore, makhluk purba langka.</li>
   <li>Kalahkan penguasa untuk membuka tunggangan mitos (siulan 🎵).</li>
   <li>Progres tersimpan otomatis di browser ini.</li></ul>`
  :`
   <p><b>Goal:</b> reveal the truth of the 7 sin kingdoms and defeat their lords. In each kingdom read <b>2 conflicting records</b>, decide which is true at the altar — truth pierces the boss shield. A wrong choice can still win, only harder. Finally: Lust, the Origin.</p>
   <h3>🎮 Controls</h3><ul>
   <li>Phone: left joystick + ATTACK/SKILL/ULT/DASH/ACT buttons</li>
   <li>Keyboard: WASD/arrows move · J attack · K skill · L ultimate · Space dash · E act · Q potion · R whistle mount · 1–7 swap style · Esc pause</li>
   <li>Mouse: click to attack, move to aim. Gamepad supported.</li></ul>
   <h3>⚔️ Combat</h3><ul>
   <li>7 fighting styles, each with a skill + ultimate (full gold gauge = ready).</li>
   <li>Dashing grants brief invincibility — the key against bosses.</li>
   <li>Each lord has a signature mechanic: clones, coin rain, mirror reflect, wrath bell, sleep zones, suction, control-reversing charm.</li></ul>
   <h3>🌍 World</h3><ul>
   <li>Endless procedural world, 11 landscapes, day-night & weather.</li>
   <li>Fishing, 18 lore books, rare ancient creatures.</li>
   <li>Defeat lords to unlock mythic mounts (whistle 🎵).</li>
   <li>Progress autosaves in this browser.</li></ul>`,
   [[t('back'),closePanel,true]]);
}
const SKINS=['#f0c8a0','#e0aa7e','#c68642','#8d5524','#f5d7b8','#a8c8a0'];
const HAIRS=['#2e2e3e','#5e3a1e','#c9a227','#c62f3b','#7ab8ff','#e8e2d0','#e8547a','#3f9e4d'];
const OUTFITS=['#3a5a8e','#7e2230','#2e6b3a','#5e3a6e','#8e5a3a','#26303e','#b8860b','#3a7a8e'];
const CAPES=['#7e2230','#26303e','#5e3a6e','#2e6b3a','#b8860b','#e8e2d0'];
function showCreate(){
  const id=lang==='id';
  const sw=(arr,cur,key)=>`<div class="swatch-row">`+arr.map(c=>
    `<button class="swatch ${S.look[key]===c?'sel':''}" data-look="${key}" data-c="${c}" style="background:${c}"></button>`).join('')+'</div>';
  openPanel(t('createTitle'),
   `<canvas id="create-preview" width="180" height="200"></canvas>
    <h3>${id?'Warna Kulit':'Skin'}</h3>${sw(SKINS,S.look.skin,'skin')}
    <h3>${id?'Gaya Rambut':'Hair Style'}</h3>${segHTML('seg-hair',
      [[0,id?'Pendek':'Short'],[1,id?'Panjang':'Long'],[2,'Spiky'],[3,'Hood']],S.look.hairStyle)}
    <h3>${id?'Warna Rambut':'Hair Color'}</h3>${sw(HAIRS,S.look.hair,'hair')}
    <h3>${id?'Pakaian':'Outfit'}</h3>${sw(OUTFITS,S.look.outfit,'outfit')}
    <h3>${id?'Jubah':'Cape'}</h3>${sw(CAPES,S.look.cape,'cape')}
    <p><small>${id?'Hanya rupa — tidak mengubah kekuatan. Tersimpan otomatis.':'Looks only — no stat changes. Autosaved.'}</small></p>`,
   [[t('back'),closePanel,true]]);
  const drawPrev=()=>{const pc=$('create-preview');if(!pc)return;
    const c=pc.getContext('2d');c.clearRect(0,0,180,200);
    c.fillStyle='rgba(255,215,130,.14)';c.beginPath();c.ellipse(90,178,56,13,0,0,TAU);c.fill();
    drawHumanoid(c,90,182,2.5,{skin:S.look.skin,hair:S.look.hair,hairStyle:S.look.hairStyle,
      outfit:S.look.outfit,cape:S.look.cape,face:1,walk:G.time*7,weapon:style().id,swing:-1})};
  drawPrev();clearInterval(showCreate._iv);
  showCreate._iv=setInterval(()=>{if(!$('create-preview')){clearInterval(showCreate._iv);return}drawPrev()},90);
  document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>{
    S.look[b.dataset.look]=b.dataset.c;saveGame();AU.sfx('ui');showCreate()});
  wireSeg('seg-hair',v=>{S.look.hairStyle=+v;saveGame();showCreate()});
}
function showPause(){
  const mins=Math.floor(S.stats.playSec/60);
  openPanel(t('pauseTitle'),
   `<div class="stat-grid">
     <div><b>Lv ${S.level}</b>${lang==='id'?'Level':'Level'}</div>
     <div><b>${S.kingdoms.filter(k=>k.defeated).length}/7</b>${lang==='id'?'Penguasa dikalahkan':'Lords defeated'}</div>
     <div><b>${S.stats.kills}</b>${lang==='id'?'Musuh dikalahkan':'Enemies defeated'}</div>
     <div><b>${S.stats.fishCaught}</b>${lang==='id'?'Ikan ditangkap':'Fish caught'}</div>
     <div><b>${S.lore.length}/18</b>${lang==='id'?'Buku lore':'Lore books'}</div>
     <div><b>${mins} ${lang==='id'?'mnt':'min'}</b>${lang==='id'?'Waktu main':'Play time'}</div>
    </div>`,
   [[t('resume'),closePanel,true],
    ['⚔️ '+(lang==='id'?'Gaya':'Styles'),showStyles,false],
    ['👑 7 Dosa',showKingdoms,false],
    [t('settings'),showSettings,false],
    [t('savequit'),()=>{saveGame();closePanel();toMenu()},false]]);
}
function togglePause(){if(G.mode!=='play')return;
  if(G.panel)closePanel();else showPause()}
function showDeath(){
  openPanel('💀 '+t('deathTitle'),`<p>${t('deathText')}</p>`,
   [[t('revive'),()=>{closePanel();P.dead=false;P.hp=P.maxhp;P.x=0;P.y=120;
     G.boss=null;G.arena=null;$('bossbar').classList.add('hidden');
     G.enemies.length=0;saveGame();updateHUD()},true]]);
}
function showEnding(){
  const mins=Math.floor(S.stats.playSec/60);
  openPanel(t('endingTitle'),
   `<p>${lang==='id'
     ?'Nafsu, asal mula segala dosa, akhirnya dihadapi — bukan dihapus, tapi diakui. Tujuh kerajaan bernapas lagi. Ras-ras yang bertikai mulai berdamai, dan taman seribu janji menepati janji pertamanya.'
     :'Lust, the origin of all sin, was finally faced — not erased, but acknowledged. The seven kingdoms breathe again, and the garden of a thousand promises keeps its first promise.'}</p>
    <div class="stat-grid">
     <div><b>Lv ${S.level}</b>Level</div>
     <div><b>${S.stats.kills}</b>${lang==='id'?'Musuh dikalahkan':'Enemies defeated'}</div>
     <div><b>${S.lore.length}/18</b>${lang==='id'?'Buku lore':'Lore books'}</div>
     <div><b>${mins} ${lang==='id'?'mnt':'min'}</b>${lang==='id'?'Waktu main':'Play time'}</div>
    </div>
    <p>${lang==='id'?'Dunia tetap terbuka: jelajahi tanpa ujung, lengkapi lore, pancing ikan purba.':'The world stays open: explore endlessly, complete the lore, catch ancient fish.'}</p>`,
   [[lang==='id'?'🌍 Jelajah Bebas':'🌍 Free Roam',closePanel,true]]);
  S.ended=true;saveGame();
}
/* fishing minigame */
function startFishing(){
  G.panel='fishing';G.fishing={pos:0,dir:1,zone:.35+Math.random()*.4,zw:.17,speed:1.15+Math.random()*.5};
  $('fish-title').textContent='🎣 '+(lang==='id'?'Memancing…':'Fishing…');
  $('fish-hint').textContent=t('fishWait');
  $('fish-hit').textContent=lang==='id'?'Tarik!':'Reel!';
  $('fish-cancel').textContent=t('cancel');
  const z=$('fish-zone');z.style.left=(G.fishing.zone*100)+'%';z.style.width=(G.fishing.zw*100)+'%';
  $('fishing').classList.remove('hidden');AU.sfx('fish');
  clearInterval(startFishing._iv);
  startFishing._iv=setInterval(()=>{const f=G.fishing;if(!f){clearInterval(startFishing._iv);return}
    f.pos+=f.dir*f.speed*.016;if(f.pos>1){f.pos=1;f.dir=-1}if(f.pos<0){f.pos=0;f.dir=1}
    $('fish-marker').style.left=`calc(${f.pos*100}% - 3px)`},16);
}
function endFishing(hit){
  const f=G.fishing;G.fishing=null;G.panel=null;
  $('fishing').classList.add('hidden');clearInterval(startFishing._iv);
  if(!hit)return;
  if(f.pos>=f.zone&&f.pos<=f.zone+f.zw){
    const total=FISH.reduce((a,x)=>a+x.w,0);let r=Math.random()*total,fish=FISH[0];
    for(const x of FISH){r-=x.w;if(r<=0){fish=x;break}}
    S.fish++;S.stats.fishCaught++;S.gold+=fish.gold;gainXP(8);
    AU.sfx('coin');toast('🎣 '+t('fishGot')(lang==='id'?fish.name:fish.nameEn,fish.gold),3000);
    burst(P.x,P.y-30,'#7ab8ff',16,160,.5,4);
  }else{toast('💦 '+t('fishMiss'),2000)}
  saveGame();updateHUD();
}
$('fish-hit').onclick=()=>endFishing(true);
$('fish-cancel').onclick=()=>endFishing(false);

/* ---------------- menu & flow ---------------- */
function applyLang(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n)});
  $('menu-tagline').textContent=t('tagline');
  $('menu-kicker').textContent=t('kicker');
  $('lb-atk').textContent=t('atk');$('lb-skill').textContent=t('skill');
  $('lb-act').textContent=t('act');$('lb-whistle').textContent=t('whistle');
  $('lb-potion').textContent=t('potion');
  $('menu-credit').textContent=lang==='id'
    ?'Berdasarkan profil Pixel MYTHOS — Higa Brew · versi web prosedural original'
    :'Based on the Pixel MYTHOS profile — Higa Brew · original procedural web version';
}
function applyTouchSize(){
  document.body.classList.toggle('touch-lg',S.settings.touch==='large');
  document.body.classList.toggle('touch-sm',S.settings.touch==='small');
}
function showMenu(){
  G.mode='menu';G.panel=null;
  $('panel-menu').classList.remove('hidden');
  $('hud').classList.add('hidden');$('touch').classList.add('hidden');
  const cont=$('m-continue');
  cont.disabled=!hasSave();
  $('menu-progress').textContent=hasSave()
    ?t('progress')(S.kingdoms.filter(k=>k.defeated).length)+(S.finalDefeated?' · 🌅':'')
    :t('noSave');
}
function startGame(fresh){
  if(fresh){const keep={settings:S.settings,look:S.look};
    S=defaultSave();S.settings=keep.settings;S.look=keep.look;lang=S.settings.lang}
  syncPlayer();P.x=S.px;P.y=S.py;P.hp=P.maxhp;P.st=100;P.ult=0;P.dead=false;
  P.charmT=0;P.slowT=0;G.dayT=S.dayT||.32;
  G.enemies.length=0;G.projs.length=0;G.parts.length=0;G.boss=null;G.arena=null;
  G.mounted=false;G.cam.x=P.x;G.cam.y=P.y;
  G.mode='play';G.panel=null;
  $('panel-menu').classList.add('hidden');$('panel').classList.add('hidden');
  $('hud').classList.remove('hidden');$('touch').classList.remove('hidden');
  $('bossbar').classList.add('hidden');
  saveGame();updateHUD();drawMinimap();
  toast('🎯 '+currentObjective().txt,3800);
}
function toMenu(){G.boss=null;G.arena=null;$('bossbar').classList.add('hidden');showMenu()}
$('m-continue').onclick=()=>{AU.init();AU.sfx('ui');loadSave();applyLang();applyTouchSize();resize();startGame(false)};
$('m-new').onclick=()=>{AU.init();AU.sfx('ui');
  if(hasSave()&&S.stats.playSec>20){
    G.mode='menu';
    openPanel('✦ '+t('newgame'),`<p>${t('confirmNew')}</p>`,
     [[t('cancel'),closePanel,false],
      [t('yes'),()=>{closePanel();startGame(true)},true]]);
  }else startGame(true)};
$('m-create').onclick=()=>{AU.init();AU.sfx('ui');showCreate()};
$('m-settings').onclick=()=>{AU.init();AU.sfx('ui');showSettings()};
$('m-help').onclick=()=>{AU.init();AU.sfx('ui');showHelp()};
$('btn-pause').onclick=()=>{AU.init();togglePause()};
$('btn-style').onclick=()=>{AU.init();AU.sfx('ui');showStyles()};
$('btn-kingdoms').onclick=()=>{AU.init();AU.sfx('ui');showKingdoms()};
$('btn-sound').onclick=()=>{AU.init();S.settings.sound=!S.settings.sound;
  $('btn-sound').textContent=S.settings.sound?'🔊':'🔇';saveGame();
  if(S.settings.sound)AU.sfx('ui')};
document.addEventListener('pointerdown',()=>AU.init(),{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.mode==='play')saveGame()});
window.addEventListener('beforeunload',()=>{if(G.mode==='play')saveGame()});

/* ---------------- init ---------------- */
loadSave();applyLang();applyTouchSize();resize();
$('btn-sound').textContent=S.settings.sound?'🔊':'🔇';
syncPlayer();P.x=S.px;P.y=S.py;G.cam.x=0;G.cam.y=60;G.dayT=S.dayT||.32;
showMenu();
requestAnimationFrame(loop);

/* debug/testing hook (not shown in UI) */
window.__MYTHOS__={G,P,S:()=>S,KINGDOMS,FINAL,startGame,startBoss,equipStyle,
  teleport:(x,y)=>{P.x=x;P.y=y;G.cam.x=x;G.cam.y=y},
  giveAll:()=>{S.level=12;syncPlayer();P.hp=P.maxhp;P.ult=100;S.gold+=999;S.potions+=9;
    S.talkedElder=true;updateHUD()},
  readTablets:i=>{S.kingdoms[i].readA=true;S.kingdoms[i].readB=true},
  decide:(i,c)=>decideTruth(i,c),
  killBoss:()=>{if(G.boss)damageEnemy(G.boss,1e9,true)},
  setWeather:w=>{G.weather=w;G.weatherT=600},
  setDayT:v=>{G.dayT=v},
  objective:()=>currentObjective(),
  biomeAt,waterAt,saveGame,showKingdoms,showStyles,showSettings,showHelp,showCreate,showPause,
  attack:playerAttack,skill:playerSkill,ult:playerUlt,dash:playerDash,interact:doInteract,
  whistle,usePotion,nearestInteract,spawnEnemy:()=>spawnEnemy(true)};
