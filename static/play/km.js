/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🔩 Kholo Master (v71) — blueprint ke Screw Master + Rope Master + Pin Rescue ek game me (3 duniya, bas look alag).
   Takhte ek ke upar ek. Sirf wo pech/gaanth/pin khulta hai jiske upar koi takhta na ho. Upar 2 rangeen dabbe — har dabbe me 3.
   Galat rang = 5 jagah wali patti me. Patti bhar gayi = haar. Takhte ke saare pech nikle = takhta gir jaata hai.
   Har level computer banata hai aur ek sahi raasta pakka rakhta hai. Booster: ↩ Undo, ➕ ek jagah, 🧲 Magnet. Data sirf phone: "asb_km". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"s_red":[0,0,119,120],"s_blue":[121,0,119,120],"s_yel":[242,0,119,120],"s_green":[363,0,119,120],"nut":[484,0,120,108],"plate_w":[606,0,120,62],"plate_m":[728,0,120,66],"ring_w":[850,0,120,113],"toolbox":[0,122,120,98],"plank":[122,122,120,100],"spark":[244,122,117,120],"star":[363,122,120,114],"s_gold":[485,122,111,120],"s_silver":[598,122,110,120],"rope_b":[710,122,64,120],"rope_p":[776,122,65,120],"plank2":[843,122,120,112],"ring_g":[0,244,120,112],"spark2":[122,244,115,120],"rope_end":[239,244,120,52],"h_idle":[361,244,76,150],"h_joy":[439,244,95,150],"h_fear":[536,244,95,150],"h_burn":[633,244,109,150],"pin":[744,244,123,150],"treas_lava":[869,244,150,44],"water":[0,396,150,130],"stone":[152,396,142,150],"monster":[296,396,142,150],"bomb":[440,396,107,150],"smoke":[549,396,134,150],"spark3":[685,396,142,150],"wall":[829,396,148,150]};
var SK=[{n:"Pech",k:"screw",ic:"/brand/km_icon.webp",bg:"/brand/km_bg.webp",logo:"/brand/km_logo.webp"},{n:"Rassi",k:"rope",ic:"/brand/kr_icon.webp",bg:"/brand/kr_bg.webp",logo:"/brand/kr_logo.webp"},{n:"Pin",k:"pin",ic:"/brand/kp_icon.webp",bg:"/brand/kp_bg.webp",logo:"/brand/kp_logo.webp"}];
var COL=["#ef4444","#3b82f6","#facc15","#22c55e","#f59e0b","#a855f7"], SPR=["s_red","s_blue","s_yel","s_green","s_gold","s_silver"];
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_kholo.webp?v=1",F), SND=api.SND, L=api.L, sk=SK.indexOf(api.skin)>=0?api.skin:SK[0], R=sk.k==="screw"?api.rng:K.rng(K.hash("km:"+sk.k+":"+lv));   /* v115: Pech / Rassi / Pin — har duniya ke apne level (pehle teeno me ek jaisa naksha) */
  var NC=Math.min(6,2+Math.floor(lv/3)), NP=Math.min(13,3+Math.floor(lv/2)), SR=.05, plates=[], screws=[], queue=[], box=[], buf=[], BUF=5, done=false, hist=[], used=0, BO=api.bo({undo:2,slot:1,mag:1}), fx=[];
  /* takhte */
  for(var i=0;i<NP;i++){ var w=.28+R()*.42, h=.12+R()*.16; if(R()<.35){ var t=w; w=h*1.2; h=Math.min(.6,t); }
    plates.push({x:R()*(1-w),y:R()*(1-h),w:w,h:h,z:i,hue:Math.floor(R()*360),s:[],fall:0,vy:0,rot:0}); }
  function inside(p,x,y,m){ return x>p.x+m&&x<p.x+p.w-m&&y>p.y+m&&y<p.y+p.h-m; }
  plates.forEach(function(p){ var n=1+Math.floor(R()*Math.min(4,1+Math.floor(p.w*p.h*30))), tries=0;
    while(p.s.length<n&&tries++<40){ var x=p.x+SR*1.3+R()*(p.w-SR*2.6), y=p.y+SR*1.3+R()*(p.h-SR*2.6), ok=true;
      screws.forEach(function(s){ if(Math.hypot(s.x-x,s.y-y)<SR*2.4) ok=false; }); if(!ok) continue; var s={id:screws.length,x:x,y:y,p:p,c:-1,st:"on"}; screws.push(s); p.s.push(s); } });
  /* 3 ke guna me */ while(screws.length%3){ var s0=screws.pop(); s0.p.s.splice(s0.p.s.indexOf(s0),1); }
  plates=plates.filter(function(p){ return p.s.length; }); plates.forEach(function(p,i){ p.z=i; });
  function blocked(s,list){ var P=s.p; for(var i=0;i<list.length;i++){ var q=list[i]; if(q.z<=P.z||q.fall) continue; if(q._gone) continue; if(s.x>q.x-SR*.6&&s.x<q.x+q.w+SR*.6&&s.y>q.y-SR*.6&&s.y<q.y+q.h+SR*.6) return true; } return false; }
  /* ek sahi raasta banao, phir rang usi hisaab se */
  (function(){ var left=screws.slice(), gone={}, order=[]; plates.forEach(function(p){ p._gone=0; p._n=p.s.length; });
    while(left.length){ var fr=left.filter(function(s){ return !blocked(s,plates); }); if(!fr.length) fr=left; var s=fr[Math.floor(R()*fr.length)]; order.push(s); left.splice(left.indexOf(s),1); s.p._n--; if(!s.p._n) s.p._gone=1; }
    plates.forEach(function(p){ p._gone=0; });
    var cnt=[]; for(var c=0;c<NC;c++) cnt.push(0);
    for(var k=0;k<order.length;k+=3){ var cc=Math.floor(R()*NC); if(k/3<NC) cc=(k/3)%NC; queue.push(cc); for(var m=0;m<3;m++) order[k+m].c=cc; }
    /* thoda milao taaki seedha na lage (jodi ke andar) */
    for(k=0;k+5<order.length;k+=6) if(R()<.5){ var a=order[k+2], b=order[k+3], tc=a.c; a.c=b.c; b.c=tc; }
  })();
  box=[{c:queue[0],n:0}]; if(queue.length>1) box.push({c:queue[1],n:0}); var qi=box.length;   /* v115: sirf 3 pech (1 rang) wale level par doosra dabba khali-rang nahi (galti hoti thi) */
  /* v95 round 3: 🧊 L8+ jame pech (pehla tap barf todta hai) · 💣 L12+ bomb takhta (ginti khatam hone se pehle uske saare pech nikalo) ·
     dabba bhara to chingaari + ⚡ COMBO · pech ghoom kar nikalta hai */
  var parts=[], texts=[], combo=0, lastFill=-9, bombP=null;
  if(lv>=8) screws.forEach(function(s){ if(R()<Math.min(.2,.08+lv*.004)) s.ice=1; });
  if(lv>=12){ var cand=plates.filter(function(p){ return p.s.length<=3; }); if(cand.length){ bombP=cand[Math.floor(R()*cand.length)]; bombP.bomb=bombP.s.length*3+6; } }
  var bw, bx0, by, bufY, bs, ox, oy, BW, BH;
  function layout(){ bs=Math.min(46,(api.W-30)/(BUF+1.2)); by=6; bw=Math.min(api.W*.42,170); bx0=(api.W-bw*2-14)/2; bufY=by+bw*.42+14; BW=Math.min(api.W-20,(api.H-bufY-bs-30)*.9); BH=Math.min(api.H-bufY-bs-24,BW*1.1); ox=(api.W-BW)/2; oy=bufY+bs+16; }
  layout();
  function S(x,y){ return [ox+x*BW,oy+y*BH]; }
  function hud(){ api.hud([["Level",api.lv],[L("Bache","Left"),screws.filter(function(s){ return s.st==="on"; }).length],[L("Patti","Tray"),buf.length+"/"+BUF]]);
    api.boosters([{k:"undo",e:"↩",n:"Undo",c:BO.undo,fn:undo},{k:"slot",e:"➕",n:L("Jagah","Slot"),c:BO.slot,fn:function(){ if(done||BO.slot<=0) return; BO.slot--; BUF++; used++; SND.play("coin"); layout(); hud(); }},
      {k:"mag",e:"🧲",n:"Magnet",c:BO.mag,fn:function(){ if(done||BO.mag<=0) return; BO.mag--; used++; var bxx=box[0]; var need=3-bxx.n; screws.filter(function(s){ return s.st==="on"&&s.c===bxx.c; }).slice(0,need).forEach(function(s){ take(s,true); }); SND.play("combo"); hud(); }}]); }
  function snap(){ return {s:screws.map(function(s){ return s.st; }),buf:buf.map(function(s){ return s.id; }),box:box.map(function(b){ return {c:b.c,n:b.n}; }),qi:qi,pl:plates.map(function(p){ return p.fall; })}; }
  function undo(){ if(done||!hist.length||BO.undo<=0) return; var h=hist.pop(); BO.undo--; used++; screws.forEach(function(s,i){ s.st=h.s[i]; }); buf=h.buf.map(function(id){ return screws[id]; }); box=h.box; qi=h.qi; plates.forEach(function(p,i){ p.fall=h.pl[i]; if(!p.fall){ p.vy=0; p.dy=0; p.rot=0; } }); SND.play("slide"); hud(); }
  function take(s,force){ if(!force&&blocked(s,plates)){ s.shake=performance.now(); SND.play("bad"); return; }
    if(!force&&s.ice){ s.ice=0; s.shake=performance.now(); SND.play("clang"); var iq=S(s.x,s.y); for(var q=0;q<8;q++) parts.push({x:iq[0],y:iq[1],vx:(Math.random()-.5)*260,vy:-Math.random()*220,l:1,c:"#bae6fd"}); tickBomb(); return; }
    if(!force){ hist.push(snap()); if(hist.length>15) hist.shift(); }
    var from=S(s.x,s.y), bi=box[0].c===s.c&&box[0].n<3?0:box[1]&&box[1].c===s.c&&box[1].n<3?1:-1;
    if(bi>=0){ box[bi].n++; s.st="box"; fx.push({s:s,a:from,b:[bx0+bi*(bw+14)+bw*(.25+(box[bi].n-1)*.25),by+bw*.21],t0:performance.now()}); SND.play(sk.k==="rope"?"slide":"clang"); }
    else if(buf.length<BUF){ buf.push(s); s.st="buf"; SND.play("tick"); }
    else { s.shake=performance.now(); done=true; SND.play("bad"); setTimeout(function(){ api.lose(L("Patti bhar gayi","The tray is full")); },300); return; }
    SND.vib(10); if(!s.p.s.some(function(q){ return q.st==="on"; })){ s.p.fall=performance.now(); s.p.vy=0; s.p.dy=0; SND.play("whoosh"); if(s.p===bombP){ bombP=null; texts.push({x:api.W/2,y:api.H*.5,t:"💣 "+L("Bomb hata diya! +50","Bomb defused! +50"),a:1}); SND.play("star"); } }
    if(!force) tickBomb(); settle(); hud(); }
  function tickBomb(){ if(!bombP||done) return; bombP.bomb--; if(bombP.bomb<=3&&bombP.bomb>0) SND.play("tick"); if(bombP.bomb<=0){ done=true; var a=S(bombP.x+bombP.w/2,bombP.y+bombP.h/2); for(var q=0;q<30;q++) parts.push({x:a[0],y:a[1],vx:(Math.random()-.5)*600,vy:(Math.random()-.5)*600,l:1,c:Math.random()<.5?"#f97316":"#fde047"}); SND.play("bad"); SND.vib(150); setTimeout(function(){ api.lose(L("💣 Bomb phat gaya — uske pech pehle nikalo","💣 The bomb went off — clear its bolts first")); },600); } }
  function settle(){ var ch=true; while(ch){ ch=false;
      box.forEach(function(b,i){ if(b.n>=3&&!b.gone){ b.gone=performance.now(); SND.play("combo"); try{ api.fx.shake(.22); api.fx.burst(bx0+i*(bw+14)+bw/2,by+bw*.5,["#ef4444","#3b82f6","#facc15","#22c55e"][i%4],18); }catch(e){} /* v104 */ var nowS=performance.now()/1000; if(nowS-lastFill<4){ combo++; texts.push({x:bx0+i*(bw+14)+bw/2,y:by+bw*.6,t:"⚡ COMBO x"+combo,a:1}); } else combo=1; lastFill=nowS;
          for(var q=0;q<14;q++) parts.push({x:bx0+i*(bw+14)+bw/2,y:by+bw*.21,vx:(Math.random()-.5)*320,vy:(Math.random()-.5)*260,l:1,c:(COL[b.c]||"#64748b")}); setTimeout(function(){ var nb=qi<queue.length?{c:queue[qi++],n:0}:null; var k=box.indexOf(b); if(k<0) return; if(nb) box[k]=nb; else box.splice(k,1); pull(); hud(); fin(); },380); } }); } }
  function pull(){ for(var k=0;k<box.length;k++){ var b=box[k]; while(b.n<3){ var j=-1; for(var q=0;q<buf.length;q++) if(buf[q].c===b.c){ j=q; break; } if(j<0) break; var s=buf.splice(j,1)[0]; b.n++; s.st="box"; SND.play("ok"); } } settle(); }
  function fin(){ if(!done&&screws.every(function(s){ return s.st==="box"; })&&!box.some(function(b){ return b.n>0&&!b.gone; })){ done=true; setTimeout(function(){ api.win(used===0?3:used<=1?2:1,screws.length*10+(BUF-buf.length)*20); },400); } }
  api.cv.addEventListener("pointerdown",function(e){ if(done) return; var p=api.pt(e), best=null, bd=1e9;
    screws.forEach(function(s){ if(s.st!=="on") return; var q=S(s.x,s.y), d=Math.hypot(q[0]-p[0],q[1]-p[1]); if(d<SR*BW*1.6&&d<bd){ bd=d; best=s; } }); if(best) take(best); });
  function drawItem(c,s,x,y,r,t){ if(sk.k==="screw"){ at.ds(c,SPR[s.c],x,y,r*2.2); return; }
    if(sk.k==="rope"){ c.save(); c.translate(x,y); for(var k=3;k>=1;k--){ c.beginPath(); c.arc(0,0,r*(.35+k*.22),0,7); c.lineWidth=r*.32; c.strokeStyle=k%2?(COL[s.c]||"#64748b"):"rgba(255,255,255,.55)"; c.stroke(); } c.fillStyle=(COL[s.c]||"#64748b"); c.beginPath(); c.arc(0,0,r*.3,0,7); c.fill(); c.restore(); return; }
    c.save(); c.translate(x,y); c.fillStyle="#d4a017"; c.fillRect(-r*.14,-r*.1,r*.28,r*1.3); var g=c.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r); g.addColorStop(0,"#fff"); g.addColorStop(.3,(COL[s.c]||"#64748b")); g.addColorStop(1,"rgba(0,0,0,.6)"); c.fillStyle=g; c.beginPath(); c.arc(0,-r*.15,r*.75,0,7); c.fill(); c.restore(); }
  function plate(c,p,t){ var a=S(p.x,p.y), w=p.w*BW, h=p.h*BH, dy=p.dy||0; c.save(); c.translate(a[0]+w/2,a[1]+h/2+dy); c.rotate(p.rot||0);
    var g=c.createLinearGradient(0,-h/2,0,h/2);
    if(sk.k==="screw"){ g.addColorStop(0,"hsl("+(25+p.hue%20)+",70%,"+(58-p.z)+"%)"); g.addColorStop(1,"hsl("+(20+p.hue%20)+",65%,"+(40-p.z)+"%)"); }
    else if(sk.k==="rope"){ g.addColorStop(0,"hsl("+p.hue+",55%,72%)"); g.addColorStop(1,"hsl("+p.hue+",50%,52%)"); }
    else { g.addColorStop(0,"hsl(220,8%,"+(70-p.z*2)+"%)"); g.addColorStop(1,"hsl(220,10%,"+(45-p.z*2)+"%)"); }
    c.fillStyle="rgba(0,0,0,.3)"; rr(c,-w/2+4,-h/2+6,w,h,12); c.fill(); c.fillStyle=g; rr(c,-w/2,-h/2,w,h,12); c.fill(); c.lineWidth=3; c.strokeStyle="rgba(0,0,0,.35)"; c.stroke();
    if(sk.k==="screw"){ c.strokeStyle="rgba(90,40,10,.25)"; c.lineWidth=2; for(var k=1;k<4;k++){ c.beginPath(); c.moveTo(-w/2+8,-h/2+h*k/4); c.lineTo(w/2-8,-h/2+h*k/4+(k%2?3:-3)); c.stroke(); } }
    if(sk.k==="rope"){ c.strokeStyle="rgba(255,255,255,.35)"; c.setLineDash([6,6]); c.lineWidth=2; rr(c,-w/2+6,-h/2+6,w-12,h-12,8); c.stroke(); c.setLineDash([]); }
    p.s.forEach(function(s){ var q=[(s.x-p.x)*BW-w/2,(s.y-p.y)*BH-h/2]; c.fillStyle="rgba(0,0,0,.45)"; c.beginPath(); c.arc(q[0],q[1],SR*BW*.55,0,7); c.fill(); });
    if(p.bomb&&p===bombP){ c.save(); c.globalAlpha=.6+.3*Math.sin(t/(p.bomb<=3?80:200)); c.strokeStyle="#ef4444"; c.lineWidth=4; rr(c,-w/2,-h/2,w,h,12); c.stroke(); c.restore(); }
    c.restore(); }
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    /* dabbe */ box.forEach(function(b,i){ var x=bx0+i*(bw+14), y=by, h=bw*.42, k=b.gone?Math.min(1,(t-b.gone)/380):0; c.save(); c.globalAlpha=1-k; c.translate(0,-k*40);
      c.fillStyle="rgba(0,0,0,.35)"; rr(c,x+3,y+5,bw,h,14); c.fill(); var g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,(COL[b.c]||"#64748b")); g.addColorStop(1,"rgba(0,0,0,.45)"); c.fillStyle=(COL[b.c]||"#64748b"); rr(c,x,y,bw,h,14); c.fill(); c.fillStyle=g; rr(c,x,y,bw,h,14); c.fill();
      c.strokeStyle="rgba(255,255,255,.6)"; c.lineWidth=3; rr(c,x,y,bw,h,14); c.stroke();
      for(var m=0;m<3;m++){ var hx=x+bw*(.25+m*.25), hy=y+h/2; c.fillStyle="rgba(0,0,0,.35)"; c.beginPath(); c.arc(hx,hy,h*.28,0,7); c.fill(); if(m<b.n) drawItem(c,{c:b.c},hx,hy,h*.3,t); } c.restore(); });
    if(qi<queue.length){ c.save(); c.font="800 12px system-ui"; c.fillStyle="rgba(255,255,255,.85)"; c.textAlign="right"; c.fillText("+"+(queue.length-qi)+" "+L("aur dabbe","more"),api.W-8,by+bw*.42+12); c.restore(); }
    /* patti */ var tw=BUF*bs, tx=(api.W-tw)/2; c.save(); c.fillStyle=buf.length>=BUF-1?"rgba(127,29,29,.8)":"rgba(15,10,40,.7)"; rr(c,tx-6,bufY-4,tw+12,bs+8,14); c.fill();
    for(var q=0;q<BUF;q++){ c.fillStyle="rgba(255,255,255,.1)"; c.beginPath(); c.arc(tx+q*bs+bs/2,bufY+bs/2,bs*.38,0,7); c.fill(); if(buf[q]) drawItem(c,buf[q],tx+q*bs+bs/2,bufY+bs/2,bs*.36,t); } c.restore();
    /* takhte */ plates.forEach(function(p){ if(p.fall){ var k=(t-p.fall)/1000; p.vy+=1800*dt; p.dy=(p.dy||0)+p.vy*dt; p.rot=(p.rot||0)+dt*(p.hue%2?1.2:-1.2); if(p.dy>api.H) return; } plate(c,p,t); });
    screws.forEach(function(s){ if(s.st!=="on") return; var q=S(s.x,s.y), sh=s.shake&&t-s.shake<300?Math.sin((t-s.shake)/20)*5:0, bl=blocked(s,plates);
      c.save(); if(bl) c.globalAlpha=.55; drawItem(c,s,q[0]+sh,q[1],SR*BW*.75,t);
      if(s.ice){ c.globalAlpha=.7; c.fillStyle="#bae6fd"; c.beginPath(); c.arc(q[0]+sh,q[1],SR*BW*.85,0,7); c.fill(); c.globalAlpha=1; c.strokeStyle="#e0f2fe"; c.lineWidth=2; c.stroke(); c.strokeStyle="rgba(255,255,255,.9)"; c.beginPath(); c.moveTo(q[0]-SR*BW*.4,q[1]-SR*BW*.2); c.lineTo(q[0]-SR*BW*.1,q[1]-SR*BW*.5); c.stroke(); } c.restore(); });
    if(bombP&&!bombP.fall){ var bq=S(bombP.x+bombP.w/2,bombP.y), pu=1+.08*Math.sin(t/(bombP.bomb<=3?80:200)); c.save(); c.translate(bq[0],bq[1]); c.scale(pu,pu); c.fillStyle=bombP.bomb<=3?"#dc2626":"#1f2937"; rr(c,-30,-16,60,30,14); c.fill(); c.strokeStyle="#fde047"; c.lineWidth=2; c.stroke(); c.font="900 16px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillStyle="#fff"; c.fillText("💣 "+bombP.bomb,0,0); c.restore(); }
    parts=parts.filter(function(o){ o.vy+=500*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.l-=dt*1.6; if(o.l<=0) return false; c.save(); c.globalAlpha=o.l; c.fillStyle=o.c; c.beginPath(); c.arc(o.x,o.y,2+o.l*3,0,7); c.fill(); c.restore(); return true; });
    texts=texts.filter(function(o){ o.y-=35*dt; o.a-=dt*.8; if(o.a<=0) return false; c.save(); c.globalAlpha=Math.min(1,o.a*1.6); c.font="900 19px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(o.t,o.x,o.y); c.fillStyle="#fde68a"; c.fillText(o.t,o.x,o.y); c.restore(); return true; });
    fx=fx.filter(function(f){ var k=(t-f.t0)/260; if(k>=1) return false; var x=f.a[0]+(f.b[0]-f.a[0])*k, y=f.a[1]+(f.b[1]-f.a[1])*k-Math.sin(k*Math.PI)*40; c.save(); c.translate(x,y); c.rotate(k*Math.PI*3); drawItem(c,f.s,0,0,SR*BW*.75,t); c.restore(); return true; }); });
  if(bombP) setTimeout(function(){ A.toast("💣 "+L("Bomb wale takhte ke pech "+bombP.bomb+" chaal me nikalo!","Clear the bomb plank's bolts within "+bombP.bomb+" moves!")); },500);
  hud();
  return {hint:function(){ var b=box[0]; var s=screws.filter(function(q){ return q.st==="on"&&!blocked(q,plates); }).sort(function(a,c2){ return (c2.c===b.c)-(a.c===b.c); })[0]; if(s){ s.shake=performance.now(); SND.play("tick"); } }, resize:layout, wrap:api.w};
}
var GAME=null;
A.games.km={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"km",key:"asb_km",n:"Kholo Master",cls:"kmw",e:"🔩",color:"#f59e0b",logo:"/brand/km_logo.webp",bg:"/brand/km_bg.webp",skins:SK,start:start,
  tag:"🔩 "+K.L("Pech kholo, takhte girao","Unscrew bolts, drop the planks"),
  how:[K.L("Sirf wo pech khulta hai jiske upar koi takhta na ho (dhundhla = dabba hua).","Only bolts with no plank on top can be taken (dim = covered)."),
       K.L("Upar ke rangeen dabbe me usi rang ke 3 pech jaate hain. Dabba bhara = naya dabba.","Each colour box takes 3 bolts of its colour; then a new box comes."),
       K.L("Galat rang neeche ki patti me rukta hai — patti bhar gayi to haar.","Wrong colours wait in the tray — fill it and you lose."),
       K.L("Takhte ke saare pech nikle = takhta gir jaata hai, neeche wale khul jaate hain.","A plank with no bolts falls and frees the ones below."),
       K.L("🧊 L8 se jame pech (do tap). 💣 L12 se bomb takhta — ginti khatam hone se pehle uske pech nikalo.","🧊 From L8 frozen bolts need two taps. 💣 From L12 clear the bomb plank before its count runs out."),
       K.L("Home par Pech / Rassi / Pin duniya chuno. ↩ Undo · ➕ jagah · 🧲 Magnet.","Pick Bolt / Rope / Pin world on home. ↩ Undo · ➕ slot · 🧲 Magnet.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
