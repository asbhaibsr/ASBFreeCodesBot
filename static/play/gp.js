/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ⛳ Gend Maaro (v71) — blueprint ke Mini Golf + Pool Master ek game me (2 duniya, ek hi gend wali physics).
   Gend se peeche ki taraf kheencho (jitna lamba utni taaqat), chhodo = shot. Dotted line nishana dikhati hai.
   ⛳ Golf: kam shot me chhed me daalo (💧 paani = +1 shot, ret = dheemi). 🎱 Pool: saari gend pocket karo, safed gend andar = +1 shot.
   Data sirf phone: localStorage "asb_gp". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var SK=[{n:"Golf",k:"golf",ic:"/brand/gp_icon.webp",bg:"/brand/gp_bg.webp",logo:"/brand/gp_logo.webp"},{n:"Pool",k:"pool",ic:"/brand/gq_icon.webp",bg:"/brand/gq_bg.webp",logo:"/brand/gq_logo.webp"}];
var BC=["#facc15","#2563eb","#ef4444","#7c3aed","#f97316","#16a34a","#7f1d1d","#111827","#eab308","#1d4ed8","#dc2626","#6d28d9","#ea580c","#15803d","#991b1b"];
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function start(api,lv){ var SND=api.SND, L=api.L, R=api.rng, sk=SK.indexOf(api.skin)>=0?api.skin:SK[0], GOLF=sk.k==="golf";
  var K=window.AGK, AG=GOLF?K.atlas("/brand/ag_golf.webp?v=1",{"grass":[0,0,256,233],"hole":[258,0,172,200],"ball":[432,0,196,200],"mill":[630,0,186,200],"bumper":[818,0,200,182],"water":[1020,0,200,170],"sand":[1222,0,200,140],"wall_c":[1424,0,200,119],"wall_s":[1626,0,200,85],"wall_l":[1828,0,200,60]}):K.atlas("/brand/ag_pool.webp?v=1",{"table":[0,0,720,454],"b0":[722,0,91,96],"b1":[815,0,92,96],"b2":[909,0,92,96],"b3":[1003,0,90,96],"b4":[1095,0,95,96],"b5":[1192,0,93,96],"b6":[1287,0,89,96],"b7":[1378,0,83,96],"b8":[1463,0,87,96],"b9":[1552,0,91,96],"b10":[1645,0,91,96],"b11":[1738,0,91,96],"b12":[1831,0,90,96],"b13":[1923,0,89,96],"b14":[0,456,91,96],"b15":[93,456,90,96],"cue":[185,456,900,44]}), GP=null;   /* v74: Asad ki tasveerein */
  var W, H, T, balls=[], holes=[], walls=[], water=[], sand=[], shots=0, par, done=false, aim=null, moving=false, cue, start0, potted=0, need=0, maxShots;
  function setup(){ W=api.W; H=api.H; var m=14; T={x:m,y:m,w:W-2*m,h:H-2*m}; var r=Math.max(8,Math.min(13,W/34));
    if(GOLF){ cue={x:T.x+T.w/2,y:T.y+T.h*.86,vx:0,vy:0,r:r*.85,c:"#fff",cue:1}; balls=[cue]; start0={x:cue.x,y:cue.y};
      holes=[{x:T.x+T.w*(.25+R()*.5),y:T.y+T.h*(.1+R()*.12),r:r*1.5}];
      var nw=Math.min(6,Math.floor(lv/2)); for(var i=0;i<nw;i++){ var horiz=R()<.6, len=T.w*(.25+R()*.35), x=T.x+R()*(T.w-len), y=T.y+T.h*(.28+R()*.42); walls.push(horiz?{x:x,y:y,w:len,h:12}:{x:T.x+R()*(T.w-12),y:y-len*.4,w:12,h:len*.8}); }
      if(lv>3) for(i=0;i<Math.min(3,Math.floor(lv/4));i++) water.push({x:T.x+R()*T.w*.7,y:T.y+T.h*(.3+R()*.4),w:T.w*(.15+R()*.15),h:T.h*(.05+R()*.05)});
      if(lv>2) for(i=0;i<Math.min(3,Math.floor(lv/3));i++) sand.push({x:T.x+R()*T.w*.75,y:T.y+T.h*(.2+R()*.55),w:T.w*(.15+R()*.12),h:T.h*(.06+R()*.06)});
      walls=walls.filter(function(w){ return !(holes[0].x>w.x-20&&holes[0].x<w.x+w.w+20&&holes[0].y>w.y-20&&holes[0].y<w.y+w.h+20)&&!(cue.y>w.y-30&&cue.y<w.y+w.h+30); });
      par=2+Math.floor(walls.length/2)+water.length; if(lv>=8){ walls.filter(function(w){ return w.w>w.h; }).slice(0,lv>=16?2:1).forEach(function(w){ w.mv={a:w.x,amp:T.w*.22,sp:1.1+Math.min(1.2,lv*.03),ph:R()*6}; }); par+=1; }   /* v72: hilti deewar (net search: mini golf moving obstacles) */ maxShots=par+4; }
    else { var pr=r*1.6; holes=[[0,0],[.5,-.01],[1,0],[0,1],[.5,1.01],[1,1]].map(function(q){ return {x:T.x+q[0]*T.w,y:T.y+q[1]*T.h,r:pr}; });
      cue={x:T.x+T.w/2,y:T.y+T.h*.78,vx:0,vy:0,r:r,c:"#fff",cue:1}; balls=[cue]; start0={x:cue.x,y:cue.y};
      need=Math.min(15,3+Math.floor(lv/2)); var rows=1, k=0, cx=T.x+T.w/2, cy=T.y+T.h*.28;
      while(k<need){ for(var j=0;j<rows&&k<need;j++){ balls.push({x:cx+(j-(rows-1)/2)*r*2.05,y:cy-(rows-1)*r*1.8,vx:0,vy:0,r:r,c:BC[k%BC.length],n:k+1}); k++; } rows++; }
      maxShots=need+3+Math.max(0,6-Math.floor(lv/3)); par=Math.ceil(need*.7)+1; } }
  setup();
  /* v95 round 3: 🎯 Lambi line booster (agle 2 shot ka poora raasta, takkar ke saath) · ➕ Ek shot booster · ⭐ Golf me sitaare (+50) ·
     🌀 L10+ golf me portal jodi · 🎱 ek shot me kai gend = ⚡ COMBO · gend ki lakeer, chhed me lehar */
  var BO=api.bo({guide:2,shot:1}), guideN=0, stars=[], portals=[], pcool=0, trail=[], potShot=0, bonus=0, rip=[], texts=[];
  if(GOLF){ for(var si=0;si<3;si++){ for(var tr=0;tr<30;tr++){ var sx=T.x+T.w*(.1+R()*.8), sy=T.y+T.h*(.2+R()*.55), ok=walls.every(function(w){ return !(sx>w.x-18&&sx<w.x+w.w+18&&sy>w.y-18&&sy<w.y+w.h+18); })&&water.every(function(w){ return !inR({x:sx,y:sy},w); }); if(ok){ stars.push({x:sx,y:sy}); break; } } }
    if(lv>=10){ var py1=T.y+T.h*(.55+R()*.15), py2=T.y+T.h*(.18+R()*.12); portals=[{x:T.x+T.w*(R()<.5?.15:.85),y:py1},{x:T.x+T.w*(R()<.5?.2:.8),y:py2}]; } }
  function simPath(vx,vy){ var b={x:cue.x,y:cue.y,vx:vx,vy:vy,r:cue.r}, pts=[[b.x,b.y]], dt=1/120;
    for(var n=0;n<900;n++){ var fr=GOLF?(sand.some(function(s2){ return inR(b,s2); })?3.2:1.1):0.9; b.vx*=Math.max(0,1-fr*dt); b.vy*=Math.max(0,1-fr*dt); if(Math.hypot(b.vx,b.vy)<8) break; b.x+=b.vx*dt; b.y+=b.vy*dt;
      if(b.x<T.x+b.r){ b.x=T.x+b.r; b.vx=Math.abs(b.vx)*.85; } if(b.x>T.x+T.w-b.r){ b.x=T.x+T.w-b.r; b.vx=-Math.abs(b.vx)*.85; } if(b.y<T.y+b.r){ b.y=T.y+b.r; b.vy=Math.abs(b.vy)*.85; } if(b.y>T.y+T.h-b.r){ b.y=T.y+T.h-b.r; b.vy=-Math.abs(b.vy)*.85; }
      walls.forEach(function(w){ var cx=Math.max(w.x,Math.min(b.x,w.x+w.w)), cy=Math.max(w.y,Math.min(b.y,w.y+w.h)), dx=b.x-cx, dy=b.y-cy, d=Math.hypot(dx,dy); if(d<b.r&&d>0){ var nx=dx/d, ny=dy/d; b.x=cx+nx*b.r; b.y=cy+ny*b.r; var dot=b.vx*nx+b.vy*ny; if(dot<0){ b.vx-=1.8*dot*nx; b.vy-=1.8*dot*ny; } } });
      if(!GOLF&&balls.some(function(o){ return !o.cue&&!o.in&&Math.hypot(o.x-b.x,o.y-b.y)<o.r+b.r; })){ pts.push([b.x,b.y]); break; }
      if(holes.some(function(h){ return Math.hypot(b.x-h.x,b.y-h.y)<h.r*.85; })){ pts.push([b.x,b.y]); break; }
      if(n%4===0) pts.push([b.x,b.y]); } return pts; }
  function hud(){ api.hud(GOLF?[["Level",api.lv],["⛳ Shot",shots+"/"+maxShots],["Par",par]]:[["Level",api.lv],["🎱",potted+"/"+need],[L("Shot","Shots"),shots+"/"+maxShots]]);
    api.boosters([{k:"guide",e:"🎯",n:L("Lambi line","Long aim"),c:BO.guide,on:guideN>0,fn:function(){ if(done||BO.guide<=0||guideN>0) return; BO.guide--; guideN=2; SND.play("tick"); hud(); }},
      {k:"shot",e:"➕",n:L("Ek shot","+1 shot"),c:BO.shot,fn:function(){ if(done||BO.shot<=0) return; BO.shot--; maxShots++; SND.play("coin"); A.toast("➕ "+L("Ek shot aur!","One more shot!")); hud(); }}]); }
  api.cv.addEventListener("pointerdown",function(e){ if(done||moving) return; var p=api.pt(e); aim={x0:p[0],y0:p[1],x:p[0],y:p[1]}; });
  api.cv.addEventListener("pointermove",function(e){ if(!aim) return; var p=api.pt(e); aim.x=p[0]; aim.y=p[1]; });
  api.cv.addEventListener("pointerup",function(){ if(!aim) return; var dx=aim.x0-aim.x, dy=aim.y0-aim.y, d=Math.hypot(dx,dy); aim=null; if(d<12||done||moving) return;
    var pw=Math.min(1,d/(Math.min(W,H)*.45)), sp=pw*(GOLF?1300:1600); cue.vx=dx/d*sp; cue.vy=dy/d*sp; shots++; moving=true; potShot=0; trail=[]; if(guideN>0){ guideN--; } SND.play(GOLF?"whoosh":"clang"); SND.vib(15); hud(); });
  function inR(b,q){ return b.x>q.x&&b.x<q.x+q.w&&b.y>q.y&&b.y<q.y+q.h; }
  function step(dt){ var any=false;
    balls.forEach(function(b){ if(b.in) return; var fr=GOLF?(sand.some(function(s){ return inR(b,s); })?3.2:1.1):0.9; b.vx*=Math.max(0,1-fr*dt); b.vy*=Math.max(0,1-fr*dt); if(Math.hypot(b.vx,b.vy)<8){ b.vx=0; b.vy=0; } else any=true;
      b.x+=b.vx*dt; b.y+=b.vy*dt;
      if(b.x<T.x+b.r){ b.x=T.x+b.r; b.vx=Math.abs(b.vx)*.85; SND.play("tick"); } if(b.x>T.x+T.w-b.r){ b.x=T.x+T.w-b.r; b.vx=-Math.abs(b.vx)*.85; SND.play("tick"); }
      if(b.y<T.y+b.r){ b.y=T.y+b.r; b.vy=Math.abs(b.vy)*.85; SND.play("tick"); } if(b.y>T.y+T.h-b.r){ b.y=T.y+T.h-b.r; b.vy=-Math.abs(b.vy)*.85; SND.play("tick"); }
      walls.forEach(function(w){ var cx=Math.max(w.x,Math.min(b.x,w.x+w.w)), cy=Math.max(w.y,Math.min(b.y,w.y+w.h)), dx=b.x-cx, dy=b.y-cy, d=Math.hypot(dx,dy); if(d<b.r&&d>0){ var nx=dx/d, ny=dy/d; b.x=cx+nx*b.r; b.y=cy+ny*b.r; var dot=b.vx*nx+b.vy*ny; if(dot<0){ b.vx-=1.8*dot*nx; b.vy-=1.8*dot*ny; SND.play("tick"); } } });
      holes.forEach(function(h){ var d=Math.hypot(b.x-h.x,b.y-h.y), v=Math.hypot(b.vx,b.vy); if(d<h.r*.85&&(!GOLF||v<900)){ b.in=performance.now(); b.vx=b.vy=0; SND.play("pop"); SND.vib(30);
        if(b.cue&&!GOLF){ setTimeout(function(){ b.in=0; b.x=start0.x; b.y=start0.y; shots++; hud(); A.toast("⚠️ "+L("Safed gend andar — +1 shot","Cue ball potted — +1 shot")); },500); }
        else if(!b.cue){ potted++; potShot++; SND.play("ok"); hud(); } rip.push({x:h.x,y:h.y,t:0}); } else if(GOLF&&d<h.r*1.6&&v<900){ b.vx+=(h.x-b.x)*2*dt*60; b.vy+=(h.y-b.y)*2*dt*60; } });
      if(GOLF&&b.cue&&water.some(function(w){ return inR(b,w); })&&!b.in){ b.vx=b.vy=0; b.x=start0.x; b.y=start0.y; shots++; SND.play("bad"); A.toast("💧 "+L("Paani me! +1 shot","Water! +1 shot")); hud(); } });
    if(GOLF&&!cue.in){ for(var si=stars.length-1;si>=0;si--){ if(Math.hypot(stars[si].x-cue.x,stars[si].y-cue.y)<cue.r+12){ var st0=stars.splice(si,1)[0]; bonus+=50; SND.play("star"); texts.push({x:st0.x,y:st0.y,t:"⭐ +50",a:1}); } }
      if(portals.length){ pcool=Math.max(0,pcool-dt); if(!pcool) for(var pi=0;pi<2;pi++){ var P0=portals[pi], P1=portals[1-pi]; if(Math.hypot(P0.x-cue.x,P0.y-cue.y)<cue.r+12){ cue.x=P1.x; cue.y=P1.y; pcool=.6; SND.play("whoosh"); rip.push({x:P1.x,y:P1.y,t:0}); break; } } } }
    for(var i=0;i<balls.length;i++) for(var j=i+1;j<balls.length;j++){ var a=balls[i], b2=balls[j]; if(a.in||b2.in) continue; var dx=b2.x-a.x, dy=b2.y-a.y, d=Math.hypot(dx,dy), mn=a.r+b2.r; if(d<mn&&d>0){ var nx=dx/d, ny=dy/d, ov=(mn-d)/2; a.x-=nx*ov; a.y-=ny*ov; b2.x+=nx*ov; b2.y+=ny*ov;
        var dv=(a.vx-b2.vx)*nx+(a.vy-b2.vy)*ny; if(dv>0){ a.vx-=dv*nx*.96; a.vy-=dv*ny*.96; b2.vx+=dv*nx*.96; b2.vy+=dv*ny*.96; if(dv>60) SND.play("clang"); } } }
    return any; }
  api.loop(function(dt,t){ var c=api.c; walls.forEach(function(w){ if(w.mv) w.x=Math.max(T.x,Math.min(T.x+T.w-w.w,w.mv.a+Math.sin(performance.now()/1000*w.mv.sp+w.mv.ph)*w.mv.amp)); }); if(api.W!==W||api.H!==H){ /* size badla — level dobara nahi banate */ W=api.W; H=api.H; } c.clearRect(0,0,W,H);
    if(moving){ var sub=4, any=false; for(var k=0;k<sub;k++) any=step(dt/sub)||any; if(!cue.in){ trail.push([cue.x,cue.y]); if(trail.length>26) trail.shift(); } if(!any){ moving=false;
        if(!GOLF&&potShot>=2){ var cb=potShot*potShot*15; bonus+=cb; texts.push({x:W/2,y:H*.4,t:"⚡ COMBO x"+potShot+" +"+cb,a:1}); SND.play("combo"); } if(start0&&GOLF&&!cue.in){ start0={x:cue.x,y:cue.y}; }
        if(GOLF&&cue.in&&!done){ done=true; SND.play("combo"); try{ api.fx.burst(cue.x,cue.y,"#fde047",26); api.fx.burst(cue.x,cue.y,"#ffffff",12); api.fx.shake(.35); api.fx.text(cue.x,cue.y-40,shots<=par-1?"🦅 BIRDIE!":shots<=par?"⛳ PAR!":L("Andar!","In!"),"#fde047",1); }catch(e){} setTimeout(function(){ api.win(shots<=par?3:shots<=par+2?2:1,Math.max(50,(maxShots-shots)*60+100+bonus),shots<=par-1?"🦅 Birdie!":shots<=par?"⛳ Par":""); },500); }
        else if(!GOLF&&potted>=need&&!done){ done=true; SND.play("combo"); setTimeout(function(){ api.win(shots<=par?3:shots<=par+3?2:1,potted*50+(maxShots-shots)*30+bonus); },500); }
        else if(!done&&shots>=maxShots){ done=true; setTimeout(function(){ api.lose(GOLF?L("Shot khatam","Out of shots"):L("Shot khatam — gend bachi","Out of shots")); },400); } } }
    /* maidan */ c.save(); if(GOLF){ c.save(); c.shadowColor="rgba(0,0,0,.4)"; c.shadowBlur=20; c.shadowOffsetY=10; c.fillStyle="#065f46"; rr(c,T.x-8,T.y-8,T.w+16,T.h+16,22); c.fill(); c.restore(); var g=c.createLinearGradient(0,T.y,0,T.y+T.h); g.addColorStop(0,"#4ade80"); g.addColorStop(1,"#16a34a"); c.fillStyle=g; rr(c,T.x,T.y,T.w,T.h,16); c.fill();
        if(!GP&&K.ok(AG.img)&&AG.F.grass){ try{ var oc=document.createElement("canvas"), gf=AG.F.grass; oc.width=160; oc.height=160; oc.getContext("2d").drawImage(AG.img,gf[0]+gf[2]*.04,gf[1]+gf[3]*.04,gf[2]*.92,gf[3]*.92,0,0,160,160); GP=c.createPattern(oc,"repeat"); }catch(e){ GP=0; } }
        if(GP){ c.save(); rr(c,T.x,T.y,T.w,T.h,16); c.clip(); c.globalAlpha=.85; c.fillStyle=GP; c.fillRect(T.x,T.y,T.w,T.h); c.restore(); }
        else { c.globalAlpha=.08; c.fillStyle="#fff"; for(var y=T.y;y<T.y+T.h;y+=40) c.fillRect(T.x,y,T.w,20); c.globalAlpha=1; }
        /* v101 (Asad: realistic): kati ghaas ki dhaariyan (ek halki, ek gehri) + kinare par andar ki chhaya */
        c.save(); rr(c,T.x,T.y,T.w,T.h,16); c.clip(); for(var sy=0,si=0;sy<T.h;sy+=34,si++){ c.fillStyle=si%2?"rgba(0,40,10,.09)":"rgba(255,255,255,.07)"; c.fillRect(T.x,T.y+sy,T.w,34); }
        var ish=c.createLinearGradient(0,T.y,0,T.y+22); ish.addColorStop(0,"rgba(0,0,0,.28)"); ish.addColorStop(1,"rgba(0,0,0,0)"); c.fillStyle=ish; c.fillRect(T.x,T.y,T.w,22); c.restore();
        sand.forEach(function(s){ if(!AG.draw(c,"sand",s.x+s.w/2,s.y+s.h/2,s.w*1.18,s.h*1.9)){ c.fillStyle="#fde68a"; rr(c,s.x,s.y,s.w,s.h,s.h/2); c.fill(); } });
        water.forEach(function(w){ if(!AG.draw(c,"water",w.x+w.w/2,w.y+w.h/2,w.w*1.2,w.h*2)){ c.fillStyle="#38bdf8"; rr(c,w.x,w.y,w.w,w.h,w.h/2); c.fill(); } });
        walls.forEach(function(w){ var hz=w.w>=w.h, ln=hz?w.w:w.h, th=(hz?w.h:w.w)*2.3; if(!AG.draw(c,w.mv?"wall_s":"wall_l",w.x+w.w/2,w.y+w.h/2,ln*1.06,th,1,hz?0:Math.PI/2)){ c.fillStyle="#78350f"; rr(c,w.x,w.y,w.w,w.h,5); c.fill(); } }); }
      else if(K.ok(AG.img)){ var mg=Math.min(T.w,T.h)*.075; AG.draw(c,"table",T.x+T.w/2,T.y+T.h/2,T.h+mg*2.1,T.w+mg*2.1,1,Math.PI/2); }
      else { c.fillStyle="#78350f"; rr(c,T.x-12,T.y-12,T.w+24,T.h+24,20); c.fill(); var g2=c.createRadialGradient(W/2,H/2,20,W/2,H/2,H*.7); g2.addColorStop(0,"#15803d"); g2.addColorStop(1,"#14532d"); c.fillStyle=g2; c.fillRect(T.x,T.y,T.w,T.h);
        c.strokeStyle="rgba(255,255,255,.2)"; c.lineWidth=2; c.beginPath(); c.moveTo(T.x,T.y+T.h*.78); c.lineTo(T.x+T.w,T.y+T.h*.78); c.stroke(); }
    holes.forEach(function(h){ if(GOLF&&K.ok(AG.img)){ var SW=h.r*6, SH=SW*358/307; AG.draw(c,"hole",h.x+(.5-.43)*SW,h.y+(.5-.8)*SH,SW,SH); return; } c.fillStyle=GOLF?"#0b0b0b":"rgba(0,0,0,.55)"; c.beginPath(); c.arc(h.x,h.y,h.r,0,7); c.fill(); if(GOLF){ c.fillStyle="#fff"; c.fillRect(h.x-1,h.y-46,3,46); c.fillStyle="#ef4444"; c.beginPath(); c.moveTo(h.x+2,h.y-46); c.lineTo(h.x+26,h.y-38); c.lineTo(h.x+2,h.y-30); c.fill(); } }); c.restore();
    portals.forEach(function(P0,pi){ c.save(); c.translate(P0.x,P0.y); c.rotate(t/400*(pi?-1:1)); for(var q=0;q<3;q++){ c.strokeStyle=pi?"rgba(249,115,22,.85)":"rgba(56,189,248,.85)"; c.lineWidth=3; c.beginPath(); c.arc(0,0,10+q*5,q,q+4.2); c.stroke(); } c.restore(); });
    stars.forEach(function(st0){ c.save(); c.translate(st0.x,st0.y+Math.sin(t/300+st0.x)*2); c.rotate(Math.sin(t/500)*.3); c.font="18px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("⭐",0,0); c.restore(); });
    if(trail.length>1){ c.save(); c.lineCap="round"; for(var ti=1;ti<trail.length;ti++){ c.globalAlpha=ti/trail.length*.5; c.strokeStyle="#fff"; c.lineWidth=cue.r*.9*ti/trail.length; c.beginPath(); c.moveTo(trail[ti-1][0],trail[ti-1][1]); c.lineTo(trail[ti][0],trail[ti][1]); c.stroke(); } c.restore(); }
    rip=rip.filter(function(r0){ r0.t+=dt*2; if(r0.t>=1) return false; c.save(); c.globalAlpha=1-r0.t; c.strokeStyle="#fff"; c.lineWidth=3; c.beginPath(); c.arc(r0.x,r0.y,10+r0.t*30,0,7); c.stroke(); c.restore(); return true; });
    balls.forEach(function(b){ if(b.in&&(t-b.in>300||b.cue&&!GOLF&&t-b.in>300)) return; var k=b.in?(t-b.in)/300:0; c.save(); c.translate(b.x,b.y); c.scale(1-k*.6,1-k*.6);
      if(K.ok(AG.img)){ var nm=GOLF?"ball":(b.cue?"b0":"b"+(b.n||8)); if(AG.F[nm]){ c.fillStyle="rgba(0,0,0,.28)"; c.beginPath(); c.arc(3,4,b.r,0,7); c.fill(); AG.draw(c,nm,0,0,b.r*2.2,b.r*2.2); c.restore(); return; } }
      c.fillStyle="rgba(0,0,0,.3)"; c.beginPath(); c.arc(3,4,b.r,0,7); c.fill(); var gg=c.createRadialGradient(-b.r*.35,-b.r*.35,1,0,0,b.r); gg.addColorStop(0,"#fff"); gg.addColorStop(.25,b.c); gg.addColorStop(1,b.cue?"#cbd5e1":"rgba(0,0,0,.55)"); c.fillStyle=b.c; c.beginPath(); c.arc(0,0,b.r,0,7); c.fill(); c.fillStyle=gg; c.beginPath(); c.arc(0,0,b.r,0,7); c.fill();
      if(b.n){ c.fillStyle="#fff"; c.beginPath(); c.arc(0,0,b.r*.45,0,7); c.fill(); c.fillStyle="#111"; c.font="900 "+Math.round(b.r*.7)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(String(b.n),0,1); } c.restore(); });
    if(aim&&!moving){ var dx=aim.x0-aim.x, dy=aim.y0-aim.y, d=Math.hypot(dx,dy); if(d>8){ var nx=dx/d, ny=dy/d, pw=Math.min(1,d/(Math.min(W,H)*.45)), L2=GOLF?120+pw*260:900;
        c.save(); c.setLineDash([6,8]); c.strokeStyle="rgba(255,255,255,.85)"; c.lineWidth=3; c.beginPath(); c.moveTo(cue.x,cue.y); c.lineTo(cue.x+nx*L2,cue.y+ny*L2); c.stroke(); c.setLineDash([]);
        if(guideN>0){ var sp2=pw*(GOLF?1300:1600), pp=simPath(nx*sp2,ny*sp2); c.save(); c.fillStyle="rgba(253,224,71,.9)"; pp.forEach(function(q,qi){ if(qi%2) return; c.beginPath(); c.arc(q[0],q[1],2.6,0,7); c.fill(); }); var lp=pp[pp.length-1]; c.strokeStyle="#fde047"; c.lineWidth=2; c.beginPath(); c.arc(lp[0],lp[1],cue.r,0,7); c.stroke(); c.restore(); }
        if(!GOLF&&K.ok(AG.img)&&AG.F.cue){ var CL=Math.min(W,H)*.95, off=cue.r+12+pw*50+CL/2; AG.draw(c,"cue",cue.x-nx*off,cue.y-ny*off,CL,CL*69/1486*1.4,1,Math.atan2(ny,nx)+Math.PI); }
        else if(!GOLF){ c.strokeStyle="#d4a373"; c.lineWidth=7; c.lineCap="round"; c.beginPath(); c.moveTo(cue.x-nx*(cue.r+8+pw*50),cue.y-ny*(cue.r+8+pw*50)); c.lineTo(cue.x-nx*(cue.r+220+pw*50),cue.y-ny*(cue.r+220+pw*50)); c.stroke(); }
        c.fillStyle=pw>.75?"#ef4444":pw>.4?"#f59e0b":"#22c55e"; c.fillRect(T.x+10,T.y+T.h-18,(T.w-20)*pw,8); c.restore(); } }
    texts=texts.filter(function(o){ o.y-=35*dt; o.a-=dt*.8; if(o.a<=0) return false; c.save(); c.globalAlpha=Math.min(1,o.a*1.6); c.font="900 19px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(o.t,o.x,o.y); c.fillStyle="#fde68a"; c.fillText(o.t,o.x,o.y); c.restore(); return true; }); });
  hud();
  return {hint:function(){ A.toast(GOLF?L("💡 Deewar se takra ke bhi chhed tak pahuncha sakte ho · halki taaqat chhed ke paas","💡 Bank off walls · use soft power near the hole"):L("💡 Safed gend se rangeen gend ko pocket ki seedh me maaro","💡 Hit coloured balls in line with a pocket")); }, resize:function(){}, wrap:api.w};
}
var GAME=null;
A.games.gp={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"gp",key:"asb_gp",news:function(lv){ return lv===5?K.L("Ab deewar hilti hai — sahi waqt par maaro!","Moving walls now — time your shot!"):""; },n:"Gend Maaro",cls:"gpw",e:"⛳",color:"#16a34a",logo:"/brand/gp_logo.webp",bg:"/brand/gp_bg.webp",skins:SK,start:start,
  tag:"⛳ "+K.L("Kheencho, chhodo, gend andar!","Pull back, release, sink it!"),
  how:[K.L("Kahin bhi ungli rakho aur peeche kheencho — jitna lamba utni taaqat. Chhodo = shot.","Touch and pull back — longer = stronger. Release to shoot."),
       K.L("⛳ Golf: kam shot me chhed me. Par ya kam = 3 ⭐. 💧 paani = +1 shot, peeli ret = dheemi.","⛳ Golf: sink it in few shots. Par or better = 3 ⭐. 💧 water = +1, sand = slow."),
       K.L("🎱 Pool: saari rangeen gend pocket karo. Safed gend andar gayi = +1 shot.","🎱 Pool: pot every coloured ball. Potting the cue ball costs a shot."),
       K.L("🎯 Lambi line = poora raasta dikhe · ⭐ sitaare = +50 · 🌀 L10 se portal · 🎱 ek shot me kai gend = COMBO.","🎯 Long aim shows the full path · ⭐ stars = +50 · 🌀 portals from L10 · 🎱 multi-pots = COMBO."),
       K.L("Home par Golf ya Pool chuno.","Pick Golf or Pool on the home screen.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
