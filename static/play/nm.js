/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🔢 Number Merge (v71) — ungli se khiskao (upar/neeche/daayein/baayein), do ek jaise number jud kar double.
   Level = target number tak pahuncho (64 → 2048). Aage ke level me 5x5 board aur 🪨 patthar (hilte nahi).
   Booster: ↩ Undo, 🔨 Hathoda (ek dabba hatao). Data sirf phone: localStorage "asb_nm". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var CL={2:["#fde68a","#f59e0b"],4:["#fdba74","#ea580c"],8:["#fca5a5","#dc2626"],16:["#f9a8d4","#db2777"],32:["#d8b4fe","#9333ea"],64:["#a5b4fc","#4f46e5"],128:["#93c5fd","#2563eb"],256:["#67e8f9","#0891b2"],512:["#6ee7b7","#059669"],1024:["#bef264","#65a30d"],2048:["#fde047","#ca8a04"],4096:["#f0abfc","#a21caf"]};
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function start(api,lv){ var SND=api.SND, L=api.L, R=api.rng;
  var K=window.AGK, AM=K.atlas("/brand/ag_merge.webp?v=1",{"board":[0,0,700,183],"t0":[702,0,160,159],"t1":[864,0,160,159],"t2":[1026,0,160,159],"t3":[1188,0,160,159],"t7":[1350,0,160,158],"t4":[1512,0,160,157],"t5":[1674,0,160,157],"t6":[1836,0,160,157],"t8":[0,185,160,146],"t9":[162,185,160,145],"t10":[324,185,160,144]});   /* v74: chamakdaar tile (Asad ki tasveer) */
  var N=lv>24?5:4, e=Math.min(lv>40?11:10,6+Math.floor((lv-1)/4)), target=Math.pow(2,e), stones=lv>12?Math.min(3,Math.floor((lv-10)/6)):0;
  var g=[], id=1, hist=[], score=0, moves=0, used=0, BO=api.bo({undo:3,ham:2}), ham=false, done=false, anim=0, cell, gap, ox, oy, best=0;
  for(var i=0;i<N*N;i++) g.push(null);
  for(i=0;i<stones;i++){ var p=Math.floor(R()*N*N); if(!g[p]) g[p]={v:0,s:1,id:id++}; }
  function empty(){ var o=[]; g.forEach(function(t,i){ if(!t) o.push(i); }); return o; }
  function spawn(){ var em=empty(); if(!em.length) return; var p=em[Math.floor(Math.random()*em.length)]; g[p]={v:Math.random()<.9?2:4,id:id++,born:performance.now()}; }
  spawn(); spawn();
  function layout(){ var s=Math.min(api.W-24,api.H-30); cell=s/N; gap=Math.max(4,cell*.08); ox=(api.W-s)/2; oy=(api.H-s)/2; }
  layout();
  function snap(){ return {g:g.map(function(t){ return t?{v:t.v,s:t.s,id:t.id}:null; }),score:score}; }
  function hud(){ api.hud([["Level",api.lv],["🎯",target],[L("Chaal","Moves"),moves],["Score",score]]);
    api.boosters([{k:"undo",e:"↩",n:"Undo",c:BO.undo,fn:function(){ if(done||!hist.length||BO.undo<=0) return; var h=hist.pop(); g=h.g; score=h.score; BO.undo--; used++; SND.play("slide"); hud(); }},
      {k:"ham",e:"🔨",n:L("Hathoda","Hammer"),c:BO.ham,on:ham,fn:function(){ if(done||BO.ham<=0) return; ham=!ham; hud(); if(ham) A.toast(L("🔨 Jis dabbe ko hatana hai us par tap karo","🔨 Tap a tile to smash it")); }}]); }
  function move(dir){ if(done||ham) return; var dx=[0,1,0,-1][dir], dy=[-1,0,1,0][dir], before=snap(), moved=false, gain=0;
    var order=[]; for(var y=0;y<N;y++) for(var x=0;x<N;x++) order.push([x,y]);
    order.sort(function(a,b){ return dir===1?b[0]-a[0]:dir===3?a[0]-b[0]:dir===2?b[1]-a[1]:a[1]-b[1]; });
    var merged={};
    order.forEach(function(p){ var t=g[p[1]*N+p[0]]; if(!t||t.s) return; var x=p[0], y=p[1];
      while(true){ var nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=N||ny>=N) break; var o=g[ny*N+nx];
        if(!o){ g[ny*N+nx]=t; g[y*N+x]=null; x=nx; y=ny; moved=true; continue; }
        if(!o.s&&o.v===t.v&&!merged[o.id]&&!merged[t.id]){ var nt={v:t.v*2,id:id++,pop:performance.now()}; g[ny*N+nx]=nt; g[y*N+x]=null; merged[nt.id]=1; gain+=nt.v; moved=true; }
        break; } });
    if(!moved){ SND.play("tick"); return; }
    hist.push(before); if(hist.length>20) hist.shift(); moves++; score+=gain; spawn(); anim=performance.now();
    SND.play(gain?"pop":"slide"); if(gain) SND.vib(10); if(gain>=64) SND.play("combo");
    var mx=0; g.forEach(function(t){ if(t&&t.v>mx) mx=t.v; }); if(mx>best){ best=mx; }
    hud();
    if(mx>=target){ done=true; setTimeout(function(){ api.win(used===0?3:used<=2?2:1,score); },500); return; }
    if(!canMove()){ done=true; setTimeout(function(){ api.lose(L("Jagah khatam — koi chaal nahi bachi","No moves left")); },600); } }
  function canMove(){ if(empty().length) return true; for(var y=0;y<N;y++) for(var x=0;x<N;x++){ var t=g[y*N+x]; if(!t||t.s) continue;
      if(x<N-1&&g[y*N+x+1]&&!g[y*N+x+1].s&&g[y*N+x+1].v===t.v) return true; if(y<N-1&&g[(y+1)*N+x]&&!g[(y+1)*N+x].s&&g[(y+1)*N+x].v===t.v) return true; } return false; }
  var sx=0, sy=0, down=false;
  api.cv.addEventListener("pointerdown",function(e){ var p=api.pt(e); sx=p[0]; sy=p[1]; down=true;
    if(ham){ var x=Math.floor((p[0]-ox)/cell), y=Math.floor((p[1]-oy)/cell); if(x>=0&&y>=0&&x<N&&y<N&&g[y*N+x]){ hist.push(snap()); g[y*N+x]=null; BO.ham--; used++; ham=false; SND.play("thud"); SND.vib(30); hud(); } down=false; } });
  api.cv.addEventListener("pointerup",function(e){ if(!down) return; down=false; var p=api.pt(e), dx=p[0]-sx, dy=p[1]-sy; if(Math.max(Math.abs(dx),Math.abs(dy))<24) return;
    move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0)); });
  function key(e){ var m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key]; if(m!=null){ e.preventDefault(); move(m); } }
  window.addEventListener("keydown",key);
  var pos={};
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    c.save(); c.fillStyle="rgba(15,10,45,.55)"; rr(c,ox-8,oy-8,cell*N+16,cell*N+16,22); c.fill(); c.strokeStyle="rgba(255,255,255,.25)"; c.lineWidth=3; c.stroke();
    for(var i=0;i<N*N;i++){ var x=ox+(i%N)*cell+gap/2, y=oy+Math.floor(i/N)*cell+gap/2; c.fillStyle="rgba(255,255,255,.08)"; rr(c,x,y,cell-gap,cell-gap,cell*.16); c.fill(); }
    c.restore();
    var seen={};
    g.forEach(function(tl,i){ if(!tl) return; var tx=ox+(i%N)*cell+gap/2, ty=oy+Math.floor(i/N)*cell+gap/2, P=pos[tl.id];
      if(!P) P=pos[tl.id]={x:tx,y:ty}; P.x+=(tx-P.x)*Math.min(1,dt*22); P.y+=(ty-P.y)*Math.min(1,dt*22); seen[tl.id]=1;
      var s=cell-gap, sc=1; if(tl.born){ var k=(t-tl.born)/180; sc=k<1?.3+.7*k:1; } if(tl.pop){ var k2=(t-tl.pop)/200; sc=k2<1?1+.18*Math.sin(k2*Math.PI):1; }
      c.save(); c.translate(P.x+s/2,P.y+s/2); c.scale(sc,sc);
      if(tl.s){ var gs=c.createLinearGradient(0,-s/2,0,s/2); gs.addColorStop(0,"#9ca3af"); gs.addColorStop(1,"#4b5563"); c.fillStyle=gs; rr(c,-s/2,-s/2,s,s,s*.18); c.fill(); c.font="900 "+Math.round(s*.42)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("🪨",0,2); c.restore(); return; }
      var col=CL[tl.v]||["#fff","#111"], gr=c.createLinearGradient(0,-s/2,0,s/2); gr.addColorStop(0,col[0]); gr.addColorStop(1,col[1]);
      var ti=Math.max(0,Math.min(10,Math.round(Math.log(tl.v)/Math.LN2)-1));
      if(!AM.draw(c,"t"+ti,0,0,s*1.06,s*1.06)){ c.fillStyle="rgba(0,0,0,.3)"; rr(c,-s/2,-s/2+5,s,s,s*.18); c.fill(); c.fillStyle=gr; rr(c,-s/2,-s/2,s,s,s*.18); c.fill();
      c.fillStyle="rgba(255,255,255,.35)"; rr(c,-s/2+5,-s/2+4,s-10,s*.28,s*.12); c.fill(); }
      var txt=String(tl.v), fs=s*(txt.length<3?.46:txt.length<4?.36:.28); c.font="900 "+Math.round(fs)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=Math.max(3,fs*.12); c.strokeStyle="rgba(0,0,0,.35)"; c.strokeText(txt,0,3); c.fillStyle="#fff"; c.fillText(txt,0,2);
      if(tl.v>=target){ c.strokeStyle="rgba(255,255,255,"+(.5+.5*Math.sin(t/150))+")"; c.lineWidth=4; rr(c,-s/2,-s/2,s,s,s*.18); c.stroke(); }
      c.restore(); });
    for(var k in pos) if(!seen[k]) delete pos[k];
    if(ham){ c.save(); c.fillStyle="rgba(239,68,68,.15)"; c.fillRect(0,0,api.W,api.H); c.restore(); } });
  hud();
  return {hint:function(){ var bestD=0, bestG=-1; for(var d=0;d<4;d++){ var sim=sim1(d); if(sim>bestG){ bestG=sim; bestD=d; } }
      A.toast("💡 "+[L("Upar","Up"),L("Daayein","Right"),L("Neeche","Down"),L("Baayein","Left")][bestD]+" "+L("khiskao","swipe")); }, resize:layout, wrap:api.w, off:function(){ window.removeEventListener("keydown",key); }};
  function sim1(dir){ /* kitna jud sakta hai (hint ke liye, board nahi badalta) */ var dx=[0,1,0,-1][dir], dy=[-1,0,1,0][dir], gain=0, mv=0;
    for(var y=0;y<N;y++) for(var x=0;x<N;x++){ var t=g[y*N+x]; if(!t||t.s) continue; var nx=x+dx, ny=y+dy; while(nx>=0&&ny>=0&&nx<N&&ny<N&&!g[ny*N+nx]){ nx+=dx; ny+=dy; mv=1; }
      if(nx>=0&&ny>=0&&nx<N&&ny<N){ var o=g[ny*N+nx]; if(o&&!o.s&&o.v===t.v) gain+=t.v*2; } }
    return gain*10+mv+(dir===2||dir===3?1:0); }
}
var GAME=null;
A.games.nm={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"nm",key:"asb_nm",n:"Number Merge",cls:"nmw",e:"🔢",color:"#8b5cf6",logo:"/brand/nm_logo.webp",bg:"/brand/nm_bg.webp",start:start,
  tag:"🔢 "+K.L("Khiskao, jodo, 2048 tak pahuncho","Swipe, merge, reach 2048"),
  how:[K.L("Ungli se upar / neeche / daayein / baayein khiskao — saare dabbe usi taraf jaate hain.","Swipe in any direction — all tiles slide that way."),
       K.L("Do ek jaise number takrayein to jud kar double (2+2=4, 4+4=8…).","Two equal numbers merge into double."),
       K.L("🎯 wala number banao = level paar. Jagah khatam = haar.","Make the 🎯 number to clear; run out of space and you lose."),
       K.L("↩ Undo aur 🔨 Hathoda madad karte hain — bina madad = 3 ⭐.","↩ Undo and 🔨 Hammer help — no help = 3 ⭐.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
