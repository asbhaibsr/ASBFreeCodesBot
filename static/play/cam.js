/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 📸 Camera War v70 — phone ke camera se jung (Instagram wale viral game jaisa).
   4 mode:
   📸 Camera Masti  — ek phone: camera me jo dost dikhe uske upar jaan ki patti, maaro to damage, HEADSHOT, K.O.
   ⚔️ Dost se Jung  — do phone, room code: tum dost ko maaro to uske phone me jaan ghate. 3 round.
   🤖 Robot Hamla   — akele: kamre me portal se robot / bhoot aate hain, phone ghuma kar dhundo aur maaro. Level kabhi khatam nahi.
   🥫 Dibba Uchaal  — akele: dibbon ko goli maar kar hawa me rakho (idea: Tomoya-Matsubara AR cans juggling; code apna).
   v70: HD hathiyar (code se), dost ke sharir par chot ke nishaan, K.O. par aatma, asli bandook ki awaaz (Free Firearm Sound Library, CC0).
   12 hathiyar: Pistol, Chappal, Tamatar, AK, Paani gubbara, Shotgun, Tawa, Sniper, Baraf gun, Laser, Bomb, Rocket.
   Insaan pehchanne wali "AI aankh" (MediaPipe Pose) phone ke andar hi chalti hai — tasveer kahin nahi jaati.
   v79: phone tedha (landscape), Free Fire jaise buttons (khiskao / size / dikhna, 3 preset), upar 2 bandook, 🩹 medkit, 💣 grenade, 🎯 nishana (zoom),
        Robot Hamla me robot saamne ke dibbon se nikalte hain + kinare ke teer, 👥 Team Jung 2 vs 2 (4 phone, room code, khiladi ID). Nayi tasveerein: Asad (cw2_*.webp).
   Data sirf phone me: localStorage "asb_cw" = {lv, dlv, wins, best, ko, dmg, own[], w, mute, safe, camOk} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.cam) return;
var X=A.gxb||{}, el=A.el, KEY="asb_cw";
function en(){ try{ return X.lang&&X.lang()==="en"; }catch(e){ return false; } }
function L(h,e){ return en()?e:h; }
function B(a,b,c){ return A.B(a,b,c); }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.dlv=Math.max(1,s.dlv|0); s.wins=s.wins|0; s.best=s.best|0; s.ko=s.ko|0; s.dmg=s.dmg|0;
  s.own=Array.isArray(s.own)?s.own:[]; s.w=s.w||"pistol"; return s; }
function save(s){ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} }
function body(){ return document.querySelector(".camw .rmbody"); }
function clamp(v,a,b){ return v<a?a:v>b?b:v; }
function now(){ return performance.now(); }

/* ---------------- 🖼 Asad ki tasveerein (robot, bhoot, boss, portal, inaam) ---------------- */
var AT={"w":1024,"h":745,"f":{"b_gunner":[0,0,196,260],"b_mech2":[198,0,259,260],"b_samurai":[459,0,207,260],"portal":[668,0,250,260],"b_mech":[0,262,300,223],"robo":[302,262,219,220],"e_mummy":[523,262,159,180],"e_ghost":[684,262,166,170],"e_slime":[0,487,173,158],"e_bat":[175,487,180,117],"p_bomb":[357,487,91,110],"p_key":[450,487,85,110],"p_potion":[537,487,83,110],"p_star":[622,487,110,107],"p_boots":[734,487,110,106],"p_heart":[846,487,110,99],"p_chest":[0,647,110,98],"p_gem":[112,647,110,93]}};
var IMG=new Image(); IMG.src="/brand/cw_at.webp?v=2";
function ok(im){ return im&&im.complete&&im.naturalWidth>0; }
function spr(c,n,x,y,h,al,flip,rot){ var f=AT.f[n]; if(!f||!ok(IMG)) return false; var w=h*f[2]/f[3]; c.save(); c.translate(x,y); if(rot) c.rotate(rot); if(flip) c.scale(-1,1); if(al!=null) c.globalAlpha*=al;
  c.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-h/2,w,h); c.restore(); return true; }
var BGS=[1,2,3,4,5,6].map(function(i){ var im=new Image(); im.src="/brand/bgs_"+i+".webp"; return im; });

/* ---------------- 🔫 hathiyar ---------------- */
/* t: gun = seedhi goli, throw = phenk ke, beam = laser. dmg = ek vaar, rate = kitne ms baad agla, mag = ek baar me kitne, rel = reload ms */
var W=[
  {k:"pistol",n:"Pistol",e:"🔫",t:"gun",dmg:14,rate:240,mag:12,rel:1000,lv:1,cost:0,col:"#3a3f4b",snd:"pistol"},
  {k:"chappal",n:"Chappal",e:"🩴",t:"throw",dmg:16,rate:380,mag:6,rel:800,lv:1,cost:0,snd:"chappal",fun:1,stick:1},
  {k:"tamatar",n:"Tamatar",e:"🍅",t:"throw",dmg:11,rate:260,mag:10,rel:800,lv:3,cost:120,snd:"splat",splat:"#e11d2e"},
  {k:"ak",n:"AK Rifle",e:"🔫",t:"gun",dmg:9,rate:105,mag:30,rel:1500,lv:5,cost:300,auto:1,col:"#5b4632",snd:"rifle"},
  {k:"gubbara",n:"Paani Gubbara",e:"🎈",t:"throw",dmg:13,rate:420,mag:5,rel:900,lv:7,cost:250,snd:"splash",splat:"#38bdf8",area:.07},
  {k:"shotgun",n:"Shotgun",e:"💥",t:"gun",dmg:9,pel:5,spread:.06,rate:720,mag:6,rel:1800,lv:9,cost:500,col:"#6b3d1f",snd:"shotgun"},
  {k:"tawa",n:"Tawa",e:"🍳",t:"throw",dmg:28,rate:640,mag:3,rel:1000,lv:12,cost:450,snd:"tawa",fun:1,stick:1},
  {k:"sniper",n:"Sniper",e:"🎯",t:"gun",dmg:62,rate:1250,mag:5,rel:2000,lv:15,cost:900,col:"#2f4a2f",snd:"sniper",zoom:1},
  {k:"baraf",n:"Baraf Gun",e:"❄️",t:"beam",dmg:5,rate:120,mag:30,rel:1400,lv:18,cost:800,col:"#7dd3fc",snd:"freeze",freeze:1,auto:1},
  {k:"laser",n:"Laser Gun",e:"⚡",t:"beam",dmg:8,rate:80,mag:40,rel:1500,lv:22,cost:1200,col:"#c026d3",snd:"laser",auto:1},
  {k:"bomb",n:"Bomb",e:"💣",t:"throw",dmg:55,rate:1100,mag:3,rel:1500,lv:26,cost:1500,snd:"boom",boom:.16},
  {k:"rocket",n:"Rocket",e:"🚀",t:"throw",dmg:85,rate:1600,mag:2,rel:2600,lv:30,cost:2200,snd:"rocket",boom:.2,rk:1}];
function wGet(k){ for(var i=0;i<W.length;i++) if(W[i].k===k) return W[i]; return W[0]; }
function wOpen(w,st){ return w.cost===0||st.lv>=w.lv||st.own.indexOf(w.k)>=0; }

/* ---------------- 🎨 v70: hathiyar ki tasveer (code se bani, HD cartoon) ---------------- */
/* har hathiyar ek baar canvas par banta hai (side view, nali baayein), phir khel me ghuma kar dikhta hai.
   mz = nali ka muh, gr = pakad (haath), ej = khaali kartoos nikalne ki jagah. Asad tasveer de to cw_wp.webp se badal sakte hain. */
var WS=(function(){
  var OUT="#151019", cache={}, icons={};
  function mk(w,h){ var c=document.createElement("canvas"); c.width=w; c.height=h; return c; }
  function lin(c,x0,y0,x1,y1,st){ var g=c.createLinearGradient(x0,y0,x1,y1); st.forEach(function(s){ g.addColorStop(s[0],s[1]); }); return g; }
  function rad(c,x,y,r0,r1,st){ var g=c.createRadialGradient(x,y,r0,x,y,r1); st.forEach(function(s){ g.addColorStop(s[0],s[1]); }); return g; }
  function path(c,pts){ c.beginPath(); pts.forEach(function(p,i){ if(i) c.lineTo(p[0],p[1]); else c.moveTo(p[0],p[1]); }); c.closePath(); }
  function P(c,pts,f,o){ path(c,pts); c.fillStyle=f; c.fill(); if(o!==0){ c.lineJoin="round"; c.lineWidth=o||5; c.strokeStyle=OUT; c.stroke(); } }
  function R(c,x,y,w,h,r,f,o){ rr(c,x,y,w,h,r); c.fillStyle=f; c.fill(); if(o!==0){ c.lineJoin="round"; c.lineWidth=o||5; c.strokeStyle=OUT; c.stroke(); } }
  function E(c,x,y,rx,ry,f,o,rot){ c.beginPath(); c.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2); c.fillStyle=f; c.fill(); if(o!==0){ c.lineWidth=o||5; c.strokeStyle=OUT; c.stroke(); } }
  function shine(c,x,y,w,h,r,a){ c.save(); c.globalAlpha=a||.32; rr(c,x,y,w,h,r); c.fillStyle="#fff"; c.fill(); c.restore(); }
  function lines(c,x0,y0,x1,y1,n,dx,dy,col,lw){ c.save(); c.strokeStyle=col||"rgba(0,0,0,.35)"; c.lineWidth=lw||2; c.beginPath(); for(var i=0;i<n;i++){ c.moveTo(x0+dx*i,y0+dy*i); c.lineTo(x1+dx*i,y1+dy*i); } c.stroke(); c.restore(); }
  var METAL=function(c,y0,y1){ return lin(c,0,y0,0,y1,[[0,"#a9b3c6"],[.35,"#5d6678"],[1,"#232831"]]); };
  var DARK=function(c,y0,y1){ return lin(c,0,y0,0,y1,[[0,"#4a4f5c"],[1,"#16181e"]]); };
  var WOOD=function(c,y0,y1){ return lin(c,0,y0,0,y1,[[0,"#e39a55"],[.45,"#a8622e"],[1,"#5e3318"]]); };
  function grain(c,x,y,w,h){ c.save(); rr(c,x,y,w,h,8); c.clip(); c.strokeStyle="rgba(60,25,5,.35)"; c.lineWidth=2; for(var i=0;i<5;i++){ c.beginPath(); var yy=y+6+i*(h-12)/4; c.moveTo(x,yy); c.bezierCurveTo(x+w*.3,yy-5,x+w*.6,yy+5,x+w,yy-2); c.stroke(); } c.restore(); }
  /* dastana pehna haath + baingani hoodie ki baanh (ASB mascot jaisi) */
  function hand(c,x,y,s,rot){ c.save(); c.translate(x,y); c.rotate(rot||0); c.scale(s,s);
    P(c,[[10,40],[150,-30],[230,120],[60,200]],lin(c,0,0,200,160,[[0,"#8b5cf6"],[.5,"#6d28d9"],[1,"#3b0f86"]]),6);
    P(c,[[0,30],[40,10],[78,92],[36,112]],lin(c,0,0,60,100,[[0,"#c4b5fd"],[1,"#7c3aed"]]),5);
    E(c,-6,62,54,46,lin(c,-60,20,40,110,[[0,"#4b4257"],[1,"#1f1a27"]]),6,.35);
    c.save(); c.strokeStyle="rgba(255,255,255,.18)"; c.lineWidth=3; for(var i=0;i<3;i++){ c.beginPath(); c.arc(-34+i*4,40+i*22,16,-1.2,.9); c.stroke(); } c.restore();
    R(c,-30,8,58,26,13,lin(c,0,8,0,34,[[0,"#5a5068"],[1,"#2a2333"]]),5);
    c.restore(); }
  var D={
    pistol:{w:470,h:330,mz:[24,86],gr:[300,200],ej:[250,64],len:.36,draw:function(c){
      R(c,20,72,44,30,6,"#1b1d24"); R(c,44,50,300,66,14,METAL(c,50,116)); shine(c,56,56,276,10,5);
      lines(c,262,60,262,106,7,10,0,"rgba(0,0,0,.45)",3); R(c,226,58,30,16,4,"#14161b",3);
      R(c,56,36,16,18,3,"#2a2d36",4); R(c,304,36,26,18,3,"#2a2d36",4); E(c,64,42,3,3,"#fff",0); E(c,312,42,3,3,"#fff",0); E(c,322,42,3,3,"#fff",0);
      c.save(); c.font="900 22px system-ui,sans-serif"; c.fillStyle="#f5c542"; c.strokeStyle="rgba(0,0,0,.4)"; c.lineWidth=3; c.strokeText("ASB",116,98); c.fillText("ASB",116,98); c.restore();
      P(c,[[74,114],[342,114],[342,142],[126,142],[104,130]],DARK(c,114,142));
      c.save(); c.lineCap="round"; c.lineWidth=17; c.strokeStyle=OUT; c.beginPath(); c.moveTo(176,138); c.quadraticCurveTo(176,196,232,194); c.lineTo(266,194); c.stroke(); c.lineWidth=9; c.strokeStyle="#363a45"; c.stroke(); c.restore();
      P(c,[[224,142],[236,142],[232,176],[220,174]],"#0d0e12",3);
      P(c,[[262,136],[344,128],[392,262],[304,282]],lin(c,262,0,392,0,[[0,"#33333d"],[1,"#141419"]]));
      c.save(); path(c,[[270,146],[336,140],[376,252],[310,268]]); c.clip(); c.fillStyle="rgba(255,255,255,.08)"; for(var i=0;i<12;i++) for(var j=0;j<6;j++){ c.beginPath(); c.arc(270+j*14+i*3,150+i*11,2.2,0,7); c.fill(); } c.restore();
      E(c,330,206,10,10,"#f5c542",3); }},
    ak:{w:690,h:340,mz:[18,104],gr:[514,196],ej:[430,84],len:.5,draw:function(c){
      R(c,10,92,40,24,4,"#1b1c22"); R(c,46,98,160,12,4,"#3a3f4b",4); R(c,120,80,180,14,6,"#2e323c",4);
      P(c,[[66,98],[82,98],[84,68],[72,68]],"#22252d",4);
      R(c,180,76,160,50,12,WOOD(c,76,126)); grain(c,180,76,160,50); shine(c,190,80,140,8,4,.25);
      R(c,330,68,200,60,8,METAL(c,68,128)); shine(c,340,72,180,8,4); lines(c,350,78,350,92,8,14,0,"rgba(0,0,0,.3)",2);
      P(c,[[470,96],[500,90],[504,98],[474,104]],"#1a1c22",3);
      c.beginPath(); c.moveTo(372,124); c.bezierCurveTo(384,196,404,246,440,276); c.lineTo(494,258); c.bezierCurveTo(462,222,444,176,440,124); c.closePath();
      c.fillStyle=lin(c,370,0,494,0,[[0,"#7a4120"],[1,"#3f200e"]]); c.fill(); c.lineWidth=5; c.strokeStyle=OUT; c.stroke();
      c.save(); c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=3; for(var i=0;i<4;i++){ c.beginPath(); c.moveTo(384+i*10,150+i*28); c.lineTo(444+i*12,146+i*26); c.stroke(); } c.restore();
      c.save(); c.lineCap="round"; c.lineWidth=13; c.strokeStyle=OUT; c.beginPath(); c.moveTo(452,128); c.quadraticCurveTo(452,168,486,168); c.stroke(); c.lineWidth=6; c.strokeStyle="#3a3f4b"; c.stroke(); c.restore();
      P(c,[[490,124],[528,124],[556,226],[512,236]],WOOD(c,124,236)); P(c,[[520,72],[680,96],[680,176],[600,166],[540,136],[520,128]],WOOD(c,72,176)); grain(c,540,96,130,60);
      R(c,668,92,16,88,5,"#1d1e24",4); }},
    shotgun:{w:700,h:320,mz:[16,88],gr:[500,180],ej:[400,82],len:.5,draw:function(c){
      R(c,12,74,350,26,10,METAL(c,74,100)); shine(c,22,78,320,6,3); R(c,60,100,300,20,9,DARK(c,100,120));
      R(c,110,90,160,44,16,lin(c,0,90,0,134,[[0,"#5b3a26"],[1,"#2a170c"]])); lines(c,130,96,130,128,8,17,0,"rgba(0,0,0,.45)",4);
      R(c,350,68,150,68,10,DARK(c,68,136)); R(c,384,78,48,18,5,"#0e0f13",3); R(c,392,81,30,12,4,"#d62f2f",0); shine(c,360,72,130,7,3,.2);
      c.save(); c.lineCap="round"; c.lineWidth=13; c.strokeStyle=OUT; c.beginPath(); c.moveTo(430,134); c.quadraticCurveTo(430,176,468,176); c.stroke(); c.lineWidth=6; c.strokeStyle="#3a3f4b"; c.stroke(); c.restore();
      P(c,[[478,92],[690,118],[690,206],[600,190],[520,158],[478,140]],WOOD(c,92,206)); grain(c,520,120,160,70); R(c,676,112,18,98,6,"#1d1e24",4); }},
    sniper:{w:760,h:330,mz:[12,118],gr:[600,196],ej:[520,100],len:.56,draw:function(c){
      R(c,6,104,40,28,6,"#15171c"); R(c,40,111,330,14,5,lin(c,0,111,0,125,[[0,"#6c7f58"],[1,"#26331c"]]),4);
      R(c,250,126,110,10,4,"#1f2022",3);
      R(c,350,96,220,44,10,lin(c,0,96,0,140,[[0,"#7f9a62"],[.5,"#4d653a"],[1,"#24321a"]]));
      c.save(); rr(c,350,96,220,44,10); c.clip(); c.fillStyle="rgba(40,55,25,.55)"; [[380,108,18],[440,126,22],[500,104,16],[540,128,14]].forEach(function(b){ c.beginPath(); c.arc(b[0],b[1],b[2],0,7); c.fill(); }); c.restore(); c.lineWidth=5; c.strokeStyle=OUT; rr(c,350,96,220,44,10); c.stroke();
      R(c,392,74,18,26,3,"#1d1f24",4); R(c,500,74,18,26,3,"#1d1f24",4);
      R(c,330,46,230,32,16,lin(c,0,46,0,78,[[0,"#4b5563"],[1,"#111827"]])); E(c,330,62,16,26,"#1f2937"); E(c,560,62,12,22,"#1f2937");
      E(c,326,62,8,20,lin(c,0,42,0,82,[[0,"#a5f3fc"],[.5,"#0891b2"],[1,"#164e63"]]),3); c.save(); c.globalAlpha=.85; E(c,324,54,3,7,"#fff",0); c.restore(); shine(c,346,50,196,6,3,.25);
      c.save(); c.lineCap="round"; c.lineWidth=10; c.strokeStyle=OUT; c.beginPath(); c.moveTo(540,104); c.lineTo(566,146); c.stroke(); c.lineWidth=5; c.strokeStyle="#9aa3b5"; c.stroke(); c.restore(); E(c,568,150,9,9,"#2a2d36",4);
      P(c,[[560,100],[750,116],[750,210],[650,196],[600,160],[560,142]],lin(c,0,100,0,210,[[0,"#7f9a62"],[1,"#2c3c20"]])); R(c,640,90,90,22,10,"#3f5230",4); R(c,738,110,18,104,6,"#1d1e24",4); }},
    baraf:{w:620,h:330,mz:[22,106],gr:[420,200],ej:[300,70],len:.42,draw:function(c){
      P(c,[[16,86],[86,64],[86,148],[16,126]],lin(c,0,64,0,148,[[0,"#f0fbff"],[.5,"#7dd3fc"],[1,"#0369a1"]]));
      [96,128,160].forEach(function(x){ c.save(); c.shadowColor="#38bdf8"; c.shadowBlur=18; R(c,x,60,20,92,9,lin(c,0,60,0,152,[[0,"#bae6fd"],[1,"#0284c7"]]),4); c.restore(); });
      R(c,180,56,270,100,44,lin(c,0,56,0,156,[[0,"#ffffff"],[.4,"#bae6fd"],[1,"#0ea5e9"]])); shine(c,200,64,220,12,6,.6);
      R(c,236,20,150,44,22,lin(c,0,20,0,64,[[0,"rgba(255,255,255,.95)"],[1,"rgba(125,211,252,.8)"]])); c.save(); rr(c,240,36,142,24,12); c.clip(); c.fillStyle="#22d3ee"; c.shadowColor="#22d3ee"; c.shadowBlur=14; c.fillRect(240,44,142,20); c.restore();
      c.save(); c.fillStyle="#fff"; [[30,96],[46,120],[24,112]].forEach(function(p){ c.beginPath(); for(var i=0;i<8;i++){ var a=i*Math.PI/4, r=i%2?3:9; c.lineTo(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r); } c.fill(); }); c.restore();
      P(c,[[380,150],[438,148],[462,262],[402,270]],lin(c,380,0,462,0,[[0,"#1e3a5f"],[1,"#0b1a2e"]])); }},
    laser:{w:620,h:330,mz:[24,104],gr:[420,200],ej:[300,70],len:.42,draw:function(c){
      P(c,[[16,74],[130,84],[130,96],[16,92]],"#3b0764",4); P(c,[[16,116],[130,112],[130,124],[16,134]],"#3b0764",4);
      c.save(); c.shadowColor="#f0abfc"; c.shadowBlur=26; E(c,74,104,18,18,rad(c,70,100,2,20,[[0,"#fff"],[.4,"#f0abfc"],[1,"#a21caf"]]),4); c.restore();
      R(c,120,62,300,86,26,lin(c,0,62,0,148,[[0,"#fae8ff"],[.35,"#d946ef"],[1,"#4a044e"]])); shine(c,136,68,262,10,5,.5);
      [190,250,310].forEach(function(x){ c.save(); c.shadowColor="#f0abfc"; c.shadowBlur=12; R(c,x,96,40,16,6,"#f5d0fe",3); c.restore(); });
      R(c,200,40,140,24,8,"#2e1065",4); R(c,300,30,30,14,4,"#a855f7",3);
      P(c,[[360,146],[418,144],[444,262],[384,270]],lin(c,360,0,444,0,[[0,"#3b0764"],[1,"#1e0333"]])); }},
    rocket:{w:700,h:330,mz:[4,98],gr:[340,200],ej:[0,0],len:.5,noShell:1,draw:function(c){
      R(c,40,68,540,60,28,lin(c,0,68,0,128,[[0,"#93a95a"],[.5,"#5f7232"],[1,"#2d3812"]])); shine(c,56,74,500,8,4,.3); lines(c,130,70,130,126,3,150,0,"rgba(0,0,0,.35)",5);
      P(c,[[580,62],[690,48],[690,148],[580,134]],"#2f3a17"); P(c,[[0,98],[46,58],[46,138]],lin(c,0,58,0,138,[[0,"#fca5a5"],[.5,"#dc2626"],[1,"#7f1d1d"]])); R(c,40,62,18,72,6,"#9ca3af",4);
      R(c,250,36,44,32,6,"#1c1f24",4); E(c,272,52,8,8,"#7dd3fc",3);
      P(c,[[310,126],[352,126],[372,232],[328,238]],DARK(c,126,238)); P(c,[[160,126],[192,126],[200,190],[168,194]],DARK(c,126,194)); }},
    /* phenkne wale — haath me */
    chappal:{w:300,h:300,throwI:1,draw:function(c){ c.save(); c.translate(150,150); c.rotate(-.5);
      c.beginPath(); c.moveTo(0,-120); c.bezierCurveTo(70,-118,72,-20,58,40); c.bezierCurveTo(48,110,-48,128,-56,60); c.bezierCurveTo(-66,-10,-70,-122,0,-120); c.closePath();
      c.fillStyle="#f8fafc"; c.fill(); c.lineWidth=6; c.strokeStyle=OUT; c.stroke();
      c.save(); c.translate(-6,-8); c.scale(.9,.9); c.beginPath(); c.moveTo(0,-120); c.bezierCurveTo(70,-118,72,-20,58,40); c.bezierCurveTo(48,110,-48,128,-56,60); c.bezierCurveTo(-66,-10,-70,-122,0,-120); c.closePath(); c.fillStyle=lin(c,0,-120,0,120,[[0,"#60a5fa"],[1,"#1d4ed8"]]); c.fill(); c.restore();
      c.lineCap="round"; c.lineWidth=20; c.strokeStyle=OUT; c.beginPath(); c.moveTo(-4,-70); c.quadraticCurveTo(-46,-30,-52,10); c.moveTo(-4,-70); c.quadraticCurveTo(44,-30,50,8); c.stroke();
      c.lineWidth=12; c.strokeStyle="#f97316"; c.stroke(); E(c,-4,-72,10,10,"#f97316",4); c.restore(); }},
    tamatar:{w:260,h:260,throwI:1,draw:function(c){ E(c,130,140,92,84,rad(c,104,110,10,110,[[0,"#ff8a8a"],[.45,"#ef2b2b"],[1,"#8e1010"]]),6);
      c.save(); c.globalAlpha=.55; E(c,96,110,26,16,"#fff",0,-.5); c.restore();
      c.save(); c.translate(130,64); P(c,[[0,-10],[16,8],[44,4],[22,20],[30,46],[0,28],[-30,46],[-22,20],[-44,4],[-16,8]],"#16a34a",4); R(c,-5,-36,10,30,4,"#15803d",4); c.restore(); }},
    gubbara:{w:260,h:300,throwI:1,draw:function(c){ c.beginPath(); c.moveTo(130,262); c.bezierCurveTo(30,230,26,40,130,32); c.bezierCurveTo(234,40,230,230,130,262); c.closePath();
      c.fillStyle=rad(c,100,100,10,170,[[0,"rgba(224,247,255,.95)"],[.5,"rgba(56,189,248,.92)"],[1,"rgba(3,105,161,.95)"]]); c.fill(); c.lineWidth=6; c.strokeStyle=OUT; c.stroke();
      c.save(); c.globalAlpha=.7; E(c,96,92,18,34,"#fff",0,.4); c.restore(); c.save(); c.globalAlpha=.35; c.fillStyle="#0c4a6e"; c.beginPath(); c.ellipse(130,200,72,30,0,0,Math.PI); c.fill(); c.restore();
      P(c,[[118,258],[142,258],[150,282],[110,282]],"#0369a1",4); }},
    tawa:{w:360,h:280,throwI:1,draw:function(c){ R(c,190,124,160,30,14,"#4b5563"); R(c,286,120,74,38,16,lin(c,0,120,0,158,[[0,"#b45309"],[1,"#5a2a06"]]));
      E(c,120,140,108,100,rad(c,100,120,10,120,[[0,"#6b7280"],[.6,"#1f2937"],[1,"#030712"]]),6); E(c,120,140,80,74,"rgba(0,0,0,.25)",3);
      c.save(); c.strokeStyle="rgba(255,255,255,.45)"; c.lineWidth=8; c.lineCap="round"; c.beginPath(); c.arc(120,140,88,-2.6,-1.6); c.stroke(); c.restore(); }},
    bomb:{w:280,h:300,throwI:1,draw:function(c){ E(c,130,170,96,96,rad(c,100,140,8,110,[[0,"#6b7280"],[.5,"#1f2937"],[1,"#050507"]]),6);
      c.save(); c.globalAlpha=.5; E(c,98,134,22,14,"#fff",0,-.6); c.restore(); R(c,108,62,46,24,6,"#9ca3af");
      c.save(); c.lineCap="round"; c.lineWidth=8; c.strokeStyle="#a16207"; c.beginPath(); c.moveTo(132,62); c.quadraticCurveTo(150,22,192,30); c.stroke(); c.restore();
      c.save(); c.translate(198,28); c.fillStyle="#fde047"; c.shadowColor="#f97316"; c.shadowBlur=20; c.beginPath(); for(var i=0;i<12;i++){ var a=i*Math.PI/6, r=i%2?7:20; c.lineTo(Math.cos(a)*r,Math.sin(a)*r); } c.fill(); c.restore(); }},
    rocketP:{w:300,h:120,draw:function(c){ P(c,[[230,38],[290,22],[290,98],[230,82]],"#374151"); R(c,60,36,190,48,22,lin(c,0,36,0,84,[[0,"#e5e7eb"],[1,"#6b7280"]]));
      P(c,[[8,60],[70,30],[70,90]],lin(c,0,30,0,90,[[0,"#fca5a5"],[.5,"#dc2626"],[1,"#7f1d1d"]])); R(c,150,40,14,40,4,"#dc2626",3); }}
  };
  function get(k){ if(cache[k]) return cache[k]; var d=D[k]; if(!d) return null; var c=mk(d.w,d.h), x=c.getContext("2d"); try{ d.draw(x); if(d.gr&&!d.throwI) hand(x,d.gr[0],d.gr[1],.62,.15); }catch(e){}
    var o={c:c,w:d.w,h:d.h,mz:d.mz||[0,d.h/2],gr:d.gr||[d.w/2,d.h/2],ej:d.ej,len:d.len||.3,thr:!!d.throwI,noShell:!!d.noShell}; cache[k]=o; return o; }
  /* menu / HUD ke liye chhota icon (bina haath) */
  function icon(k){ if(icons[k]) return icons[k]; var d=D[k]; if(!d) return ""; var c=mk(d.w,d.h), x=c.getContext("2d"); try{ d.draw(x); }catch(e){}
    var s=mk(160,110), y=s.getContext("2d"), sc=Math.min(150/d.w,100/d.h); y.translate(80,55); y.scale(sc,sc); y.drawImage(c,-d.w/2,-d.h/2);
    try{ icons[k]=s.toDataURL("image/png"); }catch(e){ icons[k]=""; } return icons[k]; }
  return {get:get,icon:icon,D:D};
})();
function wIcon(w,cls){ var src=WS.icon(w.k); if(!src) return el("i",cls||null,w.e); var im=document.createElement("img"); im.src=src; im.alt=w.n; im.className=cls||"cwico"; im.draggable=false; return im; }

/* ---------------- ✨ v70: Asad ki effect tasveerein (dhamaka, dhuaan, taare, barf, sikke) ---------------- */
var FXF={"boom":[0,0,203,220],"boom2":[222,0,220,219],"coins":[444,0,200,220],"dust":[666,0,220,191],"fire":[888,0,206,220],"ice":[0,222,204,220],"slash":[222,222,220,211],"smoke":[444,222,220,208],"stars":[666,222,220,178],"stars2":[888,222,220,180]};
var FXI=new Image(); FXI.src="/brand/cw_fx.webp?v=1";
function fxs(c,n,x,y,h,al,rot,sx){ var f=FXF[n]; if(!f||!ok(FXI)) return false; var w=h*f[2]/f[3]; c.save(); c.translate(x,y); if(rot) c.rotate(rot); if(sx) c.scale(sx,1); if(al!=null) c.globalAlpha=clamp(al,0,1); c.drawImage(FXI,f[0],f[1],f[2],f[3],-w/2,-h/2,w,h); c.restore(); return true; }
/* ek baar chalne wala effect: {n, x, y, h0, h1, t0, life, rot, spin} */
function fxPush(n,x,y,h0,h1,life,rot,spin){ var g=G; if(!g) return; g.fxs.push({n:n,x:x,y:y,h0:h0,h1:h1,t0:now(),life:life||420,rot:rot||0,spin:spin||0}); if(g.fxs.length>40) g.fxs.shift(); }

if(A.en) A.en({});

/* ---------------- 🔊 awaaz (code se bani — download kuch nahi) ---------------- */
/* ---------------- 🖼 v79: Asad ki nayi tasveerein — buttons, bandook, saman, team, robot, dibbe (cw2_*.webp) ---------------- */
var UI2={"w":1024,"h":685,"f":{"i_med":[0,0,126,128],"i_band":[128,0,114,128],"i_drink":[244,0,77,128],"i_vest":[323,0,111,128],"i_gren":[436,0,106,128],"i_plate":[544,0,120,128],"b_fire":[666,0,128,127],"b_aim":[796,0,128,127],"b_revive":[0,130,128,127],"b_set":[130,130,128,127],"b_pause":[260,130,128,127],"i_ammo":[390,130,128,127],"b_reload":[520,130,128,126],"b_med":[650,130,128,126],"b_gren":[780,130,128,126],"b_swap":[0,259,128,126],"b_shield":[130,259,128,126],"b_chat":[260,259,128,126],"b_flip":[390,259,128,126],"i_heart":[520,259,128,126],"g_pistol":[650,259,210,124],"ta_blue":[862,259,104,112],"ta_red":[0,387,104,112],"ta_dblue":[106,387,96,112],"ta_dred":[204,387,95,112],"tb_blue":[301,387,99,112],"tb_red":[402,387,97,112],"tb_revive":[501,387,112,112],"tb_ured":[615,387,112,108],"tb_ublue":[729,387,112,107],"tb_crown":[843,387,112,104],"tb_skull":[0,501,112,104],"ta_revive":[114,501,112,101],"tb_knock":[228,501,112,99],"g_laser":[342,501,210,90],"ta_crown":[554,501,112,90],"g_ar":[668,501,210,79],"g_rocket":[0,607,210,78],"ta_knock":[212,607,112,78],"ta_skull":[326,607,112,77],"g_shotgun":[440,607,210,66],"g_sniper":[652,607,210,64]}}, BOT2={"w":1024,"h":811,"f":{"r_walker":[0,0,260,257],"r_boss":[262,0,260,248],"r_tank":[524,0,260,215],"r_drone":[0,259,260,213],"x_lock0":[262,259,167,200],"r_spider":[431,259,260,198],"r_jet":[693,259,260,197],"x_crate0":[0,474,200,185],"x_box0":[202,474,200,182],"x_lock1":[404,474,200,175],"x_box1":[606,474,200,151],"x_crate1":[808,474,200,150],"x_lock2":[0,661,200,150],"x_box2":[202,661,200,136],"x_crate2":[404,661,200,136]}};
var UIM=new Image(); UIM.src="/brand/cw2_ui.webp?v=1"; var BTM=new Image(); BTM.src="/brand/cw2_bots.webp?v=1";
function spr2(c,im,map,n,x,y,h,al,flip,rot){ var f=map.f[n]; if(!f||!ok(im)) return false; var w=h*f[2]/f[3]; c.save(); c.globalAlpha=al==null?1:al; c.translate(x,y); if(rot) c.rotate(rot); if(flip) c.scale(-1,1); c.drawImage(im,f[0],f[1],f[2],f[3],-w/2,-h/2,w,h); c.restore(); return true; }
/* DOM ke liye atlas ka tukda (button ka icon) */
function uiI(n,pw,ph,cls){ ph=ph||pw; var i=el("i",cls||"cwui"), f=UI2.f[n]; if(!f) return i; var s=Math.min(pw/f[2],ph/f[3]);
  i.style.cssText="width:"+pw+"px;height:"+ph+"px;background:url(/brand/cw2_ui.webp?v=1) no-repeat;background-size:"+(UI2.w*s).toFixed(1)+"px "+(UI2.h*s).toFixed(1)+"px;background-position:"+(-f[0]*s+(pw-f[2]*s)/2).toFixed(1)+"px "+(-f[1]*s+(ph-f[3]*s)/2).toFixed(1)+"px"; return i; }
var GUN2={ak:"g_ar",pistol:"g_pistol",shotgun:"g_shotgun",sniper:"g_sniper",rocket:"g_rocket",laser:"g_laser",baraf:"g_laser"};
function slotIco(w){ return GUN2[w.k]?uiI(GUN2[w.k],74,30,"cwui cwslg"):wIcon(w,"cwico"); }
/* 📱 v79: game tedha (landscape) — app me seedha phone ka screen ghuma do, browser me fullscreen + lock */
/* 📱 v79.1: game apne aap tedha (Asad: "rotate nahi ho raha"). ASB Games app: naya = setLandscape, purana = orient.
   Chrome: full screen + lock — browser ise sirf ungli lagne par hi karne deta hai, isliye game me pehli tap par bhi koshish.
   Telegram: full screen. Kahin na ho paye (iPhone, purana app) to beech me tap wala button + saaf likha kya karna hai. */
var LAND={on:false,tries:0,tgfs:false};
function tgW(){ try{ var w=window.Telegram&&Telegram.WebApp; return w&&w.initData?w:null; }catch(e){ return null; } }
function natN(){ var N=window.ASBNative; return N&&(N.setLandscape||N.orient)?N:null; }
function isPort(){ try{ var t=screen.orientation&&screen.orientation.type; if(t) return t.indexOf("portrait")===0; }catch(e){} return innerHeight>innerWidth; }
function canLock(){ try{ return !!(screen.orientation&&screen.orientation.lock&&(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen)); }catch(e){ return false; } }
function landWeb(){ try{
    var de=document.documentElement, lk=function(){ return screen.orientation&&screen.orientation.lock?screen.orientation.lock("landscape"):Promise.reject(new Error("nolock")); }, tw=tgW();
    if(tw&&tw.requestFullscreen&&tw.isVersionAtLeast&&tw.isVersionAtLeast("8.0")&&!tw.isFullscreen){ try{ tw.requestFullscreen(); LAND.tgfs=true; }catch(e){} }
    if(!document.fullscreenElement&&de.requestFullscreen) return de.requestFullscreen({navigationUI:"hide"}).then(lk,lk);
    if(!document.webkitFullscreenElement&&de.webkitRequestFullscreen){ try{ de.webkitRequestFullscreen(); }catch(e){} }
    return lk();
  }catch(e){ return Promise.reject(e); } }
function landTap(){ if(!LAND.on||natN()||!isPort()||LAND.tries>=6) return; LAND.tries++; landWeb().catch(function(){}); }
try{ document.addEventListener("pointerup",landTap,true); document.addEventListener("touchend",landTap,true); }catch(e){}
function land(on){ var N=natN(); LAND.on=!!on; LAND.tries=0;
  if(N){ try{ if(N.setLandscape) N.setLandscape(!!on); }catch(e){} try{ if(N.orient) N.orient(on?"landscape":"portrait"); }catch(e){} return; }
  if(on){ landWeb().catch(function(){}); return; }
  try{ screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock(); }catch(e){}
  try{ if(document.fullscreenElement&&document.exitFullscreen) document.exitFullscreen().catch(function(){}); }catch(e){}
  try{ var tw=tgW(); if(LAND.tgfs&&tw&&tw.exitFullscreen&&tw.isFullscreen) tw.exitFullscreen(); LAND.tgfs=false; }catch(e){} }
/* 📱 seedhe phone par beech ka button — tap = tedha karne ki koshish; na ho to batao kya karna hai */
function rotHint(){ var E=envNow(), oldApp=!!window.ASBNative&&!natN(), b=el("button","cwrot"); b.type="button";
  function txt(t){ b.textContent="📱↻ "+t; }
  if(oldApp) txt(L("Naya ASB Games app lo — usme game apne aap tedha hota hai. Abhi phone ko tedha karo","Get the new ASB Games app — it rotates by itself. For now, turn your phone sideways"));
  else if(canLock()&&!E.ios) txt(L("Yahan tap karo — game tedha ho jayega","Tap here — the game will turn sideways"));
  else txt(L("Phone ko tedha karo (Auto-rotate ON rakho)","Turn your phone sideways (keep Auto-rotate on)"));
  b.addEventListener("click",function(ev){ ev.stopPropagation(); var N=natN(); if(N){ land(true); return; } LAND.tries=0; landWeb().catch(function(){});
    setTimeout(function(){ if(isPort()&&b.isConnected) txt(L("Phone ko tedha karo — phone ki Settings me Auto-rotate ON karo","Turn your phone sideways — turn Auto-rotate on in phone Settings")); },900); });
  return b; }
/* 🪪 khiladi ki ID (phone me hi bani, 5 ank) — room me naam ke saath dikhti hai */
function myId(){ var id=""; try{ id=localStorage.getItem("asb_cw_id")||""; if(!/^\d{5}$/.test(id)){ id=String(10000+Math.floor(Math.random()*90000)); localStorage.setItem("asb_cw_id",id); } }catch(e){ id="00000"; } return id; }
/* 🎛 v79: buttons — Free Fire jaisa, apni jagah khiskao. x,y = screen ka hissa (0-1), s = size, a = dikhna */
var PADS=[{id:"fire",ic:"b_fire",n:["MAARO","FIRE"],d:[.885,.68,1.3]},{id:"fire2",ic:"b_fire",n:["",""],d:[.075,.5,.92]},{id:"aim",ic:"b_aim",n:["Nishana","Aim"],d:[.75,.48,.84]},
  {id:"rel",ic:"b_reload",n:["Reload","Reload"],d:[.935,.4,.74]},{id:"med",ic:"b_med",n:["Dawa","Medkit"],d:[.2,.82,.82]},{id:"gren",ic:"b_gren",n:["Bomb","Grenade"],d:[.75,.84,.76]},{id:"slots",n:["Bandook","Guns"],d:[.78,.29,1]}];
function padDef(p,i){ var d=p.d.slice(); if(i===1&&p.id!=="slots") d[0]=1-d[0]; if(i===2){ d[2]=+(d[2]*.82).toFixed(2); if(p.id!=="slots") d[1]=Math.min(.9,d[1]+.05); } return [d[0],d[1],d[2],.92]; }
function hudLoad(){ var o={}; try{ o=JSON.parse(localStorage.getItem("asb_cw_hud")||"{}")||{}; }catch(e){} if(!(o.p>=0&&o.p<3)) o.p=0; if(!Array.isArray(o.L)) o.L=[];
  for(var i=0;i<3;i++){ o.L[i]=o.L[i]&&typeof o.L[i]==="object"?o.L[i]:{}; PADS.forEach(function(p){ var v=o.L[i][p.id]; if(!Array.isArray(v)||v.length<4||v.some(function(x){ return typeof x!=="number"||!isFinite(x); })) o.L[i][p.id]=padDef(p,i); }); } return o; }
function hudSave(o){ try{ localStorage.setItem("asb_cw_hud",JSON.stringify({p:o.p,L:o.L})); }catch(e){} }
/* buttons ka dabba banao. H = {down(id), up(id), slotTap(i), slotHold(i)} */
function buildPad(host,mode,H){ var P={el:el("div","cwpad"),b:{},edit:false,sel:null,cur:null}; host.appendChild(P.el);
  PADS.forEach(function(p){ var e;
    if(p.id==="slots"){ e=el("div","cwslots"); e.appendChild(el("div","cwslr")); P.am=el("div","cwam"); e.appendChild(P.am); }
    else { e=el("button","cwpb cwpb-"+p.id); e.type="button"; e.appendChild(uiI(p.ic,p.id==="fire"?74:56)); if(p.n[0]) e.appendChild(el("small",null,L(p.n[0],p.n[1])));
      if(p.id==="fire"||p.id==="med") e.appendChild(el("span","cwring")); if(p.id==="med"||p.id==="gren") e.appendChild(el("em","cwcnt","0")); }
    e.dataset.id=p.id; P.b[p.id]=e; P.el.appendChild(e);
    if((mode==="dibba"&&p.id!=="slots"&&p.id!=="rel")||(mode==="masti"&&p.id==="med")) e.classList.add("cwoff");
    e.addEventListener("pointerdown",function(ev){ if(P.edit){ edDown(P,e,ev); return; } if(e.tagName!=="BUTTON") return; ev.preventDefault(); try{ A.haptic(); }catch(x){} H.down&&H.down(p.id); });
    if(e.tagName==="BUTTON"){ var up=function(){ if(!P.edit&&H.up) H.up(p.id); }; e.addEventListener("pointerup",up); e.addEventListener("pointercancel",up); e.addEventListener("pointerleave",up); } });
  P.el.addEventListener("pointermove",function(ev){ var d=P.drag; if(!d) return; var r=d.r, x=clamp((ev.clientX-r.left)/r.width,.04,.96), y=clamp((ev.clientY-r.top)/r.height,.05,.95), v=P.cur.L[P.cur.p][d.id]; v[0]=+x.toFixed(3); v[1]=+y.toFixed(3); P.layout(P.cur); });
  var endD=function(){ P.drag=null; }; P.el.addEventListener("pointerup",endD); P.el.addEventListener("pointercancel",endD);
  P.layout=function(o){ o=o||hudLoad(); var Lp=o.L[o.p]; PADS.forEach(function(p){ var e=P.b[p.id], v=Lp[p.id]; e.style.left=(v[0]*100)+"%"; e.style.top=(v[1]*100)+"%"; e.style.setProperty("--s",v[2]); e.style.opacity=P.edit?Math.max(.55,v[3]):v[3]; }); };
  /* 2 bandook (upar daayein): chhoo = badlo, dabaye rakho = us jagah ki bandook chuno */
  P.slots=function(sl,si){ var box=P.b.slots.querySelector(".cwslr"); box.textContent=""; sl.forEach(function(k,i){ var z=wGet(k), c=el("div","cwsl"+(i===si?" on":"")); c.appendChild(slotIco(z)); c.appendChild(el("small",null,z.n)); c.appendChild(el("b","cwsln",String(i+1)));
      var ht=0, held=false; c.addEventListener("pointerdown",function(ev){ if(P.edit) return; ev.stopPropagation(); held=false; clearTimeout(ht); ht=setTimeout(function(){ held=true; try{ A.haptic(); }catch(x){} H.slotHold&&H.slotHold(i); },450); });
      c.addEventListener("pointerup",function(ev){ if(P.edit) return; ev.stopPropagation(); clearTimeout(ht); if(!held){ try{ A.haptic(); }catch(x){} H.slotTap&&H.slotTap(i); } });
      c.addEventListener("pointercancel",function(){ clearTimeout(ht); }); box.appendChild(c); }); };
  P.cnt=function(med,gren){ [["med",med],["gren",gren]].forEach(function(x){ var b=P.b[x[0]], q=b.querySelector(".cwcnt"); if(q) q.textContent=String(Math.max(0,x[1]|0)); b.classList.toggle("cwz",!(x[1]>0)); }); };
  P.layout(); return P; }
function edDown(P,e,ev){ ev.preventDefault(); ev.stopPropagation(); [].forEach.call(P.el.querySelectorAll(".sel"),function(x){ x.classList.remove("sel"); }); e.classList.add("sel"); P.sel=e.dataset.id;
  P.drag={id:e.dataset.id,r:P.el.getBoundingClientRect()}; try{ P.el.setPointerCapture(ev.pointerId); }catch(x){} if(P.onSel) P.onSel(); }
/* ⚙ button set karo: 3 preset, khiskao, size, dikhna (transparency) */
function hudEditor(P,host,done){ var o=hudLoad(); P.cur=o; P.edit=true; P.el.classList.add("edit"); P.sel=P.sel||"fire"; var bar=el("div","cwedbar"); host.appendChild(bar);
  bar.appendChild(el("b","cwedh","🎛 "+L("Button ko ungli se khiskao · chuno phir size / dikhna badlo","Drag buttons · pick one, then change size / visibility")));
  var tabs=el("div","cwedt"); [0,1,2].forEach(function(i){ var t=el("button",o.p===i?"on":"",L("Preset ","Preset ")+(i+1)); t.type="button"; t.addEventListener("click",function(){ o.p=i; [].forEach.call(tabs.children,function(x,j){ x.classList.toggle("on",j===i); }); sync(); P.layout(o); }); tabs.appendChild(t); }); bar.appendChild(tabs);
  function slider(lab,min,max,get,set){ var w=el("label","cwedsl"); var tl=el("span",null,lab), v=el("b"), r=document.createElement("input"); r.type="range"; r.min=min; r.max=max; r.step=1;
    r.addEventListener("input",function(){ set(+r.value); v.textContent=r.value+"%"; P.layout(o); }); w.appendChild(tl); w.appendChild(r); w.appendChild(v); bar.appendChild(w); return function(){ var x=get(); r.value=x; v.textContent=x+"%"; }; }
  var cur=function(){ return o.L[o.p][P.sel]; };
  var s1=slider(L("Size","Size"),50,170,function(){ return Math.round(cur()[2]*100); },function(x){ cur()[2]=x/100; });
  var s2=slider(L("Dikhna","Visibility"),25,100,function(){ return Math.round(cur()[3]*100); },function(x){ cur()[3]=x/100; });
  function sync(){ s1(); s2(); [].forEach.call(P.el.children,function(x){ x.classList.toggle("sel",x.dataset.id===P.sel); }); } P.onSel=sync;
  var row=el("div","cwedr");
  row.appendChild(B("↺ "+L("Pehle jaisa","Reset"),"",function(){ PADS.forEach(function(p){ o.L[o.p][p.id]=padDef(p,o.p); }); sync(); P.layout(o); }));
  row.appendChild(B("✔ "+L("Save karo","Save"),"gold",function(){ hudSave(o); close(); A.toast("✅ "+L("Buttons save ho gaye","Buttons saved")); }));
  row.appendChild(B("✕","",function(){ close(); })); bar.appendChild(row);
  function close(){ P.edit=false; P.drag=null; P.cur=null; P.onSel=null; P.el.classList.remove("edit"); [].forEach.call(P.el.querySelectorAll(".sel"),function(x){ x.classList.remove("sel"); }); bar.remove(); P.layout(); if(done) done(); }
  sync(); P.layout(o); return close; }
/* menu se seedha "button set karo" screen */
function hudScreen(){ var b=screenB(); land(true); var wrap=el("div","cwst cwedscr lnd"); b.appendChild(wrap);
  var bg=el("div","cwedbg"); wrap.appendChild(bg); var hud=el("div","cwhud"); wrap.appendChild(hud); hud.appendChild(rotHint());
  var st=load(), P=buildPad(hud,"robot",{}), sl=st.sl&&st.sl.length===2?st.sl:[st.w||"pistol",st.w==="pistol"?"chappal":"pistol"]; P.slots(sl,st.si===1?1:0); P.cnt(3,2);
  P.am.textContent="12 / 12"; hudEditor(P,wrap,function(){ menu(); }); }

var SND=(function(){
  var ac=null, mg=null, nb=null, dest=null, mute=false;
  function ctx(){ if(ac) return ac; try{ var C=window.AudioContext||window.webkitAudioContext; ac=new C(); mg=ac.createGain(); mg.gain.value=.8; mg.connect(ac.destination);
      try{ dest=ac.createMediaStreamDestination(); mg.connect(dest); }catch(e){ dest=null; }
      var n=ac.sampleRate, b=ac.createBuffer(1,n,n), d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=Math.random()*2-1; nb=b; }catch(e){ ac=null; } return ac; }
  function noise(t0,dur,type,f0,f1,q,vol){ var c=ctx(); if(!c) return; var s=c.createBufferSource(); s.buffer=nb; var f=c.createBiquadFilter(); f.type=type; f.frequency.setValueAtTime(f0,t0); if(f1) f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t0+dur); f.Q.value=q||1;
    var g=c.createGain(); g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(.001,t0+dur); s.connect(f); f.connect(g); g.connect(mg); s.start(t0,Math.random()*.5); s.stop(t0+dur+.02); }
  function tone(t0,dur,type,f0,f1,vol){ var c=ctx(); if(!c) return; var o=c.createOscillator(); o.type=type; o.frequency.setValueAtTime(f0,t0); if(f1) o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
    var g=c.createGain(); g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(.001,t0+dur); o.connect(g); g.connect(mg); o.start(t0); o.stop(t0+dur+.02); }
  /* v70: bandook ki asli awaazen (Free Firearm Sound Library, CC0) — WebAudio me, taaki reel me bhi record hon */
  var BUF={}, SMP={pistol:"gw_pistol",rifle:"gw_ak",shotgun:"gw_shotgun",sniper:"gw_sniper",reload:"gw_reload",empty:"gw_dry",akpull:"gw_akpull"};
  function loadS(){ var c=ctx(); if(!c||loadS.d||!window.fetch) return; loadS.d=1; Object.keys(SMP).forEach(function(k){ fetch("/gsnd/"+SMP[k]+".mp3").then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function(b){ return new Promise(function(res,rej){ var pr=c.decodeAudioData(b,res,rej); if(pr&&pr.then) pr.then(res,rej); }); }).then(function(buf){ BUF[k]=buf; }).catch(function(){}); }); }
  function smp(k,vol,rate){ var c=ctx(), b=BUF[k]; if(!c||!b) return false; try{ var s=c.createBufferSource(); s.buffer=b; s.playbackRate.value=rate||1; var g=c.createGain(); g.gain.value=vol||1; s.connect(g); g.connect(mg); s.start(); return true; }catch(e){ return false; } }
  var FUN=["a3","a208","a262","a401","a419","a124","a145","a373","x_boing1","x_boing2"], mp={};
  function mp3(k,vol){ if(mute) return; try{ var a=mp[k]; if(!a){ a=mp[k]=new Audio("/gsnd/"+k+".mp3"); a.preload="auto"; } var b=a.cloneNode(); b.volume=vol||.8; var p=b.play(); if(p&&p.catch) p.catch(function(){});
      if(dest&&ac&&ac.createMediaElementSource){ try{ var src=ac.createMediaElementSource(b); src.connect(mg); }catch(e){} } }catch(e){} }
  var P={
    pistol:function(t){ noise(t,.14,"lowpass",3200,500,.7,.9); tone(t,.12,"sine",150,45,.8); },
    rifle:function(t){ noise(t,.08,"lowpass",3600,700,.7,.7); tone(t,.07,"sine",130,50,.6); },
    shotgun:function(t){ noise(t,.32,"lowpass",2200,180,.8,1); tone(t,.22,"sine",110,35,1); },
    sniper:function(t){ noise(t,.05,"highpass",2500,0,.7,.9); noise(t+.01,.5,"lowpass",1400,120,.8,.9); tone(t,.35,"sine",90,30,1); },
    laser:function(t){ tone(t,.14,"sawtooth",1600,220,.25); tone(t,.12,"square",900,300,.08); },
    freeze:function(t){ tone(t,.18,"sine",700,1900,.25); noise(t,.18,"highpass",5000,0,1,.12); },
    chappal:function(t){ noise(t,.05,"bandpass",1400,0,1.2,1); tone(t,.08,"triangle",220,90,.7); },
    splat:function(t){ noise(t,.18,"lowpass",900,120,1,.9); tone(t,.12,"sine",240,70,.5); },
    splash:function(t){ noise(t,.4,"highpass",1800,700,.6,.6); noise(t,.2,"lowpass",700,150,.8,.6); },
    tawa:function(t){ [520,1330,2450,3600].forEach(function(f,i){ tone(t,.9-i*.15,"sine",f,0,.25/(i+1)); }); noise(t,.03,"bandpass",3000,0,2,.5); },
    boom:function(t){ noise(t,1.1,"lowpass",900,60,.7,1.2); tone(t,.6,"sine",70,28,1.2); },
    rocket:function(t){ noise(t,.45,"bandpass",400,2400,2,.5); },
    throw:function(t){ noise(t,.22,"bandpass",500,2200,3,.35); },
    hit:function(t){ tone(t,.09,"sine",180,60,.8); noise(t,.04,"lowpass",1500,0,1,.4); },
    head:function(t){ tone(t,.35,"sine",1760,0,.25); tone(t,.35,"sine",2637,0,.18); tone(t,.12,"sine",200,60,.8); },
    hurt:function(t){ tone(t,.25,"sawtooth",160,60,.35); noise(t,.15,"lowpass",800,100,1,.6); },
    reload:function(t){ tone(t,.025,"square",2200,0,.2); noise(t+.12,.12,"bandpass",1800,900,2,.3); tone(t+.32,.03,"square",1500,0,.25); },
    empty:function(t){ tone(t,.02,"square",2600,0,.18); },
    beep:function(t){ tone(t,.12,"sine",880,0,.35); },
    go:function(t){ tone(t,.3,"square",1320,0,.25); tone(t,.3,"sine",660,0,.3); },
    coin:function(t){ tone(t,.08,"square",1320,0,.15); tone(t+.07,.18,"square",1760,0,.15); },
    pick:function(t){ tone(t,.2,"sine",660,1320,.3); },
    die:function(t){ tone(t,.35,"square",400,80,.2); noise(t,.3,"lowpass",1200,200,1,.5); },
    akpull:function(t){ noise(t,.06,"bandpass",2400,0,3,.4); noise(t+.18,.05,"bandpass",1800,0,3,.4); },
    lock:function(t){ tone(t,.05,"square",1900,0,.08); tone(t+.07,.05,"square",2400,0,.08); },
    tink:function(t){ tone(t,.12,"sine",3800+Math.random()*900,0,.07); tone(t+.07,.08,"sine",4600,0,.04); },
    can:function(t){ [1250,2150,3300].forEach(function(f,i){ tone(t,.28-i*.06,"triangle",f*(.95+Math.random()*.1),0,.22/(i+1)); }); noise(t,.04,"bandpass",2600,0,2,.5); }};
  return {
    play:function(k){ if(mute) return; var c=ctx(); if(!c) return; if(c.state==="suspended") try{ c.resume(); }catch(e){}
      if(SMP[k]&&smp(k,k==="reload"||k==="akpull"||k==="empty"?.8:.95,.95+Math.random()*.1)){ if(k==="shotgun"||k==="sniper") tone(c.currentTime+.005,.18,"sine",80,35,.5); return; }
      var f=P[k]; if(f) try{ f(c.currentTime+.005); }catch(e){} },
    load:loadS,
    fun:function(){ mp3(FUN[Math.floor(Math.random()*FUN.length)],.85); },
    unlock:function(){ var c=ctx(); if(c&&c.state==="suspended") try{ c.resume(); }catch(e){} },
    stream:function(){ ctx(); return dest?dest.stream:null; },
    get mute(){ return mute; }, set mute(v){ mute=!!v; } };
})();

/* ---------------- 🧠 AI aankh: insaan pehchano (MediaPipe Pose — phone ke andar) ---------------- */
var POSE={st:"", lm:null, err:"", p:null,
  load:function(){ if(POSE.p) return POSE.p; POSE.st="load";
    /* v70: ek CDN na chale to doosra; model Google se, na mile to apni site se (Apache-2.0, MediaPipe) */
    var V="0.10.14", BASES=["https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@"+V,"https://unpkg.com/@mediapipe/tasks-vision@"+V],
        MODELS=["https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task","/play/pose_lite.task"];
    var imp=new Function("u","return import(u)");
    function tryBase(i){ return imp(BASES[i]+"/vision_bundle.mjs").then(function(m){ return {m:m,base:BASES[i]}; },function(e){ if(i+1<BASES.length) return tryBase(i+1); throw e; }); }
    POSE.p=new Promise(function(res,rej){ var to=setTimeout(function(){ rej(new Error("timeout")); },60000);
      tryBase(0).then(function(o){ var m=o.m; return m.FilesetResolver.forVisionTasks(o.base+"/wasm").then(function(fs){
          var mk=function(dlg,mi){ return m.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:MODELS[mi],delegate:dlg},
            runningMode:"VIDEO",numPoses:3,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5}); };
          var withM=function(mi){ return mk("GPU",mi).catch(function(){ return mk("CPU",mi); }).catch(function(e){ if(mi+1<MODELS.length) return withM(mi+1); throw e; }); };
          return withM(0); }); })
      .then(function(lm){ clearTimeout(to); POSE.lm=lm; POSE.st="ok"; res(lm); })
      .catch(function(e){ clearTimeout(to); POSE.st="err"; POSE.err=String(e&&e.message||e); POSE.p=null; rej(e); }); });
    return POSE.p; },
  detect:function(video,ts){ if(!POSE.lm) return null; try{ var r=POSE.lm.detectForVideo(video,ts); return (r&&r.landmarks)||[]; }catch(e){ return null; } }};
if(window.__cwTestPose) POSE=window.__cwTestPose;

/* ---------------- 📷 camera ---------------- */
var CAMS={stream:null,face:"environment"};
function camStop(){ try{ if(CAMS.stream) CAMS.stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} CAMS.stream=null; }
function camStart(video,face){ camStop(); CAMS.face=face||CAMS.face;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) return Promise.reject(new Error("nocam"));
  return navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:CAMS.face},width:{ideal:1280},height:{ideal:720}}}).then(function(s){
    CAMS.stream=s; video.srcObject=s; video.setAttribute("playsinline",""); video.muted=true; var p=video.play(); return (p&&p.then?p:Promise.resolve()).then(function(){ return s; }); }); }

/* ---------------- 🎮 game state ---------------- */
var G=null, RAF=0;
function stop(){ if(RAF) cancelAnimationFrame(RAF); RAF=0; camStop(); recStop(true); if(NET.on) NET.stopPoll(); if(G){ try{ G.off&&G.off(); }catch(e){} } G=null; land(false);
  try{ window.removeEventListener("deviceorientation",onOri,true); }catch(e){} }
function screenB(){ var b=body(); if(!b){ A.screen("camw"); b=body(); } stop(); b.textContent=""; return b; }

/* ---------------- 🏠 menu ---------------- */
function menu(){
  var b=screenB(), st=load();
  b.appendChild(A.head("📸 Camera War",function(){ stop(); A.hub(); },null,["cw_icon","📸"]));
  var sc=el("div","rmscroll cwm"); b.appendChild(sc);
  var hero=el("div","cwhero"); hero.appendChild(A.img("/brand/cw2_ban.webp?v=1","","📸🔫")); var lg=A.img("/brand/cw2_logo.webp?v=1","Camera War",""); lg.classList.add("cwlogo"); hero.appendChild(lg); sc.appendChild(hero);
  var stt=el("div","cwstat"); [["💀",st.ko,L("K.O. kiye","K.O.s")],["💥",st.dmg>9999?Math.round(st.dmg/1000)+"k":st.dmg,L("Kul damage","Total damage")],["🤖",st.lv,L("Robot level","Robot level")],["🥫",st.dlv,L("Dibba level","Cans level")]].forEach(function(x){
    var d=el("div"); d.appendChild(el("i",null,x[0])); d.appendChild(el("b",null,String(x[1]))); d.appendChild(el("small",null,x[2])); stt.appendChild(d); }); sc.appendChild(stt);
  var md=el("div","cwmodes");
  [["masti","📸",L("Camera Masti","Camera Fun"),L("Ek phone · dost ko camera me maaro — patti, tamatar, gumad, HEADSHOT, K.O.","One phone · hit friends on camera — bandages, tomatoes, bumps, HEADSHOT, K.O."),"m1"],
   ["jung","⚔️",L("Dost se Jung","Friend Battle"),L("Do phone · room code · tum maaro to dost ke phone me jaan ghate","Two phones · room code · your hits drain their health"),"m2"],
   ["team","👥",L("Team Jung — 2 vs 2","Team Battle — 2 vs 2"),L("4 phone · 🔵 Neela vs 🔴 Laal · team ki saanjhi jaan · sathi ko goli nahi","4 phones · 🔵 Blue vs 🔴 Red · shared team health · no friendly fire"),"m5"],
   ["robot","🤖",L("Robot Hamla","Robot Attack"),L("Akele · saamne ke dibbon se robot nikalte hain · Level ","Solo · robots burst out of boxes in front of you · Level ")+st.lv,"m3"],
   ["dibba","🥫",L("Dibba Uchaal","Can Juggle"),L("Akele · dibbon ko goli maar kar hawa me rakho, girne mat do · Level ","Solo · shoot the cans to keep them in the air · Level ")+st.dlv,"m4"]].forEach(function(m){
    var c=el("button","cwmode "+m[4]); c.type="button"; c.appendChild(el("i",null,m[1])); var tx=el("span"); tx.appendChild(el("b",null,m[2])); tx.appendChild(el("small",null,m[3])); c.appendChild(tx); c.appendChild(el("em",null,"▶"));
    c.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} SND.unlock(); SND.load(); safety(function(){ if(m[0]==="jung") jungSheet(); else if(m[0]==="team") teamSheet(); else play(m[0]); }); }); md.appendChild(c); }); sc.appendChild(md);
  var hb=B("🎛 "+L("Button set karo — Free Fire jaisa (3 preset)","Arrange buttons — 3 presets"),"",function(){ try{ A.haptic(); }catch(e){} hudScreen(); }); hb.style.cssText+="width:100%;margin-top:10px"; sc.appendChild(hb);
  sc.appendChild(el("p","cwmyid","🪪 "+L("Aapki khiladi ID: ","Your player ID: ")+"#"+myId()+" · 📱↻ "+L("phone tedha karke khelo","play with your phone sideways")));
  /* hathiyar */
  var wb=el("div","cwwb"); wb.appendChild(el("b",null,"🔫 "+L("Apna hathiyar chuno","Pick your weapon"))); var g=el("div","cwwg");
  W.forEach(function(w){ var open=wOpen(w,st), c=el("button","cww"+(st.w===w.k?" on":"")+(open?"":" lk")); c.type="button";
    c.appendChild(wIcon(w,"cwico")); c.appendChild(el("b",null,w.n)); c.appendChild(el("small",null,open?"💥 "+(w.pel?w.dmg+"×"+w.pel:w.dmg):"🔒 L"+w.lv+" · 🪙"+w.cost));
    c.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} SND.unlock(); SND.load(); if(!open){ buy(w); return; } var s2=load(); s2.w=w.k; save(s2); SND.play(w.snd==="boom"?"pick":w.snd); menu(); }); g.appendChild(c); });
  wb.appendChild(g); sc.appendChild(wb);
  sc.appendChild(el("p","rmhow",L("📸 Camera Masti: camera dost ki taraf karo, beech ka nishana uske upar rakho aur 🎯 dabao. Sar par lage to HEADSHOT (2x). Har vaar ka nishaan uske sharir par chipakta hai — patti, tamatar, gumad! Jaan khatam = K.O. 💀 · ⏺ dabakar reel record karo aur Instagram par daalo!",
    "📸 Camera Fun: point at a friend, put the crosshair on them and tap 🎯. Head = HEADSHOT (2x). Every hit leaves a mark that sticks to them — bandages, tomato, bumps! Health gone = K.O. 💀 · Tap ⏺ to record a reel for Instagram!")));
  sc.appendChild(el("p","rmfoot",L("⚠️ Sirf khel hai — kisi ko sach me mat maaro, phone mat phenko. Ghar ke andar, dost ki marzi se khelo. Sadak, school ya public jagah par nahi. Camera ki tasveer kahin nahi jaati — sab phone ke andar. 🔊 Bandook ki asli awaazen: Free Firearm Sound Library (CC0).",
    "⚠️ Just a game — never hit anyone for real or throw your phone. Play indoors with your friends' OK. Not on streets, at school or in public. Camera images never leave your phone. 🔊 Real gun sounds: Free Firearm Sound Library (CC0).")));
}
function buy(w){ var C=A.coin; if(!C){ A.toast("🔒 "+L("Robot level ","Robot level ")+w.lv+L(" par khulega"," unlocks it")); return; }
  A.sheet(function(sh,close){ var ic=wIcon(w,"cwbig"); sh.appendChild(ic); sh.appendChild(el("h3",null,w.n));
    sh.appendChild(el("p","mut small",L("Robot Hamla ka Level "+w.lv+" jeet kar free, ya abhi 🪙 "+w.cost+" sikke se lo.","Free at Robot Attack level "+w.lv+", or get it now for 🪙 "+w.cost+".")));
    var r=el("div","row2 mt"); r.appendChild(B("🪙 "+w.cost+" "+L("me lo","buy"),"gold",function(){ if(!C.spend(w.cost)){ C.poor(w.cost); return; } var s=load(); s.own.push(w.k); s.w=w.k; save(s); close(); try{ A.confetti(); A.notify("success"); }catch(e){} A.toast(w.e+" "+w.n+" "+L("mil gaya!","unlocked!")); menu(); }));
    r.appendChild(B(L("Baad me","Later"),"",function(){ close(); })); sh.appendChild(r); }); }
function safety(go){ var st=load(); if(st.safe){ go(); return; }
  A.sheet(function(sh,close){ sh.appendChild(el("div",null,"📸⚠️")).style.fontSize="2.4rem"; sh.appendChild(el("h3",null,L("Khelne se pehle","Before you play")));
    var ul=el("div","cwsafe"); [L("🎮 Ye sirf khel hai — kisi ko sach me mat maaro.","🎮 It's only a game — never hit anyone for real."),L("📱 Phone mat phenko, haath se pakde raho.","📱 Never throw your phone — keep a grip on it."),L("🏠 Ghar ke andar, dost ki marzi se. Sadak / school / public jagah nahi.","🏠 Indoors, with your friends' OK. Not on streets, at school or in public."),L("🔒 Camera ki tasveer kahin upload nahi hoti.","🔒 Camera images are never uploaded.")].forEach(function(x){ ul.appendChild(el("p",null,x)); }); sh.appendChild(ul);
    var r=B("✅ "+L("Samajh gaya, chalo!","Got it, let's go!"),"gold",function(){ var s=load(); s.safe=1; save(s); close(); go(); }); r.style.cssText+="width:100%;margin-top:10px"; sh.appendChild(r); }); }

/* ---------------- 🌐 room (Dost se Jung) ---------------- */
var NET={code:"",pid:"",seat:-1,n:0,tm:0,on:false,
  post:function(u,b){ return fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b||{})}).then(function(r){ return r.json(); }); },
  send:function(d){ if(!NET.code) return; NET.post("/api/room/send",{code:NET.code,pid:NET.pid,d:d}).then(function(r){ if(r&&!r.ok&&r.error==="busy") setTimeout(function(){ NET.send(d); },900); }).catch(function(){ setTimeout(function(){ NET.send(d); },1200); }); },
  start:function(onEv){ NET.onEv=onEv; if(NET.on) return; NET.on=true; clearTimeout(NET.tm); NET.tick(); },
  stopPoll:function(){ NET.on=false; clearTimeout(NET.tm); },
  tick:function(){ if(!NET.on||!NET.code) return; NET.post("/api/room/poll",{code:NET.code,pid:NET.pid,since:NET.n}).then(function(r){
      if(!NET.on) return; if(r&&r.ok){ NET.room=r; var from=r.from|0; (r.ev||[]).forEach(function(e,k){ var ix=from+k; if(ix<NET.n) return; NET.n=ix+1; try{ if(e&&e.d&&e.d.t==="sig"&&e.d.h&&e.d.h.length===27) SIG.all[e.s]={h:e.d.h.map(function(v){ return +v||0; }),c:/^#[0-9a-f]{6}$/i.test(e.d.c||"")?e.d.c:"#888888"}; }catch(x){} try{ NET.onEv&&NET.onEv(e,r); }catch(x){} }); if(!(r.ev||[]).length) NET.n=Math.max(NET.n,from); try{ NET.onEv&&NET.onEv(null,r); }catch(x){} }
      else if(r&&r.error==="nahi_mila"){ NET.on=false; A.toast("⚠️ "+L("Room khatam ho gaya","The room has ended")); return; }
      NET.tm=setTimeout(NET.tick,document.hidden?3000:(G&&G.mode==="jung"?700:1300)); }).catch(function(){ NET.tm=setTimeout(NET.tick,2500); }); }};
function myName(){ var n=""; try{ n=(JSON.parse(localStorage.getItem("asb_session")||"{}")||{}).name||""; }catch(e){} return (n||L("Khiladi","Player")).slice(0,14); }
function jungSheet(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"⚔️ "+L("Dost se Jung","Friend Battle")));
    sh.appendChild(el("p","mut small",L("Dono ke paas apna phone ho. Ek room banaye, doosra 5 akshar ka code daale. Phir ek doosre ko camera me dekh kar maaro — jiski jaan pehle khatam, wo round haara. 3 me se 2 round jeeto.","Both need a phone. One creates a room, the other enters the 5-letter code. Then hit each other on camera — whoever runs out of health loses the round. Best of 3.")));
    var c=B("➕ "+L("Room banao","Create room"),"gold",function(){ close(); createRoom(2,{}); }); c.style.cssText+="width:100%"; sh.appendChild(c);
    var inp=document.createElement("input"); inp.className="ldcode"; inp.maxLength=5; inp.placeholder="ABCDE"; inp.autocapitalize="characters"; inp.addEventListener("input",function(){ inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,""); }); sh.appendChild(inp);
    var j=B("🔗 "+L("Code se judo","Join with code"),"vio",function(){ if(inp.value.length<5){ A.toast(L("Poore 5 akshar daalo","Enter all 5 letters")); return; } close(); joinRoom(inp.value); }); j.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(j); }); }
function createRoom(mx,cfg){ A.toast("⏳ "+L("Room ban raha hai…","Creating room…")); NET.cfg=cfg||{}; NET.max=mx||2;
  NET.post("/api/room/new",{game:"cam",max:mx||2,name:pName(),cfg:cfg||{}}).then(function(r){ if(!r||!r.ok){ A.toast("⚠️ "+L("Abhi room nahi bana — thodi der baad","Couldn't create a room — try again soon")); return; }
    NET.code=r.code; NET.pid=r.pid; NET.seat=0; NET.n=0; lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); }
function joinRoom(code){ NET.post("/api/room/join",{code:code,game:"cam",name:pName()}).then(function(r){
    if(!r||!r.ok){ A.toast("⚠️ "+(r&&r.error==="bhara"?L("Room bhar gaya / jung shuru ho chuki","Room is full / already started"):r&&r.error==="busy"?L("Server thoda busy hai — 5 sec baad dobara","Server is busy — try again in 5 sec"):L("Ye code nahi mila — dobara dekho","Code not found — check again"))); return; }
    NET.code=r.code; NET.pid=r.pid; NET.seat=r.seat; NET.n=0; NET.cfg=r.cfg||{}; NET.max=r.max||2; lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); }
function lobby(){ var tm=NET.cfg&&NET.cfg.m==="team", title=tm?"👥 "+L("Team Jung 2 vs 2","Team Battle 2 vs 2"):"⚔️ "+L("Dost se Jung","Friend Battle");
  var b=screenB(); b.appendChild(A.head(title,function(){ NET.stopPoll(); menu(); },null,["cw2_icon","📸"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var bx=el("div","ldlob"+(tm?" tm":"")); sc.appendChild(bx);
  bx.appendChild(el("small",null,L("Room ka code","Room code"))); bx.appendChild(el("b","ldbig",NET.code));
  var sr=el("div","ldrow"); sr.appendChild(B("📋 Copy","",function(){ try{ navigator.clipboard.writeText(NET.code); A.toast("✅ "+L("Code copy ho gaya","Code copied")); }catch(e){} }));
  sr.appendChild(B("📤 "+L("Dost ko bhejo","Send to friend"),"gold",function(){ var txt=(tm?"📸👥 "+L("Camera War Team Jung (2 vs 2)! Code: ","Camera War Team Battle (2 vs 2)! Code: "):"📸⚔️ "+L("Camera War me mujhse lado! Code: ","Fight me in Camera War! Code: "))+NET.code+" 👉 https://asbrewards.online/tn/games?cam="+NET.code;
    if(navigator.share) navigator.share({text:txt}).catch(function(){}); else { try{ navigator.clipboard.writeText(txt); A.toast("✅ "+L("Link copy ho gaya","Link copied")); }catch(e){} } })); bx.appendChild(sr);
  var list=el("div",tm?"ldteams":"ldseats"); bx.appendChild(list); var st=el("p","mut small",""); bx.appendChild(st);
  var scb=B("",SIG.all[NET.seat]?"":"vio",function(){ sigScan(function(){ scPaint(); }); }); scb.style.cssText+="width:100%;margin-top:8px"; bx.appendChild(scb);
  function scPaint(){ var ok=!!SIG.all[NET.seat]; scb.textContent=ok?"✅ "+L("Kapda scan ho gaya — dobara karo","Outfit scanned — scan again"):"👕 "+L("Apna kapda scan karo (zaroori)","Scan your outfit (needed)"); scb.className="btn"+(ok?"":" vio"); }
  bx.appendChild(el("p","mut small cwsignote",L("👕 Sab apna kapda scan karein — phir camera me har khiladi ke upar uska NAAM, jaan aur doori dikhegi (Free Fire jaisa). Jo scan nahi hua wo 'Khiladi nahi' — us par goli nahi lagti.","👕 Everyone scans their outfit — then each player's NAME, health and distance float above them on camera. Anyone not scanned shows as 'Not a player' and can't be hit.")));
  (function(){ var sv=sigLoad(); if(sv){ setTimeout(function(){ sigSend(sv); scPaint(); },600); } })(); scPaint();
  if(tm) bx.appendChild(el("p","mut small",L("🔵 Neela team: 1st aur 3rd khiladi · 🔴 Laal team: 2nd aur 4th. Apni team ke rang ka kapda pehno to sathi ko goli nahi lagegi.","🔵 Blue: 1st & 3rd player · 🔴 Red: 2nd & 4th. Wear your team colour so teammates don't get hit.")));
  if(NET.seat===0){ var go=B("▶ "+L(tm?"Team jung shuru karo":"Jung shuru karo",tm?"Start team battle":"Start battle"),"gold",function(){ var r=NET.room||{}; if(!r.seats||r.seats.length<2){ A.toast(L("Pehle dost ko judne do","Wait for your friend to join")); return; }
      NET.send({t:"start",names:r.seats.map(function(x){ return x.n; }),team:tm?1:0}); }); go.style.cssText+="width:100%;margin-top:10px"; bx.appendChild(go); }
  function seatRow(x,i){ var row=el("div","ldseat"); row.style.setProperty("--c",tm?TCOL[i%2][2]:(i?"#ff3d71":"#22c55e")); row.appendChild(el("i")); row.appendChild(el("b",null,x.n+(i===NET.seat?" ("+L("aap","you")+")":"")));
    var sg=SIG.all[i], sw=el("span","ldsig"+(sg?" ok":"")); if(sg){ sw.style.setProperty("--k",sg.c); sw.title=L("Kapde ka rang","Outfit colour"); sw.textContent="👕"; } else sw.textContent="⏳ "+L("scan baaki","not scanned"); row.appendChild(sw); return row; }
  NET.start(function(e,r){ if(!e){ list.textContent=""; var seats=r.seats||[];
      if(tm){ [0,1].forEach(function(t){ var col=el("div","ldtm"); col.style.setProperty("--c",TCOL[t][2]); var h=el("h4"); h.appendChild(uiI(t?"tb_red":"tb_blue",30)); h.appendChild(el("span",null,L(TCOL[t][0]+" team",TCOL[t][1]+" team"))); col.appendChild(h);
          seats.forEach(function(x,i){ if(i%2===t) col.appendChild(seatRow(x,i)); }); if(!seats.some(function(x,i){ return i%2===t; })) col.appendChild(el("small","mut","⏳ "+L("khaali","empty"))); list.appendChild(col); }); }
      else seats.forEach(function(x,i){ list.appendChild(seatRow(x,i)); });
      var mx=r.max||NET.max||2;
      st.textContent=NET.seat===0?(seats.length<2?L("Dost ke judne ka intezaar… ⏳","Waiting for your friend… ⏳"):(tm&&seats.length<mx?seats.length+"/"+mx+" "+L("khiladi — 4 ho jaayein to behtar, abhi bhi shuru kar sakte ho","players — 4 is best, but you can start now"):L("Sab aa gaye! Shuru karo 🔥","Everyone's here! Start 🔥"))):L("Host jung shuru karega… ⏳","Waiting for the host to start… ⏳"); return; }
    if(e.d&&e.d.t==="start"){ var names=(e.d.names||[]).map(function(x){ return String(x).slice(0,16); });
      if(e.d.team) play("team",{names:names}); else { var nm=names[NET.seat?0:1]||L("Dost","Friend"); play("jung",{foe:String(nm).slice(0,14)}); } return; }
    if(G&&(G.mode==="jung"||G.mode==="team")) G.onNet(e); }); }

/* ---------------- 📱 jhukaav (phone ghuma kar dekho) ---------------- */
var ORI={on:false,yaw:0,pitch:0,ok:false,base:null,last:0};
function onOri(ev){ if(ev.alpha==null&&ev.beta==null) return; var so=(screen.orientation&&screen.orientation.angle)||window.orientation||0;
  var yaw=-(ev.alpha||0), pitch=(ev.beta||0)-90; if(so===90||so===-90||so===270){ yaw=-(ev.alpha||0)-so; pitch=(Math.abs(ev.gamma||0)-90)*(so===90?1:-1)*((ev.gamma||0)<0?-1:1); }
  if(ORI.base==null) ORI.base=yaw; ORI.yaw=yaw-ORI.base; ORI.pitch=clamp(pitch,-70,70); ORI.ok=true; ORI.last=now(); }
function oriStart(){ ORI.base=null; ORI.ok=false; var add=function(){ window.removeEventListener("deviceorientation",onOri,true); window.addEventListener("deviceorientation",onOri,true); };
  try{ if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==="function") DeviceOrientationEvent.requestPermission().then(function(p){ if(p==="granted") add(); }).catch(function(){}); else add(); }catch(e){ add(); } }

/* ---------------- 🔴 reel record ---------------- */
var REC={mr:null,chunks:[],t0:0};
function recStart(cv){ if(REC.mr) return; try{ var vs=cv.captureStream(30), as=SND.stream(), st=new MediaStream(vs.getVideoTracks().concat(as?as.getAudioTracks():[]));
    var mt=["video/mp4;codecs=avc1","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].filter(function(x){ try{ return MediaRecorder.isTypeSupported(x); }catch(e){ return false; } })[0]||"";
    var mr=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:3500000}:undefined); REC.chunks=[]; mr.ondataavailable=function(e){ if(e.data&&e.data.size) REC.chunks.push(e.data); };
    mr.onstop=function(){ var type=(mr.mimeType||"video/webm").split(";")[0], ext=type.indexOf("mp4")>=0?"mp4":"webm", blob=new Blob(REC.chunks,{type:type}); REC.chunks=[]; if(REC.silent){ REC.silent=false; return; } recDone(blob,ext); };
    mr.start(500); REC.mr=mr; REC.t0=now(); }catch(e){ A.toast("⚠️ "+L("Is phone me record nahi chalta — screen recorder use karo","Recording isn't supported here — use your screen recorder")); } }
function recStop(silent){ if(!REC.mr) return; REC.silent=!!silent; try{ REC.mr.stop(); }catch(e){} REC.mr=null; }
function recDone(blob,ext){ var name="camera-war-"+Date.now()+"."+ext;
  try{ var f=new File([blob],name,{type:blob.type}); if(navigator.canShare&&navigator.canShare({files:[f]})){ navigator.share({files:[f],text:"📸⚔️ Camera War — asbrewards.online/games"}).catch(function(){ dl(); }); return; } }catch(e){}
  dl(); function dl(){ try{ var u=URL.createObjectURL(blob), a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(u); a.remove(); },4000); A.toast("✅ "+L("Reel save ho gayi — gallery / Downloads me dekho","Reel saved — check your gallery / Downloads")); }catch(e){} } }

/* ---------------- 📷 v70: camera ki ijazat — saaf samjhao, kahin bhi atke nahi ---------------- */
function envNow(){ var ua=navigator.userAgent||"", m=/ASBGamesApp\/([0-9.]+)/.exec(ua), tg=false; try{ tg=!!(window.Telegram&&Telegram.WebApp&&Telegram.WebApp.initData); }catch(e){}
  return {tg:tg,app:!!m,appV:m?parseFloat(m[1]):0,ios:/iPhone|iPad|iPod/.test(ua)}; }
function policyBlocked(){ try{ var fp=document.permissionsPolicy||document.featurePolicy; if(fp&&fp.allowsFeature) return !fp.allowsFeature("camera"); }catch(e){} return false; }
function openChrome(){ var u="https://asbrewards.online/tn/games?g=cam"; try{ if(window.Telegram&&Telegram.WebApp&&Telegram.WebApp.openLink){ Telegram.WebApp.openLink(u,{try_browser:"chrome"}); return; } }catch(e){} location.href=u; }
function camHelp(err,retry){ var g=G; if(!g) return; var old=g.wrap.querySelector(".cwnc"); if(old) old.remove();
  var nm=String((err&&(err.name||err.message))||err||""), E=envNow(), s=el("div","cwnc"), why, steps;
  if(nm==="policy") why=L("Purana page khula tha — dobara kholo","An old copy of the page was open — reopen it");
  else if(/NotAllowed|Permission|Security/i.test(nm)) why=L("Camera ki ijazat band hai","Camera permission is off");
  else if(/NotFound|Overconstrained|DevicesNotFound/i.test(nm)) why=L("Is phone me camera nahi mila","No camera found on this phone");
  else if(/NotReadable|TrackStart|Abort/i.test(nm)) why=L("Camera koi aur app chala raha hai — use band karke aao","Another app is using the camera — close it and come back");
  else why=L("Yahan camera nahi khul raha","The camera can't open here");
  if(E.app&&E.appV<1.1) steps=[L("Aapka ASB Games app purana hai — naye me camera chalta hai","Your ASB Games app is old — the new one supports the camera"),L("'📲 Naya app' dabao → purana hatao → naya install karo","Tap '📲 New app' → uninstall the old one → install the new one")];
  else if(E.app) steps=[L("Phone Settings → Apps → ASB Games → Permissions → Camera → Allow","Phone Settings → Apps → ASB Games → Permissions → Camera → Allow"),L("Wapas aakar '🔄 Dobara' dabao","Come back and tap '🔄 Try again'")];
  else if(E.tg) steps=[L("Telegram pooche 'camera use karne dein?' to Allow dabao","When Telegram asks to use the camera, tap Allow"),L("Na pooche to: Phone Settings → Apps → Telegram → Permissions → Camera → Allow","If it doesn't ask: Phone Settings → Apps → Telegram → Permissions → Camera → Allow"),L("Phir bhi na chale to '🌐 Chrome me kholo' — wahan pakka chalta hai","Still stuck? '🌐 Open in Chrome' — it always works there")];
  else if(E.ios) steps=[L("iPhone Settings → Safari → Camera → Allow","iPhone Settings → Safari → Camera → Allow"),L("Page reload karke '🔄 Dobara' dabao","Reload and tap '🔄 Try again'")];
  else steps=[L("Upar address bar me 🔒 (ya ⓘ) dabao → Permissions → Camera → Allow","Tap 🔒 (or ⓘ) in the address bar → Permissions → Camera → Allow"),L("Page reload karke '🔄 Dobara' dabao","Reload the page and tap '🔄 Try again'")];
  s.appendChild(el("div","cwncic","📷")); s.appendChild(el("h3",null,why));
  var ol=el("ol","cwncs"); steps.forEach(function(t){ ol.appendChild(el("li",null,t)); }); s.appendChild(ol);
  var r=el("div","cwncb");
  r.appendChild(B("🔄 "+L("Dobara","Try again"),"gold",function(){ s.remove(); if(nm==="policy"){ location.reload(); return; } retry&&retry(); }));
  if(E.app&&E.appV<1.1) r.appendChild(B("📲 "+L("Naya app","New app"),"",function(){ location.href="/ASB-Games-beta.apk"; }));
  else if(E.tg) r.appendChild(B("🌐 "+L("Chrome me kholo","Open in Chrome"),"",openChrome));
  s.appendChild(r);
  var r2=el("div","cwncb"); r2.appendChild(B("🥫 "+L("Bina camera: Dibba","No camera: Cans"),"",function(){ play("dibba"); })); r2.appendChild(B("🤖 Robot","",function(){ play("robot"); })); s.appendChild(r2);
  s.appendChild(el("small","cwncf","🔒 "+L("Camera ki tasveer phone se bahar nahi jaati.","Camera images never leave your phone.")));
  g.wrap.appendChild(s); }
/* pehli baar: ek tap se camera maango (tap ke bina kai phone camera / video rok dete hain) */
function camAsk(go){ var g=G; if(!g) return; var s=el("div","cwnc cwask"); s.appendChild(el("div","cwncic","📸"));
  s.appendChild(el("h3",null,L("Camera on karo","Turn on the camera")));
  s.appendChild(el("p","mut",L("Dost ko camera me dekh kar maaroge. Phone ijazat maange to 'Allow' dabana. Video kahin nahi jaata — sab phone ke andar.","You'll aim at friends through the camera. When the phone asks, tap 'Allow'. Nothing is uploaded — it all stays on your phone.")));
  var b=B("📷 "+L("Camera chalu karo","Start camera"),"gold",function(){ s.remove(); SND.unlock(); go(); }); b.style.cssText+="width:100%;margin-top:10px"; s.appendChild(b); g.wrap.appendChild(s); }

/* ---------------- 🎬 khel ---------------- */
function play(mode,opt){ opt=opt||{};
  var b=body(); if(!b){ A.screen("camw"); b=body(); } if(RAF) cancelAnimationFrame(RAF); RAF=0; camStop(); recStop(true); if(G){ try{ G.off&&G.off(); }catch(e){} } b.textContent="";
  var st=load(), w=wGet(st.w); if(!wOpen(w,st)) w=W[0];
  land(true); var wrap=el("div","cwst lnd"); b.appendChild(wrap);
  var video=document.createElement("video"); video.className="cwv"; video.setAttribute("playsinline",""); video.setAttribute("webkit-playsinline",""); video.muted=true; video.autoplay=true; wrap.appendChild(video);
  var cv=document.createElement("canvas"); cv.className="cwc"; wrap.appendChild(cv); var c=cv.getContext("2d");
  var hud=el("div","cwhud"); wrap.appendChild(hud);
  G={mode:mode,w:w,st:st,wrap:wrap,cv:cv,c:c,video:video,cam:false,W:0,H:0,dpr:1,t:0,lt:now(),
     ammo:w.mag,rel:0,last:0,fire:false,kick:0,flash:0,shake:0,red:0,white:0,slowT:0,
     fx:[],fxs:[],txt:[],pr:[],tr:[],shells:[],souls:[],feed:[],per:[],pid:1,lastDet:0,detFail:0,ai:"",
     hp:100,maxHp:100,score:0,kos:0,dmg:0,combo:0,comboT:0,done:false,pause:false,aimX:null,aimY:null,
     yaw:0,pitch:0,drag:null,en:[],wave:[],lv:st.lv,portal:null,pick:[],foe:opt.foe||"",foeHp:100,round:1,rw:[0,0],rs:0,shield:0,cd:0,tm:0,emo:[],
     cans:[],dlv:st.dlv,lives:0,tEnd:0,hits:0,med:0,gren:0,healT:0,arm:0,box:[],ads:false,thp:[100,100],tmax:[100,100],myTeam:0,names:[],pend:null,edge:null};
  var g=G;
  function size(){ var dpr=Math.min(1.5,window.devicePixelRatio||1), r=wrap.getBoundingClientRect(); g.W=Math.max(200,r.width); g.H=Math.max(200,r.height); g.dpr=dpr; cv.width=g.W*dpr|0; cv.height=g.H*dpr|0; }
  size(); var ro=function(){ size(); }; window.addEventListener("resize",ro); g.off=function(){ window.removeEventListener("resize",ro); };
  SND.load();

  /* HUD — upar */
  var top=el("div","cwtop"); hud.appendChild(top);
  var x=el("button","cwb cwx pgi pgi-close",""); x.type="button"; x.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} if(mode==="jung"&&!g.done) NET.send({t:"bye"}); stop(); menu(); }); top.appendChild(x);
  var info=el("div","cwinfo"); top.appendChild(info);
  var bs=el("div","cwbs"); top.appendChild(bs);
  var rb=el("button","cwb cwrec pgi pgi-rec",""); rb.type="button"; rb.title="Record"; rb.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} if(REC.mr){ recStop(false); rb.classList.remove("on"); } else { recStart(cv); if(REC.mr){ rb.classList.add("on"); A.toast("🔴 "+L("Reel record ho rahi hai — dobara dabao to save","Recording — tap again to save")); } } }); bs.appendChild(rb);
  var fb=el("button","cwb pgi pgi-flip",""); fb.type="button"; fb.title="Flip"; fb.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} startCam(CAMS.face==="user"?"environment":"user"); }); bs.appendChild(fb);
  var sb=el("button","cwb pgi "+(SND.mute?"pgi-mute":"pgi-snd"),""); sb.type="button"; sb.addEventListener("click",function(){ SND.mute=!SND.mute; sb.classList.toggle("pgi-mute",SND.mute); sb.classList.toggle("pgi-snd",!SND.mute); var s=load(); s.mute=SND.mute?1:0; save(s); }); bs.appendChild(sb);
  SND.mute=!!st.mute; sb.classList.toggle("pgi-mute",SND.mute); sb.classList.toggle("pgi-snd",!SND.mute);
  var eb=el("button","cwb cwset",""); eb.type="button"; eb.title=L("Button set karo","Arrange buttons"); eb.appendChild(uiI("b_set",34)); eb.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} if(!g.P||g.P.edit) return; g.pause=true; g.fire=false; hudEditor(g.P,wrap,function(){ g.pause=false; }); }); bs.appendChild(eb);
  var feed=el("div","cwfeed"); hud.appendChild(feed); g.feedEl=feed;
  /* v79 HUD — Free Fire jaisa: buttons apni jagah (⚙ se khiskao, size, dikhna), upar daayein 2 bandook */
  var pick=el("div","cwpick"); hud.appendChild(pick);
  var msg=el("div","cwmsg"); hud.appendChild(msg);
  hud.appendChild(rotHint());
  var open0=W.filter(function(z){ return wOpen(z,st); }).map(function(z){ return z.k; });
  var sl=Array.isArray(st.sl)&&st.sl.length===2?st.sl.slice():[w.k,w.k==="pistol"?"chappal":"pistol"], si=st.si===1?1:0;
  sl=sl.map(function(k,i){ return open0.indexOf(k)>=0?k:(i?"chappal":"pistol"); }); sl[si]=w.k; if(sl[0]===sl[1]) sl[1-si]=w.k==="pistol"?"chappal":"pistol";
  function down(){ SND.unlock(); g.fire=true; g.aimX=g.aimY=null; tryFire(); }
  function up(){ g.fire=false; }
  var P=buildPad(hud,mode,{down:function(id){ SND.unlock(); pick.classList.remove("on");
      if(id==="fire"||id==="fire2") down(); else if(id==="aim"){ g.ads=!g.ads; wrap.classList.toggle("ads",g.ads); P.b.aim.classList.toggle("on",g.ads); SND.play("lock"); }
      else if(id==="rel") reload(); else if(id==="med") medUse(); else if(id==="gren") grenThrow(); },
    up:function(id){ if(id==="fire"||id==="fire2") up(); },
    slotTap:function(i){ pick.classList.remove("on"); if(i===si){ if(g.ammo<g.w.mag) reload(); return; } si=i; setW(wGet(sl[i])); },
    slotHold:function(i){ openPick(i); }});
  g.P=P; var am=P.am;
  function saveSl(){ var s2=load(); s2.sl=sl.slice(); s2.si=si; save(s2); }
  function paintW(){ P.slots(sl,si); }
  function paintAm(){ am.textContent=""; if(g.rel>0){ am.appendChild(el("b",null,"🔄 "+L("Reload…","Reloading…"))); }
    else { var row=el("div","cwpips"); var n=g.w.mag; if(n<=12){ for(var i=0;i<n;i++){ row.appendChild(el("i",i<g.ammo?"":"x")); } } else { row.appendChild(el("b",null,g.ammo+" / "+n)); var br=el("u"); br.style.width=Math.round(g.ammo/n*100)+"%"; row.appendChild(br); } am.appendChild(row); }
    am.classList.toggle("low",g.rel<=0&&g.ammo<=Math.ceil(g.w.mag/4)); }
  g.ring=P.b.fire.querySelector(".cwring"); paintW(); paintAm();
  function setW(n){ g.w=n; g.ammo=n.mag; g.rel=0; sl[si]=n.k; var s2=load(); s2.w=n.k; save(s2); saveSl(); paintW(); paintAm(); SND.play(n.t==="gun"?"akpull":"reload"); pick.classList.remove("on"); }
  function openPick(i){ var s3=load(), open=W.filter(function(z){ return wOpen(z,s3); }); if(pick.classList.contains("on")&&pick.dataset.i===String(i)){ pick.classList.remove("on"); return; } pick.textContent=""; pick.dataset.i=String(i);
    pick.appendChild(el("b","cwpkh","🔫 "+(i+1)));
    open.forEach(function(z){ var bt=el("button","cwpk"+(z.k===sl[i]?" on":"")); bt.type="button"; bt.appendChild(wIcon(z,"cwico")); bt.appendChild(el("small",null,z.n)); bt.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} if(sl[1-i]===z.k) sl[1-i]=sl[i]; si=i; setW(z); }); pick.appendChild(bt); });
    pick.classList.add("on"); }
  /* screen par tap = vaar. Robot mode me (bina sensor) ungli ghasite = ghoomo. Dibba me jahan tap wahan goli */
  cv.addEventListener("pointerdown",function(e){ SND.unlock(); pick.classList.remove("on"); var r=cv.getBoundingClientRect();
    if(mode==="dibba"){ g.aimX=e.clientX-r.left; g.aimY=e.clientY-r.top; g.fire=true; tryFire(); return; }
    if(mode==="robot"&&!ORI.ok){ g.drag={x:e.clientX,y:e.clientY,yaw:g.yaw,pitch:g.pitch,t:now(),moved:false}; return; } g.fire=true; tryFire(); });
  cv.addEventListener("pointermove",function(e){ if(mode==="dibba"&&g.fire){ var r=cv.getBoundingClientRect(); g.aimX=e.clientX-r.left; g.aimY=e.clientY-r.top; return; }
    var d=g.drag; if(!d) return; var dx=e.clientX-d.x, dy=e.clientY-d.y; if(Math.abs(dx)+Math.abs(dy)>8) d.moved=true; g.yaw=d.yaw-dx*.25; g.pitch=clamp(d.pitch+dy*.2,-50,50); });
  cv.addEventListener("pointerup",function(){ var d=g.drag; g.drag=null; g.fire=false; if(d&&!d.moved&&now()-d.t<350) tryFire(); });
  cv.addEventListener("pointercancel",function(){ g.drag=null; g.fire=false; });
  g.paintAm=paintAm; g.msg=function(m,ms){ msg.textContent=m; msg.classList.add("on"); clearTimeout(g.mt); g.mt=setTimeout(function(){ msg.classList.remove("on"); },ms||1800); };
  g.info=info;

  function startCam(face){ g.cam=false;
    if(policyBlocked()){ var tried=0; try{ tried=+sessionStorage.getItem("cw_rl")||0; }catch(e){}
      if(!tried){ try{ sessionStorage.setItem("cw_rl","1"); sessionStorage.setItem("cw_auto",mode); }catch(e){} g.msg("🔄 "+L("Naya version la rahe hain…","Loading the new version…"),3000); setTimeout(function(){ location.reload(); },600); return Promise.resolve(); }
      if(mode!=="robot"&&mode!=="dibba") camHelp("policy",function(){ startCam(face); }); return Promise.resolve(); }
    return camStart(video,face).then(function(){ g.cam=true; g.mirror=CAMS.face==="user"; video.classList.toggle("mir",g.mirror); var s=load(); if(!s.camOk){ s.camOk=1; save(s); } try{ sessionStorage.removeItem("cw_rl"); }catch(e){} })
      .catch(function(e){ g.cam=false; var nm=String(e&&e.name||e);
        if(mode==="robot"||mode==="dibba"){ if(/NotAllowed|Permission/i.test(nm)) g.msg("📷 "+L("Camera band hai — bina camera bhi khel sakte ho","Camera is off — you can still play"),2600); return; }
        camHelp(e,function(){ startCam(face); }); }); }
  g.startCam=startCam;
  var face=mode==="masti"?CAMS.face:"environment";
  if(mode==="masti"||mode==="jung"||mode==="team"){ if(st.camOk) startCam(face); else camAsk(function(){ startCam(face); }); }
  else if(st.camOk) startCam(face); /* robot / dibba: camera ho to AR jaisa, warna 3D background */

  if(mode==="masti"||mode==="jung"||mode==="team"){ g.ai="load"; info.textContent="🧠 "+L("AI aankh shuru ho rahi hai… (pehli baar ~6 MB)","Starting AI vision… (first time ~6 MB)");
    POSE.load().then(function(){ g.ai="ok"; g.msg("✅ "+L("AI aankh taiyaar — dost ko camera me lao!","AI vision ready — bring a friend into view!"),2600); paintInfo(); })
      .catch(function(){ g.ai="off"; g.msg("⚠️ "+L("AI aankh nahi chali — seedha mode: nishana dost par rakh kar maaro (imaandaari se 😄)","AI vision didn't load — simple mode: aim at your friend and fire (play fair 😄)"),5000); paintInfo(); }); }
  if(mode==="robot"){ oriStart(); robotLevel(); setTimeout(function(){ if(G===g&&!ORI.ok) g.msg("👆 "+L("Ungli ghasite kar idhar-udhar dekho (phone ka sensor nahi mila)","Drag to look around (no motion sensor)"),3500); },1500); }
  if(mode==="masti"){ g.gren=3; }
  if(mode==="team"){ g.names=opt.names||[]; g.myTeam=NET.seat%2; var tn=[0,0]; g.names.forEach(function(x,i){ tn[i%2]++; }); g.tmax=[Math.max(1,tn[0])*100,Math.max(1,tn[1])*100]; g.thp=g.tmax.slice(); g.rw=[0,0]; g.onNet=teamNet; teamRound(true); }
  if(mode==="jung"||mode==="team"){ if(mode==="jung"){ g.foeHp=100; g.onNet=jungNet; jungRound(true); }
    var er=el("div","cwemo"); ["😂","😡","🔥","👋","😎"].forEach(function(e){ var x2=el("button",null,e); x2.type="button"; x2.addEventListener("click",function(){ NET.send({t:"emo",e:e}); g.emo.push({e:e,t0:now(),x:.5}); }); er.appendChild(x2); }); hud.appendChild(er); }
  if(mode==="dibba") dibbaStart();
  P.cnt(g.med,g.gren); paintInfo();
  g.lt=now(); RAF=requestAnimationFrame(loop);
}
function paintInfo(){ var g=G; if(!g||!g.info) return; var s="";
  if(g.mode==="masti") s="💀 "+g.kos+"  ·  💥 "+g.dmg+(g.ai==="off"?"  ·  "+L("seedha mode","simple mode"):"");
  else if(g.mode==="robot") s="🤖 L"+g.lv+"  ·  👾 "+g.en.filter(function(e){ return !e.dead; }).length+"+"+g.wave.length;
  else if(g.mode==="jung") s="⚔️ "+L("Round ","Round ")+g.round+"  ·  "+g.rw[0]+" - "+g.rw[1];
  else if(g.mode==="team") s="👥 "+L("Round ","Round ")+g.round+"  ·  🔵 "+g.rw[0]+" - "+g.rw[1]+" 🔴";
  else if(g.mode==="dibba") s="🥫 L"+g.dlv+"  ·  ⭐ "+g.hits+"  ·  "+"❤️".repeat(Math.max(0,g.lives));
  g.info.textContent=s; }
/* kill feed (upar baayein) */
function feedAdd(txt){ var g=G; if(!g||!g.feedEl) return; var d=el("div","cwfd",txt); g.feedEl.insertBefore(d,g.feedEl.firstChild); while(g.feedEl.children.length>3) g.feedEl.removeChild(g.feedEl.lastChild); setTimeout(function(){ d.classList.add("out"); setTimeout(function(){ d.remove(); },400); },3200); }
/* ---------------- 🔥 vaar ---------------- */
/* nishana: beech ka (masti / jung / robot) ya ungli wali jagah (dibba) */
function aimPt(){ var g=G; return g.aimX!=null?[g.aimX,g.aimY]:[g.W/2,g.H/2]; }
function tryFire(){ var g=G; if(!g||g.done||g.pause) return; var w=g.w, t=now();
  if((g.mode==="jung"||g.mode==="team")&&(g.cd>0||g.rs!==1)) return; if(g.healT) return;
  if(g.rel>0) return; if(t-g.last<w.rate) return;
  if(g.ammo<=0){ SND.play("empty"); reload(); return; }
  g.last=t; g.ammo--; g.kick=1; try{ if(navigator.vibrate) navigator.vibrate(w.t==="gun"?(w.k==="shotgun"||w.k==="sniper"?40:18):10); }catch(e){}
  var ap=aimPt(), cx=ap[0], cy=ap[1], m=g.mz||[g.W*.74,g.H*.8];
  if(w.t==="throw"){ SND.play(w.rk?"rocket":"throw"); g.pr.push({x0:m[0],y0:m[1],x1:cx,y1:cy,t0:t,dur:w.rk?330:(g.mode==="dibba"?200:300),w:w,rot:Math.random()*6}); }
  else { SND.play(w.snd); g.flash=1; if(w.t==="gun"&&g.ej) shell();
    var pts=[[cx,cy]]; if(w.pel){ pts=[]; for(var i=0;i<w.pel;i++){ var a=Math.random()*Math.PI*2, r=Math.sqrt(Math.random())*w.spread*Math.min(g.W,g.H); pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]); } }
    pts.forEach(function(p){ g.tr.push({x0:m[0],y0:m[1],x1:p[0],y1:p[1],t0:t,beam:w.t==="beam",col:w.col}); impact(p[0],p[1],w,w.dmg); }); }
  if(g.ammo<=0) setTimeout(reload,180);
  g.paintAm(); }
function reload(){ var g=G; if(!g||g.rel>0) return; g.rel=g.w.rel; SND.play(g.w.k==="ak"?"akpull":"reload"); g.paintAm(); }
/* khaali kartoos — bahar udte hain, tan-tan girte hain */
function shell(){ var g=G, s=Math.min(g.W,g.H)/390; g.shells.push({x:g.ej[0],y:g.ej[1],vx:(2.5+Math.random()*2.5)*s,vy:-(5+Math.random()*3)*s,r:Math.random()*3,vr:(Math.random()-.5)*.6,t0:now(),snd:0,big:g.w.k==="shotgun"});
  if(g.shells.length>24) g.shells.shift(); }

/* ---------------- 🩹 v70: chot ke nishaan — dost ke sharir par chipke, uske saath hilein ---------------- */
var ANCH=[0,2,5,9,10,11,12,13,14,15,16,23,24,25,26];
function pSW(p){ var P=p.P; return Math.max(30,Math.hypot(P[11].x-P[12].x,P[11].y-P[12].y)||60); }
function anchorOf(p,x,y){ var P=p.P; if(!P) return null; var sw=pSW(p), best=-1, bd=1e9; ANCH.forEach(function(i){ var q=P[i]; if(!q||q.v<.3) return; var d=Math.hypot(q.x-x,q.y-y); if(d<bd){ bd=d; best=i; } }); if(best<0) return null; return {i:best,dx:(x-P[best].x)/sw,dy:(y-P[best].y)/sw}; }
function stick(p,x,y,type,o){ var a=anchorOf(p,x,y); if(!a) return; a.type=type; a.t0=now(); a.rot=(Math.random()-.5)*1.4; a.s=.85+Math.random()*.35; if(o) for(var k in o) a[k]=o[k]; p.stk=p.stk||[]; p.stk.push(a); if(p.stk.length>18) p.stk.shift(); }
function stickPos(p,a){ var q=p.P&&p.P[a.i]; if(!q) return null; var sw=pSW(p); return {x:q.x+a.dx*sw,y:q.y+a.dy*sw,sw:sw}; }
function blob(c,x,y,R,n,seed){ c.beginPath(); for(var q=0;q<n;q++){ var a2=q/n*Math.PI*2, rad=R*(q%2?.62:1)*(1+Math.sin(q*3.1+seed)*.18); c.lineTo(x+Math.cos(a2)*rad,y+Math.sin(a2)*rad); } c.closePath(); }
function drawStk(c,p,t){ (p.stk||[]).forEach(function(a){ var o=stickPos(p,a); if(!o) return; var sw=o.sw, k=Math.min(1,(t-a.t0)/160), pop=k<1?.4+k*.6+Math.sin(k*Math.PI)*.25:1, s=sw*a.s*pop; c.save(); c.translate(o.x,o.y); c.rotate(a.rot);
    if(a.type==="hole"){ c.fillStyle="rgba(60,10,30,.85)"; c.beginPath(); c.arc(0,0,s*.06,0,7); c.fill(); c.strokeStyle="rgba(255,255,255,.75)"; c.lineWidth=Math.max(1.5,s*.012); c.beginPath(); for(var i=0;i<6;i++){ var an=i*1.05+a.rot, l=s*(.1+(i%3)*.04); c.moveTo(Math.cos(an)*s*.06,Math.sin(an)*s*.06); c.lineTo(Math.cos(an)*l,Math.sin(an)*l); } c.stroke();
      c.fillStyle="rgba(140,40,200,.28)"; c.beginPath(); c.arc(0,0,s*.13,0,7); c.fill(); }
    else if(a.type==="band"){ c.fillStyle="#f2c28b"; c.strokeStyle="rgba(90,50,20,.7)"; c.lineWidth=2; rr(c,-s*.17,-s*.05,s*.34,s*.1,s*.05); c.fill(); c.stroke(); c.fillStyle="#fbe3c4"; rr(c,-s*.05,-s*.04,s*.1,s*.08,s*.02); c.fill();
      c.rotate(Math.PI/2); c.fillStyle="#f2c28b"; rr(c,-s*.15,-s*.045,s*.3,s*.09,s*.045); c.fill(); c.stroke(); }
    else if(a.type==="bruise"){ var gr=c.createRadialGradient(0,0,0,0,0,s*.14); gr.addColorStop(0,"rgba(110,40,160,.65)"); gr.addColorStop(1,"rgba(110,40,160,0)"); c.fillStyle=gr; c.beginPath(); c.arc(0,0,s*.14,0,7); c.fill(); }
    else if(a.type==="eye"){ c.strokeStyle="rgba(50,10,70,.8)"; c.lineWidth=s*.05; c.beginPath(); c.arc(0,0,s*.07,0,7); c.stroke(); c.fillStyle="rgba(80,20,110,.35)"; c.beginPath(); c.arc(0,0,s*.1,0,7); c.fill(); }
    else if(a.type==="bump"){ c.rotate(-a.rot); var bs=s*.13*(1+Math.sin(Math.min(1,(t-a.t0)/300)*Math.PI)*.3); c.fillStyle="#ff9eb1"; c.strokeStyle="#b4235a"; c.lineWidth=3; c.beginPath(); c.arc(0,-bs*.4,bs,Math.PI,0); c.closePath(); c.fill(); c.stroke(); c.fillStyle="rgba(255,255,255,.7)"; c.beginPath(); c.arc(-bs*.35,-bs*.9,bs*.22,0,7); c.fill();
      c.strokeStyle="#fff"; c.lineWidth=2.5; for(var j=-1;j<=1;j++){ c.beginPath(); c.moveTo(j*bs*.9,-bs*1.5); c.lineTo(j*bs*1.3,-bs*2.1); c.stroke(); } }
    else if(a.type==="tomato"){ var dr=Math.min(1,(t-a.t0)/1500); c.fillStyle="rgba(220,24,40,.88)"; blob(c,0,0,s*.2,14,a.t0); c.fill(); c.fillRect(-s*.03,0,s*.06,s*.32*dr); c.beginPath(); c.arc(0,s*.32*dr,s*.035,0,7); c.fill();
      c.fillStyle="#ffd84d"; for(var q=0;q<5;q++){ c.beginPath(); c.ellipse(Math.cos(q*1.3)*s*.1,Math.sin(q*1.3)*s*.08,s*.02,s*.012,q,0,7); c.fill(); } }
    else if(a.type==="wet"){ var al=Math.max(0,1-(t-a.t0)/5000); c.globalAlpha=al; c.fillStyle="rgba(56,189,248,.55)"; blob(c,0,0,s*.24,16,a.t0); c.fill(); var dr2=Math.min(1,(t-a.t0)/1200); c.fillStyle="rgba(125,211,252,.8)"; for(var d=-1;d<=1;d++){ c.fillRect(d*s*.09-2,s*.05,4,s*.35*dr2*(1+d*d*.3)); } }
    else if(a.type==="soot"){ c.fillStyle="rgba(20,20,20,.62)"; blob(c,0,0,s*.26,12,a.t0); c.fill(); var sm=(t-a.t0)%1600/1600; c.rotate(-a.rot); fxs(c,"smoke",s*.1,-s*.3-sm*s*.6,s*.35*(.6+sm),.55*(1-sm)); }
    else if(a.type==="chap"){ c.fillStyle="rgba(255,60,60,.38)"; c.beginPath(); c.ellipse(0,0,s*.09,s*.17,0,0,7); c.fill(); c.strokeStyle="rgba(200,20,40,.5)"; c.lineWidth=2; c.stroke(); }
    else if(a.type==="ice"){ var al2=Math.max(0,1-(t-a.t0)/1600); c.rotate(-a.rot); fxs(c,"ice",0,0,s*.5,al2*.9); }
    c.restore(); }); }

/* nishana kahan laga — insaan (pose), robot ya dibba */
function impact(x,y,w,dmg){ var g=G; if(!g) return;
  var area=w.boom?w.boom*Math.min(g.W,g.H):(w.area?w.area*Math.min(g.W,g.H):0), sz=Math.min(g.W,g.H);
  if(w.boom){ boomFx(x,y,area); SND.play("boom"); fxPush(Math.random()<.5?"boom":"boom2",x,y,sz*.15,sz*.5,520,Math.random()*6); fxPush("smoke",x,y-sz*.05,sz*.2,sz*.45,900); }
  else if(w.splat){ splatFx(x,y,w.splat,w.k==="gubbara"); if(w.snd) SND.play(w.snd); }
  else if(w.freeze){ fxPush("ice",x,y,sz*.06,sz*.16,300,Math.random()*6); }
  else if(w.t!=="throw") spark(x,y,w.t==="beam"?"#f0abfc":"#ffd54d",6);
  if(w.k==="chappal"||w.k==="tawa") fxPush("dust",x,y,sz*.08,sz*.2,360,Math.random()*6);
  if(g.mode==="robot") return robotHit(x,y,w,dmg,area);
  if(g.mode==="dibba") return dibbaHit(x,y,w,area);
  var hit=personAt(x,y,area);
  if(hit&&hit.p&&(g.mode==="jung"||g.mode==="team")&&hit.p.notp){ if(now()-(g.npT||0)>900){ g.npT=now(); dmgTxt(x,y-10,"👤 "+L("Ye khiladi nahi","Not a player"),"#cbd5e1",26,.9); SND.play("beep"); } return true; }
  if(hit&&g.mode==="team"&&hit.p&&hit.p.who!=null){ if(g.rs!==1||now()<g.shield) return false; if(seatTeam(hit.p.who)===g.myTeam){ if(now()-(g.ffT||0)>900){ g.ffT=now(); dmgTxt(x,y-10,"🛑 "+L("SATHI HAI!","TEAMMATE!"),"#60a5fa",28,.9); SND.play("beep"); } return true; } }
  else if(hit&&g.mode==="team"){ if(g.rs!==1||now()<g.shield) return false; if(hit.p){ var tt=torsoTeam(hit.p); if(tt===g.myTeam){ if(now()-(g.ffT||0)>900){ g.ffT=now(); dmgTxt(x,y-10,"🛑 "+L("SATHI HAI!","TEAMMATE!"),"#60a5fa",28,.9); SND.play("beep"); } return true; } } }
  if(hit){ var mul=hit.part==="head"?2:hit.part==="body"?1:.7, t=now();
    if(t-g.comboT<1300) g.combo++; else g.combo=1; g.comboT=t;
    var d=Math.round(dmg*mul*(.9+Math.random()*.2));
    if(w.t==="throw"&&!w.boom&&!w.splat) SND.play(w.snd);
    if(hit.part==="head") SND.play("head"); else SND.play("hit");
    dmgTxt(x,y-10,"-"+d,hit.part==="head"?"#ff3355":"#ffd60a",hit.part==="head"?46:34);
    if(hit.part==="head"&&t-(g.hsT||0)>700){ g.hsT=t; dmgTxt(x,y-60,"HEADSHOT!","#ff5577",30,1.1); }
    if(CMB.indexOf(g.combo)>=0||(g.combo>20&&g.combo%10===0)) dmgTxt(g.W/2,g.H*.2,"🔥 COMBO x"+g.combo,"#ffb020",30,1);
    if(g.combo===6){ SND.fun(); dmgTxt(g.W/2,g.H*.27,L("AAG LAGA DI! 🔥","ON FIRE! 🔥"),"#ffffff",34,1.4); }
    var p=hit.p;
    if(p){ /* nishaan */
      if(w.splat==="#e11d2e") stick(p,x,y,"tomato");
      else if(w.k==="gubbara") stick(p,x,y,"wet");
      else if(w.boom){ var hd0=headOf(p); if(hd0) stick(p,hd0.x,hd0.y+hd0.r*.2,"soot"); stick(p,x,y,"soot"); }
      else if(w.freeze) stick(p,x,y,"ice");
      else if(w.k==="chappal"){ if(hit.part==="head"){ var hd1=headOf(p); stick(p,x,y,"chap"); if(hd1&&Math.random()<.5) stick(p,hd1.x,hd1.y-hd1.r*.9,"bump"); } else stick(p,x,y,"bruise"); }
      else if(w.k==="tawa"){ var hd2=headOf(p); if(hd2) stick(p,hd2.x+(Math.random()-.5)*hd2.r*.6,hd2.y-hd2.r*.95,"bump"); dmgTxt(x,y-90,L("TANNN! 🍳","CLANG! 🍳"),"#e5e7eb",30,1); }
      else if(w.t==="beam") { if(Math.random()<.35) stick(p,x,y,"bruise"); }
      else if(hit.part==="head"){ var P=p.P, eyeI=null; [2,5].forEach(function(i){ if(P[i]&&P[i].v>.3&&Math.hypot(P[i].x-x,P[i].y-y)<pSW(p)*.25) eyeI=i; });
        if(eyeI!=null&&!(p.stk||[]).some(function(a){ return a.type==="eye"&&a.i===eyeI; })) stick(p,P[eyeI].x,P[eyeI].y,"eye"); else stick(p,x,y,Math.random()<.5?"band":"hole"); }
      else stick(p,x,y,Math.random()<.7?"hole":"band");
      if(w.freeze){ p.frz=now()+1200; } }
    g.dmg+=d; var s=load(); s.dmg+=d; save(s);
    if(g.mode==="masti"&&p){ p.hp=Math.max(0,p.hp-d); p.hitT=now(); if(p.hp<=0&&!p.ko) koPerson(p,w); }
    if(g.mode==="masti"&&!p){ g.vhp=(g.vhp==null?100:g.vhp)-d; if(g.vhp<=0){ g.vhp=100; g.kos++; var s3=load(); s3.ko++; save(s3); SND.fun(); dmgTxt(x,y-70,"K.O.!","#ffffff",64,1.4); g.shake=.5; g.slowT=now()+600; feedAdd(w.e+" "+w.n+" → K.O. 💀"); } }
    if(g.mode==="jung"){ NET.send({t:"hit",d:d,p:hit.part,w:w.k}); g.foeHp=Math.max(0,g.foeHp-d); if(p){ p.hitT=now(); } }
    if(g.mode==="team"){ g.pend=g.pend||{d:0,hs:0,w:""}; g.pend.d+=d; if(hit.part==="head") g.pend.hs=1; g.pend.w=w.k; if(p) p.hitT=now(); }
    paintInfo(); return true; }
  return false; }
var CMB=[3,5,8,12,16,20];
var KOL=[["Aatma nikal gayi! 👻","Soul has left! 👻"],["Gaya kaam se! 😵","Totally done! 😵"],["Sapne me milenge 💤","See you in dreams 💤"],["Bye bye! 👋","Bye bye! 👋"],["Game over, bhai! 💀","Game over, bro! 💀"]];
function koPerson(p,w){ var g=G, t=now(); p.ko=t; p.hp=0; g.kos++; var s=load(); s.ko++; save(s); SND.fun(); setTimeout(function(){ SND.play("boom"); },120); g.slowT=t+650; g.white=.7;
  var hd=headOf(p); if(hd){ var ln=KOL[Math.floor(Math.random()*KOL.length)]; g.souls.push({x:hd.x,y:hd.y,r:hd.r,t0:t,line:L(ln[0],ln[1])}); fxPush("boom2",hd.x,hd.y,hd.r*1.4,hd.r*4.2,520);
    for(var i=0;i<26;i++) g.fx.push({x:hd.x,y:hd.y,vx:(Math.random()-.5)*9,vy:(Math.random()-1.2)*8,l:1,c:["#ffd60a","#ff3d71","#ffffff","#a855f7"][i%4],r:3+Math.random()*4}); }
  feedAdd((w?w.e+" "+w.n:"💥")+" → "+p.n+" K.O. 💀");
  try{ A.haptic("heavy"); }catch(e){} g.shake=.6; paintInfo(); setTimeout(function(){ if(p){ p.ko=0; p.hp=p.max; p.stk=[]; } },4200); }
/* ---------------- 🧍 insaan (pose) — sar, dhad, haath-pair ---------------- */
function mapPt(l){ var g=G, v=g.video, vw=v.videoWidth||640, vh=v.videoHeight||480, s=Math.max(g.W/vw,g.H/vh), dw=vw*s, dh=vh*s, ox=(g.W-dw)/2, oy=(g.H-dh)/2;
  var x=ox+l.x*dw, y=oy+l.y*dh; if(g.mirror) x=g.W-x; return {x:x,y:y,v:l.visibility==null?1:l.visibility}; }
function trackPersons(lms){ var g=G, t=now(), seen={};
  (lms||[]).forEach(function(lm){ var P=lm.map(mapPt), cx=0, cy=0, n=0; [0,11,12,23,24].forEach(function(i){ if(P[i]&&P[i].v>.3){ cx+=P[i].x; cy+=P[i].y; n++; } }); if(!n) return; cx/=n; cy/=n;
    var best=null, bd=1e9; g.per.forEach(function(p){ if(seen[p.id]) return; var d=Math.hypot(p.cx-cx,p.cy-cy); if(d<bd){ bd=d; best=p; } });
    if(!best||bd>Math.min(g.W,g.H)*.35){ best={id:g.pid++,hp:100,max:100,ko:0,hitT:0,frz:0,n:g.mode==="jung"?(g.foe||L("Dost","Friend")):L("Dushman ","Enemy ")+(g.pid-1)}; g.per.push(best); best.P=P; }
    var k=best.P&&best.P.length===P.length?.55:1; best.P=P.map(function(q,i){ var o=best.P&&best.P[i]; return o?{x:o.x+(q.x-o.x)*k,y:o.y+(q.y-o.y)*k,v:q.v}:q; });
    best.cx=cx; best.cy=cy; best.seen=t; seen[best.id]=1; });
  g.per=g.per.filter(function(p){ return t-p.seen<900||(p.ko&&t-p.ko<4300); }); }
function headOf(p){ var P=p.P; if(!P) return null; var nose=P[0], sw=Math.hypot(P[11].x-P[12].x,P[11].y-P[12].y)||60, er=P[7]&&P[8]?Math.hypot(P[7].x-P[8].x,P[7].y-P[8].y):0;
  var r=Math.max(er*.8,sw*.36,18); var hx=nose.x, hy=nose.y-r*.25; if(nose.v<.3&&P[7].v>.3&&P[8].v>.3){ hx=(P[7].x+P[8].x)/2; hy=(P[7].y+P[8].y)/2; } return {x:hx,y:hy,r:r}; }
function segD(px,py,a,b){ var dx=b.x-a.x, dy=b.y-a.y, l=dx*dx+dy*dy||1, u=clamp(((px-a.x)*dx+(py-a.y)*dy)/l,0,1); return Math.hypot(px-(a.x+u*dx),py-(a.y+u*dy)); }
function inPoly(x,y,pts){ var ins=false; for(var i=0,j=pts.length-1;i<pts.length;j=i++){ var a=pts[i], b=pts[j]; if(((a.y>y)!==(b.y>y))&&(x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)) ins=!ins; } return ins; }
function partAt(p,x,y,pad){ var P=p.P; if(!P) return null; var hd=headOf(p), sw=Math.hypot(P[11].x-P[12].x,P[11].y-P[12].y)||60;
  if(hd&&Math.hypot(x-hd.x,y-hd.y)<=hd.r+pad) return "head";
  var tor=[P[11],P[12],P[24],P[23]]; if(tor.every(function(q){ return q.v>.2; })){ var cxx=(P[11].x+P[12].x+P[23].x+P[24].x)/4, cyy=(P[11].y+P[12].y+P[23].y+P[24].y)/4;
    var ex=tor.map(function(q){ return {x:cxx+(q.x-cxx)*1.18,y:cyy+(q.y-cyy)*1.1}; }); if(inPoly(x,y,ex)||(pad&&Math.hypot(x-cxx,y-cyy)<pad+sw*.5)) return "body"; }
  else if(P[11].v>.3&&P[12].v>.3){ var mx=(P[11].x+P[12].x)/2, my=(P[11].y+P[12].y)/2; if(Math.abs(x-mx)<sw*.65+pad&&y>my-sw*.1&&y<my+sw*1.4) return "body"; }
  var lim=[[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28]], wd=sw*.17+pad;
  for(var i=0;i<lim.length;i++){ var a=P[lim[i][0]], b=P[lim[i][1]]; if(a.v>.3&&b.v>.3&&segD(x,y,a,b)<=wd) return i<4?"arm":"leg"; }
  return null; }
function personAt(x,y,area){ var g=G; if(g.ai==="off"||(g.ai==="load"&&!g.per.length)){ /* seedha mode: AI nahi — nishane par jo bhi ho, laga maano */ return g.ai==="off"?{part:"body",p:null}:null; }
  var best=null; g.per.forEach(function(p){ if(p.ko||!p.P) return; var pt=partAt(p,x,y,area||0); if(pt&&(!best||pt==="head")) best={part:pt,p:p}; }); return best; }

/* ---------------- 🩹💣 v79: medkit + grenade ---------------- */
var GREN={k:"gren",n:"Grenade",e:"💣",t:"throw",dmg:70,rate:0,mag:1,rel:0,snd:"boom",boom:.2};
function medUse(){ var g=G; if(!g||g.done||g.pause||g.healT) return; if(!(g.med>0)){ g.msg("🩹 "+L("Medkit khatam","No medkits left"),900); SND.play("empty"); return; }
  if(g.mode==="team"){ if(g.rs!==1) return; if(g.thp[g.myTeam]>=g.tmax[g.myTeam]){ g.msg("❤️ "+L("Team ki jaan poori hai","Team health is full"),900); return; } }
  else if(g.mode==="jung"&&g.rs!==1) return;
  else if(g.hp>=g.maxHp){ g.msg("❤️ "+L("Jaan poori hai","Health is full"),900); return; }
  g.med--; g.healT=now(); SND.play("pick"); g.msg("🩹 "+L("Dawa lag rahi hai… (2 sec, goli band)","Healing… (2 sec, can't shoot)"),1600); if(g.P) g.P.cnt(g.med,g.gren); }
function healTick(){ var g=G; if(!g.healT) return; var k=(now()-g.healT)/2000, r=g.P&&g.P.b.med.querySelector(".cwring"); if(r) r.style.setProperty("--p",Math.round(Math.min(1,k)*100)+"%");
  if(k<1) return; g.healT=0; if(r) r.style.setProperty("--p","0%"); SND.play("coin");
  if(g.mode==="team"){ NET.send({t:"heal",tm:g.myTeam,v:35,r:g.round}); dmgTxt(g.W/2,g.H*.62,"+35 💚 Team","#4ade80",34); return; }
  g.hp=Math.min(g.maxHp,g.hp+40); dmgTxt(g.W/2,g.H*.62,"+40 ❤️","#4ade80",36); if(g.mode==="jung") NET.send({t:"hp",v:g.hp}); }
function grenThrow(){ var g=G; if(!g||g.done||g.pause||g.healT) return; if((g.mode==="jung"||g.mode==="team")&&(g.cd>0||g.rs!==1)) return;
  if(!(g.gren>0)){ g.msg("💣 "+L("Grenade khatam","No grenades left"),900); SND.play("empty"); return; }
  g.gren--; if(g.P) g.P.cnt(g.med,g.gren); var ap=aimPt(), m=g.mz||[g.W*.74,g.H*.8]; SND.play("throw"); g.pr.push({x0:m[0],y0:m[1],x1:ap[0],y1:ap[1],t0:now(),dur:620,w:GREN,rot:Math.random()*6}); }

/* ---------------- 👕 v85: Pehchaan — har khiladi ke kapde ki rang-chhaap (Light Wars / Troll jaisa idea, code apna) ----------------
   Lobby me har koi apna seena front camera me 1 second dikhata hai → 27 khane ka rang-histogram room me sab ko jaata hai.
   Khel me camera jis insaan ko dekhta hai uske seene ka histogram sab se milate hain → upar uska NAAM, team rang, jaan aur doori (Free Fire jaisa tag).
   Jo kisi se na mile = "Khiladi nahi" → us par goli nahi lagti (raste ke log bach jaate hain). */
var SIG={all:{}};
function sigHist(d){ var H=new Array(27), tot=0, i; for(i=0;i<27;i++) H[i]=0; var cr=0,cg=0,cb=0,cn=0;
  for(i=0;i<d.length;i+=4){ var r=d[i]/255, gg=d[i+1]/255, bb=d[i+2]/255, mx=Math.max(r,gg,bb), mn=Math.min(r,gg,bb), c=mx-mn, s=mx?c/mx:0; tot++;
    if(mx<.16){ H[24]++; continue; } if(s<.2){ if(mx>.72) H[26]++; else H[25]++; continue; }
    var hh=mx===r?((gg-bb)/c)%6:mx===gg?(bb-r)/c+2:(r-gg)/c+4; hh*=60; if(hh<0) hh+=360; var f=hh/30-.5, b0=Math.floor(f), w1=f-b0, k0=((b0%12)+12)%12, k1=(k0+1)%12, hi=s>.55?1:0;
    H[k0*2+hi]+=1-w1; H[k1*2+hi]+=w1; if(s>.35){ cr+=r; cg+=gg; cb+=bb; cn++; } }
  for(i=0;i<27;i++) H[i]=Math.round(H[i]/Math.max(1,tot)*1000)/1000;
  var hex="#"+[cr,cg,cb].map(function(v){ var x=cn?Math.round(v/cn*255):128; return ("0"+x.toString(16)).slice(-2); }).join("");
  if(!cn){ var dk=H[24]>H[26]&&H[24]>H[25]; hex=dk?"#1f2937":H[26]>H[25]?"#f1f5f9":"#9ca3af"; }
  return {h:H,c:hex}; }
function sigSim(a,b){ if(!a||!b) return 0; var f=0, c=0, i; for(i=0;i<27;i++) f+=Math.min(a[i]||0,b[i]||0);
  for(i=0;i<12;i++) c+=Math.min((a[i*2]||0)+(a[i*2+1]||0),(b[i*2]||0)+(b[i*2+1]||0));   /* roshni badle to bhi rang wahi — mota milaan */
  c+=Math.min((a[24]||0)+(a[25]||0)*.5,(b[24]||0)+(b[25]||0)*.5)+Math.min((a[26]||0)+(a[25]||0)*.5,(b[26]||0)+(b[25]||0)*.5);
  return .35*f+.65*Math.min(1,c); }
var SCV=null;
function torsoBox(p){ var g=G, P=p&&p.P; if(!P) return null; var a=P[11], b=P[12]; if(!(a&&b&&a.v>.4&&b.v>.4)) return null;
  var xs=[a.x,b.x], ys=[a.y,b.y]; [23,24].forEach(function(i){ var q=P[i]; if(q&&q.v>.3){ xs.push(q.x); ys.push(q.y); } });
  var x0=Math.min.apply(null,xs), x1=Math.max.apply(null,xs), y0=Math.min.apply(null,ys), y1=Math.max.apply(null,ys); if(y1-y0<(x1-x0)*.6) y1=y0+(x1-x0)*1.1;
  var w=x1-x0, h=y1-y0; x0+=w*.2; x1-=w*.2; y0+=h*.14; y1-=h*.28; if(x1-x0<6||y1-y0<6) return null; return [x0,y0,x1,y1]; }
function torsoSig(p){ var g=G, v=g.video; try{ if(!g.cam||!v||!v.videoWidth) return null; var bx=torsoBox(p); if(!bx) return null;
    var vw=v.videoWidth, vh=v.videoHeight, s=Math.max(g.W/vw,g.H/vh), ox=(g.W-vw*s)/2, oy=(g.H-vh*s)/2, fx=function(x){ return ((g.mirror?g.W-x:x)-ox)/s; }, fy=function(y){ return (y-oy)/s; };
    var sx0=Math.min(fx(bx[0]),fx(bx[2])), sx1=Math.max(fx(bx[0]),fx(bx[2])); SCV=SCV||document.createElement("canvas"); SCV.width=SCV.height=24; var cx=SCV.getContext("2d",{willReadFrequently:true});
    cx.drawImage(v,sx0,fy(bx[1]),Math.max(2,sx1-sx0),Math.max(2,fy(bx[3])-fy(bx[1])),0,0,24,24); return sigHist(cx.getImageData(0,0,24,24).data); }catch(e){ return null; } }
/* kaun hai? — har 350ms milao, dheere-dheere pakka karo */
function whoTick(p,t){ var g=G; if(!(g.mode==="jung"||g.mode==="team")||!p.P||t-(p.wT||0)<350) return; p.wT=t;
  var keys=Object.keys(SIG.all).filter(function(k){ return +k!==NET.seat; }); if(!keys.length) return; var cur=torsoSig(p); if(!cur) return;
  p.sc=p.sc||{}; p.nS=(p.nS||0)+1; var best=-1, bv=0, sec=0;
  keys.forEach(function(k){ var v=sigSim(cur.h,SIG.all[k].h); p.sc[k]=p.sc[k]==null?v:p.sc[k]*.65+v*.35; }); }
/* sab dikhte logon me milaan: 1v1 me sabse milta = dushman; team me sabse achha jod pehle. Galat "khiladi nahi" na ho isliye dheela niyam. */
function assignWho(){ var g=G; if(!(g.mode==="jung"||g.mode==="team")) return; var keys=Object.keys(SIG.all).filter(function(k){ return +k!==NET.seat; }); if(!keys.length) return;
  var ps=g.per.filter(function(p){ return p.sc&&!p.ko; }); ps.forEach(function(p){ p.who=null; p.notp=false; }); if(!ps.length) return;
  if(g.mode==="jung"){ var fk=String(NET.seat?0:1); if(!SIG.all[fk]) fk=keys[0]; var top=null; ps.forEach(function(p){ if(!top||(p.sc[fk]||0)>(top.sc[fk]||0)) top=p; });
    ps.forEach(function(p){ var v=p.sc[fk]||0; if(p===top){ if(v<.1&&p.nS>=4) p.notp=true; else p.who=+fk; } else if(p.nS>=3&&v<(top.sc[fk]||0)-.15) p.notp=true; else p.who=+fk; }); return; }
  var pr=[]; ps.forEach(function(p){ keys.forEach(function(k){ pr.push([p.sc[k]||0,p,+k]); }); }); pr.sort(function(a,b){ return b[0]-a[0]; });
  var uP=[], uK=[]; pr.forEach(function(x){ if(uP.indexOf(x[1])>=0||uK.indexOf(x[2])>=0||x[0]<.25) return; x[1].who=x[2]; uP.push(x[1]); uK.push(x[2]); });
  ps.forEach(function(p){ if(p.who==null&&p.nS>=4){ var mx=0; keys.forEach(function(k){ mx=Math.max(mx,p.sc[k]||0); }); if(mx<.1) p.notp=true; } }); }
function seatTeam(s){ return s%2; }
function tagOf(p){ var g=G; if(p.notp) return {n:"👤 "+L("Khiladi nahi","Not a player"),col:"#9ca3af",hp:null,enemy:false,ok:false};
  if(g.mode==="team"){ if(p.who==null) return {n:"❓ "+L("Pehchaan ho rahi…","Identifying…"),col:"#cbd5e1",hp:null,enemy:true,ok:true};
    var tm=seatTeam(p.who), mate=tm===g.myTeam; return {n:(mate?"🤝 ":"🎯 ")+((g.names||[])[p.who]||("#"+(p.who+1))),col:TCOL[tm][2],hp:[g.thp[tm],g.tmax[tm]],enemy:!mate,ok:true,mate:mate}; }
  return {n:"🎯 "+(g.foe||L("Dost","Friend")),col:"#ff3d71",hp:[g.foeHp,100],enemy:true,ok:true}; }
function distM(p){ var P=p.P, g=G; if(!P||!P[11]||!P[12]) return 0; var sw=Math.hypot(P[11].x-P[12].x,P[11].y-P[12].y); if(sw<4) return 0; var f=Math.max(g.W,g.H)*.78; return clamp(.38*f/sw,.8,25); }
function ffTag(c,p,hd,t,tgt){ var g=G, tg=tagOf(p), bw=clamp(hd.r*3.2,96,190), x=clamp(hd.x,bw/2+12,g.W-bw/2-40), y=Math.max(g.H*.24+30,hd.y-hd.r-30)+Math.sin(t/300)*2;
  c.save(); c.textAlign="center"; c.textBaseline="middle";
  /* ▼ nishaan (Free Fire jaisa) */
  c.fillStyle=tg.col; c.strokeStyle="rgba(0,0,0,.6)"; c.lineWidth=2; c.beginPath(); c.moveTo(x-9,y+20); c.lineTo(x+9,y+20); c.lineTo(x,y+31); c.closePath(); c.fill(); c.stroke();
  var nm=tg.n; c.font="900 14px system-ui,sans-serif"; var tw=Math.min(bw+40,c.measureText(nm).width+20);
  c.fillStyle="rgba(8,6,22,.78)"; rr(c,x-tw/2,y-30,tw,22,8); c.fill(); c.fillStyle=tg.col; rr(c,x-tw/2,y-30,4,22,2); c.fill();
  c.fillStyle="#fff"; c.fillText(nm,x,y-19,tw-10);
  if(tg.hp){ var k=clamp(tg.hp[0]/tg.hp[1],0,1); c.fillStyle="rgba(8,6,22,.78)"; rr(c,x-bw/2-2,y-5,bw+4,11,5); c.fill(); c.fillStyle=k>.5?"#4ade80":k>.25?"#facc15":"#ef4444"; rr(c,x-bw/2,y-3,bw*k,7,4); c.fill(); }
  var dm=distM(p); if(dm){ c.font="800 11px system-ui,sans-serif"; c.lineWidth=3; c.strokeStyle="rgba(0,0,0,.7)"; var dt2=dm.toFixed(dm<10?1:0)+"m"; c.strokeText(dt2,x+bw/2+18,y); c.fillStyle="#e2e8f0"; c.fillText(dt2,x+bw/2+18,y); }
  if(tgt&&tg.mate){ c.font="900 13px system-ui"; c.fillStyle="#93c5fd"; c.fillText(L("Sathi — goli band","Teammate — hold fire"),x,y+44); }
  c.restore(); }
/* 📷 lobby: apna kapda scan */
function sigLoad(){ try{ var s=JSON.parse(localStorage.getItem("asb_cw_sig")||"null"); if(s&&s.h&&s.h.length===27&&Date.now()-s.at<4*3600e3) return s; }catch(e){} return null; }
function sigSend(s){ NET.send({t:"sig",h:s.h,c:s.c}); SIG.all[NET.seat]={h:s.h,c:s.c}; }
function sigScan(done){ A.sheet(function(sh,close){ sh.classList.add("cwscan"); sh.appendChild(el("h3",null,"👕 "+L("Apna kapda scan karo","Scan your outfit")));
    sh.appendChild(el("p","mut small",L("Phone apne saamne rakho, seena (shirt / t-shirt) beech wale dabbe me. 2 second me ho jayega. Is se dusron ke camera me aapke upar aapka naam dikhega.","Hold the phone in front of you with your chest (shirt) inside the box. Takes 2 seconds. Then your name shows above you on other players' cameras.")));
    var wr=el("div","cwscv"), vd=document.createElement("video"); vd.playsInline=true; vd.muted=true; vd.setAttribute("playsinline",""); wr.appendChild(vd); var bx=el("i","cwsbox"); wr.appendChild(bx); var pr=el("b","cwsp",""); wr.appendChild(pr); sh.appendChild(wr);
    var st=el("p","cwsst",L("Camera khul raha…","Opening camera…")); sh.appendChild(st); var stream=null, acc=null, n=0, tm=0, fin=false;
    function stopS(){ clearInterval(tm); try{ stream&&stream.getTracks().forEach(function(x){ x.stop(); }); }catch(e){} }
    var cl=B(L("Band karo","Close"),"",function(){ stopS(); close(); }); cl.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(cl);
    navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:480},height:{ideal:640}},audio:false}).then(function(s){ stream=s; vd.srcObject=s; vd.play().catch(function(){}); st.textContent=L("Seena dabbe me rakho… 👕","Keep your chest in the box… 👕");
      var cv=document.createElement("canvas"); cv.width=cv.height=24; var cx=cv.getContext("2d",{willReadFrequently:true});
      tm=setInterval(function(){ if(!vd.videoWidth||fin) return; var w=vd.videoWidth, h=vd.videoHeight; cx.drawImage(vd,w*.3,h*.52,w*.4,h*.3,0,0,24,24); var s1=sigHist(cx.getImageData(0,0,24,24).data);
        acc=acc?acc.map(function(v,i){ return v+s1.h[i]; }):s1.h.slice(); acc.c=s1.c; n++; pr.style.setProperty("--p",Math.round(n/12*100)+"%");
        if(n>=12){ fin=true; var H=acc.map(function(v){ return Math.round(v/n*1000)/1000; }), sig={h:H,c:s1.c,at:Date.now()}; try{ localStorage.setItem("asb_cw_sig",JSON.stringify(sig)); }catch(e){}
          sigSend(sig); stopS(); SND.play("coin"); st.textContent="✅ "+L("Ho gaya! Aapka rang:","Done! Your colour:"); var sw=el("i","cwsw"); sw.style.background=sig.c; st.appendChild(sw); setTimeout(function(){ close(); done&&done(sig); },900); } },160);
    }).catch(function(){ st.textContent="⚠️ "+L("Camera nahi khula — permission do","Camera didn't open — allow permission"); }); }); }

/* ---------------- 👥 v79: Team Jung 2 vs 2 (4 phone, ek room) ----------------
   Seat 0,2 = 🔵 Neela, seat 1,3 = 🔴 Laal. Team ki jaan saanjhi (har khiladi 100). Har phone room ke saare event ek hi kram me padhta hai → sab ka hisaab ek jaisa.
   Camera ye nahi jaanta kaun kis team me — isliye seene ka rang dekhte hain: neela / laal kapda pehna ho to sathi ko goli nahi lagti. */
var TCOL=[["Neela","Blue","#3b82f6"],["Laal","Red","#ef4444"]];
function pName(){ return myName().slice(0,9)+" #"+myId(); }
var TCV=null;
function torsoTeam(p){ var g=G, v=g.video; try{ if(!g.cam||!v||!v.videoWidth||!p||!p.P) return -1; var P=p.P, a=P[11], b=P[12]; if(!(a&&b&&a.v>.4&&b.v>.4)) return -1;
    var xs=[a.x,b.x], ys=[a.y,b.y]; [23,24].forEach(function(i){ var q=P[i]; if(q&&q.v>.3){ xs.push(q.x); ys.push(q.y); } });
    var x0=Math.min.apply(null,xs), x1=Math.max.apply(null,xs), y0=Math.min.apply(null,ys), y1=Math.max.apply(null,ys); if(y1-y0<(x1-x0)*.6) y1=y0+(x1-x0)*1.1;
    var w=x1-x0, h=y1-y0; x0+=w*.22; x1-=w*.22; y0+=h*.15; y1-=h*.3; if(x1-x0<6||y1-y0<6) return -1;
    var vw=v.videoWidth, vh=v.videoHeight, s=Math.max(g.W/vw,g.H/vh), ox=(g.W-vw*s)/2, oy=(g.H-vh*s)/2, fx=function(x){ return ((g.mirror?g.W-x:x)-ox)/s; }, fy=function(y){ return (y-oy)/s; };
    var sx0=Math.min(fx(x0),fx(x1)), sx1=Math.max(fx(x0),fx(x1)); TCV=TCV||document.createElement("canvas"); TCV.width=TCV.height=20; var cx=TCV.getContext("2d",{willReadFrequently:true});
    cx.drawImage(v,sx0,fy(y0),Math.max(2,sx1-sx0),Math.max(2,fy(y1)-fy(y0)),0,0,20,20); var d=cx.getImageData(0,0,20,20).data, bl=0, rd=0;
    for(var i=0;i<d.length;i+=4){ var r=d[i]/255, gg=d[i+1]/255, bb=d[i+2]/255, mx=Math.max(r,gg,bb), mn=Math.min(r,gg,bb), c=mx-mn; if(mx<.18||c/mx<.35) continue;
      var hh=mx===r?((gg-bb)/c)%6:mx===gg?(bb-r)/c+2:(r-gg)/c+4; hh*=60; if(hh<0) hh+=360; if(hh>=195&&hh<=255) bl++; else if(hh<=18||hh>=335) rd++; }
    if(bl>120&&bl>rd*1.6) return 0; if(rd>120&&rd>bl*1.6) return 1; return -1; }catch(e){ return -1; } }
function teamSheet(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"👥 "+L("Team Jung — 2 vs 2","Team Battle — 2 vs 2")));
    sh.appendChild(el("p","mut small",L("4 phone, 2 team: 🔵 Neela aur 🔴 Laal. Ek room banaye, baaki 3 code se judein. Team ki jaan saanjhi hai — jis team ki jaan pehle khatam, wo round haari. 3 me se 2 round. Tip: apni team ke rang ka kapda pehno — camera sathi ko pehchaan lega aur use goli nahi lagegi.",
      "4 phones, 2 teams: 🔵 Blue and 🔴 Red. One creates a room, the other 3 join with the code. Teams share one health bar — first team to run out loses the round. Best of 3. Tip: wear your team colour — the camera will recognise teammates and won't hurt them.")));
    sh.appendChild(el("p","cwmyid","🪪 "+L("Aapki ID: ","Your ID: ")+"#"+myId()));
    var c=B("➕ "+L("Team room banao","Create team room"),"gold",function(){ close(); createRoom(4,{m:"team"}); }); c.style.cssText+="width:100%"; sh.appendChild(c);
    var inp=document.createElement("input"); inp.className="ldcode"; inp.maxLength=5; inp.placeholder="ABCDE"; inp.autocapitalize="characters"; inp.addEventListener("input",function(){ inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,""); }); sh.appendChild(inp);
    var j=B("🔗 "+L("Code se judo","Join with code"),"vio",function(){ if(inp.value.length<5){ A.toast(L("Poore 5 akshar daalo","Enter all 5 letters")); return; } close(); joinRoom(inp.value); }); j.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(j); }); }
function teamRound(first){ var g=G; g.thp=g.tmax.slice(); g.rs=0; g.cd=3; g.shield=0; g.rt=0; g.ammo=g.w.mag; g.rel=0; g.med=2; g.gren=1; g.pend={d:0,hs:0,w:""}; g.toutR=0; if(g.P) g.P.cnt(g.med,g.gren); g.paintAm();
  var tick=function(){ if(G!==g) return; if(g.cd>0){ g.msg(String(g.cd),900); SND.play("beep"); g.cd--; setTimeout(tick,1000); } else { g.rs=1; g.rt=now(); g.shield=now()+1500; g.msg("🔥 "+L("TEAM JUNG!","TEAM FIGHT!"),1000); SND.play("go"); } };
  setTimeout(tick,first?600:1200); paintInfo(); }
function teamFlush(){ var g=G, p=g.pend; if(!p||!(p.d>0)||now()-(g.pendT||0)<300) return; NET.send({t:"th",to:1-g.myTeam,d:Math.min(300,Math.round(p.d)),hs:p.hs,w:p.w,r:g.round}); g.pend={d:0,hs:0,w:""}; g.pendT=now(); }
function teamEnd(win){ var g=G; if(g.rs!==1) return; g.rs=2; g.healT=0; g.rw[win]++; paintInfo(); var mine=win===g.myTeam;
  if(mine){ SND.fun(); try{ A.confetti(); }catch(e){} } else SND.play("die");
  if(g.rw[0]>=2||g.rw[1]>=2){ g.done=true; var s=load(); if(mine){ s.wins++; save(s); try{ A.coin&&A.coin.add(30); }catch(e){} }
    setTimeout(function(){ if(G!==g) return; A.over(g.wrap,mine?"🥇 "+L("Aapki team jeeti!","Your team won!"):"😢 "+L(TCOL[win][0]+" team jeeti",TCOL[win][1]+" team won"),"🔵 "+g.rw[0]+" - "+g.rw[1]+" 🔴 · 💥 "+g.dmg+(mine?" · +30 🪙":""),null,
      [["🔄 "+L("Phir se lado","Rematch"),"gold",function(){ NET.send({t:"again"}); A.toast("⏳ "+L("Sab ko bula rahe hain…","Calling everyone…")); }],["🏠 Menu","",function(){ NET.send({t:"bye"}); stop(); menu(); }]]); },900); return; }
  g.msg((mine?"🎉 "+L("Round jeeta!","Round won!"):"😵 "+L("Round haare","Round lost"))+"  🔵 "+g.rw[0]+" - "+g.rw[1]+" 🔴",1800); g.round++; setTimeout(function(){ if(G===g) teamRound(false); },2200); }
function teamUpdate(){ var g=G; if(g.rs===1){ teamFlush(); if(now()-g.rt>120000&&g.toutR!==g.round){ g.toutR=g.round; if(NET.seat===0) NET.send({t:"tout",r:g.round}); } } }
function teamNet(e){ var g=G, d=e.d||{};
  if(d.t==="th"){ if(d.r!==g.round||g.rs!==1) return; var to=d.to===1?1:0, n=clamp(d.d|0,1,300); g.thp[to]=Math.max(0,g.thp[to]-n);
    if(to===g.myTeam){ g.red=1; g.shake=.35; SND.play("hurt"); try{ if(navigator.vibrate) navigator.vibrate(50); }catch(x){} if(e.s!==NET.seat) dmgTxt(g.W/2,g.H*.7,"-"+n+" "+wGet(d.w).e+" "+L("Team","Team")+(d.hs?" · HEADSHOT":""),"#ff3355",32); }
    else if(e.s!==NET.seat) feedAdd("🔥 "+((g.names||[])[e.s]||"")+" → -"+n);
    if(g.thp[to]<=0) teamEnd(1-to); }
  else if(d.t==="heal"){ if(d.r!==g.round||g.rs!==1) return; var tm=d.tm===1?1:0; g.thp[tm]=Math.min(g.tmax[tm],g.thp[tm]+clamp(d.v|0,0,60)); if(e.s!==NET.seat) feedAdd("🩹 "+((g.names||[])[e.s]||"")+" +"+(d.v|0)); }
  else if(d.t==="tout"){ if(d.r!==g.round||g.rs!==1) return; var f0=g.thp[0]/g.tmax[0], f1=g.thp[1]/g.tmax[1]; if(Math.abs(f0-f1)<.001){ g.rs=2; g.msg("🤝 "+L("Barabar! Round dobara","Draw! Replay the round"),1800); setTimeout(function(){ if(G===g) teamRound(false); },2000); } else teamEnd(f0>f1?0:1); }
  else if(d.t==="again"){ if(g.done){ g.rw=[0,0]; g.round=1; g.done=false; var o=g.wrap.querySelector(".rmover"); if(o) o.remove(); teamRound(true); } }
  else if(d.t==="bye"){ if(e.s!==NET.seat) A.toast("👋 "+((g.names||[])[e.s]||L("Ek khiladi","A player"))+" "+L("chala gaya","left")); }
  else if(d.t==="emo"){ if(e.s!==NET.seat) g.emo.push({e:String(d.e||"😂").slice(0,4),t0:now(),x:.2+Math.random()*.6}); } }

/* ---------------- 🤖 Robot Hamla (v79) ----------------
   Robot ab SAAMNE ki cheezon se nikalte hain: dibba / lakdi ka crate / almari pehle hilta hai, phatta hai, robot bahar.
   Jo robot screen ke bahar ho uske liye kinare par laal teer. Robot ki goli ko goli maar kar kaat sakte ho. Mare robot se saman girta hai. */
var EN={ghost:{s:"e_ghost",hp:30,spd:.11,atk:6,sz:.26,fly:1},bat:{s:"e_bat",hp:18,spd:.17,atk:4,sz:.2,fly:1,zig:1},slime:{s:"e_slime",hp:40,spd:.08,atk:7,sz:.24,hop:1},mummy:{s:"e_mummy",hp:70,spd:.06,atk:10,sz:.3},
  mech:{s:"b_mech",hp:520,spd:.035,atk:16,sz:.5,boss:1},gunner:{s:"b_gunner",hp:640,spd:.03,atk:12,sz:.5,boss:1,shoot:1},samurai:{s:"b_samurai",hp:560,spd:.05,atk:18,sz:.48,boss:1,dash:1},mech2:{s:"b_mech2",hp:800,spd:.03,atk:20,sz:.52,boss:1,shoot:1},
  drone:{b:"r_drone",hp:24,spd:.13,atk:5,sz:.22,fly:1,zig:1},spider:{b:"r_spider",hp:34,spd:.16,atk:7,sz:.25,hop:1},walker:{b:"r_walker",hp:55,spd:.07,atk:9,sz:.34,shoot:1},
  jet:{b:"r_jet",hp:42,spd:.15,atk:8,sz:.3,fly:1,dash:1},tank:{b:"r_tank",hp:130,spd:.045,atk:14,sz:.38,shoot:1},rboss:{b:"r_boss",hp:950,spd:.03,atk:22,sz:.58,boss:1,shoot:1}};
var BOXT=["box","crate","lock"], DROP=[["i_ammo",26],["i_heart",26],["i_med",14],["i_gren",18],["i_vest",16]];
function robotLevel(){ var g=G, L_=g.lv, n=5+Math.min(30,Math.floor(L_*1.8)), pool=["drone","spider"]; if(L_>=2) pool.push("walker"); if(L_>=3) pool.push("slime"); if(L_>=4) pool.push("jet"); if(L_>=6) pool.push("tank"); if(L_>=8) pool.push("bat");
  var R=A.rng?A.rng(A.hash("cw"+L_)):Math.random; g.wave=[]; for(var i=0;i<n;i++) g.wave.push(pool[Math.floor((typeof R==="function"?R():Math.random())*pool.length)]);
  if(L_%5===0){ g.wave.push(["rboss","mech","gunner","rboss","samurai","mech2"][Math.floor(L_/5-1)%6]); }
  g.hp=g.maxHp=100+Math.min(100,(L_-1)*4); g.arm=0; g.en=[]; g.box=[]; g.spawnT=now()+1400; g.portal=null; g.pick=[]; g.bul=[]; g.med=3; g.gren=2; g.edge=null; if(g.P) g.P.cnt(g.med,g.gren);
  g.msg("🤖 "+L("Level ","Level ")+L_+" — "+L("dibbon me robot chhupe hain! Dibba hile to nishana lagao","robots are hiding in boxes! When a box shakes, take aim"),2800); }
function angD(a,b){ var d=((a-b)%360+540)%360-180; return d; }
function rU(){ var g=G; return Math.max(g.H,g.W*.62); }   /* aadi screen me bhi robot bade dikhein */
function robotSpawn(){ var g=G, t=now(); if(!g.wave.length||t<g.spawnT) return;
  var alive=g.en.filter(function(e){ return !e.dead; }).length+g.box.filter(function(b){ return !b.open; }).length; if(alive>=Math.min(8,3+Math.floor(g.lv/3))) return;
  var k=g.wave.shift(), d=EN[k], spread=Math.min(58,16+g.lv*2.2), yaw=g.yaw+(Math.random()*2-1)*spread;
  for(var n=0;n<6&&g.box.some(function(b){ return !b.done&&Math.abs(angD(b.yaw,yaw))<9; });n++) yaw+=(Math.random()<.5?-1:1)*11;
  g.box.push({k:k,yaw:yaw,pitch:d&&d.boss?-3:-5,dist:d&&d.boss?8.5:7.2+Math.random()*2,t0:t,ty:Math.floor(Math.random()*3),open:0,item:null});
  if(Math.random()<.12) g.box.push({k:null,yaw:g.yaw+(Math.random()*2-1)*spread,pitch:-5,dist:6+Math.random()*2,t0:t+300,ty:Math.floor(Math.random()*3),open:0,item:wpick(DROP)});
  SND.play("beep"); g.spawnT=t+Math.max(420,1500-g.lv*35); paintInfo(); }
function wpick(list){ var s=0; list.forEach(function(x){ s+=x[1]; }); var r=Math.random()*s; for(var i=0;i<list.length;i++){ r-=list[i][1]; if(r<=0) return list[i][0]; } return list[0][0]; }
function boxUpdate(){ var g=G, t=now();
  g.box.forEach(function(b){ if(b.open||t-b.t0<1000) return; b.open=t; SND.play("boom");
    if(b.item){ g.pick.push({k:b.item,yaw:b.yaw,pitch:b.pitch+4,t0:t}); return; }
    var d=EN[b.k], hp=d.hp*(1+g.lv*.08); g.en.push({k:b.k,d:d,yaw:b.yaw,pitch:d.fly?b.pitch+2:-4,rise:d.fly?6+Math.random()*12:null,dist:b.dist,hp:hp,max:hp,t0:t,pop:t,hitT:0,frz:0,atkT:t+600,ph:Math.random()*6,dead:0}); paintInfo(); });
  g.box=g.box.filter(function(b){ return !b.open||t-b.open<900; }); }
function projE(e){ var g=G, fh=62, fv=fh*g.H/g.W; var dy=angD(e.yaw,g.yaw), dp=e.pitch-g.pitch; return {x:g.W/2+dy/(fh/2)*g.W/2, y:g.H/2-dp/(fv/2)*g.H/2, on:Math.abs(dy)<fh/2+6}; }
function robotHit(x,y,w,dmg,area){ var g=G, hit=null, bd=1e9, t=now(), shot=false;
  (g.bul||[]).forEach(function(b){ if(b.dead) return; var p=projE(b), r=10*(2.2/Math.max(1,b.dist))+16+(area||0); if(p.on&&Math.hypot(x-p.x,y-p.y)<r){ b.dead=1; shot=true; spark(p.x,p.y,"#ffb3c1",10); dmgTxt(p.x,p.y-16,L("KAAT DI!","BLOCKED!"),"#9be7ff",22,.7); } });
  g.en.forEach(function(e){ if(e.dead) return; var p=projE(e), s=e.d.sz*rU()*(2.6/Math.max(1,e.dist)), r=s*.42+(area||0), d=Math.hypot(x-p.x,y-p.y); if(d<r&&d<bd){ bd=d; hit=e; } if(area&&d<r) dmgE(e,dmg*.8,p,w); });
  g.pick.forEach(function(pk){ var p=projE(pk), d=Math.hypot(x-p.x,y-p.y); if(d<(area?area:48)&&!pk.got&&p.on){ pk.got=1; SND.play("pick"); takePick(pk.k,p); } });
  g.pick=g.pick.filter(function(pk){ return !pk.got&&t-pk.t0<10000; });
  if(hit&&!area){ dmgE(hit,dmg,projE(hit),w); return true; } return !!hit||shot; }
function takePick(k,p){ var g=G;
  if(k==="p_heart"||k==="i_heart"){ g.hp=Math.min(g.maxHp,g.hp+30); dmgTxt(p.x,p.y,"+30 ❤️","#ff6b9a",30); }
  else if(k==="p_gem"){ try{ A.coin&&A.coin.add(5); }catch(e){} dmgTxt(p.x,p.y,"+5 🪙","#ffd60a",30); fxPush("coins",p.x,p.y,40,120,600); }
  else if(k==="i_med"){ g.med++; dmgTxt(p.x,p.y,"+1 🩹","#4ade80",30); }
  else if(k==="i_gren"){ g.gren++; dmgTxt(p.x,p.y,"+1 💣","#a3e635",30); }
  else if(k==="i_ammo"){ g.ammo=g.w.mag; g.rel=0; g.paintAm(); dmgTxt(p.x,p.y,L("GOLIYAN!","AMMO!"),"#fde047",30); }
  else if(k==="i_vest"){ g.arm=50; dmgTxt(p.x,p.y,"+50 🛡",""+"#60a5fa",30); }
  else { g.en.forEach(function(e2){ if(!e2.dead) dmgE(e2,120,projE(e2),g.w); }); boomFx(g.W/2,g.H/2,g.W*.5); SND.play("boom"); dmgTxt(p.x,p.y,"💣 BOOM!","#ff9a1f",40); }
  if(g.P) g.P.cnt(g.med,g.gren); }
function dmgE(e,dmg,p,w){ var g=G; if(e.dead) return; var d=Math.round(dmg*(.9+Math.random()*.2)); e.hp-=d; e.hitT=now(); if(w&&w.freeze) e.frz=now()+1400; e.dist=Math.min(11,e.dist+(e.d.boss?.05:.25));
  dmgTxt(p.x,p.y-20,"-"+d,e.d.boss?"#ff5577":"#ffd60a",e.d.boss?40:32); SND.play("hit"); g.dmg+=d;
  if(e.hp<=0){ e.dead=now(); SND.play(e.d.boss?"boom":"die"); boomFx(p.x,p.y,e.d.boss?120:50); fxPush(e.d.boss?"boom":"smoke",p.x,p.y,e.d.sz*g.H*.4,e.d.sz*g.H*(e.d.boss?1.6:1.1),e.d.boss?700:520,Math.random()*6);
    if(e.d.boss){ SND.fun(); dmgTxt(p.x,p.y-80,"BOSS K.O.!","#ffffff",52,1.3); g.pick.push({k:"i_med",yaw:e.yaw-5,pitch:e.pitch,t0:now()}); g.pick.push({k:"i_vest",yaw:e.yaw+5,pitch:e.pitch,t0:now()}); }
    else if(Math.random()<.24) g.pick.push({k:wpick(DROP),yaw:e.yaw,pitch:Math.max(-4,e.pitch),t0:now()});
    g.kos++; try{ if(A.coin&&Math.random()<.35) A.coin.add(1); }catch(x){} paintInfo(); } }
function robotUpdate(dt){ var g=G, t=now();
  if(ORI.ok&&!g.drag){ g.yaw+=angD(ORI.yaw,g.yaw)*Math.min(1,dt*14); g.pitch+=(ORI.pitch-g.pitch)*Math.min(1,dt*14); }
  robotSpawn(); boxUpdate();
  g.en.forEach(function(e){ if(e.dead) return; if(e.rise!=null&&e.pitch<e.rise) e.pitch=Math.min(e.rise,e.pitch+dt*26);
    var sp=e.d.spd*(1+g.lv*.035)*(t<e.frz?.25:1)*(t-e.pop<500?0:1); e.dist=Math.max(1,e.dist-sp*dt*6); e.ph+=dt*(e.d.zig?6:2.5);
    if(e.d.zig) e.yaw+=Math.sin(e.ph)*dt*30; if(e.d.dash&&Math.sin(e.ph*.5)>.97) e.dist=Math.max(1,e.dist-1.2);
    if(e.d.shoot&&e.dist<7.5&&t-(e.sh||e.pop)>2100-Math.min(1200,g.lv*30)){ e.sh=t; g.bul.push({yaw:e.yaw,pitch:e.pitch,dist:e.dist,t0:t,src:e}); }
    if(e.dist<=1.05&&t-e.atkT>1150&&t>=e.frz){ e.atkT=t; hurt(e.d.atk*(1+g.lv*.045),e.yaw); } });
  g.bul=(g.bul||[]).filter(function(b){ if(b.dead) return false; b.dist-=dt*3.2; if(b.dist<=1){ hurt(8+g.lv*.45,b.yaw); return false; } return true; });
  if(!g.done&&!g.wave.length&&!g.box.length&&g.en.every(function(e){ return e.dead; })) robotWin();
  if(!g.done&&g.hp<=0) robotLose(); }
function hurt(n,yaw){ var g=G; if(g.done) return; n=Math.round(n); if(g.arm>0){ var ab=Math.min(g.arm,Math.round(n*.7)); g.arm-=ab; n-=ab; }
  g.hp=Math.max(0,g.hp-n); g.red=1; g.shake=.35; SND.play("hurt"); try{ if(navigator.vibrate) navigator.vibrate(70); }catch(e){}
  if(yaw!=null){ var dy=angD(yaw,g.yaw); if(Math.abs(dy)>28) g.edge={s:dy<0?-1:1,t:now()}; }
  dmgTxt(g.W/2,g.H*.72,"-"+n+" ❤️"+(g.edge&&now()-g.edge.t<50?(g.edge.s<0?"  ◀ "+L("baayein!","left!"):"  "+L("daayein!","right!")+" ▶"):""),"#ff3355",34); }
/* robot duniya ka chitra: dibbe, robot, goli, saman, kinare ke teer */
function robotDraw(c,t,cx,cy){ var g=G, onT=false, off=[], U=rU();
  g.box.forEach(function(b){ var p=projE(b), sc=U*.4*(2.4/Math.max(1,b.dist)), ty=BOXT[b.ty];
    if(!p.on){ if(!b.open) off.push({yaw:b.yaw,pitch:b.pitch,dist:b.dist,box:1}); return; }
    var k=(t-b.t0)/1000; if(k<0) return; var fr, sh=0, al=1; if(b.open){ fr="x_"+ty+"2"; al=1-(t-b.open)/900; } else if(k<.55){ fr="x_"+ty+"0"; sh=Math.sin(t/40)*2; } else { fr="x_"+ty+"1"; sh=Math.sin(t/22)*5; }
    c.save(); c.globalAlpha=.32*al; c.fillStyle="#000"; c.beginPath(); c.ellipse(p.x,p.y+sc*.46,sc*.42,sc*.08,0,0,7); c.fill(); c.restore();
    spr2(c,BTM,BOT2,fr,p.x+sh,p.y,sc*(b.open?1.15:1),al);
    if(!b.open&&k>.55){ c.save(); c.globalAlpha=.5+Math.sin(t/60)*.3; c.font="900 "+Math.round(sc*.3)+"px system-ui"; c.textAlign="center"; c.fillStyle="#ffd60a"; c.fillText("!",p.x,p.y-sc*.62); c.restore(); } });
  g.pick.forEach(function(pk){ var p=projE(pk); if(!p.on) return; c.save(); c.shadowColor="#fff59d"; c.shadowBlur=20; var bob=Math.sin(t/300)*6;
    if(pk.k.charAt(0)==="i") spr2(c,UIM,UI2,pk.k,p.x,p.y+bob,46); else spr(c,pk.k,p.x,p.y+bob,48); c.restore();
    if(Math.hypot(cx-p.x,cy-p.y)<48) onT=true; });
  var list=g.en.filter(function(e){ return !e.dead||t-e.dead<500; }).sort(function(a,b){ return b.dist-a.dist; });
  list.forEach(function(e){ var p=projE(e), sc=e.d.sz*U*(2.6/Math.max(1,e.dist)), y=p.y+(e.d.hop?-Math.abs(Math.sin(e.ph*1.6))*sc*.25:Math.sin(e.ph)*sc*.06), al=e.dead?1-(t-e.dead)/500:1, pop=Math.min(1,(t-e.pop)/300);
    if(!p.on){ if(!e.dead) off.push(e); return; }
    if(!e.dead&&Math.hypot(cx-p.x,cy-y)<sc*.42) onT=true;
    if(!e.d.fly&&!e.dead){ c.save(); c.globalAlpha=.35; c.fillStyle="#000"; c.beginPath(); c.ellipse(p.x,p.y+sc*.45,sc*.32,sc*.07,0,0,7); c.fill(); c.restore(); }
    c.save(); if(t<e.frz) c.filter="hue-rotate(160deg) saturate(1.6) brightness(1.15)"; if(t-e.hitT<90) c.filter="brightness(2.2)";
    var h=sc*(.4+.6*pop), flip=angD(e.yaw,g.yaw)>0, rot=e.dead?(t-e.dead)/200:0; if(e.d.b) spr2(c,BTM,BOT2,e.d.b,p.x,y,h,al,false,rot); else spr(c,e.d.s,p.x,y,h,al,flip,rot); c.restore();
    if(!e.dead&&(e.hp<e.max||e.d.boss)) hpBar(c,p.x,y-sc*.55,clamp(sc*.7,50,200),e.hp,e.max,e.d.boss?"👑 BOSS":"");
    if(e.dist<1.6&&!e.dead){ c.save(); c.globalAlpha=.25+Math.sin(t/90)*.15; c.strokeStyle="#ff2d55"; c.lineWidth=4; c.beginPath(); c.arc(p.x,y,sc*.5,0,7); c.stroke(); c.restore(); } });
  (g.bul||[]).forEach(function(b){ var p=projE(b); if(!p.on){ off.push({yaw:b.yaw,pitch:b.pitch,dist:b.dist,bul:1}); return; } var r=10*(2.2/Math.max(1,b.dist)); c.save(); c.fillStyle="#ff3355"; c.shadowColor="#ff3355"; c.shadowBlur=14; c.beginPath(); c.arc(p.x,p.y,r,0,7); c.fill(); c.strokeStyle="#fff"; c.lineWidth=2; c.stroke(); c.restore(); if(Math.hypot(cx-p.x,cy-p.y)<r+16) onT=true; });
  /* kinare ke teer: jo dikh nahi raha, wo kidhar hai (paas = bada, laal, dhadakta) */
  var sides={"-1":[],"1":[]}; off.forEach(function(e){ sides[angD(e.yaw,g.yaw)<0?"-1":"1"].push(e); });
  [-1,1].forEach(function(sd){ var arr=sides[String(sd)].sort(function(a,b){ return a.dist-b.dist; }).slice(0,4); arr.forEach(function(e,i){ var near=e.dist<3||e.bul, fv=62*g.H/g.W, y=clamp(g.H/2-(e.pitch-g.pitch)/(fv/2)*g.H/2,92,g.H-70)+i*6, x=sd<0?26:g.W-26, pul=near?1+Math.sin(t/90)*.15:1;
      c.save(); c.translate(x,y); c.rotate(sd*Math.PI/2); c.globalAlpha=near?1:.8; spr2(c,UIM,UI2,near?"tb_ured":"tb_ured",0,0,(near?44:34)*pul,1); c.restore();
      c.save(); c.font="900 "+(near?16:13)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=3.5; c.strokeStyle="rgba(0,0,0,.75)"; var lab=e.box?"📦":e.bul?"🔴":"🤖"; c.strokeText(lab,x+sd*-30,y); c.fillStyle="#fff"; c.fillText(lab,x+sd*-30,y); c.restore(); }); });
  if(g.edge&&t-g.edge.t<650){ var ek=1-(t-g.edge.t)/650, gx=g.edge.s<0?0:g.W, gr=c.createLinearGradient(gx,0,g.edge.s<0?g.W*.28:g.W*.72,0); gr.addColorStop(0,"rgba(255,20,60,"+(ek*.7)+")"); gr.addColorStop(1,"rgba(255,20,60,0)"); c.fillStyle=gr; c.fillRect(0,0,g.W,g.H); }
  return onT; }
function robotWin(){ var g=G; g.done=true; var s=load(), L_=g.lv, coins=10+L_*2; s.lv=Math.max(s.lv,L_+1); s.wins++; s.best=Math.max(s.best,L_); save(s); try{ A.coin&&A.coin.add(coins); }catch(e){} SND.play("coin"); try{ A.sfx("win"); A.confetti(); }catch(e){}
  var nw=W.filter(function(w){ return w.lv===L_+1&&w.cost>0; })[0];
  setTimeout(function(){ if(G!==g) return; A.over(g.wrap,"🎉 "+L("Level ","Level ")+L_+" "+L("jeet!","won!"),"💀 "+g.kos+" · 💥 "+g.dmg+" · +"+coins+" 🪙"+(nw?" · "+nw.e+" "+nw.n+" "+L("khul gaya!","unlocked!"):""),null,
    [["▶ "+L("Agla level","Next level")+" "+(L_+1),"gold",function(){ play("robot"); }],["🏠 Menu","",function(){ stop(); menu(); }]],s.wins); },700); }
function robotLose(){ var g=G; g.done=true; SND.play("die"); SND.fun(); try{ A.sfx("fail"); }catch(e){}
  setTimeout(function(){ if(G!==g) return; A.over(g.wrap,"💔 "+L("Robot jeet gaye","The robots won"),L("Level ","Level ")+g.lv+" · 💀 "+g.kos+" · 💥 "+g.dmg,null,
    [["🔄 "+L("Phir se","Try again"),"gold",function(){ play("robot"); }],["🏠 Menu","",function(){ stop(); menu(); }]]); },600); }

/* ---------------- 🥫 v70: Dibba Uchaal — dibbon ko goli maar kar hawa me rakho, girne mat do ----------------
   (idea: Tomoya-Matsubara ka AR "cans juggling" — code / tasveer unka nahi, sab apna) */
var CANC=[["#ef4444","#7f1d1d"],["#3b82f6","#1e3a8a"],["#22c55e","#14532d"],["#f59e0b","#78350f"],["#a855f7","#4c1d95"],["#ec4899","#831843"],["#14b8a6","#134e4a"]];
function dibbaStart(){ var g=G, L_=g.dlv, n=Math.min(7,1+Math.ceil(L_/2)); g.cans=[]; g.lives=n; g.hits=0; g.dur=(20+Math.min(20,L_))*1000; g.tEnd=0; g.started=false;
  for(var i=0;i<n;i++) (function(i){ setTimeout(function(){ if(G!==g||g.done) return; dibbaToss(i); if(i===0){ g.started=true; g.tEnd=now()+g.dur; } },400+i*700); })(i);
  g.msg("🥫 "+L("Level ","Level ")+L_+": "+n+" "+L("dibbe — tap karke goli maaro, girne mat do!","cans — tap to shoot, don't let them drop!"),2600); paintInfo(); }
function dibbaToss(i){ var g=G, s=Math.min(g.W,g.H)/390, col=CANC[i%CANC.length];
  g.cans.push({x:g.W*(.25+Math.random()*.5),y:g.H+40*s,vx:(Math.random()-.5)*120*s,vy:-(g.H*1.15+Math.random()*g.H*.2),rot:0,vr:(Math.random()-.5)*4,c:col,r:30*s,hits:0,dead:0,frz:0,t0:now()}); SND.play("throw"); }
function dibbaGrav(){ var g=G; return g.H*(1.05+Math.min(.9,g.dlv*.045)); }
function dibbaUpdate(dt){ var g=G, t=now(), gr=dibbaGrav();
  g.cans.forEach(function(k){ if(k.dead) return; var gk=t<k.frz?.25:1; k.vy+=gr*dt*gk; k.x+=k.vx*dt*gk; k.y+=k.vy*dt*gk; k.rot+=k.vr*dt;
    if(k.x<k.r){ k.x=k.r; k.vx=Math.abs(k.vx)*.8; } if(k.x>g.W-k.r){ k.x=g.W-k.r; k.vx=-Math.abs(k.vx)*.8; } if(k.y<k.r*.8&&k.vy<0){ k.vy*=-.3; }
    if(k.y>g.H+k.r*2&&k.vy>0&&t-k.t0>800){ k.dead=t; g.lives--; SND.play("hurt"); try{ if(navigator.vibrate) navigator.vibrate(60); }catch(e){} g.red=.6; dmgTxt(clamp(k.x,40,g.W-40),g.H-160,"-1 🥫","#ff3355",34); paintInfo(); } });
  if(g.started&&!g.done){ if(g.lives<=0) dibbaEnd(false); else if(t>=g.tEnd) dibbaEnd(true); } }
function dibbaHit(x,y,w,area){ var g=G, t=now(), hit=false, s=Math.min(g.W,g.H)/390;
  g.cans.forEach(function(k){ if(k.dead) return; var d=Math.hypot(x-k.x,y-k.y); if(d<k.r*1.25+(area||0)){ hit=true; k.hits++; g.hits++;
      var push=(k.x-x)/(k.r*1.25+(area||1)); k.vy=-(g.H*(.78+Math.random()*.18))*(w.boom?1.25:1); k.vx=clamp(k.vx*.4+push*260*s+(Math.random()-.5)*60*s,-420*s,420*s); k.vr=(Math.random()-.5)*10;
      if(w.freeze) k.frz=t+1300; SND.play("can"); spark(k.x,k.y,"#fff3b0",8); if(k.hits%10===0) dmgTxt(k.x,k.y-40,"+"+k.hits+" 🔥","#ffd60a",28);
      if(t-g.comboT<900) g.combo++; else g.combo=1; g.comboT=t; if(CMB.indexOf(g.combo)>=0||(g.combo>20&&g.combo%10===0)) dmgTxt(g.W/2,g.H*.22,"COMBO x"+g.combo,"#ffb020",30); } });
  paintInfo(); return hit; }
function dibbaEnd(win){ var g=G; if(g.done) return; g.done=true; var s=load(), L_=g.dlv, kept=Math.max(0,g.lives);
  if(win){ var coins=5+L_*2+kept*2; s.dlv=Math.max(s.dlv,L_+1); s.dwins=(s.dwins|0)+1; s.dbest=Math.max(s.dbest|0,g.hits); s.wins++; save(s); try{ A.coin&&A.coin.add(coins); }catch(e){} SND.play("coin"); try{ A.sfx("win"); A.confetti(); }catch(e){}
    setTimeout(function(){ if(G!==g) return; A.over(g.wrap,"🎉 "+L("Level ","Level ")+L_+" "+L("paar!","cleared!"),"🥫 "+kept+" "+L("bache","saved")+" · ⭐ "+g.hits+" "+L("vaar","hits")+" · +"+coins+" 🪙",null,
      [["▶ "+L("Agla level","Next level")+" "+(L_+1),"gold",function(){ play("dibba"); }],["🏠 Menu","",function(){ stop(); menu(); }]],s.wins); },500); }
  else { s.dbest=Math.max(s.dbest|0,g.hits); save(s); SND.play("die"); SND.fun(); try{ A.sfx("fail"); }catch(e){}
    setTimeout(function(){ if(G!==g) return; A.over(g.wrap,"💔 "+L("Saare dibbe gir gaye","All cans dropped"),L("Level ","Level ")+L_+" · ⭐ "+g.hits+" "+L("vaar","hits"),null,
      [["🔄 "+L("Phir se","Try again"),"gold",function(){ play("dibba"); }],["🏠 Menu","",function(){ stop(); menu(); }]]); },500); } }
function drawCan(c,k,t){ var r=k.r, h=r*2.1; c.save(); c.translate(k.x,k.y); c.rotate(k.rot);
  if(t<k.frz){ c.shadowColor="#7dd3fc"; c.shadowBlur=20; }
  var gr=c.createLinearGradient(-r,0,r,0); gr.addColorStop(0,k.c[1]); gr.addColorStop(.35,k.c[0]); gr.addColorStop(.55,"#ffffff"); gr.addColorStop(.62,k.c[0]); gr.addColorStop(1,k.c[1]);
  rr(c,-r,-h/2,r*2,h,r*.25); c.fillStyle=gr; c.fill(); c.lineWidth=4; c.strokeStyle="#151019"; c.stroke(); c.shadowBlur=0;
  c.fillStyle="#d1d5db"; c.beginPath(); c.ellipse(0,-h/2,r*.98,r*.26,0,0,7); c.fill(); c.stroke(); c.fillStyle="#9ca3af"; c.beginPath(); c.ellipse(0,-h/2,r*.6,r*.14,0,0,7); c.fill();
  c.fillStyle="#e5e7eb"; c.fillRect(-r,h/2-r*.22,r*2,r*.16);
  c.font="900 "+Math.round(r*.62)+"px system-ui,sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillStyle="#fff"; c.strokeStyle="rgba(0,0,0,.45)"; c.lineWidth=4; c.strokeText("ASB",0,r*.05); c.fillText("ASB",0,r*.05);
  c.fillStyle="rgba(40,10,20,.85)"; for(var i=0;i<Math.min(6,k.hits);i++){ c.beginPath(); c.arc(Math.sin(i*2.3)*r*.6,Math.cos(i*1.7)*h*.32,r*.08,0,7); c.fill(); }
  c.restore(); }
function dibbaDraw(c,t){ var g=G; g.cans.forEach(function(k){ if(!k.dead) drawCan(c,k,t); });
  if(g.started&&!g.done){ var left=Math.max(0,g.tEnd-t), k=left/g.dur; c.save(); var bw=Math.min(220,g.W*.55), x0=g.W/2-bw/2, y0=78; c.fillStyle="rgba(0,0,0,.5)"; rr(c,x0-3,y0-3,bw+6,16,8); c.fill();
    c.fillStyle=k>.3?"#38bdf8":"#f59e0b"; rr(c,x0,y0,bw*k,10,5); c.fill(); c.font="800 13px system-ui"; c.textAlign="center"; c.fillStyle="#fff"; c.fillText("⏱ "+Math.ceil(left/1000)+"s",g.W/2,y0+28); c.restore(); } }

/* ---------------- ⚔️ Dost se Jung (2 phone) ---------------- */
function jungRound(first){ var g=G; g.hp=100; g.foeHp=100; g.rs=0; g.cd=3; g.shield=0; g.rt=0; g.ammo=g.w.mag; g.rel=0; g.med=2; g.gren=1; g.healT=0; if(g.P) g.P.cnt(g.med,g.gren); g.paintAm();
  var tick=function(){ if(G!==g) return; if(g.cd>0){ g.msg(String(g.cd),900); SND.play("beep"); g.cd--; setTimeout(tick,1000); } else { g.rs=1; g.rt=now(); g.shield=now()+1500; g.msg("🔥 "+L("JUNG!","FIGHT!"),1000); SND.play("go"); } };
  setTimeout(tick,first?600:1200); paintInfo(); }
function jungEnd(iWon){ var g=G; if(g.rs!==1) return; g.rs=2; g.rw[iWon?0:1]++; paintInfo();
  if(iWon){ SND.fun(); try{ A.confetti(); }catch(e){} } else SND.play("die");
  if(g.rw[0]>=2||g.rw[1]>=2){ g.done=true; var won=g.rw[0]>=2, s=load(); if(won){ s.wins++; save(s); try{ A.coin&&A.coin.add(30); }catch(e){} }
    setTimeout(function(){ if(G!==g) return; A.over(g.wrap,won?"🥇 "+L("Aap jeete!","You won!"):"😢 "+L("Dost jeet gaya","Your friend won"),g.rw[0]+" - "+g.rw[1]+" · 💥 "+g.dmg+(won?" · +30 🪙":""),null,
      [["🔄 "+L("Phir se lado","Rematch"),"gold",function(){ NET.send({t:"again"}); A.toast("⏳ "+L("Dost ko bula rahe hain…","Asking your friend…")); }],["🏠 Menu","",function(){ NET.send({t:"bye"}); stop(); menu(); }]]); },900); return; }
  g.msg(iWon?"🎉 "+L("Round jeeta!","Round won!"):"😵 "+L("Round haare","Round lost"),1800); g.round++; setTimeout(function(){ if(G===g) jungRound(false); },2200); }
function jungUpdate(){ var g=G; if(g.rs===1&&now()-g.rt>120000&&g.toutR!==g.round){ g.toutR=g.round; if(NET.seat===0) NET.send({t:"tout",a:g.hp,b:g.foeHp}); } }
function jungNet(e){ var g=G, d=e.d||{}; if(e.s===NET.seat){ if(d.t==="tout"&&g.rs===1){ if(d.a===d.b){ g.rs=2; g.msg("🤝 "+L("Barabar! Round dobara","Draw! Replay the round"),1800); setTimeout(function(){ if(G===g) jungRound(false); },2000); } else jungEnd(d.a>d.b); } return; }
  if(d.t==="hit"&&g.rs===1){ if(now()<g.shield){ return; } var n=Math.max(1,Math.min(200,d.d|0)); g.hp=Math.max(0,g.hp-n); g.red=1; g.shake=.4; SND.play("hurt"); try{ if(navigator.vibrate) navigator.vibrate([60,30,60]); }catch(x){}
    var we=wGet(d.w); dmgTxt(g.W/2,g.H*.7,"-"+n+" "+we.e+(d.p==="head"?" HEADSHOT":""),"#ff3355",d.p==="head"?40:34); NET.send({t:"hp",v:g.hp});
    if(g.hp<=0){ NET.send({t:"ko"}); jungEnd(false); } }
  else if(d.t==="hp"){ g.foeHp=clamp(d.v|0,0,100); }
  else if(d.t==="ko"){ g.foeHp=0; jungEnd(true); }
  else if(d.t==="tout"&&g.rs===1){ var mine=NET.seat===0?d.a:d.b, his=NET.seat===0?d.b:d.a; mine=g.hp; if(mine===his){ g.rs=2; g.msg("🤝 "+L("Barabar! Round dobara","Draw! Replay the round"),1800); setTimeout(function(){ if(G===g) jungRound(false); },2000); } else jungEnd(mine>his); }
  else if(d.t==="again"){ if(g.done){ g.rw=[0,0]; g.round=1; g.done=false; var o=g.wrap.querySelector(".rmover"); if(o) o.remove(); jungRound(true); } }
  else if(d.t==="bye"){ A.toast("👋 "+L("Dost chala gaya","Your friend left")); }
  else if(d.t==="emo"){ g.emo.push({e:String(d.e||"😂").slice(0,4),t0:now(),x:.2+Math.random()*.6}); } }

/* ---------------- ✨ effects ---------------- */
function dmgTxt(x,y,s,col,size,life){ var g=G; if(!g) return; var tn=now(), k=0; g.txt.forEach(function(q){ if(tn-q.t0<450&&Math.abs(q.x0-x)<90&&Math.abs(q.y0-y)<90) k++; }); var y0=y; y-=k*((size||32)*.95); g.txt.push({x0:x,y0:y0,x:x,y:y,s:s,col:col,sz:size||32,t0:now(),life:(life||.9)*1000,vx:(Math.random()-.5)*.6}); if(g.txt.length>40) g.txt.shift(); }
function spark(x,y,col,n){ var g=G; for(var i=0;i<n;i++) g.fx.push({x:x,y:y,vx:(Math.random()-.5)*7,vy:(Math.random()-.5)*7,l:.6,c:col,r:2+Math.random()*2}); }
function splatFx(x,y,col,water){ var g=G; for(var i=0;i<(water?26:18);i++){ var a=Math.random()*Math.PI*2, s=2+Math.random()*7; g.fx.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2,l:.8,c:col,r:3+Math.random()*(water?4:6),grav:1}); } }
function boomFx(x,y,r){ var g=G; g.shake=.6; g.flash=1.2; for(var i=0;i<34;i++){ var a=Math.random()*Math.PI*2, s=3+Math.random()*10; g.fx.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,c:["#fff3a0","#ffb020","#ff5a1f","#7a2a10"][i%4],r:4+Math.random()*8}); }
  g.fx.push({x:x,y:y,vx:0,vy:0,l:.5,ring:r||80,c:"#ffd27a"}); }

/* ---------------- 🖌 draw loop ---------------- */
function loop(){ var g=G; if(!g){ RAF=0; return; } RAF=requestAnimationFrame(loop); var t=now(), dt=Math.min(.05,(t-g.lt)/1000); g.lt=t; if(document.hidden) return;
  if(g.rel>0){ g.rel-=dt*1000; if(g.ring) g.ring.style.setProperty("--p",Math.round((1-g.rel/g.w.rel)*100)+"%"); if(g.rel<=0){ g.rel=0; g.ammo=g.w.mag; g.paintAm(); if(g.ring) g.ring.style.setProperty("--p","0%"); } }
  if(g.fire&&g.w.auto) tryFire();
  /* AI aankh: har ~80ms ek baar */
  if((g.mode==="masti"||g.mode==="jung"||g.mode==="team")&&g.ai==="ok"&&g.cam&&g.video.readyState>=2&&t-g.lastDet>80){ g.lastDet=t; var r=POSE.detect(g.video,t);
    if(r){ g.detFail=0; trackPersons(r); } else if(++g.detFail>25){ g.ai="off"; g.msg("⚠️ "+L("AI aankh ruk gayi — seedha mode chalu","AI vision stopped — simple mode on"),3000); paintInfo(); } }
  var sdt=t<g.slowT?dt*.35:dt;   /* K.O. par slow-motion */
  if(g.mode==="robot"&&!g.done) robotUpdate(dt);
  if(g.mode==="dibba"&&!g.done) dibbaUpdate(sdt);
  if(g.mode==="jung") jungUpdate();
  if(g.mode==="team") teamUpdate();
  if(g.healT) healTick();
  draw(sdt); }
function drawBg(c){ var g=G, v=g.video;
  if(g.cam&&v.readyState>=2&&v.videoWidth){ var vw=v.videoWidth, vh=v.videoHeight, s=Math.max(g.W/vw,g.H/vh), dw=vw*s, dh=vh*s;
    c.save(); if(g.mirror){ c.translate(g.W,0); c.scale(-1,1); } c.drawImage(v,(g.W-dw)/2,(g.H-dh)/2,dw,dh); c.restore(); return; }
  var im=BGS[((g.mode==="dibba"?g.dlv:g.lv)-1)%BGS.length]; if(ok(im)){ var s2=g.H/im.naturalHeight*1.25, iw=im.naturalWidth*s2, off=-(((g.yaw||0)%360+360)%360)/360*iw*2, oy=-(g.pitch||0)*2-g.H*.12;
      for(var k=-1;k<3;k++) c.drawImage(im,off+k*iw,oy,iw,im.naturalHeight*s2); c.fillStyle="rgba(10,0,30,.25)"; c.fillRect(0,0,g.W,g.H); }
  else { var gr=c.createLinearGradient(0,0,0,g.H); gr.addColorStop(0,"#1b1050"); gr.addColorStop(1,"#3a1590"); c.fillStyle=gr; c.fillRect(0,0,g.W,g.H); } }
function hpBar(c,x,y,w,v,max,name,col){ var h=10, k=clamp(v/max,0,1); c.save(); c.fillStyle="rgba(10,5,25,.72)"; rr(c,x-w/2-3,y-3,w+6,h+6,7); c.fill(); c.strokeStyle="rgba(255,255,255,.25)"; c.lineWidth=1.5; c.stroke();
  var gr=c.createLinearGradient(x-w/2,0,x+w/2,0); if(k>.5){ gr.addColorStop(0,"#16a34a"); gr.addColorStop(1,"#4ade80"); } else if(k>.25){ gr.addColorStop(0,"#d97706"); gr.addColorStop(1,"#fbbf24"); } else { gr.addColorStop(0,"#b91c1c"); gr.addColorStop(1,"#f87171"); }
  c.fillStyle=gr; rr(c,x-w/2,y,Math.max(2,w*k),h,5); c.fill(); c.fillStyle="rgba(255,255,255,.35)"; rr(c,x-w/2,y,Math.max(2,w*k),h*.4,3); c.fill();
  c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=1; c.beginPath(); for(var i=1;i<10;i++){ c.moveTo(x-w/2+w*i/10,y); c.lineTo(x-w/2+w*i/10,y+h); } c.stroke();
  if(name){ c.font="800 13px system-ui,sans-serif"; c.textAlign="center"; c.textBaseline="bottom"; c.lineWidth=3.5; c.strokeStyle="rgba(0,0,0,.75)"; c.strokeText(name,x,y-5); c.fillStyle=col||"#fff"; c.fillText(name,x,y-5); } c.restore(); }
function rr(c,x,y,w,h,r){ r=Math.min(r,w/2,h/2); if(w<=0) w=.1; c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
/* nishane par aaya insaan: laal kone (target lock) */
function lockBox(c,p,t){ var P=p.P, x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; P.forEach(function(q){ if(q.v>.35){ x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x); y1=Math.max(y1,q.y); } }); if(x1<x0) return;
  var hd=headOf(p); if(hd) y0=Math.min(y0,hd.y-hd.r); var pad=14+Math.sin(t/120)*3; x0-=pad; y0-=pad; x1+=pad; y1+=pad; var L_=Math.min(34,(x1-x0)*.25);
  c.save(); c.strokeStyle="#ff2d55"; c.lineWidth=4; c.shadowColor="#ff2d55"; c.shadowBlur=10; c.beginPath();
  [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(function(k){ c.moveTo(k[0],k[1]+L_*k[3]); c.lineTo(k[0],k[1]); c.lineTo(k[0]+L_*k[2],k[1]); }); c.stroke(); c.restore(); }
/* v79: upar baayein jaan ki patti (aadi screen me neeche buttons ke liye jagah) */
function topBars(c,t){ var g=G, y=66, hw=Math.min(230,g.W*.3), x=14+hw/2;
  if(g.mode==="robot"||g.mode==="jung"){ hpBar(c,x,y,hw,g.hp,g.mode==="jung"?100:g.maxHp,"❤️ "+(g.mode==="jung"?L("Aapki jaan ","Your health "):"")+Math.round(g.hp),g.mode==="jung"?"#c6f6d5":"#ffd1dc");
    if(g.arm>0){ c.save(); c.fillStyle="rgba(10,5,25,.7)"; rr(c,x-hw/2-3,y+14,hw+6,9,4); c.fill(); c.fillStyle="#60a5fa"; rr(c,x-hw/2,y+16,hw*Math.min(1,g.arm/50),5,3); c.fill(); c.restore(); spr2(c,UIM,UI2,"i_vest",x+hw/2+14,y+18,20); } }
  if(g.mode==="team"){ [0,1].forEach(function(tm,i){ var yy=y+i*34, me=tm===g.myTeam; hpBar(c,x+14,yy,hw-6,g.thp[tm],g.tmax[tm],L(TCOL[tm][0],TCOL[tm][1])+(me?" ("+L("aapki team","your team")+")":"")+"  "+Math.round(g.thp[tm]),TCOL[tm][2]); spr2(c,UIM,UI2,tm?"tb_red":"tb_blue",x-hw/2-4,yy+5,26); }); }
  if(g.healT){ var k=Math.min(1,(now()-g.healT)/2000); c.save(); c.globalAlpha=.18+Math.sin(t/120)*.06; c.fillStyle="#22c55e"; c.fillRect(0,0,g.W,g.H); c.globalAlpha=1; c.font="900 20px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.7)"; var tx="🩹 "+Math.round(k*100)+"%"; c.strokeText(tx,g.W/2,g.H*.4); c.fillStyle="#bbf7d0"; c.fillText(tx,g.W/2,g.H*.4); c.restore(); } }
function draw(dt){ var g=G, c=g.c, t=now(); c.setTransform(g.dpr,0,0,g.dpr,0,0);
  var sx=0, sy=0; if(g.shake>0){ g.shake-=dt; var m=g.shake*14; sx=(Math.random()-.5)*m; sy=(Math.random()-.5)*m; }
  c.save(); c.translate(sx,sy); drawBg(c);
  var onT=false, ap=aimPt(), cx=ap[0], cy=ap[1];
  /* insaan: chot ke nishaan, jaan ki patti, K.O. */
  if(g.mode==="masti"||g.mode==="jung"||g.mode==="team"){
    g.per.forEach(function(p){ var hd=headOf(p); if(!hd) return; var ko=p.ko&&t-p.ko<4200, tgt=!ko&&!g.done&&partAt(p,cx,cy,0);
      if(tgt){ onT=true; lockBox(c,p,t); if(!p.lk||t-p.lk>1500){ p.lk=t; SND.play("lock"); } }
      if(t-p.hitT<160){ c.save(); c.globalAlpha=.3; c.fillStyle="#ff2d55"; c.beginPath(); c.arc(hd.x,hd.y+hd.r*2.2,hd.r*2.4,0,7); c.fill(); c.restore(); }
      if(t<p.frz){ c.save(); c.globalAlpha=.28; c.fillStyle="#9be7ff"; c.beginPath(); c.arc(hd.x,hd.y+hd.r*2,hd.r*2.6,0,7); c.fill(); c.restore(); }
      drawStk(c,p,t);
      var hp=g.mode==="jung"?g.foeHp:p.hp, bw=clamp(hd.r*3,80,180);
      if(g.mode==="jung"||g.mode==="team"){ whoTick(p,t); if(!ko&&(Object.keys(SIG.all).length||g.mode==="team")) ffTag(c,p,hd,t,tgt); }
      if(!ko&&g.mode!=="team"&&!(g.mode==="jung"&&Object.keys(SIG.all).length)){ hpBar(c,hd.x,hd.y-hd.r-28,bw,hp,100,p.n+"  "+Math.round(hp),g.mode==="jung"?"#ffb3c1":"#fff");
        if(hp<35){ var sw2=Math.sin(t/160); c.save(); c.font=Math.round(hd.r*.55)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("💦",hd.x+hd.r*1.05,hd.y-hd.r*.4+sw2*3); c.restore(); } }
      if(ko){ var a=(t-p.ko)/900; c.save(); c.translate(hd.x,hd.y-hd.r*1.15); c.scale(1,.5); c.rotate(a*4); fxs(c,"stars",0,0,hd.r*2.1,.92); c.restore();
        c.save(); c.font="900 "+Math.round(hd.r*.9)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("😵",hd.x,hd.y); c.restore();
        var kk=Math.min(1,(t-p.ko)/250), sc=kk<1?.3+kk*1.1:1.4-Math.min(.2,(t-p.ko-250)/2000); c.save(); c.translate(hd.x,hd.y+hd.r*1.6); c.rotate(-.14); c.scale(sc,sc);
        c.font="900 "+Math.round(clamp(hd.r*1.2,38,90))+"px system-ui,sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=10; c.strokeStyle="#7f1d1d"; c.strokeText("K.O.",0,0); c.fillStyle="#fff"; c.fillText("K.O.",0,0); c.restore(); } });
    assignWho();
    if(g.ai==="off"){ onT=true; if(g.mode==="masti") hpBar(c,g.W/2,84,Math.min(240,g.W*.6),g.vhp==null?100:g.vhp,100,"🎯 "+L("Dushman","Enemy")+"  "+Math.round(g.vhp==null?100:g.vhp),"#fff"); } }
  /* aatma ud rahi hai (K.O.) */
  g.souls=g.souls.filter(function(s){ var k=(t-s.t0)/2200; if(k>=1) return false; var y=s.y-k*g.H*.28, x=s.x+Math.sin(k*9)*s.r*.5;
    spr(c,"e_ghost",x,y,s.r*2.4,(1-k)*.9,false,Math.sin(k*8)*.15);
    if(k<.75){ c.save(); c.globalAlpha=1-k/.75; c.font="900 18px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.7)"; c.strokeText(s.line,x,y-s.r*1.5); c.fillStyle="#fff"; c.fillText(s.line,x,y-s.r*1.5); c.restore(); } return true; });
  /* robot duniya (v79: dibbe, robot, teer) */
  if(g.mode==="robot"){ if(robotDraw(c,t,cx,cy)) onT=true; }
  if(g.mode==="dibba") dibbaDraw(c,t);
  if(g.mode==="jung"){
    if(!g.per.length&&g.ai==="ok"){ c.save(); c.font="800 15px system-ui"; c.textAlign="center"; c.fillStyle="rgba(255,255,255,.85)"; c.fillText("👀 "+L("Dost camera me nahi dikh raha","Your friend isn't in view"),g.W/2,g.H*.3); c.restore(); }
    if(now()<g.shield&&g.rs===1){ c.save(); c.strokeStyle="rgba(125,211,252,.6)"; c.lineWidth=10; c.strokeRect(5,5,g.W-10,g.H-10); c.restore(); }
    g.emo=g.emo.filter(function(e){ return t-e.t0<2500; }); g.emo.forEach(function(e){ var k=(t-e.t0)/2500; c.save(); c.globalAlpha=1-k; c.font="44px serif"; c.textAlign="center"; c.fillText(e.e,e.x*g.W,g.H*(.75-k*.5)); c.restore(); }); }
  if(g.mode==="team"){ if(!g.per.length&&g.ai==="ok"){ c.save(); c.font="800 15px system-ui"; c.textAlign="center"; c.fillStyle="rgba(255,255,255,.85)"; c.fillText("👀 "+L("Dushman camera me nahi dikh raha","No enemy in view"),g.W/2,g.H*.3); c.restore(); }
    if(now()<g.shield&&g.rs===1){ c.save(); c.strokeStyle="rgba(125,211,252,.6)"; c.lineWidth=10; c.strokeRect(5,5,g.W-10,g.H-10); c.restore(); }
    g.emo=g.emo.filter(function(e){ return t-e.t0<2500; }); g.emo.forEach(function(e){ var k=(t-e.t0)/2500; c.save(); c.globalAlpha=1-k; c.font="44px serif"; c.textAlign="center"; c.fillText(e.e,e.x*g.W,g.H*(.75-k*.5)); c.restore(); }); }
  if(g.mode==="masti"&&g.ai==="ok"&&!g.per.length){ c.save(); c.font="800 15px system-ui"; c.textAlign="center"; c.fillStyle="rgba(255,255,255,.9)"; c.lineWidth=3; c.strokeStyle="rgba(0,0,0,.6)"; var tx="👀 "+L("Camera dost ki taraf karo — poora dikhe to behtar","Point at a friend — full body works best"); c.strokeText(tx,g.W/2,g.H*.3); c.fillText(tx,g.W/2,g.H*.3); c.restore(); }
  /* udte hathiyar (chappal, tamatar, rocket…) — apni tasveer ke saath */
  g.pr=g.pr.filter(function(p){ var k=(t-p.t0)/p.dur; if(k>=1){ impact(p.x1,p.y1,p.w,p.w.dmg); return false; }
    var x=p.x0+(p.x1-p.x0)*k, y=p.y0+(p.y1-p.y0)*k-Math.sin(k*Math.PI)*g.H*(p.w.rk?.04:(g.mode==="dibba"?.05:.16)), s=(p.w.rk?70:90)*(1-k*.55)*Math.min(g.W,g.H)/390;
    var sp=WS.get(p.w.rk?"rocketP":p.w.k); c.save(); c.translate(x,y); c.rotate(p.w.rk?Math.atan2(p.y1-p.y0,p.x1-p.x0)+Math.PI:p.rot+k*10);
    if(p.w.k==="gren"&&spr2(c,UIM,UI2,"i_gren",0,0,s*.7)){ } else if(sp){ var sc=s/Math.max(sp.w,sp.h)*(p.w.rk?1.6:1); c.drawImage(sp.c,-sp.w*sc/2,-sp.h*sc/2,sp.w*sc,sp.h*sc); } else { c.font=Math.round(s)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(p.w.e,0,0); } c.restore();
    if(p.w.rk){ for(var q=0;q<2;q++) g.fx.push({x:x,y:y,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2+1,l:.5,c:q?"#9ca3af":"#ffb020",r:4+Math.random()*4}); } return true; });
  /* goli ki lakeer */
  g.tr=g.tr.filter(function(r){ var k=(t-r.t0)/(r.beam?120:70); if(k>=1) return false; c.save(); c.globalAlpha=1-k; c.strokeStyle=r.beam?(r.col||"#e879f9"):"#fff3b0"; c.lineWidth=r.beam?8:3; c.shadowColor=r.col||"#ffd54d"; c.shadowBlur=r.beam?20:8;
    c.beginPath(); c.moveTo(r.x0,r.y0); c.lineTo(r.x1,r.y1); c.stroke(); if(r.beam){ c.strokeStyle="#fff"; c.lineWidth=2.5; c.stroke(); } c.restore(); return true; });
  /* Asad ki effect tasveerein */
  g.fxs=g.fxs.filter(function(f){ var k=(t-f.t0)/f.life; if(k>=1) return false; var h=f.h0+(f.h1-f.h0)*Math.sqrt(k); fxs(c,f.n,f.x,f.y,h,k<.6?1:(1-k)/.4,f.rot+f.spin*k); return true; });
  /* chingari */
  g.fx=g.fx.filter(function(p){ p.l-=dt*1.6; if(p.l<=0) return false; c.save(); c.globalAlpha=clamp(p.l*1.5,0,1);
    if(p.ring){ c.strokeStyle=p.c; c.lineWidth=6; c.beginPath(); c.arc(p.x,p.y,p.ring*(1.2-p.l),0,7); c.stroke(); }
    else { p.x+=p.vx; p.y+=p.vy; if(p.grav) p.vy+=.35; p.vx*=.96; p.vy*=.96; c.fillStyle=p.c; c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); } c.restore(); return true; });
  /* damage number */
  g.txt=g.txt.filter(function(d){ var k=(t-d.t0)/d.life; if(k>=1) return false; var pop=k<.15?.6+k/.15*.6:1.2-(k-.15)*.25; c.save(); c.globalAlpha=k>.7?(1-k)/.3:1;
    c.font="900 "+Math.round(d.sz*pop)+"px system-ui,sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=Math.max(4,d.sz/7); c.strokeStyle="rgba(20,0,30,.9)";
    var y=d.y-k*60, x=d.x+d.vx*k*60; c.strokeText(d.s,x,y); c.fillStyle=d.col; c.fillText(d.s,x,y); c.restore(); return true; });
  c.restore();
  topBars(c,t);
  /* laal chamak (chot), safed chamak (K.O.) + nishana + hathiyar */
  if(g.red>0){ g.red-=dt*2; var vg=c.createRadialGradient(g.W/2,g.H/2,Math.min(g.W,g.H)*.25,g.W/2,g.H/2,Math.max(g.W,g.H)*.7); vg.addColorStop(0,"rgba(255,0,40,0)"); vg.addColorStop(1,"rgba(255,0,40,"+clamp(g.red*.65,0,.65)+")"); c.fillStyle=vg; c.fillRect(0,0,g.W,g.H); }
  if(g.white>0){ g.white-=dt*2.5; c.save(); c.globalAlpha=clamp(g.white,0,.6); c.fillStyle="#fff"; c.fillRect(0,0,g.W,g.H); c.restore(); }
  if(g.mode!=="dibba") crosshair(c,cx,cy,onT); else if(g.aimX!=null&&t-g.last<260) crosshair(c,cx,cy,true);
  gun(c,dt);
  if(g.flash>0) g.flash-=dt*8;
  /* watermark (reel me bhi) */
  c.save(); c.font="800 12px system-ui"; c.textAlign="left"; c.textBaseline="bottom"; c.fillStyle="rgba(255,255,255,.55)"; c.fillText("📸 Camera War · asbrewards.online/games",10,g.H-8); c.restore();
  if(REC.mr){ c.save(); c.fillStyle=Math.floor(t/500)%2?"#ff2d55":"rgba(255,45,85,.4)"; c.beginPath(); c.arc(18,g.H-30,6,0,7); c.fill(); c.font="800 12px system-ui"; c.fillStyle="#fff"; var sec=Math.floor((t-REC.t0)/1000); c.fillText("REC "+Math.floor(sec/60)+":"+("0"+sec%60).slice(-2),30,g.H-24); c.restore(); } }
function crosshair(c,x,y,on){ var g=G, w=g.w, r=w.zoom?10:w.pel?34:18, col=on?"#ff2d55":"rgba(255,255,255,.92)", t=now(), spread=g.kick*8;
  c.save(); c.lineCap="round"; c.strokeStyle="rgba(0,0,0,.45)"; c.lineWidth=5; ch(); c.strokeStyle=col; c.lineWidth=2.5; ch(); c.fillStyle=col; c.beginPath(); c.arc(x,y,2.5,0,7); c.fill();
  if(on){ c.globalAlpha=.5+Math.sin(t/90)*.3; c.beginPath(); c.arc(x,y,r+16+spread,0,7); c.stroke(); }
  if(w.zoom){ c.globalAlpha=1; c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=1; c.beginPath(); c.moveTo(0,y); c.lineTo(g.W,y); c.moveTo(x,0); c.lineTo(x,g.H); c.stroke(); }
  c.restore();
  function ch(){ c.beginPath(); c.arc(x,y,r+spread*.5,0,7); for(var i=0;i<4;i++){ var a=i*Math.PI/2, r0=r-6+spread, r1=r+10+spread; c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0); c.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1); } c.stroke(); } }
/* hathiyar + haath (neeche daayein) — nali hamesha nishane ki taraf, jhatka (recoil), reload, kartoos */
function gun(c,dt){ var g=G, w=g.w, t=now(); if(g.kick>0) g.kick=Math.max(0,g.kick-dt*(w.t==="gun"?8:5));
  var sp=WS.get(w.k), s=Math.min(g.W,g.H)/390, ap=aimPt();
  var gx0=g.W-62*s, gy0=g.H-40*s, rl=g.rel>0?Math.sin(clamp(1-g.rel/w.rel,0,1)*Math.PI):0;
  var bob=Math.sin(t/420)*3*s, sway=Math.cos(t/760)*2*s, k=g.kick;
  if(!sp){ return; }
  /* ghumaav: pakad → nali ki disha ko nishane ki taraf */
  var vx=sp.mz[0]-sp.gr[0], vy=sp.mz[1]-sp.gr[1], vl=Math.hypot(vx,vy)||1, base=Math.atan2(vy,vx);
  var gx=gx0+sway, gy=gy0+bob+rl*70*s, want=Math.atan2(ap[1]-gy,ap[0]-gx); if(g.mode!=="dibba") want=clamp(want,-2.65,-2.12); var rot=want-base+(w.t==="throw"?0:k*.16)+rl*.7;
  var L_=(sp.thr?.26:sp.len)*Math.min(g.W,g.H*.62)*1.22, sc=L_/vl; if(sp.thr) sc=Math.min(g.W,g.H)*.34/Math.max(sp.w,sp.h);
  var back=k*14*s; gx-=Math.cos(want)*back; gy-=Math.sin(want)*back;
  if(w.t==="throw"&&(g.rel>0||g.ammo<=0)){ g.mz=[gx,gy]; return; }
  /* baanh (hoodie) — pakad se screen ke bahar tak */
  arm(c,gx,gy,s);
  c.save(); c.translate(gx,gy); c.rotate(rot); c.scale(sc,sc);
  if(sp.thr){ var tb=Math.sin(t/300)*.08; c.rotate(tb); c.drawImage(sp.c,-sp.w/2,-sp.h*.65); }
  else c.drawImage(sp.c,-sp.gr[0],-sp.gr[1]);
  c.restore();
  fist(c,gx,gy,rot,s);
  /* nali ka muh / kartoos ki jagah — screen par */
  function tp(px,py){ var dx=(px-sp.gr[0])*sc, dy=(py-sp.gr[1])*sc, cs=Math.cos(rot), sn=Math.sin(rot); return [gx+dx*cs-dy*sn, gy+dx*sn+dy*cs]; }
  g.mz=sp.thr?[gx,gy-40*s]:tp(sp.mz[0],sp.mz[1]); g.ej=(!sp.thr&&!sp.noShell&&sp.ej)?tp(sp.ej[0],sp.ej[1]):null;
  if(g.flash>0&&g.rel<=0&&!sp.thr){ var fa=clamp(g.flash,0,1), m=g.mz; c.save(); c.globalCompositeOperation="lighter";
    if(w.t==="beam"){ var gr=c.createRadialGradient(m[0],m[1],0,m[0],m[1],46*s); gr.addColorStop(0,"rgba(255,255,255,"+fa+")"); gr.addColorStop(.4,w.k==="baraf"?"rgba(125,211,252,"+fa*.8+")":"rgba(240,171,252,"+fa*.8+")"); gr.addColorStop(1,"rgba(0,0,0,0)"); c.fillStyle=gr; c.beginPath(); c.arc(m[0],m[1],46*s,0,7); c.fill(); }
    else { fxs(c,"boom",m[0],m[1],(w.k==="shotgun"||w.k==="sniper"?90:62)*s*(.8+Math.random()*.4),fa,Math.random()*6);
      var gr2=c.createRadialGradient(m[0],m[1],0,m[0],m[1],120*s); gr2.addColorStop(0,"rgba(255,220,140,"+fa*.55+")"); gr2.addColorStop(1,"rgba(255,160,40,0)"); c.fillStyle=gr2; c.beginPath(); c.arc(m[0],m[1],120*s,0,7); c.fill(); }
    c.restore(); }
  /* kartoos */
  g.shells=g.shells.filter(function(e){ var a=(t-e.t0)/1000; if(a>1.1) return false; e.vy+=.5*s; e.x+=e.vx; e.y+=e.vy; e.r+=e.vr; if(!e.snd&&a>.38){ e.snd=1; SND.play("tink"); }
    c.save(); c.translate(e.x,e.y); c.rotate(e.r); var lw=(e.big?16:11)*s, lh=(e.big?7:4.5)*s; var gr3=c.createLinearGradient(0,-lh,0,lh); gr3.addColorStop(0,e.big?"#f87171":"#fde68a"); gr3.addColorStop(1,e.big?"#991b1b":"#b45309");
    rr(c,-lw/2,-lh/2,lw,lh,lh/2); c.fillStyle=gr3; c.fill(); c.fillStyle="#d4a017"; c.fillRect(lw/2-2*s,-lh/2,2*s,lh); c.restore(); return true; }); }
function arm(c,gx,gy,s){ var g=G, ex=g.W+150*s, ey=g.H+190*s, dx=ex-gx, dy=ey-gy, L_=Math.hypot(dx,dy), a=Math.atan2(dy,dx);
  c.save(); c.translate(gx,gy); c.rotate(a); var w0=40*s, w1=74*s;
  c.beginPath(); c.moveTo(18*s,-w0); c.lineTo(L_,-w1); c.lineTo(L_,w1); c.lineTo(18*s,w0); c.closePath();
  var gr=c.createLinearGradient(0,-w1,0,w1); gr.addColorStop(0,"#9f7aea"); gr.addColorStop(.45,"#6d28d9"); gr.addColorStop(1,"#3b0f86"); c.fillStyle=gr; c.fill(); c.lineWidth=4*s; c.strokeStyle="#151019"; c.stroke();
  c.strokeStyle="rgba(255,255,255,.12)"; c.lineWidth=3*s; c.beginPath(); c.moveTo(60*s,-w0*.6); c.lineTo(L_,-w1*.6); c.stroke();
  rr(c,10*s,-w0*1.08,34*s,w0*2.16,10*s); c.fillStyle="#c4b5fd"; c.fill(); c.lineWidth=4*s; c.strokeStyle="#151019"; c.stroke(); c.restore(); }
function fist(c,gx,gy,rot,s){ c.save(); c.translate(gx,gy); c.rotate(rot+.2);
  var gr=c.createLinearGradient(-40*s,-30*s,30*s,40*s); gr.addColorStop(0,"#5a5068"); gr.addColorStop(1,"#1f1a27");
  c.beginPath(); c.ellipse(4*s,8*s,38*s,30*s,0,0,7); c.fillStyle=gr; c.fill(); c.lineWidth=4*s; c.strokeStyle="#151019"; c.stroke();
  c.strokeStyle="rgba(255,255,255,.2)"; c.lineWidth=2.5*s; for(var i=0;i<3;i++){ c.beginPath(); c.moveTo(-26*s+i*14*s,-10*s); c.quadraticCurveTo(-30*s+i*14*s,10*s,-22*s+i*14*s,30*s); c.stroke(); }
  rr(c,-6*s,-26*s,40*s,18*s,9*s); c.fillStyle="#4b4257"; c.fill(); c.lineWidth=3.5*s; c.strokeStyle="#151019"; c.stroke(); c.restore(); }

/* ---------------- 🎨 CSS ---------------- */
(function(){ var st=document.createElement("style"); st.textContent=
".camw .rmbody{padding:0}.cwm{padding:10px 14px 30px}"+
".cwhero{border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.45)}.cwhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}"+
".cwstat{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}.cwstat>div{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:8px 6px;text-align:center}"+
".cwstat i{font-style:normal;font-size:1.2rem}.cwstat b{display:block;font-size:1.15rem}.cwstat small{font-size:.68rem;opacity:.75}"+
".cwmodes{display:flex;flex-direction:column;gap:10px}.cwmode{display:flex;align-items:center;gap:12px;text-align:left;border:0;border-radius:20px;padding:14px;color:#fff;box-shadow:0 7px 0 rgba(0,0,0,.35),0 14px 24px rgba(0,0,0,.3);cursor:pointer;transition:transform .08s}"+
".cwmode:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.35)}.cwmode.m1{background:linear-gradient(135deg,#ff3d71,#c2185b)}.cwmode.m2{background:linear-gradient(135deg,#7c3aed,#4c1d95)}.cwmode.m3{background:linear-gradient(135deg,#0ea5e9,#1e3a8a)}.cwmode.m4{background:linear-gradient(135deg,#f59e0b,#c2410c)}"+
".cwmode>i{font-style:normal;font-size:2.2rem;flex:none}.cwmode span{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.cwmode b{font-size:1.12rem}.cwmode small{font-size:.76rem;opacity:.9;line-height:1.25}.cwmode em{font-style:normal;flex:none;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.22);display:grid;place-items:center;font-weight:900}"+
".cwwb{margin-top:14px;padding:12px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}.cwwb>b{display:block;margin-bottom:8px}"+
".cwwg{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.cww{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 2px;border-radius:14px;border:1.5px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#fff;cursor:pointer}"+
".cww i{font-style:normal;font-size:1.6rem}.cww .cwico{width:100%;height:40px;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(0,0,0,.5))}.cww.lk .cwico{filter:grayscale(.7) brightness(.8)}.cww b{font-size:.7rem;line-height:1.1;text-align:center}.cww small{font-size:.6rem;opacity:.8}.cww.on{border-color:#ffc83d;background:rgba(255,200,61,.16);box-shadow:0 0 0 2px rgba(255,200,61,.35)}.cww.lk{opacity:.55}"+
".cwsafe p{margin:6px 0;font-size:.9rem}"+
/* v69: lobby ka apna CSS — Ludo khula na ho tab bhi sundar dikhe */
".camw .rmscroll{padding:0 14px 20px;overflow:auto;flex:1}"+
".ldrow{display:flex;gap:8px;margin:8px 0}.ldrow>*{flex:1}"+
".ldcode{width:100%;margin-top:10px;padding:12px;border-radius:14px;border:2px solid rgba(255,210,63,.6);background:rgba(0,0,0,.3);color:#fff;font:900 1.6rem/1 monospace;letter-spacing:.4em;text-align:center;box-sizing:border-box}"+
".ldlob{margin:10px 0;padding:18px;border-radius:20px;background:rgba(255,255,255,.07);text-align:center}"+
".ldbig{display:block;font:900 2.6rem/1.1 monospace;letter-spacing:.3em;color:#ffe066;margin:6px 0 10px;text-shadow:0 0 18px rgba(255,210,63,.6)}"+
".ldseats{display:flex;flex-direction:column;gap:6px;margin:12px 0}"+
".ldseat{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.25);text-align:left}"+
".ldseat i{width:16px;height:16px;border-radius:50%;background:var(--c);flex:none}"+
".ldseat b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ldsig{flex:none;font-size:.7rem;font-weight:800;opacity:.7;white-space:nowrap}.ldsig.ok{opacity:1;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:var(--k);box-shadow:0 0 0 2px rgba(255,255,255,.35);font-size:.8rem}"+
".cwsignote{margin-top:8px}.cwscv{position:relative;width:100%;aspect-ratio:3/4;max-height:52vh;border-radius:18px;overflow:hidden;background:#000;margin:8px 0}.cwscv video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}"+
".cwsbox{position:absolute;left:30%;top:52%;width:40%;height:30%;border:3px dashed #ffd54d;border-radius:14px;box-shadow:0 0 0 9999px rgba(0,0,0,.35);animation:cwsb 1.2s ease-in-out infinite}@keyframes cwsb{50%{border-color:#fff}}"+
".cwsp{position:absolute;left:10%;right:10%;bottom:12px;height:8px;border-radius:8px;background:rgba(255,255,255,.2);overflow:hidden}.cwsp::after{content:'';position:absolute;inset:0;width:var(--p,0%);background:linear-gradient(90deg,#ffd54d,#4ade80);transition:width .15s}"+
".cwsst{text-align:center;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px}.cwsw{display:inline-block;width:22px;height:22px;border-radius:7px;box-shadow:0 0 0 2px #fff}"+
".cwst{position:fixed;inset:0;z-index:80;background:#000;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}"+
".cwv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;pointer-events:none}.cwc{position:absolute;inset:0;width:100%;height:100%}"+
".cwhud{position:absolute;inset:0;pointer-events:none}.cwhud button{pointer-events:auto}"+
".cwtop{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 10px 0}"+
".cwb{width:42px;height:42px;border-radius:14px;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:1.15rem;display:grid;place-items:center;backdrop-filter:blur(6px)}.cwrec.on{background:#ff2d55;animation:cwp 1s infinite}"+
"@keyframes cwp{50%{box-shadow:0 0 0 8px rgba(255,45,85,.25)}}"+
".cwinfo{flex:1;min-width:0;text-align:center;font-weight:800;font-size:.86rem;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cwbs{display:flex;gap:6px}"+
".cwbot{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;gap:10px;padding:0 14px calc(18px + env(safe-area-inset-bottom))}"+
".cwws{display:flex;flex-direction:column;align-items:center;width:72px;padding:6px 4px;border-radius:16px;border:1.5px solid rgba(255,255,255,.35);background:rgba(0,0,0,.45);color:#fff;backdrop-filter:blur(6px)}.cwws i{font-style:normal;font-size:1.6rem}.cwws small{font-size:.62rem;font-weight:800}"+
".cwam{flex:1;text-align:center;font-weight:900;color:#fff;text-shadow:0 2px 4px #000;font-size:1rem;padding-bottom:12px}.cwam.low{color:#ff8a8a}"+
".cwfire{width:96px;height:96px;border-radius:50%;border:4px solid rgba(255,255,255,.85);background:radial-gradient(circle at 40% 35%,#ff7a7a,#e11d48 60%,#9f1239);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(225,29,72,.55);touch-action:none}"+
".cwfire:active{transform:scale(.92)}.cwfire i{font-style:normal;font-size:2rem;line-height:1}.cwfire small{font-size:.66rem;font-weight:900;letter-spacing:.06em}"+
".cwmsg{position:absolute;left:50%;top:22%;transform:translate(-50%,-10px);opacity:0;transition:.25s;background:rgba(0,0,0,.6);color:#fff;font-weight:800;padding:10px 16px;border-radius:16px;max-width:88vw;text-align:center;font-size:.98rem;backdrop-filter:blur(6px)}.cwmsg.on{opacity:1;transform:translate(-50%,0)}"+
".cwemo{position:absolute;right:12px;top:calc(64px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:6px}.cwemo button{width:40px;height:40px;border-radius:12px;border:0;background:rgba(0,0,0,.4);font-size:1.3rem}"+
".cwst .rmover{position:absolute;z-index:5}"+
/* v70: naya HUD */
".cwws{width:84px;gap:2px}.cwws .cwico{width:72px;height:44px;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}"+
".cwpick{position:absolute;left:10px;right:10px;bottom:calc(104px + env(safe-area-inset-bottom));display:none;gap:8px;overflow-x:auto;padding:10px;border-radius:20px;background:rgba(12,6,30,.82);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.14);pointer-events:auto;scrollbar-width:none}.cwpick.on{display:flex}"+
".cwpk{flex:none;width:86px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;border-radius:14px;border:1.5px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff}.cwpk.on{border-color:#ffc83d;background:rgba(255,200,61,.18)}.cwpk .cwico{width:74px;height:46px;object-fit:contain}.cwpk small{font-size:.62rem;font-weight:800}"+
".cwam{flex:0 1 160px;padding-bottom:18px}.cwpips{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:3px;max-width:150px;margin:0 auto}.cwpips i{width:6px;height:16px;border-radius:3px 3px 1px 1px;background:linear-gradient(#fde68a,#b45309);box-shadow:0 1px 2px rgba(0,0,0,.6)}.cwpips i.x{background:rgba(255,255,255,.18);box-shadow:none}"+
".cwpips b{font-size:1.05rem;width:100%;text-align:center}.cwpips u{display:block;height:5px;border-radius:3px;background:#fbbf24;max-width:120px;margin:2px auto 0;text-decoration:none}.cwam.low .cwpips i:not(.x){background:linear-gradient(#fca5a5,#b91c1c)}.cwam b{font-size:.92rem}"+
".cwfire{position:absolute;right:14px;bottom:calc(196px + env(safe-area-inset-bottom));width:100px;height:100px;border-radius:50%;border:0;background:radial-gradient(circle at 38% 32%,#ff9a9a,#ef233c 55%,#8d0b1f);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 0 5px rgba(255,255,255,.9),0 10px 28px rgba(239,35,60,.6);touch-action:none}"+
".cwring{position:absolute;inset:-9px;border-radius:50%;background:conic-gradient(#38bdf8 var(--p,0%),transparent 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 6px),#000 0);mask:radial-gradient(farthest-side,transparent calc(100% - 6px),#000 0);pointer-events:none}"+
".cwfeed{position:absolute;left:10px;top:calc(62px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:4px;max-width:70vw}.cwfd{background:rgba(10,5,25,.7);color:#fff;font-weight:800;font-size:.78rem;padding:5px 10px;border-radius:10px;border-left:3px solid #ff2d55;transition:opacity .4s,transform .4s}.cwfd.out{opacity:0;transform:translateX(-20px)}"+
".cwnc{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 20px;background:radial-gradient(circle at 50% 30%,rgba(76,29,149,.96),rgba(10,4,30,.97));color:#fff;overflow:auto}"+
".cwncic{font-size:3.4rem;line-height:1;filter:drop-shadow(0 6px 12px rgba(0,0,0,.5))}.cwnc h3{margin:10px 0 6px;font-size:1.25rem}.cwncs{text-align:left;margin:6px auto 10px;padding-left:22px;max-width:340px;font-size:.92rem;line-height:1.4}.cwncs li{margin:6px 0}"+
".cwncb{display:flex;gap:8px;width:100%;max-width:360px;margin-top:8px}.cwncb>*{flex:1}.cwncf{opacity:.75;margin-top:12px;font-size:.75rem}.cwask p{max-width:330px;line-height:1.4}"+
".cwbig{width:180px;height:110px;object-fit:contain;display:block;margin:0 auto}"+
/* v70.2: PUBG / Free Fire jaise button */
".camw .cwb{width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.6);background-color:rgba(14,16,28,.55);background-repeat:no-repeat;background-position:center;background-size:52% 52%;box-shadow:0 0 0 3px rgba(0,0,0,.18),inset 0 0 12px rgba(255,255,255,.08)}"+
".camw .cwb:active{transform:scale(.92);border-color:#ffd24a}.camw .cwrec.on{background-color:rgba(255,45,85,.55);border-color:#ff2d55}"+
".camw .cwfire{background:radial-gradient(circle at 50% 40%,rgba(255,60,80,.45),rgba(120,0,20,.55));border:3px solid rgba(255,255,255,.85);box-shadow:0 0 0 5px rgba(0,0,0,.2),0 8px 26px rgba(239,35,60,.45);backdrop-filter:blur(4px)}"+
".camw .cwfire:active{transform:scale(.92);box-shadow:0 0 30px rgba(255,60,60,.85)}"+
".cwfi{display:block;width:44px;height:44px;background-repeat:no-repeat;background-position:center;background-size:contain}.camw .cwfire small{margin-top:2px;letter-spacing:.12em}"+
".camw .cwws{border-radius:16px;border:2px solid rgba(255,255,255,.55);background:linear-gradient(180deg,rgba(40,44,60,.6),rgba(5,6,12,.6))}"+
".camw .pgi-fire{background-image:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Cpath d=%22M26 58h12V24c0-8-6-18-6-18s-6 10-6 18z%22 fill=%22%23fff%22/%3E%3Crect x=%2224%22 y=%2252%22 width=%2216%22 height=%228%22 rx=%222%22 fill=%22%23ffd24a%22/%3E%3Cpath d=%22M26 30h12%22 stroke=%22%23000%22 stroke-opacity=%22.25%22 stroke-width=%222%22/%3E%3C/svg%3E\")}.camw .pgi-rec{background-image:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Ccircle cx=%2232%22 cy=%2232%22 r=%2222%22 fill=%22none%22 stroke=%22%23fff%22 stroke-width=%224%22/%3E%3Ccircle cx=%2232%22 cy=%2232%22 r=%2213%22 fill=%22%23ff2d55%22/%3E%3C/svg%3E\")}.camw .pgi-flip{background-image:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22 fill=%22none%22 stroke=%22%23fff%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M8 20h12l4-6h16l4 6h12v32H8z%22/%3E%3Cpath d=%22M24 36a8 8 0 0 1 14-5M40 38a8 8 0 0 1-14 5M38 26v5h-5M26 48v-5h5%22/%3E%3C/svg%3E\")}.camw .pgi-snd{background-image:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22 fill=%22none%22 stroke=%22%23fff%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M10 24h10l14-12v40L20 40H10z%22 fill=%22%23fff%22/%3E%3Cpath d=%22M42 22a14 14 0 0 1 0 20M48 14a24 24 0 0 1 0 36%22/%3E%3C/svg%3E\")}.camw .pgi-mute{background-image:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22 fill=%22none%22 stroke=%22%23fff%22 stroke-width=%224%22 stroke-linejoin=%22round%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M10 24h10l14-12v40L20 40H10z%22 fill=%22%23fff%22/%3E%3Cpath d=%22M42 24l16 16M58 24L42 40%22/%3E%3C/svg%3E\")}.camw .pgi-close{background-image:url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22 stroke=%22%23fff%22 stroke-width=%226%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M16 16l32 32M48 16L16 48%22/%3E%3C/svg%3E\")}";
st.textContent+=/* v79: aadi screen, Free Fire jaise buttons, 2 bandook, editor, team lobby */
".cwv,.cwc{transition:transform .16s ease-out}.cwst.ads .cwv,.cwst.ads .cwc{transform:scale(1.45)}"+
".cwpad{position:absolute;inset:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);pointer-events:none}"+
".cwpad>*{position:absolute;transform:translate(-50%,-50%) scale(var(--s,1));pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent}"+
".cwpad.edit{pointer-events:auto;background:rgba(10,6,30,.38)}.cwpad.edit>*{outline:2px dashed rgba(255,255,255,.6);outline-offset:5px;border-radius:16px;cursor:grab}.cwpad.edit>.sel{outline:3px solid #ffd24a}"+
".cwpb{width:64px;height:64px;border:0;padding:0;margin:0;background:none;display:grid;place-items:center;color:#fff;border-radius:50%}.cwpb-fire{width:86px;height:86px}"+
".cwpb .cwui{display:block;filter:drop-shadow(0 3px 6px rgba(0,0,0,.55));transition:transform .08s}.cwpb:active .cwui{transform:scale(.88)}.cwpb.on .cwui{filter:drop-shadow(0 0 12px #ffd24a) brightness(1.15)}"+
".cwpb small{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:-2px;font-size:.58rem;font-weight:900;letter-spacing:.05em;text-shadow:0 1px 3px #000,0 0 6px #000;white-space:nowrap}"+
".cwpb .cwcnt{position:absolute;right:-3px;top:-3px;min-width:20px;height:20px;border-radius:10px;background:#ffd24a;color:#1a1033;font:900 .72rem/20px system-ui;font-style:normal;text-align:center;padding:0 5px;box-shadow:0 2px 6px rgba(0,0,0,.5)}"+
".cwpb.cwz .cwui{filter:grayscale(1) brightness(.6)}.cwoff{display:none!important}.cwpb .cwring{inset:-7px}"+
".cwslots{display:flex;flex-direction:column;align-items:center;gap:3px}.cwslr{display:flex;gap:6px}"+
".cwsl{position:relative;width:98px;height:52px;border-radius:12px;border:2px solid rgba(255,255,255,.32);background:linear-gradient(180deg,rgba(32,36,54,.74),rgba(6,7,16,.74));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;color:#fff;backdrop-filter:blur(4px)}"+
".cwsl.on{border-color:#ffd24a;box-shadow:0 0 14px rgba(255,210,74,.55),inset 0 0 10px rgba(255,210,74,.2)}.cwsl .cwslg,.cwsl .cwico{width:74px;height:30px;object-fit:contain;display:block}"+
".cwsl small{font-size:.56rem;font-weight:800;opacity:.92;line-height:1}.cwsln{position:absolute;left:5px;top:2px;font-size:.58rem;opacity:.65}"+
".cwslots .cwam{flex:none;padding:0;font-size:.82rem}.cwslots .cwpips{max-width:200px}"+
".cwedbar{position:absolute;z-index:7;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,82vw);max-height:86vh;overflow:auto;padding:12px 14px;border-radius:18px;background:rgba(14,10,36,.92);border:1px solid rgba(255,255,255,.18);color:#fff;display:flex;flex-direction:column;gap:8px;box-shadow:0 10px 40px rgba(0,0,0,.55)}"+
".cwedh{font-size:.78rem;line-height:1.3}.cwedt{display:flex;gap:6px}.cwedt button{flex:1;padding:7px 4px;border-radius:10px;border:1.5px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font-weight:800}.cwedt button.on{background:#ffd24a;color:#1a1033;border-color:#ffd24a}"+
".cwedsl{display:flex;align-items:center;gap:8px;font-size:.78rem;font-weight:800}.cwedsl span{width:72px}.cwedsl input{flex:1;accent-color:#ffd24a}.cwedsl b{width:44px;text-align:right}.cwedr{display:flex;gap:6px}.cwedr>*{flex:1}"+
".cwedscr .cwedbg{position:absolute;inset:0;background:url(/brand/cw2_lobby.webp?v=1) center/cover;filter:brightness(.55)}"+
".cwst.lnd .cwmsg{max-width:44vw;top:30%;font-size:.9rem;padding:8px 14px}"+
".cwrot{display:none;position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);padding:14px 18px;border-radius:18px;border:2px solid #ffc83d;background:rgba(10,6,30,.88);color:#fff;font:900 1rem/1.35 inherit;text-align:center;pointer-events:auto;cursor:pointer;z-index:30;max-width:84vw;box-shadow:0 10px 30px rgba(0,0,0,.5)}"+
"@media (orientation:portrait){.cwst .cwrot{display:block;animation:cwrt 1.8s ease-in-out infinite}}@keyframes cwrt{50%{transform:translate(-50%,-50%) rotate(-6deg)}}"+
".camw .cwemo{right:auto;left:50%;transform:translateX(-50%);flex-direction:row;top:calc(58px + env(safe-area-inset-top))}.camw .cwemo button{width:34px;height:34px;font-size:1.05rem}"+
".camw .cwfeed{top:calc(132px + env(safe-area-inset-top))}.cwpkh{flex:none;align-self:center;font-size:.85rem;padding:0 6px;color:#ffd24a}"+
".cwset{padding:0}.cwset .cwui{margin:auto}.camw .cwset{background-image:none}"+
".cwhero{position:relative}.cwhero .cwlogo{position:absolute;left:50%;bottom:4%;width:58%;height:auto;aspect-ratio:auto;object-fit:contain;transform:translateX(-50%);filter:drop-shadow(0 6px 10px rgba(0,0,0,.55));pointer-events:none}"+
".cwmyid{font-weight:900;text-align:center;margin:8px 0 4px;color:#ffe066;font-size:.84rem}"+
".ldlob.tm{background:linear-gradient(rgba(12,8,40,.55),rgba(12,8,40,.78)),url(/brand/cw2_lobby.webp?v=1) center/cover}.ldteams{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}"+
".ldtm{padding:10px;border-radius:16px;background:rgba(0,0,0,.35);border:2px solid var(--c);text-align:left}.ldtm h4{display:flex;align-items:center;gap:6px;margin:0 0 6px;font-size:.92rem}.ldtm .ldseat{margin-top:6px;padding:8px}.ldtm .ldseat b{font-size:.8rem;word-break:break-all}"+
".cwmode.m5{background:linear-gradient(135deg,#2563eb,#dc2626)}";
document.head.appendChild(st); })();

A.games.cam={open:function(){ menu(); try{ var m=/[?&]cam=([A-Z0-9]{5})/i.exec(location.search); if(m&&!A.games.cam._j){ A.games.cam._j=1; safety(function(){ joinRoom(m[1].toUpperCase()); }); return; } }catch(e){}
    /* v70: purana page tha to reload ke baad seedha wahi mode */
    try{ var am=sessionStorage.getItem("cw_auto"); if(am){ sessionStorage.removeItem("cw_auto"); if(/^(masti|robot|dibba)$/.test(am)) safety(function(){ play(am); }); else if(am==="jung") safety(jungSheet); } }catch(e){} },
  _t:{get G(){ return G; },SIG:SIG,torsoSig:torsoSig,sigHist:sigHist,play:play,impact:impact,trackPersons:trackPersons,partAt:partAt,headOf:headOf,robotHit:robotHit,robotUpdate:robotUpdate,tryFire:tryFire,jungNet:jungNet,dibbaHit:dibbaHit,dibbaUpdate:dibbaUpdate,camHelp:camHelp,policyBlocked:policyBlocked,WS:WS,stick:stick,koPerson:koPerson,W:W,EN:EN,POSE:POSE,ORI:ORI,setPose:function(p){ POSE=p; },stop:stop,menu:menu,teamNet:teamNet,medUse:medUse,grenThrow:grenThrow,hudLoad:hudLoad,hudScreen:hudScreen,torsoTeam:torsoTeam,projE:projE,NET:NET,lobby:lobby,teamSheet:teamSheet}};
})();
