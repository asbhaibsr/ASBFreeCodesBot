/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🪂 Mini Jung (v74 — Asad: "Mini Militia jaisa shooting game, thoda alag"). 2D maidan, jetpack, do joystick:
   baayan = chalo + upar kheencho = jetpack udaan, daayan = nishana + goli. 💣 button = grenade. Bandook ke dabbe uthao.
   Sab ek doosre se ladte hain (free-for-all). Pehle jo 🎯 kill tak pahunche wo jeeta. Har level zyada aur hoshiyaar dushman.
   Net search: Mini Militia = dual stick, jetpack (rocket boots), map par bandook/health pickup, 6 khiladi tak.
   Abhi computer ke saath (offline). Data sirf phone: "asb_mj". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var GUNS={pistol:{n:"Pistol",rate:3.5,dmg:14,spd:1100,sp:.04,ammo:1e9,col:"#e5e7eb"},smg:{n:"SMG",rate:10,dmg:7,spd:1150,sp:.09,ammo:90,col:"#fbbf24"},
  shot:{n:"Shotgun",rate:1.4,dmg:11,spd:950,sp:.22,pel:6,ammo:14,col:"#fb923c"},snip:{n:"Sniper",rate:.9,dmg:70,spd:2200,sp:.005,ammo:10,col:"#22d3ee"},
  rock:{n:"Rocket",rate:.8,dmg:60,spd:650,sp:.01,boom:90,ammo:6,col:"#ef4444"}};
var PK=["smg","shot","snip","rock","hp"];
var TEAM=[["#2563eb","Aap"],["#dc2626","Sher"],["#16a34a","Cheeta"],["#9333ea","Baaz"],["#ea580c","Toofan"],["#0891b2","Bijli"],["#be185d","Kaala"]];

/* v75: Asad ki Mini Jung tasveer-sheet (sipahi neela/laal, bandookein, dabba, dawai) */
var FJ={"b_st":[0,0,107,150],"b_run":[109,0,116,150],"b_fly":[227,0,132,150],"r_st":[361,0,108,150],"r_run":[471,0,113,150],"r_fly":[586,0,137,150],"nade":[725,0,84,120],"ammo":[811,0,120,120],"axe":[933,0,90,120],"mace":[1025,0,93,120],"potion":[1120,0,68,120],"hp":[1190,0,120,113],"rock":[1312,0,120,94],"missile":[1434,0,120,94],"pistol":[1556,0,120,89],"smg":[1678,0,120,88],"mini":[1800,0,120,61],"laser":[1922,0,120,59],"snip":[0,152,120,47],"shot":[122,152,120,42]};
var HUE={"#2563eb":0,"#dc2626":0,"#16a34a":-100,"#9333ea":-60,"#ea580c":30,"#0891b2":-150,"#be185d":-30};
function start(api,lv){
  var DIRT=null;
  function K_ok(){ return AJ.img&&AJ.img.complete&&AJ.img.naturalWidth>0; }
  var AJ=window.AGK.atlas("/brand/ag_jung.webp?v=1",FJ), GS={pistol:"pistol",smg:"smg",shot:"shot",snip:"snip",rock:"rock"};
  /* v104 (Asad ki nayi tasveerein): 3 parat parallax (aasmaan, pahaad + tambu, ped), ghaas-mitti ke chabootre, lakdi ke dabbe, lohe ka pul, hathiyar icons */
  var K4=window.AGK, MS=K4.img("/brand/mj_sky.webp?v=1"), MHL=K4.img("/brand/mj_hills.webp?v=1"), MTR=K4.img("/brand/mj_trees.webp?v=1"),
    MT=K4.atlas("/brand/mj_tiles.webp?v=1",{gl:[0,0,153,141],gm:[155,0,162,135],gr:[319,0,163,141],gs:[484,0,131,136],crate:[617,0,118,127],sand:[737,0,210,116],bridge:[0,143,288,92]}),
    MW4=K4.atlas("/brand/mj_weap.webp?v=1",{pistol:[0,0,118,125],rifle:[120,0,146,114],shot:[268,0,143,132],snip:[413,0,148,143],rock:[563,0,147,127],nade:[712,0,94,121],med:[808,0,117,107],ammo:[0,145,127,109]}),
    PKI={smg:"rifle",shot:"shot",snip:"snip",rock:"rock",hp:"med"};
  function lay(c,img,par,hh,bot,cy,ox){ if(!K4.ok(img)) return false; var w=img.naturalWidth*hh/img.naturalHeight, off=-((cam.x*par+(ox||0))%(w*2)+w*2)%(w*2), y=bot-hh-(cam.y-(WH-H+40))*cy;
    for(var xx=off;xx<W;xx+=w*2){ c.drawImage(img,xx,y,w+1,hh); c.save(); c.translate(xx+w*2,y); c.scale(-1,1); c.drawImage(img,0,0,w+1,hh); c.restore(); } return true; }
  var SND=api.SND, L=api.L, R=api.rng, W=api.W, H=api.H;
  var WW=Math.max(1800,W*2.4), WH=Math.max(900,H*1.3), GR=1500, plats=[], spawns=[], boxes=[], bullets=[], nades=[], parts=[], feed=[], ppl=[], done=false;
  var goal=Math.min(15,5+Math.floor(lv/2)), nBots=Math.min(6,2+Math.floor(lv/3)), skill=Math.min(.95,.35+lv*.03);
  /* naksha */
  (function map(){ plats.push({x:0,y:WH-40,w:WW,h:60}); plats.push({x:-40,y:0,w:40,h:WH}); plats.push({x:WW,y:0,w:40,h:WH}); plats.push({x:0,y:-40,w:WW,h:40});
    var cols=Math.floor(WW/260);
    for(var i=0;i<cols;i++){ var nL=2+Math.floor(R()*2); for(var j=0;j<nL;j++){ var w=120+R()*140, x=i*260+R()*(260-w*.6), y=WH-150-j*(150+R()*60)-R()*40; if(y<120) continue; plats.push({x:x,y:y,w:w,h:22}); spawns.push({x:x+w/2,y:y-40}); } }
    for(var k=0;k<3;k++){ var bx=200+R()*(WW-400); plats.push({x:bx,y:WH-40-120,w:34,h:120}); }
    spawns.push({x:120,y:WH-90}); spawns.push({x:WW-120,y:WH-90}); })();
  function solidAt(x,y){ for(var i=0;i<plats.length;i++){ var p=plats[i]; if(x>p.x&&x<p.x+p.w&&y>p.y&&y<p.y+p.h) return p; } return null; }
  function sightClear(a,b){ var n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/24); for(var i=1;i<n;i++){ var t=i/n; if(solidAt(a.x+(b.x-a.x)*t,a.y-18+(b.y-a.y)*t)) return false; } return true; }
  function mk(i,bot){ var s=spawns[Math.floor(R()*spawns.length)]; var o=ppl[i]||{i:i,col:TEAM[i%TEAM.length][0],name:TEAM[i%TEAM.length][1],kills:0,deaths:0,bot:bot};
    o.x=s.x; o.y=s.y; o.vx=0; o.vy=0; o.hp=100; o.fuel=1; o.gun="pistol"; o.ammo=1e9; o.cd=0; o.aim=0; o.alive=true; o.grnd=false; o.nade=2+(bot?0:1); o.inv=1.5; o.dead=0; o.face=1;
    if(bot){ o.ai={t:null,think:0,jx:0,jet:false,err:(R()-.5)*.5}; } ppl[i]=o; return o; }
  var me=mk(0,false); for(var b=1;b<=nBots;b++) mk(b,true);
  /* v95 round 3: 💊 Dawai booster (+60 ❤️) · 🚀 Rocket booster (6 rocket) · 🔥 3 kill bina mare = Killing spree, 5 = 😡 Gussa (10 sec double vaar) ·
     chot ki ginti udti hai, goli chalne par chamak */
  var BO=api.bo({med:1,gun:1}), dmgT=[], flashes=[]; me.streak=0; me.rage=0;
  for(var q=0;q<5;q++) dropBox();
  function dropBox(){ var s=spawns[Math.floor(R()*spawns.length)]; boxes.push({x:s.x+(R()-.5)*40,y:s.y,k:PK[Math.floor(R()*PK.length)],vy:0}); }
  var cam={x:0,y:0}, stL=null, stR=null, BTN={nade:null}, shootHeld=false;
  function layoutUI(){ var r=Math.max(46,Math.min(64,Math.min(W,H)*.11)); stL={cx:r+26,cy:H-r-30,r:r,id:null,dx:0,dy:0}; stR={cx:W-r-26,cy:H-r-30,r:r,id:null,dx:0,dy:0}; BTN.nade={x:W-r*2-60,y:H-r*2-50,r:28}; }
  var oldL=null; layoutUI();
  function hud(){ api.hud([["Level",api.lv],["🎯",me.kills+"/"+goal],["❤️",Math.max(0,Math.ceil(me.hp))],["🔫",GUNS[me.gun].n+(me.gun!=="pistol"?" "+me.ammo:"")]]);
    api.boosters([{k:"med",e:"💊",n:L("Dawai","Medkit"),c:BO.med,fn:function(){ if(done||BO.med<=0||!me.alive||me.hp>=100) return; BO.med--; me.hp=Math.min(100,me.hp+60); SND.play("coin"); api.fx.text(W/2,H*.35,"💊 +60","#22c55e"); hud(); }},
      {k:"gun",e:"🚀",n:"Rocket",c:BO.gun,fn:function(){ if(done||BO.gun<=0||!me.alive) return; BO.gun--; me.gun="rock"; me.ammo=6; SND.play("clang"); hud(); }}]); }
  hud();
  /* touch: multi-touch, do joystick + grenade button (apni jagah par, kahin bhi chipke nahi) */
  function pd(e){ var p=api.pt(e), id=e.pointerId;
    if(Math.hypot(p[0]-BTN.nade.x,p[1]-BTN.nade.y)<BTN.nade.r+10){ throwNade(me); e.preventDefault(); return; }
    if(p[0]<W/2&&stL.id===null){ stL.id=id; stL.ox=p[0]; stL.oy=p[1]; stL.dx=stL.dy=0; }
    else if(p[0]>=W/2&&stR.id===null){ stR.id=id; stR.ox=p[0]; stR.oy=p[1]; stR.dx=stR.dy=0; } e.preventDefault(); }
  function pm(e){ var p=api.pt(e), id=e.pointerId; [stL,stR].forEach(function(s){ if(s.id!==id) return; var dx=p[0]-s.ox, dy=p[1]-s.oy, d=Math.hypot(dx,dy), m=Math.min(d,s.r); s.dx=d?dx/d*m/s.r:0; s.dy=d?dy/d*m/s.r:0; }); }
  function pu(e){ var id=e.pointerId; [stL,stR].forEach(function(s){ if(s.id===id){ s.id=null; s.dx=s.dy=0; } }); }
  api.cv.addEventListener("pointerdown",pd); api.cv.addEventListener("pointermove",pm); window.addEventListener("pointerup",pu); window.addEventListener("pointercancel",pu);
  var KEYS={}; function kd(e){ KEYS[e.key]=e.type==="keydown"; if(e.key==="g"&&e.type==="keydown") throwNade(me); }
  window.addEventListener("keydown",kd); window.addEventListener("keyup",kd);
  function shoot(o){ var g=GUNS[o.gun]; if(o.cd>0||!o.alive) return; o.cd=1/g.rate; var n=g.pel||1;
    for(var i=0;i<n;i++){ var a=o.aim+(R()-.5)*g.sp*2; bullets.push({x:o.x+Math.cos(o.aim)*24,y:o.y-20+Math.sin(o.aim)*24,vx:Math.cos(a)*g.spd,vy:Math.sin(a)*g.spd,o:o,dmg:g.dmg*(o===me&&me.rage>0?2:1),boom:g.boom||0,l:1.2,col:o===me&&me.rage>0?"#f43f5e":g.col}); }
    flashes.push({x:o.x+Math.cos(o.aim)*30,y:o.y-20+Math.sin(o.aim)*30,t:.06});
    if(o.gun!=="pistol"){ o.ammo--; if(o.ammo<=0){ o.gun="pistol"; o.ammo=1e9; } }
    if(o===me||Math.hypot(o.x-me.x,o.y-me.y)<W*.7) SND.play(g.boom?"thud":"tick"); }
  function throwNade(o){ if(!o.alive||o.nade<=0||done) return; o.nade--; nades.push({x:o.x,y:o.y-24,vx:Math.cos(o.aim)*520+o.vx*.4,vy:Math.sin(o.aim)*520-180,t:1.5,o:o}); SND.play("whoosh"); }
  function blast(x,y,r,dmg,by){ for(var i=0;i<26;i++){ var a=R()*6.28, v=60+R()*300; parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.6,c:i%2?"#f97316":"#fde047"}); }
    SND.play("thud"); if(Math.hypot(x-me.x,y-me.y)<W) api.fx.shake(.5); ppl.forEach(function(p){ if(!p.alive) return; var d=Math.hypot(p.x-x,p.y-20-y); if(d<r) hurt(p,dmg*(1-d/r*.6),by); }); }
  function hurt(p,d,by){ if(!p.alive||p.inv>0) return; p.hp-=d; if(p===me){ SND.vib(30); } if(by===me||p===me) dmgT.push({x:p.x+(Math.random()-.5)*14,y:p.y-60,t:"-"+Math.round(d),c:p===me?"#ef4444":"#fde047",a:1}); if(p.hp<=0){ p.alive=false; p.dead=performance.now(); p.deaths++; for(var i=0;i<18;i++){ var a=R()*6.28; parts.push({x:p.x,y:p.y-20,vx:Math.cos(a)*200,vy:Math.sin(a)*200-80,l:.7,c:p.col}); }
      if(by&&by!==p){ by.kills++; feed.unshift({t:performance.now(),s:by.name+" 🔫 "+p.name}); if(by===me){ SND.play("combo"); me.streak++; api.fx.text(W/2,H*.3,L("💀 Kill!","💀 Kill!")+" "+me.kills+"/"+goal,"#fde047",1);
          if(me.streak===3){ api.fx.text(W/2,H*.4,"🔥 KILLING SPREE!","#f97316",1); SND.play("star"); } if(me.streak===5){ me.rage=10; api.fx.text(W/2,H*.4,"😡 "+L("GUSSA! 10 sec double vaar","RAGE! 10s double damage"),"#f43f5e",1); SND.play("win"); api.fx.shake(.4); } } }
      if(p===me){ SND.play("bad"); me.streak=0; me.rage=0; } feed.length=Math.min(feed.length,4); hud(); checkEnd(); } }
  function checkEnd(){ if(done) return; if(me.kills>=goal){ done=true; SND.play("win"); var st=me.deaths<=1?3:me.deaths<=4?2:1; setTimeout(function(){ api.win(st,me.kills*100-me.deaths*30+200); },700); return; }
    var top=ppl.filter(function(p){ return p.bot&&p.kills>=goal; })[0]; if(top){ done=true; setTimeout(function(){ api.lose(top.name+L(" pehle "+goal+" kill tak pahuncha"," reached "+goal+" kills first")); },600); } }
  function phys(o,dt,mx,jet){ var g=GR; o.vx+=(mx*260-o.vx)*Math.min(1,dt*(o.grnd?12:4));
    o.jt=jet&&o.fuel>0; if(jet&&o.fuel>0){ o.vy-=2300*dt; o.fuel=Math.max(0,o.fuel-dt*.45); if(R()<.6) parts.push({x:o.x-o.face*6,y:o.y-4,vx:(R()-.5)*40,vy:120+R()*80,l:.25,c:R()<.5?"#fde047":"#f97316"}); }
    else if(o.grnd) o.fuel=Math.min(1,o.fuel+dt*.6); else o.fuel=Math.min(1,o.fuel+dt*.12);
    o.vy+=g*dt; o.vy=Math.max(-520,Math.min(900,o.vy));
    o.x+=o.vx*dt; var hw=12, hh=38; plats.forEach(function(p){ if(o.x+hw>p.x&&o.x-hw<p.x+p.w&&o.y>p.y+4&&o.y-hh<p.y+p.h){ if(o.vx>0&&o.x-hw<p.x) o.x=p.x-hw; else if(o.vx<0&&o.x+hw>p.x+p.w) o.x=p.x+p.w+hw; o.vx=0; } });
    o.y+=o.vy*dt; o.grnd=false; plats.forEach(function(p){ if(o.x+hw>p.x&&o.x-hw<p.x+p.w&&o.y>p.y&&o.y-hh<p.y+p.h){ if(o.vy>=0&&o.y-o.vy*dt<=p.y+2){ o.y=p.y; o.vy=0; o.grnd=true; } else if(o.vy<0&&o.y-hh-o.vy*dt>=p.y+p.h-2){ o.y=p.y+p.h+hh; o.vy=0; } } });
    if(o.inv>0) o.inv-=dt; if(o.cd>0) o.cd-=dt; }
  function botAI(o,dt){ var A2=o.ai; A2.think-=dt;
    if(A2.think<=0){ A2.think=.25+R()*.3; var best=null, bd=1e9; ppl.forEach(function(p){ if(p===o||!p.alive) return; var d=Math.hypot(p.x-o.x,p.y-o.y)*(p===me?.85:1); if(d<bd){ bd=d; best=p; } });
      A2.t=best; var bx=null; if(o.gun==="pistol"||o.hp<45){ boxes.forEach(function(bo){ var d=Math.hypot(bo.x-o.x,bo.y-o.y); if(d<500&&(!bx||d<bx.d)&&(o.hp<45?bo.k==="hp":bo.k!=="hp")) bx={b:bo,d:d}; }); }
      A2.goal=bx?bx.b:best; A2.err=(R()-.5)*(1-skill)*.9; }
    var t=A2.t, gl=A2.goal, mx=0, jet=false;
    if(gl){ var dx=gl.x-o.x, dy=gl.y-o.y; var keep=gl===t?160+R()*40:0; mx=Math.abs(dx)>keep?(dx>0?1:-1):(dx>0?-.4:.4); if(dy<-60||solidAt(o.x+mx*30,o.y-20)) jet=o.fuel>.2; if(o.fuel<.15&&!o.grnd) jet=false; }
    if(t&&t.alive){ var ta=Math.atan2((t.y-20)-(o.y-20),t.x-o.x)+A2.err; o.aim+=Math.atan2(Math.sin(ta-o.aim),Math.cos(ta-o.aim))*Math.min(1,dt*(3+skill*8)); o.face=Math.cos(o.aim)>=0?1:-1;
      var d2=Math.hypot(t.x-o.x,t.y-o.y); if(d2<W*.75&&sightClear(o,t)&&R()<.5+skill*.5) shoot(o); if(d2<260&&o.nade>0&&R()<.004*skill*10) throwNade(o); }
    phys(o,dt,mx,jet); }
  api.loop(function(dt,t){ var c=api.c; if(api.W!==W||api.H!==H){ W=api.W; H=api.H; layoutUI(); } dt=Math.min(dt,.033);
    if(!done){
      if(me.alive){ var mx=stL.dx, jet=stL.dy<-.45; if(KEYS.ArrowLeft||KEYS.a) mx=-1; if(KEYS.ArrowRight||KEYS.d) mx=1; if(KEYS.ArrowUp||KEYS.w||KEYS[" "]) jet=true;
        if(stR.id!==null&&(Math.abs(stR.dx)>.15||Math.abs(stR.dy)>.15)){ me.aim=Math.atan2(stR.dy,stR.dx); me.face=Math.cos(me.aim)>=0?1:-1; if(Math.hypot(stR.dx,stR.dy)>.4) shoot(me); }
        else if(KEYS.f){ shoot(me); } else if(Math.abs(mx)>.1){ me.aim=mx>0?0:Math.PI; me.face=mx>0?1:-1; }
        phys(me,dt,Math.abs(mx)<.15?0:mx,jet); }
      ppl.forEach(function(o){ if(o.bot&&o.alive) botAI(o,dt); if(!o.alive&&performance.now()-o.dead>2200&&!done){ mk(o.i,o.bot); if(o===me) hud(); } });
      for(var i=bullets.length-1;i>=0;i--){ var u=bullets[i]; u.x+=u.vx*dt; u.y+=u.vy*dt; u.l-=dt; var kill=u.l<=0||u.x<0||u.x>WW||u.y<0||u.y>WH;
        if(!kill&&solidAt(u.x,u.y)){ kill=true; if(u.boom) blast(u.x,u.y,u.boom,u.dmg,u.o); else parts.push({x:u.x,y:u.y,vx:0,vy:-30,l:.15,c:"#fff"}); }
        if(!kill){ for(var j=0;j<ppl.length;j++){ var p=ppl[j]; if(p===u.o||!p.alive) continue; if(Math.abs(u.x-p.x)<13&&u.y>p.y-44&&u.y<p.y){ kill=true; if(u.boom) blast(u.x,u.y,u.boom,u.dmg,u.o); else hurt(p,u.y<p.y-32?u.dmg*1.6:u.dmg,u.o); break; } } }
        if(kill) bullets.splice(i,1); }
      for(var n=nades.length-1;n>=0;n--){ var gn=nades[n]; gn.vy+=GR*dt; gn.x+=gn.vx*dt; if(solidAt(gn.x,gn.y)){ gn.x-=gn.vx*dt; gn.vx*=-.5; } gn.y+=gn.vy*dt; if(solidAt(gn.x,gn.y)){ gn.y-=gn.vy*dt; gn.vy*=-.4; gn.vx*=.7; } gn.t-=dt; if(gn.t<=0){ blast(gn.x,gn.y,110,75,gn.o); nades.splice(n,1); } }
      boxes.forEach(function(bo){ bo.vy+=GR*dt*.5; bo.y+=bo.vy*dt; var s=solidAt(bo.x,bo.y+10); if(s){ bo.y=s.y-10; bo.vy=0; } });
      for(var k2=boxes.length-1;k2>=0;k2--){ var bo=boxes[k2]; for(var j2=0;j2<ppl.length;j2++){ var p2=ppl[j2]; if(p2.alive&&Math.abs(p2.x-bo.x)<22&&Math.abs(p2.y-10-bo.y)<34){ if(bo.k==="hp") p2.hp=Math.min(100,p2.hp+50); else { p2.gun=bo.k; p2.ammo=GUNS[bo.k].ammo; } if(p2===me){ SND.play("coin"); hud(); } boxes.splice(k2,1); setTimeout(dropBox,4000+R()*3000); break; } } }
      if(Math.floor(t/400)!==Math.floor((t-dt*1000)/400)) hud();
    }
    cam.x+=((me.x-W/2)-cam.x)*Math.min(1,dt*6); cam.y+=((me.y-H*.55)-cam.y)*Math.min(1,dt*6); cam.x=Math.max(-20,Math.min(WW-W+20,cam.x)); cam.y=Math.max(-60,Math.min(WH-H+40,cam.y));
    var sk=c.createLinearGradient(0,0,0,H); sk.addColorStop(0,"#4fb3f6"); sk.addColorStop(.6,"#bfe6ff"); sk.addColorStop(1,"#ffe9c2"); c.fillStyle=sk; c.fillRect(0,0,W,H);
    var BG4=K4.ok(MS)&&K4.ok(MHL)&&K4.ok(MTR);
    if(BG4){ var S4=Math.min(H,W*.9), sh_=Math.max(S4*.62,H*.42); lay(c,MS,.04,sh_,sh_,0); var hz4=c.createLinearGradient(0,sh_*.55,0,sh_+H*.02); hz4.addColorStop(0,"rgba(255,233,194,0)"); hz4.addColorStop(1,"#ffe9c2"); c.fillStyle=hz4; c.fillRect(0,sh_*.55,W,H);
      if(H>W*1.2){ c.save(); c.globalAlpha=.45; lay(c,MHL,.07,S4*.3,H*.86-S4*.2,.05,W*1.3); c.restore(); var hz5=c.createLinearGradient(0,H*.5,0,H*.72); hz5.addColorStop(0,"rgba(230,240,250,0)"); hz5.addColorStop(1,"rgba(230,240,250,.4)"); c.fillStyle=hz5; c.fillRect(0,H*.5,W,H*.22); }
      lay(c,MHL,.16,S4*.34,H*.86,.1); lay(c,MTR,.42,S4*.42,H*1.03,.22); }
    else {
    /* v101 (Asad: realistic): suraj ki chamak (glow), baadal neeche se halke saaye wale, pahaad door dhundhle (haze), ped do rang ke, chabootre ke neeche chhaya */
    var sg_=c.createRadialGradient(W*.78,H*.16,10,W*.78,H*.16,120); sg_.addColorStop(0,"rgba(255,248,220,.95)"); sg_.addColorStop(.25,"rgba(255,240,200,.55)"); sg_.addColorStop(1,"rgba(255,240,200,0)"); c.fillStyle=sg_; c.fillRect(W*.78-120,H*.16-120,240,240);
    c.fillStyle="rgba(255,250,230,1)"; c.beginPath(); c.arc(W*.78,H*.16,24,0,7); c.fill();   /* v75: suraj, baadal, pahaad (parallax) */
    c.fillStyle="rgba(255,255,255,.85)"; for(var ci=0;ci<5;ci++){ var cx2=((ci*330-cam.x*.12+t*.008)%(W+260)+W+260)%(W+260)-130, cy2=H*(.1+.07*(ci%3)); c.beginPath(); c.ellipse(cx2,cy2,46,15,0,0,7); c.ellipse(cx2+26,cy2-9,28,15,0,0,7); c.ellipse(cx2-24,cy2-5,24,12,0,0,7); c.fill(); c.fillStyle="rgba(170,195,225,.45)"; c.beginPath(); c.ellipse(cx2,cy2+6,44,8,0,0,7); c.fill(); c.fillStyle="rgba(255,255,255,.85)"; }
    [[.18,"#8fb3d9",.5,90,.004],[.3,"#7aa37a",.58,55,.007],[.45,"#5f8f4e",.68,38,.011]].forEach(function(L2){ c.fillStyle=L2[1]; c.beginPath(); c.moveTo(0,H); for(var hx=0;hx<=W+20;hx+=16){ var wx=hx+cam.x*L2[0]; c.lineTo(hx,H*L2[2]+Math.sin(wx*L2[4])*L2[3]+Math.sin(wx*L2[4]*2.7)*L2[3]*.35-cam.y*L2[0]*.3); } c.lineTo(W,H); c.fill(); var hz=c.createLinearGradient(0,H*L2[2]-L2[3],0,H); hz.addColorStop(0,"rgba(220,235,250,"+(.35-L2[0])+")"); hz.addColorStop(1,"rgba(220,235,250,0)"); c.fillStyle=hz; c.fill(); });
    c.fillStyle="#3f6b35"; for(var ti=0;ti<14;ti++){ var tx2=((ti*97-cam.x*.45)%(W+120)+W+120)%(W+120)-60, ty2=H*.7+Math.sin((ti*97+cam.x*.45)*.011)*22-cam.y*.13; c.beginPath(); c.moveTo(tx2,ty2-34); c.lineTo(tx2+12,ty2); c.lineTo(tx2-12,ty2); c.fill(); c.fillStyle="#2f5528"; c.beginPath(); c.moveTo(tx2,ty2-34); c.lineTo(tx2+12,ty2); c.lineTo(tx2,ty2); c.fill(); c.fillStyle="#3f6b35"; }
    }
    c.save(); c.translate(-Math.round(cam.x),-Math.round(cam.y));
    if(!DIRT){ var dc=document.createElement("canvas"); dc.width=dc.height=64; var dx2=dc.getContext("2d"); dx2.fillStyle="#8a5a2c"; dx2.fillRect(0,0,64,64); for(var di=0;di<26;di++){ dx2.fillStyle=di%3?"rgba(60,35,15,.35)":"rgba(255,220,170,.18)"; dx2.beginPath(); dx2.ellipse((di*37)%64,(di*23)%64,3+(di%3),2+(di%2),0,0,7); dx2.fill(); } DIRT=c.createPattern(dc,"repeat"); }
    var TL4=K4.ok(MT.img);
    plats.forEach(function(p,pi){ if(p.x>cam.x+W+50||p.x+p.w<cam.x-50||p.y>cam.y+H+50||p.y+p.h<cam.y-50) return;
      if(TL4&&p.h<200&&p.w>0&&!(p.y<0)){ /* v104 tasveer wale chabootre */
        if(p.w<40&&p.h>=100){ var cn4=Math.max(1,Math.round(p.h/p.w)), chh=p.h/cn4; for(var ck=0;ck<cn4;ck++) MT.draw(c,"crate",p.x+p.w/2,p.y+chh*ck+chh/2,p.w+4,chh+2); return; }
        if(p.h<30&&pi%3===2){ c.fillStyle="rgba(0,0,0,.16)"; c.fillRect(p.x+6,p.y+p.h+2,p.w-12,6); MT.draw(c,"bridge",p.x+p.w/2,p.y+p.w*92/288/2-4,p.w+10,p.w*92/288); return; }
        var th=p.h>=50?96:46, tw=th*1.2, n4=Math.max(2,Math.round(p.w/tw)), tw2=(p.w+8)/n4;
        if(p.h<30){ c.fillStyle="rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(p.x+p.w/2,p.y+th*.95,p.w*.45,6,0,0,7); c.fill(); }
        for(var tk=0;tk<n4;tk++){ var nm=p.h>=50?"gm":(tk===0?"gl":tk===n4-1?"gr":"gm"); MT.draw(c,nm,p.x-4+tw2*tk+tw2/2,p.y-th*.14+th/2,tw2+1.5,th); }
        return; }
      c.fillStyle=DIRT||"#8b5a2b"; c.fillRect(p.x,p.y,p.w,p.h); var gh=Math.min(10,p.h); c.fillStyle="#5aa61c"; c.fillRect(p.x-2,p.y-2,p.w+4,gh); c.fillStyle="#7cc832"; c.fillRect(p.x-2,p.y-2,p.w+4,3);
      c.fillStyle="#4a8f16"; for(var bx2=p.x;bx2<p.x+p.w;bx2+=9){ c.beginPath(); c.moveTo(bx2,p.y+gh-2); c.lineTo(bx2+4,p.y+gh+4); c.lineTo(bx2+8,p.y+gh-2); c.fill(); } c.fillStyle="rgba(0,0,0,.18)"; c.fillRect(p.x,p.y+p.h-5,p.w,5); });
    boxes.forEach(function(bo){ if(K4.ok(MW4.img)){ var bob=Math.sin(t/260+bo.x)*4, wi4=PKI[bo.k]||"ammo", wf=MW4.F[wi4], ws=34;
        var gl4=c.createRadialGradient(bo.x,bo.y-30+bob,2,bo.x,bo.y-30+bob,30); gl4.addColorStop(0,bo.k==="hp"?"rgba(248,113,113,.55)":"rgba(253,224,71,.55)"); gl4.addColorStop(1,"rgba(253,224,71,0)"); c.fillStyle=gl4; c.fillRect(bo.x-32,bo.y-62+bob,64,64);
        if(K_ok()) AJ.draw(c,bo.k==="hp"?"hp":"ammo",bo.x,bo.y-2,26,bo.k==="hp"?24:26);
        MW4.draw(c,wi4,bo.x,bo.y-30+bob,ws*wf[2]/Math.max(wf[2],wf[3]),ws*wf[3]/Math.max(wf[2],wf[3])); return; }
      if(K_ok()&&AJ.draw(c,bo.k==="hp"?"hp":"ammo",bo.x,bo.y-2,34,bo.k==="hp"?32:34)) return; c.fillStyle=bo.k==="hp"?"#f8fafc":"#a16207"; c.fillRect(bo.x-12,bo.y-10,24,20); c.strokeStyle="#422006"; c.lineWidth=2; c.strokeRect(bo.x-12,bo.y-10,24,20); c.font="14px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(bo.k==="hp"?"➕":"🔫",bo.x,bo.y+1); });
    nades.forEach(function(gn){ if(K_ok()&&AJ.draw(c,"nade",gn.x,gn.y-2,13,18,1,(t/120)%6.28)) return; c.fillStyle="#365314"; c.beginPath(); c.arc(gn.x,gn.y,6,0,7); c.fill(); });
    bullets.forEach(function(u){ c.strokeStyle=u.col; c.lineWidth=u.boom?5:2.5; c.beginPath(); c.moveTo(u.x,u.y); c.lineTo(u.x-u.vx*.018,u.y-u.vy*.018); c.stroke(); c.globalAlpha=.3; c.lineWidth=u.boom?10:6; c.stroke(); c.globalAlpha=1; });
    flashes=flashes.filter(function(f){ f.t-=dt; if(f.t<=0) return false; c.fillStyle="rgba(253,224,71,.9)"; c.beginPath(); c.arc(f.x,f.y,6+Math.random()*4,0,7); c.fill(); return true; });
    if(me.rage>0){ me.rage-=dt; if(me.alive){ c.save(); c.globalAlpha=.3+.2*Math.sin(t/90); c.strokeStyle="#f43f5e"; c.lineWidth=4; c.beginPath(); c.arc(me.x,me.y-28,34,0,7); c.stroke(); c.restore(); } }
    ppl.forEach(function(p){ if(!p.alive) return; var x=p.x, y=p.y, f=p.face, blink=p.inv>0&&Math.floor(t/80)%2; if(blink) return;
      c.fillStyle="rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(x,y,12,3,0,0,7); c.fill();
      if(K_ok()){ var tm=p===me||p.col==="#2563eb"?"b_":"r_", fr=p.jt?"fly":(!p.grnd?"run":(Math.abs(p.vx)>40&&Math.floor(t/130+p.i)%2?"run":"st")), box=AJ.F[tm+fr], hh=58, ww=hh*box[2]/box[3];
        c.save(); c.translate(x,y-hh/2); if(f<0) c.scale(-1,1); var hu=HUE[p.col]; if(tm==="r_"&&hu) c.filter="hue-rotate("+hu+"deg)"; AJ.draw(c,tm+fr,0,0,ww,hh); c.filter="none"; c.restore();
        c.save(); c.translate(x+f*4,y-24); c.rotate(p.aim); if(Math.cos(p.aim)<0) c.scale(1,-1); var gb=AJ.F[GS[p.gun]||"pistol"], gw=p.gun==="snip"?40:p.gun==="rock"?34:p.gun==="pistol"?20:28; AJ.draw(c,GS[p.gun]||"pistol",gw*.45,0,gw,gw*gb[3]/gb[2]); c.restore();
      } else {
      c.fillStyle="#374151"; c.fillRect(x-f*14,y-34,8,16);
      c.strokeStyle="#1f2937"; c.lineWidth=5; c.lineCap="round"; var sw=p.grnd?Math.sin(t/70+p.i)*Math.min(1,Math.abs(p.vx)/120)*6:3; c.beginPath(); c.moveTo(x-3,y-14); c.lineTo(x-4-sw,y); c.moveTo(x+3,y-14); c.lineTo(x+4+sw,y); c.stroke();
      c.fillStyle=p.col; c.fillRect(x-9,y-34,18,22); c.fillStyle="#fcd34d"; c.beginPath(); c.arc(x,y-42,9,0,7); c.fill(); c.fillStyle=p.col; c.beginPath(); c.arc(x,y-44,10,Math.PI,0); c.fill(); c.fillRect(x-10,y-45,20,4);
      c.fillStyle="#111"; c.fillRect(x+f*2,y-43,3,3);
      c.save(); c.translate(x,y-24); c.rotate(p.aim); c.fillStyle="#111827"; c.fillRect(4,-3,p.gun==="snip"?30:p.gun==="rock"?26:20,6); c.fillStyle=GUNS[p.gun].col; c.fillRect(8,-2,6,4); c.restore(); }
      c.fillStyle="rgba(0,0,0,.35)"; c.fillRect(x-16,y-62,32,5); c.fillStyle=p.hp>50?"#22c55e":p.hp>25?"#f59e0b":"#ef4444"; c.fillRect(x-16,y-62,32*Math.max(0,p.hp)/100,5);
      c.font="700 10px system-ui"; c.textAlign="center"; c.fillStyle=p===me?"#1d4ed8":"#334155"; c.fillText(p.name+(p.bot?" "+p.kills:""),x,y-67); });
    dmgT=dmgT.filter(function(o){ o.y-=40*dt; o.a-=dt*1.3; if(o.a<=0) return false; c.globalAlpha=Math.min(1,o.a*1.6); c.font="900 14px system-ui"; c.textAlign="center"; c.lineWidth=3; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(o.t,o.x,o.y); c.fillStyle=o.c; c.fillText(o.t,o.x,o.y); c.globalAlpha=1; return true; });
    for(var pi=parts.length-1;pi>=0;pi--){ var pa=parts[pi]; pa.l-=dt; if(pa.l<=0){ parts.splice(pi,1); continue; } pa.x+=pa.vx*dt; pa.y+=pa.vy*dt; pa.vy+=400*dt; c.globalAlpha=Math.min(1,pa.l*3); c.fillStyle=pa.c; c.fillRect(pa.x,pa.y,3,3); } c.globalAlpha=1;
    c.restore();
    /* UI: joystick + grenade (fixed jagah) */
    function stick(s,lab){ var x=s.id!==null?s.ox:s.cx, y=s.id!==null?s.oy:s.cy; c.fillStyle="rgba(15,23,42,.28)"; c.beginPath(); c.arc(x,y,s.r,0,7); c.fill(); c.strokeStyle="rgba(255,255,255,.6)"; c.lineWidth=3; c.stroke();
      c.fillStyle="rgba(255,255,255,.85)"; c.beginPath(); c.arc(x+s.dx*s.r*.7,y+s.dy*s.r*.7,s.r*.42,0,7); c.fill(); c.fillStyle="#0f172a"; c.font="800 11px system-ui"; c.textAlign="center"; c.fillText(lab,x+s.dx*s.r*.7,y+s.dy*s.r*.7+4); }
    stick(stL,L("CHALO","MOVE")); stick(stR,L("GOLI","FIRE"));
    var bn=BTN.nade; c.fillStyle=me.nade>0?"rgba(101,163,13,.9)":"rgba(100,116,139,.6)"; c.beginPath(); c.arc(bn.x,bn.y,bn.r,0,7); c.fill(); c.strokeStyle="#fff"; c.lineWidth=3; c.stroke(); c.font="18px system-ui"; c.fillText("💣",bn.x,bn.y+6); c.font="800 11px system-ui"; c.fillStyle="#fff"; c.fillText(String(me.nade),bn.x+bn.r*.7,bn.y-bn.r*.6);
    c.fillStyle="rgba(15,23,42,.35)"; c.fillRect(stL.cx-stL.r,stL.cy-stL.r-22,stL.r*2,7); c.fillStyle="#f59e0b"; c.fillRect(stL.cx-stL.r,stL.cy-stL.r-22,stL.r*2*me.fuel,7);
    c.textAlign="left"; c.font="700 12px system-ui"; feed.forEach(function(f,i){ var a=1-Math.min(1,(performance.now()-f.t)/5000); if(a<=0) return; c.globalAlpha=a; c.fillStyle="rgba(15,23,42,.55)"; c.fillRect(8,70+i*20,c.measureText(f.s).width+12,18); c.fillStyle="#fff"; c.fillText(f.s,14,83+i*20); }); c.globalAlpha=1;
    if(!me.alive&&!done){ c.fillStyle="rgba(0,0,0,.4)"; c.fillRect(0,H*.4,W,44); c.fillStyle="#fff"; c.textAlign="center"; c.font="800 16px system-ui"; c.fillText(L("💀 Wapas aa rahe ho…","💀 Respawning…"),W/2,H*.4+28); }
  });
  return {hint:function(){ A.toast(L("💡 Baayan joystick upar = jetpack. Bandook ka dabba uthao, upar se goli chalao","💡 Left stick up = jetpack. Grab gun crates, shoot from above")); },wrap:api.w,
    off:function(){ window.removeEventListener("pointerup",pu); window.removeEventListener("pointercancel",pu); window.removeEventListener("keydown",kd); window.removeEventListener("keyup",kd); }};
}
var GAME=null;
A.games.mj={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"mj",key:"asb_mj",n:"Mini Jung",cls:"mjw",e:"🪂",color:"#16a34a",logo:"/brand/mj_logo.webp",bg:"/brand/mj_bg.webp",start:start,land:1,
    news:function(lv){ return lv===3?K.L("Ab 3 dushman — sab ek doosre se bhi ladte hain!","3 enemies now — everyone fights everyone!"):lv===6?K.L("Dushman ab zyada sahi nishana lagate hain!","Enemies aim much better now!"):""; },
    tag:"🪂 "+K.L("Jetpack · do joystick · 💣","Jetpack · dual stick · 💣"),
    how:[K.L("Baayan joystick = chalo, upar kheencho = jetpack se udo (peeli patti = fuel).","Left stick = move, push up = fly with the jetpack (yellow bar = fuel)."),
       K.L("💊 Dawai +60 ❤️ · 🚀 Rocket · 3 kill bina mare = 🔥 spree, 5 = 😡 10 sec double vaar.","💊 Medkit +60 ❤️ · 🚀 Rocket · 3 kills without dying = 🔥 spree, 5 = 😡 10s double damage."),
       K.L("Daayan joystick = nishana + goli. 💣 button = grenade.","Right stick = aim + fire. 💣 button = grenade."),
       K.L("🔫 dabba = nayi bandook (SMG, Shotgun, Sniper, Rocket), ➕ = jaan.","🔫 crate = new gun (SMG, Shotgun, Sniper, Rocket), ➕ = health."),
       K.L("Sab ek doosre se ladte hain. Pehle 🎯 kill tak pahuncho = jeet!","Everyone fights everyone. Reach the 🎯 kills first to win!")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
