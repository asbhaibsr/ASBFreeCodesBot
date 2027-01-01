/* ──────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ────────────────────────────────────────────────────────────── */
/* 🎉 ASB Utsav (v0) — Mini App / website ka user wala hissa:
   roz ka swagat (tyohaar ki tasveer + effect + gift box), poori app me sajawat, Home banner, event page (scratch tohfa, din ka
   calendar, 5 chhupi cheezein, redeem code, link, Top list, dost bulao), 📰 posters (Free Fire jaise, "aaj mat dikhao"), 🔔 me posters. */
(function(){
"use strict";
var B=window.ASBG&&ASBG.ut; if(!B||ASBG.utm) return;
var M={pub:null,ev:null,me:null,meAt:0,meP:null,top:null,rank:0,introDone:false,swNow:false,poNow:false,deepDone:false,prev:null,lastDay:""};
function L(hi,en){ return B.lang()==="en"?en:hi; }
function mk(tag,cls,txt){ var n=document.createElement(tag); if(cls) n.className=cls; if(txt!=null) n.textContent=txt; return n; }
function rm(n){ if(n&&n.parentNode) n.parentNode.removeChild(n); }
function now(){ return B.now?B.now():Date.now(); }
function day(ms){ return new Date((ms||now())+19800000).toISOString().slice(0,10); }
function N(n){ try{ return Number(n||0).toLocaleString("en-IN"); }catch(e){ return String(n||0); } }
function ls(k,v){ try{ if(v===undefined){ return JSON.parse(localStorage.getItem(k)||"null"); } localStorage.setItem(k,JSON.stringify(v)); }catch(e){ return null; } }
function art(ev,part){ return "/brand/ev_"+((ev&&ev.art)||"cu")+"_"+part+(part==="og"?".jpg":".webp")+"?v=1"; }
function item(ev){ return "/brand/ev_"+((ev&&ev.item)||"cu_st")+".webp?v=1"; }
function itemN(ev){ var a=(ev&&ev.item_n)||["Sitara","Star"]; return B.lang()==="en"?a[1]:a[0]; }
function gw(ev){ var a=(ev&&ev.gw)||["Tohfa","Gift"]; return B.lang()==="en"?a[1]:a[0]; }
function rawMedia(u){ u=String(u||"");   /* v0: share wale link (Drive / Dropbox / GitHub / YouTube) bhi seedhe photo ki tarah */
  if(/\/m\/[A-Za-z0-9]+\/?$/.test(u)) return u.replace(/\/$/,"")+"/raw";
  var m=/drive\.google\.com\/(?:file\/d\/|open\?(?:.*&)?id=|uc\?(?:.*&)?id=)([A-Za-z0-9_-]{10,})/.exec(u); if(m) return "https://drive.google.com/thumbnail?id="+m[1]+"&sz=w1600";
  if(/^https?:\/\/(www\.)?dropbox\.com\//i.test(u)){ var d=u.replace(/([?&])dl=0(&|$)/,"$1raw=1$2"); return /[?&](raw|dl)=1(&|$)/.test(d)?d:d+(d.indexOf("?")>=0?"&":"?")+"raw=1"; }
  m=/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i.exec(u); if(m) return "https://raw.githubusercontent.com/"+m[1]+"/"+m[2]+"/"+m[3];
  m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(u); if(m) return "https://i.ytimg.com/vi/"+m[1]+"/hqdefault.jpg";
  return u; }
function haptic(k){ try{ B.haptic(k); }catch(e){} }
/* v0: kai photo / video = slideshow (dheere zoom + fade). host me har slide ek layer */
function gal(ev){ var g=(ev&&ev.gal)||[]; if(!g.length&&ev&&ev.media) g=[{u:ev.media,k:ev.mtype||"photo"}]; return g; }
function slideshow(host,ev,cls,fallback){ var g=gal(ev), els=[], i=0;
  if(!g.length) g=[{u:fallback,k:"photo",fb:1}];
  g.forEach(function(it,k){ var m; if(it.k==="video"){ m=document.createElement("video"); m.muted=true; m.loop=true; m.setAttribute("playsinline",""); m.preload=k?"none":"auto"; m.src=rawMedia(it.u); if(!k){ m.autoplay=true; } }
    else { m=new Image(); m.alt=""; m.decoding="async"; if(k) m.loading="lazy"; m.src=it.fb?it.u:rawMedia(it.u); m.onerror=function(){ m.onerror=null; m.src=fallback; }; }
    m.className=cls+" uqss"+(k?"":" on"); host.appendChild(m); els.push(m); });      /* v0: "uqsl" poster ka naam tha — dono takraye to poster chhup jaata tha */
  if(els.length>1){ var dots=mk("div","uqsd"); els.forEach(function(_,k){ dots.appendChild(mk("i",k?"":"on")); }); host.appendChild(dots);
    var iv=setInterval(function(){ if(!host.isConnected){ clearInterval(iv); return; } if(document.hidden) return; var a=els[i]; i=(i+1)%els.length; var b=els[i];
      a.classList.remove("on"); b.classList.add("on"); try{ if(b.tagName==="VIDEO"){ b.currentTime=0; var pr=b.play(); if(pr&&pr.catch) pr.catch(function(){}); } if(a.tagName==="VIDEO") a.pause(); }catch(e){}
      [].forEach.call(dots.children,function(d,k){ d.classList.toggle("on",k===i); }); },4800); }
  return els[0]; }
function hhNow(ev){ var h=ev&&ev.hh; if(!h||!h.on) return 0; function mm(x){ var m=/^(\d{1,2}):(\d{2})$/.exec(x||""); return m?(+m[1]%24)*60+Math.min(59,+m[2]):-1; }
  var a=mm(h.a), b=mm(h.b); if(a<0||b<0||a===b) return 0; var d=new Date(now()+19800000), m=d.getUTCHours()*60+d.getUTCMinutes();
  return (a<b?(m>=a&&m<b):(m>=a||m<b))?(h.x||2):0; }
function hhLeft(ev){ var h=ev.hh, m=/^(\d{1,2}):(\d{2})$/.exec(h.b||""); if(!m) return 0; var d=new Date(now()+19800000), e=new Date(d); e.setUTCHours(+m[1]%24,+m[2],0,0); if(e<=d) e=new Date(e.getTime()+86400000); return e.getTime()-d.getTime(); }
function toast(m){ try{ B.toast(m); }catch(e){} }
function uapi(a,b){ return B.api("/api/utsav/"+a,b||{}); }
function fx(cb){ if(window.UTFX){ cb(); return; } var q=fx.q||(fx.q=[]); q.push(cb); if(fx.p) return; fx.p=1;
  var s=document.createElement("script"); s.src=B.src.fx; s.async=true;
  s.onload=function(){ var a=fx.q; fx.q=[]; a.forEach(function(f){ try{ f(); }catch(e){} }); }; s.onerror=function(){ fx.p=0; s.remove(); }; document.head.appendChild(s); }
function left(ms){ var s=Math.max(0,Math.floor((ms-now())/1000)), d=Math.floor(s/86400), h=Math.floor(s%86400/3600), m=Math.floor(s%3600/60), x=s%60;
  function two(v){ return (v<10?"0":"")+v; } return (d?d+(B.lang()==="en"?"d ":" din "):"")+two(h)+":"+two(m)+":"+two(x); }
function dstr(ms){ try{ return new Date(ms).toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"Asia/Kolkata"}); }catch(e){ return day(ms); } }
var CSS=
"body.ut-on{--ut1:#ffd23f;--ut2:#fff;--ut3:#8b5cf6}"+
"body.ut-on .tab{position:relative}"+
".ut-deco{position:absolute;left:0;right:0;top:calc(var(--top,0px) - 2px);height:30px;pointer-events:none;z-index:0;overflow:visible}"+
"body.ut-on header.top>*:not(.ut-deco){position:relative;z-index:1}"+
".ut-deco .str{position:absolute;left:-4%;right:-4%;top:0;height:16px;border-bottom:1.5px solid rgba(255,255,255,.28);border-radius:0 0 50% 50%/0 0 100% 100%}"+
".ut-deco .fl{position:absolute;top:2px;width:13px;height:15px;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;animation:utSway 2.8s ease-in-out infinite;box-shadow:inset 0 -3px 0 rgba(0,0,0,.08)}"+
".ut-deco .ln{position:absolute;top:0;width:2px;background:rgba(255,236,180,.45);transform-origin:50% 0;animation:utSway 3.4s ease-in-out infinite}"+
".ut-deco .ln img{position:absolute;left:50%;bottom:-22px;width:18px;height:26px;margin-left:-9px;object-fit:contain;filter:drop-shadow(0 0 6px rgba(255,190,80,.9))}"+
".ut-deco .uqbl{position:absolute;top:6px;width:7px;height:7px;border-radius:50%;animation:utTw 1.6s ease-in-out infinite;box-shadow:0 0 8px currentColor,0 0 16px currentColor;background:currentColor}"+
".ut-deco svg{position:absolute;left:0;top:0;width:100%;height:30px}"+
"@keyframes utSway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}@keyframes utTw{0%,100%{opacity:.35}50%{opacity:1}}"+
"#utHb{flex:none;display:grid;place-items:center;position:relative;width:42px;height:42px;padding:0;border-radius:14px;background:var(--surface);border:1px solid color-mix(in srgb,var(--ut1) 45%,var(--line));overflow:visible;cursor:pointer;-webkit-tap-highlight-color:transparent}body.hdr15o #utHb{width:36px;height:36px}#utHb:active{transform:scale(.92)}#utHb img{width:30px;height:30px;object-fit:contain;animation:utWig 3.2s ease-in-out infinite;filter:drop-shadow(0 0 7px color-mix(in srgb,var(--ut1) 70%,transparent))}"+
"#utHb i{position:absolute;top:2px;right:2px;width:10px;height:10px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 2px var(--bg);animation:utPing 1.4s ease-in-out infinite}"+
"@keyframes utWig{0%,70%,100%{transform:rotate(0) scale(1)}76%{transform:rotate(-14deg) scale(1.08)}84%{transform:rotate(12deg) scale(1.08)}92%{transform:rotate(-5deg)}}@keyframes utPing{50%{transform:scale(1.3)}}"+
".ut-home{position:relative;overflow:hidden;border-radius:22px;margin:4px 0 14px;min-height:164px;display:flex;align-items:stretch;cursor:pointer;isolation:isolate;border:1px solid color-mix(in srgb,var(--ut1) 55%,transparent);box-shadow:0 12px 30px rgba(0,0,0,.35),0 0 0 1px rgba(255,255,255,.04) inset;-webkit-tap-highlight-color:transparent}"+
".ut-home .bgi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:70% 40%;z-index:-3;transform-origin:70% 40%;animation:utKb 14s ease-in-out infinite alternate}"+
"@keyframes utKb{to{transform:scale(1.12) translate(-2%,1%)}}"+
".ut-home::before{content:'';position:absolute;inset:0;z-index:-2;background:linear-gradient(90deg,rgba(8,6,20,.94) 0,rgba(8,6,20,.74) 48%,rgba(8,6,20,.05) 82%)}"+
".ut-home canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}"+
".ut-home .uqtx{padding:14px 14px 14px 16px;max-width:66%;display:flex;flex-direction:column;justify-content:center;gap:5px}"+
".ut-home .uqchip{align-self:flex-start;font:800 .68rem/1 system-ui,sans-serif;padding:5px 9px;border-radius:99px;background:rgba(255,255,255,.14);color:#fff;backdrop-filter:blur(4px);letter-spacing:.2px}"+
".ut-home .uqh3{margin:0;font-size:1.26rem;line-height:1.12;font-weight:900}"+
".ut-home p{margin:0;font-size:.8rem;color:rgba(255,255,255,.86);line-height:1.35}"+
".ut-home .uqcd{font:800 .76rem/1 ui-monospace,Menlo,monospace;color:#fff;opacity:.9}"+
".ut-home .uqgo{align-self:flex-start;margin-top:4px;display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 14px;border-radius:12px;font-weight:900;font-size:.86rem;border:0;color:#1d1200;background:linear-gradient(180deg,#fff1a8,var(--ut1));box-shadow:0 6px 16px color-mix(in srgb,var(--ut1) 35%,transparent)}"+
".ut-home .gift{position:absolute;right:10px;bottom:10px;width:58px;height:58px;z-index:1;animation:utBob 2.2s ease-in-out infinite;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}"+
".ut-home .gift b{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:#ef4444;color:#fff;font:900 .7rem/20px system-ui;text-align:center}"+
"@keyframes utBob{50%{transform:translateY(-6px) rotate(-4deg)}}"+
".ut-home.tz{min-height:96px}.ut-home.tz .uqtx{max-width:74%}"+
".ut-hi{position:absolute;z-index:25;width:44px;height:44px;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:utBob 2.4s ease-in-out infinite}"+
".ut-hi img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 10px color-mix(in srgb,var(--ut1) 80%,transparent)) drop-shadow(0 4px 6px rgba(0,0,0,.35))}"+
".ut-hi::after{content:'';position:absolute;inset:-8px;border-radius:50%;border:2px solid color-mix(in srgb,var(--ut1) 60%,transparent);animation:utRing 1.8s ease-out infinite;pointer-events:none}"+
"@keyframes utRing{from{transform:scale(.6);opacity:1}to{transform:scale(1.35);opacity:0}}"+
".ut-hi.got{animation:utGot .7s cubic-bezier(.5,0,.75,0) forwards;pointer-events:none}@keyframes utGot{30%{transform:scale(1.5)}100%{transform:translate(var(--gx,0),var(--gy,-200px)) scale(.2);opacity:0}}"+
".utsw{position:fixed;inset:0;z-index:2147480000;background:#070512;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;animation:utIn .35s ease-out both}"+
".utsw.out{animation:utOut .3s ease-in both}@keyframes utIn{from{opacity:0}}@keyframes utOut{to{opacity:0}}"+
".utsw .uqbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 30%;animation:utKb 16s ease-in-out infinite alternate}"+
".utsw::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0,rgba(0,0,0,0) 28%,rgba(0,0,0,.1) 46%,rgba(6,4,16,.92) 78%,#06040f 100%);pointer-events:none}"+
".utsw canvas{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}"+
".utsw .uqx{position:absolute;z-index:3;top:calc(var(--top,0px) + 12px);right:14px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:18px;font-weight:900;backdrop-filter:blur(6px)}"+
".utsw .uqin{position:relative;z-index:2;padding:0 20px calc(env(safe-area-inset-bottom,0px) + 26px);text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}"+
".utsw .gr{font:800 .8rem/1 system-ui,sans-serif;letter-spacing:.3px;padding:7px 12px;border-radius:99px;background:rgba(255,255,255,.14);color:#fff;backdrop-filter:blur(6px)}"+
".utsw .uqh1{margin:2px 0 0;font-size:clamp(1.8rem,8.6vw,2.6rem);font-weight:900}"+
".utsw p{margin:0;max-width:340px;color:rgba(255,255,255,.88);font-size:.95rem;line-height:1.4}"+
".utsw .gb{position:relative;width:min(38vw,150px);aspect-ratio:1;margin:6px 0 2px;border:0;background:none;padding:0;cursor:pointer;animation:utBob 2.2s ease-in-out infinite}"+
".utsw .gb::before{content:'';position:absolute;inset:-30%;pointer-events:none;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--ut1) 55%,transparent),transparent 62%);animation:utPulse 2.2s ease-in-out infinite}"+
".utsw .gb img{position:relative;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 14px 24px rgba(0,0,0,.55))}"+
"@keyframes utPulse{50%{transform:scale(1.12);opacity:.75}}"+
".utsw .cta{width:min(100%,340px);min-height:54px;border:0;border-radius:16px;font:900 1.05rem/1 system-ui,sans-serif;color:#1d1200;background:linear-gradient(180deg,#fff3b0,var(--ut1) 60%,color-mix(in srgb,var(--ut1) 70%,#b45309));box-shadow:0 10px 26px color-mix(in srgb,var(--ut1) 40%,transparent),inset 0 -3px 0 rgba(0,0,0,.18)}"+
".utsw .uqlk{background:none;border:0;color:rgba(255,255,255,.75);font-weight:700;font-size:.86rem;padding:8px 12px}"+
".utp{min-height:100%;background:var(--bg);color:var(--text);padding-bottom:calc(env(safe-area-inset-bottom,0px) + 30px)}"+
".utp .hero{position:relative;min-height:min(74vh,560px);display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;isolation:isolate}"+
".utp .hero .uqbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 28%;z-index:-3;animation:utKb 18s ease-in-out infinite alternate}"+
".utp .hero::after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(0,0,0,.42) 0,rgba(0,0,0,0) 18%,rgba(0,0,0,0) 30%,rgba(8,6,20,.66) 52%,rgba(8,6,20,.9) 74%,var(--bg) 100%)}"+
".utp .hero canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none}"+
".utp .uqbar{position:absolute;top:calc(var(--top,0px) + 10px);left:12px;right:12px;display:flex;justify-content:space-between;z-index:2}"+
".utp .uqbar button{width:42px;height:42px;border-radius:50%;border:0;background:rgba(0,0,0,.42);color:#fff;font-size:20px;font-weight:900;backdrop-filter:blur(6px)}"+
".utp .hin{padding:0 18px 14px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:7px}"+
".utp .gr{font:800 .78rem/1 system-ui,sans-serif;padding:7px 12px;border-radius:99px;background:rgba(255,255,255,.15);color:#fff;backdrop-filter:blur(6px)}"+
".utp .uqh1{margin:0;font-size:clamp(1.7rem,8vw,2.4rem);font-weight:900}"+
".utp .uqsub{margin:0;max-width:360px;color:rgba(255,255,255,.9);font-size:.92rem;line-height:1.4;text-shadow:0 1px 8px rgba(0,0,0,.6)}"+
".utp .cdw{display:flex;gap:6px;margin-top:4px}.utp .cdw div{min-width:56px;padding:8px 6px;border-radius:12px;background:rgba(10,8,24,.62);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(6px);text-align:center}"+
".utp .cdw b{display:block;font:900 1.15rem/1 ui-monospace,Menlo,monospace;color:#fff}.utp .cdw small{display:block;margin-top:4px;font-size:.62rem;color:rgba(255,255,255,.7);font-weight:700}"+
".utp .pot{margin-top:6px;display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:14px;background:linear-gradient(135deg,color-mix(in srgb,var(--ut1) 28%,rgba(10,8,24,.75)),rgba(10,8,24,.78));border:1px solid color-mix(in srgb,var(--ut1) 50%,transparent);font-weight:800;font-size:.86rem;color:#fff}"+
".utp .pot b{color:var(--ut1);font-size:1.05rem}"+
".utp .bd{padding:6px 16px 0;max-width:640px;margin:0 auto}"+
".utp .uc{position:relative;background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:16px;margin:0 0 14px;box-shadow:0 10px 26px rgba(0,0,0,.18);overflow:hidden}"+
".utp .uc h3{margin:0 0 4px;font-size:1.02rem}.utp .uc .uqmt{margin:0 0 10px;color:var(--muted);font-size:.82rem;line-height:1.4}"+
".utp .uc.uqhot{border-color:color-mix(in srgb,var(--ut1) 55%,transparent);background:linear-gradient(160deg,color-mix(in srgb,var(--ut1) 14%,var(--surface)),var(--surface) 60%)}"+
".utp .cal{display:flex;gap:7px;overflow-x:auto;padding:4px 2px 8px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}"+
".utp .cal div{flex:0 0 52px;scroll-snap-align:center;border-radius:14px;padding:8px 4px 7px;text-align:center;background:var(--surface2);border:1px solid var(--line);font-size:.66rem;font-weight:800;color:var(--muted)}"+
".utp .cal div i{display:block;font-style:normal;font-size:1.25rem;line-height:1.35}"+
".utp .cal .uqok{background:linear-gradient(180deg,color-mix(in srgb,var(--ut1) 30%,transparent),transparent);border-color:color-mix(in srgb,var(--ut1) 60%,transparent);color:var(--text)}"+
".utp .cal .uqtd{border:2px solid var(--ut1);color:var(--text);box-shadow:0 0 0 3px color-mix(in srgb,var(--ut1) 22%,transparent);animation:utPing 1.8s ease-in-out infinite}"+
".utp .cal .uqms{opacity:.45}"+
".utp .scr{position:relative;height:132px;border-radius:18px;overflow:hidden;margin:6px 0 10px;touch-action:none;user-select:none;-webkit-user-select:none}"+
".utp .scr .face{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:12px;background:radial-gradient(circle at 30% 30%,#fff7d1,color-mix(in srgb,var(--ut1) 70%,#fff) 45%,color-mix(in srgb,var(--ut1) 80%,#7c2d12));color:#3b1d00}"+
".utp .scr .face img{width:64px;height:64px;object-fit:contain}.utp .scr .face b{font:900 2rem/1 system-ui,sans-serif}.utp .scr .face small{display:block;font-weight:800;font-size:.75rem;opacity:.75}"+
".utp .scr canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;transition:opacity .5s}.utp .scr.uqdone canvas{opacity:0;pointer-events:none}"+
".utp .row{display:flex;gap:8px;flex-wrap:wrap}.utp .row>*{flex:1 1 140px}"+
".uqss{opacity:0;transition:opacity 1.1s ease}.uqss.on{opacity:1}"+
".uqsd{position:absolute;left:0;right:0;top:calc(var(--top,0px) + 62px);display:flex;justify-content:center;gap:5px;z-index:2;pointer-events:none}.ut-home .uqsd{top:auto;bottom:8px;left:16px;justify-content:flex-start}"+
".uqsd i{width:6px;height:6px;border-radius:9px;background:rgba(255,255,255,.45);transition:all .35s}.uqsd i.on{width:18px;background:#fff}"+
".utp .uc.uqhh{display:flex;flex-direction:column;gap:3px;padding:12px 16px;border-color:color-mix(in srgb,var(--ut1) 45%,transparent);background:linear-gradient(120deg,color-mix(in srgb,var(--ut1) 16%,var(--surface)),var(--surface))}"+
".utp .uc.uqhh b{font-size:.98rem}.utp .uc.uqhh span{font-size:.8rem;color:var(--muted)}.utp .uc.uqhh i{font-style:normal;font-weight:900;color:var(--text);font-variant-numeric:tabular-nums}"+
".utp .uc.uqhh.on{border-color:var(--ut1);box-shadow:0 0 0 3px color-mix(in srgb,var(--ut1) 22%,transparent),0 10px 30px color-mix(in srgb,var(--ut1) 25%,transparent);animation:utHH 2.2s ease-in-out infinite}"+
"@keyframes utHH{50%{box-shadow:0 0 0 5px color-mix(in srgb,var(--ut1) 35%,transparent),0 10px 36px color-mix(in srgb,var(--ut1) 45%,transparent)}}"+
".utp .uqpb{height:8px;border-radius:8px;background:var(--surface2);overflow:hidden;margin:2px 0 10px}.utp .uqpb i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,var(--ut1),color-mix(in srgb,var(--ut1) 50%,#fff));transition:width .6s}"+
".utp .uqtr{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px dashed var(--line)}.utp .uqtr .ic{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--surface2);font-weight:900}"+
".utp .uqtr .tt{flex:1;min-width:0;font-size:.86rem;font-weight:700}.utp .uqtr.ok .ic{background:#16b981;color:#fff}.utp .uqtr.ok .tt{color:var(--muted);text-decoration:line-through}"+
".utp .uqtr .ub{flex:none;min-height:36px;padding:0 14px}"+
".utp .uqsg{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:8px;margin:4px 0 10px}"+
".utp .uqsg div{aspect-ratio:1;border-radius:50%;display:grid;place-items:center;border:2px dashed color-mix(in srgb,var(--ut1) 45%,transparent);color:var(--muted);font-weight:900;font-size:.8rem}"+
".utp .uqsg div.on{border:2px solid var(--ut1);background:radial-gradient(circle,color-mix(in srgb,var(--ut1) 30%,transparent),transparent 70%);animation:utStamp .5s cubic-bezier(.2,1.6,.4,1) both}"+
".utp .uqsg img{width:70%;height:70%;object-fit:contain;transform:rotate(-12deg)}"+
"@keyframes utStamp{from{transform:scale(1.6) rotate(-20deg);opacity:0}to{transform:none;opacity:1}}"+
".utp .ub{min-height:46px;border-radius:14px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font-weight:800;font-size:.9rem;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;gap:7px}"+
".utp .ub.gold{border:0;color:#1d1200;background:linear-gradient(180deg,#fff1a8,var(--ut1));box-shadow:0 6px 16px color-mix(in srgb,var(--ut1) 30%,transparent)}"+
".utp .ub:disabled{opacity:.55}"+
".utp .hs{display:flex;justify-content:space-between;gap:6px;margin:8px 0 10px}.utp .hs div{flex:1;aspect-ratio:1;max-width:58px;border-radius:16px;display:flex;align-items:center;justify-content:center;background:var(--surface2);border:1px dashed var(--line)}"+
".utp .hs img{width:74%;height:74%;object-fit:contain;filter:grayscale(1) brightness(.55);opacity:.5}.utp .hs .uqf{border:1px solid color-mix(in srgb,var(--ut1) 60%,transparent);background:color-mix(in srgb,var(--ut1) 16%,transparent)}.utp .hs .uqf img{filter:none;opacity:1;animation:utPop2 .5s cubic-bezier(.2,1.6,.4,1)}"+
"@keyframes utPop2{from{transform:scale(.3)}}"+
".utp .uqcode{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:14px;background:var(--surface2);border:1px dashed color-mix(in srgb,var(--ut1) 60%,transparent);font:900 1.05rem/1.2 ui-monospace,Menlo,monospace;user-select:all;-webkit-user-select:all}.utp .uqcode span{flex:1;word-break:break-all}"+
".utp .uqtp{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--line);font-size:.88rem}.utp .uqtp:last-child{border-bottom:0}.utp .uqtp .uqrk{width:30px;text-align:center;font-weight:900}.utp .uqtp .uqnm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.utp .uqtp .pz{font-weight:800;color:var(--ut1);font-size:.78rem}.utp .uqtp.uqme{background:color-mix(in srgb,var(--ut1) 12%,transparent);border-radius:10px}"+
".utp .rl p{margin:0 0 6px;font-size:.84rem;line-height:1.45;color:var(--muted)}"+
".utp .fine{text-align:center;color:var(--muted);font-size:.74rem;margin:4px 0 0}"+
".utpo{position:fixed;inset:0;z-index:2147479000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:calc(var(--top,0px) + 16px) 0 calc(env(safe-area-inset-bottom,0px) + 16px);background:rgba(4,3,12,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:utIn .3s ease-out both}"+
".utpo.out{animation:utOut .25s ease-in both}"+
".utpo .uqtr{display:flex;width:100%;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none}.utpo .uqtr::-webkit-scrollbar{display:none}"+
".utpo .uqsl{flex:0 0 100%;scroll-snap-align:center;display:flex;justify-content:center;padding:0 18px;box-sizing:border-box}"+
".utpo .uqcd{position:relative;width:min(100%,400px);max-height:min(72vh,560px);aspect-ratio:4/5;border-radius:22px;overflow:hidden;background:#111;box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.08);animation:utPoIn .45s cubic-bezier(.2,1.2,.3,1) both;cursor:pointer}"+
"@keyframes utPoIn{from{transform:scale(.86) translateY(16px);opacity:0}}"+
".utpo .uqcd img,.utpo .uqcd video{width:100%;height:100%;object-fit:cover;display:block}"+
".utpo .uqcd .uqx{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:16px;font-weight:900;z-index:2}"+
".utpo .uqcd .uqtt{position:absolute;left:0;right:0;bottom:0;padding:26px 14px 12px;background:linear-gradient(transparent,rgba(0,0,0,.78));color:#fff;font-weight:800;font-size:.92rem;display:flex;justify-content:space-between;align-items:center;gap:8px}"+
".utpo .uqcd .uqtt .uqtl{flex:1;min-width:0;font:800 .92rem/1.25 system-ui,sans-serif;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.6);overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}"+
".utpo .uqcd .uqtt .uqgo2{flex:none;background:var(--gold,#ffc83d);color:#1d1200;border-radius:10px;padding:8px 11px;font:900 .8rem/1 system-ui,sans-serif;white-space:nowrap}"+
".utpo .uqdots{display:flex;gap:6px}.utpo .uqdots i{width:7px;height:7px;border-radius:99px;background:rgba(255,255,255,.35);transition:width .25s,background .25s}.utpo .uqdots i.on{width:20px;background:#fff}"+
".utpo .uqft{display:flex;align-items:center;gap:16px;color:#fff;font-size:.86rem;font-weight:700}.utpo label{display:flex;align-items:center;gap:7px}.utpo input{width:18px;height:18px;accent-color:var(--gold,#ffc83d)}"+
".utpo .uqft button{min-height:38px;padding:0 16px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font-weight:800}"+
".ut-bell{margin:0 0 12px;padding:12px;border-radius:18px;background:var(--surface);border:1px solid var(--line)}.ut-bell h4{margin:0 0 8px;font-size:.9rem}"+
".ut-bell .uqst{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch}.ut-bell .uqst button{flex:0 0 84px;height:105px;padding:0;border:0;border-radius:12px;overflow:hidden;background:#111;position:relative}"+
".ut-bell .uqst img{width:100%;height:100%;object-fit:cover}.ut-bell .uqst b{position:absolute;left:4px;bottom:4px;font-size:.62rem;background:rgba(0,0,0,.6);color:#fff;border-radius:6px;padding:2px 5px}"+
"@media (prefers-reduced-motion:reduce){.ut-home .bgi,.utsw .uqbg,.utp .hero .uqbg,.ut-hi,#utHb img,.utsw .gb,.ut-home .gift,.ut-deco .fl,.ut-deco .ln,.utp .cal .uqtd{animation:none!important}}";
try{ var st=document.createElement("style"); st.id="utsavcss"; st.textContent=CSS; document.head.appendChild(st); }catch(e){}

/* ---------------------------------------------------------------- data */
function loadMe(full){
  if(!M.ev||M.prev) return Promise.resolve(null);
  if(M.meP&&!full) return M.meP;
  var p=uapi("me",{full:!!full}).then(function(r){ if(!full) M.meP=null;
    if(r&&r.status==="ok"&&M.ev&&r.ev===M.ev.id){ M.me=r.me; M.meAt=Date.now(); if(full){ M.top=r.top||[]; M.rank=r.rank||0; } paintAll(); }
    return r; }).catch(function(){ if(!full) M.meP=null; return null; });
  if(!full) M.meP=p; return p;
}
function paintAll(){ try{ hdr(); [].forEach.call(document.querySelectorAll(".ut-home"),function(o){ var host=o.parentNode, pl=o.dataset.pl; if(host) homeCard(host,pl); }); huntAll(); }catch(e){} }
function ensure(){ ["home","notif","earn","top","me","refer","drops"].forEach(function(x){ var h=document.getElementById("t-"+x); if(h&&h.children.length) onTab(x,h); }); }
function watch(){ if(watch.on) return; watch.on=1; var q=0;
  try{ var mo=new MutationObserver(function(){ if(!q) q=requestAnimationFrame(function(){ q=0; ensure(); }); });
    ["home","notif","earn","top","me","refer","drops"].forEach(function(x){ var h=document.getElementById("t-"+x); if(h) mo.observe(h,{childList:true}); }); }catch(e){} }
function onData(d){
  var u=(d&&d.utsav)||{}, ev=u.ev||null, changed=(ev&&ev.id)!==(M.ev&&M.ev.id), had=!!(M.ev||(M.pub&&M.pub.next));
  M.pub=u; M.ev=ev; if(changed){ M.me=null; M.top=null; }
  theme(ev); watch();
  if(!ev&&!u.next&&had){ [].forEach.call(document.querySelectorAll(".ut-home,.ut-hi"),rm); }
  if(ev){ var pk=(ev.place||[]).join(","); if(changed||M.pk!==pk){ [].forEach.call(document.querySelectorAll(".ut-home"),rm); } M.pk=pk; }
  ensure();
  if(ev&&d.me&&d.me.registered&&(!M.me||changed||Date.now()-M.meAt>180000||M.me.day!==day())) loadMe(false);
  poPreload(); setTimeout(intro,900); setTimeout(deep,400);
}
function onTab(x,host){
  if(!host) return;
  placesFor(x).forEach(function(p){ if(!host.querySelector('.ut-home[data-pl="'+p+'"]')) homeCard(host,p); });
  if(x==="notif"&&!host.querySelector(".ut-bell")) bellStrip(host);
  hunt(x,host);
}

/* ---------------------------------------------------------------- sajawat: header icon + jhalar */
function theme(ev){
  var b=document.body;
  if(!ev){ b.classList.remove("ut-on"); delete b.dataset.ut; rm(M.hb); rm(M.deco); M.hb=M.deco=null; return; }
  var c=(ev.look&&ev.look.c)||[]; b.classList.add("ut-on"); b.dataset.ut=ev.kind;
  b.style.setProperty("--ut1",c[0]||"#ffd23f"); b.style.setProperty("--ut2",c[1]||"#fff"); b.style.setProperty("--ut3",c[2]||"#8b5cf6");
  hdr();
  var top=document.querySelector("#app header.top");
  if(top&&(!M.deco||!M.deco.isConnected||M.deco.dataset.k!==ev.kind+ev.id)){ rm(M.deco); M.deco=deco(ev); top.insertBefore(M.deco,top.firstChild); }
}
function hdr(){
  var ev=M.ev, top=document.querySelector("#app header.top"); if(!ev||!top) return;
  var at=null; ["hdrSearch","hdrBell","hdrMenu"].some(function(id){ var n=document.getElementById(id); if(n&&n.parentNode===top&&getComputedStyle(n).display!=="none"){ at=n; return true; } return false; });
  if(M.hb&&M.hb.isConnected&&at&&M.hb.nextSibling!==at) top.insertBefore(M.hb,at);
  if(!M.hb||!M.hb.isConnected){ M.hb=mk("button","ut-hb"); M.hb.id="utHb"; M.hb.type="button"; M.hb.setAttribute("aria-label",ev.title||"Event");
    var im=new Image(); im.alt=""; M.hb.appendChild(im); M.hb.addEventListener("click",function(){ haptic(); openEvent(); }); top.insertBefore(M.hb,at||null); }
  var im2=M.hb.querySelector("img"); if(im2.getAttribute("src")!==item(ev)) im2.src=item(ev);
  var dot=M.hb.querySelector("i"), need=giftReady(); if(need&&!dot) M.hb.appendChild(mk("i")); else if(!need&&dot) rm(dot);
}
function giftReady(){ var ev=M.ev, me=M.me; if(!ev||!me) return false; return (ev.rw.daily>0&&!me.today)||(ev.rw.once>0&&!me.once); }
function deco(ev){
  var w=mk("div","ut-deco"); w.dataset.k=ev.kind+ev.id; w.setAttribute("aria-hidden","true"); var c=(ev.look&&ev.look.c)||["#ffd23f","#fff","#8b5cf6"];
  var k=ev.kind, W=Math.max(320,Math.min(700,window.innerWidth||360)), i, n;
  if(k==="rday"||k==="iday"){ w.appendChild(mk("div","str")); n=Math.round(W/26);
    for(i=0;i<n;i++){ var f=mk("div","fl"); f.style.left=(i/n*100+1)+"%"; f.style.top=(3+Math.sin(i/(n-1)*Math.PI)*8)+"px"; f.style.background=["#ff9933","#ffffff","#138808"][i%3]; f.style.animationDelay=(-i*.23)+"s"; w.appendChild(f); } }
  else if(k==="eid"||k==="ramzan"||k==="bakrid"){ var L2=[[6,18],[22,30],[40,14],[60,26],[78,20],[93,12]];
    L2.forEach(function(p,j){ var l=mk("div","ln"); l.style.left=p[0]+"%"; l.style.height=p[1]+"px"; l.style.animationDelay=(-j*.5)+"s"; var im=new Image(); im.src=item(ev); im.alt=""; l.appendChild(im); w.appendChild(l); }); }
  else if(k==="holi"){ var svg='<svg viewBox="0 0 360 30" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">', cols=["#ff2d95","#ffd400","#00c2ff","#38e06a","#ff7a00","#a855f7"], x0=0;
    for(i=0;i<12;i++){ var wd=30, d1=6+((i*7)%11), col=cols[i%cols.length]; svg+='<path fill="'+col+'" opacity=".92" d="M'+x0+' 0H'+(x0+wd)+'V4C'+(x0+wd*.8)+' 4 '+(x0+wd*.72)+' '+(4+d1)+' '+(x0+wd*.62)+' '+(4+d1)+'S'+(x0+wd*.48)+' 4 '+(x0+wd*.3)+' 6S'+(x0+wd*.12)+' '+(6+d1*.6)+' '+x0+' 5Z"/>'; x0+=wd; }
    w.innerHTML=svg+'</svg>'; }
  else { w.appendChild(mk("div","str")); n=Math.round(W/28); var pal=k==="diwali"?["#ffd54f","#ffb300","#ff8f00"]:[c[0],"#fff",c[2]||"#a78bfa","#ff5c8a"];
    for(i=0;i<n;i++){ var bl=mk("div","uqbl"); bl.style.left=(i/n*100+1.5)+"%"; bl.style.top=(5+Math.sin(i/(n-1)*Math.PI)*8)+"px"; bl.style.color=pal[i%pal.length]; bl.style.animationDelay=(-(i%4)*.4)+"s"; w.appendChild(bl); } }
  return w;
}

/* ---------------------------------------------------------------- Home card (chal raha event ya "kal se") */
/* v0: admin chunta hai event card kahan dikhe — Home upar / beech / neeche, Kamao, Drops, Top, Profile */
function places(){ var ev=M.ev; if(!ev) return (M.pub&&M.pub.next)?["home_top"]:[]; return (ev.place&&ev.place.length)?ev.place:["home_top"]; }
function placesFor(tab){ return places().filter(function(p){ return p===tab||p.indexOf(tab+"_")===0; }); }
function homeCard(host,where){
  where=where||"home_top"; var old=host.querySelector('.ut-home[data-pl="'+where+'"]'); if(old) rm(old);
  var ev=M.ev, nx=M.pub&&M.pub.next; if(!ev&&!nx) return;
  var c=mk("div","ut-home"+(ev?"":" tz")); c.dataset.pl=where; c.setAttribute("role","button"); c.tabIndex=0;
  var photos={gal:gal(ev).filter(function(x){ return x.k!=="video"; })};
  slideshow(c,ev&&photos.gal.length?photos:null,"bgi",art(ev||nx,"ban"));
  var cv=mk("canvas"); c.appendChild(cv);
  var tx=mk("div","uqtx"); c.appendChild(tx);
  if(ev){
    tx.appendChild(mk("span","uqchip",(ev.emoji||"🎉")+" "+L("Tyohaar event","Festival event")));
    var h=mk("div","uqh3"); h.setAttribute("role","heading"); h.setAttribute("aria-level","3"); tx.appendChild(h);
    tx.appendChild(mk("p",null,giftReady()?L("🎁 Aaj ka tohfa ready hai — kholo!","🎁 Today's gift is ready — open it!"):(ev.sub||L("Roz aao, tohfe lo","Come daily, get gifts"))));
    var cd=mk("span","uqcd"); cd.dataset.utcd=ev.end; cd.dataset.pre="⏳ "; tx.appendChild(cd);
    var g=mk("button","uqgo",L("Event kholo ›","Open event ›")); g.type="button"; tx.appendChild(g);
    var gi=mk("div","gift"); var gim=new Image(); gim.src="/brand/ev_gift.webp?v=1"; gim.alt=""; gim.style.cssText="width:100%;height:100%;object-fit:contain"; gi.appendChild(gim); if(giftReady()) gi.appendChild(mk("b",null,"1")); c.appendChild(gi);
    fx(function(){ UTFX.title(h,ev.title,ev.look&&ev.look.ta,ev.look&&ev.look.c); UTFX.scene(cv,(ev.look&&ev.look.fx)||"confetti",(ev.look&&ev.look.c)||[],{density:.45}); });
    c.addEventListener("click",function(){ haptic(); openEvent(); });
  } else {
    tx.appendChild(mk("span","uqchip","⏰ "+L("Kal se","Starting soon")));
    var h2_=mk("div","uqh3",(nx.emoji||"🎉")+" "+nx.title); h2_.setAttribute("role","heading"); tx.appendChild(h2_);
    var cd2=mk("span","uqcd"); cd2.dataset.utcd=nx.start; cd2.dataset.pre=L("Shuru hone me ","Starts in "); tx.appendChild(cd2);
    c.addEventListener("click",function(){ haptic(); toast(L("⏰ Event jaldi shuru hoga — taiyaar raho!","⏰ The event starts soon — get ready!")); });
  }
  c.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); c.click(); } });
  if(where==="home_mid") host.insertBefore(c,host.children[3]||null); else if(where==="home_end") host.appendChild(c); else host.insertBefore(c,host.firstChild);
  tickCd();
}
function tickCd(){ var els=document.querySelectorAll("[data-utcd]"); for(var i=0;i<els.length;i++){ var e=els[i], ms=+e.dataset.utcd; e.textContent=(e.dataset.pre||"")+left(ms)+(e.dataset.post||""); } }
setInterval(function(){ if(document.hidden) return; tickCd(); var ev=M.ev; if(ev&&now()>=ev.end&&!M.endSeen){ M.endSeen=1; setTimeout(function(){ B.reload(); },1500); } },1000);

/* ---------------------------------------------------------------- 🔍 chhupi cheezein (har hisse me) */
function hunt(x,host){
  var ev=M.ev, me=M.me; if(!ev||!me||M.prev||!me.hunt||!me.hunt.on||me.hunt.done||me.day!==day()) return;
  var h=me.hunt; h.spots.forEach(function(sp,i){
    if(sp[0]!==x||h.found.indexOf(i)>=0||host.querySelector('.ut-hi[data-i="'+i+'"]')) return;
    var it=mk("button","ut-hi"); it.type="button"; it.dataset.i=i; it.setAttribute("aria-label",itemN(ev));
    it.style.left="calc("+(4+sp[1]*.8)+"% - 10px)"; it.style.top=(x==="notif"||x==="refer"?(14+sp[2]*.5):(10+sp[2]*.78))+"%";
    var im=new Image(); im.src=item(ev); im.alt=""; it.appendChild(im);
    it.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); grab(it,i); });
    host.appendChild(it);
  });
}
function huntAll(){ ["home","earn","top","me","notif","refer"].forEach(function(x){ var h=document.getElementById("t-"+x); if(h) hunt(x,h); }); }
function grab(it,i){
  var ev=M.ev, me=M.me; if(!ev||!me||it.disabled) return; it.disabled=true; haptic("medium");
  uapi("hunt",{i:i,tok:me.hunt.tok[i]}).then(function(r){
    if(!r||r.status!=="ok"){ it.disabled=false;
      toast(r&&r.status==="slow"?L("Thoda aaraam se 🙂","Easy there 🙂"):(r&&r.status==="unverified"?L("🛡 Pehle verify karo","🛡 Please verify first"):L("Dobara try karo","Try again"))); return; }
    var hb=M.hb&&M.hb.getBoundingClientRect(), ir=it.getBoundingClientRect();
    if(hb){ it.style.setProperty("--gx",(hb.left-ir.left)+"px"); it.style.setProperty("--gy",(hb.top-ir.top)+"px"); }
    it.classList.add("got"); setTimeout(function(){ rm(it); },750);
    M.me=r.me||M.me; var n=(r.found||[]).length;
    if(r.amt) fx(function(){ try{ B.sfx("gift"); }catch(e){} UTFX.reward(ev.rw.fx,{amt:r.amt,label:L("5/5 mil gaye! Event kamai me","All 5 found! Added to event earnings"),cols:ev.look&&ev.look.c}); });
    else toast("🔍 "+n+"/5 "+itemN(ev)+" "+L("mile!","found!")+(n<5?" "+L("Baaki aur jagah chhupe hain","The rest are hiding elsewhere"):""));
    if(r.over) toast(L("Is event ke points khatam ho gaye","This event's points are used up"));
    paintAll(); repaint(); });
}

/* ---------------------------------------------------------------- roz ka swagat + posters (app khulte hi, ek baar) */
function busy(){ return !!document.querySelector(".cpw,.utsw,.utpo,.sheet-bg,.drawer-bg,#boot:not(.hide)")||!!(document.getElementById("panel")&&!document.getElementById("panel").hidden); }
function intro(){
  if(M.introDone) return; var d=B.data(); if(!d||!d.me||!d.me.registered) return;
  if(busy()){ intro.n=(intro.n||0)+1; clearTimeout(intro.t); intro.t=setTimeout(intro,intro.n<20?1200:4000); return; }
  M.introDone=true;
  var ev=M.ev, k=ev?ev.id+"|"+day():"";
  if(ev&&ls("ut_sw")!==k&&!deepWant()){ ls("ut_sw",k); swagat(ev,function(){ setTimeout(function(){ posters(true); },500); }); return; }
  setTimeout(function(){ posters(false); },800);
}
function swagat(ev,after,preview){
  var d=B.data()||{}, me=M.me;
  var w=mk("div","utsw"), c=(ev.look&&ev.look.c)||[];
  w.style.setProperty("--ut1",c[0]||"#ffd23f");
  var bg; if(ev.media&&ev.mtype==="video"){ bg=document.createElement("video"); bg.muted=true; bg.autoplay=true; bg.loop=true; bg.setAttribute("playsinline",""); bg.src=rawMedia(ev.media); }
  else { bg=new Image(); bg.alt=""; bg.src=ev.media&&ev.mtype==="photo"?rawMedia(ev.media):art(ev,"bg"); bg.onerror=function(){ bg.src=art(ev,"bg"); }; }
  bg.className="uqbg"; w.appendChild(bg);
  var cv=mk("canvas"); w.appendChild(cv);
  var x=mk("button","uqx","✕"); x.type="button"; x.setAttribute("aria-label",L("Band karo","Close")); w.appendChild(x);
  var inn=mk("div","uqin"); w.appendChild(inn);
  var grt=(B.lang()==="en"?(ev.greet||[])[1]:(ev.greet||[])[0])||L("Swagat hai!","Welcome!");
  if(String(ev.title||"").toLowerCase().indexOf(grt.toLowerCase().replace(/[!.]/g,"").split(" ").slice(0,2).join(" "))<0) inn.appendChild(mk("span","gr",(ev.emoji||"🎉")+" "+grt));
  var h=mk("div","uqh1"); h.setAttribute("role","heading"); h.setAttribute("aria-level","1"); inn.appendChild(h);
  inn.appendChild(mk("p",null,ev.sub||L("Roz tohfa, chhupi cheezein aur Top list inaam","Daily gifts, hidden items and top-list prizes")));
  var gb=mk("button","gb"); gb.type="button"; var gim=new Image(); gim.src="/brand/ev_gift.webp?v=1"; gim.alt=""; gb.appendChild(gim); inn.appendChild(gb);
  var kind=(ev.rw.daily>0&&!(me&&me.today))?"daily":((ev.rw.once>0&&!(me&&me.once))?"once":"");
  var cta=mk("button","cta",kind?"🎁 "+L("Tohfa kholo","Open your gift"):"🎉 "+L("Event dekho","See the event")); cta.type="button"; inn.appendChild(cta);
  var lk=mk("button","uqlk",L("Baad me","Later")); lk.type="button"; inn.appendChild(lk);
  document.body.appendChild(w); M.swNow=true;
  var sc=null; fx(function(){ UTFX.title(h,ev.title,ev.look&&ev.look.ta,c); sc=UTFX.scene(cv,(ev.look&&ev.look.fx)||"confetti",c,{density:1}); });
  function close(then){ if(!w.isConnected) return; w.classList.add("out"); setTimeout(function(){ rm(w); try{ sc&&sc.stop(); }catch(e){} M.swNow=false; if(then) then(); else if(after) after(); },280); }
  x.addEventListener("click",function(){ haptic(); close(); }); lk.addEventListener("click",function(){ haptic(); close(); });
  function go_(){ haptic("medium");
    if(preview){ toast(L("👁 Preview — yahan claim nahi hota","👁 Preview — no claiming here")); close(); return; }
    if(!kind){ close(function(){ openEvent(); }); return; }
    cta.disabled=true; gb.disabled=true;
    claim(kind,false,"").then(function(r){ cta.disabled=false; gb.disabled=false; kind="";
      cta.textContent="🎉 "+L("Event dekho","See the event");
      if(r&&(r.status==="ok"||r.status==="done")) setTimeout(function(){ close(function(){ openEvent(); }); },r.status==="ok"?2700:300); });
  }
  cta.addEventListener("click",go_); gb.addEventListener("click",go_);
  if(!me&&!preview) loadMe(false).then(function(){ var m2=M.me; if(m2&&kind&&((kind==="daily"&&m2.today)||(kind==="once"&&m2.once))){ kind=(kind==="daily"&&ev.rw.once>0&&!m2.once)?"once":""; cta.textContent=kind?"🎁 "+L("Tohfa kholo","Open your gift"):"🎉 "+L("Event dekho","See the event"); } });
}
function claim(kind,x2,nonce){
  var ev=M.ev; if(!ev) return Promise.resolve(null);
  return uapi("claim",{kind:kind,x2:!!x2,nonce:nonce||""}).then(function(r){
    if(!r){ toast(L("📶 Net check karo","📶 Check your internet")); return r; }
    if(r.status==="ok"){ M.me=r.me||M.me; try{ B.notify("success"); B.sfx("gift"); }catch(e){}
      fx(function(){ UTFX.reward(r.fx||ev.rw.fx,{amt:r.amt,label:(r.hh>1?"⏰ "+r.hh+"x! ":"")+(r.x2?"2x! ":"")+(r.kind==="stamp"?"🎫 "+L("Stamp card poora! ","Stamp card complete! "):"")+L("Event kamai me jud gaya 💰","Added to your event earnings 💰"),cols:ev.look&&ev.look.c}); });
      paintAll(); repaint(); }
    else if(r.status==="done"){ M.me=r.me||M.me; toast(L("✅ Aaj ka tohfa le liya — kal phir aao","✅ Already taken today — come back tomorrow")); paintAll(); repaint(); }
    else toast(({unverified:L("🛡 Pehle verify karo (Home par)","🛡 Verify first (on Home)"),banned:L("🚫 Account restricted","🚫 Account restricted"),
      budget_over:L("Is event ke points khatam ho gaye 🙏","This event's points are used up 🙏"),no_event:L("Event khatam ho gaya","The event has ended"),
      off:L("Ye tohfa band hai","This gift is off"),early:L("📺 Ad poora dekho","📺 Watch the full ad"),expired:L("Ad ka time nikal gaya — phir try karo","The ad expired — try again"),
      need:L("🎫 Pehle saare stamp jodo","🎫 Collect all the stamps first")})[r.status]||L("Kuch gadbad hui, dobara try karo","Something went wrong, try again"));
    return r; }).catch(function(){ toast(L("📶 Net check karo","📶 Check your internet")); return null; });
}

/* ---------------------------------------------------------------- 🎉 event page */
var SCR=null;
function repaint(){ if(SCR&&SCR.w&&SCR.w.isConnected) SCR.paint(); }
function openEvent(evArg,meArg){
  var ev=evArg||M.ev, prev=!!evArg; if(!ev){ toast(L("Abhi koi event nahi chal raha","No event right now")); return; }
  if(SCR&&SCR.w&&SCR.w.isConnected) return;
  M.prev=prev?{ev:ev,me:meArg}:null;
  var w; if(prev){ w=mk("div","cpw utscr"); w.style.zIndex="90"; document.body.appendChild(w); w._close=function(){ try{ w._onClose&&w._onClose(); }catch(e){} rm(w); }; }   /* preview: history nahi chhedte (admin form band na ho) */
  else w=B.screen("utscr");
  var pg=mk("div","utp"); w.appendChild(pg); var c=(ev.look&&ev.look.c)||[];
  pg.style.setProperty("--ut1",c[0]||"#ffd23f");
  var hero=mk("div","hero"); pg.appendChild(hero);
  slideshow(hero,ev,"uqbg",art(ev,"bg"));
  var cv=mk("canvas"); hero.appendChild(cv);
  var bar=mk("div","uqbar"); var bk=mk("button",null,"‹"); bk.type="button"; bk.setAttribute("aria-label",L("Wapas","Back")); bk.addEventListener("click",function(){ haptic(); w._close(); });
  var sh=mk("button",null,"⤴"); sh.type="button"; sh.setAttribute("aria-label",L("Share karo","Share")); sh.addEventListener("click",function(){ haptic(); shareEv(ev); }); bar.appendChild(bk); bar.appendChild(sh); hero.appendChild(bar);
  var hin=mk("div","hin"); hero.appendChild(hin);
  var grt2=(B.lang()==="en"?(ev.greet||[])[1]:(ev.greet||[])[0])||"";
  hin.appendChild(mk("span","gr",(ev.emoji||"🎉")+" "+(grt2&&String(ev.title||"").toLowerCase().indexOf(grt2.toLowerCase().replace(/[!.]/g,"").split(" ").slice(0,2).join(" "))<0?grt2:L("Tyohaar event","Festival event"))));
  var h=mk("div","uqh1"); h.setAttribute("role","heading"); h.setAttribute("aria-level","1"); hin.appendChild(h);
  if(ev.sub) hin.appendChild(mk("p","uqsub",ev.sub));
  var cdw=mk("div","cdw"); hin.appendChild(cdw);
  var pot=mk("div","pot"); hin.appendChild(pot);
  var bd=mk("div","bd"); pg.appendChild(bd);
  var sc=null; fx(function(){ UTFX.title(h,ev.title,ev.look&&ev.look.ta,c); sc=UTFX.scene(cv,(ev.look&&ev.look.fx)||"confetti",c,{density:.9}); });
  w._onClose=function(){ try{ sc&&sc.stop(); }catch(e){} SCR=null; M.prev=null; };
  function cdPaint(){ var s=Math.max(0,Math.floor((ev.end-now())/1000)); cdw.textContent="";
    [[Math.floor(s/86400),L("Din","Days")],[Math.floor(s%86400/3600),L("Ghante","Hours")],[Math.floor(s%3600/60),L("Minute","Min")],[s%60,L("Second","Sec")]].forEach(function(a){
      var b_=mk("div"); b_.appendChild(mk("b",null,(a[0]<10?"0":"")+a[0])); b_.appendChild(mk("small",null,a[1])); cdw.appendChild(b_); }); }
  cdPaint(); var iv=setInterval(function(){ if(!w.isConnected){ clearInterval(iv); return; } cdPaint(); },1000);
  function paint(){ var me=prev?(meArg||{pts:0,days:[],hunt:{found:[],spots:[],tok:[],on:ev.rw.hunt>0},code:"",refs:0}):M.me;
    pot.textContent=""; pot.appendChild(document.createTextNode("💰 "+L("Meri event kamai","My event earnings")+": "));
    pot.appendChild(mk("b",null,N(me?me.pts:0)+" pts")); if(!prev&&M.rank) pot.appendChild(document.createTextNode(" · #"+M.rank));
    bd.textContent=""; build(bd,ev,me||{pts:0,days:[],hunt:{found:[],spots:[]}},prev); }
  SCR={w:w,paint:paint}; paint();
  if(!prev) loadMe(true).then(function(){ if(SCR&&SCR.w===w) paint(); });
}
function build(bd,ev,me,prev){
  var rw=ev.rw||{};
  function card(cls){ var c=mk("div","uc "+(cls||"")); bd.appendChild(c); return c; }
  function btn(txt,cls,fn){ var b=mk("button","ub "+(cls||""),txt); b.type="button"; b.addEventListener("click",function(){ haptic(); fn(b); }); return b; }
  function pv(){ toast(L("👁 Preview — yahan claim nahi hota","👁 Preview — no claiming here")); }
  if(rw.over) { var ov=card(); ov.appendChild(mk("h3",null,"🙏 "+L("Is event ke points khatam","This event's points are used up"))); ov.appendChild(mk("p","uqmt",L("Top list aur code abhi bhi chalu hain.","Top list and codes are still on."))); }
  /* v0: ⏰ Happy Hour */
  if(ev.hh&&ev.hh.on){ var hx=hhNow(ev), hb=card("uqhh"+(hx?" on":"")); hb.appendChild(mk("b",null,hx?("⏰ "+L("Happy Hour abhi! Tohfe "+hx+"x","Happy Hour now! Gifts "+hx+"x")):("⏰ Happy Hour · "+ev.hh.a+"–"+ev.hh.b)));
    var hs_=mk("span"); hs_.textContent=hx?L("Khatam hone me ","Ends in "):L("Roz is time tohfa, dhundo aur ad bonus "+(ev.hh.x||2)+"x","Daily at this time: gift, hunt and ad bonus "+(ev.hh.x||2)+"x"); hb.appendChild(hs_);
    if(hx){ var hcd=mk("i"); hcd.dataset.utcd=now()+hhLeft(ev); hs_.appendChild(hcd); } }
  /* v0: ✅ aaj ke kaam (sab poore = aaj ka stamp) */
  var tk=me.tasks||{}; if(prev||!me.tasks){ tk={}; if(rw.daily>0) tk.gift=!!me.today; if(rw.hunt>0) tk.hunt=!!(me.hunt&&me.hunt.done); if(rw.adb>0||rw.x2) tk.ad=!!(me.ab||me.x2); }
  var tks=Object.keys(tk);
  if(tks.length>1||rw.adb>0){ var kc=card("uqtk"), dn=tks.filter(function(k){ return tk[k]; }).length;
    kc.appendChild(mk("h3",null,"✅ "+L("Aaj ke kaam","Today's tasks")+" · "+dn+"/"+tks.length));
    if(rw.stamp>0) kc.appendChild(mk("p","uqmt",L("Saare poore = aaj ka 🎫 stamp","Finish all = today's 🎫 stamp")));
    var pb=mk("div","uqpb"), pbi=mk("i"); pbi.style.width=(tks.length?dn/tks.length*100:0)+"%"; pb.appendChild(pbi); kc.appendChild(pb);
    var TN={gift:["🎁",L("Aaj ka tohfa lo","Take today's gift")],hunt:["🔍",L("5 "+itemN(ev)+" dhundo","Find 5 "+itemN(ev)+"s")],ad:["📺",L("Ad dekho"+(rw.adb>0?" → +"+rw.adb+" pts":""),"Watch an ad"+(rw.adb>0?" → +"+rw.adb+" pts":""))]};
    tks.forEach(function(k){ var r_=mk("div","uqtr"+(tk[k]?" ok":"")); r_.appendChild(mk("span","ic",tk[k]?"✓":TN[k][0])); r_.appendChild(mk("span","tt",TN[k][1]));
      if(!tk[k]){ var go_=btn(k==="ad"?L("Dekho","Watch"):L("Karo","Do it"),k==="ad"?"gold sm":"sm",function(b){ if(prev){ pv(); return; }
          if(k==="ad") adBonus(b); else if(k==="hunt"){ SCR&&SCR.w._close(); setTimeout(function(){ B.go("home"); },120); } else { var g_=bd.querySelector(".uc.uqhot"); if(g_) g_.scrollIntoView({behavior:"smooth",block:"center"}); } });
        r_.appendChild(go_); }
      kc.appendChild(r_); }); }
  /* v0: 🎫 stamp card */
  if(rw.stamp>0){ var sn=rw.stamp_n||5, got=(me.sd||[]).length, scd=card("uqstc"); scd.appendChild(mk("h3",null,"🎫 "+L("Stamp card","Stamp card")+" · "+Math.min(got,sn)+"/"+sn));
    scd.appendChild(mk("p","uqmt",L(sn+" din ke saare kaam poore karo → bada inaam +"+N(rw.stamp)+" pts","Finish all tasks on "+sn+" days → big prize +"+N(rw.stamp)+" pts")));
    var sg=mk("div","uqsg"); for(var q=0;q<sn;q++){ var sl=mk("div",q<got?"on":""); if(q<got){ var si=new Image(); si.src=item(ev); si.alt=""; sl.appendChild(si); } else sl.appendChild(mk("span",null,String(q+1))); sg.appendChild(sl); } scd.appendChild(sg);
    if(me.stamp) scd.appendChild(mk("p","uqmt","✅ "+L("Bada inaam mil gaya!","Big prize received!")));
    else if(got>=sn){ var sr=mk("div","row"); sr.appendChild(btn("🎁 "+L("Bada inaam lo","Claim the big prize")+" · +"+N(rw.stamp),"gold",function(b){ if(prev){ pv(); return; } b.disabled=true; claim("stamp",false,"").then(function(){ b.disabled=false; }); })); scd.appendChild(sr); } }
  /* 🎁 roz ka tohfa */
  if(rw.daily>0){ var dc=card("uqhot"); dc.appendChild(mk("h3",null,"🎁 "+L("Roz ka tohfa","Daily gift")+" · +"+rw.daily+" pts"));
    dc.appendChild(mk("p","uqmt",L("Har din ek tohfa — din mat chhodo!","One gift every day — don't miss a day!")));
    var cal=mk("div","cal"), days=[], t=ev.start, td=day(); while(t<ev.end+1&&days.length<45){ var dk=day(t); if(days.indexOf(dk)<0) days.push(dk); t+=86400000; }
    var tdNode=null; days.forEach(function(dk,i){ var got=(me.days||[]).indexOf(dk)>=0, isT=dk===td, past=dk<td;
      var cell=mk("div",got?"uqok":(isT?"uqtd":(past?"uqms":""))); cell.appendChild(mk("span",null,L("Din ","Day ")+(i+1))); cell.appendChild(mk("i",null,got?"✅":(isT?"🎁":(past?"✖":"🔒")))); cal.appendChild(cell); if(isT) tdNode=cell; });
    dc.appendChild(cal); if(tdNode) setTimeout(function(){ try{ cal.scrollLeft=Math.max(0,tdNode.offsetLeft-cal.clientWidth/2+tdNode.clientWidth/2); }catch(e){} },60);   /* v0: sirf andar khiskao — poora page neeche na jaye */
    if(me.today){ dc.appendChild(mk("p","uqmt","✅ "+L("Aaj ka tohfa mil gaya"+(me.x2?" (2x)":"")+" — kal phir aao","Today's gift is taken"+(me.x2?" (2x)":"")+" — come back tomorrow"))); }
    else { dc.appendChild(scratch(ev,function(done){ if(prev){ pv(); done(false); return; } claim("daily",false,"").then(function(r){ done(r&&r.status==="ok"); }); }));
      if(rw.x2&&B.inTG&&!prev){ var x2=btn("📺 "+L("Ad dekho → 2x tohfa","Watch an ad → 2x gift"),"",function(b){ b.disabled=true;
        uapi("adstart",{}).then(function(a){ if(!a||a.status!=="ok"){ b.disabled=false; toast(L("Abhi 2x band hai","2x is off right now")); return; }
          B.ad({title:L("2x tohfa","2x gift"),text:L("Poora ad dekho — tohfa double","Watch the full ad — gift doubles")},function(ok){
            if(!ok){ b.disabled=false; return; } claim("daily",true,a.nonce).then(function(){ b.disabled=false; }); }); }); });
        var rr=mk("div","row"); rr.appendChild(x2); dc.appendChild(rr); } } }
  /* 🎉 ek baar */
  if(rw.once>0){ var oc=card(); oc.appendChild(mk("h3",null,"🎉 "+L("Swagat tohfa","Welcome gift")+" · +"+rw.once+" pts"));
    if(me.once) oc.appendChild(mk("p","uqmt","✅ "+L("Mil gaya","Received")));
    else { oc.appendChild(mk("p","uqmt",L("Sirf ek baar — abhi lo","Only once — take it now"))); var r1=mk("div","row"); r1.appendChild(btn("🎉 "+L("Lo","Take it"),"gold",function(b){ if(prev){ pv(); return; } b.disabled=true; claim("once",false,"").then(function(){ b.disabled=false; }); })); oc.appendChild(r1); } }
  /* 🔍 hunt */
  if(rw.hunt>0){ var hc=card(); var hn=itemN(ev); hc.appendChild(mk("h3",null,"🔍 "+L("Aaj ke 5 "+hn+" dhundo","Find today's 5 "+hn+"s")+" · +"+rw.hunt+" pts"));
    var h=me.hunt||{found:[]}, f=h.found||[];
    hc.appendChild(mk("p","uqmt",h.done?"✅ "+L("Aaj ke paanchon mil gaye! Kal naye jagah chhupenge","All 5 found today! New spots tomorrow")
      :L("Mini App ke alag hisson me chhupe hain — Home, Kamai, Top, Profile, 🔔 aur Refer. Dikhe to tap karo!","They're hiding around the Mini App — Home, Earn, Top, Profile, 🔔 and Refer. Tap when you spot one!")));
    var hs=mk("div","hs"); for(var i=0;i<5;i++){ var cell2=mk("div",f.indexOf(i)>=0||h.done?"uqf":""); var im=new Image(); im.src=item(ev); im.alt=""; cell2.appendChild(im); hs.appendChild(cell2); } hc.appendChild(hs);
    if(!h.done&&!prev){ var r2=mk("div","row"); r2.appendChild(btn("🏠 "+L("Dhundna shuru karo","Start searching"),"",function(){ SCR&&SCR.w._close(); setTimeout(function(){ B.go("home"); },120); })); hc.appendChild(r2); } }
  /* 🎟 code */
  if(rw.codes&&rw.codes.on){ var cc=card(); cc.appendChild(mk("h3",null,"🎟 "+(rw.codes.label||L("Redeem code","Redeem code"))));
    if(me.code){ cc.appendChild(mk("p","uqmt",L("Aapka code (🔔 me bhi save hai):","Your code (also saved in 🔔):"))); var cd=mk("div","uqcode"); cd.appendChild(mk("span",null,me.code)); cd.appendChild(btn("📋","",function(){ B.copy(me.code,L("✅ Code copy ho gaya","✅ Code copied")); })); cc.appendChild(cd); }
    else if(rw.codes.mode==="top"){ cc.appendChild(mk("p","uqmt",L("Event khatam hone par Top list walon ko milega — upar aao!","Given to the top list when the event ends — climb up!"))); }
    else { cc.appendChild(mk("p","uqmt",rw.codes.left>0?L(rw.codes.left+" code bache — pehle aao, pehle pao","Only "+rw.codes.left+" left — first come, first served"):L("Saare code khatam 🙏","All codes are gone 🙏")));
      if(rw.codes.left>0){ var r3=mk("div","row"); r3.appendChild(btn("🎟 "+L("Code lo","Get code"),"gold",function(b){ if(prev){ pv(); return; } b.disabled=true;
        uapi("code",{}).then(function(r){ b.disabled=false; if(r&&r.status==="ok"&&r.code){ M.me&&(M.me.code=r.code); try{ B.notify("success"); }catch(e){} fx(function(){ UTFX.reward("chest",{label:r.code,cols:ev.look&&ev.look.c}); }); repaint(); }
          else toast(r&&r.status==="khatam"?L("Saare code khatam 🙏","All codes are gone 🙏"):(r&&r.status==="unverified"?L("🛡 Pehle verify karo","🛡 Verify first"):L("Dobara try karo","Try again"))); }); })); cc.appendChild(r3); } } }
  /* 🔗 link */
  if(rw.link&&rw.link.on){ var lc=card(); lc.appendChild(mk("h3",null,"🔗 "+(rw.link.label||L("Kholo","Open")))); var r4=mk("div","row"); r4.appendChild(btn((rw.link.label||L("Kholo","Open"))+" ›","gold",function(){ B.open(rw.link.url); })); lc.appendChild(r4); }
  /* 🏆 top */
  if(rw.top&&rw.top.length){ var tc=card(); tc.appendChild(mk("h3",null,"🏆 "+L("Top "+rw.top.length+" ko inaam","Prizes for the top "+rw.top.length)));
    tc.appendChild(mk("p","uqmt",L("Event kamai jitni zyada, rank utni upar. Inaam event khatam hone par wallet me.","More event earnings = higher rank. Prizes go to your wallet when the event ends.")));
    var rows=prev?[]:(M.top||[]), med=["🥇","🥈","🥉"];
    if(!rows.length) tc.appendChild(mk("p","uqmt",L("Abhi list khaali — pehle aap bano! 🚀","The list is empty — be the first! 🚀")));
    rows.forEach(function(r,i){ var it=mk("div","uqtp"+(r.me?" uqme":"")); it.appendChild(mk("span","uqrk",med[i]||String(i+1))); it.appendChild(mk("span","uqnm",r.n)); it.appendChild(mk("b",null,N(r.p))); if(rw.top[i]) it.appendChild(mk("span","pz","+"+N(rw.top[i]))); tc.appendChild(it); }); }
  /* 👥 dost */
  if(rw.ref>0){ var fc=card(); fc.appendChild(mk("h3",null,"👥 "+L("Dost ko "+gw(ev)+" bhejo","Send "+gw(ev)+" to friends")+" · +"+rw.ref+" pts"));
    fc.appendChild(mk("p","uqmt",L("Har naya dost jo aapke link se jude aur pakka ho — event kamai me +"+rw.ref+" pts","Every new friend who joins with your link and gets confirmed — +"+rw.ref+" pts in event earnings")+(me.refs?" · "+L("Ab tak: ","So far: ")+me.refs:"")));
    var r5=mk("div","row"); r5.appendChild(btn("📤 "+L("Dost ko bhejo","Send to friends"),"gold",function(){ if(prev){ pv(); return; } shareRef(ev); })); fc.appendChild(r5); }
  /* 📜 rules */
  var rc=card("rl"); rc.appendChild(mk("h3",null,"📜 "+L("Rules","Rules")));
  (ev.rules||[]).forEach(function(r){ if(r) rc.appendChild(mk("p",null,"• "+r)); });
  rc.appendChild(mk("p",null,"• "+L("Saari event kamai "+dstr(ev.end)+" ko event khatam hote hi wallet me judegi.","All event earnings go to your wallet when the event ends on "+dstr(ev.end)+".")));
  rc.appendChild(mk("p",null,"• "+L("Ek insaan, ek account. Naqli account = inaam nahi.","One person, one account. Fake accounts get nothing.")));
  bd.appendChild(mk("p","fine","© ASB Rewards · "+L("18+ · Points sirf loyalty inaam hain","18+ · Points are a loyalty reward only")));
}
function adBonus(b){ var ev=M.ev; if(!ev) return; b.disabled=true;
  uapi("adstart",{}).then(function(a){ if(!a||a.status!=="ok"){ b.disabled=false; toast(L("Abhi ad bonus band hai","Ad bonus is off right now")); return; }
    B.ad({title:L("📺 Ad bonus","📺 Ad bonus"),text:L("Poora ad dekho — +"+(ev.rw.adb||0)+" pts event kamai me","Watch the full ad — +"+(ev.rw.adb||0)+" pts to your event earnings")},function(ok){
      if(!ok){ b.disabled=false; return; } claim("adb",false,a.nonce).then(function(){ b.disabled=false; }); }); }).catch(function(){ b.disabled=false; toast(L("📶 Net check karo","📶 Check your internet")); }); }
function scratch(ev,onDone){
  var w=mk("div","scr"), face=mk("div","face"), im=new Image(); im.src="/brand/ev_gift.webp?v=1"; im.alt=""; face.appendChild(im);
  var tb=mk("div"); tb.appendChild(mk("b",null,"+"+ev.rw.daily)); tb.appendChild(mk("small",null,L("points · event kamai me","points · to event earnings"))); face.appendChild(tb); w.appendChild(face);
  var cv=mk("canvas"); w.appendChild(cv); var ctx=null, drawing=false, moves=0, fin=false, W=0, H=0, dpr=Math.min(2,devicePixelRatio||1);
  function paintFoil(){ var r=w.getBoundingClientRect(); W=r.width; H=r.height; if(!W) return; cv.width=W*dpr; cv.height=H*dpr; ctx=cv.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0);
    var c=(ev.look&&ev.look.c)||["#ffd23f"], g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,"#d9d9e6"); g.addColorStop(.35,"#f7f7ff"); g.addColorStop(.5,"#b9b9cc"); g.addColorStop(.75,"#efeff8"); g.addColorStop(1,"#a9a9be");
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H); ctx.globalAlpha=.12; ctx.fillStyle=c[0]; for(var i=0;i<26;i++){ ctx.beginPath(); ctx.arc(Math.random()*W,Math.random()*H,6+Math.random()*16,0,6.3); ctx.fill(); } ctx.globalAlpha=1;
    ctx.fillStyle="#4b4b63"; ctx.font="900 17px system-ui,sans-serif"; ctx.textAlign="center"; ctx.fillText("👆 "+L("Ungli se ragdo","Scratch with your finger"),W/2,H/2+2);
    ctx.font="700 11px system-ui,sans-serif"; ctx.fillStyle="#6b6b85"; ctx.fillText(L("ya yahan 2 baar tap karo","or double-tap here"),W/2,H/2+22); }
  setTimeout(paintFoil,30);
  function pt(e){ var r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; }
  function erase(p){ if(!ctx) return; ctx.globalCompositeOperation="destination-out"; ctx.beginPath(); ctx.arc(p[0],p[1],22,0,6.3); ctx.fill(); ctx.globalCompositeOperation="source-over"; }
  function pct(){ if(!ctx) return 0; try{ var d=ctx.getImageData(0,0,cv.width,cv.height).data, n=0, t=0; for(var i=3;i<d.length;i+=4*40){ t++; if(d[i]<40) n++; } return n/t; }catch(e){ return 1; } }
  function finish(){ if(fin) return; fin=true; w.classList.add("uqdone"); onDone(function(ok){ if(!ok){ fin=false; w.classList.remove("uqdone"); paintFoil(); } }); }
  cv.addEventListener("pointerdown",function(e){ if(fin) return; drawing=true; try{ cv.setPointerCapture(e.pointerId); }catch(x){} erase(pt(e)); });
  cv.addEventListener("pointermove",function(e){ if(!drawing||fin) return; erase(pt(e)); if(++moves%10===0&&pct()>.42) finish(); });
  function up(){ if(!drawing) return; drawing=false; if(!fin&&pct()>.42) finish(); }
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  cv.addEventListener("dblclick",function(){ finish(); });
  return w;
}
function shareRef(ev){
  var d=B.data()||{}, me=d.me||{}, link=me.ref_link||B.mini();
  var text=(ev.emoji||"🎉")+" "+L("ASB Rewards par "+ev.title+" chal raha hai — roz free tohfa! Mere link se judo 👇","ASB Rewards has "+ev.title+" live — free gifts every day! Join with my link 👇");
  shareOut(text,link);
}
function shareEv(ev){ shareOut((ev.emoji||"🎉")+" "+ev.title+" — "+L("roz free tohfa 🎁","free gifts daily 🎁"),ev.link||location.origin+"/event/"+ev.id); }
function shareOut(text,link){
  if(B.inTG){ B.open("https://t.me/share/url?url="+encodeURIComponent(link)+"&text="+encodeURIComponent(text)); return; }
  if(navigator.share){ navigator.share({text:text,url:link}).catch(function(){}); return; }
  B.open("https://api.whatsapp.com/send?text="+encodeURIComponent(text+"\n"+link));
}

/* ---------------------------------------------------------------- 📰 posters */
/* v0 (Asad: "banner wali image nahi aa rahi / kam aa rahi"): poster ki tasveer pehle se mangwao — khulte hi turant dikhe */
function poSrc(p){ return /^\//.test(p.media)&&!/\/m\//.test(p.media)?p.media:rawMedia(p.media); }
var PRE={};
function poPreload(){ try{ var hid=ls("ut_po_hide")||{}, td=day(); poList().filter(function(p){ return !(hid.d===td&&(hid.ids||[]).indexOf(p.id)>=0); }).slice(0,4).forEach(function(p){ if(p.mtype==="video"||PRE[p.id]) return; var im=new Image(); im.decoding="async"; im.src=poSrc(p); PRE[p.id]=im; }); }catch(e){} }
function poList(){
  var ps=((M.pub&&M.pub.posters)||[]).slice(), ev=M.ev;
  if(ev) ps.unshift({id:"ev_"+ev.id,media:art(ev,"pos"),mtype:"photo",act:"event",title:ev.title,ev:1});
  return ps;
}
function posters(swShown,startAt,all){
  if(M.poNow) return; var list=poList(), hid=ls("ut_po_hide")||{}, td=day();
  if(!all){ list=list.filter(function(p){ if(p.ev&&swShown) return false; return !(hid.d===td&&(hid.ids||[]).indexOf(p.id)>=0); }); if(M.poDone) return; M.poDone=true; }
  if(!list.length) return;
  M.poNow=true;
  var w=mk("div","utpo"), tr=mk("div","uqtr"), dots=mk("div","uqdots"); w.appendChild(tr); w.appendChild(dots);
  var ft=mk("div","uqft"), lb=mk("label"), cb=document.createElement("input"); cb.type="checkbox"; lb.appendChild(cb); lb.appendChild(document.createTextNode(L("Aaj mat dikhao","Don't show today")));
  var cl=mk("button",null,L("Band karo","Close")); cl.type="button"; ft.appendChild(lb); ft.appendChild(cl); w.appendChild(ft);
  var seenV={};
  function close(){ if(!w.isConnected) return; if(cb.checked){ var all_=poList().map(function(p){ return p.id; }); ls("ut_po_hide",{d:td,ids:all_}); }
    w.classList.add("out"); [].forEach.call(w.querySelectorAll("video"),function(v){ try{ v.pause(); }catch(e){} }); setTimeout(function(){ rm(w); M.poNow=false; },240); }
  function stat(p,k){ if(p.ev||M.prev) return; var key="ut_ps_"+p.id+"_"+k; try{ if(localStorage.getItem(key)===td) return; localStorage.setItem(key,td); }catch(e){} uapi("pstat",{id:p.id,k:k}).catch(function(){}); }
  function act(p){ haptic("medium"); stat(p,"t"); close(); setTimeout(function(){ doAct(p); },260); }
  list.forEach(function(p,i){ var sl=mk("div","uqsl"), cd=mk("div","uqcd"); sl.appendChild(cd); sl.dataset.i=i;
    var md; if(p.mtype==="video"){ md=document.createElement("video"); md.muted=true; md.loop=true; md.setAttribute("playsinline",""); md.preload="metadata"; md.src=rawMedia(p.media); }
    else { md=new Image(); md.alt=p.title||""; md.decoding="async"; md.src=poSrc(p);
      (function(sl_){ md.addEventListener("error",function(){ rm(sl_); try{ rebuildDots(); }catch(e){} if(!tr.children.length) close(); }); })(sl); }
    cd.appendChild(md);
    var x=mk("button","uqx","✕"); x.type="button"; x.setAttribute("aria-label",L("Ye poster hatao","Remove this poster"));
    x.addEventListener("click",function(e){ e.stopPropagation(); haptic(); rm(sl); rebuildDots(); if(!tr.children.length) close(); });
    cd.appendChild(x);
    var tt=mk("div","uqtt"); tt.appendChild(mk("span","uqtl",p.title||"")); tt.appendChild(mk("span","uqgo2",p.act==="event"?L("Kholo ›","Open ›"):(p.act==="url"?L("Dekho ›","View ›"):L("Chalo ›","Go ›")))); cd.appendChild(tt);
    cd.addEventListener("click",function(){ act(p); }); tr.appendChild(sl); });
  function cur(){ var i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth)); return Math.max(0,Math.min(tr.children.length-1,i)); }
  function rebuildDots(){ dots.textContent=""; for(var i=0;i<tr.children.length;i++) dots.appendChild(mk("i",i===cur()?"on":"")); dots.hidden=tr.children.length<2; }
  function onIdx(){ var i=cur(); [].forEach.call(dots.children,function(d,j){ d.classList.toggle("on",j===i); });
    [].forEach.call(tr.children,function(sl,j){ var v=sl.querySelector("video"); if(v){ try{ if(j===i) v.play().catch(function(){}); else v.pause(); }catch(e){} } });
    var sl=tr.children[i]; if(sl){ var p=list[+sl.dataset.i]; if(p&&!seenV[p.id]){ seenV[p.id]=1; stat(p,"v"); } } }
  var sct=0; tr.addEventListener("scroll",function(){ clearTimeout(sct); sct=setTimeout(onIdx,90); },{passive:true});
  cl.addEventListener("click",function(){ haptic(); close(); });
  w.addEventListener("click",function(e){ if(e.target===w) close(); });
  document.body.appendChild(w); rebuildDots();
  if(startAt) setTimeout(function(){ tr.scrollLeft=startAt*tr.clientWidth; onIdx(); },30); else setTimeout(onIdx,60);
  var auto=setInterval(function(){ if(!w.isConnected){ clearInterval(auto); return; } if(document.hidden||tr.matches(":active")) return; var n=tr.children.length; if(n<2) return; var i=(cur()+1)%n; tr.scrollTo({left:i*tr.clientWidth,behavior:"smooth"}); },5200);
  tr.addEventListener("pointerdown",function(){ clearInterval(auto); },{once:true});
}
function doAct(p){
  switch(p.act){
    case "event": openEvent(); break;
    case "khadaan": try{ B.khOpen(); }catch(e){} break;
    case "games": try{ B.games(); }catch(e){} break;
    case "freerecharge": location.href="/freerecharge"; break;
    case "giveaway": case "tasks": case "refer": case "daily": B.go(p.act); break;
    case "wallet": B.go("me"); break;
    default: if(/^https:\/\//.test(p.url||"")) B.open(p.url);
  }
}
function bellStrip(host){
  var old=host.querySelector(".ut-bell"); if(old) rm(old);
  var list=poList(); if(!list.length) return;
  var c=mk("div","ut-bell"); c.appendChild(mk("h4",null,"📰 "+L("Posters","Posters")));
  var s=mk("div","uqst"); list.forEach(function(p,i){ var b=mk("button"); b.type="button"; var im=new Image(); im.alt=p.title||""; im.loading="lazy";
    im.src=p.mtype==="video"?"/brand/ev_gift.webp?v=1":(/^\//.test(p.media)&&!/\/m\//.test(p.media)?p.media:rawMedia(p.media)); b.appendChild(im); if(p.mtype==="video") b.appendChild(mk("b",null,"▶"));
    b.addEventListener("click",function(){ haptic(); posters(false,i,true); }); s.appendChild(b); });
  c.appendChild(s); var first=host.firstChild; host.insertBefore(c,first?first.nextSibling:null);
}

/* ---------------------------------------------------------------- deep link: ?go=utsav / startapp=ev */
function deepWant(){ try{ var sp=(B.tg&&B.tg.initDataUnsafe&&B.tg.initDataUnsafe.start_param)||""; return /[?&]go=utsav(&|$)/.test(location.search)||/^ev(_|$)/.test(sp); }catch(e){ return false; } }
function deep(){ if(M.deepDone||!deepWant()) return; var d=B.data(); if(!d||!d.me||!d.me.registered) return;
  if(document.querySelector("#boot:not(.hide)")){ setTimeout(deep,700); return; } M.deepDone=true;
  if(M.ev) setTimeout(function(){ openEvent(); },300); else if(M.pub&&M.pub.next) toast("⏰ "+M.pub.next.title+" — "+L("jaldi shuru hoga","starts soon"));
  else toast(L("Abhi koi event nahi — agla jaldi! 🎉","No event right now — next one soon! 🎉")); }

ASBG.utm={onData:onData,onTab:onTab,open:function(){ openEvent(); },preview:function(ev,me){ fx(function(){}); openEvent(ev,me); },
  previewSwagat:function(ev){ swagat(ev,null,true); },posters:function(){ posters(false,0,true); },state:function(){ return M; }};
try{ var d0=B.data(); if(d0) onData(d0); }catch(e){}
})();
