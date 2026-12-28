/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🛒 Dukaan Jodo — shelf par 3 ek jaise saaman jodo. Saaman dabao, phir kisi shelf ki khaali jagah dabao.
   Ek shelf me 3 same = gayab! Aage wali line khaali hui to peeche wali aage aati hai. Saari dukaan khaali = jeet.
   Har level phone khud banata hai (unlimited). Data sirf phone me: localStorage "asb_sh" = {lv, wins} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.shelf) return;
var el=A.el, t=A.t, B=A.B, KEY="asb_sh", G=null;
var GOODS=["x_barfi","x_rasgulla","x_peda","x_panipuri","x_vadapav","x_lattu","x_ball","mango","banana","apple","chai","samosa","ladoo","jalebi","gulab","milk","biscuit","cola","chips","icecream","lolly","cupcake","donut","melon","carrot","cheese",
  "car","kite","diya","teddy","pencil","book","crayon","clock","phones","glasses","shoe","cap","umbrella","giftbox","football","rocket","crown","magnet"];
/* v18: naya 3D saaman (dkg4) — pehle ye aate hain, phir purane */
var NEW4=["robot","duck","shampoo","train","soap","pickle","soda","popcorn","choco","bottle","honey","paste","bag","phones","watch","pizza","burger","top","bread","eggs"];
var SKIN=["wood","glass","fridge","gold"];
function skin(L){ return SKIN[Math.floor((Math.max(1,L)-1)/5)%SKIN.length]; }
function src(n){ return "/brand/sh_"+n+".webp?v=1"; }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; return s; }
function body(){ return document.querySelector(".shw .rmbody"); }
function back(){ stop(); A.hub(); }
function inv(k,fn){ return (A.inv&&G)?A.inv.use(k,G.L,fn,G):(fn()!==false); }
function good(n,cls){ if(A.art&&A.art.has("dkg4",n)){ var s4=A.art.box("dkg4",n,cls); s4.setAttribute("aria-label",n); return s4; }
  if(A.art&&A.art.has("shelf",n)){ var sp=A.art.box("shelf",n,cls); sp.setAttribute("aria-label",n); return sp; } var im=new Image(); im.src=src(n); im.className=cls; im.alt=n; return im; }
function stop(){ DR=null; ghostsOff(); if(G){ G.live=false; if(G.tm) clearTimeout(G.tm); } }
function clone(sh){ return sh.map(function(s){ return {L:s.L.map(function(r){ return r.slice(); }),lock:s.lock,ice:s.ice|0,box:!!s.box}; }); }

/* ---------- level: L se shelf, parat (layers), saaman ke prakar */
function gen(L,seed){
  var R=A.rng(A.hash(seed||("sh"+L)));
  var S=Math.min(12,3+Math.floor((L+1)/3)), D=Math.min(5,1+Math.floor((L-1)/4)), empty=Math.max(3,Math.min(8,Math.ceil(S*0.7))-(L>30?Math.floor((L-30)/8):0));   /* L30+ : kam khaali jagah, gehri parat */
  var slots=S*3*D, n=Math.floor((slots-empty)/3)*3, k=n/3;
  function shuf(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(R()*(i+1)), x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
  var types=shuf(NEW4.slice()).concat(shuf(GOODS.filter(function(g){ return NEW4.indexOf(g)<0; }))), i, j, x;
  var kinds=Math.min(types.length,Math.max(3,Math.min(k,4+Math.floor(L*0.7),16+Math.floor(L/12))));   /* v23: itne zyada prakar nahi ki khel kismat ka ho jaye */
  var items=[]; for(var q=0;q<k;q++){ var ty=types[q%kinds]; items.push(ty,ty,ty); }
  for(i=items.length-1;i>0;i--){ j=Math.floor(R()*(i+1)); x=items[i]; items[i]=items[j]; items[j]=x; }
  var sh=[]; for(var s=0;s<S;s++) sh.push({L:[],lock:0});
  /* peeche ki parat pehle (poori bhari), aage wali me khaali jagah */
  var p=0;
  for(var d=D-1;d>=1;d--) for(s=0;s<S;s++){ var row=[items[p++]||null,items[p++]||null,items[p++]||null]; sh[s].L.unshift(row); }
  var front=[]; for(s=0;s<S;s++) front.push([null,null,null]);
  var rest=items.slice(p), cells=[]; for(s=0;s<S;s++) for(var c=0;c<3;c++) cells.push([s,c]);
  for(i=cells.length-1;i>0;i--){ j=Math.floor(R()*(i+1)); x=cells[i]; cells[i]=cells[j]; cells[j]=x; }
  /* har shelf me aage kam se kam ek saaman (taaki peeche wala apne aap aage na aaye), baaki jagah random */
  var firsts=[]; for(s=0;s<S;s++){ var c0=Math.floor(R()*3); firsts.push([s,c0]); }
  cells=firsts.concat(cells.filter(function(cc){ return !firsts.some(function(f){ return f[0]===cc[0]&&f[1]===cc[1]; }); }));
  rest.forEach(function(it,ix){ var cc=cells[ix]; if(cc) front[cc[0]][cc[1]]=it; });
  for(s=0;s<S;s++){ sh[s].L.unshift(front[s]); }
  /* jo shelf ki aage wali line khaali hai aur peeche saaman hai — usko aage le aao */
  sh.forEach(fix);
  /* pehle se bana hua 3-jod mat do */
  sh.forEach(function(s_){ var f=s_.L[0]; if(f[0]&&f[0]===f[1]&&f[1]===f[2]){ var o=sh[(sh.indexOf(s_)+1)%S].L[0]; var t_=f[2]; f[2]=o[0]; o[0]=t_; } });
  /* v18: 🧊 barf wali shelf (kuch jod ke baad pighlti hai) · 📦 band dabbe (peeche ka saaman chhupa) */
  if(L>=4){ var ni=Math.min(3,1+Math.floor((L-4)/9)), cand=sh.map(function(_,ix){ return ix; }).filter(function(ix){ return sh[ix].L[0].some(function(v){ return v; }); }); shuf(cand);
    for(i=0;i<ni&&i<cand.length&&i<S-2;i++) sh[cand[i]].ice=2+((L+i)%3)+Math.floor(L/25); }
  if(L>=8) sh.forEach(function(s_,ix){ if(s_.L.length>1&&R()<Math.min(0.6,0.2+L/80)) s_.box=true; });
  if(L>=6) sh.push({L:[[null,null,null]],lock:2+Math.min(4,Math.floor(L/12))});   /* 🔒 inaam wali shelf: kuch jod ke baad khulti hai */
  /* v23: shuru me kam se kam 3 khaali jagah (barf/taale wali shelf ko chhod kar) */
  var fr0=0; sh.forEach(function(s_){ if(!s_.lock&&!s_.ice) s_.L[0].forEach(function(v){ if(!v) fr0++; }); });
  var need0=6;
  if(fr0<need0) for(i=0;i<sh.length&&fr0<need0;i++) if(sh[i].ice&&L<10){ sh[i].ice=0; sh[i].L[0].forEach(function(v){ if(!v) fr0++; }); }
  while(fr0<need0){ sh.splice(S,0,{L:[[null,null,null]],lock:0}); fr0+=3; }
  return sh;
}
/* v23: koi chaal hai? (khaali jagah + 3 same dikh rahe, ya koi aage wali line khaali karke peeche ka saaman la sakte) */
function canGo(sh){
  var free=0, cnt={}, U=[]; sh.forEach(function(s,si){ if(s.lock||s.ice) return; U.push(si); s.L[0].forEach(function(v){ if(v) cnt[v]=(cnt[v]||0)+1; else free++; }); });
  if(!free) return false;
  for(var k in cnt) if(cnt[k]>=3) return true;
  for(var i=0;i<U.length;i++){ var s=sh[U[i]]; if(s.L.length<2) continue; var n=0, fo=0; s.L[0].forEach(function(v){ if(v) n++; });
    U.forEach(function(sj){ if(sj!==U[i]) sh[sj].L[0].forEach(function(v){ if(!v) fo++; }); }); if(fo>=n) return true; }
  return false;
}
/* v23: bina UI ke ek chaal chalao (khel ke niyam wahi) */
function simMove(sh,a,b){ var f=sh[b[0]].L[0], fr=sh[a[0]].L[0]; f[b[1]]=fr[a[1]]; fr[a[1]]=null;
  [b[0],a[0]].forEach(function(si){ var s=sh[si], r=s.L[0];
    if(r[0]&&r[0]===r[1]&&r[1]===r[2]){ s.L[0]=[null,null,null]; sh.forEach(function(o){ if(o.lock){ o.lock--; if(!o.lock) o.L=[[null,null,null]]; } if(o.ice) o.ice--; }); }
    fix(s); if(!s.L.length) s.L=[[null,null,null]]; }); }
/* v23: samajhdar khiladi — kya level poora ho sakta hai? (3 same ikatthe karo, warna peeche ka saaman aage lao) */
function solvable(sh0,tries){
  function U(sh){ var u=[]; sh.forEach(function(s,si){ if(!s.lock&&!s.ice) u.push(si); }); return u; }
  function freeOut(sh,ts,avoid){ var best=null; U(sh).forEach(function(si){ if(si===ts) return; var r=sh[si].L[0]; r.forEach(function(v,c){ if(v) return; var sc=(avoid&&r.indexOf(avoid)>=0)?1:0; if(!best||sc<best.sc) best={c:[si,c],sc:sc}; }); }); return best&&best.c; }
  for(var t_=0;t_<(tries||3);t_++){ var sh=clone(sh0), R=A.rng(977+t_*131), g=0;
    while(g++<3000){ if(!left(sh)) return true; if(!canGo(sh)) break;
      var u=U(sh), cnt={}, done=false;
      u.forEach(function(si){ sh[si].L[0].forEach(function(v){ if(v) cnt[v]=(cnt[v]||0)+1; }); });
      var ks=Object.keys(cnt).filter(function(k){ return cnt[k]>=3; }); if(t_) ks.sort(function(){ return R()-.5; });
      for(var ki=0;ki<ks.length&&!done;ki++){ var T=ks[ki], opts=[];
        u.forEach(function(si){ var r=sh[si].L[0], nT=0, nO=0; r.forEach(function(v){ if(v===T) nT++; else if(v) nO++; }); opts.push({si:si,nT:nT,nO:nO}); });
        opts.sort(function(x,y){ return (x.nO-x.nT)-(y.nO-y.nT); });
        for(var oi=0;oi<opts.length&&!done;oi++){ var ts=opts[oi].si, fo=0; u.forEach(function(si){ if(si!==ts) sh[si].L[0].forEach(function(v){ if(!v) fo++; }); });
          if(fo<opts[oi].nO) continue;
          var r=sh[ts].L[0], c;
          for(c=0;c<3;c++) if(r[c]&&r[c]!==T){ var d=freeOut(sh,ts,r[c]); simMove(sh,[ts,c],d); r=sh[ts].L[0]; }
          var need=3-r.filter(function(v){ return v===T; }).length;
          while(need-->0){ var src=null; u.forEach(function(si){ if(si!==ts&&!src) sh[si].L[0].forEach(function(v,cc){ if(v===T&&!src) src=[si,cc]; }); }); var ec=sh[ts].L[0].indexOf(null); if(!src||ec<0) break; simMove(sh,src,[ts,ec]); }
          done=true; } }
      if(done) continue;
      /* peeche saaman wali shelf ki aage wali line khaali karo */
      var best=null; u.forEach(function(si){ var s=sh[si]; if(s.L.length<2) return; var n=s.L[0].filter(function(v){ return v; }).length, fo=0; u.forEach(function(sj){ if(sj!==si) sh[sj].L[0].forEach(function(v){ if(!v) fo++; }); });
        /* peeche wali line kitne jod banayegi — wahi pehle */
        var sc=0, bk=s.L[1]; bk.forEach(function(v){ if(v&&cnt[v]) sc+=cnt[v]; }); sc+=t_?R()*3:0;
        if(fo>=n&&(!best||sc>best.sc||(sc===best.sc&&n<best.n))) best={si:si,n:n,sc:sc}; });
      if(!best) break;
      for(var c2=0;c2<3;c2++){ var v2=sh[best.si].L[0][c2]; if(v2){ var d2=freeOut(sh,best.si,null); if(!d2) break; simMove(sh,[best.si,c2],d2); } } } }
  return false;
}
function genOK(L,seed){ var sh, base=seed||("sh"+L);
  for(var k=0;k<8;k++){ sh=gen(L,k?base+"~"+k:base); if(solvable(sh,4)) return sh; }
  sh=gen(L,base); for(k=0;k<4;k++){ sh.splice(sh.length-(sh[sh.length-1].lock?1:0),0,{L:[[null,null,null]],lock:0}); if(solvable(sh,4)) return sh; }
  return sh; }
function fix(s){ while(s.L.length>1&&s.L[0].every(function(v){ return !v; })) s.L.shift(); }
function left(sh){ var n=0; sh.forEach(function(s){ s.L.forEach(function(r){ r.forEach(function(v){ if(v) n++; }); }); }); return n; }

/* ---------- menu */
function menu(){
  stop(); var b=body(); if(!b){ A.screen("shw"); b=body(); } b.textContent=""; if(A.art){ A.art.bg(b,"bgx_shelf4"); A.art.warm("dk4","dkg4"); }
  var st=load();
  b.appendChild(A.head(t("Dukaan Jodo"),back,null,["sh_icon","🛒"]));
  var sc=el("div","rmscroll"); b.appendChild(sc);
  var hero=el("div","shhero"); var hi=new Image(); hi.src="/brand/sh_banner.webp?v=1"; hi.alt=""; hero.appendChild(hi); sc.appendChild(hero);
  var PR=A.pro, dy=PR?PR.daily(KEY):null;
  if(PR){ var sr=el("div","st163"); sr.appendChild(el("span",null,"⭐ "+PR.total(KEY))); sr.appendChild(el("span",null,"🏆 "+st.wins+" "+t("jeet"))); sr.appendChild(el("span",null,"🔥 "+dy.streak+" "+t("din"))); sc.appendChild(sr);
    sc.appendChild(PR.path(KEY,st.lv,function(L){ play(L); })); }
  var pb=B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold",function(){ play(st.lv); }); pb.style.cssText+="width:100%;font-size:1.1rem;padding:14px"; sc.appendChild(pb);
  if(dy){ var db=el("button","dy163"+(dy.done?" ok":"")); db.type="button"; db.appendChild(el("i",null,dy.done?"✅":"🔥"));
    var dt=el("div"); dt.appendChild(el("b",null,t("Aaj ka Challenge"))); dt.appendChild(el("small",null,dy.done?t("Aaj ka ho gaya! Kal naya aayega · streak ")+dy.streak:t("Sabke liye ek hi dukaan — roz khelo, streak badhao")+(dy.streak?" · 🔥 "+dy.streak:""))); db.appendChild(dt);
    db.addEventListener("click",function(){ A.haptic&&A.haptic("light"); play(dy.L,{daily:dy}); }); sc.appendChild(db); }
  var hw=el("div","shhow"); hw.appendChild(el("b",null,"🛒 "+t("Kaise khelein?")));
  [t("Saaman dabao, phir kisi shelf ki khaali jagah dabao."),t("Ek shelf me 3 ek jaise saaman = gayab! ✨"),t("Aage ki line khaali hui to peeche wala saaman aage aata hai."),t("Saaman ko ungli se khinch kar bhi rakh sakte ho."),t("🧊 Barf wali shelf kuch jod ke baad pighalti hai. 📦 Band dabbe me peeche ka saaman chhupa hota hai."),t("Fanse? ↶ Wapas ya 🔀 Milao dabao.")].forEach(function(x){ hw.appendChild(el("p",null,x)); });
  sc.appendChild(hw);
  sc.appendChild(el("p","rmfoot",t("♾ Har level aapka phone khud banata hai — levels kabhi khatam nahi honge.")));
}

/* ---------- khel */
function play(L,opt){
  opt=opt||{}; var b=body(); if(!b){ A.screen("shw"); b=body(); } stop(); b.textContent=""; if(A.art){ A.art.bg(b,"bgx_shelf4"); A.art.warm("dk4","dkg4"); }
  var sh=genOK(opt.daily?L:L+2,opt.daily?opt.daily.seed:null);
  G={L:L,daily:opt.daily||null,helps:0,undos:0,sh:sh,start:clone(sh),sel:null,hist:[],moves:0,matches:0,combo:0,lastM:0,shuf:0,t0:Date.now(),live:true,won:false};
  var rb=el("button","rmwbtn","🔄"); rb.type="button"; rb.addEventListener("click",function(){ A.haptic&&A.haptic("light"); restart(); });
  b.appendChild(A.head(t("Dukaan Jodo")+" · "+(opt.daily?"🔥 "+t("Aaj ka Challenge"):t("Level")+" "+L),function(){ menu(); },rb,["sh_icon","🛒"]));
  var wrap=el("div","shplay"); G.wrap=wrap; b.appendChild(wrap);
  var top=el("div","shtop"); G.cnt=el("b"); top.appendChild(G.cnt); wrap.appendChild(top);
  var grid=el("div","shgrid"); G.grid=grid; wrap.appendChild(grid);
  var bar=el("div","shbar");
  function ib(icon,label,fn){ var x=el("button","shib"); x.type="button"; var i=new Image(); i.src="/brand/"+icon+".webp?v=1"; i.alt=""; x.appendChild(i); x.appendChild(el("small",null,label)); x.addEventListener("click",function(){ A.haptic&&A.haptic("light"); fn(); }); bar.appendChild(x); return x; }
  var u_=ib("g_undo",t("Wapas"),undo); G.shB=ib("sh_p_shuffle",t("Milao"),shuffle); var h_=ib("g_bulb",t("Hint"),hint); ib("wb_b_restart",t("Dobara"),restart);
  if(A.inv){ A.inv.tag(u_,"undo",L,G); A.inv.tag(G.shB,"extra",L,G); A.inv.tag(h_,"hint",L,G); }
  wrap.appendChild(bar);
  render();
}
function render(){
  if(!G) return; var g=G.grid; g.textContent=""; var S=G.sh.length; g.classList.toggle("sh3",S>4);
  var ART4=A.art&&A.art.has("dk4","ice");
  G.sh.forEach(function(s,si){
    var w=el("div","shs sk-"+skin(G.L)+(s.lock?" lk":"")+(s.ice?" ice":"")+(G.fwd&&G.fwd[si]?" shfw":"")); var f=s.L[0]||[null,null,null], nx=s.L[1];
    if(s.lock){ if(ART4) w.appendChild(A.art.box("dk4","chain","shlockimg")); else { var li=new Image(); li.src="/brand/sh_shelf_lock.webp?v=1"; li.className="shlockimg"; w.appendChild(li); } w.appendChild(el("i","shlk","🔒 "+s.lock+" "+t("jod"))); g.appendChild(w); return; }
    for(var c=0;c<3;c++){ (function(c){
      var cell=el("div","shc"+(G.sel&&G.sel[0]===si&&G.sel[1]===c?" on":"")+(G.hint&&G.hint.some(function(h){ return h[0]===si&&h[1]===c; })?" hn":""));
      cell.setAttribute("data-s",si); cell.setAttribute("data-c",c);
      if(nx&&nx[c]){ if(s.box&&A.art&&A.art.has("dk4","crate")) cell.appendChild(A.art.box("dk4","crate","shbk shbox")); else cell.appendChild(good(nx[c],"shbk")); }
      if(f[c]) cell.appendChild(good(f[c],"shit"));
      cell.addEventListener("pointerdown",function(e){ e.preventDefault(); down(e,si,c); });
      w.appendChild(cell); })(c); }
    if(s.ice){ if(ART4) w.appendChild(A.art.box("dk4","ice","shiceimg")); w.appendChild(el("i","shicen","🧊 "+s.ice)); }
    if(s.L.length>1) w.appendChild(el("i","shdep","📦 "+(s.L.length-1)));
    g.appendChild(w);
  });
  G.fwd=null; fit();
  G.cnt.textContent="🛒 "+left(G.sh)+" "+t("saaman baaki")+(G.combo>1?"  ·  🔥 x"+G.combo:"");
}
/* v20: shelf ka size screen ke hisaab se — kam shelf = bade dabbe, sab beech me */
function fit(){ if(!G||!G.grid) return; var g=G.grid, W=g.clientWidth||0, H=g.clientHeight||0; if(W<50||H<50){ if(!G.fitT) G.fitT=setTimeout(function(){ G.fitT=0; fit(); },60); return; }
  var S=G.sh.length, best=null, cap=S<=4?128:(S<=6?110:96);
  for(var cols=1;cols<=4;cols++){ var rows=Math.ceil(S/cols);
    var cw=((W-8-(cols-1)*10)/cols-26)/3, ch=((H-12-(rows-1)*14)/rows-30)/1.1, c=Math.min(cw,ch,cap);
    if(cols===1&&S>3) c=Math.min(c,cw*0.8);
    if(!best||c>best.c+0.5) best={c:c,cols:cols}; }
  var c=Math.max(34,Math.floor(best.c));
  if(g.style.setProperty) g.style.setProperty("--cw",c+"px"); g.style.gridTemplateColumns="repeat("+best.cols+",max-content)"; }
window.addEventListener("resize",function(){ if(G&&G.live) fit(); });
/* v18: saaman ko ungli se khinch kar kisi bhi shelf par chhodo (tap bhi chalta hai) */
var DR=null;
function down(e,si,c){
  if(!G||G.won) return; var s=G.sh[si], v=s.L[0]&&s.L[0][c];
  if(!v||s.lock||s.ice){ tap(si,c); return; }
  ghostsOff(); DR={si:si,c:c,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,gh:null};
}
/* v33.4: kheenchte waqt ki parchhaai (ghost) kabhi screen par atki na rahe — games list par bhi dikh rahi thi */
function ghostsOff(){ try{ document.querySelectorAll("body>.shdrag,body>.shfly").forEach(function(n){ n.remove(); }); }catch(_){} }
A.shelfGhostsOff=ghostsOff;
function dmove(e){ if(!DR||e.pointerId!==DR.id||!G) return;
  if(!DR.on){ if(Math.abs(e.clientX-DR.x)+Math.abs(e.clientY-DR.y)<10) return; DR.on=true; var it=G.sh[DR.si].L[0][DR.c]; if(!it){ DR=null; return; }
    G.sel=[DR.si,DR.c]; render(); DR.gh=good(it,"shdrag"); document.body.appendChild(DR.gh); A.sfx("pick"); }
  if(DR.gh){ DR.gh.style.left=e.clientX+"px"; DR.gh.style.top=e.clientY+"px"; } }
function dup(e){ if(!DR){ ghostsOff(); return; } if(e.pointerId!==DR.id) return; var d=DR; DR=null; if(d.gh) d.gh.remove(); ghostsOff();
  if(!d.on){ tap(d.si,d.c); return; }
  var tg=document.elementFromPoint?document.elementFromPoint(e.clientX,e.clientY):null, cell=tg&&tg.closest?tg.closest(".shc"):null, sh=tg&&tg.closest?tg.closest(".shs"):null;
  if(!cell&&sh&&G){ var si2=Array.prototype.indexOf.call(G.grid.children,sh); if(si2>=0&&G.sh[si2]&&!G.sh[si2].lock){ var fi=G.sh[si2].L[0].indexOf(null); if(fi>=0) cell={getAttribute:function(k){ return k==="data-s"?si2:fi; }}; } }
  if(!cell||!G){ if(G){ G.sel=null; render(); } return; }
  var ts=+cell.getAttribute("data-s"), tc=+cell.getAttribute("data-c"), row=G.sh[ts]&&G.sh[ts].L[0];
  if(row&&row[tc]&&!G.sh[ts].ice&&!G.sh[ts].lock){ var fi2=row.indexOf(null); if(fi2>=0) tc=fi2; }   /* bhari jagah par chhoda — usi shelf ki khaali jagah */
  G.sel=[d.si,d.c]; tap(ts,tc); }
window.addEventListener("pointermove",dmove,{passive:true}); window.addEventListener("pointerup",dup); window.addEventListener("pointercancel",function(){ if(DR&&DR.gh) DR.gh.remove(); DR=null; ghostsOff(); if(G){ G.sel=null; render(); } });
document.addEventListener("visibilitychange",function(){ if(document.hidden){ DR=null; ghostsOff(); } });
function tap(si,c){
  if(!G||G.won) return; var s=G.sh[si]; if(s.lock) { A.toast("🔒 "+t("Ye shelf")+" "+s.lock+" "+t("aur jod ke baad khulegi")); return; }
  if(s.ice){ A.sfx("error"); A.toast("🧊 "+t("Barf jami hai — kahin aur")+" "+s.ice+" "+t("jod banao, pighal jayegi")); G.sel=null; render(); return; }
  var f=s.L[0]; G.hint=null;
  if(!G.sel){ if(!f[c]) return; G.sel=[si,c]; A.sfx("pick"); render(); return; }
  var a=G.sel; G.sel=null;
  if(a[0]===si&&a[1]===c){ render(); return; }
  if(f[c]){ G.sel=[si,c]; A.sfx("pick"); render(); return; }       /* dusra saaman chuna */
  var fromCell=G.grid.children[a[0]]&&G.grid.children[a[0]].querySelectorAll(".shc")[a[1]], toCell=G.grid.children[si]&&G.grid.children[si].querySelectorAll(".shc")[c];
  var fr=fromCell&&fromCell.getBoundingClientRect(), tr=toCell&&toCell.getBoundingClientRect(), item=G.sh[a[0]].L[0][a[1]];
  G.hist.push(clone(G.sh)); var from=G.sh[a[0]].L[0]; f[c]=from[a[1]]; from[a[1]]=null; G.moves++;
  A.sfx("place"); A.haptic&&A.haptic("light");
  if(fr&&tr){ var fl=good(item,"shfly"); fl.style.left=fr.left+"px"; fl.style.top=fr.top+"px"; fl.style.width=fr.width+"px"; document.body.appendChild(fl);
    requestAnimationFrame(function(){ fl.style.transform="translate("+(tr.left-fr.left)+"px,"+(tr.top-fr.top)+"px) scale(1.05)"; });
    setTimeout(function(){ fl.remove(); },260); G.flyT=Date.now()+230; }
  settle(si); settle(a[0]); render(); if(G.flyT){ var ti=G.grid.children[si]&&G.grid.children[si].querySelectorAll(".shc")[c]; var im=ti&&ti.querySelector(".shit"); if(im){ im.style.opacity="0"; setTimeout(function(){ im.style.opacity=""; },230); } }
  check();
}
function settle(si){ var s=G.sh[si], f=s.L[0]; if(!f) return;
  if(f[0]&&f[0]===f[1]&&f[1]===f[2]){ s.L[0]=[null,null,null]; G.matches++; var now=Date.now(); G.combo=(now-G.lastM<5000)?G.combo+1:1; G.lastM=now;
    pop(si,G.combo>1?"sh_combo":"sh_match3"); A.sfx(G.combo>1?"levelup":"success"); if(s.L.length>1){ G.fwd=G.fwd||{}; G.fwd[si]=1; }
    if(A.fx){ var w_=G.grid.children[si]; if(w_){ var pp=A.fx.at(w_); A.fx.burst(pp.x,pp.y,{n:20,shape:"star",size:9,speed:6,colors:["#ffd54d","#fff3a0","#ff9f43","#7cff8a"]}); A.fx.ring(pp.x,pp.y,{r:70,color:"rgba(255,213,77,.9)"});
      if(G.combo>1) A.fx.text(pp.x,pp.y-22,G.combo+"x COMBO",{color:G.combo>3?"#ff5d8f":"#ffd54d",size:26+Math.min(14,G.combo*2)}); else A.fx.text(pp.x,pp.y-18,[t("Badhiya!"),t("Sahi!"),t("Waah!")][G.matches%3],{size:22,color:"#7cff8a"});
      A.fx.shake(w_,4,200); } }
    G.sh.forEach(function(o,oi){ if(o.lock){ o.lock--; if(!o.lock){ o.L=[[null,null,null]]; A.toast("🔓 "+t("Nayi shelf khul gayi!")); } }
      if(o.ice){ o.ice--; if(!o.ice){ A.sfx("boom"); A.toast("🧊 "+t("Barf toot gayi!"));
        if(A.fx){ var wi=G.grid.children[oi]; if(wi){ var pi=A.fx.at(wi); A.fx.burst(pi.x,pi.y,{n:24,size:8,speed:6,colors:["#bfefff","#ffffff","#7dd3fc"]}); } } } } }); }
  fix(s); if(!s.L.length) s.L=[[null,null,null]]; }
function pop(si,img){ var w=G.grid.children[si]; if(!w) return; var p=new Image(); p.src="/brand/"+img+".webp?v=1"; p.className="shpop"; w.appendChild(p); setTimeout(function(){ p.remove(); },900);
  /* v104: teen jude to takhta uchhalta hai + sunehri chamak */ w.classList.remove("shbump"); void w.offsetWidth; w.classList.add("shbump"); setTimeout(function(){ w.classList.remove("shbump"); },520); }
function check(){
  if(left(G.sh)===0){ setTimeout(win,500); return; }
  var free=0; G.sh.forEach(function(s){ if(!s.lock&&!s.ice) s.L[0].forEach(function(v){ if(!v) free++; }); });
  if(!G.won&&!canGo(G.sh)) rescue();
}
/* v25 (Asad): ab kuch free nahi — fanse to apne thaile ki madad lagao (➕ nayi shelf / 💥 chumbak / ↶ wapas) ya level dobara */
function magnet(){ var mg=0, did=false; while(!canGo(G.sh)&&left(G.sh)>0&&mg++<6){ var cnt={}, vis={}; G.sh.forEach(function(s){ if(s.lock||s.ice) return; s.L.forEach(function(r,ri){ r.forEach(function(v){ if(v){ cnt[v]=(cnt[v]||0)+1; if(!ri) vis[v]=(vis[v]||0)+1; } }); }); });
    var best=null; for(var k in cnt) if(cnt[k]>=3&&(!best||(vis[k]|0)>(vis[best]|0))) best=k; if(!best) break; var need=3;
    for(var ri=0;ri<8&&need;ri++) G.sh.forEach(function(s){ if(s.lock||s.ice||!s.L[ri]) return; s.L[ri].forEach(function(v,c){ if(need&&v===best){ s.L[ri][c]=null; need--; } }); });
    G.sh.forEach(function(s,si){ if(!s.lock&&!s.ice) settle(si); }); did=true; } return did; }
function rescue(){ if(G._stk) return; G._stk=1; A.sfx("bad"); render();
  var o=A.over(G.wrap,"😵 "+t("Fans gaye!"),t("Koi chaal nahi bachi. Apne thaile ki madad lagao ya level dobara khelo."),null,[
    ["↶ "+t("Ek chaal wapas"),"gold",function(){ if(!G.hist.length) return; inv("undo",function(){ G.undos++; G.sh=G.hist.pop(); G.sel=null; G._stk=0; close(); render(); }); }],
    ["➕ "+t("Nayi khaali shelf"),"",function(){ inv("extra",function(){ if(G.sh.length>=16) return false; G.sh.push({L:[[null,null,null]],lock:0}); G.helps++; G._stk=0; close(); A.sfx("levelup"); render(); }); }],
    ["💥 "+t("Chumbak: 3 saaman hatao"),"",function(){ inv("power",function(){ if(!magnet()) return false; G.helps++; G._stk=0; close(); A.sfx("levelup"); render(); if(left(G.sh)===0) setTimeout(win,500); }); }],
    ["🔄 "+t("Level dobara"),"",function(){ G._stk=0; close(); restart(); }]]);
  function close(){ try{ if(o&&o.remove) o.remove(); }catch(e){} } }
function undo(){ if(!G||G.won||!G.hist.length) return; inv("undo",function(){ G.undos++; G.sh=G.hist.pop(); G.sel=null; A.sfx("pick"); render(); }); }
function restart(){ if(!G) return; G._stk=0; G.sh=clone(G.start); G.hist=[]; G.sel=null; G.moves=0; G.combo=0; render(); }
function shuffle(force){ if(!G||G.won) return; if(force!==true){ inv("extra",function(){ shuffle(true); }); return; }
  G.helps++; G.hist.push(clone(G.sh)); var R=A.rng(Date.now()&0xffffff), pool=[], spots=[];
  G.sh.forEach(function(s,si){ if(s.lock||s.ice) return; s.L[0].forEach(function(v,c){ spots.push([si,c]); if(v) pool.push(v); }); });
  for(var i=spots.length-1;i>0;i--){ var j=Math.floor(R()*(i+1)), x=spots[i]; spots[i]=spots[j]; spots[j]=x; }
  G.sh.forEach(function(s){ if(!s.lock&&!s.ice) s.L[0]=[null,null,null]; });
  pool.forEach(function(v,ix){ var sp=spots[ix]; G.sh[sp[0]].L[0][sp[1]]=v; });
  G.sh.forEach(function(s,si){ if(!s.lock&&!s.ice) settle(si); }); A.sfx("whoosh"); render(); check(); }
function hint(force){ if(!G||G.won) return; if(force!==true){ var gH=G.helps, hh=G.hint; hint(true); var found=G.helps>gH; G.helps=gH; G.hint=hh; render();
    if(found) inv("hint",function(){ hint(true); }); return; }
  /* aisi shelf jisme 2 same hain aur ek jagah khaali — teesra kahin aur dikh raha ho */
  var where={}; G.sh.forEach(function(s,si){ if(s.lock||s.ice) return; s.L[0].forEach(function(v,c){ if(v) (where[v]=where[v]||[]).push([si,c]); }); });
  for(var si=0;si<G.sh.length;si++){ var s=G.sh[si]; if(s.lock||s.ice) continue; var f=s.L[0], cnt={};
    f.forEach(function(v){ if(v) cnt[v]=(cnt[v]||0)+1; });
    for(var v in cnt){ if(cnt[v]===2&&f.indexOf(null)>=0){ var other=(where[v]||[]).filter(function(p){ return p[0]!==si; })[0]; if(other){ G.hint=[other,[si,f.indexOf(null)]]; G.helps++; A.sfx("hint"); render(); return; } } } }
  var ks=Object.keys(where).filter(function(k){ return where[k].length>=2; });
  if(ks.length){ G.hint=where[ks[0]].slice(0,2); G.helps++; A.sfx("hint"); render(); return; }
  A.toast("💡 "+t("Peeche ka saaman aage lao — koi line khaali karo"));
}
function win(){ if(!G||G.won) return; G.won=true; var st=load(), L=G.L, secs=Math.max(1,Math.round((Date.now()-G.t0)/1000)), PR=A.pro;
  var stars=(G.helps===0&&G.undos<=2)?3:(G.helps<=1&&G.undos<=6?2:1);
  A.sfx("win"); A.confetti&&A.confetti(); A.notify&&A.notify("success");
  if(G.daily){ var sk=PR?PR.dailyDone(KEY):1;
    var od=A.over(G.wrap,"🔥 "+t("Aaj ka Challenge paar!"),t("Streak")+": "+sk+" "+t("din")+" · ⏱ "+secs+"s · "+t("Kal naya challenge aayega"),null,
      [["📤 "+t("Dost ko challenge karo"),"gold",function(){ PR&&PR.share("Dukaan Jodo","🔥",stars,t("aaj ka challenge")); }],["🛒 "+t("Menu"),"",function(){ menu(); }]],0);
    PR&&PR.winStars(od,stars); return; }
  if(L>=st.lv){ st.lv=L+1; st.wins++; } A.save(KEY,st); if(PR) PR.stars(KEY,L,stars);
  var o=A.over(G.wrap,"🎉 "+t(["Dukaan saaf!","Shandaar!","Kamaal!","Zabardast!"][L%4]),t("Level")+" "+L+" · ⏱ "+secs+"s · "+G.matches+" "+t("jod")+(G.combo>1?" · 🔥 COMBO":"")+(stars<3?" · "+t("3⭐ ke liye bina madad ke khelo"):""),null,
    [["⏭ "+t("Agla level"),"gold",function(){ if(body()) play(L+1); }],["📤 "+t("Dost ko challenge karo"),"",function(){ PR&&PR.share("Dukaan Jodo",L,stars); }],["🛒 "+t("Menu"),"",function(){ menu(); }]],st.wins);
  PR&&PR.winStars(o,stars); }
(function(){ var s=document.createElement("style"); s.textContent=
".shw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#3b2a8f,#160d3c 70%)}"+
".shhero{border-radius:18px;overflow:hidden;margin:4px 0 12px;box-shadow:0 8px 24px rgba(0,0,0,.35)}.shhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}"+
".shlv{display:flex;flex-direction:column;align-items:center;gap:2px;margin:6px 0 12px}.shlv b{font-size:2.6rem;line-height:1;background:linear-gradient(180deg,#fff3a0,#ffb300);-webkit-background-clip:text;background-clip:text;color:transparent}.shlv small{opacity:.8}"+
".shhow{margin-top:14px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}.shhow p{margin:6px 0 0;font-size:.86rem;opacity:.9}"+
".shplay{flex:1;min-height:0;display:flex;flex-direction:column}.shtop{text-align:center;padding:2px 0 6px;font-size:.9rem}"+
".shgrid{--cw:56px;flex:1;min-height:0;overflow:auto;display:grid;gap:14px 10px;align-content:center;align-content:safe center;justify-content:center;padding:6px 4px 8px}"+
".shs{--b1:#4a2b14;--b2:#6e4423;--fr:#3a200c;--p1:#f0b878;--p2:#b87436;--p3:#6b3c18;--sl:rgba(0,0,0,.22);position:relative;min-width:0;display:grid;grid-template-columns:repeat(3,var(--cw));gap:0;padding:9px 6px 12px;border-radius:7px 7px 5px 5px;"+
  "background:repeating-linear-gradient(90deg,rgba(255,255,255,.03) 0 10px,rgba(0,0,0,.05) 10px 20px),linear-gradient(180deg,var(--b1),var(--b2));border:4px solid var(--fr);border-bottom:0;box-shadow:inset 0 10px 14px rgba(0,0,0,.45),0 8px 14px rgba(0,0,0,.45)}"+
".shs::before{content:'';position:absolute;left:-4px;right:-4px;top:-4px;height:7px;border-radius:7px 7px 0 0;background:linear-gradient(180deg,var(--p1),var(--p2));pointer-events:none}"+
".shs::after{content:'';position:absolute;left:-7px;right:-7px;bottom:-3px;height:15px;border-radius:3px;background:linear-gradient(180deg,var(--p1) 0,var(--p2) 45%,var(--p3) 100%);box-shadow:0 4px 6px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.55);pointer-events:none;z-index:1}"+
".shs.lk{display:flex;align-items:center;justify-content:center;min-height:calc(var(--cw)*1.1 + 26px);min-width:calc(var(--cw)*3 + 20px);background:linear-gradient(180deg,#6b5a7a,#3e3150);border-color:#8c7aa0}.shlockimg{width:62px;height:auto}.shlk{position:absolute;bottom:4px;left:0;right:0;text-align:center;font-style:normal;font-size:.66rem;font-weight:800}"+
".shc{position:relative;min-width:0;width:var(--cw);aspect-ratio:1/1.1;border-radius:6px 6px 0 0;background:radial-gradient(70% 30% at 50% 100%,var(--sl),transparent 75%);display:grid;place-items:end center;overflow:visible;z-index:2}"+
".shc+.shc{box-shadow:inset 1px 0 0 rgba(255,255,255,.07),inset 2px 0 0 rgba(0,0,0,.18)}"+
".shc.on{background:rgba(255,213,77,.45);box-shadow:0 0 0 2px #ffd54d}.shc.hn{animation:shhn .6s ease-in-out infinite alternate}@keyframes shhn{to{box-shadow:0 0 0 3px #7CFFB2}}"+
".shit{position:relative;width:92%;height:auto;max-height:96%;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(0,0,0,.4));transition:transform .12s}.shc.on .shit{transform:translateY(-6px) scale(1.08);animation:shbob .7s ease-in-out infinite}@keyframes shbob{50%{transform:translateY(-10px) scale(1.12) rotate(-3deg)}}"+
".shfw .shit{animation:shfw .4s cubic-bezier(.2,1.5,.4,1) both}@keyframes shfw{from{transform:translateY(-14px) scale(.4);opacity:0}}.shs{transition:transform .1s}"+
".shbk{position:absolute;left:14%;bottom:12%;width:72%;opacity:.35;filter:brightness(.35) saturate(.6)}"+
".shdep{position:absolute;top:-9px;right:-6px;font-style:normal;font-size:.62rem;font-weight:900;padding:1px 6px;border-radius:99px;background:#2a1a5e;border:1px solid #8b7bd8}"+
".shfly{position:fixed;z-index:9800;pointer-events:none;transition:transform .22s cubic-bezier(.3,.8,.4,1.15);filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}"+
".shbump{animation:shbump .5s cubic-bezier(.2,1.6,.4,1)}@keyframes shbump{30%{transform:scale(1.06) translateY(-4px);filter:brightness(1.35) drop-shadow(0 0 12px rgba(255,213,77,.9))}100%{transform:none;filter:none}}"+
".shpop{position:absolute;left:50%;top:50%;width:84px;transform:translate(-50%,-50%);animation:shpop .9s ease-out forwards;pointer-events:none;z-index:3}@keyframes shpop{0%{transform:translate(-50%,-30%) scale(.4);opacity:0}25%{transform:translate(-50%,-50%) scale(1.15);opacity:1}100%{transform:translate(-50%,-110%) scale(1);opacity:0}}"+
".shbar{display:flex;justify-content:space-around;gap:6px;padding:6px 4px 10px}.shib{display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;color:inherit;font-weight:800}.shib img{width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35))}.shib small{font-size:.7rem}"+
".rmw.lt.shw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#fff4d6,#f3e6ff 70%)}"+
/* v18: duniya ke hisaab se shelf (lakdi / kaanch / fridge / sona), barf, band dabba, khinchna */
".shgrid.sh3{gap:14px 8px}.shgrid.sh3 .shs{padding:8px 4px 12px}"+
".shs.sk-glass{--b1:rgba(30,70,100,.75);--b2:rgba(60,130,170,.6);--fr:#9fb7c6;--p1:#e9fbff;--p2:#9ed8ef;--p3:#4e9cc0;--sl:rgba(0,30,60,.25)}"+
".shs.sk-fridge{--b1:#1d3f70;--b2:#3d6fb0;--fr:#e8eef8;--p1:#ffffff;--p2:#cfd9ea;--p3:#8a99b4;--sl:rgba(160,220,255,.35)}"+
".shs.sk-fridge{box-shadow:inset 0 10px 18px rgba(170,225,255,.45),0 8px 14px rgba(0,0,0,.45)}"+
".shs.sk-gold{--b1:#5a2f05;--b2:#8a4e0b;--fr:#c88a17;--p1:#fff0a8;--p2:#e0a82a;--p3:#9a630a;--sl:rgba(255,200,60,.25)}"+
".shs.ice .shc{filter:saturate(.6) brightness(1.1)}.shiceimg{position:absolute;inset:-6px -4px -4px;width:auto!important;height:auto!important;aspect-ratio:auto!important;opacity:.82;pointer-events:none;z-index:2}"+
".shicen{position:absolute;z-index:3;left:50%;top:50%;transform:translate(-50%,-50%);font-style:normal;font-weight:900;font-size:.9rem;padding:3px 10px;border-radius:99px;background:rgba(10,60,110,.85);border:1.5px solid #bfefff;color:#fff;pointer-events:none}"+
".shs.lk .shlockimg{width:66px}"+
".shbox{opacity:.9!important;filter:none!important}"+
".shdrag{position:fixed;z-index:9900;width:64px;transform:translate(-50%,-75%) scale(1.15);pointer-events:none;filter:drop-shadow(0 10px 12px rgba(0,0,0,.5))}"+
".shc .art17f.shit{width:86%;max-height:none}.shc .art17f.shbk{position:absolute;left:16%;bottom:12%;width:68%;opacity:.35;filter:brightness(.35) saturate(.6)}";
document.head.appendChild(s); })();
A.games.shelf={open:function(){ menu(); },_t:{gen:gen,genOK:genOK,solvable:solvable,canGo:canGo,left:left,get G(){ return G; },play:play,tap:tap,win:win}};
})();
