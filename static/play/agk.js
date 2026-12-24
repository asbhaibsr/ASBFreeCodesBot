/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🧰 ASB Game Kit (v71) — naye games ka ek hi pakka dhancha (Asad ka 40-games blueprint):
   Home (logo, Play / Continue / Levels / How to play / Settings, skin) → Level chuno (taala, star) → Khel (Pause, level, moves,
   boosters, hint) → Jeet (1-3 star, score, Next / Replay / Home) / Haar (Retry / Home). Play Store jaise rang ke button
   (Play hara, Continue neela, Next hara, Restart orange, Pause gehra neela, Home baingani, Hint peela, Undo neela, Settings grey, Shop sona).
   Awaaz (click, start, sahi, galat, jeet, star, sikka, haar) + halka music + vibration — teeno alag ON/OFF.
   Saara data sirf phone me (localStorage), koi server nahi. Dost ko challenge = link (wahi level, uska score). */
(function(){
"use strict";
var A=window.ASBG; if(!A||window.AGK) return;
var el=A.el, L=function(h,e){ try{ return (document.documentElement.lang==="en"||(A.lang&&A.lang()==="en"))?e:h; }catch(x){ return h; } };
var UIF={"undo":[0,0,128,128],"playp":[130,0,128,128],"shop":[260,0,128,128],"levels":[390,0,128,128],"music":[520,0,128,128],"vib":[650,0,128,128],"pause":[780,0,128,128],"restart":[0,130,128,128],"hint":[130,130,128,128],"lock":[260,130,128,128],"close":[390,130,128,128],"help":[520,130,128,128]};
function uiIc(n,cls){ var f=UIF[n], s=el("i","agic "+(cls||"")); if(f){ s.style.backgroundPosition=(-f[0]/128*100/ (1024/128-1)*(1024/128-1))+"% 0"; s.style.cssText="background-image:url(/brand/ag_ui.webp?v=1);background-size:"+(1024/128*100)+"% "+(258/128*100)+"%;background-position:"+(f[0]/(1024-128)*100)+"% "+(f[1]/(258-128)*100)+"%"; } return s; }
/* ---- Play Store jaise button ---- */
var COL={play:["#4ade80","#16a34a","#14532d"],cont:["#60a5fa","#2563eb","#1e3a8a"],next:["#4ade80","#16a34a","#14532d"],restart:["#fdba74","#f97316","#9a3412"],pause:["#3b5bdb","#1e3a8a","#0f1f4d"],
  home:["#c084fc","#9333ea","#581c87"],hint:["#fde047","#eab308","#854d0e"],undo:["#60a5fa","#2563eb","#1e3a8a"],settings:["#d1d5db","#6b7280","#374151"],shop:["#fde68a","#f59e0b","#92400e"],red:["#fca5a5","#ef4444","#7f1d1d"]};
function btn(txt,kind,fn,ic){ var b=el("button","agb agb-"+kind); b.type="button"; if(ic) b.appendChild(uiIc(ic,"agbi")); b.appendChild(el("span",null,txt));
  b.addEventListener("click",function(e){ e.stopPropagation(); SND.play("click"); try{ A.haptic(); }catch(x){} fn&&fn(); }); return b; }
function rbtn(ic,fn,title){ var b=el("button","agr"); b.type="button"; b.title=title||""; b.appendChild(uiIc(ic)); b.addEventListener("click",function(e){ e.stopPropagation(); SND.play("click"); try{ A.haptic(); }catch(x){} fn&&fn(); }); return b; }
/* ---- awaaz + music (WebAudio, koi file nahi) ---- */
var SND=(function(){ var ac=null, mg=null, mus=null, set={snd:1,mus:1,vib:1};
  function ctx(){ if(ac) return ac; try{ ac=new (window.AudioContext||window.webkitAudioContext)(); mg=ac.createGain(); mg.gain.value=.55; mg.connect(ac.destination); }catch(e){ ac=null; } return ac; }
  function tone(t,d,type,f0,f1,v){ var c=ctx(); if(!c) return; var o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); if(f1) o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v||.2,t+.008); g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g); g.connect(mg); o.start(t); o.stop(t+d+.02); }
  function noise(t,d,f,v){ var c=ctx(); if(!c) return; var n=Math.floor(c.sampleRate*d), b=c.createBuffer(1,n,c.sampleRate), x=b.getChannelData(0); for(var i=0;i<n;i++) x[i]=(Math.random()*2-1)*(1-i/n);
    var s=c.createBufferSource(); s.buffer=b; var fl=c.createBiquadFilter(); fl.type="bandpass"; fl.frequency.value=f; var g=c.createGain(); g.gain.value=v||.2; s.connect(fl); fl.connect(g); g.connect(mg); s.start(t); }
  var P={click:function(t){ tone(t,.07,"sine",900,1500,.16); },
    start:function(t){ [523,659,784,1047].forEach(function(f,i){ tone(t+i*.08,.16,"triangle",f,0,.18); }); },
    ok:function(t){ tone(t,.09,"square",660,990,.09); tone(t+.05,.12,"sine",1320,0,.12); },
    bad:function(t){ tone(t,.18,"sawtooth",220,140,.1); },
    pop:function(t){ tone(t,.08,"sine",500+Math.random()*300,1400,.18); noise(t,.04,3000,.08); },
    win:function(t){ [523,659,784,659,784,1047].forEach(function(f,i){ tone(t+i*.1,.22,"triangle",f,0,.2); tone(t+i*.1,.22,"sine",f*2,0,.06); }); },
    star:function(t){ tone(t,.25,"sine",1568,2093,.14); tone(t+.06,.2,"sine",2637,0,.08); },
    coin:function(t){ tone(t,.08,"square",988,0,.1); tone(t+.08,.3,"square",1319,0,.1); },
    lose:function(t){ [392,330,262,196].forEach(function(f,i){ tone(t+i*.16,.3,"triangle",f,0,.18); }); },
    tick:function(t){ tone(t,.03,"square",1800,0,.05); },
    whoosh:function(t){ noise(t,.18,1400,.18); },
    thud:function(t){ tone(t,.12,"sine",140,60,.4); noise(t,.06,600,.15); },
    clang:function(t){ tone(t,.25,"triangle",1250,0,.15); tone(t,.2,"triangle",2100,0,.08); noise(t,.03,4000,.1); },
    slide:function(t){ noise(t,.12,800,.12); tone(t,.08,"sine",300,420,.06); },
    combo:function(t){ [784,988,1175,1568].forEach(function(f,i){ tone(t+i*.05,.12,"square",f,0,.08); }); }};
  /* halka music: har game ka apna scale/tempo, 8 bar loop */
  function music(on,seed){ var c=ctx(); if(mus){ try{ mus.stop=true; }catch(e){} mus=null; } if(!on||!c||!set.mus) return;
    var m={stop:false}, sc=[0,2,4,7,9,12,14,16], base=[196,220,247,262,294][seed%5], bpm=96+seed%5*8, beat=60/bpm, step=0, t0=c.currentTime+.1;
    (function sch(){ if(m.stop||!set.mus) return; while(t0<c.currentTime+.4){ var i=step%32, k=(i*5+seed*3+(i>>3))%8;
        if(i%2===0) tone(t0,beat*.9,"triangle",base*Math.pow(2,sc[k]/12),0,.035);
        if(i%8===0) tone(t0,beat*1.8,"sine",base/2*Math.pow(2,sc[(seed+(i>>3))%4]/12),0,.05);
        if(i%4===2) noise(t0,.03,6000,.015); t0+=beat/2; step++; } m.tid=setTimeout(sch,120); })(); mus=m; }
  return {set:set,ctx:ctx,hook:null,play:function(k){ try{ this.hook&&this.hook(k); }catch(e){} if(!set.snd) return; var c=ctx(); if(!c) return; if(c.state==="suspended") try{ c.resume(); }catch(e){} try{ P[k]&&P[k](c.currentTime+.005); }catch(e){} },
    music:music,vib:function(ms){ if(set.vib) try{ navigator.vibrate&&navigator.vibrate(ms||15); }catch(e){} },
    unlock:function(){ var c=ctx(); if(c&&c.state==="suspended") try{ c.resume(); }catch(e){} }};
})();
function rng(seed){ var s=(seed>>>0)||1; return function(){ s|=0; s=s+0x6D2B79F5|0; var t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hash(s){ var h=2166136261; s=String(s); for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function img(src){ var i=new Image(); i.decoding="async"; i.src=src; return i; }
function ok(i){ return i&&i.complete&&i.naturalWidth>0; }
/* atlas: {img, F:{name:[x,y,w,h]}} */
function atlas(src,F){ return {img:img(src),F:F,draw:function(c,n,x,y,w,h,al,rot){ var f=F[n]; if(!f||!ok(this.img)) return false; c.save(); if(al!=null) c.globalAlpha=al; c.translate(x,y); if(rot) c.rotate(rot);
  var hh=h||w*f[3]/f[2], ww=w||hh*f[2]/f[3]; c.drawImage(this.img,f[0],f[1],f[2],f[3],-ww/2,-hh/2,ww,hh); c.restore(); return true; },
  ds:function(c,n,x,y,w,al,rot){ return this.draw(c,n,x,y,w,null,al,rot); }}; }

/* ---------------- game banana ---------------- */
function make(D){ var G={D:D}, KEY=D.key;
  function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; s.stars=s.stars||{}; s.words=s.words||[]; s.skin=s.skin||0; s.set=s.set||{snd:1,mus:1,vib:1}; s.best=s.best|0; return s; }
  function save(s){ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} }
  G.load=load; G.save=save;
  function applySet(){ var s=load(); SND.set.snd=s.set.snd; SND.set.mus=s.set.mus; SND.set.vib=s.set.vib; }
  function screen(){ var b=A.screen(D.cls); b.textContent=""; b.classList.add("agbody"); var w=el("div","agw"); w.style.setProperty("--ac",D.color||"#7c3aed"); b.appendChild(w); return w; }
  function bgImg(w,src){ var bg=el("div","agbg"); bg.style.backgroundImage="url("+src+")"; w.appendChild(bg); }
  G.skin=function(){ var s=load(); return (D.skins||[{}])[s.skin%Math.max(1,(D.skins||[1]).length)]||{}; };
  /* 🏠 home */
  G.home=function(){ applySet(); SND.music(false); stop(); var w=screen(), s=load(), sk=G.skin();
    bgImg(w,sk.bg||D.bg); var top=el("div","agtop"); top.appendChild(rbtn("close",function(){ SND.music(false); if(D.land) rotate(false); A.hub(); },L("Wapas","Back")));
    var stc=0; for(var k in s.stars) stc+=s.stars[k]|0; top.appendChild(el("div","agpill","⭐ "+stc+"  ·  🏁 L"+s.lv)); top.appendChild(rbtn("help",how,L("Kaise khelein","How to play"))); w.appendChild(top);
    var lg=el("div","aglogo"); lg.appendChild(A.img(sk.logo||D.logo,"",D.e||"🎮")); w.appendChild(lg);
    if(D.tag) w.appendChild(el("p","agtag",D.tag));
    var mid=el("div","agmid");
    mid.appendChild(btn(s.lv>1?L("Continue · Level ","Continue · Level ")+s.lv:L("PLAY","PLAY"),s.lv>1?"cont":"play",function(){ SND.unlock(); G.play(s.lv); },"playp"));
    if(s.lv>1) mid.appendChild(btn(L("Naya shuru · Level 1","Start over · Level 1"),"play",function(){ G.play(1); }));
    var r=el("div","agrow"); r.appendChild(btn(L("Levels","Levels"),"home",G.levels,"levels")); r.appendChild(btn(L("Settings","Settings"),"settings",settings,"music")); mid.appendChild(r);
    if(D.land){ var rot=load().set.land, rb=btn(rot?L("📱 Seedha khelo","📱 Play upright"):L("🔄 Ghuma ke khelo (bada screen)","🔄 Play sideways (wide)"),"cont",function(){ var st=load(); st.set.land=!st.set.land; save(st); rotate(st.set.land); G.home(); });
      mid.appendChild(rb); }
    if(D.skins&&D.skins.length>1){ var sr=el("div","agskins"); sr.appendChild(el("small",null,L("Duniya / skin chuno","Pick a world"))); var row=el("div","agsk");
      D.skins.forEach(function(k,i){ var b=el("button","agskb"+(i===s.skin?" on":"")); b.type="button"; if(k.ic) b.appendChild(A.img(k.ic,"","")); b.appendChild(el("span",null,k.n)); b.addEventListener("click",function(){ SND.play("click"); var x=load(); x.skin=i; save(x); G.home(); }); row.appendChild(b); });
      sr.appendChild(row); mid.appendChild(sr); }
    w.appendChild(mid);
    w.appendChild(el("p","agfoot","📱 "+L("Progress sirf aapke phone me save hota hai · offline bhi chalta hai","Progress is saved only on your phone · works offline")));
    try{ var m=/[?&]lv=(\d{1,4})/.exec(location.search), ch=/[?&]ch=(\d{1,7})/.exec(location.search), gk=/[?&]g=([a-z0-9]+)/.exec(location.search);
      if(m&&gk&&gk[1]===D.k&&!G._ch){ G._ch=1; G.chal=ch?+ch[1]:0; G.play(+m[1]); } }catch(e){} };
  function how(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"❓ "+L("Kaise khelein","How to play"))); var ol=el("ol","aghow"); (D.how||[]).forEach(function(t){ ol.appendChild(el("li",null,t)); }); sh.appendChild(ol);
    var b=btn(L("Samajh gaya","Got it"),"play",close); b.style.width="100%"; sh.appendChild(b); }); }
  function settings(){ A.sheet(function(sh,close){ var s=load(); sh.appendChild(el("h3",null,"⚙️ Settings"));
    [["snd","🔊",L("Awaaz","Sound")],["mus","🎵",L("Music","Music")],["vib","📳",L("Vibration","Vibration")]].forEach(function(o){ var r=el("button","agset"+(s.set[o[0]]?" on":"")); r.type="button"; r.appendChild(el("span",null,o[1]+"  "+o[2])); r.appendChild(el("b",null,s.set[o[0]]?"ON":"OFF"));
      r.addEventListener("click",function(){ var x=load(); x.set[o[0]]=x.set[o[0]]?0:1; save(x); applySet(); r.classList.toggle("on",!!x.set[o[0]]); r.lastChild.textContent=x.set[o[0]]?"ON":"OFF"; SND.play("click"); if(o[0]==="mus"&&G.inPlay) SND.music(!!x.set.mus,hash(D.k)%5); }); sh.appendChild(r); });
    var b=btn(L("Theek hai","Done"),"play",close); b.style.cssText+="width:100%;margin-top:10px"; sh.appendChild(b); }); }
  /* 🔢 level chuno */
  G.levels=function(page){ var w=screen(), s=load(); bgImg(w,G.skin().bg||D.bg); var top=el("div","agtop"); top.appendChild(rbtn("close",G.home)); top.appendChild(el("div","agpill",L("Level chuno","Choose level"))); top.appendChild(el("i")); w.appendChild(top);
    var per=30, maxP=Math.floor((Math.max(s.lv,1)-1)/per); page=page==null?maxP:Math.max(0,page); var g=el("div","aglv");
    for(var i=1;i<=per;i++){ (function(n){ var open=n<=s.lv, b=el("button","aglb"+(open?"":" lk")+(n===s.lv?" cur":"")); b.type="button";
        if(open){ b.appendChild(el("b",null,String(n))); var st=s.stars[n]|0; b.appendChild(el("small",null,"★".repeat(st)+"☆".repeat(3-st))); b.addEventListener("click",function(){ SND.play("click"); G.play(n); }); }
        else b.appendChild(uiIc("lock","aglk")); g.appendChild(b); })(page*per+i); }
    w.appendChild(g); var nav=el("div","agrow"); if(page>0) nav.appendChild(btn("◀ "+(page*per-per+1)+"-"+(page*per),"cont",function(){ G.levels(page-1); }));
    if(page<maxP+1) nav.appendChild(btn((page*per+per+1)+"-"+(page*per+2*per)+" ▶","cont",function(){ G.levels(page+1); })); w.appendChild(nav); };
  /* 🎮 khel ka screen */
  var RAF=0;
  function stop(){ if(RAF) cancelAnimationFrame(RAF); RAF=0; G.inPlay=false; SND.hook=null; if(G.cur&&G.cur.off) try{ G.cur.off(); }catch(e){} G.cur=null; if(G._off) try{ G._off(); }catch(e){} G._off=null; }
  function tier(lv){ return {boss:lv>1&&lv%10===0, hard:lv>1&&lv%5===0&&lv%10!==0, rest:lv>2&&lv%5===1}; }
  function effLv(lv){ if(lv<=1) return 1; var T=tier(lv); return Math.max(2,Math.round(lv*1.6+(T.hard?6:0)+(T.boss?12:0)-(T.rest?3:0))); }
  function intro(w,lv,T,news){ var o=el("div","agintro"+(T.boss?" boss":T.hard?" hard":"")); o.appendChild(el("b",null,"LEVEL "+lv));
    if(T.boss||T.hard) o.appendChild(el("i",null,T.boss?"👑 BOSS LEVEL":"🔥 HARD LEVEL")); if(news) o.appendChild(el("small",null,"🆕 "+news));
    w.appendChild(o); if(T.boss||T.hard) SND.play("star"); setTimeout(function(){ o.classList.add("out"); },news?2100:1300); setTimeout(function(){ o.remove(); },news?2600:1800); }
  /* v72: 🔄 ghuma ke (landscape) khelo — app me phone khud ghoomta hai, browser me full screen + lock */
  function rotate(on){ var N=window.ASBNative; try{ if(N&&N.setLandscape){ N.setLandscape(!!on); return true; } }catch(e){}
    try{ if(on){ var de=document.documentElement; (de.requestFullscreen?de.requestFullscreen():Promise.resolve()).then(function(){ return screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape"); }).catch(function(){ A.toast(L("📱 Phone ko tedha karke khelo","📱 Turn your phone sideways")); }); }
      else { try{ screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock(); }catch(e){} if(document.fullscreenElement&&document.exitFullscreen) document.exitFullscreen().catch(function(){}); } }catch(e){} return false; }
  G.rotate=rotate;
  G.play=function(lv){ stop(); applySet(); SND.unlock(); if(D.land&&load().set.land) rotate(true); var w=screen(), sk=G.skin(); bgImg(w,sk.bg||D.bg); G.lv=lv;
    var top=el("div","agtop agplay"); var pb=rbtn("pause",pause,"Pause"); top.appendChild(pb); var mid=el("div","aghud"); top.appendChild(mid); var hb=rbtn("hint",function(){ G.cur&&G.cur.hint&&G.cur.hint(); },"Hint"); top.appendChild(hb); w.appendChild(top);
    var stage=el("div","agstage"); w.appendChild(stage); var cv=document.createElement("canvas"); cv.className="agcv"; stage.appendChild(cv);
    var bot=el("div","agbot"); w.appendChild(bot);
    var api={w:w,stage:stage,cv:cv,c:cv.getContext("2d"),lv:lv,skin:sk,rng:rng(hash(D.k+":"+lv)),SND:SND,L:L,
      hud:function(items){ mid.textContent=""; items.forEach(function(it){ var d=el("div","aghi"); d.appendChild(el("small",null,it[0])); d.appendChild(el("b",null,String(it[1]))); mid.appendChild(d); }); },
      boosters:function(list){ bot.textContent=""; list.forEach(function(b){ var x=el("button","agboost"+(b.on?" on":"")); x.type="button"; x.appendChild(el("i",null,b.e)); x.appendChild(el("small",null,b.n)); if(b.c!=null) x.appendChild(el("em",null,String(b.c)));
          x.addEventListener("click",function(){ SND.play("click"); b.fn&&b.fn(); }); bot.appendChild(x); }); },
      win:function(stars,score,extra){ win(stars,score,extra); }, lose:function(why){ lose(why); }, hideHint:function(){ hb.style.visibility="hidden"; },
      size:function(){ var r=stage.getBoundingClientRect(), d=Math.min(2,window.devicePixelRatio||1); cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d); cv.style.width=r.width+"px"; cv.style.height=r.height+"px"; api.W=r.width; api.H=r.height; api.d=d; api.c.setTransform(d,0,0,d,0,0); return api; },
      loop:function(fn){ var lt=performance.now(); (function f(t){ if(!cv.isConnected){ stop(); SND.music(false); if(D.land) rotate(false); return; } RAF=requestAnimationFrame(f); var dt=Math.min(.05,(t-lt)/1000); lt=t; if(G.paused||document.hidden) return; try{ fn(dt,t); api._fxDraw&&api._fxDraw(dt,t); }catch(e){ console.error(e); } })(lt); },
      pt:function(e){ var r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; }, chal:G.chal||0};
    /* v72: Play Store jaisa mushkil-pan — har 5th level 🔥 HARD, har 10th 👑 BOSS, uske baad ek aasaan "saans" level (sawtooth).
       Game ko "asli mushkil" (eff) level milta hai, screen par wahi level number dikhta hai. */
    var T=tier(lv); api.hard=T.hard; api.boss=T.boss; api.rest=T.rest; api.eff=effLv(lv); api.lv=lv;
    w.classList.toggle("aghard",T.hard); w.classList.toggle("agboss",T.boss);
    /* v72: juice — jhatka (shake), chamak (flash), upar uthte shabd; har game ki awaaz se apne aap */
    var FX={tr:0,fl:null,txt:[],pt:[]}; api.fx={shake:function(k){ FX.tr=Math.min(1,FX.tr+(k||.3)); }, flash:function(col,a){ FX.fl={c:col||"#fff",a:a||.35,t0:performance.now()}; },
      text:function(x,y,str,col,big){ FX.txt.push({x:x,y:y,s:str,c:col||"#ffd24a",t0:performance.now(),big:big}); },
      burst:function(x,y,col,n){ for(var i=0;i<(n||12);i++){ var a=Math.random()*6.283, v=120+Math.random()*260; FX.pt.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,c:col||"#ffd24a",t0:performance.now(),r:2+Math.random()*3}); } }};
    var PRAISE=[["Badhiya!","Nice!"],["Shandaar!","Great!"],["Kamaal!","Awesome!"],["Zabardast!","Amazing!"],["Dhamaal!","Epic!"]], pi=0, lastP=0;
    api.sndHook=function(n){ var now=performance.now();
      if(n==="combo"){ api.fx.shake(.35); api.fx.flash("#ffd24a",.18); if(now-lastP>700){ lastP=now; var p=PRAISE[pi++%PRAISE.length]; api.fx.text((api.W||300)/2,(api.H||400)*.38,L(p[0],p[1]),"#ffd24a",1); } }
      else if(n==="bad"||n==="lose"){ api.fx.shake(.45); api.fx.flash("#ef4444",.22); } else if(n==="clang"){ api.fx.shake(.3); } else if(n==="thud"){ api.fx.shake(.15); } else if(n==="star"||n==="coin"){ api.fx.flash("#fff7ae",.08); } };
    api._fxDraw=function(dt,t){ var c=api.c, W=api.W, H=api.H;
      if(FX.tr>0){ var m=FX.tr*FX.tr; cv.style.transform="translate("+((Math.random()*2-1)*10*m).toFixed(1)+"px,"+((Math.random()*2-1)*8*m).toFixed(1)+"px) rotate("+((Math.random()*2-1)*.012*m).toFixed(4)+"rad)"; FX.tr=Math.max(0,FX.tr-dt*1.6); if(FX.tr===0) cv.style.transform=""; }
      if(FX.fl){ var k=(t-FX.fl.t0)/260; if(k>=1) FX.fl=null; else { c.save(); c.globalAlpha=FX.fl.a*(1-k); c.fillStyle=FX.fl.c; c.fillRect(0,0,W,H); c.restore(); } }
      if(FX.pt.length){ c.save(); FX.pt=FX.pt.filter(function(p){ var k=(t-p.t0)/700; if(k>=1) return false; p.vy+=700*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; c.globalAlpha=1-k; c.fillStyle=p.c; c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); return true; }); c.restore(); }
      if(FX.txt.length){ FX.txt=FX.txt.filter(function(o){ var k=(t-o.t0)/(o.big?900:700); if(k>=1) return false; var sc=k<.15?.6+k/.15*.5:1.1-(k-.15)*.12, fs=o.big?34:20; c.save(); c.globalAlpha=k>.7?(1-k)/.3:1; c.translate(o.x,o.y-k*40); c.scale(sc,sc); c.font="900 "+fs+"px system-ui,sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=fs*.22; c.strokeStyle="rgba(40,10,0,.75)"; c.strokeText(o.s,0,0); var g=c.createLinearGradient(0,-fs/2,0,fs/2); g.addColorStop(0,"#fff7ae"); g.addColorStop(1,o.c); c.fillStyle=g; c.fillText(o.s,0,0); c.restore(); return true; }); } };
    G.paused=false; G.inPlay=true; SND.hook=api.sndHook; SND.play("start"); SND.music(true,hash(D.k)%5);
    requestAnimationFrame(function(){ api.size(); G.cur=D.start(api,api.eff)||{}; ro(); setTimeout(ro,80); intro(w,lv,T,(D.news&&D.news(lv))||(G.cur&&G.cur.news)); });
    var ro=function(){ if(!G.cur||!cv.isConnected) return; var r=stage.getBoundingClientRect(); if(r.width<2||r.height<2||(Math.abs(r.width-api.W)<1&&Math.abs(r.height-api.H)<1)) return; api.size(); G.cur.resize&&G.cur.resize(); };
    window.addEventListener("resize",ro); var RO=null; try{ RO=new ResizeObserver(ro); RO.observe(stage); }catch(e){} var off0=function(){ window.removeEventListener("resize",ro); try{ RO&&RO.disconnect(); }catch(e){} };
    G._off=off0; };
  function pause(){ G.paused=true; SND.music(false); A.sheet(function(sh,close){ var cl=function(){ G.paused=false; SND.music(true,hash(D.k)%5); close(); };
    sh.appendChild(el("h3",null,"⏸ "+L("Ruk gaya","Paused")+" · Level "+G.lv));
    var a=btn(L("Resume","Resume"),"play",cl,"playp"); a.style.width="100%"; sh.appendChild(a);
    var b=btn(L("Restart","Restart"),"restart",function(){ close(); G.play(G.lv); },"restart"); b.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(b);
    var s=btn("Settings","settings",function(){ close(); settings(); G.paused=false; },"music"); s.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(s);
    var h=btn(L("Home","Home"),"home",function(){ close(); stop(); G.home(); },"close"); h.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(h); }); }
  function share(lv,score){ var u="https://asbrewards.online/tn/games?g="+D.k+"&lv="+lv+"&ch="+(score|0), t=L("Mera score "+score+" — Level "+lv+" me mujhe haraa ke dikhao! 😎 "+D.n,"I scored "+score+" on level "+lv+" — beat me! 😎 "+D.n);
    try{ if(navigator.share){ navigator.share({title:D.n,text:t,url:u}).catch(function(){}); return; } }catch(e){} try{ navigator.clipboard.writeText(t+" "+u); A.toast("🔗 "+L("Link copy ho gaya — dost ko bhejo","Link copied — send it to a friend")); }catch(e){ A.toast(u); } }
  function win(stars,score,extra){ if(!G.inPlay) return; var s=load(), lv=G.lv; stars=Math.max(1,Math.min(3,stars|0)); G.inPlay=false; SND.music(false);
    s.stars[lv]=Math.max(s.stars[lv]|0,stars); if(lv>=s.lv) s.lv=lv+1; s.wins++; s.best=Math.max(s.best,score|0); save(s);
    var coins=2+stars*2; try{ A.coin&&A.coin.add(coins); }catch(e){}
    SND.play("win"); SND.vib([30,40,30]); try{ A.confetti(); }catch(e){}
    var beat=G.chal&&score>=G.chal?" · 🏆 "+L("Dost ko haraa diya!","You beat your friend!"):"";
    setTimeout(function(){ var wr=G.cur&&G.cur.wrap||document.querySelector(".agw"); if(!wr) return;
      var o=A.over(wr,"🎉 Level "+lv+" "+L("paar!","cleared!"),"⭐ "+stars+"/3 · "+L("Score ","Score ")+(score|0)+" · +"+coins+" 🪙"+beat+(extra?" · "+extra:""),null,
        [[L("▶ Next · Level ","▶ Next · Level ")+(lv+1),"agb-next",function(){ G.play(lv+1); }],[L("🔄 Replay","🔄 Replay"),"agb-restart",function(){ G.play(lv); }],["🤝 "+L("Dost ko challenge","Challenge a friend"),"agb-cont",function(){ share(lv,score); }],["🏠 Home","agb-home",function(){ G.home(); }]],s.wins);
      if(o){ o.classList.add("agover"); if(!o.querySelector("img")){ var sr=el("div","agstars"); for(var i=0;i<3;i++){ var x=el("i",i<stars?"on":""); x.textContent="★"; x.style.animationDelay=(i*.25)+"s"; sr.appendChild(x); } o.insertBefore(sr,o.firstChild); }
        for(var j=0;j<stars;j++) setTimeout(function(){ SND.play("star"); },300+j*250); setTimeout(function(){ SND.play("coin"); },1100); } },450); }
  function lose(why){ if(!G.inPlay) return; G.inPlay=false; SND.music(false); SND.play("lose"); SND.vib(80); var lv=G.lv;
    setTimeout(function(){ var wr=G.cur&&G.cur.wrap||document.querySelector(".agw"); if(!wr) return;
      var o=A.over(wr,"💔 "+(why||L("Haar gaye","Level failed")),L("Koi baat nahi — phir se try karo!","No worries — try again!"),null,[[L("🔄 Phir se","🔄 Try again"),"agb-restart",function(){ G.play(lv); }],["🏠 Home","agb-home",function(){ G.home(); }]]);
      if(o) o.classList.add("agover"); },400); }
  G.open=function(){ G.home(); };
  return G; }

/* ---------------- CSS ---------------- */
(function(){ if(document.getElementById("agkcss")) return; var st=document.createElement("style"); st.id="agkcss"; var c="";
  for(var k in COL){ var v=COL[k]; c+=".agb-"+k+"{background:linear-gradient(180deg,"+v[0]+","+v[1]+")!important;border-color:"+v[2]+"!important;box-shadow:0 5px 0 "+v[2]+",0 8px 14px rgba(0,0,0,.35)!important}"; }
  st.textContent=c+
  ".agbody{padding:0!important;overflow:hidden}.agw{position:relative;height:100%;min-height:100%;display:flex;flex-direction:column;color:#fff;overflow:hidden}"+
  ".agbg{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}.agbg:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,4,24,.25),rgba(8,4,24,.05) 40%,rgba(8,4,24,.45))}"+
  ".agw>*:not(.agbg):not(.agintro){position:relative;z-index:1}"+
  ".agtop{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:calc(10px + env(safe-area-inset-top)) 8px 6px}"+
  ".agpill{padding:7px 14px;border-radius:99px;background:rgba(10,6,30,.6);border:2px solid rgba(255,255,255,.25);font-weight:900;font-size:.9rem;backdrop-filter:blur(4px)}"+
  ".agic{display:inline-block;width:40px;height:40px;background-repeat:no-repeat;flex:none}"+
  ".agr{flex:none;width:46px;height:46px;padding:0;border:0;background:none;border-radius:50%;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45));transition:transform .08s}.agr:active{transform:scale(.88)}.agr .agic{width:46px;height:46px}"+
  ".aglogo{display:flex;justify-content:center;margin:6px 16px 0}.aglogo img{width:min(88vw,420px);max-height:30vh;object-fit:contain;height:auto;filter:drop-shadow(0 8px 16px rgba(0,0,0,.55));animation:agbob 3s ease-in-out infinite}"+
  "@keyframes agbob{50%{transform:translateY(-6px) rotate(-1deg)}}.agtag{text-align:center;margin:4px 20px;font-weight:800;text-shadow:0 2px 6px #000}"+
  ".agmid{margin-top:auto;padding:14px 18px 10px;display:flex;flex-direction:column;gap:12px;min-height:0;overflow-y:auto}"+
  ".agb{display:flex;align-items:center;justify-content:center;gap:8px;min-height:54px;padding:10px 18px;border-radius:18px;border:3px solid;color:#fff;font-weight:900;font-size:1.08rem;letter-spacing:.02em;text-shadow:0 2px 0 rgba(0,0,0,.35);transition:transform .08s,box-shadow .08s}"+
  ".agb:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.4)!important}.agb .agbi{width:30px;height:30px}.agb-hint,.agb-shop,.agb-settings{color:#2a1a00;text-shadow:0 1px 0 rgba(255,255,255,.5)}.agb-settings{color:#111}"+
  ".agrow{display:flex;gap:10px}.agrow>*{flex:1;min-width:0;padding-left:8px;padding-right:8px}"+
  ".agskins small{display:block;text-align:center;opacity:.85;font-weight:800;margin-bottom:6px;text-shadow:0 1px 4px #000}.agsk{display:flex;gap:8px;justify-content:center}"+
  ".agskb{flex:1;max-width:120px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:16px;border:3px solid rgba(255,255,255,.3);background:rgba(10,6,30,.55);color:#fff;font-weight:800;font-size:.78rem}"+
  ".agskb.on{border-color:#ffd24a;background:rgba(255,210,74,.22);box-shadow:0 0 14px rgba(255,210,74,.5)}.agskb img{width:46px;height:46px;object-fit:contain}"+
  ".agfoot{text-align:center;font-size:.72rem;opacity:.8;margin:0 0 calc(10px + env(safe-area-inset-bottom));text-shadow:0 1px 3px #000}"+
  ".aglv{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:10px 14px;overflow:auto}"+
  ".aglb{aspect-ratio:1;border-radius:16px;border:3px solid #1e3a8a;background:linear-gradient(180deg,#60a5fa,#2563eb);box-shadow:0 4px 0 #1e3a8a;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0}"+
  ".aglb b{font-size:1.25rem;font-weight:900;text-shadow:0 2px 0 rgba(0,0,0,.3)}.aglb small{color:#ffd24a;font-size:.7rem;letter-spacing:-1px}.aglb.cur{background:linear-gradient(180deg,#4ade80,#16a34a);border-color:#14532d;box-shadow:0 4px 0 #14532d}"+
  ".aglb.lk{background:linear-gradient(180deg,#9ca3af,#4b5563);border-color:#374151;box-shadow:0 4px 0 #374151}.aglk{width:34px;height:34px}"+
  ".agplay{padding-bottom:2px}.aghud{flex:1;min-width:0;display:flex;justify-content:center;gap:5px}.aghi{flex:0 1 auto;min-width:0;max-width:30%;overflow:hidden;text-align:center;padding:4px 8px;border-radius:14px;background:rgba(10,6,30,.65);border:2px solid rgba(255,255,255,.22)}"+
  ".aghi small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.62rem;opacity:.8;font-weight:800;text-transform:uppercase}.aghi b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:1.05rem;font-weight:900}"+
  ".agstage{flex:1;position:relative;min-height:0;margin:4px 6px}.agcv{position:absolute;inset:0;touch-action:none}"+
  ".agbot{display:flex;justify-content:center;flex-wrap:nowrap;gap:clamp(4px,2vw,10px);padding:6px 10px calc(10px + env(safe-area-inset-bottom))}.agbot:empty{display:none}"+
  ".agboost{position:relative;flex:0 1 64px;min-width:44px;width:64px;height:64px;border-radius:18px;border:3px solid #854d0e;background:linear-gradient(180deg,#fde68a,#f59e0b);box-shadow:0 4px 0 #854d0e;color:#2a1a00;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0}"+
  ".agboost i{font-style:normal;font-size:1.5rem;line-height:1}.agboost small{font-size:.56rem;font-weight:900}.agboost em{position:absolute;top:-8px;right:-8px;min-width:22px;height:22px;border-radius:11px;background:#ef4444;color:#fff;font-style:normal;font-weight:900;font-size:.75rem;display:grid;place-items:center;border:2px solid #fff}"+
  ".agboost.on{outline:3px solid #fff;box-shadow:0 0 16px #fde047}.agboost:active{transform:translateY(3px)}"+
  ".agset{display:flex;justify-content:space-between;align-items:center;width:100%;margin:6px 0;padding:14px 16px;border-radius:16px;border:2px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:inherit;font-weight:800}.agset b{color:#ef4444}.agset.on b{color:#22c55e}"+
  ".aghow{line-height:1.5;padding-left:20px}"+
  ".agw>.agintro{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%) scale(.6);z-index:8;pointer-events:none;text-align:center;padding:14px 26px;border-radius:22px;background:rgba(10,6,40,.82);border:4px solid #60a5fa;box-shadow:0 10px 30px rgba(0,0,0,.5);animation:agin .35s cubic-bezier(.2,1.6,.4,1) forwards}"+
".agintro b{display:block;font-size:2rem;font-weight:900;letter-spacing:.06em;color:#fff;text-shadow:0 3px 0 #1e3a8a}.agintro i{display:block;font-style:normal;font-weight:900;font-size:1.05rem;margin-top:4px}.agintro small{display:block;margin-top:6px;font-weight:800;font-size:.9rem;color:#fde68a;max-width:260px}"+
".agintro.hard{border-color:#f97316}.agintro.hard i{color:#fb923c}.agintro.boss{border-color:#facc15;background:rgba(60,20,0,.85)}.agintro.boss i{color:#facc15}.agintro.out{animation:agout .45s ease forwards}"+
"@keyframes agin{to{transform:translate(-50%,-50%) scale(1)}}@keyframes agout{to{opacity:0;transform:translate(-50%,-80%) scale(.9)}}"+
".aghard .aghud .aghi{border-color:rgba(249,115,22,.85);box-shadow:0 0 10px rgba(249,115,22,.45)}.agboss .aghud .aghi{border-color:rgba(250,204,21,.9);box-shadow:0 0 12px rgba(250,204,21,.5)}"+
".agw .agcv{will-change:transform}.agrot{position:absolute;right:10px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:4}"+"@media (max-height:640px){.agmid{gap:8px;padding:8px 14px 6px}.agb{min-height:46px;padding:8px 12px;font-size:1rem}.aglogo img{max-height:24vh}.agskb img{width:38px;height:38px}.agtag{margin:2px 14px;font-size:.85rem}}"+"@media (max-width:340px){.agb{font-size:.92rem;gap:5px}.agb .agic{width:24px;height:24px}}"+"@media (max-width:380px){.aghi{padding:3px 6px}.aghi b{font-size:.92rem}.aghi small{font-size:.56rem}.agr,.agr .agic{width:40px;height:40px}.agboost{height:58px}}"+".agw>.rmover{z-index:9}.agover{text-align:center}.agover .btn{border:3px solid;border-radius:16px!important;color:#fff;font-weight:900;min-height:48px;text-shadow:0 2px 0 rgba(0,0,0,.3)}.agstars{display:flex;justify-content:center;gap:6px;margin:0 0 4px}.agstars i{font-style:normal;font-size:2.8rem;color:#4b5563;text-shadow:0 3px 0 rgba(0,0,0,.35)}"+
  ".agstars i.on{color:#ffd24a;animation:agstar .5s both}@keyframes agstar{0%{transform:scale(0) rotate(-40deg)}70%{transform:scale(1.35)}100%{transform:scale(1)}}";
  document.head.appendChild(st); })();
window.AGK={make:make,btn:btn,rbtn:rbtn,SND:SND,rng:rng,hash:hash,img:img,ok:ok,atlas:atlas,uiIc:uiIc,L:L};
})();
