/* Copyright by - @asbhaibsr · ASB Rewards — v83: poore app me animation (har button, text, icon, form, card, page) + Mini App guide (Riya / Kabir)
   Source: tools/guide/ui82.src.js + tools/motion/m83core.src.js · build: tools/guide/build.sh */
(function(){
"use strict";
if(window.__u82) return; window.__u82=1;
/*__M83CORE__*/
var D=document, H=D.documentElement, W=window;
var APPM=!!W.__ASBAPP, GP=/^\/tn\//.test(location.pathname);
var TG=W.Telegram&&W.Telegram.WebApp, INTG=!!(TG&&TG.initData), QG=/[?&]guide=1\b/.test(location.search);
var M=M83core({
  toast:"#toast", toastShow:"show",
  toastKF:function(bad){ return bad?[{opacity:0,transform:"translate(-50%,-26px) scale(.9)"},{opacity:1,transform:"translate(-50%,0)",offset:.35},{transform:"translate(calc(-50% - 7px),0)",offset:.5},{transform:"translate(calc(-50% + 6px),0)",offset:.65},{transform:"translate(-50%,0)"}]
    :[{opacity:0,transform:"translate(-50%,-30px) scale(.8)"},{opacity:1,transform:"translate(-50%,5px) scale(1.04)",offset:.6},{opacity:1,transform:"translate(-50%,0) scale(1)"}]; }
});
var RM=M.CALM, LITE=M.LITE, A=M.A, $=M.$, $$=M.$$, mk=M.mk, now=M.now, seen=M.seen, SPRING=M.SP;

/* ---------------------------------------------------------------- CSS (nav patti, login, guide) */
var css=
"@keyframes u82spin{to{transform:rotate(360deg)}}"+
"@keyframes u82kb{0%{transform:scale(1.06) translate3d(0,0,0)}100%{transform:scale(1.16) translate3d(-2%,-3%,0)}}"+
"@keyframes u82up{0%{transform:translate3d(0,0,0);opacity:0}12%{opacity:.9}88%{opacity:.7}100%{transform:translate3d(var(--dx,10px),-105vh,0);opacity:0}}"+
"@keyframes u82sw{0%{transform:translateX(-130%) skewX(-18deg)}55%,100%{transform:translateX(260%) skewX(-18deg)}}"+
"@keyframes u82ring{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.6);opacity:0}}"+
"@keyframes u82bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}"+
"@keyframes u82glow{0%,100%{opacity:.55}50%{opacity:1}}"+
"#u82rip{position:fixed;inset:0;pointer-events:none;z-index:9800;overflow:hidden}"+
"#u82rip i{position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.32) 0,rgba(160,140,255,.18) 45%,transparent 70%);transform:scale(0)}"+
"nav.tabs.u82n button{z-index:1}nav.tabs.u82n button.on{background:transparent!important}"+
".u82pill{position:absolute;left:0;top:0;border-radius:18px;background:var(--surface2,#232a5c);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),0 6px 18px rgba(124,92,255,.32);transition:transform .42s cubic-bezier(.3,1.35,.5,1),width .3s,height .3s,opacity .2s;pointer-events:none;z-index:0;opacity:0}"+
".u82pill::after{content:'';position:absolute;left:30%;right:30%;bottom:3px;height:3px;border-radius:3px;background:linear-gradient(90deg,#ffc83d,#ff6fae);animation:u82glow 2.4s ease-in-out infinite}"+
".u82 #hdrProf{overflow:visible}.u82 #hdrProf::before{content:'';position:absolute;inset:-5px;border-radius:50%;background:conic-gradient(from 0deg,#ffc83d,#ff5fa2,#7c5cff,#3dd6ff,#ffc83d);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));animation:u82spin 6s linear infinite;pointer-events:none}"+
".u82 #bellIc{display:inline-grid;transform-origin:50% 12%}"+
/* login */
".u82abg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}"+
".u82abg b{position:absolute;inset:-6%;background:url(/brand/lg2_bg.webp) center/cover no-repeat;opacity:.5;animation:u82kb 22s ease-in-out infinite alternate;will-change:transform}"+
".u82abg::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,15,31,.15) 0,rgba(11,15,31,.55) 45%,rgba(11,15,31,.92) 78%)}"+
".u82abg i{position:absolute;bottom:-12px;width:4px;height:4px;border-radius:50%;background:#ffd76a;box-shadow:0 0 8px 2px rgba(255,200,80,.6);animation:u82up linear infinite;opacity:0}"+
"#auth .au-btn{position:relative;overflow:hidden}#auth .au-btn.tg::after,#auth .au-btn.gold::after{content:'';position:absolute;top:0;bottom:0;left:0;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.38),transparent);animation:u82sw 3.6s 1.2s ease-in-out infinite;pointer-events:none}"+
/* guide */
"#u82g{position:fixed;left:0;top:0;z-index:96;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}"+
"#u82g[hidden]{display:none}"+
".u82av{position:relative;width:58px;height:58px;border-radius:50%;padding:0;border:0;background:radial-gradient(circle at 50% 35%,#5b3ee0,#22125e);box-shadow:0 8px 22px rgba(0,0,0,.45),0 0 0 2px rgba(255,200,61,.85);cursor:grab;transition:transform .3s "+SPRING+",opacity .25s}"+
".u82av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;pointer-events:none}"+
".u82av::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(255,200,61,.7);animation:u82ring 2.2s ease-out infinite;pointer-events:none}"+
".u82av .u82dot{position:absolute;right:-2px;top:-2px;width:14px;height:14px;border-radius:50%;background:#34d399;box-shadow:0 0 0 2px #120a33}"+
"#u82g.talk .u82av{transform:scale(.4);opacity:0;pointer-events:none}"+
/* v85: guide kinare me chhup jaata hai (sirf chhota sa hissa dikhta) — kisi button ke upar nahi chadhta */
".u82av{transition:transform .45s cubic-bezier(.3,1.3,.5,1),opacity .3s}#u82g.dock.R .u82av{transform:translateX(44px) scale(.86);opacity:.9}#u82g.dock.L .u82av{transform:translateX(-44px) scale(.86);opacity:.9}#u82g.dock .u82av::after,#u82g.dock .u82dot{display:none}"+
".u82bub{position:absolute;bottom:0;width:min(300px,calc(100vw - 24px));min-height:92px;display:flex;align-items:flex-end;gap:8px;padding:10px 12px 10px 0;border-radius:20px;background:linear-gradient(160deg,rgba(40,26,104,.97),rgba(16,12,44,.97));border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 40px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.08);color:#fff;opacity:0;transform:scale(.3);pointer-events:none;transition:transform .42s "+SPRING+",opacity .2s}"+
"#u82g.R .u82bub{right:0;transform-origin:100% 100%}#u82g.L .u82bub{left:0;transform-origin:0 100%}"+
"#u82g.T .u82bub{bottom:auto;top:0}#u82g.T.R .u82bub{transform-origin:100% 0}#u82g.T.L .u82bub{transform-origin:0 0}"+
"#u82g.talk .u82bub{opacity:1;transform:none;pointer-events:auto}"+
".u82face{flex:none;width:84px;height:116px;margin:-34px 0 -10px 0;position:relative;cursor:grab}"+
".u82face img{position:absolute;left:0;bottom:0;width:84px;height:auto;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45))}"+
".u82face img+img{opacity:0}"+
".u82t{flex:1;min-width:0;padding:2px 26px 2px 0;font-size:.9rem;line-height:1.4;font-weight:600;text-align:left}"+
".u82t small{display:block;font-size:.68rem;font-weight:800;letter-spacing:.02em;color:#ffc83d;margin-bottom:2px}"+
".u82t span{display:block}"+
".u82x,.u82mu{position:absolute;top:6px;width:26px;height:26px;border-radius:50%;border:0;display:grid;place-items:center;background:rgba(255,255,255,.1);color:#fff;font-size:.8rem;line-height:1;padding:0}"+
".u82x{right:6px}.u82mu{right:36px}"+
".u82wave{position:absolute;left:84px;bottom:8px;display:flex;gap:2px;align-items:flex-end;height:12px}.u82wave i{width:3px;height:3px;border-radius:2px;background:#ffc83d;transition:height .08s}"+
/* chooser */
"#u82ch{position:fixed;left:50%;bottom:calc(var(--nav,64px) + var(--bot,0px) + 22px);transform:translateX(-50%);z-index:96;width:min(340px,calc(100vw - 24px));padding:12px 14px 10px;border-radius:22px;background:linear-gradient(160deg,rgba(40,26,104,.98),rgba(14,10,40,.98));border:1px solid rgba(255,255,255,.12);box-shadow:0 20px 50px rgba(0,0,0,.55);color:#fff;text-align:center}"+
"#u82ch h4{margin:0;font-size:1rem}#u82ch p{margin:2px 0 6px;font-size:.78rem;color:#cfc8f5}"+
".u82ps{display:flex;gap:10px;justify-content:center}"+
".u82p{flex:1;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);border-radius:16px;padding:6px 4px 8px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;font-weight:800;font-size:.86rem}"+
".u82p img{height:128px;width:auto;animation:u82bob 2.6s ease-in-out infinite;pointer-events:none}.u82p+.u82p img{animation-delay:-1.3s}"+
".u82p:active{transform:scale(.97)}"+
".u82no{margin-top:6px;border:0;background:none;color:#b3bbe3;font-size:.78rem;text-decoration:underline;text-underline-offset:3px}"+
""+
"@media (prefers-reduced-motion:reduce){.u82abg b,.u82abg i,.u82pill::after,.u82av::after,.u82p img,#auth .au-btn::after,.u82 #hdrProf::before{animation:none!important}}";

css+=
"@keyframes u83float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}"+
"@keyframes u83glint{0%,70%,100%{opacity:0}80%{opacity:1}}"+
".u82 .hdr-txt small,.u82 .hdr-txt b{display:inline-block}"+
".u82 #hdrLive{animation:none}.u82 #hdrLive::before{animation:m83breath 1.2s ease-in-out infinite}"+
".u82 #banners .banner{transition:transform .4s "+SPRING+"}"+
".u82 .wbg .w-frame{filter:drop-shadow(0 0 18px rgba(255,200,61,.35))}"+
".m83-calm .u82abg b,.m83-calm .u82abg i{animation:none!important}";
var st=mk("style"); st.id="u82css"; st.textContent=css; (D.head||H).appendChild(st);
H.classList.add("u82");

/* ---------------------------------------------------------------- har tab ki apni pehchaan */
var FX={
  home:{s:70,d:600,f:function(){ return [{opacity:0,transform:"translateY(34px) scale(.96)"},{opacity:1,transform:"none"}]; }},
  drops:{s:85,d:620,e:SPRING,f:function(){ return [{opacity:0,transform:"scale(.78)",filter:"brightness(1.8)"},{opacity:1,transform:"none",filter:"none"}]; }},
  earn:{s:65,d:560,f:function(i){ return [{opacity:0,transform:"translateX("+(i%2?54:-54)+"px) rotate("+(i%2?2:-2)+"deg)"},{opacity:1,transform:"none"}]; }},
  top:{s:60,d:640,f:function(){ return [{opacity:0,transform:"perspective(700px) rotateX(-78deg)",transformOrigin:"50% 0"},{opacity:1,transform:"perspective(700px) rotateX(0)",transformOrigin:"50% 0"}]; }},
  me:{s:75,d:680,f:function(){ return [{opacity:0,clipPath:"inset(0 0 100% 0 round 18px)",transform:"translateY(14px)"},{opacity:1,clipPath:"inset(0 0 0 0 round 18px)",transform:"none"}]; }},
  giveaway:{s:85,d:680,e:SPRING,f:function(i){ return [{opacity:0,transform:"rotate("+(i%2?8:-8)+"deg) scale(.84) translateY(28px)"},{opacity:1,transform:"none"}]; }},
  tasks:{s:48,d:520,f:function(){ return [{opacity:0,transform:"translate(40px,-12px)"},{opacity:1,transform:"none"}]; }},
  daily:{s:75,d:760,e:"linear",f:function(){ return [{opacity:0,transform:"translateY(-46px)"},{opacity:1,transform:"translateY(9px)",offset:.55},{transform:"translateY(-4px)",offset:.8},{opacity:1,transform:"none"}]; }},
  refer:{s:75,d:700,e:SPRING,f:function(){ return [{opacity:0,transform:"rotate(-7deg) translateY(22px)",transformOrigin:"0 0"},{opacity:1,transform:"none",transformOrigin:"0 0"}]; }},
  notif:{s:55,d:520,f:function(){ return [{opacity:0,transform:"translateX(70px)"},{opacity:1,transform:"none"}]; }},
  video:{s:75,d:620,f:function(){ return [{opacity:0,transform:"scale(1.1)",filter:"blur(6px)"},{opacity:1,transform:"none",filter:"none"}]; }},
  settings:{s:50,d:500,f:function(){ return [{opacity:0,transform:"translateY(16px)",filter:"blur(4px)"},{opacity:1,transform:"none",filter:"none"}]; }},
  help:{s:50,d:520,f:function(i){ return [{opacity:0,transform:"translateX("+(i%2?-26:26)+"px)"},{opacity:1,transform:"none"}]; }},
  _:{s:58,d:500,f:function(){ return [{opacity:0,transform:"translateY(20px)"},{opacity:1,transform:"none"}]; }}
};
FX.entries=FX.giveaway; FX.cards=FX.drops; FX.adv=FX.earn; FX.app=FX.home; FX.rewards=FX.me;
if(LITE){ FX.video=FX.settings=FX._; }
var enterAt={};
function items(root){
  var k=Array.prototype.slice.call(root.children), g=0;
  while(k.length===1&&k[0].children.length>1&&g<3){ k=Array.prototype.slice.call(k[0].children); g++; }
  return k.filter(function(e){ return e.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(e.tagName)&&!e.classList.contains("sk"); });
}
function enter(root,f,maxN){
  var vh=W.innerHeight||700, n=0;
  items(root).forEach(function(k,i){ if(seen.has(k)) return;
    var r=k.getBoundingClientRect(); if(!r.height) { seen.add(k); return; }
    if(r.top<vh+30&&n<(maxN||10)){ seen.add(k); A(k,f.f(n),{d:f.d,l:n*f.s,e:f.e}); M.decorate(k,n*f.s); n++; }
    else M.reveal(k,f,i); });
}
var NAVO=["home","drops","earn","top","me"], lastNav="home";
function tabId(sec){ return (sec.id||"").replace(/^t-/,""); }
function tabEnter(sec){ var id=tabId(sec); enterAt[id]=now();
  var a=NAVO.indexOf(id), b=NAVO.indexOf(lastNav);
  if(a>-1&&b>-1&&a!==b) A(sec,[{opacity:.3,transform:"translateX("+(a>b?36:-36)+"px)"},{opacity:1,transform:"none"}],{d:420});
  if(a>-1) lastNav=id;
  enter(sec,FX[id]||FX._); if(GD.ready) GD.onTab(id); }
function watchTabs(){
  var main=$("#app main"); if(!main||main.__u82) return; main.__u82=1;
  new MutationObserver(function(rs){
    var act=[], fill=[];
    rs.forEach(function(r){ var s=r.target;
      if(r.type==="attributes"){ if(s.classList&&s.classList.contains("tab")&&s.classList.contains("active")&&act.indexOf(s)<0) act.push(s); }
      else{ while(s&&s!==main&&!(s.classList&&s.classList.contains("tab"))) s=s.parentNode;
        if(s&&s!==main&&s.classList.contains("active")&&fill.indexOf(s)<0) fill.push(s); } });
    act.forEach(tabEnter);
    fill.forEach(function(s){ if(act.indexOf(s)>-1) return; var id=tabId(s);
      if(now()-(enterAt[id]||0)<2400||s.__u82sk){ s.__u82sk=0; enter(s,FX[id]||FX._); } });
  }).observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
  $$("section.tab",main).forEach(function(s){ if($(".sk",s)) s.__u82sk=1; });
  var a=$("section.tab.active",main); if(a) setTimeout(function(){ if(!$(".sk",a)) tabEnter(a); else a.__u82sk=1; },30);
}

/* ---------------------------------------------------------------- nav, header */
function navInit(){
  var nav=$("#nav"); if(!nav||nav.__u82) return; nav.__u82=1; nav.classList.add("u82n");
  var pill=mk("i","u82pill"); nav.insertBefore(pill,nav.firstChild);
  function place(){ var b=$("button.on",nav); if(!b||!b.offsetWidth){ pill.style.opacity="0"; return; }
    pill.style.width=b.offsetWidth+"px"; pill.style.height=b.offsetHeight+"px"; pill.style.transform="translate("+b.offsetLeft+"px,"+b.offsetTop+"px)"; pill.style.opacity="1"; }
  new MutationObserver(function(){ requestAnimationFrame(place); }).observe(nav,{subtree:true,attributes:true,attributeFilter:["class"]});
  W.addEventListener("resize",function(){ requestAnimationFrame(place); });
  var app=$("#app"); if(app) new MutationObserver(function(){ setTimeout(place,60); if(!app.hidden) headerIn(); }).observe(app,{attributes:true,attributeFilter:["hidden"]});
  setTimeout(place,80);
  nav.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest("button"); if(!b) return;
    A($("i",b),[{transform:"scale(1)"},{transform:"scale(1.38) translateY(-6px) rotate(-8deg)"},{transform:"scale(.94) translateY(1px)",offset:.7},{transform:"scale(1)"}],{d:520,f:"none",e:"ease-out"});
    A($("span",b),[{opacity:.3,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{d:380,f:"none"}); });
  var bell=$("#bellIc"), bdg=$("#bellBadge");
  if(bell&&!RM) setInterval(function(){ if(D.hidden||!bdg||bdg.hidden) return;
    A(bell,[{transform:"rotate(0)"},{transform:"rotate(18deg)"},{transform:"rotate(-14deg)"},{transform:"rotate(9deg)"},{transform:"rotate(-5deg)"},{transform:"rotate(0)"}],{d:850,f:"none",e:"ease-in-out"}); },7000);
  if(!$("#app").hidden) headerIn();
}
var hdrDone=false;
function headerIn(){ if(hdrDone) return; var h=$("#app header.top"); if(!h||!h.offsetWidth) return; hdrDone=true;
  A(h,[{opacity:0,transform:"translateY(-100%)"},{opacity:1,transform:"none"}],{d:560});
  $$(".hbtn",h).forEach(function(b,i){ A(b,[{opacity:0,transform:"scale(.4) rotate(-30deg)"},{opacity:1,transform:"none"}],{d:620,l:120+i*70,e:SPRING}); });
  $$(".hdr-txt small,.hdr-txt b",h).forEach(function(t,i){ A(t,[{opacity:0,transform:"translateX(-14px)"},{opacity:1,transform:"none"}],{d:520,l:200+i*90}); });
  var nv=$("#nav"); if(nv) A(nv,[{opacity:0,transform:"translate(-50%,40px)"},{opacity:1,transform:"translate(-50%,0)"}],{d:620,l:150,e:SPRING});
  $$("#nav button",nv).forEach(function(b,i){ A(b,[{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"none"}],{d:480,l:280+i*55,e:SPRING}); });
}

/* ---------------------------------------------------------------- sheet (popup), spin wheel */
function sheetIn(bg){
  var sh=$(".sheet",bg); if(!sh) return;
  A(bg,[{opacity:0},{opacity:1}],{d:260});
  A(sh,[{opacity:0,transform:"translateY(80px) scale(.93)"},{opacity:1,transform:"translateY(-6px) scale(1.01)",offset:.62},{opacity:1,transform:"none"}],{d:600,e:"cubic-bezier(.2,.9,.25,1)"});
  var ks=items(sh).slice(0,10); ks.forEach(function(k,i){ seen.add(k); A(k,[{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"none"}],{d:460,l:110+i*45}); });
  setTimeout(function(){ M.decorate(sh,0); },30);
  sh.__u82at=now();
}
function wheelIn(w){
  A(w,[{opacity:0},{opacity:1}],{d:300});
  var wh=$(".wheel",w); if(wh) A(wh,[{opacity:0,transform:"scale(.55) rotate(-50deg)"},{opacity:1,transform:"scale(1.04) rotate(4deg)",offset:.7},{opacity:1,transform:"none"}],{d:1000,l:80,e:"ease-out"});
  var tt=$(".wtitle",w); if(tt) A(tt,[{opacity:0,transform:"translateY(-20px) scale(.9)"},{opacity:1,transform:"none"}],{d:600,l:40,e:SPRING});
  $$(".wx,.wsnd,.wodds",w).forEach(function(b,i){ seen.add(b); A(b,[{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"none"}],{d:520,l:200+i*80,e:SPRING}); });
  M.decorate(w,300);
}
function panelIn(n){ if(seen.has(n)) return; seen.add(n); var i=Array.prototype.indexOf.call(n.parentNode.children,n);
  A(n,[{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"none"}],{d:480,l:Math.min(i,8)*45}); M.decorate(n,Math.min(i,8)*45); }

/* ---------------------------------------------------------------- login page */
function authInit(){
  var au=$("#auth"); if(!au||au.__u82) return; au.__u82=1;
  var bg=mk("div","u82abg"); bg.appendChild(mk("b"));
  if(!RM){ var n=LITE?6:16; for(var i=0;i<n;i++){ var p=mk("i"); var s=2+Math.random()*3;
    p.style.cssText="left:"+(Math.random()*100).toFixed(1)+"%;width:"+s.toFixed(1)+"px;height:"+s.toFixed(1)+"px;animation-duration:"+(9+Math.random()*9).toFixed(1)+"s;animation-delay:-"+(Math.random()*12).toFixed(1)+"s;--dx:"+((Math.random()*60-30)|0)+"px";
    bg.appendChild(p); } }
  au.insertBefore(bg,au.firstChild);
  function show(){ if(au.hidden) return;
    A($(".au-top",au),[{opacity:0,transform:"translateY(-24px)"},{opacity:1,transform:"none"}],{d:520});
    A($(".alogo2",au),[{opacity:0,transform:"scale(.5) rotate(-10deg)",filter:"brightness(2.2)"},{opacity:1,transform:"none",filter:"none"}],{d:800,l:80,e:SPRING});
    A($("#auHero",au),[{opacity:0,transform:"translateY(30px) scale(.95)"},{opacity:1,transform:"none"}],{d:680,l:140});
    $$("#auStart > *:not([hidden])",au).forEach(function(k,i){ seen.add(k); A(k,[{opacity:0,transform:"translateY(24px)"},{opacity:1,transform:"none"}],{d:520,l:320+i*75,e:SPRING}); });
    M.decorate($("#auHero",au),200); M.decorate($("#auStart",au),320);
  }
  new MutationObserver(function(){ if(!au.hidden) show(); }).observe(au,{attributes:true,attributeFilter:["hidden"]});
  var fm=$("#auForm",au); if(fm) new MutationObserver(function(){ if(fm.hidden) return;
    $$(".au-fhead,.au-seg,.au-f:not([hidden]),.au-note,.au-go",fm).forEach(function(k,i){ A(k,[{opacity:0,transform:"translateX(34px)"},{opacity:1,transform:"none"}],{d:460,l:i*60}); });
    var h2=$("#auTitle",fm); if(h2){ h2.__m83w=0; M.words(h2,40); } }).observe(fm,{attributes:true,attributeFilter:["hidden"]});
  var tr=$("#auTrack",au); if(tr) new MutationObserver(function(){ var cur=$$(".au-slide",tr).filter(function(s){ var r=s.getBoundingClientRect(); return r.left>-10&&r.left<(W.innerWidth||400)/2; })[0];
    if(cur){ var c=$("figcaption",cur); if(c) A(c,[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{d:520,l:200}); } }).observe(tr,{attributes:true,attributeFilter:["style"]});
  var eye=$("#auEye",au); if(eye) eye.addEventListener("click",function(){ A(eye,[{transform:"rotateY(0)"},{transform:"rotateY(180deg)"}],{d:380,f:"none"}); });
  show();
}

/* ---------------------------------------------------------------- website (asbrewards.online) */
function siteIn(g){
  if(g.__u82) return; g.__u82=1;
  if(!g.classList.contains("wsite")){ var bx=$(".gbox",g); A(bx,[{opacity:0,transform:"translateY(40px) scale(.92)"},{opacity:1,transform:"none"}],{d:640,e:SPRING}); M.decorate(bx,120); return; }
  A($(".wnav",g),[{opacity:0,transform:"translateY(-100%)"},{opacity:1,transform:"none"}],{d:560});
  $$(".wnav a,.wnav button",g).forEach(function(a,i){ A(a,[{opacity:0,transform:"translateY(-10px)"},{opacity:1,transform:"none"}],{d:420,l:200+i*60}); });
  var hero=$("section",g);
  if(hero){
    var h1=$("h1",hero); if(h1) M.words(h1,120,function(){ return [{opacity:0,transform:"translateY(.7em) scale(.9)",filter:"blur(6px)"},{opacity:1,transform:"none",filter:"none"}]; });
    $$(".whl > *:not(h1),.w4l > *:not(h1)",hero).forEach(function(k,i){ seen.add(k); A(k,[{opacity:0,transform:"translateY(30px)"},{opacity:1,transform:"none"}],{d:640,l:420+i*90}); });
    var art=$(".wart img,.wart",hero); if(art){ A(art,[{opacity:0,transform:"translateX(70px) rotate(9deg) scale(.88)"},{opacity:1,transform:"none"}],{d:1000,l:200,e:SPRING}); M.tilt($(".wart",hero),8); }
    M.decorate(hero,500);
    M.fluid(hero,{back:[13,10,36],hues:[.75,.8,.12,.93],op:.9,k:.18});    /* WebGL fluid (MIT) — sirf website par, Mini App me nahi */
  }
  var MAP=[[".wcard",{d:600,e:SPRING,f:function(i){ return [{opacity:0,transform:"scale(.8) translateY(24px) rotate("+(i%2?3:-3)+"deg)"},{opacity:1,transform:"none"}]; }}],
    [".wsteps li",{d:560,f:function(){ return [{opacity:0,transform:"translateX(-50px)"},{opacity:1,transform:"none"}]; }}],
    [".wfaq details",{d:480,f:function(){ return [{opacity:0,transform:"translateY(22px)"},{opacity:1,transform:"none"}]; }}],
    [".wgin > *",{d:640,f:function(){ return [{opacity:0,transform:"scale(.92)",filter:"blur(5px)"},{opacity:1,transform:"none",filter:"none"}]; }}],
    ["section:not(:first-of-type) > h2,.wfoot,section:not(:first-of-type) > p",{d:560,f:function(){ return [{opacity:0,transform:"translateY(28px)"},{opacity:1,transform:"none"}]; }}]];
  MAP.forEach(function(m){ $$(m[0],g).forEach(function(k,i){ M.reveal(k,{d:m[1].d,e:m[1].e,f:function(){ return m[1].f(i); }},i); }); });
  /* baaki har section (w4 wala naya design bhi): har section ka alag andaz */
  var SFX=[function(i){ return [{opacity:0,transform:"translateY(40px) scale(.96)"},{opacity:1,transform:"none"}]; },
    function(i){ return [{opacity:0,transform:"translateX("+(i%2?60:-60)+"px)"},{opacity:1,transform:"none"}]; },
    function(){ return [{opacity:0,transform:"perspective(800px) rotateX(-50deg)",transformOrigin:"50% 0"},{opacity:1,transform:"perspective(800px) rotateX(0)",transformOrigin:"50% 0"}]; },
    function(i){ return [{opacity:0,transform:"scale(.82) rotate("+(i%2?4:-4)+"deg)"},{opacity:1,transform:"none"}]; }];
  $$("section",g).slice(1).forEach(function(sec,si){ var f=SFX[si%SFX.length];
    items(sec).forEach(function(k,i){ M.reveal(k,{d:620,e:si%4===3?SPRING:null,f:function(){ return f(i); }},i); }); });
  $$(".w4hl > *:not(h1)",g).forEach(function(k,i){ seen.add(k); A(k,[{opacity:0,transform:"translateY(30px)"},{opacity:1,transform:"none"}],{d:640,l:380+i*90}); });
  $$(".w4art,.w4stack,.w4gart",g).forEach(function(a,i){ A(a,[{opacity:0,transform:"translateY(40px) rotate(-6deg) scale(.9)"},{opacity:1,transform:"none"}],{d:1000,l:240+i*120,e:SPRING}); M.tilt(a,8); });
  $$(".wcard,.w4card",g).forEach(function(c){ M.tilt(c,6); });
}

/* ---------------------------------------------------------------- games page (bahar wala hissa; game ke andar kuch nahi) */
var hubAt=null, hubEl=null;
function hubIn(){
  var hw=$(".rmw.gxhome"); if(!hw){ hubEl=null; return; }
  if(hw!==hubEl){ hubEl=hw; hubAt=now(); }
  if(now()-hubAt>2600) return;
  var sc=$(".gxsc",hw); if(!sc) return;
  enter(sc,{s:60,d:600,f:function(){ return [{opacity:0,transform:"perspective(800px) translateY(38px) rotateX(18deg)"},{opacity:1,transform:"none"}]; }},8);
  $$(".gxtrack",hw).forEach(function(tr){ Array.prototype.slice.call(tr.children,0,5).forEach(function(c,i){ if(seen.has(c)) return; seen.add(c);
    A(c,[{opacity:0,transform:"translateX(80px) scale(.88) rotate(4deg)"},{opacity:1,transform:"none"}],{d:620,l:200+i*75,e:SPRING}); M.tilt(c,7); }); });
  $$(".gxsc > div",hw).slice(0,10).forEach(function(c){ M.tilt(c,4); });
}

/* ---------------------------------------------------------------- naye hisse (core se aate hain) */
function added(list){
  for(var i=0;i<list.length;i++){ var n=list[i]; if(!n.isConnected||M.skip(n)) continue; var cl=n.classList;
    if(cl.contains("sheet-bg")) sheetIn(n);
    else if(cl.contains("drawer-bg")) drawerIn(n);
    else if(n.id==="mgate") siteIn(n);
    else if(cl.contains("wbg")) wheelIn(n);
    else if(cl.contains("wres")) M.decorate(n,120);
    else if(n.parentNode&&n.parentNode.id==="panelBody") panelIn(n);
    else { var sh=n.closest&&n.closest(".sheet"); if(sh&&sh.__u82at&&now()-sh.__u82at>350) M.decorate(n,0); }
  }
  hubIn(); if(GD.ready) GD.gameCheck(); watchTabs(); navInit(); authInit();
}
M.hook(added);

/* ================================================================ GUIDE (sirf Telegram Mini App) */
var TIPS=__TIPS__;
var NAME={g:"Riya",b:"Kabir"};
var TABK={home:"home",drops:"drops",earn:"earn",top:"top",me:"me",tasks:"tasks",refer:"refer",giveaway:"giveaway",entries:"giveaway",notif:"notif",settings:"settings",help:"help",video:"video",daily:"checkin",cards:"codes",app:"games",rewards:"redeem"};
var KW=[[/x2|double|dugna/,"double"],[/captcha/,"captcha"],[/check.?in|daily bonus|roz ka bonus/,"checkin"],[/spin|wheel|ghuma/,"spin"],
  [/redeem|upi|google play/,"redeem"],[/withdraw|payout/,"withdraw"],[/streak/,"streak"],[/puzzle|paheli/,"puzzle"],[/channel|join/,"channel"],
  [/refer|invite/,"refer"],[/giveaway/,"giveaway"],[/task/,"tasks"],[/asb links|short ?link/,"links"],[/game|khelo/,"games"],
  [/ad bonus|video dekho|watch/,"adbonus"],[/video/,"video"],[/share/,"share"],[/level/,"level"],[/badge/,"badges"],
  [/history|hisaab/,"history"],[/proof/,"proof"],[/winner|jeetne/,"winners"],[/help|madad|faq/,"help"],[/log ?out/,"logout"],[/my codes|mere code/,"codes"]];
var GD={ready:false};
function gload(){ var o={}; try{ o=JSON.parse(localStorage.getItem("asb_guide")||"{}")||{}; }catch(e){} o.seen=o.seen||{}; return o; }
function gsave(){ try{ localStorage.setItem("asb_guide",JSON.stringify(GS)); }catch(e){} }
var GS=gload();
function txt(k,c){ var t=TIPS[k]; if(!t) return ""; return t[0].replace(/\[([^|\]]*)\|([^\]]*)\]/g,function(_,a,b){ return c==="g"?b:a; }); }
function deva(k,c){ var t=TIPS[k]; if(!t) return ""; return t[1].replace(/\[([^|\]]*)\|([^\]]*)\]/g,function(_,a,b){ return c==="g"?b:a; }); }

function guideInit(){
  if(APPM||GP||!(INTG||QG)) return;
  if(!W.__GDV){ var vs=mk("script"); vs.src="/play/gdv.v1.js"; vs.async=true; (D.head||H).appendChild(vs); }
  var tries=0;
  (function wait(){ var app=$("#app"); tries++;
    if(app&&!app.hidden&&!$("#t-home .sk")&&!$("#mgate")){ setTimeout(start,1400); return; }
    if(tries<200) setTimeout(wait,600); })();
}
var root,av,bub,face,fimg,fimg2,tx,nm,wave,mu,audio=null,cur=null,qq=[],hideT=0,lipT=0,blinkT=0,talkDone=true;
function start(){
  GD.ready=true;
  if(GS.off) return;
  if(!GS.c){ chooser(); return; }
  build(); place(GS.x,GS.y);
  A(av,[{opacity:0,transform:"scale(.2) rotate(-30deg)"},{opacity:1,transform:"none"}],{d:700,e:SPRING});
  var a=$("section.tab.active"); if(a) setTimeout(function(){ GD.onTab(tabId(a)); },900);
}
function chooser(){
  if($("#u82ch")) return;
  if($(".sheet-bg")){ setTimeout(chooser,1500); return; }
  var c=mk("div"); c.id="u82ch";
  c.appendChild(mk("h4",null,"Aapka guide chuno 👋"));
  c.appendChild(mk("p",null,"Jo bhi samajh na aaye, ye Hinglish me bata dega"));
  var ps=mk("div","u82ps");
  ["g","b"].forEach(function(k){ var b=mk("button","u82p"); b.type="button"; var im=new Image(); im.src="/brand/gd_"+k+"_wave.webp"; im.alt=""; b.appendChild(im); b.appendChild(mk("span",null,NAME[k]));
    b.addEventListener("click",function(){ GS.c=k; GS.off=0; gsave(); close(function(){ build(); place(); A(av,[{opacity:0,transform:"scale(.2)"},{opacity:1,transform:"none"}],{d:600,e:SPRING});
      say("hi",{force:1}); say("move",{q:1,force:1}); var a=$("section.tab.active"); if(a){ var k2=TABK[tabId(a)]; if(k2) say(k2,{q:1}); } }); });
    ps.appendChild(b); });
  c.appendChild(ps);
  var no=mk("button","u82no","Abhi nahi"); no.type="button"; no.addEventListener("click",function(){ GS.off=1; gsave(); close(); });
  c.appendChild(no);
  D.body.appendChild(c);
  A(c,[{opacity:0,transform:"translate(-50%,60px) scale(.9)"},{opacity:1,transform:"translate(-50%,0) scale(1)"}],{d:620,e:SPRING});
  $$(".u82p",c).forEach(function(b,i){ A(b,[{opacity:0,transform:"translateY(30px)"},{opacity:1,transform:"none"}],{d:520,l:180+i*110,e:SPRING}); });
  function close(cb){ var a=A(c,[{opacity:1,transform:"translate(-50%,0)"},{opacity:0,transform:"translate(-50%,40px) scale(.94)"}],{d:260,f:"forwards"});
    setTimeout(function(){ c.remove(); if(cb) cb(); },a?270:0); }
}
function build(){
  if(root){ root.hidden=false; return; }
  var c=GS.c||"g";
  root=mk("div"); root.id="u82g"; root.className="R";
  av=mk("button","u82av"); av.type="button"; av.setAttribute("aria-label","Guide "+NAME[c]);
  var ai=new Image(); ai.src="/brand/gd_av_"+c+".webp"; ai.alt=""; av.appendChild(ai); av.appendChild(mk("span","u82dot"));
  bub=mk("div","u82bub"); bub.setAttribute("role","status");
  face=mk("div","u82face"); fimg=new Image(); fimg.alt=""; fimg2=new Image(); fimg2.alt=""; face.appendChild(fimg); face.appendChild(fimg2);
  for(var f=0;f<4;f++){ (new Image()).src="/brand/gd_"+c+"f_"+f+".webp"; }
  fimg.src="/brand/gd_"+c+"f_0.webp";
  var tw=mk("div","u82t"); nm=mk("small",null,NAME[c]); tx=mk("span"); tw.appendChild(nm); tw.appendChild(tx);
  wave=mk("div","u82wave"); for(var w=0;w<5;w++) wave.appendChild(mk("i"));
  mu=mk("button","u82mu",GS.mute?"🔇":"🔊"); mu.type="button"; mu.setAttribute("aria-label","Awaaz");
  mu.addEventListener("click",function(e){ e.stopPropagation(); GS.mute=GS.mute?0:1; gsave(); mu.textContent=GS.mute?"🔇":"🔊"; if(GS.mute) stopAudio(); });
  var x=mk("button","u82x","✕"); x.type="button"; x.setAttribute("aria-label","Guide band karo");
  x.addEventListener("click",function(e){ e.stopPropagation(); GD.off(); });
  bub.appendChild(face); bub.appendChild(tw); bub.appendChild(wave); bub.appendChild(mu); bub.appendChild(x);
  root.appendChild(bub); root.appendChild(av); D.body.appendChild(root);
  drag(av,true); drag(face,false);
  bub.addEventListener("click",function(e){ if(e.target===x||e.target===mu) return; if(!cur||!talkDone) return; clearTimeout(hideT); hideT=setTimeout(hide,2500); });   /* v88: bolte waqt tap = beech me band nahi */
  W.addEventListener("resize",function(){ place(GS.x,GS.y); });
  /* v85: koi sheet / drawer / game khule to guide turant chup + kinare me; band ho to baaki baat */
  try{ var wasBusy=false; new MutationObserver(function(){ var b=busyUI(); if(b!==wasBusy){ topIfBusy(); if(b&&!cur) dock(); } wasBusy=b; }).observe(D.body,{childList:true}); }catch(e){}
  /* v85: scroll ho ya 4 sec kuch na ho → kinare me chhup jao; kinare wale hisse par tap = bahar aao */
  var dkT=0; function dock(){ if(!root||cur||root.classList.contains("talk")) return; root.classList.add("dock"); }
  function wake(){ clearTimeout(dkT); dkT=setTimeout(dock,4000); }
  root.__dock=dock; root.__wake=wake; wake();
  W.addEventListener("scroll",function(){ dock(); },{passive:true,capture:true});
  av.addEventListener("pointerdown",function(e){ if(root.classList.contains("dock")){ root.classList.remove("dock"); av.__undock=now(); wake(); } },true);
}
function defPos(){ var vw=W.innerWidth, vh=W.innerHeight; return [vw-58-14, vh-58-(parseInt(getComputedStyle(H).getPropertyValue("--nav"))||64)-34]; }
function place(x,y){
  if(!root) return; var vw=W.innerWidth, vh=W.innerHeight;
  if(x==null||y==null){ var d=defPos(); x=d[0]; y=d[1]; }
  x=Math.max(6,Math.min(vw-64,x)); y=Math.max((parseInt(getComputedStyle(H).getPropertyValue("--top"))||0)+6,Math.min(vh-64,y));
  root.style.transform="translate3d("+x+"px,"+y+"px,0)"; root.__x=x; root.__y=y;
  root.classList.toggle("R",x+29>vw/2); root.classList.toggle("L",x+29<=vw/2); root.classList.toggle("T",y<vh*0.42);
  var bw=Math.min(300,vw-24);
  bub.style.marginLeft=bub.style.marginRight="";
  if(x+29>vw/2){ var over=bw-(x+58); if(over>6) bub.style.marginRight=(-over+6)+"px"; }
  else{ var over2=x+bw-(vw-6); if(over2>0) bub.style.marginLeft=(-over2)+"px"; }
}
function drag(el,isTap){
  var sx,sy,ox,oy,mv=false,id=null;
  el.addEventListener("pointerdown",function(e){ id=e.pointerId; sx=e.clientX; sy=e.clientY; ox=root.__x; oy=root.__y; mv=false; try{ el.setPointerCapture(id); }catch(x){} });
  el.addEventListener("pointermove",function(e){ if(id!==e.pointerId) return; var dx=e.clientX-sx, dy=e.clientY-sy;
    if(!mv&&Math.abs(dx)+Math.abs(dy)>7){ mv=true; if(cur) { clearTimeout(hideT); } }
    if(mv){ place(ox+dx,oy+dy); } });
  function up(e){ if(id!==e.pointerId) return; id=null;
    if(mv){ GS.x=root.__x; GS.y=root.__y; gsave(); if(cur&&talkDone){ clearTimeout(hideT); hideT=setTimeout(hide,2500); } }   /* v88: hilane se awaaz nahi kat'ti */
    else if(isTap){ if(el.__undock&&now()-el.__undock<600) return; var a=$("section.tab.active"), k=a&&TABK[tabId(a)]; say(k||"tap",{force:1}); } }
  el.addEventListener("pointerup",up); el.addEventListener("pointercancel",up);
}
function show(){ clearTimeout(hideT); root.classList.remove("dock"); root.classList.add("talk"); }
function hide(force){ clearTimeout(hideT);
  /* v88 (Asad): jab tak poora na bole tab tak band nahi — awaaz chal rahi ho to thoda ruk kar dobara dekho */
  if(force!==true&&cur){ var busyA=false; try{ busyA=!!(audio&&!audio.ended&&!audio.paused)||!!(W.speechSynthesis&&W.speechSynthesis.speaking); }catch(e){} if(busyA&&(now()-(root&&root.__t0||0))<40000){ hideT=setTimeout(hide,700); return; } }
  stopAudio(); cur=null; talkDone=true; if(root){ root.classList.remove("talk"); if(root.__wake) root.__wake(); } setFace(0); if(qq.length){ var n=qq.shift(); setTimeout(function(){ say(n[0],n[1]); },250); } }
function setFace(l){ if(!fimg) return; var c=GS.c||"g", s="/brand/gd_"+c+"f_"+l+".webp"; if(fimg.__l===l) return; fimg.__l=l; fimg.src=s; }
function stopAudio(){ clearInterval(lipT); clearTimeout(blinkT); if(audio){ try{ audio.pause(); }catch(e){} audio=null; } try{ W.speechSynthesis&&W.speechSynthesis.cancel(); }catch(e){} $$("i",wave).forEach(function(i){ i.style.height="3px"; }); }
function lip(lv){ setFace(lv); var hs=lv===2?[8,12,9,11,7]:lv===1?[5,7,6,8,4]:[3,3,3,3,3]; $$("i",wave).forEach(function(i,j){ i.style.height=(hs[j]+(lv?Math.random()*3:0)|0)+"px"; }); }
function blink(){ clearTimeout(blinkT); blinkT=setTimeout(function(){ if(!cur) return; if(fimg.__l===0){ setFace(3); setTimeout(function(){ if(fimg.__l===3) setFace(0); },140); } blink(); },2200+Math.random()*2600); }
function busyUI(){ return !!D.querySelector(".sheet-bg,.drawer-bg,.rmw:not(.gxhome),#auth:not([hidden]),.rmover"); }
function topIfBusy(){ if(!root) return; if(busyUI()) place(W.innerWidth-70,(parseInt(getComputedStyle(H).getPropertyValue("--top"))||0)+58); else place(GS.x,GS.y); }
function say(k,o){
  o=o||{}; if(!root||!TIPS[k]||GS.off) return;
  topIfBusy();   /* v85: popup / sheet khula ho to guide upar chala jaata hai — neeche wale button ke upar bubble nahi */
  if(!o.force&&GS.seen[k]) return;
  if(o.q&&cur){ qq.push([k,o]); return; }
  if(!o.q) qq=qq.filter(function(x){ return x[0]!==k; });
  GS.seen[k]=1; gsave();
  stopAudio(); cur=k; talkDone=false; root.__t0=now(); var c=GS.c||"g";
  tx.textContent=txt(k,c); show();
  A(tx,[{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{d:320});
  blink();
  var V=W.__GDV, info=V&&V[c]&&V[c][k], done=false;
  function fin(){ if(done||cur!==k) return; done=true; talkDone=true; clearInterval(lipT); lip(0); hideT=setTimeout(hide,qq.length?900:3200); }
  if(GS.mute){ setTimeout(fin,Math.max(2200,txt(k,c).length*60)); return; }
  if(info){
    var au=new Audio("/play/gd"+c+"_"+k+".v"+(V.v||1)+".mp3"); audio=au; au.preload="auto";
    au.onended=fin; au.onerror=function(){ if(audio===au){ audio=null; tts(k,c,fin); } };
    var e=info.e||"";
    lipT=setInterval(function(){ if(audio!==au) return; var i=Math.floor(au.currentTime/0.06); lip(+(e.charAt(i)||0)); },60);
    var p=au.play(); if(p&&p.catch) p.catch(function(){ if(audio===au){ audio=null; clearInterval(lipT); tts(k,c,fin); } });
    setTimeout(function(){ if(audio===au&&!au.ended&&!au.paused){ var left=(au.duration&&isFinite(au.duration))?(au.duration-au.currentTime):3; setTimeout(fin,Math.max(600,left*1000+400)); return; } fin(); },(info.d||4)*1000+2500);
  } else tts(k,c,fin);
}
function tts(k,c,fin){
  var ss=W.speechSynthesis; if(!ss||!W.SpeechSynthesisUtterance){ setTimeout(fin,2600); return; }
  try{ var u=new SpeechSynthesisUtterance(deva(k,c)); u.lang="hi-IN"; u.rate=1.02; u.pitch=c==="g"?1.15:0.9;
    var vs=ss.getVoices().filter(function(v){ return /^hi/i.test(v.lang); }); if(vs.length) u.voice=vs[0];
    clearInterval(lipT); var on=true; lipT=setInterval(function(){ if(on) lip(Math.random()<.35?0:(Math.random()<.5?1:2)); },110);
    u.onend=u.onerror=function(){ on=false; fin(); }; ss.speak(u); setTimeout(function(){ if(ss.speaking) return; on=false; fin(); },Math.max(9000,deva(k,c).length*120)); }catch(e){ setTimeout(fin,2600); }
}
var TABV={}; for(var _k in TABK) TABV[TABK[_k]]=1;
GD.onTab=function(id){ var k=TABK[id]; if(!k||!root||root.hidden||GS.off||GS.seen[k]) return;
  qq=qq.filter(function(x){ return !TABV[x[0]]; });
  say(k,{q:!!cur&&!talkDone}); };   /* v88: bolte guide ko tab badalne se beech me mat roko — line me lagao */
GD.gameCheck=function(){ if(!root) return; var g=!!$(".rmw:not(.gxhome)"); if(g!==!!root.__g){ root.__g=g; root.style.display=g?"none":""; if(g) hide(true); } };
GD.off=function(){ GS.off=1; gsave(); qq=[]; stopAudio(); cur=null; talkDone=true;
  if(root){ var r=root; r.classList.remove("talk"); A(av,[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.2) rotate(30deg)"}],{d:320,f:"forwards"}); setTimeout(function(){ r.hidden=true; },330); }
  try{ var t=$("#toast"); if(t){ t.textContent="🧑‍🏫 Guide band. Wapas chahiye to ⋮ Menu me 'Guide' dabao"; t.classList.add("show"); setTimeout(function(){ t.classList.remove("show"); },3200); } }catch(e){}
};
GD.on=function(){ GS.off=0; gsave(); if(!GS.c){ chooser(); return; } build(); root.hidden=false; root.style.display=""; place(GS.x,GS.y); say("hi",{force:1}); };
GD.say=function(k){ say(k,{force:1}); };
GD.change=function(){ GS.c=0; gsave(); stopAudio(); if(root){ root.remove(); root=null; } chooser(); };
W.ASBGuide=GD;

function drawerIn(bg){
  var dr=$(".drawer",bg); if(!dr) return;
  A(dr,[{transform:"translateX(100%)"},{transform:"none"}],{d:460,e:"cubic-bezier(.2,.9,.25,1)"});
  $$(".dr-it,.dr-sep",dr).slice(0,16).forEach(function(k,i){ seen.add(k); A(k,[{opacity:0,transform:"translateX(46px)"},{opacity:1,transform:"none"}],{d:460,l:80+i*35,e:SPRING}); });
  var h3=$("h3",dr); if(h3) seen.add(h3);
  setTimeout(function(){ M.decorate(dr,60); },20);
  if(!GD.ready||$(".u82dr",dr)) return;
  var c=GS.c||"g", on=!GS.off&&!!GS.c;
  function row(title,sub,tag,fn){ var b=mk("button","dr-it u82dr"); b.type="button"; var im=new Image(); im.className="ic"; im.alt=""; im.src="/brand/gd_av_"+c+".webp"; im.style.borderRadius="50%"; b.appendChild(im);
    var w=mk("span",null,title); w.appendChild(mk("small",null,sub)); b.appendChild(w); if(tag!=null){ var tg=mk("span","tg"+(tag==="ON"?" on":""),tag); b.appendChild(tg); }
    b.addEventListener("click",function(){ bg.remove(); fn(); }); return b; }
  var r1=row(on?"Guide — "+NAME[c]:"Guide",on?"Tap karo, Hinglish me samjhata hai · awaaz: ElevenLabs":"Band hai — on karo",on?"ON":"OFF",function(){ if(on) GD.off(); else GD.on(); });
  var vo=$("[data-vo]",dr), ref=vo&&vo.nextSibling||$(".dr-sep",dr);
  dr.insertBefore(r1,ref||null);
  if(on){ var o=c==="g"?"b":"g"; var r2=row("Guide badlo","Ab "+NAME[o]+" samjhaye",null,GD.change); r2.firstChild.src="/brand/gd_av_"+o+".webp"; dr.insertBefore(r2,r1.nextSibling); }
}
function tapHook(){
  D.addEventListener("click",function(e){ if(!GD.ready||!root||root.hidden||GS.off) return; var t=e.target; if(!t||!t.closest) return;
    if(t.closest("#u82g,#u82ch,#nav,.rmw:not(.gxhome)")) return;
    if(t.closest("#hdrMenu")){ say("menu"); return; }
    var b=t.closest("button,.btn,a,.card,[role=button],summary"); if(!b||!(b.closest("#app")||b.closest(".sheet"))) return;
    var s=(b.innerText||b.textContent||"").toLowerCase().slice(0,140); if(!s) return;
    for(var i=0;i<KW.length;i++){ if(KW[i][0].test(s)){ var k=KW[i][1]; if(!GS.seen[k]) say(k,{q:!!cur}); return; } }
  },true);
}

/* ---------------------------------------------------------------- shuru */
function boot(){ added([]); var g=$("#mgate"); if(g) siteIn(g); guideInit(); tapHook(); }
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",boot); else boot();
})();
