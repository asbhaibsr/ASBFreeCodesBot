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
  /* v95 round 3: 🎨 L12+ rang wale dabbe (apne rang ke ❌ par) · 💡 asli hint (computer hal dhoondh kar agla dhakka dikhata hai) ·
     ☠️ kone me phansa dabba laal chamakta hai · chikni chaal, dhool, parchhai · ↩ Undo ab dukaan wala (har level 5 muft) */
  var COL=lv>=12, CC=["#ef4444","#3b82f6","#22c55e","#eab308","#a855f7"], BO=api.bo({undo:5}), hintM=null, dust=[], plD=null, bD=[];
  function onGoal(i){ return COL?boxes[i]===goals[i]:goals.indexOf(boxes[i])>=0; }
  function isW(x,y){ return x<0||y<0||x>=W||y>=H||wall[y*W+x]; }
  function dead(i){ if(onGoal(i)) return false; var b=boxes[i], x=b%W, y=Math.floor(b/W), u=isW(x,y-1), d=isW(x,y+1), l=isW(x-1,y), r=isW(x+1,y); return (u||d)&&(l||r); }
  /* chhota BFS solver — dhakke gin kar (max 40k halat) */
  function solve(){ var start={b:boxes.slice(),p:pl}, q=[start], seen={}, n=0;
    function reach(b,p){ var vis={}, st=[p], mn=p; vis[p]=1; while(st.length){ var c=st.pop(); if(c<mn) mn=c; for(var d=0;d<4;d++){ var nx=c%W+D[d][0], ny=Math.floor(c/W)+D[d][1], np=ny*W+nx; if(isW(nx,ny)||vis[np]||b.indexOf(np)>=0) continue; vis[np]=1; st.push(np); } } return {v:vis,m:mn}; }
    function k(b,m){ return (COL?b.join(","):b.slice().sort(function(a,c){ return a-c; }).join(","))+"|"+m; }
    function ok(b){ for(var i=0;i<b.length;i++){ if(COL?b[i]!==goals[i]:goals.indexOf(b[i])<0) return false; } return true; }
    var r0=reach(start.b,start.p); seen[k(start.b,r0.m)]=1; start.r=r0;
    while(q.length&&n<40000){ var s0=q.shift(); n++; var R_=s0.r||reach(s0.b,s0.p);
      for(var i=0;i<s0.b.length;i++) for(var d=0;d<4;d++){ var bx=s0.b[i]%W, by=Math.floor(s0.b[i]/W), fx=bx-D[d][0], fy=by-D[d][1], tx=bx+D[d][0], ty=by+D[d][1], tp=ty*W+tx;
        if(!R_.v[fy*W+fx]||isW(tx,ty)||s0.b.indexOf(tp)>=0) continue; var nb=s0.b.slice(); nb[i]=tp;
        var gi=COL?goals[i]===tp:goals.indexOf(tp)>=0, ux=isW(tx,ty-1)||isW(tx,ty+1), lx=isW(tx-1,ty)||isW(tx+1,ty); if(!gi&&ux&&lx) continue;
        var rn=reach(nb,s0.b[i]), key=k(nb,rn.m); if(seen[key]) continue; seen[key]=1; var ns={b:nb,p:s0.b[i],r:rn,f:s0.f||{i:i,d:d}}; if(ok(nb)) return ns.f; q.push(ns); } }
    return null; }
  var cell, ox, oy; function layout(){ cell=Math.floor(Math.min((api.W-12)/W,(api.H-12)/H)); ox=(api.W-cell*W)/2; oy=(api.H-cell*H)/2; } layout();
  function hud(){ api.hud([["Level",api.lv],[L("Chaal","Moves"),moves],["📦",boxes.filter(function(b,i){ return onGoal(i); }).length+"/"+goals.length]]);
    api.boosters([{k:"undo",e:"↩",n:"Undo",c:BO.undo,fn:function(){ if(done||!hist.length) return; if(BO.undo<=0) return; BO.undo--; var h=hist.pop(); boxes=h.b; pl=h.p; moves++; hintM=null; SND.play("slide"); hud(); }},{e:"🔄",n:"Reset",fn:function(){ if(done) return; boxes=G0.boxes.slice(); pl=G0.pl; hist=[]; moves=0; SND.play("click"); hud(); }},
      {e:"⬅",n:"",fn:function(){ mv(3); }},{e:"⬆",n:"",fn:function(){ mv(0); }},{e:"⬇",n:"",fn:function(){ mv(2); }},{e:"➡",n:"",fn:function(){ mv(1); }}]); }
  function mv(d){ if(done) return; var x=pl%W+D[d][0], y=Math.floor(pl/W)+D[d][1], p=y*W+x; if(wall[p]){ SND.play("tick"); return; } if(d===1) face=1; if(d===3) face=-1;
    var bi=boxes.indexOf(p); if(bi>=0){ var bx=x+D[d][0], by=y+D[d][1], bp=by*W+bx; if(wall[bp]||boxes.indexOf(bp)>=0){ SND.play("thud"); return; } hist.push({b:boxes.slice(),p:pl}); boxes[bi]=bp; anim[bp]=performance.now(); hintM=null; SND.play(onGoal(bi)?"ok":"slide");
      for(var q=0;q<6;q++) dust.push({x:ox+(x+.5)*cell,y:oy+(y+.9)*cell,vx:(Math.random()-.5)*60-D[d][0]*40,vy:-Math.random()*40,l:1});
      if(dead(bi)) setTimeout(function(){ A.toast("☠️ "+L("Dabba kone me phans gaya — ↩ Undo karo","Box stuck in a corner — use ↩ Undo")); SND.play("bad"); },150); }
    else hist.push({b:boxes.slice(),p:pl});
    pl=p; moves++; SND.vib(6); hud();
    if(boxes.every(function(b,i){ return onGoal(i); })){ done=true; SND.play("combo"); try{ api.fx.flash("#fef08a",.3); api.fx.shake(.25); }catch(e){} /* v104 */ setTimeout(function(){ api.win(moves<=G0.par*1.6+4?3:moves<=G0.par*2.6+8?2:1,Math.max(50,600-moves*4)); },500); } }
  var sx=0, sy=0, dn=false;
  api.cv.addEventListener("pointerdown",function(e){ var p=api.pt(e); sx=p[0]; sy=p[1]; dn=true; });
  api.cv.addEventListener("pointerup",function(e){ if(!dn) return; dn=false; var p=api.pt(e), dx=p[0]-sx, dy=p[1]-sy;
    if(Math.max(Math.abs(dx),Math.abs(dy))<18){ var px=ox+(pl%W+.5)*cell, py=oy+(Math.floor(pl/W)+.5)*cell, ax=p[0]-px, ay=p[1]-py; if(Math.max(Math.abs(ax),Math.abs(ay))<cell*.5) return; mv(Math.abs(ax)>Math.abs(ay)?(ax>0?1:3):(ay>0?2:0)); return; }
    mv(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0)); });
  function key(e){ var m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key]; if(m!=null){ e.preventDefault(); mv(m); } } window.addEventListener("keydown",key);
  /* v101 (Asad: realistic): farsh + deewar ek baar offscreen par — pathar ke tile (bevel, joint ki lakeer, halka daag), deewar 2.5D (upar ka pathar + saamne ki chhaya) */
  var BG={k:""}; function bgBuild(){ var d=api.d||1, oc=document.createElement("canvas"); oc.width=Math.round(api.W*d); oc.height=Math.round(api.H*d); var x=oc.getContext("2d"); x.scale(d,d);
    var R=function(i){ var v=Math.sin(i*12.9898+7.3)*43758.5453; return v-Math.floor(v); }, dep=Math.round(cell*.24);
    x.save(); x.shadowColor="rgba(0,0,0,.45)"; x.shadowBlur=cell*.6; x.shadowOffsetY=cell*.25; x.fillStyle="#6b5233"; rr(x,ox-4,oy-4,W*cell+8,H*cell+8,10); x.fill(); x.restore();
    for(var i=0;i<W*H;i++){ if(wall[i]) continue; var px=ox+(i%W)*cell, py=oy+Math.floor(i/W)*cell, alt=(i%W+Math.floor(i/W))%2, j=R(i)*.06;
      x.fillStyle="#8a7356"; x.fillRect(px,py,cell,cell);
      var g=x.createLinearGradient(px,py,px+cell,py+cell); g.addColorStop(0,alt?"#efe2c4":"#e6d5b2"); g.addColorStop(1,alt?"#cdb991":"#c3ad83"); x.fillStyle=g; rr(x,px+1.5,py+1.5,cell-3,cell-3,cell*.12); x.fill();
      x.strokeStyle="rgba(255,255,255,.55)"; x.lineWidth=1.5; x.beginPath(); x.moveTo(px+cell*.14,py+2.5); x.lineTo(px+cell-cell*.14,py+2.5); x.stroke();
      x.strokeStyle="rgba(90,60,30,.35)"; x.beginPath(); x.moveTo(px+cell*.14,py+cell-2.5); x.lineTo(px+cell-cell*.14,py+cell-2.5); x.stroke();
      x.fillStyle="rgba(110,80,40,"+(.08+j)+")"; for(var q=0;q<3;q++){ x.beginPath(); x.arc(px+cell*(.2+R(i*7+q)*.6),py+cell*(.2+R(i*13+q)*.6),cell*(.03+R(i+q)*.05),0,7); x.fill(); } }
    for(var k=0;k<W*H;k++){ if(!wall[k]) continue; var wx=ox+(k%W)*cell, wy=oy+Math.floor(k/W)*cell, below=k+W<W*H&&!wall[k+W];
      if(below){ x.fillStyle="rgba(0,0,0,.28)"; x.fillRect(wx,wy+cell,cell,cell*.28); }
      var fg=x.createLinearGradient(wx,wy+cell-dep,wx,wy+cell); fg.addColorStop(0,"#5a3b20"); fg.addColorStop(1,"#3a2412"); x.fillStyle=fg; x.fillRect(wx,wy+cell-dep,cell,dep);
      var tg=x.createLinearGradient(wx,wy-dep,wx,wy+cell-dep); tg.addColorStop(0,"#c08a55"); tg.addColorStop(1,"#8d5f34"); x.fillStyle=tg; x.fillRect(wx,wy-dep,cell,cell);
      x.strokeStyle="rgba(60,35,15,.55)"; x.lineWidth=1; x.beginPath(); var bh=cell/3; for(var r=0;r<3;r++){ var yy=wy-dep+r*bh; x.moveTo(wx,yy+.5); x.lineTo(wx+cell,yy+.5); var off=(r+k)%2?cell/2:0; x.moveTo(wx+off+.5,yy); x.lineTo(wx+off+.5,yy+bh); } x.stroke();
      x.strokeStyle="rgba(255,225,180,.45)"; x.beginPath(); x.moveTo(wx+1,wy-dep+1.5); x.lineTo(wx+cell-1,wy-dep+1.5); x.stroke(); }
    BG.cv=oc; }
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    var bk=api.W+"|"+api.H+"|"+cell+"|"+ox+"|"+oy; if(BG.k!==bk){ BG.k=bk; bgBuild(); } c.drawImage(BG.cv,0,0,api.W,api.H);
    for(var i=0;i<W*H;i++){ var x=ox+(i%W)*cell, y=oy+Math.floor(i/W)*cell;
      if(wall[i]) continue;
      var gI=goals.indexOf(i); if(gI>=0){ c.save(); c.globalAlpha=.25+.15*Math.sin(t/300); c.fillStyle=COL?CC[gI%5]:"#fca5a5"; c.fillRect(x+2,y+2,cell-4,cell-4); c.restore(); c.strokeStyle=COL?CC[gI%5]:"#dc2626"; c.lineWidth=Math.max(3,cell*.1); c.lineCap="round"; c.beginPath(); c.moveTo(x+cell*.25,y+cell*.25); c.lineTo(x+cell*.75,y+cell*.75); c.moveTo(x+cell*.75,y+cell*.25); c.lineTo(x+cell*.25,y+cell*.75); c.stroke(); } }
    boxes.forEach(function(b,bi){ var tx=ox+(b%W)*cell, ty=oy+Math.floor(b/W)*cell; if(!bD[bi]) bD[bi]={x:tx,y:ty}; var bd=bD[bi]; bd.x+=(tx-bd.x)*Math.min(1,dt*18); bd.y+=(ty-bd.y)*Math.min(1,dt*18);
      var x=bd.x, y=bd.y, on=onGoal(bi), k=anim[b]?Math.min(1,(t-anim[b])/150):1, s=.92+.08*k, dd=dead(bi);
      c.save(); c.fillStyle="rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x+cell/2,y+cell*.92,cell*.42,cell*.1,0,0,7); c.fill(); c.restore();
      c.save(); c.translate(x+cell/2,y+cell/2); c.scale(s,s); at.draw(c,"crate",0,0,cell*.94,cell*.94);
      if(COL){ c.fillStyle=CC[bi%5]; c.globalAlpha=.55; c.fillRect(-cell*.47,-cell*.47,cell*.94,cell*.94); c.globalAlpha=1; c.strokeStyle=CC[bi%5]; c.lineWidth=3; c.strokeRect(-cell*.45,-cell*.45,cell*.9,cell*.9); }
      if(dd){ c.save(); c.globalAlpha=.35+.25*Math.sin(t/120); c.fillStyle="#dc2626"; c.fillRect(-cell*.47,-cell*.47,cell*.94,cell*.94); c.restore(); }
      if(hintM&&hintM.i===bi){ var hd=D[hintM.d], pu=Math.sin(t/140)*cell*.08; c.save(); c.strokeStyle="#fff"; c.shadowColor="#fde047"; c.shadowBlur=12; c.lineWidth=4; c.strokeRect(-cell*.48,-cell*.48,cell*.96,cell*.96); c.fillStyle="#fff"; c.translate(hd[0]*(cell*.62+pu),hd[1]*(cell*.62+pu)); c.rotate(Math.atan2(hd[1],hd[0])); c.beginPath(); c.moveTo(cell*.22,0); c.lineTo(-cell*.12,-cell*.18); c.lineTo(-cell*.12,cell*.18); c.closePath(); c.fill(); c.restore(); } if(on){ c.fillStyle="rgba(34,197,94,.35)"; c.fillRect(-cell*.47,-cell*.47,cell*.94,cell*.94); c.fillStyle="#fff"; c.font="900 "+Math.round(cell*.5)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("✓",0,2); } c.restore(); });
    var tpx=ox+(pl%W+.5)*cell, tpy=oy+(Math.floor(pl/W)+.5)*cell; if(!plD) plD={x:tpx,y:tpy}; plD.x+=(tpx-plD.x)*Math.min(1,dt*18); plD.y+=(tpy-plD.y)*Math.min(1,dt*18); var px=plD.x, py=plD.y;
    dust=dust.filter(function(o){ o.x+=o.vx*dt; o.y+=o.vy*dt; o.l-=dt*2; if(o.l<=0) return false; c.save(); c.globalAlpha=o.l*.6; c.fillStyle="#e7d8b8"; c.beginPath(); c.arc(o.x,o.y,3+(1-o.l)*6,0,7); c.fill(); c.restore(); return true; });
    c.save(); c.translate(px,py+Math.sin(t/200)*1.5); if(face<0) c.scale(-1,1); at.ds(c,"b_idle",0,-cell*.05,cell*.95); c.restore(); });
  hud();
  return {hint:function(){ var m=solve(); if(m){ hintM=m; SND.play("tick"); A.toast("💡 "+L("Chamakte teer wale dabbe ko us taraf dhakelo","Push the glowing box the way its arrow points")); }
      else A.toast(L("💡 Is haalat se hal nahi mila — ↩ Undo ya 🔄 Reset karo","💡 No solution from here — use ↩ Undo or 🔄 Reset")); }, resize:layout, wrap:api.w, off:function(){ window.removeEventListener("keydown",key); }};
}
var GAME=null;
A.games.bx={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"bx",key:"asb_bx",n:"Dabba Dhakelo",cls:"bxw",e:"📦",color:"#a16207",logo:"/brand/bx_logo.webp",bg:"/brand/bx_bg.webp",start:start,
  tag:"📦 "+K.L("Dabbe ❌ par dhakelo","Push the boxes onto ❌"),
  how:[K.L("Swipe ya neeche ke teer se chalo. Dabba sirf dhakel sakte ho (kheench nahi).","Swipe or use the arrows. You can only push boxes, not pull."),
       K.L("Har dabba laal ❌ par = level paar.","Every box on a red ❌ clears the level."),
       K.L("Kone me phansa dabba nahi nikalta — ↩ Undo ya 🔄 Reset karo.","A box stuck in a corner can't move — use ↩ Undo or 🔄 Reset."),
       K.L("Level 12 se 🎨 rang wale dabbe — apne rang ke ❌ par. 💡 Hint asli agla dhakka dikhata hai.","From level 12 🎨 coloured boxes go on their own colour. 💡 Hint shows the real next push."),
       K.L("Kam chaal = zyada ⭐. Har level hal hota hai (pakka).","Fewer moves = more ⭐. Every level is solvable.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start,gen:gen}};
})();
