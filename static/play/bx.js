/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 📦 Dabba Dhakelo (v71) — blueprint ka Box Puzzle. Godam me dabbe ❌ nishaan par dhakelo (kheench nahi sakte).
   Ungli se khiskao (swipe) ya neeche ke teer. Har level computer ulti chaal chal kar banata hai — isliye hal hamesha hota hai.
   ↩ Undo, 🔄 Reset. Kam chaal = zyada ⭐. Data sirf phone: localStorage "asb_bx". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"crate":[605,1032,163,170],"b_idle":[666,344,117,170]};
var D=[[0,-1],[1,0],[0,1],[-1,0]];
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function gen(lv,R){ var W=Math.min(9,6+Math.floor(lv/6)), H=Math.min(11,7+Math.floor(lv/5)), NB=Math.min(5,1+Math.floor(lv/4)), best=null;
  for(var tr=0;tr<40;tr++){ var wall=[], i; for(i=0;i<W*H;i++){ var x=i%W, y=Math.floor(i/W); wall.push(x===0||y===0||x===W-1||y===H-1?1:0); }
    var nw=Math.floor(W*H*(.08+Math.min(.1,lv*.005))); for(i=0;i<nw;i++){ var p=W+1+Math.floor(R()*(W*H-2*W-2)); wall[p]=1; }
    var free=[]; for(i=0;i<W*H;i++) if(!wall[i]) free.push(i); if(free.length<NB+6) continue;
    for(i=free.length-1;i>0;i--){ var j=Math.floor(R()*(i+1)), t=free[i]; free[i]=free[j]; free[j]=t; }
    var goals=free.slice(0,NB), boxes=goals.slice(), pl=free[NB], steps=0, pulls=0;
    /* ulti chaal: khiladi peeche hata to saath wala dabba kheench jaata hai */
    for(var k=0;k<400+lv*40;k++){ var d=Math.floor(R()*4), nx=pl%W+D[d][0], ny=Math.floor(pl/W)+D[d][1], np=ny*W+nx; if(wall[np]||boxes.indexOf(np)>=0) continue;
      var bx=pl%W-D[d][0], by=Math.floor(pl/W)-D[d][1], bp=by*W+bx, bi=boxes.indexOf(bp);
      if(bi>=0&&R()<.65){ boxes[bi]=pl; pulls++; } pl=np; steps++; }
    var off=boxes.filter(function(b){ return goals.indexOf(b)<0; }).length; if(off<Math.min(NB,1+Math.floor(NB/2))) continue;
    var sc=pulls+off*10; if(!best||sc>best.sc) best={W:W,H:H,wall:wall,goals:goals,boxes:boxes,pl:pl,sc:sc,par:pulls}; if(sc>NB*12) break; }
  return best; }
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_run.webp?v=1",F), SND=api.SND, L=api.L, G0=gen(lv,api.rng), W=G0.W, H=G0.H, wall=G0.wall, goals=G0.goals;
  var boxes=G0.boxes.slice(), pl=G0.pl, hist=[], moves=0, done=false, anim={}, face=1;
  var cell, ox, oy; function layout(){ cell=Math.floor(Math.min((api.W-12)/W,(api.H-12)/H)); ox=(api.W-cell*W)/2; oy=(api.H-cell*H)/2; } layout();
  function hud(){ api.hud([["Level",api.lv],[L("Chaal","Moves"),moves],["📦",boxes.filter(function(b){ return goals.indexOf(b)>=0; }).length+"/"+goals.length]]);
    api.boosters([{e:"↩",n:"Undo",fn:function(){ if(done||!hist.length) return; var h=hist.pop(); boxes=h.b; pl=h.p; moves++; SND.play("slide"); hud(); }},{e:"🔄",n:"Reset",fn:function(){ if(done) return; boxes=G0.boxes.slice(); pl=G0.pl; hist=[]; moves=0; SND.play("click"); hud(); }},
      {e:"⬅",n:"",fn:function(){ mv(3); }},{e:"⬆",n:"",fn:function(){ mv(0); }},{e:"⬇",n:"",fn:function(){ mv(2); }},{e:"➡",n:"",fn:function(){ mv(1); }}]); }
  function mv(d){ if(done) return; var x=pl%W+D[d][0], y=Math.floor(pl/W)+D[d][1], p=y*W+x; if(wall[p]){ SND.play("tick"); return; } if(d===1) face=1; if(d===3) face=-1;
    var bi=boxes.indexOf(p); if(bi>=0){ var bx=x+D[d][0], by=y+D[d][1], bp=by*W+bx; if(wall[bp]||boxes.indexOf(bp)>=0){ SND.play("thud"); return; } hist.push({b:boxes.slice(),p:pl}); boxes[bi]=bp; anim[bp]=performance.now(); SND.play(goals.indexOf(bp)>=0?"ok":"slide"); }
    else hist.push({b:boxes.slice(),p:pl});
    pl=p; moves++; SND.vib(6); hud();
    if(boxes.every(function(b){ return goals.indexOf(b)>=0; })){ done=true; SND.play("combo"); setTimeout(function(){ api.win(moves<=G0.par*1.6+4?3:moves<=G0.par*2.6+8?2:1,Math.max(50,600-moves*4)); },500); } }
  var sx=0, sy=0, dn=false;
  api.cv.addEventListener("pointerdown",function(e){ var p=api.pt(e); sx=p[0]; sy=p[1]; dn=true; });
  api.cv.addEventListener("pointerup",function(e){ if(!dn) return; dn=false; var p=api.pt(e), dx=p[0]-sx, dy=p[1]-sy;
    if(Math.max(Math.abs(dx),Math.abs(dy))<18){ var px=ox+(pl%W+.5)*cell, py=oy+(Math.floor(pl/W)+.5)*cell, ax=p[0]-px, ay=p[1]-py; if(Math.max(Math.abs(ax),Math.abs(ay))<cell*.5) return; mv(Math.abs(ax)>Math.abs(ay)?(ax>0?1:3):(ay>0?2:0)); return; }
    mv(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0)); });
  function key(e){ var m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key]; if(m!=null){ e.preventDefault(); mv(m); } } window.addEventListener("keydown",key);
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    for(var i=0;i<W*H;i++){ var x=ox+(i%W)*cell, y=oy+Math.floor(i/W)*cell;
      if(wall[i]){ var g=c.createLinearGradient(x,y,x,y+cell); g.addColorStop(0,"#9a6b3f"); g.addColorStop(1,"#5b3a1e"); c.fillStyle=g; c.fillRect(x,y,cell,cell); c.strokeStyle="rgba(0,0,0,.3)"; c.strokeRect(x+.5,y+.5,cell-1,cell-1); continue; }
      c.fillStyle=(i%W+Math.floor(i/W))%2?"#d6c7a8":"#cbb994"; c.fillRect(x,y,cell,cell);
      if(goals.indexOf(i)>=0){ c.strokeStyle="#dc2626"; c.lineWidth=Math.max(3,cell*.1); c.lineCap="round"; c.beginPath(); c.moveTo(x+cell*.25,y+cell*.25); c.lineTo(x+cell*.75,y+cell*.75); c.moveTo(x+cell*.75,y+cell*.25); c.lineTo(x+cell*.25,y+cell*.75); c.stroke(); } }
    boxes.forEach(function(b){ var x=ox+(b%W)*cell, y=oy+Math.floor(b/W)*cell, on=goals.indexOf(b)>=0, k=anim[b]?Math.min(1,(t-anim[b])/150):1, s=.92+.08*k;
      c.save(); c.translate(x+cell/2,y+cell/2); c.scale(s,s); at.draw(c,"crate",0,0,cell*.94,cell*.94); if(on){ c.fillStyle="rgba(34,197,94,.35)"; c.fillRect(-cell*.47,-cell*.47,cell*.94,cell*.94); c.fillStyle="#fff"; c.font="900 "+Math.round(cell*.5)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("✓",0,2); } c.restore(); });
    var px=ox+(pl%W+.5)*cell, py=oy+(Math.floor(pl/W)+.5)*cell; c.save(); c.translate(px,py+Math.sin(t/200)*1.5); if(face<0) c.scale(-1,1); at.ds(c,"b_idle",0,-cell*.05,cell*.95); c.restore(); });
  hud();
  return {hint:function(){ A.toast(L("💡 Dabba deewar ke kone me mat phansao — pehle aage ka raasta socho","💡 Don't push a box into a corner — plan the path first")); }, resize:layout, wrap:api.w, off:function(){ window.removeEventListener("keydown",key); }};
}
var GAME=null;
A.games.bx={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"bx",key:"asb_bx",n:"Dabba Dhakelo",cls:"bxw",e:"📦",color:"#a16207",logo:"/brand/bx_logo.webp",bg:"/brand/bx_bg.webp",start:start,
  tag:"📦 "+K.L("Dabbe ❌ par dhakelo","Push the boxes onto ❌"),
  how:[K.L("Swipe ya neeche ke teer se chalo. Dabba sirf dhakel sakte ho (kheench nahi).","Swipe or use the arrows. You can only push boxes, not pull."),
       K.L("Har dabba laal ❌ par = level paar.","Every box on a red ❌ clears the level."),
       K.L("Kone me phansa dabba nahi nikalta — ↩ Undo ya 🔄 Reset karo.","A box stuck in a corner can't move — use ↩ Undo or 🔄 Reset."),
       K.L("Kam chaal = zyada ⭐. Har level hal hota hai (pakka).","Fewer moves = more ⭐. Every level is solvable.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start,gen:gen}};
})();
