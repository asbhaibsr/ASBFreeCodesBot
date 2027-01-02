/* ================= v90 (Asad) · Copyright by - @asbhaibsr — Telegram Mini App me sirf AdsGram (Monetag hata) =================
   Website par AdsGram nahi chalta, wahan Monetag (web zone) waisa hi. ASB Games app me koi ad nahi.
   - Inaam wala ad (spin, Khazana, x2…): AdsGram Reward 68305
   - Beech wala ad (apne aap, purani gap / ghante ki had ke saath): AdsGram Interstitial int-68306
   - "Naye sponsor kaam": AdsGram Task task-68307 → points server deta hai (roz ki had) · v90.6: Tasks ke beech / Kamao / Wheel, jaldi-wapas = inaam nahi
   Purana code jo bhi Monetag (show_12395325) bulata tha, ab wahi AdsGram ko bulata hai. */
(function(){try{
  if(!inTG||window.__ASBAPP||window.ASBNative||/^\/tn\//.test(location.pathname)) return;
  var AG={R:"68305",I:"int-68306",T:"task-68307",sdk:0,pass:0,miss:0,inapp:null,inOn:0};
  window.__ag90=AG;
  function stat(k){ try{ var b=new URLSearchParams(); b.set("k",k); if(navigator.sendBeacon) navigator.sendBeacon("/api/adsgram/ping",b); else fetch("/api/adsgram/ping",{method:"POST",body:b,keepalive:true}).catch(function(){}); }catch(e){} }
  function ready(){ return !!(window.Adsgram&&window.Adsgram.init); }
  /* v90.2: AdsGram ka apna popup ("AdsgramError: Block … is not active", "no ads"…) user ko kabhi nahi — hum khud chhota sandesh dete hain */
  function agMsg(x){ try{ return /adsgram|is not active|moderation/i.test(typeof x==="string"?x:JSON.stringify(x||"")); }catch(e){ return false; } }
  /* AdsGram ki galti: user ko kuch nahi · admin ko Mini App me ek baar popup + bot me message (server 6 ghante me ek baar) */
  function agErr(m){ AG.lastErr=m; var b=((m.match(/(?:int-|task-|bot-)?\d{3,9}/)||[])[0])||"x", k="asb_ag_err_"+b;
    try{ if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k,"1"); }catch(e){}
    try{ var q=new URLSearchParams(); q.set("k","blk_off"); q.set("b",b); q.set("m",m.slice(0,200)); if(navigator.sendBeacon) navigator.sendBeacon("/api/adsgram/ping",q); }catch(e){}
    try{ if(S&&S.data&&S.data.me&&S.data.me.is_admin&&AG.sp) AG.sp({title:"AdsGram (sirf admin ko dikhta hai)",message:m.slice(0,240),buttons:[{type:"close"}]}); }catch(e){} }
  (function guard(){ try{ var w=window.Telegram&&Telegram.WebApp; if(w&&!w.__ag90){ w.__ag90=1;
      var sp=w.showPopup, sa=w.showAlert, sc=w.showConfirm;
      AG.sp=sp?sp.bind(w):null;
      if(sp) w.showPopup=function(o,cb){ if(agMsg(o)){ agErr(String((o&&o.message)||"")); if(typeof cb==="function") setTimeout(function(){ cb(""); },0); return; } return sp.apply(this,arguments); };
      if(sa) w.showAlert=function(m,cb){ if(agMsg(m)){ agErr(String(m||"")); if(typeof cb==="function") setTimeout(cb,0); return; } return sa.apply(this,arguments); };
      if(sc) w.showConfirm=function(m,cb){ if(agMsg(m)){ if(typeof cb==="function") setTimeout(function(){ cb(false); },0); return; } return sc.apply(this,arguments); }; }
    var wa=window.alert; if(!wa.__ag90){ window.alert=function(m){ if(agMsg(m)){ agErr(String(m||"")); return; } return wa.apply(window,arguments); }; window.alert.__ag90=1; }
  }catch(e){} })();
  /* block abhi chalu nahi (moderation) → 30 min us block ko chhedo mat */
  var OFFK="asb_ag_off";
  function offGet(){ try{ return JSON.parse(sessionStorage.getItem(OFFK)||"{}")||{}; }catch(e){ return {}; } }
  function isOff(id){ var o=offGet(), v=o[id]; if(!v) return false; if(typeof v==="number") return Date.now()-v<1800000; return Date.now()<v.u; }
  function setOff(id,ms){ var o=offGet(); o[id]=ms?{u:Date.now()+ms}:Date.now(); try{ sessionStorage.setItem(OFFK,JSON.stringify(o)); }catch(e){} }
  /* v0 (2 Jan, Asad: "task wale ads nahi aa rahe"): <adsgram-task> tabhi banao jab AdsGram ka task element sach me taiyaar ho */
  function tReady(){ try{ return ready()&&!!(window.customElements&&customElements.get("adsgram-task")); }catch(e){ return false; } }
  function load(ms){ return new Promise(function(res){
      if(ready()) return res(true);
      if(!AG.sdk){ AG.sdk=1; var s=document.createElement("script"); s.src="https://sad.adsgram.ai/js/sad.min.js"; s.async=true; s.onerror=function(){ AG.sdk=2; }; (document.head||document.documentElement).appendChild(s); }
      var t0=Date.now(); (function w(){ if(ready()) return res(true); if(AG.sdk===2||Date.now()-t0>ms) return res(false); setTimeout(w,200); })(); }); }
  setTimeout(function(){ load(15000); },1500);          /* app khulne ke thodi der baad pehle se laa kar rakho */
  /* ek ad dikhao — why: nofill (ad hi nahi), skip (user ne band kiya), error, nosdk */
  function show(id){ if(isOff(id)) return Promise.reject({why:"nofill"});
    return load(4500).then(function(ok){ if(!ok) throw {why:"nosdk"};
    return new Promise(function(res,rej){ var c, why="", L=[], done=0;
      var to=setTimeout(function(){ if(done) return; done=1; off(); rej({why:"error"}); },90000);
      try{ c=window.Adsgram.init({blockId:id}); }catch(e){ return rej({why:"error"}); }
      function on(ev,w){ var f=function(){ if(!why) why=w; }; try{ c.addEventListener(ev,f); L.push([ev,f]); }catch(e){} }
      on("onBannerNotFound","nofill"); on("onTooLongSession","nofill"); on("onNonStopShow","nofill"); on("onError","error"); on("onSkip","skip");
      function off(){ L.forEach(function(x){ try{ c.removeEventListener(x[0],x[1]); }catch(e){} }); }
      var p; try{ p=c.show(); }catch(e){ off(); return rej({why:"error"}); }
      Promise.resolve(p).then(function(r){ if(done) return; done=1; clearTimeout(to); off(); res(r||{}); },function(r){ if(done) return; done=1; clearTimeout(to); off();
        if(agMsg(r&&r.description)||/not active|moderation/i.test(AG.lastErr||"")){ setOff(id); AG.lastErr=""; return rej({why:"nofill",r:r}); }
        rej({why:why||(r&&r.error?"error":"skip"),r:r}); });
    }); }); }
  AG.show=show;
  /* 1) inaam wala ad — sirf AdsGram */
  function noAd(){ return new Error("no ad"); }
  if(typeof ADS!=="undefined"&&ADS){
    ADS.rewarded=function(o){ var self=this;
      try{ self.busy=true; }catch(e){}
      function fin(){ try{ self.busy=false; if(self.mark) self.mark(); if(self.schedule) self.schedule(); }catch(e){} }
      return show(AG.R).then(function(){ fin(); stat("rw_ag"); return true; },function(e){ fin(); var w=(e&&e.why)||"x";
        stat("rw_"+w); if(w==="skip") throw new Error("short"); if(w==="nosdk") throw new Error("nosdk"); throw noAd(); });
    };
    ADS.userShow=function(){ var self=this; try{ self.schedule&&self.schedule(); self.busy=true; }catch(e){}
      return show(AG.I).then(function(){ stat("in_ag"); },function(e){ stat("in_"+((e&&e.why)||"x")); }).then(function(){ try{ self.busy=false; }catch(e){} });
    };
    ADS.sdk=function(){ return ready(); };
    ADS.show=function(){ var self=this; try{ self.busy=true; self.mark&&self.mark(); }catch(e){}
      show(AG.I).then(function(){ stat("in_ag"); },function(e){ stat("in_"+((e&&e.why)||"x")); }).then(function(){ try{ self.busy=false; }catch(e){} }); };
    try{ ADS.inAppOn=false; }catch(e){}
  }
  /* 2) purane code ke seedhe Monetag call → AdsGram (Monetag ka script ab load hi nahi hota) */
  try{ window.show_12395325=function(x){
      if(x&&typeof x==="object"&&x.type) return Promise.reject(new Error("ag90"));          /* Monetag ka auto-mode / preload — band */
      var rew=!!(x&&typeof x==="object"&&x.ymid)||x==="pop";
      return show(rew?AG.R:AG.I).then(function(r){ stat(rew?"rw_ag":"in_ag"); return rew?{reward_event_type:"valued"}:r; },function(e){
        var w=(e&&e.why)||"x"; stat((rew?"rw_":"in_")+w); if(rew) throw (w==="skip"?new Error("short"):noAd()); return {}; }); }; }catch(e){}
  try{ adFallback=function(){ return Promise.reject(noAd()); }; }catch(e){}           /* Monetag ka sponsor page ab nahi */
  try{ var _AD90=AD; AD=function(){ var r=_AD90(); r.direct=[]; r.banner="off"; return r; }; }catch(e){}
  /* 3) v90.6 Sponsor kaam (AdsGram Task) — EK hi card, sirf kamaai wali jagah:
        Tasks (kaamon ke beech, 2 kaam ke baad) · Kamao (upar) · Bonus Wheel ("🎯 Sponsor kaam" button → panel). Home par sirf chhoti patti.
        Niyam (Asad): "Karo" dabao → kaam poora karo → wahan kam se kam 15 sec raho → wapas aakar "Inaam lo".
        Jaldi wapas aaye to inaam nahi (server bhi time khud ginta hai) · roz 5 baar aisa = us din sponsor kaam band. */
  var css=document.createElement("style");
  css.textContent=".ag90t{margin:12px 0;padding:14px;border-radius:18px;background:linear-gradient(135deg,rgba(124,92,255,.2),rgba(34,195,238,.1));border:1px solid rgba(255,255,255,.12)}"+
    ".ag90h{display:flex;align-items:center;gap:12px;margin-bottom:8px}.ag90h img{width:44px;height:44px;flex:none}.ag90h b{display:block;font-size:1.05rem}.ag90h small{display:block;opacity:.8;line-height:1.35;margin-top:2px}"+
    ".ag90k{display:block;--adsgram-task-font-size:15px;--adsgram-task-icon-size:46px;--adsgram-task-icon-title-gap:12px;--adsgram-task-icon-border-radius:12px;--adsgram-task-button-width:92px}"+
    ".ag90r{font-weight:800;color:#ffd54d}.ag90b{display:flex;align-items:center;justify-content:center;min-height:38px;padding:0 14px;border-radius:12px;font-weight:800;background:linear-gradient(135deg,#ffd54d,#ff9f1c);color:#2a1600}"+
    ".ag90c{background:linear-gradient(135deg,#19c98b,#22c3ee);color:#03241a}.ag90d{font-size:22px;text-align:center}"+
    ".ag90h>div{flex:1;min-width:0}.ag90n{font-style:normal;font-weight:800;font-size:.8rem;padding:4px 10px;border-radius:999px;background:rgba(255,213,77,.16);color:#ffd54d;white-space:nowrap}.ag90n:empty{display:none}"+
    ".ag90z{padding:12px;border-radius:12px;background:rgba(25,201,139,.12);font-weight:700;text-align:center}.ag90z.no{background:rgba(255,92,92,.14)}"+
    ".ag90rl{margin:0 0 10px;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.22);font-size:.78rem;line-height:1.45;opacity:.92}"+
    ".ag90m{margin:8px 0 0;padding:9px 11px;border-radius:12px;font-size:.84rem;font-weight:700;line-height:1.4;background:rgba(255,176,32,.16);color:#ffd27a}.ag90m:empty{display:none}.ag90m.ok{background:rgba(25,201,139,.15);color:#8ff0c8}"+
    ".ag90hm{display:flex;align-items:center;gap:12px;width:100%;margin:12px 0;padding:12px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(135deg,rgba(124,92,255,.22),rgba(34,195,238,.12));color:inherit;text-align:left;font:inherit}"+
    ".ag90hm img{width:40px;height:40px;flex:none}.ag90hm span{flex:1;min-width:0}.ag90hm b{display:block;font-size:1rem}.ag90hm small{display:block;opacity:.8;margin-top:2px}.ag90hm i{font-style:normal;font-size:1.6rem;opacity:.7}"+
    ".ag90wb{position:relative;z-index:3;margin-top:8px;display:flex;align-items:center;gap:8px;border-radius:99px;padding:8px 16px;font-size:.82rem;font-weight:800;color:#2a1600;border:0;background:linear-gradient(135deg,#ffd54d,#ff9f1c);box-shadow:0 6px 18px rgba(255,159,28,.35)}"+
    ".ag90wb img{width:22px;height:22px}.wadbtn small{display:block;font-size:.68rem;font-weight:700;opacity:.75;margin-top:1px}"+
    ".ag90sp{width:18px;height:18px;border-radius:50%;border:3px solid rgba(42,22,0,.25);border-top-color:#2a1600;animation:ag90r .8s linear infinite}@keyframes ag90r{to{transform:rotate(360deg)}}"+
    ".wbg{justify-content:safe center!important;overflow-y:auto!important;overscroll-behavior:contain}.wbg>*:not(.stars):not(.wres){flex-shrink:0}"+
    ".ag90cs{position:fixed;inset:0;z-index:2147480000;display:flex;align-items:flex-end;justify-content:center;background:rgba(5,3,20,.55);padding:16px}"+
    ".ag90csb{position:relative;width:min(100%,420px);padding:20px 18px 18px;border-radius:22px;background:linear-gradient(160deg,#2a1f6b,#17123d);border:1px solid rgba(255,255,255,.14);text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.5)}"+
    ".ag90csb b{display:block;font-size:1.15rem}.ag90csb p{opacity:.85;margin:6px 0 14px}.ag90csb .ag90b{width:100%;min-height:48px;font-size:1.05rem;border:0}.ag90csb .ag90x{position:absolute;right:10px;top:8px;background:none;border:0;color:#fff;opacity:.6;font-size:20px}"+
    ".ag90ad{margin:6px 0;padding:10px;border-radius:12px;background:rgba(255,92,92,.12);font-size:.8rem}.ag90ad p{margin:0 0 8px}"+
    ".ag90wp{width:min(100%,420px);text-align:left}.ag90wp h2{text-align:center;margin:0 0 6px}.ag90wp>p{text-align:center;opacity:.8;margin:0 0 6px;font-size:.85rem}";
  document.head.appendChild(css);
  var TP=25, TD=10, MIN=15, AWAY=15;                    /* v0 (2 Jan): sponsor kaam 10 → 25 pts */                    /* server: AG_TASK_P / AG_TASK_DAY / AG_TASK_MIN_S / AG_TASK_AWAY_S */
  var RUN={go:0,away:0,hidAt:0,hid:0,link:null};
  /* v90.9: AdsGram jo bot / channel kholta hai uska link yaad rakho — jaldi wapas aaye user ko wahi kaam dobara khol sakein (ad na badle) */
  try{ (function(){ var W1=window.Telegram&&Telegram.WebApp; if(!W1) return;
    ["openTelegramLink","openLink"].forEach(function(k){ var f=W1[k]; if(typeof f!=="function"||f.__ag) return;
      var g=function(u){ try{ if(RUN.go&&Date.now()-RUN.go<4000&&!RUN.link&&u) RUN.link={k:k,u:String(u)}; }catch(e){} return f.apply(this,arguments); };
      g.__ag=1; g.__orig=f; W1[k]=g; }); })(); }catch(e){}
  function reopen(){ try{ var W1=window.Telegram&&Telegram.WebApp, L=RUN.link; if(!W1||!L) return false; var f=W1[L.k]; (f.__orig||f).call(W1,L.u); return true; }catch(e){ return false; } }
  function hideOn(){ if(RUN.go&&!RUN.hidAt){ RUN.hidAt=Date.now(); RUN.hid=1; } }
  function hideOff(){ if(RUN.hidAt){ RUN.away+=Date.now()-RUN.hidAt; RUN.hidAt=0; } }
  function awayMs(){ return RUN.away+(RUN.hidAt?Date.now()-RUN.hidAt:0); }
  document.addEventListener("visibilitychange",function(){ if(document.hidden) hideOn(); else hideOff(); });
  window.addEventListener("pagehide",hideOn); window.addEventListener("pageshow",hideOff);
  try{ var W0=window.Telegram&&Telegram.WebApp; if(W0&&W0.onEvent){ W0.onEvent("deactivated",hideOn); W0.onEvent("activated",hideOff); } }catch(e){}
  function tLeft(){ try{ var o=JSON.parse(sessionStorage.getItem("asb_ag_tk")||"{}"); return o.d===new Date().toDateString()?o.l:null; }catch(e){ return null; } }
  function tSet(l){ try{ sessionStorage.setItem("asb_ag_tk",JSON.stringify({d:new Date().toDateString(),l:l})); }catch(e){} }
  function shown(x){ try{ return !!(x&&x.getClientRects().length); }catch(e){ return false; } }
  var BOX=null, MSG=null, DN={n:0,t:0};
  function say(m,ok){ if(!MSG) return; MSG.textContent=m||""; MSG.className="ag90m"+(ok?" ok":""); }
  function why(x){ x=x||{};       /* v90.8 (Asad): user ko time ka niyam nahi batana — sirf "kaam poora nahi hua" */
    if(x.status==="blocked") return "🚫 "+t("Aaj ke sponsor kaam band ho gaye — kal phir aana");
    if(x.status==="short"||x.status==="nostart") return "⚠️ "+t("Kaam poora nahi hua — “Karo” dabao, bot ho to Start, channel ho to Join karo, phir wapas aao.");
    return ""; }
  function taskEl(box,dbg){ var old=box.querySelector("adsgram-task"); if(old) old.remove(); box.__mt=Date.now();   /* v109: kab maanga — 3 min baad wapas aane par naya kaam */
    var ad0=box.querySelector(".ag90ad"); if(ad0) ad0.remove(); box.style.display="";
    var el_=document.createElement("adsgram-task"); el_.setAttribute("data-block-id",AG.T); el_.className="ag90k"; if(dbg){ el_.setAttribute("data-debug","true"); el_.__dbg=1; }
    el_.innerHTML='<span slot="reward" class="ag90r">+'+TP+' pts</span><div slot="button" class="ag90b">'+t("Karo")+'</div><div slot="claim" class="ag90b" data-st="hide">'+t("Karo")+'</div><div slot="done" class="ag90d"></div>';
    var bt=el_.querySelector('[slot="button"]'), cl=el_.querySelector('[slot="claim"]');
    /* capture: AdsGram ke apne handler se PEHLE. v90.9 (Asad): wapas aane par card bilkul waisa — wahi ad, "Karo" button, koi tick / chetavni nahi.
       Andar chhupa timer sirf tab chalta hai jab user bahar (bot / channel me) ho. 15 sec se pehle dabaye → wahi kaam phir khulta hai.
       15 sec ke baad dabaye → button me 5 sec chakkar → apne aap "Inaam lo". */
    function timeOk(){ if(!RUN.go) return true; if(RUN.hid) return awayMs()>=AWAY*1000&&Date.now()-RUN.go>=MIN*1000; return Date.now()-RUN.go>=MIN*1000; }
    el_.addEventListener("click",function(e){ var now=Date.now();
      if(shown(cl)&&!shown(bt)){
        var st=cl.getAttribute("data-st")||"hide";
        if(st==="ready") return;                     /* asli "Inaam lo" → AdsGram → reward */
        e.stopImmediatePropagation(); e.preventDefault();
        if(st==="check") return;
        if(!timeOk()){ if(!reopen()){ cl.setAttribute("data-st","check"); cl.innerHTML='<span class="ag90sp"></span>';
            setTimeout(function(){ cl.setAttribute("data-st","hide"); cl.textContent=t("Karo"); },5000); }
          return; }
        cl.setAttribute("data-st","check"); cl.innerHTML='<span class="ag90sp"></span>'; say("");
        setTimeout(function(){ cl.setAttribute("data-st","ready"); cl.textContent=t("Inaam lo"); cl.classList.add("ag90c"); try{ haptic("success"); }catch(_){} },5000);
        return; }
      if(shown(bt)){ RUN={go:now,away:0,hidAt:0,hid:0,link:null}; say(""); if(el_.__dbg) return;
        api("/api/adsgram/task",{s:"go"}).then(function(x){ x=x||{}; if(x.min) MIN=+x.min||MIN; if(x.away) AWAY=+x.away||AWAY; if(x.p) TP=+x.p||TP;
          if(x.status==="blocked"){ say(why(x)); doneAll(box,true); } else if(x.status==="cap"){ tSet(0); doneAll(box); }
          else if(x.status==="unverified") say("⚠️ "+t("Pehle account verify karo")); }).catch(function(){}); }
    },true);
    el_.addEventListener("reward",function(){ if(el_.__dbg){ RUN.go=0; say("✅ Test task theek chala — AdsGram juda hua hai (sirf admin, points nahi)",true); return; }
      stat("tk_done"); var a=awayMs(), h=RUN.hid; RUN.go=0;
      api("/api/adsgram/task",{s:"claim",away:a,hid:h}).then(function(d){ d=d||{};
        if(d.status==="ok"){ say("✅ +"+d.p+" points "+t("mil gaye"),true); toast("✅ +"+d.p+" points"); try{ haptic("success"); }catch(e){} try{ S.lastLoad=0; S.data.me.balance_p=d.balance_p; }catch(e){} tSet(d.left); cnt(box);
          if(d.left>0) setTimeout(function(){ say(""); taskEl(box); },2500); else setTimeout(function(){ doneAll(box); },2500); }
        else if(d.status==="cap"){ tSet(0); doneAll(box); }
        else if(d.status==="blocked"){ say(why(d)); doneAll(box,true); }
        else if(d.status==="short"||d.status==="nostart"){ say(why(d)); setTimeout(function(){ say(""); taskEl(box); },4000); }
        else if(d.status==="wait") setTimeout(function(){ taskEl(box); },2500);
        else if(d.status==="unverified") say("⚠️ "+t("Pehle account verify karo"));
      }).catch(function(){}); });
    /* v0: pehle har galti par card 30 min chhup jaata tha, aur "session lamba" par har second naya card (AdsGram ko lagataar request) banta tha.
       Ab: task nahi mila → 5 min baad dobara · galti → 10 min · session lamba → is baar Mini App band hone tak nahi. Admin ko card me wajah + 🧪 Test task. */
    ["onBannerNotFound","onError","onTooLongSession"].forEach(function(ev){ el_.addEventListener(ev,function(){ if(el_.__dbg){ say("⚠️ Test task bhi nahi aaya: "+ev,false); return; }
      if(ev==="onTooLongSession"){ setOff(AG.T,6*3600000); stat("tk_long"); } else if(ev==="onError"){ setOff(AG.T,600000); stat("tk_err"); } else { setOff(AG.T,300000); stat("tk_none"); }
      if(isAdm()) admNote(box,ev); else box.style.display="none"; }); });
    box.appendChild(el_);
    var dn=el_.querySelector('[slot="done"]');
    var iv=setInterval(function(){ if(!el_.isConnected){ clearInterval(iv); return; }
      if(!el_.__seen&&!el_.__dbg&&shown(bt)){ el_.__seen=1; stat("tk_show"); }
      if(shown(dn)&&!el_.__rw&&!busy()){ clearInterval(iv); var n=Date.now(); if(n-DN.t>60000){ DN.t=n; DN.n=0; }
        if(++DN.n<=3) setTimeout(function(){ if(el_.isConnected) taskEl(box); },1500); } },2000);
    el_.addEventListener("reward",function(){ el_.__rw=1; },true); }
  function isAdm(){ try{ return !!(S&&S.data&&S.data.me&&S.data.me.is_admin); }catch(e){ return false; } }
  function admNote(box,ev){ var el_=box.querySelector("adsgram-task"); if(el_) el_.remove(); var n=box.querySelector(".ag90ad"); if(n) n.remove();
    n=document.createElement("div"); n.className="ag90ad";
    var w=ev==="onBannerNotFound"?"AdsGram ke paas abhi aapke liye koi task nahi (5 min baad phir try)":ev==="onError"?"AdsGram task load karte waqt galti (10 min baad phir)":"Session lamba ho gaya — Mini App band karke dobara kholo";
    n.appendChild(el("p",null,"👑 Sirf aapko dikhta hai: "+w+". Users ko ye card abhi nahi dikh raha."));
    n.appendChild(B("🧪 Test task dikhao","sm",function(){ setOff(AG.T,1); taskEl(box,true); })); box.insertBefore(n,box.querySelector(".ag90m")); box.style.display=""; }
  function cnt(box){ var c=box.querySelector(".ag90n"), l=tLeft(); if(c) c.textContent=l==null?"":(t("Aaj")+": "+(TD-l)+"/"+TD); }
  function doneAll(box,no){ var el_=box.querySelector("adsgram-task"); if(el_) el_.remove(); var d=box.querySelector(".ag90z"); if(!d){ d=document.createElement("div"); d.className="ag90z"; box.appendChild(d); }
    if(no){ d.className="ag90z no"; d.textContent="🚫 "+t("Aaj ke sponsor kaam band — kal phir milenge"); try{ sessionStorage.setItem("asb_ag_blk",new Date().toDateString()); }catch(e){} }
    else { tSet(0); d.textContent="✅ "+t("Aaj ke sponsor kaam poore — kal naye kaam aayenge"); }
    cnt(box); }
  function blockedToday(){ try{ return sessionStorage.getItem("asb_ag_blk")===new Date().toDateString(); }catch(e){ return false; } }
  function makeBox(){ var box=document.createElement("div"); box.className="ag90t"; box.setAttribute("data-noemo","");
    box.innerHTML='<div class="ag90h"><img src="/icons/l_tasks.webp?v=6" alt=""><div><b></b><small></small></div><em class="ag90n"></em></div><p class="ag90rl"></p><p class="ag90m"></p>';
    box.querySelector("b").textContent=t("Naye sponsor kaam");
    box.querySelector("small").textContent=t("Bahut aasan kaam")+" · +"+TP+" pts · "+t("roz")+" "+TD+" "+t("kaam tak");
    box.querySelector(".ag90rl").textContent="👉 "+t("Isme bas itna karna hai: bot aaye to use Start karo, channel aaye to Join karo — aur points mil jayenge. Ye kaam bahut aasan hai!");
    MSG=box.querySelector(".ag90m");
    if(blockedToday()) doneAll(box,true); else if(tLeft()===0) doneAll(box); else taskEl(box); cnt(box); return box; }
  /* card kahan rahe: wheel ka panel khula → wahan · Tasks tab → 2 kaam ke baad · Kamao → upar. Kaam chalu ho to hilao mat. */
  function busy(){ return RUN.go&&Date.now()-RUN.go<600000; }
  function target(){
    var ws=document.querySelector(".wbg .ag90wslot"); if(ws) return {host:ws,after:null,k:"wheel"};
    var tk=document.getElementById("t-tasks");
    if(tk&&tk.offsetParent&&S.tcat!=="games"&&S.tcat!=="survey"){
      var f=tk.querySelectorAll(":scope > .tkf"), an=f[1]||f[f.length-1]||tk.querySelector(":scope > .catbar"); if(an) return {host:tk,after:an,k:"tasks"}; }
    var er=document.getElementById("t-earn");
    if(er&&er.offsetParent){ var top=er.querySelector(":scope > .e84top"); return {host:er,after:top||null,k:"earn",first:!top}; }
    return null; }
  function place(){ if(isOff(AG.T)||!tReady()) return;
    if(BOX&&(BOX.style.display==="none"||BOX.querySelector(".ag90ad"))&&!busy()){ BOX.remove(); BOX=null; }          /* chhupne ka time poora → AdsGram ko phir mauka */
    /* v109 (Asad): wahi ek kaam atka na rahe — card 3 min purana, user beech me nahi, aur abhi screen par nahi dikh raha → AdsGram se naya kaam maango */
    try{ if(BOX&&BOX.querySelector("adsgram-task")){ var rr=BOX.getBoundingClientRect(), vis=BOX.isConnected&&!document.hidden&&!!BOX.offsetParent&&rr.bottom>0&&rr.top<innerHeight;
        if(!vis) BOX.__away=1; else if(BOX.__away){ BOX.__away=0; if(!busy()&&BOX.__mt&&Date.now()-BOX.__mt>180000) taskEl(BOX); } } }catch(e){}
    var g=target(); if(!g) return;
    if(BOX&&BOX.isConnected&&busy()&&shown(BOX)) return;
    if(!BOX) BOX=makeBox();
    var want=g.after?g.after.nextSibling:(g.first?g.host.firstChild:null);
    if(BOX.parentNode===g.host&&(g.after?BOX.previousSibling===g.after:(g.first?g.host.firstChild===BOX:true))) return;
    if(BOX.parentNode&&BOX.parentNode!==g.host&&!busy()){ BOX.remove(); BOX=makeBox(); }       /* jagah badli → naya card (AdsGram ka purana haal na atke) */
    if(want) g.host.insertBefore(BOX,want); else g.host.appendChild(BOX);
    BOX.style.display=""; }
  /* Bonus Wheel: "+1 Spin" (video) ko saaf bataao — aaj kitne bache, agla kab · aur "🎯 Sponsor kaam" panel */
  var AW={until:0,n:-1};
  function wheelPanel(){ try{ wPanel(function(p){ var rc=document.createElement("div"); rc.className="wrc ag90wp";
      rc.appendChild(el("h2",null,"🎯 "+t("Sponsor kaam")));
      rc.appendChild(el("p",null,t("Har kaam +")+TP+" pts — "+t("wallet me seedhe")));
      var slot=document.createElement("div"); slot.className="ag90wslot"; rc.appendChild(slot);
      rc.appendChild(B(t("Wapas wheel par"),"",function(){ p.remove(); setTimeout(place,50); }));
      p.appendChild(rc); }); place(); }catch(e){} }
  function wheelUi(){ var bg=document.querySelector(".wbg"); if(!bg) return;
    var me=(S&&S.data&&S.data.me)||{}, ad=me.ad||{}, wab=bg.querySelector(".wadbtn");
    if(wab){ if(typeof ad.n==="number"){ if(AW.n<0&&ad.wait>0) AW.until=(S.lastLoad||Date.now())+ad.wait*1000; else if(AW.n>=0&&ad.n>AW.n) AW.until=Date.now()+((+ad.wait||90)*1000); AW.n=ad.n; }
      var left=ad.max?Math.max(0,ad.max-(ad.n||0)):null, w=Math.ceil((AW.until-Date.now())/1000), html;
      if(left===0){ html="🌙 "+t("Aaj ke video ad poore")+"<small>"+t("kal phir milenge")+"</small>"; }
      else if(w>0){ html="⏳ "+t("Agla video")+" "+Math.floor(w/60)+":"+("0"+(w%60)).slice(-2)+"<small>"+t("tab tak sponsor kaam karo")+"</small>"; }
      else { html="🎬 "+t("Video dekho")+" → +"+(ad.pts||5)+" pts"+(left!=null?"<small>"+t("Aaj")+" "+(ad.n||0)+"/"+ad.max+"</small>":""); }
      if(wab.__h!==html){ wab.__h=html; wab.innerHTML=html; } }
    if(ready()&&!bg.querySelector(".ag90wb")&&!isOff(AG.T)&&!blockedToday()&&tLeft()!==0){ var b=document.createElement("button"); b.type="button"; b.className="ag90wb";
      b.innerHTML='<img src="/icons/l_tasks.webp?v=6" alt=""><span></span>'; b.querySelector("span").textContent=t("Sponsor kaam")+" · +"+TP+" pts";
      b.addEventListener("click",function(){ try{ haptic(); }catch(e){} if(S.sp&&S.sp.busy) return; wheelPanel(); });
      var ref=wab||bg.querySelector(".wnote"); if(ref&&ref.nextSibling) bg.insertBefore(b,ref.nextSibling); else bg.appendChild(b); fitWheel(bg); }
    if(!bg.__fit){ bg.__fit=1; setTimeout(function(){ fitWheel(bg); },60); } }
  /* v90.8: wheel + saare button screen me poore aayein (pehle "BONUS (3)" aur video button neeche se kat rahe the, title upar chhup raha tha) */
  function fitWheel(bg){ try{ var w=S.sp&&S.sp.wheel; if(!w||!bg||!bg.isConnected||(S.sp&&S.sp.busy)) return; w.style.width=""; var n=0;
      while(bg.scrollHeight>bg.clientHeight+2&&n<14){ var cur=w.getBoundingClientRect().width; if(cur<=200) break; w.style.width=Math.floor(cur-20)+"px"; n++; }
      try{ wheelSize(); }catch(e){} }catch(e){} }
  window.addEventListener("resize",function(){ var bg=document.querySelector(".wbg"); if(bg) setTimeout(function(){ fitWheel(bg); },120); });
  try{ var _asm=adSpinMsg; adSpinMsg=function(r){ try{ if(r&&r.status==="wait"&&r.wait) AW.until=Date.now()+r.wait*1000; }catch(e){} return _asm.apply(this,arguments); }; }catch(e){}
  /* wheel ka "Aur spin kaise paayein?" panel me bhi sponsor kaam */
  try{ var _ep=earnPanel; earnPanel=function(){ var r=_ep.apply(this,arguments); try{ var rc=document.querySelector(".wbg .wres .wrc");
      if(ready()&&rc&&!rc.querySelector(".ag90wb2")&&!isOff(AG.T)&&!blockedToday()&&tLeft()!==0){ var b=B("🎯 "+t("Sponsor kaam")+" · +"+TP+" pts","gold",function(){ wheelPanel(); }); b.classList.add("ag90wb2"); var f=rc.querySelector("button"); if(f) rc.insertBefore(b,f); else rc.appendChild(b); } }catch(e){} return r; }; }catch(e){}
  /* Home par chhoti patti → Tasks ka sponsor kaam (zyada log dekhein = zyada kaam = zyada kamai) */
  function homeTip(){ var h=document.getElementById("t-home"); if(!h||h.querySelector(".ag90hm")||isOff(AG.T)||tLeft()===0||blockedToday()) return;
    var a=document.createElement("button"); a.type="button"; a.className="ag90hm"; a.setAttribute("data-noemo","");
    a.innerHTML='<img src="/icons/l_tasks.webp?v=6" alt=""><span><b></b><small></small></span><i>›</i>';
    a.querySelector("b").textContent=t("Naye sponsor kaam"); a.querySelector("small").textContent=t("Bas bot Start / channel Join karo")+" · +"+TP+" pts";
    a.addEventListener("click",function(){ try{ S.tcat="all"; go("tasks"); }catch(e){} setTimeout(function(){ place(); var c=BOX; if(c&&c.isConnected) c.scrollIntoView({behavior:"smooth",block:"center"}); },700); });
    var k=h.querySelector(".kz,.khz,.aaj,.e84top"); if(k&&k.parentNode===h&&k.nextSibling) h.insertBefore(a,k.nextSibling); else if(h.children[2]) h.insertBefore(a,h.children[2]); else h.appendChild(a); }
  setInterval(function(){ try{ wheelUi(); if(isOff(AG.T)){ if(BOX&&BOX.querySelector(".ag90ad")){ var gt=target(); if(gt&&BOX.parentNode!==gt.host){ var w2=gt.after?gt.after.nextSibling:(gt.first?gt.host.firstChild:null); if(w2) gt.host.insertBefore(BOX,w2); else gt.host.appendChild(BOX); } } return; }
      if(!ready()){ load(6000); return; } if(!isOff(AG.T)||(BOX&&BOX.querySelector(".ag90ad"))) place();
      var hm=document.getElementById("t-home"); if(hm&&hm.offsetParent&&!hm.querySelector(".ag90hm")) homeTip(); }catch(e){} },1000);
  try{ Object.assign(EN,{"Har kaam +":"Each task +","Sponsor kaam":"Sponsor tasks","wallet me seedhe":"straight to your wallet","Wapas wheel par":"Back to the wheel",
    "Niyam: “Karo” dabao → kaam poora karo (channel join / app kholo) → wahan kam se kam":"Rule: tap “Do it” → finish the task (join the channel / open the app) → stay there at least",
    "sec raho → wapas aakar “Inaam lo”. Jaldi wapas aaye to inaam nahi milega.":"sec → come back and tap “Claim”. Coming back too soon = no reward.",
    "Aap sirf":"You came back in only","sec me wapas aa gaye — is kaam ka inaam nahi mila.":"sec — no reward for this task.","Kaam poora karo aur wahan kam se kam":"Finish the task and stay there at least","sec raho.":"sec.","Chetavni":"Warning",
    "Pehle “Karo” dabao aur kaam poora karo, phir “Inaam lo”.":"Tap “Do it” and finish the task first, then “Claim”.",
    "Aaj kai baar kaam kiye bina jaldi wapas aaye — aaj ke sponsor kaam band. Kal phir milenge.":"You came back too soon many times today — sponsor tasks are off for today. Back tomorrow.",
    "Aaj ke sponsor kaam band — kal phir milenge":"Sponsor tasks are off for today — back tomorrow","mil gaye":"added",
    "Aaj ke video spin poore":"Today's video spins are done","kal phir milenge":"more tomorrow","Agla video spin":"Next video spin in","tab tak sponsor kaam karo":"do sponsor tasks meanwhile",
    "Video dekho → +1 Spin":"Watch a video → +1 spin"}); }catch(e){}
  /* tab dobara bane (wapas aane par refresh) to card turant wahin — kaam ka "Inaam lo" na kho jaye */
  /* v0 (2 Jan): user kaam karke wapas aata hai → app data dobara laata hai → Tasks / Kamao poora dobara banta tha → AdsGram ka card DOM se
     nikal kar phir lagta tha (AdsGram kaam ka haal bhool jaata / naya request). Ab jab tak card par kaam chalu hai, peeche ka reload us tab ko nahi chhedta. */
  var BG=0; try{ var _rn0=render; render=function(){ BG=1; try{ return _rn0.apply(this,arguments); } finally { BG=0; } }; }catch(e){}
  function keep(tab){ try{ if(!BG||!BOX||!BOX.isConnected) return false; var h=document.getElementById("t-"+tab); if(!h||!h.contains(BOX)) return false;
      var k=BOX.querySelector("adsgram-task"); if(!k) return false; var bt=k.querySelector('[slot="button"]'), cl=k.querySelector('[slot="claim"]');
      if(!(busy()||shown(bt)||shown(cl))) return false; S.dirty[tab]=1; return true; }catch(e){ return false; } }
  try{ var _rt6=renderTasks; renderTasks=function(){ if(keep("tasks")) return; var r=_rt6.apply(this,arguments); try{ if(tReady()) place(); }catch(e){} return r; }; }catch(e){}
  try{ var _re6=renderEarn; renderEarn=function(){ if(keep("earn")) return; var r=_re6.apply(this,arguments); try{ if(tReady()) setTimeout(place,0); }catch(e){} return r; }; }catch(e){}

  /* v90.8 (Asad): video bonus — pehle saaf nirdesh (25 sec dekho, phir Claim), ad ke baad "Claim karo" (andar chhupa timer),
     pehli baar dabane par 3 sec check → tab asli "Bonus lo". Server bhi 25 sec se pehle nahi deta. Ad dekhna marzi ka. */
  var VMIN=25;
  function vClaim(r,t0,me,after){
    var need=Math.max(+r.min||VMIN,VMIN)*1000, ov=document.createElement("div"); ov.className="ag90cs"; ov.setAttribute("data-noemo","");
    ov.innerHTML='<div class="ag90csb"><button type="button" class="ag90x" aria-label="close">✕</button><b></b><p></p><button type="button" class="ag90b" data-st="hide"></button></div>';
    ov.querySelector("b").textContent="🎁 "+t("Aapke points aapka intezaar kar rahe hain"); ov.querySelector("p").textContent=t("Bas neeche “Claim karo” dabao");
    var b=ov.querySelector(".ag90b"); b.textContent=t("Claim karo");
    ov.querySelector(".ag90x").addEventListener("click",function(){ ov.remove(); });
    b.addEventListener("click",function(){ var st=b.getAttribute("data-st");
      if(st==="check"||st==="busy") return;
      try{ haptic(); }catch(e){}
      if(st==="ready"){ b.setAttribute("data-st","busy"); b.innerHTML='<span class="ag90sp"></span>';
        api("/api/adr/claim",{nonce:r.nonce}).then(function(c){ ov.remove();
          if(c&&c.status==="ok"){
            me.spins=c.spins; me.ad={n:c.n,max:c.max,spins:c.got,wait:c.gap,pts:c.pts||5,ladder:(me.ad&&me.ad.ladder)||null}; if(c.balance_p!=null) me.balance_p=c.balance_p; try{ notify("success"); }catch(e){}
            toast(c.p?("✅ +"+c.p+" pts"+(c.bonus?(" · 🎉 "+c.n+t("va video bonus")+" +"+c.bonus):"")):("🎡 "+t("+1 Bonus Spin mil gayi!")));
            if(S.sp&&S.sp.open){ try{ setSpinUI(); S.sp.note.textContent=""; var rp=S.sp.bg.querySelector(".wres"); if(rp&&!S.sp.busy) rp.remove(); }catch(e){} }
            S.dirty.home=1; S.dirty.tasks=1; try{ renderTab(S.tab); }catch(e){}
            if(after) after(c);
          } else adSpinMsg(c);
        }).catch(function(){ ov.remove(); toast(t("Network error")); });
        return; }
      b.setAttribute("data-st","check"); b.innerHTML='<span class="ag90sp"></span>';
      setTimeout(function(){ if(Date.now()-t0>=need){ b.setAttribute("data-st","ready"); b.textContent="✅ "+t("Bonus lo"); b.classList.add("ag90c"); try{ haptic("success"); }catch(e){} }
        else { b.setAttribute("data-st","hide"); b.textContent=t("Claim karo"); } },5000);
    });
    document.body.appendChild(ov); }
  try{ adSpin=function(btn,after){
    var me=S.data&&S.data.me; if(!me) return;
    if(!me.registered){ toast(t("Mini App dobara kholo")); return; }
    if(!me.verified){ toast(t("🛡 Pehle Verify karein")); return; }
    if(btn) btn.disabled=true;
    api("/api/adr/start",{}).then(function(r){
      if(btn) btn.disabled=false;
      if(!r||r.status!=="ok"||!r.nonce){ adSpinMsg(r); return; }
      var t0=Date.now();
      var nx=(r.n|0)+1, lad=(me.ad&&me.ad.ladder)||{}, bn=+lad[nx]||0;
      rewardedAd({title:t("Video dekho")+" → +"+((r.pts||5)+bn)+" pts",
        body:t("Ad chalega — use kam se kam 25 second tak dekho, phir wapas aakar “Claim karo” dabao. Dekhna aapki marzi hai.")+(bn?(" 🎉 "+nx+t("va video = bonus")+" +"+bn):""),
        btn:t("Ad chalao ▶")},function(ok){ if(ok) vClaim(r,t0,me,after); });
    }).catch(function(){ if(btn) btn.disabled=false; toast(t("Network error")); });
  }; }catch(e){}
  /* "har 2 min ek cheez" (jaise "task baaki" upar aata hai) me sponsor kaam bhi */
  try{ var _aj=aajItems; aajItems=function(d){ var o=_aj.apply(this,arguments)||[];
    try{ if(ready()&&!isOff(AG.T)&&tLeft()!==0&&!blockedToday()) o.splice(Math.min(1,o.length),0,{ic:"l_tasks",tt:t("Naya sponsor kaam — +")+TP+" pts",
      sub:t("Bas bot Start karo ya channel Join karo — bahut aasan"),bt:t("Karo"),go:function(){ try{ S.tcat="all"; go("tasks"); }catch(e){}
        setTimeout(function(){ place(); if(BOX&&BOX.isConnected) BOX.scrollIntoView({behavior:"smooth",block:"center"}); },700); }}); }catch(e){}
    return o; }; }catch(e){}
  try{ Object.assign(EN,{"Bahut aasan kaam":"Super easy task","Isme bas itna karna hai: bot aaye to use Start karo, channel aaye to Join karo — aur points mil jayenge. Ye kaam bahut aasan hai!":"Just do this: if it's a bot, tap Start; if it's a channel, Join — and you get points. Very easy!",
    "Kaam poora nahi hua — “Karo” dabao, bot ho to Start, channel ho to Join karo, phir wapas aao.":"Task not done — tap “Do it”, Start the bot or Join the channel, then come back.",
    "Aaj ke sponsor kaam band ho gaye — kal phir aana":"Sponsor tasks are off for today — come back tomorrow","Bas bot Start / channel Join karo":"Just Start a bot / Join a channel",
    "+1 Bonus aapka intezaar kar raha hai":"Your +1 bonus is waiting","Bas neeche “Claim karo” dabao":"Just tap “Claim” below","Claim karo":"Claim","Bonus lo":"Get bonus",
    "Video dekho → +1 Bonus":"Watch a video → +1 bonus","Ad chalao ▶":"Play ad ▶","Video dekho":"Watch a video","Aaj ke video ad poore":"Today's video ads are done","Agla video":"Next video in",
    "Aapke points aapka intezaar kar rahe hain":"Your points are waiting","va video bonus":"th video bonus","va video = bonus":"th video = bonus",
    "Ad chalega — use kam se kam 25 second tak dekho, phir wapas aakar “Claim karo” dabao. Dekhna aapki marzi hai.":"An ad will play — watch it for at least 25 seconds, then come back and tap “Claim”. Watching is your choice.",
    "Ad chalega — use kam se kam 25 second tak dekho, phir wapas aakar “Claim karo” dabao. Tabhi +1 Bonus milega. Dekhna aapki marzi hai.":"An ad will play — watch it for at least 25 seconds, then come back and tap “Claim”. Only then you get +1 bonus. Watching is your choice.",
    "Naya sponsor kaam — +":"New sponsor task — +","Bas bot Start karo ya channel Join karo — bahut aasan":"Just Start a bot or Join a channel — very easy"}); }catch(e){}
  AG.place=place; AG.run=RUN; AG.wheel=function(){ try{ openWheel(); }catch(e){} };
  try{ Object.assign(EN,{"Naye sponsor kaam":"New sponsor tasks","Channel join karo ya app kholo — kaam poora hote hi points":"Join a channel or open an app — points as soon as it's done","Karo":"Do it","Inaam lo":"Claim","Aaj":"Today","roz":"daily","kaam tak":"tasks max","Har kaam +":"Each task +","Channel join karo ya app kholo — har kaam +":"Join a channel or open an app — each task +","Aaj ke sponsor kaam poore — kal naye kaam aayenge":"Today's sponsor tasks are done — new ones tomorrow","Aaj ke sponsor kaam ka inaam poora — kal phir":"Today's sponsor task rewards are done — come back tomorrow","Pehle account verify karo":"Verify your account first"}); }catch(e){}
}catch(e){}})();

/* ================= v90 (Asad): withdraw kamai ki had me — "hafte ka khazana" + line + level ki hafte ki had =================
   Server /api/wdcheck aur /api/withdraw ab "pool" (khazana khali, aap line me #N) ya "weekcap" (is hafte ki had poori) bhi bolte hain. */
(function(){try{
  if(window.__ASBAPP) return;
  var last=null;
  function rs(p){ try{ return money(p); }catch(e){ return "₹"+(Math.round((+p||0))/100).toFixed(0); } }
  function poolSheet(x){ return sheet(function(sh,close){
      var pool=x.status==="pool";
      sh.appendChild(el("div",null,pool?"⏳":"📅")).style.fontSize="3rem";
      sh.appendChild(el("h3",null,pool?t("Is hafte ka khazana abhi khali hai"):t("Is hafte ki had poori ho gayi")));
      if(pool){
        sh.appendChild(el("p","mut",t("Hum utna hi baant'te hain jitna ads se kamate hain — taaki sabko hamesha paisa mile.")));
        sh.appendChild(el("p",null,t("Aap line me")+" #"+(x.pos||1)+" "+t("ho")+" · "+t("khazane me abhi")+" "+rs(x.avail_p||0)+" · "+t("aapko chahiye")+" "+rs(x.need_p||0)));
        sh.appendChild(el("p","mut small",t("Khazana bharte hi bot aapko message karega — tab 48 ghante tak aapki baari pakki. Aapke points surakshit hain 💼")));
      } else {
        sh.appendChild(el("p","mut",t("Aapke level")+" ("+(x.lvl||"")+") "+t("par hafte me")+" "+rs(x.cap_p||0)+" "+t("tak nikal sakte ho.")));
        sh.appendChild(el("p","mut small",t("Agla hafta:")+" "+(x.next_day||"")+" · "+t("Level badhao to had badhegi. Aapke points surakshit hain 💼")));
      }
      var c=B(t("Theek hai"),"gold",close); c.style.cssText+="width:100%;margin-top:8px"; sh.appendChild(c); }); }
  window.__wd90=poolSheet;
  /* v90.5: proof channel me naam dabaya → t.me/…?startapp=u_<pid> (ya website ?u=<pid>) → us user ki profile */
  (function w(n){ try{
      if(!(S&&S.data)||document.getElementById("boot")){ if(n<80) setTimeout(function(){ w(n+1); },500); return; }
      var W=window.Telegram&&Telegram.WebApp, sp=(W&&W.initDataUnsafe&&W.initDataUnsafe.start_param)||"";
      var m=/^u_([0-9a-f]{12})$/.exec(sp)||/[?&]u=([0-9a-f]{12})/.exec(location.search); if(!m) return; var pid=m[1];
      try{ var k="asb_uprof_"+pid; if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k,"1"); }catch(e){}
      api("/api/profile",{pid:pid}).then(function(p){ showProfile(pid,(p&&p.ok&&p.name)||t("Profile")); },function(){ showProfile(pid,t("Profile")); });
    }catch(e){} })(0);
  /* v90.4: admin → Users → user card: task ginti badhao / ghatao, withdraw "bina rok" (sirf maalik ke liye server par) */
  try{ var _auc=admUserCard; admUserCard=function(u){ var c=_auc.apply(this,arguments);
      try{ var amt=c.querySelector("input");
        c.appendChild(el("p","mut small","📋 Task: "+(u.task_n||0)+(u.wd_free?" · 🔓 Withdraw bina rok":"")));
        var r=el("div","sbtns");
        r.appendChild(B("📋 Task jodo / ghatao","sm",function(btn){ var n=parseInt((amt&&amt.value||"").trim(),10);
          if(!n){ toast("Upar wale dabbe me task ki ginti likho (jaise 5 ya -2)"); return; }
          btn.disabled=true; aop("user_act",{uid:u.uid,action:"tasks",amount:n}).then(function(x){ btn.disabled=false; aRes(x); }); }));
        var on=!!u.wd_free;
        var tg_=B(on?"🔒 Withdraw normal karo":"🔓 Withdraw bina rok","sm",function(btn){
          if(!on&&!confirm(u.name+" ka withdraw bina kisi rok ke (khazana, hafte ki had, dost / task / Sunday sharte nahi) — pakka?")) return;
          btn.disabled=true; aop("user_act",{uid:u.uid,action:"wdfree",on:!on}).then(function(x){ btn.disabled=false; aRes(x);
            if(x&&x.ok){ on=!on; btn.textContent=on?"🔒 Withdraw normal karo":"🔓 Withdraw bina rok"; } }); });
        r.appendChild(tg_); c.appendChild(r);
      }catch(e){}
      return c; }; }catch(e){}
  var _a=api, LAST={p:"",s:""};
  /* v90.3: user ko "Kuch gadbad hui" / "Network error" dikhe to admin ko bhi pata chale (kaunsi API, kya jawab) */
  try{ var _to=toast; toast=function(m){ try{ var x=String(m||""); if(/Kuch gadbad|Something went wrong|Network error|dobara try/i.test(x)){
        var b=JSON.stringify({m:"User ko dikha: "+x.slice(0,70)+" · API "+(LAST.p||"?")+" → "+(LAST.s||"?"),s:"toast",p:(typeof inTG!=="undefined"&&inTG)?"tma":"web",l:"0",ua:navigator.userAgent.slice(0,60)});
        if(navigator.sendBeacon) navigator.sendBeacon("/api/cerr",new Blob([b],{type:"application/json"})); } }catch(e){} return _to.apply(this,arguments); }; }catch(e){}
  api=function(path){ var p=String(path||"");
    if(p==="/api/wdcheck"&&last&&Date.now()-last.t<3000){ var v=last.v; last=null; return Promise.resolve(v); }
    var pr=_a.apply(this,arguments);
    try{ pr.then(function(d){ LAST={p:p,s:(d&&d.status)||(d&&d.ok===false?("fail "+(d.error||"")):"ok")}; },function(e){ LAST={p:p,s:"net "+String((e&&e.message)||e||"").slice(0,40)}; }); }catch(e){}
    if(p==="/api/withdraw") pr.then(function(d){ if(d&&(d.status==="pool"||d.status==="weekcap")) poolSheet(d); }).catch(function(){});
    return pr; };
  var _wf=wdFlow;
  wdFlow=function(btn){ var self=this, args=arguments; if(btn) btn.disabled=true;
    _a("/api/wdcheck").then(function(x){ if(btn) btn.disabled=false;
      if(x&&(x.status==="pool"||x.status==="weekcap")){ poolSheet(x); return; }
      last={t:Date.now(),v:x}; _wf.apply(self,args); }).catch(function(){ if(btn) btn.disabled=false; _wf.apply(self,args); }); };
  try{ Object.assign(EN,{"Is hafte ka khazana abhi khali hai":"This week's payout pool is empty for now","Is hafte ki had poori ho gayi":"You've reached this week's limit",
    "Hum utna hi baant'te hain jitna ads se kamate hain — taaki sabko hamesha paisa mile.":"We pay out only what we earn from ads — so everyone always gets paid.",
    "Aap line me":"You are","ho":"in line","khazane me abhi":"pool now","aapko chahiye":"you need",
    "Khazana bharte hi bot aapko message karega — tab 48 ghante tak aapki baari pakki. Aapke points surakshit hain 💼":"When the pool fills, the bot will message you — your turn is held for 48 hours. Your points are safe 💼",
    "Aapke level":"At your level","par hafte me":"you can withdraw up to","tak nikal sakte ho.":"per week.","Agla hafta:":"Next week:",
    "Level badhao to had badhegi. Aapke points surakshit hain 💼":"Level up to raise the limit. Your points are safe 💼"}); }catch(e){}
}catch(e){}})();
