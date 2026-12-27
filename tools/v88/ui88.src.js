/* Copyright by - @asbhaibsr · ASB Rewards v88 — Mini App + website:
   saaf parda (wallpaper hata), header/nav ke peeche kuch nahi, Kamao ke card, Khazana sirf Home par aur chhota,
   Profile ke 4 hisse (kam scroll), har 2 minute me EK cheez (video jaisi), tab badalte hi cards udte hue aate hain,
   har tap par chamak, website: upar ke button hate, neeche ke button theek, games me "Online khelo" bhi,
   login par captcha + sharten ka tick. Bina library. */
(function(){"use strict";
var D=document,W=window,H=D.documentElement;
if(W.__ui88) return; W.__ui88=1;
function BR(){ return W.__asb88||{}; }
function lang(){ try{ var b=BR(); if(b.lang) return b.lang(); }catch(e){} try{ return localStorage.getItem("asb_lang")||"en"; }catch(e){ return "en"; } }
function L(h,e){ return lang()==="en"?e:h; }
var RM=false; try{ RM=matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
function LITE(){ return H.classList.contains("lite")||H.classList.contains("m83-lite"); }
function $(s,r){ return (r||D).querySelector(s); }
function $$(s,r){ return Array.prototype.slice.call((r||D).querySelectorAll(s)); }
function mk(t,c,x){ var e=D.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
function A(el,kf,o){ o=o||{}; if(!el||!el.animate||RM) return null; try{ return el.animate(kf,{duration:o.d||500,delay:o.l||0,easing:o.e||"cubic-bezier(.2,.9,.2,1)",fill:o.f||"backwards"}); }catch(e){ return null; } }
var SPRING="cubic-bezier(.34,1.56,.64,1)";
function inGame(){ return !!D.querySelector(".rmw:not(.gxhome),.gmw,.ogw"); }
function busy(){ return !!D.querySelector(".sheet-bg,.drawer-bg,.hp,.rmover,#auth:not([hidden]),#boot,#u82ch")||inGame()||D.hidden; }
function site(){ return !!D.getElementById("mgate"); }

/* ------------------------------------------------------------------ CSS */
var css=
/* 1) wallpaper hatao — saaf gehra rang, halki roshni */
"body::before{background:radial-gradient(90% 55% at 8% -6%,rgba(124,92,255,.22),transparent 62%),radial-gradient(70% 40% at 108% 22%,rgba(255,200,61,.09),transparent 60%),radial-gradient(80% 50% at 50% 112%,rgba(236,72,153,.08),transparent 60%),linear-gradient(180deg,#0d1030 0%,#080a1c 60%,#06071a 100%)!important;background-size:auto!important}"+
/* 2) header poora dhaka — neeche ki cheez uske peeche se na dikhe, naam button ke neeche na jaye */
"header.top{background:linear-gradient(180deg,rgba(9,11,30,.98),rgba(9,11,30,.93))!important;-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);box-shadow:0 12px 26px -14px rgba(0,0,0,.75);border-bottom:1px solid rgba(255,255,255,.06)}"+
"header.top>*{min-width:0}header.top .hbtn{flex:none}header.top .hdr-txt{flex:1 1 0%;min-width:0;overflow:hidden}"+
"header.top .hdr-txt b,header.top .hdr-txt small{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"+
".tk15{position:relative;z-index:1}"+
/* 3) neeche nav ke peeche / neeche content na dikhe */
"#nb88{position:fixed;left:0;right:0;bottom:0;height:calc(var(--nav,74px) + var(--bot,0px) + 26px);background:linear-gradient(180deg,rgba(7,9,24,0) 0%,rgba(7,9,24,.93) 36%,#070918 64%);pointer-events:none;z-index:39;display:none}"+
"#nb88.on{display:block}"+
/* 4) Kamao */
"#t-earn .e84hero,#t-earn .qz29{display:none!important}"+
"#t-earn .e84top .mis-row{display:grid!important;grid-template-columns:58px minmax(0,1fr);grid-template-areas:'ic nm' 'ch ch' 'bt bt';align-items:center;gap:10px 14px;padding:16px!important;border-radius:24px!important;position:relative;overflow:hidden;"+
"background:radial-gradient(120% 90% at 100% 0%,rgba(255,200,61,.24),transparent 55%),linear-gradient(150deg,#3a1f86,#1a1445)!important;border:1px solid rgba(255,210,90,.38)!important;box-shadow:0 16px 34px -16px rgba(124,92,255,.7)}"+
"#t-earn .e84top .mis-row>img.ic{grid-area:ic;width:58px!important;height:58px!important;margin:0!important;animation:fl88 3.4s ease-in-out infinite}"+
"#t-earn .e84top .mis-row>.nm{grid-area:nm;min-width:0!important;width:auto!important}#t-earn .e84top .mis-row>.nm b{display:block;font-size:1.16rem;line-height:1.2}"+
"#t-earn .e84top .mis-row>.nm small{display:block;white-space:normal!important;line-height:1.35;margin-top:4px;opacity:.86}"+
"#t-earn .e84top .mis-row>.e84c{grid-area:ch;justify-self:start;margin:0!important}"+
"#t-earn .e84top .mis-row>.e84b{grid-area:bt;width:100%!important;min-height:48px!important;border-radius:16px!important;display:flex!important;align-items:center;justify-content:center;gap:8px;font-size:15px!important}"+
"#t-earn .eg43.e84l{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px!important;background:none!important;border:0!important;padding:0!important;box-shadow:none!important;overflow:visible!important}"+
"#t-earn .eg43.e84l>.mis-row{position:relative!important;display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:flex-start!important;flex-wrap:nowrap!important;gap:6px!important;min-height:158px;margin:0!important;padding:14px 12px 12px!important;border-radius:20px!important;"+
"border:1px solid rgba(255,255,255,.1)!important;background:radial-gradient(120% 80% at 0% 0%,hsla(var(--h88,260),90%,65%,.24),transparent 62%),linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.02))!important;"+
"overflow:hidden;box-shadow:0 12px 26px -16px rgba(0,0,0,.85);transition:transform .16s cubic-bezier(.2,.9,.2,1)}"+
"#t-earn .eg43.e84l>.mis-row::after{content:'';position:absolute;top:0;bottom:0;width:45%;left:-70%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.12),transparent);transform:skewX(-18deg);animation:sw88 5.5s ease-in-out infinite;animation-delay:calc(var(--i88,0)*.7s);pointer-events:none}"+
"#t-earn .eg43.e84l>.mis-row:active{transform:scale(.965)}"+
"#t-earn .eg43.e84l>.mis-row>img.ic{width:46px!important;height:46px!important;margin:0 0 2px!important;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45));animation:fl88 3.2s ease-in-out infinite;animation-delay:calc(var(--i88,0)*-.45s)}"+
"#t-earn .eg43.e84l>.mis-row>.nm{width:100%!important;min-width:0!important;flex:0 0 auto!important;max-width:100%!important}"+
"#t-earn .eg43.e84l>.mis-row>.nm b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal!important;font-size:.98rem;line-height:1.2;padding-right:2px}"+
"#t-earn .eg43.e84l>.mis-row>.nm small{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal!important;font-size:.74rem;line-height:1.3;opacity:.76;margin-top:3px}"+
"#t-earn .eg43.e84l>.mis-row>.e84c{position:absolute;top:10px;right:10px;margin:0!important;font-size:.66rem!important;padding:3px 8px!important;max-width:calc(100% - 72px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"#t-earn .eg43.e84l>.mis-row>.e84b{margin-top:auto!important;width:100%!important;min-height:38px!important;border-radius:13px!important;display:flex!important;align-items:center;justify-content:center;gap:6px;font-weight:800}"+
"#t-earn .eg43.e84l>.mis-row:last-child:nth-child(odd){grid-column:1/-1;min-height:0;display:grid!important;grid-template-columns:52px minmax(0,1fr) auto;grid-template-areas:'ic nm ch' 'ic nm bt';align-items:center!important;column-gap:12px!important;row-gap:8px!important}"+
"#t-earn .eg43.e84l>.mis-row:last-child:nth-child(odd)>img.ic{grid-area:ic}#t-earn .eg43.e84l>.mis-row:last-child:nth-child(odd)>.nm{grid-area:nm;width:auto!important}"+
"#t-earn .eg43.e84l>.mis-row:last-child:nth-child(odd)>.e84c{grid-area:ch;position:static!important;justify-self:end;max-width:none}"+
"#t-earn .eg43.e84l>.mis-row:last-child:nth-child(odd)>.e84b{grid-area:bt;width:auto!important;margin:0!important;padding:0 18px!important;justify-self:end}"+
"#t-earn .e84b{font-size:.84rem!important;color:#fff!important;height:auto!important;padding:0 12px!important}#t-earn .e84b .l88{display:inline!important;font-size:.84rem!important;font-weight:900;letter-spacing:.01em;color:#fff}"+
"#t-earn .e84b svg{transform:none!important}#t-earn .mis-row.ok .e84b,#t-earn .e84b[style*=gradient]{color:#2a1400!important}#t-earn .mis-row.ok .e84b .l88{color:#2a1400}"+
"#t-earn .e84top .e84b .l88{color:#2a1400!important;font-size:1rem!important}"+
"@keyframes fl88{50%{transform:translateY(-5px) rotate(-4deg)}}@keyframes sw88{0%,70%{left:-70%}100%{left:140%}}"+
/* 5) Khazana — sirf Home par, chhota: 3 kaam ek line me */
"#t-home .qz29{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:12px!important}"+
"#t-home .qz29>*{grid-column:1/-1}#t-home .qz29>.qzr{grid-column:auto;margin:0!important;flex-direction:column;align-items:stretch;text-align:center;gap:6px;padding:10px 6px 8px!important;border-radius:16px}"+
"#t-home .qz29 .qzi{width:auto;font-size:1.55rem;line-height:1;display:block;animation:fl88 3s ease-in-out infinite}#t-home .qz29 .qzr:nth-of-type(2) .qzi{animation-delay:-1s}#t-home .qz29 .qzr:nth-of-type(3) .qzi{animation-delay:-2s}"+
"#t-home .qz29 .qzh{flex-direction:column;align-items:center;gap:2px;font-size:.76rem}#t-home .qz29 .qzh b{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"#t-home .qz29 .qzs{display:none!important}#t-home .qz29 .qzgo{width:100%;min-height:32px;padding:6px 4px;border-radius:11px}"+
"#t-home .qz29 .qzhd small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#t-home .qz29 .qzhd>div{min-width:0}#t-home .qz29 .qzchest{font-size:1.7rem}"+
"#t-home .qz29 .qzst{margin-top:2px;flex-wrap:wrap}#t-home .qz29 .qzcl{margin-top:2px!important;min-height:42px}"+
/* 6) Profile ke hisse */
".seg88{position:sticky;top:var(--hh88,70px);z-index:20;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:5px;margin:2px 0 12px;border-radius:18px;"+
"background:rgba(14,18,42,.94);border:1px solid rgba(255,255,255,.08);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 10px 24px -14px rgba(0,0,0,.8)}"+
".seg88 button{position:relative;z-index:1;min-height:46px;border:0;border-radius:13px;background:transparent;color:rgba(255,255,255,.74);font:800 11.5px/1.1 inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:2px;transition:color .25s;-webkit-tap-highlight-color:transparent;white-space:nowrap;overflow:hidden}"+
".seg88 button i{font-style:normal;font-size:17px;line-height:1}.seg88 button.on{color:#241500}"+
".seg88 .pl88{position:absolute;top:5px;bottom:5px;left:5px;border-radius:13px;background:linear-gradient(180deg,#ffe27a,#ffb800);box-shadow:0 6px 16px -6px rgba(255,184,0,.85);transition:transform .42s "+SPRING+";z-index:0}"+
"#t-me .h88{display:none!important}#t-me>.hintbar{display:none!important}"+
/* 7) har 2 min ek cheez */
"#tip88{position:fixed;left:12px;right:12px;top:calc(var(--hh88,70px) + 8px);z-index:45;display:flex;align-items:center;gap:12px;padding:12px 12px 14px 12px;border-radius:20px;"+
"background:linear-gradient(135deg,rgba(43,31,107,.98),rgba(22,18,58,.98));border:1px solid rgba(255,214,100,.42);box-shadow:0 18px 40px -12px rgba(0,0,0,.75);color:#fff;max-width:540px;margin:0 auto;overflow:hidden;perspective:600px}"+
"#tip88 .ti{flex:none;width:46px;height:46px;border-radius:15px;display:grid;place-items:center;background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.22),rgba(255,255,255,.06));font-size:24px}"+
"#tip88 .ti img{width:34px;height:34px}#tip88 .tm{flex:1;min-width:0}"+
"#tip88 .tm b{display:block;font-size:.92rem;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tip88 .tm b span{display:inline-block}"+
"#tip88 .tm small{display:block;font-size:.74rem;opacity:.82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px}"+
"#tip88 .tb{flex:none;border:0;border-radius:13px;padding:10px 14px;font-weight:900;font-size:.82rem;background:linear-gradient(180deg,#ffe27a,#ffb800);color:#2a1400;box-shadow:0 4px 0 #a86a00}"+
"#tip88 .tb:active{transform:translateY(3px);box-shadow:0 1px 0 #a86a00}"+
"#tip88 .tq{position:absolute;top:2px;right:4px;width:26px;height:26px;border:0;background:none;color:rgba(255,255,255,.6);font-size:14px}"+
"#tip88 .tt{position:absolute;left:0;bottom:0;height:3px;width:100%;transform-origin:0 50%;background:linear-gradient(90deg,#ffb800,#ffe27a);animation:tt88 7s linear forwards}@keyframes tt88{from{transform:scaleX(1)}to{transform:scaleX(0)}}"+
/* 8) tap chamak */
"#fx88{position:fixed;inset:0;pointer-events:none;z-index:2147482000;overflow:hidden}#fx88 i{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%}"+
"#fx88 b{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;border:2px solid rgba(255,214,100,.95)}"+
/* 9) website */
"#mgate .w4nav .em15nb,#mgate .w4nav .w4login{display:none!important}"+
"#mgate .w58b{gap:10px!important}#mgate .w58b .btn{min-height:48px!important;height:auto!important;padding:0 12px!important;font-size:14.5px!important;line-height:1.1!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis;"+
"display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:center!important;gap:8px!important;border-radius:16px!important;position:relative}"+
".w4agree a,#auAgreeL a{color:#ffd23f!important;font-weight:800;text-decoration:underline}"+
"#mgate .w58b .btn img,#mgate .w58b .btn .ic{position:static!important;width:22px!important;height:22px!important;margin:0!important;transform:none!important;top:auto!important;left:auto!important;flex:none}"+
"#mgate .w58b .btn.gold::after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-18deg);animation:sw88 3.6s ease-in-out infinite;pointer-events:none}"+
".pl88g{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}.pl88g>*{flex:1 1 150px}"+
".on88{display:flex!important;align-items:center;justify-content:center;gap:8px;min-height:48px;border-radius:16px;font-weight:900;text-decoration:none;color:#fff!important;background:linear-gradient(135deg,#22c55e,#0ea5a3)!important;border:0!important;box-shadow:0 10px 24px -10px rgba(34,197,94,.8)}"+
/* login: captcha + tick */
".cap88{display:flex;align-items:center;gap:8px;margin:10px 0 4px;flex-wrap:wrap;position:relative}"+
".cap88 canvas{width:128px;height:46px;border-radius:12px;background:#f4f0ff;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}"+
".cap88 input{flex:1 1 100px;min-width:96px;height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.07);color:#fff;font:800 18px/1 ui-monospace,monospace;letter-spacing:.22em;text-transform:uppercase;padding:0 12px;outline:none;transition:border-color .2s,box-shadow .2s}"+
".cap88 input:focus{border-color:#ffd23f;box-shadow:0 0 0 3px rgba(255,210,63,.22)}"+
".cap88 button{width:46px;height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-size:18px;flex:none}"+
".cap88 small{flex-basis:100%;font-size:.72rem;opacity:.7}.cap88.ok input{border-color:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.25)}.cap88.ok small{color:#4ade80;opacity:1}"+
".lk88{position:relative}.lk88>.g88blk{position:absolute;inset:-4px;z-index:5;border-radius:999px;cursor:pointer}.lk88.open>.g88blk{display:none}"+
".shk88{animation:shk88 .42s}@keyframes shk88{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}"+
".fly88{animation:fly88 .7s "+SPRING+" both}@keyframes fly88{from{opacity:0;transform:translate3d(var(--fx,0),var(--fy,40px),0) rotate(var(--fr,0)) scale(.9)}}"+
"@media (prefers-reduced-motion:reduce){#t-earn .eg43.e84l>.mis-row>img.ic,#t-earn .e84top .mis-row>img.ic,#t-home .qz29 .qzi,#t-earn .eg43.e84l>.mis-row::after,#tip88 .tt,.fly88{animation:none!important}}"+
"html.lite #t-earn .eg43.e84l>.mis-row::after,html.m83-lite #t-earn .eg43.e84l>.mis-row::after{display:none}";
var st=mk("style"); st.id="css88"; st.textContent=css; (D.head||H).appendChild(st);

/* ------------------------------------------------------------------ header ki unchai, nav ke neeche parda */
var nb=mk("div"); nb.id="nb88"; D.body.appendChild(nb);
function hh(){ try{ var h=$("header.top"); var v=h&&h.offsetParent!==null?Math.round(h.getBoundingClientRect().bottom):0; if(v>0) H.style.setProperty("--hh88",v+"px"); }catch(e){} }
function navGuard(){ try{ var n=$("#nav"), app=$("#app"); var on=!!(n&&app&&!app.hidden&&n.offsetParent!==null&&getComputedStyle(n).opacity!=="0"&&!site()); nb.classList.toggle("on",on); }catch(e){} }
setInterval(function(){ hh(); navGuard(); },900); W.addEventListener("resize",hh);

/* ------------------------------------------------------------------ Kamao: card ki tarah */
function earn88(){
  var s=$("#t-earn"); if(!s) return;
  $$(".eg43.e84l>.mis-row",s).forEach(function(r,i){
    r.style.setProperty("--h88",String([260,200,35,150,320,280,10,190][i%8])); r.style.setProperty("--i88",String(i));
    var b=$(".e84b",r); if(b&&!$(".l88",b)){ var l=mk("span","l88",L("Kholo","Open")); b.insertBefore(l,b.firstChild); }
  });
  var v=$(".e84top .mis-row .e84b",s); if(v&&!$(".l88",v)){ v.insertBefore(mk("span","l88",L("Video banao","Make a video")),v.firstChild); }
}
/* ------------------------------------------------------------------ Profile: 4 hisse — scroll kam */
var SEGS=[["w","💰",L("Wallet","Wallet")],["h","📊",L("Hisaab","Stats")],["b","🏅",L("Badge","Badges")],["m","⚙️",L("Aur","More")]];
function segOf(n,hero){
  if(n===hero||n.classList.contains("seg88")) return "";
  if(n.classList.contains("pp86")||(n.querySelector&&n.querySelector(".bigbtn,.wdinfo,.wdfee"))) return "w";
  if((n.querySelector&&n.querySelector(".hs73"))||n.classList.contains("kk30card")) return "h";
  if(/(^|\s)(lvcard|gb15|achcard|gmbadge)(\s|$)/.test(n.className||"")) return "b";
  return "m";
}
function sig88(s){ return [].map.call(s.children,function(k){ return (k.className||"").length; }).join(","); }
function me88(){
  var s=$("#t-me"); if(!s||!s.children.length) return;
  var kids=[].slice.call(s.children), hero=null;
  for(var i=0;i<kids.length;i++){ if(kids[i].classList.contains("hero")&&kids[i].querySelector(".pf-wrap,.row3")){ hero=kids[i]; break; } }
  if(!hero) return;
  if(s.__sig88&&s.__sig88===sig88(s)&&$(".seg88",s)) return;
  var cnt={w:0,h:0,b:0,m:0}; kids.forEach(function(n){ var g=segOf(n,hero); if(g) cnt[g]++; });
  if(cnt.w+cnt.h+cnt.b+cnt.m<3) return;
  var bar=$(".seg88",s), cur="w"; try{ cur=localStorage.getItem("asb_seg88")||"w"; }catch(e){}
  if(!cnt[cur]) cur=["w","h","b","m"].filter(function(k){ return cnt[k]; })[0]||"m";
  if(!bar){
    bar=mk("div","seg88"); var pl=mk("span","pl88"); bar.appendChild(pl);
    SEGS.forEach(function(x){ var b=mk("button"); b.type="button"; b.setAttribute("data-k",x[0]); b.appendChild(mk("i",null,x[1])); b.appendChild(mk("span",null,x[2]));
      b.addEventListener("click",function(){ try{ BR().haptic&&BR().haptic(); }catch(e){} show(x[0],true); }); bar.appendChild(b); });
    if(hero.nextSibling) s.insertBefore(bar,hero.nextSibling); else s.appendChild(bar);
  } else if(bar.previousElementSibling!==hero){ s.insertBefore(bar,hero.nextSibling); }
  function show(k,user){
    var list=[].slice.call(s.children), shown=[];
    list.forEach(function(n){ var g=segOf(n,hero); if(!g) return; var hide=g!==k; n.classList.toggle("h88",hide); if(!hide) shown.push(n); });
    var btns=$$("button",bar); btns.forEach(function(b){ var on=b.getAttribute("data-k")===k; b.classList.toggle("on",on); b.style.opacity=cnt[b.getAttribute("data-k")]?"":"0.35"; });
    var on=$("button.on",bar), pl=$(".pl88",bar); if(on&&pl){ pl.style.width=on.offsetWidth+"px"; pl.style.transform="translateX("+(on.offsetLeft-5)+"px)"; }
    try{ localStorage.setItem("asb_seg88",k); }catch(e){}
    if(user){ shown.slice(0,6).forEach(function(n,i){ A(n,[{opacity:0,transform:"translateX(34px) scale(.97)"},{opacity:1,transform:"none"}],{d:460,l:i*55,e:SPRING}); });
      var top=bar.getBoundingClientRect().top; if(top<0||top>innerHeight*.5){ try{ W.scrollBy({top:top-(parseInt(getComputedStyle(H).getPropertyValue("--hh88"))||70)-6,behavior:"smooth"}); }catch(e){} } }
  }
  bar.__show=show; show(cur,false); s.__sig88=sig88(s);
  setTimeout(function(){ var on=$("button.on",bar), pl=$(".pl88",bar); if(on&&pl){ pl.style.width=on.offsetWidth+"px"; pl.style.transform="translateX("+(on.offsetLeft-5)+"px)"; } },60);
}
/* koi code profile ke chhupe hisse ki cheez par scroll kare to wahi hissa khol do */
try{ var _siv=Element.prototype.scrollIntoView; Element.prototype.scrollIntoView=function(){ try{ var s=D.getElementById("t-me"); if(s&&s.contains(this)){ var n=this; while(n&&n.parentNode!==s) n=n.parentNode; if(n&&n.classList.contains("h88")){ var bar=$(".seg88",s); if(bar&&bar.__show){ var hero=null; [].some.call(s.children,function(k){ if(k.classList.contains("hero")&&k.querySelector(".pf-wrap,.row3")){ hero=k; return true; } return false; }); bar.__show(segOf(n,hero),false); } } } }catch(e){} return _siv.apply(this,arguments); }; }catch(e){}

/* ------------------------------------------------------------------ tab badle: cards video jaisi udti hui aati hain */
var lastTab="";
function tabIn(sec){
  if(!sec||RM) return; var kids=[].slice.call(sec.children).filter(function(k){ return k.offsetParent!==null&&!k.classList.contains("h88"); }).slice(0,9);
  var lite=LITE();
  kids.forEach(function(k,i){
    A(k,[{opacity:0,transform:lite?"translateY(18px)":"perspective(800px) translateY(34px) rotateX(14deg) scale(.96)"},{opacity:1,transform:"none"}],{d:lite?360:560,l:40+i*(lite?35:60),e:SPRING});
    if(!lite){ var im=k.querySelector&&k.querySelector("img.ic,.qzi,.wa-mas"); if(im) A(im,[{transform:"scale(.4) rotate(-16deg)",opacity:0},{transform:"none",opacity:1}],{d:640,l:140+i*60,e:SPRING}); }
  });
}
function navFly(btn,tabId){ /* nav ka icon udkar page ke title tak (ek hi cheez ek jagah se dusri jagah) */
  try{ if(RM||LITE()) return; var src=btn&&btn.querySelector("img"); if(!src) return; var r0=src.getBoundingClientRect();
    setTimeout(function(){ var sec=D.getElementById("t-"+tabId); var dst=sec&&sec.querySelector(".h2 img.ic,.h2 img"); if(!dst) return; var r1=dst.getBoundingClientRect(); if(!r1.width||r1.top<0||r1.top>innerHeight) return;
      var c=src.cloneNode(true); c.style.cssText="position:fixed;z-index:2147481000;pointer-events:none;left:"+r0.left+"px;top:"+r0.top+"px;width:"+r0.width+"px;height:"+r0.height+"px;margin:0";
      D.body.appendChild(c); dst.style.opacity="0";
      var dx=r1.left-r0.left, dy=r1.top-r0.top, sc=r1.width/Math.max(1,r0.width);
      var an=c.animate([{transform:"none"},{transform:"translate("+dx*0.5+"px,"+(dy*0.5-60)+"px) scale("+(1+sc)/2+") rotate(-20deg)",offset:.55},{transform:"translate("+dx+"px,"+dy+"px) scale("+sc+")"}],{duration:620,easing:"cubic-bezier(.5,0,.2,1)",fill:"forwards"});
      an.onfinish=function(){ dst.style.opacity=""; c.remove(); A(dst,[{transform:"scale(1.3)"},{transform:"none"}],{d:320,e:SPRING}); };
      setTimeout(function(){ if(c.parentNode){ c.remove(); dst.style.opacity=""; } },1200);
    },30); }catch(e){}
}
D.addEventListener("click",function(e){ var b=e.target&&e.target.closest&&e.target.closest("#nav button[data-t]"); if(b) navFly(b,b.getAttribute("data-t")); },true);

/* ------------------------------------------------------------------ dekhte raho: jab bhi tab bane / badle */
var mo=new MutationObserver(function(recs){
  for(var i=0;i<recs.length;i++){ var t=recs[i].target; if(t&&(t.id==="fx88"||t.id==="tip88"||(t.closest&&t.closest("#fx88,#tip88,.tk15,.u82g,#toast")))) continue; clearTimeout(mo.t); mo.t=setTimeout(scan,90); return; } });
var tabMo=new MutationObserver(function(){ clearTimeout(tabMo.t); tabMo.t=setTimeout(scan,40); }), tabSeen=typeof WeakSet==="function"?new WeakSet():null;
function scan(){
  try{ earn88(); }catch(e){}
  try{ me88(); }catch(e){}
  try{ games88(); }catch(e){}
  try{ login88(); }catch(e){}
  try{ $$("section.tab").forEach(function(x){ if(tabSeen&&!tabSeen.has(x)){ tabSeen.add(x); tabMo.observe(x,{attributes:true,attributeFilter:["class"]}); } }); }catch(e){}
  try{ var a=$("section.tab.active"); var id=a&&a.id||""; if(id&&id!==lastTab){ var first=!lastTab; lastTab=id; if(!first) tabIn(a); } }catch(e){}
}
function startObs(){ mo.observe(D.body,{childList:true,subtree:true}); var au=$("#auth"); if(au) mo.observe(au,{attributes:true,attributeFilter:["hidden"]}); scan(); }

/* ------------------------------------------------------------------ har 2 minute me EK cheez (sab ek saath nahi) */
var TIP={i:0,last:Date.now(),el:null,off:false};
try{ TIP.off=localStorage.getItem("asb_tip88")==="0"; }catch(e){}
var GAP=120000;
function icoUrl(n){ return /^https?:|^\//.test(n)?n:"/icons/"+n+".webp?v=6"; }
function tipShow(x){
  tipHide(true);
  var c=mk("div"); c.id="tip88"; c.setAttribute("role","status");
  var ti=mk("span","ti"); if(x.ic){ var im=new Image(); im.alt=""; im.src=icoUrl(x.ic); im.onerror=function(){ im.remove(); ti.textContent="✨"; }; ti.appendChild(im); } else ti.textContent="✨";
  var tm=mk("div","tm"), bt=mk("b"); String(x.tt||"").split(" ").forEach(function(w,i){ var s=mk("span",null,w); bt.appendChild(s); bt.appendChild(D.createTextNode(" ")); });
  tm.appendChild(bt); if(x.sub) tm.appendChild(mk("small",null,x.sub));
  var go=mk("button","tb",x.bt||L("Dekho","Open")); go.type="button";
  var q=mk("button","tq","✕"); q.type="button"; q.setAttribute("aria-label",L("Band karo","Close"));
  var tt=mk("i","tt");
  c.appendChild(ti); c.appendChild(tm); c.appendChild(go); c.appendChild(q); c.appendChild(tt); D.body.appendChild(c); TIP.el=c;
  go.addEventListener("click",function(){ try{ BR().haptic&&BR().haptic("medium"); }catch(e){} tipHide(); try{ x.go&&x.go(go); }catch(e){} });
  q.addEventListener("click",function(){ tipHide(); });
  /* video jaisa: card daayein se ghoom kar, icon door se udkar, shabd ek-ek karke */
  A(c,[{opacity:0,transform:"translateX(110%) rotateY(-28deg)"},{opacity:1,transform:"none"}],{d:620,e:SPRING});
  A(ti,[{opacity:0,transform:"translate(-140px,-30px) scale(2.2) rotate(-40deg)"},{opacity:1,transform:"none"}],{d:760,l:120,e:SPRING});
  $$("span",bt).forEach(function(s,i){ A(s,[{opacity:0,transform:"translateY(14px)",filter:"blur(4px)"},{opacity:1,transform:"none",filter:"blur(0)"}],{d:420,l:260+i*55}); });
  A(go,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"none"}],{d:520,l:420,e:SPRING});
  c.__t=setTimeout(function(){ tipHide(); },7200);
  var sx=0; c.addEventListener("touchstart",function(e){ sx=e.touches[0].clientX; },{passive:true});
  c.addEventListener("touchend",function(e){ var dx=(e.changedTouches[0].clientX-sx); if(Math.abs(dx)>60) tipHide(); },{passive:true});
}
function tipHide(now){
  var c=TIP.el; if(!c) return; TIP.el=null; clearTimeout(c.__t);
  if(now||RM||!c.animate){ c.remove(); return; }
  var a=c.animate([{opacity:1,transform:"none",filter:"blur(0)"},{opacity:0,transform:"translateX(-60%) scale(.92)",filter:"blur(6px)"}],{duration:420,easing:"cubic-bezier(.7,0,.8,.3)",fill:"forwards"});
  a.onfinish=function(){ c.remove(); };
}
function tipTick(){
  if(TIP.off||site()||!BR().aaj) return;
  if(Date.now()-TIP.last<GAP) return;
  if(busy()||TIP.el) { TIP.last=Date.now()-GAP+15000; return; }      /* kuch khula hai — 15 sec baad dekho */
  var a=$(".ad-inp:focus,input:focus,textarea:focus"); if(a) return;
  var items=(BR().aaj()||[]).filter(function(x){ return !x.info; }); TIP.last=Date.now();
  if(!items.length) return;
  var x=items[TIP.i%items.length]; TIP.i++; tipShow(x);
}
setInterval(tipTick,5000);
if(W.__asbTest) W.__tip88={show:tipShow,hide:tipHide,force:function(){ TIP.last=0; tipTick(); },cap:function(){ return capWidget(); },login:function(){ return login88(); }};

/* ------------------------------------------------------------------ har tap par chamak (Mini App + website) */
var fx=null, COLS=["#ffd23f","#ffe9a0","#a78bfa","#f472b6","#34d399","#60a5fa"];
D.addEventListener("pointerdown",function(e){
  try{ if(RM) return; var t=e.target; if(!t||!t.closest) return;
    var b=t.closest("button,.btn,a.btn,[role=button],.tile,.mis-row,.x88b,.w4btn,.e84si,.q15b,.kk30card");
    if(!b||b.closest(".rmw:not(.gxhome),canvas,#u82g,.gmw,.ogw")) return;
    if(!fx){ fx=mk("div"); fx.id="fx88"; D.body.appendChild(fx); }
    var x=e.clientX, y=e.clientY, n=LITE()?4:7;
    var ring=mk("b"); ring.style.left=x+"px"; ring.style.top=y+"px"; fx.appendChild(ring);
    var ra=ring.animate([{transform:"scale(.3)",opacity:1},{transform:"scale(4.2)",opacity:0}],{duration:520,easing:"cubic-bezier(.2,.8,.2,1)"}); ra.onfinish=function(){ ring.remove(); };
    for(var i=0;i<n;i++){ var p=mk("i"); var an=(Math.PI*2*i/n)+Math.random()*.6, dist=26+Math.random()*26;
      p.style.left=x+"px"; p.style.top=y+"px"; p.style.background=COLS[(Math.random()*COLS.length)|0]; fx.appendChild(p);
      (function(p,dx,dy){ var a=p.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale(.2)",opacity:0}],{duration:520+Math.random()*200,easing:"cubic-bezier(.15,.8,.3,1)"}); a.onfinish=function(){ p.remove(); }; })(p,Math.cos(an)*dist,Math.sin(an)*dist);
    }
    /* button ke shabd thoda uchhalte hain */
    var lab=b.querySelector&&b.querySelector("span,b"); if(lab&&lab.animate) lab.animate([{transform:"none"},{transform:"translateY(-2px) scale(1.06)"},{transform:"none"}],{duration:300,easing:"ease-out"});
  }catch(err){}
},{passive:true,capture:true});

/* ------------------------------------------------------------------ games: download ke saath "Online khelo" bhi */
function gamesUrl(){ return location.origin+"/tn/games"; }
function openOnline(e){ try{ e&&e.preventDefault(); var b=BR(), tw=W.Telegram&&Telegram.WebApp; if(b.inTG&&tw&&tw.openLink) tw.openLink(gamesUrl()); else location.href="/tn/games"; }catch(x){ location.href="/tn/games"; } }
function games88(){
  if(/^\/tn\/games/.test(location.pathname)||W.ASBNative) return;
  $$("#games .wcta, .sheet .gdl, .sheet .gx40dl, .sheet .gapp").forEach(function(box){
    if(box.__on88) return; box.__on88=1;
    var a=mk("a","btn on88","▶ "+L("Online khelo (net par)","Play online (in browser)")); a.href="/tn/games"; a.addEventListener("click",openOnline);
    if(box.classList.contains("wcta")){ box.classList.add("pl88g"); box.appendChild(a); } else box.parentNode.insertBefore(a,box.nextSibling);
  });
  /* Mini App ka games sheet: jahan "Download" likha ho, uske neeche online ka button */
  $$(".sheet button,.sheet a").forEach(function(x){
    if(x.__on88||x.classList.contains("on88")) return; var tx=(x.textContent||"").toLowerCase();
    if(/download/.test(tx)&&/game|apk|app/.test(tx)&&!x.closest(".rmw")){ x.__on88=1; var a=mk("a","btn on88","▶ "+L("Online khelo — download ke bina","Play online — no download")); a.href="/tn/games"; a.style.marginTop="10px"; a.addEventListener("click",openOnline); x.parentNode.insertBefore(a,x.nextSibling); }
  });
}

/* ------------------------------------------------------------------ login: captcha + sharten ka tick (website + app ka login) */
var CAPC="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function capWidget(onok){
  var w=mk("div","cap88"), cv=mk("canvas"), inp=mk("input"), rf=mk("button",null,"🔄"), sm=mk("small",null,L("Upar wala code likho (robot nahi ho)","Type the code above (not a robot)"));
  cv.width=256; cv.height=92; inp.maxLength=5; inp.autocomplete="off"; inp.setAttribute("autocapitalize","characters"); inp.placeholder=L("CODE","CODE"); inp.setAttribute("inputmode","text"); rf.type="button"; rf.setAttribute("aria-label",L("Naya code","New code"));
  w.appendChild(cv); w.appendChild(inp); w.appendChild(rf); w.appendChild(sm);
  var code="";
  function draw(){ code=""; for(var i=0;i<5;i++) code+=CAPC.charAt((Math.random()*CAPC.length)|0);
    var x=cv.getContext("2d"); x.clearRect(0,0,256,92); var g=x.createLinearGradient(0,0,256,92); g.addColorStop(0,"#f6f1ff"); g.addColorStop(1,"#fff6dc"); x.fillStyle=g; x.fillRect(0,0,256,92);
    for(var k=0;k<7;k++){ x.strokeStyle="hsla("+((Math.random()*360)|0)+",70%,55%,.55)"; x.lineWidth=1.5+Math.random()*2; x.beginPath(); x.moveTo(Math.random()*256,Math.random()*92); x.bezierCurveTo(Math.random()*256,Math.random()*92,Math.random()*256,Math.random()*92,Math.random()*256,Math.random()*92); x.stroke(); }
    for(var d=0;d<40;d++){ x.fillStyle="rgba(60,30,120,"+(.15+Math.random()*.3)+")"; x.fillRect(Math.random()*256,Math.random()*92,2,2); }
    for(var j=0;j<5;j++){ x.save(); x.translate(28+j*48,58+(Math.random()*14-7)); x.rotate((Math.random()-.5)*.6); x.font="900 "+(40+((Math.random()*8)|0))+"px Arial,sans-serif"; x.fillStyle="hsl("+(250+((Math.random()*80)|0))+",60%,"+(24+((Math.random()*14)|0))+"%)"; x.fillText(code.charAt(j),-14,0); x.restore(); }
    inp.value=""; w.classList.remove("ok"); sm.textContent=L("Upar wala code likho (robot nahi ho)","Type the code above (not a robot)"); w.__ok=false; if(onok) onok(false); }
  rf.addEventListener("click",function(){ draw(); A(cv,[{transform:"rotateX(90deg)"},{transform:"none"}],{d:360}); });
  inp.addEventListener("input",function(){ inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5); var ok=inp.value===code; w.classList.toggle("ok",ok); w.__ok=ok;
    if(ok){ W.__cap88ok=true; sm.textContent="✅ "+L("Sahi! Ab aage badho","Correct! Go ahead"); try{ BR().haptic&&BR().haptic("light"); }catch(e){} A(w,[{transform:"scale(1)"},{transform:"scale(1.03)"},{transform:"none"}],{d:360}); }
    else if(inp.value.length===5){ sm.textContent="❌ "+L("Galat code — dobara likho","Wrong code — try again"); }
    if(onok) onok(ok); });
  draw(); w.__redraw=draw;
  if(W.__cap88ok){ w.__ok=true; w.classList.add("ok"); inp.value="✓✓✓✓✓".slice(0,5); inp.disabled=true; sm.textContent="✅ "+L("Verify ho gaya","Verified"); }
  return w;
}
function gateBox(box,opts){
  /* box: login ka hissa. opts.cb = sharten wala checkbox, opts.btns = jin button ko rokna hai, opts.g = google ka dabba */
  if(!box||box.__g88) return; box.__g88=1;
  var cap=capWidget(function(){ upd(); });
  var anchor=opts.before||null; if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(cap,anchor); else box.appendChild(cap);
  function ok(){ return !!(cap&&cap.__ok)&&(!opts.cb||opts.cb.checked); }
  function upd(){ if(opts.g) opts.g.classList.toggle("open",ok()); }
  if(opts.cb) opts.cb.addEventListener("change",upd);
  if(opts.g&&!opts.g.querySelector(".g88blk")){ opts.g.classList.add("lk88"); var bl=mk("div","g88blk"); bl.title=L("Pehle code + tick","Code + tick first"); bl.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); warn(); }); opts.g.appendChild(bl); }
  function warn(){ var need=!cap.__ok?cap:(opts.cb&&!opts.cb.checked?(opts.cb.closest("label")||opts.cb):cap); need.classList.remove("shk88"); void need.offsetWidth; need.classList.add("shk88");
    try{ BR().toast&&BR().toast(!cap.__ok?L("🔐 Pehle code bharo","🔐 Type the code first"):L("☑️ Pehle sharten wala tick karo","☑️ Tick the terms first")); }catch(e){}
    if(!cap.__ok) try{ cap.querySelector("input").focus(); }catch(e){} }
  box.addEventListener("click",function(e){ var b=e.target&&e.target.closest&&e.target.closest("button,a"); if(!b||!box.contains(b)) return;
    if(opts.btns&&opts.btns.indexOf(b)<0&&!(opts.match&&opts.match(b))) return;
    if(!ok()){ e.preventDefault(); e.stopImmediatePropagation(); warn(); } },true);
  upd(); return cap;
}
function login88(){
  /* website ka login sheet */
  $$(".w4lg .w4lc").forEach(function(c){
    if(c.__g88) return; var cb=c.querySelector(".w4agree input[type=checkbox]"); if(!cb) return;
    var tx=c.querySelector(".w4agree span"); if(tx&&!tx.__t88){ tx.__t88=1; tx.textContent=""; tx.appendChild(D.createTextNode(L("Main 18+ hu aur ","I'm 18+ and I have read the "))); var a1=mk("a",null,"Terms"); a1.href="/terms"; a1.target="_blank"; var a2=mk("a",null,"Rules"); a2.href="/rules"; a2.target="_blank"; var a3=mk("a",null,"Privacy"); a3.href="/privacy"; a3.target="_blank";
      tx.appendChild(a1); tx.appendChild(D.createTextNode(", ")); tx.appendChild(a2); tx.appendChild(D.createTextNode(L(" aur "," and "))); tx.appendChild(a3); tx.appendChild(D.createTextNode(L(" padh li — sab maanta hu"," — I agree"))); }
    var g=c.querySelector(".w4g"); var lb=c.querySelector(".w4agree");
    gateBox(c,{cb:cb,g:g,before:lb,match:function(b){ return /gold|w4em|wghost/.test(b.className||"")&&!b.closest(".w4seg"); }});
    flyIn(c.parentNode&&c.parentNode.parentNode||c);
  });
  /* app wala poora login page (#auth) */
  var au=$("#auth:not([hidden]) #auStart");
  if(au&&!au.__g88){ var cb2=$("#auAgree"), lb2=$("#auAgreeL"); gateBox(au,{cb:cb2,g:$("#auGoogle"),before:lb2,btns:[$("#auTg"),$("#auEmailGo")].filter(Boolean)}); flyIn($("#auth")); }
  var af=$("#auth:not([hidden]) #auForm:not([hidden])");
  if(af&&!af.__g88){ var gb=$("#auGo"); if(gb){ gateBox(af,{btns:[gb],before:gb}); } }
}
function flyIn(root){ /* login khulte hi cheezein alag-alag disha se udkar aati hain */
  if(!root||root.__fly88||RM) return; root.__fly88=1;
  var els=$$(".w4lh,.w4seg,.w4lbn,.w4lc>b,.w4g,.cap88,.w4agree,.w4note,.w4lc>.btn,.w4em,.alogo2,.au-hero,#auStart>*",root).slice(0,14);
  els.forEach(function(e,i){ var dir=i%3; A(e,[{opacity:0,transform:dir===0?"translate3d(-60px,20px,0) rotate(-6deg)":dir===1?"translate3d(60px,20px,0) rotate(6deg)":"translate3d(0,50px,0) scale(.85)"},{opacity:1,transform:"none"}],{d:620,l:60+i*60,e:SPRING}); });
  var im=root.querySelector(".w4lbn,.alogo2"); if(im) setTimeout(function(){ try{ im.animate([{transform:"translateY(0)"},{transform:"translateY(-6px)"},{transform:"translateY(0)"}],{duration:3200,iterations:Infinity,easing:"ease-in-out"}); }catch(e){} },900);
}
/* ?login=google (Mini App ke "Google se login" se aaye) — website par login khud khul jaye */
try{ if(/[?&]login=google\b/.test(location.search)){ var nn=0; (function w8(){ var lb=$("#mgate .w4login"); if(lb){ lb.click(); return; } if(++nn<40) setTimeout(w8,250); })(); } }catch(e){}

/* ------------------------------------------------------------------ shuru */
function start(){ startObs(); hh(); navGuard(); }
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",start); else start();
})();
