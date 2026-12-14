/* 🍉 Phal Kaato — ungli ghuma kar udte phal kaato. 💣 bomb mat kaatna, koi phal neeche gira to ❌.
   Har level ka apna lakshya (score), level kabhi khatam nahi. ⭐ sona = +5, 🧊 baraf = sab dheere, 🌶 mirchi = 5 second double.
   Data sirf phone me: localStorage "asb_pk" = {lv, wins, best, blade} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.phal) return;
/* v24: English text (Settings me English chuno to) */
if(A.en) A.en({"Safed": "White", "Aag": "Fire", "Neela": "Blue", "Satrangi": "Rainbow", "Phal Kaato": "Fruit Slice", "3⭐: koi phal mat girao, bomb mat kaato": "3⭐: don't drop any fruit, don't cut a bomb", "Apni chaku chuno": "Pick your blade", "Bomb!": "Bomb!", "Chalu": "On", "Double score!": "Double score!", "Double score": "Double score", "Mat kaato!": "Don't cut!", "Phir se try karo — tum kar loge 💪": "Try again — you've got this 💪", "Ruka hua": "Paused", "Ruko": "Pause", "Sab dheere!": "Slow motion!", "Sab dheere": "Slow motion", "Sabse zyada": "Best", "Samay wala level!": "Timed level!", "Sona +5": "Gold +5", "Ungli screen par ghumao — jo phal ungli se kate wo tumhara. Ek baar me 3 ya zyada kaato to 🔥 combo! 💣 bomb kaata to ❤️ gaya. Phal bina kate neeche gira to ❌ — 3 ❌ = game over.": "Swipe across the screen — every fruit your finger cuts is yours. Cut 3 or more in one swipe for a 🔥 combo! Cut a 💣 bomb and you lose a ❤️. A fruit that falls uncut is a ❌ — 3 ❌ = game over.", "score": "score", "taare chahiye — level 3⭐ se jeeto": "stars needed — win levels with 3⭐", "📱 Ye game aapke phone ki storage se chalta hai — data clear karne par level mit jayenge.": "📱 This game saves on your phone — clearing app data will erase your levels.", "3 phal gir gaye!": "3 fruits dropped!", "Bomb ne haraya!": "The bomb got you!", "Kya kaata hai!": "What a slice!", "Phal-phal saaf!": "Every fruit sliced!", "Samay khatam!": "Time's up!", "Dost ko challenge karo": "Challenge a friend", "Menu": "Menu", "Level": "Level"});
var el=A.el, t=A.t, B=A.B, KEY="asb_pk", G=null;
var FR=[["🍉","#ff3b4f"],["🍎","#ff4b3b"],["🍊","#ff9a1f"],["🍋","#ffe14a"],["🍌","#ffe68a"],["🍍","#ffd23f"],["🥭","#ffb627"],["🍑","#ffa07a"],["🍇","#9b4dff"],["🥥","#f4f1e8"],["🍓","#ff2d55"],["🥝","#8bd346"],["🍐","#c6e35a"],["🍒","#d6002f"]];
var BLADES=[{k:"w",n:"Safed",c:["#ffffff","#bfe9ff"],need:0},{k:"a",n:"Aag",c:["#fff3a0","#ff6a00"],need:12},{k:"n",n:"Neela",c:["#e0f7ff","#2f7bff"],need:30},{k:"r",n:"Satrangi",c:null,need:60}];
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; s.best=s.best|0; s.blade=s.blade||"w"; return s; }
function body(){ return document.querySelector(".pkw .rmbody"); }
function stars(){ var n=0; try{ var o=JSON.parse(localStorage.getItem(KEY+"_st")||"{}")||{}; for(var k in o) n+=o[k]|0; }catch(e){} return n; }
function cfg0(L){ return { need:18+Math.min(L,40)*4+Math.max(0,L-40)*2, bomb:Math.min(.3,.06+L*.008), gap:Math.max(.42,1.15-L*.018), wave:Math.min(5,1+Math.floor(L/4)),
  gold:L>=2, ice:L>=4, chili:L>=6, time:L>=8&&L%4===0?Math.max(45,70-Math.floor(L/4)):0 }; }
function cfgT(L){ var c=cfg0(L); if(c.time) c.need=Math.min(c.need,Math.round(c.time*3.2)); return c; }

function menu(){
  stop(); var b=body(); if(!b){ A.screen("pkw"); b=body(); } b.textContent="";
  b.appendChild(A.head(t("Phal Kaato"),function(){ A.hub(); },null,["pk_icon","🍉"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load();
  var hero=el("div","pkhero"); hero.appendChild(A.img("/brand/pk_banner.webp?v=1","","🍉🔪")); sc.appendChild(hero);
  var lv=el("div","shlv"); lv.appendChild(el("small",null,t("Agla level"))); lv.appendChild(el("b",null,String(st.lv))); lv.appendChild(el("small",null,"🏆 "+st.wins+" · "+t("Sabse zyada")+" "+st.best)); sc.appendChild(lv);
  sc.appendChild(B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold djplay gmbig",function(){ play(st.lv); }));
  sc.appendChild(el("p","rmhow",t("Ungli screen par ghumao — jo phal ungli se kate wo tumhara. Ek baar me 3 ya zyada kaato to 🔥 combo! 💣 bomb kaata to ❤️ gaya. Phal bina kate neeche gira to ❌ — 3 ❌ = game over.")));
  var hw=el("div","pkhow"); [["⭐",t("Sona +5")],["🧊",t("Sab dheere")],["🌶",t("Double score")],["💣",t("Mat kaato!")]].forEach(function(x){ var d=el("div"); d.appendChild(el("b",null,x[0])); d.appendChild(el("small",null,x[1])); hw.appendChild(d); }); sc.appendChild(hw);
  /* chaku (blade) chuno — taare jeet ke khulte hain */
  var ns=stars(), bl=el("div","pkbl"); bl.appendChild(el("b",null,"🔪 "+t("Apni chaku chuno")+" · ⭐ "+ns));
  var row=el("div","pkblr"); BLADES.forEach(function(x){ var open=ns>=x.need, c=el("button","pkbi"+(st.blade===x.k?" on":"")+(open?"":" lock")); c.type="button";
    var sw=el("i"); sw.style.background=x.c?"linear-gradient(90deg,"+x.c[0]+","+x.c[1]+")":"linear-gradient(90deg,#ff3b3b,#ffd60a,#22c55e,#2f7bff,#a855f7)"; c.appendChild(sw);
    c.appendChild(el("small",null,open?t(x.n):"🔒 "+x.need+"⭐")); c.addEventListener("click",function(){ if(!open){ A.toast("⭐ "+x.need+" "+t("taare chahiye — level 3⭐ se jeeto")); return; } var s2=load(); s2.blade=x.k; A.save(KEY,s2); A.haptic(); menu(); }); row.appendChild(c); });
  bl.appendChild(row); sc.appendChild(bl);
  sc.appendChild(el("p","rmfoot",t("📱 Ye game aapke phone ki storage se chalta hai — data clear karne par level mit jayenge.")));
}

function play(L){
  var b=body(); if(!b){ A.screen("pkw"); b=body(); } stop(); b.textContent="";
  var st=load(); L=L||st.lv; var C=cfgT(L);
  G={L:L,C:C,f:[],h:[],p:[],tr:[],txt:[],score:0,miss:0,lives:3,bombs:0,t:0,spawn:.6,live:true,raf:0,last:performance.now(),pause:false,care:false,done:false,
    slow:0,dbl:0,combo:0,cT:0,maxC:0,shake:0,blade:st.blade,down:false,t0:Date.now(),R:A.rng(A.hash("pk"+L+":"+Date.now()))};
  A.G={stop:stop,get care(){ return G&&G.care; },set care(v){ if(G) G.care=v; },get pause(){ return G&&G.pause; },set pause(v){ if(G) G.pause=v; }};
  b.appendChild(A.head(t("Phal Kaato"),function(){ menu(); },el("span","rminfo",t("Level")+" "+L),["pk_icon","🍉"]));
  var top=el("div","pktop"); G.sc=el("b","pksc","0 / "+C.need); G.lv=el("span","pklv","❤️❤️❤️"); G.tm=el("span","pktm",""); top.appendChild(G.lv); top.appendChild(G.sc); top.appendChild(G.tm); b.appendChild(top);
  var bar=el("div","pkbar"); G.fill=el("i"); bar.appendChild(G.fill); b.appendChild(bar);
  var wrap=el("div","rmcw pkcw"), cv=document.createElement("canvas"); cv.className="pkcv"; wrap.appendChild(cv); b.appendChild(wrap); G.wrap=wrap;
  var bt=el("div","rmbtns b3"); bt.appendChild(B("⏸ "+t("Ruko"),"",function(){ if(!G||G.done) return; G.pause=!G.pause; this.textContent=G.pause?"▶ "+t("Chalu"):"⏸ "+t("Ruko"); }));
  bt.appendChild(B("↺",'',function(){ play(L); })); bt.appendChild(B("🏠 "+t("Menu"),"",function(){ menu(); })); b.appendChild(bt);
  G.cv=cv; G.cx=cv.getContext("2d"); size(); bind(cv); hud(); loop();
  if(C.time) A.toast("⏱ "+t("Samay wala level!")+" "+C.time+"s");
}
function size(){ if(!G||!G.cv) return; var w=G.cv.parentNode, W=Math.max(260,w.clientWidth||340), H=Math.max(320,w.clientHeight||480); G.dpr=Math.min(2.5,window.devicePixelRatio||1);
  G.W=W; G.H=H; G.cv.style.width=W+"px"; G.cv.style.height=H+"px"; G.cv.width=Math.round(W*G.dpr); G.cv.height=Math.round(H*G.dpr); G.r=Math.max(22,Math.min(W,H)*.075); G.g=H*1.05; }
function hud(){ if(!G) return; var C=G.C; G.sc.textContent=G.score+" / "+C.need; G.fill.style.width=Math.min(100,G.score/C.need*100)+"%";
  var s=""; for(var i=0;i<3;i++) s+=i<G.lives?"❤️":"🖤"; s+=" "; for(var j=0;j<3;j++) s+=j<G.miss?"❌":"·"; G.lv.textContent=s;
  if(C.time){ var left=Math.max(0,Math.ceil(C.time-G.t)); G.tm.textContent="⏱ "+left; G.tm.classList.toggle("low",left<=10); } }
function throwOne(kind){ var W=G.W,H=G.H,R=G.R, x=W*(.15+R()*.7), h=H*(.45+R()*.35), vy=-Math.sqrt(2*G.g*h), tt=-2*vy/G.g, tx=W*(.2+R()*.6), vx=(tx-x)/tt;
  var f={x:x,y:H+G.r,vx:vx,vy:vy,a:R()*6,va:(R()-.5)*6,k:kind,cut:0}; if(kind==="fruit"){ var q=FR[Math.floor(R()*FR.length)]; f.e=q[0]; f.col=q[1]; }
  else if(kind==="bomb"){ f.e="💣"; f.col="#333"; } else if(kind==="gold"){ f.e="⭐"; f.col="#ffd60a"; } else if(kind==="ice"){ f.e="🧊"; f.col="#9be7ff"; } else if(kind==="chili"){ f.e="🌶️"; f.col="#ff3b1f"; }
  G.f.push(f); }
function spawn(){ var C=G.C,R=G.R, n=1+Math.floor(R()*C.wave); A.sfx&&A.sfx("whoosh");
  for(var i=0;i<n;i++){ var k="fruit", r=R(); if(r<C.bomb&&G.t>2) k="bomb"; else if(C.gold&&r<C.bomb+.05) k="gold"; else if(C.ice&&r<C.bomb+.08&&!G.slow) k="ice"; else if(C.chili&&r<C.bomb+.1&&!G.dbl) k="chili"; throwOne(k); }
  G.spawn=C.gap*(.75+R()*.6)+n*.12; }
function cut(f){ f.cut=1; var W=G.W, s=G.dbl>0?2:1;
  if(f.k==="bomb"){ G.lives--; G.shake=.5; G.flash=.35; A.sfx&&A.sfx("fail"); A.haptic&&A.haptic("heavy"); pop("💥 "+t("Bomb!"),f.x,f.y,"#ff4d4d"); for(var b=0;b<26;b++) part(f.x,f.y,["#ff9a1f","#ffd60a","#555"][b%3],1.6); hud(); if(G.lives<=0) end(false); return; }
  G.combo++; G.cT=.28; var pts=(f.k==="gold"?5:1)*s; G.score+=pts; A.sfx&&A.sfx(f.k==="gold"?"coin":"pop");
  if(f.k==="ice"){ G.slow=4; pop("🧊 "+t("Sab dheere!"),f.x,f.y,"#9be7ff"); }
  if(f.k==="chili"){ G.dbl=5; pop("🌶 "+t("Double score!"),f.x,f.y,"#ff6a3d"); }
  if(f.k==="gold") pop("+5 ⭐",f.x,f.y,"#ffd60a");
  var ang=Math.atan2(G.dy||1,G.dx||0)+Math.PI/2; for(var i=0;i<2;i++){ var sd=i?1:-1; G.h.push({x:f.x,y:f.y,vx:f.vx*.6+Math.cos(ang)*sd*90,vy:Math.min(f.vy,0)*.3-60,a:f.a,va:sd*5,e:f.e,s:sd,rot:ang,life:2}); }
  for(var p=0;p<14;p++) part(f.x,f.y,f.col,1); G.spl=G.spl||[]; G.spl.push({x:f.x,y:f.y,c:f.col,life:1.6,r:G.r*(1.1+Math.random()*.5)}); if(G.spl.length>12) G.spl.shift();
  if(G.score>=G.C.need) end(true); hud(); }
function part(x,y,c,k){ var a=Math.random()*6.283, v=(60+Math.random()*220)*k; G.p.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,c:c,life:.5+Math.random()*.5,r:2+Math.random()*3*k}); if(G.p.length>260) G.p.splice(0,40); }
function pop(s,x,y,c){ G.txt.push({s:s,x:x,y:y,c:c,life:1.1}); }
function segHit(ax,ay,bx,by,cx,cy,r){ var dx=bx-ax, dy=by-ay, l=dx*dx+dy*dy, u=l?((cx-ax)*dx+(cy-ay)*dy)/l:0; u=Math.max(0,Math.min(1,u)); var px=ax+u*dx-cx, py=ay+u*dy-cy; return px*px+py*py<=r*r; }
function bind(cv){
  function pt(e){ var r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; }
  cv.addEventListener("pointerdown",function(e){ if(!G||G.done) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} G.down=true; var p=pt(e); G.tr=[{x:p[0],y:p[1],t:G.t}]; });
  cv.addEventListener("pointermove",function(e){ if(!G||!G.down||G.done||G.pause) return; e.preventDefault(); var p=pt(e), l=G.tr[G.tr.length-1]||{x:p[0],y:p[1]};
    G.tr.push({x:p[0],y:p[1],t:G.t}); if(G.tr.length>14) G.tr.shift(); var d2=(p[0]-l.x)*(p[0]-l.x)+(p[1]-l.y)*(p[1]-l.y); if(d2<9) return; G.dx=p[0]-l.x; G.dy=p[1]-l.y;
    for(var i=0;i<G.f.length;i++){ var f=G.f[i]; if(!f.cut&&segHit(l.x,l.y,p[0],p[1],f.x,f.y,G.r*.9)) cut(f); if(G.done) return; } });
  function up(){ if(!G) return; G.down=false; } cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
}
function upd(dt){ var H=G.H, sd=dt*(G.slow>0?.45:1);
  G.t+=dt; if(G.slow>0) G.slow=Math.max(0,G.slow-dt); if(G.dbl>0) G.dbl=Math.max(0,G.dbl-dt); if(G.shake>0) G.shake=Math.max(0,G.shake-dt); if(G.flash>0) G.flash=Math.max(0,G.flash-dt);
  if(G.cT>0){ G.cT-=dt; if(G.cT<=0){ if(G.combo>=3){ var bonus=G.combo*(G.dbl>0?2:1); G.score+=bonus; pop("🔥 "+G.combo+" COMBO +"+bonus,G.W/2,G.H*.3,"#ffd60a"); A.sfx&&A.sfx("levelup"); G.maxC=Math.max(G.maxC,G.combo); hud(); if(G.score>=G.C.need) end(true); } G.combo=0; } }
  G.spawn-=dt; if(G.spawn<=0&&!G.done) spawn();
  for(var i=G.f.length-1;i>=0;i--){ var f=G.f[i]; f.vy+=G.g*sd; f.x+=f.vx*sd; f.y+=f.vy*sd; f.a+=f.va*sd;
    if(f.cut){ G.f.splice(i,1); continue; }
    if(f.y>H+G.r*2&&f.vy>0){ G.f.splice(i,1); if(f.k==="fruit"&&!G.done){ G.miss++; A.sfx&&A.sfx("bad"); pop("❌",f.x,H-G.r,"#ff4d4d"); hud(); if(G.miss>=3) end(false); } } }
  for(var j=G.h.length-1;j>=0;j--){ var h=G.h[j]; h.vy+=G.g*sd; h.x+=h.vx*sd; h.y+=h.vy*sd; h.a+=h.va*sd; h.life-=dt; if(h.y>H+G.r*3||h.life<=0) G.h.splice(j,1); }
  for(var k=G.p.length-1;k>=0;k--){ var p=G.p[k]; p.vy+=G.g*.6*sd; p.x+=p.vx*sd; p.y+=p.vy*sd; p.life-=dt; if(p.life<=0) G.p.splice(k,1); }
  for(var q=G.txt.length-1;q>=0;q--){ var x=G.txt[q]; x.y-=40*dt; x.life-=dt; if(x.life<=0) G.txt.splice(q,1); }
  if(G.spl) for(var s=G.spl.length-1;s>=0;s--){ G.spl[s].life-=dt; if(G.spl[s].life<=0) G.spl.splice(s,1); }
  if(G.tr.length&&G.t-G.tr[0].t>.16) G.tr.shift();
  if(G.C.time&&!G.done){ if(Math.floor(G.t*4)!==G._ht){ G._ht=Math.floor(G.t*4); hud(); } if(G.t>=G.C.time) end(G.score>=G.C.need); } }
var EC={};
function spr(e,s){ var k=e+"|"+s; if(EC[k]) return EC[k]; var n=Math.ceil(s*1.3), cv=document.createElement("canvas"); cv.width=cv.height=n; var x=cv.getContext("2d");
  if(x){ x.font=Math.round(s)+"px system-ui,'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(e,n/2,n/2+s*.04); }
  return (EC[k]=cv); }
function emo(c,e,x,y,s,a,half,rot){ var im=spr(e,Math.round(s*(G.dpr||1))), n=im.width/(G.dpr||1); c.save(); c.translate(x,y); c.rotate(a||0);
  if(half){ c.rotate((rot||0)-(a||0)); c.beginPath(); if(half<0) c.rect(-n,-n,n,n*2); else c.rect(0,-n,n,n*2); c.clip(); c.rotate((a||0)-(rot||0)); }
  c.drawImage(im,-n/2,-n/2,n,n); c.restore(); }
function draw(){ var c=G.cx, W=G.W, H=G.H, d=G.dpr; c.setTransform(d,0,0,d,0,0);
  var gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,"#5a2d0c"); gr.addColorStop(1,"#2b1405"); c.fillStyle=gr; c.fillRect(0,0,W,H);
  c.strokeStyle="rgba(0,0,0,.25)"; c.lineWidth=2; for(var y=40;y<H;y+=46){ c.beginPath(); c.moveTo(0,y); c.bezierCurveTo(W*.3,y+8,W*.6,y-8,W,y+4); c.stroke(); }
  if(G.shake>0){ c.translate((Math.random()-.5)*14*G.shake,(Math.random()-.5)*14*G.shake); }
  if(G.spl) G.spl.forEach(function(s){ c.globalAlpha=Math.min(.55,s.life*.5); c.fillStyle=s.c; c.beginPath(); c.arc(s.x,s.y,s.r,0,6.283); c.fill(); c.globalAlpha=1; });
  if(G.slow>0){ c.fillStyle="rgba(120,200,255,.13)"; c.fillRect(0,0,W,H); }
  var sz=G.r*2.1; G.f.forEach(function(f){ if(f.k!=="fruit"){ c.save(); c.globalAlpha=.35; c.fillStyle=f.k==="bomb"?"#ff2d2d":f.col; c.beginPath(); c.arc(f.x,f.y,G.r*1.05,0,6.283); c.fill(); c.restore(); } emo(c,f.e,f.x,f.y,sz,f.a); });
  G.h.forEach(function(h){ c.globalAlpha=Math.max(0,Math.min(1,h.life)); emo(c,h.e,h.x,h.y,sz,h.a,h.s,h.rot); c.globalAlpha=1; });
  G.p.forEach(function(p){ c.globalAlpha=Math.max(0,Math.min(1,p.life*2)); c.fillStyle=p.c; c.beginPath(); c.arc(p.x,p.y,p.r,0,6.283); c.fill(); }); c.globalAlpha=1;
  if(G.tr.length>1){ var bl=BLADES.filter(function(x){ return x.k===G.blade; })[0]||BLADES[0];
    for(var i=1;i<G.tr.length;i++){ var a=G.tr[i-1], b=G.tr[i], k=i/G.tr.length; c.strokeStyle=bl.c?(i>G.tr.length-4?bl.c[0]:bl.c[1]):"hsl("+((G.t*400+i*30)%360)+",95%,60%)"; c.lineWidth=2+k*9; c.lineCap="round"; c.globalAlpha=k; c.beginPath(); c.moveTo(a.x,a.y); c.lineTo(b.x,b.y); c.stroke(); } c.globalAlpha=1; }
  G.txt.forEach(function(x){ c.globalAlpha=Math.min(1,x.life*1.5); c.font="900 "+Math.round(G.r*.8)+"px system-ui,sans-serif"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(x.s,x.x,x.y); c.fillStyle=x.c; c.fillText(x.s,x.x,x.y); }); c.globalAlpha=1;
  if(G.dbl>0){ c.font="900 16px system-ui"; c.textAlign="left"; c.fillStyle="#ff6a3d"; c.fillText("🌶 x2 · "+Math.ceil(G.dbl),10,22); }
  if(G.flash>0){ c.fillStyle="rgba(255,40,40,"+G.flash+")"; c.fillRect(-20,-20,W+40,H+40); }
  if(G.pause&&!G.done){ c.fillStyle="rgba(0,0,0,.45)"; c.fillRect(0,0,W,H); c.fillStyle="#fff"; c.font="900 26px system-ui"; c.textAlign="center"; c.fillText("⏸ "+t("Ruka hua"),W/2,H/2); } }
function loop(){ if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(!G||!G.live) return;
  if(!document.body.contains(G.cv)){ stop(); return; }
  var now=performance.now(), dt=Math.min(.05,(now-G.last)/1000); G.last=now;
  if(!G.pause&&!G.care&&!document.hidden) upd(dt); draw(); loop._r=G.raf=requestAnimationFrame(loop); }
function end(won){ if(!G||G.done) return; G.done=true; G.down=false; var st=load(), L=G.L, PR=A.pro, secs=Math.round(G.t);
  if(G.score>st.best) st.best=G.score;
  if(won){ var sr=(G.lives===3&&G.miss===0)?3:(G.lives>=2&&G.miss<=1?2:1); if(L>=st.lv){ st.lv=L+1; st.wins++; } A.save(KEY,st); if(PR) PR.stars(KEY,L,sr);
    A.sfx("win"); A.confetti&&A.confetti(); A.notify&&A.notify("success");
    setTimeout(function(){ if(!G||!G.cv||!document.body.contains(G.cv)) return; var o=A.over(G.wrap,"🎉 "+t(["Kya kaata hai!","Shandaar!","Phal-phal saaf!","Zabardast!"][L%4]),t("Level")+" "+L+" · "+G.score+" "+t("score")+" · ⏱ "+secs+"s"+(G.maxC>=3?" · 🔥 "+G.maxC+" combo":"")+(sr<3?" · "+t("3⭐: koi phal mat girao, bomb mat kaato"):""),null,
      [["⏭ "+t("Agla level"),"gold",function(){ A.inter(G).then(function(){ if(body()) play(L+1); }); }],["📤 "+t("Dost ko challenge karo"),"",function(){ PR&&PR.share("Phal Kaato",L,sr); }],["🍉 "+t("Menu"),"",function(){ menu(); }]],st.wins); PR&&PR.winStars(o,sr); },650); }
  else { A.save(KEY,st); A.sfx("fail"); setTimeout(function(){ if(!G||!G.cv||!document.body.contains(G.cv)) return; A.over(G.wrap,"💔 "+t(G.lives<=0?"Bomb ne haraya!":G.miss>=3?"3 phal gir gaye!":"Samay khatam!"),G.score+" / "+G.C.need+" · "+t("Phir se try karo — tum kar loge 💪"),null,
      [["🔄 "+t("Level dobara"),"gold",function(){ play(L); }],["🍉 "+t("Menu"),"",function(){ menu(); }]]); },650); } }
function stop(){ if(!G) return; G.live=false; cancelAnimationFrame(G.raf); if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(A.G&&A.G.stop===stop) A.G=null; }
window.addEventListener("resize",function(){ if(G&&G.live&&G.cv&&document.body.contains(G.cv)) size(); });
(function(){ var s=document.createElement("style"); s.textContent=
".pkw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#7a2a12,#2a0d06 70%)}.pkhero{border-radius:18px;overflow:hidden;margin:4px 0 12px;box-shadow:0 8px 24px rgba(0,0,0,.35)}.pkhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.pkhero .rmemo{display:block;font-size:4rem;text-align:center;padding:18px 0}"+
".pkhow{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}.pkhow div{text-align:center;padding:8px 2px;border-radius:12px;background:rgba(255,255,255,.07)}.pkhow b{display:block;font-size:1.6rem}.pkhow small{font-size:.7rem;opacity:.85}"+
".pkbl{margin:10px 0;padding:10px;border-radius:14px;background:rgba(255,255,255,.06)}.pkblr{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}.pkbi{border:1.5px solid rgba(255,255,255,.15);background:rgba(0,0,0,.2);color:#fff;border-radius:12px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:4px}.pkbi i{display:block;width:80%;height:8px;border-radius:9px}.pkbi.on{border-color:#ffd60a;box-shadow:0 0 0 2px rgba(255,214,10,.35)}.pkbi.lock{opacity:.55}.pkbi small{font-size:.68rem}"+
".pktop{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-weight:800}.pksc{font-size:1.15rem}.pklv{font-size:.85rem;letter-spacing:1px}.pktm.low{color:#ff5b5b}"+
".pkbar{height:8px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:8px}.pkbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#22c55e,#ffd60a);transition:width .2s}"+
".pkcw{flex:1;min-height:0;position:relative;display:flex;justify-content:center}.pkcv{touch-action:none;display:block;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.4)}";
document.head.appendChild(s); })();
A.games.phal={open:function(){ menu(); },_t:{cfg:cfgT,get G(){ return G; },play:play,cut:cut,upd:upd,draw:draw,end:end,throwOne:throwOne,segHit:segHit}};
})();
