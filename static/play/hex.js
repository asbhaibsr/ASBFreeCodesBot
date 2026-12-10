/* 🔷 Rang Milao Hex — chhatte (hexagon) wale board par ek rang ke do bindu jodo, poora board bharo.
   Shape: chhatta, dabba, 8, chhalla, tikona, dil, chidiya, machhli, ghar, billi, rocket… har 10va level 👑 BOSS (bada board).
   Levels phone khud banata hai (unlimited, har level ka hal pakka). Data sirf phone me: localStorage "asb_hx" = {lv, wins, best} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.hex) return;
var el=A.el, t=A.t, B=A.B, KEY="asb_hx", SQ3=Math.sqrt(3), G=null;
var COL=["#ff2d2d","#2f6bff","#19c23a","#ffe600","#ff8a00","#00e5ff","#ff3df2","#9b1c1c","#9b59ff","#f4f4f4","#9aa0a6","#b6ff00","#8b5a2b","#2639a8","#ff9fc4","#00a88f"];
var SHAPES=["hexa","rect","eight","heart","fish","ring","bird","rect","house","tri","cat","hexa","apple","butterfly","eight","rocket","masjid","rect","star","cup"];
var NAMES={hexa:"Chhatta",rect:"Dabba",eight:"Aath (8)",heart:"Dil",fish:"Machhli",ring:"Chhalla",bird:"Chidiya",house:"Ghar",tri:"Tikona",cat:"Billi",apple:"Seb",butterfly:"Titli",rocket:"Rocket",masjid:"Masjid",star:"Sitara",cup:"Cup"};
function load(){ var s=A.store(KEY); s.best=s.best||0; return s; }
function body(){ return document.querySelector(".hxw .rmbody"); }
function boss(L){ return L>=10&&L%10===0; }
/* ---- board ki shakal (odd-q: har doosra column aadha neeche) */
function nbr(c,r){ return (c&1)?[[c+1,r],[c+1,r+1],[c,r-1],[c,r+1],[c-1,r],[c-1,r+1]]:[[c+1,r-1],[c+1,r],[c,r-1],[c,r+1],[c-1,r-1],[c-1,r]]; }
function cube(c,r){ var x=c, z=r-(c-(c&1))/2; return [x,-x-z,z]; }
function hdist(a,b){ var p=cube(a[0],a[1]), q=cube(b[0],b[1]); return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2])); }
function hexSet(n,cc,cr,out){ for(var c=cc-n;c<=cc+n;c++) for(var r=cr-n-1;r<=cr+n+1;r++) if(hdist([c,r],[cc,cr])<=n) out[c+","+r]=[c,r]; return out; }
function centre(c,r){ return [c*1.5+1,r*SQ3+((c&1)?SQ3/2:0)+SQ3/2]; }
function shape(L){
  var k=L<=2?"hexa":SHAPES[(L-3)%SHAPES.length], bs=boss(L), lvl=Math.min(10,Math.floor((L-1)/4)), set={};
  if(k==="hexa"){ hexSet(Math.min(bs?6:5,2+Math.floor(lvl/2)+(bs?1:0)),8,8,set); }
  else if(k==="ring"){ var n=Math.min(6,3+Math.floor(lvl/3)+(bs?1:0)); hexSet(n,8,8,set); var hole=hexSet(Math.max(1,n-2-(lvl>6?1:0)),8,8,{}); for(var hk in hole) delete set[hk]; }
  else if(k==="eight"){ var m=Math.min(4,2+Math.floor(lvl/3)+(bs?1:0)); hexSet(m,8,8,set); hexSet(m,8,8+2*m,set); }
  else if(k==="rect"){ var w=Math.min(bs?12:10,5+Math.floor(lvl/1.5)+(bs?2:0)), h=Math.min(bs?13:11,w+1); for(var c=0;c<w;c++) for(var r=0;r<h;r++) set[c+","+r]=[c,r]; }
  else if(k==="tri"){ var s=Math.min(bs?13:11,6+lvl+(bs?2:0)); for(var a=0;a<s;a++) for(var b=0;b<s-a;b++){ var x=a, z=b; var cc=x, rr=z+(x-(x&1))/2; set[cc+","+rr]=[cc,rr]; } }
  else { /* tasveer (Teer Nikalo wali) ya dil */
    var C=Math.min(bs?16:14,8+Math.floor(lvl/1.2)+(bs?3:0)), sil=(window.TN_SIL||{})[k], a_=sil?sil.a:(k==="heart"?0.9:1), tw=C*1.5+.5, Rr=Math.ceil(tw*a_/SQ3)+1;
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
  if(best.length<7){ best=[]; var s2=hexSet(2,8,8,{}); for(var k3 in s2) best.push(s2[k3]); k="hexa"; }
  /* even column se shuru (aadha khisakna sahi rahe) */
  var mc=1e9, mr=1e9; best.forEach(function(p){ if(p[0]<mc) mc=p[0]; if(p[1]<mr) mr=p[1]; }); if(mc&1) mc--;
  var cells=best.map(function(p){ return [p[0]-mc,p[1]-mr]; }), idx={};
  cells.sort(function(a,b){ return a[1]-b[1]||a[0]-b[0]; }); cells.forEach(function(p,i){ idx[p[0]+","+p[1]]=i; });
  var adj=cells.map(function(p){ return nbr(p[0],p[1]).map(function(n){ return idx[n[0]+","+n[1]]; }).filter(function(v){ return v!=null; }); });
  return {k:k,cells:cells,adj:adj,boss:bs};
}
/* ---- raaste banao: poora board saanp jaise raaston me baanto (har level ka hal pakka) */
function gen(Bd,L){
  var N=Bd.cells.length, R=A.rng(A.hash("hx"+L)), avg=Math.min(13,3.6+L*0.16+(Bd.boss?1.5:0)), want=Math.max(3,Math.min(COL.length,Math.round(N/avg)));
  for(var att=0;att<120;att++){
    var own=new Array(N), paths=[], i, order=[]; for(i=0;i<N;i++){ own[i]=-1; order.push(i); }
    for(i=N-1;i>0;i--){ var j=(R()*(i+1))|0, x=order[i]; order[i]=order[j]; order[j]=x; }
    var free=function(v){ var n=0; Bd.adj[v].forEach(function(w){ if(own[w]<0) n++; }); return n; };
    var target=Math.max(3,Math.round(N/want));
    for(var oi=0;oi<N;oi++){ var s=order[oi]; if(own[s]>=0) continue; var pid=paths.length, p=[s]; own[s]=pid;
      var lim=Math.max(2,Math.round(target*(0.55+0.9*R())));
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
    while(paths.length>want&&guard++<400){ var done=false;
      for(var a=0;a<paths.length&&!done;a++) for(var b=0;b<paths.length&&!done;b++){ if(a===b) continue; var X=paths[a], Y=paths[b];
        if(X.length+Y.length>Math.max(target*2.2,8)) continue;
        if(isAdj(X[X.length-1],Y[0])){ paths[a]=X.concat(Y); done=true; } else if(isAdj(X[X.length-1],Y[Y.length-1])){ paths[a]=X.concat(Y.slice().reverse()); done=true; }
        if(done) paths.splice(b,1); }
      if(!done) break; }
    var tiny=paths.filter(function(p){ return p.length<=2; }).length;
    if(tiny>Math.max(1,Math.floor(paths.length/5))&&att<100) continue;
    if(paths.length>COL.length) continue;
    return paths;
  }
  return null;
}
/* ---- khel */
function menu(){
  stop(); var b=body(); if(!b){ A.screen("hxw"); b=body(); } b.textContent="";
  b.appendChild(A.head(t("Rang Milao Hex"),function(){ A.hub(); },null,["rm_icon","🔷"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load();
  var hero=el("div","hxhero"); hero.appendChild(el("b",null,"🔷 "+t("Rang Milao Hex"))); hero.appendChild(el("small",null,t("Chhatte wale board par ek rang ke do bindu jodo — poora board bhar do. Har level nayi shakal: chhatta, 8, dil, chidiya, machhli, ghar…"))); sc.appendChild(hero);
  var pb=B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold gmbig hxplay",function(){ play(); }); sc.appendChild(pb);
  var lv=el("div","hxlv"); for(var n=Math.max(1,st.lv-11);n<=st.lv;n++){ (function(n){ var x=el("button","hxl"+(n===st.lv?" on":"")+(boss(n)?" bs":""),boss(n)?"👑"+n:String(n)); x.type="button"; x.addEventListener("click",function(){ play(n); }); lv.appendChild(x); })(n); } sc.appendChild(lv);
  sc.appendChild(el("p","rmfoot","🏆 "+st.wins+" "+t("jeet")+" · "+t("har 10va level 👑 BOSS — bada board")));
  sc.appendChild(el("p","rmfoot",t("📱 Progress phone me save hota hai · bina net ke bhi chalta hai")));
}
function stop(){ if(G){ G.live=false; G=null; } }
function play(L){
  var b=body(); if(!b){ A.screen("hxw"); b=body(); } stop(); b.textContent="";
  var st=load(); L=L||st.lv; var Bd=shape(L), sol=gen(Bd,L);
  if(!sol){ Bd=shape(1); sol=gen(Bd,1); }
  var N=Bd.cells.length, dots=new Array(N); for(var i=0;i<N;i++) dots[i]=-1;
  sol.forEach(function(p,ci){ dots[p[0]]=ci; dots[p[p.length-1]]=ci; });
  G={L:L,Bd:Bd,sol:sol,dots:dots,nc:sol.length,paths:sol.map(function(){ return []; }),cur:-1,moves:0,hints:Bd.boss?3:2,done:false,live:true,hist:[],fx:null,lastC:-1};
  var info=el("span","rminfo",(Bd.boss?"👑 BOSS · ":"")+t("Level")+" "+L+" · "+t(NAMES[Bd.k]||""));
  b.appendChild(A.head(t("Rang Milao Hex"),function(){ menu(); },info,["rm_icon","🔷"]));
  var bar=el("div","hxbar"); G.fl=el("span",null,""); G.mv=el("span",null,""); G.pp=el("span",null,""); bar.appendChild(G.fl); bar.appendChild(G.mv); bar.appendChild(G.pp); b.appendChild(bar);
  var wrap=el("div","rmcw hxcw"); b.appendChild(wrap); var cv=document.createElement("canvas"); cv.className="hxcv"; wrap.appendChild(cv); G.cv=cv; G.wrap=wrap;
  var bt=el("div","hxbtn");
  bt.appendChild(B("↶ "+t("Wapas"),"",function(){ undo(); }));
  bt.appendChild(B("↺ "+t("Dobara"),"",function(){ if(G.done) return; save_(); G.paths=G.sol.map(function(){ return []; }); G.moves=0; draw(); stat(); }));
  G.hb=B("💡 "+t("Hint")+" ("+G.hints+")","vio",function(){ hint(); }); bt.appendChild(G.hb);
  b.appendChild(bt);
  if(Bd.boss){ A.toast("👑 "+t("BOSS level! Bada board, zyada rang")); A.vo&&A.vo.say&&A.vo.say("boss",{force:true}); }
  else A.vo&&A.vo.say&&A.vo.say("shuru");
  requestAnimationFrame(function(){ size(); draw(); stat(); }); bind(cv);
}
function size(){ if(!G||!G.cv) return; var w=G.wrap.clientWidth||340, h=Math.max(260,G.wrap.clientHeight||w*1.2), cells=G.Bd.cells;
  var mx=0, my=0; cells.forEach(function(p){ var q=centre(p[0],p[1]); if(q[0]>mx) mx=q[0]; if(q[1]>my) my=q[1]; });
  var bw=mx+1, bh=my+SQ3/2, s=Math.min((w-8)/bw,(h-8)/bh); G.s=s; G.ox=(w-bw*s)/2; G.oy=Math.max(4,(h-bh*s)/2);
  G.dpr=Math.min(3,window.devicePixelRatio||1); G.cv.width=Math.round(w*G.dpr); G.cv.height=Math.round(h*G.dpr); G.cv.style.width=w+"px"; G.cv.style.height=h+"px"; G.W=w; G.H=h;
  G.pt=cells.map(function(p){ var q=centre(p[0],p[1]); return [G.ox+q[0]*s,G.oy+q[1]*s]; }); }
function owner(){ var o=new Array(G.Bd.cells.length); for(var i=0;i<o.length;i++) o[i]=-1; G.paths.forEach(function(p,ci){ p.forEach(function(v){ o[v]=ci; }); }); return o; }
function complete(ci){ var p=G.paths[ci]; return p.length>=2&&G.dots[p[0]]===ci&&G.dots[p[p.length-1]]===ci&&p[0]!==p[p.length-1]; }
function stat(){ if(!G) return; var o=owner(), f=0, n=0; for(var i=0;i<o.length;i++) if(o[i]>=0) f++; for(var c=0;c<G.nc;c++) if(complete(c)) n++;
  G.fl.textContent=t("Rang")+": "+n+"/"+G.nc; G.mv.textContent=t("Chaal")+": "+G.moves; G.pp.textContent=t("Bhara")+": "+Math.round(f*100/o.length)+"%";
  if(!G.done&&n===G.nc&&f===o.length) win(); }
function save_(){ G.hist.push(JSON.stringify(G.paths)); if(G.hist.length>40) G.hist.shift(); }
function undo(){ if(!G||G.done||!G.hist.length) return; G.paths=JSON.parse(G.hist.pop()); draw(); stat(); }
function hint(){ if(!G||G.done) return; if(G.hints<=0){ A.toast("💡 "+t("Is level ke hint khatam")); return; }
  for(var ci=0;ci<G.nc;ci++){ if(JSON.stringify(G.paths[ci])===JSON.stringify(G.sol[ci])||JSON.stringify(G.paths[ci].slice().reverse())===JSON.stringify(G.sol[ci])) continue;
    save_(); var cells=G.sol[ci], set={}; cells.forEach(function(v){ set[v]=1; });
    G.paths=G.paths.map(function(p,cj){ if(cj===ci) return cells.slice(); var cut=p.length; for(var k=0;k<p.length;k++) if(set[p[k]]){ cut=k; break; } return p.slice(0,cut); });
    G.hints--; G.hb.textContent="💡 "+t("Hint")+" ("+G.hints+")"; A.sfx("place"); draw(); stat(); return; } }
function cellAt(x,y){ var best=-1, bd=G.s*0.95; for(var i=0;i<G.pt.length;i++){ var d=Math.hypot(G.pt[i][0]-x,G.pt[i][1]-y); if(d<bd){ bd=d; best=i; } } return best; }
function bind(cv){ var down=false;
  function pos(e){ var r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*(G.W/r.width),(e.clientY-r.top)*(G.H/r.height)]; }
  cv.addEventListener("pointerdown",function(e){ if(!G||G.done) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} var p=pos(e), c=cellAt(p[0],p[1]); if(c<0) return;
    var o=owner(); if(G.dots[c]>=0){ save_(); var ci=G.dots[c]; G.paths[ci]=[c]; G.cur=ci; down=true; G.moves++; }
    else if(o[c]>=0){ save_(); var cj=o[c], pa=G.paths[cj], k=pa.indexOf(c); G.paths[cj]=pa.slice(0,k+1); G.cur=cj; down=true; G.moves++; }
    G.fx=p; G.lastC=c; A.haptic&&A.haptic("light"); draw(); stat(); });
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
  p.push(c); if(G.dots[c]===ci){ A.sfx("gem"); A.haptic&&A.haptic("medium"); } }
function hexPath(x,cx,cy,s){ x.beginPath(); for(var i=0;i<6;i++){ var a=Math.PI/3*i; x.lineTo(cx+s*Math.cos(a),cy+s*Math.sin(a)); } x.closePath(); }
function draw(){ if(!G||!G.cv) return; var x=G.cv.getContext("2d"), s=G.s, o=owner(); x.setTransform(G.dpr,0,0,G.dpr,0,0); x.clearRect(0,0,G.W,G.H);
  G.pt.forEach(function(p,i){ hexPath(x,p[0],p[1],s*0.97); x.fillStyle=o[i]>=0?hexA(COL[o[i]],complete(o[i])?.34:.22):"#0b0a14"; x.fill(); x.lineWidth=Math.max(1,s*.06); x.strokeStyle="#9c935a"; x.stroke(); });
  x.lineCap="round"; x.lineJoin="round";
  G.paths.forEach(function(p,ci){ if(p.length<2) return; x.strokeStyle=COL[ci]; x.lineWidth=s*.52; x.beginPath(); p.forEach(function(v,k){ var q=G.pt[v]; if(k) x.lineTo(q[0],q[1]); else x.moveTo(q[0],q[1]); }); x.stroke(); });
  G.dots.forEach(function(ci,i){ if(ci<0) return; var q=G.pt[i]; x.fillStyle=COL[ci]; x.beginPath(); x.arc(q[0],q[1],s*.58,0,Math.PI*2); x.fill(); if(ci===9){ x.lineWidth=1; x.strokeStyle="#555"; x.stroke(); } });
  if(G.fx&&G.cur>=0){ x.fillStyle=hexA(COL[G.cur],.32); x.beginPath(); x.arc(G.fx[0],G.fx[1],s*1.5,0,Math.PI*2); x.fill(); } }
function hexA(h,a){ var n=parseInt(h.slice(1),16); return "rgba("+(n>>16&255)+","+(n>>8&255)+","+(n&255)+","+a+")"; }
function win(){ G.done=true; var st=load(), L=G.L; if(L===st.lv){ st.lv=L+1; st.wins++; } st.best=Math.max(st.best||0,L); A.save(KEY,st);
  A.sfx("gem"); A.confetti&&A.confetti(); A.vo&&A.vo.say&&A.vo.say("jeet",{force:true});
  var praise=G.Bd.boss?"BOSS haar gaya! 👑":["Shabash!","Kamaal!","Zabardast!","Mast!"][(Math.random()*4)|0];
  A.over(G.wrap,"🎉 "+t(praise),t("Level")+" "+L+" "+t("pura")+" · "+t("Chaal")+" "+G.moves+" · 🏆 "+st.wins,null,
    [["⏭ "+t("Agla level"),"gold",function(){ var g=G; A.inter(g).then(function(){ if(document.querySelector(".hxw")) play(L+1); }); }],["🏠 "+t("Menu"),"",function(){ menu(); }]],st.wins); }
addEventListener("resize",function(){ if(G&&G.live&&document.body.contains(G.cv)){ size(); draw(); } });
(function(){ var s=document.createElement("style"); s.textContent=
".hxhero{border-radius:18px;padding:14px;margin:4px 0 12px;background:linear-gradient(135deg,#1b1450,#3b1d8a);border:1px solid rgba(255,255,255,.14)}.hxhero b{display:block;font-size:1.15rem}.hxhero small{display:block;opacity:.8;margin-top:4px;line-height:1.35}"+
".hxplay{width:100%;font-size:1.05rem!important;padding:13px!important}.hxlv{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.hxl{min-width:44px;padding:8px 6px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:inherit;font-weight:800}.hxl.on{border-color:#ffc83d;background:rgba(255,200,61,.18)}.hxl.bs{background:linear-gradient(135deg,rgba(255,61,113,.3),rgba(124,92,255,.3))}"+
".hxbar{display:flex;justify-content:space-between;gap:6px;font-weight:800;font-size:.86rem;margin:2px 2px 6px;opacity:.92}.hxcw{flex:1;min-height:0;display:flex;justify-content:center;align-items:flex-start;position:relative}.hxcv{touch-action:none;display:block}"+
".hxbtn{display:flex;gap:8px;margin-top:8px}.hxbtn>button{flex:1}";
document.head.appendChild(s); })();
A.games.hex={open:function(){ menu(); },_t:{shape:shape,gen:gen,get G(){ return G; },play:play,step:step,win:win}};
})();
