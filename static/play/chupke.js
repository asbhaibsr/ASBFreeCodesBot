/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🥷 Chupke Chupke v27 — upar se dikhne wala chhupne-maarne ka game (Asad ki art).
   Kahin bhi tap karo: ninja wahan daudta hai. Pahredaar ki torch ki roshni me mat aao — dekh liya to goli chalayega.
   Kisi pahredaar ke paas pahunch jao (roshni ke bahar se) = chaku se khatam. Sab khatam = level paar.
   Heere (💎) har dushman se milte hain; inse naye ninja khulte hain. Kuch muft nahi.
   Data sirf phone me: "asb_cc" = {lv,wins} · "asb_cc_gem" = heere · "asb_cc_ch" = {own:[..],sel} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.chupke) return;
if(A.en) A.en({"3⭐: kam chot khao":"3⭐: take less damage","Agla level":"Next level","Apna ninja chuno":"Pick your ninja","Bina awaaz ke!":"Without a sound!","Bomb nahi hai — naqshe par 💣 uthao":"No bomb — pick up 💣 on the map","Bomb rakh diya — pahredaar ko yahan lao":"Bomb placed — lure a guard here","Boss aaya! 3 baar vaar karna padega":"Boss is here! Takes 3 hits","Camera ne dekh liya! Alarm!":"The camera saw you! Alarm!","Chalu":"Resume","Chuna hua":"Selected","Chuno":"Pick","Chup chaap!":"Silent!","Chupke Chupke":"Sneaky Ninja","Dhaal!":"Shield!","Dost ko challenge karo":"Challenge a friend","Ek gaya!":"One down!","Heere kam hain":"Not enough gems","Kahin bhi tap karo — ninja wahan daudega. Pahredaar ki torch ki roshni me aaye to wo goli chalayega. Roshni ke bahar se pahredaar tak pahunch jao = chaku se khatam. Sab khatam = jeet!":"Tap anywhere and the ninja runs there. Step into a guard's torch light and they shoot. Reach a guard from outside the light = knocked out with the knife. Clear them all = win!","Kuch muft nahi: har pahredaar se 💎 heere milte hain. Ek saath 2-3 ko maaro to DOUBLE/TRIPLE bonus. Har 5 level par nayi jagah, har 10 par Boss.":"Nothing is free: every guard drops 💎 gems. Take down 2-3 at once for a DOUBLE/TRIPLE bonus. New place every 5 levels, a Boss every 10.","Laser ne pakad liya! Alarm!":"The laser caught you! Alarm!","Laser!":"Laser!","Level dobara":"Replay level","Level":"Level","Menu":"Menu","Pahredaar ke peeche tap karo":"Tap behind the guard","Pakde gaye!":"Caught!","Rakho":"Drop","Roshni ke bahar raho, deewar aur dabbon ke peeche chhupo. Pahredaar mude to peeche se jao.":"Stay out of the light, hide behind walls and crates. When a guard turns away, sneak up from behind.","Ruko":"Pause","Shhh...":"Shhh...","Waha tak raasta nahi":"No way to get there","aur":"more","baaki":"left","khelo":"play","khul gaya!":"unlocked!","kul":"total","pahredaar hatao, heere kamao":"take down guards to earn gems","Koi nahi jaan paya!":"Nobody noticed!","Asli ninja!":"True ninja!","Shhh... ho gaya!":"Shhh... done!","Torch wala":"Torch guard","Ghoomne wala":"Turner","Kutta: paas aao to soongh leta (L4)":"Dog: smells you up close (L4)","Bhaari goli: dabba tod deti (L6)":"Heavy gun: breaks crates (L6)","Dhaal: sirf peeche se (L8)":"Shield: only from behind (L8)","Laser darwaza (L10)":"Laser door (L10)","Camera: alarm bajata (L12)":"Camera: rings the alarm (L12)","Bomb rakho (L15)":"Drop bombs (L15)","Pehelwan (L18)":"Wrestler (L18)","Boss: 3 vaar (L10, 20…)":"Boss: 3 hits (L10, 20…)","Chhota Ninja":"Little Ninja","Seedha-saadha, 100 jaan":"Simple, 100 health","Tez Ninja":"Fast Ninja","20% tez daudta":"Runs 20% faster","Lohe ka Ninja":"Iron Ninja","160 jaan":"160 health","Lambi Talwar":"Long Sword","Door se vaar":"Hits from further","Chhaya":"Shadow","Pahredaar der se dekhte":"Guards notice later","Sona Ninja":"Gold Ninja","50% zyada heere":"50% more gems","🏯 Purana Qila":"🏯 Old Fort","📦 Godown":"📦 Warehouse","🧪 Gupt Lab":"🧪 Secret Lab","🪖 Fauji Adda":"🪖 Army Base","🌃 Cyber Shehar":"🌃 Cyber City","🕌 Haveli":"🕌 Mansion","Kuch muft nahi: har pahredaar se 💎 heere milte hain. Ninja par ungli rakh kar kheencho to jidhar ungli, udhar chalega; ya kahin bhi tap karo. Ek saath 2-3 ko maaro to DOUBLE/TRIPLE bonus. Har 3 level par nayi jagah, har 10 par Boss.":"Nothing is free: every guard drops 💎 gems. Put your finger on the ninja and drag to steer him anywhere, or tap anywhere. Take out 2-3 in a row for DOUBLE/TRIPLE bonus. New place every 3 levels, Boss every 10.","wapas gaya":"gave up","Bijli":"Lightning","Sabse tez, par 80 jaan":"Fastest, but 80 health","Pehalwan":"Wrestler","240 jaan, dheema":"240 health, slow","Barfani":"Frost","Pahredaar bahut der se dekhte":"Guards notice you much later","Agni":"Blaze","Lambi talwar + 150 jaan":"Long sword + 150 health"});
var el=A.el, t=A.t, B=A.B, KEY="asb_cc", GKEY="asb_cc_gem", CKEY="asb_cc_ch", G=null;
var AT={"w":1024,"h":595,"f":{"n0":[0,0,90,120],"n1":[92,0,77,120],"n2":[171,0,71,120],"n3":[244,0,70,120],"n4":[316,0,85,120],"nx":[403,0,111,120],"gf":[516,0,72,120],"gf2":[590,0,67,120],"gb":[659,0,69,120],"gko":[730,0,110,120],"gl":[842,0,81,120],"gm":[925,0,93,120],"gw1":[0,122,65,120],"gw2":[67,122,78,120],"gsh":[147,122,116,120],"gzz":[265,122,112,120],"p_m":[379,122,83,120],"p_ko":[464,122,96,120],"dog":[562,122,96,117],"p_w1":[660,122,54,115],"p_w2":[716,122,64,115],"p_f":[782,122,64,115],"p_b":[848,122,61,115],"p_l":[0,244,115,113],"a2":[117,244,101,109],"r5":[220,244,75,102],"r7":[297,244,65,102],"r2":[364,244,63,100],"r0":[429,244,71,99],"r1":[502,244,64,99],"cone":[568,244,140,98],"r6":[710,244,66,98],"r3":[778,244,66,97],"r4":[846,244,74,97],"fl":[922,244,96,96],"wall":[0,359,96,96],"crate":[98,359,90,96],"fl2":[190,359,96,96],"fl3":[288,359,96,96],"fl4":[386,359,96,96],"bars":[484,359,78,96],"ban":[564,359,53,96],"ban2":[619,359,44,96],"a1":[665,359,83,90],"a0":[750,359,80,89],"dash":[832,359,69,86],"pil":[903,359,53,83],"barrel":[958,359,53,80],"door":[0,457,65,80],"shur":[67,457,70,72],"stat":[139,457,52,72],"w3":[193,457,96,72],"bomb":[291,457,52,71],"crate2":[345,457,67,71],"w2":[414,457,77,68],"thr":[493,457,120,67],"chest":[615,457,80,66],"key":[697,457,42,66],"alarm":[741,457,80,65],"gem":[823,457,72,60],"gko2":[897,457,120,57],"lz":[0,539,64,56],"tnt":[66,539,45,55],"lz0":[113,539,64,54],"gem1":[179,539,53,54],"brl2":[234,539,40,53],"lzm":[276,539,72,52],"gem2":[350,539,46,50],"gem3":[398,539,46,50],"gem4":[446,539,45,49],"fire":[493,539,63,47],"coin":[558,539,46,46],"plant":[606,539,72,44],"heart":[680,539,72,31]}}, ATS="/brand/cc_at_9c95e698.webp", IMG=new Image();
/* v27: purani tasveer phone me atki ho (galat size) to nayi mangao; tasveer aate hi naqsha dobara banao */
IMG.onload=function(){ if(IMG.naturalWidth&&(IMG.naturalWidth!==AT.w||IMG.naturalHeight!==AT.h)&&!IMG._r){ IMG._r=1; IMG.src=ATS+"?r="+Date.now(); return; } if(G) G.bg=null; }; IMG.src=ATS;
var EA={"w":1024,"h":1013,"f":{"police":[0,0,109,150],"police2":[111,0,108,150],"police3":[221,0,120,150],"swat":[343,0,93,150],"swat2":[438,0,109,150],"beret":[549,0,101,150],"gunman":[652,0,135,150],"brute":[789,0,111,150],"agent":[0,152,86,150],"nin1":[88,152,132,150],"nin2":[222,152,120,150],"nin4":[481,152,109,150],"nin5":[592,152,116,150],"nin7":[0,760,150,145],"dog":[304,760,150,145],"dog2":[695,608,150,146]}}, IM2=new Image(); IM2.onload=function(){ if(G) G.bg=null; }; IM2.src="/tn/a/en46.webp";
/* v37 (Asad ki nayi tasveer): upar se dikhne wale ninja / pahredaar / boss / saaman / 6 duniya ki zameen-deewar */
var NA={"w":2048,"h":838,"src":"/brand/ck2_fde42201.webp","f":{"ck_b1":[0,0,218,288],"ck_b2":[220,0,237,288],"ck_b3":[459,0,288,270],"ck_n_w1":[749,0,162,200],"ck_n_w2":[913,0,176,200],"ck_n_dash":[1091,0,172,200],"ck_n_hide":[1265,0,192,200],"ck_n_idle":[1459,0,200,192],"ck_n_slash":[1661,0,200,192],"ck_g1":[1863,0,147,192],"ck_g2":[0,290,126,192],"ck_g3":[128,290,174,192],"ck_g4":[304,290,76,192],"ck_g1a":[382,290,129,192],"ck_g2a":[513,290,115,192],"ck_g3a":[630,290,171,192],"ck_g4a":[803,290,124,192],"ck_t_ne_f":[929,290,192,192],"ck_t_ne_w":[1123,290,192,192],"ck_t_of_f":[1317,290,192,192],"ck_t_of_w":[1511,290,192,192],"ck_t_pr_f":[1705,290,192,192],"ck_t_pr_w":[0,484,192,192],"ck_t_sh_f":[194,484,192,192],"ck_t_sh_w":[388,484,192,192],"ck_t_te_f":[582,484,192,192],"ck_t_te_w":[776,484,192,192],"ck_t_wh_f":[970,484,192,192],"ck_t_wh_w":[1164,484,192,192],"ck_p_crate":[1358,484,154,160],"ck_p_barrels":[1514,484,158,160],"ck_p_bush":[1674,484,156,160],"ck_p_plant":[1832,484,156,160],"ck_p_desk":[0,678,151,160],"ck_p_locker":[153,678,94,160],"ck_p_car":[249,678,105,160],"ck_p_server":[356,678,121,160],"ck_p_xbarrel":[479,678,107,160],"ck_p_boxes":[588,678,152,160],"ck_p_sofa":[742,678,160,138],"ck_p_sand":[904,678,160,128]}}, NIM=new Image(); NIM.onload=function(){ if(G) G.bg=null; }; NIM.src=NA.src;
var HIDE={ck_p_bush:1,ck_p_plant:1,ck_p_boxes:1,ck_p_locker:1,ck_p_sofa:1,ck_p_barrels:1};
if(A.en) A.en({"📦 Godown":"📦 Warehouse","⛓️ Jail":"⛓️ Prison","🏛️ Purana Mahal":"🏛️ Old Palace","🏢 Office Tower":"🏢 Office Tower","🚢 Jahaaz":"🚢 Cargo Ship","🌃 Neon Shehar":"🌃 Neon City","Chhup gaye!":"Hidden!","Jhaadi / dabbe ke paas ruko = chhup jaoge":"Stand still next to a bush or boxes = you hide"});
function nok(){ return okI(NIM); }
/* (cx,cy) beech me; tasveer upar dekhti hai, isliye 'a' (chehre ki disha) + 90° ghumate hain; sabse lambi taraf = sz */
function nspr(c,n,cx,cy,sz,a,al,fil,sx,sy){ var f=NA.f[n]; if(!f||!nok()) return false; var k=sz/Math.max(f[2],f[3]), w=f[2]*k*(sx||1), h=f[3]*k*(sy||1);
  c.save(); c.translate(cx,cy); c.rotate((a||0)+Math.PI/2); if(al!=null) c.globalAlpha*=al; if(fil) c.filter=fil; c.drawImage(NIM,f[0],f[1],f[2],f[3],-w/2,-h/2,w,h); c.restore(); return true; }
function nfit(c,n,cx,cy,sz){ return nspr(c,n,cx,cy,sz,-Math.PI/2); }
function ndspr(n,size,fil){ var f=NA.f[n], s=el("span","pksp"); if(!f) return s; var k=size/Math.max(f[2],f[3]);
  s.style.cssText="display:inline-block;background-repeat:no-repeat;width:"+(f[2]*k).toFixed(1)+"px;height:"+(f[3]*k).toFixed(1)+"px;background-image:url("+NA.src+");background-size:"+(NA.w*k).toFixed(1)+"px "+(NA.h*k).toFixed(1)+"px;background-position:-"+(f[0]*k).toFixed(1)+"px -"+(f[1]*k).toFixed(1)+"px"+(fil?";filter:"+fil:""); return s; }
function skf(ch){ return ch.fil||(ch.sp==="r0"?"":"hue-rotate(160deg) saturate(1.3)"); }
function okI(im){ return im.complete&&im.naturalWidth>0; }
/* sprite: (cx, paon ki line by) par khada, oonchai h */
function spr(c,n,cx,by,h,flip,rot,al,fil){ var two=!AT.f[n], f=two?EA.f[n]:AT.f[n], im=two?IM2:IMG; if(!f||!okI(im)) return false; var w=h*f[2]/f[3];
  c.save(); c.translate(cx,by-h/2); if(rot) c.rotate(rot); if(flip) c.scale(-1,1); if(al!=null) c.globalAlpha*=al; if(fil) c.filter=fil;
  c.drawImage(im,f[0],f[1],f[2],f[3],-w/2,-h/2,w,h); c.restore(); return true; }
function tile(c,n,x,y,w,h){ var f=AT.f[n]; if(!f||!okI(IMG)) return false; c.drawImage(IMG,f[0],f[1],f[2],f[3],x,y,w,h); return true; }
function dspr(n,size,fil){ var two=!AT.f[n], f=two?EA.f[n]:AT.f[n], W=two?EA.w:AT.w, H=two?EA.h:AT.h, s=el("span","pksp"); if(!f) return s; var k=size/Math.max(f[2],f[3]);
  s.style.cssText="display:inline-block;background-repeat:no-repeat;width:"+(f[2]*k).toFixed(1)+"px;height:"+(f[3]*k).toFixed(1)+"px;background-image:url("+(two?"/tn/a/en46.webp":ATS)+");background-size:"+(W*k).toFixed(1)+"px "+(H*k).toFixed(1)+"px;background-position:-"+(f[0]*k).toFixed(1)+"px -"+(f[1]*k).toFixed(1)+"px"+(fil?";filter:"+fil:""); return s; }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; return s; }
function gems(){ return Math.max(0,parseInt(localStorage.getItem(GKEY)||"0",10)||0); }
function addGems(n){ try{ localStorage.setItem(GKEY,String(gems()+n)); }catch(e){} }
function chs(){ var s={}; try{ s=JSON.parse(localStorage.getItem(CKEY)||"{}")||{}; }catch(e){} if(!s.own||!s.own.length) s.own=[0]; if(s.own.indexOf(s.sel|0)<0) s.sel=0; s.sel=s.sel|0; return s; }
function body(){ return document.querySelector(".ccw .rmbody"); }

/* v44 (Asad ki 11Pictures): 😵 behosh pahredaar (CHK-03), 💥 effects (CHK-08), 📹 security jaal (CHK-09), 🥷 6 naye ninja (CHK-13) */
var C3={"w":1024,"h":958,"f":{"ko_dog":[0,0,129,180],"ko_police":[131,0,148,180],"ko_sleep":[281,0,122,180],"ko_soldier":[405,0,147,180],"nj_panda":[554,0,176,180],"nj_samurai":[732,0,136,180],"nj_shadow":[0,182,160,180],"nj_white":[162,182,155,180],"nj_yellow":[319,182,159,180],"nj_cyber":[480,182,180,166],"fx_block":[662,182,155,160],"fx_boom":[819,182,148,160],"fx_boom2":[0,364,160,160],"fx_coins":[162,364,145,160],"fx_fire":[309,364,154,160],"fx_ice":[465,364,142,160],"fx_spot":[609,364,160,159],"fx_smoke":[771,364,160,158],"fx_slash":[0,526,160,152],"fx_slash2":[162,526,160,151],"sc_alarm":[324,526,127,150],"sc_cam":[453,526,146,150],"sc_elec":[601,526,146,150],"sc_keypad":[749,526,137,150],"sc_spot":[888,526,112,150],"fx_smoke2":[0,680,160,147],"sc_door":[162,680,150,142],"fx_dash":[314,680,160,137],"fx_stars2":[476,680,160,133],"sc_btn":[638,680,150,133],"fx_stars":[790,680,160,131],"fx_dust":[0,829,160,129],"sc_laser":[162,829,150,114],"fx_laser":[314,829,160,57]}}; C3.src="/brand/ck3_at.webp?v=1"; var C3I=new Image(); C3I.src=C3.src;
function c3ok(){ return okI(C3I); }
function c3(c,n,cx,cy,sz,al,rot,flip){ var f=C3.f[n]; if(!f||!c3ok()) return false; var k=sz/Math.max(f[2],f[3]), w=f[2]*k, h=f[3]*k; c.save(); c.translate(cx,cy); if(rot) c.rotate(rot); if(flip) c.scale(-1,1); if(al!=null) c.globalAlpha*=al; c.drawImage(C3I,f[0],f[1],f[2],f[3],-w/2,-h/2,w,h); c.restore(); return true; }
function c3el(n,size){ var f=C3.f[n], s=el("span","pksp"); if(!f) return s; var k=size/Math.max(f[2],f[3]);
  s.style.cssText="display:inline-block;background-repeat:no-repeat;width:"+(f[2]*k).toFixed(1)+"px;height:"+(f[3]*k).toFixed(1)+"px;background-image:url("+C3.src+");background-size:"+(C3.w*k).toFixed(1)+"px "+(C3.h*k).toFixed(1)+"px;background-position:-"+(f[0]*k).toFixed(1)+"px -"+(f[1]*k).toFixed(1)+"px"; return s; }
function fx3(n,x,y,sz,l,rot){ if(!G) return; (G.fx3=G.fx3||[]).push({n:n,x:x,y:y,sz:sz||1.2,l:l||.45,t0:G.t||0,rot:rot||0}); if(G.fx3.length>24) G.fx3.shift(); }
if(A.en) A.en({"Barf Safed":"Snow White","Peela Toofan":"Yellow Storm","Cyber Ninja":"Cyber Ninja","Samurai Rani":"Samurai Queen","Kaali Chhaya":"Dark Shadow","Panda Ninja":"Panda Ninja","Pahredaar sabse der se dekhte + 130 jaan":"Guards notice very late + 130 HP","Tez + 2x heere":"Fast + 2x gems","EMP jaisa: camera der se dekhte":"Cameras notice late","Lambi talwar + 170 jaan":"Long sword + 170 HP","Dhuaan jaisi: sabse der se dikhti":"Smoke-like: seen last","260 jaan, bhaari vaar":"260 HP, heavy strike"});

/* ---------- ninja (heere se khulte hain) ---------- */
var CH=[
  {n:"Chhota Ninja",e:"Seedha-saadha, 100 jaan",sp:"r0",cost:0,spd:1,hp:100,kr:1,react:0,gm:1},
  {n:"Tez Ninja",e:"20% tez daudta",sp:"nin2",fil:"hue-rotate(200deg) saturate(1.4)",cost:150,spd:1.2,hp:100,kr:1,react:0,gm:1},
  {n:"Lohe ka Ninja",e:"160 jaan",sp:"nin4",fil:"hue-rotate(95deg) saturate(1.3)",cost:300,spd:.95,hp:160,kr:1,react:0,gm:1},
  {n:"Lambi Talwar",e:"Door se vaar",sp:"nin7",cost:500,spd:1,hp:110,kr:1.35,react:0,gm:1},
  {n:"Chhaya",e:"Pahredaar der se dekhte",sp:"nin5",fil:"grayscale(1) brightness(.75)",cost:800,spd:1.05,hp:100,kr:1,react:.18,gm:1},
  {n:"Sona Ninja",e:"50% zyada heere",sp:"nin1",fil:"sepia(1) saturate(3) hue-rotate(-12deg)",cost:1200,spd:1.1,hp:130,kr:1.1,react:.08,gm:1.5},
  {n:"Bijli",e:"Sabse tez, par 80 jaan",sp:"nin2",fil:"hue-rotate(40deg) saturate(2.2) brightness(1.15)",cost:1800,spd:1.4,hp:80,kr:1,react:.05,gm:1},
  {n:"Pehalwan",e:"240 jaan, dheema",sp:"nin4",fil:"sepia(.6) saturate(1.8) hue-rotate(-30deg)",cost:2500,spd:.85,hp:240,kr:1.2,react:0,gm:1},
  {n:"Barfani",e:"Pahredaar bahut der se dekhte",sp:"nin5",fil:"hue-rotate(170deg) saturate(1.6) brightness(1.2)",cost:3500,spd:1.05,hp:110,kr:1.05,react:.3,gm:1.1},
  {n:"Agni",e:"Lambi talwar + 150 jaan",sp:"nin7",fil:"hue-rotate(-40deg) saturate(2.6)",cost:5000,spd:1.1,hp:150,kr:1.4,react:.12,gm:1.2},
  /* v33.4: naye hero */
  {n:"Toofan",e:"Sabse tez + lambi talwar, 90 jaan",sp:"nin2",fil:"hue-rotate(260deg) saturate(2.4) brightness(1.1)",cost:7000,spd:1.5,hp:90,kr:1.3,react:.1,gm:1.2},
  {n:"Bhoot Ninja",e:"Pahredaar sabse der se dekhte",sp:"nin5",fil:"grayscale(1) brightness(1.6) opacity(.8)",cost:9000,spd:1.15,hp:100,kr:1.1,react:.42,gm:1.3},
  {n:"Raja Ninja",e:"2x heere + 180 jaan",sp:"nin1",fil:"sepia(1) saturate(4) hue-rotate(-25deg) brightness(1.15)",cost:12000,spd:1.15,hp:180,kr:1.25,react:.15,gm:2},
  {n:"Kaal",e:"Sab kuch: tez, 220 jaan, lambi talwar",sp:"nin7",fil:"invert(1) hue-rotate(180deg) saturate(2)",cost:20000,spd:1.3,hp:220,kr:1.5,react:.25,gm:1.6},
  /* v44: Asad ke 6 naye ninja (apni tasveer ke saath) */
  {n:"Barf Safed",e:"Pahredaar sabse der se dekhte + 130 jaan",por:"nj_white",sp:"nin5",fil:"grayscale(1) brightness(1.7)",cost:2200,spd:1.1,hp:130,kr:1.1,react:.35,gm:1.2},
  {n:"Peela Toofan",e:"Tez + 2x heere",por:"nj_yellow",sp:"nin2",fil:"sepia(1) saturate(4) hue-rotate(5deg) brightness(1.2)",cost:4200,spd:1.35,hp:110,kr:1.1,react:.1,gm:2},
  {n:"Cyber Ninja",e:"EMP jaisa: camera der se dekhte",por:"nj_cyber",sp:"nin7",fil:"hue-rotate(150deg) saturate(2.2)",cost:6500,spd:1.2,hp:140,kr:1.25,react:.3,gm:1.3},
  {n:"Samurai Rani",e:"Lambi talwar + 170 jaan",por:"nj_samurai",sp:"nin7",fil:"hue-rotate(-20deg) saturate(2.4)",cost:8500,spd:1.2,hp:170,kr:1.55,react:.15,gm:1.4},
  {n:"Kaali Chhaya",e:"Dhuaan jaisi: sabse der se dikhti",por:"nj_shadow",sp:"nin5",fil:"hue-rotate(230deg) saturate(2) brightness(.7)",cost:14000,spd:1.3,hp:120,kr:1.2,react:.55,gm:1.5},
  {n:"Panda Ninja",e:"260 jaan, bhaari vaar",por:"nj_panda",sp:"nin4",fil:"grayscale(1) contrast(1.4)",cost:18000,spd:.95,hp:260,kr:1.45,react:.2,gm:1.8}];

/* ---------- duniya ke rang (har 5 level par badlo) ---------- */
/* v37: 6 nayi duniya (Asad ki zameen/deewar tasveer) — har 3 level par badalti */
var TH=[
  {k:"godown",n:"📦 Godown",ft:"ck_t_wh_f",wt:"ck_t_wh_w",top:"#3f4652",line:"#151a22",cr:["ck_p_crate","ck_p_crate","ck_p_boxes"],pl:["ck_p_xbarrel","ck_p_sand"],dec:["ck_p_barrels","ck_p_boxes","ck_p_car","ck_p_xbarrel"],amb:"rgba(10,20,40,.32)",fl:["#b4ada0","#a39a88","#8e7a60"],fk:["con","tile","wood"],side:"#363c55",pane:"rgba(255,255,255,.08)",pil:"#4f556b",crate:"crate"},
  {k:"jail",n:"⛓️ Jail",ft:"ck_t_pr_f",wt:"ck_t_pr_w",top:"#3a3f4c",line:"#12151c",cr:["ck_p_crate","ck_p_sand"],pl:["ck_p_locker"],dec:["ck_p_locker","ck_p_plant","ck_p_sand","ck_p_boxes"],amb:"rgba(10,10,30,.35)",fl:["#c8c1b2","#b5ab96","#9a7a55"],fk:["con","con","wood"],side:"#2f5c3d",pane:"rgba(255,255,255,.09)",pil:"#5d5a50",crate:"crate2"},
  {k:"mahal",n:"🏛️ Purana Mahal",ft:"ck_t_te_f",wt:"ck_t_te_w",top:"#7a3b22",line:"#2a1208",cr:["ck_p_crate","ck_p_barrels"],pl:["ck_p_plant"],dec:["ck_p_bush","ck_p_plant","ck_p_barrels"],amb:"rgba(40,20,0,.25)",fl:["#dde6ec","#cbd8e1","#b9d9d1"],fk:["tile","con","tile"],side:"#25606c",pane:"rgba(255,255,255,.12)",pil:"#5b6b78",crate:"crate"},
  {k:"office",n:"🏢 Office Tower",ft:"ck_t_of_f",wt:"ck_t_of_w",top:"#3c5a78",line:"#122030",cr:["ck_p_desk","ck_p_boxes"],pl:["ck_p_server","ck_p_locker"],dec:["ck_p_sofa","ck_p_plant","ck_p_desk","ck_p_locker"],amb:"rgba(0,20,40,.22)",fl:["#bdb994","#aaa47d","#8e8a63"],fk:["con","grass","con"],side:"#38361d",pane:"rgba(255,255,255,.08)",pil:"#59573f",crate:"crate2"},
  {k:"jahaaz",n:"🚢 Jahaaz",ft:"ck_t_sh_f",wt:"ck_t_sh_w",top:"#4a5462",line:"#141a22",cr:["ck_p_crate","ck_p_barrels"],pl:["ck_p_xbarrel"],dec:["ck_p_barrels","ck_p_boxes","ck_p_crate"],amb:"rgba(0,20,50,.3)",fl:["#3d3558","#332b4b","#463a63"],fk:["tile","con","tile"],side:"#48228a",pane:"rgba(255,79,216,.14)",pil:"#2a2140",crate:"crate"},
  {k:"neon",n:"🌃 Neon Shehar",ft:"ck_t_ne_f",wt:"ck_t_ne_w",top:"#3a1d63",line:"#ff4fd8",cr:["ck_p_boxes","ck_p_server"],pl:["ck_p_server"],dec:["ck_p_car","ck_p_sofa","ck_p_plant","ck_p_bush"],amb:"rgba(30,0,60,.32)",fl:["#e3cba8","#d2b08a","#b98a5c"],fk:["tile","con","wood"],side:"#713025",pane:"rgba(255,255,255,.09)",pil:"#7c5a44",crate:"crate"}];

/* ---------- level ---------- */
/* v33.3 (Asad): "khatarnak banao" — zyada pahredaar, door tak dekhte, turant pakadte, tez daudte, goli zyada lagti; naye dushman jaldi aate hain */
function cfg(L){ var ng=Math.min(46,6+Math.floor(L*.85)), rc=Math.min(6,3+Math.floor(L/7)), rr=Math.min(8,Math.max(3,Math.ceil((ng/1.4+1)/rc)));
  return { ng:ng, rc:rc, rr:rr, R:Math.min(6.4,4.3+L*.06), fov:Math.min(1.65,1.28+L*.01), react:Math.max(.06,.2-L*.007), pspd:Math.min(2.6,1.75+L*.03), cspd:Math.min(3.65,3.05+L*.03),
    dmg:1.45+Math.min(1.3,L*.035), dog:L>=3, heavy:L>=4, swat:L>=6, laser:L>=7?Math.min(5,1+Math.floor((L-7)/4)):0, cam:L>=8?Math.min(4,1+Math.floor((L-8)/6)):0,
    bomb:L>=10?Math.min(3,1+Math.floor((L-10)/8)):0, brute:L>=12, boss:L%10===0, med:L>=8?1:0, chest:1 }; }
var WP={ pistol:{rate:.5,dmg:17,burst:1,spr:.06,pierce:0,spd:11}, rifle:{rate:.9,dmg:10,burst:3,spr:.1,pierce:0,spd:13}, heavy:{rate:1.1,dmg:26,burst:1,spr:.04,pierce:1,spd:9}, boss:{rate:.8,dmg:10,burst:4,spr:.18,pierce:0,spd:12} };
function hrng(L,s){ return A.rng(A.hash("cc26:"+L+":"+s)); }
function gen(L){ var C=cfg(L), RS=7, w=C.rc*RS+1, h=C.rr*RS+1, tr, M;
  for(tr=0;tr<60;tr++){ var R=hrng(L,tr), ri=function(n){ return Math.floor(R()*n); };
    M={w:w,h:h,t:new Uint8Array(w*h).fill(1),dec:{},doors:[],C:C,th:TH[Math.floor((L-1)/3)%TH.length],L:L,RS:RS,rk:[]};
    var rooms=[]; for(var j=0;j<C.rr;j++) for(var i=0;i<C.rc;i++){ rooms.push({i:i,j:j,x:i*RS+1,y:j*RS+1}); for(var y=0;y<RS-1;y++) for(var x=0;x<RS-1;x++) M.t[(j*RS+1+y)*w+i*RS+1+x]=0; }
    /* raste: pehle ped (sab jude), phir kuch extra */
    var seen={}, st=[0], ed=[]; seen[0]=1; var order=[0];
    while(order.length){ var k=order.length-1-ri(Math.min(2,order.length)), cur=order[k], ci=cur%C.rc, cj=(cur/C.rc)|0, nb=[];
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var ni=ci+d[0], nj=cj+d[1]; if(ni<0||nj<0||ni>=C.rc||nj>=C.rr) return; var n=nj*C.rc+ni; if(!seen[n]) nb.push(n); });
      if(!nb.length){ order.splice(k,1); continue; } var nx=nb[ri(nb.length)]; seen[nx]=1; ed.push([cur,nx]); order.push(nx); }
    for(var a=0;a<rooms.length;a++){ var ai=a%C.rc, aj=(a/C.rc)|0; if(ai+1<C.rc&&R()<.28) ed.push([a,a+1]); if(aj+1<C.rr&&R()<.22) ed.push([a,a+C.rc]); }
    ed.forEach(function(e){ var p=rooms[e[0]], q=rooms[e[1]], big=R()<.16;
      if(q.i!==p.i){ var wx=q.x-1, o=big?0:ri(RS-2), ln=big?RS-1:2; for(var y2=0;y2<ln;y2++){ M.t[(p.y+o+y2)*w+wx]=0; } M.doors.push({x:wx,y:p.y+o,v:1,n:ln}); }
      else { var wy=q.y-1, o2=big?0:ri(RS-2), ln2=big?RS-1:2; for(var x2=0;x2<ln2;x2++){ M.t[wy*w+p.x+o2+x2]=0; } M.doors.push({x:p.x+o2,y:wy,v:0,n:ln2}); } });
    /* shuru: neeche beech wala kamra */
    var sr=rooms[(C.rr-1)*C.rc+Math.floor((C.rc-1)/2)]; M.sx=sr.x+2.5; M.sy=sr.y+3.5; M.sroom=sr;
    var keep={}; M.doors.forEach(function(d){ for(var q2=-1;q2<=d.n;q2++){ var x3=d.x+(d.v?0:q2), y3=d.y+(d.v?q2:0); keep[y3*w+x3]=1; if(d.v){ keep[y3*w+x3-1]=1; keep[y3*w+x3+1]=1; } else { keep[(y3-1)*w+x3]=1; keep[(y3+1)*w+x3]=1; } } });
    keep[Math.floor(M.sy)*w+Math.floor(M.sx)]=1;
    /* v27: aad (cover) — dabbon ke dher, khambe, chhoti deewarein; har cheez rakhne ke baad check: raasta band to hata do */
    var flN=0; for(var c0=0;c0<w*h;c0++) if(!M.t[c0]) flN++;
    function conn(){ var D0=bfs(M,Math.floor(M.sx),Math.floor(M.sy)), r0=0; for(var c9=0;c9<w*h;c9++) if(!M.t[c9]&&D0[c9]>=0) r0++; return r0===flN; }
    var PAT=[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[1,1]]];
    rooms.forEach(function(r,ri0){ M.rk[ri0]=ri(3); var isS=r===sr, n=isS?2:4+ri(3);
      for(var q=0;q<n;q++){ var kind=ri(10), cells, tv=2;
        if(kind<5) cells=PAT[ri(5)]; else if(kind<7){ cells=[[0,0]]; tv=4; } else if(kind<8){ cells=[[0,0],[2,0]]; tv=4; } else { cells=PAT[5+ri(2)]; tv=1; }
        var cx=r.x+ri(RS-1), cy=r.y+ri(RS-1), put=[], bad=false;
        cells.forEach(function(cc){ var x4=cx+cc[0], y4=cy+cc[1]; if(x4<r.x||y4<r.y||x4>=r.x+RS-1||y4>=r.y+RS-1){ bad=true; return; } var id=y4*w+x4; if(keep[id]||M.t[id]) bad=true; else put.push(id); });
        if(bad||!put.length) continue; put.forEach(function(id){ M.t[id]=tv; }); flN-=put.length;
        if(!conn()){ put.forEach(function(id){ M.t[id]=0; }); flN+=put.length; } }
      /* saaman (decor) kam: kamre ke kone me, kabhi-kabhi */
      for(var dq=0;dq<2;dq++) if(!isS&&R()<.62){ var cn=[[r.x,r.y],[r.x+RS-2,r.y],[r.x,r.y+RS-2],[r.x+RS-2,r.y+RS-2]][ri(4)], idd=cn[1]*w+cn[0];
        if(!keep[idd]&&!M.t[idd]){ M.t[idd]=3; M.dec[idd]=M.th.dec[ri(M.th.dec.length)]; flN--; if(!conn()){ M.t[idd]=0; delete M.dec[idd]; flN++; } } } });
    /* sab khaali jagah judi honi chahiye */
    var D=bfs(M,Math.floor(M.sx),Math.floor(M.sy)), fl=0, rc=0; for(var c=0;c<w*h;c++){ if(!M.t[c]){ fl++; if(D[c]>=0) rc++; } }
    if(rc!==fl){ for(var c1=0;c1<w*h;c1++) if(!M.t[c1]&&D[c1]<0){ /* band jagah: dabba hata do */ } if(tr<50) continue; }
    M.D=D; break; }
  /* pahredaar */
  var R2=hrng(L,"g"+tr), r2=function(n){ return Math.floor(R2()*n); }, gs=[], free=[], sroom=M.sroom;
  for(var c2=0;c2<w*h;c2++){ var x5=c2%w, y5=(c2/w)|0; if(M.t[c2]||M.D[c2]<0) continue; if(x5>=sroom.x-1&&x5<=sroom.x+RS-1&&y5>=sroom.y-2&&y5<=sroom.y+RS-1) continue; free.push(c2); }
  function farFrom(c3){ for(var i3=0;i3<gs.length;i3++){ var g=gs[i3]; if(Math.abs(g.x-(c3%w+.5))+Math.abs(g.y-((c3/w|0)+.5))<3) return false; } return true; }
  var nG=C.ng, tries=0;
  while(gs.length<nG&&tries++<3000&&free.length){ var cc=free[r2(free.length)]; if(!farFrom(cc)) continue;
    var gx=cc%w+.5, gy=(cc/w|0)+.5, rr=R2(), ty="rot";
    if(rr<.45) ty="pat"; else if(C.dog&&rr<.58) ty="dog"; else if(C.heavy&&rr<.7) ty="heavy"; else if(C.swat&&rr<.8) ty="swat"; else if(C.brute&&rr<.86) ty="brute";
    /* v33.4: naye dushman — 🏃 Dhaavak (L5, bahut tez peechha) · 🎯 Nishanebaaz (L9, door tak dekhta, ek jagah ghoomta, bhaari goli) */
    if(L>=5&&ty==="pat"&&R2()<.28) ty="run"; else if(L>=9&&ty==="rot"&&R2()<.45) ty="snp";
    var g2={x:gx,y:gy,ty:ty,a:r2(4)*Math.PI/2,route:null};
    if(ty==="pat"||ty==="dog"||ty==="brute"||ty==="run"){ var pts=[[gx,gy]]; for(var p=0;p<2+r2(2);p++){ var c4=free[r2(free.length)], px=c4%w+.5, py=(c4/w|0)+.5; if(Math.abs(px-gx)+Math.abs(py-gy)<9) pts.push([px,py]); } if(pts.length<2) g2.ty=ty==="dog"?"dog":"rot"; else g2.route=pts; }
    gs.push(g2); }
  if(C.boss){ var bc=free[0], bd=-1; free.forEach(function(c5){ if(M.D[c5]>bd){ bd=M.D[c5]; bc=c5; } }); gs.push({x:bc%w+.5,y:(bc/w|0)+.5,ty:"boss",a:Math.PI/2}); }
  /* camera */
  var cams=[]; for(var k2=0;k2<C.cam;k2++){ for(var q3=0;q3<60;q3++){ var c6=free[r2(free.length)]; var x6=c6%w, y6=(c6/w)|0; if(M.t[(y6-1)*w+x6]===1){ cams.push({x:x6+.5,y:y6+.15,a:Math.PI/2,sw:.9,ph:R2()*6,cam:1}); break; } } }
  /* laser darwaze par */
  var lz=[], ds=M.doors.slice(); for(var k3=0;k3<C.laser&&ds.length;k3++){ var d=ds.splice(r2(ds.length),1)[0]; if(d.n>2) continue; var inS=d.x>=sroom.x-1&&d.x<=sroom.x+RS&&d.y>=sroom.y-1&&d.y<=sroom.y+RS; if(inS) continue;
    lz.push(d.v?{x1:d.x+.5,y1:d.y,x2:d.x+.5,y2:d.y+d.n,ph:R2()*3,on:1.6,off:1.6}:{x1:d.x,y1:d.y+.5,x2:d.x+d.n,y2:d.y+.5,ph:R2()*3,on:1.6,off:1.6}); }
  /* cheezein: bomb, dawa, khazana */
  var items=[]; function put(k,n){ for(var i4=0;i4<n;i4++){ for(var q4=0;q4<40;q4++){ var c7=free[r2(free.length)]; var ok=true; items.forEach(function(it){ if(Math.abs(it.x-(c7%w+.5))+Math.abs(it.y-((c7/w|0)+.5))<2) ok=false; }); if(ok){ items.push({k:k,x:c7%w+.5,y:(c7/w|0)+.5}); break; } } } }
  put("bomb",C.bomb); put("heart",C.med); put("chest",C.chest);
  /* v33.1: level 3 se gadget — 🌫 dhuaan, 🥷 nakli ninja, ⚡ EMP, 🍌 kela, 🪝 rassi-kaanta, 🟣 gayab chadar */
  var GD=["smoke","decoy","emp","banana","grapple","cloak"], ng=L>=3?Math.min(3,1+Math.floor(L/7)):0, b4=items.length; put("gad",ng); for(var gi=b4;gi<items.length;gi++) items[gi].g=GD[(L+gi*5)%GD.length];
  M.gs=gs; M.cams=cams; M.lz=lz; M.items=items; M.seed=tr; return M; }
function bfs(M,sx,sy){ var w=M.w, D=new Int16Array(w*M.h).fill(-1), q=[sy*w+sx]; if(M.t[q[0]]) return D; D[q[0]]=0;
  for(var i=0;i<q.length;i++){ var c=q[i], x=c%w, y=(c/w)|0; for(var d=0;d<4;d++){ var nx=x+[0,1,0,-1][d], ny=y+[-1,0,1,0][d]; if(nx<0||ny<0||nx>=w||ny>=M.h) continue; var n=ny*w+nx; if(D[n]>=0||M.t[n]) continue; D[n]=D[c]+1; q.push(n); } } return D; }

/* ---------- raasta (A*, 8 disha) ---------- */
function solid(M,x,y){ x=Math.floor(x); y=Math.floor(y); if(x<0||y<0||x>=M.w||y>=M.h) return true; return M.t[y*M.w+x]!==0; }
function astar(M,ax,ay,bx,by){ var w=M.w, h=M.h, s=Math.floor(ay)*w+Math.floor(ax), e=Math.floor(by)*w+Math.floor(bx); if(M.t[e]) return null; if(s===e) return [[bx,by]];
  var gS=new Float32Array(w*h).fill(1e9), from=new Int32Array(w*h).fill(-1), cl=new Uint8Array(w*h), heap=[], ex=e%w, ey=(e/w)|0;
  function hu(c){ var dx=Math.abs(c%w-ex), dy=Math.abs(((c/w)|0)-ey); return Math.max(dx,dy)+.414*Math.min(dx,dy); }
  function push(c,f){ heap.push([f,c]); var i=heap.length-1; while(i>0){ var p=(i-1)>>1; if(heap[p][0]<=heap[i][0]) break; var tmp=heap[p]; heap[p]=heap[i]; heap[i]=tmp; i=p; } }
  function pop(){ var top=heap[0], last=heap.pop(); if(heap.length){ heap[0]=last; var i=0; for(;;){ var l=2*i+1, r=l+1, m=i; if(l<heap.length&&heap[l][0]<heap[m][0]) m=l; if(r<heap.length&&heap[r][0]<heap[m][0]) m=r; if(m===i) break; var tmp=heap[m]; heap[m]=heap[i]; heap[i]=tmp; i=m; } } return top; }
  gS[s]=0; push(s,hu(s)); var n=0;
  while(heap.length&&n++<5000){ var c=pop()[1]; if(cl[c]) continue; cl[c]=1; if(c===e) break; var x=c%w, y=(c/w)|0;
    for(var dy=-1;dy<=1;dy++) for(var dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; var nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=w||ny>=h) continue; var nn=ny*w+nx; if(M.t[nn]||cl[nn]) continue;
      if(dx&&dy&&(M.t[y*w+nx]||M.t[ny*w+x])) continue; var ng=gS[c]+(dx&&dy?1.414:1); if(ng<gS[nn]){ gS[nn]=ng; from[nn]=c; push(nn,ng+hu(nn)); } } }
  if(from[e]<0) return null; var out=[[bx,by]], k=from[e]; while(k>=0&&k!==s){ out.unshift([k%w+.5,((k/w)|0)+.5]); k=from[k]; } return out; }
/* seedhi line chal sakte? (sharir ki chaudai ke saath) */
function walk(M,ax,ay,bx,by,r){ r=r||.28; var d=Math.hypot(bx-ax,by-ay), n=Math.max(1,Math.ceil(d/.12)); for(var i=0;i<=n;i++){ var u=i/n, x=ax+(bx-ax)*u, y=ay+(by-ay)*u;
  if(solid(M,x-r,y-r)||solid(M,x+r,y-r)||solid(M,x-r,y+r)||solid(M,x+r,y+r)) return false; } return true; }
/* nazar: deewar/dabba/saaman roshni rokte hain */
function los(M,ax,ay,bx,by){ var d=Math.hypot(bx-ax,by-ay), n=Math.max(1,Math.ceil(d/.18)); for(var i=1;i<n;i++){ var u=i/n; if(solid(M,ax+(bx-ax)*u,ay+(by-ay)*u)) return false; } return true; }
function ray(M,x,y,a,R){ var dx=Math.cos(a), dy=Math.sin(a), s=.12; for(var d=s;d<R;d+=s){ if(solid(M,x+dx*d,y+dy*d)) return d; } return R; }
function adiff(a,b){ var d=(a-b)%(Math.PI*2); if(d>Math.PI) d-=Math.PI*2; if(d<-Math.PI) d+=Math.PI*2; return d; }
function smooth(M,x,y,p){ while(p.length>1&&walk(M,x,y,p[1][0],p[1][1])) p.shift(); return p; }

/* ---------- menu ---------- */
function menu(){
  stop(); var b=body(); if(!b){ A.screen("ccw"); b=body(); } b.textContent="";
  b.appendChild(A.head(t("Chupke Chupke"),function(){ A.hub(); },el("span","rminfo","💎 "+gems()),["cc_ic2","🥷"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load(), cs=chs();
  var hero=el("div","pkhero"); hero.appendChild(A.img("/brand/cc_ban3.webp?v=1","","🥷🔦")); sc.appendChild(hero);
  var lv=el("div","shlv"); lv.appendChild(el("small",null,t("Agla level"))); lv.appendChild(el("b",null,String(st.lv))); lv.appendChild(el("small",null,"🏆 "+st.wins+" · 💎 "+gems())); sc.appendChild(lv);
  sc.appendChild(B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold djplay gmbig",function(){ play(st.lv); }));
  if(st.lv>2){ var row=el("div","cclvs"); [Math.max(1,st.lv-2),Math.max(1,st.lv-1)].forEach(function(l,i,a){ if(i&&l===a[0]) return; row.appendChild(B("↺ L"+l,"",function(){ play(l); })); }); sc.appendChild(row); }
  sc.appendChild(el("p","rmhow","🌿 "+t("Jhaadi / dabbe ke paas ruko = chhup jaoge"))); sc.appendChild(el("p","rmhow",t("Kahin bhi tap karo — ninja wahan daudega. Pahredaar ki torch ki roshni me aaye to wo goli chalayega. Roshni ke bahar se pahredaar tak pahunch jao = chaku se khatam. Sab khatam = jeet!")));
  var hw=el("div","pkhow"); [["police","Torch wala",1],["gf","Ghoomne wala",1],["dog","Kutta: paas aao to soongh leta (L3)",3],["gunman","Bhaari goli: dabba tod deti (L4)",4],["police3","Dhaavak: bahut tez peechha (L5)",5],["swat","Dhaal: sirf peeche se (L6)",6],["lz","Laser darwaza (L7)",7],["alarm","Camera: alarm bajata (L8)",8],["beret","Nishanebaaz: bahut door tak dekhta (L9)",9],["bomb","Bomb rakho (L10)",10],["brute","Pehelwan (L12)",12],["agent","Boss: 3 vaar (L10, 20…)",10]].forEach(function(x){
    var lk=st.lv<x[2], d=el("div",lk?"lk":null), nm2={police:["ck_g1"],gf:["ck_g1","hue-rotate(30deg)"],dog:["ck_g4"],gunman:["ck_b1"],police3:["ck_g2","hue-rotate(-60deg) saturate(1.3)"],swat:["ck_g3"],beret:["ck_g2","hue-rotate(75deg) saturate(1.2)"],brute:["ck_g3","saturate(1.6) hue-rotate(-25deg)"],agent:["ck_b2"]}[x[0]]; d.appendChild(nm2?ndspr(nm2[0],40,nm2[1]):dspr(x[0],40)); d.appendChild(el("small",null,lk?"🔒 L"+x[2]:t(x[1]))); hw.appendChild(d); }); sc.appendChild(hw);
  /* ninja dukaan */
  sc.appendChild(el("h4","cch",t("Apna ninja chuno")+" · 💎 "+gems()));
  var grid=el("div","ccshop"); CH.forEach(function(ch,i){ var own=cs.own.indexOf(i)>=0, sel=cs.sel===i, card=el("button","ccchar"+(sel?" on":"")+(own?"":" lk")); card.type="button";
      card.appendChild(ch.por&&C3.f[ch.por]?c3el(ch.por,62):ndspr("ck_n_idle",58,skf(ch))); card.appendChild(el("b",null,t(ch.n))); card.appendChild(el("small",null,t(ch.e)));
      card.appendChild(el("i",null,sel?"✅ "+t("Chuna hua"):own?t("Chuno"):"💎 "+ch.cost));
      card.addEventListener("click",function(){ var c2=chs();
        if(c2.own.indexOf(i)>=0){ c2.sel=i; localStorage.setItem(CKEY,JSON.stringify(c2)); A.sfx&&A.sfx("tap"); menu(); return; }
        if(gems()<ch.cost){ A.toast("💎 "+t("Heere kam hain")+": "+gems()+" / "+ch.cost+" — "+t("pahredaar hatao, heere kamao")); A.sfx&&A.sfx("error"); return; }
        addGems(-ch.cost); c2.own.push(i); c2.sel=i; localStorage.setItem(CKEY,JSON.stringify(c2)); A.sfx&&A.sfx("levelup"); A.confetti&&A.confetti(); A.toast("🥷 "+t(ch.n)+" "+t("khul gaya!")); menu(); });
      grid.appendChild(card); }); sc.appendChild(grid);
  sc.appendChild(el("p","rmfoot",t("Kuch muft nahi: har pahredaar se 💎 heere milte hain. Ninja par ungli rakh kar kheencho to jidhar ungli, udhar chalega; ya kahin bhi tap karo. Ek saath 2-3 ko maaro to DOUBLE/TRIPLE bonus. Har 3 level par nayi jagah, har 10 par Boss.")));
}

/* ---------- khel ---------- */
function play(L){
  var b=body(); if(!b){ A.screen("ccw"); b=body(); } stop(); b.textContent="";
  var st=load(); L=L||st.lv; var M=gen(L), C=M.C, ch=CH[chs().sel]||CH[0];
  function mkG(g){ var tp=g.ty, wp=tp==="heavy"||tp==="snp"?"heavy":(tp==="swat"||tp==="pat"&&g.x%2<1)?"rifle":tp==="boss"?"boss":"pistol";
    var sk=tp==="dog"?(g.x%2<1?"dog":"dog2"):tp==="heavy"?"gunman":tp==="swat"?"swat":tp==="brute"?"brute":tp==="boss"?"agent":tp==="snp"?"beret":tp==="run"?"police3":tp==="rot"?(g.y%2<1?"gf":"beret"):(["police","police2","p_w1","swat2"][Math.floor(g.x*3+g.y)%4]);
    return {x:g.x,y:g.y,a:g.a,a0:g.a,hx:g.x,hy:g.y,ty:tp,sk:sk,wp:WP[wp],route:g.route,ri:0,st:"idle",wait:.5+Math.random(),path:null,pt:0,seeT:0,fireT:.3,bn:0,
      hp:tp==="boss"?3:1,dead:0,dt:0,mk:"",mkT:0,lx:0,ly:0,look:0,lt:0,inv:0,spd:tp==="dog"?C.pspd*1.5:tp==="run"?C.pspd*1.45:C.pspd,R:tp==="dog"?C.R*.75:tp==="boss"?C.R+1:tp==="snp"?C.R*1.7:C.R,fov:tp==="dog"?C.fov*.8:tp==="snp"?.5:C.fov,ani:Math.random()*9}; }
  G={L:L,M:M,C:C,ch:ch,gs:M.gs.map(mkG),cams:M.cams.map(function(c){ return {x:c.x,y:c.y,a:c.a,ph:c.ph,seeT:0,cd:0}; }),items:M.items.map(function(i){ return {k:i.k,x:i.x,y:i.y,got:0,g:i.g}; }),
    P:{x:M.sx,y:M.sy,hp:ch.hp,max:ch.hp,path:null,face:1,run:0,ani:0,atk:0,hurt:0,dead:0},bul:[],fx:[],txt:[],gem:[],bombs:[],spl:[],nb:0,gemN:0,kills:0,combo:0,lastK:-9,t:0,slow:0,
    live:true,raf:0,last:performance.now(),pause:false,care:false,done:false,shake:0,flash:0,msg:"",msgT:0,tap:null,dmgT:0,alarm:0};
  A.G={stop:stop,get care(){ return G&&G.care; },set care(v){ if(G) G.care=v; },get pause(){ return G&&G.pause; },set pause(v){ if(G) G.pause=v; }};
  b.appendChild(A.head(t("Chupke Chupke"),function(){ menu(); },el("span","rminfo",t("Level")+" "+L),["cc_ic2","🥷"]));
  var top=el("div","cctop"); var hb=el("div","cchp"); G.hpb=el("i"); hb.appendChild(G.hpb); G.hpt=el("span","cchpt",""); hb.appendChild(G.hpt); top.appendChild(hb);
  G.gl=el("b","ccg",""); G.gml=el("b","ccgm",""); top.appendChild(G.gl); top.appendChild(G.gml); b.appendChild(top);
  var wrap=el("div","rmcw ccwrap"), cv=document.createElement("canvas"); cv.className="cccv"; wrap.appendChild(cv); b.appendChild(wrap); G.wrap=wrap;
  var bt=el("div","rmbtns "+(C.bomb?"b4":"b3"));
  bt.appendChild(B("⏸ "+t("Ruko"),"",function(b0){ if(!G||G.done) return; G.pause=!G.pause; if(b0) b0.textContent=G.pause?"▶ "+t("Chalu"):"⏸ "+t("Ruko"); }));   /* v105: Ruko button crash (this = undefined) theek */
  if(C.bomb){ G.bb=B("💣 "+t("Rakho")+" ×0","",function(){ dropBomb(); }); bt.appendChild(G.bb); }
  bt.appendChild(B("↺",'',function(){ play(L); })); bt.appendChild(B("🏠",'',function(){ menu(); })); b.appendChild(bt);
  G.cv=cv; G.c=cv.getContext("2d"); size(); bind(cv); hud(); loop();
  say(C.boss?"👔 "+t("Boss aaya! 3 baar vaar karna padega"):L===1?"👆 "+t("Pahredaar ke peeche tap karo"):t(M.th.n));
}
function say(s){ if(G){ G.msg=s; G.msgT=2.4; } }
function size(){ if(!G||!G.cv) return; var w=G.cv.parentNode, W=Math.max(260,w.clientWidth||340), H=Math.max(320,(w.clientHeight||520)-2);
  G.W=W; G.H=H; G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1)); G.S=Math.max(34,Math.min(72,W/7.4));
  G.cv.style.width=W+"px"; G.cv.style.height=H+"px"; G.cv.width=Math.round(W*G.dpr); G.cv.height=Math.round(H*G.dpr); G.bg=null; G.mm=null; G.cx=null; }
function hud(){ if(!G) return; var P=G.P, left=G.gs.filter(function(g){ return !g.dead; }).length; G.hpb.style.width=Math.max(0,100*P.hp/P.max)+"%"; G.hpb.className=P.hp<P.max*.35?"lo":"";
  G.hpt.textContent="❤️ "+Math.max(0,Math.ceil(P.hp)); G.gl.textContent="🎯 "+left+"/"+G.gs.length; G.gml.textContent="💎 "+G.gemN; if(G.bb) G.bb.textContent="💣 "+t("Rakho")+" ×"+G.nb; }
function bind(cv){ function wpos(e){ var r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/G.S+G.cx,(e.clientY-r.top)/G.S+G.cy]; }
  cv.addEventListener("pointerdown",function(e){ if(!G||G.done||G.pause) return; e.preventDefault(); var w=wpos(e), P=G.P;
    /* 🥷 ninja par ungli rakh kar kheencho = jidhar ungli, udhar chalega */
    if(!P.dead&&Math.hypot(P.x-w[0],P.y-.4-w[1])<1.4){ G.drag={id:e.pointerId,t:0}; try{ cv.setPointerCapture(e.pointerId); }catch(_){} A.haptic&&A.haptic("light"); return; }
    tapAt(w[0],w[1]); });
  cv.addEventListener("pointermove",function(e){ if(!G||!G.drag||G.drag.id!==e.pointerId||G.done||G.pause) return; var now=Date.now(); if(now-G.drag.t<90) return; G.drag.t=now; var w=wpos(e), M=G.M, P=G.P; if(P.dead) return;
    if(solid(M,w[0],w[1])) return; var p=astar(M,P.x,P.y,w[0],w[1]); if(p){ P.path=smooth(M,P.x,P.y,p); P.tg=null; G.tap={x:w[0],y:w[1],t:.3}; } });
  ["pointerup","pointercancel"].forEach(function(k){ cv.addEventListener(k,function(e){ if(G&&G.drag&&G.drag.id===e.pointerId) G.drag=null; }); }); }
function tapAt(wx,wy){ var M=G.M, P=G.P; if(P.dead) return;
  /* pahredaar par tap = uske paas jao */
  var tg=null, bd=.9; G.gs.forEach(function(g){ if(g.dead) return; var d=Math.hypot(g.x-wx,g.y-wy+.3); if(d<bd){ bd=d; tg=g; } });
  if(tg){ wx=tg.x; wy=tg.y; }
  if(solid(M,wx,wy)){ /* sabse paas khaali khaana */ var best=null, bdd=9; for(var dy=-1;dy<=1;dy++) for(var dx=-1;dx<=1;dx++){ var x=Math.floor(wx)+dx+.5, y=Math.floor(wy)+dy+.5; if(solid(M,x,y)) continue; var d2=Math.hypot(x-wx,y-wy); if(d2<bdd){ bdd=d2; best=[x,y]; } } if(!best){ A.haptic&&A.haptic("light"); return; } wx=best[0]; wy=best[1]; }
  var p=astar(M,P.x,P.y,wx,wy); if(!p){ A.toast(t("Waha tak raasta nahi")); return; } P.path=smooth(M,P.x,P.y,p); P.tg=tg; G.tap={x:wx,y:wy,t:.6}; }
/* v38.2: laptop / desktop — Arrow / W A S D = chalo (dabaye rakho), Space = sabse paas pahredaar par vaar, B = bomb */
var KH={}, KT=0;
function kmove(){ if(!G||G.done||G.P.dead){ KH={}; clearInterval(KT); KT=0; return; } var dx=0,dy=0,k; for(k in KH){ dx+=KH[k][0]; dy+=KH[k][1]; }
  if(!dx&&!dy){ clearInterval(KT); KT=0; return; } var P=G.P, sx=Math.sign(dx), sy=Math.sign(dy), tx=P.x+sx, ty=P.y+sy;
  if(solid(G.M,tx,ty)){ if(sx&&!solid(G.M,P.x+sx,P.y)) ty=P.y; else if(sy&&!solid(G.M,P.x,P.y+sy)) tx=P.x; else return; }
  var p=astar(G.M,P.x,P.y,tx,ty); if(p){ P.path=smooth(G.M,P.x,P.y,p); P.tg=null; } }
document.addEventListener("keydown",function(e){ if(!G||G.done||!document.querySelector("body>.rmw.ccw")||document.querySelector(".sheet")) return;
  if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  var v={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code];
  if(v){ e.preventDefault(); KH[e.code]=v; kmove(); if(!KT) KT=setInterval(kmove,120); return; }
  if(e.code==="Space"||e.code==="Enter"){ e.preventDefault(); var P=G.P, best=null, bd=2.6; G.gs.forEach(function(g){ if(g.dead) return; var d=Math.hypot(g.x-P.x,g.y-P.y); if(d<bd){ bd=d; best=g; } }); if(best) tapAt(best.x,best.y); return; }
  if(e.code==="KeyB"){ e.preventDefault(); dropBomb(); } });
document.addEventListener("keyup",function(e){ if(KH[e.code]){ delete KH[e.code]; if(!Object.keys(KH).length){ clearInterval(KT); KT=0; } } });
function dropBomb(){ if(!G||G.done||G.P.dead) return; if(G.nb<=0){ A.toast(t("Bomb nahi hai — naqshe par 💣 uthao")); return; } G.nb--; G.bombs.push({x:G.P.x,y:G.P.y,t:0,arm:.8}); A.sfx&&A.sfx("place"); hud(); say("💣 "+t("Bomb rakh diya — pahredaar ko yahan lao")); }

/* ---------- update ---------- */
function react(){ return G.C.react+G.ch.react; }
function sees(g,P){ if(P.dead) return false; if(G.cloakT>0) return false; if(G.hidT>.45&&g.st!=="alert"&&Math.hypot(P.x-g.x,P.y-g.y)>1.15) return false; if(G.empT>0&&g.ty==="cam") return false; var dx=P.x-g.x, dy=P.y-g.y, d=Math.hypot(dx,dy); var R=g.R*(g.st==="alert"?1.25:1);
  if(g.ty==="dog"&&d<1.4) return los(G.M,g.x,g.y,P.x,P.y);
  if(d>R) return false; if(Math.abs(adiff(Math.atan2(dy,dx),g.a))>g.fov/2) return false; return los(G.M,g.x,g.y,P.x,P.y); }
function turnTo(o,a,sp,dt){ var d=adiff(a,o.a), m=sp*dt; o.a+=Math.abs(d)<m?d:(d>0?m:-m); }
function moveAlong(o,sp,dt){ var p=o.path; if(!p||!p.length) return true; var tx=p[0][0], ty=p[0][1], dx=tx-o.x, dy=ty-o.y, d=Math.hypot(dx,dy), m=sp*dt;
  if(d<=m){ o.x=tx; o.y=ty; p.shift(); if(!p.length){ o.path=null; return true; } return false; } o.x+=dx/d*m; o.y+=dy/d*m; o.mv=Math.atan2(dy,dx); return false; }
function alertG(g,x,y,how){ if(g.dead||g.ty==="cam") return; g.lx=x; g.ly=y; if(how==="see"){ g.st="alert"; g.mk="!"; g.mkT=1; } else if(g.st!=="alert"){ g.st="search"; g.mk="?"; g.mkT=1.2; g.path=null; g.pt=0; } }
function noise(x,y,r,how,except){ G.gs.forEach(function(g){ if(g===except||g.dead) return; var d=Math.hypot(g.x-x,g.y-y); if(d<r&&(d<r*.55||los(G.M,g.x,g.y,x,y))) alertG(g,x,y,how); }); }
var GDI={};
function gdImg(n){ if(!GDI[n]){ GDI[n]=new Image(); GDI[n].src="/brand/s32gd"+n+".webp?v=1"; } return GDI[n]; }
function gadget(it){ var P=G.P, M=G.M; A.sfx&&A.sfx("power");
  if(it.g==="cloak"){ G.cloakT=6; pop(it.x,it.y,"🟣 "+t("Gayab!"),"#c79bff"); }
  else if(it.g==="smoke"){ G.cloakT=Math.max(G.cloakT||0,3.5); G.smoke={x:P.x,y:P.y,t:3.5}; G.gs.forEach(function(g){ if(!g.dead&&g.st==="alert"){ g.st="search"; g.mk="?"; g.mkT=1.2; g.path=null; } }); pop(it.x,it.y,"🌫 "+t("Dhuaan!"),"#ddd"); }
  else if(it.g==="emp"){ G.empT=10; M.lz.forEach(function(z){ z.offT=10; }); pop(it.x,it.y,"⚡ EMP","#7fe3ff"); }
  else if(it.g==="decoy"){ var a=Math.random()*6.28, x=P.x+Math.cos(a)*6, y=P.y+Math.sin(a)*6; noise(x,y,10,"hear"); G.decoy={x:x,y:y,t:4}; pop(it.x,it.y,"🥷 "+t("Nakli ninja!"),"#ffd166"); }
  else if(it.g==="banana"){ G.gs.forEach(function(g){ if(!g.dead&&Math.hypot(g.x-P.x,g.y-P.y)<5){ g.slipT=3; g.mk="💫"; g.mkT=3; } }); pop(it.x,it.y,"🍌 "+t("Phisle!"),"#ffe14a"); }
  else if(it.g==="grapple"){ G.fastT=7; pop(it.x,it.y,"🪝 "+t("Tez!"),"#ffb36b"); } }
function upd(dt){ var M=G.M, C=G.C, P=G.P; G.t+=dt;
  ["cloakT","empT","fastT"].forEach(function(k){ if(G[k]>0) G[k]-=dt; });
  var hok=false; if(!P.run&&!P.dead&&!(P.atk>0)){ var hx=Math.floor(P.x), hy=Math.floor(P.y); for(var yy=hy-1;yy<=hy+1&&!hok;yy++) for(var xx=hx-1;xx<=hx+1;xx++){ if(xx<0||yy<0||xx>=M.w||yy>=M.h) continue; var hid=yy*M.w+xx; if(M.t[hid]===3&&HIDE[M.dec[hid]]&&Math.hypot(xx+.5-P.x,yy+.5-P.y)<1.3){ hok=true; break; } } }
  G.hidT=hok?(G.hidT||0)+dt:0; if(hok&&G.hidT>.45&&G.hidT-dt<=.45){ pop(P.x,P.y-1,"🌿 "+t("Chhup gaye!"),"#9fffb0"); if(!G.hidSaid){ G.hidSaid=1; A.haptic&&A.haptic("light"); } } if(G.smoke){ G.smoke.t-=dt; if(G.smoke.t<=0) G.smoke=null; } if(G.decoy){ G.decoy.t-=dt; if(G.decoy.t<=0) G.decoy=null; }
  ["shake","flash","msgT","dmgT"].forEach(function(k){ if(G[k]>0) G[k]-=dt; }); if(G.tap){ G.tap.t-=dt; if(G.tap.t<=0) G.tap=null; } if(G.alarm>0) G.alarm-=dt;
  /* ninja */
  if(!P.dead){ var sp=3.4*G.ch.spd*(G.fastT>0?1.5:1); if(P.atk>0) P.atk-=dt; if(P.hurt>0) P.hurt-=dt;
    if(P.path){ var ox=P.x, oy0=P.y; moveAlong(P,sp,dt); if(Math.abs(P.x-ox)>.001) P.face=P.x>ox?1:-1; if(Math.hypot(P.x-ox,P.y-oy0)>.0005) P.ta=Math.atan2(P.y-oy0,P.x-ox); P.run=1; P.ani+=dt*12; if(P.path) smooth(M,P.x,P.y,P.path);
      /* v46: daudte waqt pairon se halki dhool */
      P.dust=(P.dust||0)-dt; if(P.dust<=0&&G.fx.length<140){ P.dust=.11; G.fx.push({x:P.x-Math.cos(P.ta||0)*.22+(Math.random()-.5)*.12,y:P.y+.32,vx:(Math.random()-.5)*.8,vy:-.3-Math.random()*.4,l:.35,c:"rgba(210,205,195,.55)",r:.05}); } } else P.run=0;
    /* cheezein uthao */
    G.items.forEach(function(it){ if(it.got||Math.hypot(it.x-P.x,it.y-P.y)>.6) return; it.got=1;
      if(it.k==="bomb"){ G.nb++; A.sfx&&A.sfx("pick"); pop(it.x,it.y,"+1 💣","#ffd166"); }
      else if(it.k==="heart"){ P.hp=Math.min(P.max,P.hp+40); A.sfx&&A.sfx("power"); pop(it.x,it.y,"+40 ❤️","#ff6b8a"); }
      else if(it.k==="chest"){ var n=8+Math.floor(G.L/2); burst(it.x,it.y,n); A.sfx&&A.sfx("open"); pop(it.x,it.y,"🎁","#ffd60a"); }
      else if(it.k==="gad") gadget(it); hud(); });
    /* vaar: paas pahunche to chaku */
    var kr=.78*G.ch.kr; G.gs.forEach(function(g){ if(g.dead||P.dead) return; var d=Math.hypot(g.x-P.x,g.y-(P.y)); if(d>kr) return;
      if(g.ty==="swat"&&Math.abs(adiff(Math.atan2(P.y-g.y,P.x-g.x),g.a))<1.1){ if(!g.bn||g.bn<G.t){ g.bn=G.t+.6; A.sfx&&A.sfx("thud"); pop(g.x,g.y-.8,t("Dhaal!"),"#9fd3ff"); var a=Math.atan2(P.y-g.y,P.x-g.x); var nx=g.x+Math.cos(a)*1.05, ny=g.y+Math.sin(a)*1.05; if(walk(M,P.x,P.y,nx,ny)){ P.x=nx; P.y=ny; } P.path=null; alertG(g,P.x,P.y,"see"); } return; }
      if(g.inv>0) return; stab(g); }); }
  /* pahredaar */
  var spotted=false;
  G.gs.forEach(function(g){ g.ani+=dt; if(g.mkT>0) g.mkT-=dt; if(g.inv>0) g.inv-=dt;
    if(g.dead){ g.dt+=dt; return; }
    if(g.slipT>0){ g.slipT-=dt; g.ani+=dt*6; return; }
    var sp2=g.st==="alert"?C.cspd*(g.ty==="dog"?1.35:g.ty==="brute"?1.15:1):g.spd;
    var see=sees(g,P);
    if(see){ g.seeT+=dt; if(g.st!=="alert"){ g.mk="!"; g.mkT=.6; turnTo(g,Math.atan2(P.y-g.y,P.x-g.x),3,dt); } if(g.seeT>=react()||g.st==="alert"){ if(g.st!=="alert") noise(g.x,g.y,7,"see",g); alertG(g,P.x,P.y,"see"); } }
    else g.seeT=Math.max(0,g.seeT-dt*.8);
    if(g.st==="alert"){ spotted=true;
      if(see){ g.lx=P.x; g.ly=P.y; g.lost=0; turnTo(g,Math.atan2(P.y-g.y,P.x-g.x),7,dt);
        if(g.ty==="dog"||g.ty==="brute"){ /* daud ke kaato */ g.pt-=dt; if(g.pt<=0||!g.path){ g.path=astar(M,g.x,g.y,P.x,P.y); g.pt=.35; } moveAlong(g,sp2,dt);
          if(Math.hypot(P.x-g.x,P.y-g.y)<.7&&g.fireT<=0){ g.fireT=.8; hurt(g.ty==="dog"?14:24,g); }
          if(g.ty==="brute"){ var fx=g.x+Math.cos(g.a)*.7, fy=g.y+Math.sin(g.a)*.7, ci=Math.floor(fy)*M.w+Math.floor(fx); if(M.t[ci]===2&&g.fireT<=0){ breakCrate(ci); g.fireT=.5; } } g.fireT-=dt; }
        else { g.fireT-=dt; if(g.fireT<=0&&Math.abs(adiff(Math.atan2(P.y-g.y,P.x-g.x),g.a))<.35){ fire(g); } } }
      else { g.lost=(g.lost||0)+dt; g.pt-=dt; if(g.pt<=0||!g.path){ g.path=astar(M,g.x,g.y,g.lx,g.ly); g.pt=.6; } var arr=moveAlong(g,sp2,dt); if(g.mv!=null) turnTo(g,g.mv,6,dt);
        if(arr||g.lost>6){ g.st="search"; g.look=2.2; g.path=null; g.mk="?"; g.mkT=1; } } }
    else if(g.st==="search"){ if(g.look<=0&&!g.path&&Math.hypot(g.lx-g.x,g.ly-g.y)>.6){ g.pt-=dt; if(g.pt<=0){ g.path=astar(M,g.x,g.y,g.lx,g.ly); g.pt=9; if(!g.path) g.look=2; } }
      if(g.path){ var ar=moveAlong(g,sp2*1.1,dt); if(g.mv!=null) turnTo(g,g.mv,5,dt); if(ar){ g.look=2.4; g.path=null; } }
      else { if(g.look<=0) g.look=2.4; g.look-=dt; g.a+=Math.sin(G.t*2.2+g.ani)*dt*2.2; if(g.look<=.05){ g.st="ret"; if(!g.retS||g.retS<G.t){ g.retS=G.t+4; A.sfx&&A.sfx("tick"); pop(g.x,g.y-1.3,"🤷 "+t("wapas gaya"),"#cfd8ff"); } g.path=astar(M,g.x,g.y,g.hx,g.hy); if(!g.path){ g.st="idle"; } } } }
    else if(g.st==="ret"){ var a2=moveAlong(g,g.spd,dt); if(g.mv!=null) turnTo(g,g.mv,5,dt); if(a2||!g.path){ g.st="idle"; g.path=null; g.wait=.6; } }
    else { /* aam pahra */
      if(g.route){ if(g.path){ var a3=moveAlong(g,g.spd,dt); if(g.mv!=null) turnTo(g,g.mv,5,dt); if(a3){ g.wait=.8+Math.random()*1.2; g.lk=g.a; } }
        else { g.wait-=dt; g.a=(g.lk==null?g.a:g.lk)+Math.sin(g.wait*2.6)*.55; if(g.wait<=0){ g.ri=(g.ri+1)%g.route.length; var q=g.route[g.ri]; g.path=astar(M,g.x,g.y,q[0],q[1]); g.lk=null; if(!g.path) g.wait=1; } } }
      else { /* ghoomne wala: ek taraf ruko, phir ghoomo */ g.wait-=dt; if(g.wait<=0){ g.tgA=g.a0+(Math.floor(Math.random()*4)-1.5)*Math.PI/2*(g.ty==="boss"?.6:1); g.wait=1.6+Math.random()*1.4; } if(g.tgA!=null) turnTo(g,g.tgA,g.ty==="boss"?1.4:2.2,dt); } }
  });
  /* camera */
  G.cams.forEach(function(c){ c.a=Math.PI/2+Math.sin(G.t*.7+c.ph)*.95; var dx=P.x-c.x, dy=P.y-c.y, d=Math.hypot(dx,dy); var s=!P.dead&&!(G.empT>0)&&!(G.cloakT>0)&&d<4.5&&Math.abs(adiff(Math.atan2(dy,dx),c.a))<.42&&los(M,c.x,c.y+.3,P.x,P.y);
    if(s){ c.seeT+=dt; if(c.seeT>.35&&c.cd<=0){ c.cd=3; G.alarm=2.5; A.sfx&&A.sfx("notif"); say("🚨 "+t("Camera ne dekh liya! Alarm!")); noise(P.x,P.y,11,"see"); } } else c.seeT=0; if(c.cd>0) c.cd-=dt; });
  /* laser */
  M.lz.forEach(function(z){ var ph=(G.t+z.ph)%(z.on+z.off); z.live=ph<z.on&&!(G.empT>0); if(!z.live||P.dead) return;
    var d=segD(P.x,P.y,z.x1,z.y1,z.x2,z.y2); if(d<.28&&(!z.hitT||z.hitT<G.t)){ z.hitT=G.t+.8; hurt(22,null,"laser"); G.alarm=2; noise(P.x,P.y,9,"see"); say("🔴 "+t("Laser ne pakad liya! Alarm!")); } });
  /* goli */
  for(var i=G.bul.length-1;i>=0;i--){ var bl=G.bul[i]; var steps=3; var hit=false; for(var s2=0;s2<steps&&!hit;s2++){ bl.x+=bl.vx*dt/steps; bl.y+=bl.vy*dt/steps; bl.l-=dt/steps;
      var bx=Math.floor(bl.x), by=Math.floor(bl.y), ci2=by*M.w+bx; if(bx<0||by<0||bx>=M.w||by>=M.h){ hit=true; break; }
      if(M.t[ci2]){ if(M.t[ci2]===2&&bl.pierce) breakCrate(ci2); spark(bl.x,bl.y,M.t[ci2]===2?"#c58a4a":"#ffe08a"); hit=true; break; }
      if(!P.dead&&Math.hypot(bl.x-P.x,bl.y-(P.y-.35))<.32){ hurt(bl.dmg,bl.g); hit=true; break; } }
    if(hit||bl.l<=0) G.bul.splice(i,1); }
  /* bomb */
  for(var j=G.bombs.length-1;j>=0;j--){ var bo=G.bombs[j]; bo.t+=dt; if(bo.t<bo.arm) continue; var boom=false; G.gs.forEach(function(g){ if(!g.dead&&Math.hypot(g.x-bo.x,g.y-bo.y)<.75) boom=true; }); if(bo.t>25) boom=true;
    if(boom){ G.bombs.splice(j,1); explode(bo.x,bo.y); } }
  /* heere: pehle uchhlo, phir ninja ki taraf */
  for(var k=G.gem.length-1;k>=0;k--){ var gm=G.gem[k]; gm.t+=dt; if(gm.t<.35){ gm.x+=gm.vx*dt; gm.y+=gm.vy*dt; gm.vx*=.9; gm.vy*=.9; } else { var dx2=P.x-gm.x, dy2=P.y-.4-gm.y, d3=Math.hypot(dx2,dy2), v=8+gm.t*14; if(d3<.3||P.dead&&gm.t>1){ G.gem.splice(k,1); if(!P.dead){ G.gemN+=gm.n; if(k%3===0) A.sfx&&A.sfx("gem"); hud(); } continue; } gm.x+=dx2/d3*v*dt; gm.y+=dy2/d3*v*dt; } }
  for(var f=G.fx.length-1;f>=0;f--){ var p=G.fx[f]; p.l-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=.92; p.vy*=.92; if(p.l<=0) G.fx.splice(f,1); }
  for(var q2=G.txt.length-1;q2>=0;q2--){ var tx=G.txt[q2]; tx.l-=dt; tx.y-=dt*.8; if(tx.l<=0) G.txt.splice(q2,1); }
  if(!G.done){ var left=G.gs.filter(function(g){ return !g.dead; }).length; if(!left&&!G.winT){ G.winT=1.1; G.slow=1; } if(G.winT){ G.winT-=dt; if(G.winT<=0) end(true); } }
  if(P.dead&&!G.done){ P.dead+=dt; if(P.dead>1.3) end(false); }
}
function segD(px,py,ax,ay,bx,by){ var vx=bx-ax, vy=by-ay, u=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy))); return Math.hypot(ax+vx*u-px,ay+vy*u-py); }
function fire(g){ var w=g.wp, P=G.P; g.fireT=w.rate; for(var i=0;i<w.burst;i++){ (function(i){ var a=Math.atan2(P.y-.35-g.y,P.x-g.x)+(Math.random()-.5)*w.spr*2;
    var o={x:g.x+Math.cos(a)*.45,y:g.y-.35+Math.sin(a)*.45,vx:Math.cos(a)*w.spd,vy:Math.sin(a)*w.spd,dmg:w.dmg*G.C.dmg,pierce:w.pierce,l:1.2,g:g,del:i*.09};
    if(i===0) G.bul.push(o); else setTimeout(function(){ if(G&&!g.dead) G.bul.push(o); },i*90); })(i); }
  g.flashT=.08; if(!G._st||G._st<G.t){ G._st=G.t+.14; A.sfx&&A.sfx(w.pierce?"boom":"tick"); } noise(g.x,g.y,7,"see",g); }
function hurt(n,g,why){ var P=G.P; if(P.dead||G.done) return; P.hp-=n; P.hurt=.25; G.flash=.25; G.shake=Math.max(G.shake,.18); G.dmgT=.4; A.haptic&&A.haptic("medium");
  pop(P.x,P.y-1.1,"-"+Math.round(n),"#ff4d6d"); if(Math.random()<.35) A.sfx&&A.sfx("hurt");
  if(P.hp<=0){ P.hp=0; P.dead=.01; P.path=null; G.shake=.5; A.sfx&&A.sfx("fail"); A.fun&&A.fun({p:1,delay:200}); A.haptic&&A.haptic("heavy"); say(why==="laser"?"🔴 "+t("Laser!"):"💥 "+t("Pakde gaye!")); } hud(); }
function stab(g){ var P=G.P; P.atk=.28; P.face=g.x>P.x?1:-1; P.ka=Math.atan2(g.y-P.y,g.x-P.x); G.shake=Math.max(G.shake,.12); A.haptic&&A.haptic("medium");
  for(var i=0;i<10;i++) G.fx.push({x:g.x,y:g.y-.5,vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5,l:.5,c:i%2?"#ffffff":"#ffd60a",r:.06});
  if(g.ty==="boss"&&g.hp>1){ g.hp--; g.inv=1; A.sfx&&A.sfx("thud"); pop(g.x,g.y-1.3,"👊 "+g.hp+" "+t("aur"),"#ffd166"); var a=Math.atan2(g.y-P.y,g.x-P.x); var nx=g.x+Math.cos(a)*.9, ny=g.y+Math.sin(a)*.9; if(walk(G.M,g.x,g.y,nx,ny)){ g.x=nx; g.y=ny; } g.a=a+Math.PI; alertG(g,P.x,P.y,"see"); g.fireT=.5; return; }
  kill(g,"knife"); }
function kill(g,how){ g.dead=1; g.dt=0; g.path=null; g.how=how; fx3(how==="bomb"?"fx_stars":"fx_slash",g.x,g.y-.3,how==="bomb"?1.1:1.3,.4,Math.atan2(g.y-G.P.y,g.x-G.P.x)); G.kills++; if(how!=="bomb") G.sw={x:g.x,y:g.y,a:Math.atan2(g.y-G.P.y,g.x-G.P.x),t:.28}; G.spl.push({x:g.x,y:g.y,s:Math.random()*6}); var gap=G.t-G.lastK; G.combo=gap<1.2?G.combo+1:1; G.lastK=G.t;
  /* v33.3: tagdi maar — chhapaak + dhamaka awaaz, screen hile, pal bhar slow-motion */
  A.sfx&&A.sfx(how==="bomb"?"boom":"slash"); setTimeout(function(){ A.sfx&&A.sfx("thud"); },40); setTimeout(function(){ A.sfx&&A.sfx("hurt"); },120); if(how!=="bomb") setTimeout(function(){ A.sfx&&A.sfx("kill"); },60);
  G.shake=Math.max(G.shake||0,.24); G.slow=Math.max(G.slow||0,.2); G.flash=Math.max(G.flash||0,.06); A.haptic&&A.haptic("heavy"); G.spl.push({x:g.x+.25,y:g.y+.1,s:Math.random()*6},{x:g.x-.2,y:g.y-.15,s:Math.random()*6}); if(Math.random()<.3) A.fun&&A.fun({p:1,short:1,gap:5000});
  var n=Math.max(1,Math.round((2+Math.floor(G.L/8))*(g.ty==="boss"?5:1)*G.ch.gm)); if(G.combo>1){ n+=G.combo*3; var nm=["","","DOUBLE!","TRIPLE!","QUADRA!","PENTA!"][Math.min(5,G.combo)]||"MEGA!"; pop(g.x,g.y-1.6,"⚡ "+nm,"#ff4fd8",1.2); A.sfx&&A.sfx("combo"); G.shake=.25; }
  burst(g.x,g.y,n); var left=G.gs.filter(function(x){ return !x.dead; }).length;
  if(left) say(["🔪 "+t("Chup chaap!"),"🔪 "+t("Ek gaya!"),"🔪 "+t("Shhh..."),"🔪 "+t("Bina awaaz ke!")][G.kills%4]+" · "+left+" "+t("baaki"));
  noise(g.x,g.y,5.5,"hear",g); hud(); }
function burst(x,y,n){ var parts=Math.min(14,n); for(var i=0;i<parts;i++){ var a=Math.random()*Math.PI*2, s=2+Math.random()*3.5; G.gem.push({x:x,y:y-.4,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:-i*.015,n:Math.floor(n/parts)+(i<n%parts?1:0),k:i%5}); }
  pop(x,y-1,"+"+n+" 💎","#5ce1ff"); }
function pop(x,y,s,c,big){ G.txt.push({x:x,y:y,s:s,c:c,l:big?1.4:1,b:big}); }
function spark(x,y,c){ for(var i=0;i<5;i++) G.fx.push({x:x,y:y,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,l:.25,c:c,r:.04}); }
function breakCrate(ci){ var M=G.M; M.t[ci]=0; var x=ci%M.w+.5, y=((ci/M.w)|0)+.5; for(var i=0;i<14;i++) G.fx.push({x:x,y:y,vx:(Math.random()-.5)*6,vy:(Math.random()-.5)*6,l:.7,c:i%2?"#a0642e":"#d9a066",r:.08}); A.sfx&&A.sfx("thud"); G.bg=null; G.mm=null; }
function explode(x,y){ var M=G.M, P=G.P; G.shake=.45; G.flash=.15; fx3("fx_boom",x,y-.2,2.6,.55); fx3("fx_smoke2",x,y-.4,2.2,1.1); A.sfx&&A.sfx("boom"); A.haptic&&A.haptic("heavy");
  for(var i=0;i<30;i++){ var a=Math.random()*Math.PI*2, s=1+Math.random()*6; G.fx.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.6+Math.random()*.4,c:["#ffd60a","#ff8c1a","#ff3d3d","#555"][i%4],r:.1}); }
  G.gs.forEach(function(g){ if(g.dead) return; if(Math.hypot(g.x-x,g.y-y)<1.7){ if(g.ty==="boss"&&g.hp>1){ g.hp--; g.inv=1; } else kill(g,"bomb"); } });
  for(var dy=-1;dy<=1;dy++) for(var dx=-1;dx<=1;dx++){ var cx=Math.floor(x)+dx, cy=Math.floor(y)+dy, ci=cy*M.w+cx; if(cx>0&&cy>0&&cx<M.w-1&&cy<M.h-1&&M.t[ci]===2) breakCrate(ci); }
  if(!P.dead&&Math.hypot(P.x-x,P.y-y)<1.6) hurt(35,null); noise(x,y,9,"hear"); }

/* ---------- chitra ---------- */
function bgLayer(){ if(nok()) return bgLayer2(); var M=G.M, S=G.S, th=M.th, cv=document.createElement("canvas"), k=Math.min(G.dpr,Math.sqrt(12e6/(M.w*S*(M.h+.5)*S)));
  cv.width=Math.ceil(M.w*S*k); cv.height=Math.ceil((M.h+.5)*S*k); var c=cv.getContext("2d"); c.scale(k,k);
  var R=hrng(G.L,"bg"), RS=M.RS, w=M.w, lift=S*.2;
  function T(x,y){ return x<0||y<0||x>=w||y>=M.h?1:M.t[y*w+x]; }
  function rk(x,y){ var i=Math.min(M.C.rc-1,Math.max(0,Math.floor((x-.5)/RS))), j=Math.min(M.C.rr-1,Math.max(0,Math.floor((y-.5)/RS))); return M.rk[j*M.C.rc+i]|0; }
  /* farsh: har kamre ka apna (cement, tile, lakdi, ghaas) */
  for(var y=0;y<M.h;y++) for(var x=0;x<w;x++){ var X=x*S, Y=y*S, r=rk(x,y), kind=th.fk[r], base=kind==="grass"?"#6fa94e":th.fl[r];
    c.fillStyle=base; c.fillRect(X,Y,S+.6,S+.6);
    if(kind==="tile"){ if((x+y)%2){ c.fillStyle="rgba(0,0,0,.05)"; c.fillRect(X,Y,S+.6,S+.6); } c.fillStyle="rgba(0,0,0,.09)"; c.fillRect(X,Y,S+.6,1); c.fillRect(X,Y,1,S+.6); }
    else if(kind==="wood"){ for(var p=0;p<4;p++){ c.fillStyle=(p+x)%2?"rgba(0,0,0,.07)":"rgba(255,255,255,.05)"; c.fillRect(X,Y+p*S/4,S+.6,S/4); c.fillStyle="rgba(0,0,0,.14)"; c.fillRect(X,Y+p*S/4,S+.6,1); if((x*5+y*3+p)%3===0) c.fillRect(X+S*((p*.37+x*.11)%1),Y+p*S/4,1,S/4); } }
    else if(kind==="grass"){ c.fillStyle=(x+y)%2?"rgba(0,0,0,.05)":"rgba(255,255,255,.04)"; c.fillRect(X,Y,S+.6,S+.6); for(var p2=0;p2<7;p2++){ c.fillStyle=R()<.5?"rgba(20,70,10,.22)":"rgba(210,255,160,.18)"; c.fillRect(X+R()*S*.9,Y+R()*S*.85,S*.06,S*.15); } }
    else { if(R()<.35){ c.fillStyle=R()<.5?"rgba(0,0,0,.035)":"rgba(255,255,255,.06)"; c.beginPath(); c.ellipse(X+S*R(),Y+S*R(),S*(.25+R()*.35),S*(.15+R()*.25),R()*3,0,7); c.fill(); } for(var p3=0;p3<5;p3++){ c.fillStyle=R()<.5?"rgba(0,0,0,.07)":"rgba(255,255,255,.1)"; c.fillRect(X+R()*S,Y+R()*S,1.5,1.5); } }
    if(R()<.025){ c.fillStyle="rgba(60,40,20,.12)"; c.beginPath(); c.ellipse(X+S*R(),Y+S*R(),S*.5,S*.3,R()*3,0,7); c.fill(); } }
  /* parchhai */
  for(var y1=0;y1<M.h;y1++) for(var x1=0;x1<w;x1++){ var v=T(x1,y1); if(v===1||v===2||v===4){ c.fillStyle=v===1?"rgba(0,0,0,.24)":"rgba(0,0,0,.2)"; c.fillRect(x1*S+S*.16,y1*S+S*.1,S,S); } }
  /* deewar: upar ka chehra + saamne ki patti + mota kinara */
  for(var y2=0;y2<M.h;y2++) for(var x2=0;x2<w;x2++){ if(T(x2,y2)!==1) continue; var X2=x2*S, Y2=y2*S, bl=T(x2,y2+1)===1;
    if(!bl){ c.fillStyle=th.side; c.fillRect(X2,Y2+S-lift,S+.6,lift); c.fillStyle="rgba(255,255,255,.08)"; c.fillRect(X2,Y2+S-lift,S+.6,2); }
    c.fillStyle=th.top; c.fillRect(X2,Y2-lift,S+.6,bl?S+.6:S);
    c.strokeStyle=th.pane; c.lineWidth=Math.max(1,S*.035); c.strokeRect(X2+S*.14,Y2-lift+S*.14,S*.72,S*.72); c.beginPath(); c.moveTo(X2+S*.14,Y2-lift+S*.14); c.lineTo(X2+S*.86,Y2-lift+S*.86); c.moveTo(X2+S*.86,Y2-lift+S*.14); c.lineTo(X2+S*.14,Y2-lift+S*.86); c.stroke(); }
  var ow=Math.max(2,S*.07); c.fillStyle=th.line;
  for(var y3=0;y3<M.h;y3++) for(var x3=0;x3<w;x3++){ if(T(x3,y3)!==1) continue; var X3=x3*S, Y3=y3*S-lift, bl3=T(x3,y3+1)===1, hgt=S+(bl3?0:lift);
    if(T(x3,y3-1)!==1) c.fillRect(X3-ow/2,Y3-ow/2,S+ow,ow);
    if(!bl3){ c.fillRect(X3-ow/2,Y3+S-ow/2,S+ow,ow*.7); c.fillRect(X3-ow/2,Y3+S+lift-ow/2,S+ow,ow); }
    if(T(x3-1,y3)!==1) c.fillRect(X3-ow/2,Y3,ow,hgt); if(T(x3+1,y3)!==1) c.fillRect(X3+S-ow/2,Y3,ow,hgt); }
  /* dabbe, khambe, saaman */
  for(var y4=0;y4<M.h;y4++) for(var x4=0;x4<w;x4++){ var t4=T(x4,y4), X4=x4*S, Y4=y4*S;
    if(t4===2){ if(!tile(c,th.crate,X4+S*.02,Y4-S*.16,S*.96,S*1.12)){ c.fillStyle="#c27a35"; c.fillRect(X4+2,Y4-S*.14,S-4,S); c.strokeStyle="#5a3312"; c.lineWidth=2; c.strokeRect(X4+2,Y4-S*.14,S-4,S); } }
    else if(t4===4){ c.fillStyle="#22242c"; c.fillRect(X4+S*.08,Y4+S*.55,S*.84,S*.35); c.fillStyle=th.pil; c.fillRect(X4+S*.08,Y4-S*.12,S*.84,S*.7); c.fillStyle="rgba(0,0,0,.28)"; c.fillRect(X4+S*.26,Y4+S*.06,S*.48,S*.34); c.fillStyle="rgba(255,255,255,.18)"; c.fillRect(X4+S*.08,Y4-S*.12,S*.84,S*.06);
      c.strokeStyle=th.line; c.lineWidth=Math.max(1.5,S*.05); c.strokeRect(X4+S*.08,Y4-S*.12,S*.84,S*1.02); }
    else if(t4===3){ var dn=M.dec[y4*w+x4]||"brl2", f=AT.f[dn]; c.fillStyle="rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(X4+S/2,Y4+S*.85,S*.38,S*.14,0,0,7); c.fill(); if(f){ var hh=dn==="pil"?S*1.3:S*.95, ww=hh*f[2]/f[3]; if(ww>S*1.05){ ww=S*1.05; hh=ww*f[3]/f[2]; } tile(c,dn,X4+(S-ww)/2,Y4+S*.9-hh,ww,hh); } } }
  return cv; }
/* chhota naqsha (kone me): deewar, pahredaar, ninja */
function mini(c,W,H){ var M=G.M, S=G.S; if(!G.mm){ var m=document.createElement("canvas"); m.width=M.w; m.height=M.h; var x=m.getContext("2d"); x.fillStyle="rgba(40,50,70,.9)"; x.fillRect(0,0,M.w,M.h);
    for(var i=0;i<M.w*M.h;i++){ var v=M.t[i]; if(!v) continue; x.fillStyle=v===1?"#e8eefc":v===2?"#e0a050":"#9aa3b5"; x.fillRect(i%M.w,(i/M.w)|0,1,1); } G.mm=m; }
  var k=Math.min(W*.27/M.w,H*.2/M.h), mw=M.w*k, mh=M.h*k, x0=W-mw-8, y0=8;
  c.globalAlpha=.9; c.fillStyle="rgba(8,10,20,.6)"; rr(c,x0-4,y0-4,mw+8,mh+8,7); c.fill(); c.imageSmoothingEnabled=false; c.drawImage(G.mm,x0,y0,mw,mh); c.imageSmoothingEnabled=true;
  c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=1; c.strokeRect(x0+Math.max(0,G.cx)*k,y0+Math.max(0,G.cy)*k,Math.min(M.w,W/S)*k,Math.min(M.h,H/S)*k);
  G.gs.forEach(function(g){ if(g.dead) return; c.fillStyle=g.st==="alert"?"#ff2d2d":g.ty==="boss"?"#ffd60a":"#ff8a3d"; c.beginPath(); c.arc(x0+g.x*k,y0+g.y*k,Math.max(2,k*.55),0,7); c.fill(); });
  c.fillStyle="#5ce1ff"; c.beginPath(); c.arc(x0+G.P.x*k,y0+G.P.y*k,Math.max(2.6,k*.75),0,7); c.fill(); c.globalAlpha=1; }
function cone(c,x,y,a,R,fov,col,S,ox,oy){ var M=G.M, n=22; c.beginPath(); c.moveTo((x-ox)*S,(y-oy)*S); for(var i=0;i<=n;i++){ var aa=a-fov/2+fov*i/n, d=ray(M,x,y,aa,R); c.lineTo((x+Math.cos(aa)*d-ox)*S,(y+Math.sin(aa)*d-oy)*S); } c.closePath();
  var gr=c.createRadialGradient((x-ox)*S,(y-oy)*S,S*.2,(x-ox)*S,(y-oy)*S,R*S); gr.addColorStop(0,col[0]); gr.addColorStop(1,col[1]); c.fillStyle=gr; c.fill(); }
function draw(){ var c=G.c, M=G.M, S=G.S, P=G.P, W=G.W, H=G.H; c.setTransform(G.dpr,0,0,G.dpr,0,0);
  if(!G.bg) G.bg=bgLayer();
  var vw=W/S, vh=H/S, tx=Math.max(-.5,Math.min(M.w-vw+.5,P.x-vw/2)), ty=Math.max(-.6,Math.min(M.h-vh+.5,P.y-vh*.55)); if(vw>M.w+1) tx=(M.w-vw)/2; if(vh>M.h+1) ty=(M.h-vh)/2;
  if(G.cx==null){ G.cx=tx; G.cy=ty; } else { G.cx+=(tx-G.cx)*.15; G.cy+=(ty-G.cy)*.15; }
  var ox=G.cx, oy=G.cy; if(G.shake>0){ ox+=(Math.random()-.5)*G.shake*.4; oy+=(Math.random()-.5)*G.shake*.4; }
  c.fillStyle="#0b0d16"; c.fillRect(0,0,W,H);
  c.drawImage(G.bg,-ox*S,-oy*S,M.w*S,(M.h+.5)*S);
  /* v101 (Asad: realistic): raat ka andhera — poore naqshe par halki kaali chadar, ninja ke aas-paas aur pahredaaron ki torch me roshni katkar dikhti hai */
  try{ if(!G.dk||G.dk.width!==Math.round(W)||G.dk.height!==Math.round(H)){ G.dk=document.createElement("canvas"); G.dk.width=Math.round(W); G.dk.height=Math.round(H); }
    var dx=G.dk.getContext("2d"); dx.globalCompositeOperation="source-over"; dx.clearRect(0,0,W,H); dx.fillStyle="rgba(6,10,30,.5)"; dx.fillRect(0,0,W,H); dx.globalCompositeOperation="destination-out";
    var PX=(P.x-ox)*S, PY=(P.y-oy)*S, lg=dx.createRadialGradient(PX,PY,S*.5,PX,PY,S*3.6); lg.addColorStop(0,"rgba(0,0,0,1)"); lg.addColorStop(1,"rgba(0,0,0,0)"); dx.fillStyle=lg; dx.fillRect(PX-S*3.6,PY-S*3.6,S*7.2,S*7.2);
    G.gs.forEach(function(g){ if(g.dead) return; if(g.x<ox-6||g.x>ox+vw+6||g.y<oy-6||g.y>oy+vh+6) return; dx.save(); cone(dx,g.x,g.y-.15,g.a,g.R*(g.st==="alert"?1.25:1),g.fov,["rgba(0,0,0,.95)","rgba(0,0,0,.55)"],S,ox,oy); dx.restore(); });
    G.items.forEach(function(it){ if(it.got) return; var IX=(it.x-ox)*S, IY=(it.y-oy)*S, ig=dx.createRadialGradient(IX,IY,0,IX,IY,S*1.1); ig.addColorStop(0,"rgba(0,0,0,.8)"); ig.addColorStop(1,"rgba(0,0,0,0)"); dx.fillStyle=ig; dx.fillRect(IX-S*1.1,IY-S*1.1,S*2.2,S*2.2); });
    c.drawImage(G.dk,0,0,W,H); }catch(e){ if(!G._dke){ G._dke=1; console.error("dk "+e.message); } }
  /* roshni */
  G.gs.forEach(function(g){ if(g.dead) return; if(g.x<ox-6||g.x>ox+vw+6||g.y<oy-6||g.y>oy+vh+6) return; var al=g.st==="alert", sus=g.seeT>0||g.st==="search";
    cone(c,g.x,g.y-.15,g.a,g.R*(al?1.25:1),g.fov,al?["rgba(255,55,55,.58)","rgba(255,55,55,.07)"]:sus?["rgba(255,185,50,.58)","rgba(255,185,50,.07)"]:["rgba(255,251,225,.66)","rgba(255,251,225,.09)"],S,ox,oy);
    if(g.ty==="dog"){ c.strokeStyle="rgba(255,200,120,.35)"; c.setLineDash([4,4]); c.beginPath(); c.arc((g.x-ox)*S,(g.y-oy)*S,1.4*S,0,7); c.stroke(); c.setLineDash([]); } });
  G.cams.forEach(function(k){ cone(c,k.x,k.y+.3,k.a,4.5,.84,k.seeT>0?["rgba(255,40,40,.5)","rgba(255,40,40,.05)"]:["rgba(120,220,255,.42)","rgba(120,220,255,.04)"],S,ox,oy); });
  /* laser */
  M.lz.forEach(function(z){ var X1=(z.x1-ox)*S, Y1=(z.y1-oy)*S, X2=(z.x2-ox)*S, Y2=(z.y2-oy)*S;
    if(z.live){ c.strokeStyle="rgba(255,40,60,.35)"; c.lineWidth=S*.22; c.beginPath(); c.moveTo(X1,Y1); c.lineTo(X2,Y2); c.stroke(); c.strokeStyle="#ff3355"; c.lineWidth=S*.07; c.stroke(); c.strokeStyle="#fff"; c.lineWidth=S*.025; c.stroke(); }
    [[X1,Y1],[X2,Y2]].forEach(function(p){ if(c3ok()&&c3(c,"sc_laser",p[0],p[1],S*.5,z.live?1:.55)) return; c.fillStyle=z.live?"#ff3355":"#552"; c.beginPath(); c.arc(p[0],p[1],S*.13,0,7); c.fill(); c.strokeStyle="#222"; c.lineWidth=2; c.stroke(); }); });
  /* cheezein, bomb, lashein */
  G.items.forEach(function(it){ if(it.got) return; var X=(it.x-ox)*S, Y=(it.y-oy)*S, bob=Math.sin(G.t*4+it.x)*S*.06; c.fillStyle="rgba(255,220,100,.25)"; c.beginPath(); c.ellipse(X,Y+S*.25,S*.38,S*.14,0,0,7); c.fill(); if(it.k==="gad"){ var gi=gdImg(it.g); if(gi.complete&&gi.naturalWidth) c.drawImage(gi,X-S*.38,Y-S*.45+bob,S*.76,S*.76); return; } spr(c,it.k==="bomb"?"bomb":it.k==="heart"?"heart":"chest",X,Y+S*.3+bob,S*.75); });
  if(G.smoke&&c3ok()){ var SX3=(G.smoke.x-ox)*S, SY3=(G.smoke.y-oy)*S, sa3=Math.min(1,G.smoke.t); for(var s3=0;s3<4;s3++) c3(c,s3%2?"fx_smoke":"fx_smoke2",SX3+Math.cos(s3*1.6+G.t)*S*.6,SY3+Math.sin(s3*2.1+G.t)*S*.4,S*(1.4+s3*.15),.75*sa3); }
  else if(G.smoke){ var SX=(G.smoke.x-ox)*S, SY=(G.smoke.y-oy)*S, sa=Math.min(1,G.smoke.t); c.fillStyle="rgba(210,210,220,"+(.5*sa)+")"; for(var si=0;si<6;si++){ c.beginPath(); c.arc(SX+Math.cos(si+G.t)*S*.7,SY+Math.sin(si*1.7+G.t)*S*.5,S*(.6+si*.07),0,7); c.fill(); } }
  if(G.decoy){ var dgi=gdImg("decoy"); if(dgi.complete&&dgi.naturalWidth){ c.globalAlpha=Math.min(1,G.decoy.t); c.drawImage(dgi,(G.decoy.x-ox)*S-S*.4,(G.decoy.y-oy)*S-S*.5,S*.8,S*.8); c.globalAlpha=1; } }
  G.bombs.forEach(function(bo){ var X=(bo.x-ox)*S, Y=(bo.y-oy)*S; spr(c,"bomb",X,Y+S*.3,S*.7); if(bo.t>=bo.arm&&Math.floor(G.t*6)%2){ c.fillStyle="rgba(255,50,50,.7)"; c.beginPath(); c.arc(X+S*.18,Y-S*.3,S*.07,0,7); c.fill(); } });
  /* jahan pahredaar gira: dhabba */
  G.spl.forEach(function(q){ var X=(q.x-ox)*S, Y=(q.y-oy)*S+S*.1; c.fillStyle="rgba(25,20,35,.13)"; for(var i=0;i<6;i++){ var a=q.s+i*1.9, d=(i?.22+((q.s*7+i*3)%5)*.06:0)*S; c.beginPath(); c.ellipse(X+Math.cos(a)*d,Y+Math.sin(a)*d*.6,S*(i?.11:.3),S*(i?.08:.2),a,0,7); c.fill(); } });
  /* sab log oonchai ke hisaab se */
  var L=[]; G.gs.forEach(function(g){ L.push({y:g.y-(g.dead?1:0),g:g}); }); L.push({y:P.y,p:1}); G.cams.forEach(function(k){ L.push({y:k.y-.5,k:k}); }); L.sort(function(a,b){ return a.y-b.y; });
  L.forEach(function(o){ if(o.p) drawP(c,ox,oy,S); else if(o.k) drawCam(c,o.k,ox,oy,S); else drawG(c,o.g,ox,oy,S); });
  if(G.sw&&G.sw.t>0){ G.sw.t-=1/60; var sw=G.sw, swk=1-sw.t/.28, SWX=(sw.x-ox)*S, SWY=(sw.y-oy)*S; c.save(); c.globalAlpha=Math.max(0,1-swk); c.lineCap="round";
    c.strokeStyle="#fff"; c.lineWidth=S*.18*(1-swk)+2; c.beginPath(); c.arc(SWX,SWY,S*(.45+swk*.55),sw.a-1.2,sw.a+1.2); c.stroke(); c.strokeStyle="#ff4fd8"; c.lineWidth=S*.05; c.stroke(); c.restore(); }
  /* goliyan */
  G.bul.forEach(function(b){ var X=(b.x-ox)*S, Y=(b.y-oy)*S, sp=Math.hypot(b.vx,b.vy); c.strokeStyle=b.pierce?"#ff9f1a":"#fff3a0"; c.lineWidth=b.pierce?S*.1:S*.06; c.lineCap="round"; c.beginPath(); c.moveTo(X,Y); c.lineTo(X-b.vx/sp*S*.45,Y-b.vy/sp*S*.45); c.stroke(); });
  /* heere */
  G.gem.forEach(function(g){ spr(c,["gem","gem1","gem2","gem3","gem4"][g.k],(g.x-ox)*S,(g.y-oy)*S+S*.18,S*.36); });
  G.fx.forEach(function(p){ c.globalAlpha=Math.max(0,Math.min(1,p.l*2)); c.fillStyle=p.c; c.beginPath(); c.arc((p.x-ox)*S,(p.y-oy)*S,(p.r||.07)*S,0,7); c.fill(); }); c.globalAlpha=1;
  if(G.fx3&&G.fx3.length){ G.fx3=G.fx3.filter(function(f){ return G.t-f.t0<f.l; }); G.fx3.forEach(function(f){ var q=(G.t-f.t0)/f.l; c3(c,f.n,(f.x-ox)*S,(f.y-oy)*S,S*f.sz*(.8+q*.4),Math.max(0,1-q*q),f.rot); }); c.globalAlpha=1; }
  /* tap ka nishaan aur raasta */
  if(P.path&&P.path.length){ var pts=[[P.x,P.y]].concat(P.path), Q=function(p){ return [(p[0]-ox)*S,(p[1]-oy)*S]; }; c.lineCap="round"; c.lineJoin="round";
    [[S*.17,"rgba(0,0,0,.28)"],[S*.1,"#ffa51f"],[S*.035,"rgba(255,240,180,.9)"]].forEach(function(sty){ c.strokeStyle=sty[1]; c.lineWidth=sty[0]; c.beginPath(); var p0=Q(pts[0]); c.moveTo(p0[0],p0[1]);
      for(var i=1;i<pts.length-1;i++){ var a1=Q(pts[i]), b1=Q(pts[i+1]); c.quadraticCurveTo(a1[0],a1[1],(a1[0]+b1[0])/2,(a1[1]+b1[1])/2); } var e1=Q(pts[pts.length-1]); c.lineTo(e1[0],e1[1]); c.stroke(); });
    var e2=Q(pts[pts.length-1]), f2=Q(pts[pts.length-2]), an=Math.atan2(e2[1]-f2[1],e2[0]-f2[0]); c.fillStyle="#ffa51f"; c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=2; c.beginPath(); c.moveTo(e2[0]+Math.cos(an)*S*.28,e2[1]+Math.sin(an)*S*.28); c.lineTo(e2[0]+Math.cos(an+2.4)*S*.24,e2[1]+Math.sin(an+2.4)*S*.24); c.lineTo(e2[0]+Math.cos(an-2.4)*S*.24,e2[1]+Math.sin(an-2.4)*S*.24); c.closePath(); c.fill(); c.stroke(); }
  if(G.tap){ var k2=1-G.tap.t/.6; c.strokeStyle="rgba(92,225,255,"+(1-k2)+")"; c.lineWidth=3; c.beginPath(); c.arc((G.tap.x-ox)*S,(G.tap.y-oy)*S,S*(.2+k2*.4),0,7); c.stroke(); }
  /* likha hua */
  G.txt.forEach(function(x){ c.globalAlpha=Math.min(1,x.l*2); c.font="900 "+Math.round(S*(x.b?.62:.42))+"px system-ui,sans-serif"; c.textAlign="center"; c.lineWidth=S*.1; c.strokeStyle="rgba(0,0,0,.75)"; c.strokeText(x.s,(x.x-ox)*S,(x.y-oy)*S); c.fillStyle=x.c; c.fillText(x.s,(x.x-ox)*S,(x.y-oy)*S); }); c.globalAlpha=1;
  /* andhera kinaare par, chot par laal */
  var vg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75); vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,M.th.amb); c.fillStyle=vg; c.fillRect(0,0,W,H);
  if(G.flash>0||P.hp<P.max*.3&&!P.dead){ var k3=G.flash>0?G.flash*1.6:.18+.12*Math.sin(G.t*6); var rg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7); rg.addColorStop(0,"rgba(255,0,40,0)"); rg.addColorStop(1,"rgba(255,0,40,"+Math.min(.6,k3)+")"); c.fillStyle=rg; c.fillRect(0,0,W,H); }
  if(G.alarm>0&&Math.floor(G.t*4)%2){ c.fillStyle="rgba(255,30,30,.12)"; c.fillRect(0,0,W,H); }
  /* sandesh */
  if(G.msgT>0&&G.msg){ c.globalAlpha=Math.min(1,G.msgT*2); c.font="800 "+Math.round(Math.min(18,W/22))+"px system-ui,sans-serif"; c.textAlign="center"; var mw=c.measureText(G.msg).width+28; c.fillStyle="rgba(10,12,25,.78)"; rr(c,W/2-mw/2,H-50,mw,34,17); c.fill(); c.fillStyle="#fff"; c.fillText(G.msg,W/2,H-27); c.globalAlpha=1; }
  mini(c,W,H);
  if(G.pause){ c.fillStyle="rgba(0,0,0,.5)"; c.fillRect(0,0,W,H); c.fillStyle="#fff"; c.font="900 28px system-ui,sans-serif"; c.textAlign="center"; c.fillText("⏸",W/2,H/2); }
}
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function shadow(c,X,Y,S,k){ c.fillStyle="rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(X,Y,S*.32*(k||1),S*.12*(k||1),0,0,7); c.fill(); }
function drawP(c,ox,oy,S){ if(nok()) return drawP2(c,ox,oy,S); var P=G.P, X=(P.x-ox)*S, Y=(P.y-oy)*S, ch=G.ch, h=S*1.25, fl=P.face<0;
  shadow(c,X,Y+S*.08,S); if(P.dead){ spr(c,"nx",X,Y+S*.1,h*.9,fl,Math.PI/2*Math.min(1,P.dead*3),Math.max(0,1-P.dead*.5)); return; }
  var blink=P.hurt>0&&Math.floor(G.t*20)%2;
  c.save(); if(blink) c.globalAlpha=.55;
  if(P.atk>0){ var fr=["a0","a1","a2"][Math.min(2,Math.floor((.28-P.atk)/.1))]; if(!spr(c,fr,X,Y+S*.1,h*1.05,fl,0,1,ch.fil)) spr(c,ch.sp,X,Y+S*.1,h,fl);
    c.strokeStyle="rgba(255,255,255,.85)"; c.lineWidth=S*.08; c.beginPath(); c.arc(X+(fl?-1:1)*S*.2,Y-S*.45,S*.6,fl?Math.PI*.6:-Math.PI*.6,fl?Math.PI*1.4:Math.PI*.4,fl); c.stroke(); }
  else if(ch.sp==="r0"){ var nm=P.run?"r"+(Math.floor(P.ani)%8):"n"+(Math.floor(G.t*3)%3); spr(c,nm,X,Y+S*.1,h,fl); }
  else spr(c,ch.sp,X,Y+S*.1+(P.run?Math.abs(Math.sin(P.ani*.5))*-S*.08:0),h*1.02,fl,P.run?Math.sin(P.ani*.5)*.08:0,1,ch.fil);
  c.restore(); }
function drawCam(c,k,ox,oy,S){ var X=(k.x-ox)*S, Y=(k.y-oy)*S; if(c3ok()){ c3(c,"sc_cam",X,Y,S*.78,G.empT>0?.55:1,0,Math.cos(k.a)>0); if(k.seeT>0) c3(c,"sc_alarm",X+S*.32,Y-S*.38,S*.38); return; } spr(c,"alarm",X,Y+S*.25,S*.55); c.fillStyle=k.seeT>0?"#ff3355":"#5ce1ff"; c.beginPath(); c.arc(X+Math.cos(k.a)*S*.18,Y+Math.sin(k.a)*S*.1,S*.07,0,7); c.fill(); }
function drawG(c,g,ox,oy,S){ if(nok()) return drawG2(c,g,ox,oy,S); var X=(g.x-ox)*S, Y=(g.y-oy)*S, fl=Math.cos(g.a)<0, h=S*(g.ty==="boss"?1.6:g.ty==="dog"?.85:g.ty==="brute"?1.45:1.3), cc=!EA.f[g.sk];
  if(g.dead){ var k=Math.min(1,g.dt*4); shadow(c,X,Y+S*.1,S,1.2);
    if(cc&&(g.sk==="p_w1")) spr(c,"p_ko",X,Y+S*.25,h*.6,fl,0,Math.max(.35,1-g.dt*.15));
    else if(cc) spr(c,"gko",X,Y+S*.25,h*.6,fl,0,Math.max(.35,1-g.dt*.15));
    else spr(c,g.sk,X,Y+S*.15,h,fl,(fl?-1:1)*Math.PI/2*k,Math.max(.35,1-g.dt*.15),"grayscale(.6) brightness(.8)");
    if(g.dt<1.5){ c.font=Math.round(S*.35)+"px system-ui"; c.textAlign="center"; c.fillText("💫",X+Math.cos(G.t*6)*S*.25,Y-S*.35); } return; }
  shadow(c,X,Y+S*.08,S,g.ty==="boss"?1.4:1);
  var mv=g.path&&g.path.length, bob=mv?Math.abs(Math.sin(g.ani*9))*S*.06:0, nm=g.sk;
  if(nm==="p_w1"&&mv) nm=Math.floor(g.ani*6)%2?"p_w1":"p_w2"; if(nm==="p_w1"&&g.st==="alert") nm="p_l"; if(nm==="gf"&&g.st==="alert") nm="gm";
  var fil=g.inv>0&&Math.floor(G.t*16)%2?"brightness(2)":g.ty==="heavy"?"sepia(.6) saturate(2.2) hue-rotate(-20deg)":null;
  spr(c,nm,X,Y+S*.1-bob,h,fl,mv?Math.sin(g.ani*9)*.05:0,1,fil);
  if(g.flashT>0){ g.flashT-=1/60; c.fillStyle="#fff6a0"; c.beginPath(); c.arc(X+Math.cos(g.a)*S*.55,Y-S*.4+Math.sin(g.a)*S*.4,S*.14,0,7); c.fill(); }
  if(g.ty==="boss"){ for(var i=0;i<3;i++){ c.fillStyle=i<g.hp?"#ff4d6d":"rgba(255,255,255,.25)"; c.beginPath(); c.arc(X-S*.3+i*S*.3,Y-h-S*.05,S*.1,0,7); c.fill(); } }
  if(g.seeT>0&&g.st!=="alert"){ var k2=Math.min(1,g.seeT/react()); c.fillStyle="rgba(0,0,0,.5)"; c.fillRect(X-S*.3,Y-h-S*.2,S*.6,S*.09); c.fillStyle="#ffb020"; c.fillRect(X-S*.3,Y-h-S*.2,S*.6*k2,S*.09); }
  if(g.mkT>0&&g.mk){ c.font="900 "+Math.round(S*.55)+"px system-ui,sans-serif"; c.textAlign="center"; c.lineWidth=S*.1; c.strokeStyle="#000"; c.strokeText(g.mk,X,Y-h-S*.05); c.fillStyle=g.mk==="!"?"#ff3d3d":"#ffd60a"; c.fillText(g.mk,X,Y-h-S*.05); } }

/* v37: naya ninja — chalne ki disha me ghoomta, chhupe to jhuk jata, vaar par talwar */
function drawP2(c,ox,oy,S){ var P=G.P, X=(P.x-ox)*S, Y=(P.y-oy)*S, ch=G.ch, ta=P.atk>0&&P.ka!=null?P.ka:(P.ta!=null?P.ta:-Math.PI/2);
  if(P.a==null) P.a=ta; P.a+=adiff(ta,P.a)*(P.atk>0?.6:.25); var sz=S*1.38;
  c.fillStyle="rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(X+S*.06,Y+S*.1,S*.4,S*.34,0,0,7); c.fill();
  if(P.dead){ nspr(c,"ck_n_hide",X,Y,sz,P.a+Math.min(1,P.dead*3)*1.2,Math.max(.25,1-P.dead*.5),"grayscale(1) brightness(.7)"); return; }
  var hid=G.hidT>.45, al=(G.cloakT>0?.42:hid?.62:1)*(P.hurt>0&&Math.floor(G.t*20)%2?.5:1),
    nm=P.atk>0?"ck_n_slash":G.fastT>0&&P.run?"ck_n_dash":hid?"ck_n_hide":P.run?(Math.floor(P.ani/3)%2?"ck_n_w1":"ck_n_w2"):"ck_n_idle",
    bob=P.run?1+Math.sin(P.ani*.9)*.04:1+Math.sin(G.t*2.5)*.015, fil=(G.cloakT>0?"hue-rotate(250deg) saturate(1.6) ":"")+skf(ch);
  if(hid){ c.strokeStyle="rgba(159,255,176,"+(.35+.2*Math.sin(G.t*5))+")"; c.lineWidth=2; c.setLineDash([5,5]); c.beginPath(); c.arc(X,Y,S*.62,0,7); c.stroke(); c.setLineDash([]); }
  if(ch.por&&c3ok()){ var pf=Math.cos(P.a)<0, ps=sz*(P.atk>0?1.12:1)*bob; c3(c,ch.por,X,Y-S*.12,ps,al*(G.cloakT>0?.8:1),P.run?Math.sin(P.ani*.9)*.08:0,pf);
    if(P.atk>0) c3(c,"fx_slash2",X+Math.cos(P.ka||P.a)*S*.55,Y+Math.sin(P.ka||P.a)*S*.55,S*.9,Math.min(1,P.atk*4),(P.ka||P.a)); return; }
  nspr(c,nm,X,Y,sz*(P.atk>0?1.2:1),P.a,al,fil||null,bob,bob); }
function gsk(g){ var y=g.ty; return y==="dog"?"ck_g4":y==="swat"||y==="brute"?"ck_g3":y==="run"||y==="snp"?"ck_g2":y==="heavy"?"ck_b1":y==="boss"?["ck_b2","ck_b3","ck_b1"][Math.max(0,Math.floor(G.L/10)-1)%3]:"ck_g1"; }
function drawG2(c,g,ox,oy,S){ var X=(g.x-ox)*S, Y=(g.y-oy)*S, y=g.ty, sk=gsk(g), sz=S*(y==="boss"?2.3:y==="brute"?1.65:y==="heavy"?1.55:y==="dog"?1.22:1.34), h=sz*.62,
    base=y==="snp"?"hue-rotate(75deg) saturate(1.2)":y==="brute"?"saturate(1.6) hue-rotate(-25deg)":y==="run"?"hue-rotate(-60deg) saturate(1.3)":"";
  c.fillStyle="rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(X+S*.06,Y+S*.1,sz*.3,sz*.26,0,0,7); c.fill();
  if(g.dead&&y!=="boss"&&c3ok()){ var ko=y==="dog"?"ko_dog":(y==="heavy"||y==="brute"||y==="snp"||y==="swat")?"ko_soldier":(g.how==="knife"?"ko_sleep":"ko_police"), kk=Math.min(1,g.dt*5);
    c3(c,ko,X,Y-S*.05,sz*(.6+.4*kk),Math.max(.45,1-g.dt*.1)); return; }
  if(g.dead){ var k=Math.min(1,g.dt*4); nspr(c,sk,X,Y,sz*(1-.08*k),g.a+k*1.4,Math.max(.4,1-g.dt*.12),"grayscale(.7) brightness(.75)",1,1-.1*k);
    if(g.dt<1.6){ c.font=Math.round(S*.3)+"px system-ui"; c.textAlign="center"; for(var i=0;i<3;i++){ var aa=G.t*5+i*2.09; c.fillText("⭐",X+Math.cos(aa)*S*.34,Y-S*.12+Math.sin(aa)*S*.15); } } return; }
  var mv=g.path&&g.path.length, nm=g.st==="alert"&&NA.f[sk+"a"]?sk+"a":sk, sq=mv?1+Math.sin(g.ani*9)*.04:1, fil=(g.inv>0&&Math.floor(G.t*16)%2?"brightness(2) ":"")+base;
  nspr(c,nm,X,Y,sz,g.a+(mv?Math.sin(g.ani*9)*.06:0),1,fil||null,sq,1/sq);
  if(g.flashT>0){ g.flashT-=1/60; c.fillStyle="#fff6a0"; c.beginPath(); c.arc(X+Math.cos(g.a)*sz*.5,Y+Math.sin(g.a)*sz*.5,S*.15,0,7); c.fill(); }
  if(y==="boss"){ for(var j=0;j<3;j++){ c.fillStyle=j<g.hp?"#ff4d6d":"rgba(255,255,255,.25)"; c.beginPath(); c.arc(X-S*.3+j*S*.3,Y-h-S*.05,S*.1,0,7); c.fill(); } }
  if(g.seeT>0&&g.st!=="alert"){ var k2=Math.min(1,g.seeT/react()); c.fillStyle="rgba(0,0,0,.5)"; c.fillRect(X-S*.3,Y-h-S*.2,S*.6,S*.09); c.fillStyle="#ffb020"; c.fillRect(X-S*.3,Y-h-S*.2,S*.6*k2,S*.09); }
  if(g.mkT>0&&g.mk){ c.font="900 "+Math.round(S*.55)+"px system-ui,sans-serif"; c.textAlign="center"; c.lineWidth=S*.1; c.strokeStyle="#000"; c.strokeText(g.mk,X,Y-h-S*.05); c.fillStyle=g.mk==="!"?"#ff3d3d":"#ffd60a"; c.fillText(g.mk,X,Y-h-S*.05); } }
/* v37: zameen + deewar + saaman nayi tasveer se */
function bgLayer2(){ var M=G.M, S=G.S, th=M.th, cv=document.createElement("canvas"), k=Math.min(G.dpr,Math.sqrt(12e6/(M.w*S*(M.h+.5)*S)));
  cv.width=Math.ceil(M.w*S*k); cv.height=Math.ceil((M.h+.5)*S*k); var c=cv.getContext("2d"); c.scale(k,k);
  var RS=M.RS, w=M.w, lift=S*.36, wf=NA.f[th.wt], x, y;
  function T(x,y){ return x<0||y<0||x>=w||y>=M.h?1:M.t[y*w+x]; }
  function rk(x,y){ var i=Math.min(M.C.rc-1,Math.max(0,Math.floor((x-.5)/RS))), j=Math.min(M.C.rr-1,Math.max(0,Math.floor((y-.5)/RS))); return M.rk[j*M.C.rc+i]|0; }
  function hs(x,y,n){ return (((x*73856093)^(y*19349663))>>>0)%n; }
  for(y=0;y<M.h;y+=2) for(x=0;x<w;x+=2){ var f=NA.f[th.ft]; c.drawImage(NIM,f[0],f[1],f[2],f[3],x*S,y*S,2*S+.6,2*S+.6); }
  for(y=0;y<M.h;y++) for(x=0;x<w;x++){ var r=rk(x,y); if(r){ c.fillStyle=r===1?"rgba(0,0,0,.09)":"rgba(255,230,180,.06)"; c.fillRect(x*S,y*S,S+.6,S+.6); } }
  for(y=0;y<M.h;y++) for(x=0;x<w;x++){ var v=T(x,y); if(v===1||v===2||v===4){ c.fillStyle=v===1?"rgba(0,0,0,.3)":"rgba(0,0,0,.22)"; c.fillRect(x*S+S*.18,y*S+S*.12,S,S); } }
  for(y=0;y<M.h;y++) for(x=0;x<w;x++){ if(T(x,y)!==1) continue; var X2=x*S, Y2=y*S, bl=T(x,y+1)===1;
    if(!bl){ c.drawImage(NIM,wf[0],wf[1]+wf[3]*.35,wf[2],wf[3]*.65,X2,Y2+S-lift,S+.6,lift+.6); c.fillStyle="rgba(0,0,0,.28)"; c.fillRect(X2,Y2+S-lift,S+.6,lift+.6); }
    c.fillStyle=th.top; c.fillRect(X2,Y2-lift,S+.6,bl?S+.6:S); c.globalAlpha=.32; c.drawImage(NIM,wf[0],wf[1],wf[2],wf[3],X2,Y2-lift,S+.6,bl?S+.6:S); c.globalAlpha=1; }
  var ow=Math.max(2,S*.07); c.fillStyle=th.line;
  for(y=0;y<M.h;y++) for(x=0;x<w;x++){ if(T(x,y)!==1) continue; var X3=x*S, Y3=y*S-lift, bl3=T(x,y+1)===1, hgt=S+(bl3?0:lift);
    if(T(x,y-1)!==1) c.fillRect(X3-ow/2,Y3-ow/2,S+ow,ow);
    if(!bl3){ c.fillRect(X3-ow/2,Y3+S-ow/2,S+ow,ow*.7); c.fillRect(X3-ow/2,Y3+S+lift-ow/2,S+ow,ow); }
    if(T(x-1,y)!==1) c.fillRect(X3-ow/2,Y3,ow,hgt); if(T(x+1,y)!==1) c.fillRect(X3+S-ow/2,Y3,ow,hgt); }
  for(y=0;y<M.h;y++) for(x=0;x<w;x++){ var t4=T(x,y), X4=x*S, Y4=y*S;
    if(t4===2) nfit(c,th.cr[hs(x,y,th.cr.length)],X4+S/2,Y4+S*.42,S*1.1);
    else if(t4===4) nfit(c,th.pl[hs(x,y,th.pl.length)],X4+S/2,Y4+S*.42,S*1.05);
    else if(t4===3){ var dn=M.dec[y*w+x]; if(!NA.f[dn]) dn=th.dec[hs(x,y,th.dec.length)]; c.fillStyle="rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(X4+S/2,Y4+S*.8,S*.42,S*.16,0,0,7); c.fill(); nfit(c,dn,X4+S/2,Y4+S*.45,S*1.12); } }
  return cv; }

/* ---------- chakkar ---------- */
function loop(){ if(!G||!G.live) return; var now=performance.now(), dt=Math.min(.05,(now-G.last)/1000); G.last=now;
  if(!G.pause&&!G.done){ var d=G.slow>0?dt*.4:dt; if(G.slow>0) G.slow-=dt; upd(d); } if(G.cv&&document.body.contains(G.cv)) draw(); else { stop(); return; } G.raf=requestAnimationFrame(loop); loop._r=G.raf; }
function end(won){ if(!G||G.done) return; G.done=true; var st=load(), L=G.L, PR=A.pro, secs=Math.round(G.t), P=G.P, bonus=won?10+L:0, earned=G.gemN+bonus;
  addGems(earned);
  if(won){ var sr=P.hp>=P.max*.7?3:P.hp>=P.max*.35?2:1; if(L>=st.lv){ st.lv=L+1; st.wins++; } A.save(KEY,st); if(PR) PR.stars(KEY,L,sr); A.sfx("win"); A.confetti&&A.confetti(); A.notify&&A.notify("success");
    setTimeout(function(){ if(!G||!G.cv||!document.body.contains(G.cv)) return; var o=A.over(G.wrap,"🥷 "+t(["Koi nahi jaan paya!","Asli ninja!","Shhh... ho gaya!","Bina awaaz ke!"][L%4]),t("Level")+" "+L+" · ⏱ "+secs+"s · 💎 +"+earned+" ("+t("kul")+" "+gems()+")"+(sr<3?" · "+t("3⭐: kam chot khao"):""),null,
      [["⏭ "+t("Agla level"),"gold",function(){ A.inter(G).then(function(){ if(body()) play(L+1); }); }],["📤 "+t("Dost ko challenge karo"),"",function(){ PR&&PR.share("Chupke Chupke",L,sr); }],["🥷 "+t("Menu"),"",function(){ menu(); }]],st.wins); PR&&PR.winStars(o,sr); },500); }
  else { A.sfx("fail"); if(!G.cv||!document.body.contains(G.cv)) return; A.over(G.wrap,"🚨 "+t("Pakde gaye!"),t("Roshni ke bahar raho, deewar aur dabbon ke peeche chhupo. Pahredaar mude to peeche se jao.")+(earned?" · 💎 +"+earned:""),null,
      [["🔄 "+t("Level dobara"),"gold",function(){ play(L); }],["🥷 "+t("Menu"),"",function(){ menu(); }]]); } }
function stop(){ if(!G) return; G.live=false; cancelAnimationFrame(G.raf); if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(A.G&&A.G.stop===stop) A.G=null; }
window.addEventListener("resize",function(){ if(G&&G.live&&G.cv&&document.body.contains(G.cv)) size(); });
(function(){ var s=document.createElement("style"); s.textContent=".ccw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#1d2a44,#0a0e18 70%)}.cccv{touch-action:none;display:block;border-radius:14px;box-shadow:0 0 0 2px rgba(92,225,255,.25),0 18px 40px rgba(0,0,0,.5)}"+
".ccw .ccwrap{align-items:stretch}.ccw .pkhero{border-radius:18px;overflow:hidden;margin:4px 0 12px;box-shadow:0 8px 24px rgba(0,0,0,.35)}.ccw .pkhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.ccw .pkhero .rmemo{display:block;font-size:4rem;text-align:center;padding:18px 0}"+
".ccw .pkhow{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:8px 0}.ccw .pkhow div{text-align:center;padding:6px 2px;border-radius:12px;background:rgba(255,255,255,.07)}.ccw .pkhow div.lk{opacity:.55}.ccw .pkhow small{display:block;font-size:.62rem;opacity:.85;line-height:1.15}"+
".ccw .cctop{display:flex;align-items:center;gap:10px;margin-bottom:6px;font-weight:800}.ccw .cchp{position:relative;flex:1;height:20px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;box-shadow:inset 0 0 0 2px rgba(0,0,0,.3)}"+
".ccw .cchp i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#16c172,#7cf29c);transition:width .2s}.ccw .cchp i.lo{background:linear-gradient(90deg,#ff3d5a,#ff8a5c)}.ccw .cchpt{position:relative;display:block;text-align:center;font-size:.75rem;line-height:20px;text-shadow:0 1px 2px #000}"+
".ccw .ccg,.ccw .ccgm{font-size:1rem;white-space:nowrap}.ccw .cclvs{display:flex;gap:8px;margin-top:8px}.ccw .cclvs .btn{flex:1}"+
".ccw .cch{margin:16px 0 6px}.ccw .ccshop{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ccw .ccchar{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:14px;border:2px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:inherit}"+
".ccw .ccchar.on{border-color:#ffc83d;background:rgba(255,200,61,.15)}.ccw .ccchar.lk{opacity:.8}.ccw .ccchar b{font-size:.8rem}.ccw .ccchar small{font-size:.62rem;opacity:.8;text-align:center}.ccw .ccchar i{font-style:normal;font-size:.72rem;font-weight:800;color:#5ce1ff}"; document.head.appendChild(s); })();
A.games.chupke={open:function(){ menu(); },_t:{gen:gen,cfg:cfg,play:play,tapAt:tapAt,upd:upd,draw:draw,astar:astar,los:los,sees:sees,end:end,get G(){ return G; },CH:CH,gems:gems,addGems:addGems,dropBomb:dropBomb,kill:kill,stab:stab}};
})();
