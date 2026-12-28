/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🏰 Qila Raksha (v76 — Asad ka design doc: "Survival + Kingdom Building + Tower Defense, khula maidan").
   Din me: ped kaato (🪵), patthar todo (🪨), deewar / teer-burj / aag-burj banao.
   Raat me: shaitan fauj chaaron taraf se qile par aati hai — burj khud maarte hain, hero talwar chalata hai.
   Saari raatein bacha lo = jeet. 5 duniya: Hara Jungle, Registan, Barf Pahaad, Lava Bhoomi, Andhera Lok (har 10 level).
   Hero aur dushman Asad ki tasveer-sheet se. Offline, data sirf phone: "asb_qr". */
(function(){
"use strict";
var A=window.ASBG, GAME=null;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var FH={"h0":[0,0,124,150],"h1":[126,0,149,150],"h2":[277,0,132,150],"h3":[411,0,150,150],"h4":[563,0,150,150],"h7":[715,0,136,150],"h10":[853,0,144,150],"h14":[999,0,144,150],"h15":[1145,0,129,150],"h16":[1276,0,143,150],"h18":[1421,0,149,150],"h20":[1572,0,130,150],"h22":[1704,0,116,150],"h6":[1822,0,150,149],"h19":[0,152,150,149],"h8":[152,152,150,147],"h12":[304,152,150,146],"h23":[456,152,150,142],"h17":[608,152,150,135],"h13":[760,152,150,132],"h5":[912,152,150,131],"h9":[1064,152,150,127],"h11":[1216,152,150,127],"h21":[1368,152,150,127]}, FU={"castle":[0,0,340,318],"giant":[342,0,260,232],"cannon":[604,0,177,200],"gb":[783,0,125,160],"gp":[910,0,126,160],"gold":[1038,0,150,145],"u_skel":[1190,0,88,110],"u_wiz":[1280,0,96,110],"u_knight":[1378,0,90,110],"u_eye":[1470,0,74,110],"u_lich":[1546,0,96,110],"u_drag":[1644,0,90,110],"u_arch":[1736,0,110,108],"u_robot":[1848,0,110,108],"u_golem":[0,320,110,103],"u_demon":[112,320,110,98],"u_gob":[224,320,110,95],"u_ogre":[336,320,110,86],"mb":[448,320,62,72],"mr":[512,320,60,72]}, FB={"lich":[0,0,211,230],"dragon":[213,0,223,230],"darkwiz":[438,0,208,230],"lava":[648,0,219,230],"iceking":[869,0,215,230],"pharaoh":[1086,0,229,230],"vampire":[1317,0,221,230],"doctor":[1540,0,189,230],"kraken":[1731,0,222,230],"robot":[0,232,230,226],"gorilla":[232,232,230,220],"golem":[464,232,230,212],"slime":[696,232,230,212],"crab":[928,232,230,209],"mech":[1160,232,230,209]};
/* 5 duniya — zameen, ped, raat ka rang */
var WORLDS=[
  {h:"Hara Jungle",e:"Green Jungle",g1:"#62b24c",g2:"#55a241",dot:"#7cc85e",fl:["#fde047","#f472b6","#fff"],tree:"oak",rock:["#a8a29e","#78716c"],path:"#c8a165",night:[14,24,64]},
  {h:"Registan",e:"Desert",g1:"#eac27c",g2:"#dfb46a",dot:"#f3d59a",fl:["#a16207","#ca8a04"],tree:"cactus",rock:["#d6a26b","#a16207"],path:"#f2d49b",night:[40,24,70]},
  {h:"Barf Pahaad",e:"Snow Peaks",g1:"#eaf4fb",g2:"#dbeaf5",dot:"#ffffff",fl:["#93c5fd","#bfdbfe"],tree:"pine",rock:["#94a3b8","#64748b"],path:"#c7d8e6",night:[10,24,70]},
  {h:"Lava Bhoomi",e:"Lava Land",g1:"#5a3a33",g2:"#4c3029",dot:"#7c4a3a",fl:["#f97316","#facc15"],tree:"dead",rock:["#44403c","#292524"],path:"#7f5539",night:[50,10,10]},
  {h:"Andhera Lok",e:"Shadow Realm",g1:"#3d3658",g2:"#332d4c",dot:"#4c4470",fl:["#c084fc","#22d3ee"],tree:"crystal",rock:["#57534e","#3f3f46"],path:"#5b4f86",night:[16,6,40]}];
var HEROES=[["h7",1,"Shoorveer","Knight"],["h13",6,"Bheem","Viking"],["h9",11,"Teerandaz","Archer"],["h10",16,"Jaadugar","Wizard"],["h17",21,"Devdoot","Angel"],["h14",31,"Barf Yoddha","Ice Knight"],["h23",41,"Sona Rakshak","Gold Guard"]];
var ENEMY={u_skel:{hp:22,sp:46,dm:6},u_gob:{hp:16,sp:66,dm:5},u_demon:{hp:42,sp:44,dm:9},u_eye:{hp:20,sp:52,dm:5,fly:1},u_wiz:{hp:30,sp:40,dm:8},u_ogre:{hp:110,sp:30,dm:18},u_lich:{hp:60,sp:38,dm:12},u_drag:{hp:80,sp:48,dm:14,fly:1},u_golem:{hp:150,sp:26,dm:20},u_robot:{hp:70,sp:42,dm:12}};
var BOSSES=["gorilla","golem","lava","iceking","darkwiz","dragon","slime","pharaoh","vampire","mech","lich","kraken","robot","crab","doctor"];
var BUILD={wall:{w:4,s:0,hp:70,ic:"🧱",h:"Deewar",e:"Wall"},tower:{w:8,s:4,hp:90,ic:"🏹",h:"Teer Burj",e:"Arrow Tower"},fire:{w:10,s:10,hp:110,ic:"🔥",h:"Aag Burj",e:"Fire Tower",lv:4}};
function heroPick(){ try{ return localStorage.getItem("asb_qr_h")||""; }catch(e){ return ""; } }

function start(api,lv){
  var SND=api.SND, L=api.L, R=api.rng, W=api.W, H=api.H, K=window.AGK;
  var WD=WORLDS[Math.floor((api.lv-1)/10)%WORLDS.length], wi=Math.floor((api.lv-1)/10)%WORLDS.length;
  var AH=K.atlas("/brand/ag_heroes.webp?v=1",FH), AU=K.atlas("/brand/ag_fauj.webp?v=1",FU), AB=K.atlas("/brand/ag_boss.webp?v=1",FB);
  var MW=1500+Math.min(500,lv*12), MH=MW, CX=MW/2, CY=MH/2;
  /* hero: sabse naya khula hua, ya jo Asad ne chuna */
  var unl=HEROES.filter(function(h){ return api.lv>=h[1]; }), hp0=heroPick(), HR=unl.filter(function(h){ return h[0]===hp0; })[0]||unl[unl.length-1];
  var hero={x:CX,y:CY+120,hp:100+lv*2,max:100+lv*2,face:1,at:0,sw:0,dead:0,mvx:0,mvy:0};
  var core={x:CX,y:CY,hp:Math.round(220+lv*16),max:0}; core.max=core.hp;
  var wood=6+Math.min(10,lv), stone=2+Math.min(8,Math.floor(lv/2));
  var trees=[], rocks=[], blds=[], foes=[], shots=[], parts=[], pops=[], done=false;
  /* v95 round 3: 🧺 Saaman booster (+10 🪵 +5 🪨) · 🔨 Marammat booster (qila +40%) · ⚡ Bijli booster (raat me sab dushman par vaar) ·
     🎁 din me naksha par sandook (hero khole = saaman) · banane se pehle jagah ka saaya dikhta hai */
  var BO=api.bo({res:1,fix:1,zap:1}), chests=[], chestT=6, SBq=[];
  var nights=Math.min(5,2+Math.floor((lv-1)/4)), night=0, phase="day", dayT=Math.max(16,30-lv*.35), dayLeft=dayT, spawnLeft=0, spawnT=0, bossDone=false;
  /* duniya banao: ped + patthar, qile ke paas khali */
  function far(x,y,r){ if(Math.hypot(x-CX,y-CY)<190) return false; for(var i=0;i<trees.length;i++) if(Math.hypot(trees[i].x-x,trees[i].y-y)<r) return false; for(var j=0;j<rocks.length;j++) if(Math.hypot(rocks[j].x-x,rocks[j].y-y)<r) return false; return true; }
  for(var n=0,tries=0;n<Math.round(MW*MH/36000)&&tries<3000;tries++){ var tx=60+R()*(MW-120), ty=60+R()*(MH-120); if(far(tx,ty,48)){ trees.push({x:tx,y:ty,hp:3,max:3,s:.85+R()*.4,re:0,sh:0}); n++; } }
  for(var m=0,t2=0;m<Math.round(MW*MH/110000)&&t2<2000;t2++){ var rx=60+R()*(MW-120), ry=60+R()*(MH-120); if(far(rx,ry,60)){ rocks.push({x:rx,y:ry,hp:4,max:4,s:.8+R()*.5,re:0,sh:0,k:Math.floor(R()*3)}); m++; } }
  /* zameen ka pattern (ek baar) */
  var GP=null, GPI=null, GIM=wi===0?K.img("/brand/qr_grass.webp?v=1"):null;
  (function(){ var cv=document.createElement("canvas"); cv.width=cv.height=160; var g=cv.getContext("2d"), r2=K.rng(77+wi);
    g.fillStyle=WD.g1; g.fillRect(0,0,160,160); g.fillStyle=WD.g2; for(var i=0;i<9;i++){ g.beginPath(); g.ellipse(r2()*160,r2()*160,20+r2()*26,10+r2()*14,r2()*3,0,7); g.fill(); }
    g.strokeStyle=WD.dot; g.lineWidth=1.6; for(var k=0;k<46;k++){ var x=r2()*160, y=r2()*160; g.beginPath(); g.moveTo(x,y); g.lineTo(x-2,y-6); g.moveTo(x,y); g.lineTo(x+2,y-5); g.stroke(); }
    for(var f=0;f<7;f++){ g.fillStyle=WD.fl[f%WD.fl.length]; g.beginPath(); g.arc(r2()*160,r2()*160,2.2,0,7); g.fill(); }
    GP=api.c.createPattern(cv,"repeat"); })();
  /* raat ka andhera (chhota canvas, roshni kaat kar) */
  var DK=document.createElement("canvas"), DX=DK.getContext("2d");
  var cam={x:hero.x-W/2,y:hero.y-H/2}, stick={id:null,ox:0,oy:0,dx:0,dy:0,r:56}, keys={};
  var UI={};
  function layoutUI(){ W=api.W; H=api.H; var bs=Math.max(54,Math.min(66,W*.15)); UI.bs=bs; UI.b=[];
    var names=["wall","tower","fire"]; for(var i=0;i<names.length;i++) UI.b.push({k:names[i],x:W-bs/2-12,y:H-bs/2-18-i*(bs+12),r:bs/2});
    UI.night={x:W/2,y:H-36,w:170,h:44}; UI.hero={x:34,y:Math.max(118,H*.16),r:24}; }
  layoutUI();
  function hud(){ api.hud([["Level",api.lv],["🪵",wood],["🪨",stone],["🌙",Math.min(nights,night)+"/"+nights],["🏰",Math.max(0,Math.ceil(core.hp))]]);
    api.boosters([{k:"res",e:"🧺",n:L("Saaman","Supplies"),c:BO.res,fn:function(){}},{k:"fix",e:"🔨",n:L("Marammat","Repair"),c:BO.fix,fn:function(){}},{k:"zap",e:"⚡",n:L("Bijli","Lightning"),c:BO.zap,fn:function(){}}]);
    try{ var bb=api.w.querySelector(".agboost"); if(bb&&bb.parentNode) bb.parentNode.style.display="none"; }catch(e){} try{ sbUpd(); }catch(e){} }
  function needBuy(){ A.toast("🛒 "+L("Khatam — upar 🛒 Dukaan se aur lo","Used up — get more in the 🛒 shop above")); try{ var sb=api.w.querySelector(".ag93r button,.ag93r>*"); sb&&sb.click(); }catch(e){} }
  function sbUpd(){ SBq.forEach(function(q){ var n=BO[q.k], bd=q.b.querySelector("i"); q.b.style.opacity=n>0?"1":".6"; bd.textContent=n>0?n:"+"; bd.style.background=n>0?"#ef4444":"#16a34a"; }); }
  [["res","🧺",L("SAAMAN","GOODS"),function(){ wood+=10; stone+=5; pop(hero.x,hero.y-60,"+10 🪵 +5 🪨","#fde68a"); SND.play("coin"); }],
   ["fix","🔨",L("THEEK","FIX"),function(){ core.hp=Math.min(core.max,core.hp+core.max*.4); pop(CX,CY-90,"🔨 +40%","#93c5fd"); SND.play("star"); }],
   ["zap","⚡",L("BIJLI","ZAP"),function(){ if(phase!=="night"||!foes.length){ api.fx.text(W/2,H*.4,L("⚡ Raat me dushman par chalao","⚡ Use at night on enemies"),"#fff",1); return false; } foes.forEach(function(o){ o.hp-=o.boss?o.max*.2:o.max*.7; o.hit=.3; burst(o.x,o.y-20,"#fde047",6); }); api.fx.flash&&api.fx.flash("#fef9c3",.5); api.fx.shake(.6); SND.play("bad"); }]].forEach(function(q,i){
    var b=document.createElement("button"); b.type="button"; b.style.cssText="position:absolute;left:6px;top:calc(30% + "+(i*58)+"px);z-index:6;width:50px;height:50px;border-radius:16px;border:3px solid #78350f;background:linear-gradient(180deg,#fde68a,#d97706);color:#3b1600;font:900 9px system-ui;box-shadow:0 4px 0 #78350f;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px";
    b.innerHTML='<b style="font-size:20px;line-height:1">'+q[1]+'</b><span>'+q[2]+'</span><i style="position:absolute;top:-7px;right:-7px;min-width:20px;height:20px;border-radius:10px;background:#ef4444;color:#fff;font:900 11px/20px system-ui;font-style:normal;border:2px solid #fff"></i>';
    b.addEventListener("pointerdown",function(e){ e.preventDefault(); e.stopPropagation(); if(done) return; if(BO[q[0]]<=0){ needBuy(); return; } if(q[3]()===false) return; BO[q[0]]--; hud(); }); api.w.appendChild(b); SBq.push({k:q[0],b:b}); });
  hud();
  function canBuild(k){ var b=BUILD[k]; return (!b.lv||api.lv>=b.lv)&&wood>=b.w&&stone>=b.s; }
  function place(k){ var b=BUILD[k]; if(b.lv&&api.lv<b.lv){ api.fx.text(W/2,H*.4,L("🔒 Level "+b.lv+" par khulega","🔒 Unlocks at level "+b.lv),"#fff",1); SND.play("bad"); return; }
    if(wood<b.w||stone<b.s){ api.fx.text(W/2,H*.4,L("Aur "+(wood<b.w?"🪵 lakdi":"🪨 patthar")+" chahiye","Need more "+(wood<b.w?"🪵 wood":"🪨 stone")),"#fecaca",1); SND.play("bad"); return; }
    var gx=Math.round((hero.x+hero.face*46)/40)*40, gy=Math.round((hero.y+8)/40)*40;
    if(Math.hypot(gx-CX,gy-CY)<120){ api.fx.text(W/2,H*.4,L("Qile se thoda door banao","Build a bit away from the fort"),"#fff",1); return; }
    for(var i=0;i<blds.length;i++) if(Math.abs(blds[i].x-gx)<36&&Math.abs(blds[i].y-gy)<36){ api.fx.text(W/2,H*.4,L("Yahan pehle se bana hai","Something is already here"),"#fff",1); return; }
    for(var j=0;j<trees.length;j++) if(!trees[j].re&&Math.hypot(trees[j].x-gx,trees[j].y-gy)<30){ api.fx.text(W/2,H*.4,L("Ped ke upar nahi — pehle kaato","Not on a tree — chop it first"),"#fff",1); return; }
    wood-=b.w; stone-=b.s; blds.push({k:k,x:gx,y:gy,hp:b.hp+lv*3,max:b.hp+lv*3,cd:0,hit:0,born:performance.now()}); SND.play("thud"); api.fx.shake(.15); burst(gx,gy,"#d6b37a",10); hud(); }
  function burst(x,y,col,n){ for(var i=0;i<n;i++){ var a=R()*6.28, s=60+R()*140; parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,l:.5+R()*.4,c:col,r:2+R()*2.5}); } }
  function pop(x,y,s,col){ pops.push({x:x,y:y,s:s,c:col||"#fff",t:0}); }
  /* raat: dushman chaaron taraf se */
  function pickFoe(){ var pool=["u_skel","u_gob"]; if(lv>=3) pool.push("u_demon"); if(lv>=5) pool.push("u_eye"); if(lv>=7) pool.push("u_wiz"); if(lv>=9) pool.push("u_ogre"); if(lv>=13) pool.push("u_lich"); if(lv>=17) pool.push("u_robot"); if(lv>=21) pool.push("u_drag"); if(lv>=26) pool.push("u_golem");
    return pool[Math.floor(R()*pool.length)]; }
  function spawnFoe(ty,boss){ var side=Math.floor(R()*4), x, y; if(side===0){ x=R()*MW; y=-30; } else if(side===1){ x=MW+30; y=R()*MH; } else if(side===2){ x=R()*MW; y=MH+30; } else { x=-30; y=R()*MH; }
    var e=ENEMY[ty]||ENEMY.u_skel, sc=1+lv*.045+night*.06;
    if(boss){ var bh=Math.round(600+lv*40); foes.push({ty:BOSSES[Math.floor((api.lv-1)/10)%BOSSES.length],boss:1,x:x,y:y,hp:bh,max:bh,sp:28,dm:30+lv,fly:0,cd:0,ph:R()*6,hit:0}); return; }
    foes.push({ty:ty,x:x,y:y,hp:Math.round(e.hp*sc),max:Math.round(e.hp*sc),sp:e.sp*(1+Math.min(.5,lv*.012)),dm:e.dm*(1+lv*.03),fly:e.fly||0,cd:0,ph:R()*6,hit:0}); }
  function startNight(){ if(phase!=="day"||done) return; night++; phase="night"; spawnLeft=Math.round(4+lv*1.1+night*2.5); spawnT=.5; SND.play("bad"); api.fx.flash("#1e1b4b",.4);
    api.fx.text(W/2,H*.35,L("🌙 Raat "+night+" — shaitan aa rahe hain!","🌙 Night "+night+" — demons are coming!"),"#c4b5fd",1); hud(); }
  function endNight(){ phase="day"; dayLeft=dayT; hero.hp=hero.max; core.hp=Math.min(core.max,core.hp+core.max*.15); var bonusW=4+night*2, bonusS=2+night; wood+=bonusW; stone+=bonusS; SND.play("star");
    if(night>=nights){ finish(true); return; }
    api.fx.text(W/2,H*.35,L("☀️ Subah! +"+bonusW+"🪵 +"+bonusS+"🪨","☀️ Morning! +"+bonusW+"🪵 +"+bonusS+"🪨"),"#fde047",1); hud(); }
  function finish(win){ if(done) return; done=true; if(win){ SND.play("win"); var k=core.hp/core.max, st=k>.75?3:k>.4?2:1; setTimeout(function(){ api.win(st,Math.round(core.hp*10+wood*5+stone*8+lv*100)); },700); }
    else { SND.play("lose"); setTimeout(function(){ api.lose(L("Qila gir gaya! Aur burj banao","The fort fell! Build more towers")); },700); } }
  /* touch: baayan taraf kahin bhi = joystick; button = banao */
  function toWorld(p){ return [p[0]+cam.x,p[1]+cam.y]; }
  function pd(e){ if(done) return; var p=api.pt(e);
    for(var i=0;i<UI.b.length;i++){ var b=UI.b[i]; if(Math.hypot(p[0]-b.x,p[1]-b.y)<b.r+6){ place(b.k); e.preventDefault(); return; } }
    if(phase==="day"&&Math.abs(p[0]-UI.night.x)<UI.night.w/2&&Math.abs(p[1]-UI.night.y)<UI.night.h/2){ startNight(); e.preventDefault(); return; }
    if(Math.hypot(p[0]-UI.hero.x,p[1]-UI.hero.y)<UI.hero.r+6&&unl.length>1){ var ix=unl.indexOf(HR); HR=unl[(ix+1)%unl.length]; try{ localStorage.setItem("asb_qr_h",HR[0]); }catch(e2){} SND.play("click"); api.fx.text(W/2,H*.4,"🦸 "+L(HR[2],HR[3]),"#fde047",1); e.preventDefault(); return; }
    if(stick.id===null){ stick.id=e.pointerId; stick.ox=p[0]; stick.oy=p[1]; stick.dx=stick.dy=0; } }
  function pm(e){ if(e.pointerId!==stick.id) return; var p=api.pt(e), dx=p[0]-stick.ox, dy=p[1]-stick.oy, d=Math.hypot(dx,dy), r=stick.r; if(d>r){ dx*=r/d; dy*=r/d; } stick.dx=dx/r; stick.dy=dy/r; }
  function pu(e){ if(e.pointerId===stick.id){ stick.id=null; stick.dx=stick.dy=0; } }
  function kd(e){ keys[e.key]=e.type==="keydown"; if(e.type==="keydown"){ if(e.key==="1") place("wall"); if(e.key==="2") place("tower"); if(e.key==="3") place("fire"); if(e.key==="n") startNight(); } }
  api.cv.addEventListener("pointerdown",pd); api.cv.addEventListener("pointermove",pm); window.addEventListener("pointerup",pu); window.addEventListener("pointercancel",pu); window.addEventListener("keydown",kd); window.addEventListener("keyup",kd);
  function near(list,x,y,r,f){ var best=null, bd=r; for(var i=0;i<list.length;i++){ var o=list[i]; if(f&&!f(o)) continue; var d=Math.hypot(o.x-x,o.y-y); if(d<bd){ bd=d; best=o; } } return best; }
  /* ── chitra (code se: ped, patthar, burj) ── */
  function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
  function shadow(c,x,y,w){ c.fillStyle="rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(x,y,w,w*.36,0,0,7); c.fill(); }
  function drawTree(c,o,t){ var x=o.x+(o.sh>0?Math.sin(t/30)*3*o.sh:0), y=o.y, s=o.s;
    if(o.re){ shadow(c,x,y,10*s); c.fillStyle="#7c4a1e"; c.beginPath(); c.ellipse(x,y-3,9*s,5*s,0,0,7); c.fill(); c.fillStyle="#c08a52"; c.beginPath(); c.ellipse(x,y-5,7*s,3.5*s,0,0,7); c.fill(); return; }
    shadow(c,x,y,24*s);
    if(WD.tree==="oak"){ c.fillStyle="#7a4a22"; c.fillRect(x-5*s,y-26*s,10*s,26*s);
      [[0,-52,26,"#2f7d32"],[-16,-40,20,"#357f35"],[16,-40,20,"#3a8a3a"],[0,-36,22,"#43a047"],[-6,-58,15,"#4caf50"]].forEach(function(q){ c.fillStyle=q[3]; c.beginPath(); c.arc(x+q[0]*s,y+q[1]*s,q[2]*s,0,7); c.fill(); });
      c.fillStyle="rgba(255,255,255,.18)"; c.beginPath(); c.arc(x-8*s,y-60*s,7*s,0,7); c.fill(); }
    else if(WD.tree==="cactus"){ c.fillStyle="#3f8f3a"; rr(c,x-7*s,y-52*s,14*s,52*s,7*s); c.fill(); rr(c,x-22*s,y-38*s,10*s,22*s,5*s); c.fill(); rr(c,x+12*s,y-44*s,10*s,24*s,5*s); c.fill(); c.fillRect(x-16*s,y-22*s,10*s,6*s); c.fillRect(x+6*s,y-26*s,10*s,6*s);
      c.fillStyle="rgba(255,255,255,.22)"; c.fillRect(x-3*s,y-48*s,2*s,40*s); c.fillStyle="#f472b6"; c.beginPath(); c.arc(x,y-53*s,4*s,0,7); c.fill(); }
    else if(WD.tree==="pine"){ c.fillStyle="#6b4423"; c.fillRect(x-4*s,y-16*s,8*s,16*s);
      [[-14,30,"#1e5f3a"],[-30,24,"#22704a"],[-44,17,"#2a8057"]].forEach(function(q){ c.fillStyle=q[2]; c.beginPath(); c.moveTo(x,y+(q[0]-26)*s); c.lineTo(x+q[1]*s,y+q[0]*s); c.lineTo(x-q[1]*s,y+q[0]*s); c.closePath(); c.fill();
        c.fillStyle="#fff"; c.beginPath(); c.moveTo(x,y+(q[0]-26)*s); c.lineTo(x+q[1]*.45*s,y+(q[0]-14)*s); c.lineTo(x-q[1]*.45*s,y+(q[0]-14)*s); c.closePath(); c.fill(); }); }
    else if(WD.tree==="dead"){ c.strokeStyle="#2b1a12"; c.lineCap="round"; c.lineWidth=7*s; c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-44*s); c.stroke(); c.lineWidth=4*s; c.beginPath(); c.moveTo(x,y-30*s); c.lineTo(x-16*s,y-46*s); c.moveTo(x,y-38*s); c.lineTo(x+15*s,y-54*s); c.moveTo(x-8*s,y-38*s); c.lineTo(x-14*s,y-56*s); c.stroke();
      c.fillStyle="rgba(249,115,22,.85)"; c.beginPath(); c.arc(x+15*s,y-55*s,3*s,0,7); c.arc(x-14*s,y-57*s,2.5*s,0,7); c.fill(); }
    else { var gl=.55+.25*Math.sin(t/400+o.x); c.fillStyle="rgba(192,132,252,"+(gl*.35)+")"; c.beginPath(); c.arc(x,y-30*s,30*s,0,7); c.fill();
      [[-10,0,10,46,"#7c3aed"],[6,4,9,38,"#a855f7"],[-2,-2,8,58,"#c084fc"],[14,2,6,26,"#22d3ee"]].forEach(function(q){ c.fillStyle=q[4]; c.beginPath(); c.moveTo(x+q[0]*s,y); c.lineTo(x+(q[0]+q[2]/2)*s,y-q[3]*s); c.lineTo(x+(q[0]+q[2])*s,y); c.closePath(); c.fill(); }); }
    if(o.hp<o.max){ c.fillStyle="rgba(0,0,0,.45)"; c.fillRect(x-14,y+6,28,4); c.fillStyle="#fde047"; c.fillRect(x-14,y+6,28*o.hp/o.max,4); } }
  function drawRock(c,o,t){ var x=o.x+(o.sh>0?Math.sin(t/25)*2*o.sh:0), y=o.y, s=o.s; if(o.re){ shadow(c,x,y,10*s); c.fillStyle=WD.rock[1]; c.beginPath(); c.ellipse(x,y-2,8*s,4*s,0,0,7); c.fill(); return; }
    shadow(c,x,y,22*s); c.fillStyle=WD.rock[1]; c.beginPath(); c.moveTo(x-22*s,y); c.lineTo(x-18*s,y-18*s); c.lineTo(x-4*s,y-28*s); c.lineTo(x+14*s,y-22*s); c.lineTo(x+22*s,y-6*s); c.lineTo(x+18*s,y+2*s); c.closePath(); c.fill();
    c.fillStyle=WD.rock[0]; c.beginPath(); c.moveTo(x-18*s,y-4*s); c.lineTo(x-15*s,y-18*s); c.lineTo(x-3*s,y-26*s); c.lineTo(x+12*s,y-20*s); c.lineTo(x+8*s,y-8*s); c.closePath(); c.fill();
    c.fillStyle="rgba(255,255,255,.3)"; c.beginPath(); c.moveTo(x-12*s,y-17*s); c.lineTo(x-3*s,y-24*s); c.lineTo(x+2*s,y-18*s); c.closePath(); c.fill();
    if(o.k===1){ c.fillStyle="#fde047"; c.beginPath(); c.arc(x+6*s,y-12*s,2.5*s,0,7); c.arc(x-8*s,y-9*s,2*s,0,7); c.fill(); }
    if(o.hp<o.max){ c.fillStyle="rgba(0,0,0,.45)"; c.fillRect(x-14,y+6,28,4); c.fillStyle="#e5e7eb"; c.fillRect(x-14,y+6,28*o.hp/o.max,4); } }
  function drawBld(c,b,t){ var x=b.x, y=b.y, age=Math.min(1,(performance.now()-b.born)/260), sq=.6+.4*age, hx=b.hit>0?Math.sin(t/20)*2:0; c.save(); c.translate(x+hx,y); c.scale(1,sq);
    if(b.k==="wall"){ shadow(c,0,0,24); for(var i=-2;i<=2;i++){ var px=i*8; c.fillStyle=i%2?"#8b5a2b":"#9a6633"; c.fillRect(px-4,-30,8,30); c.beginPath(); c.moveTo(px-4,-30); c.lineTo(px,-38); c.lineTo(px+4,-30); c.fill(); }
      c.fillStyle="#5c3a1a"; c.fillRect(-21,-22,42,4); c.fillRect(-21,-10,42,4); }
    else { var fire=b.k==="fire"; shadow(c,0,0,22); c.fillStyle=fire?"#6b7280":"#a8a29e"; rr(c,-16,-46,32,46,4); c.fill(); c.fillStyle="rgba(0,0,0,.15)"; for(var r=0;r<4;r++) c.fillRect(-16,-40+r*11,32,2);
      c.fillStyle=fire?"#4b5563":"#78716c"; c.fillRect(-20,-54,40,10); for(var q=-2;q<=2;q++) c.fillRect(q*9-3,-60,6,6);
      if(fire){ var fl=4+Math.sin(t/60)*2; c.fillStyle="#f97316"; c.beginPath(); c.moveTo(-9,-60); c.quadraticCurveTo(0,-80-fl,9,-60); c.fill(); c.fillStyle="#fde047"; c.beginPath(); c.moveTo(-5,-60); c.quadraticCurveTo(0,-72-fl,5,-60); c.fill(); }
      else { c.fillStyle="#b91c1c"; c.beginPath(); c.moveTo(-18,-60); c.lineTo(0,-82); c.lineTo(18,-60); c.closePath(); c.fill(); c.strokeStyle="#3f2a14"; c.lineWidth=2; c.beginPath(); c.moveTo(0,-82); c.lineTo(0,-96); c.stroke(); c.fillStyle="#2563eb"; c.beginPath(); c.moveTo(0,-96); c.lineTo(12,-92); c.lineTo(0,-88); c.fill(); }
      c.fillStyle="#1f2937"; rr(c,-5,-36,10,14,5); c.fill(); }
    c.restore();
    if(b.hp<b.max){ c.fillStyle="rgba(0,0,0,.5)"; c.fillRect(x-18,y+6,36,5); c.fillStyle=b.hp/b.max>.4?"#22c55e":"#ef4444"; c.fillRect(x-18,y+6,36*b.hp/b.max,5); } }
  function drawFoe(c,f,t){ var bob=Math.abs(Math.sin(f.ph))*3, sz=f.boss?120:f.ty==="u_ogre"||f.ty==="u_golem"?60:f.ty==="u_drag"?54:42, x=f.x, y=f.y-(f.fly?18:0);
    shadow(c,f.x,f.y,sz*.3); c.save(); c.translate(x,y-sz/2-bob); if(f.vx<0) c.scale(-1,1); if(f.hit>0) c.filter="brightness(2)";
    var okd=f.boss?AB.draw(c,f.ty,0,0,sz,sz):AU.draw(c,f.ty,0,0,sz,sz);
    c.filter="none"; if(!okd){ c.fillStyle="#7f1d1d"; c.beginPath(); c.arc(0,0,sz*.35,0,7); c.fill(); } c.restore();
    if(f.hp<f.max||f.boss){ var bw=f.boss?90:30; c.fillStyle="rgba(0,0,0,.5)"; c.fillRect(x-bw/2,y-sz-8,bw,5); c.fillStyle="#ef4444"; c.fillRect(x-bw/2,y-sz-8,bw*Math.max(0,f.hp)/f.max,5); } }
  function drawHero(c,t){ if(hero.dead>0){ c.globalAlpha=.4; } var x=hero.x, y=hero.y, moving=Math.abs(hero.mvx)+Math.abs(hero.mvy)>.1, bob=moving?Math.abs(Math.sin(t/90))*3:0, hh=58, box=AH.F[HR[0]]||[0,0,1,1], ww=hh*box[2]/box[3];
    shadow(c,x,y,16); c.save(); c.translate(x,y-hh/2-bob); if(hero.face<0) c.scale(-1,1); if(!AH.draw(c,HR[0],0,0,ww,hh)){ c.fillStyle="#2563eb"; c.beginPath(); c.arc(0,0,16,0,7); c.fill(); } c.restore();
    if(hero.sw>0){ var a0=hero.face>0?-1.2:Math.PI+1.2, k=1-hero.sw/.18; c.strokeStyle="rgba(255,255,255,"+(.9*(1-k))+")"; c.lineWidth=6; c.lineCap="round"; c.beginPath(); c.arc(x+hero.face*10,y-26,38,a0+(hero.face>0?k*2.2:-k*2.2)-.6,a0+(hero.face>0?k*2.2:-k*2.2)+.6); c.stroke(); }
    c.globalAlpha=1; c.fillStyle="rgba(0,0,0,.45)"; c.fillRect(x-18,y-hh-12,36,5); c.fillStyle="#22c55e"; c.fillRect(x-18,y-hh-12,36*Math.max(0,hero.hp)/hero.max,5); }
  function btnDraw(c,b){ var B=BUILD[b.k], lock=B.lv&&api.lv<B.lv, can=!lock&&canBuild(b.k); c.save(); c.globalAlpha=can?1:.55;
    c.fillStyle="rgba(15,23,42,.35)"; c.beginPath(); c.arc(b.x,b.y+4,b.r,0,7); c.fill(); var g=c.createLinearGradient(0,b.y-b.r,0,b.y+b.r); g.addColorStop(0,can?"#fde68a":"#cbd5e1"); g.addColorStop(1,can?"#f59e0b":"#64748b"); c.fillStyle=g; c.beginPath(); c.arc(b.x,b.y,b.r,0,7); c.fill(); c.strokeStyle="#7c2d12"; c.lineWidth=3; c.stroke();
    c.textAlign="center"; c.textBaseline="middle"; c.font=Math.round(b.r*.7)+"px system-ui"; c.fillText(lock?"🔒":B.ic,b.x,b.y-6); c.font="900 10px system-ui"; c.fillStyle="#3b1600"; c.fillText(lock?"Lv "+B.lv:B.w+"🪵"+(B.s?" "+B.s+"🪨":""),b.x,b.y+b.r*.5); c.restore(); }
  /* ── khel chalao ── */
  api.loop(function(dt,t){ var c=api.c; if(api.W!==W||api.H!==H) layoutUI(); dt=Math.min(dt,.05);
    if(!done){
      /* hero chale */
      var mx=stick.dx+((keys.ArrowRight||keys.d)?1:0)-((keys.ArrowLeft||keys.a)?1:0), my=stick.dy+((keys.ArrowDown||keys.s)?1:0)-((keys.ArrowUp||keys.w)?1:0), ml=Math.hypot(mx,my); if(ml>1){ mx/=ml; my/=ml; }
      hero.mvx=mx; hero.mvy=my;
      if(hero.dead>0){ hero.dead-=dt; if(hero.dead<=0){ hero.x=CX; hero.y=CY+110; hero.hp=hero.max; } }
      else { var sp=175; hero.x=Math.max(20,Math.min(MW-20,hero.x+mx*sp*dt)); hero.y=Math.max(30,Math.min(MH-10,hero.y+my*sp*dt)); if(Math.abs(mx)>.15) hero.face=mx>0?1:-1;
        if(Math.hypot(hero.x-CX,hero.y-CY)<70){ var a=Math.atan2(hero.y-CY,hero.x-CX); hero.x=CX+Math.cos(a)*70; hero.y=CY+Math.sin(a)*70; }
        hero.at-=dt; if(hero.sw>0) hero.sw-=dt;
        if(hero.at<=0){ var tf=near(foes,hero.x,hero.y-10,78);
          if(tf){ hero.at=.42; hero.sw=.18; hero.face=tf.x>hero.x?1:-1; var dmg=16+lv*.9; tf.hp-=dmg; tf.hit=.08; SND.play("tick"); burst(tf.x,tf.y-20,"#fca5a5",4); }
          else { var tr=near(trees,hero.x,hero.y-6,64,function(o){ return !o.re; }), rk=tr?null:near(rocks,hero.x,hero.y-6,62,function(o){ return !o.re; });
            var tg=tr||rk; if(tg){ hero.at=.38; hero.sw=.18; hero.face=tg.x>hero.x?1:-1; tg.hp--; tg.sh=1; SND.play(tr?"tick":"clang"); burst(tg.x,tg.y-20,tr?"#a3e635":"#d6d3d1",4);
              if(tg.hp<=0){ tg.re=tr?22:30; if(tr){ var g1=3+(R()<.3?1:0); wood+=g1; pop(tg.x,tg.y-40,"+"+g1+" 🪵","#fde68a"); } else { var g2=2+(tg.k===1?2:0); stone+=g2; pop(tg.x,tg.y-40,"+"+g2+" 🪨","#e5e7eb"); } SND.play("coin"); hud(); } } } } }
      trees.forEach(function(o){ if(o.sh>0) o.sh-=dt*3; if(o.re){ o.re-=dt; if(o.re<=0){ o.re=0; o.hp=o.max; } } });
      rocks.forEach(function(o){ if(o.sh>0) o.sh-=dt*3; if(o.re){ o.re-=dt; if(o.re<=0){ o.re=0; o.hp=o.max; } } });
      /* din / raat */
      if(phase==="day"){ chestT-=dt; if(chestT<=0&&chests.length<2){ chestT=9; for(var tq=0;tq<20;tq++){ var qx=80+R()*(MW-160), qy=80+R()*(MH-160); if(Math.hypot(qx-CX,qy-CY)>220&&Math.hypot(qx-hero.x,qy-hero.y)<700){ chests.push({x:qx,y:qy}); break; } } } }
      for(var ci=chests.length-1;ci>=0;ci--){ var ch=chests[ci]; if(hero.dead<=0&&Math.hypot(ch.x-hero.x,ch.y-hero.y)<34){ chests.splice(ci,1); var cw1=3+Math.floor(R()*4), cs1=2+Math.floor(R()*3); wood+=cw1; stone+=cs1; pop(ch.x,ch.y-40,"🎁 +"+cw1+"🪵 +"+cs1+"🪨","#fde047"); burst(ch.x,ch.y-10,"#fde047",14); SND.play("star"); hud(); } }
      if(phase==="day"){ dayLeft-=dt; if(dayLeft<=0) startNight(); }
      else { if(spawnLeft>0){ spawnT-=dt; if(spawnT<=0){ spawnT=Math.max(.25,1.1-lv*.02-night*.08)*(.6+R()*.8); var k2=Math.min(spawnLeft,1+Math.floor(R()*(1+night*.6))); for(var q=0;q<k2;q++){ spawnFoe(pickFoe()); spawnLeft--; } } }
        else if(api.boss&&night===nights&&!bossDone){ bossDone=true; spawnFoe(null,true); SND.play("bad"); api.fx.shake(.6); api.fx.text(W/2,H*.3,L("👑 BOSS aa gaya!","👑 The BOSS is here!"),"#fca5a5",1); }
        else if(foes.length===0) endNight(); }
      /* dushman */
      for(var i=foes.length-1;i>=0;i--){ var f=foes[i]; f.ph+=dt*9; if(f.hit>0) f.hit-=dt; f.cd-=dt;
        if(f.hp<=0){ burst(f.x,f.y-20,f.boss?"#fde047":"#a78bfa",f.boss?40:10); if(R()<.35){ wood++; } if(f.boss){ api.fx.shake(.8); SND.play("combo"); } SND.play("pop"); foes.splice(i,1); continue; }
        var dx=CX-f.x, dy=CY-f.y, d=Math.hypot(dx,dy), tgt=null;
        if(hero.dead<=0&&Math.hypot(hero.x-f.x,hero.y-f.y)<(f.boss?70:30)) tgt=hero;
        if(!tgt&&!f.fly){ for(var b=0;b<blds.length;b++){ var bl=blds[b]; if(Math.abs(bl.x-f.x)<(f.boss?52:28)&&Math.abs(bl.y-f.y)<(f.boss?52:28)){ tgt=bl; break; } } }
        if(!tgt&&d<(f.boss?110:84)) tgt=core;
        if(tgt){ if(f.cd<=0){ f.cd=f.boss?1.1:.9; tgt.hp-=tgt===core?f.dm*.55:f.dm; if(tgt.hit!=null) tgt.hit=.15; if(tgt===core){ SND.play("thud"); api.fx.shake(.12); if(core.hp<=0) finish(false); if(Math.random()<.3) hud(); } if(tgt===hero&&hero.hp<=0){ hero.dead=3; burst(hero.x,hero.y-20,"#93c5fd",16); api.fx.text(W/2,H*.4,L("😵 Hero gira — qile par wapas aayega","😵 Hero down — back at the fort soon"),"#fff",1); } } }
        else { f.vx=dx/d; f.x+=dx/d*f.sp*dt; f.y+=dy/d*f.sp*dt; } }
      for(var bI=blds.length-1;bI>=0;bI--){ var bd=blds[bI]; if(bd.hit>0) bd.hit-=dt; if(bd.hp<=0){ burst(bd.x,bd.y-20,"#a8a29e",14); SND.play("thud"); blds.splice(bI,1); continue; }
        if(bd.k!=="wall"){ bd.cd-=dt; if(bd.cd<=0){ var fire=bd.k==="fire", tgt2=near(foes,bd.x,bd.y-40,fire?150:185); if(tgt2){ bd.cd=fire?1.3:.75; shots.push({x:bd.x,y:bd.y-58,t:tgt2,sp:fire?380:620,dm:fire?20+lv*.8:11+lv*.6,fire:fire,l:2}); if(R()<.4) SND.play("tick"); } else bd.cd=.2; } } }
      for(var sI=shots.length-1;sI>=0;sI--){ var s=shots[sI]; s.l-=dt; var tx2=s.t.x, ty2=s.t.y-(s.t.fly?40:22), ddx=tx2-s.x, ddy=ty2-s.y, dd=Math.hypot(ddx,ddy);
        if(s.l<=0||foes.indexOf(s.t)<0){ shots.splice(sI,1); continue; }
        if(dd<14){ if(s.fire){ foes.forEach(function(o){ if(Math.hypot(o.x-tx2,o.y-s.t.y)<52){ o.hp-=s.dm; o.hit=.08; } }); burst(tx2,ty2,"#f97316",10); } else { s.t.hp-=s.dm; s.t.hit=.08; } shots.splice(sI,1); continue; }
        s.x+=ddx/dd*s.sp*dt; s.y+=ddy/dd*s.sp*dt; s.a=Math.atan2(ddy,ddx); if(s.fire&&R()<.5) parts.push({x:s.x,y:s.y,vx:0,vy:-20,l:.25,c:"#fdba74",r:3}); }
      if(Math.floor(t/400)!==Math.floor((t-dt*1000)/400)) hud();
    }
    /* camera */
    cam.x+=((hero.x-W/2)-cam.x)*Math.min(1,dt*5); cam.y+=((hero.y-H*.55)-cam.y)*Math.min(1,dt*5); cam.x=Math.max(-40,Math.min(MW-W+40,cam.x)); cam.y=Math.max(-60,Math.min(MH-H+60,cam.y));
    c.fillStyle="#1f2937"; c.fillRect(0,0,W,H);
    c.save(); c.translate(-Math.round(cam.x),-Math.round(cam.y));
    /* v104: Hara Jungle me Asad ki ghaas wali tasveer (seamless) */
    if(wi===0&&!GPI&&K.ok(GIM)){ try{ GPI=c.createPattern(GIM,"repeat"); if(GPI.setTransform) GPI.setTransform(new DOMMatrix().scale(.72)); }catch(e){ GPI=0; } }
    c.fillStyle=(wi===0&&GPI)||GP||WD.g1; c.fillRect(0,0,MW,MH);
    c.fillStyle=WD.path; c.globalAlpha=.75; c.beginPath(); c.arc(CX,CY,150,0,7); c.fill(); c.globalAlpha=1;
    c.strokeStyle="rgba(0,0,0,.25)"; c.lineWidth=6; c.strokeRect(-3,-3,MW+6,MH+6);
    /* y ke hisaab se: jo neeche wo aage (2.5D) */
    var vis=[], vx0=cam.x-80, vx1=cam.x+W+80, vy0=cam.y-40, vy1=cam.y+H+120;
    function inV(o){ return o.x>vx0&&o.x<vx1&&o.y>vy0&&o.y<vy1; }
    trees.forEach(function(o){ if(inV(o)) vis.push([o.y,0,o]); }); rocks.forEach(function(o){ if(inV(o)) vis.push([o.y,1,o]); }); blds.forEach(function(o){ if(inV(o)) vis.push([o.y,2,o]); }); foes.forEach(function(o){ if(inV(o)) vis.push([o.y+(o.fly?30:0),3,o]); });
    vis.push([hero.y,4,hero]); vis.push([CY+40,5,core]);
    chests.forEach(function(ch){ var by=Math.sin(t/300+ch.x)*3; c.save(); c.globalAlpha=.25; c.fillStyle="#000"; c.beginPath(); c.ellipse(ch.x,ch.y+8,16,5,0,0,7); c.fill(); c.globalAlpha=.4+.3*Math.sin(t/200); c.fillStyle="#fde047"; c.beginPath(); c.arc(ch.x,ch.y-10+by,22,0,7); c.fill(); c.globalAlpha=1; c.font="28px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("🎁",ch.x,ch.y-10+by); c.restore(); });
    if(phase==="day"&&hero.dead<=0){ var gx0=Math.round((hero.x+hero.face*46)/40)*40, gy0=Math.round((hero.y+8)/40)*40; c.save(); c.globalAlpha=.3+.15*Math.sin(t/200); c.strokeStyle="#fff"; c.setLineDash([5,5]); c.lineWidth=2; c.strokeRect(gx0-18,gy0-18,36,36); c.restore(); }
    vis.sort(function(a,b){ return a[0]-b[0]; });
    vis.forEach(function(v){ var o=v[2]; if(v[1]===0) drawTree(c,o,t); else if(v[1]===1) drawRock(c,o,t); else if(v[1]===2) drawBld(c,o,t); else if(v[1]===3) drawFoe(c,o,t); else if(v[1]===4) drawHero(c,t);
      else { shadow(c,CX,CY+36,90); var cw=200; if(!AU.draw(c,"castle",CX,CY-40,cw,cw*318/340)){ c.fillStyle="#b91c1c"; c.fillRect(CX-60,CY-100,120,130); }
        c.fillStyle="rgba(0,0,0,.5)"; rr(c,CX-70,CY+48,140,14,7); c.fill(); c.fillStyle="#3b82f6"; rr(c,CX-68,CY+50,136*Math.max(0,core.hp/core.max),10,5); c.fill(); } });
    shots.forEach(function(s){ if(s.fire){ c.fillStyle="#f97316"; c.beginPath(); c.arc(s.x,s.y,6,0,7); c.fill(); c.fillStyle="#fde047"; c.beginPath(); c.arc(s.x,s.y,3,0,7); c.fill(); } else { c.save(); c.translate(s.x,s.y); c.rotate(s.a||0); c.strokeStyle="#78350f"; c.lineWidth=2.5; c.beginPath(); c.moveTo(-10,0); c.lineTo(8,0); c.stroke(); c.fillStyle="#e5e7eb"; c.beginPath(); c.moveTo(10,0); c.lineTo(5,-3); c.lineTo(5,3); c.fill(); c.restore(); } });
    for(var pI=parts.length-1;pI>=0;pI--){ var p=parts[pI]; p.l-=dt; if(p.l<=0){ parts.splice(pI,1); continue; } p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=380*dt; c.globalAlpha=Math.min(1,p.l*2.5); c.fillStyle=p.c; c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); } c.globalAlpha=1;
    for(var oI=pops.length-1;oI>=0;oI--){ var o2=pops[oI]; o2.t+=dt; if(o2.t>1){ pops.splice(oI,1); continue; } c.globalAlpha=1-o2.t; c.font="900 16px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(o2.s,o2.x,o2.y-o2.t*30); c.fillStyle=o2.c; c.fillText(o2.s,o2.x,o2.y-o2.t*30); } c.globalAlpha=1;
    /* build ki jagah dikhao (din me) */
    if(!done&&hero.dead<=0){ var gx=Math.round((hero.x+hero.face*46)/40)*40, gy=Math.round((hero.y+8)/40)*40; c.strokeStyle="rgba(255,255,255,.55)"; c.setLineDash([5,5]); c.lineWidth=2; c.strokeRect(gx-18,gy-18,36,36); c.setLineDash([]); }
    c.restore();
    /* raat ka andhera + roshni */
    var dk=phase==="night"?.62:(dayLeft<5?.62*(1-dayLeft/5)*.8:0);
    if(dk>0){ var q2=.5, dw=Math.ceil(W*q2), dh=Math.ceil(H*q2); if(DK.width!==dw||DK.height!==dh){ DK.width=dw; DK.height=dh; }
      DX.globalCompositeOperation="source-over"; DX.clearRect(0,0,dw,dh); DX.fillStyle="rgba("+WD.night[0]+","+WD.night[1]+","+WD.night[2]+","+dk+")"; DX.fillRect(0,0,dw,dh); DX.globalCompositeOperation="destination-out";
      function light(x,y,r){ var sx=(x-cam.x)*q2, sy=(y-cam.y)*q2, rr2=r*q2; if(sx<-rr2||sy<-rr2||sx>dw+rr2||sy>dh+rr2) return; var g=DX.createRadialGradient(sx,sy,0,sx,sy,rr2); g.addColorStop(0,"rgba(0,0,0,1)"); g.addColorStop(1,"rgba(0,0,0,0)"); DX.fillStyle=g; DX.beginPath(); DX.arc(sx,sy,rr2,0,7); DX.fill(); }
      light(CX,CY-20,260); light(hero.x,hero.y-20,150); blds.forEach(function(b){ if(b.k!=="wall") light(b.x,b.y-50,b.k==="fire"?150:110); }); shots.forEach(function(s){ if(s.fire) light(s.x,s.y,50); });
      DX.globalCompositeOperation="source-over"; c.drawImage(DK,0,0,W,H); }
    /* chhota naksha */
    var mm=Math.min(92,W*.24), mx0=W-mm-10, my0=Math.max(70,H*.1); c.fillStyle="rgba(15,23,42,.55)"; rr(c,mx0-3,my0-3,mm+6,mm+6,8); c.fill(); var ks=mm/MW;
    c.fillStyle="#3b82f6"; c.fillRect(mx0+CX*ks-3,my0+CY*ks-3,6,6); c.fillStyle="#ef4444"; foes.forEach(function(f){ c.fillRect(mx0+f.x*ks-1.5,my0+f.y*ks-1.5,f.boss?5:3,f.boss?5:3); }); c.fillStyle="#fde047"; blds.forEach(function(b){ c.fillRect(mx0+b.x*ks-1,my0+b.y*ks-1,2,2); });
    c.fillStyle="#fff"; c.beginPath(); c.arc(mx0+hero.x*ks,my0+hero.y*ks,3,0,7); c.fill(); c.strokeStyle="rgba(255,255,255,.5)"; c.lineWidth=1; c.strokeRect(mx0+cam.x*ks,my0+cam.y*ks,W*ks,H*ks);
    /* buttons */
    UI.b.forEach(function(b){ btnDraw(c,b); });
    if(!done){ var nb=UI.night; c.textAlign="center"; c.textBaseline="middle";
      if(phase==="day"){ c.fillStyle="rgba(30,27,75,.85)"; rr(c,nb.x-nb.w/2,nb.y-nb.h/2,nb.w,nb.h,nb.h/2); c.fill(); c.strokeStyle="#c4b5fd"; c.lineWidth=2; c.stroke(); c.fillStyle="#fff"; c.font="900 13px system-ui"; c.fillText(L("🌙 Raat bulao ","🌙 Start night ")+Math.ceil(dayLeft)+"s",nb.x,nb.y); }
      else { c.fillStyle="rgba(127,29,29,.8)"; rr(c,nb.x-nb.w/2,nb.y-nb.h/2,nb.w,nb.h,nb.h/2); c.fill(); c.fillStyle="#fff"; c.font="900 13px system-ui"; c.fillText("👹 "+(foes.length+spawnLeft)+L(" shaitan bache"," demons left"),nb.x,nb.y); } }
    if(unl.length>1){ var hb=UI.hero; c.fillStyle="rgba(15,23,42,.55)"; c.beginPath(); c.arc(hb.x,hb.y,hb.r,0,7); c.fill(); c.strokeStyle="#fde047"; c.lineWidth=2; c.stroke(); var fb=AH.F[HR[0]]; if(fb) AH.draw(c,HR[0],hb.x,hb.y,hb.r*1.6*fb[2]/fb[3],hb.r*1.6); c.fillStyle="#fde047"; c.font="900 9px system-ui"; c.textAlign="center"; c.fillText("🔄",hb.x+hb.r*.7,hb.y+hb.r*.75); }
    if(stick.id!==null){ c.fillStyle="rgba(255,255,255,.18)"; c.beginPath(); c.arc(stick.ox,stick.oy,stick.r,0,7); c.fill(); c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=3; c.stroke(); c.fillStyle="rgba(255,255,255,.75)"; c.beginPath(); c.arc(stick.ox+stick.dx*stick.r,stick.oy+stick.dy*stick.r,stick.r*.42,0,7); c.fill(); }
    else if(!done&&night===0&&dayLeft>dayT-6){ c.fillStyle="rgba(0,0,0,.45)"; rr(c,W/2-150,H*.62,300,58,16); c.fill(); c.fillStyle="#fff"; c.font="800 13px system-ui"; c.textAlign="center"; c.fillText(L("👆 Kahin bhi ungli ghumao = chalo","👆 Drag anywhere = walk"),W/2,H*.62+20); c.fillText(L("Ped/patthar ke paas jao = khud kaatega","Walk next to trees/rocks = auto chop"),W/2,H*.62+40); }
  });
  return {hint:function(){ A.toast(L("💡 Qile ke chaaron taraf 🏹 burj banao, beech me 🧱 deewar — din me lakdi jama karo","💡 Ring the fort with 🏹 towers, 🧱 walls in between — gather wood by day")); },wrap:api.w,
    off:function(){ window.removeEventListener("pointerup",pu); window.removeEventListener("pointercancel",pu); window.removeEventListener("keydown",kd); window.removeEventListener("keyup",kd); }};
}
A.games.qr={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"qr",key:"asb_qr",n:"Qila Raksha",cls:"qrw",e:"🏰",color:"#7c3aed",logo:"/brand/qr_logo.webp",bg:"/brand/qr_bg.webp",start:start,
    news:function(lv){ var w=WORLDS[Math.floor((lv-1)/10)%WORLDS.length]; if(lv%10===1&&lv>1) return "🌍 "+K.L("Nayi duniya: "+w.h,"New world: "+w.e); if(lv===4) return K.L("🔥 Aag Burj khul gaya!","🔥 Fire Tower unlocked!"); var h=HEROES.filter(function(x){ return x[1]===lv; })[0]; return h?"🦸 "+K.L("Naya hero: "+h[2],"New hero: "+h[3]):""; },
    tag:"🏰 "+K.L("Ped kaato · burj banao · raat bachao","Chop · build · survive the night"),
    how:[K.L("Kahin bhi ungli rakh kar ghumao = hero chalega. Ped / patthar ke paas jao — khud kaatega (🪵 🪨).","Drag anywhere to walk. Stand next to trees / rocks — your hero chops them (🪵 🪨)."),
       K.L("🧺 Saaman, 🔨 Marammat, ⚡ Bijli — baayein button. 🎁 din me sandook dhundo. Dashed khaana = burj yahan banega.","🧺 Supplies, 🔨 Repair, ⚡ Lightning — left buttons. 🎁 find chests by day. Dashed square = where you'll build."),
       K.L("Daayein button: 🧱 Deewar, 🏹 Teer Burj, 🔥 Aag Burj — hero ke saamne ban jaata hai.","Right buttons: 🧱 Wall, 🏹 Arrow Tower, 🔥 Fire Tower — built in front of your hero."),
       K.L("Raat me shaitan chaaron taraf se qile par aate hain. Burj khud maarte hain, hero talwar chalata hai.","At night demons attack the fort from all sides. Towers shoot by themselves, your hero swings his sword."),
       K.L("Saari raatein bacha lo = jeet! Har 10 level nayi duniya, naye hero (🔄 button se badlo).","Survive every night to win! New world every 10 levels, new heroes (switch with 🔄).")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
