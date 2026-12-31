/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ⛏ ASB Khadaan v107 — saamne se dikhti gufa (7 zone), naya gudda (khudai / chalna / khana / sona / bhookh / khushi),
   "KHADAAN" patthar se sone wala intro, pehli baar ka guide (Aage / Skip), zone badalne + kulhadi upgrade + sikkon ki baarish.
   Saara hisaab server par (khadaan.py). Ye file sirf dikhati hai. Canvas 2D — sasta phone bhi chala leta hai. */
(function(){
"use strict";
var A=window.ASBG; if(!A||!A.kh||(A.games&&A.games.khadaan)) return;
var K=A.kh, el=A.el, t=A.t;
function EN(){ return K.lang()==="en"; }
function L(hi,en){ return EN()?en:hi; }
function img(n){ return "/brand/"+n+".webp?v=1"; }
function fmt(n){ n=Math.max(0,Math.floor(+n||0)); return n.toLocaleString("en-IN"); }
function hm(s){ s=Math.max(0,Math.floor(s)); var h=Math.floor(s/3600), m=Math.floor(s%3600/60); return h? (h+L("g ","h ")+m+"m") : (m+" min"); }
function rv(){ return (window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches); }
function hap(k){ try{ A.haptic(k||"light"); }catch(e){} }
function toast(m){ try{ A.toast(m); }catch(e){} }
function btn(txt,cls,fn){ var b=el("button","khb "+(cls||""),txt); b.type="button"; b.addEventListener("click",function(e){ e.stopPropagation(); hap(); fn&&fn(b); }); return b; }
function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function today(){ var d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }

/* ------------------------------------------------------------ CSS (chhota text, ek jaise button) */
var CSS=".khw{position:fixed;inset:0;z-index:76;background:#07040c;color:#fff;overflow:hidden;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none;--kb:clamp(38px,10.5vw,44px)}"+
".khw.in{animation:khin .42s cubic-bezier(.2,.8,.2,1) both}@keyframes khin{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}"+
".khc{position:absolute;inset:0;width:100%;height:100%;display:block}"+
".khhud{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top) + 8px) 10px 0;pointer-events:none;z-index:3}"+
".khtop{display:flex;align-items:center;gap:6px;pointer-events:auto}"+
".khtop h2{flex:1;margin:0;font-size:1rem;font-weight:800;letter-spacing:.2px;text-shadow:0 2px 10px rgba(0,0,0,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
".khib{width:var(--kb);height:var(--kb);border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(18,10,28,.62);color:#fff;font-size:1rem;display:grid;place-items:center;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);flex:none}"+
".khst{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}"+
".khch{display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;height:32px;padding:0 8px;border-radius:99px;background:rgba(16,8,26,.72);border:1px solid rgba(255,214,90,.22);font-weight:800;font-size:.76rem;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:auto;white-space:nowrap;overflow:hidden}"+
".khch img{width:18px;height:18px;object-fit:contain;flex:none}.khch small{font-weight:600;opacity:.72;font-size:.64rem;overflow:hidden;text-overflow:ellipsis}"+
".khch.sona{border-color:rgba(255,200,60,.55);box-shadow:0 0 14px rgba(255,190,40,.16)}.khch.sona b{color:#ffd75e}"+
".khch.pop{animation:khpop .45s cubic-bezier(.3,1.6,.5,1)}@keyframes khpop{40%{transform:scale(1.12)}}"+
".khen{margin-top:7px;padding:7px 9px;border-radius:14px;background:rgba(16,8,26,.72);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:auto}"+
".khen .r{display:flex;justify-content:space-between;align-items:center;font-size:.72rem;font-weight:700;gap:8px}"+
".khen .r span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
".khen .bar{height:6px;border-radius:6px;background:rgba(255,255,255,.1);margin-top:6px;overflow:hidden}"+
".khen .bar i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,#34d399,#facc15);transition:width .6s ease}"+
".khen.low .bar i{background:linear-gradient(90deg,#ef4444,#f97316)}.khen.zero{border-color:rgba(239,68,68,.5)}"+
".khrk{margin-top:6px;display:flex;align-items:center;gap:6px;font-size:.7rem;font-weight:700;color:#fde68a;text-shadow:0 1px 6px #000;white-space:nowrap}"+
".khrk>span:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}"+
".khrk .hint{flex:none;padding:4px 9px;border-radius:99px;background:rgba(255,210,63,.18);border:1px solid rgba(255,210,63,.35);animation:khnud 1.6s ease-in-out infinite;pointer-events:auto}"+
"@keyframes khnud{50%{transform:translateX(-5px)}}"+
".khdock{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:10px 10px calc(env(safe-area-inset-bottom) + 10px);background:linear-gradient(transparent,rgba(5,2,9,.9) 34%)}"+
".khmain{width:100%;height:46px;border:0;border-radius:14px;font-size:.95rem;font-weight:900;color:#2a1400;background:linear-gradient(180deg,#ffe07a,#ffb21a);box-shadow:0 6px 18px rgba(255,170,30,.32),inset 0 -3px 0 rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap}"+
".khmain.stop{color:#fff;background:linear-gradient(180deg,#6d4bff,#4c2bd6);box-shadow:0 6px 18px rgba(108,75,255,.32),inset 0 -3px 0 rgba(0,0,0,.25)}"+
".khmain.feed{color:#fff;background:linear-gradient(180deg,#34d399,#059669);box-shadow:0 6px 18px rgba(16,185,129,.32),inset 0 -3px 0 rgba(0,0,0,.2)}"+
".khmain:active,.khrb:active,.khb:active,.khib:active{transform:scale(.96)}"+
".khrow{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:8px}"+
".khrb{height:54px;border-radius:13px;border:1px solid rgba(255,255,255,.12);background:rgba(22,12,36,.8);color:#fff;font-size:.62rem;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;position:relative;padding:3px;min-width:0}"+
".khrb img{width:24px;height:24px;object-fit:contain;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}"+
".khrb span{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
".khrb .bd{position:absolute;top:-5px;right:-3px;min-width:17px;height:17px;padding:0 4px;border-radius:99px;background:#ef4444;font-size:.6rem;line-height:17px}"+
".khb{height:38px;min-width:0;border-radius:12px;border:0;font-weight:800;font-size:.8rem;padding:0 12px;color:#2a1400;background:linear-gradient(180deg,#ffe07a,#ffb21a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
".khb.g{color:#fff;background:linear-gradient(180deg,#34d399,#059669)}.khb.p{color:#fff;background:linear-gradient(180deg,#7c5cff,#5b3df0)}"+
".khb.o{color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18)}.khb:disabled{opacity:.45}"+
".khb.wide{width:100%;height:44px;margin-top:12px;font-size:.88rem}"+
".khfly{position:absolute;inset:0;pointer-events:none;z-index:5;overflow:hidden}"+
".khfly img{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;transition:transform .7s cubic-bezier(.5,-0.3,.6,1),opacity .7s;will-change:transform}"+
".khfly .pl{position:absolute;font-weight:900;color:#ffe07a;text-shadow:0 2px 6px #000;font-size:.95rem;animation:khup 1s ease-out forwards}"+
"@keyframes khup{to{transform:translateY(-46px);opacity:0}}"+
".khload{position:absolute;inset:0;display:grid;place-items:center;z-index:6;background:#07040c;transition:opacity .5s}"+
".khload .ki{width:120px;height:120px;margin:0 auto;border-radius:50%;background:url('"+img("kd2_icon_dig")+"') 0 0/400% 100% no-repeat;box-shadow:0 0 0 3px #ffcf4a,0 0 40px rgba(255,190,60,.35);animation:khldk 1s steps(1) infinite}"+
"@keyframes khldk{0%{background-position:0 0}34%{background-position:33.333% 0}46%{background-position:66.667% 0}72%{background-position:100% 0}}"+
".khload p{opacity:.8;font-weight:700;margin-top:10px;text-align:center;font-size:.85rem}"+
/* sheets */
".khsh{text-align:left}.khsh h3{margin:0 0 4px;font-size:1.02rem;text-align:center}.khsh .mut{opacity:.75;font-size:.78rem;text-align:center}"+
".khfood{display:grid;gap:8px;margin-top:10px}"+
".khfd{display:grid;grid-template-columns:42px minmax(0,1fr) 96px;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}"+
".khfd img{width:42px;height:42px;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.4))}"+
".khfd div{min-width:0}.khfd b{display:block;font-size:.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.khfd small{display:block;opacity:.72;font-size:.7rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
".khfd .khb{width:96px;padding:0 6px}"+
".khrule{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed rgba(255,255,255,.12);font-size:.82rem}"+
".khrule span{flex:1;min-width:0}.khrule i{font-style:normal;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:rgba(239,68,68,.18);flex:none;font-size:.72rem}.khrule.ok i{background:rgba(16,185,129,.25)}"+
".khrule small{opacity:.7;font-weight:700;flex:none}"+
".khbig{display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 0 4px;font-size:1.5rem;font-weight:900;color:#ffd75e}.khbig img{width:36px;height:36px}"+
".khbdg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}"+
".khbdg div{text-align:center;padding:8px 4px;border-radius:14px;background:rgba(255,255,255,.05)}.khbdg img{width:64px;height:64px;object-fit:contain}"+
".khbdg .lock img{filter:grayscale(1) brightness(.45)}.khbdg small{display:block;font-size:.66rem;opacity:.8;margin-top:4px}"+
".khtop10 ol{list-style:none;margin:10px 0 0;padding:0}.khtop10 li{display:flex;gap:10px;align-items:center;padding:8px 4px;border-bottom:1px solid rgba(255,255,255,.07);font-size:.86rem}.khtop10 li.me{color:#ffd75e;font-weight:800}.khtop10 b{margin-left:auto}"+
".khhelp p{margin:7px 0;line-height:1.4;font-size:.84rem}"+
/* Patthar Todo */
".khg{position:absolute;inset:0;z-index:8;background:#0b0612}.khg canvas{position:absolute;inset:0;width:100%;height:100%}"+
".khg .ghud{position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 12px);display:flex;gap:8px;align-items:center;z-index:2;pointer-events:none}"+
".khg .tm{flex:1;height:9px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden}.khg .tm i{display:block;height:100%;background:linear-gradient(90deg,#facc15,#ef4444)}"+
".khg .sc{font-weight:900;font-size:1.1rem;color:#ffd75e;min-width:64px;text-align:right;text-shadow:0 2px 8px #000}"+
".khg .end{position:absolute;inset:0;display:grid;place-items:center;z-index:3;background:rgba(5,2,9,.72);text-align:center;padding:20px}"+
".khg .end h2{font-size:1.4rem;margin:6px 0}.khg .end img{width:84px}"+
".khtip{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);z-index:4;max-width:84%;padding:9px 14px;border-radius:14px;background:rgba(10,5,18,.82);border:1px solid rgba(255,210,63,.4);font-weight:800;font-size:.84rem;text-align:center;pointer-events:none;animation:khtip 3.2s ease forwards}"+
"@keyframes khtip{0%{opacity:0;transform:translate(-50%,-40%)}10%,80%{opacity:1;transform:translate(-50%,-50%)}100%{opacity:0}}"+
/* intro + guide + bade pal */
".khintro{position:absolute;inset:0;z-index:9;background:radial-gradient(120% 90% at 50% 45%,rgba(20,10,4,.55),rgba(3,1,6,.96));transition:opacity .45s}"+
".khintro canvas{position:absolute;inset:0;width:100%;height:100%}.khintro .sk{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom) + 14px);font-size:.72rem;opacity:.6;font-weight:700}"+
".khtour{position:absolute;inset:0;z-index:9}"+
".khtour .hole{position:absolute;border-radius:16px;box-shadow:0 0 0 9999px rgba(4,2,10,.7);border:2px solid #ffd54d;transition:all .38s cubic-bezier(.3,1.2,.4,1);pointer-events:none;animation:khhole 1.4s ease-in-out infinite}"+
"@keyframes khhole{50%{border-color:rgba(255,213,77,.35)}}"+
".khtour .gd{position:absolute;width:104px;height:140px;transition:all .38s cubic-bezier(.3,1.2,.4,1);filter:drop-shadow(0 8px 14px rgba(0,0,0,.55))}"+
".khtour .bub{position:absolute;left:12px;right:12px;padding:12px 12px 10px;border-radius:16px;background:#fff8e6;color:#2a1500;box-shadow:0 12px 30px rgba(0,0,0,.45);transition:all .38s cubic-bezier(.3,1.2,.4,1)}"+
".khtour .bub p{margin:0 0 10px;font-size:.86rem;font-weight:700;line-height:1.4}"+
".khtour .bub .dots{display:flex!important;flex-direction:row;gap:4px;justify-content:center;margin-bottom:8px}.khtour .bub .dots i{display:inline-block!important;flex:none;width:6px;height:6px;border-radius:50%;background:rgba(42,21,0,.2)}.khtour .bub .dots i.on{background:#f59e0b;width:16px;border-radius:6px}"+
".khtour .bub .bt{display:grid;grid-template-columns:1fr 1fr;gap:8px}.khtour .bub .khb.o{color:#2a1500;background:rgba(42,21,0,.07);border-color:rgba(42,21,0,.15)}"+
".khzone{position:absolute;left:0;right:0;top:34%;z-index:7;text-align:center;pointer-events:none}"+
".khzone .zt{display:inline-block;font-size:clamp(1.6rem,8.5vw,2.6rem);font-weight:900;letter-spacing:2px;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.45),0 0 24px rgba(255,200,80,.5)}"+
".khzone .zt span{display:inline-block;opacity:0;animation:khchis .42s cubic-bezier(.2,1.7,.4,1) forwards}"+
"@keyframes khchis{0%{opacity:0;transform:translateY(-14px) scale(1.8) rotate(-8deg);filter:blur(4px)}100%{opacity:1;transform:none;filter:none}}"+
".khzone .zs{margin-top:6px;font-weight:800;font-size:.86rem;opacity:0;animation:khfade .5s ease forwards}"+
"@keyframes khfade{to{opacity:.9}}.khzone.out{transition:opacity .5s;opacity:0}"+
".khpk{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(4,2,10,.55);pointer-events:none;transition:opacity .4s}"+
".khpk .bx{position:relative;width:150px;height:150px}.khpk img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}"+
".khpk .o1{animation:khsh1 .9s ease-in forwards;clip-path:inset(0 50% 0 0)}.khpk .o2{animation:khsh2 .9s ease-in forwards;clip-path:inset(0 0 0 50%)}"+
"@keyframes khsh1{0%,40%{transform:none}45%{transform:translateX(-3px) rotate(-3deg)}100%{transform:translate(-90px,120px) rotate(-60deg);opacity:0}}"+
"@keyframes khsh2{0%,40%{transform:none}45%{transform:translateX(3px) rotate(3deg)}100%{transform:translate(90px,130px) rotate(70deg);opacity:0}}"+
".khpk .nw{opacity:0;animation:khnw .7s .9s cubic-bezier(.2,1.6,.4,1) forwards;filter:drop-shadow(0 0 22px rgba(255,210,80,.9))}"+
"@keyframes khnw{from{opacity:0;transform:translateY(-120px) scale(.4) rotate(-40deg)}to{opacity:1;transform:none}}"+
".khpk p{position:absolute;left:0;right:0;top:calc(50% + 92px);text-align:center;font-weight:900;font-size:1rem;opacity:0;animation:khfade .4s 1.4s forwards;text-shadow:0 2px 8px #000}"+
".khstamp{position:absolute;left:50%;top:42%;z-index:8;transform:translate(-50%,-50%);font-size:2.2rem;font-weight:900;color:#ffe07a;-webkit-text-stroke:2px #5a2a00;text-shadow:0 6px 0 rgba(0,0,0,.35);pointer-events:none;animation:khstp 1.9s cubic-bezier(.2,1.4,.3,1) forwards}"+
"@keyframes khstp{0%{opacity:0;transform:translate(-50%,-50%) scale(3) rotate(-14deg)}18%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-8deg)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-62%) scale(1) rotate(-8deg)}}"+
"@media (prefers-reduced-motion:reduce){.khw.in,.khrk .hint,.khload .ki,.khch.pop,.khtour .hole,.khzone .zt span,.khstamp{animation:none!important;opacity:1}}";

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
function nz(t0,dur,type,freq,q,vol){ var c=AU.ctx; var s=c.createBufferSource(); s.buffer=AU.nb; s.playbackRate.value=0.8+Math.random()*0.4;
  var f=c.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q||1; var g=c.createGain(); g.gain.setValueAtTime(0.0001,t0);
  g.gain.exponentialRampToValueAtTime(vol,t0+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); s.connect(f); f.connect(g); g.connect(AU.mv); s.start(t0,Math.random()*0.5,dur+0.05); }
function tone(t0,f0,f1,dur,vol,type){ var c=AU.ctx; var o=c.createOscillator(); o.type=type||"sine"; o.frequency.setValueAtTime(f0,t0); if(f1) o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
  var g=c.createGain(); g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol,t0+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur); o.connect(g); g.connect(AU.mv); o.start(t0); o.stop(t0+dur+0.05); }
var SFX={
  pick:function(near){ if(!sndOk()||!ac()) return; var c=AU.ctx, t0=c.currentTime, v=near?1:0.45;
    tone(t0,2350+Math.random()*300,1900,0.16,0.10*v,"triangle"); tone(t0,3400+Math.random()*200,3000,0.09,0.05*v,"sine");
    nz(t0,0.13,"lowpass",380,0.7,0.55*v); nz(t0+0.01,0.07,"bandpass",2600,2,0.16*v);
    for(var i=0;i<3;i++) nz(t0+0.06+i*0.05+Math.random()*0.03,0.04,"highpass",3500,1,0.05*v); },
  crack:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; nz(t0,0.22,"bandpass",900,0.8,0.5); nz(t0+0.02,0.12,"highpass",2500,1,0.18); tone(t0,180,60,0.18,0.25,"sine"); },
  rumble:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; nz(t0,1.1,"lowpass",160,0.6,0.9); tone(t0,70,35,1.0,0.35,"sawtooth"); for(var i=0;i<6;i++) nz(t0+0.1+i*0.13,0.08,"bandpass",700+Math.random()*900,1.4,0.18); },
  coin:function(){ if(!sndOk()) return; try{ A.sfx("coin"); }catch(e){} },
  ui:function(n){ if(!sndOk()) return; try{ A.sfx(n||"tap"); }catch(e){} },
  step:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; nz(t0,0.06,"lowpass",240,0.6,0.1); },
  munch:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; for(var i=0;i<3;i++) nz(t0+i*0.09,0.05,"bandpass",1500+Math.random()*800,2,0.09); },
  snore:function(){ if(!sndOk()||!ac()) return; var c=AU.ctx, t0=c.currentTime; var s=c.createBufferSource(); s.buffer=AU.nb; var f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=320;
    var g=c.createGain(); g.gain.setValueAtTime(0.0001,t0); g.gain.linearRampToValueAtTime(0.07,t0+0.9); g.gain.linearRampToValueAtTime(0.0001,t0+1.8); s.connect(f); f.connect(g); g.connect(AU.mv); s.start(t0,0,1.9); },
  fire:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; for(var i=0;i<2;i++) nz(t0+Math.random()*0.2,0.02+Math.random()*0.03,"highpass",1800,0.8,0.04+Math.random()*0.04); },
  bomb:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; nz(t0,0.6,"lowpass",500,0.5,0.8); tone(t0,120,40,0.5,0.4,"sawtooth"); },
  drip:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; tone(t0,1400+Math.random()*500,500,0.12,0.05,"sine"); },
  shine:function(){ if(!sndOk()||!ac()) return; var t0=AU.ctx.currentTime; [1320,1760,2640].forEach(function(f,i){ tone(t0+i*0.07,f,f*1.01,0.35,0.06,"sine"); }); }
};
function ambStart(){ if(AU.amb||!sndOk()||!ac()) return; try{ var c=AU.ctx, s=c.createBufferSource(); s.buffer=AU.nb; s.loop=true; var f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=260;
  var g=c.createGain(); g.gain.value=0.05; var lfo=c.createOscillator(), lg=c.createGain(); lfo.frequency.value=0.07; lg.gain.value=110; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
  s.connect(f); f.connect(g); g.connect(AU.mv); s.start(); AU.amb={s:s,g:g,l:lfo}; }catch(e){} }
function ambStop(){ if(!AU.amb) return; try{ AU.amb.s.stop(); AU.amb.l.stop(); }catch(e){} AU.amb=null; }

/* ------------------------------------------------------------ chhota random (server ke khadaan.py jaisa hi) */
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; }; }
function sched(seed,dur){ var r=mulberry32(seed), out=[], tm=600; while(tm<dur*1000-1000){ var k=r(); var kind=k<0.15?2:(k<0.30?1:0); out.push({t:tm,kind:kind,x:r(),y:r()}); tm+=420+Math.floor(r()*380); } return out; }
function hsh(n,k){ var r=mulberry32((n*2654435761+(k||0)*97)>>>0); r(); return r(); }

/* ------------------------------------------------------------ haal (state) — server se kam baat (Koyeb par bojh kam) */
var W=null, ST=null, T0=0, SC=null, Q=[], QT=null, busy=false, POLL=null, LASTREF=0, FAILS=0, GOT={};
var POLL_MS=90000, FLUSH_MS=2500;
function srvNow(){ return ST? ST.now+(Date.now()-T0)/1000 : Date.now()/1000; }
function enLeft(){ if(!ST) return 0; return Math.max(0, ST.en-(ST.working?(Date.now()-T0)/1000:0)); }
function api(p,b){ return K.api(p,b||{}); }

function refresh(quiet){
  LASTREF=Date.now();
  return api("/api/kh/state").then(function(r){
    if(!r||r.status!=="ok"){ if(r&&(r.status==="busy"||r.status==="error")) FAILS++; if(!quiet) failMsg(r); return r; }
    FAILS=0; apply(r); return r;
  }).catch(function(){ FAILS++; if(!quiet) toast("📶 "+L("Net check karo","Check your internet")); });
}
function failMsg(r){ var s=r&&r.status;
  if(s==="off") toast("⛏ "+L("Khadaan abhi band hai — thodi der baad aana","Khadaan is paused right now"));
  else if(s==="unverified") toast("🛡 "+L("Pehle Verify karo","Please verify first"));
  else if(s==="banned") toast("🚫 "+L("Account restricted hai","Account restricted"));
  else if(s==="unregistered") toast(L("Mini App dobara kholo","Reopen the Mini App"));
  else if(s==="busy"||s==="error") toast("⏳ "+L("Server thoda busy hai — 1 minute me phir try karo","Server is busy — try again in a minute"));
  else if(s) toast(L("Kuch gadbad hui","Something went wrong")+" ("+s+")");
}
function apply(st){
  var prev=ST; ST=st; T0=Date.now();
  if(!W) return;
  hud();
  if(SC) SC.sync(st, prev);
  if(prev&&prev.pick&&st.pick&&prev.pick.k!==st.pick.k&&SC) pickShow(prev.pick,st.pick);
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
  top.appendChild(el("h2",null,"⛏ Khadaan"));
  var sb=el("button","khib",AU.on?"🔊":"🔇"); sb.type="button"; sb.setAttribute("aria-label","Sound"); sb.addEventListener("click",function(){ AU.on=!AU.on; ls("kh_snd",AU.on?"1":"0"); sb.textContent=AU.on?"🔊":"🔇"; if(AU.on){ ac(); ambStart(); } else ambStop(); }); top.appendChild(sb);
  var hb=el("button","khib","?"); hb.type="button"; hb.setAttribute("aria-label","Help"); hb.addEventListener("click",helpSheet); top.appendChild(hb);
  var stt=el("div","khst"); hud_.appendChild(stt); w._stt=stt;
  var en=el("div","khen"); hud_.appendChild(en); w._en=en;
  var rk=el("div","khrk"); hud_.appendChild(rk); w._rk=rk;
  var dock=el("div","khdock"); w.appendChild(dock); w._dock=dock;
  var fly=el("div","khfly"); w.appendChild(fly); w._fly=fly;
  var ld=el("div","khload"); var li=el("div","ki"); var lw=el("div"); lw.appendChild(li); lw.appendChild(el("p",null,L("Gufa khul rahi hai…","Opening the mine…"))); ld.appendChild(lw); w.appendChild(ld); w._ld=ld;
  refresh().then(function(r){
    if(!r||r.status!=="ok"){ setTimeout(function(){ if(W) W._close(); },1600); return; }
    loadStage(ST.zone&&ST.zone.k).then(function(I){
      if(!W) return;
      if(!I){ toast("📶 "+L("Tasveerein nahi khuli — net check karke dobara kholo","Couldn't load the pictures — check your internet")); setTimeout(function(){ if(W) W._close(); },1500); return; }
      try{ SC=makeStage(cv,I); }catch(e){ try{ console.error(e); }catch(_){} }
      apply(ST); ld.style.opacity="0"; setTimeout(function(){ ld.remove(); },500);
      ambStart();
      var firstTime=ls("kh_tour")!=="1";
      var next=function(){ if(!W) return; if(firstTime) tour(); else if(!ST.on&&!(ST.rocks||[]).length) tip(L("👇 'Khudai shuru karo' dabao","👇 Tap 'Start digging'")); else if((ST.rocks||[]).length) tip(L("👆 Patthar par tap karo = Sona","👆 Tap the rocks = Gold")); };
      if(ls("kh_intro")!==today()&&!rv()){ ls("kh_intro",today()); intro(I,next); } else next();
    });
  });
  POLL=setInterval(function(){ if(!W||document.hidden) return; var wait=POLL_MS*Math.min(4,1+FAILS); if(Date.now()-LASTREF>wait) refresh(true); hudTick(); },1000);
  document.addEventListener("visibilitychange",onVis);
}
function onVis(){ if(!W) return; if(document.hidden){ ambStop(); flush(); } else { ambStart(); if(Date.now()-LASTREF>20000) refresh(true); } }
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
  stt.appendChild(chip("","kd_pk_"+s.pick.k,fmt(s.depth)+"m",t(s.zone.t)));
  var sp=chip("",null,"⚡"+s.speed+"x",L("tez","speed")); sp.addEventListener("click",friendTip); stt.appendChild(sp);
  hudTick(); dock();
}
function hudTick(){
  if(!W||!ST) return;
  var s=ST, en=enLeft(), e=W._en; e.textContent="";
  var r=el("div","r"), pct=Math.min(100,en/s.en_cap*100);
  if(s.working) r.appendChild(el("span",null,"⛏ "+L("Khudai chal rahi hai","Digging")+" · 🍽 "+hm(en)));
  else if(s.on&&en<=0) r.appendChild(el("span",null,"😣 "+L("Gudda bhookha hai","He's hungry")));
  else r.appendChild(el("span",null,"🏕 "+L("Camp me aaram","Resting at camp")+(en>0?" · 🍽 "+hm(en):"")));
  var fb=el("button","khb g","🍽 "+L("Khana","Food")); fb.type="button"; fb.style.cssText="height:28px;padding:0 10px;font-size:.7rem;flex:none"; fb.addEventListener("click",function(e){ e.stopPropagation(); hap(); foodSheet(); }); r.appendChild(fb);
  e.appendChild(r); var bar=el("div","bar"), bi=el("i"); bi.style.width=pct+"%"; bar.appendChild(bi); e.appendChild(bar);
  e.className="khen"+(en<=0&&s.on?" zero":"")+(en>0&&en<3600?" low":"");
  var rk=W._rk; rk.textContent=""; var rs=s.rocks||[], now=srvNow(), alive=rs.filter(function(x){ return x[1]+s.life_s>now; });
  if(alive.length){ var old=Math.min.apply(null,alive.map(function(x){ return x[1]; }))+s.life_s-now;
    rk.appendChild(el("span",null,"🪨 "+alive.length+" "+L("patthar","rocks")+" · ⏳ "+hm(old)+" "+L("me gayab","left")));
    var h=el("span","hint","👆 "+L("tap karo","tap them")); h.addEventListener("click",function(){ if(SC) SC.panTo(SC.rockX()); }); rk.appendChild(h);
  } else rk.appendChild(el("span",null,"🪨 "+(s.working?L("Patthar nikal rahe hain…","Rocks are coming…"):L("Abhi koi patthar nahi","No rocks yet"))));
}
function dock(){
  var d=W._dock; d.textContent=""; var s=ST, en=enLeft();
  var m;
  if(s.on&&en<=0){ m=el("button","khmain feed","🍽 "+L("Khana khilao","Feed him")); m.addEventListener("click",function(){ hap("medium"); foodSheet(); }); }
  else if(s.on){ m=el("button","khmain stop","⏸ "+L("Aaram karne bhejo","Send to rest")); m.addEventListener("click",function(){ toggle(false); }); }
  else { m=el("button","khmain","▶ "+L("Khudai shuru karo","Start digging")); m.addEventListener("click",function(){ toggle(true); }); }
  m.type="button"; d.appendChild(m); W._main=m;
  var row=el("div","khrow"); d.appendChild(row);
  function rb(ic,txt,fn,badge){ var b=el("button","khrb"); b.type="button"; var i=new Image(); i.src=img(ic); i.alt=""; b.appendChild(i); b.appendChild(el("span",null,txt)); if(badge) b.appendChild(el("span","bd",String(badge))); b.addEventListener("click",function(){ hap(); fn(); }); row.appendChild(b); return b; }
  var fd=s.food||{}, nfood=(fd.free?1:0)+(fd.task||0)+(fd.friend||0);
  W._bFood=rb("kd_banana",L("Khana","Food"),foodSheet,nfood||null);
  W._bGame=rb("kd2_bomb",L("Todo","Smash"),gameAsk,s.chances||null);
  W._bWal=rb("kd_coin","Wallet",walletSheet,s.move&&s.move.ok?"✓":null);
  rb("kd_b_gold","Top 10",topSheet);
  rb("kd_b_flame",L("Badge","Badges"),badgeSheet,s.streak>1?s.streak:null);
}
function friendTip(){ var s=ST; if(!s) return; toast("⚡ "+s.speed+"x · "+L("Is mahine ke active dost: ","Active friends this month: ")+s.friends.active+" (+"+s.friends.pct+"% "+L("har dost","each")+") · ⛏ "+t(s.pick.t)+" +"+s.pick.pct+"%"); }

/* ------------------------------------------------------------ actions */
function toggle(on){
  if(busy) return; busy=true; hap("medium");
  api("/api/kh/start",{on:on}).then(function(r){ busy=false;
    if(!r||r.status!=="ok"){ failMsg(r); return; }
    apply(r); SFX.ui(on?"power":"pop");
    if(on&&r.hungry){ tip("😣 "+L("Gudda bhookha hai — pehle khana khilao","He's hungry — feed him first")); setTimeout(foodSheet,700); }
    else if(on) tip("⛏ "+L("Kaam shuru! Patthar nikalte rahenge","Digging! Rocks will keep coming"));
  }).catch(function(){ busy=false; toast("📶 "+L("Net check karo","Check your internet")); });
}
function feed(kind,nonce,after){
  api("/api/kh/feed",{kind:kind,nonce:nonce||""}).then(function(r){
    if(r&&r.status==="ok"){ apply(r); SFX.munch(); SFX.ui("success"); try{ A.notify("success"); }catch(e){}
      toast("🍽 +"+r.add_h+" "+L("ghante ka khana!","hours of food!")); if(SC) SC.eat(); if(after) after(true); return; }
    var s=r&&r.status, msg={full:L("Pet bhara hai (24 ghante tak)","He's full (max 24 h)"),used:L("Aaj ka free khana ho gaya","Today's free food is used"),
      no_task:L("Pehle ek naya task poora karo","Finish a new task first"),no_friend:L("Is mahine ka naya dost bulao","Invite a new friend this month"),
      limit:L("Aaj ke ad pure — kal phir","Today's ads are done"),early:L("Ad poora dekho","Watch the full ad"),expired:L("Ad ka time nikal gaya — phir try karo","Ad expired — try again")}[s];
    if(msg) toast(msg); else failMsg(r); if(after) after(false);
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
function closeBtn(close,txt){ return btn(txt||L("Band karo","Close"),"o wide",close); }
function foodSheet(){
  var s=ST; if(!s) return; var f=s.food;
  sheetWrap(function(sh,close){
    sh.appendChild(el("h3",null,"🍽 "+L("Gudde ka khana","Food for your miner")));
    sh.appendChild(el("p","mut",L("Jitna khana, utni der khudai (max 24 ghante).","More food = longer digging (max 24 h).")));
    var g=el("div","khfood"); sh.appendChild(g);
    function row(ic,title,sub,b){ var r=el("div","khfd"); var i=new Image(); i.src=img(ic); i.alt=""; r.appendChild(i); var d=el("div"); d.appendChild(el("b",null,title)); d.appendChild(el("small",null,sub)); r.appendChild(d); r.appendChild(b); g.appendChild(r); }
    row("kd_milk",L("Aaj ka free khana","Today's free meal"),"+"+f.free_h+L(" ghante · roz 1 baar","h · once a day"),
      f.free?btn(L("Lo","Take"),"g",function(){ feed("free",null,close); }):btn(L("Kal","Tomorrow"),"o",function(){ toast(L("Kal phir free khana milega","Free meal again tomorrow")); }));
    row("kd_banana",L("Ad dekho","Watch an ad"),"+"+f.ad_h+L(" ghante · aaj "," h · ")+f.ads_left+L(" bache"," left"),
      btn(f.ads_left>0?L("Dekho","Watch"):L("Kal","Tomorrow"),f.ads_left>0?"":"o",function(){ if(f.ads_left>0) feedAd(close); else toast(L("Aaj ke ad pure — kal phir","Today's ads are done")); }));
    row("kd_lunch",L("Task poora karo","Finish a task"),"+"+f.task_h+L(" ghante · har task"," h · per task"),
      f.task>0?btn(L("Khilao","Feed")+" ("+f.task+")","g",function(){ feed("task",null,close); }):btn(L("Task karo","Do a task"),"p",function(){ close(); if(W) W._close(); setTimeout(function(){ K.go("tasks"); },250); }));
    row("kd_biryani",L("Dost bulao","Invite a friend"),"+"+f.friend_h+L(" ghante + "," h + ")+s.friends.pct+L("% tez","% faster"),
      f.friend>0?btn(L("Khilao","Feed")+" ("+f.friend+")","g",function(){ feed("friend",null,close); }):btn(L("Bulao","Invite"),"p",function(){ K.share(); }));
    sh.appendChild(closeBtn(close));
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
    var b=btn(m.ok?("🪙 "+L("Wallet me badlo","Move to wallet")+" · "+fmt(s.pts_preview)+" pts"):L("Pehle upar ke kaam poore karo","Complete the steps above"),m.ok?"wide":"o wide",function(x){
      if(!m.ok) return; x.disabled=true;
      api("/api/kh/move").then(function(r){ x.disabled=false;
        if(r&&r.status==="ok"){ close(); coinPour(r.moved_pts); try{ A.notify("success"); }catch(e){} apply(r); }
        else if(r&&r.status==="rules") toast(L("Kuch kaam baaki hai","Some steps are left"));
        else if(r&&r.status==="today") toast(L("Aaj badal chuke — kal phir","Already moved today"));
        else failMsg(r);
      }).catch(function(){ x.disabled=false; toast("📶 "+L("Net check karo","Check your internet")); });
    });
    sh.appendChild(b);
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
    var pk=el("div","khfd"); pk.style.cssText="margin-top:10px;grid-template-columns:42px minmax(0,1fr)"; var pi=new Image(); pi.src=img("kd_pk_"+s.pick.k); pi.alt=""; pk.appendChild(pi); var pd=el("div");
    pd.appendChild(el("b",null,"⛏ "+t(s.pick.t)+" "+L("ki kulhadi","pickaxe")+" · +"+s.pick.pct+"%"));
    pd.appendChild(el("small",null,s.next_pick?(L("Agli: ","Next: ")+t(s.next_pick.t)+" @ "+fmt(s.next_pick.at)+" m (+"+s.next_pick.pct+"%)"):L("Sabse acchi kulhadi!","Best pickaxe!"))); pk.appendChild(pd); sh.appendChild(pk);
    var zn=el("p","mut",s.next_zone?(L("Agla zone: ","Next zone: ")+t(s.next_zone.t)+" @ "+fmt(s.next_zone.at)+" m"):L("Sabse gehra zone!","Deepest zone!")); zn.style.marginTop="8px"; sh.appendChild(zn);
    sh.appendChild(closeBtn(close));
  });
}
function topSheet(){
  sheetWrap(function(sh,close){
    sh.classList.add("khtop10"); sh.appendChild(el("h3",null,"🏆 "+L("Is hafte ke Top 10","This week's top 10")));
    var box=el("div","mut",L("Aa raha hai…","Loading…")); sh.appendChild(box);
    api("/api/kh/top").then(function(r){ box.textContent=""; if(!r||r.status!=="ok"){ box.textContent=L("Abhi list nahi khuli","Couldn't load the list"); return; }
      if(!r.rows.length){ box.textContent=L("Is hafte abhi koi nahi — pehle aap bano!","Nobody yet this week — be the first!"); return; }
      var ol=el("ol"); r.rows.forEach(function(x,i){ var li=el("li",x.me?"me":""); li.appendChild(el("span",null,["🥇","🥈","🥉"][i]||("#"+(i+1)))); li.appendChild(el("span",null,x.name)); li.appendChild(el("b",null,"🪙 "+fmt(x.sona))); ol.appendChild(li); }); box.appendChild(ol);
      box.appendChild(el("p","mut",L("Aapka is hafte: ","Your week: ")+fmt(r.me)+L(" Sona"," Gold")));
    }).catch(function(){ box.textContent=L("Net check karo","Check your internet"); });
    sh.appendChild(closeBtn(close));
  });
}
function helpSheet(){
  var s=ST||{};
  sheetWrap(function(sh,close){
    sh.classList.add("khhelp");
    sh.appendChild(el("h3",null,"⛏ "+L("Khadaan kaise chalti hai","How the mine works")));
    [L("▶ Start dabao — gudda khud khudai karta hai.","▶ Tap Start — he digs by himself."),
     L("🪨 Khudai se patthar nikalte hain. Har patthar = ","🪨 Digging brings rocks. Each rock = ")+(s.rock_sona||10)+L(" Sona (sone wala = "," Gold (golden one = ")+(s.gold_sona||30)+")",
     L("👆 Patthar par tap karo. Ungli se gufa ko idhar-udhar khiskao.","👆 Tap the rocks. Drag to look around the cave."),
     L("⏳ Patthar 8 ghante baad gayab — time par aana!","⏳ Rocks vanish after 8 hours — come back in time!"),
     L("🍽 Khana = kaam ka time: roz 8 ghante free, ad 2, task 4, dost 8.","🍽 Food = digging time: 8 h free daily, ad 2, task 4, friend 8."),
     L("⚡ Is mahine ke har active dost se +10% tez.","⚡ +10% speed per active friend this month."),
     L("🌋 Gehrai badhe to naya zone: Mitti → Patthar → Koyla → Chandi → Sona → Heera → Lava.","🌋 Go deeper for new zones: Soil → Stone → Coal → Silver → Gold → Diamond → Lava."),
     L("💥 Patthar Todo: 30 sec ka game — 1 giveaway chance lagta hai.","💥 Rock Smash: 30-sec game — costs 1 giveaway chance.")
    ].forEach(function(x){ sh.appendChild(el("p",null,x)); });
    sh.appendChild(el("p","mut",L("Points sirf loyalty inaam hain · 18+ · Telegram / Google iske sponsor nahi.","Points are a loyalty reward only · 18+ · Not sponsored by Telegram / Google.")));
    var bt=el("div"); bt.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px";
    var g1=btn("🧭 "+L("Guide dobara","Replay guide"),"o",function(){ close(); setTimeout(tour,250); }); var g2=btn(L("Samajh gaya","Got it"),"",close);
    bt.appendChild(g1); bt.appendChild(g2); sh.appendChild(bt);
  });
}

/* ------------------------------------------------------------ patthar tap → collect (batch, server ginta hai) */
function onRockTap(id,sx,sy,gold){
  if(Q.indexOf(id)>=0) return;
  Q.push(id); GOT[id]=Date.now(); hap("light"); SFX.crack(); setTimeout(SFX.coin,90);
  var v=gold?(ST.gold_sona||30):(ST.rock_sona||10); ST.sona+=v; ST.rocks=(ST.rocks||[]).filter(function(x){ return x[0]!==id; });
  flyCoin(sx,sy,v); if(W&&W._sonaChip){ W._sonaChip.querySelector("b").textContent=fmt(ST.sona); W._sonaChip.classList.remove("pop"); void W._sonaChip.offsetWidth; W._sonaChip.classList.add("pop"); }
  clearTimeout(QT); QT=setTimeout(flush,Q.length>=50?200:FLUSH_MS); hudTick();
  if(gold&&SC) SC.joy();
}
function flush(){
  clearTimeout(QT); if(!Q.length) return; var ids=Q.splice(0,60);
  api("/api/kh/collect",{ids:ids}).then(function(r){
    if(r&&r.status==="ok"){ ST.sona=r.sona; if(W&&W._sonaChip) W._sonaChip.querySelector("b").textContent=fmt(r.sona); var miss=ids.length-(r.ids||[]).length; if(miss>0) setTimeout(function(){ refresh(true); },1500); }
    else if(r&&(r.status==="busy"||r.status==="error")){ Q=ids.concat(Q); QT=setTimeout(flush,6000); return; }
    else setTimeout(function(){ refresh(true); },800);
    if(Q.length) QT=setTimeout(flush,400);
  }).catch(function(){ Q=ids.concat(Q); QT=setTimeout(flush,5000); });
}
function flyCoin(x,y,v){
  if(!W) return; var f=W._fly; var i=new Image(); i.src=img("kd_coin"); i.alt=""; i.style.left=x+"px"; i.style.top=y+"px"; f.appendChild(i);
  var pl=el("div","pl","+"+v); pl.style.left=(x-12)+"px"; pl.style.top=(y-30)+"px"; f.appendChild(pl); setTimeout(function(){ pl.remove(); },1000);
  var tg=W._sonaChip?W._sonaChip.getBoundingClientRect():{left:30,top:60,width:20,height:20};
  requestAnimationFrame(function(){ i.style.transform="translate("+(tg.left+14-x)+"px,"+(tg.top+tg.height/2-y)+"px) scale(.6)"; i.style.opacity="0.2"; });
  setTimeout(function(){ i.remove(); },760);
}

/* ------------------------------------------------------------ 🎬 Gufa — saamne se dikhti (7 zone), gudda, roshni, kan */
/* Duniya = zone tasveer ke pixel (1672 x 941). Har frame: [x, w, h, pairX, pairY, lampX, lampY, (nokX, nokY)] */
var MF={"walk":{"src":"kd2_walk","f":[[0,193,350,98.1,350.4,144.9,21.8],[197,181,355,95.3,355.1,141.8,21.5],[382,187,351,95.3,350.9,141.0,21.5],[573,183,353,98.1,352.8,141.6,21.5]]},"dig":{"src":"kd2_dig","f":[[0,201,432,90.3,432.5,186.6,111.1],[205,202,417,87.0,417.2,162,110],[411,227,302,94.0,302.5,207.3,55.1,200.2,297.6],[642,222,354,86.2,354.1,135.6,23.4]]},"joy":{"src":"kd2_joy","f":[[0,185,293,87.0,292.6,128,20],[189,157,384,57.6,383.5,107.1,78.9],[350,201,349,92.7,348.8,140.4,20.0]]},"guide":{"src":"kd2_guide","f":[[0,175,418,81.4,418.2,134.6,22.1],[179,195,418,82.7,417.7,90.4,16.7],[378,196,417,103.1,416.6,106.0,28.6],[578,177,418,86.3,418.2,129.8,26.1]]},"eat":{"src":"kd2_eat","f":[[0,192,242,136.8,242.2,125.0,17.1],[196,183,242,129.1,242.5,114.2,17.2]]},"hungry":{"src":"kd2_hungry","f":[[0,253,251,141.3,250.6,190.7,36.9],[257,248,234,146.5,233.6,196.0,57.5]]},"sleep":{"src":"kd2_sleep","f":[[0,401,222,72.7,221.8,94.3,22.4],[405,401,222,72.7,221.8,94.6,22.4]]}};
var WW=1672, WH=941, VT=110, VB=941, KS=0.85;
var ZK=["mitti","patthar","koyla","chandi","sona","heera","lava"];
function zIdx(k){ var i=ZK.indexOf(k); return i<0?0:i; }
var SP={dig:[1330,842], eat:[985,744], bed:[262,778]};
var LAMPS=[[343,280],[810,180],[1238,281]], FIRE=[826,552];
var HELP=[[1172,770,.6],[1478,794,.6],[1060,756,.56],[1566,814,.62],[952,746,.54]];
var HCAMP=[[690,712,.55],[1060,724,.55],[620,744,.56],[1120,752,.57],[880,742,.55]];
var HUE=[0,140,28,185,330];            // saathi guddon ki hoodie: laal, hara, narangi, firozi, gulabi
var ZIMG={};
function loadImg(src){ return new Promise(function(res){ var i=new Image(); i.decoding="async"; var to=setTimeout(function(){ res(null); },20000);
  i.onload=function(){ clearTimeout(to); res(i); }; i.onerror=function(){ clearTimeout(to); res(null); }; i.src=src; }); }
function zoneImg(i){ if(!ZIMG[i]) ZIMG[i]=loadImg(img("kd2_z"+i)); return ZIMG[i]; }
var IMG=null;
function loadStage(zk){
  var zi=zIdx(zk), names={dig:"kd2_dig",walk:"kd2_walk",eat:"kd2_eat",sleep:"kd2_sleep",hungry:"kd2_hungry",joy:"kd2_joy",guide:"kd2_guide",rock:"kd2_rock",rockg:"kd2_rockg",fx:"kd2_fx",ban:"kd_banana"};
  var keys=Object.keys(names), base=IMG?Promise.resolve(IMG):Promise.all(keys.map(function(k){ return loadImg(img(names[k])); })).then(function(a){ var o={}; keys.forEach(function(k,i){ o[k]=a[i]; }); return o; });
  return Promise.all([base,zoneImg(zi)]).then(function(r){ var o=r[0]; if(!o||!o.dig||!r[1]) return null; IMG=o; o.zone=r[1]; o.zi=zi;
    if(zi<6) setTimeout(function(){ zoneImg(zi+1); },4000);   // agla zone pehle se tayaar
    return o; });
}
function glowSprite(rgb){ var c=document.createElement("canvas"); c.width=c.height=128; var x=c.getContext("2d"), g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,"rgba("+rgb+",1)"); g.addColorStop(0.35,"rgba("+rgb+",0.45)"); g.addColorStop(1,"rgba("+rgb+",0)"); x.fillStyle=g; x.fillRect(0,0,128,128); return c; }
function recolor(src,hue){   /* sirf baingani hoodie ka rang badlo — chehra/topi wahi */
  var c=document.createElement("canvas"); c.width=src.naturalWidth||src.width; c.height=src.naturalHeight||src.height; var x=c.getContext("2d"); x.drawImage(src,0,0);
  try{ var d=x.getImageData(0,0,c.width,c.height), p=d.data;
    for(var i=0;i<p.length;i+=4){ if(p[i+3]<10) continue; var r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255, mx=Math.max(r,g,b), mn=Math.min(r,g,b), dl=mx-mn; if(dl<0.12||mx<0.12) continue;
      var h=mx===r?((g-b)/dl)%6:(mx===g?(b-r)/dl+2:(r-g)/dl+4); h*=60; if(h<0) h+=360; if(h<245||h>300) continue;
      var nh=(hue/60)%6, s=dl/mx, v=mx, cc=v*s, X=cc*(1-Math.abs(nh%2-1)), m=v-cc, rr,gg,bb, k=Math.floor(nh);
      if(k===0){rr=cc;gg=X;bb=0;}else if(k===1){rr=X;gg=cc;bb=0;}else if(k===2){rr=0;gg=cc;bb=X;}else if(k===3){rr=0;gg=X;bb=cc;}else if(k===4){rr=X;gg=0;bb=cc;}else{rr=cc;gg=0;bb=X;}
      p[i]=(rr+m)*255; p[i+1]=(gg+m)*255; p[i+2]=(bb+m)*255; }
    x.putImageData(d,0,0); }catch(e){}
  return c;
}
function kS(y){ return Math.max(0.7,1+(y-842)*0.0018); }               // gehrai: peeche chhota, aage bada
function rS(y){ return 0.55+Math.max(0,Math.min(1,(y-705)/220))*0.6; }
function makeStage(cv,I){
  var ctx=cv.getContext("2d"), DPR=Math.min(window.devicePixelRatio||1,2), SW=1, SH=1, s=1, vw=1, topY=0, MAXP=240;
  var G={warm:glowSprite("255,190,110"),fire:glowSprite("255,120,40"),gold:glowSprite("255,215,90"),white:glowSprite("255,246,220"),cyan:glowSprite("120,220,255"),red:glowSprite("255,70,30"),silver:glowSprite("220,235,255")};
  var vig=null, bg=I.zone, bgOld=null, fadeT=0, zi=I.zi, HD=[], HE=[];
  var camX=SP.dig[0], camV=0, camT=null, follow=false, shake=0, down=null, alive=true, raf=0, last=0, slowN=0, dtLast=0.016;
  function clampX(x){ return Math.max(vw/2,Math.min(WW-vw/2,x)); }
  function wx2s(x){ return (x-camX)*s+SW/2; } function wy2s(y){ return topY+(y-VT)*s; }
  function size(){ var b=cv.getBoundingClientRect(); SW=Math.max(1,b.width); SH=Math.max(1,b.height); cv.width=Math.round(SW*DPR); cv.height=Math.round(SH*DPR);
    var dockH=(W&&W._dock)?W._dock.getBoundingClientRect().height:150, hb=(W&&W._rk)?W._rk.getBoundingClientRect().bottom+4:SH*0.24;
    topY=Math.min(hb,SH*0.32); var avail=SH-Math.min(dockH,SH*0.36)-topY; s=Math.max(avail/(VB-VT), SW/WW, 0.25); vw=SW/s;
    if(topY+(VB-VT)*s>SH) topY=Math.max(0,SH-(VB-VT)*s);
    vig=document.createElement("canvas"); vig.width=Math.max(2,Math.round(SW/2)); vig.height=Math.max(2,Math.round(SH/2)); var vx=vig.getContext("2d"), g=vx.createRadialGradient(vig.width/2,vig.height*0.55,Math.min(vig.width,vig.height)*0.28,vig.width/2,vig.height*0.55,Math.max(vig.width,vig.height)*0.75);
    g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(3,1,8,0.55)"); vx.fillStyle=g; vx.fillRect(0,0,vig.width,vig.height);
    camX=clampX(camX); }
  size(); var ro=null; try{ ro=new ResizeObserver(function(){ size(); }); ro.observe(cv); }catch(e){ window.addEventListener("resize",size); }
  setTimeout(size,600);
  // ---- gudda ki haalat
  function want(){ if(!ST) return "camp"; if(ST.on&&enLeft()>0) return "dig"; return ST.on?"hun":"camp"; }
  var w0=want(), kx, ky, kmode="idle", kflip=false, swingT=0, hits=0, eatT=0, joyT=0, lastJoy=0, campStage="bed", campT=0, lastW=w0, walkT=0, wakeA=0;
  if(w0==="camp"){ kx=SP.bed[0]; ky=SP.bed[1]; kmode="sleep"; camX=clampX(SP.bed[0]+200); } else { kx=SP.dig[0]; ky=SP.dig[1]; camX=clampX(SP.dig[0]-40); }
  // ---- patthar
  var rocks={}, seen=null, dying=[];
  function rockPos(id){ var y=708+hsh(id,3)*215, f=(y-708)/215, x0=330-300*f, x1=1390+250*f, x=x0+(x1-x0)*hsh(id,1);
    if(x<560&&y<808) y+=95; if(x>680&&x<990&&y<740) y+=55; if(Math.abs(x-SP.dig[0])<120&&Math.abs(y-SP.dig[1])<48) x-=170;
    return {x:x,y:y,sc:rS(y),rot:(hsh(id,4)-0.5)*0.5,fl:hsh(id,5)<0.5}; }
  function tipXY(){ var f=MF.dig.f[2]; return [SP.dig[0]+(f[7]-f[3])*KS, SP.dig[1]-(f[4]-f[8])*KS]; }
  function sync(st,prev){
    var have={}, first=!seen; seen=seen||{};
    (st.rocks||[]).forEach(function(r){ var id=r[0]; have[id]=1; if(rocks[id]||Q.indexOf(id)>=0||GOT[id]) return; var p=rockPos(id); p.id=id; p.gold=!!r[3]; p.born=r[1];
      if(!first&&!seen[id]&&!rv()){ var tp=tipXY(); p.fly=0; p.fx=tp[0]; p.fy=tp[1]; p.delay=Math.random()*0.9; } rocks[id]=p; seen[id]=1; });
    for(var k in rocks){ if(!have[k]){ var r=rocks[k]; if(!GOT[k]&&r.fly==null) dying.push({x:r.x,y:r.y,sc:r.sc,gold:r.gold,t:0,rot:r.rot,fl:r.fl}); delete rocks[k]; } }
    var nh=Math.min(5,st.helpers||0); while(HD.length<nh){ HD.push(recolor(I.dig,HUE[HD.length])); HE.push(recolor(I.eat,HUE[HE.length])); }
    var nz=zIdx(st.zone&&st.zone.k); if(nz!==zi&&!first) zoneChange(nz); else if(first) zi=nz;
  }
  function zoneChange(nz){
    var old=zi; zi=nz; zoneImg(nz).then(function(im){ if(!im||!alive) return; bgOld=bg; bg=im; fadeT=1; });
    shake=16; SFX.rumble(); hap("heavy");
    for(var i=0;i<50;i++) add({k:"ch",x:camX+(Math.random()-0.5)*vw,y:VT-20+Math.random()*80,vx:(Math.random()-0.5)*120,vy:60+Math.random()*200,l:2+Math.random(),L:3,r:4+Math.random()*10,rot:Math.random()*6,vr:(Math.random()-0.5)*10,c:i%3?"#5d4a3c":"#7d6656",floor:760+Math.random()*170});
    if(W) zoneTitle(nz,old);
  }
  function rockX(){ var best=null; for(var k in rocks){ var r=rocks[k]; if(best===null||Math.abs(r.x-camX)>Math.abs(best-camX)) best=r.x; } return best===null?camX:best; }
  // ---- kan (particles)
  var P=[];
  function add(o){ if(P.length<MAXP) P.push(o); }
  function sparks(x,y,n,col){ for(var i=0;i<n;i++){ var a=-Math.PI*0.95+Math.random()*Math.PI*0.9, v=240+Math.random()*480; add({k:"sp",x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0.25+Math.random()*0.3,L:0.55,c:col||"255,210,120"}); } }
  function chips(x,y,n,gold){ for(var i=0;i<n;i++){ var a=-Math.PI*0.9+Math.random()*Math.PI*0.8, v=150+Math.random()*330; add({k:"ch",x:x,y:y,vx:Math.cos(a)*v-40,vy:Math.sin(a)*v,l:1.1+Math.random()*0.6,L:1.6,r:3+Math.random()*7,rot:Math.random()*6,vr:(Math.random()-0.5)*14,c:gold&&i%2?"#f5c542":(i%3?"#6b5646":"#8b7563"),floor:Math.min(935,y+10+Math.random()*60)}); } }
  function fxAt(row,x,y,size,dur){ add({k:"fx",row:row,x:x,y:y,sz:size,l:dur||0.55,L:dur||0.55}); }
  function zzz(x,y){ add({k:"zz",x:x,y:y,vx:16,vy:-36,l:2.4,L:2.4,t:Math.random()<0.4?"Z":"z"}); }
  var motes=[]; (function(){ var r=mulberry32(9); for(var i=0;i<80;i++) motes.push({x:r()*WW,y:150+r()*620,p:r()*6,s:0.4+r()*1.2}); })();
  var twk=[]; (function(){ var r=mulberry32(21); for(var i=0;i<46;i++){ var side=r()<0.5; twk.push({x:side?r()*300:1380+r()*292,y:60+r()*620,p:r()*6,s:0.6+r()}); } for(var j=0;j<14;j++) twk.push({x:420+r()*830,y:70+r()*230,p:r()*6,s:0.5+r()*0.6}); })();
  // ---- ungli: khiskao + tap
  function pdown(e){ down={x:e.clientX,y:e.clientY,t:Date.now(),last:e.clientX,lt:Date.now(),moved:0}; camT=null; camV=0; follow=false; try{ cv.setPointerCapture(e.pointerId); }catch(_){} }
  function pmove(e){ if(!down) return; var dx=e.clientX-down.last; down.moved=Math.max(down.moved,Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y));
    camX=clampX(camX-dx/s); var dt=Math.max(1,Date.now()-down.lt); camV=-dx/s/dt*16; down.last=e.clientX; down.lt=Date.now(); }
  function pup(e){ if(!down) return; var d=down; down=null; if(d.moved<12&&Date.now()-d.t<600) tap(e.clientX,e.clientY); }
  cv.addEventListener("pointerdown",pdown); cv.addEventListener("pointermove",pmove); cv.addEventListener("pointerup",pup); cv.addEventListener("pointercancel",function(){ down=null; });
  function tap(cx,cy){ var b=cv.getBoundingClientRect(), x=(cx-b.left-SW/2)/s+camX, y=(cy-b.top-topY)/s+VT, best=null, bd=1e9;
    for(var k in rocks){ var r=rocks[k]; if(r.fly!=null) continue; var rr=31*r.sc, dd=Math.hypot(x-r.x,(y-(r.y-rr*0.7))*1.1); if(dd<rr*1.4+14/s&&dd<bd){ bd=dd; best=r; } }
    if(!best) return; var id=best.id, gold=best.gold; delete rocks[id];
    chips(best.x,best.y-26*best.sc,10,gold); fxAt(gold?1:0,best.x,best.y-26*best.sc,gold?150:110,gold?0.6:0.5); if(gold) sparks(best.x,best.y-30,12,"255,220,90");
    onRockTap(id,cx,cy,gold); }
  // ---- sprite banana
  function spr(sheet,anim,i,x,y,sc,flip,alpha,lift){ var f=MF[anim].f[i], k=KS*sc, dx=wx2s(x), dy=wy2s(y-(lift||0));
    ctx.save(); ctx.globalAlpha=alpha==null?1:alpha; ctx.translate(dx,dy); if(flip) ctx.scale(-1,1);
    ctx.drawImage(sheet,f[0],0,f[1],f[2],-f[3]*k*s,-f[4]*k*s,f[1]*k*s,f[2]*k*s); ctx.restore(); }
  function shadow(x,y,w,a){ ctx.fillStyle="rgba(0,0,0,"+(a||0.32)+")"; ctx.beginPath(); ctx.ellipse(wx2s(x),wy2s(y)-2*s,w*s,w*0.16*s,0,0,Math.PI*2); ctx.fill(); }
  function digFrame(ph){ return ph<0.34?0:ph<0.46?1:ph<0.72?2:3; }
  function spd(){ return Math.min(1.6,Math.sqrt(Math.max(0.5,ST&&ST.speed||1))); }
  var tt=0, nextFireS=0, nextDrip=5, nextSnore=1.5, lastZ=0;
  function target(w){ if(w==="dig"||w==="hun") return SP.dig; return campStage==="eat"?SP.eat:SP.bed; }
  function step(dt){
    tt+=dt; var w=want();
    if(w!==lastW){ if(w==="camp"){ campStage="eat"; campT=6; } follow=!down&&Math.abs(camX-kx)<vw*0.6; lastW=w; }
    var tg=target(w), dx=tg[0]-kx, dy=tg[1]-ky, dist=Math.hypot(dx,dy);
    if((kmode==="sleep"||kmode==="wake")&&w!=="camp"){ wakeA+=dt*2.5; if(wakeA<1){ kmode="wake"; } else { wakeA=0; kmode="walk"; } }
    if(kmode!=="wake"){
      if(dist>4){ var sp_=380*dt; kx+=dx/dist*Math.min(dist,sp_); ky+=dy/dist*Math.min(dist,sp_); kflip=dx<0; kmode="walk"; walkT+=dt; if(Math.floor(walkT*5)!==Math.floor((walkT-dt)*5)){ fxAt(0,kx,ky,40,0.45); SFX.step(); } }
      else { kx=tg[0]; ky=tg[1];
        if(w==="dig") kmode=eatT>0?"eat":(joyT>0?"joy":"dig");
        else if(w==="hun") kmode=eatT>0?"eat":"hungry";
        else if(campStage==="eat"){ kmode="eat"; campT-=dt; if(campT<=0) campStage="bed"; }
        else kmode="sleep"; }
    }
    if(follow&&!down){ camX+=(clampX(kx+(kmode==="sleep"?200:-40))-camX)*Math.min(1,dt*2.4); if((kmode==="dig"||kmode==="sleep"||kmode==="hungry")&&Math.abs(camX-clampX(kx+(kmode==="sleep"?200:-40)))<4) follow=false; }
    if(eatT>0) eatT-=dt; if(joyT>0) joyT-=dt;
    if(kmode==="dig"){ var cyc=1.0/spd(), ph=(swingT%cyc)/cyc; swingT+=dt; var ph2=(swingT%cyc)/cyc;
      if((ph<0.46&&ph2>=0.46)||(ph2<ph&&ph<0.46)){
        var tp=tipXY(), pk=ST&&ST.pick&&ST.pick.k; hits++;
        sparks(tp[0],tp[1],rv()?3:14,pk==="heera"?"150,230,255":pk==="sona"?"255,220,90":"255,205,110"); chips(tp[0],tp[1],rv()?2:6,pk==="sona"); fxAt(0,tp[0],tp[1]+4,90,0.5);
        shake=Math.min(8,shake+4); SFX.pick(Math.abs(camX-kx)<vw*0.8); if(hits%4===0&&Math.abs(camX-kx)<vw) hap("light"); } }
    if(kmode==="sleep"&&tt-lastZ>1.1){ lastZ=tt; zzz(SP.bed[0]-10,SP.bed[1]-190); }
    nextFireS-=dt; if(nextFireS<=0){ nextFireS=0.12+Math.random()*0.2; add({k:"em",x:FIRE[0]+(Math.random()-0.5)*50,y:FIRE[1]+40,vx:(Math.random()-0.5)*30,vy:-60-Math.random()*90,l:1.4+Math.random(),L:2.4,r:1.5+Math.random()*2}); if(Math.abs(camX-FIRE[0])<vw*0.7&&Math.random()<0.5) SFX.fire(); }
    if(zi===6&&Math.random()<dt*6) add({k:"em",x:Math.random()<0.5?Math.random()*300:1380+Math.random()*290,y:600+Math.random()*200,vx:(Math.random()-0.5)*20,vy:-40-Math.random()*60,l:2+Math.random(),L:3,r:1.2+Math.random()*1.8});
    nextDrip-=dt; if(nextDrip<=0){ nextDrip=6+Math.random()*9; SFX.drip(); }
    if(kmode==="sleep"){ nextSnore-=dt; if(nextSnore<=0){ nextSnore=3.4; if(Math.abs(camX-SP.bed[0])<vw) SFX.snore(); } }
    for(var i=P.length-1;i>=0;i--){ var p=P[i]; p.l-=dt; if(p.l<=0){ P.splice(i,1); continue; }
      if(p.k==="sp"){ p.vy+=900*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; }
      else if(p.k==="ch"){ p.vy+=1500*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.vr*dt; if(p.y>p.floor){ p.y=p.floor; p.vy*=-0.3; p.vx*=0.55; p.vr*=0.5; } }
      else if(p.k==="fx"){ }
      else { p.x+=(p.vx+Math.sin(tt*2+p.y*0.02)*12)*dt; p.y+=p.vy*dt; } }
    for(var k in rocks){ var r=rocks[k]; if(r.fly==null) continue; if(r.delay>0){ r.delay-=dt; continue; } r.fly+=dt/0.8; if(r.fly>=1){ r.fly=null; fxAt(0,r.x,r.y,70,0.5); chips(r.x,r.y-8,3,r.gold); if(Math.abs(camX-r.x)<vw*0.7) SFX.crack(); } }
    for(var d=dying.length-1;d>=0;d--){ dying[d].t+=dt; if(dying[d].t>=0.7) dying.splice(d,1); else if(dying[d].t-dt<0.35&&dying[d].t>=0.35) fxAt(0,dying[d].x,dying[d].y-20,100,0.55); }
    if(fadeT>0){ fadeT-=dt/0.9; if(fadeT<=0){ fadeT=0; bgOld=null; } }
    if(!down&&!follow){ if(camT!=null){ camX+=(camT-camX)*Math.min(1,dt*3.5); if(Math.abs(camT-camX)<2) camT=null; } else if(Math.abs(camV)>0.05){ camX=clampX(camX+camV); camV*=0.92; } }
    camX=clampX(camX); shake*=Math.pow(0.0009,dt);
  }
  function glow(G_,x,y,r,a){ if(a<=0.003) return; ctx.globalAlpha=a; ctx.drawImage(G_,wx2s(x)-r*s,wy2s(y)-r*s,r*2*s,r*2*s); }
  function bgDraw(im,a){ if(!im) return; ctx.globalAlpha=a; var x0=camX-vw/2, k=(im.naturalWidth||WW)/WW; ctx.drawImage(im,x0*k,0,vw*k,(im.naturalHeight||WH),0,wy2s(0),SW,WH*s); ctx.globalAlpha=1; }
  function kidDraw(){
    var sc=kS(ky);
    // saathi gudde
    var nh=Math.min(5,ST&&ST.helpers||0, HD.length);
    for(var i=0;i<nh;i++){ if(lastW==="dig"){ var hp=HELP[i], cyc=1.12, ph=((tt+i*0.37)%cyc)/cyc, fi=digFrame(ph); shadow(hp[0],hp[1],60*hp[2]); spr(HD[i],"dig",fi,hp[0],hp[1],hp[2],i%2===1,0.97);
        var pph=((tt-dtLast+i*0.37)%cyc)/cyc; if(pph<0.46&&ph>=0.46&&Math.abs(camX-hp[0])<vw*0.7){ var f=MF.dig.f[2], k2=hp[2]*KS*(i%2===1?-1:1); fxAt(0,hp[0]+(f[7]-f[3])*k2,hp[1]-(f[4]-f[8])*hp[2]*KS,50,0.45); } }
      else { var hc=HCAMP[i]; shadow(hc[0],hc[1],55*hc[2]); spr(HE[i],"eat",Math.floor(tt*1.6+i)%2,hc[0],hc[1],hc[2],hc[0]<FIRE[0],0.97); } }
    if(kmode==="sleep"||kmode==="wake"){ var br=1+Math.sin(tt*1.6)*0.012, fi2=Math.floor(tt/1.7)%2; ctx.save(); var bx=wx2s(SP.bed[0]), by=wy2s(SP.bed[1]); ctx.translate(bx,by); ctx.scale(1,br); ctx.translate(-bx,-by);
        spr(I.sleep,"sleep",fi2,SP.bed[0],SP.bed[1],kS(SP.bed[1]),false,1-wakeA); ctx.restore(); if(wakeA>0) spr(I.walk,"walk",0,SP.bed[0]+40,SP.bed[1]+6,kS(SP.bed[1]),false,wakeA); return; }
    shadow(kx+6,ky,78*sc);
    if(kmode==="walk"){ spr(I.walk,"walk",Math.floor(walkT*7)%4,kx,ky,sc,kflip,1,Math.abs(Math.sin(walkT*11))*3); }
    else if(kmode==="eat"){ spr(I.eat,"eat",Math.floor(tt*1.6)%2,kx,ky,sc,false,1); }
    else if(kmode==="hungry"){ spr(I.hungry,"hungry",Math.floor(tt/1.4)%2,kx,ky,sc*1.02,false,1); }
    else if(kmode==="joy"){ var jt=1.4-joyT, fj=jt<0.35?0:jt<0.9?1:2, lift=fj===1?Math.sin((jt-0.35)/0.55*Math.PI)*70:0; spr(I.joy,"joy",fj,kx,ky,sc,false,1,lift); }
    else { var cyc=1.0/spd(), ph=(swingT%cyc)/cyc, fi=digFrame(ph); spr(I.dig,"dig",fi,kx,ky,sc,false,1);
      if(fi===1){ ctx.save(); ctx.globalCompositeOperation="lighter"; ctx.strokeStyle="rgba(255,240,210,0.32)"; ctx.lineWidth=9*s; ctx.lineCap="round"; ctx.beginPath(); ctx.arc(wx2s(kx+60),wy2s(ky-200),170*s,-1.7,0.25); ctx.stroke(); ctx.restore(); } }
  }
  function lampXY(){ var anim,fi,flip=false; if(kmode==="walk"){ anim="walk"; fi=Math.floor(walkT*7)%4; flip=kflip; } else if(kmode==="dig"){ anim="dig"; var cyc=1.0/spd(); fi=digFrame((swingT%cyc)/cyc); } else if(kmode==="hungry"){ anim="hungry"; fi=0; } else if(kmode==="eat"){ anim="eat"; fi=0; } else return null;
    var f=MF[anim].f[fi]; if(f[5]<0) return null; var k=KS*kS(ky); return [kx+(f[5]-f[3])*k*(flip?-1:1), ky-(f[4]-f[6])*k, flip?-1:1, anim==="dig"&&fi===2]; }
  function draw(){
    var sx=(Math.random()-0.5)*shake, sy=(Math.random()-0.5)*shake;
    ctx.setTransform(DPR,0,0,DPR,sx*DPR,sy*DPR); ctx.globalCompositeOperation="source-over"; ctx.globalAlpha=1;
    ctx.fillStyle="#080503"; ctx.fillRect(-20,-20,SW+40,SH+40);
    if(bgOld&&fadeT>0){ bgDraw(bgOld,1); bgDraw(bg,1-fadeT); } else bgDraw(bg,1);
    var gb=wy2s(WH); if(gb<SH){ var gg=ctx.createLinearGradient(0,gb-20,0,SH); gg.addColorStop(0,"rgba(10,6,4,0)"); gg.addColorStop(0.3,"#120a06"); gg.addColorStop(1,"#070403"); ctx.fillStyle=gg; ctx.fillRect(0,gb-20,SW,SH-gb+40); }
    var now=srvNow(), life=ST?ST.life_s:28800, list=[];
    for(var k in rocks) list.push(rocks[k]); list.sort(function(a,b){ return a.y-b.y; });
    var kdy=(kmode==="sleep"||kmode==="wake")?SP.bed[1]:ky, kidDone=false;
    for(var i=0;i<list.length;i++){ var r=list[i]; if(!kidDone&&r.y>kdy){ kidDraw(); kidDone=true; }
      var im=r.gold?I.rockg:I.rock; if(!im) continue; var rw=62*r.sc, rh=im.height*rw/im.width, x=r.x, y=r.y, a=1;
      if(r.fly!=null){ if(r.delay>0) continue; var p=r.fly, e=1-Math.pow(1-p,2); x=r.fx+(r.x-r.fx)*e; y=r.fy+(r.y-r.fy)*p-Math.sin(p*Math.PI)*170; }
      var left=r.born+life-now; if(left<3600) a=0.6+0.4*Math.abs(Math.sin(tt*3));
      ctx.save(); ctx.globalAlpha=a; ctx.translate(wx2s(x),wy2s(y)); ctx.fillStyle="rgba(0,0,0,0.33)"; ctx.beginPath(); ctx.ellipse(0,-2*s,rw*0.46*s,rw*0.12*s,0,0,Math.PI*2); ctx.fill();
      ctx.rotate(r.rot); if(r.fl) ctx.scale(-1,1); ctx.drawImage(im,-rw/2*s,-rh*0.94*s,rw*s,rh*s); ctx.restore();
      if(r.gold&&r.fly==null){ ctx.globalCompositeOperation="lighter"; glow(G.gold,x+(hsh(r.id,6)-0.5)*24,y-rh*0.5,34*r.sc,0.12+0.1*Math.max(0,Math.sin(tt*2.2+r.id))); ctx.globalCompositeOperation="source-over"; ctx.globalAlpha=1; } }
    if(!kidDone) kidDraw();
    // tootte patthar (8 ghante wale)
    dying.forEach(function(d){ var im=d.gold?I.rockg:I.rock; if(!im) return; var rw=62*d.sc, rh=im.height*rw/im.width, q=d.t/0.7;
      ctx.save(); ctx.globalAlpha=1-q; ctx.translate(wx2s(d.x),wy2s(d.y)); ctx.rotate(d.rot+(Math.random()-0.5)*0.15*(1-q)); ctx.scale(1+q*0.2,1-q*0.6); ctx.drawImage(im,-rw/2*s,-rh*0.94*s,rw*s,rh*s); ctx.restore(); });
    // kela / bhookh bubble
    if(eatT>0&&I.ban&&kmode!=="eat"){ var ba=Math.min(1,eatT*1.5); ctx.globalAlpha=ba; ctx.drawImage(I.ban,wx2s(kx+30)-34*s,wy2s(ky-330-(1-eatT/3)*50)-34*s,68*s,68*s); ctx.globalAlpha=1; }
    if(kmode==="hungry"||(ST&&ST.on&&want()==="hun"&&kmode!=="walk")){ var hb=Math.sin(tt*2.4)*6, bx2=kx+90, by2=ky-300+hb;
      ctx.fillStyle="rgba(255,255,255,0.93)"; ctx.beginPath(); ctx.arc(wx2s(bx2),wy2s(by2),40*s,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(wx2s(bx2-34),wy2s(by2+48),9*s,0,Math.PI*2); ctx.fill();
      if(I.ban) ctx.drawImage(I.ban,wx2s(bx2)-28*s,wy2s(by2)-28*s,56*s,56*s);
      var word=L("Bhookh lagi…","So hungry…"); ctx.font="900 "+Math.max(10,Math.round(26*s))+"px system-ui,sans-serif"; ctx.textAlign="center"; ctx.textBaseline="alphabetic";
      var tw=ctx.measureText(word).width, sxw=wx2s(kx)-tw/2;
      for(var c=0;c<word.length;c++){ var ch=word[c], cw=ctx.measureText(ch).width, sag=Math.min(18,c*1.8)*s+Math.sin(tt*2+c*0.6)*3*s;
        ctx.save(); ctx.translate(sxw+cw/2,wy2s(ky-372)+sag); ctx.rotate(Math.sin(tt*1.5+c)*0.12+c*0.012); ctx.lineWidth=4*s; ctx.strokeStyle="rgba(30,10,0,.75)"; ctx.strokeText(ch,0,0); ctx.fillStyle="#ffd36b"; ctx.fillText(ch,0,0); ctx.restore(); sxw+=cw; } }
    // roshni
    ctx.globalCompositeOperation="lighter";
    LAMPS.forEach(function(l,i){ var f=0.85+0.1*Math.sin(tt*7.3+i*2)+0.05*Math.sin(tt*17+i); glow(G.warm,l[0],l[1],230,0.16*f); glow(G.white,l[0],l[1],34,0.3*f); });
    var ff=0.8+0.15*Math.sin(tt*11)+0.1*Math.sin(tt*23.7)+Math.random()*0.06; glow(G.fire,FIRE[0],FIRE[1],320,0.22*ff); glow(G.warm,FIRE[0],FIRE[1]+20,90,0.4*ff);
    if(zi===5){ glow(G.cyan,1560,430,380,0.12+0.05*Math.sin(tt*1.3)); glow(G.cyan,110,420,320,0.1+0.04*Math.sin(tt*1.1+1)); }
    else if(zi===6){ glow(G.red,1570,480,400,0.14+0.07*Math.sin(tt*1.7)); glow(G.red,100,460,340,0.12+0.06*Math.sin(tt*1.4+2)); }
    else if(zi===4){ glow(G.gold,836,420,720,0.06+0.02*Math.sin(tt*0.9)); glow(G.gold,1560,420,320,0.1); }
    else if(zi===3){ glow(G.silver,1560,430,300,0.07+0.03*Math.sin(tt*1.5)); }
    if(zi>=3&&zi<=5){ var tc=zi===3?G.silver:zi===4?G.gold:G.cyan; for(var q=0;q<twk.length;q++){ var o=twk[q], a2=Math.max(0,Math.sin(tt*1.6+o.p*3))*0.9; if(a2<0.05||Math.abs(o.x-camX)>vw/2+20) continue; glow(tc,o.x,o.y,16*o.s,a2); } }
    var lp=lampXY(); if(lp){ glow(G.white,lp[0],lp[1],20,0.65); var ang=lp[3]?0.85:0.15; for(var j=1;j<=4;j++) glow(G.white,lp[0]+Math.cos(ang)*j*50*lp[2],lp[1]+Math.sin(ang)*j*50,26+j*22,0.09-j*0.012); }
    for(var i2=0;i2<P.length;i2++){ var p2=P[i2], al=Math.min(1,p2.l/p2.L*1.6);
      if(p2.k==="sp"){ ctx.globalAlpha=al; ctx.strokeStyle="rgba("+p2.c+",1)"; ctx.lineWidth=2.2*s; ctx.beginPath(); ctx.moveTo(wx2s(p2.x),wy2s(p2.y)); ctx.lineTo(wx2s(p2.x-p2.vx*0.025),wy2s(p2.y-p2.vy*0.025)); ctx.stroke(); }
      else if(p2.k==="em"){ ctx.globalAlpha=al*0.9; ctx.fillStyle=zi===5?"#9fe9ff":"#ffb347"; ctx.beginPath(); ctx.arc(wx2s(p2.x),wy2s(p2.y),p2.r*s,0,Math.PI*2); ctx.fill(); } }
    var mt=0.22+0.08*Math.sin(tt*0.7); ctx.fillStyle="#ffe2b0";
    for(var m=0;m<motes.length;m++){ var o2=motes[m], mx=o2.x+Math.sin(tt*0.3+o2.p)*30, my=o2.y+Math.cos(tt*0.21+o2.p)*22; if(Math.abs(mx-camX)>vw/2+20) continue; ctx.globalAlpha=mt*(0.5+0.5*Math.sin(tt*1.3+o2.p)); ctx.beginPath(); ctx.arc(wx2s(mx),wy2s(my),o2.s*s*1.6,0,Math.PI*2); ctx.fill(); }
    ctx.globalCompositeOperation="source-over";
    for(var i3=0;i3<P.length;i3++){ var p3=P[i3], a3=Math.min(1,p3.l/p3.L*1.6);
      if(p3.k==="ch"){ ctx.globalAlpha=a3; ctx.fillStyle=p3.c; ctx.save(); ctx.translate(wx2s(p3.x),wy2s(p3.y)); ctx.rotate(p3.rot); ctx.fillRect(-p3.r*s/2,-p3.r*s/2,p3.r*s,p3.r*s*0.8); ctx.restore(); }
      else if(p3.k==="fx"&&I.fx){ var fr=Math.min(5,Math.floor((1-p3.l/p3.L)*6)); ctx.globalAlpha=1; var z=p3.sz*s; ctx.drawImage(I.fx,fr*160,p3.row*160,160,160,wx2s(p3.x)-z/2,wy2s(p3.y)-z*0.62,z,z); }
      else if(p3.k==="zz"){ ctx.globalAlpha=a3; ctx.font="900 "+Math.round((p3.t==="Z"?36:27)*s)+"px system-ui,sans-serif"; ctx.textAlign="left"; ctx.lineWidth=4*s; ctx.strokeStyle="rgba(20,10,40,0.7)"; ctx.strokeText(p3.t,wx2s(p3.x),wy2s(p3.y)); ctx.fillStyle="#dbe9ff"; ctx.fillText(p3.t,wx2s(p3.x),wy2s(p3.y)); } }
    ctx.globalAlpha=1;
    if(zi===2){ ctx.fillStyle="rgba(0,0,0,0.12)"; ctx.fillRect(0,0,SW,SH); }
    ctx.drawImage(vig,0,0,SW,SH);
  }
  function loop(ts){ if(!alive) return; raf=requestAnimationFrame(loop); if(document.hidden){ last=0; return; }
    var dt=last?Math.min(0.05,(ts-last)/1000):0.016; last=ts; dtLast=dt;
    if(dt>0.034){ if(++slowN>90&&DPR>1.25){ DPR=1.25; MAXP=130; size(); slowN=0; } } else slowN=Math.max(0,slowN-1);
    step(dt); draw(); }
  raf=requestAnimationFrame(loop);
  return { sync:sync, eat:function(){ eatT=3; SFX.munch(); if(kmode==="sleep") wakeA=0; }, joy:function(){ if(tt-lastJoy>6&&(kmode==="dig")){ lastJoy=tt; joyT=1.4; SFX.shine(); } },
    panTo:function(x){ follow=false; camT=clampX(x); }, rockX:rockX, kidX:function(){ return kx; },
    floor:function(){ var b=cv.getBoundingClientRect(), t=wy2s(735), h=Math.min(wy2s(930),SH-150)-t; return {left:b.left+12,top:b.top+t,width:SW-24,height:Math.max(60,h)}; },
    zone:function(){ return zi; }, bg:function(){ return bg; },
    dispose:function(){ alive=false; cancelAnimationFrame(raf); try{ ro&&ro.disconnect(); }catch(e){} },
    _dbg:function(){ return {mode:kmode,rocks:Object.keys(rocks).length,camX:Math.round(camX),parts:P.length,s:+s.toFixed(3),vw:Math.round(vw),dpr:DPR,helpers:HD.length,zone:zi,want:want()}; },
    _zone:function(n){ zoneChange(n); } };
}

/* ------------------------------------------------------------ ✨ "KHADAAN" — patthar ke akshar, gudda vaar karta hai, andar se sona */
function intro(I,done){
  if(!W) return done&&done();
  var box=el("div","khintro"), cv=document.createElement("canvas"); box.appendChild(cv); box.appendChild(el("span","sk",L("tap = skip","tap = skip"))); W.appendChild(box);
  var ctx=cv.getContext("2d"), DPR=Math.min(2,window.devicePixelRatio||1), SW=0, SH=0, fin=false;
  function size(){ var b=box.getBoundingClientRect(); SW=b.width; SH=b.height; cv.width=SW*DPR; cv.height=SH*DPR; ctx.setTransform(DPR,0,0,DPR,0,0); }
  size();
  var word="KHADAAN", fs=Math.min(SW*0.155,92), font="900 "+fs+"px system-ui,'Arial Black',sans-serif";
  ctx.font=font; var tw=ctx.measureText(word).width, tx=SW/2-tw/2+fs*0.32, ty=SH*0.44;
  function layer(fill){ var c=document.createElement("canvas"); c.width=Math.ceil(SW*DPR); c.height=Math.ceil(SH*DPR); var x=c.getContext("2d"); x.setTransform(DPR,0,0,DPR,0,0); x.font=font; x.textBaseline="alphabetic"; fill(x); return c; }
  var rock=layer(function(x){ var bgI=I.zone; if(bgI){ var p=x.createPattern((function(){ var c=document.createElement("canvas"); c.width=220; c.height=220; var y=c.getContext("2d"); y.drawImage(bgI,1420,330,220,220,0,0,220,220); return c; })(),"repeat"); x.fillStyle=p; } else x.fillStyle="#6b5a4c";
    x.lineWidth=fs*0.07; x.strokeStyle="#22160f"; x.strokeText(word,tx,ty); x.fillText(word,tx,ty); x.globalCompositeOperation="source-atop"; var g=x.createLinearGradient(0,ty-fs,0,ty); g.addColorStop(0,"rgba(255,255,255,.18)"); g.addColorStop(1,"rgba(0,0,0,.35)"); x.fillStyle=g; x.fillRect(0,0,SW,SH); });
  var gold=layer(function(x){ var g=x.createLinearGradient(0,ty-fs,0,ty+fs*0.1); g.addColorStop(0,"#fff7c2"); g.addColorStop(0.45,"#ffd23f"); g.addColorStop(0.7,"#f59e0b"); g.addColorStop(1,"#b45309"); x.lineWidth=fs*0.07; x.strokeStyle="#5a2a00"; x.strokeText(word,tx,ty); x.fillStyle=g; x.fillText(word,tx,ty); });
  // tukde (12px) jahan patthar ke akshar hain
  var tiles=[], T=12; (function(){ var rx=rock.getContext("2d"), d=rx.getImageData(0,0,rock.width,rock.height).data, W2=rock.width, step=Math.round(T*DPR);
    for(var y=0;y<rock.height;y+=step) for(var x=0;x<W2;x+=step){ var i=((y+step/2|0)*W2+(x+step/2|0))*4; if(d[i+3]>40) tiles.push({x:x/DPR,y:y/DPR,vx:0,vy:0,r:0,vr:0,t0:0,on:true}); } })();
  var left=tx, right=tx+tw; tiles.forEach(function(p){ p.t0=1.15+(p.x-left)/Math.max(1,tw)*0.55+Math.random()*0.08; p.vx=(Math.random()-0.5)*120; p.vy=-60-Math.random()*160; p.vr=(Math.random()-0.5)*8; });
  var cracks=[]; (function(){ var r=mulberry32(5); for(var i=0;i<5;i++){ var pts=[[left+fs*0.1,ty-fs*0.35+(r()-0.5)*fs*0.5]], x=pts[0][0], y=pts[0][1]; while(x<right){ x+=10+r()*24; y+=(r()-0.5)*fs*0.3; y=Math.max(ty-fs*0.8,Math.min(ty-fs*0.05,y)); pts.push([x,y]); } cracks.push(pts); } })();
  var sp=[], t0=performance.now(), hit=false, crk=false, shone=false, kidX=left-fs*0.5, kidY=ty+fs*0.15, kidS=fs*2.2/432;
  function skip(){ if(fin) return; fin=true; box.style.opacity="0"; setTimeout(function(){ box.remove(); done&&done(); },420); }
  box.addEventListener("pointerdown",function(){ hap(); skip(); });
  function frame(now){ if(fin||!W) return; var tm=(now-t0)/1000; requestAnimationFrame(frame);
    ctx.clearRect(0,0,SW,SH); var shk=tm>0.5&&tm<0.8?(0.8-tm)*20:0; ctx.save(); ctx.translate((Math.random()-0.5)*shk,(Math.random()-0.5)*shk);
    if(tm>1.1){ ctx.drawImage(gold,0,0,SW,SH); }
    if(tm<1.15) ctx.drawImage(rock,0,0,SW,SH);
    else tiles.forEach(function(p){ var a=tm-p.t0; var sx=p.x, sy=p.y, rr=0, al=1;
      if(a>0){ sx+=p.vx*a; sy+=p.vy*a+700*a*a; rr=p.vr*a; al=Math.max(0,1-a*1.4); }
      if(al<=0) return; ctx.save(); ctx.globalAlpha=al; ctx.translate(sx+T/2,sy+T/2); ctx.rotate(rr); ctx.drawImage(rock,p.x*DPR,p.y*DPR,T*DPR,T*DPR,-T/2,-T/2,T,T); ctx.restore(); });
    if(tm>0.5&&tm<1.3){ var cp=Math.min(1,(tm-0.5)/0.5); ctx.strokeStyle="rgba(255,214,90,"+(0.9-Math.max(0,tm-1.15)*5)+")"; ctx.lineWidth=2.2; cracks.forEach(function(pts){ ctx.beginPath(); var n=Math.max(2,Math.floor(pts.length*cp)); ctx.moveTo(pts[0][0],pts[0][1]); for(var i=1;i<n;i++) ctx.lineTo(pts[i][0],pts[i][1]); ctx.stroke(); });
      if(!crk&&tm>0.9){ crk=true; SFX.crack(); } }
    if(tm>1.7&&tm<2.6){ var q=(tm-1.7)/0.9, sx2=left-60+q*(tw+120); ctx.save(); ctx.globalCompositeOperation="lighter"; var g=ctx.createLinearGradient(sx2-40,0,sx2+40,0); g.addColorStop(0,"rgba(255,255,255,0)"); g.addColorStop(0.5,"rgba(255,250,220,.55)"); g.addColorStop(1,"rgba(255,255,255,0)"); ctx.fillStyle=g; ctx.fillRect(sx2-40,ty-fs*1.05,80,fs*1.2); ctx.restore(); if(!shone){ shone=true; SFX.shine(); } }
    // gudda vaar karta hai
    if(IMG&&IMG.dig&&tm<2.2){ var fi=tm<0.32?0:tm<0.44?1:tm<0.9?2:3, f=MF.dig.f[fi], ka=tm>1.9?Math.max(0,1-(tm-1.9)/0.3):1;
      ctx.globalAlpha=ka; ctx.drawImage(IMG.dig,f[0],0,f[1],f[2],kidX-f[3]*kidS,kidY-f[4]*kidS,f[1]*kidS,f[2]*kidS); ctx.globalAlpha=1; }
    if(!hit&&tm>0.46){ hit=true; SFX.pick(true); hap("medium"); for(var i=0;i<26;i++){ var a=-Math.PI*0.9+Math.random()*Math.PI*0.8, v=140+Math.random()*320; sp.push({x:left+fs*0.12,y:ty-fs*0.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0.5+Math.random()*0.4}); } }
    sp.forEach(function(p){ p.l-=1/60; if(p.l<=0) return; p.vy+=600/60; p.x+=p.vx/60; p.y+=p.vy/60; ctx.strokeStyle="rgba(255,214,110,"+Math.min(1,p.l*2)+")"; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*0.03,p.y-p.vy*0.03); ctx.stroke(); });
    if(tm>1.9){ var sa=Math.min(1,(tm-1.9)/0.4); ctx.globalAlpha=sa; ctx.font="800 "+Math.round(fs*0.22)+"px system-ui,sans-serif"; ctx.textAlign="center"; ctx.fillStyle="#ffe7a8"; ctx.fillText(L("Aapki khudai · aapka sona","Your mine · your gold"),SW/2,ty+fs*0.55); ctx.textAlign="left"; ctx.globalAlpha=1; }
    ctx.restore();
    if(tm>3.1) skip();
  }
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------------ 🧭 Pehli baar ka guide — gudda ishaara karke batata hai (Aage / Skip) */
function tour(){
  if(!W||!SC) return; if(W.querySelector(".khtour")) return;
  var steps=[
    {t:L("Namaste! 👋 Main aapka khadaan wala gudda hoon. 20 second me sab samjha deta hoon.","Hi! 👋 I'm your little miner. Let me show you around in 20 seconds."),pose:0},
    {t:L("Ye button dabao — main khud khudai karunga. Aapko kuch nahi karna.","Tap this — I'll dig by myself. You don't have to do anything."),tg:function(){ return W._main; },pose:2},
    {t:L("Khudai se patthar nikalte hain. Unpar tap karo = Sona 🪙 (8 ghante me gayab!)","Digging brings rocks. Tap them = Gold 🪙 (they vanish in 8 hours!)"),tg:function(){ return SC.floor(); },pose:2},
    {t:L("Mujhe khana chahiye 🍌 — roz free khana lo, ad dekho, task karo ya dost bulao.","I need food 🍌 — take the free meal, watch an ad, do a task or invite a friend."),tg:function(){ return W._en; },pose:1},
    {t:L("Sona jodo, phir Wallet me points banao.","Collect Gold, then turn it into Wallet points."),tg:function(){ return W._bWal; },pose:2},
    {t:L("Patthar Todo: 30 second ka game 💥 — 1 giveaway chance lagta hai.","Rock Smash: a 30-second game 💥 — costs 1 giveaway chance."),tg:function(){ return W._bGame; },pose:2},
    {t:L("Bas itna hi! Ab khudai shuru karo 💪","That's it! Let's start digging 💪"),pose:3,last:true}
  ];
  var ov=el("div","khtour"), hole=el("div","hole"), gd=document.createElement("canvas"), bub=el("div","bub"); gd.className="gd"; ov.appendChild(hole); ov.appendChild(gd); ov.appendChild(bub); W.appendChild(ov);
  var gx=gd.getContext("2d"), DPR=Math.min(2,window.devicePixelRatio||1); gd.width=104*DPR; gd.height=140*DPR;
  function pose(i){ var f=MF.guide.f[i], k=Math.min(104/f[1],140/f[2]); gx.setTransform(DPR,0,0,DPR,0,0); gx.clearRect(0,0,104,140); if(IMG&&IMG.guide) gx.drawImage(IMG.guide,f[0],0,f[1],f[2],(104-f[1]*k)/2,140-f[2]*k,f[1]*k,f[2]*k); }
  var n=0;
  function show(){ var st=steps[n], wr=W.getBoundingClientRect(); bub.textContent=""; bub.appendChild(el("p",null,st.t));
    var dots=el("div","dots"); steps.forEach(function(_,i){ dots.appendChild(el("i",i===n?"on":"")); }); bub.appendChild(dots);
    var bt=el("div","bt"); var sk=btn(st.last?L("Band karo","Close"):"Skip","o",end); var nx=btn(st.last?("▶ "+L("Shuru karo","Start")):(L("Aage","Next")+" ›"),"",function(){ if(st.last){ end(); if(ST&&!ST.on) toggle(true); } else { n++; show(); } });
    bt.appendChild(sk); bt.appendChild(nx); bub.appendChild(bt); pose(st.pose);
    var tg=st.tg&&st.tg(), r=tg?(tg.getBoundingClientRect?tg.getBoundingClientRect():tg):null;
    if(r&&r.width){ var pad=6, x=r.left-wr.left-pad, y=r.top-wr.top-pad; hole.style.cssText="left:"+x+"px;top:"+y+"px;width:"+(r.width+pad*2)+"px;height:"+(r.height+pad*2)+"px;opacity:1";
      var below=(r.top-wr.top)<wr.height*0.45, bh=150;
      if(below){ var by=y+r.height+pad*2+14; bub.style.top=Math.min(wr.height-bh-10,by+96)+"px"; bub.style.bottom=""; gd.style.left="14px"; gd.style.top=Math.min(wr.height-bh-110,by)+"px"; }
      else { var ay=y-14; bub.style.top=""; bub.style.bottom=Math.max(10,wr.height-ay+106)+"px"; gd.style.left="14px"; gd.style.top=Math.max(10,ay-130-(wr.height-ay>0?0:0))+"px"; var bb=bub.getBoundingClientRect(); gd.style.top=Math.max(8,bb.top-wr.top-136)+"px"; } }
    else { hole.style.cssText="left:50%;top:50%;width:0;height:0;opacity:0"; bub.style.top="54%"; bub.style.bottom=""; gd.style.left="calc(50% - 52px)"; gd.style.top="calc(54% - 146px)"; }
  }
  function end(){ ls("kh_tour","1"); ov.style.transition="opacity .3s"; ov.style.opacity="0"; setTimeout(function(){ ov.remove(); },320); }
  show();
}

/* ------------------------------------------------------------ 🌋 naya zone / ⛏ nayi kulhadi / 🪙 sikkon ki baarish */
var ZNAME={mitti:["MITTI","SOIL"],patthar:["PATTHAR","STONE"],koyla:["KOYLA","COAL"],chandi:["CHANDI","SILVER"],sona:["SONA","GOLD"],heera:["HEERA","DIAMOND"],lava:["LAVA","LAVA"]};
function zoneTitle(nz){
  if(!W) return; var k=ZK[nz], nm=(ZNAME[k]||["ZONE","ZONE"])[EN()?1:0], box=el("div","khzone"), zt=el("div","zt");
  ("⛏ "+nm+" ZONE").split("").forEach(function(c,i){ var s=el("span",null,c===" "?"\u00a0":c); s.style.animationDelay=(0.6+i*0.07)+"s"; zt.appendChild(s); });
  box.appendChild(zt); var zs=el("div","zs",L("Gufa aur gehri ho gayi — naya rang, naya sona!","Deeper cave — new look, new gold!")); zs.style.animationDelay="1.6s"; box.appendChild(zs);
  W.appendChild(box); setTimeout(function(){ SFX.ui("levelup"); },700); setTimeout(function(){ box.classList.add("out"); },4200); setTimeout(function(){ box.remove(); },4800);
}
function pickShow(op,np){
  if(!W) return; var box=el("div","khpk"), bx=el("div","bx");
  function im(src,cls){ var i=new Image(); i.src=img("kd_pk_"+src); i.alt=""; i.className=cls; bx.appendChild(i); }
  im(op.k,"o1"); im(op.k,"o2"); im(np.k,"nw"); box.appendChild(bx);
  box.appendChild(el("p",null,"⛏ "+t(np.t)+" "+L("ki kulhadi!","pickaxe!")+" +"+np.pct+"% "+L("tez","faster")));
  W.appendChild(box); setTimeout(function(){ SFX.crack(); },380); setTimeout(function(){ SFX.ui("levelup"); hap("medium"); },950);
  setTimeout(function(){ box.style.opacity="0"; },3000); setTimeout(function(){ box.remove(); },3500);
}
function coinPour(pts){
  if(!W) return; var f=W._fly, tg=W._bWal?W._bWal.getBoundingClientRect():{left:innerWidth/2,top:innerHeight-60,width:40,height:40}, wr=W.getBoundingClientRect();
  var n=rv()?6:26; SFX.ui("levelup");
  for(var i=0;i<n;i++)(function(i){ setTimeout(function(){ var c=new Image(); c.src=img("kd_coin"); c.alt=""; var sx=wr.width*(0.2+Math.random()*0.6), sy=-30; c.style.left=sx+"px"; c.style.top=sy+"px"; c.style.transition="transform .9s cubic-bezier(.45,0,.8,.6),opacity .9s"; f.appendChild(c);
    requestAnimationFrame(function(){ c.style.transform="translate("+(tg.left-wr.left+tg.width/2-sx)+"px,"+(tg.top-wr.top+tg.height/2-sy)+"px) rotate("+(Math.random()*720-360)+"deg)"; c.style.opacity="0.3"; });
    setTimeout(function(){ c.remove(); if(i%5===0) SFX.coin(); },920); },i*45); })(i);
  setTimeout(function(){ var s=el("div","khstamp","+"+fmt(pts)+" pts"); W.appendChild(s); hap("heavy"); SFX.bomb(); setTimeout(function(){ s.remove(); },2000); try{ A.confetti(); }catch(e){} },n*45+600);
}

/* ------------------------------------------------------------ 💥 Patthar Todo (30 sec, 1 giveaway chance) */
function gameAsk(){
  var s=ST; if(!s) return;
  sheetWrap(function(sh,close){
    sh.appendChild(el("h3",null,"💥 "+L("Patthar Todo","Rock Smash")));
    var i=new Image(); i.src=img("kd2_rockc"); i.alt=""; i.style.cssText="width:96px;display:block;margin:6px auto"; sh.appendChild(i);
    var p=el("p",null,L("30 second me patthar todo. Sone wala = 20, normal = 10. 💣 Bomb mat chhoona (−30). Zyada se zyada ","Break rocks in 30 sec. Golden = 20, normal = 10. Don't touch 💣 (−30). Max ")+(s.game_max||200)+L(" Sona."," Gold.")); p.style.cssText="font-size:.84rem;text-align:center"; sh.appendChild(p);
    sh.appendChild(el("p","mut","🎟 "+L("Ek game = 1 giveaway chance. Aapke paas: ","One game = 1 giveaway chance. You have: ")+(s.chances||0)));
    var b=btn(s.chances>0?("▶ "+L("Khelo (1 chance)","Play (1 chance)")):L("Abhi chance nahi","No chances yet"),s.chances>0?"wide":"o wide",function(x){
      if(!(s.chances>0)){ toast(L("Giveaway entry se chance milte hain","You get chances from giveaway entries")); return; } x.disabled=true;
      api("/api/kh/game/start").then(function(r){ x.disabled=false; if(!r||r.status!=="ok"){ if(r&&r.status==="no_chance") toast(L("Chance nahi bacha","No chances left")); else failMsg(r); return; }
        close(); ST.chances=Math.max(0,(ST.chances||1)-1); play(r); }).catch(function(){ x.disabled=false; toast("📶 "+L("Net check karo","Check your internet")); });
    }); sh.appendChild(b);
  });
}
function play(g){
  if(!W) return; var box=el("div","khg"), cv=document.createElement("canvas"); box.appendChild(cv); W.appendChild(box);
  var hudg=el("div","ghud"), tm=el("div","tm"), ti=el("i"); tm.appendChild(ti); var sc=el("div","sc","0"); hudg.appendChild(tm); hudg.appendChild(sc); box.appendChild(hudg);
  var ctx=cv.getContext("2d"), dpr=Math.min(2,window.devicePixelRatio||1), Wd=0, Hd=0;
  function size(){ var b=box.getBoundingClientRect(); Wd=b.width; Hd=b.height; cv.width=Wd*dpr; cv.height=Hd*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
  size(); window.addEventListener("resize",size);
  var ims={}; ["kd2_rock","kd2_rockg","kd2_bomb","kd2_fx","kd_coin"].forEach(function(n){ var i=new Image(); i.src=img(n); ims[n]=i; });
  var bgI=SC&&SC.bg();
  var sch=sched(g.seed,g.dur||30), hits=[], done={}, fx=[], score=0, t0=0, over=false, shakeT=0;
  function draw(now){
    if(over) return; var el_=now-t0; requestAnimationFrame(draw);
    ctx.save(); if(shakeT>0){ shakeT-=16; ctx.translate((Math.random()-0.5)*10,(Math.random()-0.5)*10); }
    if(bgI&&bgI.complete){ var sw=Math.min(WW,WH*Wd/Hd), sx=WW/2-sw/2; ctx.drawImage(bgI,sx,0,sw,WH,-20,-20,Wd+40,Hd+40); ctx.fillStyle="rgba(8,4,14,.52)"; ctx.fillRect(-20,-20,Wd+40,Hd+40); } else { ctx.fillStyle="#140b10"; ctx.fillRect(0,0,Wd,Hd); }
    var R_=Math.min(Wd,Hd)*0.12;
    sch.forEach(function(o,i){ if(done[i]) return; var a=el_-o.t; if(a<0||a>1500) return; var x=Wd*(0.12+o.x*0.76), y=Hd*(0.22+o.y*0.63);
      var pop=a<180?(a/180):(a>1250?Math.max(0,1-(a-1250)/250):1); var s=R_*(0.6+0.4*pop)*(1+Math.sin(a/90)*0.03);
      var im=o.kind===2?ims.kd2_bomb:(o.kind===1?ims.kd2_rockg:ims.kd2_rock); if(im.complete) ctx.drawImage(im,x-s,y-s,s*2,s*2);
      o._x=x; o._y=y; o._r=s; });
    for(var k=fx.length-1;k>=0;k--){ var f=fx[k]; f.a+=16; var al=1-f.a/600; if(al<=0){ fx.splice(k,1); continue; }
      if(ims.kd2_fx.complete){ var fr=Math.min(5,Math.floor(f.a/100)), z=R_*2.8; ctx.globalAlpha=1; ctx.drawImage(ims.kd2_fx,fr*160,(f.b?1:0)*160,160,160,f.x-z/2,f.y-z/2,z,z); }
      ctx.globalAlpha=al; ctx.font="900 "+Math.round(R_*0.5)+"px system-ui"; ctx.textAlign="center"; ctx.fillStyle=f.v<0?"#ff6b6b":"#ffe07a"; ctx.fillText((f.v>0?"+":"")+f.v,f.x,f.y-R_-f.a/12); ctx.globalAlpha=1; }
    ctx.restore();
    var left=Math.max(0,(g.dur||30)*1000-el_); ti.style.width=(left/((g.dur||30)*1000)*100)+"%";
    if(left<=0) finish();
  }
  function onTap(e){ if(over||!t0) return; var b=cv.getBoundingClientRect(), x=e.clientX-b.left, y=e.clientY-b.top, now=performance.now()-t0;
    for(var i=0;i<sch.length;i++){ var o=sch[i]; if(done[i]||o._r==null) continue; var a=now-o.t; if(a<0||a>1500) continue; if(Math.hypot(x-o._x,y-o._y)<o._r*1.05){
      done[i]=1; hits.push([i,Math.round(now)]); var v=o.kind===2?-30:(o.kind===1?20:10); score=Math.max(0,score+v); sc.textContent=String(Math.min(score,g.max||200));
      fx.push({x:o._x,y:o._y,v:v,a:0,b:o.kind===1}); if(o.kind===2){ SFX.bomb(); shakeT=260; hap("heavy"); } else { SFX.crack(); hap("light"); if(o.kind===1) SFX.coin(); } return; } } }
  cv.addEventListener("pointerdown",onTap);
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
      var b=btn(L("Wapas gufa me","Back to the mine"),"wide",function(){ box.remove(); window.removeEventListener("resize",size); refresh(true); }); wrap.appendChild(b);
    }).catch(function(){ h.textContent=L("Net check karo","Check your internet"); setTimeout(wait,3000); }); }
    setTimeout(wait,600);
  }
}

/* ------------------------------------------------------------ bahar ke liye */
A.games.khadaan={open:open, sched:sched, tour:tour, _sc:function(){ return SC; }, _refresh:function(){ return refresh(true); }};
})();
