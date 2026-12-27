/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ❤️🛒 v94 (Asad, 28 Dec): bade games (📸 Camera War, 🥷 Chupke Chupke) me bhi wahi dil + dukaan jo baaki games me hai.
   5 dil, haarne par 1 kam, har 20 min 1 wapas. Dil khatam → 🎬 ad (sirf Mini App / ASB Games app) = 5 dil, ya 🪙 50 = 1 dil, ya ruko.
   Data sirf phone me ("asb_s93_<game>") — server par kuch nahi. */
(function(){
"use strict";
var A=window.ASBG; if(!A||window.__sh93) return; window.__sh93=1;
try{ var cs=document.createElement("style"); cs.textContent=".p93b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:900}.rmbtns .p93b{font-size:.8rem;padding-left:4px;padding-right:4px}"; document.head.appendChild(cs); }catch(e){}
var GM={camw:{k:"cam",n:"Camera War",e:"📸"},ccw:{k:"chupke",n:"Chupke Chupke",e:"🥷"},sgw:{k:"sg",n:"Seventh Gun",e:"🔫",fr:1}}, MAXH=5, REG=20*60000, COST=50;
var LOSE=/^(💔|🚨|💀)/;
function L(h,e){ try{ return (A.lang&&A.lang()==="en")?e:h; }catch(x){ return h; } }
function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
function st(k){ var o={}; try{ o=JSON.parse(localStorage.getItem("asb_s93_"+k)||"{}")||{}; }catch(e){} if(typeof o.h!=="number"){ o.h=MAXH; o.t=Date.now(); } o.bo=o.bo||{}; return o; }
function sv(k,o){ try{ localStorage.setItem("asb_s93_"+k,JSON.stringify(o)); }catch(e){} }
function hearts(k){ var o=st(k), n=Date.now(); if(o.h<MAXH){ var a=Math.floor((n-o.t)/REG); if(a>0){ o.h=Math.min(MAXH,o.h+a); o.t=o.h>=MAXH?n:o.t+a*REG; sv(k,o); } } else o.t=n; return o.h; }
function next(k){ var o=st(k); hearts(k); o=st(k); return o.h>=MAXH?0:Math.max(0,o.t+REG-Date.now()); }
function setH(k,h){ var was=hearts(k), o=st(k); if(was>=MAXH&&h<MAXH) o.t=Date.now(); o.h=Math.max(0,Math.min(MAXH,h|0)); sv(k,o); }
function fmt(ms){ var x=Math.ceil(ms/1000); return Math.floor(x/60)+":"+("0"+(x%60)).slice(-2); }
function canAd(){ try{ return !!(window.__canAd93&&window.__canAd93()); }catch(e){ return false; } }
function ad(cb){ var f=window.asbNatReward; if(typeof f!=="function"){ cb(false); return; } try{ f(function(ok){ cb(!!ok); }); }catch(e){ cb(false); } }
function cur(){ var ws=document.querySelectorAll("body>.rmw"); for(var i=ws.length-1;i>=0;i--){ for(var c in GM) if(ws[i].classList.contains(c)) return GM[c]; } return null; }
function btn(txt,cls,fn){ var b=el("button","btn "+(cls||""),txt); b.type="button"; b.style.cssText="width:100%;margin-top:8px"; b.addEventListener("click",function(e){ e.stopPropagation(); try{ A.haptic&&A.haptic(); }catch(x){} fn(); }); return b; }
/* dil khatam wali screen */
function wall(g,go){ A.sheet(function(sh,close){ var tm=0; sh.style.textAlign="center";
    sh.appendChild(el("div",null,"💔")).style.fontSize="3rem"; sh.appendChild(el("h3",null,g.e+" "+g.n+" · "+L("Dil khatam!","Out of lives!")));
    var p=el("p",null,""); p.style.cssText="font-weight:800;color:#fde68a"; sh.appendChild(p);
    function tick(){ if(!sh.isConnected){ clearInterval(tm); return; } if(hearts(g.k)>0){ clearInterval(tm); close(); go&&go(); return; } p.textContent="⏳ "+L("Agla ❤️ ","Next ❤️ in ")+fmt(next(g.k)); }
    if(canAd()) sh.appendChild(btn("🎬 "+L("Ad dekho → ❤️ 5 dil","Watch an ad → ❤️ 5 lives"),"gold",function(){ ad(function(ok){ if(!ok) return; setH(g.k,MAXH); clearInterval(tm); close(); go&&go(); }); }));
    sh.appendChild(btn("🪙 "+COST+" "+L("sikke → ❤️ 1 dil","coins → ❤️ 1 life"),canAd()?"":"gold",function(){ var C=A.coin; if(!C||!C.spend(COST)){ try{ C.poor(COST); }catch(e){} return; } setH(g.k,hearts(g.k)+1); }));
    if(!canAd()) sh.appendChild(el("p","mut small",L("ℹ️ Website par ad ke badle inaam nahi — sikke se lo ya thoda ruko.","ℹ️ No ad rewards on the website — use coins or wait.")));
    sh.appendChild(btn(L("Ruk jaata hoon","I'll wait"),"",function(){ clearInterval(tm); close(); }));
    tick(); tm=setInterval(tick,1000); }); }
/* 🛒 dukaan */
function shop(g){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"🛒 "+g.e+" "+g.n+" "+L("Dukaan","Shop")));
    var h=hearts(g.k); sh.appendChild(el("p",null,"❤️ "+h+"/"+MAXH+(h<MAXH?" · "+L("agla ","next ")+fmt(next(g.k)):"")));
    try{ var cr=el("p"); cr.appendChild(document.createTextNode(L("Aapke sikke: ","Your coins: "))); cr.appendChild(A.coin.el()); sh.appendChild(cr); }catch(e){}
    if(h<MAXH){ if(canAd()) sh.appendChild(btn("🎬 "+L("Ad dekho → ❤️ 5 dil","Watch an ad → ❤️ 5 lives"),"gold",function(){ ad(function(ok){ if(ok){ setH(g.k,MAXH); close(); A.toast("❤️ "+L("Saare dil wapas!","Lives refilled!")); } }); }));
      sh.appendChild(btn("🪙 "+COST+" → ❤️ 1","",function(){ var C=A.coin; if(!C||!C.spend(COST)){ try{ C.poor(COST); }catch(e){} return; } setH(g.k,hearts(g.k)+1); close(); setTimeout(function(){ shop(g); },150); })); }
    else sh.appendChild(el("p","mut small",L("Saare dil bhare hain — khelte raho!","All lives are full — keep playing!")));
    sh.appendChild(btn(L("Band karo","Close"),"",close)); }); }
/* haar → dil kam · jeet/haar screen par dil + dukaan · dil khatam to "phir se" ki jagah dil wali screen */
var RETRY=/phir|dobara|again|retry|next|agla|aage|▶|🔄/i;
var _ov=A.over; A.over=function(wrap,title){ var o=_ov.apply(this,arguments); try{ var g=cur(); if(!g||!o) return o; var lose=LOSE.test(String(title||""));
    if(lose&&!o.__h93){ o.__h93=1; setH(g.k,hearts(g.k)-1); }
    var h=hearts(g.k), row=el("div","h93r");
    row.style.cssText="display:flex;gap:8px;justify-content:center;align-items:center;margin:8px 0;flex-wrap:wrap;font-weight:900";
    row.appendChild(el("span",null,"❤️ "+h+"/"+MAXH));
    var sb=el("button","btn",""+"🛒 "+L("Dukaan","Shop")); sb.type="button"; sb.style.cssText="padding:6px 12px;border-radius:12px"; sb.addEventListener("click",function(e){ e.stopPropagation(); shop(g); }); row.appendChild(sb);
    if(lose&&canAd()&&h<MAXH){ var ab=el("button","btn gold","🎬 "+L("Ad → ❤️ wapas","Ad → ❤️ back")); ab.type="button"; ab.style.cssText="padding:6px 12px;border-radius:12px"; ab.addEventListener("click",function(e){ e.stopPropagation(); ad(function(ok){ if(!ok) return; setH(g.k,hearts(g.k)+1); ab.remove(); row.firstChild.textContent="❤️ "+hearts(g.k)+"/"+MAXH; }); }); row.appendChild(ab); }
    o.insertBefore(row,o.children[2]||null);
    [].forEach.call(o.querySelectorAll("button"),function(b){ if(b===sb||b.closest(".h93r")||!RETRY.test(b.textContent||"")) return;
      b.addEventListener("click",function(e){ if(hearts(g.k)>0) return; e.preventDefault(); e.stopImmediatePropagation(); wall(g,function(){ try{ b.click(); }catch(x){} }); },true); });
  }catch(e){} return o; };
/* game kholte waqt dil 0 → pehle dil wali screen */
function gate(c){ if(GM[c].fr) return true; var g=GM[c], G=A.games&&A.games[g.k]; if(!G||G.__h93) return !!G; G.__h93=1; var op=G.open; G.open=function(){ var self=this, args=arguments; if(hearts(g.k)<=0){ wall(g,function(){ op.apply(self,args); }); return; } return op.apply(this,args); }; return true; }
/* hub ka card dabate hi (file aane se pehle bhi) */
function gateGo(){ try{ var L_=A.gxb&&A.gxb.games&&A.gxb.games(); if(!L_) return false; L_.forEach(function(o){ var g=null; for(var c in GM) if(GM[c].k===o.k) g=GM[c]; if(!g||o.__h93) return; o.__h93=1; var go=o.go; o.go=function(){ var self=this, args=arguments; if(hearts(g.k)<=0){ wall(g,function(){ go.apply(self,args); }); return; } return go.apply(this,args); }; }); return true; }catch(e){ return false; } }
var iv0=setInterval(function(){ if(gateGo()) clearInterval(iv0); },700); gateGo();
var iv=setInterval(function(){ var ok=true; for(var c in GM) ok=gate(c)&&ok; if(ok) clearInterval(iv); },1000);
function byK(k){ for(var c in GM) if(GM[c].k===k) return GM[c]; return null; }
/* 🎒 power ka stock (Ludo / Chess / Carrom — dil ki jagah, sirf computer / ek-phone wale khel me) */
function stock(k,kind,def){ var o=st(k); if(typeof o.bo[kind]!=="number"){ o.bo[kind]=def|0; sv(k,o); } return o.bo[kind]; }
function addStock(k,kind,n,def){ stock(k,kind,def); var o=st(k); o.bo[kind]=Math.max(0,(o.bo[kind]|0)+n); sv(k,o); return o.bo[kind]; }
function buy(k,kind,label,def,done){ A.sheet(function(sh,close){ sh.style.textAlign="center"; sh.appendChild(el("h3",null,label));
    sh.appendChild(el("p",null,L("Aapke paas: ","You have: ")+stock(k,kind,def)));
    if(canAd()) sh.appendChild(btn("🎬 "+L("Ad dekho → +3","Watch an ad → +3"),"gold",function(){ ad(function(ok){ if(!ok) return; addStock(k,kind,3,def); close(); done&&done(true); }); }));
    sh.appendChild(btn("🪙 40 "+L("sikke → +1","coins → +1"),canAd()?"":"gold",function(){ var C=A.coin; if(!C||!C.spend(40)){ try{ C.poor(40); }catch(e){} return; } addStock(k,kind,1,def); close(); done&&done(true); }));
    if(!canAd()) sh.appendChild(el("p","mut small",L("ℹ️ Website par ad ke badle inaam nahi — sikke se lo.","ℹ️ No ad rewards on the website — use coins.")));
    sh.appendChild(btn(L("Band karo","Close"),"",function(){ close(); done&&done(false); })); }); }
/* use: stock ho to 1 kam karke fn(), warna khareedne ki sheet aur khareedte hi fn() */
function use(k,kind,label,def,fn){ if(stock(k,kind,def)>0){ addStock(k,kind,-1,def); fn(); return; } buy(k,kind,label,def,function(ok){ if(ok){ addStock(k,kind,-1,def); fn(); } }); }
/* power button: "💡 Chaal 3" jaisa, ginti ke saath */
function pbtn(k,kind,ic,name,def,can,fn){ var b=el("button","btn p93b",""); b.type="button";
  function upd(){ b.textContent=ic+" "+name+" · "+stock(k,kind,def); }
  b.addEventListener("click",function(e){ e.stopPropagation(); try{ A.haptic&&A.haptic(); }catch(x){} var why=can(); if(why){ try{ A.toast(why); }catch(x){} return; } use(k,kind,ic+" "+name,def,function(){ fn(); (b.__upd2||upd)(); }); setTimeout(function(){ (b.__upd2||upd)(); },400); });
  upd(); b.__upd=upd; return b; }
/* ad ya sikke wali chhoti sheet (Pul Banao / Line Se Bachao jaise games ke apne power) */
function adOrCoin(title,price,n,cb){ A.sheet(function(sh,close){ sh.style.textAlign="center"; sh.appendChild(el("h3",null,title));
    if(canAd()) sh.appendChild(btn("🎬 "+L("Ad dekho → +"+n,"Watch an ad → +"+n),"gold",function(){ ad(function(ok){ if(!ok) return; close(); cb("ad"); }); }));
    sh.appendChild(btn("🪙 "+price+" "+L("sikke → +1","coins → +1"),canAd()?"":"gold",function(){ close(); cb("coin"); }));
    if(!canAd()) sh.appendChild(el("p","mut small",L("ℹ️ Website par ad ke badle inaam nahi — sikke se lo.","ℹ️ No ad rewards on the website — use coins.")));
    sh.appendChild(btn(L("Band karo","Close"),"",close)); }); }
/* iframe wale games (🔫 Seventh Gun) yahin se dil lete hain — same origin, window.parent.ASBG.sh93 */
A.sh93={adOrCoin:adOrCoin,stock:stock,add:addStock,use:use,buy:buy,pbtn:pbtn,hearts:hearts,set:setH,shop:function(k){ var g=typeof k==="string"?byK(k):k; if(g) shop(g); },
  wall:function(k,go){ var g=typeof k==="string"?byK(k):k; if(g) wall(g,go); },
  lose:function(k){ setH(k,hearts(k)-1); var h=hearts(k), g=byK(k); try{ A.toast((h>0?"❤️ "+h+"/"+MAXH+" "+L("dil bache","lives left"):"💔 "+L("Dil khatam","Out of lives"))); }catch(e){} return h; }};
})();
