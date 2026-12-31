/* Copyright by - @asbhaibsr */
/* v108 FX engine — ASB Rewards ke premium animations (Mini App + website). Apna code, koi bahar ki library nahi.
   Ek hi canvas par: bloom (chamak ka dhundhla ujala), additive glow sprites, particle text, sone ka paani (asli lahar
   physics), god rays, chromatic shockwave, camera shake, motion-blur trails, 3D metal text.
   rain()  : din me ek baar intro — dhoomketu logo se takraata hai, akshar chingaariyon se bante hain, sikkon ki baarish,
             sone ka samundar uthta hai, lahar akshar baha ke sandook (naav) me le jaati hai, sandook phatke khulta hai
   coins() : points badhe — sikke phoot ke nikalte hain aur ghoomte hue wallet ke number me girte hain
   tear()  : check-in — aaj ka panna phatkar 3D me girta hai, neeche asli aag jalti hai
   drop()  : 8 PM DROP — bhaari 3D akshar girte hain, glitch hota hai, code ke tukdon me phat jaate hain
   plane() : redeem — ₹ palatkar kaagaz ka jahaaz banta hai, loop lagakar chamakti lakeer chhodta ud jaata hai
   dot()   : website — bindi charge hoti hai, sikka banti hai, chamakti lakeer ke saath points me girti hai
   Tap = turant band (intro). "Kam motion" setting par kuch nahi chalta. Kamzor phone par kam particles, bina bloom. */
(function(){
  "use strict";
  if(window.FX107&&window.FX107.v>=108) return;
  var W=window, D=document;
  var RM=false; try{ RM=W.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  var LOW=(navigator.deviceMemory||4)<=2||(navigator.hardwareConcurrency||8)<=3;
  var DPR=Math.min(LOW?1.25:2,W.devicePixelRatio||1);
  var PI=Math.PI, TAU=PI*2;
  var FX={v:108,en:false,ok:!RM};

  /* ---------------- assets ---------------- */
  var IMG={};
  function img(k,u){ var i=new Image(); i.decoding="async"; i.src=u; IMG[k]=i; }
  img("coin","/brand/kd2_coin8.webp"); img("chest","/brand/kd2_chest3.webp"); img("logo","/brand/logo_v2.webp?v=1");
  function ready(i){ return i&&i.complete&&i.naturalWidth>0; }
  var FONT="Poppins,system-ui,-apple-system,'Segoe UI',sans-serif";

  /* ---------------- math ---------------- */
  function clamp(x,a,b){ return x<a?a:x>b?b:x; }
  function lerp(a,b,t){ return a+(b-a)*t; }
  function rnd(a,b){ return a+Math.random()*(b-a); }
  function prog(t,a,b){ return clamp((t-a)/(b-a),0,1); }
  var E={
    out3:function(t){ return 1-Math.pow(1-t,3); }, in2:function(t){ return t*t; }, in3:function(t){ return t*t*t; },
    io3:function(t){ return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; },
    back:function(t){ var c=1.9,d=c+1; return 1+d*Math.pow(t-1,3)+c*Math.pow(t-1,2); },
    spring:function(t,f,z){ f=f||3.2; z=z||0.32; if(t<=0) return 0; var w=TAU*f, wd=w*Math.sqrt(1-z*z); return 1-Math.exp(-z*w*t)*(Math.cos(wd*t)+(z*w/wd)*Math.sin(wd*t)); }
  };

  /* ---------------- sprites (ek baar bante hain) ---------------- */
  function mk(w,h){ var c=D.createElement("canvas"); c.width=w; c.height=h||w; return c; }
  var GS={};
  function glowSpr(col){ if(GS[col]) return GS[col]; var c=mk(96), g=c.getContext("2d"), r=g.createRadialGradient(48,48,0,48,48,48);
    r.addColorStop(0,"rgba(255,255,255,1)"); r.addColorStop(.16,col); r.addColorStop(.42,col.replace(/[\d.]+\)$/,".32)")); r.addColorStop(1,col.replace(/[\d.]+\)$/,"0)"));
    g.fillStyle=r; g.fillRect(0,0,96,96); return (GS[col]=c); }
  var STAR=(function(){ var c=mk(128), g=c.getContext("2d"); g.translate(64,64); g.globalCompositeOperation="lighter";
    [[0,1],[PI/2,1],[PI/4,.45],[-PI/4,.45]].forEach(function(a){ g.save(); g.rotate(a[0]); var l=g.createLinearGradient(-64,0,64,0);
      l.addColorStop(0,"rgba(255,230,160,0)"); l.addColorStop(.5,"rgba(255,255,245,"+a[1]+")"); l.addColorStop(1,"rgba(255,230,160,0)");
      g.fillStyle=l; g.beginPath(); g.ellipse(0,0,64,3.2*a[1]+1,0,0,TAU); g.fill(); g.restore(); });
    var r=g.createRadialGradient(0,0,0,0,0,22); r.addColorStop(0,"rgba(255,255,255,1)"); r.addColorStop(1,"rgba(255,220,120,0)"); g.fillStyle=r; g.fillRect(-22,-22,44,44); return c; })();
  var C={gold:"rgba(255,196,60,1)",hot:"rgba(255,236,170,1)",fire:"rgba(255,120,20,1)",red:"rgba(255,60,30,1)",vio:"rgba(150,100,255,1)",cyan:"rgba(120,235,255,1)",pink:"rgba(255,90,200,1)",white:"rgba(255,255,255,1)",smoke:"rgba(120,100,170,1)"};
  function glow(c,x,y,r,col,a){ if(a<=0.003||r<=0.3) return; var o=c.globalAlpha; c.globalAlpha=a>1?1:a; c.drawImage(glowSpr(col),x-r,y-r,r*2,r*2); c.globalAlpha=o; }
  function star(c,x,y,s,rot,a){ if(a<=0.01) return; c.save(); c.globalAlpha=a>1?1:a; c.translate(x,y); c.rotate(rot||0); c.drawImage(STAR,-s/2,-s/2,s,s); c.restore(); }

  /* 3D sone ke akshar (metal): gradient + bevel + bahar ki lakeer + neeche ki motai */
  var MT={};
  function metal(text,px,o){ o=o||{}; var key=text+"|"+px+"|"+(o.depth||0)+"|"+(o.style||"");
    if(MT[key]) return MT[key];
    var s=DPR, f="900 "+(px*s)+"px "+FONT, m=mk(4,4).getContext("2d"); m.font=f;
    var tw=Math.ceil(m.measureText(text).width), pad=Math.ceil(px*s*0.22), dep=Math.round((o.depth||0)*s);
    var w=tw+pad*2, h=Math.ceil(px*s*1.3)+pad*2+dep, c=mk(w,h), g=c.getContext("2d"), bx=pad, by=pad+px*s*1.02;
    g.font=f; g.textBaseline="alphabetic"; g.lineJoin="round";
    var light=o.style==="light";
    /* neeche ki 3D motai */
    for(var i=dep;i>0;i--){ g.fillStyle=i===dep?"#1b0636":"rgb("+(70+i*2)+","+(30+i)+","+(8)+")"; g.fillText(text,bx,by+i); }
    g.lineWidth=px*s*(light?0.12:0.14); g.strokeStyle=light?"#3a1680":"#2a0a5a"; g.strokeText(text,bx,by);
    var lg=g.createLinearGradient(0,by-px*s*0.95,0,by+px*s*0.12);
    if(light){ lg.addColorStop(0,"#ffffff"); lg.addColorStop(.5,"#fff2c4"); lg.addColorStop(1,"#ffcf5a"); }
    else { lg.addColorStop(0,"#fffbe8"); lg.addColorStop(.3,"#ffe68a"); lg.addColorStop(.52,"#ffb62a"); lg.addColorStop(.7,"#d86e00"); lg.addColorStop(.86,"#ffc74a"); lg.addColorStop(1,"#fff0b0"); }
    g.fillStyle=lg; g.fillText(text,bx,by);
    /* upar ki chamak (bevel) */
    g.save(); g.globalCompositeOperation="source-atop"; var hl=g.createLinearGradient(0,by-px*s,0,by-px*s*0.45);
    hl.addColorStop(0,"rgba(255,255,255,.55)"); hl.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=hl; g.fillRect(0,0,w,by-px*s*0.4); g.restore();
    /* mask (sirf akshar) — chamak ki patti aur particles ke liye */
    var mc=mk(w,h), mg=mc.getContext("2d"); mg.font=f; mg.textBaseline="alphabetic"; mg.lineJoin="round"; mg.lineWidth=px*s*0.06; mg.fillStyle=mg.strokeStyle="#fff"; mg.fillText(text,bx,by); mg.strokeText(text,bx,by);
    var r={c:c,m:mc,w:w/s,h:h/s,ax:(bx+tw/2)/s,ay:(by-px*s*0.36)/s,px:px};
    MT[key]=r; return r; }
  var TMP=null;
  function drawMetal(c,M,x,y,o){ o=o||{}; var sc=o.s||1, sx=(o.sx||1)*sc, sy=(o.sy||1)*sc;
    c.save(); c.globalAlpha=o.a==null?1:o.a; c.translate(x,y); if(o.rot) c.rotate(o.rot); c.scale(sx,sy);
    c.drawImage(M.c,-M.ax,-M.ay,M.w,M.h);
    if(o.shine!=null&&o.shine>=0&&o.shine<=1){ /* chamak ki patti aksharon par se guzarti hai */
      if(!TMP) TMP=mk(8,8); if(TMP.width<M.c.width||TMP.height<M.c.height){ TMP.width=M.c.width; TMP.height=M.c.height; }
      var t=TMP.getContext("2d"); t.globalCompositeOperation="source-over"; t.clearRect(0,0,TMP.width,TMP.height); t.drawImage(M.m,0,0);
      t.globalCompositeOperation="source-in"; var bx=-M.c.width*0.4+M.c.width*1.8*o.shine, gr=t.createLinearGradient(bx-M.c.width*0.18,0,bx+M.c.width*0.18,M.c.height*0.3);
      gr.addColorStop(0,"rgba(255,255,255,0)"); gr.addColorStop(.5,"rgba(255,255,240,.95)"); gr.addColorStop(1,"rgba(255,255,255,0)"); t.fillStyle=gr; t.fillRect(0,0,TMP.width,TMP.height);
      c.globalCompositeOperation="lighter"; c.drawImage(TMP,0,0,M.c.width,M.c.height,-M.ax,-M.ay,M.w,M.h); }
    c.restore(); }
  function samplePts(M,step){ var cw=M.m.width, ch=M.m.height, d; try{ d=M.m.getContext("2d").getImageData(0,0,cw,ch).data; }catch(e){ return []; }
    var out=[], st=Math.max(2,Math.round(step*DPR)); for(var y=0;y<ch;y+=st) for(var x=(y/st%2)*(st>>1);x<cw;x+=st){ if(d[(y*cw+(x|0))*4+3]>140) out.push([x/DPR-M.ax,y/DPR-M.ay]); } return out; }

  /* ---------------- ek canvas, sab effects ---------------- */
  var cv=null, ctx=null, B1=null, B2=null, scenes=[], running=false, last=0, manual=false, vw=0, vh=0, FILT=false;
  var shake={a:0,x:0,y:0};
  function ensure(){
    if(cv&&cv.isConnected) return;
    cv=mk(4,4); cv.setAttribute("aria-hidden","true"); cv.setAttribute("data-noemo","1");
    cv.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2147483000;pointer-events:none;contain:strict";
    D.body.appendChild(cv); ctx=cv.getContext("2d"); B1=mk(4,4); B2=mk(4,4);
    try{ var tg=B1.getContext("2d"); tg.filter="blur(2px)"; FILT=tg.filter==="blur(2px)"; tg.filter="none"; }catch(e){ FILT=false; }
    cv.addEventListener("pointerdown",function(e){ for(var i=scenes.length-1;i>=0;i--){ if(scenes[i].block&&scenes[i].skip){ e.preventDefault(); e.stopPropagation(); scenes[i].skip(e.clientX,e.clientY); return; } } });
    size(); }
  function size(){ vw=innerWidth; vh=innerHeight; cv.width=Math.round(vw*DPR); cv.height=Math.round(vh*DPR); B1.width=Math.ceil(cv.width/4); B1.height=Math.ceil(cv.height/4); B2.width=Math.ceil(cv.width/10); B2.height=Math.ceil(cv.height/10); }
  W.addEventListener("resize",function(){ if(cv&&running) size(); });
  function now(){ return W.performance&&performance.now?performance.now():Date.now(); }
  function add(sc){ ensure(); sc.t=0; scenes.push(sc); cv.style.pointerEvents=scenes.some(function(s){ return s.block; })?"auto":"none";
    if(!running){ running=true; last=now(); if(!manual) requestAnimationFrame(loop); } return sc; }
  function loop(ts){ if(manual) return; var dt=ts-last; last=ts; if(dt>50) dt=50; if(dt<0) dt=16; tick(dt); if(running) requestAnimationFrame(loop); }
  function tick(dt){
    var k=dt/16.667, i, bl=0, bg=null;
    shake.a*=Math.pow(0.86,k); shake.x=(Math.random()*2-1)*shake.a; shake.y=(Math.random()*2-1)*shake.a;
    ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation="source-over"; ctx.globalAlpha=1; ctx.clearRect(0,0,cv.width,cv.height);
    for(i=0;i<scenes.length;i++){ var s=scenes[i]; s.t+=dt; try{ s.update(dt,k); }catch(e){ s.done=true; } if(s.bloom>bl) bl=s.bloom; if(s.bg) bg=s; }
    if(bg){ ctx.setTransform(DPR,0,0,DPR,0,0); try{ bg.bg(ctx); }catch(e){} }
    ctx.setTransform(DPR,0,0,DPR,DPR*shake.x,DPR*shake.y);
    for(i=0;i<scenes.length;i++){ ctx.save(); try{ scenes[i].draw(ctx); }catch(e){ scenes[i].done=true; } ctx.restore(); ctx.globalAlpha=1; ctx.globalCompositeOperation="source-over"; }
    if(bl>0&&!LOW) bloom(bl);
    for(i=0;i<scenes.length;i++){ if(scenes[i].post){ ctx.setTransform(DPR,0,0,DPR,0,0); ctx.save(); try{ scenes[i].post(ctx); }catch(e){} ctx.restore(); } }
    for(i=scenes.length-1;i>=0;i--) if(scenes[i].done){ var d=scenes.splice(i,1)[0]; try{ d.end&&d.end(); }catch(e){} }
    cv.style.pointerEvents=scenes.some(function(s){ return s.block; })?"auto":"none";
    if(!scenes.length){ running=false; ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); }
  }
  /* bloom: chhota karke dhundhla karo, wapas "lighter" se jodo — chamakdar cheezon ke charon taraf ujala */
  function bloom(st){
    var b1=B1.getContext("2d"), b2=B2.getContext("2d");
    b1.globalCompositeOperation="copy"; if(FILT) b1.filter="blur(1.5px)"; b1.drawImage(cv,0,0,B1.width,B1.height); if(FILT) b1.filter="none";
    b2.globalCompositeOperation="copy"; if(FILT) b2.filter="blur(2px)"; b2.drawImage(B1,0,0,B2.width,B2.height); if(FILT) b2.filter="none";
    ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation="lighter"; ctx.imageSmoothingEnabled=true;
    ctx.globalAlpha=0.42*st; ctx.drawImage(B1,0,0,cv.width,cv.height);
    ctx.globalAlpha=0.5*st; ctx.drawImage(B2,0,0,cv.width,cv.height);
    ctx.globalAlpha=1; ctx.globalCompositeOperation="source-over"; }
  function quake(a){ shake.a=Math.max(shake.a,a); }

  /* ---------------- particles ---------------- */
  function PS(){ this.a=[]; }
  PS.prototype.add=function(p){ p.age=0; p.life=p.life||900; p.vx=p.vx||0; p.vy=p.vy||0; p.g=p.g||0; p.dr=p.dr==null?1:p.dr; p.rot=p.rot||0; p.vr=p.vr||0; p.a=p.a==null?1:p.a; p.seed=Math.random()*1000; this.a.push(p); return p; };
  PS.prototype.update=function(dt,k){ var a=this.a; for(var i=a.length-1;i>=0;i--){ var p=a[i]; p.age+=dt; if(p.age>=p.life||p.dead){ a.splice(i,1); continue; }
      if(p.px==null){ p.px=p.x; p.py=p.y; } else { p.px=p.x; p.py=p.y; }
      var dr=Math.pow(p.dr,k); p.vx*=dr; p.vy*=dr; p.vy+=p.g*k;
      if(p.turb){ p.vx+=Math.sin(p.age*0.013+p.seed)*p.turb*k; }
      p.x+=p.vx*k; p.y+=p.vy*k; p.rot+=p.vr*k; if(p.f!=null) p.f+=(p.fs||0.3)*k; if(p.fn) p.fn(p,dt,k); } };
  PS.prototype.draw=function(c){ var a=this.a;
    for(var i=0;i<a.length;i++){ var p=a[i], u=p.age/p.life, fa=p.a*(p.fade==="in"?Math.sin(u*PI):1-Math.pow(u,p.fp||1.4));
      switch(p.t){
        case "glow": c.globalCompositeOperation="lighter"; glow(c,p.x,p.y,p.r*(p.grow?lerp(1,p.grow,u):1),p.col,fa); break;
        case "spark": c.globalCompositeOperation="lighter"; var sp=Math.hypot(p.vx,p.vy), ln=(p.len||3)*sp+1;
          if(sp>0.01){ var nx=p.vx/sp, ny=p.vy/sp; c.globalAlpha=fa; c.strokeStyle=p.col2||"#ffe9a8"; c.lineWidth=(p.w||1.6)*(1-u*0.6); c.lineCap="round";
            c.beginPath(); c.moveTo(p.x-nx*ln,p.y-ny*ln); c.lineTo(p.x,p.y); c.stroke(); }
          glow(c,p.x,p.y,(p.w||1.6)*4,p.col||C.gold,fa*0.8); break;
        case "flame": c.globalCompositeOperation="lighter"; var fc=u<.18?C.hot:u<.45?C.gold:u<.75?C.fire:C.red;
          glow(c,p.x,p.y,p.r*(u<.3?lerp(.6,1.1,u/.3):lerp(1.1,.25,(u-.3)/.7)),fc,fa*(u<.1?u/.1:1)); break;
        case "smoke": c.globalCompositeOperation="source-over"; c.globalAlpha=fa*0.35; c.fillStyle=p.col||"rgba(90,70,140,1)"; c.beginPath(); c.arc(p.x,p.y,p.r*lerp(.6,1.8,u),0,TAU); c.fill(); break;
        case "drop": c.globalCompositeOperation="source-over"; c.globalAlpha=fa; var dg=c.createRadialGradient(p.x-p.r*.3,p.y-p.r*.3,0,p.x,p.y,p.r);
          dg.addColorStop(0,"#fff6cf"); dg.addColorStop(.5,"#ffc23a"); dg.addColorStop(1,"#b55e00"); c.fillStyle=dg; c.beginPath(); c.arc(p.x,p.y,p.r,0,TAU); c.fill();
          c.globalCompositeOperation="lighter"; glow(c,p.x,p.y,p.r*2.6,C.gold,fa*.35); break;
        case "coin": drawCoin(c,p,fa); break;
        case "chip": drawChip(c,p,fa); break;
        case "shred": c.globalCompositeOperation="source-over"; c.save(); c.globalAlpha=fa; c.translate(p.x,p.y); c.rotate(p.rot); c.scale(Math.cos(p.age*0.02+p.seed),1);
          c.fillStyle=p.col||"#efe6ff"; c.fillRect(-p.r,-p.r*0.6,p.r*2,p.r*1.2); c.restore(); break;
        case "star": c.globalCompositeOperation="lighter"; star(c,p.x,p.y,p.r*(p.fade==="in"?Math.sin(u*PI)*1.3:1-u*.5),p.rot,fa); break;
        case "ring": c.globalCompositeOperation="lighter"; var rr=lerp(p.r0,p.r1,E.out3(u)), lw=(p.w||6)*(1-u)+0.5;
          var cols=p.chroma?["rgba(255,90,90,","rgba(120,255,160,","rgba(110,150,255,"]:["rgba(255,214,110,"]; for(var q=0;q<cols.length;q++){ c.globalAlpha=1; c.strokeStyle=cols[q]+(fa*(p.chroma?.7:.9))+")"; c.lineWidth=lw; c.beginPath();
            c.ellipse(p.x,p.y,Math.max(.1,rr+(q-1)*(p.chroma?lw*0.6:0)),Math.max(.1,(rr+(q-1)*(p.chroma?lw*0.6:0))*(p.flat||1)),0,0,TAU); c.stroke(); } break;
      } }
    c.globalAlpha=1; c.globalCompositeOperation="source-over"; };
  function drawCoin(c,p,fa){ var s=p.s*(p.sc||1); if(s<1) return; var fr=Math.floor(p.f||0)%8; if(fr<0) fr+=8;
    c.globalCompositeOperation="source-over";
    var sp=Math.hypot(p.vx,p.vy);
    if(p.blur&&sp>5){ for(var g=3;g>=1;g--){ c.globalAlpha=fa*0.16*(4-g)/3; dc(p.x-p.vx*g*0.55,p.y-p.vy*g*0.55); } }
    c.globalAlpha=fa; dc(p.x,p.y);
    if(fr===0||fr===7){ c.globalCompositeOperation="lighter"; star(c,p.x-s*0.18,p.y-s*0.2,s*1.1,p.age*0.004,fa*0.85); }
    function dc(x,y){ if(ready(IMG.coin)) c.drawImage(IMG.coin,fr*128,0,128,128,x-s/2,y-s/2,s,s); else { c.fillStyle="#ffc23a"; c.beginPath(); c.arc(x,y,s/2,0,TAU); c.fill(); } } }
  function drawChip(c,p,fa){ c.save(); c.globalCompositeOperation="source-over"; c.globalAlpha=fa; c.translate(p.x,p.y); c.rotate(p.rot); var s=p.sc||1; c.scale(s,s);
    c.font="900 "+p.fs2+"px ui-monospace,Menlo,Consolas,monospace"; var w=c.measureText(p.txt).width+14, h=p.fs2+12;
    rr(c,-w/2,-h/2,w,h,7); var g=c.createLinearGradient(0,-h/2,0,h/2); g.addColorStop(0,"#3b2596"); g.addColorStop(1,"#170c48"); c.fillStyle=g; c.fill();
    c.lineWidth=1.6; c.strokeStyle="rgba(255,210,90,"+(.95*fa)+")"; c.stroke(); c.fillStyle="#fff4c8"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(p.txt,0,1);
    c.globalCompositeOperation="lighter"; glow(c,0,0,w*0.7,C.gold,fa*0.25); c.restore(); }
  function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
  function burst(ps,x,y,n,o){ o=o||{}; for(var i=0;i<n;i++){ var a=(o.a0==null?0:o.a0)+Math.random()*(o.spread==null?TAU:o.spread), v=rnd(o.v0||2,o.v1||9);
      ps.add({t:"spark",x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g==null?0.12:o.g,dr:o.dr||0.93,life:rnd(o.l0||380,o.l1||820),w:rnd(1,2.4),len:o.len||2.4,col:o.col||C.gold,col2:o.col2}); } }

  /* ---------------- helpers ---------------- */
  function rect(el){ try{ if(!el||!el.isConnected) return null; var r=el.getBoundingClientRect(); return (r.width||r.height)?r:null; }catch(e){ return null; } }
  function onScreen(r){ return r&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth; }
  function cx(r){ return r.left+r.width/2; } function cy(r){ return r.top+r.height/2; }
  function sfx(n){ try{ W.ASBG&&ASBG.sfx&&ASBG.sfx(n); }catch(e){} }
  function hap(k){ try{ var h=W.Telegram&&Telegram.WebApp&&Telegram.WebApp.HapticFeedback; if(h) h.impactOccurred(k||"light"); }catch(e){} }
  function bump(el,big){ try{ el.animate([{transform:"scale(1)",filter:"brightness(1)"},{transform:"scale("+(big?1.22:1.12)+")",filter:"brightness(1.7) drop-shadow(0 0 12px rgba(255,200,61,.95))",offset:.3},{transform:"scale(.96)",offset:.62},{transform:"scale(1.02)",offset:.82},{transform:"scale(1)",filter:"brightness(1)"}],{duration:520,easing:"ease-out"}); }catch(e){} }
  var lastTap={el:null,t:0,r:null};
  D.addEventListener("pointerdown",function(e){ var b=e.target&&e.target.closest&&e.target.closest("button,.btn,[role=button],a"); if(b){ lastTap.el=b; lastTap.t=Date.now(); try{ lastTap.r=b.getBoundingClientRect(); }catch(_){ lastTap.r=null; } } },true);
  function tapRect(){ if(!lastTap.el||Date.now()-lastTap.t>8000) return null; return rect(lastTap.el)||lastTap.r||null; }
  function N(lo,hi){ return LOW?lo:hi; }

  /* =====================================================================
     1) INTRO — sikkon ki baarish (din me ek baar)
     ===================================================================== */
  FX.rain=function(cb){
    if(RM||FX._intro){ cb&&cb(); return false; }
    FX._intro=1; ensure();
    var en=!!FX.en, Wd=vw, Hd=vh, ps=new PS(), back=new PS();
    var LS=Math.min(Wd*0.3,132), LX=Wd/2, LY=Math.max(LS*0.62+24,Hd*0.17)+LS*0.12;
    var TP=Math.min(Wd*0.118,54), title=metal("ASB Rewards",TP,{depth:5}), TY=LY+LS*0.62+TP*0.78;
    var sub=metal(en?"Today's coins are here!":"Aaj ke sikke aa gaye!",Math.min(Wd*0.074,32),{depth:3});
    var pts=samplePts(title,N(4.2,2.7)), tps=pts.map(function(q){ return {tx:LX+q[0],ty:TY+q[1],x:LX,y:LY,vx:0,vy:0,on:0,gone:0,d:0}; });
    tps.forEach(function(p){ var a=Math.random()*TAU, v=rnd(4,17); p.vx=Math.cos(a)*v; p.vy=Math.sin(a)*v; p.d=(p.tx-(LX-title.w/2))/title.w; });
    var COLS=Math.ceil(Wd/5)+2, hh=new Float32Array(COLS), hv=new Float32Array(COLS), CW=Wd/(COLS-2);
    var motes=[]; for(var i=0;i<N(18,42);i++) motes.push({x:Math.random()*Wd,y:Math.random()*Hd,z:Math.random(),s:rnd(.2,1)});
    var chest={x:-200,y:Hd,f:0,glow:0,w:Math.min(Wd*0.42,190)}; chest.h=chest.w*300/305;
    var comet=[], hit=0, opened=0, washed=0, absorbed=0, coinsMade=0, out=-1, outX=0, outY=0, OUT=480, fin=false;
    var COINS=N(20,44);
    function level(t){ var a=E.out3(prog(t,1050,1850)), s=Math.sin(PI*prog(t,2050,2750)); return lerp(Hd+60,Hd*0.715,a)-s*Hd*0.075; }
    function surf(x,t){ var i=clamp(Math.round(x/CW)+1,0,COLS-1); return level(t)+hh[i]+Math.sin(x*0.022+t*0.0046)*4.5+Math.sin(x*0.009-t*0.0029)*6.5; }
    function poke(x,f){ var i=clamp(Math.round(x/CW)+1,1,COLS-2); hv[i]+=f; hv[i-1]+=f*0.5; hv[i+1]+=f*0.5; }
    var S={block:true,bloom:1,
      skip:function(x,y){ if(out<0){ out=S.t; outX=x; outY=y; OUT=320; } },
      bg:function(c){ var a=Math.min(1,S.t/260), oa=out>=0?1-E.in2(prog(S.t,out,out+OUT)):1;
        c.globalAlpha=a; var g=c.createRadialGradient(Wd/2,Hd*0.3,10,Wd/2,Hd*0.42,Math.max(Wd,Hd)*0.9);
        g.addColorStop(0,"#3a1d8c"); g.addColorStop(.38,"#170b44"); g.addColorStop(1,"#04030c"); c.fillStyle=g; c.fillRect(0,0,Wd,Hd);
        /* door ke dhundhle bokeh (gehrai) */
        c.globalCompositeOperation="lighter";
        for(var i=0;i<motes.length;i++){ var m=motes[i]; glow(c,m.x,m.y,lerp(1.4,9,m.z),m.z>.6?C.vio:C.gold,a*lerp(.5,.13,m.z)*m.s); }
        c.globalCompositeOperation="source-over"; c.globalAlpha=1; if(oa<1) S._oa=oa; },
      update:function(dt,k){ var t=S.t, i;
        for(i=0;i<motes.length;i++){ var m=motes[i]; m.y-=(0.15+m.z*0.35)*k; m.x+=Math.sin(t*0.0007+i)*0.12*k; if(m.y<-10){ m.y=Hd+10; m.x=Math.random()*Wd; } }
        /* dhoomketu */
        if(t<620){ var u=E.in2(prog(t,100,620)), x=lerp(Wd*1.05,LX,u), y=lerp(-Hd*0.08,LY,u); comet.push([x,y]); if(comet.length>22) comet.shift();
          if(t>100&&Math.random()<0.7) ps.add({t:"spark",x:x,y:y,vx:rnd(-1,1)+1.6,vy:rnd(-1,1)-1.2,dr:.92,life:rnd(260,520),col:C.hot,w:1.2,len:2}); if(!S._wh&&t>140){ S._wh=1; sfx("whoosh"); } }
        else if(!hit){ hit=1; comet=[]; quake(11); hap("heavy"); sfx("boom");
          ps.add({t:"ring",x:LX,y:LY,r0:10,r1:Wd*0.75,w:9,life:820,chroma:true}); ps.add({t:"ring",x:LX,y:LY,r0:6,r1:Wd*0.42,w:4,life:600});
          burst(ps,LX,LY,N(26,60),{v0:4,v1:16,l0:420,l1:1000,len:3,g:.08}); ps.add({t:"glow",x:LX,y:LY,r:Wd*0.75,col:C.hot,life:520,a:.85,fp:2.2});
          ps.add({t:"star",x:LX,y:LY,r:Wd*1.25,life:700,a:1,rot:0}); }
        /* akshar: pehle phootkar bikhre, phir spring se apni jagah */
        if(hit&&!washed){ var kk=clamp((t-760)/520,0,1); kk=kk*kk*0.22;
          for(i=0;i<tps.length;i++){ var p=tps[i]; if(t<700){ p.vx*=0.9; p.vy*=0.9; } else { p.vx=p.vx*0.78+(p.tx-p.x)*kk; p.vy=p.vy*0.78+(p.ty-p.y)*kk; } p.x+=p.vx*k; p.y+=p.vy*k; } }
        /* sikke logo ke taj se */
        if(t>1000&&t<1950){ var due=Math.min(COINS,Math.floor((t-1000)/950*COINS)); while(coinsMade<due){ coinsMade++;
            ps.add({t:"coin",x:LX+rnd(-.22,.22)*LS,y:LY-LS*0.36,vx:rnd(-5,5),vy:rnd(-12,-6.5),g:.36,dr:.995,life:4000,s:rnd(22,42),f:Math.random()*8,fs:rnd(.25,.45),blur:1,coin:1});
            if(coinsMade%6===1) sfx("coin"); } }
        /* lahar ki physics (height field) */
        for(var it=0;it<2;it++){ for(i=1;i<COLS-1;i++){ hv[i]+=(hh[i-1]+hh[i+1]-2*hh[i])*0.2-hh[i]*0.006; } for(i=0;i<COLS;i++){ hv[i]*=0.984; hh[i]+=hv[i]*0.5*k; if(hh[i]>16) hh[i]=16; else if(hh[i]<-16) hh[i]=-16; } }
        /* sikke paani me girte hain — chheentein */
        for(i=0;i<ps.a.length;i++){ var q=ps.a[i]; if(q.coin&&!q.sunk&&q.vy>0&&q.y>surf(q.x,t)-q.s*0.2){ q.sunk=1; q.vy*=0.18; q.vx*=0.3; q.g=0.02; q.dr=0.9; q.life=q.age+700; q.a=0.55;
            poke(q.x,q.s*0.045); for(var j=0;j<N(3,6);j++) ps.add({t:"drop",x:q.x+rnd(-6,6),y:surf(q.x,t)-2,vx:rnd(-2.4,2.4),vy:rnd(-6.5,-2.5),g:.34,life:rnd(500,800),r:rnd(1.6,3.4)});
            ps.add({t:"ring",x:q.x,y:surf(q.x,t)+2,r0:3,r1:q.s*0.9,w:1.4,flat:.25,life:360}); } }
        /* sandook = naav */
        if(t>1650){ var cu=E.out3(prog(t,1650,2450)); chest.x=lerp(-chest.w*0.6,Wd/2,cu); }
        var sy=surf(chest.x,t), sl=(surf(chest.x+14,t)-surf(chest.x-14,t))/28;
        chest.y=sy-chest.h*0.58+Math.sin(t*0.006)*2; chest.rot=Math.atan(sl)*0.85;
        if(t>1650&&t<2500&&Math.random()<0.35) poke(chest.x+rnd(-chest.w*.4,chest.w*.4),(Math.random()<.5?-1:1)*0.25);
        /* lahar akshar baha le jaati hai -> sandook me */
        if(!washed&&t>2140){ washed=1; for(i=0;i<tps.length;i++){ var w=tps[i]; w.x=w.tx; w.y=w.ty; w.vx=rnd(-0.6,1.2); w.vy=rnd(-.5,.6); w.on=t+w.d*340+rnd(0,90); } sfx("whoosh"); }
        if(washed&&!opened){ var mx=chest.x, my=chest.y-chest.h*0.02;
          for(i=0;i<tps.length;i++){ var p2=tps[i]; if(p2.gone||t<p2.on) continue; var ag=(t-p2.on);
            var dx=mx-p2.x, dy=my-p2.y, dd=Math.hypot(dx,dy)||1, pull=Math.min(2.6,0.12+ag*0.0055);
            p2.vx=p2.vx*0.9+(dx/dd)*pull+Math.sin(ag*0.02+i)*0.25; p2.vy=p2.vy*0.9+(dy/dd)*pull+0.18; p2.x+=p2.vx*k; p2.y+=p2.vy*k;
            if(dd<chest.w*0.16||t>2780){ p2.gone=1; absorbed++; if(absorbed%40===0) ps.add({t:"glow",x:mx,y:my,r:chest.w*0.5,col:C.gold,life:260,a:.4}); } }
          chest.glow=absorbed/Math.max(1,tps.length); }
        /* sandook phatkar khulta hai */
        if(!opened&&t>2800){ opened=1; chest.f=1; hap("medium"); sfx("open"); }
        if(opened===1&&t>2880){ opened=2; chest.f=2; quake(9); hap("heavy"); sfx("win"); var ox=chest.x, oy=chest.y-chest.h*0.12;
          ps.add({t:"ring",x:ox,y:oy,r0:chest.w*0.3,r1:Math.max(Wd,Hd)*0.8,w:10,life:900,chroma:true});
          ps.add({t:"glow",x:ox,y:oy,r:Wd*0.9,col:C.hot,life:700,a:.9,fp:2});
          burst(ps,ox,oy,N(26,64),{a0:-PI*0.95,spread:PI*0.9,v0:5,v1:17,g:.22,l0:600,l1:1300,len:2.8});
          for(var c2=0;c2<N(10,26);c2++) ps.add({t:"coin",x:ox+rnd(-14,14),y:oy,vx:rnd(-6,6),vy:rnd(-17,-9),g:.42,life:2600,s:rnd(20,36),f:Math.random()*8,fs:.42,blur:1,coin:1});
          for(var gm=0;gm<N(6,14);gm++) ps.add({t:"star",x:ox+rnd(-chest.w*.5,chest.w*.5),y:oy+rnd(-chest.h*.9,0),r:rnd(30,70),life:rnd(500,900),fade:"in",rot:Math.random()}); }
        if(opened===2&&S.t%3<1&&Math.random()<0.5) ps.add({t:"glow",x:chest.x+rnd(-chest.w*.3,chest.w*.3),y:chest.y-chest.h*rnd(.1,.4),vy:rnd(-1.6,-.6),r:rnd(3,7),col:Math.random()<.3?C.vio:C.gold,life:900,fade:"in"});
        ps.update(dt,k);
        if(out<0&&t>3560){ out=t; outX=chest.x; outY=chest.y; OUT=480; }
        if(out>=0&&t>out+OUT&&!fin){ fin=true; S.done=true; }
      },
      draw:function(c){ var t=S.t, i;
        /* logo ke peeche ghoomti roshni ki kiranein */
        var ra=hit?Math.min(1,(t-620)/300)*(1-prog(t,2200,2700)):0;
        if(ra>0) rays(c,LX,LY,LS*2.4,10,t*0.00025,ra*0.32,"255,210,110");
        /* dhoomketu ki poonchh */
        if(comet.length>1){ c.globalCompositeOperation="lighter"; c.lineCap="round";
          for(i=1;i<comet.length;i++){ var u=i/comet.length; c.globalAlpha=u*0.9; c.strokeStyle="rgba(255,"+Math.round(200+55*u)+","+Math.round(120+120*u)+",1)"; c.lineWidth=u*7+0.5; c.beginPath(); c.moveTo(comet[i-1][0],comet[i-1][1]); c.lineTo(comet[i][0],comet[i][1]); c.stroke(); }
          var hd=comet[comet.length-1]; glow(c,hd[0],hd[1],34,C.hot,1); star(c,hd[0],hd[1],80,t*0.01,.9); }
        /* logo */
        if(hit){ var ls=E.spring((t-620)/1000,2.6,.36), lr=Math.sin((t-620)*0.012)*0.06*Math.exp(-(t-620)/500);
          var lgA=out>=0?1:1, sz=LS*ls; c.save(); c.translate(LX,LY-(washed?E.out3(prog(t,2140,2600))*6:0)); c.rotate(lr);
          c.globalCompositeOperation="lighter"; glow(c,0,0,sz*1.05,C.gold,.55*lgA); c.globalCompositeOperation="source-over";
          rr(c,-sz/2,-sz/2,sz,sz,sz*0.24); c.save(); c.clip(); if(ready(IMG.logo)) c.drawImage(IMG.logo,-sz/2,-sz/2,sz,sz); else { c.fillStyle="#2a1670"; c.fill(); } c.restore();
          c.lineWidth=3; var bg=c.createLinearGradient(0,-sz/2,0,sz/2); bg.addColorStop(0,"#fff3c4"); bg.addColorStop(.5,"#ffb627"); bg.addColorStop(1,"#a85d00"); c.strokeStyle=bg; rr(c,-sz/2,-sz/2,sz,sz,sz*0.24); c.stroke();
          var sh=prog(t,1250,1900); if(sh>0&&sh<1){ c.save(); rr(c,-sz/2,-sz/2,sz,sz,sz*0.24); c.clip(); c.globalCompositeOperation="lighter"; var gx=lerp(-sz,sz,sh), gg=c.createLinearGradient(gx-sz*.3,-sz/2,gx+sz*.3,sz/2);
            gg.addColorStop(0,"rgba(255,255,255,0)"); gg.addColorStop(.5,"rgba(255,255,240,.55)"); gg.addColorStop(1,"rgba(255,255,255,0)"); c.fillStyle=gg; c.fillRect(-sz/2,-sz/2,sz,sz); c.restore(); }
          c.restore(); }
        /* naam: chingaariyan -> sone ke akshar */
        var solid=washed?0:E.io3(prog(t,1320,1560));
        if(hit&&solid<1){ c.globalCompositeOperation="lighter"; var pa=washed?1:1-solid;
          for(i=0;i<tps.length;i++){ var p=tps[i]; if(p.gone) continue; if(washed&&t<p.on){ glow(c,p.x,p.y,2.6,C.hot,.9); continue; }
            if(washed){ var spd=Math.hypot(p.vx,p.vy); if(spd>2){ c.globalAlpha=0.5; c.strokeStyle="#ffc44a"; c.lineWidth=1.1; c.beginPath(); c.moveTo(p.x-p.vx*1.3,p.y-p.vy*1.3); c.lineTo(p.x,p.y); c.stroke(); c.globalAlpha=1; } }
            glow(c,p.x,p.y,washed?2.6:2.1,i%11===0?C.vio:C.gold,pa*(washed?0.8:0.9)); } }
        if(solid>0&&!washed) drawMetal(c,title,LX,TY,{a:solid,s:lerp(1.08,1,solid),shine:prog(t,1560,2050)});
        if(opened===2){ var ora=prog(t,2880,3050)*(1-prog(t,3500,3700)); rays(c,chest.x,chest.y-chest.h*0.15,Math.max(Wd,Hd)*0.75,14,-t*0.0004,ora*0.38,"255,220,130"); }
        /* sikke (paani ke peeche wale pehle) */
        ps.draw(c);
        /* sandook */
        if(t>1650){ c.save(); c.translate(chest.x,chest.y); c.rotate(chest.rot||0);
          if(chest.glow>0||opened){ c.globalCompositeOperation="lighter"; glow(c,0,-chest.h*0.05,chest.w*(0.7+chest.glow*0.6),C.gold,(opened?1:chest.glow)*0.75); c.globalCompositeOperation="source-over"; }
          var sq=opened===2?1+0.12*Math.exp(-(t-2880)/120)*Math.sin((t-2880)*0.05):1;
          c.scale(1/sq*(opened===2?1.02:1),sq);
          if(ready(IMG.chest)) c.drawImage(IMG.chest,chest.f*305,0,305,300,-chest.w/2,-chest.h/2,chest.w,chest.h);
          c.restore(); }
        /* sone ka samundar */
        liquid(c,t);
        /* khulte sandook ki kiranein + subtitle */
        if(opened===2){
          var ss=E.spring((t-2930)/1000,2.4,.38); if(t>2930) drawMetal(c,sub,Wd/2,TY-TP*0.1,{s:ss,a:clamp((t-2930)/120,0,1),shine:prog(t,3050,3450)}); }
      },
      post:function(c){ /* bahar nikalna: sandook se chakra khulta hai aur app dikhta hai */
        if(out<0) return; var u=E.in3(prog(S.t,out,out+OUT)), R=Math.hypot(Math.max(outX,Wd-outX),Math.max(outY,Hd-outY))*1.1*u;
        c.globalCompositeOperation="destination-out"; var g=c.createRadialGradient(outX,outY,Math.max(0,R*0.82),outX,outY,R+1);
        g.addColorStop(0,"rgba(0,0,0,1)"); g.addColorStop(1,"rgba(0,0,0,0)"); c.fillStyle=g; c.beginPath(); c.arc(outX,outY,R+2,0,TAU); c.fill();
        c.globalCompositeOperation="lighter"; c.globalAlpha=(1-u)*0.9; c.strokeStyle="rgba(255,214,110,1)"; c.lineWidth=3; c.beginPath(); c.arc(outX,outY,R,0,TAU); c.stroke(); },
      end:function(){ FX._intro=0; cb&&cb(); }
    };
    function liquid(c,t){ var top=level(t); if(top>Hd+40) return; var x, y;
      c.globalCompositeOperation="source-over"; c.globalAlpha=1;
      c.beginPath(); c.moveTo(0,Hd); for(x=-4;x<=Wd+6;x+=5) c.lineTo(x,surf(x,t)); c.lineTo(Wd,Hd); c.closePath();
      var g=c.createLinearGradient(0,top-30,0,Hd); g.addColorStop(0,"#ffe17a"); g.addColorStop(.12,"#ffb21f"); g.addColorStop(.45,"#c86a00"); g.addColorStop(1,"#3c1a00"); c.fillStyle=g; c.fill();
      /* andar ke sikke (sone ka samundar) */
      c.save(); c.clip();
      for(var i=0;i<N(10,22);i++){ var px=((i*71.3+t*0.03*(i%2?1:-1))%(Wd+60)+Wd+60)%(Wd+60)-30, py=surf(px,t)+16+(i%5)*22+Math.sin(t*0.002+i)*4;
        c.globalAlpha=0.32-(i%5)*0.05; if(ready(IMG.coin)) c.drawImage(IMG.coin,(Math.floor(t/80+i)%8)*128,0,128,128,px-12,py-12,24,24); }
      /* gehrai me roshni ki lehrein (caustics) */
      c.globalCompositeOperation="lighter"; for(i=0;i<N(8,18);i++){ var qx=(i/18)*Wd+Math.sin(t*0.0013+i*1.7)*30, qy=surf(qx,t)+20+Math.abs(Math.sin(i*2.3))*60;
        glow(c,qx,qy,rnd(10,16),C.hot,0.12+0.1*Math.sin(t*0.006+i)); }
      c.restore();
      /* upar ki chamakti dhaar */
      c.globalCompositeOperation="lighter"; c.lineJoin="round";
      c.beginPath(); for(x=-4;x<=Wd+6;x+=5){ y=surf(x,t); if(x<0) c.moveTo(x,y); else c.lineTo(x,y); }
      c.globalAlpha=0.28; c.strokeStyle="#ffd56a"; c.lineWidth=10; c.stroke(); c.globalAlpha=0.95; c.strokeStyle="#fff6d2"; c.lineWidth=2.2; c.stroke();
      for(i=0;i<N(8,16);i++){ var sx=((i*97.7+t*0.06)%(Wd+40))-20, a=Math.max(0,Math.sin(t*0.005+i*2.1)); star(c,sx,surf(sx,t)+1,26+a*22,0,a*0.85); }
      c.globalAlpha=1; c.globalCompositeOperation="source-over"; }
    add(S); return true;
  };
  function rays(c,x,y,R,n,rot,a,rgb){ if(a<=0.01) return; c.save(); c.translate(x,y); c.rotate(rot); c.globalCompositeOperation="lighter";
    var g=c.createRadialGradient(0,0,0,0,0,R); g.addColorStop(0,"rgba("+rgb+","+a+")"); g.addColorStop(.5,"rgba("+rgb+","+(a*0.35)+")"); g.addColorStop(1,"rgba("+rgb+",0)"); c.fillStyle=g;
    for(var i=0;i<n;i++){ var a0=i/n*TAU, w=TAU/n*0.32; c.beginPath(); c.moveTo(0,0); c.arc(0,0,R,a0-w/2,a0+w/2); c.closePath(); c.fill(); } c.restore(); }

  /* =====================================================================
     2) points aaye — sikke phoot kar number me
     ===================================================================== */
  FX.coins=function(target,n,from){
    if(RM) return; var tr=rect(target); if(!onScreen(tr)) return;
    var sr=from?rect(from):tapRect(), sx=sr?cx(sr):vw/2, sy=sr?cy(sr):vh-90;
    if(Math.abs(sy-cy(tr))<40&&Math.abs(sx-cx(tr))<80) sy=Math.min(vh-50,cy(tr)+170);
    var K=clamp(Math.round(Math.log(Math.max(2,+n||10))*2.2),7,N(9,15)), ps=new PS(), coins=[], arrived=0, tx=cx(tr), ty=cy(tr), endT=-1;
    ps.add({t:"glow",x:sx,y:sy,r:70,col:C.hot,life:380,a:.9}); ps.add({t:"ring",x:sx,y:sy,r0:6,r1:70,w:5,life:420,chroma:true});
    burst(ps,sx,sy,N(10,22),{v0:3,v1:10,l0:300,l1:600});
    for(var i=0;i<K;i++){ var a=-PI/2+rnd(-1.25,1.25), v=rnd(5,11); coins.push({x:sx,y:sy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:rnd(28,40),f:Math.random()*8,fs:rnd(.3,.5),age:0,go:150+i*42,tr:[],done:0}); }
    var lbl=metal("+"+(+n||0)+" pts",Math.min(vw*0.07,28),{depth:3});
    hap("light"); sfx("coin");
    var S={bloom:.9,
      update:function(dt,k){ var t=S.t; tr=rect(target)||tr; tx=cx(tr); ty=cy(tr);
        for(var i=0;i<coins.length;i++){ var c=coins[i]; if(c.done) continue; c.age+=dt; c.f+=c.fs*k;
          if(c.age<c.go){ c.vx*=Math.pow(.9,k); c.vy=c.vy*Math.pow(.9,k)+0.18*k; }
          else { var dx=tx-c.x, dy=ty-c.y, d=Math.hypot(dx,dy)||1, acc=0.55+(c.age-c.go)*0.0065; if(!c.d0) c.d0=d; c.sc=0.6+0.65*Math.sin(PI*clamp(1-d/c.d0,0,1)*0.85+0.15);
            c.vx=c.vx*Math.pow(.86,k)+(dx/d)*acc*k*2.2; c.vy=c.vy*Math.pow(.86,k)+(dy/d)*acc*k*2.2;
            var sp=Math.hypot(c.vx,c.vy), mx=Math.min(26,d*0.5+4); if(sp>mx){ c.vx*=mx/sp; c.vy*=mx/sp; }
            if(d<16||c.age>c.go+1400){ c.done=1; arrived++; burst(ps,tx,ty,N(5,9),{v0:2,v1:6,l0:220,l1:420}); ps.add({t:"glow",x:tx,y:ty,r:36,col:C.hot,life:240,a:.8});
              if(arrived===1||arrived%3===0){ bump(target); sfx("coin"); } if(arrived===K){ endT=t; ps.add({t:"ring",x:tx,y:ty,r0:10,r1:110,w:7,life:620,chroma:true}); ps.add({t:"glow",x:tx,y:ty,r:110,col:C.gold,life:500,a:.7}); bump(target,1); hap("medium"); } } }
          c.x+=c.vx*k; c.y+=c.vy*k; c.tr.push(c.x,c.y); if(c.tr.length>16) c.tr.splice(0,2);
          if(Math.random()<0.35) ps.add({t:"glow",x:c.x+rnd(-6,6),y:c.y+rnd(-6,6),r:rnd(2,4),col:C.gold,life:380,vx:rnd(-.3,.3),vy:rnd(-.4,.2)}); }
        ps.update(dt,k); if(endT>0&&t>endT+1000) S.done=true; if(t>4200) S.done=true; },
      draw:function(c){ var i,j;
        for(i=0;i<coins.length;i++){ var o=coins[i]; if(o.done||o.tr.length<4) continue; c.globalCompositeOperation="lighter"; c.lineCap="round";
          for(j=2;j<o.tr.length;j+=2){ var u=j/o.tr.length; c.globalAlpha=u*0.55; c.strokeStyle="#ffcf5a"; c.lineWidth=u*o.s*0.32; c.beginPath(); c.moveTo(o.tr[j-2],o.tr[j-1]); c.lineTo(o.tr[j],o.tr[j+1]); c.stroke(); } }
        ps.draw(c);
        for(i=0;i<coins.length;i++){ var q=coins[i]; if(q.done) continue; drawCoin(c,{x:q.x,y:q.y,vx:q.vx,vy:q.vy,s:q.s,sc:q.sc||1,f:q.f,age:q.age,blur:1},1); }
        if(endT>0){ var u2=prog(S.t,endT,endT+1000); drawMetal(c,lbl,tx,ty-26-E.out3(u2)*38,{s:E.spring(u2*1.4,2.6,.4)*0.95,a:1-prog(S.t,endT+650,endT+1000),shine:u2}); } }
    };
    add(S);
  };

  /* =====================================================================
     3) check-in — panna phatta hai, neeche aag
     ===================================================================== */
  FX.tear=function(tile,pts){
    if(RM) return; var r=rect(tile); if(!onScreen(r)) return;
    var sm=(tile.querySelector("small")||{}).textContent||"", bg=(tile.querySelector("b")||{}).textContent||"";
    var pw=r.width, ph=r.height, s=DPR, pg=mk(Math.ceil((pw+8)*s),Math.ceil((ph+8)*s)), g=pg.getContext("2d"); g.scale(s,s); g.translate(4,4);
    rr(g,0,0,pw,ph,Math.min(12,pw*0.18)); var fg=g.createLinearGradient(0,0,0,ph); fg.addColorStop(0,"#3a2a86"); fg.addColorStop(1,"#1b1346"); g.fillStyle=fg; g.fill();
    g.lineWidth=1.6; g.strokeStyle="#ffcf4a"; g.stroke();
    g.fillStyle="rgba(255,255,255,.75)"; for(var x=6;x<pw-4;x+=6){ g.beginPath(); g.arc(x,3,1.1,0,TAU); g.fill(); }
    g.textAlign="center"; g.fillStyle="#d9d2ff"; g.font="700 "+Math.max(8,ph*0.17)+"px "+FONT; g.fillText(sm,pw/2,ph*0.38);
    g.fillStyle="#ffd54a"; g.font="900 "+Math.max(10,ph*0.3)+"px "+FONT; g.fillText(bg,pw/2,ph*0.78);
    var ps=new PS(), page={x:r.left+pw,y:r.top,rot:0,vx:0,vy:0,vr:0,free:0,ph:0}, lbl=pts?metal("+"+pts+" pts",Math.min(vw*0.068,26),{depth:3}):null, fx=cx(r), fy=r.bottom-ph*0.08, fs=Math.max(ph,pw)*0.55;
    var S={bloom:1,
      update:function(dt,k){ var t=S.t;
        if(t>170&&!page.free){ page.rot=-E.in2(prog(t,170,420))*0.38; if(t>=420){ page.free=1; page.vx=rnd(-1.4,1.4); page.vy=-1.5; page.vr=-0.012; sfx("whoosh"); hap("light");
            for(var i=0;i<N(6,14);i++) ps.add({t:"shred",x:r.left+Math.random()*pw,y:r.top+2,vx:rnd(-2,2),vy:rnd(-3,-.5),g:.14,dr:.97,life:rnd(700,1200),r:rnd(1.5,3.2),vr:rnd(-.2,.2),col:i%2?"#efe6ff":"#ffd54a"}); } }
        if(page.free){ page.vy+=0.34*k; page.vx+=Math.sin(t*0.009)*0.12*k; page.x+=page.vx*k; page.y+=page.vy*k; page.rot+=page.vr*k; page.ph+=0.13*k; }
        /* aag */
        if(t>300&&t<1450){ if(Math.random()<0.7) ps.add({t:"flame",x:fx+rnd(-pw*.22,pw*.22),y:fy-ph*rnd(.2,.5),vx:rnd(-.3,.3),vy:rnd(-2.6,-1.3),turb:.05,dr:.985,r:rnd(.22,.4)*fs,life:rnd(380,640)});
          if(Math.random()<0.45) ps.add({t:"spark",x:fx+rnd(-pw*.3,pw*.3),y:fy-ph*.3,vx:rnd(-1,1),vy:rnd(-5,-2),g:-.01,dr:.96,life:rnd(400,800),col:C.fire,col2:"#ffd08a",w:1.1,len:1.4}); }
        if(t>300&&!S._f){ S._f=1; ps.add({t:"ring",x:fx,y:cy(r),r0:4,r1:pw*1.4,w:5,life:520,chroma:true}); sfx("power"); }
        ps.update(dt,k); if(t>2000) S.done=true; },
      draw:function(c){ var t=S.t;
        /* aag ke neeche ka ujala */
        var fa=prog(t,260,500)*(1-prog(t,1350,1800)); if(fa>0){ c.globalCompositeOperation="lighter"; glow(c,fx,fy-ph*.35,fs*3,C.fire,fa*0.42); c.globalCompositeOperation="source-over"; }
        var F=t<300?0:t<1450?(E.spring((t-300)/1000,2.2,.35)*(1+0.55*Math.exp(-(t-300)/260)))*(1-prog(t,1150,1450)):0;
        if(F>0.02) fire(c,fx,fy,pw*0.62*F,ph*1.55*F,t);
        ps.draw(c);
        /* panna */
        var pa=1-prog(t,1350,1750); if(pa>0){ c.save(); c.globalAlpha=pa; c.translate(page.x,page.y);
          var lift=t<170?E.out3(t/170):1; c.rotate(page.rot); var sxx=page.free?Math.max(.18,Math.abs(Math.cos(page.ph))):1, sc=1+0.06*lift;
          c.shadowColor="rgba(0,0,0,.5)"; c.shadowBlur=14*lift; c.shadowOffsetY=8*lift;
          c.scale(sxx*sc,sc); c.drawImage(pg,-pw-4,-4,pw+8,ph+8); c.restore();
          if(t<420){ c.globalCompositeOperation="lighter"; glow(c,cx(r),cy(r),pw*1.1,C.gold,0.35*Math.sin(prog(t,0,420)*PI)); } }
        if(lbl&&t>460){ var u=prog(t,460,1900); drawMetal(c,lbl,cx(r),r.top-14-E.out3(u)*36,{s:E.spring((t-460)/1000,2.6,.38),a:1-prog(t,1500,1900),shine:prog(t,600,1100)}); } }
    };
    function fire(c,x,y,w,h,t){ c.save(); c.globalCompositeOperation="lighter";
      var L=[[1,1,["rgba(255,90,10,.85)","rgba(255,40,0,.45)","rgba(190,0,0,0)"],0],[.66,.78,["rgba(255,200,60,.95)","rgba(255,120,0,.65)","rgba(255,60,0,0)"],1.7],[.36,.5,["rgba(255,255,230,1)","rgba(255,224,120,.85)","rgba(255,170,40,0)"],3.1]];
      for(var i=0;i<L.length;i++){ var lw=w*L[i][0], lh=h*L[i][1]*(1+0.07*Math.sin(t*0.045+i*2)), sw=Math.sin(t*0.011+L[i][3])*lw*0.32+Math.sin(t*0.029+i)*lw*0.12;
        flame(c,x,y,lw,lh,sw,L[i][2]); }
      /* do chhoti lapatein side me */
      flame(c,x-w*0.32,y,w*0.34,h*0.48*(1+0.15*Math.sin(t*0.05)),Math.sin(t*0.017+1)*w*0.12,["rgba(255,170,40,.8)","rgba(255,80,0,.5)","rgba(255,40,0,0)"]);
      flame(c,x+w*0.3,y,w*0.3,h*0.42*(1+0.15*Math.sin(t*0.043+2)),Math.sin(t*0.021+3)*w*0.12,["rgba(255,170,40,.8)","rgba(255,80,0,.5)","rgba(255,40,0,0)"]);
      c.restore(); }
    function flame(c,x,y,w,h,sw,cols){ c.beginPath(); c.moveTo(x-w/2,y);
      c.bezierCurveTo(x-w*0.62,y-h*0.38,x+sw*0.45-w*0.22,y-h*0.7,x+sw,y-h);
      c.bezierCurveTo(x+sw*0.45+w*0.22,y-h*0.7,x+w*0.62,y-h*0.38,x+w/2,y);
      c.quadraticCurveTo(x,y+w*0.32,x-w/2,y); c.closePath();
      var g=c.createLinearGradient(x,y,x+sw,y-h); g.addColorStop(0,cols[0]); g.addColorStop(.48,cols[1]); g.addColorStop(1,cols[2]); c.fillStyle=g; c.fill(); }
    hap("medium"); add(S);
  };

  /* =====================================================================
     4) 8 PM DROP — bhaari akshar, glitch, code ke tukde
     ===================================================================== */
  FX.drop=function(card){
    if(RM) return; var r=rect(card); if(!onScreen(r)) return;
    var Wd=vw, Hd=vh, px=Math.min(Wd*0.2,96), Y=clamp(r.top+px*0.9,px*1.1,Hd*0.42), gap=px*0.82, L="DROP".split(""), ps=new PS(), CH="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var M=L.map(function(ch){ return metal(ch,px,{depth:Math.round(px*0.09)}); });
    var st=L.map(function(_,i){ return {t0:90+i*125,landed:0,x:Wd/2+(i-1.5)*gap}; }), SH=1480, rain=[];
    function code(){ var s="",n=3+Math.floor(Math.random()*3); for(var i=0;i<n;i++) s+=CH[Math.floor(Math.random()*CH.length)]; return s; }
    var S={bloom:1,
      update:function(dt,k){ var t=S.t, i;
        for(i=0;i<st.length;i++){ var o=st[i]; if(!o.landed&&t>=o.t0+260){ o.landed=t; quake(10-i*1.5); hap(i===3?"heavy":"medium"); if(i===0||i===3) sfx("boom"); else sfx("thud");
            for(var j=0;j<N(5,10);j++) ps.add({t:"smoke",x:o.x+rnd(-px*.3,px*.3),y:Y+px*0.42,vx:rnd(-3.2,3.2),vy:rnd(-1.2,-.2),dr:.94,r:rnd(px*.1,px*.2),life:rnd(500,900),col:"rgba(110,90,170,1)"});
            burst(ps,o.x,Y+px*0.4,N(8,16),{a0:-PI,spread:PI,v0:3,v1:10,g:.3,l0:300,l1:640,col:C.fire,col2:"#ffe0a0"});
            ps.add({t:"ring",x:o.x,y:Y+px*0.44,r0:px*0.2,r1:px*1.3,w:4,flat:.22,life:520}); } }
        if(t>SH&&!S._sh){ S._sh=1; quake(14); hap("heavy"); sfx("boom");
          for(i=0;i<st.length;i++){ for(var q=0;q<N(4,7);q++){ var a=Math.random()*TAU, v=rnd(4,13); ps.add({t:"chip",x:st[i].x+rnd(-px*.3,px*.3),y:Y+rnd(-px*.3,px*.3),vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,g:.16,dr:.955,vr:rnd(-.12,.12),life:rnd(1000,1500),txt:code(),fs2:Math.round(rnd(12,16)),sc:rnd(.9,1.15),fp:3}); }
            burst(ps,st[i].x,Y,N(8,18),{v0:4,v1:15,l0:400,l1:900,len:3,col:i%2?C.cyan:C.gold,col2:i%2?"#c9fbff":"#ffe9a8"}); }
          ps.add({t:"ring",x:Wd/2,y:Y,r0:20,r1:Math.max(Wd,Hd)*0.7,w:10,life:850,chroma:true}); ps.add({t:"glow",x:Wd/2,y:Y,r:Wd*0.8,col:C.hot,life:500,a:.8,fp:2});
          for(i=0;i<N(10,24);i++) rain.push({x:Math.random()*Wd,y:rnd(-Hd*0.3,Hd*0.2),v:rnd(10,22),l:rnd(30,90),c:Math.random()<.5?"#7ff3ff":"#ffd54a"}); }
        for(i=0;i<rain.length;i++) rain[i].y+=rain[i].v*k;
        ps.update(dt,k); if(t>2700) S.done=true; },
      bg:function(c){ var a=0.55*prog(S.t,0,200)*(1-prog(S.t,2200,2700)); c.fillStyle="rgba(6,4,18,"+a+")"; c.fillRect(0,0,Wd,Hd); },
      draw:function(c){ var t=S.t, i;
        var ga=prog(t,300,700)*(t<SH?1:0); if(ga>0){ c.globalCompositeOperation="lighter"; glow(c,Wd/2,Y,px*3.2,C.vio,ga*0.5); glow(c,Wd/2,Y,px*2,C.gold,ga*0.35*(1+0.4*Math.sin(t*0.02))); c.globalCompositeOperation="source-over"; }
        if(t<SH){ var chg=prog(t,1050,SH), gl=t>1300;
          for(i=0;i<st.length;i++){ var o=st[i]; if(t<o.t0) continue; var u=prog(t,o.t0,o.t0+260), y, sx=1, sy=1;
            if(!o.landed){ y=lerp(-px,Y,E.in2(u)); sx=.84; sy=1.28;
              for(var gh=3;gh>=1;gh--) drawMetal(c,M[i],o.x,y-gh*px*0.22,{sx:sx,sy:sy,a:0.14*(4-gh)}); }
            else { var a2=(t-o.landed)/1000; y=Y; var sq=Math.exp(-a2*9)*Math.cos(a2*34); sx=1+sq*0.22; sy=1-sq*0.26; }
            var jit=chg>0?(Math.random()-0.5)*chg*5:0;
            if(gl){ var off=4+Math.random()*6; c.globalCompositeOperation="lighter"; drawMetal(c,M[i],o.x+off+jit,y,{sx:sx,sy:sy,a:.35}); drawMetal(c,M[i],o.x-off+jit,y+1,{sx:sx,sy:sy,a:.35}); c.globalCompositeOperation="source-over";
              slices(c,M[i],o.x+jit,y,sx,sy,t); }
            else drawMetal(c,M[i],o.x+jit,y,{sx:sx,sy:sy*(1+chg*0.02),shine:o.landed?prog(t,o.landed+80,o.landed+600):-1});
            if(chg>0){ c.globalCompositeOperation="lighter"; glow(c,o.x,y,px*0.8,C.hot,chg*0.5); c.globalCompositeOperation="source-over"; } } }
        if(rain.length){ c.globalCompositeOperation="lighter"; c.lineCap="round"; var ra=1-prog(t,SH+400,SH+1100);
          for(i=0;i<rain.length;i++){ var q=rain[i]; var gr=c.createLinearGradient(q.x,q.y-q.l,q.x,q.y); gr.addColorStop(0,"rgba(0,0,0,0)"); gr.addColorStop(1,q.c); c.globalAlpha=ra*0.8; c.strokeStyle=gr; c.lineWidth=2; c.beginPath(); c.moveTo(q.x,q.y-q.l); c.lineTo(q.x,q.y); c.stroke(); } }
        ps.draw(c); }
    };
    function slices(c,Mm,x,y,sx,sy,t){ var n=6, hh=Mm.h/n; for(var s=0;s<n;s++){ var dx=(Math.sin(t*0.09+s*7.1)>.35?1:0)*rnd(-14,14);
        c.save(); c.translate(x+dx,y); c.scale(sx,sy); c.beginPath(); c.rect(-Mm.ax,-Mm.ay+s*hh,Mm.w,hh+0.5); c.clip(); c.drawImage(Mm.c,-Mm.ax,-Mm.ay,Mm.w,Mm.h); c.restore(); } }
    add(S);
  };

  /* =====================================================================
     5) redeem — ₹ palatkar kaagaz ka jahaaz, loop, chamakti lakeer
     ===================================================================== */
  FX.plane=function(from){
    if(RM) return; var r=rect(from)||tapRect(), x0=r?cx(r):vw/2, y0=r?cy(r):vh*0.62, Wd=vw, Hd=vh;
    var yR=y0-46, rs=metal("₹",Math.min(Wd*0.22,92),{depth:6}), ps=new PS(), trail=[], P=[[x0,yR],[x0-Wd*0.26,y0-Hd*0.06],[x0-Wd*0.1,y0-Hd*0.3],[x0+Wd*0.16,y0-Hd*0.2],[x0+Wd*0.02,y0-Hd*0.1],[x0-Wd*0.05,y0-Hd*0.24],[Wd*0.72,Hd*0.12],[Wd+90,-80]];
    var pos={x:x0,y:y0,a:0,s:0}, T0=520, TD=1350, flash=0;
    function cr(p0,p1,p2,p3,t){ var t2=t*t,t3=t2*t; return 0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3); }
    function path(u){ var n=P.length-1, f=u*n, i=Math.min(n-1,Math.floor(f)), t=f-i, a=P[Math.max(0,i-1)], b=P[i], c2=P[i+1], d=P[Math.min(n,i+2)]; return [cr(a[0],b[0],c2[0],d[0],t),cr(a[1],b[1],c2[1],d[1],t)]; }
    var S={bloom:1,
      update:function(dt,k){ var t=S.t;
        if(t>380&&!S._sw){ S._sw=1; ps.add({t:"glow",x:x0,y:yR,r:110,col:C.cyan,life:320,a:.9}); ps.add({t:"ring",x:x0,y:yR,r0:8,r1:110,w:6,life:480,chroma:true}); burst(ps,x0,yR,N(10,20),{v0:3,v1:9,col:C.cyan,col2:"#d8fbff",l0:250,l1:520}); sfx("whoosh"); hap("medium"); }
        if(t>T0){ var u=E.io3(prog(t,T0,T0+TD)), p=path(u), q=path(Math.min(1,u+0.012)); pos.a=Math.atan2(q[1]-p[1],q[0]-p[0]); pos.x=p[0]; pos.y=p[1]; pos.s=0.9+Math.sin(u*PI)*0.55-u*0.25;
          trail.push([p[0],p[1]]); if(trail.length>44) trail.shift();
          if(Math.random()<0.6) ps.add({t:"glow",x:p[0]+rnd(-5,5),y:p[1]+rnd(-5,5),r:rnd(2,4.5),col:Math.random()<.5?C.cyan:C.gold,life:rnd(400,700),vx:rnd(-.3,.3),vy:rnd(-.2,.4)});
          if(u>=1&&!S._ex){ S._ex=1; flash=t; burst(ps,Math.min(Wd-10,p[0]),Math.max(10,p[1]),N(8,16),{v0:3,v1:12,col:C.cyan}); } }
        ps.update(dt,k); if(t>T0+TD+700) S.done=true; },
      draw:function(c){ var t=S.t, i;
        /* ₹: ubhar ke palatta hai */
        if(t<520){ var sc=E.spring(t/1000,2.8,.4), fl=prog(t,260,520), sxx=Math.cos(fl*PI/2);
          var ry=lerp(y0,yR,E.out3(prog(t,0,300))); c.globalCompositeOperation="lighter"; glow(c,x0,ry,95*sc,C.gold,.65); rays(c,x0,ry,140*sc,10,t*0.002,.3,"255,210,110"); c.globalCompositeOperation="source-over";
          drawMetal(c,rs,x0,lerp(y0,yR,E.out3(prog(t,0,300))),{sx:Math.max(.04,sxx),sy:1,s:sc*1.05,shine:prog(t,60,300)}); }
        /* lakeer */
        if(trail.length>2){ c.globalCompositeOperation="lighter"; c.lineCap="round"; c.lineJoin="round";
          for(i=1;i<trail.length;i++){ var u2=i/trail.length; c.globalAlpha=u2*0.85; c.strokeStyle=u2>.7?"#e9fdff":u2>.35?"#7fe8ff":"#ffcf5a"; c.lineWidth=u2*7; c.beginPath(); c.moveTo(trail[i-1][0],trail[i-1][1]); c.lineTo(trail[i][0],trail[i][1]); c.stroke(); }
          c.globalAlpha=1; }
        ps.draw(c);
        /* jahaaz */
        if(t>380&&t<T0+TD){ var ap=t<T0?E.out3(prog(t,380,T0)):1, s=(t<T0?lerp(.3,.9,ap):pos.s)*Math.min(vw*0.15,62)/30, px=t<T0?x0:pos.x, py=t<T0?yR:pos.y, an=t<T0?-0.5:pos.a;
          c.save(); c.translate(px,py); c.rotate(an); c.scale(s,s*(0.72+0.28*Math.abs(Math.cos(t*0.006)))); c.globalAlpha=ap;
          c.globalCompositeOperation="lighter"; glow(c,-6,0,26,C.cyan,.35); c.globalCompositeOperation="source-over";
          c.shadowColor="rgba(0,0,0,.35)"; c.shadowBlur=8; c.shadowOffsetY=4;
          c.fillStyle="#f4f9ff"; c.beginPath(); c.moveTo(30,0); c.lineTo(-22,-17); c.lineTo(-10,0); c.closePath(); c.fill(); c.shadowColor="transparent";
          c.fillStyle="#cfe3ff"; c.beginPath(); c.moveTo(30,0); c.lineTo(-22,15); c.lineTo(-10,0); c.closePath(); c.fill();
          c.fillStyle="#97bdf0"; c.beginPath(); c.moveTo(30,0); c.lineTo(-10,0); c.lineTo(-16,7); c.closePath(); c.fill();
          c.strokeStyle="rgba(90,130,210,.9)"; c.lineWidth=0.9; c.beginPath(); c.moveTo(30,0); c.lineTo(-22,-17); c.lineTo(-10,0); c.lineTo(-22,15); c.closePath(); c.moveTo(30,0); c.lineTo(-10,0); c.stroke();
          c.restore(); }
        if(flash){ var fa=1-prog(t,flash,flash+320); c.globalCompositeOperation="lighter"; glow(c,Math.min(Wd-6,pos.x),Math.max(6,pos.y),90,C.cyan,fa*.8); } }
    };
    add(S);
  };

  /* =====================================================================
     6) website — bindi charge hoti hai, sikka banti hai, points me girti hai
     ===================================================================== */
  FX.dot=function(word,target){
    if(RM||!word||!target) return; var is=word.querySelectorAll("i"), dot=null;
    for(var i=is.length-1;i>=0;i--){ if(is[i].textContent==="."){ dot=is[i]; break; } }
    var r=rect(dot), tr=rect(target); if(!onScreen(r)||!onScreen(tr)) return;
    var x0=cx(r), y0=r.bottom-r.height*0.24, s=clamp(r.height*0.82,28,46), ps=new PS(), tx=cx(tr), ty=cy(tr), landed=0;
    var ctl=[Math.max(x0,tx)+60,Math.min(y0,ty)-90];
    var S={bloom:1,
      update:function(dt,k){ var t=S.t;
        if(t<380&&Math.random()<0.7){ var a=Math.random()*TAU, d=rnd(28,56); ps.add({t:"spark",x:x0+Math.cos(a)*d,y:y0+Math.sin(a)*d,vx:-Math.cos(a)*d/14,vy:-Math.sin(a)*d/14,dr:1,life:220,w:1.2,len:1.6,col:C.gold}); }
        if(t>=380&&!S._p){ S._p=1; try{ dot.style.transition="opacity .08s"; dot.style.opacity="0"; }catch(e){} ps.add({t:"ring",x:x0,y:y0,r0:4,r1:60,w:5,life:420,chroma:true}); ps.add({t:"glow",x:x0,y:y0,r:70,col:C.hot,life:300,a:.9}); burst(ps,x0,y0,N(8,16),{v0:3,v1:9,l0:300,l1:600}); sfx("pop"); }
        if(t>520&&!landed){ var u=E.io3(prog(t,520,1550)), a2=1-u, x=a2*a2*x0+2*a2*u*ctl[0]+u*u*tx, y=a2*a2*y0+2*a2*u*ctl[1]+u*u*ty;
          if(Math.random()<0.8) ps.add({t:"glow",x:x+rnd(-4,4),y:y+rnd(-4,4),r:rnd(2,4),col:Math.random()<.25?C.vio:C.gold,life:rnd(380,620),vy:rnd(-.2,.3)});
          S.cx=x; S.cy=y; S.sc=lerp(1,.62,u);
          if(u>=1){ landed=t; ps.add({t:"ring",x:tx,y:ty,r0:6,r1:80,w:6,life:560,chroma:true}); ps.add({t:"glow",x:tx,y:ty,r:80,col:C.hot,life:380,a:.85}); burst(ps,tx,ty,N(8,16),{v0:2,v1:8}); bump(target.parentNode||target,1); sfx("coin");
            try{ dot.style.opacity="1"; dot.animate([{transform:"scale(0)"},{transform:"scale(1.7)"},{transform:"scale(1)"}],{duration:420,easing:"ease-out"}); }catch(e){} } }
        ps.update(dt,k); if(landed&&t>landed+700) S.done=true; if(t>3500) S.done=true; },
      draw:function(c){ var t=S.t;
        if(t<380){ var ch=t/380; c.globalCompositeOperation="lighter"; glow(c,x0,y0,8+ch*22+Math.sin(t*0.05)*3,C.hot,.4+ch*.6); star(c,x0,y0,30+ch*50,t*0.004,ch*.8); }
        ps.draw(c);
        if(t>=380&&!landed){ var pop=E.spring((t-380)/1000,3,.4), x=t<520?x0:S.cx, y=t<520?y0-(t-380)*0.12:S.cy, sc=(t<520?pop*1.25:S.sc);
          drawCoin(c,{x:x,y:y,vx:0,vy:0,s:s*sc,f:t/70,age:t},1); } }
    };
    add(S);
  };

  /* ---------------- test ke liye ghadi (frame-by-frame video) ---------------- */
  FX._manual=function(on){ manual=!!on; };
  FX._step=function(ms){ if(!running) return; var n=Math.max(1,Math.round(ms/16.667)); for(var i=0;i<n&&running;i++) tick(ms/n); };
  FX._busy=function(){ return running; };
  W.FX107=FX;
  try{ D.dispatchEvent(new Event("fx107")); }catch(e){}
})();
