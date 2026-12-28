/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🎨 Rang Milao · Shapes — Rang Milao ke andar naye levels: chhatte (hexagon) wale board par ek rang ke do bindu jodo, poora board bharo.
   Shakal: chhatta, chhalla, 8, dil, gaanth (3 chhalle), do chhalle, batakh, machhli, kachhua, ullu, haathi… har 10va level 👑 BOSS.
   Wahi Rang Milao wali awaaz (Shabash! Zabardast!), wahi rang, wahi dark / light theme. Level phone khud banata hai (unlimited, har level ka hal pakka).
   Data sirf phone me: localStorage "asb_hx" = {lv, wins, best} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.hex) return;
var el=A.el, t=A.t, B=A.B, KEY="asb_hx", SQ3=Math.sqrt(3), G=null;
var XTRA=["#9b1c1c","#2639a8","#ff9fc4","#00a88f","#b6ff00","#8b5a2b"];
var SHAPES=["eight","cube","heart","gaanth","batakh","ring","fish","cube","chain","bird","tri","turtle","hexa","cat","cube","star","owl","gaanth","rect","elephant","butterfly","cube","rabbit","chain",
  "house","crab","cube","eight","dino","apple","ghost","rocket","cube","masjid","cup","heart","batakh","snowman","sher","cube","panda","penguin"];
var NAMES={hexa:"Chhatta",rect:"Dabba",eight:"Aath (8)",heart:"Dil",fish:"Machhli",ring:"Chhalla",bird:"Chidiya",house:"Ghar",tri:"Tikona",cat:"Billi",apple:"Seb",
  butterfly:"Titli",rocket:"Rocket",masjid:"Masjid",star:"Sitara",cup:"Cup",gaanth:"Gaanth (3 chhalle)",chain:"Do chhalle",batakh:"Batakh",turtle:"Kachhua",owl:"Ullu",
  elephant:"Haathi",rabbit:"Khargosh",crab:"Kekda",dino:"Dino",ghost:"Bhoot",snowman:"Barf ka putla",cube:"3D Dabbe 🧊",sher:"Sher",panda:"Panda",penguin:"Penguin"};
var MY_SIL={ batakh:{a:0.86,p:[["e",0.42,0.6,0.37,0.22,0],["c",0.73,0.3,0.15],["r",0.63,0.3,0.79,0.56],["p",[0.85,0.24,1.0,0.31,0.85,0.37]],["p",[0.02,0.38,0.16,0.62,0.22,0.47]],["-c",0.77,0.26,0.028]]} };
function cols(){ var p=(A.pal&&A.pal())||["#ff3b3b","#2f7bff","#22c55e","#ffd60a","#ff8a00","#22e5ff","#ff3df0","#a855f7","#c2793d","#f1f1f1","#a3e635","#fb7185"]; return p.concat(XTRA); }
function LT(){ return !!(A.lt&&A.lt()); }
function load(){ var s=A.store(KEY); s.best=s.best||0; return s; }
function body(){ return document.querySelector(".hxw .rmbody"); }
function boss(L){ return L>=10&&L%10===0; }
function back(){ A.hub(); }   /* v16.2: ab alag game — wapas games list par */
/* ---- board ki shakal (odd-q: har doosra column aadha neeche) */
function nbr(c,r){ return (c&1)?[[c+1,r],[c+1,r+1],[c,r-1],[c,r+1],[c-1,r],[c-1,r+1]]:[[c+1,r-1],[c+1,r],[c,r-1],[c,r+1],[c-1,r-1],[c-1,r]]; }
function cube(c,r){ var x=c, z=r-(c-(c&1))/2; return [x,-x-z,z]; }
function hdist(a,b){ var p=cube(a[0],a[1]), q=cube(b[0],b[1]); return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2])); }
function hexSet(n,cc,cr,out){ for(var c=cc-n;c<=cc+n;c++) for(var r=cr-n-1;r<=cr+n+1;r++) if(hdist([c,r],[cc,cr])<=n) out[c+","+r]=[c,r]; return out; }
function centre(c,r){ return [c*1.5+1,r*SQ3+((c&1)?SQ3/2:0)+SQ3/2]; }
/* chhallon wali shakal: har chhalla = (kendra, radius), motai th */
function rings(list,R0,th,set){
  var minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9; list.forEach(function(p){ minX=Math.min(minX,p[0]); maxX=Math.max(maxX,p[0]); minY=Math.min(minY,p[1]); maxY=Math.max(maxY,p[1]); });
  var pad=R0+th+2, C=Math.ceil((maxX-minX+2*pad)/1.5)+2, Rr=Math.ceil((maxY-minY+2*pad)/SQ3)+2, ox=minX-pad, oy=minY-pad;
  for(var c=0;c<C;c++) for(var r=0;r<Rr;r++){ var p=centre(c,r), x=p[0]+ox, y=p[1]+oy;
    for(var i=0;i<list.length;i++){ if(Math.abs(Math.hypot(x-list[i][0],y-list[i][1])-R0)<=th){ set[c+","+r]=[c,r]; break; } } }
  return set;
}
/* 🧊 3D dabbe: har chhatta 3 heere (upar / baayan / daayan muh) me — dabbon ka dher dikhta hai */
function cubeBoard(n,bs){
  var hx=hexSet(n,9,9,{}), poly=[], face=[], ctr=[], segs={}, V=[];
  for(var i=0;i<6;i++){ var a=Math.PI/3*i+Math.PI/6; V.push([Math.cos(a),Math.sin(a)]); }
  /* pointy-top chhatta: kone 30°,90°…; muh: upar (V3,V4,V5), daayan (V5,V0,V1), baayan (V1,V2,V3) */
  var F=[[3,4,5],[5,0,1],[1,2,3]];
  for(var k in hx){ var c=hx[k][0], r=hx[k][1], cx=r*SQ3+((c&1)?SQ3/2:0), cy=c*1.5;
    F.forEach(function(f,fi){ var pts=[[cx,cy]].concat(f.map(function(j){ return [cx+V[j][0],cy+V[j][1]]; }));
      poly.push(pts); face.push(fi); ctr.push([(pts[0][0]+pts[2][0])/2,(pts[0][1]+pts[2][1])/2]); }); }
  var RK=function(v){ return Math.round(v*1000); };
  poly.forEach(function(pts,ci){ for(var j=0;j<4;j++){ var a=pts[j], b=pts[(j+1)%4], ka=RK(a[0])+","+RK(a[1]), kb=RK(b[0])+","+RK(b[1]), key=ka<kb?ka+"|"+kb:kb+"|"+ka; (segs[key]=segs[key]||[]).push(ci); } });
  var adj=poly.map(function(){ return []; }); for(var key in segs){ var cs=segs[key]; if(cs.length===2){ adj[cs[0]].push(cs[1]); adj[cs[1]].push(cs[0]); } }
  return {k:"cube",cells:poly.map(function(_,i){ return [i,0]; }),adj:adj,boss:bs,poly:poly,face:face,ctr:ctr};
}
function shape(L){
  var k=L<=1?"hexa":(L===2?"ring":SHAPES[(L-3)%SHAPES.length]), bs=boss(L), lvl=Math.min(10,Math.floor((L-1)/4)), set={};
  if(k==="cube") return cubeBoard(Math.min(bs?4:3,2+Math.floor(lvl/3)+(bs?1:0)),bs);
  if(k==="hexa"){ hexSet(Math.min(bs?7:6,3+Math.floor(lvl/2)+(bs?1:0)),9,9,set); }
  else if(k==="ring"){ var n=Math.min(7,4+Math.floor(lvl/3)+(bs?1:0)); hexSet(n,9,9,set); var hole=hexSet(Math.max(1,n-2-(lvl>5?1:0)),9,9,{}); for(var hk in hole) delete set[hk]; }
  else if(k==="eight"){ var m=Math.min(bs?5:4,3+Math.floor(lvl/3)+(bs?1:0)); hexSet(m,9,9,set); hexSet(m,9,9+2*m,set); }
  else if(k==="gaanth"){ var R0=Math.min(bs?7.4:6.8,5.1+lvl*0.2+(bs?.8:0)), D=R0*0.72; rings([[0,-D],[D*0.866,D*0.5],[-D*0.866,D*0.5]],R0,1.15,set); }
  else if(k==="chain"){ var R1=Math.min(bs?7.2:6.6,4.8+lvl*0.2+(bs?.8:0)), D1=R1*0.8; rings([[-D1,0],[D1,0]],R1,1.2,set); }
  else if(k==="rect"){ var w=Math.min(bs?13:11,6+Math.floor(lvl/1.4)+(bs?2:0)), h=Math.min(bs?14:12,w+1); for(var c=0;c<w;c++) for(var r=0;r<h;r++) set[c+","+r]=[c,r]; }
  else if(k==="tri"){ var s=Math.min(bs?14:12,7+lvl+(bs?2:0)); for(var a=0;a<s;a++) for(var b=0;b<s-a;b++){ var x=a, z=b; var cc=x, rr=z+(x-(x&1))/2; set[cc+","+rr]=[cc,rr]; } }
  else { /* tasveer (Teer Nikalo wali ya apni) ya dil / sitara */
    var C=Math.min(bs?20:18,13+Math.floor(lvl/1.5)+(bs?3:0)), sil=MY_SIL[k]||(window.TN_SIL||{})[k], a_=sil?sil.a:(k==="heart"?0.9:1), tw=C*1.5+.5, Rr=Math.ceil(tw*a_/SQ3)+1;
    var sp=sil&&sil.star&&window.tnStarPoly?window.tnStarPoly(sil.star[0],sil.star[1],sil.star[2],sil.star[3]):null;
    for(var c2=0;c2<C;c2++) for(var r2=0;r2<Rr;r2++){ var p=centre(c2,r2), X=p[0]/tw, Y=p[1]/tw, v=false;
      if(k==="heart"){ var hx=(X*2-1)*1.25, hy=-(Y/a_*2-1)*1.25+0.3; v=Math.pow(hx*hx+hy*hy-1,3)-hx*hx*hy*hy*hy<=0; }
      else if(k==="star"){ var ang=Math.atan2(Y-.5,X-.5), rad=Math.hypot(X-.5,Y-.5), lim=.3+.2*Math.pow(Math.abs(Math.cos(2.5*ang)),3); v=rad<=lim; }
      else if(sil&&window.tnPrim){ for(var i=0;i<(sil.p||[]).length;i++){ var q=sil.p[i]; if(q[0].charAt(0)!=="-"&&window.tnPrim(q,X,Y)) v=true; }
        if(sp&&window.tnInPoly&&window.tnInPoly(X,Y,sp)) v=true;
        if(v) for(var j=0;j<(sil.p||[]).length;j++){ var q2=sil.p[j]; if(q2[0].charAt(0)==="-"&&window.tnPrim(q2,X,Y)) v=false; } }
      else v=hdist([c2,r2],[C>>1,Rr>>1])<=Math.min(C,Rr)/2;
      if(v) set[c2+","+r2]=[c2,r2]; } }
  /* sabse bada juda hua hissa */
  var keys=Object.keys(set), seen={}, best=[];
  keys.forEach(function(k0){ if(seen[k0]) return; var comp=[], st=[k0]; seen[k0]=1;
    while(st.length){ var cur=st.pop(), xy=set[cur]; comp.push(xy); nbr(xy[0],xy[1]).forEach(function(n){ var nk=n[0]+","+n[1]; if(set[nk]&&!seen[nk]){ seen[nk]=1; st.push(nk); } }); }
    if(comp.length>best.length) best=comp; });
  if(best.length<12){ best=[]; var s2=hexSet(3,9,9,{}); for(var k3 in s2) best.push(s2[k3]); k="hexa"; }
  /* even column se shuru (aadha khisakna sahi rahe) */
  var mc=1e9, mr=1e9; best.forEach(function(p){ if(p[0]<mc) mc=p[0]; if(p[1]<mr) mr=p[1]; }); if(mc&1) mc--;
  var cells=best.map(function(p){ return [p[0]-mc,p[1]-mr]; }), idx={};
  cells.sort(function(a,b){ return a[1]-b[1]||a[0]-b[0]; }); cells.forEach(function(p,i){ idx[p[0]+","+p[1]]=i; });
  var adj=cells.map(function(p){ return nbr(p[0],p[1]).map(function(n){ return idx[n[0]+","+n[1]]; }).filter(function(v){ return v!=null; }); });
  return {k:k,cells:cells,adj:adj,boss:bs};
}
/* ---- raaste banao: poora board saanp jaise lambe raaston me baanto (kam rang + lambe raaste = mushkil) */
function gen(Bd,L){
  var N=Bd.cells.length, R=A.rng(A.hash("hx"+L)), NC=cols().length, avg=Math.min(16,5.6+L*0.22+(Bd.boss?2:0)), want=Math.max(4,Math.min(NC,Math.round(N/avg)));
  for(var att=0;att<140;att++){
    var own=new Array(N), paths=[], i, order=[]; for(i=0;i<N;i++){ own[i]=-1; order.push(i); }
    for(i=N-1;i>0;i--){ var j=(R()*(i+1))|0, x=order[i]; order[i]=order[j]; order[j]=x; }
    var free=function(v){ var n=0; Bd.adj[v].forEach(function(w){ if(own[w]<0) n++; }); return n; };
    var target=Math.max(3,Math.round(N/want));
    for(var oi=0;oi<N;oi++){ var s=order[oi]; if(own[s]>=0) continue; var pid=paths.length, p=[s]; own[s]=pid;
      var lim=Math.max(2,Math.round(target*(0.6+0.9*R())));
      while(p.length<lim){ var grown=false, ends=R()<.5?[p.length-1,0]:[0,p.length-1];
        for(var e=0;e<2&&!grown;e++){ var at=ends[e], end=p[at], cand=Bd.adj[end].filter(function(w){ return own[w]<0; });
          if(!cand.length) continue; cand.sort(function(a,b){ return free(a)-free(b)+(R()-.5)*1.6; }); var nx=cand[0]; own[nx]=pid; if(at===0) p.unshift(nx); else p.push(nx); grown=true; }
        if(!grown) break; }
      paths.push(p); }
    var ok=true;
    for(var pi=0;pi<paths.length&&ok;pi++){ var P=paths[pi]; if(!P||P.length>1) continue; var s1=P[0], merged=false;
      Bd.adj[s1].forEach(function(w){ if(merged) return; var o=own[w], Q=paths[o]; if(o===pi||!Q) return; if(Q[Q.length-1]===w){ Q.push(s1); own[s1]=o; merged=true; } else if(Q[0]===w){ Q.unshift(s1); own[s1]=o; merged=true; } });
      if(merged) paths[pi]=null; else ok=false; }
    if(!ok) continue;
    paths=paths.filter(Boolean);
    var isAdj=function(a,b){ return Bd.adj[a].indexOf(b)>=0; }, guard=0;
    while(paths.length>want&&guard++<500){ var done=false;
      for(var a=0;a<paths.length&&!done;a++) for(var b=0;b<paths.length&&!done;b++){ if(a===b) continue; var X=paths[a], Y=paths[b];
        if(X.length+Y.length>Math.max(target*2.4,9)) continue;
        if(isAdj(X[X.length-1],Y[0])){ paths[a]=X.concat(Y); done=true; } else if(isAdj(X[X.length-1],Y[Y.length-1])){ paths[a]=X.concat(Y.slice().reverse()); done=true; }
        if(done) paths.splice(b,1); }
      if(!done) break; }
    var tiny=paths.filter(function(p){ return p.length<=2; }).length;
    if(tiny>Math.max(0,Math.floor(paths.length/6))&&att<120) continue;
    if(paths.length>NC) continue;
    return paths;
  }
  return null;
}
/* ---- menu (Rang Milao ke andar) */
function menu(){
  stop(); var b=body(); if(!b){ A.screen("hxw"); b=body(); } b.textContent=""; try{ if(A.art) A.art.bg(b,"bgx_dabba4"); }catch(e){}
  var wb=el("button","rmwbtn","🏅 "+t("Words")); wb.type="button"; wb.addEventListener("click",function(){ A.haptic&&A.haptic(); A.wordsSheet(); });
  b.appendChild(A.head(t("Rang Shapes"),back,wb,["rs_icon","🎨"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load();
  var bn=new Image(); bn.src="/brand/rm_shapes.webp?v=1"; bn.alt=""; bn.className="hxbn"; sc.appendChild(bn);
  var hero=el("div","hxhero"); hero.appendChild(el("b",null,"🔷 "+t("Shapes levels")));
  hero.appendChild(el("small",null,t("Chhatte wale board par ek rang ke do bindu jodo aur poora board bhar do. Har level nayi shakal — 8, 🧊 3D dabbe, dil, gaanth, batakh, machhli, kachhua…")));
  var ic=el("div","hxics"); ["⬢","🧊","◯","8","♥","☘","🦆","🐟","🐢"].forEach(function(x){ ic.appendChild(el("i",null,x)); }); hero.appendChild(ic); sc.appendChild(hero);
  var pb=B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold gmbig hxplay",function(){ play(); }); sc.appendChild(pb);
  if(A.dyBtn) A.dyBtn(KEY,sc,"Sabke liye ek hi bada board — roz khelo, streak badhao",function(dy){ play(30+dy.L,dy); });
  var lv=el("div","hxlv"); for(var n=Math.max(1,st.lv-11);n<=st.lv;n++){ (function(n){ var x=el("button","hxl"+(n===st.lv?" on":"")+(boss(n)?" bs":""),boss(n)?"👑"+n:String(n)); x.type="button"; x.addEventListener("click",function(){ play(n); }); lv.appendChild(x); })(n); } sc.appendChild(lv);
  sc.appendChild(el("p","rmfoot","🏆 "+st.wins+" "+t("jeet")+" · "+t("har 10va level 👑 BOSS — bada board, lambe raaste")));
  sc.appendChild(el("p","rmfoot",t("📱 Progress phone me save hota hai · bina net ke bhi chalta hai · level paar karke hi agla khulta hai")));
}
function stop(){ if(G){ G.live=false; try{ G.ro&&G.ro.disconnect(); }catch(e){} G=null; } if(A.G&&A.G._hx) A.G=null; }
function play(L,dy){
  var b=body(); if(!b){ A.screen("hxw"); b=body(); } var prev=G; stop(); b.textContent=""; try{ if(A.art) A.art.bg(b,"bgx_dabba4"); }catch(e){}
  var st=load(); L=L||st.lv; var L2_=(dy?L:L+2), Bd=shape(L2_), sol=gen(Bd,L2_);
  if(!sol){ Bd=shape(1); sol=gen(Bd,1); }
  var N=Bd.cells.length, dots=new Array(N); for(var i=0;i<N;i++) dots[i]=-1;
  sol.forEach(function(p,ci){ dots[p[0]]=ci; dots[p[p.length-1]]=ci; });
  G={L:L,Bd:Bd,sol:sol,dots:dots,nc:sol.length,paths:sol.map(function(){ return []; }),cur:-1,moves:0,hints:Bd.boss?2:1,done:false,live:true,hist:[],fx:null,lastC:-1,dy:dy||null};
  A.G={_hx:1,draw:function(){ draw(); },stop:function(){ stop(); }};
  var info=el("span","rminfo",(Bd.boss?"👑 ":"")+t("Level")+" "+L);
  b.appendChild(A.head(t("Rang Shapes")+" · "+t(NAMES[Bd.k]||"Shapes"),function(){ menu(); },info,["rs_icon","🎨"]));
  var bar=el("div","hxbar"); G.fl=el("span",null,""); G.mv=el("span",null,""); G.pp=el("span",null,""); bar.appendChild(G.fl); bar.appendChild(G.mv); bar.appendChild(G.pp); b.appendChild(bar);
  var wrap=el("div","rmcw hxcw"); b.appendChild(wrap); var cv=document.createElement("canvas"); cv.className="hxcv"; wrap.appendChild(cv); G.cv=cv; G.wrap=wrap;
  var bt=el("div","hxbtn"); G.bt=bt;
  bt.appendChild(B("↶ "+t("Wapas"),"",function(){ undo(); }));
  bt.appendChild(B("↺ "+t("Dobara"),"",function(){ if(G.done) return; save_(); G.paths=G.sol.map(function(){ return []; }); G.moves=0; draw(); stat(); }));
  G.hb=B("💡 "+t("Hint"),"vio",function(){ hint(); }); bt.appendChild(G.hb); if(A.inv) A.inv.tag(G.hb,"hint",L,G);
  /* v98 round 3: 🎨 Do rang — ek Power me 2 rang ke sahi raaste ek saath (thaila / 🪙 / ad) */
  if(A.en) A.en({"Do rang":"2 colours"}); if(A.inv){ var p2=B("🎨 "+t("Do rang"),"gold",function(){ if(!G||G.done) return; A.inv.use("power",L,function(){ if(!G||G.done) return false; G.hints=(G.hints|0)+2; var a=doHint(); if(a&&!G.done) doHint(); if(a){ try{ A.fx&&A.fx.ring&&A.fx.ring(innerWidth/2,innerHeight/2,"#ffd21f"); }catch(e){} } return a; },G); }); bt.appendChild(p2); A.inv.tag(p2,"power",L,G); }
  b.appendChild(bt);
  if(Bd.boss) A.toast("👑 "+t("BOSS level! Bada board, lambe raaste"));
  if(A.vo&&A.vo.say){ if(prev&&prev.done&&!prev.won) A.vo.say("phirse",{force:true}); else if(!prev||prev.won) A.vo.say("shuru"); }
  requestAnimationFrame(function(){ size(); draw(); stat(); }); bind(cv);
  /* v33.4: upar ki patti / fonts baad me load hon to jagah badalti hai — board khud fit ho */
  try{ if(window.ResizeObserver){ var g0=G, rq=0, ro=new ResizeObserver(function(){ if(rq) return; rq=requestAnimationFrame(function(){ rq=0; if(G===g0&&G.live&&document.body.contains(G.cv)){ size(); draw(); } else ro.disconnect(); }); }); ro.observe(wrap); G.ro=ro; } }catch(e){}
}
/* v33.4: board kabhi neeche ke buttons ke upar na chadhe — jitni jagah hai utna hi bada */
function size(){ if(!G||!G.cv) return; var ch=G.wrap.clientHeight||0;
  if(ch<140&&(G._szN|0)<20){ G._szN=(G._szN|0)+1; requestAnimationFrame(function(){ if(G&&G.live&&document.body.contains(G.cv)){ size(); draw(); } }); }
  try{ if(G.bt&&G.bt.parentNode){ var wr=G.wrap.getBoundingClientRect(), br=G.bt.getBoundingClientRect(); if(br.top>wr.top+100&&br.top<wr.bottom) ch=Math.min(ch,Math.floor(br.top-wr.top-8)); } }catch(e){}
  var w=G.wrap.clientWidth||340, h=ch>=140?ch:Math.min(w*1.15,Math.max(220,innerHeight*.5)), cells=G.Bd.cells;
  if(G.Bd.poly){ var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9; G.Bd.poly.forEach(function(P){ P.forEach(function(q){ mnx=Math.min(mnx,q[0]); mny=Math.min(mny,q[1]); mxx=Math.max(mxx,q[0]); mxy=Math.max(mxy,q[1]); }); });
    var s2=Math.min((w-10)/(mxx-mnx),(h-10)/(mxy-mny)); G.s=s2; G.u=s2*.5; G.ox=(w-(mxx-mnx)*s2)/2-mnx*s2; G.oy=Math.max(5,(h-(mxy-mny)*s2)/2)-mny*s2;
    G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1)); G.cv.width=Math.round(w*G.dpr); G.cv.height=Math.round(h*G.dpr); G.cv.style.width=w+"px"; G.cv.style.height=h+"px"; G.W=w; G.H=h;
    G.pt=G.Bd.ctr.map(function(q){ return [G.ox+q[0]*s2,G.oy+q[1]*s2]; }); G.ppx=G.Bd.poly.map(function(P){ return P.map(function(q){ return [G.ox+q[0]*s2,G.oy+q[1]*s2]; }); }); return; }
  var mx=0, my=0; cells.forEach(function(p){ var q=centre(p[0],p[1]); if(q[0]>mx) mx=q[0]; if(q[1]>my) my=q[1]; });
  var bw=mx+1, bh=my+SQ3/2, s=Math.min((w-8)/bw,(h-8)/bh); G.s=s; G.u=s; G.ppx=null; G.ox=(w-bw*s)/2; G.oy=Math.max(4,(h-bh*s)/2);
  G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1)); G.cv.width=Math.round(w*G.dpr); G.cv.height=Math.round(h*G.dpr); G.cv.style.width=w+"px"; G.cv.style.height=h+"px"; G.W=w; G.H=h;
  G.pt=cells.map(function(p){ var q=centre(p[0],p[1]); return [G.ox+q[0]*s,G.oy+q[1]*s]; }); }
function owner(){ var o=new Array(G.Bd.cells.length); for(var i=0;i<o.length;i++) o[i]=-1; G.paths.forEach(function(p,ci){ p.forEach(function(v){ o[v]=ci; }); }); return o; }
function complete(ci){ var p=G.paths[ci]; return p.length>=2&&G.dots[p[0]]===ci&&G.dots[p[p.length-1]]===ci&&p[0]!==p[p.length-1]; }
function stat(){ if(!G) return; var o=owner(), f=0, n=0; for(var i=0;i<o.length;i++) if(o[i]>=0) f++; for(var c=0;c<G.nc;c++) if(complete(c)) n++;
  G.fl.textContent=t("Rang")+": "+n+"/"+G.nc; G.mv.textContent=t("Chaal")+": "+G.moves; G.pp.textContent=t("Bhara")+": "+Math.round(f*100/o.length)+"%";
  if(!G.done&&n===G.nc&&f===o.length) win();
  else if(!G.done&&n===G.nc&&f<o.length&&!G.saidFill){ G.saidFill=true; A.toast("🧩 "+t("Saare rang jud gaye — ab poora board bharo!")); } }
function save_(){ G.hist.push(JSON.stringify(G.paths)); if(G.hist.length>40) G.hist.shift(); }
function undo(){ if(!G||G.done||!G.hist.length) return; G.paths=JSON.parse(G.hist.pop()); draw(); stat(); }
function hint(){ if(!G||G.done) return;
  /* v17: hint muft nahi — level jeet kar thaile me aate hain */
  var go=function(){ return doHint(); }; if(A.inv){ A.inv.use("hint",G.L,go,G); return; } if(G.hints<=0){ A.toast("💡 "+t("Is level ke hint khatam — ab khud try karo!")); return; } go(); }
function doHint(){ if(!G||G.done) return false;
  for(var ci=0;ci<G.nc;ci++){ if(JSON.stringify(G.paths[ci])===JSON.stringify(G.sol[ci])||JSON.stringify(G.paths[ci].slice().reverse())===JSON.stringify(G.sol[ci])) continue;
    save_(); var cells=G.sol[ci], set={}; cells.forEach(function(v){ set[v]=1; });
    G.paths=G.paths.map(function(p,cj){ if(cj===ci) return cells.slice(); var cut=p.length; for(var k=0;k<p.length;k++) if(set[p[k]]){ cut=k; break; } return p.slice(0,cut); });
    G.hints--; A.sfx("hint"); draw(); stat(); return true; }
  A.toast("🙂 "+t("Sab raaste sahi hain — bas board bharo!")); return false; }
function inP(x,y,P){ var ins=false; for(var i=0,j=P.length-1;i<P.length;j=i++){ var xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) ins=!ins; } return ins; }
function cellAt(x,y){ if(G.ppx){ for(var k=0;k<G.ppx.length;k++) if(inP(x,y,G.ppx[k])) return k; return -1; } var best=-1, bd=G.s*0.95; for(var i=0;i<G.pt.length;i++){ var d=Math.hypot(G.pt[i][0]-x,G.pt[i][1]-y); if(d<bd){ bd=d; best=i; } } return best; }
function bind(cv){ var down=false;
  function pos(e){ var r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*(G.W/r.width),(e.clientY-r.top)*(G.H/r.height)]; }
  cv.addEventListener("pointerdown",function(e){ if(!G||G.done) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} var p=pos(e), c=cellAt(p[0],p[1]); if(c<0) return;
    var o=owner(); if(G.dots[c]>=0){ save_(); var ci=G.dots[c]; G.paths[ci]=[c]; G.cur=ci; down=true; G.moves++; A.sfx("pick"); }
    else if(o[c]>=0){ save_(); var cj=o[c], pa=G.paths[cj], k=pa.indexOf(c); G.paths[cj]=pa.slice(0,k+1); G.cur=cj; down=true; G.moves++; A.sfx("pick"); }
    G.fx=p; G.lastC=c; draw(); stat(); });
  cv.addEventListener("pointermove",function(e){ if(!down||!G||G.done) return; var p=pos(e); G.fx=p; var c=cellAt(p[0],p[1]); if(c>=0&&c!==G.lastC){ step(c); G.lastC=c; } draw(); });
  function up(){ if(!down) return; down=false; if(G){ G.fx=null; G.cur=-1; draw(); stat(); } }
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
}
function step(c){ var ci=G.cur; if(ci<0) return; var p=G.paths[ci], last=p[p.length-1];
  var k=p.indexOf(c); if(k>=0){ G.paths[ci]=p.slice(0,k+1); return; }
  if(complete(ci)) return;
  if(G.Bd.adj[last].indexOf(c)<0){ /* tez ungli: beech ka ek khaana dhoondo */
    var mid=G.Bd.adj[last].filter(function(v){ return G.Bd.adj[v].indexOf(c)>=0&&(G.dots[v]<0||G.dots[v]===ci)&&p.indexOf(v)<0; })[0];
    if(mid==null) return; step(mid); p=G.paths[ci]; if(p[p.length-1]!==mid||complete(ci)) return; last=mid; }
  if(G.dots[c]>=0&&G.dots[c]!==ci) return;
  if(G.dots[c]===ci&&c===p[0]) return;
  for(var cj=0;cj<G.nc;cj++){ if(cj===ci) continue; var q=G.paths[cj], m=q.indexOf(c); if(m>=0) G.paths[cj]=q.slice(0,m); }
  p.push(c); if(G.dots[c]===ci){ A.sfx("place"); A.haptic&&A.haptic("medium");
    /* v104: rang jud gaya = poore raaste par chamakti lehar */ G._cd={ci:ci,t:performance.now()}; var g_=G; (function rf(){ if(G!==g_||!G._cd) return; draw(); if(performance.now()-G._cd.t<650) requestAnimationFrame(rf); else { G._cd=null; draw(); } })(); } }
/* v32: dukaan se "Heere" skin — rang ke hisaab se sahi heera */
var HXH=[["r",0],["o",23],["y",48],["l",84],["g",115],["t",174],["c",192],["b",218],["p",277],["k",324]], HXI={};
function hx32(col){ var n=parseInt(String(col).slice(1),16); if(isNaN(n)) return null; var r=(n>>16&255)/255, g=(n>>8&255)/255, b=(n&255)/255, mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn, h=0, k;
  if(mx-mn<.12) k=mx>.6?"w":"stone"; else if(mx<.62&&r>=g&&g>=b) k="br";
  else { if(mx===r) h=((g-b)/d)%6; else if(mx===g) h=(b-r)/d+2; else h=(r-g)/d+4; h=(h*60+360)%360; var best=1e9; HXH.forEach(function(e){ var dd=Math.min(Math.abs(e[1]-h),360-Math.abs(e[1]-h)); if(dd<best){ best=dd; k=e[0]; } }); }
  var im=HXI[k]; if(!im){ im=new Image(); im.onload=function(){ try{ if(G&&G.live) draw(); }catch(e){} }; im.src="/brand/s32hx"+k+".webp?v=1"; HXI[k]=im; } return im; }
function hexPath(x,cx,cy,s){ x.beginPath(); for(var i=0;i<6;i++){ var a=Math.PI/3*i; x.lineTo(cx+s*Math.cos(a),cy+s*Math.sin(a)); } x.closePath(); }
function draw(){ if(!G||!G.cv) return; var x=G.cv.getContext("2d"), s=G.u||G.s, o=owner(), lt=LT(), C=cols(); x.setTransform(G.dpr,0,0,G.dpr,0,0); x.clearRect(0,0,G.W,G.H);
  var FC=lt?["#ffffff","#ece7fb","#dcd3f6"]:["#2a2160","#1b1545","#120e30"];
  G.pt.forEach(function(p,i){ if(G.ppx){ x.beginPath(); G.ppx[i].forEach(function(q,k){ if(k) x.lineTo(q[0],q[1]); else x.moveTo(q[0],q[1]); }); x.closePath(); x.fillStyle=FC[G.Bd.face[i]]; }
    else { hexPath(x,p[0],p[1],s*0.98); var hg=x.createLinearGradient(p[0],p[1]-s,p[0],p[1]+s); if(lt){ hg.addColorStop(0,"#ffffff"); hg.addColorStop(1,"#e4dcf7"); } else { hg.addColorStop(0,"#241c52"); hg.addColorStop(1,"#0d0a24"); } x.fillStyle=hg; } x.fill();   /* v101: khaana upar se roshan, neeche gehra */
    if(o[i]>=0){ x.fillStyle=hexA(C[o[i]],complete(o[i])?(lt?.2:.26):(lt?.12:.16)+(G.ppx?.06:0)); x.fill(); }
    x.lineWidth=Math.max(1,G.s*(G.ppx?.035:.07)); x.strokeStyle=G.ppx?(lt?"rgba(80,60,150,.35)":"rgba(255,200,61,.42)"):(lt?"rgba(80,60,150,.22)":"rgba(255,200,61,.3)"); x.stroke(); });
  x.lineCap="round"; x.lineJoin="round";
  G.paths.forEach(function(p,ci){ if(p.length<2) return; x.strokeStyle=C[ci]; x.lineWidth=s*.56; x.shadowColor=C[ci]; x.shadowBlur=lt?s*.08:s*.32;
    x.beginPath(); p.forEach(function(v,k){ var q=G.pt[v]; if(k) x.lineTo(q[0],q[1]); else x.moveTo(q[0],q[1]); }); x.stroke();
    x.shadowBlur=0; x.strokeStyle="rgba(255,255,255,.35)"; x.lineWidth=s*.16; x.save(); x.translate(-s*.06,-s*.08); x.stroke(); x.restore();
    if(G._cd&&G._cd.ci===ci){ var kq=Math.min(1,(performance.now()-G._cd.t)/650); x.save(); x.globalAlpha=(1-kq)*.7; x.strokeStyle="#fff"; x.lineWidth=s*.56*(1+.9*kq); x.shadowColor=C[ci]; x.shadowBlur=s*.6; x.stroke(); x.restore(); x.shadowBlur=0; } });   /* v101: raasta ek chamakdar nali jaisa */
  x.shadowBlur=0;
  var sk=(A.skin&&A.skin("hex"))||"";
  G.dots.forEach(function(ci,i){ if(ci<0) return; var q=G.pt[i], dn=complete(ci);
    if(sk){ var hi=hx32(C[ci]); if(hi&&hi.complete&&hi.naturalWidth){ if(dn){ x.fillStyle=C[ci]; x.globalAlpha=.35; x.beginPath(); x.arc(q[0],q[1],s*.95,0,7); x.fill(); x.globalAlpha=1; } var z=s*(dn?1.5:1.38); x.drawImage(hi,q[0]-z/2,q[1]-z/2,z,z); return; } }
    /* v101: bindu ab chamakdar 3D moti — neeche chhaya, gol roshni, upar chamak */
    x.fillStyle="rgba(0,0,0,.28)"; x.beginPath(); x.ellipse(q[0],q[1]+s*.5,s*.5,s*.16,0,0,7); x.fill();
    var dg=x.createRadialGradient(q[0]-s*.2,q[1]-s*.24,s*.06,q[0],q[1],s*.62); dg.addColorStop(0,"#ffffff"); dg.addColorStop(.25,C[ci]); dg.addColorStop(1,hexA(C[ci],1)); x.fillStyle=dg; x.shadowColor=C[ci]; x.shadowBlur=lt?(dn?s*.15:0):(dn?s*.5:s*.18);
    x.beginPath(); x.arc(q[0],q[1],s*.6,0,Math.PI*2); x.fill(); x.shadowBlur=0; x.strokeStyle="rgba(0,0,0,.22)"; x.lineWidth=1.2; x.stroke();
    x.fillStyle="rgba(255,255,255,.55)"; x.beginPath(); x.ellipse(q[0]-s*.16,q[1]-s*.28,s*.2,s*.09,-.5,0,Math.PI*2); x.fill();
    if(lt&&C[ci]==="#f1f1f1"){ x.lineWidth=1; x.strokeStyle="#888"; x.beginPath(); x.arc(q[0],q[1],s*.6,0,Math.PI*2); x.stroke(); } });
  if(G.fx&&G.cur>=0){ x.globalAlpha=.28; x.fillStyle=C[G.cur]; x.beginPath(); x.arc(G.fx[0],G.fx[1],s*1.6,0,Math.PI*2); x.fill(); x.globalAlpha=1; } }
function hexA(h,a){ var n=parseInt(h.slice(1),16); return "rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")"; }
function win(){ G.done=true; G.won=true; var st=load(), L=G.L;
  if(G.dy&&A.dyWin){ A.dyWin(KEY,G.wrap,"Rang Shapes","🎨",G.hints<(G.Bd.boss?2:1)?2:3,t("Chaal")+" "+G.moves,menu); return; }
  if(L===st.lv){ st.lv=L+1; st.wins++; } st.best=Math.max(st.best||0,L); A.save(KEY,st);
  A.sfx("win"); A.confetti&&A.confetti(); if(A.vo&&A.vo.pick) A.vo.pick(A.vo.WIN,{force:true,delay:250}); A.notify&&A.notify("success");
  var praise=G.Bd.boss?"BOSS haar gaya! 👑":["Shabaash!","Wah!","Kya baat hai!","Zabardast!","Mast!"][st.wins%5];
  A.over(G.wrap,"🎉 "+t(praise),t("Level")+" "+L+" "+t("pura")+" · "+t("Chaal")+" "+G.moves+" · 🏆 "+st.wins,null,
    [["⏭ "+t("Agla level"),"gold",function(){ if(document.querySelector(".hxw")) play(L+1); }],["🎨 "+t("Rang Milao menu"),"",function(){ back(); }]],st.wins); }
addEventListener("resize",function(){ if(G&&G.live&&document.body.contains(G.cv)){ size(); draw(); } });
(function(){ var s=document.createElement("style"); s.textContent=
".hxbn{display:block;width:100%;border-radius:16px;margin:2px 0 10px;aspect-ratio:16/9;object-fit:cover}.hxhero{border-radius:18px;padding:14px;margin:4px 0 12px;background:linear-gradient(135deg,#1b1450,#3b1d8a);border:1px solid rgba(255,200,61,.35)}.hxhero b{display:block;font-size:1.08rem}.hxhero small{display:block;opacity:.82;margin-top:4px;line-height:1.35;font-size:.8rem}"+
".hxics{display:flex;gap:5px;margin-top:10px;flex-wrap:wrap}.hxics i{font-style:normal;width:26px;height:26px;display:grid;place-items:center;border-radius:8px;background:rgba(255,255,255,.1);color:#ffd23f;font-weight:900;font-size:.85rem}"+
".rmw.lt .hxhero{background:linear-gradient(135deg,#fff7df,#efe9ff);border-color:rgba(124,92,255,.25)}.rmw.lt .hxics i{background:#fff;color:#b45309}"+
".hxplay{width:100%;font-size:1.02rem!important;padding:12px!important}.hxlv{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.hxl{min-width:44px;padding:8px 6px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:inherit;font-weight:800}.hxl.on{border-color:#ffc83d;background:rgba(255,200,61,.18)}.hxl.bs{background:linear-gradient(135deg,rgba(255,61,113,.3),rgba(124,92,255,.3))}"+
".rmw.lt .hxl{border-color:rgba(80,60,150,.2);background:#fff}"+
".hxbar{display:flex;justify-content:space-between;gap:6px;font-weight:800;font-size:.82rem;margin:2px 2px 6px;opacity:.92}.hxcw{flex:1;min-height:0;display:flex;justify-content:center;align-items:flex-start;position:relative;overflow:hidden}.hxcv{touch-action:none;display:block}"+
".hxbtn{display:flex;gap:8px;margin-top:8px}.hxbtn>button{flex:1}";
document.head.appendChild(s); })();
A.games.hex={open:function(){ menu(); },_t:{shape:shape,gen:gen,get G(){ return G; },play:play,step:step,win:win,SHAPES:SHAPES}};
})();
