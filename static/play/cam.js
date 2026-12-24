/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 📸 Camera War v69 — phone ke camera se jung (Instagram wale viral game jaisa).
   3 mode:
   📸 Camera Masti  — ek phone: camera me jo dost dikhe uske upar jaan ki patti, maaro to damage, HEADSHOT, K.O.
   ⚔️ Dost se Jung  — do phone, room code: tum dost ko maaro to uske phone me jaan ghate. 3 round.
   🤖 Robot Hamla   — akele: kamre me portal se robot / bhoot aate hain, phone ghuma kar dhundo aur maaro. Level kabhi khatam nahi.
   12 hathiyar: Pistol, Chappal, Tamatar, AK, Paani gubbara, Shotgun, Tawa, Sniper, Baraf gun, Laser, Bomb, Rocket.
   Insaan pehchanne wali "AI aankh" (MediaPipe Pose) phone ke andar hi chalti hai — tasveer kahin nahi jaati.
   Data sirf phone me: localStorage "asb_cw" = {lv, wins, best, ko, dmg, own[], w, mute, safe} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.cam) return;
var X=A.gxb||{}, el=A.el, KEY="asb_cw";
function en(){ try{ return X.lang&&X.lang()==="en"; }catch(e){ return false; } }
function L(h,e){ return en()?e:h; }
function B(a,b,c){ return A.B(a,b,c); }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; s.best=s.best|0; s.ko=s.ko|0; s.dmg=s.dmg|0;
  s.own=Array.isArray(s.own)?s.own:[]; s.w=s.w||"pistol"; return s; }
function save(s){ try{ localStorage.setItem(KEY,JSON.stringify(s)); }catch(e){} }
function body(){ return document.querySelector(".camw .rmbody"); }
function clamp(v,a,b){ return v<a?a:v>b?b:v; }
function now(){ return performance.now(); }

/* ---------------- 🖼 Asad ki tasveerein (robot, bhoot, boss, portal, inaam) ---------------- */
var AT={"w":1024,"h":745,"f":{"b_gunner":[0,0,196,260],"b_mech2":[198,0,259,260],"b_samurai":[459,0,207,260],"portal":[668,0,250,260],"b_mech":[0,262,300,223],"robo":[302,262,219,220],"e_mummy":[523,262,159,180],"e_ghost":[684,262,166,170],"e_slime":[0,487,173,158],"e_bat":[175,487,180,117],"p_bomb":[357,487,91,110],"p_key":[450,487,85,110],"p_potion":[537,487,83,110],"p_star":[622,487,110,107],"p_boots":[734,487,110,106],"p_heart":[846,487,110,99],"p_chest":[0,647,110,98],"p_gem":[112,647,110,93]}};
var IMG=new Image(); IMG.src="/brand/cw_at.webp?v=2";
function ok(im){ return im&&im.complete&&im.naturalWidth>0; }
function spr(c,n,x,y,h,al,flip,rot){ var f=AT.f[n]; if(!f||!ok(IMG)) return false; var w=h*f[2]/f[3]; c.save(); c.translate(x,y); if(rot) c.rotate(rot); if(flip) c.scale(-1,1); if(al!=null) c.globalAlpha*=al;
  c.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-h/2,w,h); c.restore(); return true; }
var BGS=[1,2,3,4,5,6].map(function(i){ var im=new Image(); im.src="/brand/bgs_"+i+".webp"; return im; });

/* ---------------- 🔫 hathiyar ---------------- */
/* t: gun = seedhi goli, throw = phenk ke, beam = laser. dmg = ek vaar, rate = kitne ms baad agla, mag = ek baar me kitne, rel = reload ms */
var W=[
  {k:"pistol",n:"Pistol",e:"🔫",t:"gun",dmg:14,rate:240,mag:12,rel:1000,lv:1,cost:0,col:"#3a3f4b",snd:"pistol"},
  {k:"chappal",n:"Chappal",e:"🩴",t:"throw",dmg:16,rate:380,mag:6,rel:800,lv:1,cost:0,snd:"chappal",fun:1,stick:1},
  {k:"tamatar",n:"Tamatar",e:"🍅",t:"throw",dmg:11,rate:260,mag:10,rel:800,lv:3,cost:120,snd:"splat",splat:"#e11d2e"},
  {k:"ak",n:"AK Rifle",e:"🔫",t:"gun",dmg:9,rate:105,mag:30,rel:1500,lv:5,cost:300,auto:1,col:"#5b4632",snd:"rifle"},
  {k:"gubbara",n:"Paani Gubbara",e:"🎈",t:"throw",dmg:13,rate:420,mag:5,rel:900,lv:7,cost:250,snd:"splash",splat:"#38bdf8",area:.07},
  {k:"shotgun",n:"Shotgun",e:"💥",t:"gun",dmg:9,pel:5,spread:.06,rate:720,mag:6,rel:1800,lv:9,cost:500,col:"#6b3d1f",snd:"shotgun"},
  {k:"tawa",n:"Tawa",e:"🍳",t:"throw",dmg:28,rate:640,mag:3,rel:1000,lv:12,cost:450,snd:"tawa",fun:1,stick:1},
  {k:"sniper",n:"Sniper",e:"🎯",t:"gun",dmg:62,rate:1250,mag:5,rel:2000,lv:15,cost:900,col:"#2f4a2f",snd:"sniper",zoom:1},
  {k:"baraf",n:"Baraf Gun",e:"❄️",t:"beam",dmg:5,rate:120,mag:30,rel:1400,lv:18,cost:800,col:"#7dd3fc",snd:"freeze",freeze:1,auto:1},
  {k:"laser",n:"Laser Gun",e:"⚡",t:"beam",dmg:8,rate:80,mag:40,rel:1500,lv:22,cost:1200,col:"#c026d3",snd:"laser",auto:1},
  {k:"bomb",n:"Bomb",e:"💣",t:"throw",dmg:55,rate:1100,mag:3,rel:1500,lv:26,cost:1500,snd:"boom",boom:.16},
  {k:"rocket",n:"Rocket",e:"🚀",t:"throw",dmg:85,rate:1600,mag:2,rel:2600,lv:30,cost:2200,snd:"rocket",boom:.2,rk:1}];
function wGet(k){ for(var i=0;i<W.length;i++) if(W[i].k===k) return W[i]; return W[0]; }
function wOpen(w,st){ return w.cost===0||st.lv>=w.lv||st.own.indexOf(w.k)>=0; }

if(A.en) A.en({});

/* ---------------- 🔊 awaaz (code se bani — download kuch nahi) ---------------- */
var SND=(function(){
  var ac=null, mg=null, nb=null, dest=null, mute=false;
  function ctx(){ if(ac) return ac; try{ var C=window.AudioContext||window.webkitAudioContext; ac=new C(); mg=ac.createGain(); mg.gain.value=.8; mg.connect(ac.destination);
      try{ dest=ac.createMediaStreamDestination(); mg.connect(dest); }catch(e){ dest=null; }
      var n=ac.sampleRate, b=ac.createBuffer(1,n,n), d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=Math.random()*2-1; nb=b; }catch(e){ ac=null; } return ac; }
  function noise(t0,dur,type,f0,f1,q,vol){ var c=ctx(); if(!c) return; var s=c.createBufferSource(); s.buffer=nb; var f=c.createBiquadFilter(); f.type=type; f.frequency.setValueAtTime(f0,t0); if(f1) f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t0+dur); f.Q.value=q||1;
    var g=c.createGain(); g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(.001,t0+dur); s.connect(f); f.connect(g); g.connect(mg); s.start(t0,Math.random()*.5); s.stop(t0+dur+.02); }
  function tone(t0,dur,type,f0,f1,vol){ var c=ctx(); if(!c) return; var o=c.createOscillator(); o.type=type; o.frequency.setValueAtTime(f0,t0); if(f1) o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
    var g=c.createGain(); g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(.001,t0+dur); o.connect(g); g.connect(mg); o.start(t0); o.stop(t0+dur+.02); }
  var FUN=["a3","a208","a262","a401","a419","a124","a145","a373","x_boing1","x_boing2"], mp={};
  function mp3(k,vol){ if(mute) return; try{ var a=mp[k]; if(!a){ a=mp[k]=new Audio("/gsnd/"+k+".mp3"); a.preload="auto"; } var b=a.cloneNode(); b.volume=vol||.8; var p=b.play(); if(p&&p.catch) p.catch(function(){});
      if(dest&&ac&&ac.createMediaElementSource){ try{ var src=ac.createMediaElementSource(b); src.connect(mg); }catch(e){} } }catch(e){} }
  var P={
    pistol:function(t){ noise(t,.14,"lowpass",3200,500,.7,.9); tone(t,.12,"sine",150,45,.8); },
    rifle:function(t){ noise(t,.08,"lowpass",3600,700,.7,.7); tone(t,.07,"sine",130,50,.6); },
    shotgun:function(t){ noise(t,.32,"lowpass",2200,180,.8,1); tone(t,.22,"sine",110,35,1); },
    sniper:function(t){ noise(t,.05,"highpass",2500,0,.7,.9); noise(t+.01,.5,"lowpass",1400,120,.8,.9); tone(t,.35,"sine",90,30,1); },
    laser:function(t){ tone(t,.14,"sawtooth",1600,220,.25); tone(t,.12,"square",900,300,.08); },
    freeze:function(t){ tone(t,.18,"sine",700,1900,.25); noise(t,.18,"highpass",5000,0,1,.12); },
    chappal:function(t){ noise(t,.05,"bandpass",1400,0,1.2,1); tone(t,.08,"triangle",220,90,.7); },
    splat:function(t){ noise(t,.18,"lowpass",900,120,1,.9); tone(t,.12,"sine",240,70,.5); },
    splash:function(t){ noise(t,.4,"highpass",1800,700,.6,.6); noise(t,.2,"lowpass",700,150,.8,.6); },
    tawa:function(t){ [520,1330,2450,3600].forEach(function(f,i){ tone(t,.9-i*.15,"sine",f,0,.25/(i+1)); }); noise(t,.03,"bandpass",3000,0,2,.5); },
    boom:function(t){ noise(t,1.1,"lowpass",900,60,.7,1.2); tone(t,.6,"sine",70,28,1.2); },
    rocket:function(t){ noise(t,.45,"bandpass",400,2400,2,.5); },
    throw:function(t){ noise(t,.22,"bandpass",500,2200,3,.35); },
    hit:function(t){ tone(t,.09,"sine",180,60,.8); noise(t,.04,"lowpass",1500,0,1,.4); },
    head:function(t){ tone(t,.35,"sine",1760,0,.25); tone(t,.35,"sine",2637,0,.18); tone(t,.12,"sine",200,60,.8); },
    hurt:function(t){ tone(t,.25,"sawtooth",160,60,.35); noise(t,.15,"lowpass",800,100,1,.6); },
    reload:function(t){ tone(t,.025,"square",2200,0,.2); noise(t+.12,.12,"bandpass",1800,900,2,.3); tone(t+.32,.03,"square",1500,0,.25); },
    empty:function(t){ tone(t,.02,"square",2600,0,.18); },
    beep:function(t){ tone(t,.12,"sine",880,0,.35); },
    go:function(t){ tone(t,.3,"square",1320,0,.25); tone(t,.3,"sine",660,0,.3); },
    coin:function(t){ tone(t,.08,"square",1320,0,.15); tone(t+.07,.18,"square",1760,0,.15); },
    pick:function(t){ tone(t,.2,"sine",660,1320,.3); },
    die:function(t){ tone(t,.35,"square",400,80,.2); noise(t,.3,"lowpass",1200,200,1,.5); }};
  return {
    play:function(k){ if(mute) return; var c=ctx(); if(!c) return; if(c.state==="suspended") try{ c.resume(); }catch(e){} var f=P[k]; if(f) try{ f(c.currentTime+.005); }catch(e){} },
    fun:function(){ mp3(FUN[Math.floor(Math.random()*FUN.length)],.85); },
    unlock:function(){ var c=ctx(); if(c&&c.state==="suspended") try{ c.resume(); }catch(e){} },
    stream:function(){ ctx(); return dest?dest.stream:null; },
    get mute(){ return mute; }, set mute(v){ mute=!!v; } };
})();

/* ---------------- 🧠 AI aankh: insaan pehchano (MediaPipe Pose — phone ke andar) ---------------- */
var POSE={st:"", lm:null, err:"", p:null,
  load:function(){ if(POSE.p) return POSE.p; POSE.st="load";
    var V="0.10.14", base="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@"+V;
    var imp=new Function("u","return import(u)");
    POSE.p=new Promise(function(res,rej){ var to=setTimeout(function(){ rej(new Error("timeout")); },40000);
      imp(base+"/vision_bundle.mjs").then(function(m){ return m.FilesetResolver.forVisionTasks(base+"/wasm").then(function(fs){
          var mk=function(dlg){ return m.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",delegate:dlg},
            runningMode:"VIDEO",numPoses:3,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5}); };
          return mk("GPU").catch(function(){ return mk("CPU"); }); }); })
      .then(function(lm){ clearTimeout(to); POSE.lm=lm; POSE.st="ok"; res(lm); })
      .catch(function(e){ clearTimeout(to); POSE.st="err"; POSE.err=String(e&&e.message||e); POSE.p=null; rej(e); }); });
    return POSE.p; },
  detect:function(video,ts){ if(!POSE.lm) return null; try{ var r=POSE.lm.detectForVideo(video,ts); return (r&&r.landmarks)||[]; }catch(e){ return null; } }};
if(window.__cwTestPose) POSE=window.__cwTestPose;

/* ---------------- 📷 camera ---------------- */
var CAMS={stream:null,face:"environment"};
function camStop(){ try{ if(CAMS.stream) CAMS.stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} CAMS.stream=null; }
function camStart(video,face){ camStop(); CAMS.face=face||CAMS.face;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) return Promise.reject(new Error("nocam"));
  return navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:CAMS.face},width:{ideal:1280},height:{ideal:720}}}).then(function(s){
    CAMS.stream=s; video.srcObject=s; video.setAttribute("playsinline",""); video.muted=true; var p=video.play(); return (p&&p.then?p:Promise.resolve()).then(function(){ return s; }); }); }

/* ---------------- 🎮 game state ---------------- */
var G=null, RAF=0;
function stop(){ if(RAF) cancelAnimationFrame(RAF); RAF=0; camStop(); recStop(true); if(NET.on) NET.stopPoll(); if(G){ try{ G.off&&G.off(); }catch(e){} } G=null;
  try{ window.removeEventListener("deviceorientation",onOri,true); }catch(e){} }
function screenB(){ var b=body(); if(!b){ A.screen("camw"); b=body(); } stop(); b.textContent=""; return b; }

/* ---------------- 🏠 menu ---------------- */
function menu(){
  var b=screenB(), st=load();
  b.appendChild(A.head("📸 Camera War",function(){ stop(); A.hub(); },null,["cw_icon","📸"]));
  var sc=el("div","rmscroll cwm"); b.appendChild(sc);
  var hero=el("div","cwhero"); hero.appendChild(A.img("/brand/cw_ban.webp?v=1","","📸🔫")); sc.appendChild(hero);
  var stt=el("div","cwstat"); [["💀",st.ko,L("K.O. kiye","K.O.s")],["💥",st.dmg>9999?Math.round(st.dmg/1000)+"k":st.dmg,L("Kul damage","Total damage")],["🤖",st.lv,L("Robot level","Robot level")]].forEach(function(x){
    var d=el("div"); d.appendChild(el("i",null,x[0])); d.appendChild(el("b",null,String(x[1]))); d.appendChild(el("small",null,x[2])); stt.appendChild(d); }); sc.appendChild(stt);
  var md=el("div","cwmodes");
  [["masti","📸",L("Camera Masti","Camera Fun"),L("Ek phone · camera me dost ko maaro — jaan ki patti, HEADSHOT, K.O.","One phone · hit friends on camera — health bars, HEADSHOT, K.O."),"m1"],
   ["jung","⚔️",L("Dost se Jung","Friend Battle"),L("Do phone · room code · tum maaro to dost ke phone me jaan ghate","Two phones · room code · your hits drain their health"),"m2"],
   ["robot","🤖",L("Robot Hamla","Robot Attack"),L("Akele · kamre me portal se robot aate hain · Level ","Solo · robots pour out of a portal in your room · Level ")+st.lv,"m3"]].forEach(function(m){
    var c=el("button","cwmode "+m[4]); c.type="button"; c.appendChild(el("i",null,m[1])); var tx=el("span"); tx.appendChild(el("b",null,m[2])); tx.appendChild(el("small",null,m[3])); c.appendChild(tx); c.appendChild(el("em",null,"▶"));
    c.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} SND.unlock(); safety(function(){ if(m[0]==="jung") jungSheet(); else play(m[0]); }); }); md.appendChild(c); }); sc.appendChild(md);
  /* hathiyar */
  var wb=el("div","cwwb"); wb.appendChild(el("b",null,"🔫 "+L("Apna hathiyar chuno","Pick your weapon"))); var g=el("div","cwwg");
  W.forEach(function(w){ var open=wOpen(w,st), c=el("button","cww"+(st.w===w.k?" on":"")+(open?"":" lk")); c.type="button";
    c.appendChild(el("i",null,w.e)); c.appendChild(el("b",null,L(w.n,w.n))); c.appendChild(el("small",null,open?"💥 "+(w.pel?w.dmg+"×"+w.pel:w.dmg):"🔒 L"+w.lv+" · 🪙"+w.cost));
    c.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} if(!open){ buy(w); return; } var s2=load(); s2.w=w.k; save(s2); SND.play(w.snd==="boom"?"pick":w.snd); menu(); }); g.appendChild(c); });
  wb.appendChild(g); sc.appendChild(wb);
  sc.appendChild(el("p","rmhow",L("📸 Camera Masti: camera dost ki taraf karo, beech ka nishana uske upar rakho aur 🔥 dabao. Sar par lage to HEADSHOT (2x). Jaan khatam = K.O. 💀 · 🔴 dabakar reel record karo aur Instagram par daalo!",
    "📸 Camera Fun: point the camera at a friend, put the crosshair on them and tap 🔥. Head = HEADSHOT (2x). Health gone = K.O. 💀 · Tap 🔴 to record a reel for Instagram!")));
  sc.appendChild(el("p","rmfoot",L("⚠️ Sirf khel hai — kisi ko sach me mat maaro, phone mat phenko. Ghar ke andar, dost ki marzi se khelo. Sadak, school ya public jagah par nahi. Camera ki tasveer kahin nahi jaati — sab phone ke andar.",
    "⚠️ Just a game — never hit anyone for real or throw your phone. Play indoors with your friends' OK. Not on streets, at school or in public. Camera images never leave your phone.")));
}
function buy(w){ var C=A.coin; if(!C){ A.toast("🔒 "+L("Robot level ","Robot level ")+w.lv+L(" par khulega"," unlocks it")); return; }
  A.sheet(function(sh,close){ sh.appendChild(el("div",null,w.e)).style.fontSize="3rem"; sh.appendChild(el("h3",null,w.n));
    sh.appendChild(el("p","mut small",L("Robot Hamla ka Level "+w.lv+" jeet kar free, ya abhi 🪙 "+w.cost+" sikke se lo.","Free at Robot Attack level "+w.lv+", or get it now for 🪙 "+w.cost+".")));
    var r=el("div","row2 mt"); r.appendChild(B("🪙 "+w.cost+" "+L("me lo","buy"),"gold",function(){ if(!C.spend(w.cost)){ C.poor(w.cost); return; } var s=load(); s.own.push(w.k); s.w=w.k; save(s); close(); try{ A.confetti(); A.notify("success"); }catch(e){} A.toast(w.e+" "+w.n+" "+L("mil gaya!","unlocked!")); menu(); }));
    r.appendChild(B(L("Baad me","Later"),"",function(){ close(); })); sh.appendChild(r); }); }
function safety(go){ var st=load(); if(st.safe){ go(); return; }
  A.sheet(function(sh,close){ sh.appendChild(el("div",null,"📸⚠️")).style.fontSize="2.4rem"; sh.appendChild(el("h3",null,L("Khelne se pehle","Before you play")));
    var ul=el("div","cwsafe"); [L("🎮 Ye sirf khel hai — kisi ko sach me mat maaro.","🎮 It's only a game — never hit anyone for real."),L("📱 Phone mat phenko, haath se pakde raho.","📱 Never throw your phone — keep a grip on it."),L("🏠 Ghar ke andar, dost ki marzi se. Sadak / school / public jagah nahi.","🏠 Indoors, with your friends' OK. Not on streets, at school or in public."),L("🔒 Camera ki tasveer kahin upload nahi hoti.","🔒 Camera images are never uploaded.")].forEach(function(x){ ul.appendChild(el("p",null,x)); }); sh.appendChild(ul);
    var r=B("✅ "+L("Samajh gaya, chalo!","Got it, let's go!"),"gold",function(){ var s=load(); s.safe=1; save(s); close(); go(); }); r.style.cssText+="width:100%;margin-top:10px"; sh.appendChild(r); }); }

/* ---------------- 🌐 room (Dost se Jung) ---------------- */
var NET={code:"",pid:"",seat:-1,n:0,tm:0,on:false,
  post:function(u,b){ return fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b||{})}).then(function(r){ return r.json(); }); },
  send:function(d){ if(!NET.code) return; NET.post("/api/room/send",{code:NET.code,pid:NET.pid,d:d}).then(function(r){ if(r&&!r.ok&&r.error==="busy") setTimeout(function(){ NET.send(d); },900); }).catch(function(){ setTimeout(function(){ NET.send(d); },1200); }); },
  start:function(onEv){ NET.onEv=onEv; if(NET.on) return; NET.on=true; clearTimeout(NET.tm); NET.tick(); },
  stopPoll:function(){ NET.on=false; clearTimeout(NET.tm); },
  tick:function(){ if(!NET.on||!NET.code) return; NET.post("/api/room/poll",{code:NET.code,pid:NET.pid,since:NET.n}).then(function(r){
      if(!NET.on) return; if(r&&r.ok){ NET.room=r; var from=r.from|0; (r.ev||[]).forEach(function(e,k){ var ix=from+k; if(ix<NET.n) return; NET.n=ix+1; try{ NET.onEv&&NET.onEv(e,r); }catch(x){} }); if(!(r.ev||[]).length) NET.n=Math.max(NET.n,from); try{ NET.onEv&&NET.onEv(null,r); }catch(x){} }
      else if(r&&r.error==="nahi_mila"){ NET.on=false; A.toast("⚠️ "+L("Room khatam ho gaya","The room has ended")); return; }
      NET.tm=setTimeout(NET.tick,document.hidden?3000:(G&&G.mode==="jung"?700:1300)); }).catch(function(){ NET.tm=setTimeout(NET.tick,2500); }); }};
function myName(){ var n=""; try{ n=(JSON.parse(localStorage.getItem("asb_session")||"{}")||{}).name||""; }catch(e){} return (n||L("Khiladi","Player")).slice(0,14); }
function jungSheet(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"⚔️ "+L("Dost se Jung","Friend Battle")));
    sh.appendChild(el("p","mut small",L("Dono ke paas apna phone ho. Ek room banaye, doosra 5 akshar ka code daale. Phir ek doosre ko camera me dekh kar maaro — jiski jaan pehle khatam, wo round haara. 3 me se 2 round jeeto.","Both need a phone. One creates a room, the other enters the 5-letter code. Then hit each other on camera — whoever runs out of health loses the round. Best of 3.")));
    var c=B("➕ "+L("Room banao","Create room"),"gold",function(){ close(); createRoom(); }); c.style.cssText+="width:100%"; sh.appendChild(c);
    var inp=document.createElement("input"); inp.className="ldcode"; inp.maxLength=5; inp.placeholder="ABCDE"; inp.autocapitalize="characters"; inp.addEventListener("input",function(){ inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,""); }); sh.appendChild(inp);
    var j=B("🔗 "+L("Code se judo","Join with code"),"vio",function(){ if(inp.value.length<5){ A.toast(L("Poore 5 akshar daalo","Enter all 5 letters")); return; } close(); joinRoom(inp.value); }); j.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(j); }); }
function createRoom(){ A.toast("⏳ "+L("Room ban raha hai…","Creating room…"));
  NET.post("/api/room/new",{game:"cam",max:2,name:myName()}).then(function(r){ if(!r||!r.ok){ A.toast("⚠️ "+L("Abhi room nahi bana — thodi der baad","Couldn't create a room — try again soon")); return; }
    NET.code=r.code; NET.pid=r.pid; NET.seat=0; NET.n=0; lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); }
function joinRoom(code){ NET.post("/api/room/join",{code:code,game:"cam",name:myName()}).then(function(r){
    if(!r||!r.ok){ A.toast("⚠️ "+(r&&r.error==="bhara"?L("Room bhar gaya / jung shuru ho chuki","Room is full / already started"):r&&r.error==="busy"?L("Server thoda busy hai — 5 sec baad dobara","Server is busy — try again in 5 sec"):L("Ye code nahi mila — dobara dekho","Code not found — check again"))); return; }
    NET.code=r.code; NET.pid=r.pid; NET.seat=r.seat; NET.n=0; lobby(); }).catch(function(){ A.toast("📶 "+L("Net check karo","Check your internet")); }); }
function lobby(){ var b=screenB(); b.appendChild(A.head("⚔️ "+L("Dost se Jung","Friend Battle"),function(){ NET.stopPoll(); menu(); },null,["cw_icon","📸"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var bx=el("div","ldlob"); sc.appendChild(bx);
  bx.appendChild(el("small",null,L("Room ka code","Room code"))); bx.appendChild(el("b","ldbig",NET.code));
  var sr=el("div","ldrow"); sr.appendChild(B("📋 Copy","",function(){ try{ navigator.clipboard.writeText(NET.code); A.toast("✅ "+L("Code copy ho gaya","Code copied")); }catch(e){} }));
  sr.appendChild(B("📤 "+L("Dost ko bhejo","Send to friend"),"gold",function(){ var txt="📸⚔️ "+L("Camera War me mujhse lado! Code: ","Fight me in Camera War! Code: ")+NET.code+" 👉 https://asbrewards.online/tn/games?cam="+NET.code;
    if(navigator.share) navigator.share({text:txt}).catch(function(){}); else { try{ navigator.clipboard.writeText(txt); A.toast("✅ "+L("Link copy ho gaya","Link copied")); }catch(e){} } })); bx.appendChild(sr);
  var list=el("div","ldseats"); bx.appendChild(list); var st=el("p","mut small",""); bx.appendChild(st);
  if(NET.seat===0){ var go=B("▶ "+L("Jung shuru karo","Start battle"),"gold",function(){ var r=NET.room||{}; if(!r.seats||r.seats.length<2){ A.toast(L("Pehle dost ko judne do","Wait for your friend to join")); return; }
      NET.send({t:"start",names:r.seats.map(function(x){ return x.n; })}); }); go.style.cssText+="width:100%;margin-top:10px"; bx.appendChild(go); }
  NET.start(function(e,r){ if(!e){ list.textContent=""; (r.seats||[]).forEach(function(x,i){ var row=el("div","ldseat"); row.style.setProperty("--c",i?"#ff3d71":"#22c55e"); row.appendChild(el("i")); row.appendChild(el("b",null,x.n+(i===NET.seat?" ("+L("aap","you")+")":""))); list.appendChild(row); });
      st.textContent=NET.seat===0?((r.seats||[]).length<2?L("Dost ke judne ka intezaar… ⏳","Waiting for your friend… ⏳"):L("Dost aa gaya! Shuru karo 🔥","Your friend is here! Start 🔥")):L("Host jung shuru karega… ⏳","Waiting for the host to start… ⏳"); return; }
    if(e.d&&e.d.t==="start"){ var nm=(e.d.names||[])[NET.seat?0:1]||L("Dost","Friend"); play("jung",{foe:String(nm).slice(0,14)}); return; }
    if(G&&G.mode==="jung") G.onNet(e); }); }

/* ---------------- 📱 jhukaav (phone ghuma kar dekho) ---------------- */
var ORI={on:false,yaw:0,pitch:0,ok:false,base:null,last:0};
function onOri(ev){ if(ev.alpha==null&&ev.beta==null) return; var so=(screen.orientation&&screen.orientation.angle)||window.orientation||0;
  var yaw=-(ev.alpha||0), pitch=(ev.beta||0)-90; if(so===90||so===-90||so===270){ yaw=-(ev.alpha||0)-so; pitch=(Math.abs(ev.gamma||0)-90)*(so===90?1:-1)*((ev.gamma||0)<0?-1:1); }
  if(ORI.base==null) ORI.base=yaw; ORI.yaw=yaw-ORI.base; ORI.pitch=clamp(pitch,-70,70); ORI.ok=true; ORI.last=now(); }
function oriStart(){ ORI.base=null; ORI.ok=false; var add=function(){ window.removeEventListener("deviceorientation",onOri,true); window.addEventListener("deviceorientation",onOri,true); };
  try{ if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==="function") DeviceOrientationEvent.requestPermission().then(function(p){ if(p==="granted") add(); }).catch(function(){}); else add(); }catch(e){ add(); } }

/* ---------------- 🔴 reel record ---------------- */
var REC={mr:null,chunks:[],t0:0};
function recStart(cv){ if(REC.mr) return; try{ var vs=cv.captureStream(30), as=SND.stream(), st=new MediaStream(vs.getVideoTracks().concat(as?as.getAudioTracks():[]));
    var mt=["video/mp4;codecs=avc1","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].filter(function(x){ try{ return MediaRecorder.isTypeSupported(x); }catch(e){ return false; } })[0]||"";
    var mr=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:3500000}:undefined); REC.chunks=[]; mr.ondataavailable=function(e){ if(e.data&&e.data.size) REC.chunks.push(e.data); };
    mr.onstop=function(){ var type=(mr.mimeType||"video/webm").split(";")[0], ext=type.indexOf("mp4")>=0?"mp4":"webm", blob=new Blob(REC.chunks,{type:type}); REC.chunks=[]; if(REC.silent){ REC.silent=false; return; } recDone(blob,ext); };
    mr.start(500); REC.mr=mr; REC.t0=now(); }catch(e){ A.toast("⚠️ "+L("Is phone me record nahi chalta — screen recorder use karo","Recording isn't supported here — use your screen recorder")); } }
function recStop(silent){ if(!REC.mr) return; REC.silent=!!silent; try{ REC.mr.stop(); }catch(e){} REC.mr=null; }
function recDone(blob,ext){ var name="camera-war-"+Date.now()+"."+ext;
  try{ var f=new File([blob],name,{type:blob.type}); if(navigator.canShare&&navigator.canShare({files:[f]})){ navigator.share({files:[f],text:"📸⚔️ Camera War — asbrewards.online/games"}).catch(function(){ dl(); }); return; } }catch(e){}
  dl(); function dl(){ try{ var u=URL.createObjectURL(blob), a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(u); a.remove(); },4000); A.toast("✅ "+L("Reel save ho gayi — gallery / Downloads me dekho","Reel saved — check your gallery / Downloads")); }catch(e){} } }

/* ---------------- 🎬 khel ---------------- */
function play(mode,opt){ opt=opt||{};
  var b=body(); if(!b){ A.screen("camw"); b=body(); } if(RAF) cancelAnimationFrame(RAF); RAF=0; camStop(); recStop(true); if(G){ try{ G.off&&G.off(); }catch(e){} } b.textContent="";
  var st=load(), w=wGet(st.w); if(!wOpen(w,st)) w=W[0];
  var wrap=el("div","cwst"); b.appendChild(wrap);
  var video=document.createElement("video"); video.className="cwv"; video.setAttribute("playsinline",""); video.muted=true; video.autoplay=true; wrap.appendChild(video);
  var cv=document.createElement("canvas"); cv.className="cwc"; wrap.appendChild(cv); var c=cv.getContext("2d");
  var hud=el("div","cwhud"); wrap.appendChild(hud);
  G={mode:mode,w:w,st:st,wrap:wrap,cv:cv,c:c,video:video,cam:false,W:0,H:0,dpr:1,t:0,lt:now(),
     ammo:w.mag,rel:0,last:0,fire:false,kick:0,flash:0,shake:0,red:0,
     fx:[],txt:[],pr:[],tr:[],dec:[],per:[],pid:1,lastDet:0,dets:null,ai:"",
     hp:100,maxHp:100,score:0,kos:0,dmg:0,done:false,pause:false,
     yaw:0,pitch:0,drag:null,en:[],wave:[],lv:st.lv,portal:null,pick:[],foe:opt.foe||"",foeHp:100,round:1,rw:[0,0],rs:0,shield:0,cd:0,tm:0,emo:[]};
  var g=G;
  function size(){ var dpr=Math.min(1.5,window.devicePixelRatio||1), r=wrap.getBoundingClientRect(); g.W=Math.max(200,r.width); g.H=Math.max(200,r.height); g.dpr=dpr; cv.width=g.W*dpr|0; cv.height=g.H*dpr|0; }
  size(); var ro=function(){ size(); }; window.addEventListener("resize",ro); g.off=function(){ window.removeEventListener("resize",ro); };

  /* HUD */
  var top=el("div","cwtop"); hud.appendChild(top);
  var x=el("button","cwb cwx","✕"); x.type="button"; x.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} if(mode==="jung"&&!g.done) NET.send({t:"bye"}); stop(); menu(); }); top.appendChild(x);
  var info=el("div","cwinfo"); top.appendChild(info);
  var bs=el("div","cwbs"); top.appendChild(bs);
  var rb=el("button","cwb cwrec","🔴"); rb.type="button"; rb.title="Record"; rb.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} if(REC.mr){ recStop(false); rb.classList.remove("on"); } else { recStart(cv); if(REC.mr){ rb.classList.add("on"); A.toast("🔴 "+L("Reel record ho rahi hai — dobara dabao to save","Recording — tap again to save")); } } }); bs.appendChild(rb);
  var fb=el("button","cwb","🔄"); fb.type="button"; fb.title="Flip"; fb.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} startCam(CAMS.face==="user"?"environment":"user"); }); bs.appendChild(fb);
  var sb=el("button","cwb",SND.mute?"🔇":"🔊"); sb.type="button"; sb.addEventListener("click",function(){ SND.mute=!SND.mute; sb.textContent=SND.mute?"🔇":"🔊"; var s=load(); s.mute=SND.mute?1:0; save(s); }); bs.appendChild(sb);
  SND.mute=!!st.mute; sb.textContent=SND.mute?"🔇":"🔊";
  var bot=el("div","cwbot"); hud.appendChild(bot);
  var ws=el("button","cwws"); ws.type="button"; bot.appendChild(ws);
  var am=el("div","cwam"); bot.appendChild(am);
  var fire=el("button","cwfire"); fire.type="button"; fire.appendChild(el("i",null,"🔥")); fire.appendChild(el("small",null,L("MAARO","FIRE"))); bot.appendChild(fire);
  var msg=el("div","cwmsg"); hud.appendChild(msg);
  function paintW(){ ws.textContent=""; ws.appendChild(el("i",null,g.w.e)); ws.appendChild(el("small",null,g.w.n)); }
  function paintAm(){ am.textContent=g.rel>0?"🔄 "+L("Reload…","Reloading…"):"⁍ "+g.ammo+"/"+g.w.mag; am.classList.toggle("low",g.rel<=0&&g.ammo<=Math.ceil(g.w.mag/4)); }
  paintW(); paintAm();
  ws.addEventListener("click",function(){ try{ A.haptic(); }catch(e){} var s=load(), open=W.filter(function(z){ return wOpen(z,s); }), i=open.map(function(z){ return z.k; }).indexOf(g.w.k), n=open[(i+1)%open.length];
    g.w=n; g.ammo=n.mag; g.rel=0; s.w=n.k; save(s); paintW(); paintAm(); SND.play("reload"); });
  function down(e){ e.preventDefault(); SND.unlock(); g.fire=true; tryFire(); }
  function up(){ g.fire=false; }
  fire.addEventListener("pointerdown",down); fire.addEventListener("pointerup",up); fire.addEventListener("pointercancel",up); fire.addEventListener("pointerleave",up);
  /* screen par tap = bhi vaar (fire button ke alawa). Robot mode me ungli ghasite = ghoomo */
  cv.addEventListener("pointerdown",function(e){ SND.unlock(); if(mode==="robot"&&!ORI.ok){ g.drag={x:e.clientX,y:e.clientY,yaw:g.yaw,pitch:g.pitch,t:now(),moved:false}; return; } g.fire=true; tryFire(); });
  cv.addEventListener("pointermove",function(e){ var d=g.drag; if(!d) return; var dx=e.clientX-d.x, dy=e.clientY-d.y; if(Math.abs(dx)+Math.abs(dy)>8) d.moved=true; g.yaw=d.yaw-dx*.25; g.pitch=clamp(d.pitch+dy*.2,-50,50); });
  cv.addEventListener("pointerup",function(){ var d=g.drag; g.drag=null; g.fire=false; if(d&&!d.moved&&now()-d.t<350) tryFire(); });
  cv.addEventListener("pointercancel",function(){ g.drag=null; g.fire=false; });
  g.paintAm=paintAm; g.msg=function(m,ms){ msg.textContent=m; msg.classList.add("on"); clearTimeout(g.mt); g.mt=setTimeout(function(){ msg.classList.remove("on"); },ms||1800); };
  g.info=info;

  function startCam(face){ g.cam=false; return camStart(video,face).then(function(){ g.cam=true; g.mirror=CAMS.face==="user"; video.classList.toggle("mir",g.mirror); }).catch(function(e){ g.cam=false;
      var why=String(e&&e.name||e);
      g.msg(/NotAllowed|Permission/i.test(why)?"📷 "+L("Camera ki ijazat do — browser ke upar 🔒 / settings me 'Camera: Allow'","Allow camera — tap 🔒 in the address bar / settings → Camera: Allow"):"📷 "+L("Camera nahi khula — Chrome me kholo","Camera didn't open — open in Chrome"),5000);
      if(mode!=="robot") noCam(); }); }
  function noCam(){ if(g.nc) return; g.nc=1; var s=el("div","cwnc"); s.appendChild(el("div",null,"📷")); s.appendChild(el("h3",null,L("Camera nahi mila","No camera")));
    s.appendChild(el("p","mut",L("Is mode ke liye camera chahiye. Telegram me na chale to Chrome me kholo. Tab tak 🤖 Robot Hamla khelo — wo bina camera bhi chalta hai.","This mode needs the camera. If Telegram blocks it, open in Chrome. Meanwhile play 🤖 Robot Attack — it works without a camera.")));
    var r=el("div","row2 mt"); r.appendChild(B("🌐 Chrome","gold",function(){ try{ var u="https://asbrewards.online/tn/games?g=cam"; if(window.Telegram&&Telegram.WebApp&&Telegram.WebApp.openLink) Telegram.WebApp.openLink(u,{try_browser:"chrome"}); else location.href=u; }catch(e){} }));
    r.appendChild(B("🤖 Robot","",function(){ play("robot"); })); s.appendChild(r); wrap.appendChild(s); }
  startCam(mode==="masti"?CAMS.face:"environment");

  if(mode==="masti"||mode==="jung"){ g.ai="load"; info.textContent="🧠 "+L("AI aankh shuru ho rahi hai… (pehli baar ~6 MB)","Starting AI vision… (first time ~6 MB)");
    POSE.load().then(function(){ g.ai="ok"; g.msg("✅ "+L("AI aankh taiyaar — dost ko camera me lao!","AI vision ready — bring a friend into view!"),2600); paintInfo(); })
      .catch(function(){ g.ai="off"; g.msg("⚠️ "+L("AI aankh nahi chali — seedha mode: nishana dost par rakh kar maaro (imaandaari se 😄)","AI vision didn't load — simple mode: aim at your friend and fire (play fair 😄)"),5000); paintInfo(); }); }
  if(mode==="robot"){ oriStart(); robotLevel(); setTimeout(function(){ if(G===g&&!ORI.ok) g.msg("👆 "+L("Ungli ghasite kar idhar-udhar dekho (phone ka sensor nahi mila)","Drag to look around (no motion sensor)"),3500); },1500);
    if(!g.cam) setTimeout(function(){ if(G===g&&!g.cam) g.msg("🌄 "+L("Camera ke bina bhi khel sakte ho","You can play without the camera too"),2500); },3000); }
  if(mode==="jung"){ g.foeHp=100; g.onNet=jungNet; jungRound(true);
    var er=el("div","cwemo"); ["😂","😡","🔥","👋","😎"].forEach(function(e){ var x2=el("button",null,e); x2.type="button"; x2.addEventListener("click",function(){ NET.send({t:"emo",e:e}); g.emo.push({e:e,t0:now(),x:.5}); }); er.appendChild(x2); }); hud.appendChild(er); }
  if(mode==="masti"){ g.tm=0; }
  paintInfo();
  g.lt=now(); RAF=requestAnimationFrame(loop);
}
function paintInfo(){ var g=G; if(!g) return; var s="";
  if(g.mode==="masti") s="💀 "+g.kos+"  ·  💥 "+g.dmg+(g.ai==="off"?"  ·  "+L("seedha mode","simple mode"):"");
  else if(g.mode==="robot") s="🤖 L"+g.lv+"  ·  👾 "+g.en.filter(function(e){ return !e.dead; }).length+"+"+g.wave.length;
  else if(g.mode==="jung") s="⚔️ "+L("Round ","Round ")+g.round+"  ·  "+g.rw[0]+" - "+g.rw[1];
  g.info.textContent=s; }

/* ---------------- 🔥 vaar ---------------- */
function tryFire(){ var g=G; if(!g||g.done||g.pause) return; var w=g.w, t=now();
  if(g.mode==="jung"&&(g.cd>0||g.rs!==1)) return;
  if(g.rel>0) return; if(t-g.last<w.rate) return;
  if(g.ammo<=0){ SND.play("empty"); reload(); return; }
  g.last=t; g.ammo--; g.kick=1; try{ if(navigator.vibrate) navigator.vibrate(w.t==="gun"?18:10); }catch(e){}
  var cx=g.W/2, cy=g.H/2;
  if(w.t==="throw"){ SND.play(w.rk?"rocket":"throw"); g.pr.push({x0:g.W*.78,y0:g.H*.9,x1:cx,y1:cy,t0:t,dur:w.rk?330:300,w:w,rot:Math.random()*6}); }
  else { SND.play(w.snd); g.flash=1;
    var pts=[[cx,cy]]; if(w.pel){ pts=[]; for(var i=0;i<w.pel;i++){ var a=Math.random()*Math.PI*2, r=Math.sqrt(Math.random())*w.spread*Math.min(g.W,g.H); pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]); } }
    pts.forEach(function(p){ g.tr.push({x0:g.W*.74,y0:g.H*.8,x1:p[0],y1:p[1],t0:t,beam:w.t==="beam",col:w.col}); impact(p[0],p[1],w,w.dmg); }); }
  if(g.ammo<=0) setTimeout(reload,180);
  g.paintAm(); }
function reload(){ var g=G; if(!g||g.rel>0) return; g.rel=g.w.rel; SND.play("reload"); g.paintAm(); }

/* nishana kahan laga — insaan (pose) ya robot */
function impact(x,y,w,dmg){ var g=G; if(!g) return;
  var area=w.boom?w.boom*Math.min(g.W,g.H):(w.area?w.area*Math.min(g.W,g.H):0);
  if(w.boom){ boomFx(x,y,area); SND.play("boom"); }
  else if(w.splat){ splatFx(x,y,w.splat,w.k==="gubbara"); if(w.snd) SND.play(w.snd); }
  else if(w.t!=="throw") spark(x,y,w.freeze?"#bfefff":w.t==="beam"?"#f0abfc":"#ffd54d",6);
  if(g.mode==="robot") return robotHit(x,y,w,dmg,area);
  var hit=personAt(x,y,area);
  if(hit){ var mul=hit.part==="head"?2:hit.part==="body"?1:.7, d=Math.round(dmg*mul*(.9+Math.random()*.2));
    if(w.t==="throw"&&!w.boom&&!w.splat) SND.play(w.snd);
    if(hit.part==="head") SND.play("head"); else SND.play("hit");
    dmgTxt(x,y-10,"-"+d,hit.part==="head"?"#ff3355":"#ffd60a",hit.part==="head"?44:34);
    if(hit.part==="head") dmgTxt(x,y-58,"HEADSHOT!","#ff5577",28,1.1);
    if(w.stick&&hit.p) g.dec.push({pid:hit.p.id,part:"head",e:w.e,t0:now(),life:2200,rot:(Math.random()-.5)*1.2});
    if(w.splat&&hit.p) g.dec.push({pid:hit.p.id,part:hit.part,col:w.splat,t0:now(),life:3500,dx:(Math.random()-.5)*.6,dy:(Math.random()-.5)*.6,r:.35+Math.random()*.25});
    if(w.freeze&&hit.p){ hit.p.frz=now()+1200; }
    g.dmg+=d; var s=load(); s.dmg+=d; save(s);
    if(g.mode==="masti"&&hit.p){ hit.p.hp=Math.max(0,hit.p.hp-d); hit.p.hitT=now(); if(hit.p.hp<=0&&!hit.p.ko) koPerson(hit.p); }
    if(g.mode==="masti"&&!hit.p){ g.vhp=(g.vhp==null?100:g.vhp)-d; if(g.vhp<=0){ g.vhp=100; g.kos++; var s3=load(); s3.ko++; save(s3); SND.fun(); dmgTxt(x,y-70,"K.O.!","#ffffff",64,1.4); g.shake=.5; } }
    if(g.mode==="jung"){ NET.send({t:"hit",d:d,p:hit.part,w:w.k}); g.foeHp=Math.max(0,g.foeHp-d); if(hit.p){ hit.p.hitT=now(); } }
    paintInfo(); return true; }
  return false; }
function koPerson(p){ var g=G; p.ko=now(); p.hp=0; g.kos++; var s=load(); s.ko++; save(s); SND.fun(); setTimeout(function(){ SND.play("boom"); },120);
  var hd=headOf(p); if(hd){ dmgTxt(hd.x,hd.y-hd.r-30,"K.O.!","#ffffff",64,1.4); for(var i=0;i<26;i++) g.fx.push({x:hd.x,y:hd.y,vx:(Math.random()-.5)*9,vy:(Math.random()-1.2)*8,l:1,c:["#ffd60a","#ff3d71","#ffffff","#a855f7"][i%4],r:3+Math.random()*4}); }
  try{ A.haptic("heavy"); }catch(e){} g.shake=.5; paintInfo(); setTimeout(function(){ if(p){ p.ko=0; p.hp=p.max; } },4200); }

/* ---------------- 🧍 insaan (pose) — sar, dhad, haath-pair ---------------- */
function mapPt(l){ var g=G, v=g.video, vw=v.videoWidth||640, vh=v.videoHeight||480, s=Math.max(g.W/vw,g.H/vh), dw=vw*s, dh=vh*s, ox=(g.W-dw)/2, oy=(g.H-dh)/2;
  var x=ox+l.x*dw, y=oy+l.y*dh; if(g.mirror) x=g.W-x; return {x:x,y:y,v:l.visibility==null?1:l.visibility}; }
function trackPersons(lms){ var g=G, t=now(), seen={};
  (lms||[]).forEach(function(lm){ var P=lm.map(mapPt), cx=0, cy=0, n=0; [0,11,12,23,24].forEach(function(i){ if(P[i]&&P[i].v>.3){ cx+=P[i].x; cy+=P[i].y; n++; } }); if(!n) return; cx/=n; cy/=n;
    var best=null, bd=1e9; g.per.forEach(function(p){ if(seen[p.id]) return; var d=Math.hypot(p.cx-cx,p.cy-cy); if(d<bd){ bd=d; best=p; } });
    if(!best||bd>Math.min(g.W,g.H)*.35){ best={id:g.pid++,hp:100,max:100,ko:0,hitT:0,frz:0,n:g.mode==="jung"?(g.foe||L("Dost","Friend")):L("Dushman ","Enemy ")+(g.pid-1)}; g.per.push(best); best.P=P; }
    var k=best.P&&best.P.length===P.length?.55:1; best.P=P.map(function(q,i){ var o=best.P&&best.P[i]; return o?{x:o.x+(q.x-o.x)*k,y:o.y+(q.y-o.y)*k,v:q.v}:q; });
    best.cx=cx; best.cy=cy; best.seen=t; seen[best.id]=1; });
  g.per=g.per.filter(function(p){ return t-p.seen<900||(p.ko&&t-p.ko<4300); }); }
function headOf(p){ var P=p.P; if(!P) return null; var nose=P[0], sw=Math.hypot(P[11].x-P[12].x,P[11].y-P[12].y)||60, er=P[7]&&P[8]?Math.hypot(P[7].x-P[8].x,P[7].y-P[8].y):0;
  var r=Math.max(er*.8,sw*.36,18); var hx=nose.x, hy=nose.y-r*.25; if(nose.v<.3&&P[7].v>.3&&P[8].v>.3){ hx=(P[7].x+P[8].x)/2; hy=(P[7].y+P[8].y)/2; } return {x:hx,y:hy,r:r}; }
function segD(px,py,a,b){ var dx=b.x-a.x, dy=b.y-a.y, l=dx*dx+dy*dy||1, u=clamp(((px-a.x)*dx+(py-a.y)*dy)/l,0,1); return Math.hypot(px-(a.x+u*dx),py-(a.y+u*dy)); }
function inPoly(x,y,pts){ var ins=false; for(var i=0,j=pts.length-1;i<pts.length;j=i++){ var a=pts[i], b=pts[j]; if(((a.y>y)!==(b.y>y))&&(x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)) ins=!ins; } return ins; }
function partAt(p,x,y,pad){ var P=p.P; if(!P) return null; var hd=headOf(p), sw=Math.hypot(P[11].x-P[12].x,P[11].y-P[12].y)||60;
  if(hd&&Math.hypot(x-hd.x,y-hd.y)<=hd.r+pad) return "head";
  var tor=[P[11],P[12],P[24],P[23]]; if(tor.every(function(q){ return q.v>.2; })){ var cxx=(P[11].x+P[12].x+P[23].x+P[24].x)/4, cyy=(P[11].y+P[12].y+P[23].y+P[24].y)/4;
    var ex=tor.map(function(q){ return {x:cxx+(q.x-cxx)*1.18,y:cyy+(q.y-cyy)*1.1}; }); if(inPoly(x,y,ex)||(pad&&Math.hypot(x-cxx,y-cyy)<pad+sw*.5)) return "body"; }
  else if(P[11].v>.3&&P[12].v>.3){ var mx=(P[11].x+P[12].x)/2, my=(P[11].y+P[12].y)/2; if(Math.abs(x-mx)<sw*.65+pad&&y>my-sw*.1&&y<my+sw*1.4) return "body"; }
  var lim=[[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28]], wd=sw*.17+pad;
  for(var i=0;i<lim.length;i++){ var a=P[lim[i][0]], b=P[lim[i][1]]; if(a.v>.3&&b.v>.3&&segD(x,y,a,b)<=wd) return i<4?"arm":"leg"; }
  return null; }
function personAt(x,y,area){ var g=G; if(g.ai==="off"||(g.ai==="load"&&!g.per.length)){ /* seedha mode: AI nahi — nishane par jo bhi ho, laga maano */ return g.ai==="off"?{part:"body",p:null}:null; }
  var best=null; g.per.forEach(function(p){ if(p.ko||!p.P) return; var pt=partAt(p,x,y,area||0); if(pt&&(!best||pt==="head")) best={part:pt,p:p}; }); return best; }

/* ---------------- 🤖 Robot Hamla ---------------- */
var EN={ghost:{s:"e_ghost",hp:30,spd:.11,atk:6,sz:.26,fly:1},bat:{s:"e_bat",hp:18,spd:.17,atk:4,sz:.2,fly:1,zig:1},slime:{s:"e_slime",hp:40,spd:.08,atk:7,sz:.24,hop:1},mummy:{s:"e_mummy",hp:70,spd:.06,atk:10,sz:.3},
  mech:{s:"b_mech",hp:520,spd:.035,atk:16,sz:.5,boss:1},gunner:{s:"b_gunner",hp:640,spd:.03,atk:12,sz:.5,boss:1,shoot:1},samurai:{s:"b_samurai",hp:560,spd:.05,atk:18,sz:.48,boss:1,dash:1},mech2:{s:"b_mech2",hp:800,spd:.03,atk:20,sz:.52,boss:1,shoot:1}};
function robotLevel(){ var g=G, L_=g.lv, n=4+Math.min(26,Math.floor(L_*1.6)), pool=["ghost","bat"]; if(L_>=2) pool.push("slime"); if(L_>=3) pool.push("mummy");
  var R=A.rng?A.rng(A.hash("cw"+L_)):Math.random; g.wave=[]; for(var i=0;i<n;i++) g.wave.push(pool[Math.floor((typeof R==="function"?R():Math.random())*pool.length)]);
  if(L_%5===0){ g.wave.push(["mech","gunner","samurai","mech2"][Math.floor(L_/5-1)%4]); }
  g.hp=g.maxHp=100+Math.min(100,(L_-1)*4); g.en=[]; g.spawnT=now()+1600; g.portal={yaw:(g.yaw||0)+(Math.random()-.5)*120,t0:now()}; g.pick=[]; g.bul=[];
  g.msg("🤖 "+L("Level ","Level ")+L_+" — "+L("portal khul raha hai! Phone ghuma kar dhundo","a portal is opening! Turn around to find it"),2600); }
function angD(a,b){ var d=((a-b)%360+540)%360-180; return d; }
function robotSpawn(){ var g=G, t=now(); if(!g.wave.length||t<g.spawnT) return; var alive=g.en.filter(function(e){ return !e.dead; }).length; if(alive>=Math.min(7,3+Math.floor(g.lv/3))) return;
  var k=g.wave.shift(), d=EN[k], pt=g.portal||{yaw:0}; var e={k:k,d:d,yaw:pt.yaw+(Math.random()-.5)*16,pitch:(d.fly?8+Math.random()*16:-6)+(Math.random()-.5)*6,dist:9+Math.random()*2,hp:d.hp*(1+g.lv*.06),max:d.hp*(1+g.lv*.06),t0:t,hitT:0,frz:0,atkT:0,ph:Math.random()*6,dead:0};
  g.en.push(e); g.spawnT=t+Math.max(350,1300-g.lv*30); if(Math.random()<.35&&g.wave.length) g.portal={yaw:(g.yaw||0)+(Math.random()-.5)*220,t0:t};
  if(Math.random()<.12) g.pick.push({k:["p_heart","p_gem","p_bomb"][Math.floor(Math.random()*3)],yaw:(g.yaw||0)+(Math.random()-.5)*160,pitch:10+Math.random()*20,t0:t});
  paintInfo(); }
function projE(e){ var g=G, fh=62, fv=fh*g.H/g.W; var dy=angD(e.yaw,g.yaw), dp=e.pitch-g.pitch; return {x:g.W/2+dy/(fh/2)*g.W/2, y:g.H/2-dp/(fv/2)*g.H/2, on:Math.abs(dy)<fh/2+10}; }
function robotHit(x,y,w,dmg,area){ var g=G, hit=null, bd=1e9, t=now();
  g.en.forEach(function(e){ if(e.dead) return; var p=projE(e), s=e.d.sz*g.H*(2.2/Math.max(1,e.dist)), r=s*.42+(area||0), d=Math.hypot(x-p.x,y-p.y); if(d<r&&d<bd){ bd=d; hit=e; } if(area&&d<r) dmgE(e,dmg*.8,p,w); });
  g.pick.forEach(function(pk){ var p=projE(pk), d=Math.hypot(x-p.x,y-p.y); if(d<44&&!pk.got){ pk.got=1; SND.play("pick"); if(pk.k==="p_heart"){ g.hp=Math.min(g.maxHp,g.hp+30); dmgTxt(p.x,p.y,"+30 ❤️","#ff6b9a",30); } else if(pk.k==="p_gem"){ try{ A.coin&&A.coin.add(5); }catch(e){} dmgTxt(p.x,p.y,"+5 🪙","#ffd60a",30); } else { g.en.forEach(function(e2){ if(!e2.dead) dmgE(e2,120,projE(e2),w); }); boomFx(g.W/2,g.H/2,g.W*.5); SND.play("boom"); dmgTxt(p.x,p.y,"💣 BOOM!","#ff9a1f",40); } } });
  g.pick=g.pick.filter(function(pk){ return !pk.got&&t-pk.t0<9000; });
  if(hit&&!area){ dmgE(hit,dmg,projE(hit),w); return true; } return !!hit; }
function dmgE(e,dmg,p,w){ var g=G; if(e.dead) return; var d=Math.round(dmg*(.9+Math.random()*.2)); e.hp-=d; e.hitT=now(); if(w&&w.freeze) e.frz=now()+1400; e.dist=Math.min(11,e.dist+(e.d.boss?.05:.25));
  dmgTxt(p.x,p.y-20,"-"+d,e.d.boss?"#ff5577":"#ffd60a",e.d.boss?40:32); SND.play("hit"); g.dmg+=d;
  if(e.hp<=0){ e.dead=now(); SND.play(e.d.boss?"boom":"die"); boomFx(p.x,p.y,e.d.boss?120:50); if(e.d.boss){ SND.fun(); dmgTxt(p.x,p.y-80,"BOSS K.O.!","#ffffff",52,1.3); } g.kos++; try{ if(A.coin&&Math.random()<.35) A.coin.add(1); }catch(x){} paintInfo(); } }
function robotUpdate(dt){ var g=G, t=now();
  if(ORI.ok&&!g.drag){ g.yaw+=angD(ORI.yaw,g.yaw)*Math.min(1,dt*14); g.pitch+=(ORI.pitch-g.pitch)*Math.min(1,dt*14); }
  robotSpawn();
  g.en.forEach(function(e){ if(e.dead) return; var sp=e.d.spd*(1+g.lv*.03)*(t<e.frz?.25:1); e.dist=Math.max(1,e.dist-sp*dt*6); e.ph+=dt*(e.d.zig?6:2.5);
    if(e.d.zig) e.yaw+=Math.sin(e.ph)*dt*30; if(e.d.dash&&Math.sin(e.ph*.5)>.97) e.dist=Math.max(1,e.dist-1.2);
    if(e.d.shoot&&e.dist<7&&t-(e.sh||0)>2200-Math.min(1200,g.lv*30)){ e.sh=t; g.bul.push({yaw:e.yaw,pitch:e.pitch,dist:e.dist,t0:t}); }
    if(e.dist<=1.05&&t-e.atkT>1300&&t>=e.frz){ e.atkT=t; hurt(e.d.atk*(1+g.lv*.04)); } });
  g.bul=(g.bul||[]).filter(function(b){ b.dist-=dt*3.2; if(b.dist<=1){ hurt(8+g.lv*.4); return false; } return !b.dead; });
  if(!g.done&&!g.wave.length&&g.en.every(function(e){ return e.dead; })) robotWin();
  if(!g.done&&g.hp<=0) robotLose(); }
function hurt(n){ var g=G; if(g.done) return; n=Math.round(n); g.hp=Math.max(0,g.hp-n); g.red=1; g.shake=.35; SND.play("hurt"); try{ if(navigator.vibrate) navigator.vibrate(70); }catch(e){} dmgTxt(g.W/2,g.H*.72,"-"+n+" ❤️","#ff3355",34); }
function robotWin(){ var g=G; g.done=true; var s=load(), L_=g.lv, coins=10+L_*2; s.lv=Math.max(s.lv,L_+1); s.wins++; s.best=Math.max(s.best,L_); save(s); try{ A.coin&&A.coin.add(coins); }catch(e){} SND.play("coin"); try{ A.sfx("win"); A.confetti(); }catch(e){}
  var nw=W.filter(function(w){ return w.lv===L_+1&&w.cost>0; })[0];
  setTimeout(function(){ if(G!==g) return; A.over(g.wrap,"🎉 "+L("Level ","Level ")+L_+" "+L("jeet!","won!"),"💀 "+g.kos+" · 💥 "+g.dmg+" · +"+coins+" 🪙"+(nw?" · "+nw.e+" "+nw.n+" "+L("khul gaya!","unlocked!"):""),null,
    [["▶ "+L("Agla level","Next level")+" "+(L_+1),"gold",function(){ play("robot"); }],["🏠 Menu","",function(){ stop(); menu(); }]],s.wins); },700); }
function robotLose(){ var g=G; g.done=true; SND.play("die"); SND.fun(); try{ A.sfx("fail"); }catch(e){}
  setTimeout(function(){ if(G!==g) return; A.over(g.wrap,"💔 "+L("Robot jeet gaye","The robots won"),L("Level ","Level ")+g.lv+" · 💀 "+g.kos+" · 💥 "+g.dmg,null,
    [["🔄 "+L("Phir se","Try again"),"gold",function(){ play("robot"); }],["🏠 Menu","",function(){ stop(); menu(); }]]); },600); }

/* ---------------- ⚔️ Dost se Jung (2 phone) ---------------- */
function jungRound(first){ var g=G; g.hp=100; g.foeHp=100; g.rs=0; g.cd=3; g.shield=0; g.rt=0; g.ammo=g.w.mag; g.rel=0; g.paintAm();
  var tick=function(){ if(G!==g) return; if(g.cd>0){ g.msg(String(g.cd),900); SND.play("beep"); g.cd--; setTimeout(tick,1000); } else { g.rs=1; g.rt=now(); g.shield=now()+1500; g.msg("🔥 "+L("JUNG!","FIGHT!"),1000); SND.play("go"); } };
  setTimeout(tick,first?600:1200); paintInfo(); }
function jungEnd(iWon){ var g=G; if(g.rs!==1) return; g.rs=2; g.rw[iWon?0:1]++; paintInfo();
  if(iWon){ SND.fun(); try{ A.confetti(); }catch(e){} } else SND.play("die");
  if(g.rw[0]>=2||g.rw[1]>=2){ g.done=true; var won=g.rw[0]>=2, s=load(); if(won){ s.wins++; save(s); try{ A.coin&&A.coin.add(30); }catch(e){} }
    setTimeout(function(){ if(G!==g) return; A.over(g.wrap,won?"🥇 "+L("Aap jeete!","You won!"):"🤝 "+L("Dost jeet gaya","Your friend won"),g.rw[0]+" - "+g.rw[1]+" · 💥 "+g.dmg+(won?" · +30 🪙":""),null,
      [["🔄 "+L("Phir se lado","Rematch"),"gold",function(){ NET.send({t:"again"}); A.toast("⏳ "+L("Dost ko bula rahe hain…","Asking your friend…")); }],["🏠 Menu","",function(){ NET.send({t:"bye"}); stop(); menu(); }]]); },900); return; }
  g.msg(iWon?"🎉 "+L("Round jeeta!","Round won!"):"😵 "+L("Round haare","Round lost"),1800); g.round++; setTimeout(function(){ if(G===g) jungRound(false); },2200); }
function jungUpdate(){ var g=G; if(g.rs===1&&now()-g.rt>120000&&g.toutR!==g.round){ g.toutR=g.round; if(NET.seat===0) NET.send({t:"tout",a:g.hp,b:g.foeHp}); } }
function jungNet(e){ var g=G, d=e.d||{}; if(e.s===NET.seat){ if(d.t==="tout"&&g.rs===1){ if(d.a===d.b){ g.rs=2; g.msg("🤝 "+L("Barabar! Round dobara","Draw! Replay the round"),1800); setTimeout(function(){ if(G===g) jungRound(false); },2000); } else jungEnd(d.a>d.b); } return; }
  if(d.t==="hit"&&g.rs===1){ if(now()<g.shield){ return; } var n=Math.max(1,Math.min(200,d.d|0)); g.hp=Math.max(0,g.hp-n); g.red=1; g.shake=.4; SND.play("hurt"); try{ if(navigator.vibrate) navigator.vibrate([60,30,60]); }catch(x){}
    var we=wGet(d.w); dmgTxt(g.W/2,g.H*.7,"-"+n+" "+we.e+(d.p==="head"?" HEADSHOT":""),"#ff3355",d.p==="head"?40:34); NET.send({t:"hp",v:g.hp});
    if(g.hp<=0){ NET.send({t:"ko"}); jungEnd(false); } }
  else if(d.t==="hp"){ g.foeHp=clamp(d.v|0,0,100); }
  else if(d.t==="ko"){ g.foeHp=0; jungEnd(true); }
  else if(d.t==="tout"&&g.rs===1){ var mine=NET.seat===0?d.a:d.b, his=NET.seat===0?d.b:d.a; mine=g.hp; if(mine===his){ g.rs=2; g.msg("🤝 "+L("Barabar! Round dobara","Draw! Replay the round"),1800); setTimeout(function(){ if(G===g) jungRound(false); },2000); } else jungEnd(mine>his); }
  else if(d.t==="again"){ if(g.done){ g.rw=[0,0]; g.round=1; g.done=false; var o=g.wrap.querySelector(".rmover"); if(o) o.remove(); jungRound(true); } }
  else if(d.t==="bye"){ A.toast("👋 "+L("Dost chala gaya","Your friend left")); }
  else if(d.t==="emo"){ g.emo.push({e:String(d.e||"😂").slice(0,4),t0:now(),x:.2+Math.random()*.6}); } }

/* ---------------- ✨ effects ---------------- */
function dmgTxt(x,y,s,col,size,life){ var g=G; if(!g) return; var tn=now(), k=0; g.txt.forEach(function(q){ if(tn-q.t0<450&&Math.abs(q.x0-x)<90&&Math.abs(q.y0-y)<90) k++; }); var y0=y; y-=k*((size||32)*.95); g.txt.push({x0:x,y0:y0,x:x,y:y,s:s,col:col,sz:size||32,t0:now(),life:(life||.9)*1000,vx:(Math.random()-.5)*.6}); if(g.txt.length>40) g.txt.shift(); }
function spark(x,y,col,n){ var g=G; for(var i=0;i<n;i++) g.fx.push({x:x,y:y,vx:(Math.random()-.5)*7,vy:(Math.random()-.5)*7,l:.6,c:col,r:2+Math.random()*2}); }
function splatFx(x,y,col,water){ var g=G; for(var i=0;i<(water?26:18);i++){ var a=Math.random()*Math.PI*2, s=2+Math.random()*7; g.fx.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2,l:.8,c:col,r:3+Math.random()*(water?4:6),grav:1}); } }
function boomFx(x,y,r){ var g=G; g.shake=.6; g.flash=1.2; for(var i=0;i<34;i++){ var a=Math.random()*Math.PI*2, s=3+Math.random()*10; g.fx.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,c:["#fff3a0","#ffb020","#ff5a1f","#7a2a10"][i%4],r:4+Math.random()*8}); }
  g.fx.push({x:x,y:y,vx:0,vy:0,l:.5,ring:r||80,c:"#ffd27a"}); }

/* ---------------- 🖌 draw loop ---------------- */
function loop(){ var g=G; if(!g){ RAF=0; return; } RAF=requestAnimationFrame(loop); var t=now(), dt=Math.min(.05,(t-g.lt)/1000); g.lt=t; if(document.hidden) return;
  if(g.rel>0){ g.rel-=dt*1000; if(g.rel<=0){ g.rel=0; g.ammo=g.w.mag; g.paintAm(); } }
  if(g.fire&&g.w.auto) tryFire();
  /* AI aankh: har ~80ms ek baar */
  if((g.mode==="masti"||g.mode==="jung")&&g.ai==="ok"&&g.cam&&g.video.readyState>=2&&t-g.lastDet>80){ g.lastDet=t; var r=POSE.detect(g.video,t); if(r) trackPersons(r); }
  if(g.mode==="robot"&&!g.done) robotUpdate(dt);
  if(g.mode==="jung") jungUpdate();
  draw(dt); }
function drawBg(c){ var g=G, v=g.video;
  if(g.cam&&v.readyState>=2&&v.videoWidth){ var vw=v.videoWidth, vh=v.videoHeight, s=Math.max(g.W/vw,g.H/vh), dw=vw*s, dh=vh*s;
    c.save(); if(g.mirror){ c.translate(g.W,0); c.scale(-1,1); } c.drawImage(v,(g.W-dw)/2,(g.H-dh)/2,dw,dh); c.restore(); return; }
  var im=BGS[(g.lv-1)%BGS.length]; if(ok(im)){ var s2=g.H/im.naturalHeight*1.25, iw=im.naturalWidth*s2, off=-(((g.yaw||0)%360+360)%360)/360*iw*2, oy=-(g.pitch||0)*2-g.H*.12;
      for(var k=-1;k<3;k++) c.drawImage(im,off+k*iw,oy,iw,im.naturalHeight*s2); c.fillStyle="rgba(10,0,30,.25)"; c.fillRect(0,0,g.W,g.H); }
  else { var gr=c.createLinearGradient(0,0,0,g.H); gr.addColorStop(0,"#1b1050"); gr.addColorStop(1,"#3a1590"); c.fillStyle=gr; c.fillRect(0,0,g.W,g.H); } }
function hpBar(c,x,y,w,v,max,name,col){ var h=9, k=clamp(v/max,0,1); c.save(); c.fillStyle="rgba(0,0,0,.55)"; rr(c,x-w/2-2,y-2,w+4,h+4,6); c.fill();
  c.fillStyle=k>.5?"#22c55e":k>.25?"#f59e0b":"#ef4444"; rr(c,x-w/2,y,w*k,h,5); c.fill();
  if(name){ c.font="800 13px system-ui,sans-serif"; c.textAlign="center"; c.textBaseline="bottom"; c.lineWidth=3; c.strokeStyle="rgba(0,0,0,.7)"; c.strokeText(name,x,y-4); c.fillStyle=col||"#fff"; c.fillText(name,x,y-4); } c.restore(); }
function rr(c,x,y,w,h,r){ r=Math.min(r,w/2,h/2); if(w<=0) w=.1; c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function draw(dt){ var g=G, c=g.c, t=now(); c.setTransform(g.dpr,0,0,g.dpr,0,0);
  var sx=0, sy=0; if(g.shake>0){ g.shake-=dt; var m=g.shake*14; sx=(Math.random()-.5)*m; sy=(Math.random()-.5)*m; }
  c.save(); c.translate(sx,sy); drawBg(c);
  var onT=false, cx=g.W/2, cy=g.H/2;
  /* insaan: jaan ki patti, decal, K.O. */
  if(g.mode==="masti"||g.mode==="jung"){
    g.per.forEach(function(p){ var hd=headOf(p); if(!hd) return; var ko=p.ko&&t-p.ko<4200;
      if(!ko&&!g.done&&(partAt(p,cx,cy,0))) onT=true;
      if(t-p.hitT<160){ c.save(); c.globalAlpha=.35; c.fillStyle="#ff2d55"; c.beginPath(); c.arc(hd.x,hd.y+hd.r*2.2,hd.r*2.4,0,7); c.fill(); c.restore(); }
      if(t<p.frz){ c.save(); c.globalAlpha=.3; c.fillStyle="#9be7ff"; c.beginPath(); c.arc(hd.x,hd.y+hd.r*2,hd.r*2.6,0,7); c.fill(); c.restore(); }
      var hp=g.mode==="jung"?g.foeHp:p.hp, bw=clamp(hd.r*3,70,170);
      hpBar(c,hd.x,hd.y-hd.r-26,bw,hp,100,p.n,g.mode==="jung"?"#ffb3c1":"#fff");
      if(ko){ var a=(t-p.ko)/300; for(var s=0;s<5;s++){ var ang=a+s*1.256; c.font="22px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("⭐",hd.x+Math.cos(ang)*hd.r*1.3,hd.y-hd.r*.6+Math.sin(ang)*hd.r*.4); }
        c.font="900 "+Math.round(hd.r*.9)+"px system-ui"; c.fillText("😵",hd.x,hd.y); } });
    g.dec=g.dec.filter(function(d){ return t-d.t0<d.life; });
    g.dec.forEach(function(d){ var p=null; for(var i=0;i<g.per.length;i++) if(g.per[i].id===d.pid) p=g.per[i]; if(!p||!p.P) return; var hd=headOf(p); if(!hd) return; var k=1-(t-d.t0)/d.life;
      c.save(); c.globalAlpha=Math.min(1,k*3);
      if(d.e){ c.translate(hd.x,hd.y); c.rotate(d.rot); c.font=Math.round(hd.r*1.5)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(d.e,0,0); }
      else { var bx=hd.x, by=hd.y; if(d.part!=="head"&&p.P[11]&&p.P[24]){ bx=(p.P[11].x+p.P[12].x+p.P[23].x+p.P[24].x)/4; by=(p.P[11].y+p.P[12].y+p.P[23].y+p.P[24].y)/4; }
        var R=hd.r*(d.part==="head"?.9:1.3)*d.r*2.2; bx+=d.dx*hd.r*1.5; by+=d.dy*hd.r*1.5; c.fillStyle=d.col; c.globalAlpha*=.85;
        c.beginPath(); for(var q=0;q<14;q++){ var a2=q/14*Math.PI*2, rad=R*(q%2?.65:1)*(1+Math.sin(q*3.1+d.t0)*.15); c.lineTo(bx+Math.cos(a2)*rad,by+Math.sin(a2)*rad); } c.closePath(); c.fill(); }
      c.restore(); });
    if(g.ai==="off"){ onT=true; if(g.mode==="masti") hpBar(c,g.W/2,80,Math.min(240,g.W*.6),g.vhp==null?100:g.vhp,100,"🎯 "+L("Dushman","Enemy"),"#fff"); } }
  /* robot duniya */
  if(g.mode==="robot"){
    if(g.portal&&t-g.portal.t0<4500){ var pp=projE({yaw:g.portal.yaw,pitch:0}), pk=Math.min(1,(t-g.portal.t0)/500); if(pp.on) spr(c,"portal",pp.x,pp.y,g.H*.42*pk,.9*(1-Math.max(0,(t-g.portal.t0-3500)/1000)),false,Math.sin(t/300)*.03); }
    g.pick.forEach(function(pk2){ var p=projE(pk2); if(!p.on) return; c.save(); c.shadowColor="#fff59d"; c.shadowBlur=20; spr(c,pk2.k,p.x,p.y+Math.sin(t/300)*6,48); c.restore(); });
    var list=g.en.filter(function(e){ return !e.dead||t-e.dead<500; }).sort(function(a,b){ return b.dist-a.dist; }), offL=0, offR=0;
    list.forEach(function(e){ var p=projE(e), sc=e.d.sz*g.H*(2.2/Math.max(1,e.dist)), y=p.y+(e.d.hop?-Math.abs(Math.sin(e.ph*1.6))*sc*.25:Math.sin(e.ph)*sc*.06), al=e.dead?1-(t-e.dead)/500:1;
      if(!p.on){ if(!e.dead){ if(angD(e.yaw,g.yaw)<0) offL++; else offR++; } return; }
      if(!e.dead&&Math.hypot(cx-p.x,cy-y)<sc*.42) onT=true;
      c.save(); if(t<e.frz) c.filter="hue-rotate(160deg) saturate(1.6) brightness(1.15)"; if(t-e.hitT<90) c.filter="brightness(2.2)";
      spr(c,e.d.s,p.x,y,sc,al,angD(e.yaw,g.yaw)>0,e.dead?(t-e.dead)/200:0); c.restore();
      if(!e.dead&&(e.hp<e.max||e.d.boss)) hpBar(c,p.x,y-sc*.55,clamp(sc*.7,50,200),e.hp,e.max,e.d.boss?"👑 BOSS":"");
      if(e.dist<1.6&&!e.dead){ c.save(); c.globalAlpha=.25+Math.sin(t/90)*.15; c.strokeStyle="#ff2d55"; c.lineWidth=4; c.beginPath(); c.arc(p.x,y,sc*.5,0,7); c.stroke(); c.restore(); } });
    (g.bul||[]).forEach(function(b){ var p=projE(b); if(!p.on) return; var r=10*(2.2/Math.max(1,b.dist)); c.save(); c.fillStyle="#ff3355"; c.shadowColor="#ff3355"; c.shadowBlur=14; c.beginPath(); c.arc(p.x,p.y,r,0,7); c.fill(); c.restore(); if(Math.hypot(cx-p.x,cy-p.y)<r+8) onT=true; });
    if(offL||offR){ c.save(); c.font="900 22px system-ui"; c.textBaseline="middle"; c.fillStyle="#ff3d71"; var ay=g.H*.45+Math.sin(t/200)*4;
      if(offL){ c.textAlign="left"; c.fillText("◀ "+offL+" 👾",10,ay); } if(offR){ c.textAlign="right"; c.fillText("👾 "+offR+" ▶",g.W-10,ay); } c.restore(); }
    /* apni jaan */
    hpBar(c,g.W/2,g.H-176,Math.min(260,g.W*.6),g.hp,g.maxHp,"❤️ "+Math.round(g.hp),"#ffd1dc"); }
  if(g.mode==="jung"){ hpBar(c,g.W/2,g.H-176,Math.min(260,g.W*.6),g.hp,100,"❤️ "+L("Aapki jaan ","Your health ")+g.hp,"#c6f6d5");
    if(!g.per.length&&g.ai==="ok"){ c.save(); c.font="800 15px system-ui"; c.textAlign="center"; c.fillStyle="rgba(255,255,255,.85)"; c.fillText("👀 "+L("Dost camera me nahi dikh raha","Your friend isn't in view"),g.W/2,g.H*.3); c.restore(); }
    if(now()<g.shield&&g.rs===1){ c.save(); c.strokeStyle="rgba(125,211,252,.6)"; c.lineWidth=10; c.strokeRect(5,5,g.W-10,g.H-10); c.restore(); }
    g.emo=g.emo.filter(function(e){ return t-e.t0<2500; }); g.emo.forEach(function(e){ var k=(t-e.t0)/2500; c.save(); c.globalAlpha=1-k; c.font="44px serif"; c.textAlign="center"; c.fillText(e.e,e.x*g.W,g.H*(.75-k*.5)); c.restore(); }); }
  if(g.mode==="masti"&&g.ai==="ok"&&!g.per.length){ c.save(); c.font="800 15px system-ui"; c.textAlign="center"; c.fillStyle="rgba(255,255,255,.9)"; c.lineWidth=3; c.strokeStyle="rgba(0,0,0,.6)"; var tx="👀 "+L("Camera dost ki taraf karo — poora dikhe to behtar","Point at a friend — full body works best"); c.strokeText(tx,g.W/2,g.H*.3); c.fillText(tx,g.W/2,g.H*.3); c.restore(); }
  /* udte hathiyar (chappal, tamatar, rocket…) */
  g.pr=g.pr.filter(function(p){ var k=(t-p.t0)/p.dur; if(k>=1){ impact(p.x1,p.y1,p.w,p.w.dmg); return false; }
    var x=p.x0+(p.x1-p.x0)*k, y=p.y0+(p.y1-p.y0)*k-Math.sin(k*Math.PI)*g.H*(p.w.rk?.04:.16), s=(p.w.rk?54:64)*(1-k*.55);
    c.save(); c.translate(x,y); c.rotate(p.w.rk?Math.atan2(p.y1-p.y0,p.x1-p.x0)+Math.PI/4:p.rot+k*10); c.font=Math.round(s)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(p.w.e,0,0); c.restore();
    if(p.w.rk){ for(var q=0;q<2;q++) g.fx.push({x:x,y:y,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2+1,l:.5,c:q?"#9ca3af":"#ffb020",r:4+Math.random()*4}); } return true; });
  /* goli ki lakeer */
  g.tr=g.tr.filter(function(r){ var k=(t-r.t0)/(r.beam?120:70); if(k>=1) return false; c.save(); c.globalAlpha=1-k; c.strokeStyle=r.beam?(r.col||"#e879f9"):"#fff3b0"; c.lineWidth=r.beam?7:3; c.shadowColor=r.col||"#ffd54d"; c.shadowBlur=r.beam?18:8;
    c.beginPath(); c.moveTo(r.x0,r.y0); c.lineTo(r.x1,r.y1); c.stroke(); c.restore(); return true; });
  /* chingari */
  g.fx=g.fx.filter(function(p){ p.l-=dt*1.6; if(p.l<=0) return false; c.save(); c.globalAlpha=clamp(p.l*1.5,0,1);
    if(p.ring){ c.strokeStyle=p.c; c.lineWidth=6; c.beginPath(); c.arc(p.x,p.y,p.ring*(1.2-p.l),0,7); c.stroke(); }
    else { p.x+=p.vx; p.y+=p.vy; if(p.grav) p.vy+=.35; p.vx*=.96; p.vy*=.96; c.fillStyle=p.c; c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill(); } c.restore(); return true; });
  /* damage number */
  g.txt=g.txt.filter(function(d){ var k=(t-d.t0)/d.life; if(k>=1) return false; var pop=k<.15?.6+k/.15*.6:1.2-(k-.15)*.25; c.save(); c.globalAlpha=k>.7?(1-k)/.3:1;
    c.font="900 "+Math.round(d.sz*pop)+"px system-ui,sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=Math.max(4,d.sz/7); c.strokeStyle="rgba(20,0,30,.9)";
    var y=d.y-k*60, x=d.x+d.vx*k*60; c.strokeText(d.s,x,y); c.fillStyle=d.col; c.fillText(d.s,x,y); c.restore(); return true; });
  c.restore();
  /* laal chamak (chot) + nishana + hathiyar */
  if(g.red>0){ g.red-=dt*2; var vg=c.createRadialGradient(g.W/2,g.H/2,Math.min(g.W,g.H)*.25,g.W/2,g.H/2,Math.max(g.W,g.H)*.7); vg.addColorStop(0,"rgba(255,0,40,0)"); vg.addColorStop(1,"rgba(255,0,40,"+clamp(g.red*.65,0,.65)+")"); c.fillStyle=vg; c.fillRect(0,0,g.W,g.H); }
  crosshair(c,cx,cy,onT);
  gun(c,dt);
  if(g.flash>0) g.flash-=dt*8;
  /* watermark (reel me bhi) */
  c.save(); c.font="800 12px system-ui"; c.textAlign="left"; c.textBaseline="bottom"; c.fillStyle="rgba(255,255,255,.55)"; c.fillText("📸 Camera War · asbrewards.online/games",10,g.H-8); c.restore();
  if(REC.mr){ c.save(); c.fillStyle=Math.floor(t/500)%2?"#ff2d55":"rgba(255,45,85,.4)"; c.beginPath(); c.arc(18,g.H-30,6,0,7); c.fill(); c.font="800 12px system-ui"; c.fillStyle="#fff"; var sec=Math.floor((t-REC.t0)/1000); c.fillText("REC "+Math.floor(sec/60)+":"+("0"+sec%60).slice(-2),30,g.H-24); c.restore(); } }
function crosshair(c,x,y,on){ var g=G, w=g.w, r=w.zoom?10:w.pel?34:18, col=on?"#ff2d55":"rgba(255,255,255,.92)";
  c.save(); c.strokeStyle="rgba(0,0,0,.45)"; c.lineWidth=5; ch(); c.strokeStyle=col; c.lineWidth=2.5; ch(); c.fillStyle=col; c.beginPath(); c.arc(x,y,2.5,0,7); c.fill();
  if(w.zoom){ c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=1; c.beginPath(); c.moveTo(0,y); c.lineTo(g.W,y); c.moveTo(x,0); c.lineTo(x,g.H); c.stroke(); }
  c.restore();
  function ch(){ c.beginPath(); c.arc(x,y,r,0,7); for(var i=0;i<4;i++){ var a=i*Math.PI/2; c.moveTo(x+Math.cos(a)*(r-6),y+Math.sin(a)*(r-6)); c.lineTo(x+Math.cos(a)*(r+10),y+Math.sin(a)*(r+10)); } c.stroke(); } }
/* hathiyar ki tasveer (code se) — neeche daayein */
function gun(c,dt){ var g=G, w=g.w, k=g.kick; if(g.kick>0) g.kick=Math.max(0,g.kick-dt*7);
  var s=Math.min(g.W,g.H)/390, bx=g.W-20*s, by=g.H-120*s+k*14*s, t=now(), bob=Math.sin(t/400)*3*s;
  c.save(); c.translate(bx,by+bob); c.rotate(-.32+k*.12); c.scale(s,s);
  if(w.t==="throw"){ if(g.rel>0||g.ammo<=0){ c.restore(); return; } c.font="96px serif"; c.textAlign="center"; c.textBaseline="middle"; c.translate(-80,-20); c.rotate(.3); c.fillText(w.e,0,0); c.restore(); return; }
  var dark=w.col||"#3a3f4b";
  function rect(x,y,ww,hh,r,f){ rr(c,x,y,ww,hh,r); c.fillStyle=f; c.fill(); c.lineWidth=3; c.strokeStyle="rgba(0,0,0,.6)"; c.stroke(); }
  var lg=c.createLinearGradient(0,-40,0,20); lg.addColorStop(0,"#9aa3b5"); lg.addColorStop(1,"#3b4252");
  if(w.k==="pistol"){ rect(-150,-36,140,34,8,lg); rect(-60,-6,40,70,8,dark); rect(-170,-30,24,22,4,"#222"); }
  else if(w.k==="ak"){ rect(-230,-34,200,30,6,lg); rect(-260,-28,34,18,3,"#222"); rect(-110,-6,30,64,6,"#7c5a3a"); rect(-170,-6,28,56,4,"#2b2b2b"); rect(-40,-30,60,28,6,"#7c5a3a"); }
  else if(w.k==="shotgun"){ rect(-260,-38,230,22,6,lg); rect(-250,-16,180,18,6,"#6b3d1f"); rect(-60,-24,90,30,8,"#6b3d1f"); }
  else if(w.k==="sniper"){ rect(-280,-30,250,22,5,lg); rect(-200,-62,110,24,10,"#1f2937"); rect(-210,-58,14,16,3,"#7dd3fc"); rect(-70,-10,30,60,6,"#2f4a2f"); rect(-40,-26,70,26,6,"#2f4a2f"); }
  else { var bg2=c.createLinearGradient(0,-50,0,30); bg2.addColorStop(0,w.k==="baraf"?"#e0f7ff":"#f5d0fe"); bg2.addColorStop(1,w.col||"#c026d3"); rect(-220,-44,190,44,18,bg2); rect(-250,-34,40,24,8,"#1f2937");
    c.save(); c.globalAlpha=.6+Math.sin(t/120)*.3; c.fillStyle=w.k==="baraf"?"#7dd3fc":"#f0abfc"; c.beginPath(); c.arc(-130,-22,12,0,7); c.fill(); c.restore(); rect(-70,-6,30,60,8,"#374151"); }
  if(g.flash>0&&g.rel<=0){ var mx=w.k==="pistol"?-172:w.k==="sniper"?-290:w.k==="ak"?-266:w.k==="shotgun"?-268:-256, my=w.k==="pistol"?-20:-24; c.save(); c.globalAlpha=clamp(g.flash,0,1); c.fillStyle=w.t==="beam"?(w.col||"#f0abfc"):"#ffe08a";
    c.shadowColor=c.fillStyle; c.shadowBlur=30; c.beginPath(); for(var i=0;i<10;i++){ var a=i/10*Math.PI*2, rad=i%2?14:34; c.lineTo(mx+Math.cos(a)*rad,my+Math.sin(a)*rad); } c.closePath(); c.fill(); c.restore(); }
  c.restore(); }

/* ---------------- 🎨 CSS ---------------- */
(function(){ var st=document.createElement("style"); st.textContent=
".camw .rmbody{padding:0}.cwm{padding:10px 14px 30px}"+
".cwhero{border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.45)}.cwhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}"+
".cwstat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.cwstat>div{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:8px 6px;text-align:center}"+
".cwstat i{font-style:normal;font-size:1.2rem}.cwstat b{display:block;font-size:1.15rem}.cwstat small{font-size:.68rem;opacity:.75}"+
".cwmodes{display:flex;flex-direction:column;gap:10px}.cwmode{display:flex;align-items:center;gap:12px;text-align:left;border:0;border-radius:20px;padding:14px;color:#fff;box-shadow:0 7px 0 rgba(0,0,0,.35),0 14px 24px rgba(0,0,0,.3);cursor:pointer;transition:transform .08s}"+
".cwmode:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.35)}.cwmode.m1{background:linear-gradient(135deg,#ff3d71,#c2185b)}.cwmode.m2{background:linear-gradient(135deg,#7c3aed,#4c1d95)}.cwmode.m3{background:linear-gradient(135deg,#0ea5e9,#1e3a8a)}"+
".cwmode>i{font-style:normal;font-size:2.2rem;flex:none}.cwmode span{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.cwmode b{font-size:1.12rem}.cwmode small{font-size:.76rem;opacity:.9;line-height:1.25}.cwmode em{font-style:normal;flex:none;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.22);display:grid;place-items:center;font-weight:900}"+
".cwwb{margin-top:14px;padding:12px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}.cwwb>b{display:block;margin-bottom:8px}"+
".cwwg{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.cww{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 2px;border-radius:14px;border:1.5px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#fff;cursor:pointer}"+
".cww i{font-style:normal;font-size:1.6rem}.cww b{font-size:.7rem;line-height:1.1;text-align:center}.cww small{font-size:.6rem;opacity:.8}.cww.on{border-color:#ffc83d;background:rgba(255,200,61,.16);box-shadow:0 0 0 2px rgba(255,200,61,.35)}.cww.lk{opacity:.55}"+
".cwsafe p{margin:6px 0;font-size:.9rem}"+
/* v69: lobby ka apna CSS — Ludo khula na ho tab bhi sundar dikhe */
".camw .rmscroll{padding:0 14px 20px;overflow:auto;flex:1}"+
".ldrow{display:flex;gap:8px;margin:8px 0}.ldrow>*{flex:1}"+
".ldcode{width:100%;margin-top:10px;padding:12px;border-radius:14px;border:2px solid rgba(255,210,63,.6);background:rgba(0,0,0,.3);color:#fff;font:900 1.6rem/1 monospace;letter-spacing:.4em;text-align:center;box-sizing:border-box}"+
".ldlob{margin:10px 0;padding:18px;border-radius:20px;background:rgba(255,255,255,.07);text-align:center}"+
".ldbig{display:block;font:900 2.6rem/1.1 monospace;letter-spacing:.3em;color:#ffe066;margin:6px 0 10px;text-shadow:0 0 18px rgba(255,210,63,.6)}"+
".ldseats{display:flex;flex-direction:column;gap:6px;margin:12px 0}"+
".ldseat{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.25);text-align:left}"+
".ldseat i{width:16px;height:16px;border-radius:50%;background:var(--c);flex:none}"+
".cwst{position:fixed;inset:0;z-index:80;background:#000;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}"+
".cwv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;pointer-events:none}.cwc{position:absolute;inset:0;width:100%;height:100%}"+
".cwhud{position:absolute;inset:0;pointer-events:none}.cwhud button{pointer-events:auto}"+
".cwtop{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 10px 0}"+
".cwb{width:42px;height:42px;border-radius:14px;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:1.15rem;display:grid;place-items:center;backdrop-filter:blur(6px)}.cwrec.on{background:#ff2d55;animation:cwp 1s infinite}"+
"@keyframes cwp{50%{box-shadow:0 0 0 8px rgba(255,45,85,.25)}}"+
".cwinfo{flex:1;min-width:0;text-align:center;font-weight:800;font-size:.86rem;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cwbs{display:flex;gap:6px}"+
".cwbot{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:flex-end;gap:10px;padding:0 14px calc(18px + env(safe-area-inset-bottom))}"+
".cwws{display:flex;flex-direction:column;align-items:center;width:72px;padding:6px 4px;border-radius:16px;border:1.5px solid rgba(255,255,255,.35);background:rgba(0,0,0,.45);color:#fff;backdrop-filter:blur(6px)}.cwws i{font-style:normal;font-size:1.6rem}.cwws small{font-size:.62rem;font-weight:800}"+
".cwam{flex:1;text-align:center;font-weight:900;color:#fff;text-shadow:0 2px 4px #000;font-size:1rem;padding-bottom:12px}.cwam.low{color:#ff8a8a}"+
".cwfire{width:96px;height:96px;border-radius:50%;border:4px solid rgba(255,255,255,.85);background:radial-gradient(circle at 40% 35%,#ff7a7a,#e11d48 60%,#9f1239);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(225,29,72,.55);touch-action:none}"+
".cwfire:active{transform:scale(.92)}.cwfire i{font-style:normal;font-size:2rem;line-height:1}.cwfire small{font-size:.66rem;font-weight:900;letter-spacing:.06em}"+
".cwmsg{position:absolute;left:50%;top:22%;transform:translate(-50%,-10px);opacity:0;transition:.25s;background:rgba(0,0,0,.6);color:#fff;font-weight:800;padding:10px 16px;border-radius:16px;max-width:88vw;text-align:center;font-size:.98rem;backdrop-filter:blur(6px)}.cwmsg.on{opacity:1;transform:translate(-50%,0)}"+
".cwnc{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;background:rgba(12,6,40,.92);color:#fff}.cwnc>div{font-size:3rem}"+
".cwemo{position:absolute;right:12px;top:calc(64px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:6px}.cwemo button{width:40px;height:40px;border-radius:12px;border:0;background:rgba(0,0,0,.4);font-size:1.3rem}"+
".cwst .rmover{position:absolute;z-index:5}";
document.head.appendChild(st); })();

A.games.cam={open:function(){ menu(); try{ var m=/[?&]cam=([A-Z0-9]{5})/i.exec(location.search); if(m&&!A.games.cam._j){ A.games.cam._j=1; safety(function(){ joinRoom(m[1].toUpperCase()); }); } }catch(e){} },
  _t:{get G(){ return G; },play:play,impact:impact,trackPersons:trackPersons,partAt:partAt,headOf:headOf,robotHit:robotHit,robotUpdate:robotUpdate,tryFire:tryFire,jungNet:jungNet,W:W,EN:EN,POSE:POSE,ORI:ORI,setPose:function(p){ POSE=p; },stop:stop,menu:menu}};
})();
