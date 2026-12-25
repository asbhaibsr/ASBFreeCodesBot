/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ⚔️ TRUST NOTHING (v32.2: ek hi khel — naye level + purane troll level ek raaste me)
   Upar-neeche zameen, seedhi/rassi, talwar ke 3 vaar, dash, jetpack, pets, mini-boss + boss, troll jaal.
   Sab phone me chalta hai (server pe kuch nahi). */
(function(){
"use strict";
if(window.SAFAR) return;
var BV="?v=44", B="/tn/b/";
function X(){ return window.TNX||{}; }
var M=null, IMG={};
function im(n){ var i=IMG[n]; if(!i){ i=new Image(); i.decoding="async"; i.src=B+n+".webp"+BV; IMG[n]=i; } return i; }
function ok(i){ return !!(i&&i.complete&&i.naturalWidth>0); }
function clamp(v,a,b){ return v<a?a:v>b?b:v; }
function lerp(a,b,t){ return a+(b-a)*t; }
function $(id){ return document.getElementById(id); }
function el(tag,cls,html){ var e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }

/* ---------- save (sirf phone me) ---------- */
var S={lv:1,done:{},stars:{},wp:"wood",own:{wood:1},pet:"",pets:{},hpUp:0,fuelUp:0,seenHelp:0,kills:0,best:{},deaths:0};
try{ var o=JSON.parse(localStorage.getItem("tn33")||"null");
  if(!o){ var o2=JSON.parse(localStorage.getItem("tn32")||"null"); if(o2) o={wp:o2.wp,own:o2.own,pet:o2.pet,pets:o2.pets,hpUp:o2.hpUp,fuelUp:o2.fuelUp,kills:o2.kills}; }   /* v32 ke hathiyar/pets saath aate hain */
  if(o&&typeof o==="object") for(var k in o) if(o[k]!=null) S[k]=o[k]; }catch(e){}
function sv(){ try{ localStorage.setItem("tn33",JSON.stringify(S)); }catch(e){} }
function coins(){ var x=X(); return x.sv?(x.sv.coins|0):(S.c|0); }
function addC(n){ var x=X(); if(x.sv){ x.sv.coins=Math.max(0,(x.sv.coins|0)+n); try{ x.save&&x.save(); }catch(e){} } else { S.c=Math.max(0,(S.c|0)+n); sv(); } }

/* ---------- awaaz: /sfx ki asli awaazein + TN ka funny pack + Hindi awaaz ---------- */
var AU={buf:{},busy:{},last:{}};
function ac(){ var x=X(); try{ x.unlock&&x.unlock(); }catch(e){} return x.ac?x.ac():null; }
function sndOn(){ var x=X(); return !x.sv||x.sv.snd!==0; }
function sfxLoad(n){ var A=ac(); if(!A||AU.buf[n]||AU.busy[n]||!window.fetch) return; AU.busy[n]=1;
  fetch("/sfx/"+n+".mp3").then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(b){ return new Promise(function(res,rej){ A.decodeAudioData(b,res,rej); }); })
  .then(function(b){ AU.buf[n]=b; }).catch(function(){ AU.busy[n]=0; }); }
var SFX=["whoosh","thud","thud_2","hurt","hurt_2","coin","gem","key","door","open","gift","boom","pop","power","levelup","win","fail","pick","combo","spin","tick","place","error","clear","success"];
function preload(){ SFX.forEach(sfxLoad); }
/* k = naam, vol, rate (pitch) */
function sfx(n,vol,rate,gap){ if(!sndOn()) return; var A=ac(); if(!A) return; var b=AU.buf[n]; if(!b){ sfxLoad(n); synth(n); return; }
  var now=performance.now(); if(now-(AU.last[n]||0)<(gap==null?45:gap)) return; AU.last[n]=now;
  try{ var s=A.createBufferSource(), g=A.createGain(); s.buffer=b; s.playbackRate.value=rate||1; g.gain.value=vol==null?.8:vol; s.connect(g); g.connect(X().mg?X().mg():A.destination); s.start(); }catch(e){} }
/* chhoti banai hui awaazein (jab mp3 na ho, ya khaas kaam ke liye) */
function tone0(type,f0,f1,d,v,delay){ var A=ac(); if(!A||!sndOn()) return; try{ var t=A.currentTime+(delay||0),o=A.createOscillator(),g=A.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d); g.gain.setValueAtTime(v||.06,t); g.gain.exponentialRampToValueAtTime(.0004,t+d); o.connect(g); g.connect(X().mg?X().mg():A.destination); o.start(t); o.stop(t+d+.03); }catch(e){} }
function synth(n){ if(n==="whoosh") tone("triangle",900,200,.12,.05); else if(n==="coin") tone("square",990,1980,.08,.04); else if(n==="thud") tone("sine",160,50,.15,.12); else if(n==="hurt") tone("sawtooth",400,90,.25,.07); }
var SND={
  jump:function(){ tone("square",380,760,.1,.045); },
  land:function(){ tone("sine",140,60,.08,.08); },
  jet:function(){ tone("sawtooth",90+Math.random()*40,60,.09,.03); },
  dash:function(){ sfx("whoosh",.7,1.3); },
  swing:function(k){ var r=[1,1.12,.85][(k||1)-1]||1; sfx("whoosh",.75,r,30); },
  hit:function(w){ var W=WP[w]||WP.wood; if(W.snd==="pan"){ tone("square",1400,1350,.5,.06); tone("sine",2100,2000,.45,.05); sfx("thud",.6,1.4); }
    else if(W.snd==="chappal"){ sfx("thud_2",1,1.6); tone("square",260,90,.07,.08); }
    else if(W.snd==="spoon"){ tone("sine",2600,2500,.12,.06); }
    else if(W.snd==="banana"){ tone("sine",300,900,.18,.06); }
    else if(W.snd==="bat"){ sfx("thud",1,.8); tone("triangle",200,600,.2,.05); }
    else if(W.snd==="umbrella"){ sfx("pop",.8,.8); }
    else { sfx("thud",.9,1.1+Math.random()*.2); } },
  block:function(){ tone("square",1800,1700,.08,.05); tone("square",1200,1150,.1,.04,.03); },
  kill:function(){ sfx("pop",.9,.9+Math.random()*.3); },
  coin:function(){ sfx("coin",.45,1+Math.random()*.15,35); },
  gem:function(){ sfx("gem",.7); },
  chest:function(){ sfx("open",.9); setTimeout(function(){ sfx("gift",.8); },180); },
  key:function(){ sfx("key",.9); }, door:function(){ sfx("door",.9); },
  spring:function(){ tone("sine",200,900,.25,.09); tone("triangle",400,1400,.2,.04,.04); },
  hurt:function(){ sfx(Math.random()<.5?"hurt":"hurt_2",.9); },
  power:function(){ sfx("power",.9); }, boom:function(){ sfx("boom",.9); },
  squeak:function(){ tone("square",1200,1800,.08,.05); tone("square",1800,1100,.12,.05,.08); },
  slip:function(){ tone("sine",900,200,.4,.06); },
  piano:function(){ [262,330,392,494,523].forEach(function(f,i){ tone("triangle",f,f*.99,.6,.04,i*.02); }); sfx("boom",.8,.8); },
  win:function(){ sfx("win",.9); }, fail:function(){ sfx("fail",.9); }, lvlup:function(){ sfx("levelup",.9); },
  fire:function(){ tone("sawtooth",300,80,.3,.05); sfx("whoosh",.6,.7); },
  laser:function(){ tone("square",1500,300,.25,.04); },
  bark:function(){ tone("square",600,300,.07,.06); tone("square",650,320,.07,.06,.12); },
  tweet:function(){ tone("sine",2200,3200,.07,.05); tone("sine",2400,3400,.07,.05,.09); },
  meow:function(){ tone("triangle",700,1100,.12,.05); tone("triangle",1100,600,.18,.05,.12); }
};
/* v36: "computer wali" beep hata di — har kaam par Asad ki file ki asli (bina bol wali) ya nayi banayi awaaz.
   File abhi load na hui ho to hi purani beep bajti hai (chup nahi rehta). */
function gs(n,vol,delay,rate){ var x=X(); try{ return !!(x.gs&&x.gs(n,vol,delay,rate)); }catch(e){ return false; } }
var TT=0;
function tone(type,f0,f1,d,v,delay){ var n;
  if(d>=.33&&f0>=300&&f0<=500&&Math.abs(f1-f0)<60) n="honk";
  else if(f1>f0*1.3) n=d>.22?"up_l":"up_s";
  else if(f1<f0*.7) n=f0<260?"thud":(d>.3?"down_l":"down_s");
  else n=f0>=1000?"clink":"thud";
  var now=performance.now(); if(now-TT<70) return;
  if(gs(n,Math.max(.4,Math.min(.9,.35+(v||.06)*4)),delay)){ TT=now; return; }
  tone0(type,f0,f1,d,v,delay); }
var SNDV={jump:.6,land:.35,jet:.22,dash:.6,swing:.6,hit:.85,block:.6,kill:.8,coin:.45,gem:.7,chest:.8,key:.8,door:.8,spring:.8,hurt:.85,power:.85,boom:.85,
  squeak:.7,slip:.7,piano:.9,win:.9,fail:.9,lvlup:.9,fire:.6,laser:.5,bark:.7,tweet:.6,meow:.7};
Object.keys(SND).forEach(function(k){ var o=SND[k]; SND[k]=function(){ if(gs(k,SNDV[k],0,k==="jet"?.8+Math.random()*.2:null)) return; return o.apply(this,arguments); }; });
function funny(v){ try{ X().fx&&X().fx(v||.8,600); }catch(e){} }
function say(list,force){ try{ X().vsay&&X().vsay(list,force); }catch(e){} }

/* ---------- data ---------- */
var WP={ /* hathiyar: dmg, knockback, slash effect, rang */
  wood:{nm:"Lakdi talwar",dmg:1,kb:5,sl:"sl_white",ic:"wp_wood",p:0},
  iron:{nm:"Lohe ki talwar",dmg:1.5,kb:6,sl:"sl_white",ic:"wp_iron",p:250},
  fire:{nm:"Aag talwar",dmg:2,kb:6,sl:"sl_fire",ic:"wp_fire",p:700,burn:1},
  ice:{nm:"Baraf talwar",dmg:2,kb:5,sl:"sl_ice",ic:"wp_ice",p:900,freeze:1},
  bolt:{nm:"Bijli talwar",dmg:2.5,kb:7,sl:"sl_bolt",ic:"wp_bolt",p:1400,chain:1},
  gold:{nm:"Sone ki talwar",dmg:3.2,kb:8,sl:"sl_gold",ic:"wp_gold",p:2500},
  chappal:{nm:"Mummy ki chappal 😂",dmg:1.3,kb:14,sl:null,ic:"wp_chappal",p:300,snd:"chappal",spin:1},
  pan:{nm:"Tawa (TANNN!)",dmg:1.8,kb:9,sl:null,ic:"wp_pan",p:600,snd:"pan",stun:1},
  banana:{nm:"Kela talwar",dmg:1.1,kb:6,sl:null,ic:"wp_banana",p:200,snd:"banana",slip:1},
  bat:{nm:"Cricket bat 🏏",dmg:2,kb:16,sl:null,ic:"wp_bat",p:800,snd:"bat",launch:1},
  umbrella:{nm:"Chhata (dheere girna)",dmg:1.3,kb:6,sl:null,ic:"wp_umbrella",p:500,snd:"umbrella",glide:1},
  spoon:{nm:"Chammach 🥄",dmg:.6,kb:3,sl:null,ic:"wp_spoon",p:50,snd:"spoon"}
};
var PETS={
  puppy:{nm:"Moti (kutta)",p:300,dmg:1,stun:1,snd:"bark",fly:0},
  parrot:{nm:"Mithu (tota)",p:400,dmg:.8,snd:"tweet",fly:1},
  kitten:{nm:"Billu (billi)",p:500,dmg:1.2,snd:"meow",fly:0},
  owl:{nm:"Ullu Guru",p:700,dmg:1,shoot:"feather",fly:1},
  drone:{nm:"Chhota Drone",p:900,dmg:1.3,shoot:"laser",fly:1},
  dragon:{nm:"Baby Dragon 🔥",p:1500,dmg:2,shoot:"fire",fly:1}
};
var PET_ORDER=["puppy","parrot","kitten","owl","drone","dragon"];
var EN_ORDER=["slime","rooster","skeleton","monkey","beetle","mushroom","bat","bees","drone","cannon","archer","snowman"];
var ED={ /* hp, w,h (tile), speed, fly */
  slime:{hp:2,w:.9,h:.8,sp:1.5,c:3}, rooster:{hp:2,w:.9,h:1,sp:1.4,c:3}, skeleton:{hp:3,w:.8,h:1.3,sp:1.3,c:5,shield:1},
  monkey:{hp:2,w:.9,h:1.1,sp:1.6,c:4}, beetle:{hp:3,w:1,h:.9,sp:1.2,c:5}, mushroom:{hp:2,w:.9,h:1,sp:0,c:4},
  bat:{hp:1,w:.9,h:.7,sp:2,fly:1,c:3}, bees:{hp:1,w:1,h:.8,sp:2.2,fly:1,c:3}, drone:{hp:2,w:1,h:.9,sp:2,fly:1,c:5},
  cannon:{hp:3,w:1,h:1,sp:0,c:5}, archer:{hp:2,w:.8,h:1.3,sp:0,c:4}, snowman:{hp:2,w:.9,h:1.3,sp:0,c:4}
};
var BOSS={
  mb_mango:{nm:"Aam Pehlwan 🥭",hp:22,w:2,h:2.2,sp:2.2,at:["punch","leaf"],fr:224},
  mb_auto:{nm:"Gussail Auto 🛺",hp:20,w:2.4,h:1.9,sp:2.6,at:["charge","charge","honk"],fr:224},
  mb_frog:{nm:"Mendak Raja 🐸",hp:22,w:2.2,h:2,sp:1.8,at:["tongue","hop"],fr:224},
  mb_mummy:{nm:"Mummy Chacha",hp:24,w:1.8,h:2.2,sp:2,at:["swing","curse"],fr:224},
  bs_chef:{nm:"Robot Chef 🍳",hp:38,w:2.4,h:2.6,sp:2,at:["pan","flame","pan"],fr:256},
  bs_guardian:{nm:"Patthar Rakshak 🗿",hp:44,w:2.6,h:2.8,sp:1.6,at:["slam","rocks"],fr:256},
  bs_kite:{nm:"Patang Dragon 🐉",hp:38,w:3,h:1.8,sp:3,at:["fire","swoop","fire"],fr:256,fly:1}
};
var WORLDS=[
  {id:"gaon",nm:"Gaon",en:["slime","rooster","monkey","bees"],mb:"mb_mango",bs:"bs_chef",np:"np_chacha",tr:["chicken","banana","sign","piano"]},
  {id:"jungle",nm:"Jungle",en:["monkey","bees","mushroom","slime"],mb:"mb_frog",bs:"bs_kite",np:"np_guru",tr:["banana","cloud","mouth","glove"]},
  {id:"qila",nm:"Qila",en:["skeleton","bat","archer","cannon"],mb:"mb_mummy",bs:"bs_guardian",np:"np_smith",tr:["thwomp","glove","flagm","door"]},
  {id:"khaan",nm:"Khaan",en:["beetle","bat","mushroom","cannon"],mb:"mb_mango",bs:"bs_guardian",np:"np_smith",tr:["thwomp","mouth","coin","laser"]},
  {id:"shehar",nm:"Shehar",en:["drone","rooster","archer","cannon"],mb:"mb_auto",bs:"bs_chef",np:"np_robot",tr:["laser","coin","door","piano"]},
  {id:"badal",nm:"Badal",en:["drone","bat","snowman","bees"],mb:"mb_frog",bs:"bs_kite",np:"np_goat",tr:["cloud","flagm","glove","thwomp"]},
  /* v44 (Asad ki tasveer): zameen ke neeche 🕳️ Gufa (bhoot, chamgadad, slime, mummy) + ⛰️ Hari Ghati (ghar wala gaon) */
  {id:"gufa",nm:"Gufa",en:["bat","slime","skeleton","mushroom"],mb:"mb_mummy",bs:"bs_guardian",np:"np_smith",tr:["thwomp","laser","coin","door"],ensp:{mushroom:0,bat:1,slime:2,skeleton:3}},
  {id:"ghati",nm:"Hari Ghati",en:["slime","rooster","monkey","bees"],mb:"mb_mango",bs:"bs_chef",np:"np_chacha",tr:["chicken","banana","sign","cloud"],houses:1}
];
var NPCLINES={
  np_chacha:["Beta, chamakta sikka bhi kabhi kabhi kaat leta hai 😏","Gaon me murga bhi karate jaanta hai!","Jo jhanda pehle dikhe, uspe bharosa mat karna 😈"],
  np_guru:["Jungle me kela dekh ke mat bhago… phisal jaoge 🍌","Hawa me jump dabaa ke rakho — jetpack chalega 🚀","Rassi pakdo, upar chadho, khazana lo!"],
  np_smith:["Tooti deewar pe talwar maaro — andar khazana hai 🔑","Kankal ki dhaal saamne se nahi tootegi, peeche se maaro!","Chaabi lo, darwaza kholo. Simple!"],
  np_robot:["Beep boop… drone se bach ke 😅","Laser band-chalu hota hai, time dekh ke nikalo!","Mere data ke hisaab se aap 99% gir jaoge 🤖"],
  np_goat:["Main bakri hoon, mujhe kuch nahi pata 😎","Badalon me baraf wala gola phenkta hai, sambhal ke!","Trust nothing. Bakri pe bhi nahi 🐐"]
};
var TROLLS={
  piano:"tr_piano", anvil:"tr_anvil", glove:"tr_glove", flagm:"tr_flagm", door:"tr_door1", banana:"tr_banana", chicken:"tr_chicken",
  cloud:"tr_cloud", mouth:"tr_mouth", thwomp:"tr_thwomp", laser:"tr_laser", coin:"tr_coin", sign:"tr_sign"
};

/* ===== v77 (Asad: "ek hi level me sab — Minecraft jaisa khodna/banana + Rambo jaisi bandook + Vector jaisa parkour + aakhir me Shadow Fight") =====
   Tasveerein: purani TN sheet (block, hero ke khodne/phisalne wale pose, dushman), Mini Jung sheet (bandook, dabba, dawai), heroes sheet (qaidi). */
var IMG2={}; function im2(src){ var i=IMG2[src]; if(!i){ i=new Image(); i.decoding="async"; i.src=src; IMG2[src]=i; } return i; }
var SA="/tn/a/", T25I=SA+"t25.webp", X25I=SA+"x25.webp", EN46I=SA+"en46.webp", TN7I=SA+"tn7.webp", H25I=SA+"h25.webp", JUNGI="/brand/ag_jung.webp?v=1", HERI="/brand/ag_heroes.webp?v=1";
var F_T25={"grass":[515,0,64,64],"dirt":[581,0,64,64],"stone":[647,0,64,64],"dstone":[713,0,64,64],"sand":[779,0,64,64],"snow":[845,0,64,64],"coal":[66,74,64,64],"copper":[132,74,64,64],"gold":[198,74,64,64],"dia":[264,74,64,64],"ruby":[330,74,64,64],"emer":[396,74,64,64],"plank":[594,74,64,64],"wood":[536,140,64,64],"leaves":[602,140,64,64],"sbrick":[462,74,64,64],"gravel":[0,74,64,64],"lrock":[911,0,64,64]}, F_X25={"crack":[112,503,110,61],"crack_l":[462,503,110,56],"ex_o":[430,224,110,97],"ex_f":[199,329,110,91],"bang":[0,224,110,103],"dust3":[423,329,110,87],"ex_rock":[819,425,110,69],"gem_g":[574,503,58,53],"gem_b":[634,503,59,52],"gem_p":[695,503,61,52]}, F_EN={"police":[0,0,109,150],"police2":[111,0,108,150],"swat2":[438,0,109,150],"gunman":[652,0,135,150],"beret":[549,0,101,150],"nin2":[222,152,120,150],"brute":[789,0,111,150]}, F_TN7={"gpad":[0,752,120,71],"bunker":[152,1755,150,87],"box_wood":[488,752,130,122],"crater":[608,1755,150,108],"boom":[760,1755,150,131]}, F_H25={"pick2":[372,0,198,150],"place":[572,0,164,150],"crawl":[0,456,180,150],"wslide":[900,304,84,150],"climb":[771,304,127,150],"roll":[805,152,190,150]};
var F_JG={"b_st":[0,0,107,150],"b_run":[109,0,116,150],"b_fly":[227,0,132,150],"r_st":[361,0,108,150],"r_run":[471,0,113,150],"r_fly":[586,0,137,150],"nade":[725,0,84,120],"ammo":[811,0,120,120],"axe":[933,0,90,120],"mace":[1025,0,93,120],"potion":[1120,0,68,120],"hp":[1190,0,120,113],"rock":[1312,0,120,94],"missile":[1434,0,120,94],"pistol":[1556,0,120,89],"smg":[1678,0,120,88],"mini":[1800,0,120,61],"laser":[1922,0,120,59],"snip":[0,152,120,47],"shot":[122,152,120,42]}, F_HR={"h0":[0,0,124,150],"h1":[126,0,149,150],"h2":[277,0,132,150],"h3":[411,0,150,150],"h4":[563,0,150,150],"h7":[715,0,136,150],"h10":[853,0,144,150],"h14":[999,0,144,150],"h15":[1145,0,129,150],"h16":[1276,0,143,150],"h18":[1421,0,149,150],"h20":[1572,0,130,150],"h22":[1704,0,116,150],"h6":[1822,0,150,149],"h19":[0,152,150,149],"h8":[152,152,150,147],"h12":[304,152,150,146],"h23":[456,152,150,142],"h17":[608,152,150,135],"h13":[760,152,150,132],"h5":[912,152,150,131],"h9":[1064,152,150,127],"h11":[1216,152,150,127],"h21":[1368,152,150,127]};
function drawA(c,src,F,n,x,y,hT,o){ var r=F[n], i=im2(src); if(!r||!ok(i)) return false; o=o||{}; var T=V.T, h=hT*T, w=o.w?o.w*T:h*r[2]/r[3];
  c.save(); c.translate(x*T,y*T); if(o.rot) c.rotate(o.rot); if(o.fl) c.scale(-1,1); if(o.a!=null) c.globalAlpha=o.a;
  c.drawImage(i,r[0],r[1],r[2],r[3],-w/2,o.bot?-h:-h/2,w,h); if(o.flash){ c.globalCompositeOperation="lighter"; c.globalAlpha=.55; c.drawImage(i,r[0],r[1],r[2],r[3],-w/2,o.bot?-h:-h/2,w,h); } c.restore(); return true; }
function drawBlk(c,src,F,n,tx,ty){ var r=F[n], i=im2(src); if(!r||!ok(i)) return false; var T=V.T; c.drawImage(i,r[0],r[1],r[2],r[3],tx*T-.5,ty*T-.5,T+1,T+1); return true; }
/* block: chot (hp); khodo to 🧱 milta hai, dhaatu se 🪙/💎 */
var BLK={m:{hp:1,col:"#8a5a2b"},p:{hp:2,col:"#8d8d95"},o:{hp:3,col:"#6b6b75"},k:{hp:1,col:"#c48a4a"},w:{hp:2,col:"#7a4a22"},l:{hp:1,col:"#3f9a3a"}};
var ORES={coal:{c:2,col:"#2b2b2b"},copper:{c:3,col:"#d07a3a"},gold:{c:6,col:"#ffd23f"},dia:{c:12,col:"#5ff2ff",gem:"gem_b"},ruby:{c:10,col:"#ff3b6b",gem:"gem_p"},emer:{c:10,col:"#3ddc84",gem:"gem_g"}};
var GUNS={pistol:{nm:"Pistol",dmg:1.1,rate:.3,sp:22,ammo:30,spr:.02,ic:"pistol"},smg:{nm:"SMG",dmg:.65,rate:.09,sp:24,ammo:80,spr:.07,ic:"smg"},shot:{nm:"Shotgun",dmg:.75,rate:.65,sp:19,ammo:18,pel:5,spr:.17,ic:"shot"},rock:{nm:"Rocket",dmg:4,rate:1,sp:12.5,ammo:6,boom:2.4,ic:"rock"}};
/* sipahi / police / ninja dushman (purani TN dushman sheet) */
var GED={police:{hp:2,w:.8,h:1.45,sp:1.1,c:5,gun:"pistol",sk:"police"},beret:{hp:3,w:.8,h:1.45,sp:1,c:6,gun:"shot",sk:"beret"},swat:{hp:4,w:.85,h:1.5,sp:.9,c:7,gun:"smg",sk:"swat2"},
  gunman:{hp:5,w:.95,h:1.5,sp:.8,c:8,gun:"smg",sk:"gunman"},ninja:{hp:2,w:.8,h:1.4,sp:3.4,c:5,sk:"nin2",melee:1},brute:{hp:7,w:1,h:1.55,sp:1.1,c:9,sk:"brute",melee:1}};
for(var gk in GED) ED[gk]=GED[gk];
var BOSSI="/brand/ag_boss.webp?v=1", F_BOSS={"lich":[0,0,211,230],"dragon":[213,0,223,230],"darkwiz":[438,0,208,230],"lava":[648,0,219,230],"iceking":[869,0,215,230],"pharaoh":[1086,0,229,230],"vampire":[1317,0,221,230],"doctor":[1540,0,189,230],"kraken":[1731,0,222,230],"robot":[0,232,230,226],"gorilla":[232,232,230,220],"golem":[464,232,230,212],"slime":[696,232,230,212],"crab":[928,232,230,209],"mech":[1160,232,230,209]};
var AGB=[["gorilla","Gussail Gorilla 🦍",["slam","charge","rocks"],0],["golem","Patthar Dev 🪨",["slam","rocks","slam"],0],["robot","Loha Robot 🤖",["charge","fire","charge"],0],["dragon","Aag Dragon 🐉",["fire","swoop","fire"],1],
  ["lava","Lava Raakshas 🌋",["fire","slam","rocks"],0],["iceking","Baraf Raja ❄️",["rocks","curse","slam"],0],["slime","Jelly Dev 🟢",["hop","slam","hop"],0],["pharaoh","Mummy Firaun 🏺",["curse","swing","curse"],0],
  ["crab","Kekda Raja 🦀",["charge","punch","charge"],0],["vampire","Khoon Chamgadad 🧛",["swoop","curse","swoop"],1],["mech","Jung Mech 🦾",["fire","charge","rocks"],0],["lich","Kankaal Jaadugar 💀",["curse","fire","curse"],0],
  ["darkwiz","Kaala Jaadugar 🧙",["curse","fire","rocks"],0],["doctor","Pagal Doctor 🧪",["pan","flame","pan"],0],["kraken","Samundri Dev 🐙",["tongue","slam","tongue"],0]];
AGB.forEach(function(a,i){ BOSS["ag_"+a[0]]={nm:a[1],hp:30+(i%5)*3,w:2.6,h:2.8,sp:a[3]?2.6:2,at:a[2],ag:a[0],fly:a[3]}; });
var DUELSK={gaon:"bat",ghati:"bru",jungle:"nin",qila:"skl",khaan:"bru",gufa:"skl",shehar:"bat",badal:"nin"};

/* ---------- level banana: Level N = kai map (Level 1 me 2), har map alag duniya ki tasveer. Same level = same naksha (seed). ---------- */
function rng(seed){ var s=(seed>>>0)||1; return function(){ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296; }; }
function mapsFor(L){ return Math.min(6,2+Math.floor((L-1)/2)); }
function themeOf(L,m){ return ((L-1)+m)%WORLDS.length; }
function bossOf(L,m){ var n=mapsFor(L), W=WORLDS[themeOf(L,m)];   /* v77 (Asad: "jyada se jyada boss"): har level ke aakhir me boss, L6+ beech me bhi */
  if(m===n-1) return L%5===0?W.bs:(L%2===0?"ag_"+AGB[((L/2)|0)%AGB.length][0]:W.mb);
  if(m>0&&(L>=20||(L>=12&&m===1)||(L>=6&&m===(n>>1)))) return (L+m)%2?W.mb:"ag_"+AGB[(L*3+m)%AGB.length][0];
  return ""; }
function oldMap(L,m){ return false; }   /* v77: purane engine wala 😈 map band — har level, har map yahi ek khel (Asad) */
var GENERIC_TR=["popspike","dropfloor","gapopen","flip","coin","piano","thwomp"];
function gen(L,m){
  var wi=themeOf(L,m), W=WORLDS[wi], R=rng(7919+L*1013+m*131), last=m===mapsFor(L)-1;
  var d=Math.min(1,.18+(L-1)/26+m*.04);
  var bossK=bossOf(L,m), first=L===1&&m===0;
  var HH=32, N=bossK?Math.round(66+Math.min(70,L*3)):first?150:Math.round(80+Math.min(80,L*4)+m*6);
  var g=[], y, x=0, f=21, ents=[], ore={}, NS={}, segs=0, keyAt=-1, doorDone=false, gateDone=false, cpDone=false, trolls=0, maxTr=Math.min(16,3+Math.floor(L*.6));
  for(y=0;y<HH;y++){ g.push([]); for(var i=0;i<N+70;i++) g[y].push(" "); }
  function col(xx,ff){ for(var yy=ff;yy<HH;yy++) g[yy][xx]="#"; }
  function put(xx,yy,ch){ if(yy>=0&&yy<HH&&xx>=0&&xx<g[0].length) g[yy][xx]=ch; }
  function ent(o){ ents.push(o); return o; }
  function pick(a){ return a[(R()*a.length)|0]; }
  function coinsLine(x0,n,yy){ for(var i=0;i<n;i++) ent({k:"coin",x:x0+i+.5,y:yy}); }
  function coinsArc(x0,n,yy){ for(var i=0;i<n;i++){ var t=i/(n-1||1); ent({k:"coin",x:x0+i+.5,y:yy-Math.sin(t*Math.PI)*2}); } }
  function enemy(xx,ff){ var t=pick(W.en), e=ED[t]; ent({k:"en",t:t,x:xx+.5,y:e.fly?ff-3:ff}); }
  function flat(len,opt){ opt=opt||{}; for(var i=0;i<len;i++) col(x+i,f);
    if(!opt.calm&&x>12&&len>=4&&R()<Math.min(.97,.55+d*.4+L*.01)){ enemy(x+((len/2)|0),f); if(L>=8&&len>=6&&R()<Math.min(.6,L*.03)) enemy(x+1,f); }
    if(!opt.calm&&R()<.45) coinsLine(x+1,Math.min(len-2,4),f-1.6);
    if(R()<.25) ent({k:"deco",t:R()<.5?"torch":"lantern",x:x+((R()*len)|0)+.5,y:f});
    x+=len; }
  function room(){ return 4+((R()*4)|0); }
  function troll(tt){ tt=tt||(R()<.55?pick(W.tr):pick(GENERIC_TR));
    if(tt==="dropfloor"||tt==="gapopen"){ for(var a=0;a<3;a++) col(x+a,f); var w=3+((R()*2)|0); for(var b=0;b<w;b++) put(x+3+b,f,"#"); ent({k:"troll",t:tt,x:x+3+w/2,y:f,x0:x+3,w:w}); x+=3+w; for(var c=0;c<3;c++) col(x+c,f); x+=3; }
    else if(tt==="popspike"){ for(var a2=0;a2<8;a2++) col(x+a2,f); ent({k:"troll",t:tt,x:x+4.5,y:f,w:2+((R()*2)|0)}); x+=8; }
    else if(tt==="laser"){ for(var a3=0;a3<8;a3++) col(x+a3,f); for(var yy7=0;yy7<f-3;yy7++) put(x+4,yy7,"#"); ent({k:"troll",t:tt,x:x+4.5,y:f}); x+=8; }
    else { for(var a4=0;a4<8;a4++) col(x+a4,f); ent({k:"troll",t:tt,x:x+4.5,y:f}); x+=8; }
    trolls++; }
  /* ===== v77 naye hisse ===== */
  function oreT(){ var q=R(); return q<.4?"coal":q<.62?"copper":q<.8?"gold":q<.88?"emer":q<.95?"ruby":"dia"; }
  function blk(xx,yy,ch){ put(xx,yy,ch); if(ch==="o") ore[xx+"_"+yy]=oreT(); }
  function stone(){ return R()<(.12+d*.1)?"o":"p"; }
  /* ⛏ pahaadi: mitti upar, andar patthar + dhaatu, kabhi andar chhupa sandook */
  function hill(){ var wv=7+((R()*4)|0), hp=3+((R()*3)|0), pk=-1;
    for(var i=0;i<wv;i++){ var hg=Math.max(1,Math.round(hp*Math.sin(Math.PI*(i+.5)/wv))); col(x+i,f); for(var yy=f-hg;yy<f;yy++) blk(x+i,yy,yy===f-hg?"m":stone()); if(hg>=3&&pk<0&&i>1&&R()<.5) pk=i; if(R()<.6) ent({k:"coin",x:x+i+.5,y:f-hg-.8}); }
    if(pk>=0){ put(x+pk,f-1," "); ent({k:"chest",t:R()<.5?"gold":"wood",x:x+pk+.5,y:f}); }
    x+=wv; NS.hill=(NS.hill|0)+1; }
  /* ⛏ band surang: upar chattan, khod ke hi nikal sakte ho */
  function tunnel(){ flat(2,{calm:1}); var len=3+((R()*2)|0);
    var top=first?0:Math.max(0,f-9); for(var i=0;i<len;i++){ col(x+i,f); for(var yy=top;yy<f-3;yy++) put(x+i,yy,"#"); for(var y2=f-3;y2<f;y2++) blk(x+i,y2,R()<.55?"m":stone()); }
    ent({k:"hint",t:"pick",x:x-.5,y:f-2.2}); x+=len; flat(3,{calm:1}); NS.tun=1; }
  /* 🧱 pul: lambi khaai, pehle 🧱 ka dabba — block rakh ke pul banao (ya jetpack) */
  function bridge(){ flat(3,{calm:1}); ent({k:"bcrate",x:x-1.5,y:f}); var gap=7+((R()*3)|0); for(var i=0;i<gap;i++) ent({k:"coin",x:x+i+.5,y:f-.6}); x+=gap; flat(4); NS.br=1; }
  /* 🧱 oonchi deewar: seedhi nahi — block ki seedhi banao / khodo / jetpack */
  function wall(){ flat(3,{calm:1}); ent({k:"bcrate",x:x-1.5,y:f}); var rise=5+((R()*2)|0); f=clamp(f-rise,8,27); for(var i=0;i<5;i++){ col(x+i,f); if(i<2) for(var yy=f;yy<f+rise;yy++) blk(x+i,yy,yy<f+2?"m":stone()); } ent({k:"coin",x:x+2.5,y:f-1}); x+=5; flat(3); NS.wl=1; }
  /* 🔫 morcha (Rambo): bandook, aad, sipahi, barood ke peepe, qaidi */
  function war(){ var len=17+((R()*4)|0), x0=x; for(var i=0;i<len;i++) col(x+i,f);
    var gl=L<3?"pistol":L<6?(R()<.5?"smg":"pistol"):L<9?(R()<.5?"shot":"smg"):["smg","shot","rock"][(R()*3)|0];
    ent({k:"gun",t:gl,x:x+1.5,y:f-.6});
    blk(x+5,f-1,"p"); if(R()<.6) blk(x+5,f-2,"p"); blk(x+12,f-1,"p");
    var pool=L<3?["police","police"]:L<6?["police","beret","ninja"]:L<10?["beret","swat","ninja","brute"]:["swat","gunman","ninja","brute","beret"], n=Math.min(7,2+((L/3)|0));
    for(var e=0;e<n;e++){ var ex=x+7+e*((len-9)/Math.max(1,n-1)); ent({k:"en",t:pool[(R()*pool.length)|0],x:Math.min(x+len-1.5,ex)+.5,y:f}); }
    if(R()<.75){ var px=x+8; for(var q=0;q<4;q++) put(px+q,f-4,"="); put(px-1,f-1,"H"); put(px-1,f-2,"H"); put(px-1,f-3,"H"); put(px-1,f-4,"H"); ent({k:"en",t:pool[(R()*pool.length)|0],x:px+2,y:f-4}); }
    ent({k:"barrel",x:x+9.5,y:f}); if(R()<.6) ent({k:"barrel",x:x+14.5,y:f});
    if(R()<.55) ent({k:R()<.5?"ammo":"med",x:x+6.5,y:f-2});
    if(R()<.6||first) ent({k:"cage",x:x+len-2,y:f,hr:"h"+((R()*24)|0)});
    x+=len; NS.war=(NS.war|0)+1; }
  /* 🏃 parkour: jhuk ke surang (neeche chhed), kood-kood (vault), uchhaal-pad, deewar-kood */
  function slideT(){ flat(3,{calm:1}); var len=4+((R()*3)|0); ent({k:"hint",t:"down",x:x+.5,y:f-2.4});
    for(var i=0;i<len;i++){ col(x+i,f); for(var yy=Math.max(0,f-6);yy<f-1;yy++) put(x+i,yy,"#"); ent({k:"coin",x:x+i+.5,y:f-.5}); }
    x+=len; flat(3,{calm:1}); NS.sl=1; }
  function hurdles(){ var len=15; for(var i=0;i<len;i++) col(x+i,f); [3,7,11].forEach(function(o){ blk(x+o,f-1,R()<.5?"p":"k"); coinsArc(x+o-1,3,f-2.2); }); x+=len; NS.hu=1; }
  function boostGap(){ flat(4,{calm:1}); ent({k:"boost",x:x-1.5,y:f}); var gap=7+((R()*2)|0); coinsArc(x,gap,f-3.5); x+=gap; flat(5); NS.bo=1; }
  function shaft(){ var hgt=7; for(var i=0;i<4;i++) col(x+i,f); for(var yy=f-hgt;yy<f;yy++){ put(x,yy,"#"); put(x+3,yy,"#"); } for(var c2=0;c2<4;c2++) ent({k:"coin",x:x+1.5+(c2%2),y:f-1.5-c2*1.6});
    var nf=f-hgt; for(var k=0;k<3;k++) col(x+3+k,nf); x+=1; put(x-1,f-1," "); /* andar ghuso */ x+=5; f=nf; flat(3); NS.sh=1; }
  function newSeg(){ var c=[]; if((NS.hill|0)<2) c.push("hill","hill"); if(!NS.war||(NS.war<2&&L>3)) c.push("war","war");
    if(L>=2&&!NS.tun) c.push("tunnel"); if(L>=2&&!NS.br) c.push("bridge"); if(L>=3&&!NS.wl) c.push("wall"); if(L>=2&&!NS.sl) c.push("slide"); if(!NS.hu) c.push("hurdles"); if(L>=3&&!NS.bo) c.push("boost"); if(L>=4&&!NS.sh&&f>14) c.push("shaft");
    if(!c.length) return false; var q=pick(c); ({hill:hill,war:war,tunnel:tunnel,bridge:bridge,wall:wall,slide:slideT,hurdles:hurdles,boost:boostGap,shaft:shaft})[q](); return true; }
  /* shuru */
  for(;x<7;x++) col(x,f);
  if(R()<.6||first) ent({k:"npc",t:W.np,x:3.5,y:f});
  var start={x:1.6,y:f};
  var target=bossK?N-30:N-10, Q=first?["flat","troll:chicken","pit","flat","hurdles","hill","spring","troll:popspike","flat","war","slide","troll:dropfloor","stairs","bridge"]:[];
  while(x<target){
    var r=R(), lo=f<10, hi=f>25, q=Q.shift();
    segs++;
    if(q){ if(q==="flat") flat(5); else if(q.indexOf("troll:")===0) troll(q.slice(6)); else if(q==="pit"){ coinsArc(x,3,f-1.5); x+=3; flat(4,{calm:1}); }
      else if(q==="spring"){ col(x,f); col(x+1,f); put(x+1,f-1,"S"); coinsArc(x+2,4,f-5); x+=2; for(var sp=0;sp<5;sp++) col(x+sp,f); x+=1; f-=3; for(var sp2=0;sp2<5;sp2++) col(x+sp2,f); x+=5; }
      else if(q==="stairs"){ f-=1; flat(3,{calm:1}); f-=1; flat(4,{calm:1}); }
      else if(q==="hill"){ hill(); tunnel(); } else if(q==="war") war(); else if(q==="slide") slideT(); else if(q==="hurdles") hurdles(); else if(q==="bridge") bridge();
      continue; }
    if(N>70&&segs===Math.round((target/12)/2)&&!cpDone){ flat(4,{calm:1}); ent({k:"cp",x:x-2+.5,y:f}); cpDone=true; continue; }
    if(x>14&&R()<.34&&newSeg()) continue;
    if(trolls<maxTr&&x>8&&R()<.25+d*.3){ troll(); continue; }
    if(r<.12){ flat(room()); }
    else if(r<.24){ var up=hi||(!lo&&R()<.55), a=1+(R()<.45?1:0); f+=up?-a:a; flat(3+((R()*3)|0)); }
    else if(r<.34){ var up2=hi||(!lo&&R()<.5), Ln=2+((R()*2)|0);
      for(var s=0;s<Ln;s++){ if(up2){ col(x,f); put(x,f-1,"/"); f-=1; } else { put(x,f,"\\"); col(x,f+1); f+=1; } if(R()<.5) ent({k:"coin",x:x+.5,y:f-1.2}); x++; }
      flat(3); }
    else if(r<.52){ var gap=2+((R()*(2+d*3.5))|0), nf=clamp(f+((R()*3)|0)-1,9,26);
      if(gap<=4){ coinsArc(x,gap,Math.min(f,nf)-1.5); x+=gap; f=nf; flat(4); }
      else { var how=R();
        if(how<.33){ for(var k2=0;k2<gap;k2++) put(x+k2,f,"C"); coinsLine(x,gap,f-1.5); x+=gap; flat(4); }
        else if(how<.66){ ent({k:"mover",x0:x+.2,x1:x+gap-2.2,y:f,w:2,sp:2+d*2}); coinsLine(x+1,gap-2,f-2); x+=gap; flat(4); }
        else { put(x-1,f-1,"S"); coinsArc(x,gap,f-5); x+=gap+1; f=clamp(f-2,9,26); flat(4); } } }
    else if(r<.62&&f>12){ var rise=3+((R()*3)|0), aid=R(); col(x,f);
      if(aid<.45){ for(var yy2=f-rise;yy2<f;yy2++) put(x,yy2,"H"); }
      else if(aid<.75){ put(x,f-rise-3,"F"); for(var yy3=f-rise-2;yy3<f;yy3++) put(x,yy3,"|"); }
      else { put(x,f-1,"S"); }
      ent({k:"coin",x:x+.5,y:f-rise-1}); x++; f-=rise; flat(4+((R()*3)|0)); }
    else if(r<.68&&f<23){ var fall=3+((R()*3)|0); f=clamp(f+fall,9,27); for(var q2=0;q2<3;q2++) ent({k:"coin",x:x+.5,y:f-1-q2*1.2}); flat(4); }
    else if(r<.82){ var len=10+((R()*4)|0), top=f-4, x0=x;
      for(var i2=0;i2<len;i2++) col(x+i2,f);
      for(var yy4=top;yy4<f;yy4++) put(x+1,yy4,"H");
      for(var i3=2;i3<len-1;i3++) put(x+i3,top,"=");
      coinsLine(x+3,Math.min(5,len-5),top-1.2);
      var up3=R();
      if(keyAt<0&&!doorDone&&x>16&&L>2){ ent({k:"key",x:x+len-3+.5,y:top-.2}); keyAt=x; }
      else if(up3<.35) ent({k:"chest",t:R()<.3?"gold":"wood",x:x+len-3+.5,y:top});
      else if(up3<.55){ put(x+len-2,top-1,"B"); put(x+len-2,top-2,"B"); ent({k:"chest",t:"secret",x:x+len-1+.5,y:top,secret:1}); put(x+len-1,top,"="); }
      else if(up3<.75) ent({k:"chest",t:"mimic",x:x+len-3+.5,y:top});
      if(R()<.75) enemy(x0+((len/2)|0),f);
      if(R()<.5) put(x+5,f-1,"^");
      x+=len; }
    else if(r<.88){ for(var i4=0;i4<7;i4++) col(x+i4,f); put(x+3,f-1,"^"); if(R()<.5+d*.4) put(x+4,f-1,"^"); coinsArc(x+2,4,f-2.5); x+=7; }
    else if(r<.93&&keyAt>=0&&!doorDone){ for(var i5=0;i5<6;i5++) col(x+i5,f); for(var yy5=0;yy5<f-3;yy5++) put(x+3,yy5,"#"); put(x+3,f-3,"D"); put(x+3,f-2,"D"); put(x+3,f-1,"D"); doorDone=true; x+=6; }
    else if(r<.97&&!gateDone&&x>20){ for(var i6=0;i6<7;i6++) col(x+i6,f); ent({k:"lever",x:x+1.5,y:f}); for(var yy6=0;yy6<f-3;yy6++) put(x+5,yy6,"#"); put(x+5,f-3,"G"); put(x+5,f-2,"G"); put(x+5,f-1,"G"); gateDone=true; x+=7; }
    else flat(room());
  }
  if(!NS.war) war(); if(!NS.hill) hill();
  if(bossK){ flat(3,{calm:1}); var a0=x; for(var i8=0;i8<26;i8++) col(x+i8,f);
    for(var yy8=0;yy8<f;yy8++) put(x+26,yy8,"#"); col(x+26,0);
    ent({k:"arena",x0:a0,x1:a0+26,y:f}); ent({k:"boss",t:bossK,x:a0+19,y:f}); x+=27; }
  else { if(last&&R()<.4+d*.4){ flat(3,{calm:1}); ent({k:"troll",t:"flagm",x:x-1.5,y:f}); }
    flat(4,{calm:1});
    if(last){ for(var i11=0;i11<14;i11++) col(x+i11,f); ent({k:"duel",x:x+7.5,y:f}); x+=14; }   /* v77: har level ke aakhir me 🥊 saaya-ladai */
    else { for(var i9=0;i9<6;i9++) col(x+i9,f); ent({k:"exit",x:x+3.5,y:f}); x+=6; }
    for(var i10=0;i10<6;i10++){ col(x,f); x++; } }
  var Wd=x+2; for(y=0;y<HH;y++) g[y].length=Wd;
  return {g:g,W:Wd,H:HH,ents:ents,start:start,boss:bossK,wi:wi,L:L,m:m,ore:ore};
}
/* 🌍 v72 KHULA SANSAAR (open world): kai duniya (Gaon, Jungle, ...) ek hi lambe raaste me jodi —
   beech me koi "level khatam" nahi, har duniya ke milne par seedhi dhalaan + checkpoint 🏮.
   Net search (open world web games): duniya ko zone/chunk me baanto, sirf paas wali cheez chalao. */
var OW=null;
function genWorld(){ var parts=[], n=OW.n, i, L, P;
  for(i=0;i<n;i++){ L=OW.L+i*2; var lastP=i===n-1; if(!lastP) while(bossOf(L,0)) L++; parts.push(gen(L,lastP?Math.max(0,mapsFor(L)-1):0)); }
  var HH=parts[0].H, g=[], ents=[], zones=[], ore={}, x0=0, fe=21, y;
  for(y=0;y<HH;y++) g.push([]);
  function topAt(Q,xx){ for(var yy=0;yy<HH;yy++){ if(Q.g[yy][xx]==="#") return yy; } return HH-2; }
  parts.forEach(function(Q,pi){ var w=pi<parts.length-1?Q.W-2:Q.W;
    if(pi>0){ var fb=topAt(Q,1), f2=fe;   /* do duniya ke beech dhalaan (gen jaise "/" "\\" tile) — bina kude chal ke paar */
      function pc(sf,sr,ch){ for(y=0;y<HH;y++) g[y].push(y>=sf?"#":y===sr?ch:" "); x0++; }
      pc(f2,-1,""); pc(f2,-1,"");
      while(f2>fb){ pc(f2,f2-1,"/"); f2--; }
      while(f2<fb){ pc(f2+1,f2,"\\"); f2++; }
      pc(fb,-1,""); pc(fb,-1,""); }
    zones.push({x:x0,wi:Q.wi}); if(Q.ore) for(var ok2 in Q.ore){ var pp=ok2.split("_"); if(+pp[0]<w) ore[(+pp[0]+x0)+"_"+pp[1]]=Q.ore[ok2]; }
    for(y=0;y<HH;y++) for(var xx=0;xx<w;xx++) g[y].push(Q.g[y][xx]);
    Q.ents.forEach(function(e){ var o={}, q; for(q in e) o[q]=e[q]; ["x","x0","x1"].forEach(function(p){ if(typeof o[p]==="number") o[p]+=x0; });
      if(o.k==="exit"||(o.k==="flag"&&pi<parts.length-1)) o.k="cp"; ents.push(o); });
    fe=topAt(Q,w-3); x0+=w; });
  var last=parts[parts.length-1];
  return {g:g,W:x0,H:HH,ents:ents,start:{x:parts[0].start.x,y:parts[0].start.y},boss:last.boss,wi:parts[0].wi,L:OW.L,m:0,zones:zones,ore:ore};
}
function owZone(){ var zz=G.L.zones, zi=0, q; for(q=0;q<zz.length;q++) if(G.h.x>=zz[q].x) zi=q;
  if(G.zi!==zi){ var first=G.zi==null; G.zi=zi; G.wi=zz[zi].wi; G.W=WORLDS[G.wi]; if(!first){ toast("📍 "+G.W.nm+" · "+(zi+1)+"/"+zz.length); SND.door&&SND.door(); } } }
function startWorld(){ var L=Math.max(1,curLv()), sv2=S.owSave; OW={L:Math.max(1,L-3),n:Math.min(9,5+Math.floor(L/6))};
  if(sv2&&sv2.L&&sv2.n){ OW={L:sv2.L,n:sv2.n}; }
  newLevel(sv2&&sv2.lv?sv2.lv:Math.max(1,L-1));
  if(sv2&&sv2.x){ G.cp={x:sv2.x,y:sv2.y}; G.cpOn=1; G.ents.forEach(function(e){ if(e.k==="cp"&&e.x<=sv2.x+.1) e.on=1; if(e.k==="coin"&&e.x<sv2.x) e.gone=1; if(e.k==="chest"&&e.x<sv2.x&&e.t!=="mimic") e.open=1; }); respawn(); setTimeout(function(){ toast("📍 Jahan chhoda tha wahin se — "+G.W.nm); },600); } G.maps=1; G.ow=1; G.zi=null; scr(null); hudSync(); bossBar(); last=0; preload(); G.fade=1; G.fadeDir=-1;
  try{ X().musStart&&X().musStart(); }catch(e){} toast("🌍 Khula Sansaar — "+OW.n+" duniya, ek raasta! 🏮 checkpoint par wapas aaoge"); }

/* ---------- khel ki halat ---------- */
var G=null, V={W:0,H:0,dpr:1,T:48,cv:null,cx:null,rot:false};
var IN={L:0,R:0,U:0,D:0,J:0,A:0,Jp:0,Ap:0,Dp:0,Pp:0};
var GRAV=40, fl=Math.floor;
function solidCh(c){ return c==="#"||c==="C"||c==="B"||c==="D"||c==="G"||c==="F"||c==="S"||c==="m"||c==="p"||c==="o"||c==="k"||c==="w"||c==="l"; }
function cell(x,y){ var L=G.L; if(y<0||y>=L.H) return " "; if(x<0||x>=L.W) return "#"; return L.g[y][x]; }
function setCell(x,y,c){ var L=G.L; if(y>=0&&y<L.H&&x>=0&&x<L.W) L.g[y][x]=c; }
function isLad(c){ return c==="H"||c==="|"; }

/* Level = kai map. G level ki halat rakhta hai, G.L abhi wala map */
function newLevel(L){
  var hpMax=3+(S.hpUp|0);
  G={lv:L,m:0,maps:mapsFor(L),deaths:0,time:0,coinsLv:0,coinsTot:0,hits:0,kills:0,chests:0,chestTot:0,secret:0,got:{},seen:{},fadeDir:-1,
     t:0,hs:0,shake:0,ents:[],fx:[],pr:[],txt:[],cam:{x:0,y:0},state:"play",cmb:0,cmbT:0,pet:null,id:1,fade:1,hpMax:hpMax,amb:[],blocks:0,gun:null,freed:0,mined:0};
  loadMap(0);
}
function loadMap(m){
  var L=OW?genWorld():gen(G.lv,m), wi=L.wi, W=WORLDS[wi], sc=1+(G.lv-1)*.06, hpMax=G.hpMax; G.eSpd=1+Math.min(.65,(G.lv-1)*.025);
  G.m=m; G.L=L; G.W=W; G.wi=wi; G.ents=[]; G.fx=[]; G.pr=[]; G.txt=[]; G.crumb={}; G.bwall={}; G.ore=L.ore||{}; G.bk={}; G.lit=null; G.boss=null; G.arena=null; G.key=0; G.flip=0; G.spr=null; G.zap=null;
  G.cp={x:L.start.x,y:L.start.y}; G.state="play"; G.failShown=0;
  var pw=G.h&&G.h.pw;
  G.h={x:L.start.x,y:L.start.y,vx:0,vy:0,w:.6,h:1.35,face:1,gr:false,pgr:false,coy:0,jb:0,climb:"",jet:1+(S.fuelUp|0)*.35,jetMax:1+(S.fuelUp|0)*.35,jetOn:0,jumpHeld:0,
     dashT:0,dashCD:0,airDash:1,atkT:0,atkCD:0,combo:0,lastAtk:-9,hitSet:{},inv:.8,hp:hpMax,max:hpMax,kbT:0,slip:0,dead:0,deadT:0,wall:0,on:null,landT:0,pw:pw||null,shield:(S.ab&&S.ab.sh)?1:0,magnet:0,slow:0,anim:"idle",at:0,face2:"",faceT:0};
  G.h.shT=0;   /* v33.4 shakti: kavach dobara banta hai (Kavach level 2+) */
  L.ents.forEach(function(o,ix){ var e=null, uid=m+"_"+ix;
    if(o.k==="coin"){ if(G.got[uid]) return; e={k:"coin",x:o.x,y:o.y,bob:Math.random()*6}; if(!G.seen[uid]){ G.seen[uid]=1; G.coinsTot++; } }
    else if(o.k==="cage"||o.k==="barrel"){ e={}; for(var k3 in o) e[k3]=o[k3]; e.hp=o.k==="cage"?3:1; if(o.k==="cage"&&G.got[uid]) return; }
    else if(o.k==="en"){ var d=ED[o.t]; e={k:"en",t:o.t,x:o.x,y:o.y,y0:o.y,x0:o.x,w:d.w,h:d.h,hp:d.hp*sc,max:d.hp*sc,face:-1,vx:0,vy:0,st:"idle",tm:1+Math.random(),fly:!!d.fly,dead:0,hitT:0,frz:0,stun:0,burn:0,gr:false}; }
    else if(o.k==="chest"){ e={k:"chest",t:o.t,x:o.x,y:o.y,open:G.got[uid]?1:0,hp:o.t==="mimic"?4:0,secret:o.secret,dead:G.got[uid]&&o.t==="mimic"?1:0}; if(o.t!=="mimic"&&!G.seen[uid]){ G.seen[uid]=1; G.chestTot++; } }
    else if(o.k==="mover"){ e={k:"mover",x:o.x0,y:o.y,x0:o.x0,x1:o.x1,w:o.w,sp:o.sp,dir:1,dx:0}; }
    else if(o.k==="boss"){ var b=BOSS[o.t], bh=b.hp*(1+(G.lv-1)*.07)*(G.m<G.maps-1?.75:1); e={k:"boss",t:o.t,x:o.x,y:o.y,w:b.w,h:b.h,hp:bh,max:bh,face:-1,vx:0,vy:0,st:"sleep",tm:0,dead:0,hitT:0,fly:!!b.fly,ai:0,ph:1,frz:0,stun:0,burn:0}; G.boss=e; if(!b.ag) im(o.t); else im2(BOSSI); }
    else if(o.k==="arena"){ G.arena={x0:o.x0,x1:o.x1,y:o.y,on:0}; }
    else { e={}; for(var k in o) e[k]=o[k]; if(e.k==="troll"){ e.st=0; e.tm=0; e.y0=e.y; } if(e.k==="key") e.bob=0; }
    if(e){ e.id=G.id++; e.uid=uid; G.ents.push(e); } });
  if(S.pet&&PETS[S.pet]) G.pet={t:S.pet,x:G.h.x-1,y:G.h.y-1.5,cd:2,st:0,tm:0,tgt:null,face:1};
  [T25I,X25I,EN46I,TN7I,H25I,JUNGI,HERI].forEach(im2); try{ if(!window.YUDH){ var ys=document.createElement("script"); ys.src="/tn/yudh.js?v=77"; document.head.appendChild(ys); } }catch(e4){}
  ["hero","en","it","pet","t_"+W.id,"bg_"+W.id].concat(S.skin==="nj"?["hero_nj"]:[]).concat(W.ensp?["g_en"]:[]).concat(W.houses?["hs44"]:[]).forEach(im);
  G.amb=[]; camSnap(); try{ hudSync(); bossBar(); }catch(e){}
  if(oldMap(G.lv,m)){ G.state="old"; setTimeout(function(){ startOldMap(); },350); }
}
function nextMap(){ if(!G||G.state!=="play") return; G.state="trans"; G.fadeDir=1; SND.door(); }
function camView(){ return {w:V.W/V.T,h:V.H/V.T}; }
function camSnap(){ var v=camView(), h=G.h; G.cam.x=clamp(h.x-v.w*.4,0,Math.max(0,G.L.W-v.w)); G.cam.y=clamp(h.y-v.h*.62,-3,G.L.H-v.h); }
function camUpd(dt){ var v=camView(), h=G.h, lx=h.face*1.6;
  var tx=clamp(h.x+lx-v.w*.45,0,Math.max(0,G.L.W-v.w)), ty=clamp(h.y-v.h*.62,-3,G.L.H-v.h);
  if(G.arena&&G.arena.on){ tx=clamp(G.arena.x0+13-v.w/2,0,Math.max(0,G.L.W-v.w)); }
  var k=1-Math.exp(-6*dt), k2=1-Math.exp(-4.5*dt); G.cam.x+= (tx-G.cam.x)*k; G.cam.y+=(ty-G.cam.y)*k2; }

/* ---------- fx ---------- */
function fx(n,x,y,o){ o=o||{}; G.fx.push({n:n,x:x,y:y,t:0,d:o.d||.4,s:o.s||1,s1:o.s1==null?(o.s||1)*1.3:o.s1,vx:o.vx||0,vy:o.vy||0,rot:o.rot||0,vr:o.vr||0,fl:o.fl||0,a:o.a==null?1:o.a,g:o.g||0,add:o.add||0,tile:o.tile}); if(G.fx.length>160) G.fx.shift(); }
function ptxt(){ }   /* v33: khel ke beech koi likhai nahi (Asad) */
function shake(a){ G.shake=Math.max(G.shake,a); }
function face(f,t){ G.h.face2=f; G.h.faceT=t||1.2; }
function debris(x,y,n,tile){ for(var i=0;i<(n||6);i++) fx(tile||"hx2_dust",x+(Math.random()-.5)*.8,y-(Math.random()*.8),{d:.6+Math.random()*.4,s:.25+Math.random()*.2,s1:.1,vx:(Math.random()-.5)*6,vy:-3-Math.random()*5,g:20,vr:(Math.random()-.5)*12}); }

/* ---------- takkar (collision) ---------- */
function oneWay(tx,ty){ var c=cell(tx,ty); if(c==="=") return true; if(isLad(c)&&!isLad(cell(tx,ty-1))&&c==="H") return true; return false; }
function moveX(o,dx,step){ o.x+=dx; if(!dx) return 0; var hw=o.w/2, y0=o.y-o.h+.02, y1=o.y-.003, tx=dx>0?fl(o.x+hw-1e-5):fl(o.x-hw);
  for(var ty=fl(y0);ty<=fl(y1);ty++){ if(!solidCh(cell(tx,ty))) continue;
    if(step&&o.gr&&ty===fl(y1)&&o.y-ty<.6&&!solidCh(cell(tx,ty-1))&&!solidCh(cell(tx,ty-2))){ o.y=ty; continue; }
    if(dx>0) o.x=tx-hw-1e-4; else o.x=tx+1+hw+1e-4; o.vx=0; return dx>0?1:-1; }
  return 0; }
function moveY(o,dy,drop){ var py=o.y; o.y+=dy; var hw=o.w/2-.03, x0=fl(o.x-hw), x1=fl(o.x+hw-1e-5);
  if(dy>0){ var r=fl(o.y-1e-6);
    for(var tx=x0;tx<=x1;tx++){ var c=cell(tx,r);
      if(solidCh(c)||(!drop&&oneWay(tx,r)&&py<=r+.02)){ o.y=r; o.vy=0; o.gr=true; o.land={x:tx,y:r,c:c}; return 1; } }
  } else if(dy<0){ var r2=fl(o.y-o.h);
    for(var tx2=x0;tx2<=x1;tx2++){ if(solidCh(cell(tx2,r2))){ o.y=r2+1+o.h; o.vy=0; o.bonk={x:tx2,y:r2}; return -1; } } }
  return 0; }
function slopeSnap(o){ var cx=fl(o.x), best=null;
  for(var r=fl(o.y)-1;r<=fl(o.y)+1;r++){ var c=cell(cx,r); if(c!=="/"&&c!=="\\") continue;
    var fx2=o.x-cx, sy=c==="/"?r+1-fx2:r+fx2;
    if(o.vy>=-.01&&o.y>=sy-(o.pgr?.5:.04)&&o.y<=sy+.75) best=sy; }
  if(best!=null){ o.y=best; o.vy=0; o.gr=true; return true; } return false; }
function overlap(a,b){ return Math.abs(a.x-b.x)<(a.w+b.w)/2&&a.y>b.y-b.h&&b.y>a.y-a.h; }
function boxHit(o,x0,y0,x1,y1){ return o.x+o.w/2>x0&&o.x-o.w/2<x1&&o.y>y0&&o.y-o.h<y1; }

/* ---------- hero ---------- */
function hurt(dir,why){ var h=G.h; if(h.dead||h.inv>0||h.dashT>0||G.state!=="play") return false;
  if(h.shield>0){ h.shield=0; fx("hx2_parry",h.x,h.y-.7,{s:1.2,d:.35,add:1}); SND.block(); h.inv=.8; return false; }
  h.hp--; G.hits++; h.inv=1.3; h.vx=(dir||-h.face)*7; h.vy=-9; h.kbT=.28; h.climb=""; h.jetOn=0; SND.hurt(); shake(.35); face(Math.random()<.5?"fc_cry":"fc_shock",1.3);
  fx("hx2_spark",h.x,h.y-.8,{s:.9,d:.25,add:1});
  if(h.hp<=0) die(); hudSync(); return true; }
/* jaal / kaante / khaai = seedha maut, jaldi wapas map ki shuruaat (ya checkpoint) se */
function kill(){ var h=G.h; if(h.dead||G.state!=="play") return false; if(h.shield>0&&!G.pitting){ h.shield=0; h.inv=1; fx("hx2_parry",h.x,h.y-.7,{s:1.3,d:.35,add:1}); SND.block(); h.vy=-12; return false; } die(); return true; }
function die(){ var h=G.h; if(h.dead) return; h.dead=1; h.deadT=0; h.vy=-11; h.vx=0; h.hp=0; G.state="dead"; G.deaths++; S.deaths=(S.deaths|0)+1; sv();
  SND.fail(); shake(.45); fx("hx2_boom",h.x,h.y-.7,{s:1.4,d:.4,add:1}); debris(h.x,h.y-.6,8,"hx2_dust"); setTimeout(function(){ funny(.9); },250); face("fc_dizzy",3);
  G.ents.forEach(function(e){ if(e.k==="npc") e.laugh=1.6; }); hudSync(); }
function respawn(){ var h=G.h; h.x=G.cp.x; h.y=G.cp.y; h.vx=h.vy=0; h.climb=""; h.inv=1.6; h.on=null; camSnap(); }
function pitFall(){ G.pitting=1; kill(); G.pitting=0; }
function heroStep(dt){
  var h=G.h; h.pgr=h.gr; h.gr=false; h.land=null; h.bonk=null;
  if(h.dead){ h.deadT+=dt; return; }
  if(h.inv>0) h.inv-=dt; if(h.kbT>0) h.kbT-=dt; if(h.gunCD>0) h.gunCD-=dt; if(h.place>0) h.place-=dt; if(h.dashCD>0) h.dashCD-=dt; if(h.atkCD>0) h.atkCD-=dt; if(h.faceT>0) h.faceT-=dt;
  if(h.shield>0) h.shield-=dt; if(h.magnet>0) h.magnet-=dt; if(h.slow>0) h.slow-=dt; if(h.landT>0) h.landT-=dt;
  var mx=(IN.R?1:0)-(IN.L?1:0); if(G.flip>0){ G.flip-=dt; mx=-mx; } if(h.slip>0){ h.slip-=dt; mx=h.slipDir; }
  if(IN.Jp) h.jb=.14; else h.jb-=dt; h.coy-=dt;
  /* seedhi / rassi */
  var cc=cell(fl(h.x),fl(h.y-.55)), cf=cell(fl(h.x),fl(h.y+.02));
  if(h.ropeCD>0) h.ropeCD-=dt;
  if(!h.climb&&h.dashT<=0&&((isLad(cc)&&IN.U)||(cc==="|"&&!h.pgr&&h.vy>-3&&!(h.ropeCD>0)&&!IN.D)||(IN.D&&cf==="H"&&h.pgr&&!isLad(cell(fl(h.x),fl(h.y-.1)))))){ h.climb=isLad(cc)?cc:cf; h.vx=0; h.vy=0; h.x=fl(h.x)+.5; h.jetOn=0; if(cf==="H"&&!isLad(cc)) h.y+=.1; }
  if(h.climb){
    var dir=(IN.D?1:0)-(IN.U?1:0); h.vy=dir*5.2; h.vx=0; h.at+=Math.abs(dir)*dt;
    h.y+=h.vy*dt;
    var c2=cell(fl(h.x),fl(h.y-.01));
    if(dir<0&&!isLad(c2)){ if(isLad(cell(fl(h.x),fl(h.y-.01)+1))&&!isLad(cell(fl(h.x),fl(h.y-.55)))&&h.climb==="H"){ h.y=fl(h.y-.01)+1; h.climb=""; h.gr=true; } else if(!isLad(cell(fl(h.x),fl(h.y-.6)))) h.y=fl(h.y-.01)+1; }
    if(dir>0&&solidCh(cell(fl(h.x),fl(h.y)))){ h.y=fl(h.y); h.climb=""; h.gr=true; }
    if(!isLad(cell(fl(h.x),fl(h.y-.5)))&&!isLad(cell(fl(h.x),fl(h.y-.01)))&&h.climb){ h.climb=""; }
    if(h.jb>0){ h.climb=""; h.vy=-12; h.vx=mx*6; h.jb=0; h.jumpHeld=1; h.ropeCD=.4; SND.jump(); }
    else if(mx&&!IN.U&&!IN.D){ h.climb=""; h.face=mx; h.vx=mx*3; h.ropeCD=.4; }
    if(h.climb) return;
  }
  /* chalna */
  var AB=S.ab||{}, W=WP[S.wp]||WP.wood, maxv=7.3*(1+.07*(AB.spd|0))*(h.slow>0?.6:1)*(h.boostT>0?2:1)*(h.slideT>0?1.25:1);
  if((AB.sh|0)>=2&&!h.shield){ h.shT=(h.shT||0)+dt; if(h.shT>=(AB.sh>=3?16:28)){ h.shT=0; h.shield=1; SND.lvlup&&SND.lvlup(); } }
  if(h.dashT>0){ h.dashT-=dt; h.vx=h.face*17; h.vy=0; if(Math.random()<.5) fx("hx2_dust",h.x-h.face*.6,h.y-.4,{s:.35,s1:.1,d:.3,a:.6}); }
  else if(h.kbT>0){ h.vx-=h.vx*3*dt; }
  else { var acc=h.pgr?70:40;
    if(mx){ if(h.slip<=0) h.face=mx; h.vx+=mx*acc*dt; if(Math.abs(h.vx)>maxv&&h.slip<=0) h.vx=Math.sign(h.vx)*maxv; }
    else { var fr=h.pgr?55:9; h.vx-=Math.sign(h.vx)*Math.min(Math.abs(h.vx),fr*dt); } }
  if(h.slip>0) h.vx=h.slipDir*9;
  /* kood / jetpack / deewar */
  if(h.jb>0&&(h.pgr||h.coy>0)&&h.dashT<=0){ h.vy=-14.2*(1+.04*((S.ab&&S.ab.jmp)|0)); h.jb=0; h.coy=0; h.jumpHeld=1; h.jetOn=0; SND.jump(); fx("hx2_dust",h.x,h.y,{s:.6,s1:.2,d:.3,a:.7}); }
  else if(h.jb>0&&h.wall&&!h.pgr){ h.vy=-13; h.vx=-h.wall*8.5; h.face=-h.wall; h.kbT=.14; h.jb=0; h.jumpHeld=1; SND.jump(); fx("hx2_dust",h.x+h.wall*.3,h.y-.6,{s:.5,d:.3}); }
  else if(IN.Jp&&!h.pgr&&h.coy<=0&&h.jet>.05){ h.jetOn=1; h.jb=0; if(!h.jetSaid){ h.jetSaid=1; ptxt("🚀 Jetpack!",h.x,h.y-2,"#8ff"); } }
  if(!IN.J){ h.jetOn=0; if(h.jumpHeld&&h.vy<-5) h.vy=-5; h.jumpHeld=0; }
  if(h.dashT<=0){
    if(h.jetOn&&h.jet>0){ h.vy-=62*dt; if(h.vy<-7.8) h.vy=-7.8; h.jet-=dt; h.jetFx=(h.jetFx||0)-dt; if(h.jetFx<=0){ h.jetFx=.05; fx(Math.random()<.5?"hx2_jetb":"hx2_jeto",h.x-h.face*.25,h.y-.25,{s:.45,s1:.15,d:.22,vy:5,add:1}); SND.jet(); } if(h.jet<=0){ h.jetOn=0; ptxt("Petrol khatam 😅",h.x,h.y-2,"#ffb"); fx("hx2_smoke",h.x,h.y-.5,{s:.6,d:.6,vy:-1}); } }
    if(h.wall&&h.vy>0&&!h.jetOn) h.vy=Math.min(h.vy,3.2);
    if(W.glide&&IN.J&&h.vy>0&&!h.jetOn){ h.vy=Math.min(h.vy,2.2); }
    h.vy=Math.min(h.vy+GRAV*dt,23);
  }
  /* v77 🏃 parkour: khud kood (vault), khud jhuk (slide), uchhaal-pad, kinaara pakad */
  parkour(h,mx,dt);
  /* hilna + takkar */
  if(h.vy>0) h.fallV=Math.max(h.fallV||0,h.vy);
  var hitW=moveX(h,h.vx*dt,true);
  if(h.on){ var m=h.on; moveX(h,m.dx,true); }
  h.on=null;
  var drop=IN.D&&!h.climb;
  moveY(h,h.vy*dt,drop);
  slopeSnap(h);
  /* chalti patri */
  G.ents.forEach(function(m){ if(m.k!=="mover") return; if(h.vy>=0&&Math.abs(h.x-(m.x+m.w/2))<m.w/2+.25&&h.y>=m.y-.05&&h.y<=m.y+.35&&!drop){ h.y=m.y; h.vy=0; h.gr=true; h.on=m; } });
  if(h.bonk){ var bc=cell(h.bonk.x,h.bonk.y); if(bc==="C") crumbleHit(h.bonk.x,h.bonk.y,true); }
  /* zameen pe aaye */
  if(h.gr){ h.coy=.1; h.airDash=1; h.jet=Math.min(h.jetMax,h.jet+dt*1.6); h.wall=0;
    if(!h.pgr&&(h.fallV||0)>12){ h.landT=.14; SND.land(); fx("hx2_dust",h.x,h.y,{s:.7,s1:.3,d:.3}); if(h.fallV>19){ shake(.15); } } h.fallV=0;
    if(h.land){ if(h.land.c==="S"){ h.vy=-21.5; h.gr=false; h.jumpHeld=0; SND.spring(); G.spr={x:h.land.x,y:h.land.y,t:.25}; fx("hx2_spark",h.x,h.y,{s:.6,d:.2,add:1}); }
      else if(h.land.c==="C") crumbleHit(h.land.x,h.land.y); }
    /* v46: tez daud par pairon se halki dhool */
    if(Math.abs(h.vx)>6&&h.dashT<=0){ h.rdT=(h.rdT||0)-dt; if(h.rdT<=0){ h.rdT=.13; fx("hx2_dust",h.x-h.face*.3,h.y,{s:.3,s1:.08,d:.28,a:.45,vx:-h.face*1.5,vy:-.8}); } }
  } else { if(h.pgr&&h.vy>=0) h.coy=.1;
    h.wall=0; if(mx&&h.vy>-2){ var wx=fl(h.x+mx*(h.w/2+.08)); if(solidCh(cell(wx,fl(h.y-.4)))&&solidCh(cell(wx,fl(h.y-1.1)))) h.wall=mx; } ledge(h,mx); }
  /* dash */
  if(IN.Dp&&h.dashCD<=0&&(h.pgr||h.airDash)){ h.dashT=.17; h.dashCD=.55*(1-.15*((S.ab&&S.ab.dash)|0)); if(!h.pgr) h.airDash=0; h.inv=Math.max(h.inv,.2); SND.dash(); h.jetOn=0; h.hitSet={}; }
  /* vaar */
  if(IN.Ap&&h.atkCD<=0){ var now=G.t; h.combo=(now-h.lastAtk<.55&&h.combo<3)?h.combo+1:1; if(!h.pgr&&!h.gr) h.combo=h.combo===1?1:3;
    h.lastAtk=now; h.atkT=h.combo===3?.3:.19; h.atkCD=h.combo===3?.34:.14; h.hitSet={}; h.mineDone=0; SND.swing(h.combo);
    if(h.combo===3&&h.pgr) h.vx=h.face*7;
    var sl=W.sl; if(sl) fx(sl,h.x+h.face*1.05,h.y-.8,{s:h.combo===3?1.5:1.1,s1:h.combo===3?1.7:1.25,d:.18,fl:h.face<0,rot:h.combo===2?.5:0,add:1});
    else fx(W.ic,h.x+h.face*.9,h.y-.9,{s:.7,s1:.8,d:.2,fl:h.face<0,rot:-1.2*h.face,vr:14*h.face}); }
  if(h.atkT>0){ h.atkT-=dt; swordHits(); }
  if(h.dashT>0) dashHits();
  if(IN.Pp) usePower();
  if(IN.G) fireGun(); if(IN.Bp){ placeBlock(); h.bkCD=.3; } else if(IN.B&&G.blocks>0){ h.bkCD=(h.bkCD||0)-dt; if(h.bkCD<=0){ h.bkCD=.16; placeBlock(1); } }   /* 🧱 dabaye rakho = chalte-chalte pul */
  /* kaante, khaai */
  var sx0=fl(h.x-h.w/2+.1), sx1=fl(h.x+h.w/2-.1), sr=fl(h.y-.25);
  for(var sx=sx0;sx<=sx1;sx++) if(cell(sx,sr)==="^"&&h.y>sr+.45) { kill(); break; }
  if(h.y>G.L.H+1.5) pitFall();
  /* animation */
  h.at+=dt;
}
function freeAt(tx,ty){ var c=cell(tx,ty); return !solidCh(c); }
function parkour(h,mx,dt){
  if(h.vaultT>0) h.vaultT-=dt; if(h.boostT>0){ h.boostT-=dt; if(Math.random()<.6) fx("hx2_jetb",h.x-h.face*.5,h.y-.6,{s:.4,s1:.1,d:.25,add:1}); }
  if(h.ledgeT>0) h.ledgeT-=dt;
  var dir=h.vx>0?1:-1, sp=Math.abs(h.vx), g=fl(h.y-.05);
  /* slide khatam? upar jagah ho tabhi khade ho */
  if(h.slideT>0){ h.slideT-=dt; h.vx=dir*Math.max(sp,8.8); if(Math.random()<.5) fx("hx2_dust",h.x-dir*.4,h.y,{s:.4,s1:.12,d:.3,a:.6,vx:-dir*2});
    G.ents.forEach(function(e){ if(e.k==="en"&&!e.dead&&!h.hitSet["s"+e.id]&&overlap(h,e)){ h.hitSet["s"+e.id]=1; hitEnemy(e,1.2,dir,WP.wood); e.vy=-8; } });
    if(h.slideT<=0){ if(!freeAt(fl(h.x),fl(h.y-1.2))||!freeAt(fl(h.x-.28),fl(h.y-1.2))||!freeAt(fl(h.x+.28),fl(h.y-1.2))) h.slideT=.06; else { h.h=1.35; } } }
  if(!h.pgr||h.climb||h.dashT>0) return;
  var ax=fl(h.x+dir*(h.w/2+.4));
  /* chhed jitni oonchai (1 khaana): khud jhuk ke ghuso */
  if(!(h.slideT>0)&&sp>3.5&&freeAt(ax,fl(h.y-.5))&&!freeAt(ax,fl(h.y-1.5))){ h.slideT=.42; h.h=.7; SND.dash(); h.hitSet={}; }
  else if(!(h.slideT>0)&&IN.D&&sp>4&&solidCh(cell(fl(h.x),fl(h.y+.05)))){ h.slideT=.5; h.h=.7; SND.dash(); h.hitSet={}; }
  /* 1 khaana oonchi rukawat: daudte hue khud kood ke paar (Vector jaisa) */
  if(!(h.slideT>0)&&sp>5&&!(h.vaultT>0)&&!freeAt(ax,fl(h.y-.5))&&freeAt(ax,fl(h.y-1.5))&&freeAt(ax,fl(h.y-2.5))&&freeAt(fl(h.x),fl(h.y-2.4))&&dir===(mx||dir)){ h.vy=-10.5; h.vaultT=.34; h.vx=dir*Math.max(sp,8); h.gr=false; h.pgr=false; sfx("whoosh",.6,1.25); }
}
function ledge(h,mx){ if(h.gr||h.pgr||!mx||h.climb||h.vy<-6||h.slideT>0) return; var wx=fl(h.x+mx*(h.w/2+.1)), r1=fl(h.y-1.05);
  if(solidCh(cell(wx,r1))&&freeAt(wx,r1-1)&&freeAt(wx,r1-2)&&freeAt(fl(h.x),r1-1)&&freeAt(fl(h.x),r1-2)&&h.y-r1<1.35){ h.y=r1; h.x=wx+.5-mx*.15; h.vy=0; h.vx=mx*2; h.ledgeT=.2; h.gr=true; sfx("whoosh",.4,1.5); } }
/* 🔫 bandook */
function fireGun(){ var h=G.h, g=G.gun; if(!g||h.dead||h.climb) return; if((h.gunCD||0)>0) return; var D=GUNS[g.t];
  if(g.n<=0){ G.gun=null; hudSync(); return; }
  h.gunCD=D.rate; g.n--; h.shot=.18; var dir=h.face, n=D.pel||1;
  for(var i=0;i<n;i++){ var a=(n>1?(i-(n-1)/2)*D.spr:(Math.random()-.5)*D.spr*2);
    if(D.boom) G.pr.push({k:"rkt",me:1,x:h.x+dir*.9,y:h.y-.95,vx:dir*D.sp,vy:0,g:0,dmg:D.dmg,life:2,r:.2,boom:D.boom,rot:dir>0?0:Math.PI});
    else G.pr.push({k:"bul",me:1,x:h.x+dir*.9,y:h.y-.95,vx:Math.cos(a)*D.sp*dir,vy:Math.sin(a)*D.sp,g:0,dmg:D.dmg,life:.8,r:.12,col:"#ffe066"}); }
  fx("hx2_spark",h.x+dir*1.05,h.y-.95,{s:.45,s1:.2,d:.1,add:1}); if(D.boom){ SND.fire(); h.vx-=dir*3; } else tone("square",900-(Math.random()*120),120,.07,.05);
  if(g.n<=0){ G.gun=null; } hudSync(); }
function explode(x,y,r,mine){ var h=G.h; shake(.55); SND.boom(); G.hs=Math.max(G.hs,.06);
  fx("hx2_boom",x,y,{s:r*1.1,s1:r*1.6,d:.45,add:1}); for(var i=0;i<6;i++) fx("hx2_smoke",x+(Math.random()-.5)*r,y+(Math.random()-.5)*r,{s:.8,s1:1.4,d:.8,vy:-1.5,a:.7}); debris(x,y,10,"hx2_dust");
  G.ents.forEach(function(e){ if(e.gone||e.dead) return; var d=Math.hypot(e.x-x,(e.y-(e.h||1)*.5)-y);
    if((e.k==="en"||e.k==="boss")&&d<r+.4) hitEnemy(e,e.k==="boss"?2.5:3.5,e.x>x?1:-1,null);
    else if(e.k==="barrel"&&d<r+.3&&!e.boomed){ e.boomed=1; setTimeout(function(){ if(G&&!e.gone){ e.gone=1; explode(e.x,e.y-.5,2.2); } },120); }
    else if(e.k==="cage"&&d<r) cageHit(e,3); });
  for(var ty=fl(y-r);ty<=fl(y+r);ty++) for(var tx=fl(x-r);tx<=fl(x+r);tx++){ var c=cell(tx,ty); if(Math.hypot(tx+.5-x,ty+.5-y)>r) continue; if(BLK[c]) breakBlock(tx,ty,1); else if(c==="B"||c==="C"){ setCell(tx,ty," "); debris(tx+.5,ty+.5,4); } }
  if(!mine&&!h.dead&&Math.hypot(h.x-x,h.y-.7-y)<r*.8) hurt(h.x>x?1:-1,"Dhamaka! 💥"); }
function cageHit(e,d){ if(e.free) return; e.hp-=d||1; e.hitT=.15; SND.hit("wood"); shake(.1); debris(e.x,e.y-.8,4,"hx2_dust");
  if(e.hp<=0){ e.free=1; e.ft=0; G.freed++; if(e.uid) G.got[e.uid]=1; SND.chest(); fx("hx2_lvlup",e.x,e.y-.4,{s:1.2,d:.6,add:1}); addC(20); G.coinsLv+=20; say(["shabash","kamaal"],true); face("fc_proud",1.5);
    for(var i=0;i<8;i++) G.ents.push({k:"coin",x:e.x,y:e.y-.8,vx:(Math.random()-.5)*6,vy:-6-Math.random()*4,fall:1,id:G.id++,bob:0,drop:1}); if(!G.gun) G.ents.push({k:"gun",t:"pistol",x:e.x,y:e.y-1,id:G.id++,vy:-5,fall:1}); hudSync(); } }
/* ⛏ khodna / 🧱 rakhna */
function mineHit(tx,ty,dmg){ var c=cell(tx,ty), B2=BLK[c]; if(!B2) return false; var k=tx+"_"+ty; G.bk[k]=(G.bk[k]||0)+dmg; G.hs=Math.max(G.hs,.025);
  debris(tx+.5,ty+.6,2,"hx2_dust"); sfx(c==="m"||c==="l"?"thud":"thud_2",.6,c==="p"||c==="o"?1.35:1);
  if(G.bk[k]>=B2.hp) breakBlock(tx,ty); else shake(.06); return true; }
function breakBlock(tx,ty,quiet){ var c=cell(tx,ty), k=tx+"_"+ty; setCell(tx,ty," "); delete G.bk[k]; G.mined++;
  for(var i=0;i<5;i++) G.fx.push({n:"hx2_dust",x:tx+.5,y:ty+.5,t:0,d:.45,s:.35,s1:.1,vx:(Math.random()-.5)*5,vy:-3-Math.random()*3,rot:0,vr:6,fl:0,a:.9,g:18,add:0});
  G.chips=G.chips||[]; for(var q=0;q<6;q++) G.chips.push({x:tx+.5,y:ty+.5,vx:(Math.random()-.5)*6,vy:-4-Math.random()*4,c:(BLK[c]||{}).col||"#888",t:0});
  if(c==="o"){ var t=G.ore[k]||"coal", O=ORES[t]; delete G.ore[k]; for(var j=0;j<O.c;j++) G.ents.push({k:"coin",x:tx+.5,y:ty+.4,vx:(Math.random()-.5)*5,vy:-5-Math.random()*4,fall:1,id:G.id++,bob:0,drop:1});
    if(O.gem){ SND.gem(); fx("hx2_gem",tx+.5,ty,{s:.9,s1:1.2,d:.6,vy:-2,add:1}); addC(O.c); G.coinsLv+=O.c; } else SND.coin(); }
  if(c!=="l"&&!quiet) G.blocks=Math.min(99,(G.blocks|0)+1);
  if(!quiet) SND.kill(); hudSync(); }
function placeBlock(auto){ var h=G.h; if(h.dead||h.climb) return; if(!(G.blocks>0)){ if(auto) return; toast("🧱 0 — pehle mitti/patthar khodo ⛏ ya 🧱 dabba uthao"); return; }
  var fx2=fl(h.x+h.face*(h.w/2+.5)), g=fl(h.y-.001)+1, spot=null;
  function okSpot(tx,ty){ if(!freeAt(tx,ty)||cell(tx,ty)!==" ") return false; var blocked=false; G.ents.forEach(function(e){ if((e.k==="en"||e.k==="boss")&&!e.dead&&boxHit(e,tx,ty,tx+1,ty+1)) blocked=true; }); return !blocked; }
  if(!h.gr&&!h.pgr){ var bx=fl(h.x); if(okSpot(bx,g)&&h.y<=g+.02) spot=[bx,g]; }
  if(!spot){ if(okSpot(fx2,g)) spot=[fx2,g]; else if(!auto&&okSpot(fx2,g-1)&&freeAt(fx2,g-2)) spot=[fx2,g-1]; else if(!auto&&okSpot(fx2,g-2)) spot=[fx2,g-2]; }
  if(!spot) return; if(auto&&!h.gr&&!h.pgr&&spot[1]!==g) return; setCell(spot[0],spot[1],"k"); G.blocks--; G.placed=(G.placed|0)+1; sfx("thud",.7,1.3); debris(spot[0]+.5,spot[1]+.8,3,"hx2_dust"); fx("hx2_spark",spot[0]+.5,spot[1]+.5,{s:.5,d:.15,add:1});
  h.place=.2; hudSync(); }
/* v77 (Asad: "khud ka ghar / qila"): 🏠 Ghar = andar aaram (dil wapas) + checkpoint · 🏰 Burj = pehredaar teer chalata hai */
function buildStruct(kind){ var h=G.h, need=kind==="ghar"?20:25; if((G.blocks|0)<need){ toast("🧱 "+need+" block chahiye — abhi "+(G.blocks|0)+" (khodo ya 🧱 kharido)"); return false; }
  var dir=h.face||1, gy=fl(h.y-.001)+1, w=kind==="ghar"?5:2, ht=kind==="ghar"?4:5, x0=-1;
  function fits(xs){ for(var i=0;i<w;i++){ if(!solidCh(cell(xs+i,gy))) return false; for(var r=1;r<=ht;r++) if(cell(xs+i,gy-r)!==" ") return false; } var bad=false; G.ents.forEach(function(e){ if((e.k==="en"||e.k==="boss"||e.k==="home"||e.k==="guard")&&!e.dead&&!e.gone&&e.x>xs-.5&&e.x<xs+w+.5&&Math.abs(e.y-gy)<ht+1) bad=true; }); return !bad; }
  var tries=kind==="ghar"?[dir>0?fl(h.x)+1:fl(h.x)-w,dir>0?fl(h.x)-w:fl(h.x)+1]:[dir>0?fl(h.x)-w-1:fl(h.x)+2,dir>0?fl(h.x)+2:fl(h.x)-w-1];
  for(var t=0;t<tries.length;t++) if(fits(tries[t])){ x0=tries[t]; break; }
  if(x0<0){ toast("📐 Yahan jagah nahi — samtal zameen par khade ho ke banao"); return false; }
  G.blocks-=need;
  if(kind==="ghar"){ for(var r=1;r<=3;r++){ var door=r<=2; if(!door){ setCell(x0,gy-r,"w"); setCell(x0+w-1,gy-r,"w"); } } for(var i=0;i<w;i++) setCell(x0+i,gy-4,"k");
    G.ents.push({k:"home",x:x0+w/2,y:gy,id:G.id++,ht:0}); }
  else { for(var r2=1;r2<=4;r2++){ setCell(x0,gy-r2,"p"); setCell(x0+1,gy-r2,"p"); } G.ents.push({k:"guard",x:x0+1,y:gy-4,id:G.id++,cd:1,hr:"h9",face:dir}); }
  for(var q=0;q<10;q++) fx("hx2_dust",x0+Math.random()*w,gy-Math.random()*ht,{s:.6,s1:.2,d:.4,a:.8}); SND.chest(); shake(.2); hudSync(); return true; }
function homeStep(e,dt,h){ var inside=!h.dead&&Math.abs(h.x-e.x)<1.6&&h.y>e.y-.5&&h.y<e.y+.3;
  if(inside){ if(!e.cp){ e.cp=1; G.cp={x:e.x,y:e.y-.05}; G.cpOn=1; SND.key(); fx("hx2_lvlup",e.x,e.y-1,{s:1.2,d:.6,add:1}); }
    e.ht+=dt; if(e.ht>=3&&h.hp<h.max){ e.ht=0; h.hp++; SND.power(); fx("hx2_heal",h.x,h.y-.8,{s:1,d:.5,add:1}); hudSync(); } } else e.ht=0; }
function guardStep(e,dt){ e.cd-=dt; if(e.cd>0) return; var best=null, bd=11; G.ents.forEach(function(o){ if((o.k==="en"||o.k==="boss")&&!o.dead&&!o.gone){ var d=Math.hypot(o.x-e.x,(o.y-.8)-(e.y-1)); if(d<bd){ bd=d; best=o; } } });
  if(!best){ e.cd=.3; return; } e.cd=.85; e.face=best.x>e.x?1:-1; var a=Math.atan2((best.y-(best.h||1)*.5)-(e.y-1.1),best.x-e.x);
  G.pr.push({k:"bul",me:1,x:e.x+e.face*.4,y:e.y-1.1,vx:Math.cos(a)*17,vy:Math.sin(a)*17,g:0,dmg:1,life:1,r:.12,col:"#9be37a"}); sfx("whoosh",.35,1.6); }
/* 🥊 level ke aakhir me saaya-ladai (Shadow Fight jaisa) — wahi duniya peeche */
function startDuel(e){ if(G.state!=="play") return; G.state="duel"; IN.L=IN.R=IN.U=IN.D=IN.J=IN.A=0; IN.G=0; JOY.id=null; JOY.dx=JOY.dy=0; posJoy(true); $("sfCtl").style.display="none";
  var boss=!!e.boss||!!G.L.boss||G.lv%5===0, nm=null; if(e.boss&&e.bn) nm=e.bn;
  function go(){ if(!G) return; try{ G.yd=window.YUDH.open({embed:1,lv:G.lv,boss:boss,name:nm,skin:boss?"age":(DUELSK[G.W.id]||"bat"),bg:B+"bg_"+G.W.id+".webp"+BV,rot:V.rot,
      onWin:function(){ if(!G) return; e.gone=1; G.duelWon=1; G.state="play"; $("sfCtl").style.display=""; last=0; layout(); win(); },
      onExit:function(){ $("sfCtl").style.display=""; home(); }}); }catch(err){ G.state="play"; $("sfCtl").style.display=""; e.gone=1; win(); } }
  if(window.YUDH) go(); else { var ys=document.createElement("script"); ys.src="/tn/yudh.js?v=77"; ys.onload=go; ys.onerror=function(){ G.state="play"; $("sfCtl").style.display=""; e.gone=1; win(); }; document.head.appendChild(ys); } }
function swordHits(){ var h=G.h, W=WP[S.wp]||WP.wood, spin=h.combo===3;
  var x0=spin?h.x-1.9:(h.face>0?h.x-.1:h.x-1.8), x1=spin?h.x+1.9:(h.face>0?h.x+1.8:h.x+.1), y0=h.y-1.9, y1=h.y+.1;
  var dmgv=W.dmg*(spin?1.6:1)*(1+.15*((S.ab&&S.ab.pow)|0));
  G.ents.forEach(function(e){ if(h.hitSet[e.id]) return;
    if((e.k==="en"||e.k==="boss")&&!e.dead&&boxHit(e,x0,y0,x1,y1)){ h.hitSet[e.id]=1; hitEnemy(e,dmgv,e.x>h.x?1:-1,W); }
    else if(e.k==="chest"&&!e.open&&Math.abs(e.x-h.x)<2&&Math.abs(e.y-h.y)<1.5){ h.hitSet[e.id]=1; openChest(e); }
    else if(e.k==="lever"&&!e.on&&Math.abs(e.x-h.x)<1.9&&Math.abs(e.y-h.y)<1.6){ h.hitSet[e.id]=1; pullLever(e); }
    else if(e.k==="troll"&&e.t==="mouth"&&e.st===1&&Math.abs(e.x-h.x)<2){ h.hitSet[e.id]=1; e.st=2; SND.kill(); debris(e.x,e.y,6); addC(5); G.coinsLv+=5; ptxt("+5 🪙",e.x,e.y-1,"#ffd23f"); }
  });
  /* v77 ⛏ khodo: saamne ka block (⬇ dabaa ke = neeche, ⬆ = upar) */
  if(!h.mineDone){ h.mineDone=1; var md=W.dmg>=2?2:1, fc=fl(h.x+h.face*(h.w/2+.45)), fr0=fl(h.y-1.25), fr1=fl(h.y-.35), gotB=false;
    if(IN.D&&h.pgr) gotB=mineHit(fl(h.x),fl(h.y+.05),md);
    else if(IN.U) gotB=mineHit(fl(h.x),fl(h.y-h.h-.1),md);
    else { gotB=mineHit(fc,fr1,md); if(mineHit(fc,fr0,md)) gotB=true; if(spin){ var fc2=fl(h.x+h.face*(h.w/2+1.4)); mineHit(fc2,fr1,md); mineHit(fc2,fr0,md); } } }
  G.pr.forEach(function(p){ if(!p.me&&(p.k==="bul"||p.k==="arrow"||p.k==="snow")&&p.x>x0&&p.x<x1&&p.y>y0&&p.y<y1){ p.me=1; p.vx=-p.vx*1.2; p.vy=-p.vy*.5; p.hit={}; p.life=1; p.dmg=1.2; fx("hx2_parry",p.x,p.y,{s:.6,d:.2,add:1}); SND.block(); } });
  G.ents.forEach(function(e){ if(e.k==="barrel"&&!e.gone&&!h.hitSet[e.id]&&boxHit({x:e.x,y:e.y,w:.9,h:1.1},x0,y0,x1,y1)){ h.hitSet[e.id]=1; e.gone=1; explode(e.x,e.y-.55,2.2); }
    else if(e.k==="cage"&&!e.free&&!h.hitSet[e.id]&&Math.abs(e.x-h.x)<1.9&&Math.abs(e.y-h.y)<1.6){ h.hitSet[e.id]=1; cageHit(e,1); }
    else if(e.k==="bcrate"&&!e.gone&&!h.hitSet[e.id]&&Math.abs(e.x-h.x)<1.9&&Math.abs(e.y-h.y)<1.6){ h.hitSet[e.id]=1; takeCrate(e); } });
  /* tooti deewar */
  for(var ty=fl(y0);ty<=fl(y1);ty++) for(var tx=fl(x0);tx<=fl(x1);tx++){ var c=cell(tx,ty); if(c==="B"&&!h.hitSet["b"+tx+"_"+ty]){ h.hitSet["b"+tx+"_"+ty]=1; var k=tx+"_"+ty; G.bwall[k]=(G.bwall[k]||0)+1; shake(.12); SND.hit("wood"); debris(tx+.5,ty+.8,3,"hx2_dust");
      if(G.bwall[k]>=2){ setCell(tx,ty," "); debris(tx+.5,ty+.8,7); SND.boom(); if(!G.secretSaid){ G.secretSaid=1; ptxt("🤫 Gupt raasta!",tx,ty-1,"#e6b3ff",1); say(["kamaal"],true); } } } }
}
function dashHits(){ var h=G.h; G.ents.forEach(function(e){ if((e.k==="en"||e.k==="boss")&&!e.dead&&!h.hitSet[e.id]&&overlap(h,e)){ h.hitSet[e.id]=1; hitEnemy(e,1,h.face,WP.wood); } }); }
function usePower(){ var h=G.h, p=h.pw; if(!p||p.n<=0){ ptxt("Power khali — ⚡ dhundo",h.x,h.y-2,"#ccc"); return; }
  p.n--; var dir=h.face;
  if(p.t==="fire"){ G.pr.push({k:"fire",img:"sp_fire",x:h.x+dir*.8,y:h.y-.9,vx:dir*14,vy:0,g:0,dmg:3.2,me:1,life:1.2,s:.55,rot:0,vr:dir*10}); SND.fire(); }
  else if(p.t==="ice"){ G.pr.push({k:"ice",img:"sp_ice",x:h.x+dir*.8,y:h.y-.9,vx:dir*13,vy:0,g:0,dmg:1.5,me:1,life:1.2,s:.5,frz:3,rot:dir>0?1.57:-1.57}); SND.laser(); }
  else if(p.t==="wind"){ G.pr.push({k:"wind",img:"sp_wind",x:h.x+dir*.8,y:h.y-.9,vx:dir*6,vy:0,g:0,dmg:1,me:1,life:2.2,s:.9,pierce:1,push:dir}); sfx("whoosh",.9,.6); }
  h.combo=0; h.atkT=.22; h.lastAtk=G.t; h.shot=.25;
  if(p.n<=0) h.pw=null; hudSync(); }
function hitEnemy(e,d,dir,W){
  var h=G.h;
  if(e.k==="en"&&ED[e.t].shield&&e.guard&&dir===-e.face&&!(W&&W.launch)){ SND.block(); fx("hx2_parry",e.x-e.face*-.5,e.y-.8,{s:.8,d:.25,add:1}); ptxt("BLOCK! 🛡",e.x,e.y-1.8,"#cde"); h.vx=-dir*4; return; }
  if(e.k==="en"&&e.t==="beetle"&&e.st==="roll"){ SND.block(); fx("hx2_spark",e.x,e.y-.5,{s:.6,d:.2,add:1}); ptxt("Ghoom raha hai!",e.x,e.y-1.6,"#ddd"); return; }
  e.hp-=d; e.hitT=.14; G.hs=Math.max(G.hs,e.k==="boss"?.07:.05); shake(e.k==="boss"?.22:.14);
  SND.hit(W?S.wp:"wood");
  fx("hx2_spark",e.x+(h.x-e.x)*.3,e.y-e.h*.55,{s:.7,s1:1,d:.18,add:1,rot:Math.random()*3});
  ptxt("-"+(Math.round(d*10)/10),e.x,e.y-e.h-.3,"#fff");
  var kb=(W?W.kb:5)*(e.k==="boss"?.12:1);
  if(e.k==="en"){ e.vx=dir*kb; if(!e.fly) e.vy=-4-(W&&W.launch?9:0); else e.vy=-2; e.kb=.25; if(W&&W.launch){ ptxt("CHHAKKA! 🏏",e.x,e.y-2.2,"#ffd23f",1); e.spin=1; } }
  if(W&&W.stun){ e.stun=1.2; ptxt("TANNN! 😵",e.x,e.y-2.2,"#ffd23f"); }
  if(W&&W.freeze) e.frz=1.6; if(W&&W.burn) e.burn=1.5;
  if(W&&W.slip&&e.k==="en"&&!e.fly){ e.slipT=.8; }
  if(W&&W.chain){ var near=null, nd=3.5; G.ents.forEach(function(o){ if(o!==e&&(o.k==="en")&&!o.dead){ var dd=Math.hypot(o.x-e.x,o.y-e.y); if(dd<nd){ nd=dd; near=o; } } }); if(near){ G.zap={x0:e.x,y0:e.y-.6,x1:near.x,y1:near.y-.6,t:.15}; near.hp-=1; near.hitT=.12; if(near.hp<=0) killEnemy(near); } }
  if(e.hp<=0) killEnemy(e);
  else if(e.k==="boss"&&e.ph===1&&e.hp<e.max*.5){ e.ph=2; ptxt("😡 GUSSA!",e.x,e.y-e.h-1,"#ff6b6b",1); say(["jaldi"],true); funny(.8); }
  if(e.k==="boss") bossBar();
}
function killEnemy(e){ var h=G.h; e.dead=1; e.deadT=0; e.vy=-6; e.vx=(e.x>h.x?1:-1)*3; G.kills++; S.kills=(S.kills|0)+1;
  SND.kill(); debris(e.x,e.y-.4,5,"hx2_dust"); fx("hx2_boom",e.x,e.y-e.h/2,{s:e.k==="boss"?2.4:.8,s1:e.k==="boss"?3:1.1,d:.35,add:1});
  G.cmb++; G.cmbT=2.2; if(G.cmb>=2) ptxt(G.cmb+" HIT COMBO!",h.x,h.y-2.6,"#ffd23f",1);
  if(G.cmb===3) say(["combo"]); if(G.cmb===5) say(["supercombo"],true);
  var n=e.k==="boss"?20:(ED[e.t]?ED[e.t].c:3); for(var i=0;i<n;i++) G.ents.push({k:"coin",x:e.x,y:e.y-.6,vx:(Math.random()-.5)*7,vy:-6-Math.random()*5,fall:1,bob:0,id:G.id++,drop:1});
  if(Math.random()<.13&&e.k==="en") dropPower(e.x,e.y-.5);
  if(e.k==="boss") bossDown(e); else if(Math.random()<.12) funny(.7);
}
function dropPower(x,y){ var t=["fire","ice","wind","potion","shield","magnet"][(Math.random()*6)|0]; G.ents.push({k:"pw",t:t,x:x,y:y,vy:-6,fall:1,id:G.id++,bob:0}); }
function openChest(e){ var h=G.h;
  if(e.t==="mimic"){ if(!e.awake){ e.awake=1; e.open=0; ptxt("TRUST NOTHING 😈",e.x,e.y-1.8,"#ff6b6b",1); funny(.9); face("fc_shock",1.4); return; }
    e.hp--; e.hitT=.12; SND.hit("wood"); shake(.12); if(e.hp<=0){ e.open=1; e.dead=1; SND.kill(); fx("hx2_boom",e.x,e.y-.5,{s:1,d:.35,add:1}); for(var i=0;i<12;i++) G.ents.push({k:"coin",x:e.x,y:e.y-.6,vx:(Math.random()-.5)*7,vy:-6-Math.random()*5,fall:1,id:G.id++,bob:0,drop:1}); ptxt("Nakli sandook haara! +12",e.x,e.y-1.8,"#ffd23f"); } return; }
  e.open=1; G.chests++; if(e.uid) G.got[e.uid]=1; var n=e.t==="gold"?40:e.t==="secret"?80:15;
  SND.chest(); fx("hx2_coins",e.x,e.y-.8,{s:1.2,s1:1.6,d:.5,vy:-2}); fx("hx2_lvlup",e.x,e.y-.2,{s:1,d:.6,a:.8,add:1});
  addC(n); G.coinsLv+=n; ptxt("+"+n+" 🪙",e.x,e.y-1.6,"#ffd23f",1);
  if(e.t==="secret"){ G.secret++; ptxt("🤫 GUPT KHAZANA!",e.x,e.y-2.6,"#e6b3ff",1); say(["kamaal","zabardast"],true); SND.gem(); }
  else if(Math.random()<.35) dropPower(e.x,e.y-.8);
  face("fc_laugh",1.2); hudSync(); }
function pullLever(e){ e.on=1; SND.door(); shake(.1); ptxt("Click! ✅",e.x,e.y-1.8,"#8f8");
  for(var y=0;y<G.L.H;y++) for(var x=fl(e.x);x<Math.min(G.L.W,fl(e.x)+10);x++) if(cell(x,y)==="G"){ setCell(x,y," "); fx("hx2_spark",x+.5,y+.5,{s:.5,d:.3,add:1}); } }
function crumbleHit(x,y,fast){ var k=x+"_"+y; if(G.crumb[k]) return; G.crumb[k]={x:x,y:y,t:fast?.1:.42,st:0}; }

/* ---------- dushman ---------- */
function walkAI(e,sp,dt){ var fx2=fl(e.x+e.face*(e.w/2+.12)), below=cell(fx2,fl(e.y+.1)), wall=solidCh(cell(fx2,fl(e.y-.4)));
  if(e.gr&&(!(solidCh(below)||below==="="||below==="/"||below==="\\")||wall||Math.abs(e.x-e.x0)>4.5&&Math.sign(e.x-e.x0)===e.face)) e.face=-e.face;
  e.vx=e.face*sp; }
function towardFace(e){ var dx=G.h.x-e.x; if(Math.abs(dx)>.2) e.face=dx>0?1:-1; }
function eProj(o){ o.me=0; o.life=o.life||3; o.hit={}; G.pr.push(o); }
function enStep(e,dt){
  var h=G.h, d=ED[e.t];
  if(e.dead){ e.deadT+=dt; e.vy+=GRAV*.7*dt; e.y+=e.vy*dt; e.x+=e.vx*dt; return; }
  if(e.hitT>0) e.hitT-=dt; if(e.kb>0) e.kb-=dt;
  if(e.burn>0){ e.burn-=dt; e.bt=(e.bt||0)-dt; if(e.bt<=0){ e.bt=.45; e.hp-=.35; e.hitT=.08; fx("hx2_boom",e.x,e.y-e.h*.6,{s:.35,d:.25,add:1}); if(e.hp<=0){ killEnemy(e); return; } } }
  var dx=h.x-e.x, dy=h.y-e.y, ad=Math.abs(dx), near=ad<9&&Math.abs(dy)<4.5&&!h.dead;
  var frozen=e.frz>0||e.stun>0; if(e.frz>0) e.frz-=dt; if(e.stun>0) e.stun-=dt;
  if(e.slipT>0){ e.slipT-=dt; }
  e.tm-=dt; e.fr=0;
  if(!frozen&&!(e.kb>0)) switch(e.t){
    case "slime": if(e.gr){ e.vx=0; if(e.tm<=0){ e.face=near?(dx>0?1:-1):e.face; e.vy=-8; e.vx=e.face*2.7; e.gr=false; e.tm=1+Math.random()*.7; } } e.fr=e.gr?(ad<1.3?2:0):1; break;
    case "rooster":
      if(e.st==="tele"){ e.vx=0; e.fr=2; if(e.tm<=0){ e.st="charge"; e.tm=.9; ptxt("KUKDOOO! 🐓",e.x,e.y-1.6,"#fff"); } }
      else if(e.st==="charge"){ e.vx=e.face*9.5; e.fr=2; if(e.tm<=0||e.bumped){ e.st="walk"; e.tm=1.6; if(e.bumped){ e.stun=1.2; fx("hx2_spark",e.x+e.face*.5,e.y-.5,{s:.6,d:.2,add:1}); } } }
      else { walkAI(e,1.2,dt); e.fr=1; if(near&&Math.abs(dy)<1.5&&e.tm<=0&&ad<6.5){ towardFace(e); e.st="tele"; e.tm=.45; } } break;
    case "skeleton":
      e.guard=e.st!=="open"&&e.st!=="atk";
      if(e.st==="tele"){ e.vx=0; e.fr=1; if(e.tm<=0){ e.st="atk"; e.tm=.25; SND.swing(1); if(Math.abs(dy)<1.4&&dx*e.face>0&&ad<1.9) hurt(e.face,"Kankal ka vaar!"); } }
      else if(e.st==="atk"){ e.vx=0; e.fr=2; if(e.tm<=0){ e.st="open"; e.tm=.95; } }
      else if(e.st==="open"){ e.vx=0; e.fr=0; if(e.tm<=0){ e.st="walk"; e.tm=1.4; } }
      else { if(near){ towardFace(e); e.vx=e.face*1.1; if(ad<1.2) e.vx=0; } else walkAI(e,1,dt); e.fr=Math.abs(e.vx)>.1?1:0; if(near&&ad<1.9&&Math.abs(dy)<1.3&&e.tm<=0){ e.st="tele"; e.tm=.35; } } break;
    case "monkey": towardFace(e); e.vx=0; if(near&&ad<3.2&&e.gr){ e.vx=-e.face*2; } e.fr=e.at2>0?2:(Math.abs(e.vx)>.1?1:0); if(e.at2>0) e.at2-=dt;
      if(near&&e.tm<=0){ e.at2=.3; e.tm=1.9; eProj({k:"banana",img:"wp_banana",x:e.x+e.face*.4,y:e.y-1,vx:e.face*Math.min(9,ad*1.25+2),vy:-8,g:GRAV*.5,dmg:1,s:.35,vr:12}); sfx("whoosh",.5,1.4); } break;
    case "beetle":
      if(e.st==="roll"){ e.vx=e.face*8.5; e.fr=2; e.rot=(e.rot||0)+e.face*dt*14; if(e.tm<=0||e.bumped){ e.st="dizzy"; e.tm=1.4; e.rot=0; if(e.bumped){ shake(.1); SND.land(); } } }
      else if(e.st==="dizzy"){ e.vx=0; e.fr=3; if(e.tm<=0){ e.st="walk"; e.tm=1.8; } }
      else { walkAI(e,1.1,dt); e.fr=1; if(near&&Math.abs(dy)<1.5&&e.tm<=0&&ad<7){ towardFace(e); e.st="roll"; e.tm=2.2; } } break;
    case "mushroom": towardFace(e); e.vx=0; e.fr=e.at2>0?2:(e.tm<.5&&ad<5?1:0); if(e.at2>0) e.at2-=dt;
      if(ad<5&&Math.abs(dy)<2&&e.tm<=0){ e.at2=.45; e.tm=2.6; eProj({k:"gas",x:e.x+e.face*1.3,y:e.y-.6,vx:e.face*.6,vy:0,g:0,dmg:1,life:1.7,r:1.05}); tone("sawtooth",120,60,.4,.04); } break;
    case "bat":
      if(e.st==="swoop"){ var ang=Math.atan2(e.ty-e.y,e.tx-e.x); e.vx=Math.cos(ang)*7; e.vy=Math.sin(ang)*7; e.fr=2; if(e.tm<=0||Math.hypot(e.tx-e.x,e.ty-e.y)<.4){ e.st="back"; e.tm=1.4; } }
      else if(e.st==="back"){ e.vx=(e.x0-e.x)*1.2; e.vy=(e.y0-e.y)*1.6; e.fr=1; if(e.tm<=0){ e.st="idle"; e.tm=1.6; } }
      else { e.vx=Math.sin(G.t*1.3+e.id)*1.2; e.vy=Math.cos(G.t*2.1+e.id)*.8+(e.y0-e.y); e.fr=(G.t*6|0)%2; if(near&&ad<6.5&&e.tm<=0){ e.st="swoop"; e.tm=1.1; e.tx=h.x; e.ty=h.y-.7; tone("square",1800,2400,.1,.03); } }
      if(Math.abs(e.vx)>.2) e.face=e.vx>0?1:-1; break;
    case "bees": if(ad<10&&!h.dead){ e.vx=clamp(dx,-1,1)*2.4+Math.sin(G.t*4+e.id)*1.2; e.vy=clamp(h.y-1.2-e.y,-1,1)*2+Math.cos(G.t*5+e.id); } else { e.vx=Math.sin(G.t+e.id)*1; e.vy=(e.y0-e.y); } e.fr=(G.t*8|0)%2; if(Math.abs(e.vx)>.2) e.face=e.vx>0?1:-1;
      if(ad<1.2&&Math.abs(dy-1)<1) e.fr=2; break;
    case "drone": e.vx=ad<11?clamp(dx,-1,1)*2.2:0; e.vy=(e.y0-.5+Math.sin(G.t*2+e.id)*.3-e.y)*2; e.fr=1; if(e.vx) e.face=e.vx>0?1:-1;
      if(ad<1.6&&dy>0&&e.tm<=0){ e.tm=2; e.fr=2; eProj({k:"ball",x:e.x,y:e.y-.1,vx:e.vx*.3,vy:0,g:GRAV*.55,dmg:1,col:["#ff4d6d","#3ab0ff","#3ddc84"][(Math.random()*3)|0],r:.25}); } break;
    case "cannon": towardFace(e); e.vx=0; e.fr=e.at2>0?2:0; if(e.at2>0) e.at2-=dt;
      if(ad<11&&Math.abs(dy)<3&&e.tm<=0){ e.at2=.3; e.tm=2.4; eProj({k:"cork",x:e.x+e.face*.7,y:e.y-.55,vx:e.face*8,vy:0,g:0,dmg:1,r:.22,col:"#b07a3c"}); tone("sine",180,60,.2,.12); fx("hx2_smoke",e.x+e.face*.8,e.y-.6,{s:.4,d:.4,a:.7}); } break;
    case "archer": towardFace(e); e.vx=0; e.fr=e.at2>0?2:(e.tm<.6?1:0); if(e.at2>0) e.at2-=dt;
      if(ad<11&&Math.abs(dy)<3.5&&e.tm<=0){ e.at2=.3; e.tm=2.2; eProj({k:"arrow",x:e.x+e.face*.6,y:e.y-.85,vx:e.face*9.5,vy:-2.5+dy*.4,g:GRAV*.25,dmg:1}); sfx("whoosh",.5,1.6); } break;
    case "police": case "beret": case "swat": case "gunman": gunAI(e,d,dt,dx,dy,ad); break;
    case "ninja": case "brute": meleeAI(e,d,dt,dx,dy,ad,near); break;
    case "snowman": towardFace(e); e.vx=0; e.fr=e.at2>0?2:(e.tm<.5?1:0); if(e.at2>0) e.at2-=dt;
      if(near&&e.tm<=0){ e.at2=.35; e.tm=2.1; eProj({k:"snow",x:e.x+e.face*.5,y:e.y-1,vx:e.face*Math.min(9,ad*1.2+2),vy:-7,g:GRAV*.5,dmg:1,r:.25,col:"#f4fbff"}); } break;
  }
  if(e.slipT>0){ e.fr=3; }
  /* bhautiki */
  e.bumped=0;
  if(e.fly){ if(frozen){ e.vx*=.9; e.vy=Math.min(e.vy+GRAV*.3*dt,6); } else if(e.kb>0){ e.vx*=Math.pow(.02,dt); e.vy*=Math.pow(.02,dt); } e.x+=e.vx*dt; e.y+=e.vy*dt; }
  else { if(e.kb>0||frozen) e.vx*=Math.pow(.03,dt); e.vy=Math.min(e.vy+GRAV*dt,22); e.pgr=e.gr; e.gr=false;
    if(moveX(e,e.vx*dt,true)) e.bumped=1; moveY(e,e.vy*dt,false); slopeSnap(e); if(e.y>G.L.H+2){ e.dead=1; e.deadT=9; } }
  /* takkar hero se */
  if(!h.dead&&h.inv<=0&&overlap(e,h)&&!e.dead){
    if(h.vy>2&&h.y-(e.y-e.h)<.55&&e.t!=="mushroom"){ h.vy=-11.5; h.jumpHeld=0; hitEnemy(e,1,dx>0?-1:1,null); ptxt("Dhapp! 👟",e.x,e.y-e.h-.5,"#fff"); }
    else if(h.dashT<=0&&!frozen) hurt(dx>0?1:-1);
  }
}

/* v77 sipahi: dekhte hi laal nishana, phir goli (talwar se goli wapas bhej sakte ho) */
function gunAI(e,d,dt,dx,dy,ad){ var h=G.h, see=ad<12&&Math.abs(dy)<3.2&&!h.dead;
  if(e.aimT>0){ e.vx=0; towardFace(e); e.aimT-=dt; e.fr=1; if(e.aimT<=0){ var D=GUNS[d.gun]||GUNS.pistol, n=d.gun==="shot"?3:d.gun==="smg"?3:1; e.burst=n; e.bt=0; } return; }
  if(e.burst>0){ e.vx=0; e.bt-=dt; if(e.bt<=0){ e.burst--; e.bt=.13; var a=Math.atan2(h.y-.8-(e.y-1),h.x-e.x)+(Math.random()-.5)*.12, sp2=13; if(d.gun==="shot") a+=(e.burst-1)*.12;
      eProj({k:"bul",x:e.x+e.face*.7,y:e.y-1,vx:Math.cos(a)*sp2,vy:Math.sin(a)*sp2,g:0,dmg:1,r:.13,col:"#ff7a3a",life:1.6}); tone("square",700,140,.06,.045); fx("hx2_spark",e.x+e.face*.85,e.y-1,{s:.35,d:.1,add:1}); }
    if(e.burst<=0) e.tm=1.5+Math.random()*1.1-Math.min(.7,G.lv*.03); return; }
  if(see&&e.tm<=0){ e.aimT=Math.max(.28,.55-G.lv*.012); towardFace(e); return; }
  if(see){ towardFace(e); e.vx=ad>7?e.face*d.sp:ad<4?-e.face*d.sp*.6:0; if(e.vx){ var fx3=fl(e.x+Math.sign(e.vx)*(e.w/2+.12)), bl=cell(fx3,fl(e.y+.1)); if(!(solidCh(bl)||bl==="=")) e.vx=0; } }
  else walkAI(e,d.sp*.6,dt); }
function meleeAI(e,d,dt,dx,dy,ad,near){ if(near&&Math.abs(dy)<2.5){ towardFace(e);
    if(e.t==="ninja"){ e.vx=e.face*d.sp; if(e.gr&&e.tm<=0&&ad<4.5){ e.vy=-11; e.gr=false; e.tm=1.4; sfx("whoosh",.5,1.4); } }
    else { if(e.st==="charge"){ e.vx=e.face*7; e.tm2=(e.tm2||0)-dt; if(e.tm2<=0||e.bumped){ e.st=""; e.tm=1.8; if(e.bumped){ e.stun=1; shake(.2); } } }
      else { e.vx=e.face*d.sp; if(e.tm<=0&&ad<7){ e.st="charge"; e.tm2=.9; tone("sawtooth",160,90,.3,.06); } } } }
  else walkAI(e,d.sp*.5,dt); }

/* ---------- boss ---------- */
function bossBar(){ var b=G.boss, bb=$("sfBoss"); if(!bb) return; if(!b||!G.arena||!G.arena.on||b.dead){ bb.hidden=true; return; } bb.hidden=false; $("sfBossN").textContent="💀"; $("sfBossHp").style.width=Math.max(0,b.hp/b.max*100)+"%"; }
function bossStep(e,dt){
  var h=G.h, b=BOSS[e.t], A=G.arena;
  if(e.dead){ e.deadT+=dt; return; }
  if(e.st==="sleep"){ e.fr=0; if(A&&A.on){ e.st="intro"; e.tm=1.3; shake(.4); SND.boom(); ptxt(b.nm,e.x,e.y-e.h-1,"#ffd23f",1); } return; }
  if(e.hitT>0) e.hitT-=dt; if(e.frz>0){ e.frz-=dt; return; } if(e.stun>0){ e.stun-=dt; e.fr=0; if(Math.random()<.1) fx("hx2_spark",e.x,e.y-e.h,{s:.4,d:.3}); applyBossPhys(e,dt); return; }
  if(e.burn>0){ e.burn-=dt; e.bt=(e.bt||0)-dt; if(e.bt<=0){ e.bt=.5; e.hp-=.3; if(e.hp<=0){ killEnemy(e); return; } } }
  var dx=h.x-e.x, ad=Math.abs(dx), spd=b.sp*(e.ph===2?1.35:1); e.tm-=dt;
  if(e.st!=="atk"&&e.st!=="tele"&&e.st!=="charge"&&e.st!=="hop") towardFace(e);
  switch(e.st){
    case "intro": e.fr=2; e.vx=0; if(e.tm<=0){ e.st="idle"; e.tm=.6; } break;
    case "idle": e.fr=0; e.vx=0; if(e.tm<=0){ e.st="move"; e.tm=.9+Math.random()*.8; } break;
    case "move": e.fr=1; e.vx=ad>2.2?e.face*spd:0;
      if(b.fly){ e.vx=Math.sin(G.t*.8)*spd; e.vy=((A.y-6.5+Math.sin(G.t*1.6))-e.y)*2; }
      if(e.tm<=0){ e.atk=b.at[e.ai++%b.at.length]; e.st="tele"; e.tm=e.ph===2?.45:.65; fx("hx2_lvlup",e.x,e.y,{s:1.6,d:e.tm,a:.5,add:1}); ptxt("❗",e.x,e.y-e.h-.6,"#ff4d4d",1); } break;
    case "tele": e.fr=1; e.vx=0; if(b.fly) e.vy=0; if(e.tm<=0){ e.st="atk"; e.tm=.5; bossAttack(e); } break;
    case "atk": e.fr=2; if(e.tm<=0&&e.atk!=="charge"&&e.atk!=="hop"&&e.atk!=="swoop"){ e.st="rest"; e.tm=e.ph===2?.6:1; } break;
    case "charge": e.fr=2; e.vx=e.face*12; if(e.bumped||e.x<A.x0+2&&e.face<0||e.x>A.x1-2&&e.face>0){ e.st="rest"; e.vx=0; e.stun=1.5; shake(.4); SND.boom(); ptxt("Dhishkyaaon! 💫",e.x,e.y-e.h-.5,"#fff"); debris(e.x+e.face*1.2,e.y-1,8); } break;
    case "hop": e.fr=2; if(e.gr&&e.tm<=0){ e.st="rest"; e.tm=.9; e.vx=0; shockwave(e.x,A.y,2); shake(.4); SND.boom(); } break;
    case "swoop": e.fr=2; var ang=Math.atan2(e.ty-e.y,e.tx-e.x); e.vx=Math.cos(ang)*11; e.vy=Math.sin(ang)*11; if(e.tm<=0||Math.hypot(e.tx-e.x,e.ty-e.y)<.6){ e.st="rest"; e.tm=.8; } break;
    case "rest": e.fr=0; e.vx*=.9; if(b.fly) e.vy=((A.y-6.5)-e.y)*1.5; if(e.tm<=0){ e.st="idle"; e.tm=.4; } break;
  }
  if(e.st==="atk"&&e.atk==="tongue"&&e.tg){ e.tg.t+=dt; var len=Math.sin(Math.min(1,e.tg.t/.5)*Math.PI)*6.5; e.tg.len=len; var tx=e.x+e.face*(e.w*.4+len), ty=e.y-e.h*.55;
    if(!h.dead&&Math.abs(h.y-.7-ty)<.8&&(e.face>0?(h.x>e.x&&h.x<tx):(h.x<e.x&&h.x>tx))) hurt(e.face,"Jeebh! 👅"); if(e.tg.t>=.5) e.tg=null; }
  applyBossPhys(e,dt);
  if(!h.dead&&h.inv<=0&&overlap(e,h)){
    if(h.vy>2&&h.y-(e.y-e.h)<.6&&!b.fly){ h.vy=-13; hitEnemy(e,1,dx>0?-1:1,null); }
    else if(h.dashT<=0) hurt(dx>0?1:-1); }
}
function applyBossPhys(e,dt){ var b=BOSS[e.t]; e.bumped=0;
  if(b.fly){ e.x+=e.vx*dt; e.y+=(e.vy||0)*dt; e.x=clamp(e.x,G.arena.x0+2,G.arena.x1-2); }
  else { e.vy=Math.min((e.vy||0)+GRAV*dt,24); e.pgr=e.gr; e.gr=false; if(moveX(e,e.vx*dt,false)) e.bumped=1; moveY(e,e.vy*dt,false); e.x=clamp(e.x,G.arena.x0+1.5,G.arena.x1-1.5); } }
function shockwave(x,y,n){ for(var s=-1;s<=1;s+=2){ for(var i=0;i<(n||1);i++) eProj({k:"shock",img:"hx2_shock",x:x+s*(1+i*1.5),y:y-.3,vx:s*7.5,vy:0,g:0,dmg:1,life:1.4,s:.8,ground:1}); } }
function bossAttack(e){ var h=G.h, A=G.arena, dx=h.x-e.x, two=e.ph===2;
  switch(e.atk){
    case "punch": case "slam": e.vy=-6; shockwave(e.x,A.y,two?2:1); shake(.35); SND.boom(); fx("hx2_shock",e.x,A.y,{s:2.2,d:.4,add:1}); break;
    case "leaf": for(var i=0;i<(two?7:5);i++) eProj({k:"leaf",x:e.x,y:e.y-e.h*.7,vx:(i-2)*2.2+e.face*2,vy:-9-Math.random()*3,g:GRAV*.45,dmg:1,r:.25,col:"#4caf50"}); sfx("whoosh",.7,.8); break;
    case "charge": e.st="charge"; tone("square",420,400,.35,.08); tone("square",350,340,.35,.08,.35); ptxt("PAAAN PAAAN! 🛺",e.x,e.y-e.h-.5,"#ffd23f"); break;
    case "honk": tone("square",420,400,.5,.09); shockwave(e.x,A.y,1); ptxt("POM POM! 📯",e.x,e.y-e.h-.5,"#fff"); break;
    case "tongue": e.tg={t:0,len:0}; tone("sine",300,900,.3,.06); break;
    case "hop": e.st="hop"; e.vy=-17; e.vx=clamp(dx*1.1,-9,9); e.gr=false; e.tm=.25; break;
    case "swing": e.vx=e.face*7; setTimeout(function(){ if(!G||e.dead) return; fx("sl_gold",e.x+e.face*1.4,e.y-1.2,{s:1.8,d:.25,fl:e.face<0,add:1}); SND.swing(3); var hh=G.h; if(Math.abs(hh.x-(e.x+e.face*1.3))<1.9&&Math.abs(hh.y-e.y)<2) hurt(e.face,"Danda! 🪄"); },220); break;
    case "curse": for(var j=0;j<(two?4:3);j++) eProj({k:"curse",x:e.x,y:e.y-e.h*.7,vx:(j-1)*2,vy:-3,g:0,dmg:1,life:3.2,r:.3,col:"#b04dff",home:1}); tone("sine",200,600,.5,.05); break;
    case "pan": for(var k=0;k<(two?4:3);k++) eProj({k:"pan",img:"wp_pan",x:e.x,y:e.y-e.h*.8,vx:clamp(dx,-12,12)*(.55+k*.22),vy:-10-k*1.2,g:GRAV*.6,dmg:1,s:.55,vr:10}); SND.swing(2); break;
    case "flame": for(var m=0;m<(two?4:3);m++){ (function(xx,dl){ setTimeout(function(){ if(!G) return; fx("hx2_smoke",xx,A.y,{s:.6,d:.5,a:.7}); setTimeout(function(){ if(!G) return; eProj({k:"pillar",x:xx,y:A.y,vx:0,vy:0,g:0,dmg:1,life:.7,r:.7,pillar:1}); fx("hx2_boom",xx,A.y-.8,{s:1.3,d:.5,add:1}); SND.fire(); },550); },dl); })(clamp(h.x+(m-1)*2.2,A.x0+1,A.x1-1),m*180); } break;
    case "rocks": for(var n=0;n<(two?8:6);n++){ var rx=A.x0+2+Math.random()*(A.x1-A.x0-4); if(n===0) rx=h.x; eProj({k:"rock",x:rx,y:G.cam.y-1-Math.random()*3,vx:0,vy:2,g:GRAV*.6,dmg:1,r:.45,rock:1,warn:rx,life:4}); } shake(.3); SND.boom(); break;
    case "fire": for(var q=0;q<(two?5:3);q++){ var a=Math.atan2(h.y-.7-(e.y-e.h*.5),dx)+(q-(two?2:1))*.18; eProj({k:"fire",img:"sp_fire",x:e.x+e.face*1.2,y:e.y-e.h*.5,vx:Math.cos(a)*8,vy:Math.sin(a)*8,g:0,dmg:1,s:.45,vr:8,life:2.5}); } SND.fire(); break;
    case "swoop": e.st="swoop"; e.tx=h.x; e.ty=h.y-.8; e.tm=1.2; tone("sawtooth",300,900,.3,.05); break;
  } }
function bossDown(e){ var A=G.arena; shake(.8); SND.boom(); setTimeout(function(){ SND.boom(); },250); say(["zabardast","excellent"],true); face("fc_proud",3);
  for(var i=0;i<6;i++) fx("hx2_boom",e.x+(Math.random()-.5)*2,e.y-Math.random()*2,{s:1.4,d:.5+i*.1,add:1});
  ptxt("BOSS HAARA! 🏆",e.x,e.y-e.h-1.5,"#ffd23f",1);
  G.ents.push({k:"chest",t:"gold",x:clamp(e.x,A.x0+3,A.x1-4),y:A.y,open:0,id:G.id++,bossC:1}); G.chestTot++;
  if(G.m<G.maps-1&&!G.ow){ G.ents.push({k:"exit",x:A.x1-2.5,y:A.y,id:G.id++}); bossBar(); return; }
  G.ents.push({k:"duel",x:A.x1-3.5,y:A.y,id:G.id++,boss:1,bn:(BOSS[e.t]?BOSS[e.t].nm.replace(/ [^ ]*$/,""):"Boss")+" ka Saaya"}); bossBar(); }

/* ---------- jaal / troll ---------- */
function trollStep(e,dt){ var h=G.h, dx=h.x-e.x, ad=Math.abs(dx); e.tm-=dt;
  switch(e.t){
    case "piano": case "anvil":
      if(e.st===0&&ad<2.2&&dx<1){ e.st=1; e.tm=.5; e.tx=h.x+h.vx*.25; e.py=G.cam.y-2; tone("sine",900,1200,.2,.03); }
      else if(e.st===1){ if(e.tm<=0){ e.py+=dt*30; if(e.py>=e.y){ e.py=e.y; e.st=2; SND.piano(); shake(.4); debris(e.tx,e.y,8); if(Math.abs(h.x-e.tx)<1.1&&h.y>e.y-1.5) kill(); } } } break;
    case "glove": if(e.st===0&&ad<1.3&&Math.abs(h.y-e.y)<1.5){ e.st=1; e.tm=.35; h.vx=(dx>0?1:-1)*14; h.vy=-9; h.kbT=.35; SND.spring(); funny(.8); ptxt("BOING! 🥊",e.x,e.y-1.8,"#ffd23f",1); face("fc_shock",1); } if(e.st===1&&e.tm<=0){ e.st=3; e.tm=2.5; } if(e.st===3&&e.tm<=0) e.st=0; break;
    case "flagm": if(e.st===0&&ad<1.1&&Math.abs(h.y-e.y)<2){ e.st=1; e.tm=1.2; tone("square",300,90,.2,.1); kill(); } else if(e.st===1&&ad<1.1&&Math.abs(h.y-e.y)<2){ kill(); } break;
    case "door": if(e.st===0&&dx>-3.2&&dx<0){ e.st=1; e.tm=1.8; ptxt("Darwaza bhaag gaya 😂",e.x,e.y-2.6,"#ffd23f",1); funny(.8); } if(e.st===1){ e.x+=dt*8; if(e.tm<=0) e.st=2; } break;
    case "banana": if(e.st===0&&ad<.6&&Math.abs(h.y-e.y)<.4&&h.gr){ e.st=1; h.slip=.75; h.slipDir=h.face; SND.slip(); ptxt("Phisal gaye 🍌",h.x,h.y-2.2,"#fff"); e.vy=-8; e.vx=-h.face*3; face("fc_dizzy",1.4); }
      if(e.st===1){ e.vy+=GRAV*dt; e.y+=e.vy*dt; e.x+=e.vx*dt; if(e.y>e.y0+8) e.st=2; } break;
    case "chicken": if(e.st===0&&ad<.7&&Math.abs(h.y-e.y)<.5){ e.st=1; e.vy=-9; e.vx=2; SND.squeak(); ptxt("🐔 *chuuuun*",e.x,e.y-1.8,"#fff"); }
      if(e.st===1){ e.vy+=GRAV*.6*dt; e.y+=e.vy*dt; e.x+=e.vx*dt; e.rot=(e.rot||0)+dt*8; if(e.y>e.y0+10) e.st=2; } break;
    case "cloud": if(e.st===0&&dx>0&&dx<2){ e.st=1; e.tm=4.5; ptxt("Baarish 🌧",h.x,h.y-2.5,"#9cf"); } if(e.st===1){ e.x=lerp(e.x,h.x,dt*4); e.cy=h.y-3.2; h.slow=.2; if(e.tm<=0) e.st=2; } break;
    case "mouth": if(e.st===0&&ad<.7&&Math.abs(h.y-e.y)<.3){ e.st=1; tone("square",200,80,.2,.1); kill(); } break;
    case "thwomp": if(e.py==null) e.py=e.y-5.2;
      if(e.st===0){ if(ad<1.3&&h.y>e.py) { e.st=1; e.tm=.3; } }
      else if(e.st===1){ if(e.tm<=0){ e.st=2; e.v=0; } }
      else if(e.st===2){ e.v+=60*dt; e.py+=e.v*dt; if(e.py>=e.y-1.05){ e.py=e.y-1.05; e.st=3; e.tm=1.2; shake(.35); SND.boom(); debris(e.x,e.y,6); } if(Math.abs(h.x-e.x)<1&&h.y>e.py&&h.y-h.h<e.py+1.05) kill(); }
      else if(e.st===3){ if(e.tm<=0){ e.py-=dt*2.5; if(e.py<=e.y-5.2){ e.py=e.y-5.2; e.st=0; } } } break;
    case "laser": e.on=((G.t+e.id)%3)<1.5; if(e.on&&!e.wasOn) SND.laser(); e.wasOn=e.on; if(e.on&&Math.abs(h.x-e.x)<.55&&h.y>e.y-3.1) kill(); break;
    case "popspike": var hw=e.w/2;
      if(e.st===0&&dx>-hw-1.7&&dx<hw&&Math.abs(h.y-e.y)<1.2&&!h.dead){ e.st=1; e.tm=0; tone("square",900,1500,.08,.06); }
      if(e.st===1){ e.tm+=dt; if(e.tm>.1&&Math.abs(dx)<hw+.15&&h.y>e.y-.75&&!h.dead) kill(); } break;
    case "dropfloor": if(e.st===0&&h.gr&&Math.abs(h.y-e.y)<.05&&h.x>e.x0-.2&&h.x<e.x0+e.w+.2){ e.st=1; e.tm=.13; tone("sine",300,120,.2,.08); }
      if(e.st===1){ e.tm-=dt; if(e.tm<=0){ e.st=2; for(var c=0;c<e.w;c++){ setCell(e.x0+c,e.y," "); debris(e.x0+c+.5,e.y+.5,3,"hx2_dust"); } sfx("thud_2",.8,.9); } } break;
    case "gapopen": if(e.st===0&&h.x>e.x0-2.3&&h.x<e.x0+.2&&Math.abs(h.y-e.y)<1.5){ e.st=2; for(var c2=0;c2<e.w;c2++){ setCell(e.x0+c2,e.y," "); debris(e.x0+c2+.5,e.y+.5,3,"hx2_dust"); } sfx("thud_2",.8,1.2); funny(.6); } break;
    case "flip": if(e.st===0&&Math.abs(dx)<.8&&Math.abs(h.y-e.y)<2){ e.st=1; G.flip=4.5; SND.squeak(); face("fc_dizzy",4.5); funny(.7); } break;
    case "coin": if(e.st===0&&ad<1.2&&Math.abs(h.y-.5-e.y)<1.6){ e.st=1; e.tm=.8; tone("square",260,90,.2,.1); kill(); } if(e.st===1){ e.x+=dt*5; e.y-=dt*1; if(e.tm<=0) e.st=2; } break;
  } }

/* ---------- cheezein ---------- */
function itemStep(e,dt){ var h=G.h, dx=h.x-e.x, dy=(h.y-.7)-e.y, dd=Math.hypot(dx,dy);
  if(e.fall){ e.vy+=GRAV*.8*dt; e.x+=(e.vx||0)*dt; var py=e.y; e.y+=e.vy*dt; var r=fl(e.y), c=cell(fl(e.x),r);
    if(e.vy>0&&(solidCh(c)||c==="=")&&py<=r+.05){ e.y=r-.02; e.vy=-e.vy*.35; e.vx=(e.vx||0)*.6; if(Math.abs(e.vy)<1.5){ e.fall=0; e.vy=0; e.y=r-.45; } }
    if(e.y>G.L.H+2) e.gone=1; }
  if(e.k==="coin"){ var mag=h.magnet>0?4.2:1+.7*((S.ab&&S.ab.mag)|0);
    if(!h.dead&&dd<mag&&(!e.drop||e.age>.35)){ e.x+=dx*Math.min(1,dt*10); e.y+=dy*Math.min(1,dt*10); }
    e.age=(e.age||0)+dt;
    if(!h.dead&&dd<.75&&(!e.drop||e.age>.3)){ e.gone=1; if(e.uid) G.got[e.uid]=1; addC(1); G.coinsLv++; SND.coin(); fx("hx2_coins",e.x,e.y,{s:.35,s1:.1,d:.25,vy:-2}); hudSync(); }
    var p=G.pet; if(p&&!e.gone&&Math.hypot(p.x-e.x,p.y-e.y)<1.2&&(!e.drop||e.age>.3)){ e.gone=1; addC(1); G.coinsLv++; SND.coin(); hudSync(); }
  } else if(e.k==="key"){ if(dd<.9){ e.gone=1; G.key=1; SND.key(); ptxt("🔑 Chaabi mil gayi!",e.x,e.y-1.4,"#ffd23f",1); fx("hx2_lvlup",e.x,e.y+.4,{s:1,d:.5,add:1}); hudSync(); } }
  else if(e.k==="pw"){ e.age=(e.age||0)+dt; if(dd<.95&&e.age>.3){ e.gone=1; SND.power(); var nm={fire:"🔥 Aag gola x3",ice:"❄ Baraf teer x3",wind:"🌪 Toofan x3",potion:"❤ +1 Dil",shield:"🛡 Dhaal 10s",magnet:"🧲 Chumbak 12s"}[e.t];
      if(e.t==="potion") h.hp=Math.min(h.max,h.hp+1); else if(e.t==="shield") h.shield=10; else if(e.t==="magnet") h.magnet=12; else h.pw={t:e.t,n:3};
      ptxt(nm,h.x,h.y-2.3,"#8ff",1); fx("hx2_heal",h.x,h.y-.8,{s:1,d:.5,add:1}); hudSync(); } }
  else if(e.k==="cp"){ if(!e.on&&Math.abs(dx)<.9&&Math.abs(h.y-e.y)<2){ e.on=1; G.cp={x:e.x,y:e.y}; if(G.ow&&OW){ S.owSave={L:OW.L,n:OW.n,lv:G.lv,x:e.x,y:e.y,c:G.coinsLv}; sv(); } sfx("success",.7); ptxt("✅ Checkpoint",e.x,e.y-2,"#8f8",1); fx("hx2_lvlup",e.x,e.y,{s:1.2,d:.6,add:1}); h.jet=h.jetMax; } }
  else if(e.k==="flag"){ if(G.state==="play"&&Math.abs(dx)<.9&&Math.abs(h.y-e.y)<2.2) win(); }
  else if(e.k==="home") homeStep(e,dt,h);
  else if(e.k==="guard") guardStep(e,dt);
  else if(e.k==="duel"){ if(G.state==="play"&&!h.dead&&dx>-1.2&&Math.abs(h.y-e.y)<3) startDuel(e); }
  else if(e.k==="gun"){ e.bob=(e.bob||0)+dt; if(!h.dead&&Math.abs(dx)<.9&&Math.abs(h.y-.5-e.y)<1.4&&(!e.fall||e.bob>.4)){ e.gone=1; var gd=GUNS[e.t]; if(G.gun&&G.gun.t===e.t) G.gun.n=Math.min(gd.ammo*2,G.gun.n+gd.ammo); else G.gun={t:e.t,n:gd.ammo}; SND.power(); fx("hx2_lvlup",h.x,h.y-.4,{s:1,d:.5,add:1}); hudSync(); if(!S.gunTip){ S.gunTip=1; sv(); toast("🔫 Bandook mili! 🔫 button dabaa ke rakho = goli"); } } }
  else if(e.k==="ammo"){ if(!h.dead&&Math.abs(dx)<.9&&Math.abs(h.y-.5-e.y)<1.4){ e.gone=1; if(G.gun) G.gun.n+=Math.ceil(GUNS[G.gun.t].ammo*.6); else G.gun={t:"pistol",n:GUNS.pistol.ammo}; SND.key(); hudSync(); } }
  else if(e.k==="med"){ if(!h.dead&&Math.abs(dx)<.9&&Math.abs(h.y-.5-e.y)<1.4&&h.hp<h.max){ e.gone=1; h.hp=Math.min(h.max,h.hp+1); SND.power(); fx("hx2_heal",h.x,h.y-.8,{s:1,d:.5,add:1}); hudSync(); } }
  else if(e.k==="bcrate"){ if(!e.gone&&!h.dead&&Math.abs(dx)<.8&&Math.abs(h.y-e.y)<1.2) takeCrate(e); }
  else if(e.k==="boost"){ if(!h.dead&&Math.abs(dx)<.7&&Math.abs(h.y-e.y)<.35&&!(h.boostT>0)){ h.boostT=.6; h.vx=(h.face||1)*15.5; h.vy=-9.5; h.gr=false; e.sq=.25; SND.spring(); shake(.12); } if(e.sq>0) e.sq-=dt; }
  else if(e.k==="cage"){ if(e.hitT>0) e.hitT-=dt; if(e.free){ e.ft+=dt; e.x+=dt*4.5; e.y-=0; if(e.ft>3) e.gone=1; } }
  else if(e.k==="exit"){ if(G.state==="play"&&Math.abs(dx)<.8&&Math.abs(h.y-e.y)<2.2) nextMap(); }
  else if(e.k==="npc"){ if(e.laugh>0) e.laugh-=dt; }
  else if(e.k==="chest"){ if(e.t==="mimic"&&!e.dead){ if(e.hitT>0) e.hitT-=dt; e.cd=(e.cd||0)-dt;
      if(!e.awake&&Math.abs(dx)<1.4&&Math.abs(h.y-e.y)<1.5){ e.awake=1; ptxt("TRUST NOTHING 😈",e.x,e.y-1.8,"#ff6b6b",1); funny(.9); face("fc_shock",1.3); }
      if(e.awake){ if(Math.abs(dx)<1.2&&Math.abs(h.y-e.y)<1.5&&e.cd<=0){ e.cd=1.1; e.bite=.25; tone("square",300,100,.15,.09); hurt(dx>0?1:-1,"Sandook ne kaata! 😱"); } if(e.bite>0) e.bite-=dt; e.x+=clamp(dx,-1,1)*dt*.8; } }
    else if(!e.open&&e.t!=="mimic"&&Math.abs(dx)<.9&&Math.abs(h.y-e.y)<1.3&&IN.U){ openChest(e); } }
}
function takeCrate(e){ if(e.gone) return; e.gone=1; var n=10+Math.min(10,(G.lv/3)|0); G.blocks=Math.min(99,(G.blocks|0)+n); SND.chest(); fx("hx2_lvlup",e.x,e.y-.4,{s:1,d:.5,add:1}); debris(e.x,e.y-.4,6,"hx2_dust"); hudSync(); if(!S.blkTip){ S.blkTip=1; sv(); toast("🧱 +"+n+" block! 🧱 button = saamne / pairon ke neeche block rakho"); } }
function doorCheck(){ var h=G.h; if(!G.key) return; var tx=fl(h.x+h.face*(h.w/2+.15)); for(var r=fl(h.y-1.3);r<=fl(h.y-.1);r++) if(cell(tx,r)==="D"){ for(var y=0;y<G.L.H;y++) if(cell(tx,y)==="D") setCell(tx,y,"d"); G.key=0; SND.door(); ptxt("🚪 Khul gaya!",tx,r-1,"#8f8",1); hudSync(); return; } }
function crumbStep(dt){ var h=G.h; for(var k in G.crumb){ var c=G.crumb[k]; c.t-=dt;
  if(c.st===0&&c.t<=0){ c.st=1; c.t=4.5; setCell(c.x,c.y," "); debris(c.x+.5,c.y+.5,6); sfx("thud_2",.6,1.2); }
  else if(c.st===1&&c.t<=0){ if(!(Math.abs(h.x-(c.x+.5))<1&&h.y>c.y&&h.y-h.h<c.y+1)){ setCell(c.x,c.y,"C"); delete G.crumb[k]; } else c.t=.5; } } }
function moverStep(m,dt){ var nx=m.x+m.dir*m.sp*dt; if(nx>m.x1){ nx=m.x1; m.dir=-1; } if(nx<m.x0){ nx=m.x0; m.dir=1; } m.dx=nx-m.x; m.x=nx; }

/* ---------- goli / projectiles ---------- */
function prStep(dt){ var h=G.h;
  G.pr=G.pr.filter(function(p){ p.life-=dt; if(p.life<=0) return false;
    if(p.home&&!h.dead){ var a=Math.atan2(h.y-.7-p.y,h.x-p.x); p.vx+=Math.cos(a)*9*dt; p.vy+=Math.sin(a)*9*dt; var sp=Math.hypot(p.vx,p.vy); if(sp>4.5){ p.vx*=4.5/sp; p.vy*=4.5/sp; } }
    p.vy+=(p.g||0)*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot=(p.rot||0)+(p.vr||0)*dt;
    if(p.ground){ var below=cell(fl(p.x),fl(p.y+.5)); if(!solidCh(below)&&below!=="/"&&below!=="\\") return false; if(Math.random()<.3) fx("hx2_dust",p.x,p.y+.3,{s:.3,d:.25,a:.6}); }
    else if(p.k==="rkt"&&solidCh(cell(fl(p.x),fl(p.y)))){ explode(p.x-p.vx*.02,p.y,p.boom||2.2,1); return false; }
    else if(p.k==="bul"&&solidCh(cell(fl(p.x),fl(p.y)))){ var bc=cell(fl(p.x),fl(p.y)); if(p.me&&BLK[bc]&&Math.random()<.35) mineHit(fl(p.x),fl(p.y),1); fx("hx2_spark",p.x,p.y,{s:.3,d:.12,add:1}); return false; }
    else if(!p.pillar&&p.k!=="gas"&&!p.rock&&solidCh(cell(fl(p.x),fl(p.y)))){ fx(p.k==="fire"?"hx2_boom":"hx2_dust",p.x,p.y,{s:.6,d:.3,add:p.k==="fire"?1:0}); if(p.k==="snow"||p.k==="ball") tone("sine",500,200,.1,.04); return false; }
    if(p.rock&&p.vy>0&&solidCh(cell(fl(p.x),fl(p.y+p.r)))){ debris(p.x,p.y,5); SND.land(); return false; }
    if(p.k==="rkt"&&Math.random()<.7) fx("hx2_smoke",p.x-p.vx*.03,p.y,{s:.35,s1:.7,d:.4,a:.6});
    if(p.me){ var hit=false; G.ents.forEach(function(e){ if(hit&&!p.pierce) return;
      if(e.k==="barrel"&&!e.gone&&Math.abs(e.x-p.x)<.55&&p.y>e.y-1.1&&p.y<e.y){ e.gone=1; hit=true; explode(e.x,e.y-.55,2.2); return; }
      if(e.k==="cage"&&!e.free&&Math.abs(e.x-p.x)<.7&&p.y>e.y-1.8&&p.y<e.y){ hit=true; cageHit(e,p.k==="rkt"?3:.5); return; } if((e.k==="en"||e.k==="boss")&&!e.dead&&!(p.hit&&p.hit[e.id])&&Math.abs(e.x-p.x)<e.w/2+.35&&p.y>e.y-e.h-.3&&p.y<e.y+.2){
        p.hit=p.hit||{}; p.hit[e.id]=1; if(p.frz) e.frz=p.frz; if(p.push&&e.k==="en"){ e.vx=p.push*9; e.vy=-6; e.kb=.5; } hitEnemy(e,p.dmg,p.vx>0?1:-1,null); hit=true; } });
      if(hit&&!p.pierce){ if(p.k==="rkt"){ explode(p.x,p.y,p.boom||2.2,1); return false; } fx(p.k==="fire"?"hx2_boom":"hx2_spark",p.x,p.y,{s:p.k==="bul"?.45:.8,d:.25,add:1}); return false; } return true; }
    if(!h.dead&&h.inv<=0){ var r=p.r||.3, hx=Math.abs(h.x-p.x)<h.w/2+r, hy=p.y>h.y-h.h-r&&p.y<h.y+r;
      if(p.k==="gas"){ hx=Math.abs(h.x-p.x)<p.r+.2; hy=Math.abs(h.y-.7-p.y)<p.r+.3; }
      if(p.pillar){ hx=Math.abs(h.x-p.x)<.8; hy=h.y>p.y-2.6; }
      if(hx&&hy){ var why={bul:"Goli lagi 💥",banana:"Kela laga 🍌",cork:"Dhakkan! 🍾",arrow:"Plunger teer 😂",snow:"Baraf ka gola ☃",ball:"Paani ka gubbara 💦",gas:"Badbu! 🍄",pan:"Tawa laga! 🍳",fire:"Jal gaye 🔥",rock:"Patthar! 🪨",shock:"Dhamaka! 💥",leaf:"Patta laga 🍃",curse:"Jaadu! 🪄"}[p.k];
        if(hurt(p.vx>0?1:p.vx<0?-1:-h.face,why)){ if(p.k==="ball"||p.k==="snow") fx("hx2_heal",p.x,p.y,{s:.6,d:.3}); } if(p.k!=="gas"&&p.k!=="pillar"&&p.k!=="shock") return false; } }
    return true; }); }

/* ---------- pet ---------- */
function petStep(dt){ var p=G.pet; if(!p) return; var h=G.h, P=PETS[p.t]; p.tm+=dt; p.cd-=dt; if(p.atk>0) p.atk-=dt;
  var tx=h.x-h.face*1.25, ty=P.fly?h.y-1.9+Math.sin(p.tm*3)*.18:h.y;
  if(p.atk>0&&p.tgt&&!p.tgt.dead){ tx=p.tgt.x-p.face*.6; ty=P.fly?p.tgt.y-p.tgt.h*.6:p.tgt.y; }
  p.x+=(tx-p.x)*Math.min(1,dt*(p.atk>0?12:5)); p.y+=(ty-p.y)*Math.min(1,dt*6);
  if(!(p.atk>0)) p.face=h.x-p.x>.1?1:h.x-p.x<-.1?-1:p.face;
  if(p.cd<=0&&!h.dead){ var best=null, bd=6.5; G.ents.forEach(function(e){ if((e.k==="en"||(e.k==="boss"&&e.st!=="sleep"))&&!e.dead){ var d=Math.hypot(e.x-p.x,e.y-p.y); if(d<bd){ bd=d; best=e; } } });
    if(best){ p.cd=P.shoot?2:2.4; p.face=best.x>p.x?1:-1; var sn=SND[P.snd]; if(sn) sn();
      if(P.shoot){ var a=Math.atan2(best.y-best.h*.5-p.y,best.x-p.x), sp=12;
        if(P.shoot==="laser"){ G.zap={x0:p.x,y0:p.y,x1:best.x,y1:best.y-best.h*.5,t:.15,c:"#5ff"}; hitEnemy(best,P.dmg,p.face,null); SND.laser(); }
        else G.pr.push({k:P.shoot==="fire"?"fire":"feather",img:P.shoot==="fire"?"sp_fire":null,x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,g:0,dmg:P.dmg,me:1,life:1.3,s:.35,r:.2,col:"#c8a27a",vr:6});
        p.atk=.3; p.tgt=null; }
      else { p.atk=.45; p.tgt=best; setTimeout(function(){ if(G&&best&&!best.dead){ hitEnemy(best,P.dmg,p.face,null); if(P.stun) best.stun=1; } },200); } } }
}

/* ---------- jeet ---------- */
function win(){ var h=G.h; if(G.state!=="play") return; G.state="win"; G.winT=0; h.vx=0; SND.win(); say(["shabash","zabardast","kamaal","excellent","levelpaar","badhiya"],true); face("fc_proud",4);
  for(var i=0;i<8;i++) fx("hx2_lvlup",h.x+(Math.random()-.5)*3,h.y,{s:1,d:.6+i*.08,add:1});
  var L=G.lv, st=G.deaths===0?3:G.deaths<=3?2:1, bonus=15+Math.min(60,L*2)+(G.L.boss?80+Math.min(200,L*4):0);
  addC(bonus); G.bonus=bonus; G.starsGot=st; G.first=!S.done[L];
  if(G.ow){ var owb=30*(OW?OW.n:5); addC(owb); G.bonus+=owb; delete S.owSave; }
  if(!G.ch&&!G.ow){ S.done[L]=1; S.stars[L]=Math.max(S.stars[L]|0,st); S.lv=Math.max(S.lv|0,L+1); var tm=Math.round(G.time); if(!S.best[L]||tm<S.best[L]) S.best[L]=tm; } sv();
  setTimeout(showWin,1300); }

/* ---------- chitra (render) ---------- */
function A(n){ return M&&M.it&&M.it[n]; }
function drawIt(c,n,x,y,hT,o){ var r=A(n), i=im("it"); if(!r||!ok(i)) return; o=o||{}; var T=V.T, h=hT*T, w=h*r[2]/r[3];
  c.save(); c.translate(x*T,y*T); if(o.rot) c.rotate(o.rot); if(o.fl) c.scale(-1,1); if(o.sy) c.scale(1,o.sy); if(o.a!=null) c.globalAlpha=o.a;
  c.drawImage(i,r[0],r[1],r[2],r[3],-w/2,o.bot?-h:-h/2,w,h); c.restore(); }
function tileRect(n){ var m=M["t_"+G.W.id]; return m&&m[n]; }
function drawTile(c,n,x,y,o){ var r=tileRect(n), i=im("t_"+G.W.id); if(!r||!ok(i)) return false; var T=V.T, ox=(r[0]%112)/112*T, oy=(r[1]%112)/112*T, w=r[2]/112*T, h=r[3]/112*T;
  if(o&&o.fl){ c.save(); c.translate((x+.5)*T,0); c.scale(-1,1); c.drawImage(i,r[0],r[1],r[2],r[3],-T/2+ox-.5,y*T+oy-.5,w+1,h+1); c.restore(); }
  else c.drawImage(i,r[0],r[1],r[2],r[3],x*T+ox-.5,y*T+oy-.5,w+1,h+1); return true; }
function drawTileBig(c,n,cx,by,hT,o){ var r=tileRect(n), i=im("t_"+G.W.id); if(!r||!ok(i)) return; var T=V.T, h=hT*T, w=h*r[2]/r[3]; o=o||{};
  c.save(); c.translate(cx*T,by*T); if(o.fl) c.scale(-1,1); if(o.a!=null) c.globalAlpha=o.a; if(o.rot) c.rotate(o.rot); c.drawImage(i,r[0],r[1],r[2],r[3],-w/2,-h,w,h); c.restore(); }
/* strip sprite: sheet, row, frame */
function drawStrip(c,sheet,fr,row,col,x,y,hT,flip,flash,a,rot){ var i=im(sheet); if(!ok(i)) return; var T=V.T, s=hT*T;
  c.save(); c.translate(x*T,y*T); if(rot) c.rotate(rot); if(flip) c.scale(-1,1); if(a!=null) c.globalAlpha=a;
  c.drawImage(i,col*fr,row*fr,fr,fr,-s/2,-s,s,s);
  if(flash){ c.globalCompositeOperation="lighter"; c.globalAlpha=.65; c.drawImage(i,col*fr,row*fr,fr,fr,-s/2,-s,s,s); }
  c.restore(); }
var HROW={idle:0,run:1,jump:2,climb:3,jet:4,act:5};
function heroPose(h){ var t=h.at;
  if(h.dead) return [5,3];
  if(G.state==="win") return [5,(G.winT||0)>.6?5:4];
  if(h.shot>0) return [5,1];
  if(h.slideT>0) return [2,5]; if(h.vaultT>0) return [2,4]; if(h.ledgeT>0) return [3,0];
  if(h.atkT>0) return h.combo===3?[5,2]:[5,0];
  if(h.climb) return h.climb==="|"?[3,3+((t*6|0)%2)]:[3,1+((t*6|0)%2)];
  if(h.dashT>0) return [4,(S.wp==="fire")?4:3];
  if(h.jetOn&&h.jet>0) return [4,1+((t*10|0)%2)];
  if(h.wall) return [3,0];
  if(h.slip>0) return [2,4];
  if(!h.gr&&!h.pgr){ if(h.vy<-7) return [2,1]; if(h.vy<2) return [2,2]; return [2,3]; }
  if(h.landT>0) return [2,5];
  if(Math.abs(h.vx)>.6) return [1,(t*Math.max(8,Math.abs(h.vx)*1.9)|0)%6];
  return [0,(t*6|0)%6]; }
var EDS={slime:1.35,rooster:1.55,skeleton:1.9,monkey:1.6,beetle:1.5,mushroom:1.55,bat:1.45,bees:1.5,drone:1.55,cannon:1.6,archer:1.9,snowman:1.95};
function draw(){
  var c=V.cx, T=V.T, cam=G.cam, W=V.W, H=V.H, h=G.h, wid=G.W.id;
  c.setTransform(V.dpr,0,0,V.dpr,0,0);
  /* aasmaan + parallax */
  var bg=im("bg_"+wid);
  if(ok(bg)){ var asp=bg.width/bg.height, bw=Math.max(W*1.3,H*1.15*asp), bh=bw/asp, vw=W/T, px=G.L.W>vw?clamp(cam.x/(G.L.W-vw),0,1):0, py2=clamp((cam.y+3)/(G.L.H-H/T+3),0,1);
    c.drawImage(bg,-(bw-W)*px,-(bh-H)*(.15+py2*.7),bw,bh); }
  else { var gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,"#7ec8ff"); gr.addColorStop(1,"#cfeeff"); c.fillStyle=gr; c.fillRect(0,0,W,H); }
  if(G.W.houses){ var hsI=im("hs44"); if(ok(hsI)){ var hh=Math.min(H*.3,T*3.2), hw=hh, gap=hw*1.6, off=-(cam.x*T*.35)%(gap*6), hy0=H*.62-hh*.2; c.save(); c.globalAlpha=.92;
      for(var hi=-1;hi<Math.ceil(W/gap)+2;hi++){ var hx0=off+hi*gap, idx=((hi+Math.floor(cam.x*T*.35/(gap*6))*6)%6+6)%6; c.drawImage(hsI,idx*260,0,260,260,hx0,hy0,hw,hh); } c.restore(); } }
  rays(c,W,H);
  var sx=0, sy=0; if(G.shake>0){ sx=(Math.random()-.5)*G.shake*T*.55; sy=(Math.random()-.5)*G.shake*T*.55; }
  c.save(); c.translate(Math.round(-cam.x*T+sx),Math.round(-cam.y*T+sy));
  var x0=fl(cam.x)-1, x1=fl(cam.x+W/T)+2, y0=Math.max(0,fl(cam.y)-1), y1=Math.min(G.L.H-1,fl(cam.y+H/T)+1);
  /* deewar ke peeche deco */
  G.ents.forEach(function(e){ if(e.x<x0-2||e.x>x1+2) return;
    if(e.k==="deco"){ var fk=.85+Math.sin(G.t*9+e.x)*.08; glow(c,e.x,e.y-1.1,1.2*fk,"rgba(255,180,60,.28)"); drawTileBig(c,e.t,e.x,e.y,e.t==="torch"?1.1:1.05); }
    else if(e.k==="cp"){ if(e.on) glow(c,e.x,e.y-1.2,1.6,"rgba(120,255,140,.3)"); drawTileBig(c,"lantern",e.x,e.y,1.2,{a:e.on?1:.55}); } });
  /* tiles */
  for(var ty=y0;ty<=y1;ty++) for(var tx=x0;tx<=x1;tx++){ var ch=cell(tx,ty); if(ch===" ") continue;
    if(ch==="#"){ var up=cell(tx,ty-1);
      if(solidCh(up)||up==="/"||up==="\\"){ drawTile(c,"dirt",tx,ty); var dp=1; while(dp<5&&solidCh(cell(tx,ty-dp-1))) dp++; c.fillStyle="rgba(18,8,32,"+Math.min(.62,.1+dp*.12)+")"; c.fillRect(tx*T-.5,ty*T-.5,T+1,T+1); }
      else drawTile(c,"top",tx,ty); }
    else if(BLK[ch]) drawBlock(c,ch,tx,ty);
    else if(ch==="F") drawTile(c,"fill",tx,ty);
    else if(ch==="C"){ var ck=G.crumb[tx+"_"+ty], jx=ck&&ck.st===0?(Math.random()-.5)*.08:0; drawTile(c,"crumble",tx+jx,ty); }
    else if(ch==="B") drawTile(c,"secret",tx,ty);
    else if(ch==="/") drawTile(c,"slope",tx,ty);
    else if(ch==="\\") drawTile(c,"slope",tx,ty,{fl:1});
    else if(ch==="=") drawTileBig(c,"plank",tx+.5,ty+.45,.5);
    else if(ch==="H") drawTile(c,"ladder",tx,ty);
    else if(ch==="|") drawTile(c,"rope",tx,ty);
    else if(ch==="^") drawTileBig(c,"spikes",tx+.5,ty+1,.75);
    else if(ch==="S"){ var sq=G.spr&&G.spr.x===tx&&G.spr.y===ty&&G.spr.t>0?.7:1; c.save(); c.translate((tx+.5)*T,(ty+1)*T); c.scale(1,sq); c.translate(-(tx+.5)*T,-(ty+1)*T); drawTileBig(c,"spring",tx+.5,ty+1,1); c.restore(); }
    else if(ch==="D"&&cell(tx,ty-1)!=="D") drawTileBig(c,"doorlock",tx+.5,ty+3,3.05);
    else if(ch==="d"&&cell(tx,ty-1)!=="d") drawTileBig(c,"dooropen",tx+.5,ty+3,3.05);
    else if(ch==="G"&&cell(tx,ty-1)!=="G") laserGate(c,tx+.5,ty,3,true);
  }
  /* cheezein */
  G.ents.forEach(function(e){ if(e.gone||e.x<x0-3||e.x>x1+3) return; var k=e.k;
    if(k==="coin") drawIt(c,"cn_coin",e.x,e.y+Math.sin(G.t*4+(e.bob||0))*.08,.62,{sy:Math.abs(Math.cos(G.t*3+(e.bob||0)))*.6+.4});
    else if(k==="pw"){ glow(c,e.x,e.y,.9,"rgba(120,220,255,.35)"); drawIt(c,{fire:"sp_fire",ice:"sp_ice",wind:"sp_wind",potion:"sp_potion",shield:"sp_shield",magnet:"sp_magnet"}[e.t],e.x,e.y+Math.sin(G.t*4)*.1,.8); }
    else if(k==="key"){ glow(c,e.x,e.y-.4,1,"rgba(255,220,80,.35)"); drawIt(c,"ky_gold",e.x,e.y-.5+Math.sin(G.t*3)*.12,.85,{rot:Math.sin(G.t*2)*.2}); }
    else if(k==="chest"){ if(e.dead) return; var fk=e.hitT>0;
      if(e.t==="mimic") e.awake?drawIt(c,"ch_mimic",e.x,e.y,1.25*(e.bite>0?1.15:1),{bot:1}):drawTileBig(c,"chest",e.x,e.y,1.05);
      else if(e.open) drawIt(c,"ch_open",e.x,e.y,1.15,{bot:1});
      else if(e.t==="secret") drawIt(c,"ch_secret",e.x,e.y,1.15,{bot:1});
      else drawTileBig(c,e.t==="gold"?"chestg":"chest",e.x,e.y,1.05);
      if(!e.open&&e.t!=="mimic"&&Math.abs(h.x-e.x)<1.5&&Math.abs(h.y-e.y)<1.3) arrowHint(c,e.x,e.y-1.5); }
    else if(k==="lever") drawTileBig(c,"lever",e.x,e.y,1,{fl:e.on});
    else if(k==="flag"){ glow(c,e.x,e.y-1.2,1.6,"rgba(255,240,120,.3)"); drawTileBig(c,"flag",e.x,e.y,1.9,{rot:Math.sin(G.t*3)*.03}); }
    else if(k==="npc"){ var lj=e.laugh>0?Math.abs(Math.sin(G.t*14))*.35:0; drawIt(c,e.t,e.x,e.y-lj,1.7,{bot:1,fl:h.x<e.x,rot:e.laugh>0?Math.sin(G.t*20)*.08:0}); if(e.laugh>0) drawIt(c,"fc_laugh",e.x+.7,e.y-2.1-lj,.8); }
    else if(k==="exit"){ glow(c,e.x,e.y-1.3,1.8,"rgba(255,230,140,.35)"); drawTileBig(c,"dooropen",e.x,e.y,2.7); }
    else if(k==="mover"){ for(var i=0;i<e.w;i++) drawTileBig(c,"mover",e.x+i+.5,e.y+.75,.8); }
    else if(k==="troll") drawTroll(c,e);
    else drawNew(c,e);
  });
  /* dushman */
  G.ents.forEach(function(e){ if(e.k!=="en"||e.x<x0-3||e.x>x1+3) return; if(e.dead&&e.deadT>1.2) return;
    var row=EN_ORDER.indexOf(e.t), col=e.dead?3:(e.fr|0), s=EDS[e.t]||1.5, gs=G.W.ensp&&G.W.ensp[e.t];
    var a=e.dead?Math.max(0,1-e.deadT/1.2):1, rot=e.dead?e.deadT*6*(e.vx>0?1:-1):(e.rot||0)+(e.spin?G.t*15:0);
    var GD=GED[e.t]; if(GD){ var bb2=e.dead?0:(Math.abs(e.vx)>.3?Math.abs(Math.sin(G.t*11+e.x))*.09:Math.sin(G.t*3+e.x)*.03);
      if(e.aimT>0&&!e.dead){ c.save(); c.strokeStyle="rgba(255,40,40,"+(.35+Math.sin(G.t*30)*.25)+")"; c.lineWidth=T*.04; c.beginPath(); c.moveTo((e.x+e.face*.7)*T,(e.y-1)*T); c.lineTo(h.x*T,(h.y-.8)*T); c.stroke(); c.restore(); }
      drawA(c,EN46I,F_EN,GD.sk,e.x,e.y+.06-bb2,GD.h*1.28,{bot:1,fl:e.face<0,flash:e.hitT>0,a:a,rot:e.dead?rot*.3:(e.st==="charge"?e.face*.12:0)}); }
    else if(gs!=null){ var bb=e.dead?0:Math.sin(G.t*7+e.x)*.06; drawStrip(c,"g_en",128,0,gs,e.x,e.y+.06+bb,s*1.05,e.face<0,e.hitT>0,a,e.dead?rot*.3:Math.sin(G.t*5+e.x)*.06); }
    else if(row>=0) drawStrip(c,"en",128,row,col,e.x,e.y+.06,s,e.face>0,e.hitT>0,a,e.t==="beetle"&&e.st==="roll"?rot:(e.dead?rot*.3:0));
    if(e.frz>0) drawIt(c,"sp_ice",e.x,e.y-e.h*.6,e.h*1.2,{a:.45});
    if(e.stun>0||e.st==="dizzy") for(var q=0;q<3;q++) drawIt(c,"hx2_spark",e.x+Math.cos(G.t*6+q*2.1)*.45,e.y-e.h-.2+Math.sin(G.t*6+q*2.1)*.12,.3);
    if(!e.dead&&e.hp<e.max-.01) hpBar(c,e.x,e.y-e.h-.35,e.hp/e.max,.9);
  });
  /* boss */
  if(G.boss){ var b=G.boss, B2=BOSS[b.t]; if(!(b.dead&&b.deadT>1.6)){
    if(b.tg&&b.tg.len>0){ c.strokeStyle="#ff5c7a"; c.lineWidth=T*.28; c.lineCap="round"; c.beginPath(); c.moveTo((b.x+b.face*b.w*.35)*T,(b.y-b.h*.55)*T); c.lineTo((b.x+b.face*(b.w*.4+b.tg.len))*T,(b.y-b.h*.55)*T); c.stroke(); }
    var tele=b.st==="tele"&&((G.t*10|0)%2===0);
    if(B2.ag){ var fr2=b.dead?3:(b.fr|0), bob=fr2===1?Math.abs(Math.sin(G.t*8))*.12:fr2===0?Math.sin(G.t*3)*.05:0, sqy=fr2===2?1.08:1, sqx=fr2===2?.94:1, hgt=B2.h*1.25;
      c.save(); c.translate(b.x*T,(b.y+.08)*T); c.scale(sqx,sqy); if(b.dead) c.rotate(b.deadT*2*(b.face>0?1:-1)); drawA(c,BOSSI,F_BOSS,B2.ag,0,-bob,hgt,{bot:1,fl:b.face>0,flash:b.hitT>0||tele,a:b.dead?Math.max(0,1-b.deadT/1.6):1}); c.restore();
      if(b.ph===2&&!b.dead) glow(c,b.x,b.y-B2.h*.5,B2.h*.9,"rgba(255,40,40,"+(.15+Math.sin(G.t*8)*.08)+")"); }
    else drawStrip(c,b.t,B2.fr,0,b.dead?3:(b.fr|0),b.x,b.y+.08,B2.h*1.3,b.face>0,b.hitT>0||tele,b.dead?Math.max(0,1-b.deadT/1.6):1);
    if(b.stun>0) for(var q2=0;q2<4;q2++) drawIt(c,"hx2_spark",b.x+Math.cos(G.t*5+q2*1.6)*.8,b.y-b.h-.3+Math.sin(G.t*5+q2*1.6)*.2,.4); } }
  /* pet */
  if(G.pet){ var p=G.pet, pr=PET_ORDER.indexOf(p.t), pc=p.atk>0?2:((p.tm*5|0)%2===0?0:1); if(!PETS[p.t].fly&&Math.abs(h.vx)<.5&&!(p.atk>0)) pc=0; if(G.state==="win") pc=3;
    drawStrip(c,"pet",96,pr,pc,p.x,p.y+.05,1.15,p.face<0,false,1); }
  /* hero */
  if(!(h.inv>0&&!h.dead&&((G.t*14|0)%2===0)&&h.dashT<=0)){
    var ps=heroPose(h), hx=h.x, hy=h.y+.05, rot=0; if(h.dead){ rot=h.deadT*9*(h.face>0?1:-1); }
    if(!h.dead){ var gy=groundBelow(h); if(gy!=null&&gy-h.y<4){ c.fillStyle="rgba(0,0,0,"+(.28*(1-(gy-h.y)/4))+")"; c.beginPath(); c.ellipse(hx*V.T,gy*V.T,V.T*.42,V.T*.1,0,0,7); c.fill(); } }
    var HS=S.skin==="nj"?"hero_nj":"hero";
    if(h.dashT>0){ for(var g=1;g<=3;g++) drawStrip(c,HS,160,ps[0],ps[1],hx-h.face*g*.35,hy,2.15,h.face<0,false,.25/g); }
    var sqx=1, sqy=1; if(!h.dead){ if(h.landT>0){ sqx=1.12; sqy=.88; } else if(!h.gr&&!h.pgr&&h.vy<-8){ sqx=.92; sqy=1.08; } }
    c.save(); c.translate(hx*T,hy*T); c.scale(sqx,sqy); c.translate(-hx*T,-hy*T);
    if(h.boostT>0) for(var g3=1;g3<=3;g3++) drawStrip(c,HS,160,ps[0],ps[1],hx-h.face*g3*.4,hy,2.15,h.face<0,false,.22/g3);
    drawStrip(c,HS,160,ps[0],ps[1],hx,hy,2.15,h.face<0,false,1,rot); c.restore();
    if(G.gun&&!h.dead&&!(h.shot>0)&&!h.climb) drawA(c,JUNGI,F_JG,GUNS[G.gun.t].ic,hx+h.face*.35,hy-.82,.34,{fl:h.face<0,a:.95});
    if(h.shield>0) { c.save(); c.globalAlpha=.35+Math.sin(G.t*6)*.1; c.strokeStyle="#7ff"; c.lineWidth=T*.08; c.beginPath(); c.arc(hx*T,(hy-.75)*T,T*1.05,0,7); c.stroke(); c.restore(); }
  }
  if(G.chips) G.chips.forEach(function(q){ c.globalAlpha=1-q.t/.7; c.fillStyle=q.c; c.fillRect((q.x-.08)*T,(q.y-.08)*T,T*.16,T*.16); }); c.globalAlpha=1;
  /* goliyan */
  G.pr.forEach(function(p){ if(p.img) drawIt(c,p.img,p.x,p.y,p.s||.5,{rot:p.rot||0,fl:p.vx<0}); else shape(c,p); });
  if(G.zap&&G.zap.t>0){ var z=G.zap; c.strokeStyle=z.c||"#ffe85c"; c.lineWidth=T*.08; c.beginPath(); c.moveTo(z.x0*T,z.y0*T); for(var s=1;s<6;s++){ var t2=s/6; c.lineTo((lerp(z.x0,z.x1,t2)+(Math.random()-.5)*.3)*T,(lerp(z.y0,z.y1,t2)+(Math.random()-.5)*.3)*T); } c.lineTo(z.x1*T,z.y1*T); c.stroke(); }
  /* fx */
  G.fx.forEach(function(f){ var k=f.t/f.d, a=f.a*(1-k*k), s=lerp(f.s,f.s1,k);
    c.save(); if(f.add) c.globalCompositeOperation="lighter"; drawIt(c,f.n,f.x,f.y,s,{a:a,rot:f.rot,fl:f.fl}); c.restore(); });
  /* likha hua */
  c.textAlign="center"; c.lineJoin="round";
  G.txt.forEach(function(t){ var k=t.t/1.1, a=k<.8?1:1-(k-.8)/.2, fs=(t.b?.62:.44)*T*(k<.12?.7+k*2.5:1);
    c.font="900 "+fs+"px system-ui,sans-serif"; c.globalAlpha=Math.max(0,a); c.lineWidth=fs*.22; c.strokeStyle="rgba(30,10,50,.9)"; c.strokeText(t.s,t.x*T,(t.y-k*1.1)*T); c.fillStyle=t.c; c.fillText(t.s,t.x*T,(t.y-k*1.1)*T); });
  c.globalAlpha=1;
  c.restore();
  /* neeche andhera (khaai) */
  var py=(G.L.H-1-cam.y)*T; if(py<H){ var g2=c.createLinearGradient(0,py-T*3,0,py+T); g2.addColorStop(0,"rgba(10,5,25,0)"); g2.addColorStop(1,"rgba(10,5,25,.85)"); c.fillStyle=g2; c.fillRect(0,py-T*3,W,H); }
  fore(c,W,H); darkness(c,W,H); weather(c,W,H);
  ambient(c,W,H);
  if(h.inv>0&&h.hp===1&&!h.dead){ c.fillStyle="rgba(255,0,40,"+(.12+Math.sin(G.t*8)*.06)+")"; c.fillRect(0,0,W,H); }
  if(G.flip>0){ c.fillStyle="rgba(150,60,255,"+(.13+Math.sin(G.t*6)*.05)+")"; c.fillRect(0,0,W,H); }
  vignette(c,W,H);
  if(G.L.zones) owMap(c,W,H);
  if(G.fade>0){ c.fillStyle="rgba(8,4,20,"+Math.min(1,G.fade)+")"; c.fillRect(0,0,W,H); }
}
function glow(c,x,y,r,col){ var T=V.T, g=c.createRadialGradient(x*T,y*T,0,x*T,y*T,r*T); g.addColorStop(0,col); g.addColorStop(1,"rgba(0,0,0,0)"); c.fillStyle=g; c.fillRect((x-r)*T,(y-r)*T,r*2*T,r*2*T); }
function hpBar(c,x,y,f,w){ var T=V.T; c.fillStyle="rgba(0,0,0,.55)"; c.fillRect((x-w/2)*T,y*T,w*T,T*.12); c.fillStyle=f>.5?"#4cff7a":f>.25?"#ffd23f":"#ff4d4d"; c.fillRect((x-w/2)*T,y*T,w*T*Math.max(0,f),T*.12); }
function bubble(c,x,y,s,a){ if(!s) return; var T=V.T, fs=T*.34; c.save(); c.globalAlpha=a==null?1:a; c.font="800 "+fs+"px system-ui,sans-serif"; var w=Math.min(T*7,c.measureText(s).width+fs*1.2), hh=fs*1.7;
  var bx=clamp(x*T,G.cam.x*T+w/2+6,(G.cam.x+V.W/T)*T-w/2-6); c.fillStyle="rgba(255,253,243,.96)"; rr(c,bx-w/2,y*T-hh,w,hh,fs*.6); c.fill(); c.beginPath(); c.moveTo(x*T-fs*.4,y*T-1); c.lineTo(x*T,y*T+fs*.5); c.lineTo(x*T+fs*.4,y*T-1); c.fill();
  c.fillStyle="#2a1640"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(s,bx,y*T-hh/2,w-fs*.6); c.restore(); }
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function laserGate(c,x,ty,n,on){ var T=V.T; drawIt(c,"tr_laser",x,ty+n/2,n*1.02,{a:on?1:.35}); if(on){ c.save(); c.globalCompositeOperation="lighter"; c.globalAlpha=.25+Math.random()*.15; c.fillStyle="#ff2040"; c.fillRect((x-.12)*T,ty*T,.24*T,n*T); c.restore(); } }
function shape(c,p){ var T=V.T;
  if(p.k==="bul"){ var sp=Math.hypot(p.vx,p.vy)||1; c.save(); c.globalCompositeOperation="lighter"; c.strokeStyle=p.me?"rgba(255,230,120,.95)":"rgba(255,120,60,.95)"; c.lineWidth=T*.08; c.lineCap="round"; c.beginPath(); c.moveTo(p.x*T,p.y*T); c.lineTo((p.x-p.vx/sp*.55)*T,(p.y-p.vy/sp*.55)*T); c.stroke(); c.restore(); return; }
  if(p.k==="rkt"){ if(!drawA(c,JUNGI,F_JG,"missile",p.x,p.y,.38,{fl:p.vx<0})){ c.fillStyle="#d33"; c.fillRect((p.x-.3)*T,(p.y-.1)*T,.6*T,.2*T); } glow(c,p.x-(p.vx>0?.35:-.35),p.y,.4,"rgba(255,170,60,.6)"); return; }
  if(p.k==="gas"){ c.save(); c.globalAlpha=Math.min(.6,p.life*.6); c.fillStyle="#b878ff"; for(var i=0;i<4;i++){ c.beginPath(); c.arc((p.x+Math.cos(G.t*2+i*1.7)*p.r*.5)*T,(p.y+Math.sin(G.t*2.5+i)*p.r*.35)*T,p.r*.55*T,0,7); c.fill(); } c.restore(); return; }
  if(p.k==="arrow"){ var a=Math.atan2(p.vy,p.vx); c.save(); c.translate(p.x*T,p.y*T); c.rotate(a); c.strokeStyle="#8a5a2b"; c.lineWidth=T*.07; c.beginPath(); c.moveTo(-T*.45,0); c.lineTo(T*.25,0); c.stroke(); c.fillStyle="#e33"; c.beginPath(); c.arc(T*.3,0,T*.12,0,7); c.fill(); c.restore(); return; }
  if(p.rock){ if(p.warn!=null&&p.vy<12){ c.fillStyle="rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(p.warn*T,(G.arena?G.arena.y:p.y)*T,T*.5,T*.15,0,0,7); c.fill(); } drawTileBig(c,"crumble",p.x,p.y+p.r,p.r*2); return; }
  if(p.k==="leaf"){ c.save(); c.translate(p.x*T,p.y*T); c.rotate(G.t*8); c.fillStyle="#3fae49"; c.beginPath(); c.ellipse(0,0,T*.28,T*.12,0,0,7); c.fill(); c.restore(); return; }
  c.fillStyle=p.col||"#fff"; c.beginPath(); c.arc(p.x*T,p.y*T,(p.r||.25)*T,0,7); c.fill(); c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=T*.04; c.stroke(); }
function drawTroll(c,e){ var t=e.t;
  if(t==="piano"||t==="anvil"){ var n=TROLLS[t]; if(e.st===1){ c.fillStyle="rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(e.tx*V.T,e.y*V.T,V.T*.7,V.T*.2,0,0,7); c.fill(); if(e.tm<=0) drawIt(c,n,e.tx,e.py,1.7,{bot:1}); } else if(e.st===2) drawIt(c,n,e.tx,e.y,1.5,{bot:1,rot:.1}); }
  else if(t==="glove") drawIt(c,"tr_glove",e.x,e.y,e.st===1?1.8:.9,{bot:1,fl:G.h.x<e.x});
  else if(t==="flagm") e.st===0?drawTileBig(c,"flag",e.x,e.y,1.9):drawIt(c,"tr_flagm",e.x,e.y,2,{bot:1,sy:1+Math.sin(G.t*10)*.04});
  else if(t==="door"){ if(e.st<2) drawIt(c,e.st===1&&((G.t*10|0)%2)?"tr_door2":"tr_door1",e.x,e.y,2.2,{bot:1}); }
  else if(t==="banana"){ if(e.st<2) drawIt(c,"tr_banana",e.x,e.y,.55,{bot:1,rot:e.st?G.t*10:0}); }
  else if(t==="chicken"){ if(e.st<2) drawIt(c,"tr_chicken",e.x,e.y,.9,{bot:1,rot:e.rot||0}); }
  else if(t==="cloud"){ if(e.st===1){ drawIt(c,"tr_cloud",e.x,e.cy,1.5); c.strokeStyle="rgba(120,180,255,.8)"; c.lineWidth=V.T*.04; for(var i=0;i<6;i++){ var rx=e.x-.6+i*.24, ry=e.cy+.4+((G.t*4+i*.37)%1)*2.2; c.beginPath(); c.moveTo(rx*V.T,ry*V.T); c.lineTo((rx-.05)*V.T,(ry+.3)*V.T); c.stroke(); } } else if(e.st===0) drawIt(c,"tr_cloud",e.x,e.y-6,1.2,{a:.85}); }
  else if(t==="mouth"){ if(e.st===0) drawIt(c,"tr_mouth",e.x,e.y+.12,.5,{a:.35}); else if(e.st===1) drawIt(c,"tr_mouth",e.x,e.y+.05,1.1,{bot:1,sy:1+Math.sin(G.t*12)*.08}); }
  else if(t==="thwomp"){ var py=e.py==null?e.y-5.2:e.py, jx=e.st===1?(Math.random()-.5)*.1:0; drawIt(c,"tr_thwomp",e.x+jx,py+1.05,1.15,{bot:1}); }
  else if(t==="laser") laserGate(c,e.x,e.y-3,3,e.on);
  else if(t==="coin"){ if(e.st===0) drawIt(c,"cn_coin",e.x,e.y-.6+Math.sin(G.t*4)*.08,.62); else if(e.st===1) drawIt(c,"tr_coin",e.x,e.y-.6,1,{}); }
  else if(t==="sign"||t==="flip") { drawIt(c,"tr_sign",e.x,e.y,1.3,{bot:1,rot:e.st===1?Math.sin(G.t*8)*.1:0}); }
  else if(t==="popspike"){ if(e.st===1){ var k=Math.min(1,e.tm/.1); for(var i=0;i<e.w;i++){ c.save(); c.beginPath(); c.rect((e.x-e.w/2+i)*V.T,(e.y-1)*V.T,V.T,V.T); c.clip(); drawTileBig(c,"spikes",e.x-e.w/2+i+.5,e.y+(1-k)*.8,.8); c.restore(); } } else { c.fillStyle="rgba(255,255,255,"+(.15+Math.sin(G.t*3)*.08)+")"; c.fillRect((e.x-e.w/2)*V.T,(e.y-.04)*V.T,e.w*V.T,V.T*.05); } }
}

var DIRT_T={badal:"snow"}, STONE_T={gufa:"dstone",khaan:"dstone"};
function drawBlock(c,ch,tx,ty){ var T=V.T, n, up=cell(tx,ty-1);
  if(ch==="m") n=(!solidCh(up))?(DIRT_T[G.W.id]||"grass"):"dirt"; else if(ch==="p") n=STONE_T[G.W.id]||"stone"; else if(ch==="o") n=G.ore[tx+"_"+ty]||"coal"; else if(ch==="k") n="plank"; else if(ch==="w") n="wood"; else n="leaves";
  if(!drawBlk(c,T25I,F_T25,n,tx,ty)){ c.fillStyle=BLK[ch].col; c.fillRect(tx*T,ty*T,T,T); }
  if(ch==="o"&&ORES[n]&&ORES[n].gem){ c.save(); c.globalCompositeOperation="lighter"; c.globalAlpha=.18+Math.sin(G.t*3+tx)*.1; c.fillStyle=ORES[n].col; c.fillRect(tx*T,ty*T,T,T); c.restore(); }
  var dmg=G.bk[tx+"_"+ty]; if(dmg){ var f=dmg/BLK[ch].hp; drawA(c,X25I,F_X25,f>.6?"crack_l":"crack",tx+.5,ty+.5,.9,{w:1,a:.9}); }
  var dp=0; while(dp<4&&solidCh(cell(tx,ty-dp-1))) dp++; if(dp>0){ c.fillStyle="rgba(18,8,32,"+Math.min(.5,dp*.11)+")"; c.fillRect(tx*T-.5,ty*T-.5,T+1,T+1); }
  if(!solidCh(up)){ c.fillStyle="rgba(255,255,255,.12)"; c.fillRect(tx*T,ty*T,T,T*.08); } }
var SILC={};
function silS(src,F,n,rim){ var id=src+n+rim; if(SILC[id]) return SILC[id]; var r=F[n], i=im2(src); if(!r||!ok(i)) return null; var p=10, a=document.createElement("canvas"); a.width=r[2]+p*2; a.height=r[3]+p*2; var x=a.getContext("2d"); x.drawImage(i,r[0],r[1],r[2],r[3],p,p,r[2],r[3]); x.globalCompositeOperation="source-in"; x.fillStyle="#07050b"; x.fillRect(0,0,a.width,a.height);
  var b=document.createElement("canvas"); b.width=a.width; b.height=a.height; var y=b.getContext("2d"); y.shadowColor=rim; y.shadowBlur=12; y.drawImage(a,0,0); y.drawImage(a,0,0); y.shadowBlur=0; y.drawImage(a,0,0); SILC[id]={cv:b,p:p,r:r}; return SILC[id]; }
function drawNew(c,e){ var T=V.T, k=e.k, h=G.h;
  if(k==="gun"){ var b=Math.sin(G.t*3+(e.x|0))*.1; glow(c,e.x,e.y+b,.9,"rgba(255,210,80,.45)"); drawA(c,JUNGI,F_JG,GUNS[e.t].ic,e.x,e.y+b,.55,{rot:Math.sin(G.t*2)*.1}); }
  else if(k==="ammo"||k==="med"){ var b2=Math.sin(G.t*3+e.x)*.08; glow(c,e.x,e.y+b2,.8,k==="med"?"rgba(255,90,90,.4)":"rgba(255,220,100,.4)"); drawA(c,JUNGI,F_JG,k==="med"?"hp":"ammo",e.x,e.y+b2,.7); }
  else if(k==="bcrate"){ glow(c,e.x,e.y-.5,1,"rgba(255,200,120,.35)"); drawA(c,TN7I,F_TN7,"box_wood",e.x,e.y+.02,.95,{bot:1}); drawBlk(c,T25I,F_T25,"plank",e.x-.22,e.y-1.42+Math.sin(G.t*4)*.06); }
  else if(k==="boost"){ var q=e.sq>0?.6:1; c.save(); c.translate(e.x*T,e.y*T); c.scale(1,q); drawA(c,TN7I,F_TN7,"gpad",0,0,.55,{bot:1,w:1.5}); c.restore(); glow(c,e.x,e.y-.3,.9,"rgba(120,255,160,"+(.25+Math.sin(G.t*6)*.12)+")"); }
  else if(k==="barrel"){ var bx=e.x*T, by=e.y*T, bw=T*.78, bh=T*1.05; c.save(); c.fillStyle="#b91c1c"; rr(c,bx-bw/2,by-bh,bw,bh,T*.12); c.fill(); c.fillStyle="#7f1d1d"; c.fillRect(bx-bw/2,by-bh*.72,bw,T*.08); c.fillRect(bx-bw/2,by-bh*.32,bw,T*.08);
      c.fillStyle="#fde047"; c.beginPath(); c.moveTo(bx,by-bh*.62); c.lineTo(bx+T*.17,by-bh*.38); c.lineTo(bx-T*.17,by-bh*.38); c.closePath(); c.fill(); c.fillStyle="rgba(255,255,255,.22)"; c.fillRect(bx-bw*.32,by-bh*.95,bw*.14,bh*.85); c.restore(); }
  else if(k==="cage"){ var a=e.free?Math.max(0,1-e.ft/3):1, hop=e.free?Math.abs(Math.sin(e.ft*9))*.35:0;
    drawA(c,HERI,F_HR,e.hr,e.x,e.y-hop,1.45,{bot:1,a:a,fl:e.free?false:(h.x<e.x)});
    if(!e.free){ var cx=e.x*T, cy=e.y*T, cw=T*1.3, ch2=T*1.75, jx=e.hitT>0?(Math.random()-.5)*T*.08:0; c.save(); c.translate(jx,0); c.strokeStyle="#3f3f46"; c.lineWidth=T*.07; for(var i=0;i<=5;i++){ var xx=cx-cw/2+cw*i/5; c.beginPath(); c.moveTo(xx,cy); c.lineTo(xx,cy-ch2); c.stroke(); }
      c.fillStyle="#52525b"; c.fillRect(cx-cw/2-T*.06,cy-ch2-T*.12,cw+T*.12,T*.16); c.fillRect(cx-cw/2-T*.06,cy-T*.1,cw+T*.12,T*.12); c.restore(); if(Math.abs(h.x-e.x)<2.5) arrowHint(c,e.x,e.y-2.3); } }
  else if(k==="hint"){ var pu=.75+Math.sin(G.t*5)*.15; if(e.t==="down"){ c.save(); c.globalAlpha=pu; c.translate(e.x*T,e.y*T); c.fillStyle="#ffd23f"; c.strokeStyle="rgba(40,20,0,.8)"; c.lineWidth=T*.05; c.beginPath(); c.moveTo(-T*.3,-T*.2); c.lineTo(T*.3,-T*.2); c.lineTo(0,T*.3); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    else drawA(c,H25I,F_H25,"pick2",e.x,e.y,1.1,{a:.55+pu*.3}); }
  else if(k==="home"){ var hx2=e.x*T, hy2=e.y*T; c.save(); c.fillStyle="rgba(60,30,10,.35)"; c.fillRect((e.x-1.5)*T,(e.y-3)*T,3*T,3*T);
      c.fillStyle="#8b4513"; c.fillRect(hx2-T*1.1,hy2-T*.5,T*1.4,T*.32); c.fillStyle="#e74c3c"; c.fillRect(hx2-T*1.05,hy2-T*.72,T*1.3,T*.28); c.fillStyle="#fff"; c.fillRect(hx2-T*1.05,hy2-T*.72,T*.38,T*.24);
      c.fillStyle="#3b2a14"; c.fillRect(hx2+T*.75,hy2-T*2.6,T*.06,T*.5); glow(c,e.x+.78,e.y-2.05,1.6,"rgba(255,200,90,"+(.45+Math.sin(G.t*7)*.08)+")"); c.fillStyle="#ffd23f"; c.beginPath(); c.arc(hx2+T*.78,hy2-T*2.05,T*.12,0,7); c.fill();
      c.fillStyle="#3b2a14"; c.fillRect(hx2-T*.03,hy2-T*5.1,T*.07,T*1.2); c.fillStyle=e.cp?"#22c55e":"#ef4444"; c.beginPath(); c.moveTo(hx2+T*.04,hy2-T*5.1); c.lineTo(hx2+T*.7,hy2-T*4.85); c.lineTo(hx2+T*.04,hy2-T*4.6); c.fill(); c.restore(); }
  else if(k==="guard"){ drawA(c,HERI,F_HR,e.hr,e.x,e.y+.02,1.35,{bot:1,fl:e.face<0}); c.save(); c.fillStyle="#57534e"; c.fillRect((e.x-1.05)*T,(e.y-.12)*T,2.1*T,.12*T); for(var bq=0;bq<3;bq++) c.fillRect((e.x-1.05+bq*.8)*T,(e.y-.4)*T,.42*T,.3*T); c.restore(); }
  else if(k==="duel"){ var gx=e.x, gy=e.y, pulse=.5+Math.sin(G.t*3)*.5; glow(c,gx,gy-2,3.2,"rgba(255,60,40,"+(.18+pulse*.12)+")");
    c.save(); c.fillStyle="#3a0a10"; c.fillRect((gx-2.2)*T,(gy-3.6)*T,T*.32,T*3.6); c.fillRect((gx+1.9)*T,(gy-3.6)*T,T*.32,T*3.6);
    c.beginPath(); c.moveTo((gx-2.9)*T,(gy-3.7)*T); c.quadraticCurveTo(gx*T,(gy-4.15)*T,(gx+2.9)*T,(gy-3.7)*T); c.lineTo((gx+2.8)*T,(gy-3.4)*T); c.lineTo((gx-2.8)*T,(gy-3.4)*T); c.fill(); c.fillRect((gx-2.4)*T,(gy-3.05)*T,T*4.8,T*.2); c.restore();
    var sk=e.boss?"brute":({gaon:"police",ghati:"brute",jungle:"nin2",qila:"nin2",khaan:"brute",gufa:"nin2",shehar:"gunman",badal:"nin2"}[G.W.id]||"nin2"), q2=silS(EN46I,F_EN,sk,e.boss?"#ffd23f":"#ff3b3b");
    if(q2){ var hh=(e.boss?2.6:2.05)*T, sc=hh/q2.r[3]; c.save(); c.translate((gx+.6)*T,gy*T+Math.sin(G.t*2)*T*.03); c.scale(-1,1); c.drawImage(q2.cv,-q2.r[2]*sc/2-q2.p*sc,-hh-q2.p*sc,q2.cv.width*sc,q2.cv.height*sc); c.restore(); }
    for(var w2=0;w2<3;w2++){ var ang=G.t*1.6+w2*2.1; drawIt(c,"hx2_smoke",gx+Math.cos(ang)*1.4,gy-1.2+Math.sin(ang)*.5,.7,{a:.35}); }
    if(Math.abs(h.x-gx)<7) arrowHint(c,gx-1.4,gy-4.6); }
}
function arrowHint(c,x,y){ var T=V.T, b=Math.sin(G.t*6)*.12; c.fillStyle="#ffd23f"; c.strokeStyle="rgba(40,20,0,.8)"; c.lineWidth=T*.05; c.beginPath(); c.moveTo((x-.25)*T,(y+b)*T); c.lineTo((x+.25)*T,(y+b)*T); c.lineTo(x*T,(y+.35+b)*T); c.closePath(); c.fill(); c.stroke(); }
function groundBelow(o){ var cx=fl(o.x); for(var y=fl(o.y);y<Math.min(G.L.H,fl(o.y)+5);y++){ var ch=cell(cx,y); if(solidCh(ch)||ch==="="||ch==="/"||ch==="\\") return y; } return null; }
/* ===== v77 graphics: roshni ki kirne, saamne ki jhaadiyan (gehraai), gufa me andhera + roshni, baarish/bijli ===== */
var RAYW={gaon:1,jungle:1,ghati:1,badal:.6};
function rays(c,W,H){ var k=RAYW[G.W.id]; if(!k||V.low) return; c.save(); c.globalCompositeOperation="lighter";
  for(var i=0;i<4;i++){ var x=((i*W*.31+W*.12-G.cam.x*V.T*.08)%(W*1.3)+W*1.3)%(W*1.3)-W*.15, a=(.045+Math.sin(G.t*.6+i*1.7)*.02)*k, w=W*(.06+i%2*.04);
    var g=c.createLinearGradient(x,0,x+H*.45,H); g.addColorStop(0,"rgba(255,248,210,"+a+")"); g.addColorStop(1,"rgba(255,248,210,0)"); c.fillStyle=g;
    c.beginPath(); c.moveTo(x,0); c.lineTo(x+w,0); c.lineTo(x+w+H*.45,H); c.lineTo(x+H*.45,H); c.closePath(); c.fill(); }
  c.restore(); }
var FORE={gaon:"rgba(18,40,16,.62)",ghati:"rgba(18,40,16,.62)",jungle:"rgba(8,30,10,.7)",qila:"rgba(30,14,10,.6)",khaan:"rgba(20,10,30,.62)",gufa:"rgba(10,6,20,.7)",shehar:"rgba(12,16,30,.55)",badal:"rgba(230,240,255,.45)"};
function fore(c,W,H){ var col=FORE[G.W.id]; if(!col||V.low) return; var T=V.T, off=-(G.cam.x*T*1.35), sp=T*1.7; c.save(); c.fillStyle=col;
  for(var i=-1;i<W/sp+2;i++){ var bx=((off%sp)+sp)%sp+i*sp-sp, seed=Math.floor((i*sp-off)/sp), hgt=T*(.45+((seed*37)%10)/14), by=H+T*.15;
    c.beginPath(); c.moveTo(bx-sp*.2,by); for(var b=0;b<5;b++){ var tx=bx+b*sp*.22, ang=Math.sin(G.t*1.3+seed+b)*T*.08; c.quadraticCurveTo(tx+ang,by-hgt*(.6+(b%2)*.5),tx+sp*.11,by); } c.fill(); }
  if(G.W.id==="jungle"||G.W.id==="gaon"||G.W.id==="ghati"){ var off2=-(G.cam.x*T*1.2), sp2=T*5.5;
    for(var j=-1;j<W/sp2+2;j++){ var vx=((off2%sp2)+sp2)%sp2+j*sp2-sp2, sd=Math.floor((j*sp2-off2)/sp2), ln=T*(1+((sd*53)%7)/5); c.fillRect(vx,0,T*.09,ln); c.beginPath(); for(var l=0;l<4;l++){ c.ellipse(vx+T*.05+(l%2?T*.18:-T*.18),ln*(l+1)/4.2,T*.2,T*.09,l%2?.6:-.6,0,7); } c.fill(); } }
  c.restore(); }
var DK=null;
var DARK={gufa:.88,khaan:.74};
function darkness(c,W,H){ var dv=DARK[G.W.id]; if(!dv) return; var q=.5, dw=Math.ceil(W*q), dh=Math.ceil(H*q); if(!DK){ DK=document.createElement("canvas"); }
  if(DK.width!==dw||DK.height!==dh){ DK.width=dw; DK.height=dh; } var x=DK.getContext("2d"), T=V.T*q, cx=G.cam.x, cy=G.cam.y;
  x.globalCompositeOperation="source-over"; x.clearRect(0,0,dw,dh); x.fillStyle="rgba(6,3,16,"+dv+")"; x.fillRect(0,0,dw,dh); x.globalCompositeOperation="destination-out";
  function L(wx,wy,r,a){ var sx=(wx-cx)*T, sy=(wy-cy)*T, rr2=r*T; if(sx<-rr2||sy<-rr2||sx>dw+rr2||sy>dh+rr2) return; var g=x.createRadialGradient(sx,sy,0,sx,sy,rr2); g.addColorStop(0,"rgba(0,0,0,"+(a||1)+")"); g.addColorStop(.6,"rgba(0,0,0,"+((a||1)*.55)+")"); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.fillRect(sx-rr2,sy-rr2,rr2*2,rr2*2); }
  var h=G.h; L(h.x,h.y-.8,4.4+Math.sin(G.t*7)*.12); 
  G.ents.forEach(function(e){ if(e.gone) return; if(e.k==="deco"||e.k==="cp") L(e.x,e.y-1.1,3.6+Math.sin(G.t*9+e.x)*.2); else if(e.k==="home") L(e.x,e.y-1.5,4); else if(e.k==="guard") L(e.x,e.y-1,2.5,.8); else if(e.k==="duel") L(e.x,e.y-2,5); else if(e.k==="gun"||e.k==="pw"||e.k==="key") L(e.x,e.y,1.6,.8); else if(e.k==="coin") L(e.x,e.y,.9,.6); });
  G.pr.forEach(function(p){ if(p.k==="fire"||p.k==="rkt"||p.k==="bul") L(p.x,p.y,p.k==="bul"?1:2.2,.9); }); G.fx.forEach(function(f){ if(f.n==="hx2_boom") L(f.x,f.y,3.5*(1-f.t/f.d),1); });
  for(var ty=fl(cy);ty<fl(cy+H/V.T)+1;ty++) for(var tx=fl(cx);tx<fl(cx+W/V.T)+1;tx++){ if(cell(tx,ty)==="o"){ var O=ORES[G.ore[tx+"_"+ty]]; if(O&&O.gem) L(tx+.5,ty+.5,1.3,.7); } }
  x.globalCompositeOperation="source-over"; c.drawImage(DK,0,0,W,H); }
var RAIN=[];
function weather(c,W,H){ var rain=G.W.id==="jungle"&&G.lv%2===0||G.W.id==="shehar"&&G.lv%3===0; if(!rain||V.low) return; while(RAIN.length<90) RAIN.push({x:Math.random()*W,y:Math.random()*H,v:.8+Math.random()*.6});
  c.save(); c.strokeStyle="rgba(190,215,255,.38)"; c.lineWidth=1.3; c.beginPath(); RAIN.forEach(function(p){ p.y+=16*p.v; p.x-=3*p.v; if(p.y>H){ p.y=-10; p.x=Math.random()*W*1.1; } c.moveTo(p.x,p.y); c.lineTo(p.x-3,p.y+14); }); c.stroke(); c.restore();
  if(!G.bolt||G.t>G.bolt){ G.bolt=G.t+5+Math.random()*7; G.boltT=.18; setTimeout(function(){ tone("sine",80,30,.8,.12); },200); }
  if(G.boltT>0){ G.boltT-=1/60; c.fillStyle="rgba(230,240,255,"+(G.boltT*1.6)+")"; c.fillRect(0,0,W,H); } }
/* 🌍 chhota naksha: kaunsi duniya, aap kahan, 🏮 checkpoint, 👑 boss */
var ZCOL={gaon:"#7bd88f",jungle:"#3fae49",qila:"#ff9a3c",khaan:"#b88cff",shehar:"#8fd8ff",badal:"#e8f4ff",gufa:"#6b5bd6",ghati:"#9be37a"};
function owMap(c,W,H){ var zz=G.L.zones, Lw=G.L.W, mw=Math.min(W*.42,300), mx=(W-mw)/2, my=48, T=V.T; c.save(); c.globalAlpha=.92; c.fillStyle="rgba(10,5,30,.6)"; rr(c,mx-6,my-5,mw+12,18,8); c.fill();
  zz.forEach(function(z,i){ var x0=mx+z.x/Lw*mw, x1=mx+(i<zz.length-1?zz[i+1].x:Lw)/Lw*mw; c.fillStyle=ZCOL[WORLDS[z.wi].id]||"#888"; c.fillRect(x0,my,Math.max(1,x1-x0-1.5),8); });
  G.ents.forEach(function(e){ if(e.k==="cp"){ c.fillStyle=e.on?"#7dff9a":"#fff"; c.fillRect(mx+e.x/Lw*mw-1,my-3,2,14); } });
  if(G.boss){ c.font="11px system-ui"; c.textAlign="center"; c.fillText("👑",mx+G.boss.x/Lw*mw,my+20); }
  var hx=mx+G.h.x/Lw*mw; c.fillStyle="#ffd23f"; c.beginPath(); c.arc(hx,my+4,5,0,7); c.fill(); c.strokeStyle="#3b1600"; c.lineWidth=2; c.stroke(); c.restore(); }
var VIG=null;
function vignette(c,W,H){ if(!VIG||VIG.w!==W||VIG.h!==H){ var cv2=document.createElement("canvas"); cv2.width=Math.max(1,W/2|0); cv2.height=Math.max(1,H/2|0); var x2=cv2.getContext("2d"), g=x2.createRadialGradient(cv2.width/2,cv2.height/2,Math.min(cv2.width,cv2.height)*.35,cv2.width/2,cv2.height/2,Math.max(cv2.width,cv2.height)*.75);
    g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(10,0,30,.42)"); x2.fillStyle=g; x2.fillRect(0,0,cv2.width,cv2.height); VIG={w:W,h:H,cv:cv2}; } c.drawImage(VIG.cv,0,0,W,H); }
/* har duniya ki halki hawa: patte, jugnu, chingari, chamak, baarish, baraf */
var AMB={gaon:["#7bd88f",1,0],jungle:["#d8ff7a",0,1],qila:["#ff9a3c",-1,1],khaan:["#b88cff",0,1],shehar:["#8fd8ff",3,0],badal:["#ffffff",.6,0]};
function ambient(c,W,H){ var a=AMB[G.W.id]; if(!a) return; var P=G.amb; while(P.length<26) P.push({x:Math.random()*W,y:Math.random()*H,v:.4+Math.random(),r:1+Math.random()*2.2,ph:Math.random()*6});
  c.save(); c.fillStyle=a[0];
  P.forEach(function(p){ p.y+=(a[1]*20+6)*p.v/60; p.x+=Math.sin(G.t*1.5+p.ph)*.4-(G.cam.vx||0); if(a[2]) p.y-=(a[1]<0?14:6)*p.v/60*2;
    if(p.y>H+5) p.y=-5; if(p.y<-6) p.y=H+4; if(p.x<-5) p.x=W+4; if(p.x>W+5) p.x=-4;
    c.globalAlpha=a[2]?(.35+Math.sin(G.t*3+p.ph)*.35):.55; c.beginPath(); if(a[1]===3){ c.fillRect(p.x,p.y,1.2,p.r*4); } else c.arc(p.x,p.y,p.r,0,7); c.fill(); });
  c.restore(); }

/* ---------- screen, buttons, menu ---------- */
var CSS='#sf{position:fixed;left:0;top:0;z-index:60;overflow:hidden;background:#123;color:#fff;font-family:"Trebuchet MS",system-ui,sans-serif;transform-origin:0 0;touch-action:none;user-select:none;-webkit-user-select:none}'+
'#sf canvas{position:absolute;left:0;top:0}'+
'#sf .hud{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top)*0 + 6px) 10px 0;pointer-events:none;z-index:3}'+
'#sf .chip{background:rgba(10,5,30,.62);border:2px solid rgba(255,255,255,.18);border-radius:12px;padding:3px 9px;font-weight:900;font-size:14px;white-space:nowrap;display:flex;align-items:center;gap:4px}'+
'#sf .chip b{color:#ffd23f}#sf .sp{flex:1}#sf .ib{pointer-events:auto;border:0;background-color:transparent;background-repeat:no-repeat;padding:0;cursor:pointer;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}'+
'#sfHearts{font-size:19px;letter-spacing:-2px;filter:drop-shadow(0 1px 1px #000)}#sfFace{display:inline-block;width:38px;height:38px;border-radius:50%;background-color:#fff3;transition:transform .2s}'+
'#sfFuel{position:absolute;left:50%;top:46px;transform:translateX(-50%);width:120px;height:8px;border-radius:6px;background:rgba(0,0,0,.5);border:1.5px solid rgba(255,255,255,.5);overflow:hidden;transition:opacity .3s}#sfFuel i{display:block;height:100%;background:linear-gradient(90deg,#2bd9ff,#9effa0)}'+
'#sfBoss{position:absolute;left:50%;transform:translateX(-50%);top:52px;width:min(60%,380px);text-align:center;font-weight:900;font-size:14px;text-shadow:0 2px 3px #000;z-index:3;pointer-events:none}#sfBoss div{height:12px;border-radius:8px;background:rgba(0,0,0,.6);border:2px solid rgba(255,255,255,.6);overflow:hidden;margin-top:2px}#sfBossHp{display:block;height:100%;background:linear-gradient(90deg,#ff3b3b,#ffb000);transition:width .2s}'+
'#sf .cb{position:absolute;border:0;padding:0;background-color:transparent;background-repeat:no-repeat;opacity:.92;touch-action:none;pointer-events:auto;filter:drop-shadow(0 3px 3px rgba(0,0,0,.55));z-index:4}#sf .cb.on{transform:scale(.86);opacity:1;filter:drop-shadow(0 0 10px #ffe066)}'+
'#sf .cb2{border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c2,#ffb020 45%,#c2410c 100%)!important;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),0 3px 0 #7c2d12;display:flex;align-items:center;justify-content:center}#sf .cb2 em{font-style:normal;font-size:1.0em;line-height:1}#sf #sfB{background:radial-gradient(circle at 35% 30%,#e9f9d6,#8bc34a 45%,#2e6b1f 100%)!important;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),0 3px 0 #1d4012}#sf .cb small{position:absolute;right:-2px;top:-4px;background:#ff3b6b;border-radius:10px;padding:0 6px;font-size:12px;font-weight:900;color:#fff}'+
'#sfJoy{position:absolute;border-radius:50%;background:rgba(255,255,255,.13);border:3px solid rgba(255,255,255,.35);z-index:4;pointer-events:none}#sfJoy i{position:absolute;left:50%;top:50%;width:46%;height:46%;margin:-23% 0 0 -23%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#9ad 70%);box-shadow:0 3px 8px rgba(0,0,0,.4)}#sfJoy b{position:absolute;left:50%;transform:translateX(-50%);top:-22px;white-space:nowrap;text-align:center;font-size:12px;opacity:.85;text-shadow:0 1px 2px #000}'+
'#sf .scr{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:10px 14px;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:rgba(15,8,40,.84);touch-action:pan-x pan-y}#sf .scr>:first-child{margin-top:auto}#sf .scr>:last-child{margin-bottom:auto}'+
'#sf .box{width:100%;max-width:560px;display:flex;flex-direction:column;gap:9px;align-items:stretch;text-align:center}'+
'#sf h1{margin:0;font-size:clamp(26px,6vh,46px);font-weight:900;letter-spacing:1px;color:#ffd23f;text-shadow:0 3px 0 #c2410c,0 6px 12px rgba(0,0,0,.6)}#sf h2{margin:0;font-size:24px;color:#ffd23f;text-shadow:0 2px 0 #7c2d12}'+
'#sf .sub{margin:0;font-size:14px;opacity:.95;text-shadow:0 1px 2px #000}'+
'#sf .btn{border:0;border-radius:16px;padding:11px 14px;font-weight:900;font-size:16px;color:#fff;background:linear-gradient(180deg,#7c4dff,#5b2bd8);box-shadow:0 4px 0 #3b1a9a,0 6px 14px rgba(0,0,0,.35);cursor:pointer;position:relative;overflow:hidden}'+
'#sf .btn:active{transform:translateY(3px);box-shadow:0 1px 0 #3b1a9a}#sf .btn.gold{background:linear-gradient(180deg,#ffd23f,#ff9f1a);color:#4a1d00;box-shadow:0 4px 0 #b45309,0 6px 14px rgba(0,0,0,.35)}'+
'#sf .btn.green{background:linear-gradient(180deg,#3ddc84,#17a35a);box-shadow:0 4px 0 #0e6b3b}#sf .btn.gray{background:linear-gradient(180deg,#5b6478,#3d4456);box-shadow:0 4px 0 #262b38}'+
'#sf .btn.big{font-size:20px;padding:14px}#sf .btn[disabled]{opacity:.5}'+
'#sf .row{display:flex;gap:8px}#sf .row>*{flex:1}#sf .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}'+
'#sf #sfHome{background:#123 center/cover no-repeat;justify-content:flex-end;padding-bottom:14px}#sf #sfHome .box{max-width:640px;background:rgba(10,5,30,.55);border-radius:20px;padding:12px;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}@media (max-height:500px) and (orientation:landscape){#sf #sfHome{padding-bottom:8px}#sf #sfHome .box{padding:8px 10px}#sf #sfHome .btn{padding-top:7px;padding-bottom:7px}#sf #sfHome .big{font-size:20px}}'+
'#sf .wcard{border-radius:16px;padding:10px;background:rgba(0,0,0,.45) center/cover no-repeat;border:2px solid rgba(255,255,255,.2);text-align:left;position:relative}#sf .wcard h3{margin:0 0 6px;font-size:18px;text-shadow:0 2px 3px #000}'+
'#sf .lvs{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:6px;margin:6px 0}#sf .lv.tr{background:#ff5a7a;color:#fff}#sf .lv.tr.done{background:#ffd23f;color:#4a1d00}#sf .lv.tr[disabled]{background:#7a3a4aaa;color:#ddd}#sf .lv{border:0;border-radius:10px;padding:6px 0;font-weight:900;font-size:13px;background:#fff;color:#3b1a9a;cursor:pointer;line-height:1.1}#sf .lv[disabled]{background:#555a;color:#ccc}#sf .lv.done{background:#ffd23f;color:#4a1d00}#sf .lv small{display:block;font-size:9px}'+
'#sf .item{display:flex;align-items:center;gap:10px;border-radius:14px;padding:8px 10px;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.15);text-align:left}#sf .item.eq{border-color:#ffd23f;background:rgba(255,210,63,.18)}#sf .item .nm{flex:1;font-weight:800;font-size:14px}#sf .item .nm small{display:block;font-weight:600;opacity:.8;font-size:12px}#sf .item .btn{padding:7px 10px;font-size:14px}'+
'#sf .tabs{display:flex;gap:6px}#sf .tabs button{flex:1;border:0;border-radius:12px;padding:8px;font-weight:900;background:rgba(255,255,255,.15);color:#fff}#sf .tabs button.on{background:#ffd23f;color:#4a1d00}'+
'#sf .stars{font-size:44px;letter-spacing:4px;filter:drop-shadow(0 3px 2px rgba(0,0,0,.5))}#sf .stars i{font-style:normal;display:inline-block;animation:sfpop .45s both}#sf .stars i.off{filter:grayscale(1) brightness(.5)}'+
'@keyframes sfpop{0%{transform:scale(0) rotate(-40deg)}70%{transform:scale(1.25)}100%{transform:scale(1)}}'+
'#sfToast{position:absolute;left:50%;top:70px;transform:translateX(-50%);background:#fffdf3;color:#2a1640;font-weight:800;border-radius:14px;padding:8px 14px;z-index:30;opacity:0;transition:opacity .25s;pointer-events:none;max-width:90%}#sfToast.on{opacity:1}'+
'#sf .ico{display:inline-block;flex:none;background-repeat:no-repeat}'+
'#sfTut{position:absolute;inset:0;pointer-events:none;z-index:6}#sfTut i{position:absolute;font-style:normal;font-size:40px;transform:translate(-50%,-50%);animation:sftut 1.1s ease-in-out infinite;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}#sfTut i.b{transform:none}@keyframes sftut{0%,100%{margin-left:0;opacity:1}50%{margin-left:26px;opacity:.85}}';
var root=null, cv=null, RAF=0, last=0, JOY={id:null,bx:0,by:0,dx:0,dy:0}, BTN={};
function itBg(e,n,size){ var r=A(n); if(!r||!M.itsz){ return; } var s=size/Math.max(r[2],r[3]);
  e.style.backgroundImage="url("+B+"it.webp"+BV+")"; e.style.backgroundSize=(M.itsz[0]*s)+"px "+(M.itsz[1]*s)+"px";
  e.style.backgroundPosition=(-r[0]*s+(size-r[2]*s)/2)+"px "+(-r[1]*s+(size-r[3]*s)/2)+"px"; e.style.width=size+"px"; e.style.height=size+"px"; }
function ico(n,size){ var e=el("i","ico"); itBg(e,n,size||40); return e; }
function toast(s){ var t=$("sfToast"); if(!t) return; t.textContent=s; t.classList.add("on"); clearTimeout(toast.t); toast.t=setTimeout(function(){ t.classList.remove("on"); },2300); }
/* asli Android app (ASB Games) me Google AdMob: banner sirf menu me, khel ke beech nahi */
var NAT=window.ASBNative||null, NCB={}, nseq=0;
window.__asbAd=function(id,ok){ var f=NCB[id]; delete NCB[id]; if(f) try{ f(!!ok); }catch(e){} };
function natReward(cb){ if(!NAT){ cb(false); return; } var id="t"+(++nseq)+"_"+Date.now(); NCB[id]=cb; try{ NAT.rewarded(id); }catch(e){ delete NCB[id]; cb(false); } }
window.__asbBack=function(){ if(!root||root.hidden) return false; if(G&&G.state==="play"){ pause(); return true; } if(G&&G.state==="pause"){ resume(); return true; }
  var h=$("sfHome"); if(h&&!h.hidden) return false; home(); return true; };
function scr(id){ ["sfHome","sfMap","sfShop","sfPauseS","sfWin","sfFail","sfHelp"].forEach(function(s){ var e=$(s); if(e) e.hidden=s!==id; }); try{ NAT&&NAT.banner(!!id); }catch(e){} var playing=!id; $("sfCtl").style.display=playing?"":"none"; $("sfHud").style.display=playing||id==="sfPauseS"?"":"none"; }
function build(){
  var st=el("style"); st.textContent=CSS; document.head.appendChild(st);
  root=el("div"); root.id="sf"; document.body.appendChild(root);
  cv=el("canvas"); root.appendChild(cv); V.cv=cv; V.cx=cv.getContext("2d");
  root.insertAdjacentHTML("beforeend",
   '<div class="hud" id="sfHud"><span id="sfHearts"></span><i id="sfFace"></i><span class="chip" id="sfLv"></span><span class="chip">💀 <b id="sfDe">0</b></span><span class="chip">⏱ <b id="sfTm">0:00</b></span><span class="chip" id="sfCm" hidden></span><span class="sp"></span><span class="chip" id="sfKey" hidden>🔑</span><span class="chip" id="sfBk" hidden>🧱 <b id="sfBkN">0</b></span><span class="chip" id="sfGn" hidden></span><span class="chip" id="sfPw" hidden></span><span class="chip">🪙 <b id="sfCoin">0</b></span><button class="chip" id="sfShopG" aria-label="Dukaan" style="pointer-events:auto;cursor:pointer;color:#fff;font-size:17px">🛒</button><button class="ib" id="sfPauseB" aria-label="Pause"></button></div>'+
   '<div id="sfFuel"><i></i></div><div id="sfBoss" hidden><span id="sfBossN"></span><div><i id="sfBossHp"></i></div></div>'+
   '<div id="sfCtl"><div id="sfJoy"><i></i></div><button class="cb" id="sfJ" aria-label="Jump"></button><button class="cb" id="sfA" aria-label="Talwar"></button><button class="cb" id="sfD" aria-label="Dash"></button><button class="cb" id="sfP" aria-label="Power"><small id="sfPn" hidden></small></button><button class="cb cb2" id="sfG" aria-label="Goli"><em>🔫</em><small id="sfGnN" hidden></small></button><button class="cb cb2" id="sfB" aria-label="Block"><em>🧱</em><small id="sfBN" hidden></small></button></div>'+
   '<div class="scr" id="sfHome" hidden></div><div class="scr" id="sfMap" hidden></div><div class="scr" id="sfShop" hidden></div><div class="scr" id="sfPauseS" hidden></div><div class="scr" id="sfWin" hidden></div><div class="scr" id="sfFail" hidden></div><div class="scr" id="sfHelp" hidden></div><div id="sfToast"></div>');
  /* buttons */
  [["sfJ","J"],["sfA","A"],["sfD","D2"],["sfP","P"],["sfG","G"],["sfB","B"]].forEach(function(p){ var b=$(p[0]);
    b.addEventListener("pointerdown",function(e){ e.preventDefault(); e.stopPropagation(); try{ b.setPointerCapture(e.pointerId); }catch(x){} b.classList.add("on"); press(p[1],1); ac(); });
    ["pointerup","pointercancel","lostpointercapture"].forEach(function(ev){ b.addEventListener(ev,function(){ b.classList.remove("on"); press(p[1],0); }); }); });
  $("sfPauseB").onclick=function(){ pause(); };
  $("sfShopG").addEventListener("pointerdown",function(e){ e.stopPropagation(); }); $("sfShopG").onclick=function(){ shopIG(); };
  root.addEventListener("pointerdown",joyDown); root.addEventListener("pointermove",joyMove); ["pointerup","pointercancel"].forEach(function(ev){ root.addEventListener(ev,joyUp); });
  addEventListener("resize",layout); addEventListener("orientationchange",function(){ setTimeout(layout,250); });
  addEventListener("keydown",keyD); addEventListener("keyup",keyU);
  document.addEventListener("visibilitychange",function(){ if(document.hidden&&G&&G.state==="play"&&!root.hidden) pause(); });
  layout();
}
function press(k,on){ if(k==="G"){ IN.G=on?1:0; if(on) fireGun(); return; } if(k==="B"){ if(on) IN.Bp=1; IN.B=on?1:0; return; } if(k==="J"){ if(on&&!IN.J) IN.Jp=1; IN.J=on; } else if(k==="A"){ if(on&&!IN.A) IN.Ap=1; IN.A=on; } else if(k==="D2"){ if(on) IN.Dp=1; } else if(k==="P"){ if(on) IN.Pp=1; } }
var KEYS={KeyF:"G",KeyQ:"B",KeyB:"B",ArrowLeft:"L",KeyA:"L",ArrowRight:"R",KeyD:"R",ArrowUp:"U",KeyW:"U",ArrowDown:"D",KeyS:"D",Space:"J",KeyK:"J",KeyZ:"J",KeyJ:"A",KeyX:"A",KeyL:"D2",ShiftLeft:"D2",KeyC:"D2",KeyI:"P",KeyE:"P",KeyV:"P"};
function keyD(e){ if(!root||root.hidden||!G) return; if(e.code==="Escape"||e.code==="KeyP"){ if(G.state==="play") pause(); return; } var k=KEYS[e.code]; if(!k) return; e.preventDefault(); if(e.repeat) return; if(k==="L"||k==="R"||k==="U"||k==="D") IN[k]=1; else press(k,1); }
function keyU(e){ var k=KEYS[e.code]; if(!k) return; if(k==="L"||k==="R"||k==="U"||k==="D") IN[k]=0; else press(k,0); }
function loc(e){ return V.rot?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY}; }
function joyDown(e){ if(!G||G.state!=="play"||$("sfCtl").style.display==="none") return; if(e.target.closest&&(e.target.closest(".cb")||e.target.closest(".ib")||e.target.closest(".scr"))) return; var p=loc(e); if((S.lefty?p.x<V.W*.5:p.x>V.W*.5)||p.y<V.H*.18) return;
  JOY.id=e.pointerId; JOY.bx=p.x; JOY.by=p.y; JOY.dx=JOY.dy=0; posJoy(); ac(); }
function joyMove(e){ if(e.pointerId!==JOY.id) return; var p=loc(e), R=V.kb*.62; JOY.dx=clamp(p.x-JOY.bx,-R,R); JOY.dy=clamp(p.y-JOY.by,-R,R);
  if(Math.hypot(p.x-JOY.bx,p.y-JOY.by)>R*1.5){ JOY.bx=p.x-JOY.dx; JOY.by=p.y-JOY.dy; } posJoy(); }
function joyUp(e){ if(e.pointerId!==JOY.id) return; JOY.id=null; JOY.dx=JOY.dy=0; posJoy(true); }
function posJoy(reset){ var j=$("sfJoy"), s=V.kb*1.55; if(reset||JOY.id==null){ JOY.bx=V.kb*1.35+10; JOY.by=V.H-V.kb*1.25-8; j.style.opacity=".55"; } else j.style.opacity="1";
  j.style.width=j.style.height=s+"px"; j.style.left=(JOY.bx-s/2)+"px"; j.style.top=(JOY.by-s/2)+"px"; j.firstChild.style.transform="translate("+JOY.dx+"px,"+JOY.dy+"px)";
  var th=V.kb*.2; IN.L=JOY.dx<-th?1:0; IN.R=JOY.dx>th?1:0; IN.U=JOY.dy<-V.kb*.36?1:0; IN.D=JOY.dy>V.kb*.4?1:0; }
function layout(){ if(!root) return; var iw=innerWidth, ih=innerHeight, rot=ih>iw*1.05; V.rot=rot; var W=rot?ih:iw, H=rot?iw:ih;
  root.style.width=W+"px"; root.style.height=H+"px"; root.style.transform=rot?"translateX("+iw+"px) rotate(90deg)":"none";
  V.W=W; V.H=H; V.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1)); V.low=V.dpr<1.1&&(navigator.hardwareConcurrency||4)<=4; cv.width=Math.round(W*V.dpr); cv.height=Math.round(H*V.dpr); cv.style.width=W+"px"; cv.style.height=H+"px";
  V.T=clamp(Math.min(H/10.2,W/15),26,84); V.kb=Math.round(clamp(Math.min(W,H)*.17,54,92)*([.82,1,1.2][S.bsz==null?1:S.bsz]||1));
  var kb=V.kb, pos={sfJ:[10,10,kb*1.12],sfA:[kb*1.25,8,kb*1.02],sfD:[kb*.15,kb*1.2,kb*.82],sfP:[kb*1.25,kb*1.15,kb*.8]};
  [["sfG",kb*2.4,6,kb*.86],["sfB",kb*2.35,kb*1.1,kb*.76]].forEach(function(q){ var b=$(q[0]); if(!b) return; if(S.lefty){ b.style.right=""; b.style.left=(q[1]+10)+"px"; } else { b.style.left=""; b.style.right=(q[1]+10)+"px"; } b.style.bottom=(q[2]+10)+"px"; b.style.width=b.style.height=q[3]+"px"; b.style.fontSize=(q[3]*.5)+"px"; });
  if(M) for(var id in pos){ var b=$(id), p=pos[id]; if(S.lefty){ b.style.right=""; b.style.left=(p[0]+10)+"px"; } else { b.style.left=""; b.style.right=(p[0]+10)+"px"; } b.style.bottom=(p[1]+10)+"px"; itBg(b,{sfJ:"tnb_jump",sfA:"tnb_sword",sfD:"tnb_dash",sfP:"tnb_magic"}[id],p[2]); }
  if(M){ itBg($("sfPauseB"),"tnb_pause",40); itBg($("sfFace"),"fc_smug",38); }
  posJoy(true); if(G) camSnap(); }

/* ---------- HUD ---------- */
function hudSync(){ if(!G||!root) return; var h=G.h, s="";
  for(var i=0;i<h.max;i++) s+=i<h.hp?"❤️":"🖤"; $("sfHearts").textContent=s;
  $("sfCoin").textContent=coins(); var dots=""; for(var j=0;j<G.maps;j++) dots+=j<G.m?"●":j===G.m?"◉":"○";
  $("sfLv").textContent=(G.ch?"🎯 ":"Lv ")+G.lv+" "+dots+(G.ch?" · 💀"+G.ch.d+" ⏱"+Math.floor(G.ch.t/60)+":"+("0"+G.ch.t%60).slice(-2):""); $("sfDe").textContent=G.deaths;
  $("sfKey").hidden=!G.key; var pw=h.pw; $("sfPw").hidden=!pw; if(pw) $("sfPw").textContent={fire:"🔥",ice:"❄",wind:"🌪"}[pw.t]+" x"+pw.n;
  $("sfPn").hidden=!pw; if(pw) $("sfPn").textContent=pw.n; $("sfP").style.opacity=pw?".95":".45";
  var bk=G.blocks|0, gn=G.gun; $("sfBk").hidden=!bk; $("sfBkN").textContent=bk; $("sfBN").hidden=!bk; $("sfBN").textContent=bk; $("sfB").style.opacity=bk?".95":".5";
  $("sfGn").hidden=!gn; if(gn) $("sfGn").textContent="🔫 "+gn.n; $("sfG").style.display=gn?"":"none"; $("sfGnN").hidden=!gn; if(gn) $("sfGnN").textContent=gn.n; }
var lastFace="";
function hudTick(){ var h=G.h, f=h.faceT>0?h.face2:(h.hp<=1?"fc_sweat":"fc_smug"); if(f!==lastFace){ lastFace=f; itBg($("sfFace"),f,38); $("sfFace").style.transform="scale(1.25)"; setTimeout(function(){ $("sfFace").style.transform=""; },180); }
  var fu=$("sfFuel"); fu.style.opacity=h.jet<h.jetMax-.02?"1":"0"; fu.firstChild.style.width=Math.max(0,h.jet/h.jetMax*100)+"%";
  var sec=Math.floor(G.time); if(sec!==hudTick.s){ hudTick.s=sec; $("sfTm").textContent=Math.floor(sec/60)+":"+("0"+sec%60).slice(-2); }
  var cm=$("sfCm"); if(G.cmb>=2&&G.cmbT>0){ cm.hidden=false; cm.textContent="🔥 x"+G.cmb; } else cm.hidden=true; }

/* ---------- loop ---------- */
function loop(ts){ RAF=requestAnimationFrame(loop); if(!G||!V.cx||root.hidden) { last=ts; return; } var dt=Math.min(.05,(ts-(last||ts))/1000); last=ts; if(document.hidden) return;
  if(G.state==="play"||G.state==="dead"||G.state==="win"||G.state==="trans"){ if(G.hs>0){ G.hs-=dt; dt*=.12; } update(dt); }
  try{ draw(); }catch(err){ if(!draw.err){ draw.err=1; console.error(err); } } }
function update(dt){ G.t+=dt; if(G.state==="play") G.time+=dt; var n=Math.max(1,Math.ceil(dt/(1/120))), sd=dt/n;
  if(G.state!=="old") for(var i=0;i<n;i++){ step(sd); IN.Jp=IN.Ap=IN.Dp=IN.Pp=IN.Bp=0; }
  if(G.chips&&G.chips.length) G.chips=G.chips.filter(function(q){ q.t+=dt; q.vy+=GRAV*.8*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; return q.t<.7; });
  G.fx=G.fx.filter(function(f){ f.t+=dt; f.x+=f.vx*dt; f.vy+=f.g*dt; f.y+=f.vy*dt; f.rot+=f.vr*dt; return f.t<f.d; });
  G.txt=[];
  if(G.shake>0) G.shake=Math.max(0,G.shake-dt*1.8); if(G.spr) G.spr.t-=dt; if(G.zap) G.zap.t-=dt; if(G.h.shot>0) G.h.shot-=dt;
  if(G.cmbT>0){ G.cmbT-=dt; if(G.cmbT<=0) G.cmb=0; }
  if(G.state==="win") G.winT=(G.winT||0)+dt;
  /* maut ke baad jaldi wapas (Level Devil jaisa) — map phir se shuru, checkpoint mila ho to wahan se */
  if(G.state==="dead"&&G.h.deadT>.95){ var cp=G.cpOn?{x:G.cp.x,y:G.cp.y}:null; loadMap(G.m); if(cp){ G.cp=cp; G.cpOn=1; G.ents.forEach(function(e){ if(e.k==="cp"&&Math.abs(e.x-cp.x)<.1) e.on=1; }); respawn(); } G.fade=.6; G.fadeDir=-1; }
  /* map badalna: andhera → naya map → ujala */
  if(G.state==="trans"){ G.fade=Math.min(1,G.fade+dt*3.2); if(G.fade>=1){ if(G.m+1<G.maps){ G.cpOn=0; loadMap(G.m+1); G.fadeDir=-1; } else { G.state="play"; win(); } } }
  else if(G.fadeDir<0&&G.fade>0) G.fade=Math.max(0,G.fade-dt*2.6);
  if(G.L&&G.L.zones) owZone();
  camUpd(dt); hudTick(); }
function step(dt){ var h=G.h;
  G.ents.forEach(function(e){ if(e.k==="mover") moverStep(e,dt); });
  if(G.state==="play") heroStep(dt); else if(G.state==="dead"){ h.deadT+=dt; h.vy+=GRAV*dt; h.y+=h.vy*dt*.5; } else if(G.state==="win"){ h.vy=Math.min(h.vy+GRAV*dt,20); h.pgr=h.gr; h.gr=false; moveY(h,h.vy*dt,false); slopeSnap(h); }
  if(G.arena&&!G.arena.on&&h.x>G.arena.x0+3&&G.state==="play"){ G.arena.on=1; for(var y=G.arena.y-6;y<G.arena.y;y++) setCell(G.arena.x0+1,y,"#"); shake(.4); SND.boom(); say(["jaldi"],true); bossBar(); }
  var owf=G.L&&G.L.zones;
  G.ents.forEach(function(e){ if(e.gone) return; if(owf&&e.k!=="boss"&&Math.abs((e.x||0)-h.x)>34) return; if(e.k==="en") enStep(e,dt*(G.eSpd||1)); else if(e.k==="boss") bossStep(e,dt*(G.eSpd||1)); else if(e.k==="troll") trollStep(e,dt); else if(e.k!=="mover"&&e.k!=="deco") itemStep(e,dt); });
  if(G.state==="play"){ petStep(dt); doorCheck(); if(G.cp&&!G.cpOn&&G.ents.some(function(e){ return e.k==="cp"&&e.on; })) G.cpOn=1; }
  prStep(dt); crumbStep(dt);
  if((G.t*2|0)!==G.lastClean){ G.lastClean=G.t*2|0; G.ents=G.ents.filter(function(e){ return !e.gone&&!(e.k==="en"&&e.dead&&e.deadT>2); }); }
}

/* ---------- screens ---------- */
function totalStars(){ var n=0; for(var k in S.stars) n+=S.stars[k]|0; return n; }
function curLv(){ return Math.max(1,S.lv|0); }
function lvTag(L){ return L%5===0?"💀":"👹"; }
function home(){ SHOPIG=0; G=null; OW=null; scr("sfHome"); var s=$("sfHome"), L=curLv(), x=X(), snd=!x.sv||x.sv.snd!==0; s.style.backgroundImage="url("+B+"tn_cover.webp"+BV+")";
  s.innerHTML='<div class="box">'+
   '<div class="row" style="justify-content:center;flex-wrap:wrap"><span class="chip" style="flex:none">🪙 <b>'+coins()+'</b></span><span class="chip" style="flex:none">⭐ <b>'+totalStars()+'</b></span><span class="chip" style="flex:none">💀 <b>'+(S.deaths|0)+'</b></span></div>'+
   '<button class="btn gold big" id="sfGo">▶ Level '+L+' '+lvTag(L)+'</button>'+
   '<button class="btn green big" id="sfOW">🌍 Khula Sansaar <small style="display:block;font-size:.7em;opacity:.85">Open world — kai duniya, ek raasta</small></button>'+
   '<div class="row"><button class="btn" id="sfMapB">📋 Levels</button><button class="btn green" id="sfShopB">🛒 Dukaan</button><button class="btn" id="sfInv">👥 Dost</button></div>'+
   '<div class="row"><button class="btn gray" id="sfHelpB">❓</button><button class="btn gray" id="sfSnd">'+(snd?"🔊":"🔇")+'</button><button class="btn gray" id="sfMore">🎮 Aur games</button></div><button class="btn" id="sfNj" style="display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(180deg,#3b1d6e,#1d0f3d);box-shadow:0 4px 0 #0d0620"><img src="'+B+'tn_ninja.webp'+BV+'" alt="" style="width:34px;height:34px;border-radius:9px;object-fit:cover"> '+(S.skin==="nj"?"🥷 Ninja hero: ON":"🥷 Ninja hero lagao")+'</button><button class="btn" id="sfChB" style="background:linear-gradient(180deg,#ff5a7a,#d61f4f);box-shadow:0 4px 0 #8a0f2e">⚔️ Dost ka Challenge</button></div>';
  $("sfGo").onclick=function(){ startLv(L); }; $("sfOW").onclick=startWorld; $("sfMapB").onclick=map; $("sfShopB").onclick=function(){ shop("wp"); }; $("sfHelpB").onclick=function(){ help(home); };
  $("sfInv").onclick=function(){ share("TRUST NOTHING 😈 Main Level "+L+" tak pahunch gaya aur "+(S.deaths|0)+" baar mara 😂 Tum kitni baar maroge?"); };
  $("sfSnd").onclick=function(){ var x2=X(); if(x2.sv){ x2.sv.snd=x2.sv.snd?0:1; try{ x2.save(); if(!x2.sv.snd) x2.musStop&&x2.musStop(); }catch(e){} } home(); };
  $("sfMore").onclick=function(){ location.href="/tn/games"; }; $("sfNj").onclick=function(){ S.skin=S.skin==="nj"?"":"nj"; sv(); im("hero_nj"); home(); }; $("sfChB").onclick=chScreen;
  var q=/[?&]tnch=(TN-\d+-\d+-\d+)/i.exec(location.search)||[0,(function(){ try{ return localStorage.getItem("tn_ch")||""; }catch(e){ return ""; } })()]; if(q[1]&&!home.chShown){ home.chShown=1; try{ localStorage.removeItem("tn_ch"); }catch(e){} chScreen(q[1]); } }
/* ⚔️ Dost ka challenge: code = TN-level-maut-second. Wahi level khelo, kam maut (ya barabar maut me kam time) = jeet */
function chParse(c){ var m=/^TN-(\d{1,4})-(\d{1,4})-(\d{1,5})$/i.exec(String(c||"").trim()); return m?{L:+m[1],d:+m[2],t:+m[3],code:m[0].toUpperCase()}:null; }
function chScreen(pre){ scr("sfHelp"); var s=$("sfHelp");
  s.innerHTML='<div class="box"><h2>⚔️ Challenge</h2><input id="sfChIn" placeholder="TN-12-3-95" value="'+(typeof pre==="string"?pre:"")+'" style="font-size:22px;font-weight:800;text-align:center;padding:12px;border-radius:14px;border:2px solid #ffd23f;background:#1e1446;color:#fff;letter-spacing:1px" autocomplete="off"><div id="sfChInfo" class="sub"></div><button class="btn gold big" id="sfChGo">▶</button><button class="btn gray" id="sfChX">⬅</button></div>';
  var inp=$("sfChIn"), info=$("sfChInfo"); function upd(){ var c=chParse(inp.value); info.textContent=c?("🎯 Level "+c.L+" · 💀 "+c.d+" · ⏱ "+Math.floor(c.t/60)+":"+("0"+c.t%60).slice(-2)):""; $("sfChGo").disabled=!c; } inp.oninput=upd; upd();
  $("sfChGo").onclick=function(){ var c=chParse(inp.value); if(!c) return; OW=null; newLevel(c.L); G.ch=c; scr(null); hudSync(); bossBar(); last=0; preload(); G.fade=1; G.fadeDir=-1; try{ X().musStart&&X().musStart(); }catch(e){} };
  $("sfChX").onclick=home; }
function map(){ scr("sfMap"); var s=$("sfMap"), top=Math.max(curLv()+4,20); s.style.background="linear-gradient(rgba(15,8,40,.55),rgba(15,8,40,.8)),url("+B+"tn_map.webp"+BV+") center/cover";
  var h='<div class="box" style="max-width:780px"><h2>📋 Levels</h2><div class="lvs">';
  for(var L=1;L<=top;L++){ var ok2=L<=curLv(), d=S.done[L], ss=S.stars[L]|0, tg=lvTag(L);
    h+='<button class="lv'+(d?" done":"")+(tg==="😈"?" tr":"")+'" data-l="'+L+'"'+(ok2?"":" disabled")+'>'+L+(tg?" "+tg:"")+'<small>'+(d?"★".repeat(ss):ok2?"▶":"🔒")+'</small></button>'; }
  h+='</div><button class="btn gray" id="sfMapX">⬅</button></div>'; s.innerHTML=h;
  s.querySelectorAll(".lv").forEach(function(b){ b.onclick=function(){ startLv(+b.dataset.l); }; }); $("sfMapX").onclick=home; s.scrollTop=s.scrollHeight; }
/* beech wala 😈 map: purana TRUST NOTHING ka troll level, jeet ke wapas isi level ke agle map par */
function startOldMap(){ var x=X(); if(!G||G.state!=="old") return; if(!x.playOld){ G.state="play"; nextMap(); return; }
  root.hidden=true; IN.L=IN.R=IN.U=IN.D=IN.J=IN.A=0; var num=Math.max(1,(G.lv+2)/4|0);
  x.playOld(num,function(won){ root.hidden=false; layout(); if(!G) { home(); return; } if(won){ G.state="play"; G.fade=1; nextMap(); } else home(); }); }
/* v77 (Asad): sikkon se game ke andar hi kharido — khel band karne ki zaroorat nahi */
var SHOPIG=0;
function shopIG(){ if(!G||(G.state!=="play"&&G.state!=="pause")) return; G.state="pause"; IN.L=IN.R=IN.U=IN.D=IN.J=IN.A=IN.G=IN.B=0; SHOPIG=1; shop("jung"); }
function shopBack(){ SHOPIG=0; if(G){ if(S.pet&&PETS[S.pet]){ if(!G.pet||G.pet.t!==S.pet) G.pet={t:S.pet,x:G.h.x-1,y:G.h.y-1.5,cd:2,st:0,tm:0,tgt:null,face:1}; } else G.pet=null; G.h.max=Math.max(G.h.max,3+(S.hpUp|0)); hudSync(); resume(); } else home(); }
function jungItems(add){ var h=G.h, L=G.lv, k=1+Math.min(2,(L-1)*.04);
  function pr(n){ return Math.round(n*k/5)*5; }
  add("tnb_hp","❤ Dil bharo ("+h.hp+"/"+h.max+")","Abhi ek dil wapas",pr(70),h.hp<h.max,function(){ h.hp=Math.min(h.max,h.hp+1); fx("hx2_heal",h.x,h.y-.8,{s:1,d:.5,add:1}); });
  add("tnb_shield","🛡 Dhaal 15 sec","Ek vaar maaf + chamak",pr(90),true,function(){ h.shield=15; });
  [["pistol",90],["smg",190],["shot",240],["rock",380]].forEach(function(q){ var D=GUNS[q[0]]; add(null,"🔫 "+D.nm+" ("+D.ammo+" goli)",G.gun&&G.gun.t===q[0]?"Pehle se hai — goli judegi":"Haath me aa jayegi",pr(q[1]),true,function(){ if(G.gun&&G.gun.t===q[0]) G.gun.n+=D.ammo; else G.gun={t:q[0],n:D.ammo}; },q[0]); });
  add(null,"🎯 Goli ka dabba","Abhi wali bandook me goli",pr(60),!!G.gun,function(){ G.gun.n+=Math.ceil(GUNS[G.gun.t].ammo*.7); },"ammo");
  add(null,"🧱 15 block","Pul, seedhi, deewar banao",pr(50),true,function(){ G.blocks=Math.min(99,(G.blocks|0)+15); },"blk");
  add("sp_fire","🔥 Aag gola x3","✨ button se phenko",pr(100),true,function(){ h.pw={t:"fire",n:3}; });
  add("sp_ice","❄ Baraf teer x3","Dushman jam jaata hai",pr(100),true,function(){ h.pw={t:"ice",n:3}; });
  add("tnb_jet","🚀 Jetpack petrol full","Abhi bhar do",pr(30),h.jet<h.jetMax,function(){ h.jet=h.jetMax; });
  add(null,"🏠 Ghar banao","Andar khade raho = dil wapas + checkpoint",20,true,function(){ return buildStruct("ghar"); },"home","blk");
  add(null,"🏰 Burj banao","Pehredaar dushmanon par teer chalayega",25,true,function(){ return buildStruct("burj"); },"tower","blk"); }
function shop(tab){ scr("sfShop"); var s=$("sfShop"); s.style.background="linear-gradient(rgba(15,8,40,.7),rgba(15,8,40,.85)),url("+B+"tn_shop_bg.webp"+BV+") center/cover";
  var h='<div class="box"><h2>🛒 Dukaan</h2><p class="sub">Aapke sikke: 🪙 <b style="color:#ffd23f">'+coins()+'</b> — level, sandook aur dushman se milte hain</p><div class="tabs">'+(SHOPIG?'<button data-t="jung"'+(tab==="jung"?' class="on"':'')+'>⚡ Abhi</button>':'')+'<button data-t="wp"'+(tab==="wp"?' class="on"':'')+'>⚔ Hathiyar</button><button data-t="pet"'+(tab==="pet"?' class="on"':'')+'>🐾 Pets</button><button data-t="up"'+(tab==="up"?' class="on"':'')+'>💪 Shakti</button></div><div id="sfShL" style="display:flex;flex-direction:column;gap:7px"></div><button class="btn gray" id="sfShX">⬅ Wapas</button></div>';
  s.innerHTML=h; var L=$("sfShL");
  if(NAT){ var ad=el("button","btn green","🎬 Ad dekho → +60 🪙"); ad.style.cssText="width:100%;margin:6px 0 2px"; var dd=new Date().toDateString(); if(S.adD!==dd){ S.adD=dd; S.adN=0; }
    if((S.adN|0)>=25){ ad.disabled=true; ad.textContent="🎬 Aaj ke ad khatam — kal phir"; }
    ad.onclick=function(){ ad.disabled=true; natReward(function(ok){ if(ok){ S.adN=(S.adN|0)+1; addC(60); sv(); SND.chest(); toast("+60 🪙"); } else toast("⏳ Ad abhi taiyaar nahi — thodi der baad"); shop(tab); }); };
    L.parentNode.insertBefore(ad,L); }
  function item(icon,nm,sub,btnTxt,cls,on,fn,eq){ var r=el("div","item"+(eq?" eq":"")); r.appendChild(icon); var n=el("div","nm",nm+(sub?"<small>"+sub+"</small>":"")); r.appendChild(n); var b=el("button","btn "+(cls||""),btnTxt); b.disabled=!on; b.onclick=fn; r.appendChild(b); L.appendChild(r); }
  if(tab==="jung"&&G) jungItems(function(icn,nm,sub,p,can,fn,jg,cur){ var ic2;
      if(cur==="blk"){ ic2=el("i","ico",jg==="home"?"🏠":"🏰"); ic2.style.cssText="width:44px;height:44px;display:grid;place-items:center;font-size:30px;font-style:normal";
        item(ic2,nm,sub,"🧱 "+p,"green",(G.blocks|0)>=p,function(){ if((G.blocks|0)<p) return; shopBack(); setTimeout(function(){ if(G) fn(); },120); }); return; }
      if(jg==="blk"){ ic2=el("i","ico","🧱"); ic2.style.cssText="width:44px;height:44px;display:grid;place-items:center;font-size:30px;font-style:normal"; }
      else if(jg){ ic2=el("i","ico"); var r=F_JG[GUNS[jg]?GUNS[jg].ic:jg], sc2=44/Math.max(r[2],r[3]); ic2.style.cssText="width:44px;height:44px;background:url("+JUNGI+") no-repeat;background-size:"+(2042*sc2)+"px "+(199*sc2)+"px;background-position:"+(-r[0]*sc2+(44-r[2]*sc2)/2)+"px "+(-r[1]*sc2+(44-r[3]*sc2)/2)+"px"; }
      else ic2=ico(icn,44);
      item(ic2,nm,sub,"🪙 "+p,"gold",can&&coins()>=p,function(){ if(coins()<p) return; addC(-p); fn(); SND.chest(); toast("✅ "+nm); hudSync(); shop("jung"); }); });
  else if(tab==="wp") Object.keys(WP).forEach(function(k){ var w=WP[k], own=S.own[k], eq=S.wp===k;
    item(ico(w.ic,44),w.nm,"Vaar "+w.dmg+(w.burn?" · aag":"")+(w.freeze?" · jamaye":"")+(w.chain?" · bijli":"")+(w.stun?" · chakkar":"")+(w.launch?" · chhakka":"")+(w.glide?" · dheere girna":"")+(w.slip?" · phislaye":""),
      eq?"✅ Pakda hai":own?"Pakdo":"🪙 "+w.p,own?"green":"gold",!eq&&(own||coins()>=w.p),function(){ if(!own){ if(coins()<w.p) return; addC(-w.p); S.own[k]=1; SND.chest(); toast("Naya hathiyar: "+w.nm); } S.wp=k; sv(); shop("wp"); },eq); });
  else if(tab==="pet"){ item(ico("fc_smug",44),"Koi pet nahi","Akele khelo",S.pet?"Chuno":"✅",S.pet?"gray":"green",!!S.pet,function(){ S.pet=""; sv(); shop("pet"); },!S.pet);
    PET_ORDER.forEach(function(k){ var p=PETS[k], own=S.pets[k], eq=S.pet===k, ic=el("i","ico"); ic.style.cssText="width:48px;height:48px;background:url("+B+"pet.webp"+BV+") no-repeat;background-size:192px 288px;background-position:0 -"+(PET_ORDER.indexOf(k)*48)+"px";
      item(ic,p.nm,(p.fly?"Udta hai · ":"")+"dushman pe hamla "+p.dmg+(p.shoot?" (door se)":"")+" · sikke uthata hai",eq?"✅ Saath hai":own?"Saath lo":"🪙 "+p.p,own?"green":"gold",!eq&&(own||coins()>=p.p),function(){ if(!own){ if(coins()<p.p) return; addC(-p.p); S.pets[k]=1; SND.chest(); toast("Naya dost: "+p.nm); } S.pet=k; sv(); shop("pet"); },eq); }); }
  else { var hpP=[400,900,1600][S.hpUp|0], fuP=[300,700,1300][S.fuelUp|0];
    item(ico("w_heart",44)||ico("sp_potion",44),"❤ Extra dil ("+(3+(S.hpUp|0))+"/6)","Har level me ek dil zyada",hpP?"🪙 "+hpP:"MAX","gold",!!hpP&&coins()>=hpP,function(){ addC(-hpP); S.hpUp=(S.hpUp|0)+1; sv(); SND.lvlup(); shop("up"); });
    item(ico("tnb_jet",44),"🚀 Jetpack petrol ("+(S.fuelUp|0)+"/3)","Hawa me zyada der udo",fuP?"🪙 "+fuP:"MAX","gold",!!fuP&&coins()>=fuP,function(){ addC(-fuP); S.fuelUp=(S.fuelUp|0)+1; sv(); SND.lvlup(); shop("up"); });
    /* v33.4 (Asad): shakti — har shakti ka level badhao, khel me asar dikhe */
    S.ab=S.ab||{};
    [["spd","⚡","Tezi","Har level +7% tez daudo",5,[250,500,900,1400,2000]],
     ["jmp","🦘","Uchhal","Har level +4% ooncha kood",4,[300,650,1100,1700]],
     ["sh","🛡","Kavach","L1: har map ek vaar se bachao · L2: kavach 28 sec me wapas · L3: 16 sec me",3,[500,1200,2200]],
     ["mag","🧲","Chumbak","Door ke sikke khud kheencho",3,[350,800,1400]],
     ["dash","💨","Dash","Dash jaldi-jaldi (har level 15% kam intezaar)",3,[300,700,1200]],
     ["pow","💥","Zor","Talwar / hamla har level +15% zyada chot",4,[400,850,1500,2300]]].forEach(function(a){
      var lv=S.ab[a[0]]|0, mx=a[4], pr=lv<mx?a[5][lv]:0, bar="▰".repeat(lv)+"▱".repeat(mx-lv), ic=el("div","",a[1]); ic.style.cssText="width:44px;height:44px;display:grid;place-items:center;font-size:30px;flex:none";
      item(ic,a[1]+" "+a[2]+" <b style='color:#ffd23f'>"+bar+"</b>",a[3]+" · Level "+lv+"/"+mx,pr?"🪙 "+pr:"MAX ✅",pr?"gold":"green",!!pr&&coins()>=pr,function(){ if(!pr||coins()<pr) return; addC(-pr); S.ab[a[0]]=lv+1; sv(); SND.lvlup(); toast(a[1]+" "+a[2]+" Level "+(lv+1)+"!"); shop("up"); }); }); }
  s.querySelectorAll(".tabs button").forEach(function(b){ b.onclick=function(){ shop(b.dataset.t); }; }); $("sfShX").onclick=SHOPIG?shopBack:home; if(SHOPIG) $("sfShX").textContent="▶ Khel par wapas"; }
function help(back){ scr("sfHelp"); var s=$("sfHelp");
  s.innerHTML='<div class="box" style="max-width:640px"><h2>❓ Kaise khelein</h2><img src="'+B+'tn_master.webp'+BV+'" alt="" style="width:100%;border-radius:14px;max-height:34vh;object-fit:cover">'+
  '<p class="sub" style="text-align:left;line-height:1.55">🕹 Baayein haath kahin bhi ungli rakh ke ghumao — ⬅ ➡ chalo, ⬆ ⬇ seedhi/rassi.<br>🟢 Kood · hawa me dobara dabaa ke rakho = 🚀 jetpack · deewar se ulta kood.<br>⚔ Talwar 3 baar jaldi = combo · 💨 Dash · ✨ Power.<br>⛏ Mitti / patthar ke paas talwar = khodo (⬇ + talwar = neeche khodo) · 🧱 button = block rakho: pul, seedhi, pairon ke neeche.<br>🔫 Bandook uthao → 🔫 button dabaa ke rakho · laal laser = sipahi goli chalane wala hai, talwar se goli wapas bhejo!<br>🏃 Daudte hue chhoti deewar par khud koodoge, neeche chhed me khud jhukoge · hara pad = lamba uchhaal · deewar ke kinaare par khud chadh jaoge.<br>🥊 Har level ke aakhir me BOSS, phir laal darwaza = SAAYA-LADAI (👊 mukka, 🦶 laat, 🛡️ bachao). Bade level me beech me bhi boss.<br>🛒 Upar 🛒 dabao = khel ke andar hi sikkon se dil, dhaal, bandook, goli, block, power kharido.<br>🚪 Har level me kai map — darwaze se agla map. 💀 Kaante, khaai aur jaal = seedha maut, turant wapas.<br>😈 TRUST NOTHING: zameen gir sakti hai, kaante nikal sakte hain, sikka kaat sakta hai, jhanda nakli ho sakta hai!</p>'+
  '<button class="btn gold" id="sfHX">👍 Samajh gaya</button></div>';
  $("sfHX").onclick=function(){ S.seenHelp=1; sv(); back(); }; }
function pause(){ if(!G||G.state!=="play") return; G.state="pause"; IN.L=IN.R=IN.U=IN.D=IN.J=IN.A=0; scr("sfPauseS"); var s=$("sfPauseS");
  s.innerHTML='<div class="box"><h2>⏸ Level '+G.lv+' · '+(G.m+1)+'/'+G.maps+'</h2><button class="btn gold big" id="sfRes">▶</button><button class="btn green" id="sfPShop">🛒 Dukaan (khel chalta rahega)</button><div class="row"><button class="btn" id="sfRe">🔁</button><button class="btn" id="sfPH">❓</button><button class="btn gray" id="sfPX">🏠</button></div>'+
    '<p class="sub" style="margin:10px 0 4px">🎮 Buttons</p><div class="row"><button class="btn'+((S.bsz|0)===0&&S.bsz!=null?" green":"")+'" data-bz="0">Chhote</button><button class="btn'+(S.bsz==null||S.bsz===1?" green":"")+'" data-bz="1">Normal</button><button class="btn'+(S.bsz===2?" green":"")+'" data-bz="2">Bade</button></div>'+
    '<div class="row"><button class="btn'+(S.lefty?" green":"")+'" id="sfLefty">'+(S.lefty?"✋ Buttons baayein":"🤚 Buttons daayein")+' — badlo</button></div></div>';
  s.querySelectorAll("[data-bz]").forEach(function(b){ b.onclick=function(){ S.bsz=+b.dataset.bz; sv(); layout(); pause2(); }; });
  $("sfLefty").onclick=function(){ S.lefty=!S.lefty; sv(); layout(); pause2(); };
  function pause2(){ G.state="play"; pause(); }
  $("sfRes").onclick=resume; $("sfPShop").onclick=function(){ SHOPIG=1; shop("jung"); }; $("sfRe").onclick=function(){ startLv(G.lv); }; $("sfPX").onclick=home; $("sfPH").onclick=function(){ help(function(){ scr("sfPauseS"); }); }; }
function resume(){ if(!G) return; G.state="play"; scr(null); last=0; }
function showWin(){ if(!G) return; scr("sfWin"); var s=$("sfWin"), st=G.starsGot, L=G.lv, sec=Math.round(G.time);
  var stars=""; for(var i=0;i<3;i++) stars+='<i class="'+(i<st?"":"off")+'" style="animation-delay:'+(.25+i*.25)+'s">⭐</i>';
  var myCode="TN-"+L+"-"+G.deaths+"-"+sec, chRes="";
  if(G.ch){ var won=G.deaths<G.ch.d||(G.deaths===G.ch.d&&sec<G.ch.t); chRes='<h2 style="color:'+(won?"#7dff9a":"#ff8a8a")+'">'+(won?"🏆 Challenge jeet gaye!":"😢 Challenge haar gaye")+'</h2>'; }
  s.innerHTML='<div class="box">'+chRes+'<h2>✅ Level '+L+'</h2><div class="stars">'+stars+'</div>'+
   '<div class="row" style="justify-content:center;flex-wrap:wrap"><span class="chip" style="flex:none">💀 <b>'+G.deaths+'</b></span><span class="chip" style="flex:none">⏱ <b>'+Math.floor(sec/60)+':'+("0"+sec%60).slice(-2)+'</b></span><span class="chip" style="flex:none">🪙 <b>+'+(G.coinsLv+G.bonus)+'</b></span><span class="chip" style="flex:none">⚔ <b>'+G.kills+'</b></span></div>'+
   '<button class="btn gold big" id="sfNx">▶ Level '+(L+1)+' '+lvTag(L+1)+'</button>'+
   '<button class="btn" id="sfWC" style="background:linear-gradient(180deg,#ff5a7a,#d61f4f);box-shadow:0 4px 0 #8a0f2e">⚔️ Dost ko challenge: '+myCode+'</button>'+
   '<div class="row"><button class="btn" id="sfWR">🔁</button><button class="btn" id="sfWS">📤</button><button class="btn green" id="sfWSh">🛒</button><button class="btn gray" id="sfWM">🏠</button></div></div>';
  $("sfNx").onclick=function(){ startLv(L+1); }; if(G.ow) $("sfNx").onclick=startWorld;
  $("sfWC").onclick=function(){ share("⚔️ TRUST NOTHING challenge! Maine Level "+L+" sirf "+G.deaths+" maut aur "+Math.floor(sec/60)+":"+("0"+sec%60).slice(-2)+" me kiya 😎 Tum harao: ASB Games → TRUST NOTHING → ⚔️ Challenge → code "+myCode); }; $("sfWR").onclick=function(){ startLv(L); }; if(G.ow) $("sfWR").onclick=startWorld; $("sfWM").onclick=home; $("sfWSh").onclick=function(){ shop("wp"); };
  $("sfWS").onclick=function(){ share("TRUST NOTHING 😈 Level "+L+" — "+G.deaths+" baar mara, "+"⭐".repeat(st)+" 😂 Tum isse kam me karke dikhao!"); };
  if(NAT){ var b2=el("button","btn green big","🎬 2x 🪙 +"+(G.coinsLv+G.bonus)); b2.id="sfW2"; $("sfNx").parentNode.insertBefore(b2,$("sfNx").nextSibling);
    b2.onclick=function(){ b2.disabled=true; natReward(function(ok){ if(ok&&G&&!G.dbl){ G.dbl=1; addC(G.coinsLv+G.bonus); SND.chest(); b2.textContent="✅ +"+(G.coinsLv+G.bonus); } else { b2.disabled=false; toast("⏳"); } }); };
    S.wins2=(S.wins2|0)+1; sv(); setTimeout(function(){ try{ NAT.interstitial("tn"); }catch(e){} },1600); }
  setTimeout(function(){ SND.coin(); },300); }
function showFail(){ }
function share(txt){ var url=location.origin+"/tn/games"; try{ if(NAT&&NAT.share){ NAT.share(txt+" "+url); return; } }catch(e){} try{ if(navigator.share){ navigator.share({text:txt,url:url}).catch(function(){}); return; } }catch(e){}
  try{ window.open("https://t.me/share/url?url="+encodeURIComponent(url)+"&text="+encodeURIComponent(txt),"_blank"); }catch(e){} }
function startLv(L){ OW=null; if(L>curLv()){ toast("🔒"); return; }
  newLevel(L); scr(null); hudSync(); bossBar(); last=0; preload(); G.fade=1; G.fadeDir=-1; try{ X().musStart&&X().musStart(); }catch(e){} say(["shuru"]);
  if(!S.seenHelp) tutor(); }
/* pehli baar: bina likhe — ungli ka ishaara joystick aur buttons par */
function tutor(){ var t=$("sfTut"); if(!t){ t=el("div","",""); t.id="sfTut"; root.appendChild(t); }
  var kb=V.kb; t.innerHTML='<i style="left:'+(kb*1.35+10)+'px;top:'+(V.H-kb*1.25-8)+'px">👉</i><i class="b" style="right:'+(kb*.55+20)+'px;bottom:'+(kb*.55+20)+'px">👇</i><i class="b" style="right:'+(kb*1.75+18)+'px;bottom:'+(kb*.5+18)+'px;animation-delay:.6s">👇</i>';
  t.hidden=false; clearTimeout(tutor.t); tutor.t=setTimeout(function(){ t.hidden=true; S.seenHelp=1; sv(); },9000); }
function musDuck(){ try{ X().musStop&&X().musStop(); }catch(e){} }
function close(){ root.hidden=true; G=null; cancelAnimationFrame(RAF); RAF=0; musDuck(); try{ X().back&&X().back(); }catch(e){} }
function open(){ if(!root) build(); root.hidden=false; ac(); preload();
  if(!M){ root.style.background="#123"; loadMeta(function(){ layout(); home(); }); } else { layout(); home(); }
  if(!RAF) RAF=requestAnimationFrame(loop); }
function loadMeta(cb){ fetch(B+"meta.json"+BV).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){ M=j; ["hero","it","en","pet"].forEach(im); cb(); })
  .catch(function(){ toast("Internet check karo — tasveerein nahi aayi"); setTimeout(close,2500); }); }
window.SAFAR={open:open,close:close,_dbg:function(){ return {G:G,S:S,IN:IN,V:V,gen:gen,startLv:startLv,win:win,M:M,startWorld:startWorld,press:press}; }};
})();
