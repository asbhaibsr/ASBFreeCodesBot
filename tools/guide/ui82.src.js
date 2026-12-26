/* Copyright by - @asbhaibsr · ASB Rewards — v82: har page par animation + Mini App guide (Riya / Kabir)
   Sirf transform / opacity — phone par halka. "Kam motion" wale phone par sab band. Games ke andar kuch nahi chhuta. */
(function(){
"use strict";
if(window.__u82) return; window.__u82=1;
var D=document, H=D.documentElement, W=window;
var RM=false; try{ RM=W.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
var APPM=!!W.__ASBAPP, GP=/^\/tn\//.test(location.pathname);
var TG=W.Telegram&&W.Telegram.WebApp, INTG=!!(TG&&TG.initData), QG=/[?&]guide=1\b/.test(location.search);
function $(s,r){ return (r||D).querySelector(s); }
function $$(s,r){ return Array.prototype.slice.call((r||D).querySelectorAll(s)); }
function mk(t,c,x){ var e=D.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
function now(){ return Date.now(); }
function A(el,kf,o){ if(RM||!el||!el.animate) return null; o=o||{};
  try{ return el.animate(kf,{duration:o.d||460,delay:o.l||0,easing:o.e||"cubic-bezier(.2,.8,.2,1)",fill:o.f||"backwards"}); }catch(e){ return null; } }
var SPRING="cubic-bezier(.34,1.56,.64,1)";

/* ---------------------------------------------------------------- CSS */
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
"#u82g{position:fixed;left:0;top:0;z-index:79;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}"+
"#u82g[hidden]{display:none}"+
".u82av{position:relative;width:58px;height:58px;border-radius:50%;padding:0;border:0;background:radial-gradient(circle at 50% 35%,#5b3ee0,#22125e);box-shadow:0 8px 22px rgba(0,0,0,.45),0 0 0 2px rgba(255,200,61,.85);cursor:grab;transition:transform .3s "+SPRING+",opacity .25s}"+
".u82av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;pointer-events:none}"+
".u82av::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(255,200,61,.7);animation:u82ring 2.2s ease-out infinite;pointer-events:none}"+
".u82av .u82dot{position:absolute;right:-2px;top:-2px;width:14px;height:14px;border-radius:50%;background:#34d399;box-shadow:0 0 0 2px #120a33}"+
"#u82g.talk .u82av{transform:scale(.4);opacity:0;pointer-events:none}"+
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
"#u82ch{position:fixed;left:50%;bottom:calc(var(--nav,64px) + var(--bot,0px) + 22px);transform:translateX(-50%);z-index:79;width:min(340px,calc(100vw - 24px));padding:12px 14px 10px;border-radius:22px;background:linear-gradient(160deg,rgba(40,26,104,.98),rgba(14,10,40,.98));border:1px solid rgba(255,255,255,.12);box-shadow:0 20px 50px rgba(0,0,0,.55);color:#fff;text-align:center}"+
"#u82ch h4{margin:0;font-size:1rem}#u82ch p{margin:2px 0 6px;font-size:.78rem;color:#cfc8f5}"+
".u82ps{display:flex;gap:10px;justify-content:center}"+
".u82p{flex:1;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);border-radius:16px;padding:6px 4px 8px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;font-weight:800;font-size:.86rem}"+
".u82p img{height:128px;width:auto;animation:u82bob 2.6s ease-in-out infinite;pointer-events:none}.u82p+.u82p img{animation-delay:-1.3s}"+
".u82p:active{transform:scale(.97)}"+
".u82no{margin-top:6px;border:0;background:none;color:#b3bbe3;font-size:.78rem;text-decoration:underline;text-underline-offset:3px}"+
""+
"@media (prefers-reduced-motion:reduce){.u82abg b,.u82abg i,.u82pill::after,.u82av::after,.u82p img,#auth .au-btn::after,.u82 #hdrProf::before{animation:none!important}}";
var st=mk("style"); st.id="u82css"; st.textContent=css; (D.head||H).appendChild(st);
H.classList.add("u82");

/* ---------------------------------------------------------------- har tab ka alag andaz */
var FX={
  home:{s:65,d:540,f:function(){ return [{opacity:0,transform:"translateY(30px) scale(.97)"},{opacity:1,transform:"none"}]; }},
  drops:{s:80,d:560,e:SPRING,f:function(){ return [{opacity:0,transform:"scale(.82)"},{opacity:1,transform:"none"}]; }},
  earn:{s:60,d:520,f:function(i){ return [{opacity:0,transform:"translateX("+(i%2?46:-46)+"px)"},{opacity:1,transform:"none"}]; }},
  top:{s:55,d:560,f:function(){ return [{opacity:0,transform:"perspective(700px) rotateX(-72deg)",transformOrigin:"50% 0"},{opacity:1,transform:"perspective(700px) rotateX(0)",transformOrigin:"50% 0"}]; }},
  me:{s:70,d:600,f:function(){ return [{opacity:0,clipPath:"inset(0 0 100% 0 round 18px)",transform:"translateY(12px)"},{opacity:1,clipPath:"inset(0 0 0 0 round 18px)",transform:"none"}]; }},
  giveaway:{s:80,d:620,e:SPRING,f:function(i){ return [{opacity:0,transform:"rotate("+(i%2?7:-7)+"deg) scale(.86) translateY(24px)"},{opacity:1,transform:"none"}]; }},
  tasks:{s:45,d:480,f:function(){ return [{opacity:0,transform:"translate(34px,-10px)"},{opacity:1,transform:"none"}]; }},
  daily:{s:70,d:700,e:"linear",f:function(){ return [{opacity:0,transform:"translateY(-40px)"},{opacity:1,transform:"translateY(8px)",offset:.55},{transform:"translateY(-3px)",offset:.8},{opacity:1,transform:"none"}]; }},
  refer:{s:70,d:640,e:SPRING,f:function(){ return [{opacity:0,transform:"rotate(-6deg) translateY(18px)",transformOrigin:"0 0"},{opacity:1,transform:"none",transformOrigin:"0 0"}]; }},
  notif:{s:50,d:460,f:function(){ return [{opacity:0,transform:"translateX(60px)"},{opacity:1,transform:"none"}]; }},
  video:{s:70,d:560,f:function(){ return [{opacity:0,transform:"scale(1.08)"},{opacity:1,transform:"none"}]; }},
  _:{s:55,d:460,f:function(){ return [{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"none"}]; }}
};
FX.entries=FX.giveaway; FX.cards=FX.drops; FX.adv=FX.earn; FX.app=FX.home;
var seen=typeof WeakSet==="function"?new WeakSet():{has:function(){return false;},add:function(){}};
var enterAt={};
function items(root){
  var k=Array.prototype.slice.call(root.children), g=0;
  while(k.length===1&&k[0].children.length>1&&g<3){ k=Array.prototype.slice.call(k[0].children); g++; }
  return k.filter(function(e){ return e.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(e.tagName)&&!e.classList.contains("sk"); });
}
var io=null;
try{ io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting) return; io.unobserve(en.target); var f=en.target.__u82f||FX._;
  A(en.target,f.f(en.target.__u82i||0),{d:f.d,e:f.e}); }); },{rootMargin:"0px 0px -6% 0px"}); }catch(e){}
function enter(root,f,maxN){
  if(RM) return; var vh=W.innerHeight||700, n=0;
  items(root).forEach(function(k,i){ if(seen.has(k)) return; seen.add(k);
    var r=k.getBoundingClientRect(); if(!r.height) return;
    if(r.top<vh+30&&n<(maxN||10)){ A(k,f.f(n),{d:f.d,l:n*f.s,e:f.e}); n++; }
    else if(io){ k.__u82f=f; k.__u82i=i; io.observe(k); } });
}
function tabId(sec){ return (sec.id||"").replace(/^t-/,""); }
function tabEnter(sec){ var id=tabId(sec); enterAt[id]=now(); enter(sec,FX[id]||FX._); if(GD.ready) GD.onTab(id); }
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
      if(now()-(enterAt[id]||0)<2200||s.__u82sk){ s.__u82sk=0; enter(s,FX[id]||FX._); } });
  }).observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
  $$("section.tab",main).forEach(function(s){ if($(".sk",s)) s.__u82sk=1; });
  var a=$("section.tab.active",main); if(a) setTimeout(function(){ if(!$(".sk",a)) tabEnter(a); else a.__u82sk=1; },30);
}

/* ---------------------------------------------------------------- nav, header, tap */
function navInit(){
  var nav=$("#nav"); if(!nav||nav.__u82) return; nav.__u82=1; nav.classList.add("u82n");
  var pill=mk("i","u82pill"); nav.insertBefore(pill,nav.firstChild);
  function place(){ var b=$("button.on",nav); if(!b||!b.offsetWidth){ pill.style.opacity="0"; return; }
    pill.style.width=b.offsetWidth+"px"; pill.style.height=b.offsetHeight+"px"; pill.style.transform="translate("+b.offsetLeft+"px,"+b.offsetTop+"px)"; pill.style.opacity="1"; }
  new MutationObserver(function(){ requestAnimationFrame(place); }).observe(nav,{subtree:true,attributes:true,attributeFilter:["class"]});
  W.addEventListener("resize",function(){ requestAnimationFrame(place); });
  var app=$("#app"); if(app) new MutationObserver(function(){ setTimeout(place,60); }).observe(app,{attributes:true,attributeFilter:["hidden"]});
  setTimeout(place,80);
  nav.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest("button"); if(!b) return;
    A($("i",b),[{transform:"scale(1)"},{transform:"scale(1.35) translateY(-5px) rotate(-6deg)"},{transform:"scale(1)"}],{d:420,f:"none",e:"ease-out"}); });
  var bell=$("#bellIc"), bdg=$("#bellBadge");
  if(bell&&!RM) setInterval(function(){ if(D.hidden||!bdg||bdg.hidden) return;
    A(bell,[{transform:"rotate(0)"},{transform:"rotate(16deg)"},{transform:"rotate(-13deg)"},{transform:"rotate(9deg)"},{transform:"rotate(-5deg)"},{transform:"rotate(0)"}],{d:800,f:"none",e:"ease-in-out"}); },7000);
}
function rippleInit(){
  if(RM) return; var lay=mk("div"); lay.id="u82rip"; D.body.appendChild(lay);
  D.addEventListener("pointerdown",function(e){ var t=e.target; if(!t||!t.closest) return;
    if(t.closest(".rmw:not(.gxhome),canvas,input,textarea,#u82g")) return;
    if(!t.closest("button,.btn,a,summary,[role=button],.card,.au-btn,.wcard")) return;
    var i=mk("i"); i.style.left=e.clientX+"px"; i.style.top=e.clientY+"px"; lay.appendChild(i);
    var a=A(i,[{transform:"scale(0)",opacity:1},{transform:"scale(1.6)",opacity:0}],{d:560,f:"forwards",e:"cubic-bezier(.1,.7,.3,1)"});
    setTimeout(function(){ i.remove(); },600); if(!a) i.remove(); },{passive:true,capture:true});
}

/* ---------------------------------------------------------------- sheet, toast */
function sheetIn(bg){
  var sh=$(".sheet",bg); if(!sh) return;
  A(sh,[{opacity:0,transform:"translateY(70px) scale(.94)"},{opacity:1,transform:"translateY(-6px) scale(1.01)",offset:.62},{opacity:1,transform:"none"}],{d:560,e:"cubic-bezier(.2,.9,.25,1)"});
  items(sh).slice(0,9).forEach(function(k,i){ A(k,[{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"none"}],{d:420,l:110+i*45}); });
}
function toastInit(){
  var t=$("#toast"); if(!t||t.__u82) return; t.__u82=1; var on=false;
  new MutationObserver(function(){ var s=t.classList.contains("show"); if(s&&!on)
    A(t,[{opacity:0,transform:"translate(-50%,-28px) scale(.82)"},{opacity:1,transform:"translate(-50%,4px) scale(1.04)",offset:.6},{opacity:1,transform:"translate(-50%,0) scale(1)"}],{d:520,f:"none"});
    on=s; }).observe(t,{attributes:true,attributeFilter:["class"]});
}

/* ---------------------------------------------------------------- login page */
function authInit(){
  var au=$("#auth"); if(!au||au.__u82) return; au.__u82=1;
  var bg=mk("div","u82abg"); bg.appendChild(mk("b"));
  if(!RM){ var n=(navigator.hardwareConcurrency||4)<=2?7:14; for(var i=0;i<n;i++){ var p=mk("i"); var s=2+Math.random()*3;
    p.style.cssText="left:"+(Math.random()*100).toFixed(1)+"%;width:"+s.toFixed(1)+"px;height:"+s.toFixed(1)+"px;animation-duration:"+(9+Math.random()*9).toFixed(1)+"s;animation-delay:-"+(Math.random()*12).toFixed(1)+"s;--dx:"+((Math.random()*60-30)|0)+"px";
    bg.appendChild(p); } }
  au.insertBefore(bg,au.firstChild);
  function show(){ if(au.hidden) return;
    A($(".au-top",au),[{opacity:0,transform:"translateY(-24px)"},{opacity:1,transform:"none"}],{d:520});
    A($(".alogo2",au),[{opacity:0,transform:"scale(.6) rotate(-8deg)"},{opacity:1,transform:"none"}],{d:700,l:80,e:SPRING});
    A($("#auHero",au),[{opacity:0,transform:"translateY(26px) scale(.96)"},{opacity:1,transform:"none"}],{d:640,l:140});
    $$("#auStart > *:not([hidden])",au).forEach(function(k,i){ A(k,[{opacity:0,transform:"translateY(22px)"},{opacity:1,transform:"none"}],{d:480,l:300+i*70}); });
  }
  new MutationObserver(function(){ if(!au.hidden) show(); }).observe(au,{attributes:true,attributeFilter:["hidden"]});
  var fm=$("#auForm",au); if(fm) new MutationObserver(function(){ if(fm.hidden) return;
    $$(".au-fhead,.au-seg,.au-f:not([hidden]),.au-note,.au-go",fm).forEach(function(k,i){ A(k,[{opacity:0,transform:"translateX(30px)"},{opacity:1,transform:"none"}],{d:440,l:i*55}); }); }).observe(fm,{attributes:true,attributeFilter:["hidden"]});
  show();
}

/* ---------------------------------------------------------------- website (asbrewards.online) */
function siteIn(g){
  if(g.__u82) return; g.__u82=1;
  if(!g.classList.contains("wsite")){ var bx=$(".gbox",g); A(bx,[{opacity:0,transform:"translateY(40px) scale(.92)"},{opacity:1,transform:"none"}],{d:620,e:SPRING}); return; }
  A($(".wnav",g),[{opacity:0,transform:"translateY(-100%)"},{opacity:1,transform:"none"}],{d:560});
  var hero=$("section",g);
  if(hero){ $$(".whl > *",hero).forEach(function(k,i){ A(k,[{opacity:0,transform:"translateY(34px)"},{opacity:1,transform:"none"}],{d:640,l:120+i*90}); });
    var h1=$("h1 span",hero); if(h1) A(h1,[{opacity:0,transform:"rotate(-3deg) scale(1.6)"},{opacity:1,transform:"rotate(-3deg) scale(1)"}],{d:700,l:520,e:SPRING});
    var art=$(".wart img",hero); if(art) A(art,[{opacity:0,transform:"translateX(60px) rotate(8deg) scale(.9)"},{opacity:1,transform:"none"}],{d:900,l:200,e:SPRING}); }
  var MAP=[[".wcard",{s:0,d:560,e:SPRING,f:function(){ return [{opacity:0,transform:"scale(.8) translateY(20px)"},{opacity:1,transform:"none"}]; }}],
    [".wsteps li",{s:0,d:520,f:function(){ return [{opacity:0,transform:"translateX(-40px)"},{opacity:1,transform:"none"}]; }}],
    [".wfaq details",{s:0,d:460,f:function(){ return [{opacity:0,transform:"translateY(20px)"},{opacity:1,transform:"none"}]; }}],
    [".wgin > *",{s:0,d:600,f:function(){ return [{opacity:0,transform:"scale(.94)"},{opacity:1,transform:"none"}]; }}],
    ["section:not(:first-of-type) > h2,.wfoot",{s:0,d:520,f:function(){ return [{opacity:0,transform:"translateY(26px)"},{opacity:1,transform:"none"}]; }}]];
  MAP.forEach(function(m){ $$(m[0],g).forEach(function(k,i){ if(!io||seen.has(k)) return; seen.add(k); k.__u82f={d:m[1].d,e:m[1].e,f:function(){ return m[1].f(i); }}; k.__u82i=i; io.observe(k); }); });
}

/* ---------------------------------------------------------------- games hub (sirf bahar wala page) */
var hubAt=null, hubEl=null;
function hubIn(){
  var hw=$(".rmw.gxhome"); if(!hw){ hubEl=null; return; }
  if(hw!==hubEl){ hubEl=hw; hubAt=now(); }
  if(now()-hubAt>2500) return;
  var sc=$(".gxsc",hw); if(!sc) return;
  enter(sc,{s:60,d:560,f:function(){ return [{opacity:0,transform:"perspective(800px) translateY(34px) rotateX(16deg)"},{opacity:1,transform:"none"}]; }},8);
  $$(".gxtrack",hw).forEach(function(tr){ Array.prototype.slice.call(tr.children,0,5).forEach(function(c,i){ if(seen.has(c)) return; seen.add(c);
    A(c,[{opacity:0,transform:"translateX(70px) scale(.9)"},{opacity:1,transform:"none"}],{d:560,l:200+i*70,e:SPRING}); }); });
}

/* ---------------------------------------------------------------- body watcher */
var pend=0;
function bodyTick(){ pend=0;
  var g=$("#mgate"); if(g) siteIn(g);
  hubIn(); if(GD.ready) GD.gameCheck(); watchTabs(); navInit(); toastInit(); authInit();
}
function bodyInit(){
  new MutationObserver(function(rs){
    for(var i=0;i<rs.length;i++){ var a=rs[i].addedNodes; for(var j=0;j<a.length;j++){ var n=a[j];
      if(n.nodeType!==1) continue; if(n.classList.contains("sheet-bg")) sheetIn(n); else if(n.classList.contains("drawer-bg")) drawerIn(n); } }
    if(!pend){ pend=1; requestAnimationFrame(bodyTick); }
  }).observe(D.body,{childList:true,subtree:true});
  bodyTick();
}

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
var root,av,bub,face,fimg,fimg2,tx,nm,wave,mu,audio=null,cur=null,qq=[],hideT=0,lipT=0,blinkT=0;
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
  bub.addEventListener("click",function(e){ if(e.target===x||e.target===mu) return; if(!cur) return; clearTimeout(hideT); hideT=setTimeout(hide,2500); });
  W.addEventListener("resize",function(){ place(GS.x,GS.y); });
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
    if(mv){ GS.x=root.__x; GS.y=root.__y; gsave(); if(cur){ clearTimeout(hideT); hideT=setTimeout(hide,2500); } }
    else if(isTap){ var a=$("section.tab.active"), k=a&&TABK[tabId(a)]; say(k||"tap",{force:1}); } }
  el.addEventListener("pointerup",up); el.addEventListener("pointercancel",up);
}
function show(){ clearTimeout(hideT); root.classList.add("talk"); }
function hide(){ clearTimeout(hideT); stopAudio(); cur=null; if(root) root.classList.remove("talk"); setFace(0); if(qq.length){ var n=qq.shift(); setTimeout(function(){ say(n[0],n[1]); },250); } }
function setFace(l){ if(!fimg) return; var c=GS.c||"g", s="/brand/gd_"+c+"f_"+l+".webp"; if(fimg.__l===l) return; fimg.__l=l; fimg.src=s; }
function stopAudio(){ clearInterval(lipT); clearTimeout(blinkT); if(audio){ try{ audio.pause(); }catch(e){} audio=null; } try{ W.speechSynthesis&&W.speechSynthesis.cancel(); }catch(e){} $$("i",wave).forEach(function(i){ i.style.height="3px"; }); }
function lip(lv){ setFace(lv); var hs=lv===2?[8,12,9,11,7]:lv===1?[5,7,6,8,4]:[3,3,3,3,3]; $$("i",wave).forEach(function(i,j){ i.style.height=(hs[j]+(lv?Math.random()*3:0)|0)+"px"; }); }
function blink(){ clearTimeout(blinkT); blinkT=setTimeout(function(){ if(!cur) return; if(fimg.__l===0){ setFace(3); setTimeout(function(){ if(fimg.__l===3) setFace(0); },140); } blink(); },2200+Math.random()*2600); }
function say(k,o){
  o=o||{}; if(!root||!TIPS[k]||GS.off) return;
  if(!o.force&&GS.seen[k]) return;
  if(o.q&&cur){ qq.push([k,o]); return; }
  if(!o.q) qq=qq.filter(function(x){ return x[0]!==k; });
  GS.seen[k]=1; gsave();
  stopAudio(); cur=k; var c=GS.c||"g";
  tx.textContent=txt(k,c); show();
  A(tx,[{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{d:320});
  blink();
  var V=W.__GDV, info=V&&V[c]&&V[c][k], done=false;
  function fin(){ if(done||cur!==k) return; done=true; clearInterval(lipT); lip(0); hideT=setTimeout(hide,qq.length?900:3200); }
  if(GS.mute){ setTimeout(fin,Math.max(2200,txt(k,c).length*60)); return; }
  if(info){
    var au=new Audio("/play/gd"+c+"_"+k+".v"+(V.v||1)+".mp3"); audio=au; au.preload="auto";
    au.onended=fin; au.onerror=function(){ if(audio===au){ audio=null; tts(k,c,fin); } };
    var e=info.e||"";
    lipT=setInterval(function(){ if(audio!==au) return; var i=Math.floor(au.currentTime/0.06); lip(+(e.charAt(i)||0)); },60);
    var p=au.play(); if(p&&p.catch) p.catch(function(){ if(audio===au){ audio=null; clearInterval(lipT); tts(k,c,fin); } });
    setTimeout(fin,(info.d||4)*1000+2500);
  } else tts(k,c,fin);
}
function tts(k,c,fin){
  var ss=W.speechSynthesis; if(!ss||!W.SpeechSynthesisUtterance){ setTimeout(fin,2600); return; }
  try{ var u=new SpeechSynthesisUtterance(deva(k,c)); u.lang="hi-IN"; u.rate=1.02; u.pitch=c==="g"?1.15:0.9;
    var vs=ss.getVoices().filter(function(v){ return /^hi/i.test(v.lang); }); if(vs.length) u.voice=vs[0];
    clearInterval(lipT); var on=true; lipT=setInterval(function(){ if(on) lip(Math.random()<.35?0:(Math.random()<.5?1:2)); },110);
    u.onend=u.onerror=function(){ on=false; fin(); }; ss.speak(u); setTimeout(function(){ on=false; fin(); },9000); }catch(e){ setTimeout(fin,2600); }
}
var TABV={}; for(var _k in TABK) TABV[TABK[_k]]=1;
GD.onTab=function(id){ var k=TABK[id]; if(!k||!root||root.hidden||GS.off||GS.seen[k]) return;
  qq=qq.filter(function(x){ return !TABV[x[0]]; });
  if(cur&&(TABV[cur]||cur==="move")) say(k); else say(k,{q:!!cur}); };
GD.gameCheck=function(){ if(!root) return; var g=!!$(".rmw:not(.gxhome)"); if(g!==!!root.__g){ root.__g=g; root.style.display=g?"none":""; if(g) hide(); } };
GD.off=function(){ GS.off=1; gsave(); qq=[]; stopAudio(); cur=null;
  if(root){ var r=root; r.classList.remove("talk"); A(av,[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.2) rotate(30deg)"}],{d:320,f:"forwards"}); setTimeout(function(){ r.hidden=true; },330); }
  try{ var t=$("#toast"); if(t){ t.textContent="🧑‍🏫 Guide band. Wapas chahiye to ⋮ Menu me 'Guide' dabao"; t.classList.add("show"); setTimeout(function(){ t.classList.remove("show"); },3200); } }catch(e){}
};
GD.on=function(){ GS.off=0; gsave(); if(!GS.c){ chooser(); return; } build(); root.hidden=false; root.style.display=""; place(GS.x,GS.y); say("hi",{force:1}); };
GD.say=function(k){ say(k,{force:1}); };
GD.change=function(){ GS.c=0; gsave(); stopAudio(); if(root){ root.remove(); root=null; } chooser(); };
W.ASBGuide=GD;

function drawerIn(bg){
  var dr=$(".drawer",bg); if(!dr) return;
  $$(".dr-it,.dr-sep",dr).slice(0,14).forEach(function(k,i){ A(k,[{opacity:0,transform:"translateX(40px)"},{opacity:1,transform:"none"}],{d:420,l:60+i*35}); });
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
function boot(){ bodyInit(); rippleInit(); guideInit(); tapHook(); }
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",boot); else boot();
})();
