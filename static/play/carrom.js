/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🎯 Carrom v41 — Asad ki gotiyan + asli carrom ki awaaz (strike, takkar, pocket).
   🤖 Computer · 📱 ek phone par 2 dost · 🌐 online code (Ludo wala room — dono phone par bilkul ek jaisi physics).
   Neeche patti se striker sarkao, board par kheench kar chhodo (gulel jaisa). Apni 9 gotiyan pocket karo, Rani (laal) ko cover karo.
   Data phone me: localStorage "asb_cr" = {wins, games} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.carrom) return;
var X=A.gxb||{}, el=A.el, KEY="asb_cr";
function en(){ try{ return X.lang&&X.lang()==="en"; }catch(e){ return false; } }
function L(h,e){ return en()?e:h; }
function B(a,b,c){ return A.B(a,b,c); }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.wins=s.wins|0; s.games=s.games|0; return s; }
function save(s){ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} }
function body(){ return document.querySelector(".crw .rmbody"); }
function screen(){ var b=body(); if(!b){ A.screen("crw"); b=body(); } stop(); b.textContent=""; return b; }
var IMG={}; ["white","black","queen"].forEach(function(k){ var im=new Image(); im.src="/brand/cr2_"+k+".webp?v=1"; IMG[k]=im; }); IMG.bd=new Image(); IMG.bd.src="/brand/cr2_board.webp?v=1";   /* v75: Asad ki nayi carrom tasveer */ IMG.st=new Image(); IMG.st.src="/brand/cr2_striker_top.webp?v=1";
var AC=null, BUF={};
function sOn(){ try{ return !X.sfxOn||X.sfxOn(); }catch(e){ return true; } }
function warm(){ try{ if(!AC){ var C=window.AudioContext||window.webkitAudioContext; if(C) AC=new C(); } }catch(e){} if(!AC||!window.fetch) return;
  ["cr_strike","cr_click","cr_click2","cr_thud"].forEach(function(f){ if(BUF[f]) return; BUF[f]=1; fetch("/gsnd/"+f+".mp3?v=41").then(function(r){ return r.arrayBuffer(); }).then(function(b){ return new Promise(function(res,rej){ AC.decodeAudioData(b,res,rej); }); }).then(function(b){ BUF[f]=b; }).catch(function(){ BUF[f]=0; }); }); }
var lastS={}; function snd(f,v){ if(!sOn()||!AC) return; var now=performance.now(); if(lastS[f]&&now-lastS[f]<45) return; lastS[f]=now; var b=BUF[f]; if(!b||b===1) return;
  try{ if(AC.state==="suspended") AC.resume(); var s=AC.createBufferSource(), g=AC.createGain(); s.buffer=b; s.playbackRate.value=.92+Math.random()*.16; g.gain.value=Math.min(1,v||.8); s.connect(g); g.connect(AC.destination); s.start(); }catch(e){} }

/* ---------------- ⚙️ physics (sirf + - * / sqrt — har phone par same nateeja) ---------------- */
var RC=25, RS=33, MS=1.7, PK=[[42,42],[958,42],[42,958],[958,958]], PR=44, DT=1/120, BASE={b:820,t:180}, BX0=210, BX1=790;
function setup(){ var c=[{k:"queen",x:500,y:500}], i, a;
  var r1=[[0,-52],[45,-26],[45,26],[0,52],[-45,26],[-45,-26]];
  for(i=0;i<6;i++) c.push({k:i%2?"black":"white",x:500+r1[i][0],y:500+r1[i][1]});
  var r2=[[0,-104],[52,-90],[90,-52],[104,0],[90,52],[52,90],[0,104],[-52,90],[-90,52],[-104,0],[-90,-52],[-52,-90]];
  for(i=0;i<12;i++) c.push({k:i%2?"white":"black",x:500+r2[i][0],y:500+r2[i][1]});
  c.forEach(function(o){ o.vx=0; o.vy=0; o.in=0; o.r=RC; o.m=1; }); return c; }
function stepSim(W){ var all=W.c.filter(function(o){ return !o.in; }); if(W.s&&!W.s.in) all.push(W.s); var hits=0, i, j;
  all.forEach(function(o){ o.x+=o.vx*DT; o.y+=o.vy*DT; o.vx*=.9905; o.vy*=.9905; var sp=o.vx*o.vx+o.vy*o.vy; if(sp<64){ o.vx=0; o.vy=0; }
    if(o.x<o.r){ o.x=o.r; o.vx=-o.vx*.72; hits++; } if(o.x>1000-o.r){ o.x=1000-o.r; o.vx=-o.vx*.72; hits++; }
    if(o.y<o.r){ o.y=o.r; o.vy=-o.vy*.72; hits++; } if(o.y>1000-o.r){ o.y=1000-o.r; o.vy=-o.vy*.72; hits++; } });
  for(i=0;i<all.length;i++) for(j=i+1;j<all.length;j++){ var a=all[i], b=all[j], dx=b.x-a.x, dy=b.y-a.y, rr=a.r+b.r, d2=dx*dx+dy*dy; if(d2>=rr*rr||d2===0) continue;
    var d=Math.sqrt(d2), nx=dx/d, ny=dy/d, ov=(rr-d)/2; a.x-=nx*ov; a.y-=ny*ov; b.x+=nx*ov; b.y+=ny*ov;
    var rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny; if(rv>0) continue; var jj=-(1+.92)*rv/(1/a.m+1/b.m); a.vx-=jj*nx/a.m; a.vy-=jj*ny/a.m; b.vx+=jj*nx/b.m; b.vy+=jj*ny/b.m; if(-rv>120) W.ev.push(["c",-rv]); }
  all.forEach(function(o){ for(var p=0;p<4;p++){ var dx=o.x-PK[p][0], dy=o.y-PK[p][1]; if(dx*dx+dy*dy<PR*PR){ o.in=1; o.vx=0; o.vy=0; o.px=PK[p][0]; o.py=PK[p][1]; W.pot.push(o); W.ev.push(["p"]); break; } } });
  if(hits) W.ev.push(["w"]);
  return all.some(function(o){ return !o.in&&(o.vx||o.vy); }); }

/* ---------------- 🎮 khel ---------------- */
var G=null;
function who(){ return G.turn; }   /* 0 = Safed (neeche), 1 = Kala (upar) */
function colOf(p){ return p===0?"white":"black"; }
function nm(p){ return G.names[p]; }
function myTurn(){ var s=G.seats[G.turn]; return s==="me"||s==="local"; }
function baseY(p){ return p===0?BASE.b:BASE.t; }
function placeOk(x,y){ return !G.c.some(function(o){ if(o.in) return false; var dx=o.x-x, dy=o.y-y; return dx*dx+dy*dy<(RC+RS+2)*(RC+RS+2); }); }
function setStriker(x){ x=Math.max(BX0,Math.min(BX1,x)); G.sx=x; G.sOk=placeOk(x,baseY(who())); (G.sls||[]).forEach(function(z){ z.value=String(Math.round(x)); }); }
function shoot(vx,vy,remote){ if(G.moving) return; if(!G.sOk&&!remote){ toastS(L("Striker kisi goti par hai — patti se thoda sarkao ↔","The striker overlaps a coin — slide it ↔")); return; }
  if(G.mode==="online"&&!remote) NET.send({t:"shot",x:G.sx,vx:vx,vy:vy});
  if(!remote&&G.gd>0){ G.gd--; if(G.gdb) G.gdb.__upd2(); } var p=who(); G.st={k:"st",x:G.sx,y:baseY(p),vx:vx,vy:vy,r:RS,m:MS,in:0}; G.Wd={c:G.c,s:G.st,pot:[],ev:[]}; G.moving=true; G.steps=0; G.aim=null; snd("cr_strike",.9); try{ A.haptic&&A.haptic("medium"); }catch(e){} hud(); }
function settle(){ var W=G.Wd, p=who(), mine=colOf(p), pots=W.pot, foul=pots.some(function(o){ return o.k==="st"; }), own=pots.filter(function(o){ return o.k===mine; }).length, q=pots.some(function(o){ return o.k==="queen"; }), keep=false, msg="";
  G.moving=false; G.st=null;
  if(foul){ msg=L("Striker pocket me — foul! ❌","Striker pocketed — foul! ❌"); var back=G.c.filter(function(o){ return o.in&&o.k===mine; })[0]; if(back) respot(back); if(q) respot(G.c[0]); if(G.qp===p) { respot(G.c[0]); G.qp=-1; } }
  else {
    if(G.qp===p){ if(own){ G.qown=p; G.qp=-1; msg="👑 "+L("Rani cover ho gayi! +3","Queen covered! +3"); A.sfx("coin"); } else { respot(G.c[0]); G.qp=-1; msg=L("Rani cover nahi hui — wapas beech me","Queen not covered — back to centre"); } }
    if(q&&!foul){ if(own){ G.qown=p; msg="👑 "+L("Rani + goti — cover! +3","Queen + coin — covered! +3"); A.sfx("coin"); } else { G.qp=p; keep=true; msg="👑 "+L("Rani mili! Ab apni goti daalo cover ke liye","Queen pocketed! Now pocket your coin to cover it"); } }
    if(own){ keep=true; if(!msg) msg="🎯 "+L("Shandaar! Ek aur chaal","Nice! Shoot again"); } }
  G.c.forEach(function(o){ if(o.in&&!o.counted){ o.counted=1; } });
  var left=function(k){ return G.c.filter(function(o){ return o.k===k&&!o.in; }).length; };
  if(!left("white")||!left("black")){ G.done=!left("white")?0:1; if(G.qp>=0){ respot(G.c[0]); G.qp=-1; } hud(); setTimeout(end,700); return; }
  if(msg) toastS(msg); if(!keep){ G.turn=1-G.turn; if(!msg) toastS(G.seats[G.turn]==="me"?L("Aapki baari 🎯","Your turn 🎯"):L(nm(G.turn)+" ki baari","{n}'s turn").replace("{n}",nm(G.turn))); }
  setStriker(500); hud(); maybeBot(); }
function respot(o){ o.in=0; o.counted=0; o.tin=0; o.x=500; o.y=500; o.vx=0; o.vy=0;   /* beech ke paas pehli khaali jagah (bina sin/cos — online me dono phone same) */
  for(var d=0;d<6;d++) for(var i=-d;i<=d;i++) for(var j=-d;j<=d;j++){ if(Math.max(i<0?-i:i,j<0?-j:j)!==d) continue; var x=500+i*52, y=500+j*52; if(placeOk2(o,x,y)){ o.x=x; o.y=y; return; } } }
function placeOk2(me,x,y){ return !G.c.some(function(o){ if(o===me||o.in) return false; var dx=o.x-x, dy=o.y-y; return dx*dx+dy*dy<(2*RC+2)*(2*RC+2); }); }

/* ---------------- 🤖 computer ---------------- */
function maybeBot(){ if(!G||G.done!=null||G.seats[G.turn]!=="bot") return; setTimeout(botShot,900); }
function botShot(){ if(!G||G.moving||G.done!=null) return; var p=who(), y=baseY(p), mine=colOf(p), best=null;
  var targets=G.c.filter(function(o){ return !o.in&&(o.k===mine||(o.k==="queen"&&G.qp<0)); });
  for(var sx=BX0;sx<=BX1;sx+=29){ if(!placeOk(sx,y)) continue;
    targets.forEach(function(t){ PK.forEach(function(pk){ var dx=pk[0]-t.x, dy=pk[1]-t.y, dl=Math.sqrt(dx*dx+dy*dy), ux=dx/dl, uy=dy/dl, gx=t.x-ux*(RC+RS), gy=t.y-uy*(RC+RS);
      var ax=gx-sx, ay=gy-y, al=Math.sqrt(ax*ax+ay*ay); if(al<10) return; var cut=(ax*ux+ay*uy)/al; if(cut<.45) return;
      var blk=0; G.c.forEach(function(o){ if(o.in||o===t) return; [[sx,y,gx,gy],[t.x,t.y,pk[0],pk[1]]].forEach(function(sg){ var vx=sg[2]-sg[0], vy=sg[3]-sg[1], L2=vx*vx+vy*vy, k=Math.max(0,Math.min(1,((o.x-sg[0])*vx+(o.y-sg[1])*vy)/L2)), qx=sg[0]+vx*k-o.x, qy=sg[1]+vy*k-o.y; if(qx*qx+qy*qy<(RC*2+4)*(RC*2+4)) blk++; }); });
      var sc=cut*2-blk*1.6-(al+dl)/1400+(t.k==="queen"?.3:0); if(!best||sc>best.sc) best={sc:sc,sx:sx,ax:ax/al,ay:ay/al,pw:Math.min(2300,900+(al+dl)*1.25)}; }); }); }
  if(!best){ var sx2=BX0+Math.random()*(BX1-BX0); for(var k=0;k<20&&!placeOk(sx2,y);k++) sx2=BX0+Math.random()*(BX1-BX0); var tx=300+Math.random()*400, ty=500, ax=tx-sx2, ay=ty-y, al=Math.sqrt(ax*ax+ay*ay); best={sx:sx2,ax:ax/al,ay:ay/al,pw:1800}; }
  var jit=(Math.random()-.5)*.05; setStriker(best.sx); G.slider&&(G.slider.value=String(Math.round(G.sx)));
  G.aim={x:best.ax+jit*best.ay,y:best.ay-jit*best.ax,p:best.pw/2600}; setTimeout(function(){ if(G&&!G.moving) shoot((best.ax+jit*best.ay)*best.pw,(best.ay-jit*best.ax)*best.pw); },650); }

/* ---------------- ✋ chhoona ---------------- */
function toB(px,py){ var u=G.S/1000, x=(px-G.ox)/u, y=(py-G.oy)/u; if(G.flip){ x=1000-x; y=1000-y; } return [x,y]; }
function bind(cv){ var drag=null;
  cv.addEventListener("pointerdown",function(e){ if(!G||G.moving||G.done!=null) return; if(!myTurn()){ toastS(G.seats[G.turn]==="bot"?L("Computer ki baari — ruko","Computer's turn — wait"):L(nm(G.turn)+" ki baari ⏳","{n}'s turn ⏳").replace("{n}",nm(G.turn))); return; }
    var r=cv.getBoundingClientRect(), q=toB(e.clientX-r.left,e.clientY-r.top); drag={x0:q[0],y0:q[1],near:Math.abs(q[1]-baseY(who()))<60&&Math.abs(q[0]-G.sx)<60}; try{ cv.setPointerCapture(e.pointerId); }catch(x){} warm(); });
  cv.addEventListener("pointermove",function(e){ if(!drag||!G) return; var r=cv.getBoundingClientRect(), q=toB(e.clientX-r.left,e.clientY-r.top), sy=baseY(who());
    if(drag.near&&!drag.aimMode&&Math.abs(q[1]-sy)<70&&Math.abs(q[0]-drag.x0)>Math.abs(q[1]-drag.y0)*1.4){ setStriker(q[0]); if(G.slider) G.slider.value=String(Math.round(G.sx)); return; }
    drag.aimMode=true; var dx=G.sx-q[0], dy=sy-q[1], d=Math.sqrt(dx*dx+dy*dy); if(d<12){ G.aim=null; return; } G.aim={x:dx/d,y:dy/d,p:Math.min(1,d/360)}; });
  function up(){ if(!drag||!G) return; var a=G.aim; drag=null; if(!a) return; if(a.p<.08){ G.aim=null; toastS(L("Thoda aur kheencho — jitna kheencho utni taakat","Pull further — more pull = more power")); return; } shoot(a.x*a.p*2600,a.y*a.p*2600); }
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",function(){ drag=null; if(G) G.aim=null; }); }

/* ---------------- 🌐 online ---------------- */
var NET={code:"",pid:"",seat:-1,n:0,tm:0,on:false,
  post:function(u,b){ return fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b||{})}).then(function(r){ return r.json(); }); },
  send:function(d){ NET.post("/api/room/send",{code:NET.code,pid:NET.pid,d:d}).catch(function(){ setTimeout(function(){ NET.send(d); },1500); }); },
  start:function(fn){ NET.onEv=fn; if(NET.on) return; NET.on=true; NET.tick(); }, stopPoll:function(){ NET.on=false; clearTimeout(NET.tm); },
  tick:function(){ if(!NET.on) return; NET.post("/api/room/poll",{code:NET.code,pid:NET.pid,since:NET.n}).then(function(r){ if(!NET.on) return;
      if(r&&r.ok){ var from=r.from|0; (r.ev||[]).forEach(function(e,k){ var x=from+k; if(x<NET.n) return; NET.n=x+1; try{ NET.onEv(e,r); }catch(z){} }); try{ NET.onEv(null,r); }catch(z){} }
      else if(r&&r.error==="nahi_mila"){ NET.on=false; A.toast("⚠️ "+L("Room khatam ho gaya","The room has ended")); return; }
      NET.tm=setTimeout(NET.tick,document.hidden?4000:1400); }).catch(function(){ NET.tm=setTimeout(NET.tick,3000); }); }};
function myName(){ var n=""; try{ n=(JSON.parse(localStorage.getItem("asb_session")||"{}")||{}).name||""; }catch(e){} return (n||L("Khiladi","Player")).slice(0,14); }
function onlineSheet(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"🌐 "+L("Online Carrom","Online carrom")));
  sh.appendChild(el("p","mut small",L("Room banao, code dost ko bhejo. Dono ke phone par bilkul ek jaisi chaal chalegi.","Create a room and send the code. Every shot plays the same on both phones.")));
  var c=B("➕ "+L("Room banao","Create room"),"gold",function(){ close(); NET.post("/api/room/new",{game:"carrom",max:2,name:myName()}).then(function(r){ if(!r||!r.ok){ A.toast("⚠️ "+L("Room nahi bana","Couldn't create a room")); return; } NET.code=r.code; NET.pid=r.pid; NET.seat=0; NET.n=0; NET.sent=0; lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); });
  c.style.width="100%"; sh.appendChild(c);
  var inp=document.createElement("input"); inp.className="ldcode"; inp.maxLength=5; inp.placeholder="ABCDE"; inp.addEventListener("input",function(){ inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,""); }); sh.appendChild(inp);
  var j=B("🔗 "+L("Code se judo","Join with code"),"vio",function(){ if(inp.value.length<5){ A.toast(L("Poore 5 akshar daalo","Enter all 5 letters")); return; } close(); joinRoom(inp.value); }); j.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(j); }); }
function joinRoom(code){ NET.post("/api/room/join",{code:code,game:"carrom",name:myName()}).then(function(r){ if(!r||!r.ok){ A.toast("⚠️ "+(r&&r.error==="bhara"?L("Room bhar gaya","Room is full"):r&&r.error==="busy"?L("Server thoda busy hai — 5 sec baad dobara dabao","Server is busy — try again in 5 sec"):L("Ye code nahi mila — dobara dekho","Code not found — check again"))); return; }
    NET.code=r.code; NET.pid=r.pid; NET.seat=r.seat; NET.n=0; lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); }
function lobby(){ var b=screen(); b.appendChild(A.head("🌐 Carrom",function(){ NET.stopPoll(); menu(); },null,["cr_icon","🎯"]));
  var bx=el("div","ldlob"); b.appendChild(bx); bx.appendChild(el("small",null,L("Room ka code","Room code"))); bx.appendChild(el("b","ldbig",NET.code));
  var sr=el("div","ldrow"); sr.appendChild(B("📤 "+L("Dost ko bhejo","Send to friend"),"gold",function(){ var txt="🎯 "+L("Mere saath Carrom khelo! Code: ","Play carrom with me! Code: ")+NET.code+" 👉 https://asbrewards.online/tn/games?carrom="+NET.code;
    if(navigator.share) navigator.share({text:txt}).catch(function(){}); else { try{ navigator.clipboard.writeText(txt); A.toast("✅ "+L("Copy ho gaya","Copied")); }catch(e){} } })); bx.appendChild(sr);
  bx.appendChild(el("p","mut small",L("Dost ke judne ka intezaar… ⏳","Waiting for your friend… ⏳")));
  NET.start(function(e,r){ if(!e){ if(NET.seat===0&&(r.seats||[]).length>=2&&!NET.sent){ NET.sent=1; NET.send({t:"start",names:r.seats.map(function(x){ return x.n; })}); } return; }
    if(e.d&&e.d.t==="start"){ var n=e.d.names||[]; play("online",{seats:NET.seat===0?["me","remote"]:["remote","me"],names:[NET.seat===0?L("Aap","You"):(n[0]||L("Safed","White")),NET.seat===1?L("Aap","You"):(n[1]||L("Kala","Black"))]}); }
    else if(G&&G.mode==="online"&&e.s!==NET.seat&&e.d&&e.d.t==="shot") G.q.push(e.d); }); }

/* ---------------- 🖌 board ---------------- */
var BCV=null, BK=0;
function boardCv(S,dpr){ if(BCV&&BK===S*dpr) return BCV; var cv=document.createElement("canvas"); cv.width=cv.height=Math.round(S*dpr); var x=cv.getContext("2d"); x.scale(dpr,dpr); var u=S/1000;
  if(IMG.bd.complete&&IMG.bd.naturalWidth){ var sx=IMG.bd.naturalWidth/794, sy=IMG.bd.naturalHeight/800; x.drawImage(IMG.bd,77*sx,78*sy,632*sx,625*sy,0,0,S,S); BCV=cv; BK=S*dpr; return cv; }   /* tasveer wala board — jeb (pocket) physics ke saath milti hai */
  var tmp=!IMG.bd.complete;   /* tasveer aa rahi hai to code wala board cache mat karo */
  var g=x.createRadialGradient(S/2,S/2,S*.1,S/2,S/2,S*.75); g.addColorStop(0,"#f7deb0"); g.addColorStop(1,"#e2b877"); x.fillStyle=g; x.fillRect(0,0,S,S);
  x.globalAlpha=.08; for(var i=0;i<40;i++){ x.fillStyle=i%2?"#8a5a2b":"#fff"; x.fillRect(0,i*S/40,S,S/80); } x.globalAlpha=1;
  x.strokeStyle="#5a2d0c"; x.lineWidth=2*u*2;
  [[BASE.b,1],[BASE.t,1]].forEach(function(z){ var y=z[0]*u; x.beginPath(); x.moveTo(BX0*u,y-RS*u); x.lineTo(BX1*u,y-RS*u); x.moveTo(BX0*u,y+RS*u); x.lineTo(BX1*u,y+RS*u); x.stroke(); [BX0,BX1].forEach(function(bx){ x.beginPath(); x.arc(bx*u,y,RS*u,0,7); x.fillStyle="#c62828"; x.fill(); x.stroke(); }); });
  [[BASE.b,1],[BASE.t,1]].forEach(function(z){ var xx=z[0]*u; x.beginPath(); x.moveTo(xx-RS*u,BX0*u); x.lineTo(xx-RS*u,BX1*u); x.moveTo(xx+RS*u,BX0*u); x.lineTo(xx+RS*u,BX1*u); x.stroke(); [BX0,BX1].forEach(function(by){ x.beginPath(); x.arc(xx,by*u,RS*u,0,7); x.fillStyle="#c62828"; x.fill(); x.stroke(); }); });
  x.beginPath(); x.arc(S/2,S/2,120*u,0,7); x.stroke(); x.beginPath(); x.arc(S/2,S/2,26*u,0,7); x.fillStyle="#c62828"; x.fill(); x.stroke();
  for(var k=0;k<8;k++){ var a=k*Math.PI/4; x.beginPath(); x.moveTo(S/2+Math.cos(a)*30*u,S/2+Math.sin(a)*30*u); x.lineTo(S/2+Math.cos(a+.2)*110*u,S/2+Math.sin(a+.2)*110*u); x.lineTo(S/2+Math.cos(a)*118*u,S/2+Math.sin(a)*118*u); x.lineTo(S/2+Math.cos(a-.2)*110*u,S/2+Math.sin(a-.2)*110*u); x.closePath(); x.fillStyle=k%2?"#2e7d32":"#c62828"; x.fill(); }
  PK.forEach(function(p,i){ var dx=p[0]<500?1:-1, dy=p[1]<500?1:-1; x.beginPath(); x.moveTo((p[0]+dx*70)*u,(p[1]+dy*70)*u); x.lineTo((p[0]+dx*250)*u,(p[1]+dy*250)*u); x.stroke();
    var pg=x.createRadialGradient(p[0]*u,p[1]*u,2,p[0]*u,p[1]*u,PR*1.15*u); pg.addColorStop(0,"#000"); pg.addColorStop(.8,"#1a1008"); pg.addColorStop(1,"#5a3a1a"); x.beginPath(); x.arc(p[0]*u,p[1]*u,PR*1.1*u,0,7); x.fillStyle=pg; x.fill(); });
  if(!tmp){ BCV=cv; BK=S*dpr; } return cv; }
/* v95: 🔮 Raah dekho — isi physics se aage ka raasta (striker neela, pehli goti peeli) */
function predict(p){ var a=G.aim, key=[Math.round(G.sx),a.x.toFixed(3),a.y.toFixed(3),a.p.toFixed(3)].join(","); if(G._pk===key) return G._pv;
  var cs=G.c.map(function(o){ return Object.assign({},o); }), st0={k:"st",x:G.sx,y:baseY(p),vx:a.x*a.p*2600,vy:a.y*a.p*2600,r:RS,m:MS,in:0}, W={c:cs,s:st0,pot:[],ev:[]};
  var ps=[[st0.x,st0.y]], pc=null, hit=-1, i, n;
  for(n=0;n<260;n++){ stepSim(W); if(n%3===0) ps.push([st0.x,st0.y]);
    if(hit<0) for(i=0;i<cs.length;i++){ if(!cs[i].in&&(cs[i].vx||cs[i].vy)){ hit=i; pc=[[G.c[i].x,G.c[i].y]]; break; } }
    if(hit>=0&&n%3===0) pc.push([cs[hit].x,cs[hit].y]);
    if(st0.in||(!st0.vx&&!st0.vy&&(hit<0||(!cs[hit].vx&&!cs[hit].vy)))) break; }
  G._pk=key; G._pv={s:ps,c:pc}; return G._pv; }
function draw(){ if(!G||!G.cv) return; var x=G.cx, now=performance.now(); x.setTransform(G.dpr,0,0,G.dpr,0,0); x.clearRect(0,0,G.W,G.H);
  var S=G.S, ox=G.ox, oy=G.oy, u=S/1000, fw=S*.06;
  x.shadowColor="rgba(0,0,0,.55)"; x.shadowBlur=28; x.shadowOffsetY=12; var fg=x.createLinearGradient(ox,oy,ox+S,oy+S); fg.addColorStop(0,"#7a3e16"); fg.addColorStop(1,"#3a1a07"); x.fillStyle=fg; x.fillRect(ox-fw,oy-fw,S+2*fw,S+2*fw); x.shadowColor="transparent";
  x.save(); x.translate(ox,oy); if(G.flip){ x.translate(S,S); x.rotate(Math.PI); }
  x.drawImage(boardCv(S,G.dpr),0,0,S,S);
  function coin(o,isS){ var im=isS?IMG.st:IMG[o.k], r=(isS?RS:RC)*u, sc=1; if(o.in){ var k0=Math.min(1,(now-(o.tin||now))/520); if(o.px!=null&&k0<1){ x.save(); x.globalAlpha=(1-k0)*.85; x.strokeStyle=o.k==="queen"?"#f87171":"#fde047"; x.lineWidth=(3+5*(1-k0))*u; x.beginPath(); x.arc(o.px*u,o.py*u,(RC*.8+RC*1.6*k0)*u,0,7); x.stroke(); x.restore(); } /* v104: pocket me girte hi chamakti lehar */
    var k=Math.min(1,(now-(o.tin||now))/260); sc=1-k; if(sc<=0) return; }
    x.beginPath(); x.ellipse(o.x*u+r*.12,o.y*u+r*.22,r,r*.92,0,0,7); x.fillStyle="rgba(0,0,0,.3)"; x.fill();
    if(im&&im.complete&&im.naturalWidth) x.drawImage(im,o.x*u-r*sc,o.y*u-r*sc,2*r*sc,2*r*sc); else { x.beginPath(); x.arc(o.x*u,o.y*u,r*sc,0,7); x.fillStyle=isS?"#f5e6c8":o.k==="white"?"#f3e3c0":o.k==="black"?"#222":"#d32f2f"; x.fill(); } }
  G.c.forEach(function(o){ if(o.in&&!o.tin) o.tin=now; if(!o.in) o.tin=0; coin(o,false); });
  var p=who(), st=G.st||(G.done==null&&!G.moving?{x:G.sx,y:baseY(p)}:null);
  if(st&&!G.moving&&G.done==null){ var pul=.5+.5*Math.sin(now/220); x.beginPath(); x.arc(st.x*u,st.y*u,(RS+8+pul*4)*u,0,7); x.strokeStyle=G.sOk?"rgba(46,204,113,.9)":"rgba(244,67,54,.95)"; x.lineWidth=4*u*2; x.stroke(); }
  if(G.aim&&!G.moving&&G.gd>0){ try{ var pr=predict(p); x.lineWidth=3*u*2; x.setLineDash([4*u*2,6*u*2]);
      [[pr.s,"rgba(56,189,248,.95)"],[pr.c,"rgba(250,204,21,.95)"]].forEach(function(z){ var q=z[0]; if(!q||q.length<2) return; x.beginPath(); x.moveTo(q[0][0]*u,q[0][1]*u); for(var i=1;i<q.length;i++) x.lineTo(q[i][0]*u,q[i][1]*u); x.strokeStyle=z[1]; x.stroke(); });
      x.setLineDash([]); if(pr.c&&pr.c.length){ var e=pr.c[pr.c.length-1]; x.beginPath(); x.arc(e[0]*u,e[1]*u,RC*u,0,7); x.strokeStyle="rgba(250,204,21,.95)"; x.stroke(); } }catch(e){} }
  if(G.aim&&!G.moving){ var a=G.aim, len=(160+a.p*520)*u; x.setLineDash([10*u*2,8*u*2]); x.beginPath(); x.moveTo(G.sx*u,baseY(p)*u); x.lineTo(G.sx*u+a.x*len,baseY(p)*u+a.y*len); x.strokeStyle="rgba(255,255,255,.9)"; x.lineWidth=5*u*2; x.stroke(); x.setLineDash([]);
    x.beginPath(); x.arc(G.sx*u+a.x*len,baseY(p)*u+a.y*len,9*u*2,0,7); x.fillStyle="#ffd23f"; x.fill(); }
  if(st&&!(G.st&&G.st.in)) coin(G.st||{x:G.sx,y:baseY(p)},true);
  x.restore();
  if(G.aim&&!G.moving){ var bw=Math.min(G.W-40,260), bx=(G.W-bw)/2, by=oy+S+fw+6; x.fillStyle="rgba(0,0,0,.45)"; x.fillRect(bx,by,bw,10); var pg=x.createLinearGradient(bx,0,bx+bw,0); pg.addColorStop(0,"#22c55e"); pg.addColorStop(.6,"#ffd23f"); pg.addColorStop(1,"#ef4444"); x.fillStyle=pg; x.fillRect(bx,by,bw*G.aim.p,10); } }
function tick(){ if(!G||!G.live) return; if(G.moving){ var n=0, more=true; while(n<3&&more){ more=stepSim(G.Wd); G.steps++; n++; }
    G.Wd.ev.forEach(function(e){ if(e[0]==="c") snd(Math.random()<.5?"cr_click":"cr_click2",Math.min(1,e[1]/900)); else if(e[0]==="p"){ snd("cr_thud",1); try{ A.haptic&&A.haptic("light"); }catch(x){} } }); G.Wd.ev=[];
    if(!more||G.steps>2400){ G.c.forEach(function(o){ o.vx=0; o.vy=0; }); settle(); } }
  else if(G.mode==="online"&&G.q.length&&G.seats[G.turn]==="remote"&&G.done==null){ var d=G.q.shift(); setStriker(+d.x||500); G.sOk=true; shoot(+d.vx||0,+d.vy||0,true); }
  draw(); G.raf=requestAnimationFrame(tick); }
function size(){ if(!G||!G.cv) return; var w=G.cv.parentNode, W=Math.max(260,w.clientWidth||340), H=Math.max(260,w.clientHeight||400); G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  G.W=W; G.H=H; G.cv.style.width=W+"px"; G.cv.style.height=H+"px"; G.cv.width=Math.round(W*G.dpr); G.cv.height=Math.round(H*G.dpr); var fw=.06; G.S=Math.floor(Math.min(W,H-24)/(1+2*fw)); G.ox=(W-G.S)/2; G.oy=(H-24-G.S)/2+4; }
var TT=0; function toastS(m){ if(!G||!G.st_) return; G.st_.textContent=m; clearTimeout(TT); TT=setTimeout(function(){ if(G&&G.st_) hud(); },2600); G._msg=1; setTimeout(function(){ if(G) G._msg=0; },2600); }
function hud(){ if(!G||!G.top) return; G.top.textContent=""; [0,1].forEach(function(p){ var left=G.c.filter(function(o){ return o.k===colOf(p)&&!o.in; }).length, ch=el("div","crp"+(G.turn===p&&G.done==null?" on":""));
    var im=new Image(); im.src="/brand/cr2_"+colOf(p)+".webp?v=1"; im.alt=""; ch.appendChild(im); var tx=el("span"); tx.appendChild(el("b",null,nm(p)+(G.qown===p?" 👑":""))); tx.appendChild(el("small",null,(9-left)+"/9 "+L("pocket","potted"))); ch.appendChild(tx); G.top.appendChild(ch); });
  if(!G._msg) G.st_.textContent=G.done!=null?"":G.moving?"":myTurn()?L("↔ Patti se striker sarkao · board par peeche kheench kar chhodo","↔ Slide the striker · pull back on the board and release"):(G.seats[G.turn]==="bot"?"🤖 "+L("Computer nishana le raha hai…","Computer is aiming…"):"⏳ "+nm(G.turn)+L(" ki baari"," is playing"));
  (G.sls||[]).forEach(function(z){ z.disabled=!myTurn()||G.moving||G.turn!==z.__p; z.classList.toggle("on",!z.disabled); }); }
function end(){ if(!G||!G.wrap) return; var w=G.done, st=load(); st.games++; var title, sub=L(nm(w)+" ki saari 9 gotiyan pocket!","All 9 of "+nm(w)+"'s coins potted!");
  if(G.mode==="local") title="🎊 "+nm(w)+L(" jeeta!"," wins!"); else if(G.seats[w]==="me"){ st.wins++; title="🏆 "+L("Aap jeet gaye!","You win!"); A.confetti&&A.confetti(); A.sfx("win"); } else { title="💔 "+nm(w)+L(" jeet gaya"," won"); A.sfx("fail"); }
  save(st); if(G.mode==="online") NET.stopPoll(); var m=G.mode, o={seats:G.seats,names:G.names};
  A.over(G.wrap,title,sub+" · 🏆 "+st.wins,null,[["▶ "+L("Phir khelo","Play again"),"gold",function(){ if(m==="online") menu(); else play(m,o); }],["🏠 Menu","",function(){ menu(); }]]); }
function play(mode,o){ var b=screen(); G={mode:mode,seats:o.seats,names:o.names,c:setup(),turn:0,sx:500,sOk:true,moving:false,done:null,qp:-1,qown:-1,q:[],live:true};
  G.flip=mode==="online"&&NET.seat===1;
  b.appendChild(A.head("Carrom",function(){ if(mode==="online") NET.stopPoll(); menu(); },el("span","rminfo",mode==="online"?"🌐 "+NET.code:mode==="bot"?"🤖":"📱"),["cr_icon","🎯"]));
  G.top=el("div","crtop"); b.appendChild(G.top);
  var wrap=el("div","rmcw crcw"), cv=document.createElement("canvas"); cv.className="crcv"; wrap.appendChild(cv); b.appendChild(wrap); G.wrap=wrap;
  /* har khiladi ki apni patti — ek phone par: Kala upar, Safed neeche · computer / online: sirf aapki neeche */
  function mkSl(p){ var sl=document.createElement("input"); sl.type="range"; sl.min=String(BX0); sl.max=String(BX1); sl.value="500"; sl.className="crsl"; sl.__p=p; if(G.flip) sl.style.direction="rtl";
    sl.addEventListener("input",function(){ if(!G) return; if(G.turn!==sl.__p||!myTurn()){ toastS(L("Ye "+nm(sl.__p)+" ki patti hai — abhi "+nm(G.turn)+" ki baari","That's "+nm(sl.__p)+"'s bar — it's "+nm(G.turn)+"'s turn")); sl.value=String(Math.round(G.sx)); return; } if(!G.moving) setStriker(+sl.value); }); return sl; }
  G.sls=[]; if(mode==="local"){ var st2=mkSl(1); b.insertBefore(st2,G.top.nextSibling); G.sls.push(st2); }
  var sl=mkSl(mode==="online"?NET.seat:0); G.slider=sl; G.sls.push(sl); b.appendChild(sl);
  G.st_=el("div","ldst"); b.appendChild(G.st_);
  /* v95: 🔮 Raah dekho — agle 3 shot me goti kahan jaayegi dikhe (dukaan stock, shuru me 3) · online me nahi */
  G.gd=0; if(A.sh93&&mode!=="online"){ var gb=A.sh93.pbtn("carrom","guide","🔮",L("Raah dekho","Show path"),3,function(){ return (G.done||!myTurn())?L("Apni baari par dabao","Tap on your turn"):G.gd>0?L("Chalu hai — "+G.gd+" shot bache","On — "+G.gd+" shots left"):""; },function(){ G.gd=3; G._pk=""; gb.__upd2(); toastS("🔮 "+L("Ab kheencho — neela striker, peeli goti ka raasta","Now pull — blue striker, yellow coin path")); });
    gb.__upd2=function(){ gb.__upd(); if(G&&G.gd>0) gb.textContent+=" · ✅ "+G.gd; }; G.gdb=gb; gb.style.cssText="display:block;margin:6px auto 0;padding:8px 16px;border-radius:14px"; b.appendChild(gb); }
  G.cv=cv; G.cx=cv.getContext("2d"); size(); bind(cv); warm(); hud(); window.addEventListener("resize",size); A.G={stop:stop}; tick();
  if(mode==="online"&&A.rchat){ G.chat=A.rchat(NET.send,NET.seat,function(si){ return G&&G.names[si]; }); b.appendChild(G.chat.btn); }
  if(mode==="online") NET.start(function(e){ if(e&&G&&G.chat&&G.chat.on(e)) return; if(e&&G&&G.mode==="online"&&e.s!==NET.seat&&e.d&&e.d.t==="shot") G.q.push(e.d); });
  toastS(L(nm(0)+" (Safed) pehle — apni safed gotiyan daalo","{n} (White) first — pot your white coins").replace("{n}",nm(0))); maybeBot(); }
function stop(){ if(!G) return; G.live=false; cancelAnimationFrame(G.raf); window.removeEventListener("resize",size); if(A.G&&A.G.stop===stop) A.G=null; G=null; }
function menu(){ var b=screen(); NET.stopPoll(); var st=load();
  b.appendChild(A.head("Carrom",function(){ A.hub(); },el("span","rminfo","🏆 "+st.wins),["cr_icon","🎯"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var hero=el("div","ldhero"); hero.appendChild(A.img("/brand/cr_ban.webp?v=1","","🎯")); sc.appendChild(hero);
  function big(ic,t1,t2,fn,cls){ var c=el("button","ldbtn "+cls); c.type="button"; c.appendChild(el("span","ldbi",ic)); var tx=el("span"); tx.appendChild(el("b",null,t1)); tx.appendChild(el("small",null,t2)); c.appendChild(tx); c.appendChild(el("span","ldbg","›")); c.addEventListener("click",function(){ warm(); fn(); }); sc.appendChild(c); }
  big("🤖",L("Computer ke saath","Vs computer"),L("Aap Safed, computer Kala","You're White, computer is Black"),function(){ play("bot",{seats:["me","bot"],names:[L("Aap","You"),"🤖 "+L("Computer","Computer")]}); },"b1");
  big("📱",L("Ek phone par dost","Pass & play"),L("Neeche Safed, upar Kala","White at the bottom, Black on top"),function(){ play("local",{seats:["local","local"],names:[L("Safed","White"),L("Kala","Black")]}); },"b2");
  big("🌐",L("Online dost ke saath","Online with a friend"),L("Code bhejo — alag phone","Send a code — different phones"),onlineSheet,"b3");
  var how=el("div","ldhow"); how.appendChild(el("b",null,"📖 "+L("Kaise khelein","How to play"))); var ol=el("ol");
  [L("Neeche patti (ya striker ko line par) sarkao — striker jagah lega.","Slide the bar (or the striker on its line) to place it."),L("Board par kahin bhi ungli rakh kar PEECHE kheencho — line nishana dikhayegi, jitna kheencho utni taakat. Chhodo = shot.","Touch the board and pull BACK — the line shows your aim, more pull = more power. Release to shoot."),
   L("Apni goti pocket = ek aur chaal. Striker pocket = foul (ek goti wapas).","Pot your coin = shoot again. Potting the striker = foul (a coin comes back)."),L("👑 Rani daalo, phir usi baari apni goti — tab cover (+3).","👑 Pot the Queen, then your own coin right after to cover it (+3)."),L("Saari 9 gotiyan pehle pocket = jeet!","Pot all 9 first = win!")].forEach(function(s_){ ol.appendChild(el("li",null,s_)); });
  how.appendChild(ol); sc.appendChild(how); }
(function(){ var s=document.createElement("style"); s.textContent=
".crw .rmbody{display:flex;flex-direction:column;background:radial-gradient(120% 70% at 50% 0%,#5b2a0e 0%,#241006 60%,#0d0603 100%)}"+
".crcw{flex:1;min-height:0;position:relative;display:flex;justify-content:center}.crcv{touch-action:none;display:block}"+
".crtop{display:flex;gap:8px;justify-content:center;margin:4px 0}.crp{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 6px;border-radius:99px;background:rgba(255,255,255,.08);border:2px solid transparent;font-size:.78rem;opacity:.7}"+
".crp.on{opacity:1;border-color:#ffd23f;box-shadow:0 0 14px rgba(255,210,63,.55)}.crp img{width:24px;height:24px}.crp b{display:block;line-height:1.1}"+
".crsl{width:min(92%,420px);margin:2px auto;display:block;accent-color:#ffd23f;height:28px;opacity:.35;transition:opacity .2s}.crsl.on{opacity:1}"+
".crw .ldst{min-height:1.3em;text-align:center;font-weight:800;font-size:.82rem;margin:2px 0 6px;color:#ffe066}"+
".crw .ldhero img{width:100%;border-radius:18px;display:block;box-shadow:0 10px 30px rgba(0,0,0,.45);margin-bottom:10px}"+
".crw .ldbtn{display:flex;align-items:center;gap:12px;width:100%;margin:8px 0;padding:14px;border-radius:18px;border:0;color:#fff;text-align:left;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.35)}"+
".crw .ldbtn.b1{background:linear-gradient(135deg,#c62828,#ff7043)}.crw .ldbtn.b2{background:linear-gradient(135deg,#2e9e44,#8bc34a)}.crw .ldbtn.b3{background:linear-gradient(135deg,#1e7fe0,#7c4dff)}"+
".crw .ldbi{font-size:2rem}.crw .ldbtn span:nth-child(2){flex:1}.crw .ldbtn b{display:block;font-size:1.05rem}.crw .ldbtn small{opacity:.9;font-size:.78rem}.crw .ldbg{font-size:1.6rem;opacity:.8}"+
".crw .ldhow{margin:12px 0;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);text-align:left}.crw .ldhow ol{margin:6px 0 0;padding-left:18px;font-size:.84rem;line-height:1.45}"+
".crw .ldrow{display:flex;gap:8px;margin:8px 0}.crw .ldrow>*{flex:1}.ldcode{width:100%;margin-top:10px;padding:12px;border-radius:14px;border:2px solid rgba(255,210,63,.6);background:rgba(0,0,0,.3);color:#fff;font:900 1.6rem/1 monospace;letter-spacing:.4em;text-align:center}"+
".crw .ldlob{margin:10px 0;padding:18px;border-radius:20px;background:rgba(255,255,255,.07);text-align:center}.crw .ldbig{display:block;font:900 2.6rem/1.1 monospace;letter-spacing:.3em;color:#ffe066;margin:6px 0 10px}";
document.head.appendChild(s); })();
A.games.carrom={_t:{setup:setup,stepSim:stepSim},_g:function(){ return G; },open:function(){ menu(); try{ var m=/[?&]carrom=([A-Z0-9]{5})/i.exec(location.search); if(m&&!A.games.carrom._j){ A.games.carrom._j=1; joinRoom(m[1].toUpperCase()); } }catch(e){} }};
})();
