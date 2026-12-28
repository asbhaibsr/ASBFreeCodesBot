/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🏴‍☠️ Khazana Khojo (v71) — blueprint ka Treasure Hunt. Tapu par khazana chhupa hai. Khaane par tap = khudai (⛏ seemit).
   Khudi jagah batati hai khazana kitna door: 🔥 garam (paas) · 🙂 theek · ❄️ thanda (door) + ginti. 💀 jaal = ek ⛏ gaya, 🪙 sikka, 🗺 naksha = ek line dikhata hai.
   Saare khazane mile = jeet. ⛏ khatam = haar. Data sirf phone: localStorage "asb_kz". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"chest":[0,0,140,128],"chest_open":[142,0,125,140],"scroll":[269,0,140,135],"map":[411,0,140,138],"compass":[553,0,113,140],"glass":[668,0,126,140],"shovel":[796,0,125,140],"xmark":[0,142,140,123],"hole":[142,142,140,99],"foot":[284,142,111,140],"palm":[397,142,127,140],"rock":[526,142,140,117],"bush":[668,142,140,128],"skull":[810,142,120,140],"coin":[0,284,139,140]};
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_kz.webp?v=1",F), SND=api.SND, L=api.L, R=api.rng;
  var C=Math.min(8,5+Math.floor(lv/6)), RW=C+2, NT=Math.min(3,1+Math.floor(lv/7)), cells=[], tre=[], dig=Math.max(6,C+5-Math.floor(lv/4))+NT*2, found=0, done=false, score=0, BO=api.bo({glass:1,boom:1}), fx=[];
  /* v95 round 3: 🧨 Dhamaka (agli khudai 3x3, ek hi ⛏) · 🦜 tota (L5+) teer se khazane ki disha · 🔒 L12+ ek sandook par taala — 🗝 chaabi bhi dhundo ·
     ret udti hai, khule sandook se roshni, tapu ke charon taraf lehrein */
  var boomOn=false, sand=[], hasKey=false, rays=[];
  for(var y=0;y<RW;y++) for(var x=0;x<C;x++) cells.push({x:x,y:y,dug:0,k:"",rock:0,deco:R()<.12?(R()<.5?"palm":"bush"):""});
  function at_(x,y){ return x>=0&&y>=0&&x<C&&y<RW?cells[y*C+x]:null; }
  var nr=Math.min(8,2+Math.floor(lv/3)); for(var i=0;i<nr;i++){ var c=cells[Math.floor(R()*cells.length)]; c.rock=1; c.deco=""; }
  while(tre.length<NT){ var t=cells[Math.floor(R()*cells.length)]; if(t.rock||t.k) continue; t.k="chest"; t.deco=""; tre.push(t); }
  var ns=Math.min(5,Math.floor(lv/3)); for(i=0;i<ns;i++){ var s=cells[Math.floor(R()*cells.length)]; if(!s.rock&&!s.k){ s.k="skull"; s.deco=""; } }
  for(i=0;i<3;i++){ var m=cells[Math.floor(R()*cells.length)]; if(!m.rock&&!m.k){ m.k=i?"coin":"map"; m.deco=""; } }
  function put(k){ for(var tr=0;tr<60;tr++){ var q=cells[Math.floor(R()*cells.length)]; if(!q.rock&&!q.k){ q.k=k; q.deco=""; return q; } } return null; }
  if(lv>=5) put("parrot"); if(lv>=12&&tre.length){ tre[0].lock=1; if(!put("key")) tre[0].lock=0; else dig+=2; }
  function dist(c){ var d=99; tre.forEach(function(t){ if(t.dug&&!t.locked) return; d=Math.min(d,Math.abs(t.x-c.x)+Math.abs(t.y-c.y)); }); return d; }
  var cell, ox, oy;
  function layout(){ cell=Math.floor(Math.min((api.W-16)/C,(api.H-16)/RW)); ox=(api.W-cell*C)/2; oy=(api.H-cell*RW)/2; }
  layout();
  function hud(){ api.hud([["Level",api.lv],["⛏",dig],["🏴‍☠️",found+"/"+NT],["🪙",score]]);
    api.boosters([{k:"boom",e:"🧨",n:L("Dhamaka","Blast"),c:BO.boom,on:boomOn,fn:function(){ if(done||BO.boom<=0||boomOn) return; BO.boom--; boomOn=true; SND.play("tick"); A.toast("🧨 "+L("Ab kisi khaane par tap — 3x3 ek saath khudega","Tap a tile — digs 3x3 at once")); hud(); }},
      {k:"glass",e:"🔍",n:L("Doorbeen","Spyglass"),c:BO.glass,fn:function(){ if(done||BO.glass<=0) return; BO.glass--; var t=tre.filter(function(q){ return !q.dug; })[0]; if(!t) return;
      cells.forEach(function(c){ if(Math.abs(c.x-t.x)<=1&&Math.abs(c.y-t.y)<=1) c.glow=performance.now(); }); SND.play("star"); hud(); }}]); }
  function digAt(c,free){ if(done||c.dug||c.rock) return; if(dig<=0&&!free) return;
    if(boomOn&&!free){ boomOn=false; dig--; SND.play("bad"); SND.vib(60); for(var yy=-1;yy<=1;yy++) for(var xx=-1;xx<=1;xx++){ var n=at_(c.x+xx,c.y+yy); if(n&&!n.dug&&!n.rock) digAt(n,true); } for(var q=0;q<26;q++) sand.push({x:ox+(c.x+.5)*cell,y:oy+(c.y+.5)*cell,vx:(Math.random()-.5)*520,vy:-Math.random()*420,l:1,s:3+Math.random()*5,f:1}); hud(); return; }
    c.dug=performance.now(); if(!free) dig--; SND.play("thud"); SND.vib(15);
    for(var q2=0;q2<10;q2++) sand.push({x:ox+(c.x+.5)*cell,y:oy+(c.y+.5)*cell,vx:(Math.random()-.5)*240,vy:-Math.random()*260-40,l:1,s:2+Math.random()*4});
    if(c.k==="chest"&&c.lock&&!hasKey){ c.locked=1; SND.play("clang"); A.toast("🔒 "+L("Taala laga hai — 🗝 chaabi bhi dhundo!","It's locked — find the 🗝 key too!")); }
    else if(c.k==="chest"){ found++; score+=100; SND.play("combo"); try{ api.fx.shake(.35); api.fx.flash("#facc15",.25); }catch(e){} /* v104 */ fx.push({x:c.x,y:c.y,t0:performance.now(),k:"coin"}); rays.push({x:c.x,y:c.y,t0:performance.now()}); }
    else if(c.k==="key"){ hasKey=true; SND.play("star"); A.toast("🗝 "+L("Chaabi mili!","Key found!")); tre.forEach(function(t){ if(t.locked){ t.locked=0; found++; score+=150; fx.push({x:t.x,y:t.y,t0:performance.now(),k:"coin"}); rays.push({x:t.x,y:t.y,t0:performance.now()}); } }); }
    else if(c.k==="parrot"){ var tt=tre.filter(function(q){ return !q.dug; })[0]; if(tt){ c.arrow=Math.atan2(tt.y-c.y,tt.x-c.x); SND.play("star"); A.toast("🦜 "+L("Tota bolta: khazana us taraf!","Parrot says: treasure that way!")); } }
    else if(c.k==="skull"){ dig=Math.max(0,dig-1); SND.play("bad"); SND.vib(80); A.toast("💀 "+L("Jaal! Ek ⛏ gaya","Trap! Lost a shovel")); }
    else if(c.k==="coin"){ score+=20; SND.play("coin"); }
    else if(c.k==="map"){ var t=tre.filter(function(q){ return !q.dug; })[0]; if(t){ cells.forEach(function(q){ if(q.y===t.y) q.row=1; }); SND.play("star"); A.toast("🗺 "+L("Naksha mila — khazana is line me hai!","Map found — the treasure is in this row!")); } }
    hud();
    if(found>=NT){ done=true; setTimeout(function(){ api.win(dig>=4?3:dig>=2?2:1,score+dig*15); },700); }
    else if(dig<=0&&!free){ done=true; setTimeout(function(){ tre.forEach(function(t){ t.show=1; }); api.lose(L("⛏ khatam — khazana nahi mila","Out of shovels")); },700); } }
  api.cv.addEventListener("pointerdown",function(e){ var p=api.pt(e), x=Math.floor((p[0]-ox)/cell), y=Math.floor((p[1]-oy)/cell), c=at_(x,y); if(c) digAt(c); });
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    c.save(); c.fillStyle="rgba(8,47,73,.35)"; rr(c,ox-8,oy-8,cell*C+16,cell*RW+16,18); c.fill();
    for(var wv=0;wv<3;wv++){ var ph=t/900+wv*2.1, pad=12+wv*7+Math.sin(ph)*3; c.globalAlpha=.35-wv*.1; c.strokeStyle="#e0f2fe"; c.lineWidth=2; rr(c,ox-pad,oy-pad,cell*C+pad*2,cell*RW+pad*2,22+wv*4); c.stroke(); } c.restore();
    cells.forEach(function(q){ var x=ox+q.x*cell, y=oy+q.y*cell;
      if(q.rock){ c.fillStyle="#a8a29e"; rr(c,x+1,y+1,cell-2,cell-2,8); c.fill(); at.ds(c,"rock",x+cell/2,y+cell/2,cell*.9); return; }
      /* v101 (Asad: realistic): ret ka ubhra hua dher (neeche moti chhaya, upar chamak, ret ke daane) · khuda khaana = andar dhansa gaddha */
      var sd=(q.x*31+q.y*17)%97, R1=function(n){ var v=Math.sin((sd+n)*12.9898)*43758.5453; return v-Math.floor(v); };
      if(!q.dug){ c.fillStyle="#b45309"; rr(c,x+1,y+3,cell-2,cell-3,9); c.fill();
        var g=c.createLinearGradient(x,y,x+cell*.3,y+cell); g.addColorStop(0,"#fff1b8"); g.addColorStop(.45,"#fcd34d"); g.addColorStop(1,"#e9a23b"); c.fillStyle=g; rr(c,x+1,y+1,cell-2,cell-5,9); c.fill();
        c.fillStyle="rgba(255,255,255,.45)"; rr(c,x+cell*.16,y+3,cell*.5,cell*.1,cell*.05); c.fill();
        c.fillStyle="rgba(146,64,14,.28)"; for(var gq=0;gq<5;gq++){ c.fillRect(x+cell*(.12+R1(gq)*.76),y+cell*(.2+R1(gq+9)*.62),1.6,1.6); } }
      else { var hg=c.createRadialGradient(x+cell/2,y+cell*.42,cell*.08,x+cell/2,y+cell/2,cell*.62); hg.addColorStop(0,"#5b3410"); hg.addColorStop(1,"#a16207"); c.fillStyle=hg; rr(c,x+1,y+1,cell-2,cell-2,9); c.fill();
        c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=2; rr(c,x+2,y+2,cell-4,cell-4,8); c.stroke(); c.strokeStyle="rgba(253,230,138,.35)"; c.lineWidth=1; c.beginPath(); c.moveTo(x+cell*.18,y+cell-2.5); c.lineTo(x+cell*.82,y+cell-2.5); c.stroke(); }
      if(q.row&&!q.dug){ c.fillStyle="rgba(239,68,68,.18)"; rr(c,x+1,y+1,cell-2,cell-2,8); c.fill(); }
      if(q.glow&&t-q.glow<3000&&!q.dug){ c.strokeStyle="rgba(253,224,71,"+(.5+.5*Math.sin(t/100))+")"; c.lineWidth=3; rr(c,x+3,y+3,cell-6,cell-6,8); c.stroke(); }
      if(!q.dug){ if(q.deco) at.ds(c,q.deco,x+cell/2,y+cell/2,cell*.8); if(q.show) at.ds(c,"xmark",x+cell/2,y+cell/2,cell*.7); return; }
      at.ds(c,"hole",x+cell/2,y+cell/2,cell*.9);
      if(q.k==="chest"&&q.locked){ at.ds(c,"chest",x+cell/2,y+cell/2,cell*.8); c.save(); c.font=Math.round(cell*.4)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("🔒",x+cell*.72,y+cell*.3); c.restore(); }
      else if(q.k==="chest") at.ds(c,"chest_open",x+cell/2,y+cell/2,cell*.85);
      else if(q.k==="skull") at.ds(c,"skull",x+cell/2,y+cell/2,cell*.75);
      else if(q.k==="coin") at.ds(c,"coin",x+cell/2,y+cell/2,cell*.6);
      else if(q.k==="map") at.ds(c,"map",x+cell/2,y+cell/2,cell*.7);
      else if(q.k==="key"||q.k==="parrot"){ c.save(); c.font=Math.round(cell*.55)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(q.k==="key"?"🗝":"🦜",x+cell/2,y+cell/2);
        if(q.arrow!=null){ c.translate(x+cell/2,y+cell/2); c.rotate(q.arrow); c.fillStyle="#fde047"; c.strokeStyle="#7c2d12"; c.lineWidth=2; c.beginPath(); c.moveTo(cell*.48,0); c.lineTo(cell*.26,-cell*.13); c.lineTo(cell*.26,cell*.13); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
      else { var d=q.d!=null?q.d:(q.d=dist(q)); var col=d<=2?"#ef4444":d<=4?"#f59e0b":"#38bdf8", em=d<=2?"🔥":d<=4?"🙂":"❄️"; c.save(); c.fillStyle=col; c.beginPath(); c.arc(x+cell/2,y+cell/2,cell*.3,0,7); c.fill();
        c.fillStyle="#fff"; c.font="900 "+Math.round(cell*.32)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(String(d),x+cell/2,y+cell/2+1); c.font=Math.round(cell*.26)+"px system-ui"; c.fillText(em,x+cell*.8,y+cell*.22); c.restore(); } });
    rays=rays.filter(function(r){ var k=(t-r.t0)/1400; if(k>=1) return false; var cx=ox+(r.x+.5)*cell, cy=oy+(r.y+.5)*cell; c.save(); c.globalAlpha=(1-k)*.7; c.translate(cx,cy); c.rotate(t/900); c.fillStyle="#fde68a"; for(var i=0;i<8;i++){ c.rotate(Math.PI/4); c.beginPath(); c.moveTo(0,0); c.lineTo(cell*(.9+k),-cell*.08); c.lineTo(cell*(.9+k),cell*.08); c.closePath(); c.fill(); } c.restore(); return true; });
    sand=sand.filter(function(o){ o.vy+=700*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.l-=dt*1.6; if(o.l<=0) return false; c.save(); c.globalAlpha=o.l; c.fillStyle=o.f?"#fb923c":"#fcd34d"; c.fillRect(o.x,o.y,o.s,o.s); c.restore(); return true; });
    if(boomOn){ c.save(); c.globalAlpha=.5+.3*Math.sin(t/120); c.strokeStyle="#ef4444"; c.lineWidth=3; rr(c,ox-4,oy-4,cell*C+8,cell*RW+8,16); c.stroke(); c.restore(); }
    fx=fx.filter(function(f){ var k=(t-f.t0)/700; if(k>=1) return false; for(var i=0;i<6;i++){ var a=i/6*Math.PI*2; at.ds(c,"coin",ox+f.x*cell+cell/2+Math.cos(a)*k*cell,oy+f.y*cell+cell/2+Math.sin(a)*k*cell-k*20,cell*.3,1-k); } return true; }); });
  hud();
  return {hint:function(){ var t=tre.filter(function(q){ return !q.dug; })[0]; if(!t) return; var nb=cells.filter(function(q){ return !q.dug&&!q.rock&&Math.abs(q.x-t.x)+Math.abs(q.y-t.y)<=2; }); var q=nb[Math.floor(Math.random()*nb.length)]; if(q){ q.glow=performance.now(); SND.play("tick"); } }, resize:layout, wrap:api.w};
}
var GAME=null;
A.games.kz={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"kz",key:"asb_kz",n:"Khazana Khojo",cls:"kzw",e:"🏴‍☠️",color:"#d97706",logo:"/brand/kz_logo.webp",bg:"/brand/kz_bg.webp",start:start,
  tag:"🏴‍☠️ "+K.L("Khod kar khazana dhundo","Dig and find the treasure"),
  how:[K.L("Khaane par tap = khudai. ⛏ seemit hain (upar ginti).","Tap a tile to dig. Shovels ⛏ are limited."),
       K.L("Khudi jagah ka number = khazana kitne khaane door. 🔥 paas · 🙂 theek · ❄️ door.","The number shows how far the treasure is. 🔥 near · 🙂 mid · ❄️ far."),
       K.L("💀 jaal = ek ⛏ gaya · 🪙 sikka · 🗺 naksha = khazane wali line laal.","💀 trap costs a shovel · 🪙 coin · 🗺 map marks the treasure row."),
       K.L("🧨 Dhamaka = 3x3 ek saath. 🦜 Tota disha batata hai. L12 se 🔒 taala — 🗝 chaabi dhundo.","🧨 Blast digs 3x3. 🦜 Parrot points the way. From L12 a 🔒 chest needs the 🗝 key."),
       K.L("Saare khazane mile = jeet. Bache ⛏ = zyada ⭐. 🔍 Doorbeen khazane ke aas-paas chamkata hai.","Find every chest to win. Spare shovels = more ⭐. 🔍 lights up the area.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
