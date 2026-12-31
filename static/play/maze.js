/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🌀 Bhool Bhulaiya · Maze — ungli se raasta kheencho: Classic (chaukor), Gol, Tikona, Chhatta.
   Har level phone khud banata hai (unlimited, har maze ka ek hi sahi raasta), level ke saath bada hota hai.
   Data sirf phone me: localStorage "asb_mz" = {lv:{sq,circle,tri,hex}, wins, best:{}} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.maze) return;
if(A&&A.en) A.en({"Bhagao":"Scare","👻 Bhoot door bhaga — 12 sec aaram!":"👻 Ghost scared away — 12 sec rest!","🔑 Pehle chaabi lao! Darwaza band hai":"🔑 Get the key first! The door is locked","🔑 Chaabi mil gayi! Ab darwaze tak":"🔑 Got the key! Now to the door","💰 Khazana! +":"💰 Treasure! +","🔦 Mashaal! Ab zyada dikhega":"🔦 Torch! You can see further now","⏳ +8 sec!":"⏳ +8 sec!","👻 Bhoot ne pakda! 6 kadam peeche":"👻 The ghost caught you! 6 steps back","Is maze me":"In this maze","🔑 chaabi":"🔑 key","💰 khazana":"💰 treasure","👻 bhoot":"👻 ghost","🔦 mashaal":"🔦 torch","⏳ ghadi":"⏳ hourglass","Kahin bhi swipe karo — ladka usi taraf agle mod tak daudega. Ya line ke sire se ungli kheencho. 🚩 tak pahuncho! Deewar ke aar-paar nahi ja sakte.":"Swipe anywhere — the boy runs that way to the next turn. Or drag from the end of the line. Reach the 🚩! You can't pass through walls."});
var el=A.el, t=A.t, B=A.B, KEY="asb_mz", G=null, SQ3=Math.sqrt(3);
var KINDS=[["sq","⬛","Classic","Seedhi deewarein — sabse purana maze"],["circle","⭕","Gol","Chakkar wala maze — beech tak pahuncho"],["tri","🔺","Tikona","Tikon ke andar tikon"],["hex","⬢","Chhatta","Madhumakkhi ke chhatte jaisa"]];
var COLS={sq:"#ff4d4d",circle:"#ffc83d",tri:"#3dd6ff",hex:"#b56bff"};
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=s.lv||{}; s.best=s.best||{}; KINDS.forEach(function(k){ s.lv[k[0]]=Math.max(1,s.lv[k[0]]|0); }); s.wins=s.wins|0; return s; }
function save(s){ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} }
function body(){ return document.querySelector(".mzw .rmbody"); }
function back(){ A.hub(); }   /* v16.2: ab alag game */
function LT(){ return !!(A.lt&&A.lt()); }

/* ---------- shakal: har khaana = polygon. Saajhi kinare (segment) se padosi pata chalte hain */
function sq(n){ var cells=[]; for(var r=0;r<n;r++) for(var c=0;c<n;c++) cells.push({poly:[[c,r],[c+1,r],[c+1,r+1],[c,r+1]]}); return {cells:cells,start:0,end:n*n-1,openS:[[0,0],[1,0]],openE:[[n-1,n],[n,n]]}; }
function tri(n){ var cells=[], h=SQ3/2, mid=n/2, endIx=0;
  for(var i=0;i<n;i++){ var top=mid-i/2, bot=mid-(i+1)/2;
    for(var j=0;j<=i;j++){ cells.push({poly:[[top+j,i*h],[bot+j+1,(i+1)*h],[bot+j,(i+1)*h]]}); if(i===n-1&&j===Math.floor(i/2)) endIx=cells.length-1;
      if(j<i) cells.push({poly:[[top+j,i*h],[top+j+1,i*h],[bot+j+1,(i+1)*h]]}); } }
  var ec=cells[endIx].poly; return {cells:cells,start:0,end:endIx,openS:null,openE:[ec[2],ec[1]]}; }
function hex(R){ var cells=[], idx={}, cc=R, cr=R;
  function cube(c,r){ var x=c, z=r-(c-(c&1))/2; return [x,-x-z,z]; }
  function hd(a,b){ var p=cube(a[0],a[1]), q=cube(b[0],b[1]); return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2])); }
  for(var c=cc-R;c<=cc+R;c++) for(var r=cr-R-1;r<=cr+R+1;r++){ if(hd([c,r],[cc,cr])>R) continue;
    var x=c*1.5, y=r*SQ3+((c&1)?SQ3/2:0), p=[]; for(var k=0;k<6;k++){ var a=Math.PI/3*k; p.push([x+Math.cos(a),y+Math.sin(a)]); } idx[c+","+r]=cells.length; cells.push({poly:p,cr:[c,r]}); }
  var s=idx[(cc-R)+","+(cr)]!=null?idx[(cc-R)+","+cr]:0, e=idx[(cc+R)+","+cr]!=null?idx[(cc+R)+","+cr]:cells.length-1;
  var sp=cells[s].poly, ep=cells[e].poly; return {cells:cells,start:s,end:e,openS:[sp[3],sp[2]],openE:[ep[0],ep[5]]}; }
function circle(R){ var cells=[], m=[1], k, S=3;
  for(k=1;k<=R;k++){ var prev=m[k-1]; m.push(k===1?6:((2*Math.PI*k)/prev>1.7?prev*2:prev)); }
  function arc(r,a0,a1,grid){ var out=[], st=2*Math.PI/grid; for(var a=a0;a<=a1+1e-9;a+=st) out.push([r*Math.cos(a),r*Math.sin(a)]); return out; }
  var g1=m[1]*S; cells.push({poly:arc(1,0,2*Math.PI-2*Math.PI/g1,g1),c:[0,0]});
  for(k=1;k<=R;k++){ var n=m[k], gIn=m[k]*S, gOut=(k<R?m[k+1]:m[k])*S;
    for(var j=0;j<n;j++){ var a0=2*Math.PI*j/n, a1=2*Math.PI*(j+1)/n, inner=arc(k,a0,a1,gIn), outer=arc(k+1,a0,a1,gOut).reverse();
      var am=(a0+a1)/2, rm=k+.5; cells.push({poly:inner.concat(outer),c:[rm*Math.cos(am),rm*Math.sin(am)],ring:k,j:j,n:n}); } }
  var startIx=cells.length-Math.round(m[R]*.75), sc=cells[startIx]; var a0s=2*Math.PI*sc.j/sc.n, a1s=2*Math.PI*(sc.j+1)/sc.n;
  var o=arc(R+1,a0s,a1s,m[R]*S); return {cells:cells,start:startIx,end:0,openS:[o[0],o[o.length-1]],openSArc:o,openE:null}; }
function build(kind,L,seed){
  var bs=L>=10&&L%10===0, M;
  if(kind==="sq") M=sq(Math.min(bs?32:28,7+Math.floor(L*0.85)+(bs?3:0)));
  else if(kind==="tri") M=tri(Math.min(bs?26:24,8+Math.floor(L*0.9)+(bs?2:0)));
  else if(kind==="hex") M=hex(Math.min(bs?12:11,3+Math.floor(L/2)+(bs?1:0)));
  else M=circle(Math.min(bs?15:14,4+Math.floor(L/2)+(bs?1:0)));
  /* centre + padosi */
  var segs={}, R6=function(v){ return Math.round(v*1e4); }, i, j;
  M.cells.forEach(function(cl,ci){ if(!cl.c){ var sx=0,sy=0; cl.poly.forEach(function(p){ sx+=p[0]; sy+=p[1]; }); cl.c=[sx/cl.poly.length,sy/cl.poly.length]; }
    for(var k=0;k<cl.poly.length;k++){ var p=cl.poly[k], q=cl.poly[(k+1)%cl.poly.length], a=R6(p[0])+","+R6(p[1]), b=R6(q[0])+","+R6(q[1]), key=a<b?a+"|"+b:b+"|"+a;
      (segs[key]=segs[key]||{p:p,q:q,c:[]}).c.push(ci); } });
  var adj=M.cells.map(function(){ return {}; });
  for(var key in segs){ var cs=segs[key].c; if(cs.length===2&&cs[0]!==cs[1]){ adj[cs[0]][cs[1]]=1; adj[cs[1]][cs[0]]=1; } }
  M.adj=adj.map(function(o){ return Object.keys(o).map(Number); }); M.segs=segs; M.boss=bs;
  /* raasta: randomized DFS (ek hi sahi raasta) */
  var R=A.rng(A.hash("mz"+kind+L+(seed||""))), N=M.cells.length, seen=new Array(N), open={}, st=[M.start]; seen[M.start]=1;
  while(st.length){ var cur=st[st.length-1], nb=M.adj[cur].filter(function(x){ return !seen[x]; });
    if(!nb.length){ st.pop(); continue; } var nx=nb[(R()*nb.length)|0]; open[cur<nx?cur+"_"+nx:nx+"_"+cur]=1; seen[nx]=1; st.push(nx); }
  M.open=open;
  /* v16.9: ⭐ 3 sikke band galiyon (dead-end) me — dhoond ke lao to 3 star */
  var deg=M.adj.map(function(l,ci){ return l.filter(function(o){ return isOpen(M,ci,o); }).length; }), dead=[];
  for(var q=0;q<N;q++) if(deg[q]===1&&q!==M.start&&q!==M.end) dead.push(q);
  for(var q2=dead.length-1;q2>0;q2--){ var j2=(R()*(q2+1))|0, tmp=dead[q2]; dead[q2]=dead[j2]; dead[j2]=tmp; }
  M.coins=dead.slice(0,3); M.extra=dead.slice(3); if(M.coins.length<3){ var any=[]; for(var q3=1;q3<N-1;q3++) if(q3!==M.start&&q3!==M.end&&M.coins.indexOf(q3)<0) any.push(q3); while(M.coins.length<3&&any.length) M.coins.push(any.splice((R()*any.length)|0,1)[0]); }
  M.fog=!bs&&L>=5&&L%5===0;
  return M; }
function isOpen(M,a,b){ return !!M.open[a<b?a+"_"+b:b+"_"+a]; }

/* ---------- menu */
function menu(){
  stop(); var b=body(); if(!b){ A.screen("mzw"); b=body(); } b.textContent=""; try{ if(A.art) A.art.bg(b,"bgx_bhool4"); }catch(e){}
  b.appendChild(A.head(t("Bhool Maze"),back,null,["mz_icon","🌀"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load();
  var hero=el("div","mzhero"); var lg=new Image(); lg.src="/brand/mz_logo.webp?v=1"; lg.alt=""; lg.className="mzlogo"; lg.onerror=function(){ lg.remove(); }; hero.appendChild(lg); hero.appendChild(el("b",null,"🌀 "+t("Naye Maze")));
  hero.appendChild(el("small",null,t("Kahin bhi swipe karo — ladka usi taraf agle mod tak daudega. Ya line ke sire se ungli kheencho. 🚩 tak pahuncho! Deewar ke aar-paar nahi ja sakte.")));
  sc.appendChild(hero);
  /* v24: 🔥 Aaj ka Maze — sabke liye ek hi maze, roz naya */
  var PR=A.pro, dy=PR&&PR.daily?PR.daily(KEY):null;
  if(dy){ var dk=KINDS[A.hash(dy.seed)%KINDS.length], db=el("button","mzdy"+(dy.done?" ok":"")); db.type="button"; db.appendChild(el("i",null,dy.done?"✅":"🔥"));
    var dtx=el("div"); dtx.appendChild(el("b",null,t("Aaj ka Maze")+" · "+dk[1]+" "+t(dk[2]))); dtx.appendChild(el("small",null,dy.done?t("Aaj ka ho gaya! Kal naya aayega")+" · 🔥 "+dy.streak:t("Sabke liye ek hi maze — roz khelo, streak badhao")+(dy.streak?" · 🔥 "+dy.streak:""))); db.appendChild(dtx);
    db.addEventListener("click",function(){ A.haptic&&A.haptic(); play(dk[0],8+(dy.L%10),{daily:dy}); }); sc.appendChild(db); }
  /* v24: ⏱ Time Race — ghadi ke against */
  var rc=el("button","mzdy mzrace"); rc.type="button"; rc.appendChild(el("i",null,"⏱")); var rtx=el("div"); rtx.appendChild(el("b",null,t("Time Race"))); rtx.appendChild(el("small",null,t("Ghadi khatam hone se pehle 🚩 tak pahuncho! Har jeet par agla maze bada aur samay kam.")+(st.race?" · 🏆 "+st.race:""))); rc.appendChild(rtx);
  rc.addEventListener("click",function(){ A.haptic&&A.haptic(); play(KINDS[(Math.random()*KINDS.length)|0][0],3,{race:1}); }); sc.appendChild(rc);
  var gr=el("div","mzgrid");
  KINDS.forEach(function(k){ var x=el("button","mzk"); x.type="button"; x.style.setProperty("--mc",COLS[k[0]]);
    x.appendChild(el("i",null,k[1])); x.appendChild(el("b",null,t(k[2]))); x.appendChild(el("small",null,t(k[3])));
    x.appendChild(el("span",null,t("Level")+" "+st.lv[k[0]]+(st.best[k[0]]?" · ⏱ "+st.best[k[0]]+"s":"")));
    x.addEventListener("click",function(){ A.haptic&&A.haptic(); play(k[0]); }); gr.appendChild(x); });
  sc.appendChild(gr);
  sc.appendChild(el("p","rmfoot","🏆 "+st.wins+" "+t("maze paar")+" · "+t("har 10va level 👑 BOSS — sabse bada maze")));
  sc.appendChild(el("p","rmfoot",t("📱 Progress phone me save hota hai · bina net ke bhi chalta hai")));
}
function stop(){ if(G){ G.live=false; clearInterval(G.tk); cancelAnimationFrame(G.raf); G=null; } if(A.G&&A.G._mz) A.G=null; }
function play(kind,Lv,opt){ opt=opt||{};
  var b=body(); if(!b){ A.screen("mzw"); b=body(); } stop(); b.textContent=""; try{ if(A.art) A.art.bg(b,"bgx_bhool4"); }catch(e){}
  var st=load(), L=Lv||st.lv[kind], M=build(kind,(opt.daily||opt.race)?L:L+2,opt.daily?opt.daily.seed:(opt.race?"R"+Date.now():null));
  G={kind:kind,L:L,M:M,path:[M.start],done:false,live:true,t0:Date.now(),zoom:1,got:{},mt:0,opt:opt,hints:0};
  /* v44: Asad ki tasveerein — 🔑 chaabi (darwaza band), 💰 khazana, 🔦 mashaal (andhere me), ⏳ ghadi (race), 👻 bhoot (L8+) */
  var ex=(M.extra||[]).slice(), take=function(){ return ex.length?ex.shift():null; };
  M.key=(!opt.race&&L>=4&&L%2===0)?take():null; M.chest=(!opt.race&&L>=2)?take():null; M.torch=M.fog?take():null; M.glass=opt.race?take():null;
  G.items={}; if(M.key!=null) G.items.key=M.key; if(M.chest!=null) G.items.chest=M.chest; if(M.torch!=null) G.items.torch=M.torch; if(M.glass!=null) G.items.glass=M.glass;
  if(!opt.race&&!opt.daily&&L>=8&&M.cells.length>40){ var far=M.extra&&M.extra.length?M.extra[M.extra.length-1]:Math.floor(M.cells.length/2); G.ghost={c:far,p:-1,t:0,hit:0,sp:Math.max(380,820-L*12)}; }
  if(opt.race){ opt.n=opt.n||1; G.lim=Math.max(14,Math.round(M.cells.length*0.55/Math.sqrt(opt.n))); }
  A.G={_mz:1,draw:function(){ draw(); },stop:function(){ stop(); }};
  var kk=KINDS.filter(function(k){ return k[0]===kind; })[0];
  var info=el("span","rminfo",opt.daily?"🔥 "+t("Aaj ka"):(opt.race?"⏱ "+t("Race")+" "+opt.n:(M.boss?"👑 ":"")+t("Level")+" "+L));
  b.appendChild(A.head(kk[1]+" "+t(kk[2])+" Maze",function(){ menu(); },info,["mz_icon","🌀"]));
  var bar=el("div","mzbar"); G.tm=el("span",null,"⏱ 0s"); bar.appendChild(G.tm);
  var zb=el("div","mzz"); [["−",-1],["+",1]].forEach(function(x){ var bt=el("button",null,x[0]); bt.type="button"; bt.addEventListener("click",function(){ G.zoom=Math.max(1,Math.min(3,G.zoom+x[1]*.5)); size(); draw(); }); zb.appendChild(bt); }); bar.appendChild(zb);
  bar.appendChild(B("↺ "+t("Dobara"),"sm",function(){ G.path=[M.start]; draw(); }));
  /* v24: 💡 Raasta — sahi raaste ke agle kuch kadam khud chal deta hai (madad ke thaile se) */
  var hb=B("💡 "+t("Raasta"),"sm",function(){ hint(); }); bar.appendChild(hb); if(A.inv) A.inv.tag(hb,"hint",Math.max(L,3),G);
  /* v98 round 3: race me ⏳ +12 sec (Extra) · bhoot wale maze me 👻 Bhoot bhagao (Power: bhoot 12 sec ke liye door) */
  if(opt.race&&A.inv){ var xb=B("⏳ +12s","sm",function(){ if(!G||G.done) return; A.inv.use("extra",Math.max(L,5),function(){ if(!G||G.done) return false; G.lim+=12; A.sfx("coin"); A.toast("⏳ +12 sec!"); },G); }); bar.appendChild(xb); A.inv.tag(xb,"extra",Math.max(L,5),G); }
  if(G.ghost&&A.inv){ var gb=B("👻 "+t("Bhagao"),"sm",function(){ if(!G||G.done||!G.ghost) return; A.inv.use("power",L,function(){ if(!G||G.done||!G.ghost) return false; G.ghost.c=(M.extra&&M.extra.length?M.extra[M.extra.length-1]:G.ghost.c); G.ghost.p=-1; G.ghost.t=0; G.ghost.frz=Date.now()+12000; A.sfx("coin"); A.toast("👻 "+t("Bhoot door bhaga — 12 sec aaram!")); draw(); },G); }); bar.appendChild(gb); A.inv.tag(gb,"power",L,G); }
  b.appendChild(bar);
  var wrap=el("div","rmcw mzcw"); b.appendChild(wrap); var cv=document.createElement("canvas"); cv.className="mzcv"; wrap.appendChild(cv); G.cv=cv; G.wrap=wrap;
  if(M.boss) A.toast("👑 "+t("BOSS maze! Sabse bada")); else if(M.fog) A.toast("🌫 "+t("Andhera maze! Sirf aas-paas dikhega"));
  else { var it=[]; if(G.items.key!=null) it.push(t("🔑 chaabi")); if(G.items.chest!=null) it.push(t("💰 khazana")); if(G.ghost) it.push(t("👻 bhoot")); if(G.items.glass!=null) it.push(t("⏳ ghadi")); if(it.length) A.toast(t("Is maze me")+": "+it.join(" · ")); }
  G.coinEl=el("span","mzcoin","⭐ 0/"+M.coins.length); bar.insertBefore(G.coinEl,bar.children[1]);
  G.tk=setInterval(function(){ if(!G||G.done) return; var sec=Math.floor((Date.now()-G.t0)/1000);
    if(G.lim){ var left=G.lim-sec; G.tm.textContent="⏱ "+Math.max(0,left)+"s"; G.tm.classList.toggle("mzlow",left<=5); if(left<=0) lose(); }
    else G.tm.textContent="⏱ "+sec+"s"; },500);
  if(A.vo&&A.vo.say) A.vo.say("shuru");
  requestAnimationFrame(function(){ size(); draw(); }); bind(cv); frame();
}
function size(){ if(!G||!G.cv) return; var w=G.wrap.clientWidth||340, h=Math.max(280,G.wrap.clientHeight||w), M=G.M;
  var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9; M.cells.forEach(function(c){ c.poly.forEach(function(p){ if(p[0]<mnx) mnx=p[0]; if(p[1]<mny) mny=p[1]; if(p[0]>mxx) mxx=p[0]; if(p[1]>mxy) mxy=p[1]; }); });
  var bw=mxx-mnx, bh=mxy-mny, s=Math.min((w-16)/bw,(h-16)/bh)*G.zoom, cw=Math.max(w,bw*s+16), ch=Math.max(h,bh*s+16);
  G.s=s; G.ox=(cw-bw*s)/2-mnx*s; G.oy=(ch-bh*s)/2-mny*s; G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  G.cv.width=Math.round(cw*G.dpr); G.cv.height=Math.round(ch*G.dpr); G.cv.style.width=cw+"px"; G.cv.style.height=ch+"px"; G.W=cw; G.H=ch;
  G.wrap.style.overflow=G.zoom>1?"auto":"hidden"; G.bg=null; }
function P(p){ return [G.ox+p[0]*G.s,G.oy+p[1]*G.s]; }
function inPoly(x,y,poly){ var ins=false; for(var i=0,j=poly.length-1;i<poly.length;j=i++){ var xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) ins=!ins; } return ins; }
function cellAt(px,py){ var x=(px-G.ox)/G.s, y=(py-G.oy)/G.s, M=G.M, last=G.path[G.path.length-1], cand=[last].concat(M.adj[last]);
  for(var i=0;i<cand.length;i++) if(inPoly(x,y,M.cells[cand[i]].poly)) return cand[i];
  for(var k=0;k<M.cells.length;k++) if(inPoly(x,y,M.cells[k].poly)) return k; return -1; }
function bind(cv){ var down=false;
  function pos(e){ var r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*(G.W/r.width),(e.clientY-r.top)*(G.H/r.height)]; }
  cv.addEventListener("pointerdown",function(e){ if(!G||G.done) return; var p=pos(e), c=cellAt(p[0],p[1]); if(c<0){ sw={x:e.clientX,y:e.clientY,t:performance.now()}; if(G.zoom===1){ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} } return; } var k=G.path.indexOf(c);
    /* v20: sirf line ke sire (ya uske theek bagal) se kheench sakte ho — purani line chhoo jane par banda wahan kood kar nahi jata */
    var last=G.path[G.path.length-1], near=k===G.path.length-1||k===G.path.length-2||(k<0&&G.M.adj[last].indexOf(c)>=0&&isOpen(G.M,last,c));
    if(near){ down=true; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} A.sfx("pick"); if(k<0) step(c); else if(k===G.path.length-2) step(c); draw(); }
    /* v33.3 (Asad): "ladka chhoone se aage nahi badhta" — ab screen par kahin bhi swipe = ladka usi taraf agle mod/chauraahe tak daudta hai */
    else { sw={x:e.clientX,y:e.clientY,t:performance.now()}; if(G.zoom===1){ e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} } } });
  cv.addEventListener("pointermove",function(e){ if(!down||!G||G.done) return; e.preventDefault(); var p=pos(e), c=cellAt(p[0],p[1]); if(c<0) return; step(c); });
  function up(e){ down=false; if(!sw||!G||G.done){ sw=null; return; } var dx=e.clientX-sw.x, dy=e.clientY-sw.y, dt=performance.now()-sw.t; sw=null;
    if(Math.hypot(dx,dy)<16||dt>900) return; autoRun(dx,dy); }
  var sw=null; cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",function(){ down=false; sw=null; });
}
/* v38.2: laptop / desktop — Arrow ya W A S D = us taraf agle mod tak daudo */
document.addEventListener("keydown",function(e){ if(!G||G.done||!document.querySelector("body>.rmw.mzw")||document.querySelector(".sheet")) return;
  if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  var v={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code]; if(!v) return; e.preventDefault();
  if(e.repeat&&G.run) return; autoRun(v[0],v[1]); });
/* swipe ki disha me sabse seedha khula padosi chuno, phir gali khatam / chauraaha / sikka aane tak chalte raho (animation ke saath) */
function autoRun(dx,dy){ var M=G.M, path=G.path, last=path[path.length-1], c0=M.cells[last].c, best=-1, bv=.45, L=Math.hypot(dx,dy);
  M.adj[last].forEach(function(n){ if(!isOpen(M,last,n)) return; var cn=M.cells[n].c, vx=cn[0]-c0[0], vy=cn[1]-c0[1], l=Math.hypot(vx,vy)||1, d=(vx*dx+vy*dy)/(l*L); if(d>bv){ bv=d; best=n; } });
  if(best<0){ A.haptic&&A.haptic("light"); return; }
  if(G.run) clearTimeout(G.run); var prev=last, cur=best, n=0, g=G;
  (function go(){ if(G!==g||G.done) return; step(cur); n++; if(n===1) A.sfx("whoosh");
    var pl=G.path, now=pl[pl.length-1]; if(now!==cur) return;            /* deewar / ulta */
    if(cur===M.end||M.coins.indexOf(cur)>=0) return; if(G.items){ for(var ik in G.items) if(G.items[ik]===cur) return; } if(G.ghost&&G.ghost.c===cur) return;
    var outs=M.adj[cur].filter(function(x){ return x!==prev&&isOpen(M,cur,x); });
    if(outs.length!==1||n>80) return; prev=cur; cur=outs[0]; G.run=setTimeout(go,38); })(); }
function step(c){ var M=G.M, path=G.path, last=path[path.length-1]; if(c===last) return;
  var k=path.indexOf(c); if(k>=0){ if(k===path.length-2&&isOpen(M,last,c)){ path.pop(); A.sfx("pick"); draw(); } return; }
  if(M.adj[last].indexOf(c)>=0){ if(isOpen(M,last,c)){ path.push(c); G.mt=Date.now(); if(path.length%4===0) A.sfx("tick"); coin(c); item(c); draw(); if(c===M.end) tryWin(); } else { if(!G.bumpT||Date.now()-G.bumpT>500){ G.bumpT=Date.now(); A.haptic&&A.haptic("light"); if(A.fx){ var hp=scrP(M.cells[last].c); A.fx.ring(hp[0],hp[1],{r:22,w:4,color:"rgba(255,70,90,.9)",life:300}); } } } return; }
  /* tez ungli: 2 kadam door ho to beech wala khaana dhoondo */
  var mid=M.adj[last].filter(function(x){ return isOpen(M,last,x)&&path.indexOf(x)<0&&M.adj[x].indexOf(c)>=0&&isOpen(M,x,c); })[0];
  if(mid!=null){ path.push(mid,c); G.mt=Date.now(); coin(mid); coin(c); item(mid); item(c); draw(); if(c===M.end) tryWin(); } }
function tryWin(){ if(G.items&&G.items.key!=null&&!G.hasKey){ var now=Date.now(); if(!G.kt||now-G.kt>1500){ G.kt=now; A.toast(t("🔑 Pehle chaabi lao! Darwaza band hai")); A.sfx("error"); A.haptic&&A.haptic("heavy"); } return; } win(); }
function item(c){ var I=G.items; if(!I) return; var q=G.cv?scrP(G.M.cells[c].c):[0,0];
  if(I.key===c&&!G.hasKey){ G.hasKey=1; A.sfx("gift"); A.haptic&&A.haptic("medium"); A.toast(t("🔑 Chaabi mil gayi! Ab darwaze tak")); if(A.fx) A.fx.burst(q[0],q[1],{n:18,shape:"star",colors:["#ffe14a","#b6ff3a"],size:8}); }
  if(I.chest===c&&!G.chestOk){ G.chestOk=1; var n=3+Math.min(7,Math.floor(G.L/5)); if(A.coin&&A.coin.add) A.coin.add(n); A.sfx("coin"); A.haptic&&A.haptic("medium"); A.toast(t("💰 Khazana! +")+n+" 🪙"); if(A.fx){ A.fx.burst(q[0],q[1],{n:22,shape:"star",colors:["#ffd54d","#fff3a0","#a855f7"],size:9}); A.fx.text(q[0],q[1]-18,"+"+n+" 🪙",{size:22}); } }
  if(I.torch===c&&!G.torchOk){ G.torchOk=1; A.sfx("gift"); A.toast(t("🔦 Mashaal! Ab zyada dikhega")); }
  if(I.glass===c&&!G.glassOk){ G.glassOk=1; if(G.lim) G.lim+=8; A.sfx("coin"); A.toast(t("⏳ +8 sec!")); } }
function ghostStep(now){ var g=G.ghost; if(!g||G.done) return; if(g.frz&&now<g.frz) return; if(now-g.t<g.sp){ ghostHit(now); return; } g.t=now; var M=G.M;
  var outs=M.adj[g.c].filter(function(x){ return isOpen(M,g.c,x)&&x!==M.start&&x!==M.end; }), fw=outs.filter(function(x){ return x!==g.p; });
  var hero=G.path[G.path.length-1], pick=null;
  if(fw.length){ /* aadha waqt hero ki taraf jhukta hai */ if(Math.random()<.45){ var hc=M.cells[hero].c, bd=1e9; fw.forEach(function(x){ var cc=M.cells[x].c, d=Math.hypot(cc[0]-hc[0],cc[1]-hc[1]); if(d<bd){ bd=d; pick=x; } }); } else pick=fw[(Math.random()*fw.length)|0]; }
  else if(outs.length) pick=outs[0];
  if(pick!=null){ g.p=g.c; g.c=pick; g.mt=now; } ghostHit(now); }
function ghostHit(now){ var g=G.ghost; if(!g||G.done) return; var hero=G.path[G.path.length-1]; if(g.c!==hero||now-g.hit<1500||G.path.length<2) return; g.hit=now;
  G.path=G.path.slice(0,Math.max(1,G.path.length-6)); G.mt=Date.now(); A.sfx("hurt"); A.haptic&&A.haptic("heavy"); A.toast(t("👻 Bhoot ne pakda! 6 kadam peeche"));
  if(A.fx&&G.cv){ var q=scrP(G.M.cells[g.c].c); A.fx.ring(q[0],q[1],{r:30,w:5,c:"#b9a6ff"}); } }
function scrP(p){ var r=G.cv.getBoundingClientRect(), q=P(p); return [r.left+q[0]*(r.width/G.W),r.top+q[1]*(r.height/G.H)]; }
function coin(c){ var M=G.M; if(M.coins.indexOf(c)<0||G.got[c]) return; G.got[c]=1; var n=Object.keys(G.got).length; A.sfx("coin"); A.haptic&&A.haptic("medium");
  if(G.coinEl) G.coinEl.textContent="⭐ "+n+"/"+M.coins.length; if(A.fx){ var q=scrP(M.cells[c].c); A.fx.burst(q[0],q[1],{n:16,shape:"star",colors:["#ffd54d","#fff3a0","#ffb300"],size:8,speed:5,life:700}); A.fx.text(q[0],q[1]-18,"⭐ "+n+"/"+M.coins.length,{size:22}); } }
function frame(){ if(!G||!G.live) return; var g=G; g.raf=requestAnimationFrame(function(){ if(G!==g) return; var n=performance.now(); if(!g.lf||n-g.lf>32){ g.lf=n; try{ ghostStep(Date.now()); }catch(e){} draw(); } frame(); }); }
function drawStatic(){ var M=G.M, lt=LT(), wc=COLS[G.kind], s=G.s, bg=document.createElement("canvas"); bg.width=G.cv.width; bg.height=G.cv.height; var x=bg.getContext("2d");
  x.setTransform(G.dpr,0,0,G.dpr,0,0);
  var tl=SPR("mz_tile"), pat=null; try{ if(tl.complete&&tl.naturalWidth) pat=x.createPattern(tl,"repeat"); }catch(e){}
  M.cells.forEach(function(cl,i){ x.beginPath(); cl.poly.forEach(function(p,k){ var q=P(p); if(k) x.lineTo(q[0],q[1]); else x.moveTo(q[0],q[1]); }); x.closePath(); x.fillStyle=lt?"#ffffff":"#120d2c"; x.fill();
    if(pat&&!lt){ x.save(); x.globalAlpha=0.16; x.fillStyle=pat; x.fill(); x.restore(); } else if(!lt&&i%2){ x.fillStyle="rgba(255,255,255,.025)"; x.fill(); } });
  var walls=[];
  /* deewarein (3D: pehle neeche parchhai, phir chamakti deewar) */
  var ok=function(seg){ function near(a,b){ return Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6; }
    function onOpen(o){ if(!o) return false; return (near(seg.p,o[0])&&near(seg.q,o[1]))||(near(seg.p,o[1])&&near(seg.q,o[0])); }
    if(M.openSArc){ for(var i=0;i<M.openSArc.length-1;i++) if(onOpen([M.openSArc[i],M.openSArc[i+1]])) return true; }
    return onOpen(M.openS)||onOpen(M.openE); };
  for(var key in M.segs){ var sg=M.segs[key], c=sg.c; if(c.length===2&&isOpen(M,c[0],c[1])) continue; if(c.length===1&&ok(sg)) continue; walls.push([P(sg.p),P(sg.q)]); }
  var ww=Math.max(2,s*.16), off=Math.max(1.5,s*.09);
  function path(dx,dy){ x.beginPath(); walls.forEach(function(w){ x.moveTo(w[0][0]+dx,w[0][1]+dy); x.lineTo(w[1][0]+dx,w[1][1]+dy); }); }
  x.lineCap="round"; x.lineJoin="round";
  path(off,off); x.strokeStyle=lt?"rgba(40,20,90,.25)":"rgba(0,0,0,.55)"; x.lineWidth=ww; x.stroke();
  path(0,0); x.strokeStyle=lt?"#3b2b7a":wc; x.lineWidth=ww; x.shadowColor=wc; x.shadowBlur=lt?0:Math.max(3,s*.3); x.stroke(); x.shadowBlur=0;
  /* v33.1: har level alag deewar — eent, baraf, ret, lakdi, baraf-ret (asli tasveer ki banawat) */
  var WT=["brick","ice","sand","wood","snow","bricke","sandw","icee","*stone","*hedge","*candy"], wt=WT[((G.L|0)+["sq","circle","tri","hex"].indexOf(G.kind))%WT.length], wi=SPR(wt.charAt(0)==="*"?"mz_wall_"+wt.slice(1):"s32bt_"+wt);
  if(wi.complete&&wi.naturalWidth){ try{ var wp=x.createPattern(wi,"repeat"), sc=Math.max(.12,ww*1.6/wi.naturalWidth); if(wp.setTransform) wp.setTransform(new DOMMatrix([sc,0,0,sc,0,0])); path(0,0); x.strokeStyle=wp; x.lineWidth=ww; x.globalAlpha=lt?.55:.85; x.stroke(); x.globalAlpha=1; }catch(e){} }
  else if(!wi._w){ wi._w=1; wi.addEventListener("load",function(){ if(G&&G.live){ try{ drawStatic(); }catch(e){} } }); }
  path(-ww*.18,-ww*.18); x.strokeStyle="rgba(255,255,255,"+(lt?.35:.42)+")"; x.lineWidth=Math.max(1,ww*.3); x.stroke();
  G.bg=bg; }
function draw(){ if(!G||!G.cv) return; var x=G.cv.getContext("2d"), M=G.M, lt=LT(), s=G.s, now=performance.now();
  if(!G.bg) drawStatic();
  x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,G.cv.width,G.cv.height); x.drawImage(G.bg,0,0); x.setTransform(G.dpr,0,0,G.dpr,0,0);
  /* ⭐ sikke */
  var cn=SPR("mz_coin"), cs=Math.max(12,s*.7);
  M.coins.forEach(function(ci){ if(G.got[ci]) return; var q=P(M.cells[ci].c), bob=Math.sin(now/260+ci)*cs*.08;
    x.save(); x.shadowColor="#ffd54d"; x.shadowBlur=lt?0:cs*.6; if(cn.complete&&cn.naturalWidth) x.drawImage(cn,q[0]-cs/2,q[1]-cs/2+bob,cs,cs); else { x.fillStyle="#ffd54d"; x.beginPath(); x.arc(q[0],q[1]+bob,cs*.35,0,7); x.fill(); } x.restore(); });
  /* v44: 👣 pairon ke nishaan, 🔑 💰 🔦 ⏳ cheezein, 👻 bhoot */
  var ft=SPR("mz_foot"), fs=Math.max(8,s*.42);
  if(ft.complete&&ft.naturalWidth&&G.path.length>2){ x.save(); x.globalAlpha=lt?.35:.28; for(var fi=1;fi<G.path.length-1;fi+=2){ var fa=P(M.cells[G.path[fi-1]].c), fb=P(M.cells[G.path[fi]].c), an=Math.atan2(fb[1]-fa[1],fb[0]-fa[0])+Math.PI/2;
      x.save(); x.translate(fb[0],fb[1]); x.rotate(an); x.drawImage(ft,-fs*.4+(fi%4?fs*.18:-fs*.18),-fs/2,fs*.8,fs); x.restore(); } x.restore(); }
  var IS={key:"mz_key",chest:"mz_chest",torch:"mz_torch",glass:"mz_glass"}, isz=Math.max(14,s*.85);
  if(G.items) Object.keys(G.items).forEach(function(k){ if((k==="key"&&G.hasKey)||(k==="chest"&&G.chestOk)||(k==="torch"&&G.torchOk)||(k==="glass"&&G.glassOk)) return; var im=SPR(IS[k]), q=P(M.cells[G.items[k]].c), bob=Math.sin(now/240+q[0])*isz*.07;
    x.save(); x.shadowColor=k==="key"?"#b6ff3a":"#ffd54d"; x.shadowBlur=lt?0:isz*.5; if(im.complete&&im.naturalWidth){ var ir=im.naturalWidth/im.naturalHeight; x.drawImage(im,q[0]-isz*ir/2,q[1]-isz/2+bob,isz*ir,isz); } else { x.font=Math.round(isz*.8)+"px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText({key:"🔑",chest:"💰",torch:"🔦",glass:"⏳"}[k],q[0],q[1]+bob); } x.restore(); });
  /* raasta: chamakti line + chalti roshni */
  var lw=Math.max(3,s*(G.kind==="circle"?.42:.38));
  x.lineCap="round"; x.lineJoin="round"; x.beginPath(); G.path.forEach(function(ci,k){ var q=P(M.cells[ci].c); if(k) x.lineTo(q[0],q[1]); else x.moveTo(q[0],q[1]); });
  x.strokeStyle="#22e07a"; x.lineWidth=lw; x.shadowColor="#22e07a"; x.shadowBlur=lt?0:lw*.8; x.stroke(); x.shadowBlur=0;
  if(G.path.length>1){ x.save(); x.setLineDash([lw*.6,lw*2.2]); x.lineDashOffset=-now/28; x.strokeStyle="rgba(220,255,235,.85)"; x.lineWidth=lw*.38; x.stroke(); x.restore(); }
  var sp=P(M.cells[M.start].c), ep=P(M.cells[M.end].c), r=Math.max(5,s*.3);
  x.fillStyle="#22e07a"; x.beginPath(); x.arc(sp[0],sp[1],r,0,7); x.fill();
  var dr=SPR("mz_door"), hs=Math.max(18,s*1.05);
  /* v104: darwaze par dhadakti roshni (door se dikhe kidhar jaana hai) */ var bp=.5+.5*Math.sin(now/260), bgr=x.createRadialGradient(ep[0],ep[1],hs*.2,ep[0],ep[1],hs*(1.1+bp*.5)); bgr.addColorStop(0,"rgba(253,224,71,"+(.45+bp*.25)+")"); bgr.addColorStop(1,"rgba(253,224,71,0)");
  x.save(); x.globalCompositeOperation="lighter"; x.fillStyle=bgr; x.beginPath(); x.arc(ep[0],ep[1],hs*(1.1+bp*.5),0,7); x.fill(); x.restore();
  if(dr.complete&&dr.naturalWidth){ x.drawImage(dr,ep[0]-hs/2,ep[1]-hs/2,hs,hs); if(G.items&&G.items.key!=null&&!G.hasKey){ var kk2=SPR("mz_key"), ks=hs*.5; x.save(); x.globalAlpha=.9; x.fillStyle="rgba(0,0,0,.55)"; x.beginPath(); x.arc(ep[0]+hs*.32,ep[1]-hs*.32,ks*.55,0,7); x.fill(); if(kk2.complete&&kk2.naturalWidth) x.drawImage(kk2,ep[0]+hs*.32-ks/2,ep[1]-hs*.32-ks/2,ks,ks); else { x.fillStyle="#fff"; x.fillText("🔒",ep[0]+hs*.32,ep[1]-hs*.32); } x.restore(); } } else { x.font=Math.round(Math.max(14,s*.75))+"px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("🚩",ep[0],ep[1]); }
  var pi=G.path.length, hp=P(M.cells[G.path[pi-1]].c), pv=pi>1?P(M.cells[G.path[pi-2]].c):hp, dx=hp[0]-pv[0], dy=hp[1]-pv[1];
  var hn=Math.abs(dx)>Math.abs(dy)?(dx>0?"mz_hero_r":"mz_hero_l"):(dy<0?"mz_hero_u":"mz_hero_d"), hi=SPR(hn);
  if(hi.complete&&hi.naturalWidth){ var hr=hi.naturalWidth/hi.naturalHeight, hh=Math.max(20,s*1.15), mv=Math.max(0,1-(Date.now()-G.mt)/220), sq_=1+Math.sin(mv*Math.PI)*0.12, bb=Math.sin(now/300)*hh*.03;
    x.save(); x.fillStyle="rgba(0,0,0,.3)"; x.beginPath(); x.ellipse(hp[0],hp[1]+hh*.36,hh*hr*.32,hh*.08,0,0,7); x.fill(); x.restore();
    x.drawImage(hi,hp[0]-hh*hr/2*(2-sq_),hp[1]-hh*0.62*sq_+bb,hh*hr*(2-sq_),hh*sq_); }
  else { x.fillStyle="#fff"; x.beginPath(); x.arc(hp[0],hp[1],r*.8,0,7); x.fill(); x.fillStyle="#22e07a"; x.beginPath(); x.arc(hp[0],hp[1],r*.45,0,7); x.fill(); }
  if(G.ghost){ var gh=SPR("mz_ghost"), gq=P(M.cells[G.ghost.c].c), gs=Math.max(16,s*1.05), gf=Math.sin(now/200)*gs*.08;
    x.save(); x.globalAlpha=.88; x.shadowColor="#b9a6ff"; x.shadowBlur=lt?0:gs*.6; if(gh.complete&&gh.naturalWidth){ var gr2=gh.naturalWidth/gh.naturalHeight; x.drawImage(gh,gq[0]-gs*gr2/2,gq[1]-gs*.6+gf,gs*gr2,gs); } else { x.font=Math.round(gs*.8)+"px serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("👻",gq[0],gq[1]+gf); } x.restore(); }
  if(M.fog&&!G.done){ /* v115 (Asad: "kuch dikhta nahi"): roshni board ke hisaab se badi + bahar ki deewarein halki dikhti rahein (pura andhera nahi) */
    var fr=Math.max(110,s*4.5,Math.min(G.W,G.H)*.3)*(G.torchOk?1.6:1)*(1+Math.sin(now/400)*.03), gd=x.createRadialGradient(hp[0],hp[1],fr*.45,hp[0],hp[1],fr);
    gd.addColorStop(0,"rgba(5,3,15,0)"); gd.addColorStop(.7,lt?"rgba(30,20,60,.55)":"rgba(5,3,15,.6)"); gd.addColorStop(1,lt?"rgba(30,20,60,.72)":"rgba(5,3,15,.78)"); x.fillStyle=gd; x.fillRect(0,0,G.W,G.H);
    x.save(); x.globalAlpha=.55+Math.sin(now/250)*.2; if(dr.complete&&dr.naturalWidth) x.drawImage(dr,ep[0]-hs/2,ep[1]-hs/2,hs,hs); x.restore();
    var fg=SPR("mz_fog"); if(fg.complete&&fg.naturalWidth){ x.save(); x.globalAlpha=lt?.35:.22; for(var fc=0;fc<4;fc++){ var fw2=Math.max(90,G.W*.42), fx2=((now/60+fc*G.W*.37)%(G.W+fw2))-fw2, fy2=G.H*(.12+fc*.23); x.drawImage(fg,fx2,fy2,fw2,fw2*fg.naturalHeight/fg.naturalWidth); } x.restore(); }
    if(G.items&&G.items.torch!=null&&!G.torchOk){ var tq=P(M.cells[G.items.torch].c), ti=SPR("mz_torch"); x.save(); x.globalAlpha=.6+Math.sin(now/180)*.3; if(ti.complete&&ti.naturalWidth) x.drawImage(ti,tq[0]-isz*.35,tq[1]-isz/2,isz*.7,isz); x.restore(); } } }
var SPRC={};
function SPR(n){ if(!SPRC[n]){ var i=new Image(); i.src="/brand/"+n+".webp?v=1"; i.onload=function(){ try{ if(G&&G.live){ G.bg=null; draw(); } }catch(e){} }; SPRC[n]=i; } return SPRC[n]; }
/* v24: sahi raasta (start se end) — BFS khule raston par */
function solve(M,to){ var T=to==null?M.end:to, prev={}, q=[M.start]; prev[M.start]=-1; while(q.length){ var c=q.shift(); if(c===T) break; M.adj[c].forEach(function(n){ if(prev[n]===undefined&&isOpen(M,c,n)){ prev[n]=c; q.push(n); } }); }
  var out=[], c2=T; while(c2!==-1&&c2!==undefined){ out.unshift(c2); c2=prev[c2]; } return out; }
function hint(){ if(!G||G.done) return; var go=function(){ var M=G.M, needK=G.items&&G.items.key!=null&&!G.hasKey, sol=needK?solve(M,M.key):(G.sol||(G.sol=solve(M))), k=0; while(k<G.path.length&&k<sol.length&&G.path[k]===sol[k]) k++;
    var n=Math.min(sol.length,k+Math.max(6,Math.round(sol.length*0.18))); G.path=sol.slice(0,n); G.hints++; G.path.forEach(function(c){ coin(c); item(c); }); A.sfx("pick"); A.toast("💡 "+t("Sahi raasta dikha diya — aage tum chalo!")); draw(); if(G.path[G.path.length-1]===M.end) tryWin(); };
  if(A.inv){ A.inv.use("hint",Math.max(G.L,3),go,G); return; } go(); }
function lose(){ if(!G||G.done) return; G.done=true; clearInterval(G.tk); var st=load(), n=G.opt.n||1, kind=G.kind;
  var best=Math.max(st.race|0,n-1); st.race=best; save(st); A.sfx("lose"); A.notify&&A.notify("error");
  A.over(G.wrap,"⏰ "+t("Samay khatam!"),t("Race me")+" "+(n-1)+" "+t("maze paar kiye")+" · 🏆 "+t("Best")+" "+best,null,
    [["🔁 "+t("Phir se race"),"gold",function(){ if(document.querySelector(".mzw")) play(KINDS[(Math.random()*KINDS.length)|0][0],3,{race:1}); }],["🌀 "+t("Maze menu"),"",function(){ menu(); }]],0); }
function win(){ G.done=true; clearInterval(G.tk); var st=load(), secs=Math.max(1,Math.round((Date.now()-G.t0)/1000)), kind=G.kind, L=G.L, opt=G.opt||{};
  if(opt.race){ var n=opt.n||1; st.race=Math.max(st.race|0,n); save(st); A.sfx("win"); A.toast("⏱ "+t("Race")+" "+n+" "+t("paar! Agla aur bada…")); var w=G.wrap;
    setTimeout(function(){ if(document.querySelector(".mzw")&&document.body.contains(w)) play(KINDS[(Math.random()*KINDS.length)|0][0],3+n*2,{race:1,n:n+1}); },700); return; }
  if(opt.daily){ var PR=A.pro, sk=PR&&PR.dailyDone?PR.dailyDone(KEY):1; A.sfx("win"); A.confetti&&A.confetti(); A.notify&&A.notify("success");
    var od=A.over(G.wrap,"🔥 "+t("Aaj ka Maze paar!"),t("Streak")+": "+sk+" "+t("din")+" · ⏱ "+secs+"s · "+t("Kal naya maze aayega"),null,
      [["📤 "+t("Dost ko challenge karo"),"gold",function(){ PR&&PR.share&&PR.share("Bhool Maze","🌀",3,t("aaj ka maze")); }],["🌀 "+t("Maze menu"),"",function(){ menu(); }]],0);
    if(PR&&PR.winStars) try{ PR.winStars(od,G.hints?2:3); }catch(e){} return; }
  if(L===st.lv[kind]){ st.lv[kind]=L+1; st.wins++; } if(!st.best[kind]||secs<st.best[kind]) st.best[kind]=secs; save(st);
  A.sfx("win"); A.confetti&&A.confetti(); if(A.vo&&A.vo.pick) A.vo.pick(A.vo.WIN,{force:true,delay:250}); A.notify&&A.notify("success");
  var nc=Object.keys(G.got).length, stars=Math.max(1,nc); st.stars=st.stars||{}; var sk=kind+L; st.stars[sk]=Math.max(st.stars[sk]|0,stars); save(st);
  var o=A.over(G.wrap,"🎉 "+t(G.M.boss?"BOSS maze paar! 👑":"Raasta mil gaya!"),t("Level")+" "+L+" · ⏱ "+secs+"s · ⭐ "+nc+"/"+G.M.coins.length+(nc<3?" · "+t("band galiyon me sikke dhoondo"):""),null,
    [["⏭ "+t("Agla maze"),"gold",function(){ if(document.querySelector(".mzw")) play(kind,L+1); }],["🔁 "+t("Dobara (3⭐ ke liye)"),"",function(){ if(document.querySelector(".mzw")) play(kind,L); }],["🌀 "+t("Maze menu"),"",function(){ menu(); }]],st.wins);
  if(A.pro&&A.pro.winStars) try{ A.pro.winStars(o,stars); }catch(e){} }
addEventListener("resize",function(){ if(G&&G.live&&document.body.contains(G.cv)){ size(); draw(); } });
(function(){ var s=document.createElement("style"); s.textContent=
".mzhero{border-radius:18px;padding:14px;margin:4px 0 12px;background:linear-gradient(135deg,#3a0d1e,#1b1450);border:1px solid rgba(255,77,77,.35)}.mzhero b{display:block;font-size:1.08rem}.mzhero small{display:block;opacity:.85;margin-top:4px;line-height:1.35;font-size:.8rem}"+
".mzlogo{display:block;width:62%;max-width:240px;margin:-4px auto 6px;filter:drop-shadow(0 6px 12px rgba(0,0,0,.45))}.rmw.lt .mzhero{background:linear-gradient(135deg,#fff1f1,#efe9ff)}"+
".mzgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mzk{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:12px;border-radius:16px;border:1.5px solid var(--mc);background:rgba(255,255,255,.05);color:inherit}"+
".mzk i{font-style:normal;font-size:1.6rem}.mzk b{font-size:1rem}.mzk small{opacity:.75;font-size:.72rem;line-height:1.25}.mzk span{margin-top:4px;font-size:.74rem;font-weight:800;color:var(--mc)}.rmw.lt .mzk{background:#fff}"+
".mzbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 2px 6px;font-weight:800}.mzz{display:flex;gap:6px}.mzz button{width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:inherit;font-size:1.1rem;font-weight:900}"+
".mzcw{flex:1;min-height:0;position:relative;display:block!important}.mzcv{touch-action:none;display:block}"+
".mzdy{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px 14px;margin:0 0 10px;border-radius:16px;border:1.5px solid #ff9a3d;background:linear-gradient(135deg,rgba(255,120,40,.18),rgba(255,60,90,.12));color:inherit}.mzdy i{font-style:normal;font-size:1.7rem}.mzdy b{display:block;font-size:.98rem}.mzdy small{display:block;opacity:.8;font-size:.74rem;line-height:1.3}.mzdy.ok{border-color:#3ddc84;opacity:.85}.mzrace{border-color:#3dd6ff;background:linear-gradient(135deg,rgba(61,214,255,.16),rgba(120,80,255,.12))}.rmw.lt .mzdy{background:#fff}"+
".mzlow{color:#ff4d5a;animation:mzbl .5s infinite alternate}@keyframes mzbl{to{opacity:.35}}"+
".mzcoin{font-weight:900;color:#ffd54d;padding:4px 10px;border-radius:99px;background:rgba(255,213,77,.12)}.rmw.lt .mzcoin{color:#b45309}";
document.head.appendChild(s); })();
A.games.maze={open:function(){ menu(); },_t:{build:build,play:play,step:step,get G(){ return G; },win:win,tryWin:tryWin,item:item,ghostStep:ghostStep,ghostHit:ghostHit,KINDS:KINDS,solve:solve,hint:hint,lose:lose}};
})();
