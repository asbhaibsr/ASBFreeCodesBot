/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🪖 Fauj Control (v74 — Asad: "Mob Control jaisa banao", 5 screenshot dekh kar; purana "Fauj Badhao" git history me).
   Neeche apni TOP: ungli rakho = neeli fauj nikalti hai, idhar-udhar = top chalti hai. Fauj +N / ×N darwazon se guzre to badhti hai.
   Upar laal fauj ka QILA — laal sipahi neeche aate hain, neela-laal takrayein to dono khatam. Qila ka number 0 = jeet.
   Laal sipahi apni lakeer tak pahunche = ❤️ kam. Fauj chalane se ⭐ bharta hai — ⭐ CHAMPION button = bada neela pehalwan.
   Har level: kam multiplier, zyada laal fauj, hilte darwaze (L3+), number wale deewar (L4+), 👑 BOSS level par peela dev.
   Net search: Mob Control = cannon se fauj, multiplier gates, moving gates, enemy base, champions, boss levels. Data sirf phone: "asb_fj". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var TH=[{n:"grass",side:"#4caf50",side2:"#2e7d32",road:"#8e9aa8",deco:"#1b5e20"},{n:"desert",side:"#e8b36a",side2:"#c98a3e",road:"#b9a48a",deco:"#2e7d32"},
        {n:"snow",side:"#eef4fb",side2:"#c7d6e6",road:"#9aa6b4",deco:"#2f6b3a"},{n:"beach",side:"#f3d9a4",side2:"#3ec7e6",road:"#7d8894",deco:"#2e9d4f"}];

function start(api,lv){
  var SND=api.SND, L=api.L, R=api.rng, W=api.W, H=api.H, th=TH[(api.lv-1)%TH.length];
  var RW, RX, topY, botY, cannon={x:0,tx:0}, firing=false, fireT=0, rate=Math.max(6,9-lv*.04);
  var mobs=[], reds=[], gates=[], walls=[], fx=[], done=false, base=10, charge=0, champs=[], boss=null;
  var eHP=Math.round((90+lv*38)*(api.boss?1.35:api.hard?1.2:1)), eMax=eHP, redT=1.4, redRate=Math.max(.32,1.25-lv*.035), redBurst=Math.min(9,2+Math.floor(lv/3));
  function layout(){ W=api.W; H=api.H; RW=Math.min(W*.86,420); RX=(W-RW)/2; topY=H*.13; botY=H-110; }
  layout(); cannon.x=cannon.tx=W/2;
  /* darwaze: level jitna bada, utne kam aur chhote multiplier */
  var gid=0;
  function mkGate(y,x,w,kind,v,mv){ gates.push({id:++gid,y:y,x:x,w:w,x0:x,kind:kind,v:v,mv:mv||0,ph:R()*6}); }
  (function build(){
    var rows=Math.min(5,2+Math.floor(lv/3)), span=(botY-140)-(topY+120), rowY=[];
    for(var r=0;r<rows;r++){ var y=botY-160-r*span/rows, k=R(); rowY.push(y);
      var mul=k<Math.max(.25,.6-lv*.02), v=mul?(lv<4?2+Math.floor(R()*3):2+Math.floor(R()*2)):(lv<4?5+Math.floor(R()*10):1+Math.floor(R()*6));
      var w=RW*(lv<5?.42:.34)*(mul?.9:1), x=RX+R()*(RW-w), mv=lv>=3&&R()<Math.min(.7,.25+lv*.04)?(30+R()*50):0;
      mkGate(y,x,w,mul?"x":"+",v,mv);
      if(lv>=6&&R()<.5&&!mv){ var w2=RW*.26, x2=x>RX+RW/2?RX+8:RX+RW-w2-8; if(x2+w2<x||x2>x+w) mkGate(y,x2,w2,"+",1+Math.floor(R()*4),0); } }
    if(lv>=4){ var nw=Math.min(3,1+Math.floor((lv-4)/4)); for(var i=0;i<nw;i++){ var ri=Math.min(rowY.length-1,1+Math.floor(R()*(rowY.length-1))), wy=(rowY[ri]+(rowY[ri-1]!=null?rowY[ri-1]:rowY[ri]+span/rows))/2-17, ww=RW*.24, wx=R()<.5?RX+6:RX+RW-ww-6; walls.push({x:wx,y:wy,w:ww,h:34,hp:Math.round(20+lv*6),max:0}); walls[walls.length-1].max=walls[walls.length-1].hp; } }
    if(api.boss) boss={x:W/2,y:topY+70,hp:Math.round(120+lv*14),max:0,vy:14+lv*.5,hit:0};
    if(boss) boss.max=boss.hp;
  })();
  var CH=null;
  function chBtn(){ if(CH) return; CH=document.createElement("button"); CH.type="button"; CH.className="fjch74";
    CH.style.cssText="position:absolute;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:6;width:74px;height:74px;border-radius:50%;border:4px solid #7c2d12;background:linear-gradient(180deg,#fde047,#f59e0b);color:#3b1600;font:900 12px system-ui;box-shadow:0 5px 0 #7c2d12;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;opacity:.45";
    CH.innerHTML='<b style="font-size:24px;line-height:1">⭐</b><span>'+L("CHAMPION","CHAMPION")+'</span>';
    CH.addEventListener("pointerdown",function(e){ e.preventDefault(); e.stopPropagation(); if(charge<1||done) return; charge=0; champs.push({x:cannon.x,y:botY-30,hp:28+lv,big:1}); SND.play("combo"); api.fx.shake(.4); api.fx.text(cannon.x,botY-80,L("💪 CHAMPION!","💪 CHAMPION!"),"#fde047",1); upd(); });
    api.w.appendChild(CH); }
  function upd(){ if(CH){ CH.style.opacity=charge>=1?"1":".45"; CH.style.transform=charge>=1?"scale(1.08)":""; } }
  chBtn();
  function hud(){ api.hud([["Level",api.lv],["🏰",Math.max(0,Math.ceil(eHP))],["❤️",base],["⭐",Math.floor(charge*100)+"%"]]); api.boosters([]); }
  /* control: ungli rakho = fire, ghumao = top chale */
  var drag=null;
  function pd(e){ if(done) return; var p=api.pt(e); if(p[1]<topY) return; drag={x:p[0],sx:cannon.tx}; firing=true; }
  function pm(e){ if(!drag) return; var p=api.pt(e); cannon.tx=Math.max(RX+18,Math.min(RX+RW-18,drag.sx+(p[0]-drag.x)*1.2)); }
  function pu(){ drag=null; firing=false; }
  api.cv.addEventListener("pointerdown",pd); api.cv.addEventListener("pointermove",pm); window.addEventListener("pointerup",pu); window.addEventListener("pointercancel",pu);
  function key(e){ if(e.key==="ArrowLeft") cannon.tx=Math.max(RX+18,cannon.tx-30); if(e.key==="ArrowRight") cannon.tx=Math.min(RX+RW-18,cannon.tx+30); if(e.key===" ") firing=e.type==="keydown"; }
  window.addEventListener("keydown",key); window.addEventListener("keyup",key);
  function mob(x,y,seen){ if(mobs.length>=420) return; mobs.push({x:x,y:y,vx:(R()-.5)*30,seen:seen||{},ph:R()*6}); }
  function hitPop(x,y,col){ fx.push({x:x,y:y,t:0,col:col}); }
  function finish(win){ if(done) return; done=true; firing=false; if(win){ SND.play("win"); api.fx.shake(.8); var st=base>=8?3:base>=4?2:1; setTimeout(function(){ api.win(st,Math.round(eMax*2+base*60)); },800); }
    else { SND.play("lose"); setTimeout(function(){ api.lose(L("Laal fauj ghus gayi","The red army broke through")); },600); } }
  hud();
  /* chhote sipahi: capsule + aankhein */
  function guy(c,x,y,col,dark,s,ph){ var b=Math.sin(ph)*1.5; c.fillStyle="rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(x,y+s*.9,s*.8,s*.3,0,0,7); c.fill();
    c.fillStyle=dark; c.beginPath(); c.arc(x-s*.35,y+s*.75+b,s*.22,0,7); c.arc(x+s*.35,y+s*.75-b,s*.22,0,7); c.fill();
    c.fillStyle=col; c.beginPath(); c.ellipse(x,y,s*.7,s*.85,0,0,7); c.fill(); c.beginPath(); c.moveTo(x-s*.5,y-s*.55); c.lineTo(x-s*.25,y-s*1.15); c.lineTo(x,y-s*.7); c.lineTo(x+s*.25,y-s*1.15); c.lineTo(x+s*.5,y-s*.55); c.fill();
    c.fillStyle="rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(x-s*.22,y-s*.3,s*.18,s*.28,0,0,7); c.fill();
    c.fillStyle="#fff"; c.beginPath(); c.arc(x-s*.22,y-s*.05,s*.14,0,7); c.arc(x+s*.22,y-s*.05,s*.14,0,7); c.fill(); }
  function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
  function num(c,t,x,y,sz,col){ c.font="900 "+sz+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=Math.max(3,sz*.16); c.strokeStyle="rgba(0,0,0,.65)"; c.strokeText(t,x,y); c.fillStyle=col||"#fff"; c.fillText(t,x,y); }
  api.loop(function(dt,t){ var c=api.c; if(api.W!==W||api.H!==H){ var ox=RX; layout(); var dx=RX-ox; cannon.x+=dx; cannon.tx+=dx; gates.forEach(function(g){ g.x+=dx; g.x0+=dx; }); walls.forEach(function(w){ w.x+=dx; }); }
    dt=Math.min(dt,.05);
    if(!done){
      cannon.x+=(cannon.tx-cannon.x)*Math.min(1,dt*16);
      if(firing){ fireT-=dt; if(fireT<=0){ fireT=1/rate; mob(cannon.x+(R()-.5)*10,botY-34); if(charge<1){ charge=Math.min(1,charge+.012); if(charge>=1){ SND.play("star"); upd(); } } if(R()<.3) SND.play("tick"); } }
      gates.forEach(function(g){ if(g.mv){ g.ph+=dt*1.3; g.x=Math.max(RX,Math.min(RX+RW-g.w,g.x0+Math.sin(g.ph)*g.mv)); } });
      /* laal fauj */
      redT-=dt; if(redT<=0){ redT=redRate*(1+R()*.6); var n=1+Math.floor(R()*redBurst); for(var i=0;i<n;i++) reds.push({x:RX+RW*.2+R()*RW*.6,y:topY+40+R()*10,ph:R()*6}); }
      if(boss){ boss.y+=boss.vy*dt; if(boss.hit>0) boss.hit-=dt; if(boss.y>botY-40){ base=0; hud(); finish(false); } }
      /* neeli fauj chalo */
      var spd=95+Math.min(40,lv*1.5);
      for(var m=mobs.length-1;m>=0;m--){ var o=mobs[m]; o.y-=spd*dt; o.x+=o.vx*dt; o.vx*=.98; o.ph+=dt*12; if(o.x<RX+8){ o.x=RX+8; o.vx=Math.abs(o.vx); } if(o.x>RX+RW-8){ o.x=RX+RW-8; o.vx=-Math.abs(o.vx); }
        for(var gi=0;gi<gates.length;gi++){ var g=gates[gi]; if(o.seen[g.id]) continue; if(o.y<g.y+6&&o.y>g.y-10&&o.x>g.x&&o.x<g.x+g.w){ o.seen[g.id]=1; var extra=g.kind==="x"?g.v-1:g.v;
            for(var e=0;e<extra;e++){ var sc={}; for(var kk in o.seen) sc[kk]=1; mob(o.x+(R()-.5)*26,o.y-6-R()*14,sc); } if(R()<.25) SND.play("pop"); } }
        var gone=false;
        for(var wi=0;wi<walls.length;wi++){ var wl=walls[wi]; if(wl.hp>0&&o.x>wl.x&&o.x<wl.x+wl.w&&o.y<wl.y+wl.h&&o.y>wl.y){ wl.hp--; gone=true; if(wl.hp<=0){ hitPop(wl.x+wl.w/2,wl.y+wl.h/2,"#fde047"); SND.play("thud"); api.fx.shake(.3); } break; } }
        if(!gone&&boss&&boss.hp>0&&Math.abs(o.x-boss.x)<46&&Math.abs(o.y-boss.y)<46){ boss.hp--; boss.hit=.05; gone=true; if(boss.hp<=0){ hitPop(boss.x,boss.y,"#fde047"); SND.play("combo"); api.fx.shake(.7); api.fx.text(boss.x,boss.y,L("Dev gira!","Giant down!"),"#fde047",1); boss=null; } }
        if(!gone&&o.y<topY+30){ eHP--; gone=true; if(Math.random()<.2) hitPop(o.x,topY+30,"#60a5fa"); if(eHP<=0){ hud(); finish(true); } }
        if(gone) mobs.splice(m,1); }
      /* laal chale + takkar */
      var rs=60+Math.min(50,lv*2);
      for(var r2=reds.length-1;r2>=0;r2--){ var rd=reds[r2]; rd.y+=rs*dt; rd.ph+=dt*12; var dead=false;
        for(var m2=mobs.length-1;m2>=0;m2--){ var o2=mobs[m2]; if(Math.abs(o2.x-rd.x)<11&&Math.abs(o2.y-rd.y)<13){ mobs.splice(m2,1); dead=true; break; } }
        if(!dead){ for(var cI=0;cI<champs.length;cI++){ var ch=champs[cI]; if(Math.abs(ch.x-rd.x)<26&&Math.abs(ch.y-rd.y)<26){ ch.hp--; dead=true; break; } } }
        if(!dead&&rd.y>botY-14){ dead=true; base--; SND.play("bad"); SND.vib(40); api.fx.shake(.25); hud(); if(base<=0) finish(false); }
        if(dead){ if(R()<.3) hitPop(rd.x,rd.y,"#ef4444"); reds.splice(r2,1); } }
      for(var cJ=champs.length-1;cJ>=0;cJ--){ var cp=champs[cJ]; cp.y-=58*dt; if(cp.hp<=0){ hitPop(cp.x,cp.y,"#60a5fa"); champs.splice(cJ,1); continue; }
        if(boss&&Math.abs(cp.x-boss.x)<60&&Math.abs(cp.y-boss.y)<60){ var dmg=Math.min(cp.hp,boss.hp); boss.hp-=dmg; cp.hp-=dmg; boss.hit=.1; if(boss.hp<=0){ hitPop(boss.x,boss.y,"#fde047"); boss=null; SND.play("combo"); } }
        if(cp.y<topY+30){ eHP-=Math.max(1,cp.hp); champs.splice(cJ,1); hitPop(cp.x,topY+30,"#fde047"); api.fx.shake(.5); if(eHP<=0){ hud(); finish(true); } } }
      if(Math.floor(t/300)!==Math.floor((t-dt*1000)/300)) hud();
    }
    /* ── dikhao ── */
    var g0=c.createLinearGradient(0,0,W,0); g0.addColorStop(0,th.side2); g0.addColorStop(.5,th.side); g0.addColorStop(1,th.side2); c.fillStyle=g0; c.fillRect(0,0,W,H);
    c.fillStyle=th.deco; for(var d=0;d<14;d++){ var dy=(d*97+(d%3)*31)%H, dx2=d%2?RX-26-(d*13)%Math.max(10,RX-30):RX+RW+26+(d*17)%Math.max(10,W-RX-RW-30); c.globalAlpha=.55; c.beginPath(); c.arc(dx2,dy,12+(d%4)*4,0,7); c.fill(); }
    c.globalAlpha=1; c.fillStyle="rgba(0,0,0,.22)"; c.fillRect(RX-8,0,RW+16,H); c.fillStyle=th.road; c.fillRect(RX,0,RW,H);
    c.fillStyle="rgba(255,255,255,.55)"; c.fillRect(RX+RW*.33-2,0,4,H); c.fillRect(RX+RW*.66-2,0,4,H);
    c.fillStyle="#8d5524"; for(var fy=0;fy<H;fy+=26){ c.fillRect(RX-12,fy,6,18); c.fillRect(RX+RW+6,fy,6,18); } c.fillRect(RX-11,0,4,H); c.fillRect(RX+RW+7,0,4,H);
    /* dushman ka qila (laal fauj ka maidan) */
    var qg=c.createLinearGradient(0,0,0,topY+30); qg.addColorStop(0,"#7f1d1d"); qg.addColorStop(1,"#dc2626"); c.fillStyle=qg; rr(c,RX+4,4,RW-8,topY+26,14); c.fill();
    c.fillStyle="rgba(255,255,255,.12)"; for(var qx=RX+16;qx<RX+RW-10;qx+=22) for(var qy=12;qy<topY+20;qy+=20){ c.beginPath(); c.arc(qx+((qy/20)%2)*11,qy,6,0,7); c.fill(); }
    c.fillStyle="#1e3a8a"; rr(c,W/2-RW*.32,topY+10,RW*.64,28,8); c.fill(); c.fillStyle="#fde047"; rr(c,W/2-RW*.32+3,topY+13,(RW*.64-6)*Math.max(0,eHP/eMax),22,6); c.fill();
    num(c,String(Math.max(0,Math.ceil(eHP))),W/2,topY+24,20);
    /* deewar */ walls.forEach(function(wl){ if(wl.hp<=0) return; var g1=c.createLinearGradient(0,wl.y,0,wl.y+wl.h); g1.addColorStop(0,"#fbbf24"); g1.addColorStop(1,"#b45309"); c.fillStyle="rgba(0,0,0,.25)"; rr(c,wl.x+3,wl.y+6,wl.w,wl.h,8); c.fill(); c.fillStyle=g1; rr(c,wl.x,wl.y,wl.w,wl.h,8); c.fill(); num(c,String(wl.hp),wl.x+wl.w/2,wl.y+wl.h/2+1,18); });
    /* darwaze */ gates.forEach(function(g){ var mul=g.kind==="x", c1=mul?"#a855f7":"#3b82f6", c2=mul?"#6b21a8":"#1e40af", hh=30;
      c.fillStyle="rgba(0,0,0,.25)"; rr(c,g.x+3,g.y-hh/2+7,g.w,hh,8); c.fill(); var gg=c.createLinearGradient(0,g.y-hh/2,0,g.y+hh/2); gg.addColorStop(0,c1); gg.addColorStop(1,c2); c.fillStyle=gg; rr(c,g.x,g.y-hh/2,g.w,hh,8); c.fill();
      c.fillStyle="rgba(255,255,255,.28)"; rr(c,g.x+4,g.y-hh/2+3,g.w-8,hh*.36,6); c.fill(); c.fillStyle="#fde047"; c.fillRect(g.x-3,g.y-hh/2-4,7,hh+8); c.fillRect(g.x+g.w-4,g.y-hh/2-4,7,hh+8);
      num(c,(mul?"×":"+")+g.v,g.x+g.w/2,g.y+1,20); });
    /* boss dev */ if(boss){ var bs=boss.hit>0?1.06:1, bx=boss.x, by=boss.y; c.save(); c.translate(bx,by); c.scale(bs,bs);
      c.fillStyle="rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(0,34,46,14,0,0,7); c.fill(); c.fillStyle="#f59e0b"; c.beginPath(); c.ellipse(-36,8,16,22,-.4,0,7); c.ellipse(36,8,16,22,.4,0,7); c.fill();
      var bg2=c.createRadialGradient(-10,-12,4,0,0,46); bg2.addColorStop(0,"#fde68a"); bg2.addColorStop(1,"#f59e0b"); c.fillStyle=bg2; c.beginPath(); c.ellipse(0,0,36,34,0,0,7); c.fill();
      c.fillStyle="#dc2626"; c.fillRect(-46,-2,18,10); c.fillRect(28,-2,18,10); c.beginPath(); c.moveTo(0,-30); c.lineTo(8,-18); c.lineTo(-8,-18); c.fill(); c.fillStyle="#7f1d1d"; c.beginPath(); c.arc(-10,-6,4,0,7); c.arc(10,-6,4,0,7); c.fill(); c.restore();
      c.fillStyle="rgba(0,0,0,.4)"; c.fillRect(bx-40,by-56,80,9); c.fillStyle="#ef4444"; c.fillRect(bx-40,by-56,80*Math.max(0,boss.hp/boss.max),9); num(c,String(boss.hp),bx,by-68,15); }
    /* fauj */ reds.forEach(function(rd){ guy(c,rd.x,rd.y,"#ef4444","#991b1b",9,rd.ph); });
    mobs.forEach(function(o){ guy(c,o.x,o.y,"#3b82f6","#1e3a8a",9,o.ph); });
    champs.forEach(function(cp){ guy(c,cp.x,cp.y,"#60a5fa","#1e3a8a",22,t/90); num(c,String(cp.hp),cp.x,cp.y-34,14,"#fde047"); });
    /* top */ var cx=cannon.x, cy=botY; c.fillStyle="rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(cx,cy+22,34,10,0,0,7); c.fill();
    c.fillStyle="#111827"; [[-22,10],[22,10],[-22,-6],[22,-6]].forEach(function(p){ rr(c,cx+p[0]-7,cy+p[1]-8,14,16,5); c.fill(); });
    var cg=c.createLinearGradient(cx-18,0,cx+18,0); cg.addColorStop(0,"#1d4ed8"); cg.addColorStop(.5,"#60a5fa"); cg.addColorStop(1,"#1d4ed8"); c.fillStyle=cg; rr(c,cx-20,cy-12,40,30,10); c.fill();
    var rec=firing?Math.sin(t/40)*2:0; c.fillStyle=cg; rr(c,cx-11,cy-44+rec,22,40,8); c.fill(); c.fillStyle="#1e3a8a"; rr(c,cx-13,cy-48+rec,26,9,4); c.fill();
    c.fillStyle="rgba(255,255,255,.35)"; c.fillRect(cx-6,cy-40+rec,4,30);
    if(charge>0){ c.strokeStyle="#fde047"; c.lineWidth=4; c.beginPath(); c.arc(cx,cy+2,30,-Math.PI/2,-Math.PI/2+charge*Math.PI*2); c.stroke(); }
    /* lakeer */ c.strokeStyle="rgba(239,68,68,.5)"; c.setLineDash([8,8]); c.lineWidth=2; c.beginPath(); c.moveTo(RX,botY-14); c.lineTo(RX+RW,botY-14); c.stroke(); c.setLineDash([]);
    for(var f2=fx.length-1;f2>=0;f2--){ var p=fx[f2]; p.t+=dt; if(p.t>.35){ fx.splice(f2,1); continue; } c.globalAlpha=1-p.t/.35; c.strokeStyle=p.col; c.lineWidth=3; c.beginPath(); c.arc(p.x,p.y,6+p.t*60,0,7); c.stroke(); } c.globalAlpha=1;
    if(!firing&&!done&&mobs.length===0&&t<9e9){ c.fillStyle="rgba(0,0,0,.45)"; rr(c,W/2-120,botY-120,240,34,17); c.fill(); num(c,L("👆 Ungli rakho = fauj chalao","👆 Hold to fire your army"),W/2,botY-103,14); }
  });
  return {hint:function(){ A.toast(L("💡 ×  wale darwaze me zyada fauj bhejo — fir ⭐ CHAMPION","💡 Send your mob through × gates — then use ⭐ CHAMPION")); },wrap:api.w,
    off:function(){ window.removeEventListener("pointerup",pu); window.removeEventListener("pointercancel",pu); window.removeEventListener("keydown",key); window.removeEventListener("keyup",key); if(CH&&CH.parentNode) CH.parentNode.removeChild(CH); CH=null; }};
}
var GAME=null;
A.games.fj={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"fj",key:"asb_fj",n:"Fauj Control",cls:"fjw",e:"🪖",color:"#2563eb",logo:"/brand/fj_logo.webp",bg:"/brand/fj_bg.webp",start:start,
    news:function(lv){ return lv===3?K.L("Ab darwaze hilte hain — sahi waqt par fauj bhejo!","Gates move now — time your shots!"):lv===4?K.L("Number wali deewar — pehle todo!","Number walls — break them first!"):""; },
    tag:"🪖 "+K.L("Ungli rakho = fauj · ×darwaze = badhao","Hold to fire · × gates multiply"),
    how:[K.L("Ungli screen par rakho — top neeli fauj chalati hai. Idhar-udhar karo = top chale.","Hold your finger down to fire blue mobs. Slide to move the cannon."),
       K.L("+N aur ×N darwazon se guzar kar fauj badhti hai.","Mobs passing +N and ×N gates multiply."),
       K.L("Laal fauj se takkar = dono khatam. Laal tumhari lakeer tak aaye = ❤️ kam.","Blue meets red = both gone. Red reaching your line = lose a ❤️."),
       K.L("⭐ bhar jaye to CHAMPION dabao — bada pehalwan. Qila 0 = jeet!","When ⭐ is full press CHAMPION. Bring the castle to 0 to win!")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
