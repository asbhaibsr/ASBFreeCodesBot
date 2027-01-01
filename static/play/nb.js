/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🛸 Neon Toofan (v74) — Asad ki bheji screenshot jaisa: upar se number wale neon dabbe saanp ki tarah utarte hain,
   jahaz apne aap goli chalata hai, ungli se idhar-udhar. Har goli = number 1 kam, 0 = dhamaka.
   ✈️+ dabba todo = saathi jahaz, 🔫+ dabba = ek aur goli ki line. Aakhir me laal BOSS (bada number).
   Dabba neeche nikal gaya ya boss ki goli lagi = ❤️ kam. Har level zyada dabbe, bade number, tez. Data sirf phone: "asb_nb". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var JET=[[0,-1],[.12,-.55],[.18,-.1],[.95,.35],[.95,.5],[.2,.35],[.15,.7],[.4,.9],[.4,1],[0,.88],[-.4,1],[-.4,.9],[-.15,.7],[-.2,.35],[-.95,.5],[-.95,.35],[-.18,-.1],[-.12,-.55]];
function hpCol(h){ return h>=60?"#ff3df0":h>=30?"#22d3ee":h>=20?"#a855f7":h>=10?"#39ff14":"#f8fafc"; }

function start(api,lv){
  var SND=api.SND, L=api.L, R=api.rng, W=api.W, H=api.H;
  var waves=Math.min(22,4+Math.round(lv*.55)), hpB=3+lv*1.5, spd=Math.min(125,42+lv*2.6), lanes=Math.min(5,3+Math.floor(lv/6));
  var bossHP=Math.round((140+lv*55)*(api.boss?2.4:api.hard?1.5:1));
  var ship={x:W/2,y:H-130,tx:W/2}, hearts=3, streams=1, wing=0, rate=8.5, fireT=0, score=0, done=false, inv=0;
  var bullets=[], blocks=[], sparks=[], orbs=[], stars=[], wv=0, spawnT=.6, boss=null, bossShown=false, t0=performance.now();
  for(var i=0;i<90;i++) stars.push({x:R()*W,y:R()*H,z:.3+R()*.9});
  var NEB=null, nebY=0, rings=[];
  var RAD=Math.max(22,Math.min(34,W/13));
  /* v95 round 3: 💣 Bomb booster (saare dabbe par bada vaar) · 🛡️ Kavach booster (6 sec bina chot) · 💰 L5+ sone ke dabbe (sikke girte hain, jahaz se pakdo) ·
     🔩 L10+ lohe ke dabbe (aadha vaar) · 👹 boss aadhe par gussa (tez, 5 goli) · jahaz jhukta hai, engine ki lau, boss par chamak */
  var BO=api.bo({bomb:1,shield:1}), shieldT=0, drops=[], flash=0;
  function hud(){ api.hud([["Level",api.lv],["❤️",hearts],[boss?"👹":"🧱",boss?Math.max(0,Math.ceil(boss.hp)):Math.max(0,waves-wv)],["Score",score]]);
    api.boosters([{k:"bomb",e:"💣",n:"Bomb",c:BO.bomb,fn:function(){ if(done||BO.bomb<=0) return; BO.bomb--; flash=.6; api.fx.shake(.8); SND.play("bad"); SND.vib(80);
        for(var j=blocks.length-1;j>=0;j--){ var b=blocks[j]; b.hp-=Math.max(8,hpB*1.6); if(b.hp<=0){ boom(b.x,b.y,"#fde047",14); score+=10; blocks.splice(j,1); } } if(boss){ boss.hp-=boss.max*.12; boss.hit=.2; } hud(); }},
      {k:"shield",e:"🛡️",n:L("Kavach","Shield"),c:BO.shield,on:shieldT>0,fn:function(){ if(done||BO.shield<=0||shieldT>0) return; BO.shield--; shieldT=6; SND.play("star"); hud(); }}]); }
  function spawnChain(){
    var ln=Math.floor(R()*lanes), x=(ln+.5)*W/lanes, n=Math.min(16,4+Math.floor(lv/2)+Math.floor(R()*4)), base=Math.max(1,Math.round(hpB*(.6+R()*.5)));
    var pu=n>4&&R()<.55?Math.floor(R()*(n-2))+1:-1, pu2=lv>=6&&n>8&&R()<.35?Math.floor(R()*(n-2))+1:-1, pg=lv>=5&&R()<.4?Math.floor(R()*n):-1, arm=lv>=10&&R()<.35;
    for(var k=0;k<n;k++){ var hp=Math.max(1,Math.round(base*(1+k*.18))), typ=k===pu?(R()<.5?"plane":"gun"):k===pu2?"gun":k===pg?"gold":"";
      if(typ) hp=Math.max(3,Math.round(hpB*.6));
      blocks.push({x:x,x0:x,y:-RAD-k*RAD*2.05,hp:hp,typ:typ,ph:R()*6,sw:lv>=4?(R()<.5?1:-1)*(14+R()*20):0,hit:0,ar:arm&&!typ&&k%2===0?1:0}); }
  }
  function spawnBoss(){ boss={x:W/2,y:-120,hp:bossHP,max:bossHP,vx:70+lv*3,sh:1.4,hit:0}; bossShown=true; SND.play("combo"); api.fx.text(W/2,H*.4,L("👹 BOSS!","👹 BOSS!"),"#ff3b5c",1); api.fx.shake(.5); hud(); }
  function hurt(){ if(inv>0||done||shieldT>0) return; hearts--; inv=1.2; SND.play("bad"); SND.vib(90); api.fx.shake(.6); hud(); if(hearts<=0){ done=true; setTimeout(function(){ api.lose(L("Jahaz toot gaya","Your ship was destroyed")); },500); } }
  function boom(x,y,col,n){ rings.push({x:x,y:y,r:6,l:1,c:col,big:(n||14)>30}); for(var i=0;i<(n||14);i++){ var a=R()*6.28, v=80+R()*260; sparks.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.5+R()*.4,c:col}); } }
  function shoot(){ var gap=12, tot=streams; for(var s=0;s<tot;s++){ var ox=(s-(tot-1)/2)*gap; bullets.push({x:ship.x+ox,y:ship.y-40,vy:-920,d:1}); }
    for(var w=0;w<wing;w++){ var wx=ship.x+(w%2?1:-1)*(46+Math.floor(w/2)*30); bullets.push({x:wx,y:ship.y-10,vy:-880,d:1}); } }
  var drag=null;
  function pd(e){ var p=api.pt(e); drag={x:p[0],sx:ship.tx}; }
  function pm(e){ if(!drag) return; var p=api.pt(e); ship.tx=Math.max(24,Math.min(W-24,drag.sx+(p[0]-drag.x)*1.35)); }
  function pu(){ drag=null; }
  api.cv.addEventListener("pointerdown",pd); api.cv.addEventListener("pointermove",pm); window.addEventListener("pointerup",pu);
  function key(e){ if(e.key==="ArrowLeft") ship.tx=Math.max(24,ship.tx-40); if(e.key==="ArrowRight") ship.tx=Math.min(W-24,ship.tx+40); }
  window.addEventListener("keydown",key);
  function oct(c,x,y,r){ c.beginPath(); for(var i=0;i<8;i++){ var a=i*Math.PI/4+Math.PI/8; c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } c.closePath(); }
  function jet(c,x,y,s,col,wd){ c.beginPath(); JET.forEach(function(p,i){ var px=x+p[0]*s, py=y+p[1]*s; if(i) c.lineTo(px,py); else c.moveTo(px,py); }); c.closePath();
    c.globalCompositeOperation="lighter"; c.strokeStyle=col; c.globalAlpha=.25; c.lineWidth=wd*4; c.stroke(); c.globalAlpha=1; c.lineWidth=wd; c.stroke(); c.globalCompositeOperation="source-over"; }
  hud();
  api.loop(function(dt,t){ var c=api.c; if(api.W!==W||api.H!==H){ var kx=api.W/W; W=api.W; H=api.H; ship.y=H-130; ship.x*=kx; ship.tx*=kx; }
    dt=Math.min(dt,.05); c.fillStyle="#05060e"; c.fillRect(0,0,W,H);
    /* v104 (Play Store ke space shooter jaisa): gehra aasmaan + rangeen nebula (ek baar bana, dheere khiskta) + door ka grah + 3 parat taare (tez wale lakeer) */
    if(!NEB||NEB.width!==Math.round(W)){ NEB=document.createElement("canvas"); NEB.width=Math.round(W); NEB.height=Math.round(H*1.6); var nx=NEB.getContext("2d"), rr=api.rng;
      nx.fillStyle="#080a24"; nx.fillRect(0,0,NEB.width,NEB.height);
      var NC=[[124,58,237],[236,72,153],[34,211,238],[59,130,246],[16,185,129]];
      for(var ni=0;ni<14;ni++){ var cl=NC[ni%NC.length], cx=Math.random()*NEB.width, cy=Math.random()*NEB.height, rad=W*(.25+Math.random()*.45), rg=nx.createRadialGradient(cx,cy,0,cx,cy,rad);
        rg.addColorStop(0,"rgba("+cl+",.20)"); rg.addColorStop(.5,"rgba("+cl+",.07)"); rg.addColorStop(1,"rgba("+cl+",0)"); nx.fillStyle=rg;
        [-NEB.height,0,NEB.height].forEach(function(oy){ nx.save(); nx.translate(0,oy); nx.fillRect(cx-rad,cy-rad,rad*2,rad*2); nx.restore(); }); }
      for(var nj=0;nj<160;nj++){ nx.fillStyle="rgba(255,255,255,"+(.15+Math.random()*.5)+")"; var ss=Math.random()<.9?1:2; nx.fillRect(Math.random()*NEB.width,Math.random()*NEB.height,ss,ss); }
      var px=NEB.width*.78, py=NEB.height*.3, pr=W*.16, pg2=nx.createRadialGradient(px-pr*.4,py-pr*.4,pr*.1,px,py,pr); pg2.addColorStop(0,"#a78bfa"); pg2.addColorStop(.6,"#4c1d95"); pg2.addColorStop(1,"#1e1b4b");
      nx.fillStyle=pg2; nx.beginPath(); nx.arc(px,py,pr,0,7); nx.fill(); nx.strokeStyle="rgba(196,181,253,.45)"; nx.lineWidth=3; nx.beginPath(); nx.ellipse(px,py,pr*1.7,pr*.32,-.35,0,7); nx.stroke(); }
    nebY=(nebY+dt*14)%NEB.height; c.drawImage(NEB,0,nebY-NEB.height); c.drawImage(NEB,0,nebY);
    c.globalCompositeOperation="lighter";
    stars.forEach(function(s){ var sp=40+s.z*s.z*260; s.y+=dt*sp; if(s.y>H){ s.y=-6; s.x=R()*W; } var al=.25+s.z*.55;
      if(s.z>1.12){ c.strokeStyle="rgba(186,230,253,"+al+")"; c.lineWidth=1.4; c.beginPath(); c.moveTo(s.x,s.y); c.lineTo(s.x,s.y-sp*.06); c.stroke(); }
      else { c.fillStyle="rgba(255,255,255,"+al*(.7+.3*Math.sin(t/300+s.x))+")"; c.fillRect(s.x,s.y,s.z*2,s.z*2); } });
    c.globalCompositeOperation="source-over";
    if(!done){
      if(inv>0) inv-=dt; if(shieldT>0){ shieldT=Math.max(0,shieldT-dt); if(!shieldT) hud(); } if(flash>0) flash-=dt;
      for(var dI=drops.length-1;dI>=0;dI--){ var dp=drops[dI]; dp.vy+=260*dt; dp.x+=dp.vx*dt; dp.y+=dp.vy*dt; if(Math.abs(dp.x-ship.x)<34&&Math.abs(dp.y-ship.y)<34){ drops.splice(dI,1); score+=25; SND.play("coin"); api.fx.text(ship.x,ship.y-50,"🪙 +25","#fde047"); continue; } if(dp.y>H+20) drops.splice(dI,1); }
      if(Math.random()<.7) sparks.push({x:ship.x+(Math.random()-.5)*8,y:ship.y+40,vx:(Math.random()-.5)*30,vy:160+Math.random()*80,l:.25+Math.random()*.2,c:Math.random()<.5?"#22d3ee":"#39ff14"});
      ship.x+=(ship.tx-ship.x)*Math.min(1,dt*14);
      fireT-=dt; if(fireT<=0){ fireT=1/rate; shoot(); if(Math.random()<.35) SND.play("tick"); }
      if(!boss){ spawnT-=dt; var alive=blocks.length; if(spawnT<=0&&wv<waves&&alive<36){ spawnChain(); wv++; spawnT=Math.max(1.1,3.2-lv*.06)+R()*1.2; hud(); }
        if(wv>=waves&&!blocks.length&&!bossShown) spawnBoss(); }
      else { if(boss.y<110) boss.y+=dt*90; boss.x+=boss.vx*dt; if(boss.x<70||boss.x>W-70) boss.vx*=-1; boss.x=Math.max(70,Math.min(W-70,boss.x));
        if(!boss.rage&&boss.hp<boss.max/2){ boss.rage=1; boss.vx*=1.4; flash=.5; api.fx.text(W/2,H*.35,L("👹 Boss ko gussa aa gaya!","👹 The boss is angry!"),"#ff3b5c",1); SND.play("bad"); api.fx.shake(.6); }
        boss.sh-=dt; if(boss.sh<=0){ boss.sh=Math.max(.55,1.6-lv*.03)*(boss.rage?.8:1); var a=Math.atan2(ship.y-boss.y,ship.x-boss.x), n3=boss.rage?5:lv>=8?3:1; for(var q=0;q<n3;q++){ var aa=a+(q-(n3-1)/2)*.22; orbs.push({x:boss.x,y:boss.y+40,vx:Math.cos(aa)*(210+lv*6),vy:Math.sin(aa)*(210+lv*6)}); } }
        if(boss.hit>0) boss.hit-=dt; }
      blocks.forEach(function(b){ b.y+=spd*dt; b.ph+=dt*2; if(b.sw) b.x=b.x0+Math.sin(b.ph)*b.sw; if(b.hit>0) b.hit-=dt; });
      for(var bi=blocks.length-1;bi>=0;bi--){ var b=blocks[bi];
        if(b.y>H-40){ blocks.splice(bi,1); hurt(); continue; }
        if(Math.abs(b.x-ship.x)<RAD+22&&Math.abs(b.y-ship.y)<RAD+26){ blocks.splice(bi,1); boom(b.x,b.y,"#ff3b5c",18); hurt(); } }
      for(var k=bullets.length-1;k>=0;k--){ var u=bullets[k]; u.y+=u.vy*dt; if(u.y<-20){ bullets.splice(k,1); continue; }
        var hitAny=false;
        for(var j=0;j<blocks.length;j++){ var bb=blocks[j]; if(Math.abs(u.x-bb.x)<RAD*.95&&Math.abs(u.y-bb.y)<RAD*.95){ bb.hp-=u.d*(bb.ar?.5:1); bb.hit=.06; hitAny=true; score+=1;
            if(bb.hp<=0){ boom(bb.x,bb.y,bb.typ?"#fde047":hpCol(bb.hp+u.d),16); SND.play("pop"); score+=10;
              if(bb.typ==="plane"&&wing<4){ wing++; SND.play("coin"); api.fx.text(bb.x,bb.y,"✈️ +1","#fde047"); }
              else if(bb.typ==="gun"&&streams<5){ streams++; SND.play("coin"); api.fx.text(bb.x,bb.y,"🔫 +1","#fde047"); }
              else if(bb.typ==="gold"){ for(var dq=0;dq<3;dq++) drops.push({x:bb.x,y:bb.y,vx:(Math.random()-.5)*120,vy:-120-Math.random()*80}); SND.play("coin"); api.fx.text(bb.x,bb.y,"💰","#fde047"); }
              else if(bb.typ){ rate=Math.min(14,rate+1); SND.play("coin"); api.fx.text(bb.x,bb.y,"⚡ tez","#fde047"); }
              blocks.splice(j,1); } break; } }
        if(!hitAny&&boss&&Math.abs(u.x-boss.x)<62&&Math.abs(u.y-boss.y)<56){ boss.hp-=u.d; boss.hit=.05; hitAny=true; score+=2;
          if(boss.hp<=0&&!done){ done=true; boom(boss.x,boss.y,"#ff3b5c",60); boom(boss.x,boss.y,"#fde047",40); api.fx.shake(1); SND.play("win");
            var st=hearts>=3?3:hearts===2?2:1; setTimeout(function(){ api.win(st,score+hearts*200); },900); } }
        if(hitAny) bullets.splice(k,1); }
      for(var o=orbs.length-1;o>=0;o--){ var ob=orbs[o]; ob.x+=ob.vx*dt; ob.y+=ob.vy*dt; if(ob.y>H+20||ob.x<-20||ob.x>W+20){ orbs.splice(o,1); continue; }
        if(Math.abs(ob.x-ship.x)<20&&Math.abs(ob.y-ship.y)<26){ orbs.splice(o,1); hurt(); } }
      if(boss&&Math.floor(t/250)!==Math.floor((t-dt*1000)/250)) hud();
    }
    /* goliyan: chamakti lau + safed beech (v104) */ c.globalCompositeOperation="lighter"; c.lineCap="round"; c.strokeStyle="#39ff14"; c.beginPath(); bullets.forEach(function(u){ c.moveTo(u.x,u.y); c.lineTo(u.x,u.y+18); });
    c.globalAlpha=.22; c.lineWidth=11; c.stroke(); c.globalAlpha=.7; c.lineWidth=5; c.stroke(); c.globalAlpha=1; c.strokeStyle="#eaffea"; c.lineWidth=2; c.stroke(); c.lineCap="butt"; c.globalCompositeOperation="source-over";
    /* dhamake ki lehar */ c.globalCompositeOperation="lighter"; rings=rings.filter(function(rg){ rg.l-=dt*(rg.big?1.1:2.6); if(rg.l<=0) return false; rg.r+=dt*(rg.big?420:260);
      c.strokeStyle=rg.c; c.globalAlpha=rg.l*.8; c.lineWidth=2+rg.l*5; c.beginPath(); c.arc(rg.x,rg.y,rg.r,0,7); c.stroke();
      if(rg.l>.75){ var fg3=c.createRadialGradient(rg.x,rg.y,0,rg.x,rg.y,rg.r*1.2); fg3.addColorStop(0,"rgba(255,255,255,.9)"); fg3.addColorStop(1,"rgba(255,255,255,0)"); c.globalAlpha=(rg.l-.75)*3; c.fillStyle=fg3; c.beginPath(); c.arc(rg.x,rg.y,rg.r*1.2,0,7); c.fill(); }
      return true; }); c.globalAlpha=1; c.globalCompositeOperation="source-over";
    /* dabbe */ c.textAlign="center"; c.textBaseline="middle";
    blocks.forEach(function(b){ var col=b.typ?"#fff7d6":hpCol(b.hp), r=RAD*(b.hit>0?1.06:1);
      oct(c,b.x,b.y,r); var bg5=c.createRadialGradient(b.x,b.y-r*.3,r*.1,b.x,b.y,r); bg5.addColorStop(0,b.hit>0?"rgba(255,255,255,.75)":"rgba(255,255,255,.10)"); bg5.addColorStop(.55,"rgba(0,0,0,.55)"); bg5.addColorStop(1,"rgba(0,0,0,.78)"); c.fillStyle=bg5; c.fill();
      c.save(); c.globalCompositeOperation="lighter"; c.globalAlpha=.16; c.fillStyle=col; c.fill(); c.restore(); c.globalCompositeOperation="lighter"; c.strokeStyle=col; c.globalAlpha=.28; c.lineWidth=11; c.stroke(); c.globalAlpha=1; c.lineWidth=3.2; c.stroke(); c.globalCompositeOperation="source-over";
      if(b.ar){ oct(c,b.x,b.y,r*.8); c.strokeStyle="#cbd5e1"; c.lineWidth=2.5; c.stroke(); }
      if(b.typ==="gold"){ oct(c,b.x,b.y,r*.92); c.fillStyle="rgba(250,204,21,.35)"; c.fill(); }
      c.fillStyle="#fff"; c.font="900 "+Math.round(RAD*(b.typ?.62:.66))+"px system-ui"; c.fillText(b.typ==="plane"?"✈️+":b.typ==="gun"?"🔫+":b.typ==="gold"?"💰"+Math.ceil(b.hp):String(Math.ceil(b.hp)),b.x,b.y+1); });
    drops.forEach(function(dp){ c.save(); c.globalCompositeOperation="lighter"; c.fillStyle="rgba(250,204,21,.35)"; c.beginPath(); c.arc(dp.x,dp.y,13,0,7); c.fill(); c.restore(); c.font="18px serif"; c.fillText("🪙",dp.x,dp.y); });
    /* boss */ if(boss&&boss.hp>0){ var bx=boss.x, by=boss.y, sc=boss.hit>0?1.05:1; c.save(); c.translate(bx,by); c.scale(sc,sc);
      c.beginPath(); c.moveTo(0,-60); c.bezierCurveTo(46,-52,62,10,52,44); c.lineTo(-52,44); c.bezierCurveTo(-62,10,-46,-52,0,-60); c.closePath();
      c.fillStyle=boss.rage?"rgba(200,30,0,.7)":"rgba(140,0,20,.6)"; c.fill(); c.globalCompositeOperation="lighter"; c.strokeStyle=boss.rage?"#f97316":"#ff3b5c"; c.globalAlpha=.3; c.lineWidth=14; c.stroke(); c.globalAlpha=1; c.lineWidth=3.5; c.stroke();
      for(var rI=1;rI<4;rI++){ c.globalAlpha=.5; c.lineWidth=2; c.beginPath(); c.ellipse(0,0,46-rI*9,36-rI*7,0,0,7); c.stroke(); }
      c.globalAlpha=1; c.fillStyle="#fde047"; c.beginPath(); c.arc(-20,30,6,0,7); c.arc(20,30,6,0,7); c.fill(); c.globalCompositeOperation="source-over";
      c.fillStyle="#fff"; c.font="900 22px system-ui"; c.fillText(String(Math.ceil(boss.hp)),0,-4); c.restore();
      c.fillStyle="rgba(255,255,255,.15)"; c.fillRect(W*.15,72,W*.7,7); c.fillStyle="#ff3b5c"; c.fillRect(W*.15,72,W*.7*Math.max(0,boss.hp/boss.max),7); }
    c.globalCompositeOperation="lighter"; orbs.forEach(function(ob){ c.fillStyle="rgba(255,59,92,.3)"; c.beginPath(); c.arc(ob.x,ob.y,14,0,7); c.fill(); c.fillStyle="#ff3b5c"; c.beginPath(); c.arc(ob.x,ob.y,7,0,7); c.fill(); c.fillStyle="#fff"; c.beginPath(); c.arc(ob.x,ob.y,3,0,7); c.fill(); }); c.globalCompositeOperation="source-over";
    /* jahaz */ if(!(done&&hearts<=0)){ var blink=inv>0&&Math.floor(t/90)%2; if(!blink){ var tilt=Math.max(-.35,Math.min(.35,(ship.tx-ship.x)*.01)); c.save(); c.translate(ship.x,ship.y); c.rotate(tilt);
        /* v104: engine ki do lau (dhadakti), dhaatu ka jism, sheeshe ka cockpit, pankh par batti */
        c.globalCompositeOperation="lighter"; [-9,9].forEach(function(ex){ var fl=26+Math.sin(t/40+ex)*7+Math.random()*6, eg=c.createLinearGradient(0,30,0,30+fl); eg.addColorStop(0,"rgba(255,255,255,.95)"); eg.addColorStop(.25,"rgba(56,189,248,.9)"); eg.addColorStop(1,"rgba(57,255,20,0)");
          c.fillStyle=eg; c.beginPath(); c.moveTo(ex-6,30); c.quadraticCurveTo(ex,30+fl*1.25,ex+6,30); c.closePath(); c.fill(); }); c.globalCompositeOperation="source-over";
        c.beginPath(); JET.forEach(function(pp,ii){ if(ii) c.lineTo(pp[0]*34,pp[1]*34); else c.moveTo(pp[0]*34,pp[1]*34); }); c.closePath();
        var mg=c.createLinearGradient(-30,0,30,0); mg.addColorStop(0,"#334155"); mg.addColorStop(.35,"#cbd5e1"); mg.addColorStop(.5,"#f8fafc"); mg.addColorStop(.65,"#94a3b8"); mg.addColorStop(1,"#1e293b"); c.fillStyle=mg; c.fill();
        c.fillStyle="rgba(34,211,238,.35)"; c.beginPath(); c.moveTo(-30,14); c.lineTo(-12,4); c.lineTo(-10,10); c.closePath(); c.moveTo(30,14); c.lineTo(12,4); c.lineTo(10,10); c.closePath(); c.fill();
        var cg=c.createLinearGradient(0,-22,0,0); cg.addColorStop(0,"#e0f2fe"); cg.addColorStop(1,"#0369a1"); c.fillStyle=cg; c.beginPath(); c.ellipse(0,-10,4.5,11,0,0,7); c.fill();
        jet(c,0,0,34,"#a5f3fc",2.2);
        c.globalCompositeOperation="lighter"; var bl=Math.floor(t/350)%2; c.fillStyle=bl?"#f87171":"#4ade80"; c.globalAlpha=.9; c.beginPath(); c.arc(-31,13,2.6,0,7); c.fill(); c.fillStyle=bl?"#4ade80":"#f87171"; c.beginPath(); c.arc(31,13,2.6,0,7); c.fill(); c.globalAlpha=1; c.globalCompositeOperation="source-over";
        c.restore();
        if(shieldT>0){ c.save(); c.globalCompositeOperation="lighter"; c.strokeStyle="rgba(125,211,252,"+(.45+.3*Math.sin(t/90))+")"; c.lineWidth=4; c.beginPath(); c.arc(ship.x,ship.y,52,0,7); c.stroke(); c.restore(); }
        for(var w=0;w<wing;w++){ var wx=ship.x+(w%2?1:-1)*(46+Math.floor(w/2)*30); jet(c,wx,ship.y+16,17,"#fde047",1.6); }
        c.globalCompositeOperation="lighter"; c.fillStyle="rgba(57,255,20,"+(.35+.25*Math.sin(t/60))+")"; c.beginPath(); c.arc(ship.x,ship.y+38,6+Math.sin(t/50)*2,0,7); c.fill(); c.globalCompositeOperation="source-over"; } }
    /* chingari */ c.globalCompositeOperation="lighter"; for(var s=sparks.length-1;s>=0;s--){ var sp=sparks[s]; sp.l-=dt; if(sp.l<=0){ sparks.splice(s,1); continue; } sp.x+=sp.vx*dt; sp.y+=sp.vy*dt; sp.vx*=.96; sp.vy*=.96; c.globalAlpha=Math.min(1,sp.l*2); c.strokeStyle=sp.c; c.lineWidth=2.2; c.beginPath(); c.moveTo(sp.x,sp.y); c.lineTo(sp.x-sp.vx*.03,sp.y-sp.vy*.03); c.stroke(); }
    c.globalAlpha=1; c.globalCompositeOperation="source-over";
    if(flash>0){ c.fillStyle="rgba(255,255,255,"+Math.min(.5,flash)+")"; c.fillRect(0,0,W,H); }
  });
  return {hint:function(){ A.toast(L("💡 ✈️+ aur 🔫+ wale dabbe pehle todo — firepower badhti hai","💡 Break ✈️+ and 🔫+ blocks first — more firepower")); },wrap:api.w,
    off:function(){ window.removeEventListener("pointerup",pu); window.removeEventListener("keydown",key); }};
}
var GAME=null;
A.games.nb={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"nb",key:"asb_nb",n:"Neon Toofan",cls:"nbw",e:"🛸",color:"#22d3ee",logo:"/brand/nb_logo_v2.webp",bg:"/brand/nb_bg_v2.webp",start:start,
    news:function(lv){ return lv===4?K.L("Ab dabbe idhar-udhar lehrate hain!","Blocks now sway side to side!"):lv===8?K.L("Boss ab 3 goli ek saath chalata hai!","Boss now fires 3 shots at once!"):""; },
    tag:"🛸 "+K.L("Ungli se jahaz chalao · goli apne aap","Drag to move · auto fire"),
    how:[K.L("Ungli screen par rakh ke idhar-udhar karo — jahaz apne aap goli chalata hai.","Drag anywhere to move — your ship fires by itself."),
       K.L("Har goli = dabbe ka number 1 kam. 0 hote hi dhamaka.","Each hit lowers the number by 1. At 0 it explodes."),
       K.L("✈️+ = saathi jahaz, 🔫+ = ek aur goli ki line.","✈️+ = wingman, 🔫+ = extra bullet line."),
       K.L("💣 Bomb sab par vaar · 🛡️ Kavach 6 sec · 💰 sone ka dabba sikke girata hai · 🔩 lohe ke dabbe par aadha vaar.","💣 Bomb hits everything · 🛡️ Shield 6s · 💰 gold blocks drop coins · 🔩 steel blocks take half damage."),
       K.L("Dabba neeche nikla ya boss ki goli lagi = ❤️ kam. Boss hara do = level paar!","A block slipping past or a boss shot = lose a ❤️. Beat the boss to win!")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
