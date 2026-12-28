/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ✏️ Rang Milao · Ek Line — poori tasveer ek hi line me banao, koi line do baar nahi.
   Pehle 9 level haath se bani tasveerein (machhli, dil, ghar, batakh…), uske baad phone khud unlimited banata hai.
   Data sirf phone me: localStorage "asb_ln" = {lv, wins, words} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.line) return;
if(A&&A.en) A.en({"Raah":"Path","✨ Ye raasta atak jaata — shuru se sahi raah dikha raha hoon":"✨ That path gets stuck — showing the right way from the start"});
var el=A.el, t=A.t, B=A.B, KEY="asb_ln", G=null;
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; return s; }
function body(){ return document.querySelector(".lnw .rmbody"); }
function back(){ A.hub(); }   /* v16.2: ab alag game — wapas games list par */
function LT(){ return !!(A.lt&&A.lt()); }
/* tasveerein: p = points (0-10 box), e = "a-b" jode, dec = sirf sajawat (aankh) */
function ring(cx,cy,r,n,a0){ var o=[]; for(var i=0;i<n;i++){ var a=(a0||-Math.PI/2)+i*2*Math.PI/n; o.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]); } return o; }
function cyc(n,off){ var e=[]; for(var i=0;i<n;i++) e.push([off+i,off+(i+1)%n]); return e; }
var ART=[
 {n:"Machhli",e:"🐟",p:[[1,5],[4.5,2.5],[4.5,7.5],[7.5,5],[9.5,2.5],[9.5,7.5]],ed:[[0,1],[1,3],[3,2],[2,0],[3,4],[4,5],[5,3],[1,2]],dec:[[2.6,4.4]]},
 {n:"Dil",e:"❤️",p:[[5,9],[1.2,4.6],[1.6,2.2],[3.4,1.2],[5,2.8],[6.6,1.2],[8.4,2.2],[8.8,4.6]],ed:cyc(8,0).concat([[4,0]])},
 {n:"Lifafa",e:"✉️",p:[[1,2.5],[9,2.5],[9,8],[1,8],[5,5.6]],ed:[[0,1],[1,2],[2,3],[3,0],[0,4],[4,1]]},
 {n:"Ghar",e:"🏠",p:[[2,9],[8,9],[2,5],[8,5],[5,1.6]],ed:[[0,1],[0,2],[1,3],[2,3],[2,4],[3,4],[0,3],[1,2]]},
 {n:"Taara",e:"⭐",p:ring(5,5.3,4.4,5),ed:[[0,2],[2,4],[4,1],[1,3],[3,0]]},
 {n:"Naav",e:"⛵",p:[[1,6],[5,6],[9,6],[7.5,8.6],[2.5,8.6],[5,5.2],[5,0.8],[8.6,5.2],[1.6,5.2]],ed:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,5],[5,6],[6,7],[7,5],[6,8],[8,5]]},
 {n:"Ped",e:"🎄",p:[[5,0.6],[2.8,3.6],[4,3.6],[2,6.2],[4,6.2],[1.4,8],[4.2,8],[5.8,8],[8.6,8],[6,6.2],[8,6.2],[6,3.6],[7.2,3.6],[4.2,9.7],[5.8,9.7]],
  ed:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,10],[10,9],[9,12],[12,11],[11,0],[6,13],[13,14],[14,7]]},
 {n:"Batakh",e:"🦆",p:[[0.8,3.3],[2.2,2.6],[3,1.4],[4.3,1],[5.3,1.8],[5.2,3.6],[7.5,4],[9.5,3.1],[9,5.6],[7.6,7.6],[5,8.2],[2.8,7],[3.3,4.6],[2.2,3.9],[6.3,6.3]],
  ed:cyc(14,0).concat([[5,14],[14,8]]),dec:[[3.9,2.2]]},
 {n:"Taare ka Ghar",e:"🌟",p:ring(5,5.2,4.5,5),ed:[[0,2],[2,4],[4,1],[1,3],[3,0],[0,1],[1,2],[2,3],[3,4],[4,0]]}
];
function gen(L){
  /* aaine wali tasveer: aadha jaal random raaste se, doosra aadha uska aaina — hamesha ek line me ban sakti hai */
  var bs=L%10===0, R=A.rng(A.hash("ln"+L)), m=Math.min(3,2+Math.floor((L-10)/20)+(bs?1:0)), cols=2*m+1, rows=Math.min(8,4+Math.floor((L-10)/9)+(bs?1:0));
  var want=Math.min(bs?26:22,7+Math.floor((L-9)*0.4)+(bs?4:0)), best=null;
  for(var tr=0;tr<120;tr++){
    var used={}, diag={}, path=[[m,(R()*rows)|0]], cap=want+14;
    while(path.length-1<cap){ var c=path[path.length-1], opts=[];
      if(path.length-1>=want&&c[0]===m) break;
      for(var dx=-1;dx<=1;dx++) for(var dy=-1;dy<=1;dy++){ if(!dx&&!dy) continue; var nx=c[0]+dx, ny=c[1]+dy; if(nx<0||ny<0||nx>m||ny>=rows) continue;
        if(c[0]===m&&nx===m) continue; var k=ek(c[0],c[1],nx,ny); if(used[k]) continue;
        if(dx&&dy){ var sq=Math.min(c[0],nx)+","+Math.min(c[1],ny); if(diag[sq]) continue; }
        opts.push([nx,ny,dx&&dy?1:0]); }
      if(!opts.length) break;
      var pool=opts; if(path.length-1>=want){ var home=opts.filter(function(q){ return q[0]>c[0]; }); if(home.length) pool=home; }
      var o=pool[(R()*pool.length)|0]; if(o[2]&&R()<.3){ var st=pool.filter(function(q){ return !q[2]; }); if(st.length) o=st[(R()*st.length)|0]; }
      used[ek(c[0],c[1],o[0],o[1])]=1; if(o[2]) diag[Math.min(c[0],o[0])+","+Math.min(c[1],o[1])]=1; path.push([o[0],o[1]]); }
    var end=path[path.length-1]; if(end[0]!==m||path.length<4) continue;
    if(!best||path.length>best.length) best=path; if(best.length-1>=want) break; }
  if(!best) best=[[m,0],[m-1,0],[m-1,1],[m,1]];
  var idx={}, p=[], ed=[];
  function V(x,y){ var k=x+","+y; if(idx[k]==null){ idx[k]=p.length; p.push([x,y]); } return idx[k]; }
  for(var i=1;i<best.length;i++){ var a=best[i-1], b=best[i]; ed.push([V(a[0],a[1]),V(b[0],b[1])]); ed.push([V(2*m-a[0],a[1]),V(2*m-b[0],b[1])]); }
  /* beech ki ek seedhi line — do bindu "odd" ho jaate hain, ab shuruaat sochni padegi */
  var mids=p.map(function(q,ix){ return q[0]===m?ix:-1; }).filter(function(ix){ return ix>=0; }), cand=[];
  mids.forEach(function(a){ mids.forEach(function(b){ if(a<b&&Math.abs(p[a][1]-p[b][1])===1) cand.push([a,b]); }); });
  if(cand.length&&L%3!==1) ed.push(cand[(R()*cand.length)|0]);
  var sc=10/Math.max(cols-1,rows-1,1); p=p.map(function(q){ return [q[0]*sc,q[1]*sc]; });
  return {n:bs?"BOSS jaal":"Titli jaal",e:bs?"👑":"🦋",p:p,ed:ed,boss:bs};
}
function ek(a,b,c,d){ var x=a+","+b, y=c+","+d; return x<y?x+"|"+y:y+"|"+x; }
function level(L){ var art=L<=ART.length?ART[L-1]:gen(L), deg=art.p.map(function(){ return 0; }), adj=art.p.map(function(){ return []; });
  art.ed.forEach(function(e,i){ deg[e[0]]++; deg[e[1]]++; adj[e[0]].push([e[1],i]); adj[e[1]].push([e[0],i]); });
  var odd=[]; deg.forEach(function(d,i){ if(d%2) odd.push(i); });
  return {L:L,art:art,adj:adj,odd:odd,E:art.ed.length}; }

function menu(){
  stop(); var b=body(); if(!b){ A.screen("lnw"); b=body(); } b.textContent=""; try{ if(A.art) A.art.bg(b,"bgx_water4"); }catch(e){}
  b.appendChild(A.head(t("Ek Line"),back,null,["ln_icon","✏️"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load();
  var bn=new Image(); bn.src="/brand/ln_banner.webp?v=1"; bn.alt=""; bn.className="lnbn"; sc.appendChild(bn);
  var hero=el("div","lnhero"); hero.appendChild(el("b",null,"✏️ "+t("Ek Line — ungli uthaye bina")));
  hero.appendChild(el("small",null,t("Kisi bindu se shuru karo aur saari lines ek hi baar me rang do. Ek line do baar nahi chal sakti. Atak gaye? ↶ wapas lo ya 💡 sahi shuruaat dekho.")));
  var ics=el("div","lnics"); ART.forEach(function(a){ ics.appendChild(el("i",null,a.e)); }); ics.appendChild(el("i",null,"♾")); hero.appendChild(ics); sc.appendChild(hero);
  sc.appendChild(B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold lnplay",function(){ play(st.lv); }));
  if(A.dyBtn) A.dyBtn(KEY,sc,"Sabke liye ek hi jaal — roz khelo, streak badhao",function(dy){ play(30+dy.L,dy); });
  var lv=el("div","lnlv"); for(var i=Math.max(1,st.lv-11);i<=st.lv;i++){ (function(L){ var x=el("button","lnl"+(L===st.lv?" on":"")+(L%10===0?" bs":""),(L%10===0?"👑":"")+L); x.type="button"; x.addEventListener("click",function(){ play(L); }); lv.appendChild(x); })(i); } sc.appendChild(lv);
  sc.appendChild(el("p","rmfoot","🏆 "+st.wins+" "+t("jeet")+" · "+t("pehle 9 tasveerein, phir unlimited jaal · har 10va 👑 BOSS")));
  sc.appendChild(el("p","rmfoot",t("📱 Progress phone me save hota hai · bina net ke bhi chalta hai")));
}
function stop(){ if(G){ G.live=false; G=null; } if(A.G&&A.G._ln) A.G=null; }
function play(L,dy){
  var b=body(); if(!b){ A.screen("lnw"); b=body(); } stop(); b.textContent=""; try{ if(A.art) A.art.bg(b,"bgx_water4"); }catch(e){}
  var Lv=level(dy?L:L+2); G={L:L,Lv:Lv,trail:[],done:{},cur:-1,live:true,fx:null,hint:false,t0:Date.now(),undo:0,dy:dy||null};
  A.G={_ln:1,draw:function(){ draw(); },stop:function(){ stop(); }};
  var info=el("span","rminfo",(Lv.art.boss?"👑 ":"")+t("Level")+" "+L);
  b.appendChild(A.head(Lv.art.e+" "+t(Lv.art.n),function(){ menu(); },info,["ln_icon","✏️"]));
  var bar=el("div","lnbar"); G.cnt=el("span",null,""); bar.appendChild(G.cnt); bar.appendChild(el("span",null,Lv.odd.length?"🎯 "+t("shuruaat soch ke"):"🔁 "+t("kahin se bhi shuru"))); b.appendChild(bar);
  var wrap=el("div","lncw"); b.appendChild(wrap); var cv=document.createElement("canvas"); cv.className="lncv"; wrap.appendChild(cv); G.cv=cv; G.wrap=wrap;
  var bt=el("div","lnbtn");
  bt.appendChild(B("↶ "+t("Wapas"),"",function(){ undo(); }));
  var hb=B("💡 "+t("Shuruaat"),"",function(){ var go=function(){ if(G.hint) return false; G.hint=true; A.sfx("hint"); draw(); A.toast(Lv.odd.length?"💡 "+t("Chamakte bindu se shuru karo — wahi sahi hai"):"💡 "+t("Is tasveer me kahin se bhi shuru kar sakte ho")); };
    if(G.hint){ A.toast("💡 "+t("Chamakta bindu dekho — wahi shuruaat hai")); return; } if(A.inv) A.inv.use("hint",L,go,G); else go(); });
  bt.appendChild(hb); if(A.inv) A.inv.tag(hb,"hint",L,G);   /* v17: hint thaile se */
  bt.appendChild(B("↺ "+t("Dobara"),"",function(){ reset(); }));
  /* v98 round 3: ✨ Raah — agle 3 sahi kadam khud kheench deta hai (Power: thaila / 🪙 / ad). Galat raaste par ho to pehle shuru se. */
  var pw=B("✨ "+t("Raah"),"vio",function(){ if(!G||G.won) return; if(A.inv) A.inv.use("power",L,autoSteps,G); else autoSteps(); });
  bt.appendChild(pw); if(A.inv) A.inv.tag(pw,"power",L,G);
  b.appendChild(bt);
  if(Lv.art.boss) A.toast("👑 "+t("BOSS jaal! Dhyan se"));
  if(A.vo&&A.vo.say) A.vo.say("shuru");
  requestAnimationFrame(function(){ size(); draw(); }); bind(cv); stat();
}
function stat(){ if(G&&G.cnt) G.cnt.textContent="✏️ "+Object.keys(G.done).length+" / "+G.Lv.E; }
/* v98: Fleury — bacha jaal ek line me pura ho sakta hai? phir agla sahi kinara */
function remDeg(v){ return G.Lv.adj[v].filter(function(x){ return !G.done[x[1]]; }).length; }
function reach(v,skip){ var seen={}, st=[v], n=0; seen[v]=1; while(st.length){ var u=st.pop(); n++; G.Lv.adj[u].forEach(function(x){ if(G.done[x[1]]||x[1]===skip||seen[x[0]]) return; seen[x[0]]=1; st.push(x[0]); }); } return n; }
function canFinish(){ var left=G.Lv.E-Object.keys(G.done).length; if(!left) return true; if(G.cur<0) return true; if(!remDeg(G.cur)) return false;
  var odd=[], has=[]; G.Lv.art.p.forEach(function(_,i){ var d=remDeg(i); if(d) has.push(i); if(d%2) odd.push(i); });
  if(!(odd.length===0||(odd.length===2&&odd.indexOf(G.cur)>=0))) return false;
  var seen={}, stk=[G.cur]; seen[G.cur]=1; while(stk.length){ var u=stk.pop(); G.Lv.adj[u].forEach(function(x){ if(!G.done[x[1]]&&!seen[x[0]]){ seen[x[0]]=1; stk.push(x[0]); } }); }
  return has.every(function(v){ return seen[v]; }); }
function nextEdge(){ var c=G.cur, ed=G.Lv.adj[c].filter(function(x){ return !G.done[x[1]]; }); if(ed.length===1) return ed[0];
  var r0=reach(c,-1); for(var i=0;i<ed.length;i++){ if(reach(c,ed[i][1])>=r0) return ed[i]; } return ed[0]; }
function autoSteps(){ if(!G||G.won) return false;
  if(!canFinish()){ reset(); A.toast("✨ "+t("Ye raasta atak jaata — shuru se sahi raah dikha raha hoon")); }
  if(G.cur<0){ G.cur=G.Lv.odd.length?G.Lv.odd[0]:0; }
  var n=0; (function step(){ if(!G||G.won||n>=3) { draw(); return; } var e=nextEdge(); if(!e){ draw(); return; } n++; tryMove(e[0]); draw(); setTimeout(step,260); })(); return true; }
function reset(){ G.trail=[]; G.done={}; G.cur=-1; stat(); draw(); }
function undo(){ if(!G.trail.length){ G.cur=-1; draw(); return; } var x=G.trail.pop(); delete G.done[x.e]; G.cur=x.from; if(!G.trail.length&&!Object.keys(G.done).length){} G.undo++; A.sfx("pick"); stat(); draw(); }
function size(){ if(!G) return; var w=G.wrap.clientWidth||340, h=Math.max(260,G.wrap.clientHeight||w), p=G.Lv.art.p;
  var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9; p.forEach(function(q){ mnx=Math.min(mnx,q[0]); mny=Math.min(mny,q[1]); mxx=Math.max(mxx,q[0]); mxy=Math.max(mxy,q[1]); });
  var pad=28, s=Math.min((w-pad*2)/Math.max(1,mxx-mnx),(h-pad*2)/Math.max(1,mxy-mny)); G.s=s;
  G.ox=(w-(mxx-mnx)*s)/2-mnx*s; G.oy=(h-(mxy-mny)*s)/2-mny*s; G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  G.cv.width=Math.round(w*G.dpr); G.cv.height=Math.round(h*G.dpr); G.cv.style.width=w+"px"; G.cv.style.height=h+"px"; G.W=w; G.H=h;
  G.pt=p.map(function(q){ return [G.ox+q[0]*s,G.oy+q[1]*s]; });
  var mn=1e9; G.Lv.art.ed.forEach(function(e){ var a=G.pt[e[0]], b=G.pt[e[1]]; mn=Math.min(mn,Math.hypot(a[0]-b[0],a[1]-b[1])); }); G.hit=Math.max(14,Math.min(30,mn*.42)); }
function near(x,y){ var bi=-1, bd=1e9; G.pt.forEach(function(q,i){ var d=Math.hypot(q[0]-x,q[1]-y); if(d<bd){ bd=d; bi=i; } }); return bd<=G.hit*1.25?bi:-1; }
function bind(cv){ var down=false;
  function pos(e){ var r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*(G.W/r.width),(e.clientY-r.top)*(G.H/r.height)]; }
  cv.addEventListener("pointerdown",function(e){ if(!G||G.won) return; var p=pos(e), v=near(p[0],p[1]);
    if(G.cur<0){ if(v<0) return; G.cur=v; G.trail=[]; A.sfx("pick"); }
    else if(v!==G.cur){ if(v>=0&&!G.trail.length){ G.cur=v; A.sfx("pick"); } else if(v<0||!tryMove(v)){ if(Math.hypot(p[0]-G.pt[G.cur][0],p[1]-G.pt[G.cur][1])>G.hit*1.6){ A.toast("✏️ "+t("Wahi se aage badho jahan line ruki hai")); return; } } }
    down=true; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} G.fx=p; draw(); });
  cv.addEventListener("pointermove",function(e){ if(!down||!G||G.won) return; e.preventDefault(); var p=pos(e); G.fx=p;
    var c=G.pt[G.cur]; G.pt.forEach(function(q,i){ if(i!==G.cur&&Math.hypot(q[0]-p[0],q[1]-p[1])<=G.hit) tryMove(i); }); draw(); });
  function up(){ if(!down) return; down=false; if(G){ G.fx=null; draw(); } } cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up); }
function tryMove(v){ var cur=G.cur, ed=G.Lv.adj[cur].filter(function(x){ return x[0]===v; });
  /* pichhli line par wapas = undo */
  var last=G.trail[G.trail.length-1]; if(last&&last.from===v&&ed.some(function(x){ return x[1]===last.e; })){ undo(); return true; }
  var free=ed.filter(function(x){ return !G.done[x[1]]; })[0]; if(!free){ return false; }
  G.done[free[1]]=1; G.trail.push({from:cur,to:v,e:free[1]}); G.cur=v; A.sfx(G.trail.length%3?"tick":"place"); A.haptic&&A.haptic("light"); stat();
  if(Object.keys(G.done).length===G.Lv.E){ win(); return true; }
  var left=G.Lv.adj[v].some(function(x){ return !G.done[x[1]]; }); if(!left){ A.haptic&&A.haptic("heavy"); A.toast("😅 "+t("Atak gaye! ↶ Wapas lo ya ↺ Dobara")); }
  return true; }
function draw(){ if(!G||!G.cv) return; var x=G.cv.getContext("2d"), lt=LT(), s=G.s, pal=A.pal(), col=pal[(G.L*3)%pal.length]||"#ffc83d", lw=Math.max(5,Math.min(14,G.hit*.42));
  x.setTransform(G.dpr,0,0,G.dpr,0,0); x.clearRect(0,0,G.W,G.H); x.lineCap="round"; x.lineJoin="round";
  /* khaali lines */
  /* v101 (Asad: realistic): khaali lines ab andar dhansi khaanch (neeche chhaya + upar chamak), rangi line chamakdar nali, bindu dhaatu ki keel */
  [[lw+3,lt?"rgba(60,40,120,.28)":"rgba(0,0,0,.45)",0,1.5],[lw,lt?"#d9d3ee":"rgba(255,255,255,.2)",0,0],[Math.max(1.5,lw*.22),lt?"rgba(255,255,255,.8)":"rgba(255,255,255,.18)",0,-lw*.22]].forEach(function(L3){ x.strokeStyle=L3[1]; x.lineWidth=L3[0];
    G.Lv.art.ed.forEach(function(e,i){ if(G.done[i]) return; var a=G.pt[e[0]], b=G.pt[e[1]]; x.beginPath(); x.moveTo(a[0]+L3[2],a[1]+L3[3]); x.lineTo(b[0]+L3[2],b[1]+L3[3]); x.stroke(); }); });
  /* rangi hui */
  x.strokeStyle=col; x.shadowColor=col; x.shadowBlur=lt?0:lw*1.3; x.lineWidth=lw*1.05;
  if(G.trail.length){ x.beginPath(); var p0=G.pt[G.trail[0].from]; x.moveTo(p0[0],p0[1]); G.trail.forEach(function(st){ var q=G.pt[st.to]; x.lineTo(q[0],q[1]); }); x.stroke();
    x.shadowBlur=0; x.strokeStyle="rgba(255,255,255,.45)"; x.lineWidth=Math.max(1.5,lw*.28); x.save(); x.translate(0,-lw*.2); x.stroke(); x.restore();
    /* v104: kalam ki nok par chamakti roshni (kahan ho, turant dikhe) */ var tp=G.pt[G.trail[G.trail.length-1].to]; if(tp){ var tg_=x.createRadialGradient(tp[0],tp[1],0,tp[0],tp[1],lw*2.6); tg_.addColorStop(0,"rgba(255,255,255,.95)"); tg_.addColorStop(.35,col); tg_.addColorStop(1,"rgba(255,255,255,0)"); x.save(); x.globalAlpha=.9; x.fillStyle=tg_; x.beginPath(); x.arc(tp[0],tp[1],lw*2.6,0,7); x.fill(); x.restore(); } }
  x.shadowBlur=0;
  if(G.fx&&G.cur>=0){ var c=G.pt[G.cur]; x.globalAlpha=.55; x.strokeStyle=col; x.lineWidth=lw*.6; x.setLineDash([lw*.8,lw*.8]); x.beginPath(); x.moveTo(c[0],c[1]); x.lineTo(G.fx[0],G.fx[1]); x.stroke(); x.setLineDash([]); x.globalAlpha=1; }
  (G.Lv.art.dec||[]).forEach(function(d){ var q=[G.ox+d[0]*s,G.oy+d[1]*s]; x.fillStyle=lt?"#3b2b7a":"#fff"; x.beginPath(); x.arc(q[0],q[1],lw*.55,0,7); x.fill(); });
  var odd={}; G.Lv.odd.forEach(function(i){ odd[i]=1; });
  G.pt.forEach(function(q,i){ var hint=G.hint&&G.cur<0&&(G.Lv.odd.length?odd[i]:i===0);
    if(hint){ x.fillStyle="rgba(255,200,61,.35)"; x.beginPath(); x.arc(q[0],q[1],lw*2.2,0,7); x.fill(); }
    var rr_=i===G.cur?lw*1.15:lw*.72, kg=x.createRadialGradient(q[0]-rr_*.35,q[1]-rr_*.4,rr_*.1,q[0],q[1],rr_); kg.addColorStop(0,"#ffffff"); kg.addColorStop(1,i===G.cur?col:(lt?"#6d5fa8":"#b9b2dd"));
    x.fillStyle="rgba(0,0,0,.3)"; x.beginPath(); x.arc(q[0]+1,q[1]+2,rr_,0,7); x.fill(); x.fillStyle=kg; x.beginPath(); x.arc(q[0],q[1],rr_,0,7); x.fill();
    if(i===G.cur){ x.fillStyle="#fff"; x.beginPath(); x.arc(q[0],q[1],lw*.45,0,7); x.fill(); } }); }
function win(){ G.won=true; var st=load(), L=G.L, secs=Math.max(1,Math.round((Date.now()-G.t0)/1000));
  if(G.dy&&A.dyWin){ draw(); var w=G.wrap; setTimeout(function(){ if(document.body.contains(w)) A.dyWin(KEY,w,"Ek Line","✏️",G.hint?2:3,"⏱ "+secs+"s",menu); },450); return; }
  if(L===st.lv){ st.lv=L+1; st.wins++; } A.save(KEY,st); draw();
  A.sfx("win"); A.confetti&&A.confetti(); if(A.vo&&A.vo.pick) A.vo.pick(A.vo.WIN,{force:true,delay:250}); A.notify&&A.notify("success");
  var praise=G.Lv.art.boss?"BOSS jaal toot gaya! 👑":(L<=ART.length?G.Lv.art.e+" "+t(G.Lv.art.n)+" — "+t("ek hi line me!"):["Shabaash!","Ek hi line me! Wah!","Kalakaar ho!","Zabardast!"][st.wins%4]);
  setTimeout(function(){ if(!G||!document.body.contains(G.wrap)) return;
    A.over(G.wrap,"🎉 "+t(praise),t("Level")+" "+L+" "+t("pura")+" · ⏱ "+secs+"s"+(G.undo?" · ↶ "+G.undo:"")+" · 🏆 "+st.wins,null,
      [["⏭ "+t("Agla level"),"gold",function(){ if(document.querySelector(".lnw")) play(L+1); }],["🎨 "+t("Rang Milao menu"),"",function(){ back(); }]],st.wins); },450); }
addEventListener("resize",function(){ if(G&&G.live&&document.body.contains(G.cv)){ size(); draw(); } });
(function(){ var s=document.createElement("style"); s.textContent=
".lnbn{display:block;width:100%;border-radius:16px;margin:2px 0 10px;aspect-ratio:16/9;object-fit:cover;background:#120d2c}"+
".lnhero{border-radius:18px;padding:14px;margin:4px 0 12px;background:linear-gradient(135deg,#0f2c3a,#2a1a6a);border:1px solid rgba(61,214,255,.35)}.lnhero b{display:block;font-size:1.08rem}.lnhero small{display:block;opacity:.84;margin-top:4px;line-height:1.35;font-size:.8rem}"+
".lnics{display:flex;gap:5px;margin-top:10px;flex-wrap:wrap}.lnics i{font-style:normal;width:28px;height:28px;display:grid;place-items:center;border-radius:8px;background:rgba(255,255,255,.1);font-size:.95rem}"+
".lnlv{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.lnl{min-width:44px;padding:8px 6px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:inherit;font-weight:800}.lnl.on{border-color:#3dd6ff;background:rgba(61,214,255,.18)}.lnl.bs{background:linear-gradient(135deg,rgba(255,61,113,.3),rgba(124,92,255,.3))}.rmw.lt .lnl{border-color:rgba(80,60,150,.2);background:#fff}"+
".lnbar{display:flex;justify-content:space-between;gap:6px;font-weight:800;font-size:.82rem;margin:2px 2px 6px;opacity:.92}.lncw{flex:1;min-height:0;display:block;position:relative}.lncv{touch-action:none;display:block;margin:0 auto}"+
".lnbtn{display:flex;gap:8px;margin-top:8px}.lnbtn>button{flex:1;padding-left:6px!important;padding-right:6px!important}"+
".rmw.lt .lnhero{background:linear-gradient(135deg,#e6f9ff,#efe9ff)}.rmw.lt .lnics i{background:#fff}.lnplay{width:100%;font-size:1.02rem!important;padding:12px!important}";
document.head.appendChild(s); })();
A.games.line={open:function(){ menu(); },_t:{level:level,gen:gen,ART:ART,play:play,tryMove:tryMove,get G(){ return G; }}};
})();
