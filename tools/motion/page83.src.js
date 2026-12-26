/* Copyright by - @asbhaibsr · ASB Rewards v83 — website ke baaki page (bio /join, rules, privacy, terms, help, SEO, explore)
   Sab par same motion system (tools/motion/m83core.src.js) + har page ki apni pehchaan. Build: tools/guide/build.sh */
(function(){
"use strict";
if(window.__m83p||window.__u82) return; window.__m83p=1;
/*__M83CORE__*/
var D=document, W=window, P=location.pathname.replace(/\/+$/,"")||"/";
var JOIN=/^\/(join|bio|insta|start)(\.html)?$/.test(P);
var M=M83core({
  /* bio page ke button ka apna 3D dabna hai — wahan sirf baaki cheezein */
  buttons: JOIN?".snd,.lk a,.ad":".btn,.cbtns a,.cbtns button,nav a,.box a,button",
  cards: JOIN?".tile,.btn,.drop":".box,.c,.card,details,li",
  toast:"#toast", toastShow:JOIN?"on":"show"
});
var A=M.A, $=M.$, $$=M.$$, seen=M.seen, SP=M.SP;
function items(root){ return Array.prototype.slice.call(root.children).filter(function(e){ return e.nodeType===1&&!/^(SCRIPT|STYLE|LINK)$/.test(e.tagName); }); }

function join(){
  /* bio page: fluid chamak peeche, tiles beech se bahar, mascot ke paas roshni, har tile 3D jhukaav */
  M.fluid(D.body,{fixed:true,z:0,after:$(".sky"),back:[18,6,50],hues:[.74,.8,.12,.95],op:.9,k:.2});
  var app=$(".app"); if(app&&getComputedStyle(app).position==="static"){ app.style.position="relative"; app.style.zIndex="1"; }
  var g=$("#grid"); if(g) setTimeout(function(){ M.grid(g,250,function(i){ return [{opacity:0,transform:"perspective(700px) rotateY("+(i%2?40:-40)+"deg) scale(.7)"},{opacity:1,transform:"none"}]; }); },420);
  $$(".tile").forEach(function(t){ M.tilt(t,9,true); });
  $$(".tile .e,.btn .ic,.d1").forEach(function(e,i){ A(e,[{transform:"scale(.3) rotate(-30deg)"},{transform:"scale(1.2) rotate(6deg)",offset:.6},{transform:"none"}],{d:700,l:650+i*70,e:"ease-out"}); });
  $$(".tile b,.btn b").forEach(function(b){ M.words(b,700); });
  var tm=$("#dtm"); if(tm) new MutationObserver(function(){ A(tm,[{opacity:.3,transform:"translateY(-30%)"},{opacity:1,transform:"none"}],{d:300,f:"none"}); }).observe(tm,{childList:true,characterData:true,subtree:true});
}
function doc(){
  /* rules / privacy / terms / help: heading shabd-shabd, har hissa scroll par alag andaz */
  var w=$(".w")||$("main")||D.body;
  var h1=$("h1",w); if(h1) M.words(h1,80,function(){ return [{opacity:0,transform:"translateY(.6em)",filter:"blur(6px)"},{opacity:1,transform:"none",filter:"none"}]; });
  var nav=$("nav"); if(nav){ A(nav,[{opacity:0,transform:"translateY(-14px)"},{opacity:1,transform:"none"}],{d:520}); $$("a",nav).forEach(function(a,i){ A(a,[{opacity:0,transform:"translateY(-8px)"},{opacity:1,transform:"none"}],{d:420,l:120+i*50}); }); }
  var FX=[function(){ return [{opacity:0,transform:"translateY(26px)"},{opacity:1,transform:"none"}]; },
    function(i){ return [{opacity:0,transform:"translateX("+(i%2?28:-28)+"px)"},{opacity:1,transform:"none"}]; }];
  items(w).forEach(function(k,i){ if(k===h1||k===nav) return;
    var f=k.tagName==="H2"?function(){ return [{opacity:0,transform:"translateX(-30px)"},{opacity:1,transform:"none"}]; }
      :k.tagName==="UL"||k.tagName==="OL"?FX[1]:/\b(box|c|card)\b/.test(k.className)?function(){ return [{opacity:0,transform:"scale(.94) translateY(20px)"},{opacity:1,transform:"none"}]; }:FX[0];
    var r=k.getBoundingClientRect(); if(r.top<(W.innerHeight||700)){ seen.add(k); A(k,f(i),{d:560,l:200+i*55}); M.decorate(k,200+i*55); }
    else M.reveal(k,{d:560,f:f},i);
    if(k.tagName==="UL"||k.tagName==="OL") $$("li",k).forEach(function(li,j){ M.reveal(li,{d:460,f:function(){ return [{opacity:0,transform:"translateX(18px)"},{opacity:1,transform:"none"}]; }},j); });
  });
  $$("section.card,.c,.box").forEach(function(c){ if(c.offsetWidth>0&&c.offsetWidth<700) M.tilt(c,3); });
}
function boot(){ try{ if(JOIN) join(); else doc(); }catch(e){ try{ console.warn("m83 page:",e&&e.message); }catch(x){} } }
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",boot); else boot();
})();
