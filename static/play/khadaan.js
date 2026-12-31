/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ⛏ ASB Khadaan v106 — asli jaisi gufa (filmi render wali tasveerein), gudda khud khudai karta hai.
   Saara hisaab server par (khadaan.py). Ye file sirf dikhati hai: gufa + gudda + patthar + Patthar Todo + awaaz.
   Canvas 2D par chalti hai (koi 3D library nahi) — sasta phone bhi chala leta hai. */
(function(){
"use strict";
var A=window.ASBG; if(!A||!A.kh||(A.games&&A.games.khadaan)) return;
var K=A.kh, el=A.el, t=A.t;
function EN(){ return K.lang()==="en"; }
function L(hi,en){ return EN()?en:hi; }
function img(n){ return "/brand/"+n+".webp?v=1"; }
function fmt(n){ n=Math.max(0,Math.floor(+n||0)); return n.toLocaleString("en-IN"); }
function hm(s){ s=Math.max(0,Math.floor(s)); var h=Math.floor(s/3600), m=Math.floor(s%3600/60); return h? (h+L(" ghante "," h ")+m+L(" min"," min")) : (m+L(" min"," min")); }
function clk(s){ s=Math.max(0,Math.floor(s)); var h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+":":"")+(h&&m<10?"0":"")+m+":"+(x<10?"0":"")+x; }
function rv(){ return (window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches); }
function hap(k){ try{ A.haptic(k||"light"); }catch(e){} }
function toast(m){ try{ A.toast(m); }catch(e){} }
function btn(txt,cls,fn){ var b=el("button","khb "+(cls||""),txt); b.type="button"; b.addEventListener("click",function(e){ e.stopPropagation(); hap(); fn&&fn(b); }); return b; }

/* ------------------------------------------------------------ CSS */
var CSS=".khw{position:fixed;inset:0;z-index:76;background:#07040c;color:#fff;overflow:hidden;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none}"+
".khw.in{animation:khin .42s cubic-bezier(.2,.8,.2,1) both}@keyframes khin{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}"+
".khc{position:absolute;inset:0;width:100%;height:100%;display:block}"+
".khhud{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top) + 10px) 12px 0;pointer-events:none;z-index:3}"+
".khtop{display:flex;align-items:center;gap:8px;pointer-events:auto}"+
".khtop h2{flex:1;margin:0;font-size:1.12rem;font-weight:800;letter-spacing:.2px;text-shadow:0 2px 10px rgba(0,0,0,.6)}"+
".khib{width:44px;height:44px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(18,10,28,.62);color:#fff;font-size:1.15rem;display:grid;place-items:center;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}"+
".khst{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}"+
".khch{display:flex;align-items:center;gap:6px;padding:6px 11px 6px 7px;border-radius:99px;background:rgba(16,8,26,.7);border:1px solid rgba(255,214,90,.25);font-weight:800;font-size:.86rem;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:auto}"+
".khch img{width:22px;height:22px;object-fit:contain}.khch small{font-weight:600;opacity:.75;font-size:.72rem}"+
".khch.sona{border-color:rgba(255,200,60,.55);box-shadow:0 0 18px rgba(255,190,40,.18)}.khch.sona b{color:#ffd75e}"+
".khch.pop{animation:khpop .45s cubic-bezier(.3,1.6,.5,1)}@keyframes khpop{40%{transform:scale(1.14)}}"+
".khen{margin-top:9px;padding:9px 11px;border-radius:16px;background:rgba(16,8,26,.7);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:auto}"+
".khen .r{display:flex;justify-content:space-between;align-items:center;font-size:.8rem;font-weight:700;gap:8px}"+
".khen .bar{height:9px;border-radius:9px;background:rgba(255,255,255,.1);margin-top:7px;overflow:hidden}"+
".khen .bar i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#34d399,#facc15);transition:width .6s ease}"+
".khen.low .bar i{background:linear-gradient(90deg,#ef4444,#f97316)}.khen.zero{border-color:rgba(239,68,68,.5)}"+
".khrk{margin-top:8px;display:flex;align-items:center;gap:8px;font-size:.78rem;font-weight:700;color:#fde68a;text-shadow:0 1px 6px #000}"+
".khrk .hint{margin-left:auto;padding:5px 10px;border-radius:99px;background:rgba(255,210,63,.18);border:1px solid rgba(255,210,63,.35);animation:khnud 1.6s ease-in-out infinite;pointer-events:auto}"+
"@keyframes khnud{50%{transform:translateX(-6px)}}"+
".khdock{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:12px 12px calc(env(safe-area-inset-bottom) + 14px);background:linear-gradient(transparent,rgba(5,2,9,.88) 38%)}"+
".khmain{width:100%;min-height:56px;border:0;border-radius:18px;font-size:1.08rem;font-weight:900;color:#2a1400;background:linear-gradient(180deg,#ffe07a,#ffb21a);box-shadow:0 8px 24px rgba(255,170,30,.35),inset 0 -3px 0 rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center;gap:8px}"+
".khmain.stop{color:#fff;background:linear-gradient(180deg,#6d4bff,#4c2bd6);box-shadow:0 8px 24px rgba(108,75,255,.35),inset 0 -3px 0 rgba(0,0,0,.25)}"+
".khmain.feed{color:#fff;background:linear-gradient(180deg,#34d399,#059669);box-shadow:0 8px 24px rgba(16,185,129,.35),inset 0 -3px 0 rgba(0,0,0,.2)}"+
".khrow{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:10px}"+
".khrb{min-height:62px;border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(22,12,36,.78);color:#fff;font-size:.68rem;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;position:relative;padding:4px}"+
".khrb img{width:30px;height:30px;object-fit:contain;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}"+
".khrb .bd{position:absolute;top:-5px;right:-3px;min-width:19px;height:19px;padding:0 5px;border-radius:99px;background:#ef4444;font-size:.66rem;line-height:19px}"+
".khb{min-height:44px;border-radius:14px;border:0;font-weight:800;padding:0 14px;color:#2a1400;background:linear-gradient(180deg,#ffe07a,#ffb21a)}"+
".khb.g{color:#fff;background:linear-gradient(180deg,#34d399,#059669)}.khb.p{color:#fff;background:linear-gradient(180deg,#7c5cff,#5b3df0)}"+
".khb.o{color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18)}.khb:disabled{opacity:.45}"+
".khfly{position:absolute;inset:0;pointer-events:none;z-index:5}"+
".khfly img{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;transition:transform .7s cubic-bezier(.5,-0.3,.6,1),opacity .7s;will-change:transform}"+
".khfly .pl{position:absolute;font-weight:900;color:#ffe07a;text-shadow:0 2px 6px #000;font-size:1.05rem;animation:khup 1s ease-out forwards}"+
"@keyframes khup{to{transform:translateY(-46px);opacity:0}}"+
".khload{position:absolute;inset:0;display:grid;place-items:center;z-index:6;background:#07040c;transition:opacity .5s}"+
".khload .ki{width:132px;height:132px;margin:0 auto;border-radius:50%;background:url('"+img("kd_icon_dig")+"') 0 0/400% 100% no-repeat;box-shadow:0 0 0 3px #ffcf4a,0 0 40px rgba(255,190,60,.35);animation:khldk 1s steps(1) infinite}"+
"@keyframes khldk{0%{background-position:0 0}36%{background-position:33.333% 0}46%{background-position:66.667% 0}70%{background-position:100% 0}}"+
".khload img{width:120px;animation:khbob 1s ease-in-out infinite}.khload p{opacity:.8;font-weight:700;margin-top:10px;text-align:center}"+
"@keyframes khbob{50%{transform:translateY(-8px) rotate(-4deg)}}"+
".khsh h3{margin:0 0 4px}.khsh .mut{opacity:.75;font-size:.85rem}"+
".khfood{display:grid;gap:10px;margin-top:12px}"+
".khfd{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}"+
".khfd img{width:52px;height:52px;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.4))}.khfd div{flex:1;min-width:0}.khfd b{display:block}.khfd small{opacity:.75}"+
".khrule{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed rgba(255,255,255,.12);font-size:.9rem}"+
".khrule i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(239,68,68,.18);flex:none}.khrule.ok i{background:rgba(16,185,129,.25)}"+
".khrule small{margin-left:auto;opacity:.7;font-weight:700}"+
".khbig{display:flex;align-items:center;justify-content:center;gap:10px;margin:12px 0 6px;font-size:1.7rem;font-weight:900;color:#ffd75e}.khbig img{width:42px;height:42px}"+
".khbdg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}"+
".khbdg div{text-align:center;padding:8px 4px;border-radius:14px;background:rgba(255,255,255,.05)}.khbdg img{width:78px;height:78px;object-fit:contain}"+
".khbdg .lock img{filter:grayscale(1) brightness(.45)}.khbdg small{display:block;font-size:.72rem;opacity:.8;margin-top:4px}"+
".khtop10 li{display:flex;gap:10px;align-items:center;padding:9px 4px;border-bottom:1px solid rgba(255,255,255,.07)}.khtop10 li.me{color:#ffd75e;font-weight:800}"+
".khtop10 ol{list-style:none;margin:10px 0 0;padding:0}.khtop10 b{margin-left:auto}"+
".khg{position:absolute;inset:0;z-index:8;background:#0b0612}.khg canvas{position:absolute;inset:0;width:100%;height:100%}"+
".khg .ghud{position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 12px);display:flex;gap:8px;align-items:center;z-index:2;pointer-events:none}"+
".khg .tm{flex:1;height:10px;border-radius:10px;background:rgba(255,255,255,.12);overflow:hidden}.khg .tm i{display:block;height:100%;background:linear-gradient(90deg,#facc15,#ef4444)}"+
".khg .sc{font-weight:900;font-size:1.2rem;color:#ffd75e;min-width:70px;text-align:right;text-shadow:0 2px 8px #000}"+
".khg .end{position:absolute;inset:0;display:grid;place-items:center;z-index:3;background:rgba(5,2,9,.7);text-align:center;padding:20px}"+
".khg .end h2{font-size:1.6rem;margin:6px 0}.khg .end img{width:96px}"+
".khtip{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:4;padding:10px 16px;border-radius:16px;background:rgba(10,5,18,.8);border:1px solid rgba(255,210,63,.4);font-weight:800;text-align:center;pointer-events:none;animation:khtip 3.2s ease forwards}"+
"@keyframes khtip{0%{opacity:0;transform:translate(-50%,-40%)}10%,80%{opacity:1;transform:translate(-50%,-50%)}100%{opacity:0}}"+
"@media (prefers-reduced-motion:reduce){.khw.in,.khrk .hint,.khload img,.khch.pop{animation:none!important}}";

/* ------------------------------------------------------------ awaaz (WebAudio se — koi file nahi) + app ki sound pack */
var AU={ctx:null,mv:null,nb:null,amb:null,on:true};
try{ AU.on=localStorage.getItem("kh_snd")!=="0"; }catch(e){}
function sndOk(){ return AU.on&&K.snd(); }
function ac(){
  if(!AU.ctx){ try{ AU.ctx=new (window.AudioContext||window.webkitAudioContext)(); AU.mv=AU.ctx.createGain(); AU.mv.gain.value=0.85; AU.mv.connect(AU.ctx.destination);
    var n=AU.ctx.sampleRate, b=AU.ctx.createBuffer(1,n,n), d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=Math.random()*2-1; AU.nb=b; }catch(e){ AU.ctx=null; } }
  if(AU.ctx&&AU.ctx.state==="suspended"){ try{ AU.ctx.resume(); }catch(e){} }
  return AU.ctx;
}
function nz(t0,dur,type,freq,q,vol,dest){ var c=AU.ctx; var s=c.createBufferSource(); s.buffer=AU.nb; s.playbackRate.value=0.8+Math.random()*0.4;
  var f=c.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q||1; var g=c.createGain(); g.gain.setValueAtTime(0.0001,t0);
  g.gain.exponentialRampToValueAtTime(vol,t0+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); s.connect(f); f.connect(g); g.connect(dest||AU.mv); s.start(t0,Math.random()*0.5,dur+0.05); }
function tone(t0,f0,f1,dur,vol,type){ var c=AU.ctx; var o=c.createOscillator(); o.type=type||"sine"; o.frequency.setValueAtTime(f0,t0); if(f1) o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
  var g=c.createGain(); g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol,t0+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); o.connect(g); g.connect(AU.mv); o.start(t0); o.stop(t0+dur+0.05); }
var SFX={
  pick:function(near){ if(!sndOk()||!ac()) return; var c=AU.ctx, t0=c.currentTime, v=near?1:0.45;
    tone(t0,2350+Math.random()*300,1900,0.16,0.10*v,"triangle"); tone(t0,3400+Math.random()*200,3000,0.09,0.05*v,"sine");
    nz(t0,0.13,"lowpass",380,0.7,0.55*v); nz(t0+0.01,0.07,"bandpass",2600,2,0.16*v);
    for(var i=0;i<3;i++) nz(t0+0.06+i*0.05+Math.random()*0.03,0.04,"highpass",3500,1,0.05*v); },
  crack:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; nz(t0,0.22,"bandpass",900,0.8,0.5); nz(t0+0.02,0.12,"highpass",2500,1,0.18); tone(t0,180,60,0.18,0.25,"sine"); },
  coin:function(){ if(!sndOk()) return; try{ A.sfx("coin"); }catch(e){} },
  ui:function(n){ if(!sndOk()) return; try{ A.sfx(n||"tap"); }catch(e){} },
  step:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; nz(t0,0.06,"lowpass",240,0.6,0.12); },
  munch:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; for(var i=0;i<3;i++) nz(t0+i*0.09,0.05,"bandpass",1500+Math.random()*800,2,0.09); },
  snore:function(){ if(!sndOk()||!ac()) return; var c=AU.ctx, t0=c.currentTime; var s=c.createBufferSource(); s.buffer=AU.nb; var f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=320;
    var g=c.createGain(); g.gain.setValueAtTime(0.0001,t0); g.gain.linearRampToValueAtTime(0.08,t0+0.9); g.gain.linearRampToValueAtTime(0.0001,t0+1.8); s.connect(f); f.connect(g); g.connect(AU.mv); s.start(t0,0,1.9); },
  fire:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; for(var i=0;i<2;i++) nz(t0+Math.random()*0.2,0.02+Math.random()*0.03,"highpass",1800,0.8,0.05+Math.random()*0.05); },
  bomb:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; nz(t0,0.6,"lowpass",500,0.5,0.8); tone(t0,120,40,0.5,0.4,"sawtooth"); },
  drip:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; tone(t0,1400+Math.random()*500,500,0.12,0.05,"sine"); }
};
function ambStart(){ if(AU.amb||!sndOk()||!ac()) return; try{ var c=AU.ctx, s=c.createBufferSource(); s.buffer=AU.nb; s.loop=true; var f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=260;
  var g=c.createGain(); g.gain.value=0.055; var lfo=c.createOscillator(), lg=c.createGain(); lfo.frequency.value=0.07; lg.gain.value=110; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
  s.connect(f); f.connect(g); g.connect(AU.mv); s.start(); AU.amb={s:s,g:g,l:lfo}; }catch(e){} }
function ambStop(){ if(!AU.amb) return; try{ AU.amb.s.stop(); AU.amb.l.stop(); }catch(e){} AU.amb=null; }

/* ------------------------------------------------------------ chhota random (server ke khadaan.py jaisa hi) */
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; }; }
function sched(seed,dur){ var r=mulberry32(seed), out=[], tm=600; while(tm<dur*1000-1000){ var k=r(); var kind=k<0.15?2:(k<0.30?1:0); out.push({t:tm,kind:kind,x:r(),y:r()}); tm+=420+Math.floor(r()*380); } return out; }

/* ------------------------------------------------------------ haal (state) */
var W=null, ST=null, T0=0, SC=null, Q=[], QT=null, busy=false, POLL=null, LASTREF=0;
function srvNow(){ return ST? ST.now+(Date.now()-T0)/1000 : Date.now()/1000; }
function enLeft(){ if(!ST) return 0; return Math.max(0, ST.en-(ST.working?(Date.now()-T0)/1000:0)); }
function api(p,b){ return K.api(p,b||{}); }

function refresh(quiet){
  LASTREF=Date.now();
  return api("/api/kh/state").then(function(r){
    if(!r||r.status!=="ok"){ if(!quiet) failMsg(r); return r; }
    apply(r); return r;
  }).catch(function(){ if(!quiet) toast("📶 "+L("Net check karo","Check your internet")); });
}
function failMsg(r){ var s=r&&r.status;
  if(s==="off") toast("⛏ "+L("Khadaan abhi band hai — thodi der baad aana","Khadaan is paused right now"));
  else if(s==="unverified") toast("🛡 "+L("Pehle Verify karo","Please verify first"));
  else if(s==="banned") toast("🚫 "+L("Account restricted hai","Account restricted"));
  else if(s==="unregistered") toast(L("Mini App dobara kholo","Reopen the Mini App"));
  else if(s) toast(L("Kuch gadbad hui","Something went wrong")+" ("+s+")");
}
function apply(st){
  var prev=ST; ST=st; T0=Date.now();
  if(!W) return;
  hud();
  if(SC) SC.sync(st, prev);
}

/* ------------------------------------------------------------ page */
function open(){
  if(W&&W.isConnected) return;
  ac(); hap("medium");
  if(!document.getElementById("khcss")){ var s=document.createElement("style"); s.id="khcss"; s.textContent=CSS; document.head.appendChild(s); }
  var w=K.screen?K.screen("khw in"):(function(){ var x=el("div","khw in"); document.body.appendChild(x); x._close=function(){ x.remove(); }; return x; })();
  if(!w.classList.contains("khw")) w.className+=" khw in";
  W=w; w._onClose=function(){ stop(); };
  var cv=document.createElement("canvas"); cv.className="khc"; w.appendChild(cv);
  var hud_=el("div","khhud"); w.appendChild(hud_);
  var top=el("div","khtop"); hud_.appendChild(top);
  var bk=el("button","khib","‹"); bk.type="button"; bk.setAttribute("aria-label","Back"); bk.addEventListener("click",function(){ hap(); w._close(); }); top.appendChild(bk);
  top.appendChild(el("h2",null,"⛏ "+L("Khadaan","Khadaan")));
  var sb=el("button","khib",AU.on?"🔊":"🔇"); sb.type="button"; sb.setAttribute("aria-label","Sound"); sb.addEventListener("click",function(){ AU.on=!AU.on; try{ localStorage.setItem("kh_snd",AU.on?"1":"0"); }catch(e){} sb.textContent=AU.on?"🔊":"🔇"; if(AU.on){ ac(); ambStart(); } else ambStop(); }); top.appendChild(sb);
  var hb=el("button","khib","?"); hb.type="button"; hb.setAttribute("aria-label","Help"); hb.addEventListener("click",helpSheet); top.appendChild(hb);
  var stt=el("div","khst"); hud_.appendChild(stt); w._stt=stt;
  var en=el("div","khen"); hud_.appendChild(en); w._en=en;
  var rk=el("div","khrk"); hud_.appendChild(rk); w._rk=rk;
  var dock=el("div","khdock"); w.appendChild(dock); w._dock=dock;
  var fly=el("div","khfly"); w.appendChild(fly); w._fly=fly;
  var ld=el("div","khload"); var li=el("div","ki"); var lw=el("div"); lw.appendChild(li); lw.appendChild(el("p",null,L("Gufa khul rahi hai…","Opening the mine…"))); ld.appendChild(lw); w.appendChild(ld); w._ld=ld;
  refresh().then(function(r){
    if(!r||r.status!=="ok"){ setTimeout(function(){ if(W) W._close(); },1600); return; }
    loadStage().then(function(I){
      if(!W) return;
      if(!I){ toast("📶 "+L("Tasveerein nahi khuli — net check karke dobara kholo","Couldn't load the pictures — check your internet")); setTimeout(function(){ if(W) W._close(); },1500); return; }
      try{ SC=makeStage(cv,I); }catch(e){ try{ console.error(e); }catch(_){} }
      apply(ST); ld.style.opacity="0"; setTimeout(function(){ ld.remove(); },500);
      ambStart();
      if(!ST.on&&!(ST.rocks||[]).length) tip(L("👇 'Khudai shuru' dabao — gudda kaam par jayega","👇 Tap 'Start digging' — he'll get to work"));
      else if((ST.rocks||[]).length) tip(L("👈 Ungli se gufa ko peeche khiskao — patthar par tap karo","👈 Drag back along the tunnel and tap the rocks"));
    });
  });
  POLL=setInterval(function(){ if(!W) return; if(document.hidden) return; if(Date.now()-LASTREF>60000) refresh(true); hudTick(); },1000);
  document.addEventListener("visibilitychange",onVis);
}
function onVis(){ if(!W) return; if(document.hidden){ ambStop(); } else { ambStart(); refresh(true); } }
function stop(){
  flush(); clearInterval(POLL); POLL=null; document.removeEventListener("visibilitychange",onVis); ambStop();
  if(SC){ try{ SC.dispose(); }catch(e){} SC=null; }
  W=null; try{ K.load(); }catch(e){}
}
function tip(txt){ if(!W) return; var x=el("div","khtip",txt); W.appendChild(x); setTimeout(function(){ x.remove(); },3300); }

/* ------------------------------------------------------------ HUD */
function chip(cls,ic,b,sm){ var c=el("div","khch "+(cls||"")); if(ic){ var i=new Image(); i.src=img(ic); i.alt=""; c.appendChild(i); } c.appendChild(el("b",null,b)); if(sm) c.appendChild(el("small",null,sm)); return c; }
function hud(){
  if(!W||!ST) return;
  var s=ST, stt=W._stt; stt.textContent="";
  var sc=chip("sona","kd_coin",fmt(s.sona),L("Sona","Gold")); sc.addEventListener("click",walletSheet); stt.appendChild(sc); W._sonaChip=sc;
  stt.appendChild(chip("","kd_pk_"+s.pick.k,fmt(s.depth)+" m",t(s.zone.t)));
  var sp=chip("",null,"⚡ "+s.speed+"x",L("tez","speed")); sp.addEventListener("click",friendTip); stt.appendChild(sp);
  hudTick(); dock();
}
function hudTick(){
  if(!W||!ST) return;
  var s=ST, en=enLeft(), e=W._en; e.textContent="";
  var r=el("div","r"), pct=Math.min(100,en/s.en_cap*100);
  if(s.working) r.appendChild(el("span",null,"⛏ "+L("Gudda kaam par hai","Digging")+" · 🍽 "+hm(en)+" "+L("ka khana","of food left")));
  else if(s.on&&en<=0) r.appendChild(el("span",null,"😴 "+L("Gudda bhookha hai — khana khilao","He's hungry — feed him")));
  else r.appendChild(el("span",null,"🏕 "+L("Aaram kar raha hai","Resting at camp")+(en>0?" · 🍽 "+hm(en):"")));
  var fb=el("button","khb g","🍽 "+L("Khana","Food")); fb.type="button"; fb.style.cssText="min-height:34px;padding:0 10px;font-size:.78rem"; fb.addEventListener("click",function(e){ e.stopPropagation(); hap(); foodSheet(); }); r.appendChild(fb);
  e.appendChild(r); var bar=el("div","bar"), bi=el("i"); bi.style.width=pct+"%"; bar.appendChild(bi); e.appendChild(bar);
  e.className="khen"+(en<=0&&s.on?" zero":"")+(en>0&&en<3600?" low":"");
  var rk=W._rk; rk.textContent=""; var rs=s.rocks||[], now=srvNow(), alive=rs.filter(function(x){ return x[1]+s.life_s>now; });
  if(alive.length){ var old=Math.min.apply(null,alive.map(function(x){ return x[1]; }))+s.life_s-now;
    rk.appendChild(el("span",null,"🪨 "+alive.length+" "+L("patthar","rocks")+" · ⏳ "+hm(old)+" "+L("me gayab","left")));
    var h=el("span","hint","👈 "+L("peeche dekho","look back")); h.addEventListener("click",function(){ if(SC) SC.panTo(SC.oldestX()); }); rk.appendChild(h);
  } else rk.appendChild(el("span",null,s.working?("🪨 "+L("Patthar gir rahe hain… thodi der me collect karna","Rocks are falling… collect them soon")):"🪨 "+L("Abhi koi patthar nahi","No rocks yet")));
}
function dock(){
  var d=W._dock; d.textContent=""; var s=ST, en=enLeft();
  var m;
  if(s.on&&en<=0){ m=el("button","khmain feed","🍽 "+L("Khana khilao","Feed him")); m.addEventListener("click",function(){ hap("medium"); foodSheet(); }); }
  else if(s.on){ m=el("button","khmain stop","⏸ "+L("Aaram karne bhejo","Send to rest")); m.addEventListener("click",function(){ toggle(false); }); }
  else { m=el("button","khmain","▶ "+L("Khudai shuru karo","Start digging")); m.addEventListener("click",function(){ toggle(true); }); }
  m.type="button"; d.appendChild(m);
  var row=el("div","khrow"); d.appendChild(row);
  function rb(ic,txt,fn,badge){ var b=el("button","khrb"); b.type="button"; var i=new Image(); i.src=img(ic); i.alt=""; b.appendChild(i); b.appendChild(el("span",null,txt)); if(badge) b.appendChild(el("span","bd",String(badge))); b.addEventListener("click",function(){ hap(); fn(); }); row.appendChild(b); }
  var fd=s.food||{}, nfood=(fd.free?1:0)+(fd.task||0)+(fd.friend||0);
  rb("kd_banana",L("Khana","Food"),foodSheet,nfood||null);
  rb("kd_bomb",L("Patthar Todo","Rock Smash"),gameAsk,s.chances||null);
  rb("kd_coin",L("Wallet","Wallet"),walletSheet,s.move&&s.move.ok?"✓":null);
  rb("kd_b_gold",L("Top 10","Top 10"),topSheet);
  rb("kd_b_flame",L("Badge","Badges"),badgeSheet,s.streak>1?s.streak:null);
}
function friendTip(){ var s=ST; if(!s) return; toast("⚡ "+s.speed+"x · "+L("Is mahine ke active dost: ","Active friends this month: ")+s.friends.active+" (+"+s.friends.pct+"% "+L("har dost","each")+") · ⛏ "+t(s.pick.t)+" +"+s.pick.pct+"%"); }

/* ------------------------------------------------------------ actions */
function toggle(on){
  if(busy) return; busy=true; hap("medium");
  api("/api/kh/start",{on:on}).then(function(r){ busy=false;
    if(!r||r.status!=="ok"){ failMsg(r); return; }
    apply(r); SFX.ui(on?"power":"pop");
    if(on&&r.hungry){ tip("😴 "+L("Gudda bhookha hai — pehle khana khilao","He's hungry — feed him first")); setTimeout(foodSheet,700); }
    else if(on) tip("⛏ "+L("Kaam shuru! Peeche patthar girte rahenge","Digging! Rocks will pile up behind him"));
  }).catch(function(){ busy=false; toast("📶 "+L("Net check karo","Check your internet")); });
}
function feed(kind,nonce,after){
  api("/api/kh/feed",{kind:kind,nonce:nonce||""}).then(function(r){
    if(r&&r.status==="ok"){ apply(r); SFX.munch(); SFX.ui("success"); try{ A.notify("success"); }catch(e){}
      toast("🍽 +"+r.add_h+" "+L("ghante ka khana!","hours of food!")); if(SC) SC.eat(); if(after) after(true); return; }
    var s=r&&r.status, msg={full:L("Pet bhara hai (24 ghante tak)","He's full (max 24 h)"),used:L("Aaj ka free khana ho gaya","Today's free food is used"),
      no_task:L("Pehle ek naya task poora karo","Finish a new task first"),no_friend:L("Is mahine ka naya dost bulao","Invite a new friend this month"),
      limit:L("Aaj ke ad pure — kal phir","Today's ads are done"),early:L("Ad poora dekho","Watch the full ad"),expired:L("Ad ka time nikal gaya — phir try karo","Ad expired — try again")}[s];
    toast(msg||(L("Kuch gadbad hui","Something went wrong")+(s?" ("+s+")":""))); if(after) after(false);
  }).catch(function(){ toast("📶 "+L("Net check karo","Check your internet")); });
}
function feedAd(close){
  api("/api/kh/ad").then(function(r){
    if(!r||r.status!=="ok"||!r.nonce){ var s=r&&r.status; toast(s==="limit"?L("Aaj ke ad pure — kal phir","Today's ads are done"):s==="wait"?("⏳ "+(r.wait||10)+L(" sec ruko"," sec")):s==="full"?L("Pet bhara hai","He's full"):(L("Abhi ad nahi","No ad now")+(s?" ("+s+")":""))); return; }
    K.ad({title:L("🍌 Kela lao","🍌 Get a banana"),body:L("Ek sponsored ad chalega. Poora dekhne par gudde ko 2 ghante ka khana milega. Marzi aapki — Cancel bhi kar sakte ho.","A sponsored ad will play. Watch it fully to give 2 hours of food. It's your choice."),btn:L("Chalao ▶","Play ▶")},function(ok){
      if(!ok) return; feed("ad",r.nonce,function(){ if(close) close(); });
    });
  }).catch(function(){ toast("📶 "+L("Net check karo","Check your internet")); });
}
function sheetWrap(fn){ return A.sheet(function(sh,close){ sh.classList.add("khsh"); fn(sh,close); }); }
function foodSheet(){
  var s=ST; if(!s) return; var f=s.food;
  sheetWrap(function(sh,close){
    sh.appendChild(el("h3",null,"🍽 "+L("Gudde ka khana","Food for your miner")));
    sh.appendChild(el("p","mut",L("Jitna khana, utni der khudai (max 24 ghante). Khana khatam = gudda so jaata hai.","More food = longer digging (max 24 h). No food = he sleeps.")));
    var g=el("div","khfood"); sh.appendChild(g);
    function row(ic,title,sub,b){ var r=el("div","khfd"); var i=new Image(); i.src=img(ic); i.alt=""; r.appendChild(i); var d=el("div"); d.appendChild(el("b",null,title)); d.appendChild(el("small",null,sub)); r.appendChild(d); r.appendChild(b); g.appendChild(r); }
    row("kd_milk",L("Aaj ka free khana","Today's free meal"),"+"+f.free_h+" "+L("ghante · roz 1 baar","h · once a day"),
      f.free?btn(L("Lo","Take"),"g",function(){ feed("free",null,close); }):btn(L("Kal","Tomorrow"),"o",function(){}));
    row("kd_banana","🍌 "+L("Ad dekho","Watch an ad"),"+"+f.ad_h+" "+L("ghante · aaj ","h · ")+f.ads_left+L(" bache"," left"),
      btn(f.ads_left>0?L("Dekho","Watch"):L("Kal","Tomorrow"),f.ads_left>0?"":"o",function(){ if(f.ads_left>0) feedAd(close); }));
    row("kd_lunch","🍱 "+L("Task poora karo","Finish a task"),"+"+f.task_h+" "+L("ghante · har naya task","h · per new task"),
      f.task>0?btn(L("Khilao","Feed")+" ("+f.task+")","g",function(){ feed("task",null,close); }):btn(L("Task karo","Do a task"),"p",function(){ close(); if(W) W._close(); setTimeout(function(){ K.go("tasks"); },250); }));
    row("kd_biryani","🍛 "+L("Dost bulao","Invite a friend"),"+"+f.friend_h+" "+L("ghante + "," h + ")+s.friends.pct+"% "+L("tez (is mahine)","faster (this month)"),
      f.friend>0?btn(L("Khilao","Feed")+" ("+f.friend+")","g",function(){ feed("friend",null,close); }):btn(L("Bulao","Invite"),"p",function(){ K.share(); }));
    var cb=btn(L("Band karo","Close"),"o",close); cb.style.cssText="width:100%;margin-top:12px"; sh.appendChild(cb);
  });
}
function walletSheet(){
  var s=ST; if(!s) return; var m=s.move;
  sheetWrap(function(sh,close){
    sh.appendChild(el("h3",null,"🪙 "+L("Sona → Wallet","Gold → Wallet")));
    var big=el("div","khbig"); var ci=new Image(); ci.src=img("kd_coin"); ci.alt=""; big.appendChild(ci); big.appendChild(el("span",null,fmt(s.sona))); sh.appendChild(big);
    sh.appendChild(el("p","mut",s.rate+" "+L("Sona = 1 point · abhi badloge to ","Gold = 1 point · now you'd get ")+fmt(s.pts_preview)+" pts (100 pts = ₹1)"));
    m.rules.forEach(function(r){ var x=el("div","khrule"+(r.ok?" ok":"")); x.appendChild(el("i",null,r.ok?"✓":"✕")); x.appendChild(el("span",null,ruleTxt(r)));
      if(r.need) x.appendChild(el("small",null,fmt(r.have)+"/"+fmt(r.need))); sh.appendChild(x); });
    var b=btn(m.ok?("🪙 "+L("Wallet me badlo","Move to wallet")+" · "+fmt(s.pts_preview)+" pts"):L("Pehle upar ke kaam poore karo","Complete the steps above"),m.ok?"":"o",function(x){
      if(!m.ok) return; x.disabled=true;
      api("/api/kh/move").then(function(r){ x.disabled=false;
        if(r&&r.status==="ok"){ SFX.ui("levelup"); try{ A.confetti(); A.notify("success"); }catch(e){} toast("🎉 +"+fmt(r.moved_pts)+" pts "+L("wallet me!","in your wallet!")); apply(r); close(); }
        else if(r&&r.status==="rules") toast(L("Kuch kaam baaki hai","Some steps are left"));
        else if(r&&r.status==="today") toast(L("Aaj badal chuke — kal phir","Already moved today"));
        else failMsg(r);
      }).catch(function(){ x.disabled=false; toast("📶 "+L("Net check karo","Check your internet")); });
    });
    b.style.cssText="width:100%;margin-top:14px"; sh.appendChild(b);
    sh.appendChild(el("p","mut",L("Wallet ke baad redeem ke normal rules lagte hain. Points sirf loyalty inaam hain.","Normal redeem rules apply after the wallet. Points are a loyalty reward only.")));
  });
}
function ruleTxt(r){ return {verify:L("Account verified","Account verified"),daily:L("Is hafte ","This week ")+r.need+L(" din Daily Bonus"," days of Daily Bonus"),
  ads:L("Is hafte Khadaan me ","This week ")+r.need+L(" ad"," ads in Khadaan"),min:L("Kam se kam ","At least ")+fmt(r.need)+L(" Sona"," Gold"),today:L("Din me 1 baar","Once a day")}[r.k]||r.t; }
function badgeSheet(){
  var s=ST; if(!s) return;
  sheetWrap(function(sh,close){
    sh.appendChild(el("h3",null,"🏅 "+L("Khadaan ke badge","Mine badges")));
    sh.appendChild(el("p","mut","🔥 "+L("Streak: ","Streak: ")+s.streak+L(" din · sabse lambi "," days · best ")+s.best));
    var g=el("div","khbdg"); sh.appendChild(g);
    var names={bronze:L("1,000 m gehrai","1,000 m deep"),silver:L("3,000 m gehrai","3,000 m deep"),gold:L("10,000 Sona jama","10,000 Gold collected"),
      diamond:L("30,000 m gehrai","30,000 m deep"),flame:L("7 din lagatar","7-day streak"),team:L("Is mahine 3 dost","3 friends this month")};
    s.badges.forEach(function(b){ var d=el("div",b.ok?"":"lock"); var i=new Image(); i.src=img("kd_b_"+b.k); i.alt=""; d.appendChild(i); d.appendChild(el("small",null,(b.ok?"✅ ":"🔒 ")+(names[b.k]||b.t))); g.appendChild(d); });
    var pk=el("div","khfd"); pk.style.marginTop="12px"; var pi=new Image(); pi.src=img("kd_pk_"+s.pick.k); pi.alt=""; pk.appendChild(pi); var pd=el("div");
    pd.appendChild(el("b",null,"⛏ "+t(s.pick.t)+" "+L("ki kulhadi","pickaxe")+" · +"+s.pick.pct+"%"));
    pd.appendChild(el("small",null,s.next_pick?(L("Agli: ","Next: ")+t(s.next_pick.t)+" @ "+fmt(s.next_pick.at)+" m (+"+s.next_pick.pct+"%)"):L("Sabse acchi kulhadi!","Best pickaxe!"))); pk.appendChild(pd); sh.appendChild(pk);
    var cb=btn(L("Band karo","Close"),"o",close); cb.style.cssText="width:100%;margin-top:12px"; sh.appendChild(cb);
  });
}
function topSheet(){
  sheetWrap(function(sh,close){
    sh.classList.add("khtop10"); sh.appendChild(el("h3",null,"🏆 "+L("Is hafte ke Top 10 khudai wale","This week's top 10 miners")));
    var box=el("div","mut",L("Aa raha hai…","Loading…")); sh.appendChild(box);
    api("/api/kh/top").then(function(r){ box.textContent=""; if(!r||r.status!=="ok"){ box.textContent=L("Abhi list nahi khuli","Couldn't load the list"); return; }
      if(!r.rows.length){ box.textContent=L("Is hafte abhi koi nahi — pehle aap bano!","Nobody yet this week — be the first!"); return; }
      var ol=el("ol"); r.rows.forEach(function(x,i){ var li=el("li",x.me?"me":""); li.appendChild(el("span",null,["🥇","🥈","🥉"][i]||("#"+(i+1)))); li.appendChild(el("span",null,x.name)); li.appendChild(el("b",null,"🪙 "+fmt(x.sona))); ol.appendChild(li); }); box.appendChild(ol);
      box.appendChild(el("p","mut",L("Aapka is hafte: ","Your week: ")+fmt(r.me)+L(" Sona"," Gold")));
    }).catch(function(){ box.textContent=L("Net check karo","Check your internet"); });
    var cb=btn(L("Band karo","Close"),"o",close); cb.style.cssText="width:100%;margin-top:12px"; sh.appendChild(cb);
  });
}
function helpSheet(){
  var s=ST||{};
  sheetWrap(function(sh,close){
    sh.appendChild(el("h3",null,"⛏ "+L("Khadaan kaise chalti hai","How the mine works")));
    var ul=el("div"); sh.appendChild(ul);
    [L("▶ Start dabao — gudda khud khudai karta hai. Aapko kuch nahi karna.","▶ Tap Start — he digs by himself."),
     L("🪨 Khudai me peeche patthar girte hain. Har patthar = ","🪨 Rocks pile up behind him. Each rock = ")+(s.rock_sona||10)+L(" Sona (sone wala = "," Gold (golden one = ")+(s.gold_sona||30)+")",
     L("👈 Ungli se gufa ko peeche khiskao aur patthar par tap karo.","👈 Drag back along the tunnel and tap the rocks."),
     L("⏳ Patthar 8 ghante baad gayab ho jaate hain — time par aana!","⏳ Rocks vanish after 8 hours — come back in time!"),
     L("🍽 Khana = kaam ka time. Roz 8 ghante free, ad = 2 ghante, task = 4 ghante, dost = 8 ghante.","🍽 Food = digging time. 8 h free daily, ad = 2 h, task = 4 h, friend = 8 h."),
     L("⚡ Is mahine ke har active dost se +10% tez. 1 tarikh ko nayi ginti.","⚡ +10% speed per active friend this month. Resets on the 1st."),
     L("🪙 Sona → Wallet points (rate upar likha hai). Rules poore karo.","🪙 Gold → Wallet points (rate shown). Complete the steps."),
     L("💥 Patthar Todo: 30 sec ka game — 1 giveaway chance lagta hai.","💥 Rock Smash: 30-sec game — costs 1 giveaway chance.")
    ].forEach(function(x){ var p=el("p",null,x); p.style.cssText="margin:8px 0;line-height:1.45"; ul.appendChild(p); });
    sh.appendChild(el("p","mut",L("Points sirf loyalty inaam hain · 18+ · Telegram / Google iske sponsor nahi.","Points are a loyalty reward only · 18+ · Not sponsored by Telegram / Google.")));
    var cb=btn(L("Samajh gaya","Got it"),"",close); cb.style.cssText="width:100%;margin-top:10px"; sh.appendChild(cb);
  });
}

/* ------------------------------------------------------------ patthar tap → collect (batch, server ginta hai) */
function onRockTap(id,sx,sy,gold){
  if(Q.indexOf(id)>=0) return;
  Q.push(id); hap("light"); SFX.crack(); setTimeout(SFX.coin,90);
  var v=gold?(ST.gold_sona||30):(ST.rock_sona||10); ST.sona+=v; ST.rocks=(ST.rocks||[]).filter(function(x){ return x[0]!==id; });
  flyCoin(sx,sy,v); if(W&&W._sonaChip){ W._sonaChip.querySelector("b").textContent=fmt(ST.sona); W._sonaChip.classList.remove("pop"); void W._sonaChip.offsetWidth; W._sonaChip.classList.add("pop"); }
  clearTimeout(QT); QT=setTimeout(flush,1300); hudTick();
}
function flush(){
  if(!Q.length) return; var ids=Q.splice(0,60);
  api("/api/kh/collect",{ids:ids}).then(function(r){
    if(r&&r.status==="ok"){ ST.sona=r.sona; if(W&&W._sonaChip) W._sonaChip.querySelector("b").textContent=fmt(r.sona); var miss=ids.length-(r.ids||[]).length; if(miss>0) setTimeout(function(){ refresh(true); },1500); }
    else setTimeout(function(){ refresh(true); },800);
    if(Q.length) flush();
  }).catch(function(){ Q=ids.concat(Q); QT=setTimeout(flush,4000); });
}
function flyCoin(x,y,v){
  if(!W) return; var f=W._fly; var i=new Image(); i.src=img("kd_coin"); i.alt=""; i.style.left=x+"px"; i.style.top=y+"px"; f.appendChild(i);
  var pl=el("div","pl","+"+v); pl.style.left=(x-12)+"px"; pl.style.top=(y-30)+"px"; f.appendChild(pl); setTimeout(function(){ pl.remove(); },1000);
  var tg=W._sonaChip?W._sonaChip.getBoundingClientRect():{left:30,top:60,width:20,height:20};
  requestAnimationFrame(function(){ i.style.transform="translate("+(tg.left+14-x)+"px,"+(tg.top+tg.height/2-y)+"px) scale(.6)"; i.style.opacity="0.2"; });
  setTimeout(function(){ i.remove(); },760);
}

/* ------------------------------------------------------------ 🎬 Gufa — asli jaisi tasveer (2.5D): gudda, roshni, dhool, chingaari, patthar */
/* Duniya = gufa ki tasveer ke pixel (2880 x 960). Gudda: 4 frame ki khudai (kd_dig4). Sab canvas 2D par — har phone par chalta hai. */
var WW=2880, WH=960, VT=150, VB=935, KS=0.716;
var FR=[{x:0,y:46,w:405,h:525,fx:259.2,fy:525,lx:282,ly:89,la:0.12},{x:410,y:1,w:344,h:570,fx:175.5,fy:570,lx:302,ly:149,la:0.3},
        {x:759,y:168,w:434,h:407,fx:138.2,fy:403,lx:326,ly:72,la:0.72,tx:398,ty:398},{x:1198,y:108,w:361,h:463,fx:127,fy:463,lx:167,ly:27,la:0.08}];
var DIG={x:2440,y:780}, BED={x:296,y:745,w:250}, FIRE={x:482,y:628}, LAMPS=[[1020,319],[1700,319],[2443,335]], GOLDW={x:2745,y:440};
var HUE=[0,140,28,185,330];            // saathi guddon ki hoodie: laal, hara, narangi, firozi, gulabi
function loadImg(src){ return new Promise(function(res){ var i=new Image(); i.decoding="async"; var to=setTimeout(function(){ res(null); },20000);
  i.onload=function(){ clearTimeout(to); res(i); }; i.onerror=function(){ clearTimeout(to); res(null); }; i.src=src; }); }
function hsh(n,k){ var r=mulberry32((n*2654435761+(k||0)*97)>>>0); r(); return r(); }
function glowSprite(rgb){ var c=document.createElement("canvas"); c.width=c.height=128; var x=c.getContext("2d"), g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,"rgba("+rgb+",1)"); g.addColorStop(0.35,"rgba("+rgb+",0.45)"); g.addColorStop(1,"rgba("+rgb+",0)"); x.fillStyle=g; x.fillRect(0,0,128,128); return c; }
function recolor(src,hue){   /* sirf baingani hoodie ka rang badlo — chehra/topi wahi */
  var c=document.createElement("canvas"); c.width=src.width; c.height=src.height; var x=c.getContext("2d"); x.drawImage(src,0,0);
  try{ var d=x.getImageData(0,0,c.width,c.height), p=d.data;
    for(var i=0;i<p.length;i+=4){ if(p[i+3]<10) continue; var r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255, mx=Math.max(r,g,b), mn=Math.min(r,g,b), dl=mx-mn; if(dl<0.12||mx<0.12) continue;
      var h=mx===r?((g-b)/dl)%6:(mx===g?(b-r)/dl+2:(r-g)/dl+4); h*=60; if(h<0) h+=360; if(h<250||h>305) continue;
      var nh=(hue/60)%6, s=dl/mx, v=mx, cc=v*s, X=cc*(1-Math.abs(nh%2-1)), m=v-cc, rr,gg,bb, k=Math.floor(nh);
      if(k===0){rr=cc;gg=X;bb=0;}else if(k===1){rr=X;gg=cc;bb=0;}else if(k===2){rr=0;gg=cc;bb=X;}else if(k===3){rr=0;gg=X;bb=cc;}else if(k===4){rr=X;gg=0;bb=cc;}else{rr=cc;gg=0;bb=X;}
      p[i]=(rr+m)*255; p[i+1]=(gg+m)*255; p[i+2]=(bb+m)*255; }
    x.putImageData(d,0,0); }catch(e){}
  return c;
}
var IMG=null;
function loadStage(){
  if(IMG) return Promise.resolve(IMG);
  var names={cave:"kd_cave",dig:"kd_dig4",sleep:"kd_p_sleep",rock:"kd_rock",rockg:"kd_rockg",ban:"kd_banana"};
  var keys=Object.keys(names);
  return Promise.all(keys.map(function(k){ return loadImg(img(names[k])); })).then(function(a){
    var o={}; keys.forEach(function(k,i){ o[k]=a[i]; }); if(!o.cave||!o.dig) return null; IMG=o; return o; });
}
function warmTint(im,rgb,a){ if(!im) return im; var c=document.createElement("canvas"); c.width=im.naturalWidth||im.width; c.height=im.naturalHeight||im.height; var x=c.getContext("2d");
  x.drawImage(im,0,0); x.globalCompositeOperation="multiply"; x.globalAlpha=a; x.fillStyle="rgb("+rgb+")"; x.fillRect(0,0,c.width,c.height);
  x.globalCompositeOperation="destination-in"; x.globalAlpha=1; x.drawImage(im,0,0); return c; }
function makeStage(cv,I){
  I.rock=I.rock&&I.rock.tagName==="IMG"?warmTint(I.rock,"196,150,112",0.55):I.rock; I.rockg=I.rockg&&I.rockg.tagName==="IMG"?warmTint(I.rockg,"200,160,120",0.45):I.rockg;
  var ctx=cv.getContext("2d"), DPR=Math.min(window.devicePixelRatio||1,2), SW=1, SH=1, s=1, vw=1, dockH=170, topY=0;
  var G={warm:glowSprite("255,190,110"),fire:glowSprite("255,120,40"),gold:glowSprite("255,215,90"),white:glowSprite("255,246,220"),dust:glowSprite("196,174,150")};
  var vig=null, fg=null, helpersC=[];
  function size(){ var b=cv.getBoundingClientRect(); SW=Math.max(1,b.width); SH=Math.max(1,b.height); cv.width=Math.round(SW*DPR); cv.height=Math.round(SH*DPR);
    dockH=(W&&W._dock)?W._dock.getBoundingClientRect().height:170; var hb=(W&&W._en)?W._en.getBoundingClientRect().bottom+34:SH*0.25;
    topY=Math.min(hb,SH*0.34); var avail=SH-Math.min(dockH,SH*0.4)-topY; s=Math.max(avail/(VB-VT), SW/WW, 0.32); if(SW/s>1500) s=SW/1500; vw=SW/s;
    if(SH/s>WH+300) topY=Math.max(0,(SH-(VB-VT)*s-Math.min(dockH,SH*0.4)));
    vig=document.createElement("canvas"); vig.width=Math.round(SW/2); vig.height=Math.round(SH/2); var vx=vig.getContext("2d"), g=vx.createRadialGradient(vig.width/2,vig.height*0.55,Math.min(vig.width,vig.height)*0.25,vig.width/2,vig.height*0.55,Math.max(vig.width,vig.height)*0.75);
    g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(3,1,8,0.62)"); vx.fillStyle=g; vx.fillRect(0,0,vig.width,vig.height);
    camX=clampX(camX); }
  // aage ki andheri chattane (parallax = gehrai)
  fg=document.createElement("canvas"); fg.width=1600; fg.height=120; (function(){ var x=fg.getContext("2d"), r=mulberry32(77); x.fillStyle="#0b0604";
    for(var i=0;i<26;i++){ var cx=r()*1600, w=60+r()*140, h=40+r()*70; x.beginPath(); x.moveTo(cx-w/2,120); for(var j=0;j<=6;j++){ var a=Math.PI*j/6; x.lineTo(cx-Math.cos(a)*w/2*(0.8+r()*0.3),120-Math.sin(a)*h*(0.7+r()*0.4)); } x.closePath(); x.fill(); } })();
  var camX=(ST&&ST.working)?DIG.x+30:BED.x+120, camV=0, camT=null, follow=false, shake=0, down=null, alive=true, raf=0, last=0, slowN=0;
  function clampX(x){ return Math.max(vw/2,Math.min(WW-vw/2,x)); }
  function wx2s(x){ return (x-camX)*s+SW/2; } function wy2s(y){ return topY+(y-VT)*s; }
  size(); var ro=null; try{ ro=new ResizeObserver(function(){ size(); }); ro.observe(cv); }catch(e){ window.addEventListener("resize",size); }
  // ---- gudda ki haalat
  var kx=(ST&&ST.working)?DIG.x:BED.x+90, kmode="idle", sleepA=(ST&&ST.working)?0:1, swingT=0, hits=0, eatT=0, lastW=null;
  // ---- patthar
  var rocks={}, seen=null, KR=4;
  function rockPos(r){ var id=r[0], d=(ST.depth||0)-(r[2]/10), x=DIG.x-200-d*KR+(hsh(id,1)-0.5)*70; if(x<90) x=90+hsh(id,2)*120;
    var y=772+hsh(id,3)*150, sc=0.72+(y-772)/150*0.5; return {x:x,y:y,sc:sc,rot:(hsh(id,4)-0.5)*0.5,fl:hsh(id,5)<0.5}; }
  function sync(st){
    if(!seen){ var mind=st.depth||0; (st.rocks||[]).forEach(function(r){ if(r[2]/10<mind) mind=r[2]/10; });
      var span=Math.max((st.depth||0)-mind, 160*Math.max(0.5,st.speed||1)); KR=Math.max(1.2,Math.min(9,2050/span)); }
    var have={}, first=!seen; seen=seen||{};
    (st.rocks||[]).forEach(function(r){ var id=r[0]; have[id]=1; if(rocks[id]||Q.indexOf(id)>=0) return; var p=rockPos(r); p.id=id; p.gold=!!r[3]; p.born=r[1];
      if(!first&&!seen[id]&&!rv()){ p.fly=0; p.fx=DIG.x+FR[2].tx*KS-FR[2].fx*KS; p.fy=DIG.y-(FR[2].fy-FR[2].ty)*KS-30; p.delay=Math.random()*0.8; } rocks[id]=p; seen[id]=1; });
    for(var k in rocks){ if(!have[k]) delete rocks[k]; }
    while(helpersC.length<Math.min(5,st.helpers||0)) helpersC.push(recolor(I.dig,HUE[helpersC.length]));
  }
  function oldestX(){ var m=null; for(var k in rocks){ if(m===null||rocks[k].x<m) m=rocks[k].x; } return m===null?kx:m+vw*0.3; }
  // ---- kan (particles)
  var P=[], MAXP=260;
  function add(o){ if(P.length<MAXP) P.push(o); }
  function sparks(x,y,n,col){ for(var i=0;i<n;i++){ var a=-Math.PI*0.95+Math.random()*Math.PI*0.9; var v=260+Math.random()*520; add({k:"sp",x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0.25+Math.random()*0.3,L:0.55,c:col||"255,210,120"}); } }
  function chips(x,y,n,gold){ for(var i=0;i<n;i++){ var a=-Math.PI*0.9+Math.random()*Math.PI*0.8; var v=160+Math.random()*360; add({k:"ch",x:x,y:y,vx:Math.cos(a)*v-60,vy:Math.sin(a)*v,l:1.1+Math.random()*0.6,L:1.6,r:3+Math.random()*7,rot:Math.random()*6,vr:(Math.random()-0.5)*14,c:gold&&i%2?"#f5c542":(i%3?"#6b5646":"#8b7563"),floor:770+Math.random()*150}); } }
  function puff(x,y,n,sz){ for(var i=0;i<n;i++) add({k:"pf",x:x+(Math.random()-0.5)*40,y:y-Math.random()*10,vx:(Math.random()-0.5)*80,vy:-20-Math.random()*40,l:0.9+Math.random()*0.6,L:1.5,r:(sz||26)*(0.6+Math.random()*0.8)}); }
  function zzz(x,y){ add({k:"zz",x:x,y:y,vx:18,vy:-38,l:2.4,L:2.4,t:Math.random()<0.4?"Z":"z"}); }
  var motes=[]; (function(){ var r=mulberry32(9); for(var i=0;i<90;i++) motes.push({x:r()*WW,y:200+r()*640,p:r()*6,s:0.4+r()*1.2}); })();
  // ---- ungli: khiskao + tap
  function pdown(e){ down={x:e.clientX,y:e.clientY,t:Date.now(),last:e.clientX,lt:Date.now(),moved:0}; camT=null; camV=0; follow=false; try{ cv.setPointerCapture(e.pointerId); }catch(_){} }
  function pmove(e){ if(!down) return; var dx=e.clientX-down.last; down.moved=Math.max(down.moved,Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y));
    camX=clampX(camX-dx/s); var dt=Math.max(1,Date.now()-down.lt); camV=-dx/s/dt*16; down.last=e.clientX; down.lt=Date.now(); }
  function pup(e){ if(!down) return; var d=down; down=null; if(d.moved<12&&Date.now()-d.t<600) tap(e.clientX,e.clientY); }
  cv.addEventListener("pointerdown",pdown); cv.addEventListener("pointermove",pmove); cv.addEventListener("pointerup",pup); cv.addEventListener("pointercancel",function(){ down=null; });
  function tap(cx,cy){ var b=cv.getBoundingClientRect(), x=(cx-b.left-SW/2)/s+camX, y=(cy-b.top-topY)/s+VT, best=null, bd=1e9;
    for(var k in rocks){ var r=rocks[k]; if(r.fly!=null) continue; var rr=40*r.sc, dd=Math.hypot(x-r.x,(y-(r.y-rr*0.6))*1.1); if(dd<rr*1.35+14/s&&(dd<bd||(best&&r.y>best.y&&dd<rr))){ bd=dd; best=r; } }
    if(!best) return; var id=best.id, gold=best.gold; delete rocks[id];
    chips(best.x,best.y-30*best.sc,12,gold); puff(best.x,best.y,4,22); if(gold) sparks(best.x,best.y-30,14,"255,220,90");
    onRockTap(id,cx,cy,gold); }
  // ---- chaal
  function want(){ if(!ST) return "camp"; return (ST.on&&enLeft()>0)?"dig":"camp"; }
  function frameAt(i){ return FR[i]; }
  function drawKid(img_,i,x,y,sc,flip,alpha){ var f=FR[i], w=f.w*KS*sc, h=f.h*KS*sc, dx=wx2s(x), dy=wy2s(y);
    ctx.save(); ctx.globalAlpha=alpha==null?1:alpha; ctx.translate(dx,dy); if(flip) ctx.scale(-1,1);
    // zameen par saaya
    ctx.fillStyle="rgba(0,0,0,0.32)"; ctx.beginPath(); ctx.ellipse(10*s*sc,2*s,105*s*sc,15*s*sc,0,0,Math.PI*2); ctx.fill();
    ctx.drawImage(img_,f.x,f.y,f.w,f.h,-f.fx*KS*sc*s,-f.fy*KS*sc*s,w*s,h*s); ctx.restore(); }
  var tt=0, nextFireS=0, nextDrip=5, nextSnore=1.5, lastZ=0;
  function step(dt){
    tt+=dt; var w=want();
    if(w!==lastW){ if(lastW!==null&&w==="dig"&&!down) { follow=Math.abs(camX-kx)<vw; } if(lastW==="dig"&&w==="camp"&&!down){ follow=Math.abs(camX-kx)<vw; } lastW=w; }
    var tx=w==="dig"?DIG.x:BED.x+90;
    if(w==="dig"&&sleepA>0){ sleepA=Math.max(0,sleepA-dt*2.5); kmode="wake"; }
    else if(Math.abs(kx-tx)>4){ var dir=Math.sign(tx-kx); kx+=dir*Math.min(Math.abs(tx-kx),430*dt); kmode="walk"; if(Math.floor(tt*5)!==Math.floor((tt-dt)*5)){ puff(kx,DIG.y,1,14); SFX.step(); } }
    else { kx=tx; if(w==="dig"){ kmode="dig"; } else { kmode="sleep"; sleepA=Math.min(1,sleepA+dt*2); } }
    if(follow&&!down){ camX+=(clampX(kx+(w==="dig"?30:60))-camX)*Math.min(1,dt*2.5); if(kmode==="dig"||kmode==="sleep") { if(Math.abs(camX-clampX(kx+30))<4) follow=false; } }
    if(kmode==="dig"){ var spd=Math.min(1.6,Math.sqrt(Math.max(0.5,ST&&ST.speed||1))), cyc=1.05/spd, ph=(swingT%cyc)/cyc, prev=swingT; swingT+=dt; var ph2=(swingT%cyc)/cyc;
      if(ph<0.46&&ph2>=0.46||(swingT-prev)>cyc){ // vaar!
        var f=FR[2], tx2=kx+(f.tx-f.fx)*KS, ty2=DIG.y-(f.fy-f.ty)*KS; hits++;
        sparks(tx2,ty2,rv()?4:16,ST&&ST.pick&&ST.pick.k==="heera"?"150,230,255":"255,205,110"); chips(tx2,ty2,rv()?2:6,ST&&ST.pick&&ST.pick.k==="sona"); puff(tx2,ty2+6,2,30);
        shake=Math.min(9,shake+6); SFX.pick(Math.abs(camX-kx)<vw*0.8); if(hits%4===0&&Math.abs(camX-kx)<vw) hap("light"); } }
    if(kmode==="sleep"&&tt-lastZ>1.1){ lastZ=tt; zzz(BED.x-70,BED.y-215); }
    if(eatT>0) eatT-=dt;
    // aag ki chingaari
    nextFireS-=dt; if(nextFireS<=0){ nextFireS=0.12+Math.random()*0.2; add({k:"em",x:FIRE.x+(Math.random()-0.5)*40,y:FIRE.y,vx:(Math.random()-0.5)*30,vy:-60-Math.random()*90,l:1.4+Math.random(),L:2.4,r:1.5+Math.random()*2}); if(Math.abs(camX-FIRE.x)<vw&&Math.random()<0.5) SFX.fire(); }
    nextDrip-=dt; if(nextDrip<=0){ nextDrip=6+Math.random()*9; SFX.drip(); }
    if(kmode==="sleep"){ nextSnore-=dt; if(nextSnore<=0){ nextSnore=3.4; if(Math.abs(camX-BED.x)<vw) SFX.snore(); } }
    // kan
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.l-=dt; if(p.l<=0){ P.splice(i,1); continue; }
      if(p.k==="sp"){ p.vy+=900*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; }
      else if(p.k==="ch"){ p.vy+=1500*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.vr*dt; if(p.y>p.floor){ p.y=p.floor; p.vy*=-0.32; p.vx*=0.55; p.vr*=0.5; } }
      else if(p.k==="pf"){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=0.96; p.r+=28*dt; }
      else { p.x+=(p.vx+Math.sin(tt*2+p.y*0.02)*12)*dt; p.y+=p.vy*dt; } }
    // girte patthar
    for(var k in rocks){ var r=rocks[k]; if(r.fly==null) continue; if(r.delay>0){ r.delay-=dt; continue; } r.fly+=dt/0.75; if(r.fly>=1){ r.fly=null; puff(r.x,r.y,3,24); chips(r.x,r.y-10,3,r.gold); if(Math.abs(camX-r.x)<vw) SFX.crack(); } }
    // kamera
    if(!down&&!follow){ if(camT!=null){ camX+=(camT-camX)*Math.min(1,dt*3.5); if(Math.abs(camT-camX)<2) camT=null; } else if(Math.abs(camV)>0.05){ camX=clampX(camX+camV); camV*=0.92; } }
    camX=clampX(camX); shake*=Math.pow(0.0009,dt);
  }
  function glow(G_,x,y,r,a){ if(a<=0.003) return; ctx.globalAlpha=a; ctx.drawImage(G_,wx2s(x)-r*s,wy2s(y)-r*s,r*2*s,r*2*s); }
  function draw(){
    var sx=(Math.random()-0.5)*shake, sy=(Math.random()-0.5)*shake;
    ctx.setTransform(DPR,0,0,DPR,sx*DPR,sy*DPR); ctx.globalCompositeOperation="source-over"; ctx.globalAlpha=1;
    // gufa
    var x0=camX-vw/2; ctx.fillStyle="#0a0604"; ctx.fillRect(-20,-20,SW+40,SH+40);
    var gt=wy2s(0); if(gt>0){ ctx.drawImage(I.cave,x0,0,vw,40,0,gt-40*s*3,SW,40*s*3); var g0=ctx.createLinearGradient(0,0,0,gt); g0.addColorStop(0,"#050302"); g0.addColorStop(1,"rgba(5,3,2,0.55)"); ctx.fillStyle=g0; ctx.fillRect(0,0,SW,gt); }
    ctx.drawImage(I.cave,x0,0,vw,WH,0,gt,SW,WH*s);
    var gb=wy2s(WH); if(gb<SH){ var gg=ctx.createLinearGradient(0,gb-30,0,SH); gg.addColorStop(0,"rgba(10,6,4,0)"); gg.addColorStop(0.25,"#120a06"); gg.addColorStop(1,"#070403"); ctx.fillStyle=gg; ctx.fillRect(0,gb-30,SW,SH-gb+40); }
    // patthar + gudda, gehrai ke hisaab se
    var list=[]; for(var k in rocks) list.push(rocks[k]); list.sort(function(a,b){ return a.y-b.y; });
    var kidY=DIG.y, kidDone=false, now=srvNow(), life=ST?ST.life_s:28800;
    function kid(){ kidDone=true;
      helpersC.forEach(function(hc,i){ if(i>=Math.min(5,ST&&ST.helpers||0)) return; var hx, hy=DIG.y-48-(i%2)*18, sc=0.6;
        if(kmode==="dig"){ hx=DIG.x-185-i*92; var cyc=1.15, ph=((tt+i*0.37)%cyc)/cyc, fi=ph<0.36?0:ph<0.46?1:ph<0.7?2:3; drawKid(hc,fi,hx,hy,sc,false,0.95);
          if(ph>=0.46&&ph<0.46+dtLast/cyc&&Math.random()<0.7) puff(hx+(FR[2].tx-FR[2].fx)*KS*sc,hy,1,16); }
        else { hx=BED.x+330+i*70; drawKid(hc,3,hx,hy+10,sc,true,0.95); } });
      if(kmode==="sleep"||kmode==="wake"){ var a=sleepA; if(a>0&&I.sleep){ var bw=BED.w, bh=I.sleep.height*bw/I.sleep.width, br=1+Math.sin(tt*1.6)*0.012;
          ctx.save(); ctx.globalAlpha=a; ctx.translate(wx2s(BED.x),wy2s(BED.y)); ctx.scale(1,br); ctx.drawImage(I.sleep,-bw/2*s,-bh*s,bw*s,bh*s); ctx.restore(); }
        if(a<1) drawKid(I.dig,3,BED.x+90,DIG.y,1,true,1-a); }
      else if(kmode==="walk"){ var dir=want()==="dig"?1:-1, bob=Math.abs(Math.sin(tt*9))*8; ctx.save(); ctx.translate(0,-bob*s); drawKid(I.dig,3,kx,DIG.y,1,dir<0,1); ctx.restore(); }
      else if(kmode==="dig"){ var spd=Math.min(1.6,Math.sqrt(Math.max(0.5,ST&&ST.speed||1))), cyc=1.05/spd, ph=(swingT%cyc)/cyc, fi=ph<0.36?0:ph<0.46?1:ph<0.7?2:3;
        drawKid(I.dig,fi,kx,DIG.y,1,false,1);
        if(fi===1){ // jhatke ki lakeer (swoosh)
          ctx.save(); ctx.globalCompositeOperation="lighter"; ctx.strokeStyle="rgba(255,240,210,0.35)"; ctx.lineWidth=10*s; ctx.lineCap="round"; ctx.beginPath();
          ctx.arc(wx2s(kx+40),wy2s(DIG.y-250),200*s,-1.9,-0.1); ctx.stroke(); ctx.restore(); } }
      else drawKid(I.dig,3,kx,DIG.y,1,false,1);
    }
    for(var i=0;i<list.length;i++){ var r=list[i]; if(!kidDone&&r.y>kidY) kid();
      var im=r.gold?I.rockg:I.rock; if(!im) continue; var rw=80*r.sc, rh=im.height*rw/im.width, x=r.x, y=r.y, a=1;
      if(r.fly!=null){ if(r.delay>0) continue; var p=r.fly, e=1-Math.pow(1-p,2); x=r.fx+(r.x-r.fx)*e; y=r.fy+(r.y-r.fy)*p-Math.sin(p*Math.PI)*180; }
      var left=r.born+life-now; if(left<3600) a=0.55+0.45*Math.abs(Math.sin(tt*3));
      ctx.save(); ctx.globalAlpha=a; ctx.translate(wx2s(x),wy2s(y)); ctx.fillStyle="rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(0,-2*s,rw*0.48*s,rw*0.12*s,0,0,Math.PI*2); ctx.fill();
      ctx.rotate(r.rot); if(r.fl) ctx.scale(-1,1); ctx.drawImage(im,-rw/2*s,-rh*0.92*s,rw*s,rh*s); ctx.restore();
      if(r.gold&&r.fly==null){ ctx.globalCompositeOperation="lighter"; glow(G.gold,x+(hsh(r.id,6)-0.5)*30,y-rh*0.5,40*r.sc,0.12+0.1*Math.max(0,Math.sin(tt*2.2+r.id))); ctx.globalCompositeOperation="source-over"; ctx.globalAlpha=1; } }
    if(!kidDone) kid();
    // kela (khana mila)
    if(eatT>0&&I.ban){ var bx=kmode==="sleep"?BED.x-40:kx+20, by=(kmode==="sleep"?BED.y-240:DIG.y-360)-(1-eatT/2.2)*60, ba=Math.min(1,eatT*1.5);
      ctx.globalAlpha=ba; ctx.drawImage(I.ban,wx2s(bx)-40*s,wy2s(by)-40*s,80*s,80*s); ctx.globalAlpha=1; }
    if(want()==="camp"&&ST&&ST.on&&I.ban&&kmode==="sleep"){ var hb=Math.sin(tt*2.4)*8, bx2=BED.x+70, by2=BED.y-330+hb; ctx.globalAlpha=0.95; ctx.fillStyle="rgba(255,255,255,0.92)"; ctx.beginPath(); ctx.arc(wx2s(bx2),wy2s(by2),44*s,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(wx2s(bx2-40),wy2s(by2+52),10*s,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(wx2s(bx2-62),wy2s(by2+78),6*s,0,Math.PI*2); ctx.fill();
      ctx.drawImage(I.ban,wx2s(bx2)-32*s,wy2s(by2)-32*s,64*s,64*s); ctx.globalAlpha=1; }
    // roshni (lalten, aag, sone ki deewar, headlamp)
    ctx.globalCompositeOperation="lighter";
    LAMPS.forEach(function(l,i){ var f=0.85+0.1*Math.sin(tt*7.3+i*2)+0.05*Math.sin(tt*17+i); glow(G.warm,l[0],l[1],260,0.16*f); glow(G.white,l[0],l[1],40,0.35*f); });
    var ff=0.8+0.15*Math.sin(tt*11)+0.1*Math.sin(tt*23.7)+Math.random()*0.06; glow(G.fire,FIRE.x,FIRE.y-20,330,0.24*ff); glow(G.warm,FIRE.x,FIRE.y-10,90,0.45*ff);
    glow(G.gold,GOLDW.x,GOLDW.y,300,0.09+0.04*Math.sin(tt*1.7));
    if(kmode==="dig"||kmode==="walk"){ var spd2=Math.min(1.6,Math.sqrt(Math.max(0.5,ST&&ST.speed||1))), cyc2=1.05/spd2, ph3=(swingT%cyc2)/cyc2, fi2=kmode==="walk"?3:(ph3<0.36?0:ph3<0.46?1:ph3<0.7?2:3), f=FR[fi2];
      var flip=kmode==="walk"&&want()!=="dig", lx=kx+(f.lx-f.fx)*KS*(flip?-1:1), ly=DIG.y-(f.fy-f.ly)*KS, ang=f.la, dx=Math.cos(ang)*(flip?-1:1), dy=Math.sin(ang);
      for(var j=1;j<=4;j++) glow(G.white,lx+dx*j*55,ly+dy*j*55,30+j*26,0.10-j*0.012); glow(G.white,lx,ly,22,0.7); }
    // kan
    for(var i2=0;i2<P.length;i2++){ var p=P[i2], al=Math.min(1,p.l/p.L*1.6);
      if(p.k==="sp"){ ctx.globalAlpha=al; ctx.strokeStyle="rgba("+p.c+",1)"; ctx.lineWidth=2.2*s; ctx.beginPath(); ctx.moveTo(wx2s(p.x),wy2s(p.y)); ctx.lineTo(wx2s(p.x-p.vx*0.025),wy2s(p.y-p.vy*0.025)); ctx.stroke(); }
      else if(p.k==="em"){ ctx.globalAlpha=al*0.9; ctx.fillStyle="#ffb347"; ctx.beginPath(); ctx.arc(wx2s(p.x),wy2s(p.y),p.r*s,0,Math.PI*2); ctx.fill(); } }
    var mt=0.25+0.1*Math.sin(tt*0.7); ctx.fillStyle="#ffe2b0";
    for(var m=0;m<motes.length;m++){ var o=motes[m], mx=o.x+Math.sin(tt*0.3+o.p)*30, my=o.y+Math.cos(tt*0.21+o.p)*22; if(Math.abs(mx-camX)>vw/2+20) continue; ctx.globalAlpha=mt*(0.5+0.5*Math.sin(tt*1.3+o.p)); ctx.beginPath(); ctx.arc(wx2s(mx),wy2s(my),o.s*s*1.6,0,Math.PI*2); ctx.fill(); }
    ctx.globalCompositeOperation="source-over";
    for(var i3=0;i3<P.length;i3++){ var q=P[i3], a2=Math.min(1,q.l/q.L*1.6);
      if(q.k==="ch"){ ctx.globalAlpha=a2; ctx.fillStyle=q.c; ctx.save(); ctx.translate(wx2s(q.x),wy2s(q.y)); ctx.rotate(q.rot); ctx.fillRect(-q.r*s/2,-q.r*s/2,q.r*s,q.r*s*0.8); ctx.restore(); }
      else if(q.k==="pf"){ ctx.globalAlpha=a2*0.55; ctx.drawImage(G.dust,wx2s(q.x)-q.r*1.6*s,wy2s(q.y)-q.r*1.6*s,q.r*3.2*s,q.r*3.2*s); }
      else if(q.k==="zz"){ ctx.globalAlpha=a2; ctx.font="900 "+Math.round((q.t==="Z"?40:30)*s)+"px system-ui,sans-serif"; ctx.lineWidth=4*s; ctx.strokeStyle="rgba(20,10,40,0.7)"; ctx.strokeText(q.t,wx2s(q.x),wy2s(q.y)); ctx.fillStyle="#dbe9ff"; ctx.fillText(q.t,wx2s(q.x),wy2s(q.y)); } }
    ctx.globalAlpha=1;
    // zone ka rang (gehrai ke saath gufa badalti hai)
    var zc={patthar:"120,130,150",koyla:"30,30,40",chandi:"140,180,255",sona:"255,190,60",heera:"80,220,255",lava:"255,70,30"}[ST&&ST.zone&&ST.zone.k];
    if(zc){ ctx.globalCompositeOperation="soft-light"; ctx.fillStyle="rgba("+zc+",0.45)"; ctx.fillRect(0,0,SW,SH); ctx.globalCompositeOperation="source-over"; }
    // aage ki chattane + kinare andhera
    var fgw=1600*s*1.3, off=-((camX*1.25*s)%fgw); ctx.globalAlpha=0.9; for(var fx=off-fgw;fx<SW+fgw;fx+=fgw) ctx.drawImage(fg,fx,wy2s(WH)-38*s,fgw,60*s); ctx.globalAlpha=1;
    ctx.drawImage(vig,0,0,SW,SH);
  }
  var dtLast=0.016;
  function loop(ts){ if(!alive) return; raf=requestAnimationFrame(loop); if(document.hidden){ last=0; return; }
    var dt=last?Math.min(0.05,(ts-last)/1000):0.016; last=ts; dtLast=dt;
    if(dt>0.034){ if(++slowN>90&&DPR>1.25){ DPR=1.25; MAXP=140; size(); slowN=0; } } else slowN=Math.max(0,slowN-1);
    step(dt); draw(); }
  raf=requestAnimationFrame(loop);
  return { sync:sync, eat:function(){ eatT=2.2; SFX.munch(); }, panTo:function(x){ follow=false; camT=clampX(x); }, oldestX:oldestX, kidX:function(){ return kx; },
    dispose:function(){ alive=false; cancelAnimationFrame(raf); try{ ro&&ro.disconnect(); }catch(e){} },
    _dbg:function(){ return {mode:kmode,rocks:Object.keys(rocks).length,camX:Math.round(camX),parts:P.length,s:s,vw:Math.round(vw),dpr:DPR,helpers:helpersC.length}; } };
}

/* ------------------------------------------------------------ 💥 Patthar Todo (30 sec, 1 giveaway chance) */
function gameAsk(){
  var s=ST; if(!s) return;
  sheetWrap(function(sh,close){
    sh.appendChild(el("h3",null,"💥 "+L("Patthar Todo","Rock Smash")));
    var i=new Image(); i.src=img("kd_rockc"); i.alt=""; i.style.cssText="width:110px;display:block;margin:6px auto"; sh.appendChild(i);
    sh.appendChild(el("p",null,L("30 second me patthar todo. Sone wala = 20, normal = 10. 💣 Bomb mat chhoona (−30). Zyada se zyada ","Break rocks in 30 sec. Golden = 20, normal = 10. Don't touch 💣 (−30). Max ")+(s.game_max||200)+L(" Sona."," Gold.")));
    sh.appendChild(el("p","mut","🎟 "+L("Ek game = 1 giveaway chance. Aapke paas: ","One game = 1 giveaway chance. You have: ")+(s.chances||0)));
    var b=btn(s.chances>0?("▶ "+L("Khelo (1 chance)","Play (1 chance)")):L("Abhi chance nahi — giveaway entry se milte hain","No chances — get them from giveaway entries"),s.chances>0?"":"o",function(x){
      if(!(s.chances>0)){ close(); return; } x.disabled=true;
      api("/api/kh/game/start").then(function(r){ x.disabled=false; if(!r||r.status!=="ok"){ toast(r&&r.status==="no_chance"?L("Chance nahi bacha","No chances left"):(L("Kuch gadbad hui","Something went wrong")+" ("+(r&&r.status)+")")); return; }
        close(); ST.chances=Math.max(0,(ST.chances||1)-1); play(r); }).catch(function(){ x.disabled=false; toast("📶 "+L("Net check karo","Check your internet")); });
    }); b.style.cssText="width:100%;margin-top:10px"; sh.appendChild(b);
  });
}
function play(g){
  if(!W) return; var box=el("div","khg"), cv=document.createElement("canvas"); box.appendChild(cv); W.appendChild(box);
  var hudg=el("div","ghud"), tm=el("div","tm"), ti=el("i"); tm.appendChild(ti); var sc=el("div","sc","0"); hudg.appendChild(tm); hudg.appendChild(sc); box.appendChild(hudg);
  var ctx=cv.getContext("2d"), dpr=Math.min(2,window.devicePixelRatio||1), Wd=0, Hd=0;
  function size(){ var b=box.getBoundingClientRect(); Wd=b.width; Hd=b.height; cv.width=Wd*dpr; cv.height=Hd*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
  size(); window.addEventListener("resize",size);
  var ims={}; ["kd_rock","kd_rockg","kd_bomb","kd_burst","kd_coin","kd_cave"].forEach(function(n){ var i=new Image(); i.src=img(n); ims[n]=i; });
  var sch=sched(g.seed,g.dur||30), hits=[], done={}, fx=[], score=0, t0=0, over=false, shakeT=0;
  function draw(now){
    if(over) return; var el_=now-t0; requestAnimationFrame(draw);
    ctx.save(); if(shakeT>0){ shakeT-=16; ctx.translate((Math.random()-0.5)*10,(Math.random()-0.5)*10); }
    var w=ims.kd_cave; if(w.complete&&w.naturalWidth){ var sw=Math.min(900,960*Wd/Hd), sx=1340-sw/2; ctx.drawImage(w,sx,0,sw,960,-20,-20,Wd+40,Hd+40); ctx.fillStyle="rgba(8,4,14,.5)"; ctx.fillRect(-20,-20,Wd+40,Hd+40); } else { ctx.fillStyle="#140b10"; ctx.fillRect(0,0,Wd,Hd); }
    var R_=Math.min(Wd,Hd)*0.13;
    sch.forEach(function(o,i){ if(done[i]) return; var a=el_-o.t; if(a<0||a>1500) return; var x=Wd*(0.12+o.x*0.76), y=Hd*(0.22+o.y*0.63);
      var pop=a<180?(a/180):(a>1250?Math.max(0,1-(a-1250)/250):1); var s=R_*(0.6+0.4*pop)*(1+Math.sin(a/90)*0.03);
      var im=o.kind===2?ims.kd_bomb:(o.kind===1?ims.kd_rockg:ims.kd_rock); if(im.complete) ctx.drawImage(im,x-s,y-s,s*2,s*2);
      o._x=x; o._y=y; o._r=s; });
    for(var k=fx.length-1;k>=0;k--){ var f=fx[k]; f.a+=16; var al=1-f.a/600; if(al<=0){ fx.splice(k,1); continue; } ctx.globalAlpha=al;
      if(f.b&&ims.kd_burst.complete) ctx.drawImage(ims.kd_burst,f.x-R_*1.2,f.y-R_*1.2,R_*2.4,R_*2.4);
      ctx.font="900 "+Math.round(R_*0.55)+"px system-ui"; ctx.textAlign="center"; ctx.fillStyle=f.v<0?"#ff6b6b":"#ffe07a"; ctx.fillText((f.v>0?"+":"")+f.v,f.x,f.y-R_-f.a/12); ctx.globalAlpha=1; }
    ctx.restore();
    var left=Math.max(0,(g.dur||30)*1000-el_); ti.style.width=(left/((g.dur||30)*1000)*100)+"%";
    if(left<=0) finish();
  }
  function onTap(e){ if(over) return; var b=cv.getBoundingClientRect(), x=e.clientX-b.left, y=e.clientY-b.top, now=performance.now()-t0;
    for(var i=0;i<sch.length;i++){ var o=sch[i]; if(done[i]||o._r==null) continue; var a=now-o.t; if(a<0||a>1500) continue; if(Math.hypot(x-o._x,y-o._y)<o._r*1.05){
      done[i]=1; hits.push([i,Math.round(now)]); var v=o.kind===2?-30:(o.kind===1?20:10); score=Math.max(0,score+v); sc.textContent=String(Math.min(score,g.max||200));
      fx.push({x:o._x,y:o._y,v:v,a:0,b:o.kind!==2}); if(o.kind===2){ SFX.bomb(); shakeT=260; hap("heavy"); } else { SFX.crack(); hap("light"); if(o.kind===1) SFX.coin(); } return; } } }
  cv.addEventListener("pointerdown",onTap);
  // 3-2-1
  var cd=el("div","end"); var cdt=el("h2",null,"3"); cd.appendChild(cdt); box.appendChild(cd); var n=3;
  var iv=setInterval(function(){ n--; if(n>0){ cdt.textContent=String(n); SFX.ui("tick"); } else { clearInterval(iv); cd.remove(); t0=performance.now(); requestAnimationFrame(draw); SFX.ui("whoosh"); } },700);
  SFX.ui("tick");
  function finish(){ if(over) return; over=true; cv.removeEventListener("pointerdown",onTap);
    var end=el("div","end"), wrap=el("div"); end.appendChild(wrap); var ci=new Image(); ci.src=img("kd_coin"); ci.alt=""; wrap.appendChild(ci); var h=el("h2",null,L("Ginti ho rahi hai…","Counting…")); wrap.appendChild(h); box.appendChild(end);
    function wait(){ api("/api/kh/game/end",{gid:g.gid,hits:hits}).then(function(r){
      if(r&&r.status==="early"){ setTimeout(wait,1500); return; }
      if(r&&r.status==="ok"){ h.textContent="+"+fmt(r.score)+" "+L("Sona!","Gold!"); if(r.score>0){ SFX.ui("win"); try{ A.confetti(); }catch(e){} }
        if(r.why==="fast"||r.why==="robot") wrap.appendChild(el("p",null,"🤖 "+L("Bahut tez / machine jaisa tap — insaan ki tarah khelo","Too fast / machine-like taps — play like a human")));
        if(ST) ST.sona=r.sona; } else h.textContent=L("Ginti nahi ho payi","Couldn't count")+" ("+(r&&r.status)+")";
      var b=btn(L("Wapas gufa me","Back to the mine"),"",function(){ box.remove(); window.removeEventListener("resize",size); refresh(true); }); b.style.cssText="width:100%;margin-top:14px"; wrap.appendChild(b);
    }).catch(function(){ h.textContent=L("Net check karo","Check your internet"); setTimeout(wait,3000); }); }
    setTimeout(wait,600);
  }
}

/* ------------------------------------------------------------ bahar ke liye */
A.games.khadaan={open:open, sched:sched, _sc:function(){ return SC; }};
})();
