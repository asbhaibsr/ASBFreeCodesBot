/* ================= v90 (Asad) · Copyright by - @asbhaibsr — Telegram Mini App me sirf AdsGram (Monetag hata) =================
   Website par AdsGram nahi chalta, wahan Monetag (web zone) waisa hi. ASB Games app me koi ad nahi.
   - Inaam wala ad (spin, Khazana, x2…): AdsGram Reward 68305
   - Beech wala ad (apne aap, purani gap / ghante ki had ke saath): AdsGram Interstitial int-68306
   - Kamao me "Naye sponsor kaam": AdsGram Task task-68307 → points server deta hai (roz ki had)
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
  function isOff(id){ var o=offGet(); return o[id]&&Date.now()-o[id]<1800000; }
  function setOff(id){ var o=offGet(); o[id]=Date.now(); try{ sessionStorage.setItem(OFFK,JSON.stringify(o)); }catch(e){} }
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
  /* 3) Kamao me AdsGram task */
  var css=document.createElement("style");
  css.textContent=".ag90t{margin:12px 0;padding:14px;border-radius:18px;background:linear-gradient(135deg,rgba(124,92,255,.2),rgba(34,195,238,.1));border:1px solid rgba(255,255,255,.12)}"+
    ".ag90h{display:flex;align-items:center;gap:12px;margin-bottom:10px}.ag90h img{width:44px;height:44px;flex:none}.ag90h b{display:block;font-size:1.05rem}.ag90h small{display:block;opacity:.8;line-height:1.35;margin-top:2px}"+
    ".ag90k{display:block;--adsgram-task-font-size:15px;--adsgram-task-icon-size:46px;--adsgram-task-icon-title-gap:12px;--adsgram-task-icon-border-radius:12px;--adsgram-task-button-width:92px}"+
    ".ag90r{font-weight:800;color:#ffd54d}.ag90b{display:flex;align-items:center;justify-content:center;min-height:38px;padding:0 14px;border-radius:12px;font-weight:800;background:linear-gradient(135deg,#ffd54d,#ff9f1c);color:#2a1600}"+
    ".ag90c{background:linear-gradient(135deg,#19c98b,#22c3ee);color:#03241a}.ag90d{font-size:22px;text-align:center}"+
    ".ag90h>div{flex:1;min-width:0}.ag90n{font-style:normal;font-weight:800;font-size:.8rem;padding:4px 10px;border-radius:999px;background:rgba(255,213,77,.16);color:#ffd54d;white-space:nowrap}.ag90n:empty{display:none}"+
    ".ag90z{padding:12px;border-radius:12px;background:rgba(25,201,139,.12);font-weight:700;text-align:center}"+
    ".ag90hm{display:flex;align-items:center;gap:12px;width:100%;margin:12px 0;padding:12px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(135deg,rgba(124,92,255,.22),rgba(34,195,238,.12));color:inherit;text-align:left;font:inherit}"+
    ".ag90hm img{width:40px;height:40px;flex:none}.ag90hm span{flex:1;min-width:0}.ag90hm b{display:block;font-size:1rem}.ag90hm small{display:block;opacity:.8;margin-top:2px}.ag90hm i{font-style:normal;font-size:1.6rem;opacity:.7}";
  document.head.appendChild(css);
  var TP=10, TD=10;                                   /* server: AG_TASK_P / AG_TASK_DAY */
  function tLeft(){ try{ var o=JSON.parse(sessionStorage.getItem("asb_ag_tk")||"{}"); return o.d===new Date().toDateString()?o.l:null; }catch(e){ return null; } }
  function tSet(l){ try{ sessionStorage.setItem("asb_ag_tk",JSON.stringify({d:new Date().toDateString(),l:l})); }catch(e){} }
  function taskEl(box){ var old=box.querySelector("adsgram-task"); if(old) old.remove();
    var el=document.createElement("adsgram-task"); el.setAttribute("data-block-id",AG.T); el.className="ag90k";
    el.innerHTML='<span slot="reward" class="ag90r">+'+TP+' pts</span><div slot="button" class="ag90b">'+t("Karo")+'</div><div slot="claim" class="ag90b ag90c">'+t("Inaam lo")+'</div><div slot="done" class="ag90d">✅</div>';
    el.addEventListener("reward",function(){ stat("tk_done");
      api("/api/adsgram/task",{}).then(function(d){ d=d||{};
        if(d.status==="ok"){ toast("✅ +"+d.p+" points"); try{ haptic("success"); }catch(e){} try{ S.lastLoad=0; }catch(e){} tSet(d.left); cnt(box);
          if(d.left>0) setTimeout(function(){ taskEl(box); },2500);          /* agla kaam apne aap */
          else setTimeout(function(){ doneAll(box); },2500); }
        else if(d.status==="cap"){ tSet(0); doneAll(box); }
        else if(d.status==="unverified") toast("⚠️ "+t("Pehle account verify karo"));
      }).catch(function(){}); });
    ["onBannerNotFound","onError","onTooLongSession"].forEach(function(ev){ el.addEventListener(ev,function(){ box.style.display="none"; if(ev!=="onTooLongSession") setOff(AG.T); if(ev==="onBannerNotFound") stat("tk_none"); }); });
    box.appendChild(el); }
  function cnt(box){ var c=box.querySelector(".ag90n"), l=tLeft(); if(c) c.textContent=l==null?"":(t("Aaj")+": "+(TD-l)+"/"+TD); }
  function doneAll(box){ var el=box.querySelector("adsgram-task"); if(el) el.remove(); var d=box.querySelector(".ag90z"); if(!d){ d=document.createElement("div"); d.className="ag90z"; box.appendChild(d); }
    d.textContent="✅ "+t("Aaj ke sponsor kaam poore — kal naye kaam aayenge"); cnt(box); }
  function taskCard(){ var host=document.getElementById("t-earn"); if(!host||host.querySelector(".ag90t")) return;
    var box=document.createElement("div"); box.className="ag90t"; box.setAttribute("data-noemo","");
    box.innerHTML='<div class="ag90h"><img src="/icons/l_tasks.webp?v=6" alt=""><div><b></b><small></small></div><em class="ag90n"></em></div>';
    box.querySelector("b").textContent=t("Naye sponsor kaam");
    box.querySelector("small").textContent=t("Channel join karo ya app kholo — har kaam +")+TP+" pts, "+t("roz")+" "+TD+" "+t("kaam tak");
    if(tLeft()===0) doneAll(box); else taskEl(box); cnt(box);
    var top=host.querySelector(".e84top"); if(top&&top.parentNode===host&&top.nextSibling) host.insertBefore(box,top.nextSibling); else host.insertBefore(box,host.firstChild);
  }
  /* Home par chhoti patti → Kamao ka sponsor kaam (zyada log dekhein = zyada kaam = zyada kamai) */
  function homeTip(){ var h=document.getElementById("t-home"); if(!h||h.querySelector(".ag90hm")||isOff(AG.T)||tLeft()===0) return;
    var a=document.createElement("button"); a.type="button"; a.className="ag90hm"; a.setAttribute("data-noemo","");
    a.innerHTML='<img src="/icons/l_tasks.webp?v=6" alt=""><span><b></b><small></small></span><i>›</i>';
    a.querySelector("b").textContent=t("Naye sponsor kaam"); a.querySelector("small").textContent=t("Har kaam +")+TP+" pts · "+t("roz")+" "+TD+" "+t("kaam tak");
    a.addEventListener("click",function(){ try{ go("earn"); }catch(e){} setTimeout(function(){ var c=document.querySelector("#t-earn .ag90t"); if(c) c.scrollIntoView({behavior:"smooth",block:"center"}); },700); });
    var k=h.querySelector(".kz,.khz,.aaj,.e84top"); if(k&&k.parentNode===h&&k.nextSibling) h.insertBefore(a,k.nextSibling); else if(h.children[2]) h.insertBefore(a,h.children[2]); else h.appendChild(a); }
  setInterval(function(){ try{ var h=document.getElementById("t-earn"); if(h&&h.offsetParent&&!h.querySelector(".ag90t")&&!isOff(AG.T)) load(6000).then(function(ok){ if(ok) taskCard(); });
      var hm=document.getElementById("t-home"); if(hm&&hm.offsetParent&&!hm.querySelector(".ag90hm")&&!isOff(AG.T)) load(6000).then(function(ok){ if(ok) homeTip(); }); }catch(e){} },1500);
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
