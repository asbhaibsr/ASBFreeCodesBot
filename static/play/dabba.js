/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🧱 Dabba Jodo — ASB Rewards ka apna offline block game (v8).
   8x8 board, neeche 3 dabbe. Dabbe board par rakho, poori line (aadi ya khadi) bharo = line toot jati hai.
   🎯 Mission: gems wali line todo aur gems jama karo (level kabhi khatam nahi, har level mushkil).
   ♾️ Classic: jitna lamba chal sako — best score phone me.
   Saara data sirf phone me: localStorage "asb_dj" = {lv, wins, best, words:[{m,w,at}]} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.dabba) return;
if(A&&A.en) A.en({"Jagah banao, khel jaari":"Make space, keep playing","💥 Jagah ban gayi — khelte raho!":"💥 Space made — keep playing!"});
var el=A.el, t=A.t, B=A.B, N=8, KEY="asb_dj";
var COLS=[["#c084fc","#9333ea","#6b21a8"],["#60a5fa","#2563eb","#1e3a8a"],["#4ade80","#16a34a","#14532d"],["#f87171","#dc2626","#7f1d1d"],
  ["#fde047","#eab308","#854d0e"],["#fdba74","#f97316","#9a3412"],["#67e8f9","#06b6d4","#155e75"],["#f9a8d4","#ec4899","#831843"]];
var GEMS=["o","r","g"], GIMG={};
GEMS.forEach(function(g){ var im=new Image(); im.src="/brand/dj_gem_"+g+".webp?v=1"; GIMG[g]=im; });
function P(a){ return a.map(function(x){ return [x[0],x[1]]; }); }
/* v24: dabba 90° ghumao (gem wala khaana bhi saath ghoomta hai) */
function rotP(p){ var sh=p.sh.map(function(q){ return [q[1],-q[0]]; }), mr=1e9, mc=1e9; sh.forEach(function(q){ mr=Math.min(mr,q[0]); mc=Math.min(mc,q[1]); }); p.sh=sh.map(function(q){ return [q[0]-mr,q[1]-mc]; }); return p; }
/* dabbon ke aakar: aasaan / beech / mushkil */
var EASY=[[[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,0],[1,1]],
  [[0,0],[1,0],[1,1]],[[0,1],[1,0],[1,1]],[[0,0],[0,1],[1,0]],[[0,0],[0,1],[1,1]]];
var MID=[[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],[[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]],
  [[0,0],[1,0],[2,0],[2,1]],[[0,1],[1,1],[2,1],[2,0]],[[0,0],[0,1],[1,0],[2,0]],[[0,0],[0,1],[1,1],[2,1]],
  [[0,0],[0,1],[0,2],[1,0]],[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[1,1],[1,2]],[[0,2],[1,0],[1,1],[1,2]],
  [[0,0],[0,1],[0,2],[1,1]],[[0,1],[1,0],[1,1],[1,2]],[[0,0],[1,0],[2,0],[1,1]],[[0,1],[1,1],[2,1],[1,0]]];
var HARD=[[[0,0],[0,1],[0,2],[0,3],[0,4]],[[0,0],[1,0],[2,0],[3,0],[4,0]],[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]],
  [[0,0],[1,0],[2,0],[2,1],[2,2]],[[0,2],[1,2],[2,0],[2,1],[2,2]],[[0,0],[0,1],[0,2],[1,0],[2,0]],[[0,0],[0,1],[0,2],[1,2],[2,2]],
  [[0,1],[0,2],[1,0],[1,1]],[[0,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[1,1],[2,1]],[[0,1],[1,1],[1,0],[2,0]],
  [[0,0],[1,1]],[[0,1],[1,0]],[[0,0],[1,1],[2,2]],[[0,2],[1,1],[2,0]]];
/* v18: 2 se 5 khaane wale HAR aakar (ulte-seedhe sab) — purane aakar bhi rehte hain */
var POLY=(function(){
  function norm(c){ var mr=1e9, mc=1e9; c.forEach(function(q){ mr=Math.min(mr,q[0]); mc=Math.min(mc,q[1]); }); return c.map(function(q){ return [q[0]-mr,q[1]-mc]; }).sort(function(a,b){ return a[0]-b[0]||a[1]-b[1]; }); }
  var out={1:[[[0,0]]]}, seen={};
  for(var n=2;n<=5;n++){ out[n]=[]; out[n-1].forEach(function(sh){ sh.forEach(function(q){ [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var nq=[q[0]+d[0],q[1]+d[1]];
      if(sh.some(function(z){ return z[0]===nq[0]&&z[1]===nq[1]; })) return; var ns=norm(sh.concat([nq])), k=JSON.stringify(ns); if(seen[k]) return; seen[k]=1; out[n].push(ns); }); }); }); }
  return out; })();
function load(){ var s=A.store(KEY); s.best=s.best||0; return s; }
function save(s){ A.save(KEY,s); }
var G=null, ONB=0;

/* ---------- level banao ---------- */
function level(L){
  var R=A.rng(A.hash("djl"+L)), d=Math.min(1,0.48+L/18), types=L<2?1:(L<6?2:3), tg={}, need=0;
  var pool=GEMS.slice(); for(var i=pool.length-1;i>0;i--){ var j=(R()*(i+1))|0, x=pool[i]; pool[i]=pool[j]; pool[j]=x; }
  for(i=0;i<types;i++){ var n=Math.min(34,6+Math.floor(L*0.85)+((R()*3)|0)); tg[pool[i]]=n; need+=n; }
  var board=new Array(N*N), fill=Math.min(32,8+Math.floor(L*0.95)), gemsOn=Math.min(need,Math.ceil(need*0.45));
  for(i=0;i<N*N;i++) board[i]=null;
  var tries=0, placed=0, keys=Object.keys(tg);
  while(placed<fill&&tries<600){ tries++;
    var c=(R()*N*N)|0; if(board[c]) continue;
    board[c]={c:(R()*COLS.length)|0,g:null};
    if(fullRow(board,(c/N)|0)||fullCol(board,c%N)){ board[c]=null; continue; }
    placed++;
  }
  var cells=[]; for(i=0;i<N*N;i++) if(board[i]) cells.push(i);
  /* v33.1: level 3 se khaas dabbe — ❄ baraf/🔒 taala (2 baar line), 🪨 patthar (3 baar), 💣 bomb (aas-paas saaf), ⭐ sitara (+50), 🌈 satrangi (us rang ke sab saaf) */
  var SPX=[["star",3],["ice",4],["bomb",6],["lock",8],["rainbow",10],["stone",12]].filter(function(z){ return L>=z[1]; }).map(function(z){ return z[0]; });
  for(i=0;i<Math.min(5,Math.floor(L/3))&&SPX.length&&cells.length;i++){ var k2=(R()*cells.length)|0; board[cells[k2]].g="@"+SPX[(R()*SPX.length)|0]; cells.splice(k2,1); }
  for(i=0;i<gemsOn&&cells.length;i++){ var k=(R()*cells.length)|0; board[cells[k]].g=keys[i%keys.length]; cells.splice(k,1); }
  return {L:L,d:d,tg:tg,board:board};
}
function fullRow(b,r){ for(var c=0;c<N;c++) if(!b[r*N+c]) return false; return true; }
function fullCol(b,c){ for(var r=0;r<N;r++) if(!b[r*N+c]) return false; return true; }
function fits(b,sh,r0,c0){ for(var i=0;i<sh.length;i++){ var r=r0+sh[i][0], c=c0+sh[i][1]; if(r<0||c<0||r>=N||c>=N||b[r*N+c]) return false; } return true; }
function anyFit(b,sh){ for(var r=0;r<N;r++) for(var c=0;c<N;c++) if(fits(b,sh,r,c)) return true; return false; }
function piece(R,d,gemNeed){
  var we=Math.max(0.25,3-3.2*d), wm=2, wh=0.35+3.2*d, x=R()*(we+wm+wh), set=x<we?EASY:(x<we+wm?MID:HARD);
  var src=set; if(R()<0.5){ src=set===EASY?POLY[2].concat(POLY[3]):(set===MID?POLY[4]:POLY[5]); }   /* aadhe baar naye aakar */
  var sh=P(src[(R()*src.length)|0]), p={sh:sh,c:(R()*COLS.length)|0,gem:null,gi:-1};
  if(gemNeed&&gemNeed.length&&R()<0.3){ p.gem=gemNeed[(R()*gemNeed.length)|0]; p.gi=(R()*sh.length)|0; }
  return p;
}
function gemNeed(){ if(G.mode!=="m") return null; var o=[]; for(var k in G.tg) if(G.tg[k]>0) o.push(k); return o; }
function newTray(){
  var R=G.R, d=G.mode==="m"?G.d:Math.min(1,0.3+G.score/7000), tray, guard=0;
  do{ tray=[piece(R,d,gemNeed()),piece(R,d,gemNeed()),piece(R,d,gemNeed())]; guard++; }
  while(guard<40&&!tray.some(function(p){ return anyFit(G.board,p.sh); }));
  G.tray=tray;
}

/* ---------- screens ---------- */
function body(){ return document.querySelector(".djw .rmbody"); }
function menu(){
  if(G) stop(); DYC=null; var b=body(); if(!b){ A.screen("djw"); b=body(); } b.textContent=""; if(A.art) A.art.bg(b,"bgx_dabba4");
  var wb=el("button","rmwbtn","🏅 "+t("Words")); wb.type="button"; wb.addEventListener("click",function(){ A.haptic(); A.wordsSheet(); });
  b.appendChild(A.head(t("Dabba Jodo"),function(){ A.hub(); },wb,["dj_icon","🧱"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load();
  sc.appendChild(A.img("/brand/dj_logo.webp?v=1","gmlogo",""));
  var nt=el("div","rmnote"+(A.online()?" on":"")); nt.appendChild(A.img("/brand/gm_offline.webp?v=1","","📴")); var nw=el("div");
  nw.appendChild(el("b",null,t("Offline bhi chalne wala game"))); nw.appendChild(el("small",null,A.online()?t("📶 Bina net ke bhi chalta hai."):t("📴 Abhi offline ho — maze se khelo 🙂")));
  nt.appendChild(nw); sc.appendChild(nt);
  sc.appendChild(el("p","rmhow",t("Neeche ke dabbe ungli se uthao aur board par rakho. Koi bhi poori line (aadi ya khadi) bhar do — line toot jayegi. Jagah khatam = game khatam! Mission me gems wali line todo aur saare gems jama karo.")));
  var mb=B("🎯 "+t("Mission")+" "+st.lv+" "+t("khelo"),"gold djplay gmbig",function(){ play("m"); }); sc.appendChild(mb);
  if(A.dyBtn) A.dyBtn(KEY,sc,"Sabke liye ek hi mission — roz khelo, streak badhao",function(dy){ DYC=dy; play("m"); });
  var cb=B("♾️ "+t("Classic")+" · "+t("Best")+" "+st.best,"vio djplay",function(){ play("c"); }); sc.appendChild(cb);
  sc.appendChild(el("p","rmfoot","🏆 "+st.wins+" "+t("mission jeete")+" · "+t("Mission paar karke hi agla khulta hai.")));
  sc.appendChild(el("p","rmfoot",t("📱 Ye game aapke phone ki storage se chalta hai — app uninstall karne ya data clear karne par level aur words mit jayenge.")));
  sc.appendChild(el("p","rmfoot",t("Is game ke seedhe points nahi milte. 10, 25, 50, 100 mission jeetne par aapka apna word-code milta hai — kabhi Tasks me kaam aata hai.")));
}
var DYC=null;   /* v24: aaj ka challenge (mission mode me) */
function play(mode,keep){ if(mode!=="m") DYC=null;
  var b=body(); if(!b){ A.screen("djw"); b=body(); }
  var prev=G; if(G) stop(); b.textContent=""; if(A.art) A.art.bg(b,"bgx_dabba4");
  if(prev&&prev.failed) A.vo.say("phirse",{force:true}); else if(!prev||prev.won||prev.mode!==mode) A.vo.say("shuru");
  var st=load(), L=(DYC&&mode==="m")?30+DYC.L:st.lv, lv=mode==="m"?level(L+2):null, att=keep&&prev?prev.att+1:((prev&&prev.mode===mode&&prev.L===L&&prev.failed)?prev.att+1:0);
  G={mode:mode,L:L,d:lv?lv.d:0.3,tg:lv?JSON.parse(JSON.stringify(lv.tg)):{},tg0:lv?lv.tg:{},board:lv?lv.board:(function(){ var a=new Array(N*N); for(var i=0;i<N*N;i++) a[i]=null; return a; })(),
    tray:[],score:0,combo:0,life:0,att:att,R:A.rng(A.hash("djt"+mode+L+":"+att+":"+(mode==="c"?Date.now():0))),done:false,pause:false,care:false,
    drag:null,anims:[],parts:[],texts:[],boom:false,conts:0,hearts:3,best:st.best,recSaid:false,raf:0,live:true};
  A.G={stop:stop,draw:draw,get care(){ return G&&G.care; },set care(v){ if(G) G.care=v; },get pause(){ return G&&G.pause; },set pause(v){ if(G) G.pause=v; }};
  newTray();
  var info=el("span","rminfo",mode==="m"?(t("Mission")+" "+L):("♾️ "+t("Best")+" "+st.best));
  b.appendChild(A.head(t("Dabba Jodo"),function(){ menu(); },info,["dj_icon","🧱"]));
  var hr=el("div","djhrow"); G.hw=el("span","gmhearts"); hr.appendChild(G.hw); b.appendChild(hr); A.hearts(G);
  var top=el("div","djtop"); G.top=top; b.appendChild(top); paintTop();
  var wrap=el("div","rmcw djcw"), cv=document.createElement("canvas"); cv.className="djcv"; wrap.appendChild(cv); b.appendChild(wrap);
  if(A.hand) A.hand(wrap,t("Neeche se dabba ungli se uthao aur board par rakho"),"dj",true);
  var bt=el("div","rmbtns b4");
  var bmb; bt.appendChild(bmb=B("💣 "+t("Boom"),"vio",function(){ if(G.done) return; (A.help||function(g,k,c,f){ f(); })(G,"boom",1,function(){ G.boom=true; A.toast("💣 "+t("Board par kahin bhi tap karo — 3x3 saaf!")); draw(); }); }));
  if(A.inv) A.inv.tag(bmb,"power",L,G);
  var trb; bt.appendChild(trb=B("🔄 "+t("Naye dabbe"),"gold",function(){ if(G.done) return; (A.help||function(g,k,c,f){ f(); })(G,"tray",1,function(){ easyTray(); A.toast("🔄 "+t("Naye dabbe aa gaye")); draw(); }); }));
  if(A.inv) A.inv.tag(trb,"extra",L,G);
  /* v24: 🔃 Ghumao — neeche ka koi ek dabba 90° ghuma do */
  var rtb; bt.appendChild(rtb=B("🔃 "+t("Ghumao"),"",function(){ if(G.done) return; if(G.rot){ G.rot=false; A.toast(t("Ghumana band")); return; } (A.help||function(g,k,c,f){ f(); })(G,"hammer",1,function(){ G.rot=true; A.toast("🔃 "+t("Neeche jis dabbe ko ghumana hai us par tap karo")); draw(); }); }));
  if(A.inv) A.inv.tag(rtb,"power",L,G);
  bt.appendChild(B("↺",'',function(){ if(confirm(t("Dobara shuru karein?"))) play(mode); }));
  b.appendChild(bt);
  G.cv=cv; G.cx=cv.getContext("2d"); size(); draw(); bind(cv); loop(); if(A.art){ A.art.warm("db4"); if(!ONB){ ONB=1; A.art.on(function(sh){ if(sh==="db4"&&G&&G.live){ G.spr={}; draw(); } }); } }
  [0,1,2].forEach(function(i){ var im=GIMG[GEMS[i]]; if(im&&!im.complete) im.onload=function(){ if(G&&G.live) draw(); }; });
}
function paintTop(){
  var tp=G.top; if(!tp) return; tp.textContent="";
  if(G.mode==="m"){
    var gw=el("div","djgems");
    Object.keys(G.tg).forEach(function(k){ var c=el("span","djgem"+(G.tg[k]<=0?" ok":"")); c.dataset.g=k; c.appendChild(A.img("/brand/dj_gem_"+k+".webp?v=1","","💎")); c.appendChild(el("b",null,G.tg[k]>0?String(G.tg[k]):"✓")); gw.appendChild(c); });
    tp.appendChild(gw);
  }
  var sc=el("div","djscore"); sc.appendChild(el("small",null,t("Score"))); sc.appendChild(el("b",null,String(G.score))); tp.appendChild(sc);
}
function bump(k){ var c=G.top&&G.top.querySelector('.djgem[data-g="'+k+'"]'); if(c){ c.classList.remove("hit"); void c.offsetWidth; c.classList.add("hit"); } }

/* ---------- size / draw ---------- */
function size(){
  if(!G||!G.cv) return; var wrap=G.cv.parentNode, W=Math.min(wrap.clientWidth||340,520), H=wrap.clientHeight||W*1.4;
  var bs=Math.floor(Math.min(W-6,H/1.4)); bs=Math.max(220,bs); var th=Math.round(bs*0.36);
  G.bs=bs; G.th=th; G.cw=W; G.ch=bs+th+8; G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  G.bx=Math.round((W-bs)/2); G.by=2; G.pad=Math.round(bs*0.03); G.cs=(bs-2*G.pad)/N;
  G.cv.style.width=W+"px"; G.cv.style.height=G.ch+"px"; G.cv.width=Math.round(W*G.dpr); G.cv.height=Math.round(G.ch*G.dpr);
  G.spr={};
  G.slots=[0,1,2].map(function(i){ var sw=W/3; return {x:sw*i,y:G.by+bs+8,w:sw,h:th}; });
}
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
var BN=["b6","b5","b3","b0","b2","b1","b4","b7"], GN=["g6","g5","g3","g0","g2","g1","g4","g7"];
function art(){ return A.art&&A.art.ready("db4"); }
/* v32: dukaan se block skin (jelly, candy, lakdi, heera, neon) */
var DJL=["p","b","g","r","y","o","c","k"], SKC={};
function sk32(sk,ci){ var n="s32dj_"+sk+"_"+DJL[ci], i=SKC[n]; if(!i){ i=new Image(); i.onload=function(){ if(G&&G.live){ G.spr={}; try{ draw(); }catch(e){} } }; i.src="/brand/"+n+".webp?v=1"; SKC[n]=i; } return i; }
function sprite(ci,s,glow){
  var sk=(A.skin&&A.skin("dabba"))||"", k=ci+":"+Math.round(s*10)+(glow?"g":"")+sk; if(G.spr[k]) return G.spr[k];
  var d=G.dpr, cv=document.createElement("canvas"), S=Math.ceil(s*d); cv.width=S; cv.height=S; var c=cv.getContext("2d"); c.scale(d,d);
  if(sk&&DJL[ci]){ var si=sk32(sk,ci); if(si.complete&&si.naturalWidth){ var q=glow?s*1.04:s*.97; c.drawImage(si,(s-q)/2,(s-q)/2,q,q); if(glow){ c.globalCompositeOperation="lighter"; c.globalAlpha=.3; c.drawImage(si,(s-q)/2,(s-q)/2,q,q); } G.spr[k]=cv; return cv; } }
  if(art()){ var f=A.art.fr("db4",glow?GN[ci]:BN[ci]), q=glow?s*1.06:s*0.98; if(f){ var k2=Math.min(q/f[2],q/f[3]); c.drawImage(A.art.img("db4"),f[0]+3,f[1]+3,f[2]-6,f[3]-6,(s-f[2]*k2)/2,(s-f[3]*k2)/2,f[2]*k2,f[3]*k2); G.spr[k]=cv; return cv; } }
  var col=COLS[ci], m=s*0.05, w=s-2*m, r=s*0.16;
  var g=c.createLinearGradient(0,m,0,s-m); g.addColorStop(0,col[0]); g.addColorStop(0.55,col[1]); g.addColorStop(1,col[2]);
  rr(c,m,m,w,w,r); c.fillStyle=g; c.fill();
  c.lineWidth=Math.max(1,s*0.035); c.strokeStyle="rgba(0,0,0,.28)"; c.stroke();
  rr(c,m+s*0.1,m+s*0.08,w-s*0.2,w*0.42,r*0.7); var hg=c.createLinearGradient(0,m,0,m+w*0.5); hg.addColorStop(0,"rgba(255,255,255,.55)"); hg.addColorStop(1,"rgba(255,255,255,.05)"); c.fillStyle=hg; c.fill();
  c.fillStyle="rgba(0,0,0,.18)"; rr(c,m+s*0.06,s-m-s*0.14,w-s*0.12,s*0.09,s*0.04); c.fill();
  c.fillStyle="rgba(255,255,255,.75)"; c.beginPath(); c.arc(m+s*0.24,m+s*0.22,s*0.05,0,6.2832); c.fill();
  G.spr[k]=cv; return cv;
}
var DJS={};
function djs(n){ var i=DJS[n]; if(!i){ i=new Image(); i.onload=function(){ if(G&&G.live) try{ draw(); }catch(e){} }; i.src="/brand/s32djs_"+n+".webp?v=1"; DJS[n]=i; } return i; }
function block(c,x,y,s,ci,alpha,gem,glow){
  if(alpha!=null) c.globalAlpha=alpha;
  if(gem&&gem.charAt(0)==="@"){ var sp=djs(gem.slice(1)); if(sp.complete&&sp.naturalWidth){ c.drawImage(sp,x+s*0.02,y+s*0.02,s*0.96,s*0.96); c.globalAlpha=1; return; } }
  c.drawImage(sprite(ci,s,glow),x,y,s,s);
  if(gem&&GIMG[gem]&&GIMG[gem].complete&&GIMG[gem].naturalWidth){ var q=s*0.72; c.drawImage(GIMG[gem],x+(s-q)/2,y+(s-q)/2+s*0.02,q,q); }
  else if(gem){ c.fillStyle="#fff"; c.font="800 "+Math.round(s*0.5)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("💎",x+s/2,y+s/2); }
  c.globalAlpha=1;
}
function cellXY(i){ return [G.bx+G.pad+(i%N)*G.cs, G.by+G.pad+((i/N)|0)*G.cs]; }
function draw(){
  if(!G||!G.cx) return; var c=G.cx, LT=A.theme()==="light"; c.setTransform(G.dpr,0,0,G.dpr,0,0); c.clearRect(0,0,G.cw,G.ch);
  /* v103 (Asad: Play Store jaisa): bade combo par board halka jhatka khata hai */
  var _sk=G.shk?Math.max(0,1-(performance.now()-G.shk)/280):0; if(_sk>0) c.translate((Math.random()-.5)*G.cs*.28*_sk,(Math.random()-.5)*G.cs*.22*_sk);
  /* board */
  rr(c,G.bx,G.by,G.bs,G.bs,G.bs*0.04); var bg=c.createLinearGradient(0,G.by,0,G.by+G.bs); bg.addColorStop(0,LT?"#ece9ff":"#1b2160"); bg.addColorStop(1,LT?"#dcd6ff":"#121646"); c.fillStyle=bg; c.fill();
  c.lineWidth=3; c.strokeStyle=LT?"rgba(124,92,255,.55)":"rgba(96,165,250,.7)"; c.shadowColor=LT?"transparent":"rgba(59,130,246,.55)"; c.shadowBlur=LT?0:14; c.stroke(); c.shadowBlur=0;
  var cs=G.cs, i, x, y;
  var ef=art()&&!LT&&A.art.fr("db4","empty");
  for(i=0;i<N*N;i++){ x=cellXY(i); if(ef){ c.globalAlpha=0.85; c.drawImage(A.art.img("db4"),ef[0]+4,ef[1]+4,ef[2]-8,ef[3]-8,x[0]+cs*0.03,x[1]+cs*0.03,cs*0.94,cs*0.94); c.globalAlpha=1; continue; }
    rr(c,x[0]+cs*0.05,x[1]+cs*0.05,cs*0.9,cs*0.9,cs*0.14); c.fillStyle=LT?"rgba(124,92,255,.10)":"rgba(10,14,50,.75)"; c.fill(); }
  /* preview: kahan girega + kaunsi line tootegi */
  var pv=G.drag&&G.drag.ok?G.drag:null, hl={}, hrows=[], hcols=[];
  if(pv){ var tb=G.board.slice(); pv.p.sh.forEach(function(q){ tb[(pv.r+q[0])*N+pv.c+q[1]]={c:pv.p.c}; });
    for(var r=0;r<N;r++) if(fullRow(tb,r)){ hrows.push(r); for(var k=0;k<N;k++) hl[r*N+k]=1; }
    for(var cc=0;cc<N;cc++) if(fullCol(tb,cc)){ hcols.push(cc); for(var k2=0;k2<N;k2++) hl[k2*N+cc]=1; } }
  /* v18: jo line tootne wali hai wo pakde hue dabbe ke rang me chamke */
  if(pv&&(hrows.length||hcols.length)){ var gc=COLS[pv.p.c][0], pul=0.55+0.45*Math.sin(performance.now()/120), x0=G.bx+G.pad, y0=G.by+G.pad;
    c.save(); c.shadowColor=gc; c.shadowBlur=cs*0.9*pul; c.strokeStyle=gc; c.lineWidth=Math.max(2,cs*0.1); c.globalAlpha=0.6+0.4*pul;
    hrows.forEach(function(r){ rr(c,x0-cs*0.04,y0+r*cs-cs*0.04,N*cs+cs*0.08,cs*1.08,cs*0.2); c.stroke(); });
    hcols.forEach(function(cl){ rr(c,x0+cl*cs-cs*0.04,y0-cs*0.04,cs*1.08,N*cs+cs*0.08,cs*0.2); c.stroke(); }); c.restore(); }
  var _pn=performance.now();
  for(i=0;i<N*N;i++){ var bb=G.board[i]; if(!bb) continue; x=cellXY(i);
    if(G.pl&&G.pl.ids[i]!=null){ var pu=(_pn-G.pl.t0-G.pl.ids[i]*28)/220; if(pu<1){ var ps=pu<0?1.22:1+.22*Math.cos(pu*Math.PI*.5)*(1-pu)-(pu<.35?0:.05*Math.sin((pu-.35)/.65*Math.PI)), po=(cs-cs*ps)/2; block(c,x[0]+po,x[1]+po,cs*ps,hl[i]?pv.p.c:bb.c,null,bb.g,!!hl[i]); continue; } }
    block(c,x[0],x[1],cs,hl[i]?pv.p.c:bb.c,null,bb.g,!!hl[i]); }
  if(pv){ pv.p.sh.forEach(function(q,ix){ var id=(pv.r+q[0])*N+pv.c+q[1]; x=cellXY(id); block(c,x[0],x[1],cs,pv.p.c,0.42,ix===pv.p.gi?pv.p.gem:null); });
    for(var h in hl){ x=cellXY(+h); c.fillStyle="rgba(255,255,255,"+(0.1+0.12*Math.sin(performance.now()/120))+")"; rr(c,x[0]+cs*0.05,x[1]+cs*0.05,cs*0.9,cs*0.9,cs*0.14); c.fill(); }
    if(art()){ c.save(); c.globalCompositeOperation="lighter"; c.globalAlpha=0.55; var y0b=G.by+G.pad, x0b=G.bx+G.pad;
      var fh=A.art.fr("db4","beamh"), fv=A.art.fr("db4","beamv"), im=A.art.img("db4");
      hrows.forEach(function(r){ c.drawImage(im,fh[0],fh[1]+30,fh[2],fh[3]-60,x0b-cs*0.3,y0b+r*cs-cs*0.15,N*cs+cs*0.6,cs*1.3); });
      hcols.forEach(function(cl){ c.drawImage(im,fv[0]+30,fv[1],fv[2]-60,fv[3],x0b+cl*cs-cs*0.15,y0b-cs*0.3,cs*1.3,N*cs+cs*0.6); }); c.restore(); } }
  /* line tootne ki chamak */
  var now=performance.now();
  G.anims=G.anims.filter(function(a){ var tot=(now-a.t0)/(340+N*36); if(tot>=1) return false;
    a.cells.forEach(function(id){ var d=a.o?a.o[id]||0:0, u=(now-a.t0-d*36)/340; if(u<0){ var p0=cellXY(id); block(c,p0[0],p0[1],cs,a.c[id],null,null); c.fillStyle="rgba(255,255,255,"+(.25+.25*Math.sin(now/40))+")"; rr(c,p0[0],p0[1],cs,cs,cs*0.16); c.fill(); return; } if(u>=1) return;
      var p=cellXY(id), s2=cs*(u<.25?1+u*.6:1.15-(u-.25)/.75*1.15), o=(cs-s2)/2; c.save(); c.globalAlpha=Math.max(0,1-u*.9); c.translate(p[0]+cs/2,p[1]+cs/2); c.rotate(u*.6); c.translate(-(p[0]+cs/2),-(p[1]+cs/2)); block(c,p[0]+o,p[1]+o,s2,a.c[id],null,null);
      c.fillStyle="rgba(255,255,255,"+(0.85*(1-u))+")"; rr(c,p[0]+o,p[1]+o,s2,s2,s2*0.16); c.fill(); c.restore(); }); c.globalAlpha=1; return true; });
  c.save(); c.globalCompositeOperation="lighter"; G.parts=G.parts.filter(function(p){ if(p.d>0){ p.d--; return true; } p.x+=p.vx; p.y+=p.vy; p.vy+=0.25; p.l-=1; p.r=(p.r||0)+(p.vr||.2); if(p.l<=0) return false; c.globalAlpha=Math.min(1,p.l/20)*.35; c.fillStyle=p.col; c.beginPath(); c.arc(p.x,p.y,p.s*1.6,0,7); c.fill(); c.globalAlpha=Math.min(1,p.l/20); c.save(); c.translate(p.x,p.y); c.rotate(p.r); c.fillRect(-p.s/2,-p.s/2,p.s,p.s); c.restore(); return true; }); c.restore(); c.globalAlpha=1;
  /* tray */
  G.tray.forEach(function(p,ix){ if(!p||(G.drag&&G.drag.i===ix)) return; var sl=G.slots[ix], s2=Math.min(cs*0.58,(sl.h-10)/5), w=0, h=0;
    p.sh.forEach(function(q){ w=Math.max(w,q[1]+1); h=Math.max(h,q[0]+1); });
    var ox=sl.x+(sl.w-w*s2)/2, oy=sl.y+(sl.h-h*s2)/2, can=anyFit(G.board,p.sh);
    p.sh.forEach(function(q,qi){ block(c,ox+q[1]*s2,oy+q[0]*s2,s2,p.c,can?1:0.35,qi===p.gi?p.gem:null); }); });
  if(G.drag){ var d=G.drag; c.save(); c.fillStyle="rgba(0,0,0,.28)"; d.p.sh.forEach(function(q){ var rx=d.x+q[1]*cs+cs*.14, ry=d.y+q[0]*cs+cs*.3; if(c.roundRect){ c.beginPath(); c.roundRect(rx+2,ry+2,cs-4,cs-4,cs*.18); c.fill(); } else c.fillRect(rx+2,ry+2,cs-4,cs-4); }); c.restore(); /* v104: uthaye tukde ki zameen par chhaya (hawa me utha dikhe) */
    d.p.sh.forEach(function(q,qi){ block(c,d.x+q[1]*cs,d.y+q[0]*cs,cs,d.p.c,0.95,qi===d.p.gi?d.p.gem:null); }); }
  if(G.boom){ c.fillStyle="rgba(255,61,113,.14)"; rr(c,G.bx,G.by,G.bs,G.bs,G.bs*0.04); c.fill(); }
  G.texts=G.texts.filter(function(tx){ var u=(now-tx.t0)/1100; if(u>=1) return false; c.globalAlpha=Math.min(1,(1-u)*1.6); c.textAlign="center"; c.textBaseline="middle";
    c.font="900 "+Math.round(tx.s*(1+0.15*Math.sin(u*3.14)))+"px system-ui,sans-serif"; c.lineWidth=tx.s*0.16; c.strokeStyle="rgba(30,10,80,.85)"; c.strokeText(tx.m,tx.x,tx.y-u*40);
    var tgd=c.createLinearGradient(0,tx.y-tx.s,0,tx.y+tx.s); tgd.addColorStop(0,"#fff7c2"); tgd.addColorStop(1,tx.col||"#ffc83d"); c.fillStyle=tgd; c.fillText(tx.m,tx.x,tx.y-u*40); c.globalAlpha=1; return true; });
}
function loop(){ if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(!G||!G.live) return; if(G.anims.length||G.parts.length||G.texts.length||G.drag||(G.pl&&performance.now()-G.pl.t0<700)||(G.shk&&performance.now()-G.shk<300)) draw(); loop._r=G.raf=requestAnimationFrame(loop); }
function stop(){ if(!G) return; G.live=false; cancelAnimationFrame(G.raf); if(A.G&&A.G.stop===stop) A.G=null; }

/* ---------- ungli ---------- */
function pos(e){ var r=G.cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; }
function bind(cv){
  cv.addEventListener("pointerdown",function(e){
    if(!G||G.done) return; var p=pos(e); e.preventDefault();
    if(G.boom){ var bc=Math.floor((p[0]-G.bx-G.pad)/G.cs), br=Math.floor((p[1]-G.by-G.pad)/G.cs); if(bc>=0&&br>=0&&bc<N&&br<N) doBoom(br,bc); return; }
    for(var i=0;i<3;i++){ var s=G.slots[i]; if(G.tray[i]&&p[0]>=s.x&&p[0]<s.x+s.w&&p[1]>=s.y-6&&p[1]<s.y+s.h){
      if(G.rot){ G.rot=false; rotP(G.tray[i]); A.sfx("pick"); A.haptic&&A.haptic("medium"); draw(); return; }
      try{ cv.setPointerCapture(e.pointerId); }catch(x){} G.drag={i:i,p:G.tray[i],x:0,y:0,ok:false}; A.sfx("pick"); move(p); return; } }
  });
  cv.addEventListener("pointermove",function(e){ if(!G||!G.drag) return; e.preventDefault(); move(pos(e)); });
  function up(){ if(!G||!G.drag) return; var d=G.drag; G.drag=null; if(d.ok) place(d.i,d.r,d.c); else { A.sfx("error"); draw(); } }
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
}
function move(p){
  var d=G.drag, cs=G.cs, w=0, h=0; d.p.sh.forEach(function(q){ w=Math.max(w,q[1]+1); h=Math.max(h,q[0]+1); });
  d.x=p[0]-w*cs/2; d.y=p[1]-h*cs-cs*1.1;          /* ungli ke upar — dabba dikhta rahe */
  var c=Math.round((d.x-G.bx-G.pad)/cs), r=Math.round((d.y-G.by-G.pad)/cs);
  d.ok=fits(G.board,d.p.sh,r,c); d.r=r; d.c=c; draw();
}
function place(i,r0,c0){
  var p=G.tray[i]; G.tray[i]=null; A.sfx("place");
  G.pl={t0:performance.now(),ids:{}}; p.sh.forEach(function(q,qi){ G.board[(r0+q[0])*N+c0+q[1]]={c:p.c,g:qi===p.gi?p.gem:null}; G.pl.ids[(r0+q[0])*N+c0+q[1]]=qi; });
  G.score+=p.sh.length; clearLines();
  if(!G.tray.some(function(x){ return x; })) newTray();
  paintTop(); draw(); check();
}
function clearLines(){
  var rows=[], cols=[], r, c, ids={};
  for(r=0;r<N;r++) if(fullRow(G.board,r)) rows.push(r);
  for(c=0;c<N;c++) if(fullCol(G.board,c)) cols.push(c);
  var L=rows.length+cols.length;
  if(!L){ G.life++; if(G.life>=3){ G.combo=0; } return 0; }
  rows.forEach(function(rw){ for(var k=0;k<N;k++) ids[rw*N+k]=1; }); cols.forEach(function(cl){ for(var k=0;k<N;k++) ids[k*N+cl]=1; });
  var colOf={}, got={}, keep={}, ord={};
  /* v103: line ek lehar ki tarah beech se kinaron tak tootti hai */
  rows.forEach(function(rw){ for(var k=0;k<N;k++) ord[rw*N+k]=Math.min(ord[rw*N+k]==null?99:ord[rw*N+k],Math.abs(k-(N-1)/2)); }); cols.forEach(function(cl){ for(var k=0;k<N;k++) ord[k*N+cl]=Math.min(ord[k*N+cl]==null?99:ord[k*N+cl],Math.abs(k-(N-1)/2)); });
  /* khaas dabbe: bomb aas-paas, satrangi us rang ke sab; baraf/taala/patthar ek line me poore nahi toot-te */
  Object.keys(ids).forEach(function(s_){ var b0=G.board[+s_]; if(!b0||!b0.g||b0.g.charAt(0)!=="@") return; var sp=b0.g.slice(1), id0=+s_, r0=(id0/N)|0, c0=id0%N;
    if(sp==="bomb"){ for(var dr=-1;dr<=1;dr++) for(var dc=-1;dc<=1;dc++){ var rr2=r0+dr, cc2=c0+dc; if(rr2>=0&&rr2<N&&cc2>=0&&cc2<N&&G.board[rr2*N+cc2]) ids[rr2*N+cc2]=1; } A.sfx("boom"); }
    else if(sp==="rainbow"){ for(var q=0;q<N*N;q++) if(G.board[q]&&G.board[q].c===b0.c) ids[q]=1; }
    else if(sp==="star"){ G.score+=50; }
    else if(sp==="ice"||sp==="lock"){ keep[id0]=null; } else if(sp==="stone"){ keep[id0]="@ice"; } });
  Object.keys(ids).forEach(function(s_){ var id=+s_, b=G.board[id]; if(!b) return; colOf[id]=b.c; if(id in keep){ b.g=keep[id]; return; } if(b.g&&b.g.charAt(0)!=="@"){ got[b.g]=(got[b.g]||0)+1; }
    var xy=cellXY(id), col=COLS[b.c][1], dl=Math.round((ord[id]||0)*36/16.7); for(var z=0;z<7;z++) G.parts.push({x:xy[0]+G.cs/2,y:xy[1]+G.cs/2,vx:(Math.random()-0.5)*7,vy:-Math.random()*6-1,l:30+Math.random()*18,s:3+Math.random()*5,col:col,d:dl,vr:(Math.random()-.5)*.5});
    G.board[id]=null; });
  G.anims.push({t0:performance.now(),cells:Object.keys(ids).map(Number),c:colOf,o:ord});
  G.combo++; G.life=0; if(L>=2||G.combo>=3) G.shk=performance.now();
  var pts=Math.round(10*L*L*(1+0.5*(G.combo-1))); G.score+=pts;
  var gotGem=false; for(var k in got){ if(G.tg[k]!=null){ G.tg[k]=Math.max(0,G.tg[k]-got[k]); bump(k); gotGem=true; } }
  A.sfx(G.combo>=2?"combo":"clear"); if(gotGem) setTimeout(function(){ A.sfx("gem"); },160);
  var empty=G.board.every(function(x){ return !x; }), cx=G.cw/2, cy=G.by+G.bs*0.45, fs=Math.max(26,G.bs*0.09);
  if(empty){ G.score+=300; G.texts.push({m:t("Board saaf!")+" +300",x:cx,y:cy,s:fs,t0:performance.now(),col:"#4ade80"}); A.vo.say("kamaal",{force:true}); }
  else if(G.combo>=2) G.texts.push({m:G.combo+"x COMBO",x:cx,y:cy,s:fs*1.1,t0:performance.now()});
  else if(L>=3) G.texts.push({m:t("Excellent!"),x:cx,y:cy,s:fs,t0:performance.now()});
  G.texts.push({m:"+"+pts,x:cx,y:cy+fs*1.2,s:fs*0.7,t0:performance.now(),col:"#fff"});
  if(!empty&&(L>=3||G.combo>=4)) A.vo.say("supercombo");   /* bolna sirf bade combo par — baaki chhoti awaaz */
  A.haptic("heavy");
  if(G.mode==="c"&&G.best>0&&G.score>G.best&&!G.recSaid){ G.recSaid=true; A.vo.say("record",{force:true,delay:700}); A.toast("🏆 "+t("Naya record!")); }
  return L;
}
function doBoom(r,c){
  G.boom=false; A.sfx("boom"); var ids=[];
  for(var dr=-1;dr<=1;dr++) for(var dc=-1;dc<=1;dc++){ var rr_=r+dr, cc=c+dc; if(rr_>=0&&cc>=0&&rr_<N&&cc<N&&G.board[rr_*N+cc]) ids.push(rr_*N+cc); }
  var colOf={}; ids.forEach(function(id){ var b=G.board[id]; colOf[id]=b.c; if(b.g&&G.tg[b.g]!=null){ G.tg[b.g]=Math.max(0,G.tg[b.g]-1); bump(b.g); }
    var xy=cellXY(id); for(var z=0;z<6;z++) G.parts.push({x:xy[0]+G.cs/2,y:xy[1]+G.cs/2,vx:(Math.random()-0.5)*8,vy:-Math.random()*6,l:30,s:4,col:"#ff7a18"}); G.board[id]=null; });
  G.anims.push({t0:performance.now(),cells:ids,c:colOf}); paintTop(); draw(); check();
}
function easyTray(){
  var smalls=[[[0,0]],[[0,0],[0,1]],[[0,0],[1,0]]], R=G.R;
  G.tray=[0,1,2].map(function(i){ return {sh:P(smalls[i]),c:(R()*COLS.length)|0,gem:null,gi:-1}; });
}

/* ---------- jeet / haar ---------- */
function check(){
  if(G.done) return;
  if(G.mode==="m"&&Object.keys(G.tg).every(function(k){ return G.tg[k]<=0; })) return win();
  var live=G.tray.filter(function(x){ return x; });
  if(live.length&&!live.some(function(p){ return anyFit(G.board,p.sh); })) return stuck();
}
function stuck(){
  G.done=true; G.failed=true; G.hearts=Math.max(0,(G.hearts|0)-1); A.hearts(G,true); A.sfx("fail"); A.vo.say("phirse",{force:true,delay:900}); var st=load(), wrap=document.querySelector(".djw .rmcw");
  if(G.mode==="c"&&G.score>st.best){ st.best=G.score; save(st); }
  var btns=[];
  btns.push(["🔄 "+(G.mode==="m"?t("Mission dobara"):t("Naya game")),"gold",function(){ play(G.mode); }]);
  /* v98 round 3: ek baar "💥 Jagah banao" — sabse bhara 3x3 saaf + chhote dabbe, khel wahin se jaari (➕ Extra: thaila / 🪙 / ad) */
  var ov=null;
  if(!G.cont1&&A.inv) btns.unshift(["💥 "+t("Jagah banao, khel jaari"),"vio",function(){ if(!G||!G.done) return; A.inv.use("extra",G.L,function(){
      var best=-1, br=4, bc=4; for(var r=1;r<N-1;r++) for(var c=1;c<N-1;c++){ var n=0; for(var dr=-1;dr<=1;dr++) for(var dc=-1;dc<=1;dc++) if(G.board[(r+dr)*N+c+dc]) n++; if(n>best){ best=n; br=r; bc=c; } }
      try{ ov&&ov.remove(); }catch(e){} [].forEach.call(document.querySelectorAll(".djw .rmover"),function(x){ x.remove(); });
      G.cont1=true; G.done=false; G.failed=false; G.hearts=Math.min(3,(G.hearts|0)+1); A.hearts(G,true); easyTray(); doBoom(br,bc); A.toast("💥 "+t("Jagah ban gayi — khelte raho!")); },G); }]);
  ov=A.over(wrap,"😵 "+t("Jagah khatam!"),G.mode==="m"?t("Koi dabba fit nahi ho raha — ek ❤️ gaya."):(t("Score")+": "+G.score+" · "+t("Best")+": "+Math.max(st.best,G.score)),null,btns);
}
function win(){
  G.done=true; G.won=true;
  if(DYC&&A.dyWin){ A.dyWin(KEY,document.querySelector(".djw .rmcw"),"Dabba Jodo","🧱",G.hearts>=3?3:2,t("Score")+" "+G.score,menu); return; }
  var st=load(), word=null; st.lv=G.L+1; st.wins++;
  var mi=A.miles.indexOf(st.wins); if(mi>=0){ word=(A.words().dabba||[])[mi]; if(word) st.words.push({m:st.wins,w:word,at:Date.now()}); }
  save(st); A.notify("success"); A.confetti(); A.vo.pick(A.vo.WIN,{force:true,delay:250});
  var praise=["Shabaash!","Wah!","Kya baat hai!","Zabardast!","Mast!"][st.wins%5];
  A.over(document.querySelector(".djw .rmcw"),"🎉 "+t(praise),t("Mission")+" "+G.L+" "+t("pura")+" · "+t("Score")+" "+G.score+" · 🏆 "+st.wins,word,
    [["⏭ "+t("Agla mission"),"gold",function(){ A.inter(G).then(function(){ if(document.querySelector(".djw")) play("m"); }); }],["🏠 "+t("Menu"),"",function(){ menu(); }]],st.wins,t("mission"));
}
window.addEventListener("resize",function(){ if(G&&G.live&&G.cv&&document.body.contains(G.cv)){ size(); draw(); } });
(function(){ var s=document.createElement("style"); s.textContent=
".djban{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:16px;display:block;margin:2px 0 10px}.djplay{width:100%;margin-top:10px;font-size:1.05rem!important;padding:13px!important}"+
".djtop{display:flex;align-items:center;gap:8px;margin:0 0 8px}.djgems{flex:1;display:flex;gap:8px;min-width:0}"+
".djgem{display:flex;align-items:center;gap:4px;padding:4px 10px 4px 6px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}.djgem img{width:26px;height:26px}.djgem b{font-size:1rem}"+
".djgem.ok{background:rgba(34,197,94,.2);border-color:rgba(34,197,94,.6)}.djgem.hit{animation:djHit .35s}@keyframes djHit{50%{transform:scale(1.25)}}"+
".djscore{margin-left:auto;text-align:right;line-height:1.05}.djscore small{display:block;font-size:.68rem;opacity:.7}.djscore b{font-size:1.25rem;color:#ffc83d}"+
".djcw{flex:1;min-height:0;display:flex;justify-content:center;align-items:flex-start;position:relative}.djcv{touch-action:none;display:block}"+
".rmw.lt .djgem{background:rgba(124,92,255,.08);border-color:rgba(124,92,255,.2)}.rmw.lt .djscore b{color:#b45309}";
document.head.appendChild(s); })();
A.games.dabba={open:function(){ menu(); },_t:{level:level,fits:fits,anyFit:anyFit,piece:piece,get G(){ return G; },play:play,place:place,check:check,EASY:EASY,MID:MID,HARD:HARD}};
})();
