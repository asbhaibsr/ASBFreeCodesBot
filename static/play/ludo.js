/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🎲 Ludo v41 — Asad ki tasveerein (gotiyan) + asli awaaz (dice, chaal, maar).
   3 tarah se khelo: 🤖 Computer ke saath · 📱 Ek phone par 2-4 dost · 🌐 Online dost ke saath (5 akshar ka code).
   Dice dabao → dice board par ludhak kar har baar NAYI jagah girta hai (awaaz ke saath).
   Saara hisaab phone par. Online me server sirf chaal aage bhejta hai (RAM me, DB nahi).
   Data: localStorage "asb_ld" = {wins, games, ow, g(chal raha computer game)} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.ludo) return;
var X=A.gxb||{}, el=A.el, KEY="asb_ld";
function en(){ try{ return X.lang&&X.lang()==="en"; }catch(e){ return false; } }
function L(h,e){ return en()?e:h; }
function B(a,b,c){ return A.B(a,b,c); }
var COLS=[{k:"red",h:"Laal",e:"Red",c:"#e53935",d:"#9f1c1c",l:"#ffcdd2"},{k:"green",h:"Hara",e:"Green",c:"#2e9e44",d:"#1b5e20",l:"#c8e6c9"},
  {k:"yellow",h:"Peela",e:"Yellow",c:"#f9c513",d:"#b38600",l:"#fff3bf"},{k:"blue",h:"Neela",e:"Blue",c:"#1e7fe0",d:"#0d47a1",l:"#bbdefb"}];
var PATH=[[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],
  [13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
var HOMEC=[[[1,7],[2,7],[3,7],[4,7],[5,7]],[[7,1],[7,2],[7,3],[7,4],[7,5]],[[13,7],[12,7],[11,7],[10,7],[9,7]],[[7,13],[7,12],[7,11],[7,10],[7,9]]];
var YO=[[0,0],[9,0],[9,9],[0,9]], START=[0,13,26,39], SAFE={0:1,8:1,13:1,21:1,26:1,34:1,39:1,47:1};
var FIN=[[6.55,7.5],[7.5,6.55],[8.45,7.5],[7.5,8.45]];
function cn(c){ return L(COLS[c].h,COLS[c].e); }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.wins=s.wins|0; s.games=s.games|0; s.ow=s.ow|0; return s; }
function save(s){ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} }
function body(){ return document.querySelector(".ldw .rmbody"); }
function screen(){ var b=body(); if(!b){ A.screen("ldw"); b=body(); } stop(); b.textContent=""; return b; }

/* ---------------- 🔊 awaaz (apni files) ---------------- */
var AC=null, BUF={}, SND={dice:["ld_dice","ld_dice2"],step:["ld_step","ld_step2"],hit:["ld_hit","ld_hit2"]};
function sOn(){ try{ return !X.sfxOn||X.sfxOn(); }catch(e){ return true; } }
function ac(){ if(AC) return AC; try{ var C=window.AudioContext||window.webkitAudioContext; if(C) AC=new C(); }catch(e){} return AC; }
function warm(){ var a=ac(); if(!a||!window.fetch) return; Object.keys(SND).forEach(function(k){ SND[k].forEach(function(f){ if(BUF[f]) return; BUF[f]=1;
  fetch("/gsnd/"+f+".mp3?v=43").then(function(r){ return r.arrayBuffer(); }).then(function(b){ return new Promise(function(res,rej){ a.decodeAudioData(b,res,rej); }); }).then(function(b){ BUF[f]=b; }).catch(function(){ BUF[f]=0; }); }); }); }
function snd(k,vol){ if(!sOn()) return; var a=ac(); if(!a) return; try{ if(a.state==="suspended") a.resume(); }catch(e){}
  var l=SND[k]||[], f=l[(Math.random()*l.length)|0], b=BUF[f]; if(!b||b===1){ if(k==="hit") A.sfx("boom"); return; }
  try{ var s=a.createBufferSource(), g=a.createGain(); s.buffer=b; s.playbackRate.value=.95+Math.random()*.1; g.gain.value=vol||.8; s.connect(g); g.connect(a.destination); s.start(); }catch(e){} }

/* ---------------- 🖼 gotiyan ---------------- */
var IMG={}; COLS.forEach(function(c){ var im=new Image(); im.src="/brand/ld2_"+c.k+".webp?v=1"; IMG[c.k]=im; });   /* v75: Asad ki nayi gotiyan */
var BIMG=new Image(); BIMG.src="/brand/ld2_board.webp?v=1"; BIMG.onload=function(){ BCV=null; };
var DIMG=[]; for(var di=1;di<=6;di++){ var dm=new Image(); dm.src="/brand/ld2_d"+di+".webp?v=1"; DIMG[di]=dm; }
/* Asad ki board tasveer se ghar (yard) — rang ke hisaab se (tasveer me neela/peela ulta hai) */
var YARD={red:[28,32,264,254],green:[460,32,244,254],yellow:[28,440,264,264],blue:[460,446,244,262]};

/* ---------------- 🧠 khel ka hisaab ---------------- */
var G=null;
function colorsFor(n){ return n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3]; }
function newGame(mode,seats){ return {mode:mode,seats:seats,pos:[[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]],turn:0,v:0,rolled:false,six:0,done:false,win:-1,busy:false,q:[],last:null,dice:{x:.5,y:.5,a:0,s:1,v:1,show:false,t:0}}; }
function cell(c,p,i){ if(p<0){ var y=YO[c]; return [y[0]+2+(i%2)*2,y[1]+2+(i>>1)*2]; } if(p>=56) return FIN[c]; if(p>50){ var h=HOMEC[c][p-51]; return [h[0]+.5,h[1]+.5]; }
  var q=PATH[(START[c]+p)%52]; return [q[0]+.5,q[1]+.5]; }
function gidx(c,p){ return p>=0&&p<=50?(START[c]+p)%52:-1; }
function can(c,i,v){ var p=G.pos[c][i]; if(p>=56) return false; if(p<0) return v===6; return p+v<=56; }
function legal(c,v){ var r=[]; for(var i=0;i<4;i++) if(can(c,i,v)) r.push(i); return r; }
function cur(){ return G.seats[G.turn]; }
function nextTurn(){ G.six=0; G.rolled=false; var n=G.seats.length; G.turn=(G.turn+1)%n; hud(); maybeBot(); persist(); }
function samePlace(m,c){ if(m.length<2) return false; var p0=G.pos[c][m[0]]; return m.every(function(i){ return G.pos[c][i]===p0; }); }
function danger(c,g){ var d=0; G.seats.forEach(function(s){ if(s.c===c) return; G.pos[s.c].forEach(function(p){ var og=gidx(s.c,p); if(og<0) return; var dist=(g-og+52)%52; if(dist>=1&&dist<=6&&p+dist<=50) d++; }); }); return d; }
function botPick(c,v,m){ var best=m[0], bs=-1e9;
  m.forEach(function(i){ var p=G.pos[c][i], np=p<0?0:p+v, sc=np*.6, g=gidx(c,np);
    if(np===56) sc+=120; if(p<0) sc+=70; if(np>50&&p<=50) sc+=40;
    if(g>=0){ if(SAFE[g]) sc+=25; else { var cap=0; G.seats.forEach(function(s){ if(s.c!==c) G.pos[s.c].forEach(function(q){ if(gidx(s.c,q)===g) cap++; }); }); if(cap) sc+=90; sc-=danger(c,g)*45; } }
    var og=gidx(c,p); if(og>=0&&!SAFE[og]&&danger(c,og)) sc+=35;
    sc+=Math.random()*4; if(sc>bs){ bs=sc; best=i; } }); return best; }

/* ---------------- 🎲 dice: board par ludhak kar NAYI jagah ---------------- */
var lastSpot=null;
function spot(){ var x,y,k=0; do{ x=.16+Math.random()*.68; y=.16+Math.random()*.68; k++; }while(k<30&&lastSpot&&Math.hypot(x-lastSpot[0],y-lastSpot[1])<.33); lastSpot=[x,y]; return [x,y]; }
function rollAnim(v,done){ var d=G.dice, c=cur().c, br=btnRect(c), fx=(br.x+br.h*.5-G.ox)/G.S, fy=(br.y+br.h*.5-G.oy)/G.S, to=spot(), t0=performance.now(), T=820; G.lv=G.lv||{}; G.lv[c]=v;
  d.show=true; d.fx=fx; d.fy=fy; d.tx=to[0]; d.ty=to[1]; d.anim=true; d.final=v; snd("dice",.9); G.busy=true;
  (function step(){ if(!G||G.dice!==d) return; var k=Math.min(1,(performance.now()-t0)/T), e=1-Math.pow(1-k,3);
    d.x=fx+(to[0]-fx)*e; d.y=fy+(to[1]-fy)*e; d.h=Math.abs(Math.sin(k*Math.PI*2.5))*(1-k)*.09; d.a=(1-e)*9.5; d.s=1+.35*(1-k); d.tr=(d.tr||[]).concat([[d.x,d.y-d.h,d.a]]).slice(-6);
    if(k<1){ if(((performance.now()/75)|0)!==d._f){ d._f=(performance.now()/75)|0; d.v=1+((Math.random()*6)|0); } requestAnimationFrame(step); }
    else { d.v=v; d.a=0; d.h=0; d.s=1; d.anim=false; d.tr=[]; d.t=performance.now(); burst(d.x*15,d.y*15,"#ffffff",8); try{ A.haptic&&A.haptic("light"); }catch(e){} done(); } })(); }
var PT=[]; function burst(bx,by,col,n){ for(var i=0;i<n;i++){ var a=i/n*6.283+Math.random()*.4, sp=1.2+Math.random()*1.6; PT.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,c:col,t:performance.now()}); } }

/* ---------------- ▶ chaal chalo (khaana-khaana, awaaz ke saath) ---------------- */
function doMove(c,i,v,done){ var p=G.pos[c][i]; G.busy=true; G.anim={c:c,i:i};
  function fin(){ G.anim=null; var np=G.pos[c][i], g=gidx(c,np), extra=false, hit=0;
    if(g>=0&&!SAFE[g]){ G.seats.forEach(function(s){ if(s.c===c) return; G.pos[s.c].forEach(function(q,j){ if(gidx(s.c,q)===g){ G.pos[s.c][j]=-1; hit++; pop(L("Maar diya! 💥","Captured! 💥"),np,c); var cq=cell(c,np,0); burst(cq[0],cq[1],COLS[s.c].c,16); } }); }); }
    if(hit){ snd("hit",1); extra=true; shake(); try{ A.haptic&&A.haptic("heavy"); }catch(e){} }
    if(np===56){ extra=true; pop(L("Ghar pahunch gayi! 🏠","Home! 🏠"),np,c); A.sfx("coin"); try{ var hq=cell(c,np,0); ["#ef4444","#22c55e","#facc15","#3b82f6","#ffffff"].forEach(function(cc){ burst(hq[0],hq[1],cc,8); }); shake(); }catch(e){} /* v104: ghar pahunchne par rangeen phuljhadi */ }
    if(G.pos[c].every(function(q){ return q>=56; })){ G.done=true; G.win=c; G.busy=false; persist(); setTimeout(end,700); done&&done(); return; }
    G.busy=false; if(v===6||extra){ G.rolled=false; if(v===6&&!extra) G.six++; hud(); toastS(extra&&v!==6?L("Ek aur baari! 🎉","One more turn! 🎉"):L("6 aaya — ek aur baari! 🎲","Rolled a 6 — roll again! 🎲")); maybeBot(); persist(); }
    else nextTurn(); done&&done(); }
  if(p<0){ G.pos[c][i]=0; snd("step"); setTimeout(fin,260); return; }
  var n=0; (function st(){ G.pos[c][i]++; n++; G.hop=performance.now(); snd("step",1); if(n<v) setTimeout(st,150); else setTimeout(fin,180); })(); }

/* ---------------- 🎮 baari ka kaam ---------------- */
function rollFor(v){ /* sab mode me ek hi raasta (online me sab phone yahi chalate hain) */
  G.v=v; G.rolled=true; if(v===6&&G.six>=2){ rollAnim(v,function(){ toastS(L("3 baar 6 — baari gayi 😅","Three 6s — turn lost 😅")); setTimeout(function(){ if(G){ G.busy=false; nextTurn(); } },800); }); return; }
  rollAnim(v,function(){ G.busy=false; var c=cur().c, m=legal(c,v); hud();
    if(!m.length){ G.busy=true; toastS(G.pos[c].every(function(p){ return p<0; })?L("Bahar nikalne ke liye 6 chahiye","You need a 6 to come out"):L("Koi chaal nahi — agli baari","No move — next turn")); setTimeout(function(){ if(G){ G.busy=false; nextTurn(); } },900); return; }
    var s=cur(); if(s.kind==="bot"){ setTimeout(function(){ if(G) move(botPick(c,v,m)); },550); return; }
    if(s.kind==="remote") return;
    /* v76: sirf ek chaal ho (ya sab goti ek hi jagah) to khud chal do — design doc "auto move" */
    var same=m.every(function(i){ return G.pos[c][i]===G.pos[c][m[0]]; });
    if(same){ setTimeout(function(){ if(G&&G.rolled&&!G.busy&&cur()===s) move(m[0]); },420); }
    if(v===6){ var dq=G.dice; burst(dq.x*15,dq.y*15,"#ffd23f",22); burst(dq.x*15,dq.y*15,COLS[c].c,14); }
    if(m.length===1||samePlace(m,c)) setTimeout(function(){ if(G&&G.rolled&&!G.busy) move(m[0],true); },420); }); }
function roll(){ if(!G||G.done) return; var s=cur();
  if(s.kind==="remote"){ toastS(L("Abhi "+s.name+" ki baari hai ⏳","It's "+s.name+"'s turn ⏳")); return; }
  if(s.kind==="bot"){ toastS(L("Computer ki baari — ruko","Computer's turn — wait")); return; }
  if(G.busy) return; if(G.rolled){ toastS(L("Pehle chamakti goti chalao 👆","Move a glowing piece first 👆")); return; }
  warm(); var v=G.f6&&G.mode!=="online"?6:1+((Math.random()*6)|0); G.f6=false; if(G.mode==="online") NET.send({t:"roll",v:v}); rollFor(v); }
function move(i,auto){ var c=cur().c; if(!can(c,i,G.v)) return; if(G.mode==="online"&&cur().kind==="me") NET.send({t:"move",i:i}); G.rolled=false; doMove(c,i,G.v); }
function maybeBot(){ if(!G||G.done) return; var s=cur(); if(s.kind==="bot") setTimeout(function(){ if(G&&!G.done&&cur()===s&&!G.busy&&!G.rolled) rollFor(1+((Math.random()*6)|0)); },650); }
function tap(px,py){ if(!G||G.done) return; var u=G.u, bx=(px-G.ox)/u, by=(py-G.oy)/u, d=G.dice;
  for(var q=0;q<G.seats.length;q++){ var se=G.seats[q], r=btnRect(se.c); if(px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h){
      if(se!==cur()){ toastS(L("Ye "+se.name+" ka dice hai — abhi "+cur().name+" ki baari","That's "+se.name+"'s dice — it's "+cur().name+"'s turn")); return; }
      roll(); return; } }
  if(d.show&&Math.hypot(px-(G.ox+d.x*G.S),py-(G.oy+d.y*G.S))<u*1.1&&!G.rolled){ roll(); return; }
  var s=cur(), hitP=null, best=1e9;
  G.seats.forEach(function(se){ G.pos[se.c].forEach(function(p,i){ var q=cell(se.c,p,i), dd=Math.hypot(q[0]-bx,q[1]-by); if(dd<.75&&dd<best){ best=dd; hitP={c:se.c,i:i}; } }); });
  if(!hitP){ if(!G.rolled&&(s.kind==="me"||s.kind==="local")) toastS(L("Apne kone wala 🎲 button dabao","Tap the 🎲 button in your corner")); return; }
  if(s.kind!=="me"&&s.kind!=="local"){ toastS(L("Abhi "+s.name+" ki baari hai ⏳","It's "+s.name+"'s turn ⏳")); return; }
  if(hitP.c!==s.c){ toastS(L("Ye "+cn(hitP.c)+" goti hai — apni "+cn(s.c)+" goti chuno","That's "+cn(hitP.c)+" — pick your "+cn(s.c)+" piece")); return; }
  if(!G.rolled){ toastS(L("Pehle dice ghumao 🎲","Roll the dice first 🎲")); return; }
  if(G.busy) return;
  var p=G.pos[s.c][hitP.i];
  if(!can(s.c,hitP.i,G.v)){ toastS(p<0?L("Ghar se bahar aane ke liye 6 chahiye","You need a 6 to leave home"):p>=56?L("Ye goti pahunch chuki hai ✅","This piece is already home ✅"):L("Ghar tak exact "+(56-p)+" chahiye","You need exactly "+(56-p)+" to reach home")); return; }
  move(hitP.i); }

/* ---------------- 🌐 online (5 akshar ka code) ---------------- */
var NET={code:"",pid:"",seat:-1,n:0,tm:0,on:false,
  post:function(u,b){ return fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b||{})}).then(function(r){ return r.json(); }); },
  send:function(d){ if(!NET.code) return; NET.post("/api/room/send",{code:NET.code,pid:NET.pid,d:d}).catch(function(){ setTimeout(function(){ NET.send(d); },1500); }); },
  start:function(onEv){ NET.onEv=onEv; if(NET.on) return; NET.on=true; clearTimeout(NET.tm); NET.tick(); },
  stopPoll:function(){ NET.on=false; clearTimeout(NET.tm); },
  tick:function(){ if(!NET.on||!NET.code) return; NET.post("/api/room/poll",{code:NET.code,pid:NET.pid,since:NET.n}).then(function(r){
      if(!NET.on) return; if(r&&r.ok){ NET.room=r; var from=r.from|0; (r.ev||[]).forEach(function(e,k){ var ix=from+k; if(ix<NET.n) return; NET.n=ix+1; try{ NET.onEv&&NET.onEv(e,r); }catch(x){} }); if(!(r.ev||[]).length) NET.n=Math.max(NET.n,from); try{ NET.onEv&&NET.onEv(null,r); }catch(x){} }
      else if(r&&r.error==="nahi_mila"){ NET.on=false; A.toast("⚠️ "+L("Room khatam ho gaya","The room has ended")); return; }
      NET.tm=setTimeout(NET.tick,document.hidden?4000:1400); }).catch(function(){ NET.tm=setTimeout(NET.tick,3000); }); }};
function myName(){ var n=""; try{ n=(JSON.parse(localStorage.getItem("asb_session")||"{}")||{}).name||""; }catch(e){} return (n||L("Khiladi","Player")).slice(0,14); }
function shareLink(code){ return "https://asbrewards.online/tn/games?ludo="+code; }
function onlineSheet(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"🌐 "+L("Online dost ke saath","Play online with friends")));
    sh.appendChild(el("p","mut small",L("Room banao aur 5 akshar ka code dost ko bhejo. Dost 'Code se judo' me daale — dono ke phone par ek hi game.","Create a room and send the 5-letter code. Your friend enters it in 'Join with code' — same game on both phones.")));
    var r=el("div","ldrow"); [2,4].forEach(function(n){ r.appendChild(B("➕ "+L("Room banao","Create room")+" · "+n+" 👤","gold",function(){ close(); createRoom(n); })); }); sh.appendChild(r);
    var inp=document.createElement("input"); inp.className="ldcode"; inp.maxLength=5; inp.placeholder="ABCDE"; inp.autocapitalize="characters"; inp.addEventListener("input",function(){ inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,""); }); sh.appendChild(inp);
    var j=B("🔗 "+L("Code se judo","Join with code"),"vio",function(){ if(inp.value.length<5){ A.toast(L("Poore 5 akshar daalo","Enter all 5 letters")); return; } close(); joinRoom(inp.value); }); j.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(j);
    sh.appendChild(el("small","mut",L("⚠️ Dono ka net chalu rahe. Room 40 min tak koi chaal na ho to band.","⚠️ Keep the internet on. A room closes after 40 min without moves."))); }); }
function createRoom(n){ A.toast("⏳ "+L("Room ban raha hai…","Creating room…"));
  NET.post("/api/room/new",{game:"ludo",max:n,name:myName()}).then(function(r){ if(!r||!r.ok){ A.toast("⚠️ "+L("Abhi room nahi bana — thodi der baad","Couldn't create a room — try again soon")); return; }
    NET.code=r.code; NET.pid=r.pid; NET.seat=0; NET.n=0; try{ localStorage.setItem("asb_ld_room",JSON.stringify({c:r.code,p:r.pid})); }catch(e){} lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); }
function joinRoom(code){ var old={}; try{ old=JSON.parse(localStorage.getItem("asb_ld_room")||"{}")||{}; }catch(e){}
  NET.post("/api/room/join",{code:code,game:"ludo",name:myName(),pid:old.c===code?old.p:""}).then(function(r){
    if(!r||!r.ok){ A.toast("⚠️ "+(r&&r.error==="bhara"?L("Room bhar gaya / game shuru ho chuka","Room is full / already started"):r&&r.error==="busy"?L("Server thoda busy hai — 5 sec baad dobara dabao","Server is busy — try again in 5 sec"):L("Ye code nahi mila — dobara dekho","Code not found — check again"))); return; }
    NET.code=r.code; NET.pid=r.pid; NET.seat=r.seat; NET.n=0; try{ localStorage.setItem("asb_ld_room",JSON.stringify({c:r.code,p:r.pid})); }catch(e){} lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); }
function lobby(){ var b=screen(); b.appendChild(A.head("🌐 Ludo Online",function(){ NET.stopPoll(); menu(); },null,["ld_icon","🎲"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var bx=el("div","ldlob"); sc.appendChild(bx);
  bx.appendChild(el("small",null,L("Room ka code","Room code"))); bx.appendChild(el("b","ldbig",NET.code));
  var sr=el("div","ldrow"); sr.appendChild(B("📋 "+L("Copy","Copy"),"",function(){ try{ navigator.clipboard.writeText(NET.code); A.toast("✅ "+L("Code copy ho gaya","Code copied")); }catch(e){} }));
  sr.appendChild(B("📤 "+L("Dost ko bhejo","Send to friend"),"gold",function(){ var txt="🎲 "+L("Mere saath Ludo khelo! Code: ","Play Ludo with me! Code: ")+NET.code+" 👉 "+shareLink(NET.code);
    if(navigator.share) navigator.share({text:txt}).catch(function(){}); else { try{ navigator.clipboard.writeText(txt); A.toast("✅ "+L("Link copy ho gaya","Link copied")); }catch(e){} } })); bx.appendChild(sr);
  var list=el("div","ldseats"); bx.appendChild(list); var st=el("p","mut small",""); bx.appendChild(st);
  var go=null; if(NET.seat===0){ go=B("▶ "+L("Game shuru karo","Start game"),"gold",function(){ var r=NET.room||{}; if(!r.seats||r.seats.length<2){ A.toast(L("Kam se kam 1 dost judna chahiye","At least 1 friend must join")); return; } NET.send({t:"start",n:r.seats.length,names:r.seats.map(function(x){ return x.n; })}); }); go.style.cssText+="width:100%;margin-top:10px"; bx.appendChild(go); }
  NET.start(function(e,r){ if(!e){ list.textContent=""; (r.seats||[]).forEach(function(x,i){ var c=colorsFor(Math.max(2,r.max===2?2:Math.max(2,(r.seats||[]).length)))[i]; var row=el("div","ldseat"); row.style.setProperty("--c",COLS[c==null?i:c].c); row.appendChild(el("i")); row.appendChild(el("b",null,x.n+(i===NET.seat?" ("+L("aap","you")+")":""))); list.appendChild(row); });
      st.textContent=NET.seat===0?L((r.seats||[]).length+"/"+r.max+" jude · dost ke judte hi shuru karo","{n}/{m} joined · start when your friend joins").replace("{n}",(r.seats||[]).length).replace("{m}",r.max):L("Host game shuru karega… ⏳","Waiting for the host to start… ⏳"); return; }
    if(e.d&&e.d.t==="start"){ var n=e.d.n|0, cs=colorsFor(n), names=e.d.names||[]; var dflt=L("Khiladi","Player"), seats=cs.map(function(c,i){ var nm=names[i]&&names[i]!==dflt&&names.indexOf(names[i])===i?names[i]:cn(c); return {c:c,kind:i===NET.seat?"me":"remote",name:(i===NET.seat?L("Aap","You"):nm).slice(0,14)}; });
      G0("online",seats); } else if(G&&G.mode==="online") G.q.push(e); }); }

/* ---------------- 🖌 board ---------------- */
var BCV=null, BSZ=0;
function rr(x,a,b,w,h,r){ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); }
function star(x,cx,cy,r,col){ x.beginPath(); for(var k=0;k<10;k++){ var rr_=k%2?r*.45:r, a=-Math.PI/2+k*Math.PI/5; x.lineTo(cx+Math.cos(a)*rr_,cy+Math.sin(a)*rr_); } x.closePath(); x.fillStyle=col; x.fill(); }
function boardCv(S,dpr){ if(BCV&&BSZ===S*dpr) return BCV; var cv=document.createElement("canvas"); cv.width=cv.height=Math.round(S*dpr); var x=cv.getContext("2d"); x.scale(dpr,dpr); var u=S/15;
  x.fillStyle="#fffdf6"; rr(x,0,0,S,S,u*.5); x.fill();
  for(var c=0;c<4;c++){ var o=YO[c], C=COLS[c], gx=o[0]*u, gy=o[1]*u, gr=x.createLinearGradient(gx,gy,gx+6*u,gy+6*u); gr.addColorStop(0,C.c); gr.addColorStop(1,C.d);
    var yb=YARD[C.k]; if(BIMG.complete&&BIMG.naturalWidth&&yb){ var kx=BIMG.naturalWidth/725, ky=BIMG.naturalHeight/740; x.drawImage(BIMG,yb[0]*kx,yb[1]*ky,yb[2]*kx,yb[3]*ky,gx+u*.06,gy+u*.06,6*u-u*.12,6*u-u*.12); continue; }
    x.fillStyle=gr; rr(x,gx+u*.08,gy+u*.08,6*u-u*.16,6*u-u*.16,u*.45); x.fill();
    x.fillStyle="#fffdf6"; rr(x,gx+u,gy+u,4*u,4*u,u*.5); x.fill();
    for(var k=0;k<4;k++){ var px=gx+(2+(k%2)*2)*u, py=gy+(2+(k>>1)*2)*u; x.beginPath(); x.arc(px,py,u*.62,0,7); x.fillStyle=C.l; x.fill(); x.lineWidth=u*.12; x.strokeStyle=C.c; x.stroke(); } }
  function cellF(cx,cy,f){ var a=cx*u+u*.05, b=cy*u+u*.05, w=u*.9; x.fillStyle="rgba(60,40,20,.18)"; x.fillRect(cx*u,cy*u,u,u);
    var g=x.createLinearGradient(a,b,a,b+w); if(f==="#ffffff"){ g.addColorStop(0,"#ffffff"); g.addColorStop(1,"#efe6d2"); } else { g.addColorStop(0,f); g.addColorStop(1,"rgba(0,0,0,.25)"); }
    x.fillStyle=f; rr(x,a,b,w,w,u*.18); x.fill(); x.fillStyle=g; x.globalAlpha=f==="#ffffff"?1:.55; rr(x,a,b,w,w,u*.18); x.fill(); x.globalAlpha=1;
    x.fillStyle="rgba(255,255,255,.35)"; rr(x,a+u*.08,b+u*.06,w-u*.16,u*.14,u*.07); x.fill(); }
  PATH.forEach(function(p,i){ var f="#ffffff"; for(var c=0;c<4;c++) if(START[c]===i) f=COLS[c].c; cellF(p[0],p[1],f); if(SAFE[i]&&START.indexOf(i)<0) star(x,(p[0]+.5)*u,(p[1]+.5)*u,u*.36,"rgba(120,100,60,.55)"); if(START.indexOf(i)>=0) star(x,(p[0]+.5)*u,(p[1]+.5)*u,u*.36,"rgba(255,255,255,.9)"); });
  HOMEC.forEach(function(h,c){ h.forEach(function(p){ cellF(p[0],p[1],COLS[c].c); }); });
  var m=7.5*u, tri=[[6,6,6,9,0],[6,6,9,6,1],[9,6,9,9,2],[6,9,9,9,3]];
  tri.forEach(function(q){ x.beginPath(); x.moveTo(q[0]*u,q[1]*u); x.lineTo(q[2]*u,q[3]*u); x.lineTo(m,m); x.closePath(); var g=x.createRadialGradient(m,m,u*.2,m,m,u*2.2); g.addColorStop(0,COLS[q[4]].l); g.addColorStop(1,COLS[q[4]].c); x.fillStyle=g; x.fill(); x.strokeStyle="rgba(255,255,255,.7)"; x.lineWidth=u*.05; x.stroke(); });
  star(x,m,m,u*.55,"#fff"); x.strokeStyle="rgba(80,50,20,.55)"; x.lineWidth=u*.08; rr(x,u*.04,u*.04,S-u*.08,S-u*.08,u*.5); x.stroke();
  BCV=cv; BSZ=S*dpr; return cv; }
function dieDraw(x,cx,cy,s,v,a){ x.save(); x.translate(cx,cy); x.rotate(a); var h=s/2;
  var dm=DIMG[v]; if(dm&&dm.complete&&dm.naturalWidth){ x.shadowColor="rgba(0,0,0,.35)"; x.shadowBlur=s*.2; x.shadowOffsetY=s*.1; var dw=s*1.12, dh=dw*dm.naturalHeight/dm.naturalWidth; x.drawImage(dm,-dw/2,-dh/2,dw,dh); x.restore(); return; }   /* Asad ka 3D dice */
  var g=x.createLinearGradient(-h,-h,h,h); g.addColorStop(0,"#ffffff"); g.addColorStop(1,"#dcdde6"); x.fillStyle=g; x.shadowColor="rgba(0,0,0,.35)"; x.shadowBlur=s*.25; x.shadowOffsetY=s*.12; rr(x,-h,-h,s,s,s*.2); x.fill(); x.shadowColor="transparent";
  x.strokeStyle="rgba(120,120,140,.6)"; x.lineWidth=s*.035; x.stroke();
  var P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
  (P[v]||P[1]).forEach(function(q){ x.beginPath(); x.arc(q[0]*s*.27,q[1]*s*.27,s*(v===1?.13:.095),0,7); var pg=x.createRadialGradient(q[0]*s*.27-s*.02,q[1]*s*.27-s*.02,0,q[0]*s*.27,q[1]*s*.27,s*.1); pg.addColorStop(0,"#ff4d4d"); pg.addColorStop(1,"#8b0000"); x.fillStyle=pg; x.fill(); });
  x.restore(); }
var FX=[];
function pop(txt,p,c){ var q=cell(c,p,0); FX.push({txt:txt,x:q[0],y:q[1],t:performance.now(),c:COLS[c].c}); }
function shake(){ if(G) G.sh=performance.now(); }
function draw(){ if(!G||!G.cv) return; var x=G.cx, W=G.W, H=G.H, dpr=G.dpr, now=performance.now();
  x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,W,H); var sx=0, sy=0; if(G.sh&&now-G.sh<350){ var k=1-(now-G.sh)/350; sx=(Math.random()-.5)*10*k; sy=(Math.random()-.5)*10*k; }
  x.save(); x.translate(sx,sy); var S=G.S, u=G.u, ox=G.ox, oy=G.oy;
  x.shadowColor="rgba(0,0,0,.5)"; x.shadowBlur=28; x.shadowOffsetY=12; var fg=x.createLinearGradient(ox,oy,ox+S,oy+S); fg.addColorStop(0,"#4fa3ff"); fg.addColorStop(.5,"#1565d8"); fg.addColorStop(1,"#0b3a8f"); x.fillStyle=fg; rr(x,ox-10,oy-10,S+20,S+20,u*.7); x.fill(); x.shadowColor="transparent";
  x.strokeStyle="rgba(255,255,255,.75)"; x.lineWidth=2.5; rr(x,ox-5,oy-5,S+10,S+10,u*.55); x.stroke();
  x.drawImage(boardCv(S,dpr),ox,oy,S,S);
  var s=cur(), tc=s.c, o=YO[tc], pul=.5+.5*Math.sin(now/260);
  x.strokeStyle="rgba(255,255,255,"+(.45+.45*pul)+")"; x.lineWidth=u*.16; rr(x,ox+o[0]*u+u*.1,oy+o[1]*u+u*.1,6*u-u*.2,6*u-u*.2,u*.45); x.stroke();
  var mv=(G.rolled&&!G.busy&&(s.kind==="me"||s.kind==="local"))?legal(tc,G.v):[];
  var occ={}; G.seats.forEach(function(se){ G.pos[se.c].forEach(function(p,i){ var q=cell(se.c,p,i), k=Math.round(q[0]*4)+","+Math.round(q[1]*4); (occ[k]=occ[k]||[]).push([se.c,i,q,p]); }); });
  var list=[]; Object.keys(occ).forEach(function(k){ var a=occ[k]; a.forEach(function(e,j){ var n=a.length, off=n>1?(j-(n-1)/2)*u*.32:0; list.push({c:e[0],i:e[1],x:ox+e[2][0]*u+off,y:oy+e[2][1]*u,sc:n>1?.78:1,p:e[3]}); }); });
  list.sort(function(a,b){ return a.y-b.y; });
  list.forEach(function(q){ var isM=q.c===tc&&mv.indexOf(q.i)>=0, im=IMG[COLS[q.c].k], hgt=u*1.28*q.sc, wd=hgt*.78, lift=(G.anim&&G.anim.c===q.c&&G.anim.i===q.i)?u*(.12+.42*Math.sin(Math.min(1,(now-(G.hop||0))/150)*Math.PI)):0;
    x.beginPath(); x.ellipse(q.x,q.y+u*.22,u*.36*q.sc,u*.14*q.sc,0,0,7); x.fillStyle="rgba(0,0,0,.28)"; x.fill();
    if(isM){ x.beginPath(); x.arc(q.x,q.y+u*.12,u*(.48+.1*pul),0,7); x.strokeStyle="rgba(255,235,59,"+(.6+.4*pul)+")"; x.lineWidth=u*.12; x.stroke(); }
    var by=q.y+u*.28-lift-(isM?u*.1*pul:0);
    if(im&&im.complete&&im.naturalWidth){ wd=hgt*im.naturalWidth/im.naturalHeight; x.drawImage(im,q.x-wd/2,by-hgt,wd,hgt); } else { x.beginPath(); x.arc(q.x,by-u*.5,u*.36,0,7); x.fillStyle=COLS[q.c].c; x.fill(); } });
  var d=G.dice; if(d.show){ var dx=ox+d.x*S, dy=oy+d.y*S, ds=u*1.5*d.s, ag=d.anim?1:Math.max(.86,1-(now-d.t)/2500);
    (d.tr||[]).forEach(function(q,i,arr){ x.globalAlpha=.12*(i+1)/arr.length; dieDraw(x,ox+q[0]*S,oy+q[1]*S,ds*.9,d.v,q[2]); }); x.globalAlpha=1;
    x.globalAlpha=ag; x.beginPath(); x.ellipse(dx,dy+ds*.55,ds*.45,ds*.14,0,0,7); x.fillStyle="rgba(0,0,0,.25)"; x.fill();
    dieDraw(x,dx,dy-d.h*S,ds,d.v,d.a); x.globalAlpha=1;
    if(!d.anim&&!G.rolled&&(s.kind==="me"||s.kind==="local")&&!G.done){ x.beginPath(); x.arc(dx,dy,ds*(.82+.08*pul),0,7); x.strokeStyle=COLS[tc].c; x.lineWidth=u*.12; x.stroke(); } }
  G.seats.forEach(function(se,i){ var r=btnRect(se.c), C=COLS[se.c], on=i===G.turn&&!G.done, can=on&&!G.rolled&&!G.busy&&(se.kind==="me"||se.kind==="local");
    x.save(); if(can){ x.shadowColor=C.c; x.shadowBlur=18+10*pul; }
    var g=x.createLinearGradient(r.x,r.y,r.x,r.y+r.h); g.addColorStop(0,on?C.c:"rgba(255,255,255,.14)"); g.addColorStop(1,on?C.d:"rgba(255,255,255,.06)");
    x.fillStyle=g; rr(x,r.x,r.y+(can?-2*pul:0),r.w,r.h,r.h*.32); x.fill(); x.shadowColor="transparent"; x.lineWidth=2; x.strokeStyle=on?"rgba(255,255,255,.85)":C.c; x.stroke();
    var ds=r.h*.68, dy=r.y+r.h/2+(can?-2*pul:0); dieDraw(x,r.x+r.h*.5,dy,ds,(G.lv&&G.lv[se.c])||(on&&can?6:1),can?Math.sin(now/180)*.18:0);
    x.fillStyle="#fff"; x.textAlign="left"; x.font="800 "+Math.round(r.h*.27)+"px system-ui,sans-serif"; var tx=r.x+r.h*.98, mw=r.w-r.h-6;
    x.fillText(String(se.name).slice(0,12),tx,r.y+r.h*.42,mw); x.font="700 "+Math.round(r.h*.22)+"px system-ui,sans-serif"; x.globalAlpha=.92;
    x.fillText(can?L("🎲 Dabao!","🎲 Tap!"):on?(se.kind==="bot"?"🤖 …":se.kind==="remote"?"⏳ …":G.rolled?L("👆 Goti chuno","👆 Pick"):"…"):"🏠 "+G.pos[se.c].filter(function(p){ return p>=56; }).length+"/4",tx,r.y+r.h*.76,mw); x.globalAlpha=1; x.restore(); });
  PT=PT.filter(function(p){ var k=(now-p.t)/600; if(k>=1) return false; x.globalAlpha=1-k; x.beginPath(); x.arc(ox+(p.x+p.vx*k)*u,oy+(p.y+p.vy*k)*u,u*.12*(1-k*.5),0,7); x.fillStyle=p.c; x.fill(); x.globalAlpha=1; return true; });
  FX=FX.filter(function(f){ var k=(now-f.t)/1100; if(k>=1) return false; x.globalAlpha=1-k; x.font="900 "+Math.round(u*.62)+"px system-ui,sans-serif"; x.textAlign="center"; x.lineWidth=u*.14; x.strokeStyle="rgba(0,0,0,.65)";
    var tx=ox+f.x*u, ty=oy+f.y*u-u*.8-k*u*1.4; x.strokeText(f.txt,tx,ty); x.fillStyle="#fff"; x.fillText(f.txt,tx,ty); x.globalAlpha=1; return true; });
  x.restore(); }
function loop(){ if(!G||!G.live) return; draw(); if(G.mode==="online") pump(); G.raf=requestAnimationFrame(loop); }
function pump(){ if(G.busy||G.done||!G.q.length) return; var e=G.q[0], d=e.d||{}; if(e.s===NET.seat||!d.t){ G.q.shift(); return; }
  var s=cur(); if(G.seats[e.s]!==s) return;      /* uski baari aane tak ruko */
  if(d.t==="roll"){ if(G.rolled) return; G.q.shift(); rollFor(Math.max(1,Math.min(6,d.v|0))); }
  else if(d.t==="move"){ if(!G.rolled) return; G.q.shift(); var c=s.c; if(can(c,d.i|0,G.v)){ G.rolled=false; doMove(c,d.i|0,G.v); } }
  else G.q.shift(); }
function size(){ if(!G||!G.cv) return; var w=G.cv.parentNode, W=Math.max(260,w.clientWidth||340), H=Math.max(260,w.clientHeight||400); G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  G.W=W; G.H=H; G.cv.style.width=W+"px"; G.cv.style.height=H+"px"; G.cv.width=Math.round(W*G.dpr); G.cv.height=Math.round(H*G.dpr);
  G.bh=Math.max(54,Math.min(70,W*.16)); G.S=Math.floor(Math.min(W-16,H-2*G.bh-20)); G.u=G.S/15; G.ox=(W-G.S)/2; G.oy=(H-G.S)/2; }
/* 🎲 har khiladi ka apna dice button — uske ghar ke kone par (upar ya neeche) */
function btnRect(c){ var bw=Math.min(G.S*.48,190), bh=G.bh-8, top=(c===0||c===1), left=(c===0||c===3);
  return {x:left?G.ox:G.ox+G.S-bw,y:top?G.oy-bh-8:G.oy+G.S+8,w:bw,h:bh}; }
function seatOf(c){ for(var i=0;i<G.seats.length;i++) if(G.seats[i].c===c) return i; return -1; }

/* ---------------- 🧩 HUD ---------------- */
var TT=0; function toastS(m){ if(!G) return; G.msg=m; if(G.st) G.st.textContent=m; clearTimeout(TT); TT=setTimeout(function(){ if(G&&G.st){ G.msg=""; hud(); } },2600); }
function hud(){ if(!G||!G.top) return; G.top.textContent=""; G.seats.forEach(function(s,i){ var ch=el("div","ldp"+(i===G.turn?" on":"")); ch.style.setProperty("--c",COLS[s.c].c);
    var im=new Image(); im.src="/brand/ld_p_"+COLS[s.c].k+".webp?v=1"; im.alt=""; ch.appendChild(im); var tx=el("span"); tx.appendChild(el("b",null,s.name)); tx.appendChild(el("small",null,"🏠 "+G.pos[s.c].filter(function(p){ return p>=56; }).length+"/4")); ch.appendChild(tx); G.top.appendChild(ch); });
  var s=cur(), me=s.kind==="me"||s.kind==="local";
  if(G.rb){ G.rb.style.setProperty("--c",COLS[s.c].c); G.rb.disabled=!me||G.rolled||G.done; } var _rbt=me?(G.rolled?"👆 "+L("Goti chuno","Pick a piece"):"🎲 "+(G.mode==="local"?s.name+" — ":"")+L("Dice ghumao","Roll the dice")):(s.kind==="bot"?"🤖 "+L("Computer soch raha hai…","Computer is thinking…"):"⏳ "+s.name+L(" ki baari"," is playing"));
  if(G.st&&!G.msg) G.st.textContent=me&&G.rolled?L("Chamakti goti par tap karo","Tap a glowing piece"):me?L(s.name+" — apne kone wala 🎲 dabao","{n} — tap your 🎲 in your corner").replace("{n}",s.name):_rbt; }
function persist(){ if(!G||G.mode!=="bot") return; var s=load(); s.g=G.done?null:{seats:G.seats,pos:G.pos,turn:G.turn}; save(s); }

/* ---------------- 🏁 khatam ---------------- */
function end(){ if(!G||!G.wrap) return; var w=G.win, ws=G.seats.filter(function(s){ return s.c===w; })[0]||{}, st=load(); st.games++; var mine=ws.kind==="me", title, sub=L(ws.name+" ki saari gotiyan ghar pahunchi","All of "+ws.name+"'s pieces reached home");
  if(G.mode==="local") title="🎊 "+ws.name+L(" jeeta!"," wins!"); else if(mine){ st.wins++; if(G.mode==="online") st.ow++; title="🏆 "+L("Aap jeet gaye!","You win!"); A.confetti&&A.confetti(); A.sfx("win"); }
  else { title="💔 "+L(ws.name+" jeet gaya","{n} won").replace("{n}",ws.name); A.sfx("fail"); }
  st.g=null; save(st); if(G.mode==="online") NET.stopPoll();
  var m=G.mode, sts=G.seats; A.over(G.wrap,title,sub+" · 🏆 "+st.wins,null,[["▶ "+L("Phir khelo","Play again"),"gold",function(){ if(m==="online") menu(); else G0(m,sts.map(function(s){ return {c:s.c,kind:s.kind,name:s.name}; })); }],["🏠 "+L("Menu","Menu"),"",function(){ menu(); }]]); }

/* ---------------- ▶ khel shuru ---------------- */
function G0(mode,seats,resume){ var b=screen(); G=newGame(mode,seats); if(resume){ G.pos=resume.pos; G.turn=resume.turn|0; }
  var info=el("span","rminfo",mode==="online"?"🌐 "+NET.code:mode==="bot"?"🤖":"📱");
  b.appendChild(A.head("Ludo",function(){ if(mode==="online") NET.stopPoll(); menu(); },info,["ld_icon","🎲"]));
  G.top=el("div","ldtop"); b.appendChild(G.top);
  var wrap=el("div","rmcw ldcw"), cv=document.createElement("canvas"); cv.className="ldcv"; wrap.appendChild(cv); b.appendChild(wrap); G.wrap=wrap;
  G.st=el("div","ldst"); b.appendChild(G.st);
  /* v95: 🎯 Pakka 6 — agla dice 6 (dukaan stock, shuru me 3) · online me nahi, wahan sab barabar */
  if(A.sh93&&mode!=="online"){ var p6=A.sh93.pbtn("ludo","six","🎯",L("Pakka 6","Sure 6"),3,function(){ var s=cur(); return (G.done||s.kind!=="me")?L("Apni baari par dabao","Tap on your turn"):(G.rolled||G.busy)?L("Dice phenkne se pehle dabao","Tap before you roll"):G.f6?L("Pehle se laga hai — dice ghumao 🎲","Already on — roll the dice 🎲"):""; },function(){ G.f6=true; toastS("🎯 "+L("Agla dice 6 aayega — dice ghumao!","Your next roll is a 6 — roll!")); });
    p6.style.cssText="display:block;margin:6px auto 0;padding:8px 16px;border-radius:14px"; b.appendChild(p6); }
  G.rb=null;
  G.cv=cv; G.cx=cv.getContext("2d"); G.live=true; size(); hud(); warm();
  cv.addEventListener("pointerdown",function(e){ var r=cv.getBoundingClientRect(); tap(e.clientX-r.left,e.clientY-r.top); });
  window.addEventListener("resize",size); A.G={stop:stop};
  if(mode==="online"&&A.rchat){ G.chat=A.rchat(NET.send,NET.seat,function(si){ return G&&G.seats[si]&&G.seats[si].name; }); b.appendChild(G.chat.btn); }
  loop(); if(mode==="online") NET.start(function(e){ if(e&&G&&G.mode==="online"&&!(e.d&&e.d.t==="start")){ if(G.chat&&G.chat.on(e)) return; G.q.push(e); } });
  maybeBot(); persist();
  if(!resume) toastS(L(seats[0].name+" se shuru — dice ghumao 🎲","{n} starts — roll the dice 🎲").replace("{n}",seats[0].name)); }
function stop(){ if(!G) return; G.live=false; cancelAnimationFrame(G.raf); window.removeEventListener("resize",size); if(A.G&&A.G.stop===stop) A.G=null; G=null; }

/* ---------------- 📋 menu ---------------- */
function pickN(title,fn){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,title)); sh.appendChild(el("p","mut small",L("Kitne khiladi?","How many players?")));
  var r=el("div","ldrow"); [2,3,4].forEach(function(n){ r.appendChild(B(n+" 👤","gold",function(){ close(); fn(n); })); }); sh.appendChild(r); }); }
function menu(){ var b=screen(); NET.stopPoll(); var st=load();
  b.appendChild(A.head("Ludo",function(){ A.hub(); },el("span","rminfo","🏆 "+st.wins),["ld_icon","🎲"]));
  var sc=el("div","rmscroll"); b.appendChild(sc);
  var hero=el("div","ldhero"); hero.appendChild(A.img("/brand/ld_ban2.webp?v=1","","🎲")); sc.appendChild(hero);
  if(st.g&&st.g.pos){ var rs=B("↩ "+L("Chal raha game jaari rakho","Continue your game"),"vio",function(){ G0("bot",st.g.seats,st.g); }); rs.style.cssText+="width:100%;margin:6px 0"; sc.appendChild(rs); }
  function big(ic,t1,t2,fn,cls){ var c=el("button","ldbtn "+(cls||"")); c.type="button"; c.appendChild(el("span","ldbi",ic)); var tx=el("span"); tx.appendChild(el("b",null,t1)); tx.appendChild(el("small",null,t2)); c.appendChild(tx); c.appendChild(el("span","ldbg","›"));
    c.addEventListener("click",function(){ try{ A.haptic&&A.haptic(); }catch(e){} warm(); fn(); }); sc.appendChild(c); }
  big("🤖",L("Computer ke saath","Vs computer"),L("Aap + 1-3 computer","You + 1-3 computer players"),function(){ pickN("🤖 "+L("Computer ke saath","Vs computer"),function(n){ var cs=colorsFor(n); G0("bot",cs.map(function(c,i){ return {c:c,kind:i?"bot":"me",name:i?"🤖 "+cn(c):L("Aap","You")}; })); }); },"b1");
  big("📱",L("Ek phone par dost","Pass & play"),L("2-4 log, baari-baari phone do","2-4 people take turns on one phone"),function(){ pickN("📱 "+L("Ek phone par","One phone"),function(n){ var cs=colorsFor(n); G0("local",cs.map(function(c){ return {c:c,kind:"local",name:cn(c)}; })); }); },"b2");
  big("🌐",L("Online dost ke saath","Online with friends"),L("Code bhejo — alag phone, ek game","Send a code — different phones, one game"),onlineSheet,"b3");
  var how=el("div","ldhow"); how.appendChild(el("b",null,"📖 "+L("Kaise khelein","How to play")));
  var ol=el("ol"); [L("Har khiladi ka apna 🎲 button uske kone par hai — apni baari par wahi dabao, dice board par ludhak kar girega.","Each player has their own 🎲 button in their corner — tap it on your turn and the dice rolls onto the board."),
    L("6 aaye to goti ghar se bahar aati hai. 6 par ek aur baari.","A 6 brings a piece out and gives another turn."),
    L("Chamakti goti par tap karo — utne khaane chalegi.","Tap a glowing piece — it moves that many squares."),
    L("Dushman ki goti par utro to wo wapas ghar 💥 + aapki ek aur baari. ⭐ wale khaane safe hain.","Land on an opponent to send it home 💥 + extra turn. ⭐ squares are safe."),
    L("Saari 4 gotiyan beech wale ghar tak — jeet! Ghar ke liye exact number chahiye.","All 4 pieces to the centre wins! You need the exact number to get home.")].forEach(function(s_){ ol.appendChild(el("li",null,s_)); });
  how.appendChild(ol); sc.appendChild(how);
  sc.appendChild(el("p","rmfoot",L("📱 Computer wala game isi phone me save hota hai. Online me sirf chaal server se dost tak jaati hai.","📱 Computer games are saved on this phone. Online, only moves pass through the server."))); }

/* ---------------- 🎨 style ---------------- */
(function(){ var s=document.createElement("style"); s.textContent=
".ldw .rmbody{display:flex;flex-direction:column;background:radial-gradient(120% 70% at 50% 0%,#3b1d8f 0%,#1a0b45 55%,#0b0624 100%)}"+
".ldhero img{width:100%;border-radius:18px;display:block;box-shadow:0 10px 30px rgba(0,0,0,.45);margin-bottom:10px}"+
".ldbtn{display:flex;align-items:center;gap:12px;width:100%;margin:8px 0;padding:14px;border-radius:18px;border:0;color:#fff;text-align:left;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.35)}"+
".ldbtn.b1{background:linear-gradient(135deg,#e53935,#ff7043)}.ldbtn.b2{background:linear-gradient(135deg,#2e9e44,#8bc34a)}.ldbtn.b3{background:linear-gradient(135deg,#1e7fe0,#7c4dff)}"+
".ldbtn:active{transform:translateY(3px);box-shadow:0 3px 0 rgba(0,0,0,.35)}.ldbi{font-size:2rem}.ldbtn span:nth-child(2){flex:1}.ldbtn b{display:block;font-size:1.05rem}.ldbtn small{opacity:.9;font-size:.78rem}.ldbg{font-size:1.6rem;opacity:.8}"+
".ldhow{margin:12px 0;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);text-align:left}.ldhow ol{margin:6px 0 0;padding-left:18px;font-size:.84rem;line-height:1.45}"+
".ldrow{display:flex;gap:8px;margin:8px 0}.ldrow>*{flex:1}.ldcode{width:100%;margin-top:10px;padding:12px;border-radius:14px;border:2px solid rgba(255,210,63,.6);background:rgba(0,0,0,.3);color:#fff;font:900 1.6rem/1 monospace;letter-spacing:.4em;text-align:center}"+
".ldtop{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:4px 0}.ldp{display:flex;align-items:center;gap:5px;padding:4px 9px 4px 5px;border-radius:99px;background:rgba(255,255,255,.08);border:2px solid transparent;font-size:.74rem;opacity:.7;transition:all .2s}"+
".ldp.on{opacity:1;border-color:var(--c);background:color-mix(in srgb,var(--c) 30%,transparent);box-shadow:0 0 14px var(--c);transform:scale(1.06)}.ldp img{width:20px;height:26px;object-fit:contain}.ldp b{display:block;line-height:1.1}.ldp small{opacity:.85}"+
".ldcw{flex:1;min-height:0;position:relative;display:flex;justify-content:center}.ldcv{touch-action:manipulation;display:block}"+
".ldst{min-height:1.3em;text-align:center;font-weight:800;font-size:.86rem;margin:4px 0;color:#ffe066}"+
".ldroll{width:100%;padding:15px;border:0;border-radius:18px;font:900 1.05rem system-ui,sans-serif;color:#fff;background:var(--c,#7c4dff);box-shadow:0 6px 0 rgba(0,0,0,.4),0 0 22px var(--c,#7c4dff);cursor:pointer;margin-bottom:4px}"+
".ldroll:disabled{opacity:.75;box-shadow:0 3px 0 rgba(0,0,0,.4)}.ldroll:not(:disabled){animation:ldpulse 1.2s ease-in-out infinite}@keyframes ldpulse{50%{transform:scale(1.03)}}"+
".ldlob{margin:10px 0;padding:18px;border-radius:20px;background:rgba(255,255,255,.07);text-align:center}.ldbig{display:block;font:900 2.6rem/1.1 monospace;letter-spacing:.3em;color:#ffe066;margin:6px 0 10px;text-shadow:0 0 18px rgba(255,210,63,.6)}"+
".ldseats{display:flex;flex-direction:column;gap:6px;margin:12px 0}.ldseat{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.25);text-align:left}.ldseat i{width:16px;height:16px;border-radius:50%;background:var(--c)}";
document.head.appendChild(s); })();

A.games.ludo={open:function(){ menu(); try{ var m=/[?&]ludo=([A-Z0-9]{5})/i.exec(location.search); if(m&&!A.games.ludo._j){ A.games.ludo._j=1; joinRoom(m[1].toUpperCase()); } }catch(e){} }};
})();
