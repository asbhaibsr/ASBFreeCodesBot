/* ──────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ────────────────────────────────────────────────────────────── */
/* 🎆 ASB Utsav effects (v0) — tyohaar ke 10 effect (canvas 2D), 6 title animation (CSS), 3 inaam animation.
   Koi bahar ki library nahi. Screen chhupi / scroll se bahar = ruk jaata hai. "Kam animation" wale phone par sirf saada. */
(function(){
"use strict";
if(window.UTFX) return;
var RM=false; try{ RM=matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
var DPR=Math.min(2,window.devicePixelRatio||1);
function R(a,b){ return a+Math.random()*(b-a); }
function pick(a){ return a[(Math.random()*a.length)|0]; }
function rgb(h){ h=String(h||"#ffd23f").replace("#",""); if(h.length===3) h=h.replace(/./g,"$&$&"); var n=parseInt(h.slice(0,6),16); if(isNaN(n)) n=0xffd23f; return [(n>>16)&255,(n>>8)&255,n&255]; }
function rgba(h,a){ var c=rgb(h); return "rgba("+c[0]+","+c[1]+","+c[2]+","+a+")"; }
function shade(h,f){ var c=rgb(h); return "#"+c.map(function(v){ var x=Math.max(0,Math.min(255,Math.round(v*f))).toString(16); return x.length<2?"0"+x:x; }).join(""); }
function lum(h){ var c=rgb(h); return (c[0]*.299+c[1]*.587+c[2]*.114)/255; }
function area(W,H){ return Math.max(.35,Math.min(2.2,(W*H)/(360*640))); }
var SPR={};
function glow(col,r){ var k=col+"|"+r; if(SPR[k]) return SPR[k]; var c=document.createElement("canvas"), s=r*2; c.width=c.height=s;
  var x=c.getContext("2d"), g=x.createRadialGradient(r,r,0,r,r,r); g.addColorStop(0,rgba(col,1)); g.addColorStop(.22,rgba(col,.6)); g.addColorStop(1,rgba(col,0));
  x.fillStyle=g; x.fillRect(0,0,s,s); SPR[k]=c; return c; }
function star4(c,x,y,r,col){ c.fillStyle=col; c.beginPath(); c.moveTo(x,y-r); c.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y); c.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);
  c.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y); c.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r); c.fill(); }
function bright(cols){ var o=(cols||[]).filter(function(h){ return lum(h)>.18; }); return o.length?o:["#ffd23f","#ff7ab6","#7cf3ff"]; }

/* ---------------------------------------------------------------- 10 effect */
var SYS={
  confetti:{ step:function(c,P,s,dt,W,H,cols,d){ var k=area(W,H)*d, pal=bright(cols).concat(["#ffd23f","#ffffff"]);
    s.a=(s.a||0)+dt*22*k; while(s.a>1&&P.length<140*k+20){ s.a--; P.push({x:R(0,W),y:-14,vx:R(-20,20),vy:R(45,95),w:R(5,9),h:R(9,16),r:R(0,6.3),vr:R(-4,4),f:R(0,6.3),vf:R(4,9),c:pick(pal),o:Math.random()<.28}); }
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.f+=p.vf*dt; p.r+=p.vr*dt; p.vx+=Math.sin(p.f*.5)*10*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.y>H+24){ P.splice(i,1); continue; }
      var sc=Math.cos(p.f); c.save(); c.translate(p.x,p.y); c.rotate(p.r); c.scale(1,sc); c.globalAlpha=.55+.45*Math.abs(sc); c.fillStyle=p.c;
      if(p.o){ c.beginPath(); c.arc(0,0,p.w*.55,0,6.3); c.fill(); } else { c.fillRect(-p.w/2,-p.h/2,p.w,p.h); c.fillStyle="rgba(255,255,255,.35)"; c.fillRect(-p.w/2,-p.h/2,p.w*.35,p.h); }
      c.restore(); } c.globalAlpha=1; },
    burst:function(P,s,x,y,W,H,cols){ var pal=bright(cols).concat(["#ffd23f","#fff"]); for(var i=0;i<70;i++){ var a=R(0,6.3), v=R(160,420); P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,w:R(5,9),h:R(9,15),r:R(0,6.3),vr:R(-8,8),f:R(0,6.3),vf:R(6,12),c:pick(pal),o:Math.random()<.3,g:1}); } } },
  taare:{ init:function(W,H,cols,d){ var n=Math.round(34*area(W,H)*d)+10, S=[]; for(var i=0;i<n;i++) S.push({x:R(0,W),y:R(0,H*.9),r:R(.7,2.3),ph:R(0,6.3),sp:R(1.1,3.2),c:Math.random()<.7?"#fff3c4":pick(bright(cols))}); return {S:S,nx:R(.8,2.2)}; },
    step:function(c,P,s,dt,W,H,cols,d,t){ var tt=t/1000;
      for(var i=0;i<s.S.length;i++){ var q=s.S[i], a=.3+.7*Math.abs(Math.sin(q.ph+tt*q.sp)); c.globalAlpha=a*.75; var g=glow(q.c,14); c.drawImage(g,q.x-q.r*5,q.y-q.r*5,q.r*10,q.r*10); c.globalAlpha=a; star4(c,q.x,q.y,q.r*2.4*(.7+.3*a),"#fffdf0"); }
      c.globalAlpha=1; s.nx-=dt; if(s.nx<=0){ s.nx=R(1.8,4.2)/d; P.push({x:R(W*.3,W*1.15),y:R(-10,H*.35),vx:R(-440,-280),vy:R(130,210),l:0}); }
      for(var j=P.length-1;j>=0;j--){ var p=P[j]; p.l+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.l>1.3||p.x<-80){ P.splice(j,1); continue; }
        var tx=p.x-p.vx*.24, ty=p.y-p.vy*.24, g2=c.createLinearGradient(p.x,p.y,tx,ty); g2.addColorStop(0,"rgba(255,252,230,.95)"); g2.addColorStop(1,"rgba(255,252,230,0)");
        c.strokeStyle=g2; c.lineWidth=2.2; c.lineCap="round"; c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(tx,ty); c.stroke(); c.drawImage(glow("#fff6d0",10),p.x-8,p.y-8,16,16); } },
    burst:function(P,s,x,y){ for(var i=0;i<8;i++) s.S.push({x:x+R(-40,40),y:y+R(-40,40),r:R(1.2,2.6),ph:R(0,6.3),sp:R(2,4),c:"#fff3c4"}); } },
  barf:{ step:function(c,P,s,dt,W,H,cols,d){ var k=area(W,H)*d; s.a=(s.a||0)+dt*30*k; while(s.a>1&&P.length<180*k+20){ s.a--; var z=R(.35,1); P.push({x:R(-20,W+20),y:-10,z:z,r:R(1.2,3.6)*z,vy:R(26,60)*z,ph:R(0,6.3)}); }
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.ph+=dt; p.y+=p.vy*dt; p.x+=Math.sin(p.ph*1.3)*18*p.z*dt; if(p.y>H+10){ P.splice(i,1); continue; }
      c.globalAlpha=.45+.55*p.z; c.drawImage(glow("#ffffff",12),p.x-p.r*2.4,p.y-p.r*2.4,p.r*4.8,p.r*4.8); } c.globalAlpha=1; } },
  phool:{ step:function(c,P,s,dt,W,H,cols,d){ var k=area(W,H)*d, pal=["#ff8f00","#ffb300","#ffca28","#ff6f00","#f4511e"]; s.a=(s.a||0)+dt*12*k;
    while(s.a>1&&P.length<70*k+12){ s.a--; P.push({x:R(0,W),y:-16,vx:R(-14,14),vy:R(38,70),r:R(0,6.3),vr:R(-2.4,2.4),f:R(0,6.3),vf:R(2.5,5),s:R(6,11),c:pick(pal)}); }
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.f+=p.vf*dt; p.r+=p.vr*dt; p.x+=(p.vx+Math.sin(p.f*.6)*22)*dt; p.y+=p.vy*dt; if(p.y>H+20){ P.splice(i,1); continue; }
      c.save(); c.translate(p.x,p.y); c.rotate(p.r); c.scale(Math.cos(p.f),1); var g=c.createLinearGradient(0,-p.s,0,p.s); g.addColorStop(0,"#ffe082"); g.addColorStop(1,p.c);
      c.fillStyle=g; c.beginPath(); c.moveTo(0,-p.s); c.bezierCurveTo(p.s*.9,-p.s*.6,p.s*.8,p.s*.7,0,p.s); c.bezierCurveTo(-p.s*.8,p.s*.7,-p.s*.9,-p.s*.6,0,-p.s); c.fill();
      c.strokeStyle="rgba(120,40,0,.25)"; c.lineWidth=.8; c.beginPath(); c.moveTo(0,-p.s*.8); c.lineTo(0,p.s*.8); c.stroke(); c.restore(); } } },
  gubbare:{ step:function(c,P,s,dt,W,H,cols,d){ var k=area(W,H)*d, pal=bright(cols).concat(["#ff5c8a","#ffd23f","#7c5cff","#22d3ee"]); s.a=(s.a||0)+dt*1.6*k;
    while(s.a>1&&P.length<14*k+4){ s.a--; var z=R(.55,1); P.push({x:R(20,W-20),y:H+40,z:z,r:R(14,22)*z,vy:R(40,75)*z,ph:R(0,6.3),c:pick(pal)}); }
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.ph+=dt*1.4; p.y-=p.vy*dt; var x=p.x+Math.sin(p.ph)*10*p.z; if(p.y<-p.r*3){ P.splice(i,1); continue; }
      c.strokeStyle="rgba(255,255,255,.45)"; c.lineWidth=1; c.beginPath(); c.moveTo(x,p.y+p.r*1.15); c.quadraticCurveTo(x+Math.sin(p.ph*2)*8,p.y+p.r*2.2,x-4,p.y+p.r*3.2); c.stroke();
      var g=c.createRadialGradient(x-p.r*.35,p.y-p.r*.45,p.r*.1,x,p.y,p.r*1.2); g.addColorStop(0,"rgba(255,255,255,.95)"); g.addColorStop(.18,p.c); g.addColorStop(1,rgba(p.c,.85));
      c.fillStyle=g; c.beginPath(); c.ellipse(x,p.y,p.r*.86,p.r*1.05,0,0,6.3); c.fill(); c.fillStyle=p.c; c.beginPath(); c.moveTo(x-3,p.y+p.r*1.02); c.lineTo(x+3,p.y+p.r*1.02); c.lineTo(x,p.y+p.r*1.2); c.fill(); } } },
  aatish:{ step:function(c,P,s,dt,W,H,cols,d){ var pal=bright(cols).concat(["#ffd23f","#ff5c8a","#7cf3ff","#b388ff"]); s.nx=(s.nx==null?.2:s.nx)-dt;
    if(s.nx<=0){ s.nx=R(.7,1.6)/d; P.push({k:"r",x:R(W*.15,W*.85),y:H+8,vy:-R(H*.9,H*1.25),ty:R(H*.12,H*.45),c:pick(pal)}); }
    c.globalCompositeOperation="lighter";
    for(var i=P.length-1;i>=0;i--){ var p=P[i];
      if(p.k==="r"){ p.y+=p.vy*dt; c.drawImage(glow(p.c,10),p.x-6,p.y-6,12,12); c.fillStyle="rgba(255,240,200,.7)"; c.fillRect(p.x-1,p.y,2,14);
        if(p.y<=p.ty){ P.splice(i,1); var n=54+((Math.random()*24)|0), c2=Math.random()<.35?pick(pal):p.c; for(var j=0;j<n;j++){ var a=j/n*6.283+R(-.05,.05), v=R(90,190); P.push({k:"s",x:p.x,y:p.y,px:p.x,py:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(1.1,1.8),t:0,c:j%2?p.c:c2}); } } continue; }
      p.t+=dt; if(p.t>=p.l){ P.splice(i,1); continue; } p.px=p.x; p.py=p.y; p.vx*=.985; p.vy=p.vy*.985+70*dt; p.x+=p.vx*dt; p.y+=p.vy*dt;
      var al=1-p.t/p.l; c.strokeStyle=rgba(p.c,al); c.lineWidth=2; c.beginPath(); c.moveTo(p.px,p.py); c.lineTo(p.x,p.y); c.stroke(); c.globalAlpha=al; c.drawImage(glow(p.c,8),p.x-4,p.y-4,8,8); c.globalAlpha=1; }
    c.globalCompositeOperation="source-over"; },
    burst:function(P,s,x,y,W,H,cols){ var pal=bright(cols); for(var j=0;j<70;j++){ var a=j/70*6.283, v=R(120,230), col=pick(pal); P.push({k:"s",x:x,y:y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:R(1,1.6),t:0,c:col}); } } },
  rang:{ step:function(c,P,s,dt,W,H,cols,d){ var pal=bright(cols).concat(["#ff2d95","#ffd400","#00c2ff","#38e06a","#ff7a00","#a855f7"]); s.nx=(s.nx==null?.1:s.nx)-dt;
    if(s.nx<=0){ s.nx=R(.9,1.9)/d; SYS.rang.burst(P,s,R(W*.1,W*.9),R(H*.12,H*.75),W,H,[pick(pal)]); }
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.t+=dt; if(p.t>=p.l){ P.splice(i,1); continue; } var al=1-p.t/p.l;
      if(p.k==="c"){ p.r+=p.g*dt; c.globalAlpha=al*.5; c.drawImage(glow(p.c,48),p.x-p.r,p.y-p.r,p.r*2,p.r*2); continue; }
      p.vx*=.93; p.vy=p.vy*.93+22*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; c.globalAlpha=al*.85; c.fillStyle=p.c; c.beginPath(); c.arc(p.x,p.y,p.r,0,6.3); c.fill(); }
    c.globalAlpha=1; },
    burst:function(P,s,x,y,W,H,cols){ var col=pick(bright(cols)); P.push({k:"c",x:x,y:y,r:10,g:R(70,120),l:R(1.4,2.2),t:0,c:col});
      for(var j=0;j<60;j++){ var a=R(0,6.3), v=R(40,260); P.push({k:"p",x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:R(1,3.2),l:R(.8,1.8),t:0,c:Math.random()<.8?col:"#fff"}); } } },
  lantern:{ step:function(c,P,s,dt,W,H,cols,d){ var k=area(W,H)*d; s.a=(s.a||0)+dt*1.3*k;
    while(s.a>1&&P.length<16*k+4){ s.a--; var z=R(.35,1); P.push({x:R(10,W-10),y:H+30,z:z,s:R(9,16)*z,vy:R(18,34)*z,ph:R(0,6.3),fl:R(0,6.3)}); }
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.ph+=dt*.8; p.fl+=dt*9; p.y-=p.vy*dt; var x=p.x+Math.sin(p.ph)*12*p.z; if(p.y<-40){ P.splice(i,1); continue; }
      var f=.85+.15*Math.sin(p.fl), w=p.s, h=p.s*1.35; c.globalAlpha=.55*p.z*f; c.drawImage(glow("#ffb347",34),x-w*2.6,p.y-h*1.8,w*5.2,h*3.6); c.globalAlpha=.6+.4*p.z;
      var g=c.createLinearGradient(x,p.y-h,x,p.y+h*.6); g.addColorStop(0,"#ffe9a8"); g.addColorStop(.6,"#ffab3d"); g.addColorStop(1,"#e0641b");
      c.fillStyle=g; c.beginPath(); c.moveTo(x-w*.62,p.y-h*.9); c.lineTo(x+w*.62,p.y-h*.9); c.quadraticCurveTo(x+w*.95,p.y,x+w*.5,p.y+h*.55); c.lineTo(x-w*.5,p.y+h*.55); c.quadraticCurveTo(x-w*.95,p.y,x-w*.62,p.y-h*.9); c.fill();
      c.fillStyle="rgba(255,255,220,"+(.7*f)+")"; c.beginPath(); c.ellipse(x,p.y+h*.35,w*.22,h*.16,0,0,6.3); c.fill(); }
    c.globalAlpha=1; } },
  patang:{ step:function(c,P,s,dt,W,H,cols,d){ var pal=cols&&cols.length>=3?cols:["#ff9933","#ffffff","#138808"]; s.a=(s.a==null?.9:s.a)+dt*.32*d;
    while(s.a>1&&P.length<5){ s.a--; var fromL=Math.random()<.5, z=R(.5,1); P.push({x:fromL?-40:W+40,y:R(H*.08,H*.55),vx:(fromL?1:-1)*R(22,40)*z,z:z,s:R(16,26)*z,ph:R(0,6.3),rt:R(-.35,.35)}); }
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.ph+=dt*1.6; p.x+=p.vx*dt; var y=p.y+Math.sin(p.ph)*10*p.z, rot=p.rt+Math.sin(p.ph*.7)*.18; if(p.x<-80||p.x>W+80){ P.splice(i,1); continue; }
      c.save(); c.translate(p.x,y); c.rotate(rot); var sz=p.s;
      c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=1.4; c.beginPath(); c.moveTo(0,sz*1.2); for(var q=1;q<=6;q++){ c.lineTo(Math.sin(p.ph*2+q*.9)*5,sz*1.2+q*7); } c.stroke();
      for(var q2=1;q2<=3;q2++){ c.fillStyle=pal[q2%3]; c.beginPath(); c.arc(Math.sin(p.ph*2+q2*1.8)*5,sz*1.2+q2*14,2.2,0,6.3); c.fill(); }
      c.beginPath(); c.moveTo(0,-sz); c.lineTo(sz*.8,0); c.lineTo(0,sz*1.2); c.lineTo(-sz*.8,0); c.closePath(); c.save(); c.clip();
      c.fillStyle=pal[0]; c.fillRect(-sz,-sz,sz*2,sz*.78); c.fillStyle=pal[1]; c.fillRect(-sz,-sz*.22,sz*2,sz*.55); c.fillStyle=pal[2]; c.fillRect(-sz,sz*.33,sz*2,sz*.95);
      if(String(pal[1]).toLowerCase()==="#ffffff"){ c.strokeStyle="#1a3aa8"; c.lineWidth=1.1; c.beginPath(); c.arc(0,.05*sz,sz*.2,0,6.3); c.stroke(); }
      c.restore(); c.strokeStyle="rgba(120,70,20,.55)"; c.lineWidth=1; c.beginPath(); c.moveTo(0,-sz); c.lineTo(0,sz*1.2); c.moveTo(-sz*.8,0); c.lineTo(sz*.8,0); c.stroke();
      c.restore(); } } },
  diya:{ init:function(W,H){ var n=Math.max(4,Math.round(W/70)), L=[]; for(var i=0;i<n;i++) L.push({x:(i+.5)*W/n,ph:R(0,6.3)}); return {L:L}; },
    step:function(c,P,s,dt,W,H,cols,d,t){ var k=area(W,H)*d; s.a=(s.a||0)+dt*16*k;
      while(s.a>1&&P.length<90*k+10){ s.a--; P.push({x:R(0,W),y:H-R(0,20),vy:R(20,60),vx:R(-8,8),r:R(1,2.6),l:R(2,4.5),t:0,c:pick(["#ffd54f","#ffb300","#ff8f00","#fff3c4"])}); }
      for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.t+=dt; if(p.t>=p.l){ P.splice(i,1); continue; } p.x+=(p.vx+Math.sin(p.t*3+p.y*.02)*10)*dt; p.y-=p.vy*dt;
        var al=Math.min(1,p.t*2)*(1-p.t/p.l); c.globalAlpha=al; c.drawImage(glow(p.c,10),p.x-p.r*3,p.y-p.r*3,p.r*6,p.r*6); }
      var tt=t/1000; for(var j=0;j<s.L.length;j++){ var q=s.L[j], fx=q.x, fy=H-10, fl=1+.12*Math.sin(tt*9+q.ph)+.06*Math.sin(tt*23+q.ph);
        c.globalAlpha=.55; c.drawImage(glow("#ffb300",30),fx-26,fy-38,52,52); c.globalAlpha=1;
        c.fillStyle="#8d3b12"; c.beginPath(); c.ellipse(fx,fy,11,4.5,0,0,3.15); c.fill();
        var g=c.createRadialGradient(fx,fy-9*fl,1,fx,fy-7*fl,9*fl); g.addColorStop(0,"#fffbe6"); g.addColorStop(.5,"#ffd54f"); g.addColorStop(1,"rgba(255,120,0,0)");
        c.fillStyle=g; c.beginPath(); c.moveTo(fx,fy-19*fl); c.quadraticCurveTo(fx+6,fy-8,fx,fy-2); c.quadraticCurveTo(fx-6,fy-8,fx,fy-19*fl); c.fill(); }
      c.globalAlpha=1; } }
};
SYS.gubbare.burst=SYS.confetti.burst; SYS.phool.burst=SYS.confetti.burst; SYS.barf.burst=SYS.confetti.burst;
SYS.lantern.burst=SYS.taare.burst; SYS.patang.burst=SYS.confetti.burst; SYS.diya.burst=SYS.aatish.burst;

function scene(cv,fx,cols,o){
  o=o||{}; var ctx=cv.getContext("2d"); if(!ctx) return {stop:function(){},burst:function(){}};
  var W=1,H=1,P=[],t0=performance.now(),last=t0,raf=0,alive=true,vis=true,d=o.density||1,sys=SYS[fx]||SYS.confetti,st={};
  function size(){ var r=cv.getBoundingClientRect(); W=Math.max(1,r.width); H=Math.max(1,r.height); cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR); ctx.setTransform(DPR,0,0,DPR,0,0); }
  size(); st=sys.init?sys.init(W,H,cols,d):{};
  function frame(now){ raf=0; if(!alive) return; if(!cv.isConnected){ stop(); return; } var dt=Math.min(.05,(now-last)/1000); last=now;
    ctx.clearRect(0,0,W,H); try{ sys.step(ctx,P,st,dt,W,H,cols||[],d,now-t0); }catch(e){} if(vis&&!document.hidden) raf=requestAnimationFrame(frame); }
  function go(){ if(!raf&&alive&&!RM) raf=requestAnimationFrame(function(n){ last=n; frame(n); }); }
  var io=null; try{ io=new IntersectionObserver(function(es){ vis=es[0].isIntersecting; if(vis) go(); }); io.observe(cv); }catch(e){}
  function onVis(){ if(!document.hidden) go(); }
  document.addEventListener("visibilitychange",onVis);
  var ro=null; try{ ro=new ResizeObserver(function(){ size(); if(sys.init) st=sys.init(W,H,cols,d); }); ro.observe(cv); }catch(e){}
  function stop(){ alive=false; if(raf) cancelAnimationFrame(raf); raf=0; try{ io&&io.disconnect(); ro&&ro.disconnect(); }catch(e){} document.removeEventListener("visibilitychange",onVis); }
  go();
  return {stop:stop,burst:function(x,y){ if(RM) return; if(sys.burst) sys.burst(P,st,x==null?W/2:x,y==null?H/2:y,W,H,cols||[]); go(); }};
}

/* ---------------------------------------------------------------- CSS: title animation + inaam */
var css=
".utt{--c1:#ffd23f;--c2:#fff;--c3:#ff8a00;display:inline-block;font-weight:900;line-height:1.08;letter-spacing:.2px;word-break:break-word}"+
".utt .utw{display:inline-block;white-space:nowrap}.utt .utw>span{display:inline-block;white-space:pre}"+
".utt .ue{-webkit-text-fill-color:initial;color:#fff;background:none!important}"+
".utt-chamak{background:linear-gradient(100deg,var(--c1) 0%,var(--c1) 34%,#fffbe8 46%,var(--c1) 56%,var(--c3) 78%,var(--c1) 100%);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:uttSh 3.4s linear infinite;filter:drop-shadow(0 2px 10px rgba(0,0,0,.38))}"+
"@keyframes uttSh{from{background-position:130% 0}to{background-position:-130% 0}}"+
".utt-uchhal .utw>span{color:var(--c1);-webkit-text-stroke:1px rgba(0,0,0,.22);text-shadow:0 3px 0 var(--c3),0 0 8px rgba(0,0,0,.45),0 6px 14px rgba(0,0,0,.35);animation:uttDrop .72s cubic-bezier(.2,1.6,.4,1) both,uttFl 2.8s ease-in-out infinite;animation-delay:calc(var(--i)*55ms),calc(var(--i)*55ms + .9s)}"+
"@keyframes uttDrop{from{transform:translateY(-70%) scale(.3) rotate(-24deg);opacity:0}to{transform:none;opacity:1}}"+
"@keyframes uttFl{50%{transform:translateY(-7%)}}"+
".utt-ghoom{perspective:700px;transform-style:preserve-3d;animation:uttSw 6s ease-in-out 1.6s infinite}.utt-ghoom .utw>span{color:#fff;text-shadow:0 0 1px var(--c1),0 2px 0 var(--c3),0 4px 0 rgba(0,0,0,.25),0 8px 18px rgba(0,0,0,.35);transform-origin:50% 70%;animation:uttFlip .95s cubic-bezier(.2,.9,.3,1.25) both;animation-delay:calc(var(--i)*60ms)}"+
"@keyframes uttFlip{from{transform:rotateX(-105deg) translateZ(24px);opacity:0}to{transform:none;opacity:1}}"+
"@keyframes uttSw{0%,100%{transform:rotateY(0)}50%{transform:rotateY(12deg)}}"+
".utt-lahar .utw>span{animation:uttWv 1.9s ease-in-out infinite;animation-delay:calc(var(--i)*-95ms);-webkit-text-stroke:1px rgba(0,0,0,.28);text-shadow:0 2px 0 rgba(0,0,0,.45),0 0 8px rgba(0,0,0,.5),0 6px 14px rgba(0,0,0,.35)}"+
"@keyframes uttWv{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-16%) rotate(-2deg)}}"+
".utt-neon{color:#fff;text-shadow:0 0 4px #fff,0 0 10px var(--c1),0 0 22px var(--c1),0 0 40px var(--c3);animation:uttNe 2.6s infinite}"+
"@keyframes uttNe{0%,17%,21%,58%,100%{opacity:1}19%,60%{opacity:.5}}"+
".utt-type .utw>span{opacity:0;color:var(--c1);text-shadow:0 3px 12px rgba(0,0,0,.4);animation:uttTy .05s linear both;animation-delay:calc(var(--i)*70ms)}"+
".utt-type::after{content:'';display:inline-block;width:.08em;height:.9em;margin-left:.06em;background:var(--c1);vertical-align:-.08em;animation:uttCa .8s steps(1) infinite}"+
"@keyframes uttTy{to{opacity:1}}@keyframes uttCa{50%{opacity:0}}"+
".utrw{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;pointer-events:none;background:radial-gradient(circle at 50% 46%,rgba(0,0,0,.18),rgba(0,0,0,.62));animation:utrwIn .25s ease-out both}"+
".utrw.out{animation:utrwOut .4s ease-in both}@keyframes utrwIn{from{opacity:0}}@keyframes utrwOut{to{opacity:0}}"+
".utrw canvas{position:absolute;inset:0;width:100%;height:100%}"+
".utrw .rays{position:absolute;width:150vmin;height:150vmin;left:50%;top:46%;margin:-75vmin 0 0 -75vmin;background:repeating-conic-gradient(from 0deg,rgba(255,220,120,.22) 0 9deg,transparent 9deg 22deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 62%);mask:radial-gradient(circle,#000 18%,transparent 62%);animation:utRay 9s linear infinite;opacity:0;transition:opacity .4s}"+
".utrw.lit .rays{opacity:1}@keyframes utRay{to{transform:rotate(360deg)}}"+
".utrw .obj{position:relative;width:min(46vw,210px);aspect-ratio:1;display:flex;align-items:center;justify-content:center}"+
".utrw .obj img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 14px 30px rgba(0,0,0,.5))}"+
".utrw .obj.shake img{animation:utSk .16s ease-in-out 5 alternate,utPop .5s cubic-bezier(.2,1.5,.4,1) both}"+
"@keyframes utSk{from{transform:rotate(-8deg) scale(1.02)}to{transform:rotate(8deg) scale(1.06)}}@keyframes utPop{from{transform:scale(.3)}}"+
".utrw .obj.boom img{animation:utBoom .55s cubic-bezier(.3,0,.6,1) both}@keyframes utBoom{to{transform:translateY(-30%) scale(1.5);opacity:0}}"+
".utrw .flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,rgba(255,255,255,.95),rgba(255,235,170,.4) 24%,transparent 55%);opacity:0}"+
".utrw .flash.go{animation:utFl .6s ease-out both}@keyframes utFl{0%{opacity:0}18%{opacity:1}100%{opacity:0}}"+
".utrw .amt{position:absolute;left:0;right:0;top:calc(46% + min(25vw,120px));text-align:center;font:900 clamp(34px,11vw,56px)/1 system-ui,sans-serif;color:#ffe27a;text-shadow:0 3px 0 #b46a00,0 8px 24px rgba(0,0,0,.55);opacity:0;transform:scale(.4)}"+
".utrw .amt small{display:block;margin-top:8px;font:800 clamp(13px,3.8vw,16px)/1.3 system-ui,sans-serif;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6)}"+
".utrw .amt.on{animation:utAmt .6s cubic-bezier(.2,1.6,.4,1) both}@keyframes utAmt{to{opacity:1;transform:none}}"+
"@media (prefers-reduced-motion:reduce){.utt,.utt .utw>span,.utt::after,.utrw .rays,.utrw .obj img{animation:none!important;opacity:1!important}}";
try{ var st=document.createElement("style"); st.id="utfxcss"; st.textContent=css; document.head.appendChild(st); }catch(e){}

var EMO=/[\u2600-\u27BF\uD83C-\uDBFF\uDC00-\uDFFF\u200d\ufe0f]/; try{ EMO=new RegExp("\\p{Extended_Pictographic}|\\u200d|\\ufe0f|[\\u{1F1E6}-\\u{1F1FF}]","u"); }catch(e){}
function title(el,text,anim,cols){
  if(!el) return el; anim=anim||"chamak"; cols=cols||[]; el.textContent="";
  el.className=(el.className||"").replace(/\butt(-\w+)?\b/g,"").trim()+" utt utt-"+anim;
  var c1=cols[0]||"#ffd23f"; if(lum(c1)<.3) c1=(cols[1]&&lum(cols[1])>.3)?cols[1]:"#ffd23f";
  var c3=shade(c1,anim==="chamak"?.72:.5);
  if(anim==="lahar"||anim==="uchhal"){ if(lum(c1)<.2) c1="#ffd23f"; }
  el.style.setProperty("--c1",c1); el.style.setProperty("--c2",cols[1]||"#fff"); el.style.setProperty("--c3",c3);
  var chars=[]; try{ chars=Array.from(new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(String(text||"")),function(s){ return s.segment; }); }catch(e){ chars=Array.from(String(text||"")); }
  var lc=bright(cols), wd=null, li=0;
  chars.forEach(function(ch,i){
    if(/\s/.test(ch)){ wd=null; el.appendChild(document.createTextNode(" ")); return; }
    if(!wd){ wd=document.createElement("span"); wd.className="utw"; el.appendChild(wd); }
    var s=document.createElement("span"); s.textContent=ch; s.style.setProperty("--i",i); if(EMO.test(ch)) s.className="ue";
    else if(anim==="lahar"){ s.style.color=lc[li%lc.length]; li++; } wd.appendChild(s); });
  el.setAttribute("aria-label",String(text||"")); return el;
}

/* ---------------------------------------------------------------- inaam animation: sikke / gift box / khazana */
function drawCoin(c,x,y,r,f){ var sx=Math.abs(Math.cos(f))*.9+.1; c.save(); c.translate(x,y); c.scale(sx,1);
  var g=c.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r); g.addColorStop(0,"#fff6c2"); g.addColorStop(.45,"#ffd23f"); g.addColorStop(1,"#c07a00");
  c.fillStyle="#9a5c00"; c.beginPath(); c.arc(0,r*.08,r,0,6.3); c.fill(); c.fillStyle=g; c.beginPath(); c.arc(0,0,r,0,6.3); c.fill();
  c.strokeStyle="rgba(150,85,0,.7)"; c.lineWidth=r*.12; c.beginPath(); c.arc(0,0,r*.68,0,6.3); c.stroke();
  c.fillStyle="rgba(120,60,0,.75)"; c.font="900 "+(r*.9)+"px system-ui,sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("₹",0,r*.05); c.restore(); }
function reward(kind,o){
  o=o||{}; kind=RFXOK[kind]?kind:"coins";
  return new Promise(function(done){
    var w=document.createElement("div"); w.className="utrw"; w.setAttribute("role","status");
    var rays=document.createElement("div"); rays.className="rays"; w.appendChild(rays);
    var cv=document.createElement("canvas"); w.appendChild(cv);
    var fl=document.createElement("div"); fl.className="flash"; w.appendChild(fl);
    var ob=document.createElement("div"); ob.className="obj"; w.appendChild(ob);
    var am=document.createElement("div"); am.className="amt"; am.textContent=o.amt?("+"+o.amt):""; if(o.label){ var sm=document.createElement("small"); sm.textContent=o.label; am.appendChild(sm); } w.appendChild(am);
    document.body.appendChild(w);
    var ctx=cv.getContext("2d"), W=innerWidth, H=innerHeight; cv.width=W*DPR; cv.height=H*DPR; ctx.setTransform(DPR,0,0,DPR,0,0);
    var P=[], t0=performance.now(), last=t0, cx=W/2, cy=H*.46, fired=false, cols=o.cols||[];
    if(kind!=="coins"){ var im=new Image(); im.src=kind==="gift"?(o.img||"/brand/ev_gift.webp?v=1"):(o.chest||"/brand/a3_chest.webp?v=1"); im.alt=""; ob.appendChild(im); ob.classList.add("shake"); }
    function fire(){ fired=true; w.classList.add("lit"); fl.classList.add("go"); if(kind!=="coins") ob.classList.remove("shake"), ob.classList.add("boom");
      var n=kind==="chest"?46:(kind==="gift"?30:54), pal=bright(cols).concat(["#ffd23f","#fff"]);
      for(var i=0;i<n;i++){ var a=R(-Math.PI*.95,-Math.PI*.05), v=R(260,560); P.push({k:"c",x:cx+R(-10,10),y:cy+R(-6,6),vx:Math.cos(a)*v*(kind==="chest"?.7:1),vy:Math.sin(a)*v*(kind==="chest"?1.25:1),r:R(9,15),f:R(0,6.3),vf:R(6,12)}); }
      if(kind!=="coins") for(var j=0;j<60;j++){ var b=R(0,6.3), u=R(140,420); P.push({k:"s",x:cx,y:cy,vx:Math.cos(b)*u,vy:Math.sin(b)*u-120,r:R(3,6),c:pick(pal),l:R(1,1.8),t:0}); }
      if(kind==="chest") for(var q=0;q<14;q++){ var a2=R(-Math.PI*.8,-Math.PI*.2), v2=R(300,520); P.push({k:"g",x:cx,y:cy,vx:Math.cos(a2)*v2,vy:Math.sin(a2)*v2,r:R(7,11),c:pick(["#5eead4","#f472b6","#a78bfa","#60a5fa"]),f:R(0,6.3)}); }
      setTimeout(function(){ am.classList.add("on"); },160); try{ o.onFire&&o.onFire(); }catch(e){} }
    function step(now){ var dt=Math.min(.05,(now-last)/1000), t=(now-t0)/1000; last=now; ctx.clearRect(0,0,W,H);
      if(!fired&&t>(kind==="coins"?.05:.85)) fire();
      for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.vy+=900*dt; p.x+=p.vx*dt; p.y+=p.vy*dt;
        if(p.k==="c"){ p.f+=p.vf*dt; if(p.y>H+30){ P.splice(i,1); continue; } drawCoin(ctx,p.x,p.y,p.r,p.f); }
        else if(p.k==="g"){ p.f+=dt*6; if(p.y>H+30){ P.splice(i,1); continue; } ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.f); ctx.fillStyle=p.c; ctx.beginPath(); ctx.moveTo(0,-p.r); ctx.lineTo(p.r*.8,0); ctx.lineTo(0,p.r); ctx.lineTo(-p.r*.8,0); ctx.fill(); ctx.fillStyle="rgba(255,255,255,.6)"; ctx.beginPath(); ctx.moveTo(0,-p.r); ctx.lineTo(p.r*.3,-p.r*.2); ctx.lineTo(-p.r*.2,-p.r*.1); ctx.fill(); ctx.restore(); }
        else { p.t+=dt; if(p.t>=p.l){ P.splice(i,1); continue; } p.vy-=700*dt; p.vx*=.98; ctx.globalAlpha=1-p.t/p.l; star4(ctx,p.x,p.y,p.r,p.c); ctx.globalAlpha=1; } }
      if(t<(o.hold||2.6)) requestAnimationFrame(step); else { w.classList.add("out"); setTimeout(function(){ w.remove(); done(); },380); } }
    if(RM){ am.classList.add("on"); w.classList.add("lit"); setTimeout(function(){ w.classList.add("out"); setTimeout(function(){ w.remove(); done(); },380); },1400); return; }
    requestAnimationFrame(function(n){ last=n; step(n); });
  });
}
var RFXOK={coins:1,gift:1,chest:1};

window.UTFX={scene:scene,title:title,reward:reward,fx:Object.keys(SYS),rm:RM,glow:glow};
})();
