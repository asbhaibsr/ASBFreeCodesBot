/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🚗 Gaadi Nikalo (v71) — blueprint ke 3 game ek me: Parking Jam + Traffic Escape + Block Escape (Lakdi Nikalo) — bas skin alag.
   6x6 me gaadiyan / bus / lakdi sirf apni seedh me khiskti hain. Laal gaadi (ya neela lakdi) ko daayein darwaze se bahar nikalo.
   Har level computer khud banata hai aur BFS se jaanchta hai ki hal ho sakta hai (kam se kam chaal pata) — levels kabhi khatam nahi.
   Undo, Hint (agli sahi chaal), Reset. Star = kitni kam chaal. Data sirf phone: localStorage "asb_pj". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var SK=[{n:"Parking",ic:"/brand/pj_icon.webp",bg:"/brand/pj_bg.webp",k:"car"},{n:"Traffic",ic:"/brand/te_icon.webp",bg:"/brand/te_bg.webp",k:"bus"},{n:"Lakdi",ic:"/brand/be_icon.webp",bg:"/brand/be_bg.webp",k:"wood"}];
var N=6, EXR=2;
/* v = [{h:1/0, l, x, y}] — v[0] = nikalne wali */
function occ(v){ var g=[]; for(var i=0;i<N*N;i++) g.push(-1); v.forEach(function(c,k){ for(var j=0;j<c.l;j++){ var x=c.x+(c.h?j:0), y=c.y+(c.h?0:j); g[y*N+x]=k; } }); return g; }
function moves(v){ var g=occ(v), out=[]; v.forEach(function(c,k){ var d; if(c.fix) return;
    for(d=1;;d++){ var x=c.h?c.x+c.l-1+d:c.x, y=c.h?c.y:c.y+c.l-1+d; if(x>=N||y>=N||g[y*N+x]>=0) break; out.push([k,d]); }
    for(d=1;;d++){ var x2=c.h?c.x-d:c.x, y2=c.h?c.y:c.y-d; if(x2<0||y2<0||g[y2*N+x2]>=0) break; out.push([k,-d]); } }); return out; }
function apply(v,m){ var n=v.map(function(c){ return {h:c.h,l:c.l,x:c.x,y:c.y,fix:c.fix}; }), c=n[m[0]]; if(c.h) c.x+=m[1]; else c.y+=m[1]; return n; }
function key(v){ var s=""; for(var i=0;i<v.length;i++) s+=String.fromCharCode(48+(v[i].h?v[i].x:v[i].y)); return s; }
function solve(v,lim){ lim=lim||40000; var q=[v], prev={}, k0=key(v); prev[k0]=null; var mv={}, qi=0;
  while(qi<q.length&&qi<lim){ var s=q[qi++], ks=key(s); if(s[0].x+s[0].l===N){ var path=[], k=ks; while(prev[k]!=null){ path.unshift(mv[k]); k=prev[k]; } return path; }
    var ms=moves(s); for(var i=0;i<ms.length;i++){ var n=apply(s,ms[i]), kn=key(n); if(kn in prev) continue; prev[kn]=ks; mv[kn]=ms[i]; q.push(n); } } return null; }
function gen(lv,R,kind){ var want=Math.min(28,4+Math.floor(lv*.55)), cnt=Math.min(13,6+Math.floor(lv/5)), best=null, bestL=-1, pB=kind==="bus"?(lv>10?.6:.5):(lv>10?.35:.22);   /* v115: Traffic = zyada lambi bus */
  var T0=Date.now(); for(var tries=0;tries<70&&(tries<6||Date.now()-T0<380);tries++){   /* v72: phone par atke nahi — 0.4 sec me sabse mushkil chuno */ var v=[{h:1,l:2,x:Math.floor(R()*2),y:EXR}], g=occ(v);
    for(var a=0;a<cnt*6&&v.length<cnt;a++){ var h=R()<.5?1:0, l=R()<pB?3:2, x=Math.floor(R()*(h?N-l+1:N)), y=Math.floor(R()*(h?N:N-l+1));
      if(h&&y===EXR) continue; var okp=true; for(var j=0;j<l;j++){ if(g[(y+(h?0:j))*N+x+(h?j:0)]>=0){ okp=false; break; } } if(!okp) continue;
      v.push({h:h,l:l,x:x,y:y}); g=occ(v); }
    /* v95: 🚧 L15+ patthar / cone — hilta nahi */
    if(lv>=15){ for(var f=0;f<(lv>=25?2:1);f++){ for(var tr=0;tr<30;tr++){ var fx=Math.floor(R()*N), fy=Math.floor(R()*N); if(fy===EXR||g[fy*N+fx]>=0) continue; v.push({h:1,l:1,x:fx,y:fy,fix:1}); g=occ(v); break; } } }
    var p=solve(v,25000); if(!p) continue; if(p.length>bestL){ best=v; bestL=p.length; } if(bestL>=want) break; }
  return {v:best,opt:bestL}; }
var CC=["#3b82f6","#22c55e","#f59e0b","#a855f7","#14b8a6","#ec4899","#eab308","#06b6d4","#84cc16","#f97316","#6366f1","#10b981"];
function start(api,lv){ var K=window.AGK, SND=api.SND, L=api.L, sk=SK.indexOf(api.skin)>=0?api.skin:SK[0], G0=gen(lv,sk.k==="car"?api.rng:K.rng(K.hash("pj:"+sk.k+":"+lv)),sk.k),     /* v115 (Asad: "3 in 1 me problem"): har duniya ke apne level — pehle Parking aur Traffic me ek jaise */ v=G0.v, opt=G0.opt, mv=0, hist=[], hint=null, out=0, done=false;
  /* v95 round 3: 🚧 L15+ na hilne wala cone · ⏱ L10+ chaal seemit (Best x2 + 6) · 💡 Hint aur ↩ Undo ab dukaan wale (shuru me 3 / 6) ·
     chhodne par gaadi khisak kar baithti hai, nikalte hi confetti aur horn */
  var BO=api.bo({hint:3,undo:6}), LIM=lv>=10?opt*2+6:0, snapO={}, conf=[];
  var cell, ox, oy, drag=null, smoke=[];
  function layout(){ cell=Math.max(12,Math.floor(Math.min((api.W-40)/N,(api.H-40)/N))); ox=(api.W-cell*N)/2-8; oy=(api.H-cell*N)/2; }
  layout();
  function hud(){ api.hud([["Level",api.lv],[L("Chaal","Moves"),LIM?mv+"/"+LIM:mv],["⭐ "+L("Best","Best"),opt]]);
    api.boosters([{k:"undo",e:"↩",n:"Undo",c:BO.undo,fn:function(){ if(!hist.length||done||BO.undo<=0) return; BO.undo--; v=hist.pop(); if(!LIM) mv++; SND.play("slide"); hint=null; hud(); }},{k:"hint",e:"💡",n:"Hint",c:BO.hint,fn:function(){ if(done||BO.hint<=0) return; BO.hint--; showHint(); hud(); }},{e:"🔄",n:"Reset",fn:function(){ if(done) return; v=G0.v; hist=[]; mv=0; hint=null; SND.play("click"); hud(); }}]); }
  function showHint(){ if(done) return; var p=solve(v,40000); if(p&&p.length){ hint={m:p[0],t:performance.now()}; SND.play("tick"); } }
  function at(px,py){ var x=Math.floor((px-ox)/cell), y=Math.floor((py-oy)/cell); if(x<0||y<0||x>=N||y>=N) return -1; return occ(v)[y*N+x]; }
  api.cv.addEventListener("pointerdown",function(e){ if(done) return; var p=api.pt(e), k=at(p[0],p[1]); if(k<0) return; var c=v[k], ms=moves(v).filter(function(m){ return m[0]===k; }), mn=0, mx=0;
    ms.forEach(function(m){ mn=Math.min(mn,m[1]); mx=Math.max(mx,m[1]); }); drag={k:k,s:c.h?p[0]:p[1],mn:mn,mx:mx,o:0}; SND.play("click"); });
  api.cv.addEventListener("pointermove",function(e){ if(!drag) return; var p=api.pt(e), c=v[drag.k], d=((c.h?p[0]:p[1])-drag.s)/cell; drag.o=Math.max(drag.mn,Math.min(drag.mx,d)); });
  function end(){ if(!drag) return; var d=Math.round(drag.o), k=drag.k; snapO[k]=(drag.o-d)*cell; drag=null; if(!d) return; hist.push(v); v=apply(v,[k,d]); mv++; hint=null; SND.play(sk.k==="wood"?"slide":"whoosh"); SND.vib(10); hud();
    if(v[0].x+v[0].l===N){ done=true; out=performance.now(); SND.play(sk.k==="wood"?"ok":"combo"); for(var q=0;q<50;q++) conf.push({x:ox+cell*N,y:oy+EXR*cell+cell/2,vx:(Math.random()-.2)*500,vy:(Math.random()-.5)*500,r:Math.random()*6,vr:(Math.random()-.5)*10,l:1.4,c:CC[q%CC.length]}); if(sk.k!=="wood") setTimeout(function(){ SND.play("whoosh"); },200); setTimeout(function(){ api.win(mv<=opt+1?3:mv<=Math.ceil(opt*1.6)+1?2:1,Math.max(10,(opt*30)-(mv-opt)*10+200)); },650); }
    else if(LIM&&mv>=LIM){ done=true; SND.play("bad"); setTimeout(function(){ api.lose(L("Chaal khatam — kam chaal me nikalo","Out of moves — try fewer moves")); },500); } }
  api.cv.addEventListener("pointerup",end); api.cv.addEventListener("pointercancel",end);
  function car(c,x,y,w,h,col,main,t){ var hz=w>h, r=Math.min(w,h)*.22; c.save();
    if(sk.k==="wood"){ var g=c.createLinearGradient(x,y,x,y+h); g.addColorStop(0,main?"#5eead4":"#d6a064"); g.addColorStop(1,main?"#0f766e":"#8a5a2b"); c.fillStyle=g; rr(c,x+3,y+3,w-6,h-6,r); c.fill(); c.lineWidth=3; c.strokeStyle=main?"#134e4a":"#5b3415"; c.stroke();
      c.strokeStyle=main?"rgba(255,255,255,.35)":"rgba(80,40,10,.35)"; c.lineWidth=2; for(var i=1;i<4;i++){ c.beginPath(); if(hz){ c.moveTo(x+8,y+h*i/4); c.bezierCurveTo(x+w*.3,y+h*i/4-4,x+w*.6,y+h*i/4+4,x+w-8,y+h*i/4); } else { c.moveTo(x+w*i/4,y+8); c.bezierCurveTo(x+w*i/4-4,y+h*.3,x+w*i/4+4,y+h*.6,x+w*i/4,y+h-8); } c.stroke(); }
      c.fillStyle="#3f2a14"; [[.18,.18],[.82,.18],[.18,.82],[.82,.82]].forEach(function(q){ c.beginPath(); c.arc(x+w*q[0],y+h*q[1],3,0,7); c.fill(); }); c.restore(); return; }
    /* gaadi / bus — upar se */
    c.fillStyle="rgba(0,0,0,.3)"; rr(c,x+6,y+8,w-8,h-8,r); c.fill();
    var g2=c.createLinearGradient(x,y,hz?x:x+w,hz?y+h:y); g2.addColorStop(0,lighten(col)); g2.addColorStop(1,col); c.fillStyle=g2; rr(c,x+4,y+4,w-8,h-8,r); c.fill(); c.lineWidth=3; c.strokeStyle="rgba(0,0,0,.45)"; c.stroke();
    c.fillStyle="#111827"; var wl=Math.min(w,h)*.18; /* pahiye */
    if(hz){ [x+w*.2,x+w*.8].forEach(function(px){ c.fillRect(px-wl,y+1,wl*2,6); c.fillRect(px-wl,y+h-7,wl*2,6); }); } else { [y+h*.2,y+h*.8].forEach(function(py){ c.fillRect(x+1,py-wl,6,wl*2); c.fillRect(x+w-7,py-wl,6,wl*2); }); }
    c.fillStyle="rgba(186,230,253,.9)"; /* sheesha */
    var bus=(hz?w:h)>cell*2.5;
    if(bus){ for(var k=0;k<5;k++){ if(hz) rr(c,x+w*(.1+k*.17),y+h*.22,w*.12,h*.56,4); else rr(c,x+w*.22,y+h*(.1+k*.17),w*.56,h*.12,4); c.fill(); } }
    else { if(hz){ rr(c,x+w*.62,y+h*.2,w*.16,h*.6,5); c.fill(); rr(c,x+w*.18,y+h*.24,w*.12,h*.52,5); c.fill(); c.fillStyle=lighten(col); rr(c,x+w*.33,y+h*.22,w*.27,h*.56,6); c.fill(); }
      else { rr(c,x+w*.2,y+h*.22,w*.6,h*.16,5); c.fill(); rr(c,x+w*.24,y+h*.7,w*.52,h*.12,5); c.fill(); c.fillStyle=lighten(col); rr(c,x+w*.22,y+h*.4,w*.56,h*.27,6); c.fill(); } }
    if(main){ c.fillStyle="#fff"; c.font="900 "+Math.round(Math.min(w,h)*.3)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("ASB",x+w*.47,y+h/2); }
    c.fillStyle="#fde68a"; if(hz){ c.fillRect(x+w-10,y+h*.18,4,h*.16); c.fillRect(x+w-10,y+h*.66,4,h*.16); } else { c.fillRect(x+w*.18,y+h-10,w*.16,4); c.fillRect(x+w*.66,y+h-10,w*.16,4); }
    c.restore(); }
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    /* board */ c.save(); var bc=sk.k==="wood"?["#7c4a1e","#4a2a0e"]:["#3f4652","#22262e"]; var gb=c.createLinearGradient(0,oy,0,oy+cell*N); gb.addColorStop(0,bc[0]); gb.addColorStop(1,bc[1]);
    c.fillStyle="rgba(0,0,0,.35)"; rr(c,ox-12,oy-12,cell*N+24,cell*N+24,20); c.fill(); c.fillStyle=gb; rr(c,ox-6,oy-6,cell*N+12,cell*N+12,16); c.fill();
    c.strokeStyle=sk.k==="wood"?"rgba(0,0,0,.25)":"rgba(255,255,255,.35)"; c.lineWidth=2; c.setLineDash(sk.k==="wood"?[]:[10,8]);
    for(var i=1;i<N;i++){ c.beginPath(); c.moveTo(ox+i*cell,oy); c.lineTo(ox+i*cell,oy+cell*N); c.stroke(); c.beginPath(); c.moveTo(ox,oy+i*cell); c.lineTo(ox+cell*N,oy+i*cell); c.stroke(); } c.setLineDash([]);
    /* darwaza */ c.fillStyle=sk.k==="wood"?"#14b8a6":"#22c55e"; var ey=oy+EXR*cell; rr(c,ox+cell*N+2,ey+6,14,cell-12,6); c.fill(); c.font="900 18px system-ui"; c.fillStyle="#fff"; c.textAlign="center"; c.fillText("➜",ox+cell*N+24,ey+cell/2+6);
    c.restore();
    v.forEach(function(cv,k){ var dx=0, dy=0; if(drag&&drag.k===k){ if(cv.h) dx=drag.o*cell; else dy=drag.o*cell; }
      if(snapO[k]){ snapO[k]*=Math.max(0,1-dt*14); if(Math.abs(snapO[k])<.3) snapO[k]=0; if(cv.h) dx+=snapO[k]; else dy+=snapO[k]; }
      if(cv.fix){ var fxp=ox+cv.x*cell+cell/2, fyp=oy+cv.y*cell+cell/2; c.save(); c.fillStyle="rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(fxp+3,fyp+cell*.3,cell*.32,cell*.1,0,0,7); c.fill(); c.font=Math.round(cell*.7)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(sk.k==="wood"?"🪨":"🚧",fxp,fyp); c.restore(); return; }
      if(done&&k===0) dx+=Math.min(cell*4,(t-out)/1000*cell*10);
      var w=(cv.h?cv.l:1)*cell, h=(cv.h?1:cv.l)*cell, x=ox+cv.x*cell+dx, y=oy+cv.y*cell+dy, col=k===0?"#ef4444":CC[(k*5+lv)%CC.length];
      if(done&&k===0&&t-out<1200&&Math.random()<.6) smoke.push({x:x+4,y:y+h*.5+(Math.random()-.5)*h*.3,vx:-40-Math.random()*60,vy:(Math.random()-.5)*30,r:cell*.12,l:1}); /* v104: nikalte waqt dhuaan + raftaar ki lakeer */
      if(done&&k===0&&t-out<900){ c.save(); c.globalAlpha=.5; c.strokeStyle="#fff"; c.lineWidth=2; for(var sl=0;sl<4;sl++){ var ly=y+h*(.2+sl*.2); c.beginPath(); c.moveTo(x-cell*.2-sl*6,ly); c.lineTo(x-cell*(.8+sl*.15),ly); c.stroke(); } c.restore(); }
      car(c,x,y,w,h,col,k===0,t);
      if(hint&&hint.m[0]===k){ c.save(); c.globalAlpha=.6+Math.sin(t/120)*.35; c.strokeStyle="#fde047"; c.lineWidth=5; rr(c,x+2,y+2,w-4,h-4,12); c.stroke(); c.restore();
        var tx=cv.h?(hint.m[1]>0?x+w+cell*.3:x-cell*.3):x+w/2, ty=cv.h?y+h/2:(hint.m[1]>0?y+h+cell*.3:y-cell*.3);
        c.save(); c.fillStyle="#fde047"; c.strokeStyle="rgba(0,0,0,.6)"; c.lineWidth=4; c.font="900 30px system-ui"; c.textAlign="center"; c.textBaseline="middle"; var ar=cv.h?(hint.m[1]>0?"➜":"⬅"):(hint.m[1]>0?"⬇":"⬆"); c.strokeText(ar,tx,ty); c.fillText(ar,tx,ty); c.restore(); } });
    smoke=smoke.filter(function(o){ o.x+=o.vx*dt; o.y+=o.vy*dt; o.r+=dt*cell*.35; o.l-=dt*1.6; if(o.l<=0) return false; c.save(); c.globalAlpha=o.l*.45; c.fillStyle="#e5e7eb"; c.beginPath(); c.arc(o.x,o.y,o.r,0,7); c.fill(); c.restore(); return true; });
    conf=conf.filter(function(o){ o.vy+=500*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.r+=o.vr*dt; o.l-=dt*.8; if(o.l<=0) return false; c.save(); c.globalAlpha=Math.min(1,o.l); c.translate(o.x,o.y); c.rotate(o.r); c.fillStyle=o.c; c.fillRect(-5,-3,10,6); c.restore(); return true; }); });
  if(LIM) setTimeout(function(){ A.toast("⏱ "+L("Sirf "+LIM+" chaal milengi!","Only "+LIM+" moves!")); },500);
  hud();
  return {hint:showHint, resize:layout, wrap:api.w};
}
function lighten(h){ var n=parseInt(h.slice(1),16), r=Math.min(255,(n>>16)+60), g=Math.min(255,(n>>8&255)+60), b=Math.min(255,(n&255)+60); return "rgb("+r+","+g+","+b+")"; }
function rr(c,x,y,w,h,r){ w=Math.max(1,w); h=Math.max(1,h); r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
var GAME=null;
A.games.pj={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"pj",key:"asb_pj",n:"Gaadi Nikalo",cls:"pjw",e:"🚗",color:"#f97316",logo:"/brand/pj_logo.webp",bg:"/brand/pj_bg.webp",skins:SK,start:start,
  tag:"🚗 "+K.L("Laal gaadi ko bahar nikalo","Get the red car out"),
  how:[K.L("Gaadi ko ungli se uski seedh me khiskao (aadi wali daayein-baayein, khadi wali upar-neeche).","Drag a vehicle along its own direction."),
       K.L("Laal ASB gaadi (Lakdi me neela dabba) ko daayein ➜ darwaze se bahar nikalo.","Slide the red ASB car (teal block in Wood) out of the ➜ exit."),
       K.L("Kam chaal = zyada star. ⭐ Best = sabse kam mumkin chaal.","Fewer moves = more stars. ⭐ Best is the minimum possible."),
       K.L("💡 Hint agli sahi chaal dikhata hai · ↩ Undo · 🔄 Reset.","💡 Hint shows the next right move · ↩ Undo · 🔄 Reset."),
       K.L("L10 se ⏱ chaal seemit, L15 se 🚧 cone jo hilta nahi.","From L10 moves are limited, from L15 a 🚧 cone that never moves."),
       K.L("Home par Parking / Traffic / Lakdi duniya chuno — Traffic me lambi bus bhi.","Pick Parking / Traffic / Wood on the home screen.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start,gen:gen,solve:solve}};
})();
