/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ♟ Chess v41 — Asad ke HD mohre. 🤖 Computer (Aasan / Theek / Mushkil) · 📱 ek phone par dost · 🌐 online code (Ludo wala room).
   Poore niyam: castling, en passant, pyada aakhri ghar par Rani, shah, shah-maat, stalemate (barabari).
   Galat chaal par batata hai. Data phone me: localStorage "asb_cs" = {wins, games, g(chal raha computer game)} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.chess) return;
var X=A.gxb||{}, el=A.el, KEY="asb_cs";
function en(){ try{ return X.lang&&X.lang()==="en"; }catch(e){ return false; } }
function L(h,e){ return en()?e:h; }
function B(a,b,c){ return A.B(a,b,c); }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.wins=s.wins|0; s.games=s.games|0; return s; }
function save(s){ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} }
function body(){ return document.querySelector(".csw .rmbody"); }
function screen(){ var b=body(); if(!b){ A.screen("csw"); b=body(); } stop(); b.textContent=""; return b; }
var IMG={}; ["w","b"].forEach(function(c){ "kqrbnp".split("").forEach(function(p){ var im=new Image(); im.src="/brand/cs2_"+c+p+".webp?v=1"; IMG[c+p]=im;   /* v74: nayi mohre (Asad ki tasveer) */ }); });
var AC=null, BUF={};
function sOn(){ try{ return !X.sfxOn||X.sfxOn(); }catch(e){ return true; } }
function warm(){ try{ if(!AC){ var C=window.AudioContext||window.webkitAudioContext; if(C) AC=new C(); } }catch(e){} if(!AC||!window.fetch) return;
  ["ld_step","ld_hit","ld_hit2","ld_dice"].forEach(function(f){ if(BUF[f]) return; BUF[f]=1; fetch("/gsnd/"+f+".mp3?v=41").then(function(r){ return r.arrayBuffer(); }).then(function(b){ return new Promise(function(res,rej){ AC.decodeAudioData(b,res,rej); }); }).then(function(b){ BUF[f]=b; }).catch(function(){ BUF[f]=0; }); }); }
function snd(f,v){ if(!sOn()||!AC) return; var b=BUF[f]; if(!b||b===1) return; try{ if(AC.state==="suspended") AC.resume(); var s=AC.createBufferSource(), g=AC.createGain(); s.buffer=b; s.playbackRate.value=.92+Math.random()*.12; g.gain.value=v||.8; s.connect(g); g.connect(AC.destination); s.start(); }catch(e){} }

/* ---------------- ♟ niyam ---------------- */
var N=[-17,-15,-10,-6,6,10,15,17], KD=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]], ND=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
function init(){ var b=new Array(64).fill(null), back="rnbqkbnr"; for(var c=0;c<8;c++){ b[c]="b"+back[c]; b[8+c]="bp"; b[48+c]="wp"; b[56+c]="w"+back[c]; }
  return {b:b,t:"w",ck:{wK:1,wQ:1,bK:1,bQ:1},ep:-1,half:0,cap:{w:[],b:[]},last:null}; }
function rc(i){ return [i>>3,i&7]; } function ix(r,c){ return r*8+c; } function on(r,c){ return r>=0&&r<8&&c>=0&&c<8; }
function attacked(b,sq,by){ var r=sq>>3,c=sq&7,i,k,rr,cc,p;
  var pd=by==="w"?1:-1; [[pd,-1],[pd,1]].forEach(function(d){ rr=r+d[0]; cc=c+d[1]; if(on(rr,cc)&&b[ix(rr,cc)]===by+"p") p=1; }); if(p) return true;
  for(i=0;i<8;i++){ rr=r+ND[i][0]; cc=c+ND[i][1]; if(on(rr,cc)&&b[ix(rr,cc)]===by+"n") return true; rr=r+KD[i][0]; cc=c+KD[i][1]; if(on(rr,cc)&&b[ix(rr,cc)]===by+"k") return true; }
  for(i=0;i<8;i++){ var d=KD[i], diag=d[0]&&d[1]; rr=r+d[0]; cc=c+d[1];
    while(on(rr,cc)){ var q=b[ix(rr,cc)]; if(q){ if(q[0]===by&&(q[1]==="q"||(diag&&q[1]==="b")||(!diag&&q[1]==="r"))) return true; break; } rr+=d[0]; cc+=d[1]; } }
  return false; }
function kingSq(b,c){ for(var i=0;i<64;i++) if(b[i]===c+"k") return i; return -1; }
function inCheck(s,c){ return attacked(s.b,kingSq(s.b,c),c==="w"?"b":"w"); }
function pseudo(s,from){ var b=s.b,p=b[from]; if(!p) return []; var c=p[0],k=p[1],r=from>>3,cl=from&7,out=[],o=c==="w"?"b":"w",i,rr,cc;
  function add(to,f){ out.push({f:from,t:to,fl:f||""}); }
  if(k==="p"){ var d=c==="w"?-1:1, sr=c==="w"?6:1; rr=r+d;
    if(on(rr,cl)&&!b[ix(rr,cl)]){ add(ix(rr,cl)); if(r===sr&&!b[ix(rr+d,cl)]) add(ix(rr+d,cl),"2"); }
    [-1,1].forEach(function(dc){ cc=cl+dc; if(!on(rr,cc)) return; var t=ix(rr,cc); if(b[t]&&b[t][0]===o) add(t); else if(t===s.ep) add(t,"ep"); }); }
  else if(k==="n"||k==="k"){ var D=k==="n"?ND:KD; for(i=0;i<8;i++){ rr=r+D[i][0]; cc=cl+D[i][1]; if(on(rr,cc)&&(!b[ix(rr,cc)]||b[ix(rr,cc)][0]===o)) add(ix(rr,cc)); }
    if(k==="k"&&from===(c==="w"?60:4)&&!attacked(b,from,o)){ var base=c==="w"?56:0;
      if(s.ck[c+"K"]&&!b[base+5]&&!b[base+6]&&b[base+7]===c+"r"&&!attacked(b,base+5,o)&&!attacked(b,base+6,o)) add(base+6,"OO");
      if(s.ck[c+"Q"]&&!b[base+1]&&!b[base+2]&&!b[base+3]&&b[base]===c+"r"&&!attacked(b,base+3,o)&&!attacked(b,base+2,o)) add(base+2,"OOO"); } }
  else { var dirs=k==="r"?KD.filter(function(d){ return !(d[0]&&d[1]); }):k==="b"?KD.filter(function(d){ return d[0]&&d[1]; }):KD;
    dirs.forEach(function(d){ rr=r+d[0]; cc=cl+d[1]; while(on(rr,cc)){ var q=b[ix(rr,cc)]; if(q){ if(q[0]===o) add(ix(rr,cc)); break; } add(ix(rr,cc)); rr+=d[0]; cc+=d[1]; } }); }
  return out; }
function apply(s,m){ var b=s.b.slice(), p=b[m.f], c=p[0], cap=b[m.t], n={b:b,t:c==="w"?"b":"w",ck:{wK:s.ck.wK,wQ:s.ck.wQ,bK:s.ck.bK,bQ:s.ck.bQ},ep:-1,half:s.half+1,cap:s.cap,last:{f:m.f,t:m.t}};
  b[m.t]=p; b[m.f]=null;
  if(m.fl==="ep"){ var cs=m.t+(c==="w"?8:-8); cap=b[cs]; b[cs]=null; }
  if(m.fl==="2") n.ep=(m.f+m.t)/2;
  if(m.fl==="OO"){ b[m.t-1]=b[m.t+1]; b[m.t+1]=null; } if(m.fl==="OOO"){ b[m.t+1]=b[m.t-2]; b[m.t-2]=null; }
  if(p[1]==="p"&&(m.t<8||m.t>55)) b[m.t]=c+(m.pr||"q");
  if(p[1]==="k"){ n.ck[c+"K"]=0; n.ck[c+"Q"]=0; }
  [[56,"wQ"],[63,"wK"],[0,"bQ"],[7,"bK"]].forEach(function(z){ if(m.f===z[0]||m.t===z[0]) n.ck[z[1]]=0; });
  if(cap||p[1]==="p") n.half=0; n.capd=cap||null; return n; }
function legal(s,from){ var o=[]; for(var i=0;i<64;i++){ if(from!=null&&i!==from) continue; var p=s.b[i]; if(!p||p[0]!==s.t) continue;
    pseudo(s,i).forEach(function(m){ if(!inCheck(apply(s,m),s.t)) o.push(m); }); } return o; }
function status(s){ var m=legal(s); if(!m.length) return inCheck(s,s.t)?"mate":"stale";
  var pcs=s.b.filter(Boolean); if(pcs.length===2) return "draw"; if(pcs.length===3&&pcs.some(function(p){ return p[1]==="n"||p[1]==="b"; })) return "draw";
  if(s.half>=100) return "draw"; return ""; }

/* ---------------- 🤖 computer ---------------- */
var VAL={p:100,n:320,b:330,r:500,q:900,k:0};
var PST={p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
  n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
  b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
  k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};
function evalB(b){ var v=0; for(var i=0;i<64;i++){ var p=b[i]; if(!p) continue; var t=PST[p[1]], sq=p[0]==="w"?i:(7-(i>>3))*8+(i&7), x=VAL[p[1]]+(t?t[sq]:0); v+=p[0]==="w"?x:-x; } return v; }
function order(s,ms){ return ms.map(function(m){ var c=s.b[m.t]; m._o=c?VAL[c[1]]*10-VAL[s.b[m.f][1]]:0; if(m.fl==="ep") m._o=900; return m; }).sort(function(a,b){ return b._o-a._o; }); }
var NODES=0;
function search(s,d,al,be){ NODES++; var ms=legal(s); if(!ms.length) return inCheck(s,s.t)?(s.t==="w"?-99999-d:99999+d):0;
  if(d<=0||NODES>60000) return evalB(s.b);
  ms=order(s,ms); var w=s.t==="w";
  for(var i=0;i<ms.length;i++){ var v=search(apply(s,ms[i]),d-1,al,be); if(w){ if(v>al) al=v; } else { if(v<be) be=v; } if(al>=be) break; }
  return w?al:be; }
function best(s,lv){ var ms=order(s,legal(s)); if(!ms.length) return null; NODES=0; var d=lv===0?1:lv===1?2:3, w=s.t==="w", bm=ms[0], bv=w?-1e9:1e9;
  ms.forEach(function(m){ var v=search(apply(s,m),d-1,-1e9,1e9)+(Math.random()*(lv===0?60:lv===1?16:4)-(lv===0?30:lv===1?8:2)); if(w?v>bv:v<bv){ bv=v; bm=m; } }); return bm; }

/* ---------------- 🎮 khel ---------------- */
var G=null;
function me(){ return G.mode==="local"?G.s.t:G.my; }
function myTurn(){ return G.mode==="local"||G.s.t===G.my; }
function nameOf(c){ return G.names[c]; }
function cn(c){ return c==="w"?L("Safed","White"):L("Kala","Black"); }
function doMove(m,remote){ var s=G.s, p=s.b[m.f], from=m.f, to=m.t; G.anim={p:p,f:from,t:to,t0:performance.now()}; G.lm={f:from,t:to}; G.sel=-1; G.moves=[];
  if(G.mode==="online"&&!remote) NET.send({t:"mv",f:m.f,to:m.t,fl:m.fl,pr:m.pr||""});
  setTimeout(function(){ if(!G) return; var n=apply(s,m); var cap=n.capd; if(cap){ G.capFx={sq:to,t0:performance.now()}; G.cap[cap[0]].push(cap); snd(Math.random()<.5?"ld_hit":"ld_hit2",.75); G.sh=performance.now(); } else snd("ld_step",.9);
    if(m.fl==="OO"||m.fl==="OOO") toastS("🏰 "+L("Castling!","Castling!"));
    if(p[1]==="p"&&(to<8||to>55)) toastS("👑 "+L("Pyada Rani ban gaya!","Pawn promoted to Queen!"));
    G.s=n; G.anim=null; var st=status(n);
    if(st){ G.done=st; persist(); setTimeout(end,600); hud(); return; }
    if(inCheck(n,n.t)){ toastS("⚠️ "+L("Shah! "+nameOf(n.t)+" ka raja khatre me","Check! "+nameOf(n.t)+"'s king is in danger")); try{ A.haptic&&A.haptic("heavy"); }catch(e){} }
    hud(); persist(); bot(); },240); }
function bot(){ if(!G||G.done||G.mode!=="bot"||G.s.t===G.my) return; G.think=true; hud();
  setTimeout(function(){ if(!G||G.done||G.s.t===G.my||G.anim) { if(G) G.think=false; return; } var m=best(G.s,G.lv); G.think=false; if(m) doMove(m); },380); }
function tap(px,py){ if(!G||G.done||G.anim) return; var sz=G.sq, c=Math.floor((px-G.ox)/sz), r=Math.floor((py-G.oy)/sz); if(!on(r,c)) return;
  if(G.flip){ r=7-r; c=7-c; } var i=ix(r,c), p=G.s.b[i];
  if(!myTurn()){ toastS(G.mode==="bot"?L("Computer soch raha hai…","Computer is thinking…"):L(nameOf(G.s.t)+" ki baari hai ⏳","It's "+nameOf(G.s.t)+"'s turn ⏳")); return; }
  if(G.sel>=0){ var m=G.moves.filter(function(x){ return x.t===i; })[0]; if(m){ doMove(m); return; }
    if(p&&p[0]===G.s.t){ select(i); return; }
    var all=pseudo(G.s,G.sel).filter(function(x){ return x.t===i; })[0];
    toastS(all?L("Isse aapka raja khatre me aa jayega ❌","That would put your king in danger ❌"):L("Yahan nahi ja sakta — hare dot dekho 👀","Can't go there — follow the green dots 👀")); G.sel=-1; G.moves=[]; return; }
  if(!p) return; if(p[0]!==G.s.t){ toastS(L("Ye "+cn(p[0])+" mohra hai — aap "+cn(G.s.t)+" ho","That's a "+cn(p[0]).toLowerCase()+" piece — you're "+cn(G.s.t).toLowerCase())); return; }
  select(i); }
function select(i){ G.sel=i; G.moves=legal(G.s,i); if(!G.moves.length) toastS(inCheck(G.s,G.s.t)?L("Pehle raja ko shah se bachao!","Get your king out of check first!"):L("Ye mohra abhi chal nahi sakta","This piece can't move right now")); try{ A.haptic&&A.haptic("light"); }catch(e){} }

/* ---------------- 🌐 online (Ludo wala room) ---------------- */
var NET={code:"",pid:"",seat:-1,n:0,tm:0,on:false,
  post:function(u,b){ return fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b||{})}).then(function(r){ return r.json(); }); },
  send:function(d){ NET.post("/api/room/send",{code:NET.code,pid:NET.pid,d:d}).catch(function(){ setTimeout(function(){ NET.send(d); },1500); }); },
  start:function(fn){ NET.onEv=fn; if(NET.on) return; NET.on=true; NET.tick(); }, stopPoll:function(){ NET.on=false; clearTimeout(NET.tm); },
  tick:function(){ if(!NET.on) return; NET.post("/api/room/poll",{code:NET.code,pid:NET.pid,since:NET.n}).then(function(r){ if(!NET.on) return;
      if(r&&r.ok){ NET.room=r; var from=r.from|0; (r.ev||[]).forEach(function(e,k){ var x=from+k; if(x<NET.n) return; NET.n=x+1; try{ NET.onEv(e,r); }catch(z){} }); try{ NET.onEv(null,r); }catch(z){} }
      else if(r&&r.error==="nahi_mila"){ NET.on=false; A.toast("⚠️ "+L("Room khatam ho gaya","The room has ended")); return; }
      NET.tm=setTimeout(NET.tick,document.hidden?4000:1400); }).catch(function(){ NET.tm=setTimeout(NET.tick,3000); }); }};
function myName(){ var n=""; try{ n=(JSON.parse(localStorage.getItem("asb_session")||"{}")||{}).name||""; }catch(e){} return (n||L("Khiladi","Player")).slice(0,14); }
function onlineSheet(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"🌐 "+L("Online Chess","Online chess")));
  sh.appendChild(el("p","mut small",L("Room banao (aap Safed), code dost ko bhejo. Dost 'Code se judo' me daale (wo Kala).","Create a room (you're White) and send the code. Your friend joins with it (Black).")));
  var c=B("➕ "+L("Room banao","Create room"),"gold",function(){ close(); NET.post("/api/room/new",{game:"chess",max:2,name:myName()}).then(function(r){ if(!r||!r.ok){ A.toast("⚠️ "+L("Room nahi bana","Couldn't create a room")); return; } NET.code=r.code; NET.pid=r.pid; NET.seat=0; NET.n=0; NET.sent=0; lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); });
  c.style.width="100%"; sh.appendChild(c);
  var inp=document.createElement("input"); inp.className="ldcode"; inp.maxLength=5; inp.placeholder="ABCDE"; inp.addEventListener("input",function(){ inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,""); }); sh.appendChild(inp);
  var j=B("🔗 "+L("Code se judo","Join with code"),"vio",function(){ if(inp.value.length<5){ A.toast(L("Poore 5 akshar daalo","Enter all 5 letters")); return; } close(); joinRoom(inp.value); }); j.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(j); }); }
function joinRoom(code){ NET.post("/api/room/join",{code:code,game:"chess",name:myName()}).then(function(r){ if(!r||!r.ok){ A.toast("⚠️ "+(r&&r.error==="bhara"?L("Room bhar gaya","Room is full"):r&&r.error==="busy"?L("Server thoda busy hai — 5 sec baad dobara dabao","Server is busy — try again in 5 sec"):L("Ye code nahi mila — dobara dekho","Code not found — check again"))); return; }
    NET.code=r.code; NET.pid=r.pid; NET.seat=r.seat; NET.n=0; lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); }
function lobby(){ var b=screen(); b.appendChild(A.head("🌐 Chess",function(){ NET.stopPoll(); menu(); },null,["cs_icon","♟"]));
  var bx=el("div","ldlob"); b.appendChild(bx); bx.appendChild(el("small",null,L("Room ka code","Room code"))); bx.appendChild(el("b","ldbig",NET.code));
  var sr=el("div","ldrow"); sr.appendChild(B("📤 "+L("Dost ko bhejo","Send to friend"),"gold",function(){ var txt="♟ "+L("Mere saath Chess khelo! Code: ","Play chess with me! Code: ")+NET.code+" 👉 https://asbrewards.online/tn/games?chess="+NET.code;
    if(navigator.share) navigator.share({text:txt}).catch(function(){}); else { try{ navigator.clipboard.writeText(txt); A.toast("✅ "+L("Copy ho gaya","Copied")); }catch(e){} } })); bx.appendChild(sr);
  var st=el("p","mut small",L("Dost ke judne ka intezaar… ⏳","Waiting for your friend… ⏳")); bx.appendChild(st);
  NET.start(function(e,r){ if(!e){ if(NET.seat===0&&(r.seats||[]).length>=2&&!NET.sent){ NET.sent=1; NET.send({t:"start",names:r.seats.map(function(x){ return x.n; })}); } return; }
    if(e.d&&e.d.t==="start"){ var nm=e.d.names||[]; play("online",{my:NET.seat===0?"w":"b",names:{w:NET.seat===0?L("Aap","You"):(nm[0]||cn("w")),b:NET.seat===1?L("Aap","You"):(nm[1]||cn("b"))}}); }
    else if(G&&G.mode==="online"&&e.s!==NET.seat&&e.d&&e.d.t==="mv"){ G.q.push(e.d); } }); }

/* ---------------- 🖌 board ---------------- */
function rr_(x,a,b,w,h,r){ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); }
function draw(){ if(!G||!G.cv) return; var x=G.cx, now=performance.now(); x.setTransform(G.dpr,0,0,G.dpr,0,0); x.clearRect(0,0,G.W,G.H);
  var sz=G.sq, ox=G.ox, oy=G.oy, S=sz*8, shk=G.sh&&now-G.sh<260?(1-(now-G.sh)/260)*5:0; x.save(); x.translate((Math.random()-.5)*shk,(Math.random()-.5)*shk);
  x.shadowColor="rgba(0,0,0,.5)"; x.shadowBlur=26; x.shadowOffsetY=10; var fr=x.createLinearGradient(ox,oy,ox+S,oy+S); fr.addColorStop(0,"#6b3f1d"); fr.addColorStop(1,"#3b210e"); x.fillStyle=fr; rr_(x,ox-10,oy-10,S+20,S+20,14); x.fill(); x.shadowColor="transparent";
  var s=G.s, kc=inCheck(s,s.t)?kingSq(s.b,s.t):-1;
  function pos(i){ var r=i>>3,c=i&7; if(G.flip){ r=7-r; c=7-c; } return [ox+c*sz,oy+r*sz]; }
  for(var i=0;i<64;i++){ var p_=pos(i), lt=((i>>3)+(i&7))%2===0; var g=x.createLinearGradient(p_[0],p_[1],p_[0]+sz,p_[1]+sz); if(lt){ g.addColorStop(0,"#f6e3c0"); g.addColorStop(1,"#e8cf9f"); } else { g.addColorStop(0,"#b07a4a"); g.addColorStop(1,"#8d5a32"); }
    x.fillStyle=g; x.fillRect(p_[0],p_[1],sz+.5,sz+.5);
    if(s.last&&(i===s.last.f||i===s.last.t)){ x.fillStyle="rgba(255,214,10,.38)"; x.fillRect(p_[0],p_[1],sz,sz); }
    if(i===G.sel){ x.fillStyle="rgba(46,204,113,.5)"; x.fillRect(p_[0],p_[1],sz,sz); }
    if(i===kc){ var rg=x.createRadialGradient(p_[0]+sz/2,p_[1]+sz/2,2,p_[0]+sz/2,p_[1]+sz/2,sz*.7); rg.addColorStop(0,"rgba(255,40,40,.95)"); rg.addColorStop(1,"rgba(255,40,40,0)"); x.fillStyle=rg; x.fillRect(p_[0],p_[1],sz,sz); } }
  x.font="700 "+Math.round(sz*.2)+"px system-ui"; x.fillStyle="rgba(60,30,10,.65)";
  for(var k=0;k<8;k++){ var fl=G.flip?7-k:k; x.textAlign="left"; x.fillText(String(8-(G.flip?7-k:k)),ox+3,oy+k*sz+sz*.24); x.textAlign="right"; x.fillText("abcdefgh"[fl],ox+(k+1)*sz-3,oy+S-4); }
  G.moves.forEach(function(m){ var p_=pos(m.t), cx_=p_[0]+sz/2, cy_=p_[1]+sz/2; x.beginPath(); if(s.b[m.t]||m.fl==="ep"){ x.arc(cx_,cy_,sz*.44,0,7); x.lineWidth=sz*.08; x.strokeStyle="rgba(46,204,113,.85)"; x.stroke(); } else { x.arc(cx_,cy_,sz*.15,0,7); x.fillStyle="rgba(46,204,113,.85)"; x.fill(); } });
  function piece(pc,px,py,lift){ var im=IMG[pc]; if(im&&im.complete&&im.naturalWidth){ var h=sz*.92, w=h*im.naturalWidth/im.naturalHeight; if(w>sz*.92){ w=sz*.92; h=w*im.naturalHeight/im.naturalWidth; }
      x.beginPath(); x.ellipse(px+sz/2,py+sz*.86,sz*.3,sz*.08,0,0,7); x.fillStyle="rgba(0,0,0,.25)"; x.fill(); x.drawImage(im,px+(sz-w)/2,py+sz*.94-h-(lift||0),w,h); }
    else { x.font=Math.round(sz*.7)+"px serif"; x.textAlign="center"; x.fillStyle=pc[0]==="w"?"#fff":"#111"; x.fillText({k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"}[pc[1]],px+sz/2,py+sz*.78); } }
  /* v104: pichhli chaal ke dono khaane peele (kya hua, turant dikhe) + maarne par lehar */
  if(G.lm){ [G.lm.f,G.lm.t].forEach(function(qq){ var lp=pos(qq); x.fillStyle="rgba(250,204,21,.30)"; x.fillRect(lp[0],lp[1],sz,sz); }); }
  if(G.capFx){ var ck=(now-G.capFx.t0)/520; if(ck<1){ var cp=pos(G.capFx.sq); x.save(); x.globalAlpha=1-ck; x.strokeStyle="#fde047"; x.lineWidth=sz*.08*(1-ck)+1; x.beginPath(); x.arc(cp[0]+sz/2,cp[1]+sz/2,sz*(.25+ck*.7),0,7); x.stroke();
      for(var sp=0;sp<8;sp++){ var an=sp*.785+ck, rr=sz*(.3+ck*.8); x.fillStyle=sp%2?"#fde047":"#fff"; x.beginPath(); x.arc(cp[0]+sz/2+Math.cos(an)*rr,cp[1]+sz/2+Math.sin(an)*rr,sz*.05*(1-ck)+1,0,7); x.fill(); } x.restore(); } else G.capFx=null; }
  for(var j=0;j<64;j++){ if(!s.b[j]||(G.anim&&j===G.anim.f)) continue; var q=pos(j); piece(s.b[j],q[0],q[1],j===G.sel?sz*.08:0); }
  if(G.anim){ var a=G.anim, k2=Math.min(1,(now-a.t0)/220), e=1-Math.pow(1-k2,3), f=pos(a.f), t=pos(a.t); piece(a.p,f[0]+(t[0]-f[0])*e,f[1]+(t[1]-f[1])*e,Math.sin(k2*Math.PI)*sz*.25); }
  x.restore(); }
function loop(){ if(!G||!G.live) return; draw(); if(G.mode==="online"&&!G.anim&&G.q.length&&!G.done){ var d=G.q.shift(), m=legal(G.s,d.f).filter(function(z){ return z.t===d.to; })[0]; if(m){ m.pr=d.pr||""; doMove(m,true); } }
  G.raf=requestAnimationFrame(loop); }
function size(){ if(!G||!G.cv) return; var w=G.cv.parentNode, W=Math.max(260,w.clientWidth||340), H=Math.max(260,w.clientHeight||400); G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  G.W=W; G.H=H; G.cv.style.width=W+"px"; G.cv.style.height=H+"px"; G.cv.width=Math.round(W*G.dpr); G.cv.height=Math.round(H*G.dpr);
  G.sq=Math.floor((Math.min(W,H)-28)/8); G.ox=(W-G.sq*8)/2; G.oy=(H-G.sq*8)/2; }
var TT=0; function toastS(m){ if(!G||!G.st) return; G.st.textContent=m; G.st.classList.add("hot"); clearTimeout(TT); TT=setTimeout(function(){ if(G&&G.st){ G.st.classList.remove("hot"); hud(); } },2600); }
function tray(c){ var d=el("div","cstray"); (G.cap[c]||[]).forEach(function(p){ var im=new Image(); im.src="/brand/cs2_"+p+".webp?v=1"; im.alt=""; d.appendChild(im); }); return d; }
function hud(){ if(!G||!G.top) return; var top=G.flip?"w":"b", bot_=G.flip?"b":"w";
  [[G.top,top],[G.bot,bot_]].forEach(function(z){ var box=z[0], c=z[1]; box.textContent=""; box.classList.toggle("on",G.s.t===c&&!G.done); var nm=el("b",null,(c==="w"?"⚪ ":"⚫ ")+nameOf(c)); box.appendChild(nm); box.appendChild(tray(c==="w"?"b":"w")); });
  if(!G.st.classList.contains("hot")) G.st.textContent=G.done?"":G.think?"🤖 "+L("Computer soch raha hai…","Computer is thinking…"):myTurn()?(G.mode==="local"?nameOf(G.s.t)+" — ":"")+L("Mohra chuno, phir hara dot","Pick a piece, then a green dot"):"⏳ "+nameOf(G.s.t)+L(" ki baari"," is playing"); }
function persist(){ if(!G||G.mode!=="bot") return; var s=load(); s.g=G.done?null:{s:G.s,lv:G.lv,my:G.my,cap:G.cap}; save(s); }
function end(){ if(!G||!G.wrap) return; var st=load(), d=G.done, title, sub, win=d==="mate"?(G.s.t==="w"?"b":"w"):null; st.games++;
  if(d!=="mate"){ title="🤝 "+L("Barabari!","Draw!"); sub=d==="stale"?L("Koi chaal nahi bachi (stalemate)","No legal moves (stalemate)"):L("Jeetne layak mohre nahi bache","Not enough pieces to win"); }
  else if(G.mode==="local"){ title="🎊 "+nameOf(win)+L(" jeeta!"," wins!"); sub=L("Shah-maat!","Checkmate!"); }
  else if(win===G.my){ st.wins++; title="🏆 "+L("Shah-maat! Aap jeete","Checkmate! You win"); sub=G.mode==="bot"?["Aasan","Theek","Mushkil"][G.lv]+" "+L("computer ko haraya","computer beaten"):L("Dost ko haraya","You beat your friend"); A.confetti&&A.confetti(); A.sfx("win"); }
  else { title="💔 "+L("Shah-maat ho gaye","Checkmated"); sub=L("Phir try karo — aap kar loge 💪","Try again — you've got this 💪"); A.sfx("fail"); }
  st.g=null; save(st); if(G.mode==="online") NET.stopPoll();
  var m=G.mode, o={lv:G.lv,my:G.my,names:G.names}; A.over(G.wrap,title,sub+" · 🏆 "+st.wins,null,[["▶ "+L("Phir khelo","Play again"),"gold",function(){ if(m==="online") menu(); else play(m,o); }],["🏠 Menu","",function(){ menu(); }]]); }
function play(mode,o,resume){ var b=screen(); o=o||{}; G={mode:mode,s:resume?resume.s:init(),lv:o.lv|0,my:o.my||"w",names:o.names||{w:cn("w"),b:cn("b")},sel:-1,moves:[],cap:resume?resume.cap:{w:[],b:[]},q:[],done:"",live:true};
  G.flip=G.my==="b"&&mode!=="local";
  b.appendChild(A.head("Chess",function(){ if(mode==="online") NET.stopPoll(); menu(); },el("span","rminfo",mode==="online"?"🌐 "+NET.code:mode==="bot"?"🤖 "+["Aasan","Theek","Mushkil"][G.lv]:"📱"),["cs_icon","♟"]));
  G.top=el("div","csp"); b.appendChild(G.top);
  var wrap=el("div","rmcw cscw"), cv=document.createElement("canvas"); cv.className="cscv"; wrap.appendChild(cv); b.appendChild(wrap); G.wrap=wrap;
  G.bot=el("div","csp"); b.appendChild(G.bot); G.st=el("div","ldst"); b.appendChild(G.st);
  var rw=el("div","rmbtns b3"), P=A.sh93;
  /* v95: ↩ Wapas aur 💡 Chaal — dukaan wala stock (shuru me 5 / 3), sirf computer ke saath */
  function undo(){ G.s=G.hist.pop(); G.sel=-1; G.moves=[]; G.lm=null; hud(); persist(); }
  function canU(){ return (mode!=="bot"||G.anim||G.think||!G.hist||!G.hist.length)?L("Sirf computer wale game me, aapki chaal ke baad","Only vs computer, after your move"):""; }
  if(P&&mode==="bot") rw.appendChild(P.pbtn("chess","undo","↩",L("Wapas","Undo"),5,canU,undo));
  else rw.appendChild(B("↩ "+L("Wapas","Undo"),"",function(){ var w=canU(); if(w){ toastS(w); return; } undo(); }));
  if(P&&mode==="bot"){ rw.className="rmbtns b4"; rw.appendChild(P.pbtn("chess","hint","💡",L("Chaal","Hint"),3,function(){ return (G.done||G.anim||G.think||!myTurn())?L("Apni baari par dabao","Tap on your turn"):""; },function(){
      var m=best(G.s,2); if(!m){ toastS(L("Koi chaal nahi","No move")); return; } G.sel=m.f; G.moves=[m]; hud(); toastS("💡 "+L("Chamakti goti ko hare khaane par le jao","Move the glowing piece to the green square")); })); }
  rw.appendChild(B("🏳 "+L("Haar maano","Resign"),"",function(){ if(G.done||G.anim) return; G.done="mate"; G.s=Object.assign({},G.s,{t:mode==="local"?G.s.t:G.my}); if(mode==="online") NET.send({t:"bye"}); end(); }));
  rw.appendChild(B("🏠 Menu","",function(){ if(mode==="online") NET.stopPoll(); menu(); })); b.appendChild(rw);
  G.cv=cv; G.cx=cv.getContext("2d"); size(); hud(); warm(); G.hist=[];
  var _dm=doMove; cv.addEventListener("pointerdown",function(e){ var r=cv.getBoundingClientRect(); if(G.mode==="bot"&&myTurn()&&!G.anim&&G.sel>=0){ var c=Math.floor((e.clientX-r.left-G.ox)/G.sq), rr2=Math.floor((e.clientY-r.top-G.oy)/G.sq); if(G.flip){ c=7-c; rr2=7-rr2; } if(G.moves.some(function(z){ return z.t===ix(rr2,c); })) G.hist.push(G.s); } tap(e.clientX-r.left,e.clientY-r.top); });
  window.addEventListener("resize",size); A.G={stop:stop}; loop();
  if(mode==="online"&&A.rchat){ G.chat=A.rchat(NET.send,NET.seat,function(si){ return G&&G.names[si===0?"w":"b"]; }); b.appendChild(G.chat.btn); }
  if(mode==="online") NET.start(function(e){ if(e&&G&&G.chat&&G.chat.on(e)) return; if(e&&G&&G.mode==="online"&&e.s!==NET.seat&&e.d){ if(e.d.t==="mv") G.q.push(e.d); else if(e.d.t==="bye"&&!G.done){ G.done="mate"; G.s=Object.assign({},G.s,{t:G.my==="w"?"b":"w"}); toastS(L("Dost ne haar maan li","Your friend resigned")); end(); } } });
  bot(); persist(); if(!resume) toastS(L("Safed pehle chalta hai ⚪","White moves first ⚪")); }
function stop(){ if(!G) return; G.live=false; cancelAnimationFrame(G.raf); window.removeEventListener("resize",size); if(A.G&&A.G.stop===stop) A.G=null; G=null; }
function menu(){ var b=screen(); NET.stopPoll(); var st=load();
  b.appendChild(A.head("Chess",function(){ A.hub(); },el("span","rminfo","🏆 "+st.wins),["cs_icon","♟"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var hero=el("div","ldhero"); hero.appendChild(A.img("/brand/cs_ban.webp?v=1","","♟")); sc.appendChild(hero);
  if(st.g&&st.g.s){ var rs=B("↩ "+L("Chal raha game jaari rakho","Continue your game"),"vio",function(){ play("bot",{lv:st.g.lv,my:st.g.my,names:{w:st.g.my==="w"?L("Aap","You"):"🤖",b:st.g.my==="b"?L("Aap","You"):"🤖"}},st.g); }); rs.style.cssText+="width:100%;margin:6px 0"; sc.appendChild(rs); }
  function big(ic,t1,t2,fn,cls){ var c=el("button","ldbtn "+cls); c.type="button"; c.appendChild(el("span","ldbi",ic)); var tx=el("span"); tx.appendChild(el("b",null,t1)); tx.appendChild(el("small",null,t2)); c.appendChild(tx); c.appendChild(el("span","ldbg","›")); c.addEventListener("click",function(){ warm(); fn(); }); sc.appendChild(c); }
  big("🤖",L("Computer ke saath","Vs computer"),L("Aasan · Theek · Mushkil","Easy · Medium · Hard"),function(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"🤖 "+L("Level chuno","Pick a level")));
      [[0,"🙂 "+L("Aasan","Easy")],[1,"😐 "+L("Theek","Medium")],[2,"😈 "+L("Mushkil","Hard")]].forEach(function(z){ var bb=B(z[1],"gold",function(){ close(); var my=Math.random()<.5?"w":"b"; play("bot",{lv:z[0],my:my,names:{w:my==="w"?L("Aap","You"):"🤖 "+L("Computer","Computer"),b:my==="b"?L("Aap","You"):"🤖 "+L("Computer","Computer")}}); }); bb.style.cssText+="width:100%;margin:5px 0"; sh.appendChild(bb); }); }); },"b1");
  big("📱",L("Ek phone par dost","Pass & play"),L("Baari-baari ek hi phone","Take turns on one phone"),function(){ play("local",{names:{w:cn("w"),b:cn("b")}}); },"b2");
  big("🌐",L("Online dost ke saath","Online with a friend"),L("Code bhejo — alag phone","Send a code — different phones"),onlineSheet,"b3");
  var how=el("div","ldhow"); how.appendChild(el("b",null,"📖 "+L("Kaise khelein","How to play"))); var ol=el("ol");
  [L("Apna mohra dabao — hare dot dikhenge jahan ja sakta hai.","Tap your piece — green dots show where it can go."),L("Hare dot par dabao = chaal. Gol ghera = dushman ka mohra maaro.","Tap a dot to move. A ring = capture."),
   L("Laal chamak = aapke raja par shah! Pehle bachao.","Red glow = your king is in check! Save it first."),L("Raja ko koi raasta na bache = shah-maat = jeet.","No escape for the king = checkmate = win.")].forEach(function(s_){ ol.appendChild(el("li",null,s_)); });
  how.appendChild(ol); sc.appendChild(how); }
(function(){ var s=document.createElement("style"); s.textContent=
".csw .rmbody{display:flex;flex-direction:column;background:radial-gradient(120% 70% at 50% 0%,#4a2a12 0%,#1d1008 60%,#0b0603 100%)}"+
".cscw{flex:1;min-height:0;position:relative;display:flex;justify-content:center}.cscv{touch-action:manipulation;display:block}"+
".csp{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px;margin:4px 0;border-radius:14px;background:rgba(255,255,255,.07);border:2px solid transparent;transition:all .2s}"+
".csp.on{border-color:#ffd23f;box-shadow:0 0 14px rgba(255,210,63,.5)}.csp b{font-size:.9rem}.cstray{display:flex;flex-wrap:wrap;gap:0;max-width:60%;justify-content:flex-end}.cstray img{width:18px;height:22px;object-fit:contain;margin-left:-4px}"+
".csw .ldst.hot{color:#ff8a80}"+
".csw .ldhero img{width:100%;border-radius:18px;display:block;box-shadow:0 10px 30px rgba(0,0,0,.45);margin-bottom:10px}"+
".csw .ldbtn{display:flex;align-items:center;gap:12px;width:100%;margin:8px 0;padding:14px;border-radius:18px;border:0;color:#fff;text-align:left;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.35)}"+
".csw .ldbtn.b1{background:linear-gradient(135deg,#8d5a32,#c48a4a)}.csw .ldbtn.b2{background:linear-gradient(135deg,#2e9e44,#8bc34a)}.csw .ldbtn.b3{background:linear-gradient(135deg,#1e7fe0,#7c4dff)}"+
".csw .ldbi{font-size:2rem}.csw .ldbtn span:nth-child(2){flex:1}.csw .ldbtn b{display:block;font-size:1.05rem}.csw .ldbtn small{opacity:.9;font-size:.78rem}.csw .ldbg{font-size:1.6rem;opacity:.8}"+
".csw .ldhow{margin:12px 0;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);text-align:left}.csw .ldhow ol{margin:6px 0 0;padding-left:18px;font-size:.84rem;line-height:1.45}"+
".csw .ldrow{display:flex;gap:8px;margin:8px 0}.csw .ldrow>*{flex:1}.ldcode{width:100%;margin-top:10px;padding:12px;border-radius:14px;border:2px solid rgba(255,210,63,.6);background:rgba(0,0,0,.3);color:#fff;font:900 1.6rem/1 monospace;letter-spacing:.4em;text-align:center}"+
".csw .ldst{min-height:1.3em;text-align:center;font-weight:800;font-size:.86rem;margin:4px 0;color:#ffe066}"+
".csw .ldlob{margin:10px 0;padding:18px;border-radius:20px;background:rgba(255,255,255,.07);text-align:center}.csw .ldbig{display:block;font:900 2.6rem/1.1 monospace;letter-spacing:.3em;color:#ffe066;margin:6px 0 10px}";
document.head.appendChild(s); })();
A.games.chess={_t:{init:init,legal:legal,apply:apply,status:status,best:best},open:function(){ menu(); try{ var m=/[?&]chess=([A-Z0-9]{5})/i.exec(location.search); if(m&&!A.games.chess._j){ A.games.chess._j=1; joinRoom(m[1].toUpperCase()); } }catch(e){} }};
})();
