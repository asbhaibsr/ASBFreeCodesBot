/* Copyright by - @asbhaibsr */
/* v109 · ASB Rewards "Pro" motion layer — Mini App + website. Har jagah ALAG effect (koi do jagah ek jaisa nahi).
   Apna code, koi library nahi, sab phone par chalta hai (server / MongoDB par zero bojh). Reduced-motion par shaant.
   Kya-kya:
   ▸ Header = tairti hui dashboard rail · Avatar = camera ke shutter (iris) jaisa khulta · Bell = ghanti asli jhoolti
   ▸ Neeche ka menu = sone ki gaadi (carriage) jo tab se tab phisalti hai, pahiye ghoomte hain
   ▸ Tab badle = poora page 3D stage ki tarah ghoom kar aata hai (aage wala tab daayein se, pichhla baayein se)
   ▸ Popup = darwaze ki tarah qabze (hinge) par khulta · Toast = chhapta hua ticket · Khaali jagah = band khazana
   ▸ Net gaya = signal ke daande ek-ek gir jaate · Har button = asli dabne wala (depth)
   ▸ Wallet = mechanical odometer (sone ke ank, drum ghoomte) · Streak = capsule · Drop ki ghadi = khude hue
     dhaatu ke ank jo palat-te hain · CLAIM = taala khulta + capsule ke chhalle · Top = sona/chandi/kaansa manch
   ▸ Redeem = dhaatu ki plate · Google Play = voucher · Pending = rasta (timeline) · Paid = hari muhar
   ▸ Admin = khude hue ank, approve = hari muhar, reject = laal thappa, tab ke neeche sarakta slider
   ▸ Login: Telegram = kaagaz ka jahaaz udta · Google = 4 rang ke panel jud-te · Email = lifafa khulta ·
     Password = tijori ka shutter · tick = mechanical kundi · bhasha = sarakti peetal ki plate · galti = laal patti
   ▸ Khadaan: naya zone = zameen ki parten upar sarakti · energy khatam = gauge par taala · khana = energy bharti
   ▸ Website hero me ghoomta 3D ASB coin */
(function () {
  "use strict";
  if (window.__pro109) return;
  window.__pro109 = 1;
  var D = document, W = window, RM = false;
  try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  function lite() { var h = D.documentElement; return h.classList.contains("lite") || h.classList.contains("m83-lite"); }
  function mk(t, c, x) { var e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function A(e, k, o) { if (RM || !e || !e.animate) return null; try { return e.animate(k, o); } catch (x) { return null; } }
  function en() { try { return localStorage.getItem("asb_lang") !== "hi"; } catch (e) { return true; } }
  function hap(k) { try { var H = W.Telegram && Telegram.WebApp && Telegram.WebApp.HapticFeedback; if (H) H.impactOccurred(k || "light"); } catch (e) {} }
  var SPR = "cubic-bezier(.34,1.56,.64,1)";

  var CSS =
    /* ---------------- common ---------------- */
    "@keyframes p9swing{0%,62%,100%{transform:rotate(0)}66%{transform:rotate(18deg)}72%{transform:rotate(-15deg)}78%{transform:rotate(10deg)}84%{transform:rotate(-6deg)}90%{transform:rotate(3deg)}}" +
    "@keyframes p9clap{0%,62%,100%{transform:translateX(0)}66%{transform:translateX(-3px)}72%{transform:translateX(3px)}78%{transform:translateX(-2px)}84%{transform:translateX(1px)}}" +
    "@keyframes p9ring{0%{transform:rotate(0)}15%{transform:rotate(26deg)}30%{transform:rotate(-22deg)}45%{transform:rotate(15deg)}60%{transform:rotate(-9deg)}75%{transform:rotate(4deg)}100%{transform:rotate(0)}}" +
    "@keyframes p9rail{to{background-position:200% 0}}" +
    "@keyframes p9iris{0%{transform:rotate(-120deg) scale(1);opacity:1}100%{transform:rotate(0) scale(2.4);opacity:0}}" +
    "@keyframes p9irisIn{from{clip-path:circle(0% at 50% 50%)}to{clip-path:circle(75% at 50% 50%)}}" +
    "@keyframes p9hinge{0%{transform:perspective(1100px) rotateX(-48deg) translateY(26%);opacity:0}55%{transform:perspective(1100px) rotateX(7deg) translateY(-1%);opacity:1}78%{transform:perspective(1100px) rotateX(-2.5deg)}100%{transform:none}}" +
    "@keyframes p9print{0%{clip-path:inset(0 0 100% 0);transform:translate(-50%,-6px) rotateX(-55deg)}70%{clip-path:inset(0 0 0 0);transform:translate(-50%,2px) rotateX(6deg)}100%{clip-path:inset(0 0 0 0);transform:translate(-50%,0) rotateX(0)}}" +
    "@keyframes p9wob{0%,70%,100%{transform:rotate(0) translateY(0)}74%{transform:rotate(-7deg) translateY(-6px)}80%{transform:rotate(6deg) translateY(-3px)}86%{transform:rotate(-3deg)}92%{transform:rotate(1deg)}}" +
    "@keyframes p9leak{0%,70%,100%{opacity:.25;transform:scale(.8)}78%{opacity:1;transform:scale(1.25)}}" +
    "@keyframes p9bar{0%{transform:scaleY(1)}45%{transform:scaleY(1)}60%{transform:scaleY(.15);opacity:.35}100%{transform:scaleY(.15);opacity:.35}}" +
    "@keyframes p9slash{0%,55%{stroke-dashoffset:40}75%,100%{stroke-dashoffset:0}}" +
    "header.top.r109{background:linear-gradient(180deg,rgba(18,14,48,.82),rgba(10,8,30,.72))!important;-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);box-shadow:0 14px 30px -12px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.08)!important;transition:box-shadow .3s,background .3s}" +
    "header.top .rl109{position:absolute;left:6%;right:6%;bottom:0;height:2px;border-radius:2px;pointer-events:none;opacity:0;transition:opacity .35s;background:linear-gradient(90deg,transparent,#ffd34d,#a78bfa,#38bdf8,#ffd34d,transparent);background-size:200% 100%;animation:p9rail 3.2s linear infinite}" +
    "header.top.r109 .rl109{opacity:.9}" +
    "#hdrProf{position:relative}#hdrProf .ir109{position:absolute;inset:-2px;border-radius:50%;pointer-events:none;z-index:3;background:repeating-conic-gradient(from 0deg,#1a1240 0 52deg,#ffd34d 52deg 54deg,#2a1d6a 54deg 60deg);animation:p9iris .9s cubic-bezier(.6,0,.3,1) forwards}" +
    "#hdrProf .av.ap109{animation:p9irisIn .75s .15s cubic-bezier(.3,1.2,.4,1) both}" +
    "#hdrBell.bl109 #bellIc{display:inline-block;transform-origin:50% 8%;animation:p9swing 4.2s ease-in-out infinite}" +
    "#hdrBell.bl109 #bellIc::after{content:'';position:absolute;left:50%;bottom:2px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c4,#ffb300);box-shadow:0 0 6px rgba(255,200,61,.9);animation:p9clap 4.2s ease-in-out infinite}" +
    "#hdrBell #bellIc{position:relative}#hdrBell.rg109 #bellIc{animation:p9ring .9s ease-out!important;transform-origin:50% 8%}" +
    /* ---------------- nav: sone ki gaadi ---------------- */
    "nav.tabs.nv109 button.on{background:transparent!important;box-shadow:none!important}nav.tabs.nv109 button{z-index:1}nav.tabs.nv109 button.on::after{opacity:0!important}" +
    "nav.tabs .cr109{position:absolute;left:0;top:6px;bottom:6px;width:60px;border-radius:18px;z-index:0;pointer-events:none;opacity:0;" +
      "transition:transform .62s " + SPR + ",width .62s " + SPR + ",opacity .25s;" +
      "background:linear-gradient(180deg,rgba(255,224,130,.26),rgba(255,170,40,.07) 60%,rgba(255,200,80,.16));box-shadow:inset 0 0 0 1.5px rgba(255,214,110,.62),inset 0 1px 0 rgba(255,255,255,.35),0 8px 20px -6px rgba(255,170,40,.45)}" +
    "nav.tabs .cr109 b{position:absolute;left:18%;right:18%;top:-1px;height:3px;border-radius:3px;background:linear-gradient(90deg,#fff1b0,#ffb300);box-shadow:0 0 10px #ffc83d}" +
    "nav.tabs .cr109 u,nav.tabs .cr109 s{position:absolute;bottom:-4px;width:9px;height:9px;border-radius:50%;background:repeating-conic-gradient(#ffd34d 0 45deg,#8a5200 45deg 90deg);box-shadow:0 0 0 1.5px #5a3400}" +
    "nav.tabs .cr109 u{left:22%}nav.tabs .cr109 s{right:22%}" +
    "nav.tabs .cr109.mv{animation:p9car .62s " + SPR + "}nav.tabs .cr109.mv u,nav.tabs .cr109.mv s{animation:p9whl .62s linear}" +
    "@keyframes p9car{0%{filter:brightness(1)}35%{filter:brightness(1.5)}100%{filter:brightness(1)}}@keyframes p9whl{to{transform:rotate(540deg)}}" +
    /* ---------------- popup, toast, khaali, net, button ---------------- */
    ".sheet-bg>.sheet{transform-origin:50% 100%;animation:p9hinge .62s cubic-bezier(.2,1.2,.35,1) both!important}" +
    ".toast{transform-origin:50% 0;border-radius:12px!important;padding:11px 18px 11px 52px!important;background:repeating-linear-gradient(180deg,rgba(255,255,255,.45) 0 4px,transparent 4px 8px) 41px 9px/2px calc(100% - 18px) no-repeat,linear-gradient(90deg,#3a2a8a 0,#2a1d6a 100%)!important;" +
      "-webkit-mask:radial-gradient(circle 7px at 40px 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 7px at 40px 100%,#0000 98%,#000) bottom/100% 51% no-repeat;" +
      "mask:radial-gradient(circle 7px at 40px 0,#0000 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 7px at 40px 100%,#0000 98%,#000) bottom/100% 51% no-repeat}" +
    ".toast{width:max-content;max-width:min(92vw,440px)!important}" +
    ".toast::before{content:'';position:absolute;left:0;top:0;bottom:0;width:40px;background:linear-gradient(180deg,#ffe27a,#ffb300);border-radius:12px 0 0 12px;border-right:2px dashed rgba(60,30,0,.45)}" +
    ".toast::after{content:'';position:absolute;left:10px;top:50%;width:20px;height:20px;margin-top:-10px;border-radius:50%;background:#140726 url(/brand/logo_v2.webp?v=1) center/120%;box-shadow:0 0 0 2px #8a5200}" +
    ".toast.show{animation:p9print .55s cubic-bezier(.2,1.2,.35,1) both}" +
    ".empty.e109{opacity:1!important;border-style:dashed!important}" +
    ".empty .ch109{display:block;width:96px;height:63px;margin:0 auto 10px;background:url(/brand/kd2_chest3.webp) 0 0/288px 63px no-repeat;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45));animation:p9wob 3.6s ease-in-out infinite;position:relative}" +
    ".empty .ch109::after{content:'';position:absolute;left:50%;top:44%;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:radial-gradient(circle,rgba(255,230,140,.95),rgba(255,200,61,0) 70%);animation:p9leak 3.6s ease-in-out infinite}" +
    ".netbar.net .sg109{position:relative;flex:none;display:inline-flex;align-items:flex-end;gap:3px;width:30px;height:22px;margin-right:2px}" +
    ".netbar.net .sg109 i{display:block;width:5px;border-radius:2px;background:#4ade80;transform-origin:50% 100%;animation:p9bar 2.4s ease-in infinite}" +
    ".netbar.net .sg109 i:nth-child(1){height:6px;animation-delay:.45s}.netbar.net .sg109 i:nth-child(2){height:11px;animation-delay:.3s}.netbar.net .sg109 i:nth-child(3){height:16px;animation-delay:.15s}.netbar.net .sg109 i:nth-child(4){height:21px}" +
    ".netbar.net .sg109 svg{position:absolute;inset:-2px;width:34px;height:26px}.netbar.net .sg109 path{stroke:#ef4444;stroke-width:3;stroke-linecap:round;fill:none;stroke-dasharray:40;animation:p9slash 2.4s ease-in infinite}" +
    ".netbar.net .nb-ic{display:none}" +
    ".btn:not(:disabled):active,.bigbtn:not(:disabled):active{transform:translateY(2px) scale(.985)!important;filter:brightness(.95)}" +
    /* ---------------- wallet odometer + embossed ---------------- */
    ".wa-big{position:relative}.wa-big>b.oh109{position:absolute!important;opacity:0!important;pointer-events:none}" +
    ".od109{display:inline-flex;align-items:flex-end;gap:.03em;vertical-align:baseline;line-height:1;margin-right:.12em}" +
    ".od109 .dg{position:relative;display:inline-block;height:1.04em;width:.66em;overflow:hidden;border-radius:.13em;" +
      "background:linear-gradient(180deg,#1c0e00,#4a2a02 20%,#6b420a 50%,#4a2a02 80%,#1c0e00);box-shadow:inset 0 .05em .08em rgba(0,0,0,.7),inset 0 -.05em .08em rgba(0,0,0,.7),0 .05em 0 rgba(255,220,120,.4),0 0 0 .025em rgba(255,214,110,.45)}" +
    ".od109 .dg::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0) 30%,rgba(255,255,255,.07) 48%,rgba(0,0,0,0) 70%,rgba(0,0,0,.6))}" +
    ".od109 .st{display:block;transition:transform 1.15s cubic-bezier(.2,1.12,.3,1)}" +
    ".od109 .st i{display:block;height:1.04em;line-height:1.04em;font-style:normal;text-align:center;background:linear-gradient(180deg,#fffbe0 8%,#ffd34d 46%,#d98a0a 92%);-webkit-background-clip:text;background-clip:text;color:transparent}" +
    ".od109 .sp{display:inline-block;width:.24em;text-align:center;color:#ffd34d}" +
    ".hero .big,.wal13~.hero .big{background:linear-gradient(180deg,#fffbe0 5%,#ffe27a 35%,#ffb300 70%,#c97a06);-webkit-background-clip:text;background-clip:text;color:transparent!important;" +
      "filter:drop-shadow(0 1px 0 #8a5200) drop-shadow(0 2px 0 #5a3400) drop-shadow(0 4px 6px rgba(0,0,0,.45))}" +
    /* ---------------- streak capsules ---------------- */
    ".ci14d{border-radius:999px!important;position:relative;overflow:hidden}" +
    ".ci14d::before{content:'';position:absolute;left:18%;right:18%;top:4px;height:30%;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,0));pointer-events:none}" +
    ".ci14d.ok{background:linear-gradient(180deg,#ffe680,#ffb300 55%,#d98a0a)!important;color:#3a2200!important;box-shadow:inset 0 -6px 10px rgba(120,60,0,.35),0 4px 12px rgba(255,170,40,.35)!important}" +
    ".ci14d.ok small,.ci14d.ok b,.ci14d.ok i{color:#3a2200!important}" +
    ".ci14d.now{animation:p9cap 1.6s ease-in-out infinite;box-shadow:0 0 0 2px #ffd34d,0 0 18px rgba(255,211,77,.55)!important}" +
    "@keyframes p9cap{50%{transform:translateY(-4px) scale(1.04)}}" +
    ".ci14d.now::after{content:'';position:absolute;left:50%;bottom:-10px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:rgba(255,230,140,.9);animation:p9bub 1.6s ease-in infinite}" +
    "@keyframes p9bub{0%{transform:translateY(0) scale(.6);opacity:0}30%{opacity:1}100%{transform:translateY(-62px) scale(1.1);opacity:0}}" +
    ".ci14d.lock{background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02))!important}" +
    /* ---------------- drop ghadi + CLAIM ---------------- */
    ".cd>div{position:relative;background:linear-gradient(180deg,#3b2a10,#241606 48%,#1a0f04 52%,#2e1f0a)!important;box-shadow:inset 0 1px 0 rgba(255,214,110,.35),inset 0 -2px 6px rgba(0,0,0,.6),0 6px 14px rgba(0,0,0,.45),0 0 0 1px rgba(255,214,110,.25);perspective:300px}" +
    ".cd>div::before{content:'';position:absolute;left:6px;right:6px;top:50%;height:1px;background:rgba(0,0,0,.65);box-shadow:0 1px 0 rgba(255,214,110,.15);z-index:2}" +
    ".cd b{color:#ffd34d!important;text-shadow:0 -1px 0 rgba(0,0,0,.85),0 1px 0 rgba(255,236,170,.35),0 0 12px rgba(255,200,61,.35);transform-origin:50% 50%}" +
    ".cd b.fl109{animation:p9flip .42s cubic-bezier(.3,1.4,.5,1)}@keyframes p9flip{0%{transform:rotateX(-88deg);filter:brightness(.5)}100%{transform:none}}" +
    ".cd span{color:#c8b07a!important;letter-spacing:.06em}" +
    "button.claim{overflow:visible!important}button.claim .lk109{position:absolute;left:18px;top:50%;width:26px;height:30px;margin-top:-16px;pointer-events:none}" +
    "button.claim .lk109::before{content:'';position:absolute;left:5px;top:0;width:16px;height:15px;border:4px solid #fff;border-bottom:0;border-radius:10px 10px 0 0;transform-origin:100% 100%;transition:transform .35s " + SPR + "}" +
    "button.claim .lk109::after{content:'';position:absolute;left:0;bottom:0;width:26px;height:17px;border-radius:5px;background:linear-gradient(180deg,#fff7d0,#ffcf47);box-shadow:0 2px 0 rgba(0,0,0,.25)}" +
    "button.claim.op109 .lk109::before{transform:translateY(-6px) rotate(-35deg)}button.claim.op109 .lk109{animation:p9lkout .7s .25s ease-in forwards}" +
    "@keyframes p9lkout{to{transform:translate(-14px,30px) rotate(-40deg);opacity:0}}" +
    "button.claim .rg109{position:absolute;left:31px;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;pointer-events:none;border:2.5px dashed rgba(255,244,200,.85);animation:p9rot 5s linear infinite}" +
    "button.claim .rg109+.rg109{width:60px;height:60px;margin:-30px 0 0 -30px;border:2px dotted rgba(255,214,110,.7);animation-direction:reverse;animation-duration:8s}" +
    "@keyframes p9rot{to{transform:rotate(360deg)}}" +
    "button.claim.op109 .rg109{animation:p9open .7s ease-out forwards}@keyframes p9open{to{transform:scale(1.35) rotate(90deg);opacity:0}}" +
    /* ---------------- Top: manch ---------------- */
    ".podium .pod{animation:p9pod .7s " + SPR + " both}.podium .pod:nth-child(1){animation-delay:.18s}.podium .pod:nth-child(2){animation-delay:.36s}.podium .pod:nth-child(3){animation-delay:0s}" +
    "@keyframes p9pod{from{opacity:0;transform:translateY(-40px) scale(.85)}}" +
    ".podium .pod .step{position:relative;border-radius:10px 10px 0 0!important;transform-origin:50% 100%;animation:p9rise .8s " + SPR + " both;color:transparent!important;font-size:1.6rem!important;" +
      "background:linear-gradient(180deg,#e9eef7,#b9c2d4 45%,#8a94a8)!important;box-shadow:inset 0 2px 0 rgba(255,255,255,.7),inset -6px 0 10px rgba(0,0,0,.18),0 10px 20px rgba(0,0,0,.4)}" +
    ".podium .pod:nth-child(2) .step{background:linear-gradient(180deg,#fff3b0,#ffcf47 40%,#d98a0a)!important}" +
    ".podium .pod:nth-child(3) .step{background:linear-gradient(180deg,#ffd2a8,#d98a5a 45%,#9a5a30)!important}" +
    ".podium .pod .step::before{content:'';position:absolute;left:0;right:0;top:-8px;height:8px;transform:skewX(-40deg);transform-origin:0 100%;background:rgba(255,255,255,.55);border-radius:4px 4px 0 0}" +
    ".podium .pod .step::after{position:absolute;left:0;right:0;bottom:6px;text-align:center;font:900 1.5rem/1 Poppins,system-ui;color:rgba(0,0,0,.28);text-shadow:0 1px 0 rgba(255,255,255,.55)}" +
    ".podium .pod:nth-child(1) .step::after{content:'2'}.podium .pod:nth-child(2) .step::after{content:'1'}.podium .pod:nth-child(3) .step::after{content:'3'}" +
    "@keyframes p9rise{from{transform:scaleY(0)}}" +
    ".podium .pod:nth-child(2){position:relative}.podium .pod:nth-child(2)::before{content:'';position:absolute;left:50%;top:-40px;width:150px;height:220px;margin-left:-75px;pointer-events:none;z-index:-1;" +
      "background:radial-gradient(60% 50% at 50% 0,rgba(255,230,140,.38),transparent 70%);animation:p9spot 3s ease-in-out infinite}@keyframes p9spot{50%{opacity:.55}}" +
    ".rk109{position:relative;overflow:hidden;border-left:4px solid #ffd34d!important;background:linear-gradient(90deg,rgba(255,211,77,.16),rgba(255,211,77,.02))!important}" +
    ".rk109::after{content:'';position:absolute;top:0;bottom:0;left:-40%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.16),transparent);animation:p9sw 3.4s ease-in-out infinite}@keyframes p9sw{0%,40%{transform:translateX(0)}100%{transform:translateX(360%)}}" +
    /* ---------------- redeem ---------------- */
    ".seg.pl109{gap:8px!important;background:none!important;padding:0!important}" +
    ".seg.pl109 button{position:relative;border-radius:12px!important;font-weight:800!important;color:#2b2f3a!important;text-shadow:0 1px 0 rgba(255,255,255,.7);" +
      "background:linear-gradient(180deg,#f4f6fa,#c9cfd9 50%,#aab2c0)!important;box-shadow:inset 0 1px 0 #fff,inset 0 -2px 3px rgba(0,0,0,.25),0 3px 0 #6b7280,0 6px 12px rgba(0,0,0,.35)!important;transition:transform .15s,box-shadow .15s}" +
    ".seg.pl109 button::after{content:'';position:absolute;inset:0;border-radius:inherit;background:repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 1px,rgba(0,0,0,.035) 1px 3px);pointer-events:none}" +
    ".seg.pl109 button.on{transform:translateY(3px);color:#3a2200!important;background:linear-gradient(180deg,#fff1b0,#ffcf47 50%,#e09a12)!important;box-shadow:inset 0 2px 4px rgba(0,0,0,.25),0 0 0 2px #ffd34d,0 0 18px rgba(255,200,61,.55)!important}" +
    ".code.vc109{position:relative;background:linear-gradient(135deg,#0f7a3a,#16a34a 45%,#0c5a2c)!important;color:#fff!important;border:0!important;" +
      "-webkit-mask:radial-gradient(circle 8px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 8px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 8px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 8px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;" +
      "animation:p9vc .7s " + SPR + " both}" +
    ".code.vc109 code{color:#fff!important;letter-spacing:.08em}@keyframes p9vc{from{clip-path:inset(0 50% 0 50%)}to{clip-path:inset(0 0 0 0)}}" +
    ".wd109{flex-wrap:wrap}.wd109 .tl109{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:center;margin:10px 4px 2px;font-size:.66rem;color:var(--muted)}" +
    ".tl109 .tp{position:relative;flex:none;width:12px;height:12px;border-radius:50%;background:#3a3f63;box-shadow:0 0 0 3px rgba(255,255,255,.05)}" +
    ".tl109 .tq{flex:1;height:3px;margin:0 4px;border-radius:3px;background:#3a3f63;overflow:hidden;position:relative}" +
    ".tl109 .tq i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#ffd34d,#ffb300)}" +
    ".tl109 .tp.on{background:#ffd34d;box-shadow:0 0 0 3px rgba(255,211,77,.25),0 0 10px rgba(255,211,77,.7)}.tl109 .tq.on i{transform:scaleX(1);transition:transform .9s .2s ease-out}" +
    ".tl109 .tq.run i{animation:p9run 1.6s ease-in-out infinite;transform:none}@keyframes p9run{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}" +
    ".tl109.ok .tp.on{background:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.25),0 0 10px rgba(34,197,94,.7)}.tl109.ok .tq.on i{background:linear-gradient(90deg,#22c55e,#4ade80)}" +
    ".tl109.no .tp.x{background:#ef4444;box-shadow:0 0 10px rgba(239,68,68,.7)}" +
    ".tl109 .tt{display:flex;justify-content:space-between;flex-basis:100%;margin-top:5px;gap:4px}.tl109 .tt span{flex:1;text-align:center}.tl109 .tt span:first-child{text-align:left}.tl109 .tt span:last-child{text-align:right}" +
    ".wd109 .sl109{position:relative;flex:none;width:42px;height:42px;margin-left:6px;border-radius:50%;display:grid;place-items:center;font-weight:900;color:#fff;" +
      "background:radial-gradient(circle,#22c55e 55%,#15803d 56%,#15803d 63%,#22c55e 64%);box-shadow:0 0 0 2px #86efac,0 4px 12px rgba(34,197,94,.5);animation:p9seal .7s " + SPR + " both}" +
    ".wd109 .sl109::before{content:'';position:absolute;inset:-5px;border-radius:50%;border:2px dotted rgba(134,239,172,.8);animation:p9rot 10s linear infinite}" +
    "@keyframes p9seal{0%{transform:scale(2.4) rotate(-30deg);opacity:0}60%{transform:scale(.9) rotate(6deg);opacity:1}100%{transform:none}}" +
    /* ---------------- admin ---------------- */
    "#panel .kpi b{color:#e8e2ff!important;text-shadow:0 -1px 0 rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.22)!important;letter-spacing:-.01em}" +
    "#panel table tr:nth-child(even) td{background:rgba(255,255,255,.035)}#panel table tr:hover td{background:rgba(255,214,110,.07)}" +
    ".st109{position:absolute;right:12px;top:50%;z-index:5;pointer-events:none;padding:6px 12px;border:3px solid currentColor;border-radius:10px;font:900 .9rem/1 Poppins,system-ui;letter-spacing:.12em;text-transform:uppercase;" +
      "transform:translateY(-50%) rotate(-12deg);animation:p9stamp .55s cubic-bezier(.2,1.6,.4,1) both;background:rgba(0,0,0,.25);-webkit-backdrop-filter:blur(2px)}" +
    ".st109.ok{color:#22c55e}.st109.no{color:#ef4444;transform:translateY(-50%) rotate(9deg)}" +
    "@keyframes p9stamp{0%{transform:translateY(-50%) scale(3) rotate(-30deg);opacity:0}70%{transform:translateY(-50%) scale(.92) rotate(-12deg);opacity:1}100%{transform:translateY(-50%) rotate(-12deg)}}" +
    ".pnav{position:relative}.pnav .sd109{position:absolute;bottom:2px;height:4px;left:0;width:40px;border-radius:4px;pointer-events:none;background:repeating-linear-gradient(90deg,#ffd34d 0 6px,#b07000 6px 8px);box-shadow:0 0 10px rgba(255,211,77,.7);transition:transform .5s " + SPR + ",width .5s " + SPR + "}" +
    /* ---------------- login ---------------- */
    ".pp109{position:absolute;z-index:4;pointer-events:none;font-style:normal;font-size:20px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}" +
    ".pp109t{position:absolute;z-index:3;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#fff;pointer-events:none}" +
    ".gp109{position:absolute;pointer-events:none;z-index:2;border-radius:6px}" +
    ".ev109{position:relative;display:inline-block;flex:none;width:24px;height:17px;margin-right:2px;perspective:120px}" +
    ".ev109 i{position:absolute;inset:0;border-radius:3px;background:linear-gradient(180deg,#fff,#e6e1ff);box-shadow:0 2px 0 rgba(0,0,0,.25)}" +
    ".ev109 b{position:absolute;left:3px;right:3px;top:3px;height:11px;border-radius:2px;background:#ffd34d;transition:transform .45s " + SPR + "}" +
    ".ev109 u{position:absolute;left:0;right:0;top:0;height:10px;background:linear-gradient(180deg,#d9d2ff,#c4b8ff);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;transition:transform .45s ease;z-index:2}" +
    ".ev109 s{position:absolute;inset:0;border-radius:3px;background:linear-gradient(160deg,transparent 48%,rgba(124,92,255,.35) 50%,transparent 52%),linear-gradient(200deg,transparent 48%,rgba(124,92,255,.35) 50%,transparent 52%);z-index:3}" +
    ".l3b:hover .ev109 u,.l3b.l3p .ev109 u,.ev109.op u{transform:rotateX(180deg)}.l3b:hover .ev109 b,.l3b.l3p .ev109 b,.ev109.op b{transform:translateY(-9px)}" +
    ".sh109{position:absolute;inset:3px;border-radius:12px;overflow:hidden;pointer-events:none;z-index:2;display:flex;flex-direction:column;perspective:200px}" +
    ".sh109 i{flex:1;background:linear-gradient(180deg,#5b6275,#2e3344 60%,#1f2230);border-bottom:1px solid #12141c;transform-origin:50% 0;transform:rotateX(90deg);transition:transform .32s ease}" +
    ".sh109.cl i{transform:rotateX(0)}.sh109 i:nth-child(2){transition-delay:.03s}.sh109 i:nth-child(3){transition-delay:.06s}.sh109 i:nth-child(4){transition-delay:.09s}" +
    ".au-agree .au-box{position:relative;width:38px!important;height:22px!important;border-radius:6px!important;background:linear-gradient(180deg,#3a3f63,#262a45)!important;border:1.5px solid rgba(255,255,255,.25)!important}" +
    ".au-agree .au-box::before{content:'';position:absolute;left:3px;top:50%;width:14px;height:8px;margin-top:-4px;border-radius:3px;background:linear-gradient(180deg,#c9cfd9,#8a94a8);box-shadow:0 1px 0 rgba(0,0,0,.4);transition:transform .35s " + SPR + ",background .3s}" +
    ".au-agree input:checked+.au-box{background:linear-gradient(180deg,#5a3d00,#3a2600)!important;border-color:#ffd34d!important}" +
    ".au-agree input:checked+.au-box::before{transform:translateX(15px);background:linear-gradient(180deg,#fff1b0,#ffcf47)}" +
    ".au-agree input:checked+.au-box::after{position:absolute;left:5px;top:3px;width:4px!important;height:8px!important;border-width:0 2px 2px 0!important;border-color:#ffd34d!important}" +
    ".w4agree input[type=checkbox]{-webkit-appearance:none;appearance:none;flex:none;width:38px;height:22px;border-radius:6px;cursor:pointer;margin:0 6px 0 0;vertical-align:middle;" +
      "background:linear-gradient(180deg,#c9cfd9,#8a94a8) 3px 50%/14px 8px no-repeat,linear-gradient(180deg,#3a3f63,#262a45);border:1.5px solid rgba(255,255,255,.25);transition:background-position .35s " + SPR + ",border-color .3s}" +
    ".w4agree input[type=checkbox]:checked{background:linear-gradient(180deg,#fff1b0,#ffcf47) 18px 50%/14px 8px no-repeat,linear-gradient(180deg,#5a3d00,#3a2600);border-color:#ffd34d}" +
    "#auLang.lp109{background:linear-gradient(180deg,#f3d58a,#c9a03a 50%,#8a6418)!important;color:#3a2600!important;border-color:#5a3d00!important;text-shadow:0 1px 0 rgba(255,240,190,.7),0 -1px 0 rgba(0,0,0,.25);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 2px 0 #5a3d00!important;overflow:hidden;position:relative}" +
    "#auLang.lp109::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#8a6418,#c9a03a);transform:translateX(-102%);transition:none}" +
    "#auLang.lp109.sl::after{animation:p9plate .6s ease-in-out}@keyframes p9plate{0%{transform:translateX(-102%)}45%,55%{transform:translateX(0)}100%{transform:translateX(102%)}}" +
    "#authErr.er109,.err.er109{position:relative;padding:9px 12px 9px 16px!important;border-radius:10px;color:#fff!important;font-weight:700;overflow:hidden;" +
      "background:repeating-linear-gradient(-45deg,rgba(239,68,68,.92) 0 12px,rgba(185,28,28,.92) 12px 24px);background-size:34px 34px;animation:p9err .5s " + SPR + ",p9haz 1s linear infinite}" +
    "@keyframes p9err{0%{transform:translateX(-110%)}60%{transform:translateX(4%)}75%{transform:translateX(-2%)}100%{transform:none}}@keyframes p9haz{to{background-position:34px 0}}" +
    ".pt109{position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px;border-radius:50%;pointer-events:none;z-index:6;border:3px solid #ffd34d;box-shadow:0 0 20px #ffd34d,inset 0 0 20px #a78bfa;animation:p9port .75s ease-out forwards}" +
    "@keyframes p9port{to{transform:scale(40);opacity:0}}" +
    ".au-steps{position:relative}" +
    /* ---------------- website hero coin ---------------- */
    ".w4hl .w4coin{position:relative;height:clamp(150px,34vw,210px);margin:-6px 0 4px;cursor:pointer}.w4hl .w4coin canvas,.w84dev .w4coin canvas{position:absolute;inset:0;width:100%;height:100%}" +
    ".w84dev .w4coin.w4cr{position:relative;z-index:0;height:230px;margin:-40px -30px -64px;cursor:pointer}.w84dev .w4coin.w4cr~.w84scr{z-index:1}.w84dev .w4coin.w4cr~.w84nt{z-index:2}" +
    /* ---------------- Khadaan ---------------- */
    ".khst109{position:absolute;inset:0;z-index:30;pointer-events:none;overflow:hidden}" +
    ".khst109 i{position:absolute;left:-10%;right:-10%;height:22%;border-top:2px solid rgba(255,255,255,.18);box-shadow:inset 0 10px 18px rgba(0,0,0,.35);animation:p9strata 1.3s cubic-bezier(.5,0,.2,1) forwards}" +
    "@keyframes p9strata{0%{transform:translateY(110%) skewY(-4deg)}55%{transform:translateY(-6%) skewY(2deg)}100%{transform:translateY(-130%) skewY(0)}}" +
    ".khen.lk109{animation:shk88 .45s}.khen.lk109 .bar{position:relative}.khen.lk109 .bar::after{content:'🔒';position:absolute;right:6px;top:50%;transform:translateY(-50%);font-size:12px;filter:drop-shadow(0 0 4px #000)}" +
    ".khen.rf109 .bar i,.khen.rf109 .bar>*{animation:p9fill .9s ease-out}@keyframes p9fill{0%{filter:brightness(2.2) saturate(1.6)}100%{filter:none}}" +
    "@media (prefers-reduced-motion:reduce){header.top .rl109,#hdrBell #bellIc,#hdrBell #bellIc::after,.empty .ch109,.empty .ch109::after,.netbar.net .sg109 i,.netbar.net .sg109 path,.ci14d.now,.ci14d.now::after,button.claim .rg109,.rk109::after,.podium .pod::before,.wd109 .sl109::before,.toast.show,.sheet-bg>.sheet{animation:none!important}}";

  CSS +=
    /* ---------------- Drop jeeta: ticket khulta hai (tear-off hissa neeche se unfold) ---------------- */
    ".sheet.tk109 .code,.sheet.tk109 .pts35{position:relative;transform-origin:50% 0;animation:p9unf .75s cubic-bezier(.3,1.25,.4,1) both;margin-top:16px}" +
    ".sheet.tk109 .code::before,.sheet.tk109 .pts35::before{content:'';position:absolute;left:8px;right:8px;top:-10px;border-top:2px dashed rgba(255,211,77,.55)}" +
    ".sheet.tk109 .code::after,.sheet.tk109 .pts35::after{content:'';position:absolute;left:-9px;right:-9px;top:-18px;height:16px;pointer-events:none;" +
    "  background:radial-gradient(circle at 0 50%,var(--bg,#0b0f1f) 7px,transparent 7.5px),radial-gradient(circle at 100% 50%,var(--bg,#0b0f1f) 7px,transparent 7.5px)}" +
    "@keyframes p9unf{0%{transform:perspective(700px) rotateX(-100deg);opacity:0}45%{opacity:1}75%{transform:perspective(700px) rotateX(12deg)}100%{transform:perspective(700px) rotateX(0)}}" +
    /* ---------------- Claim wall: har winner ka apna ticket ---------------- */
    "#t-drops .item.wt109{position:relative;padding-left:62px!important;border-radius:12px;overflow:hidden;" +
    "  -webkit-mask:radial-gradient(circle 6px at 52px 0,transparent 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 6px at 52px 100%,transparent 98%,#000) bottom/100% 51% no-repeat;" +
    "  mask:radial-gradient(circle 6px at 52px 0,transparent 98%,#000) top/100% 51% no-repeat,radial-gradient(circle 6px at 52px 100%,transparent 98%,#000) bottom/100% 51% no-repeat}" +
    "#t-drops .item.wt109 .rk{position:absolute;left:0;top:0;bottom:0;width:52px;display:grid;place-items:center;margin:0!important;font-weight:900;" +
    "  background:linear-gradient(180deg,rgba(124,92,255,.35),rgba(43,18,119,.55));border-right:2px dashed rgba(255,255,255,.22)}" +
    "#t-drops .item.wt109.w1 .rk{background:linear-gradient(180deg,#fff1b8,#ffd34d 45%,#c98a10);color:#3b1d00}" +
    "#t-drops .item.wt109.w2 .rk{background:linear-gradient(180deg,#f8fafc,#cbd5e1 50%,#8a94a6)}" +
    "#t-drops .item.wt109.w3 .rk{background:linear-gradient(180deg,#ffd7b0,#d9893f 50%,#8a4b14)}" +
    "#t-drops .item.wt109.nw109{animation:p9tk .5s cubic-bezier(.3,1.4,.4,1) both}" +
    "@keyframes p9tk{0%{transform:translateX(-18px) rotate(-2deg);opacity:0}100%{transform:none;opacity:1}}" +
    /* ---------------- Redeem: milne wali rakam ubhri hui (embossed) ---------------- */
    ".bill .bl.tot{border-radius:12px;padding:10px 12px!important;background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(0,0,0,.18));box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 -2px 6px rgba(0,0,0,.35)}" +
    ".bill .bl.tot b{font-size:1.3em;font-weight:900;color:#ffd84a;letter-spacing:.02em;text-shadow:0 -1px 0 #fff6c4,0 1px 0 #b9770a,0 2px 0 #8a5200,0 3px 0 #5a3000,0 6px 12px rgba(0,0,0,.55)}" +
    /* ---------------- Website hero: ghoomne wala shabd = 3D drum (purana shabd upar ghoom kar jaata, naya neeche se — dono ek saath nahi chadhte) ---------------- */
    "#mgate.w84 .w84rot .w84ln.out i{animation:p9rotO .4s cubic-bezier(.55,0,.75,.2) both!important;animation-delay:calc(var(--i)*20ms)!important;transform-origin:50% 0!important}" +
    "#mgate.w84 .w84rot .w84ln.in2 i{animation:p9rotI .62s cubic-bezier(.25,1.35,.4,1) both!important;animation-delay:calc(var(--i)*30ms + 170ms)!important;transform-origin:50% 100%!important}" +
    "@keyframes p9rotO{0%{opacity:1;transform:none}55%{opacity:0}100%{opacity:0;transform:perspective(520px) translateY(-.32em) rotateX(96deg)}}" +
    "@keyframes p9rotI{0%{opacity:0;transform:perspective(520px) translateY(.32em) rotateX(-96deg)}30%{opacity:1}100%{opacity:1;transform:none}}" +
    "html:not(.lite):not(.m83-lite) #mgate.w84 .w84rot .w84ln i{filter:drop-shadow(0 2px 0 rgba(160,70,10,.95)) drop-shadow(0 2px 0 rgba(95,30,10,.85)) drop-shadow(0 9px 12px rgba(0,0,0,.45))}" +
    "@media (prefers-reduced-motion:reduce){.sheet.tk109 .code,.sheet.tk109 .pts35,#t-drops .item.wt109.nw109{animation:none}}";
  var st = mk("style"); st.id = "pro109css"; st.textContent = CSS; (D.head || D.documentElement).appendChild(st);

  /* ================= header rail + avatar iris + bell ================= */
  function header() {
    var h = D.querySelector("header.top"); if (!h) return;
    if (!h.__p9) { h.__p9 = 1; h.appendChild(mk("i", "rl109")); }
    h.classList.toggle("r109", (W.scrollY || D.documentElement.scrollTop || 0) > 6);
    var pf = D.getElementById("hdrProf"), av = pf && pf.querySelector(".av");
    if (av && !av.__p9 && av.offsetParent) { av.__p9 = 1; if (!RM) { av.classList.add("ap109"); var ir = mk("i", "ir109"); pf.appendChild(ir); setTimeout(function () { ir.remove(); }, 1100); } }
    var bl = D.getElementById("hdrBell"), bd = D.getElementById("bellBadge");
    if (bl) {
      bl.classList.toggle("bl109", !!(bd && !bd.hidden && bd.textContent !== "0"));
      if (!bl.__p9) { bl.__p9 = 1; bl.addEventListener("pointerdown", function () { bl.classList.remove("rg109"); void bl.offsetWidth; bl.classList.add("rg109"); setTimeout(function () { bl.classList.remove("rg109"); }, 950); }, { passive: true }); }
    }
  }
  W.addEventListener("scroll", function () { var h = D.querySelector("header.top"); if (h) h.classList.toggle("r109", (W.scrollY || 0) > 6); }, { passive: true });

  /* ================= nav carriage ================= */
  function navCar() {
    var nv = D.querySelector("nav.tabs#nav"); if (!nv || !nv.getClientRects().length || getComputedStyle(nv).display === "none") return;
    var car = nv.querySelector(".cr109");
    if (!car) { car = mk("i", "cr109"); car.innerHTML = "<b></b><u></u><s></s>"; nv.insertBefore(car, nv.firstChild); nv.classList.add("nv109"); }
    var on = nv.querySelector("button.on"); if (!on) { car.style.opacity = "0"; return; }
    var r = on.getBoundingClientRect(), nr = nv.getBoundingClientRect(), x = Math.round(r.left - nr.left), w = Math.round(r.width);
    if (car.__x !== x || car.__w !== w) {
      var moved = car.__x != null && Math.abs(car.__x - x) > 4; car.__x = x; car.__w = w;
      car.style.width = w + "px"; car.style.transform = "translateX(" + x + "px)";
      if (moved && !RM) { car.classList.remove("mv"); void car.offsetWidth; car.classList.add("mv"); }
    }
    car.style.opacity = "1";
  }

  /* ================= page = 3D stage ================= */
  var ORDER = ["home", "drops", "earn", "top", "me"], lastTab = "", watched = typeof WeakSet == "function" ? new WeakSet() : null;
  function stageIn(sec) {
    var id = (sec.id || "").replace(/^t-/, ""), i = ORDER.indexOf(id), j = ORDER.indexOf(lastTab), prev = lastTab; lastTab = id;
    if (!prev || RM || lite()) return;
    var k;
    if (i >= 0 && j >= 0 && i !== j) { var dir = i > j ? 1 : -1; k = [{ transform: "perspective(1300px) translateX(" + (dir * 16) + "%) rotateY(" + (-dir * 24) + "deg) translateZ(-140px)", opacity: .15 }, { transform: "perspective(1300px) translateX(" + (-dir * 1.5) + "%) rotateY(" + (dir * 2) + "deg)", opacity: 1, offset: .72 }, { transform: "none", opacity: 1 }]; }
    else k = [{ transform: "perspective(1300px) translateZ(-220px) rotateX(9deg)", opacity: 0 }, { transform: "none", opacity: 1 }];
    sec.style.transformOrigin = "50% 0"; A(sec, k, { duration: 560, easing: "cubic-bezier(.2,1,.3,1)" });
  }
  function watchTabs() {
    $$("section.tab").forEach(function (s) {
      if (!watched || watched.has(s)) return; watched.add(s);
      if (s.classList.contains("active")) lastTab = (s.id || "").replace(/^t-/, "");
      new MutationObserver(function () { if (s.classList.contains("active") && (s.id || "").replace(/^t-/, "") !== lastTab) stageIn(s); }).observe(s, { attributes: true, attributeFilter: ["class"] });
    });
  }

  /* ================= toast ticket, empty chest, net signal ================= */
  function misc() {
    $$(".empty:not(.e109)").forEach(function (e) { e.classList.add("e109"); if (!e.querySelector(".ch109")) e.insertBefore(mk("i", "ch109"), e.firstChild); });
    $$(".netbar.net:not(.n109)").forEach(function (b) {
      b.classList.add("n109"); var s = mk("span", "sg109"); for (var i = 0; i < 4; i++) s.appendChild(mk("i"));
      s.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 34 26"><path d="M4 22 L30 4"/></svg>'); b.insertBefore(s, b.firstChild);
    });
  }

  /* ================= wallet odometer ================= */
  function odoSet(od, txt) {
    var ch = String(txt || "").split(""), sig = ch.map(function (c) { return /\d/.test(c) ? "d" : c; }).join("");
    if (od.__sig !== sig) {
      od.__sig = sig; od.textContent = "";
      ch.forEach(function (c) {
        if (/\d/.test(c)) { var w = mk("span", "dg"), s = mk("span", "st"); for (var n = 0; n < 10; n++) s.appendChild(mk("i", null, String(n))); w.appendChild(s); od.appendChild(w); }
        else od.appendChild(mk("span", "sp", c));
      });
      void od.offsetWidth;
    }
    var cols = od.querySelectorAll(".st"), k = 0, L = cols.length;
    ch.forEach(function (c) { if (/\d/.test(c)) { var s = cols[k++]; s.style.transitionDelay = (RM ? 0 : (L - k) * 55) + "ms"; s.style.transform = "translateY(" + (-Number(c) * 10) + "%)"; } });
  }
  function odometer() {
    $$(".wal13 .wa-big>b:not(.oh109)").forEach(function (b) {
      b.classList.add("oh109");
      var od = mk("span", "od109"); od.setAttribute("aria-hidden", "true");
      var cs = getComputedStyle(b); od.style.fontSize = cs.fontSize; od.style.fontWeight = cs.fontWeight; od.style.fontFamily = cs.fontFamily;
      b.parentNode.insertBefore(od, b.nextSibling);
      odoSet(od, b.textContent);
      new MutationObserver(function () { odoSet(od, b.textContent); }).observe(b, { childList: true, characterData: true, subtree: true });
    });
  }

  /* ================= drops: ghadi palat-ti + claim taala ================= */
  function drops() {
    $$(".cd b:not(.fw109)").forEach(function (b) {
      b.classList.add("fw109"); var last = b.textContent;
      new MutationObserver(function () { if (b.textContent === last) return; last = b.textContent; if (RM) return; b.classList.remove("fl109"); void b.offsetWidth; b.classList.add("fl109"); }).observe(b, { childList: true, characterData: true, subtree: true });
    });
    $$("button.claim:not(.cl109)").forEach(function (b) {
      b.classList.add("cl109"); if (b.disabled) return;
      b.appendChild(mk("i", "rg109")); b.appendChild(mk("i", "rg109")); b.appendChild(mk("i", "lk109"));
      b.addEventListener("pointerdown", function () { if (b.disabled) return; b.classList.add("op109"); hap("heavy"); }, { passive: true });
    });
  }

  /* drop jeetne wali sheet = ticket; claim wall = alag-alag winner tickets */
  function tickets() {
    $$(".sheet:not(.tk9c)").forEach(function (sh) {
      sh.classList.add("tk9c"); var h = sh.querySelector("h3"), tx = h ? h.textContent || "" : "";
      var party = /🎉/.test(tx) || !!(h && h.querySelector("img[src*='party']"));          // emoji ki jagah app apni image lagata hai
      if ((sh.querySelector(".code code") || sh.querySelector(".pts35")) && party && /#\s*\d+/.test(tx)) sh.classList.add("tk109");
    });
    var td = D.getElementById("t-drops"); if (!td) return;
    $$(".item:not(.wt9c)", td).forEach(function (it) {
      it.classList.add("wt9c"); var rk = it.querySelector(".rk"), ch = it.querySelector(".chip");
      if (!rk || !ch || !(/⚡/.test(ch.textContent || "") || ch.querySelector("img[src*='flash']"))) return;
      var r = (rk.textContent || "").trim(), n = r === "🥇" ? 1 : r === "🥈" ? 2 : r === "🥉" ? 3 : 0;
      it.classList.add("wt109"); if (n) it.classList.add("w" + n);
      if (!RM && it.getBoundingClientRect().top < innerHeight) { it.classList.add("nw109"); it.style.animationDelay = Math.min(8, $$(".item.nw109", td).length) * 40 + "ms"; }
    });
  }

  /* ================= Top: rank rail ================= */
  function top() {
    var t = D.getElementById("t-top"); if (!t || !t.offsetParent) return;
    $$(".card:not(.rkd109)", t).forEach(function (c) { c.classList.add("rkd109"); if (/📍/.test(c.textContent || "")) c.classList.add("rk109"); });
  }

  /* ================= redeem: plate, voucher, timeline, muhar ================= */
  var STEPS = { pending: 1, paid: 2, confirmed: 3, rejected: -1, disputed: -2 };
  function redeem() {
    $$(".sheet .seg:not(.pl109)").forEach(function (s) { if (/UPI/.test(s.textContent || "") && /Google|Bank|Mobile/i.test(s.textContent || "")) s.classList.add("pl109"); });
    $$(".code:not(.vc9c)").forEach(function (c) { c.classList.add("vc9c"); if (/🎁/.test(c.textContent || "")) c.classList.add("vc109"); });
    $$(".wd109:not(.tw109)").forEach(function (it) {
      it.classList.add("tw109"); var s = it.getAttribute("data-ws") || "", n = STEPS[s]; if (n == null) return;
      var E = en(), lb = E ? ["Requested", "Processing", "Paid", "Received"] : ["Request", "Process", "Bhej diya", "Mil gaya"];
      var tl = mk("div", "tl109" + (n >= 2 ? " ok" : n < 0 ? " no" : "")), row = mk("div"); row.style.cssText = "display:flex;align-items:center;flex-basis:100%";
      var reach = n < 0 ? 1 : n;
      for (var i = 0; i < 4; i++) {
        var p = mk("span", "tp" + (i <= reach ? " on" : "") + (n < 0 && i === 1 ? " x" : "")); row.appendChild(p);
        if (i < 3) { var q = mk("span", "tq" + (i < reach ? " on" : "") + (n === 1 && i === 1 ? " run" : "")); q.appendChild(mk("i")); row.appendChild(q); }
      }
      tl.appendChild(row); var tx = mk("div", "tt"); lb.forEach(function (x, i) { tx.appendChild(mk("span", null, n < 0 && i === 2 ? (E ? "Rejected" : "Reject") : x)); }); tl.appendChild(tx);
      it.appendChild(tl);
      if (n >= 2) { var sl = mk("span", "sl109", "✓"); var ch = it.querySelector(".chip"); if (ch) it.insertBefore(sl, ch.nextSibling); else it.appendChild(sl); }
    });
  }

  /* ================= admin: muhar / thappa + tab slider ================= */
  D.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("#panel button"); if (!b || RM) return;
    var t = (b.textContent || "").trim(), ok = /approve|paise bhej diye|complete|itne do|^✅\s*$/i.test(t), no = /^❌|reject/i.test(t);
    if (!ok && !no) return;
    var row = b.closest(".item,.card,tr,li") || b.parentNode; if (!row) return;
    if (getComputedStyle(row).position === "static") row.style.position = "relative";
    var s = mk("span", "st109 " + (ok ? "ok" : "no"), ok ? (en() ? "Approved" : "Approved") : (en() ? "Rejected" : "Rejected"));
    row.appendChild(s); setTimeout(function () { s.style.transition = "opacity .4s"; s.style.opacity = "0"; }, 1500); setTimeout(function () { s.remove(); }, 2000);
  }, true);
  function admin() {
    $$(".pnav").forEach(function (n) {
      if (!n.offsetParent) return; var sd = n.querySelector(".sd109"); if (!sd) { sd = mk("i", "sd109"); n.appendChild(sd); }
      var on = n.querySelector("button.on,button.active,[aria-selected=true]"); if (!on) { sd.style.opacity = "0"; return; }
      sd.style.opacity = "1"; sd.style.width = on.offsetWidth + "px"; sd.style.transform = "translateX(" + on.offsetLeft + "px)"; sd.style.top = (on.offsetTop + on.offsetHeight - 5) + "px"; sd.style.bottom = "auto";
    });
  }

  /* ================= login: jahaaz, panel, lifafa, shutter, plate, laal patti, portal ================= */
  function plane(b) {
    if (RM) return; var r = b.getBoundingClientRect(), host = b, ic = b.querySelector("svg,img");
    var p = mk("i", "pp109", "✈️"), sx = ic ? ic.getBoundingClientRect().left - r.left : 22, sy = r.height / 2 - 12;
    p.style.left = sx + "px"; p.style.top = sy + "px"; host.appendChild(p); if (ic) ic.style.opacity = "0";
    var a = A(p, [{ transform: "translate(0,0) rotate(0) scale(1)", opacity: 1 }, { transform: "translate(" + (r.width * .45) + "px,-26px) rotate(-12deg) scale(1.1)", opacity: 1, offset: .45 }, { transform: "translate(" + (r.width * 1.1) + "px,-120px) rotate(-28deg) scale(.5)", opacity: 0 }], { duration: 900, easing: "cubic-bezier(.4,0,.6,1)" });
    for (var i = 0; i < 7; i++) (function (i) { setTimeout(function () { var d = mk("i", "pp109t"), pr = p.getBoundingClientRect(); d.style.left = (pr.left - r.left + 8) + "px"; d.style.top = (pr.top - r.top + 14) + "px"; host.appendChild(d); A(d, [{ opacity: .9, transform: "scale(1)" }, { opacity: 0, transform: "scale(.2)" }], { duration: 500 }); setTimeout(function () { d.remove(); }, 520); }, 80 + i * 90); })(i);
    setTimeout(function () { p.remove(); if (ic) { ic.style.opacity = ""; A(ic, [{ transform: "translateX(-30px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 400, easing: SPR }); } }, 1500);
    void a;
  }
  function gPanels(g) {
    if (RM || g.__p9 || !g.offsetParent) return; g.__p9 = 1;
    var C = [["#4285f4", "translateX(-120%)", "0 0 50% 50%"], ["#ea4335", "translateY(-140%)", "0 50% 50% 0"], ["#fbbc05", "translateX(120%)", "50% 0 0 50%"], ["#34a853", "translateY(140%)", "50% 50% 0 0"]];
    var pos = [["0", "0", "50%", "100%"], ["0", "0", "100%", "50%"], ["50%", "0", "50%", "100%"], ["0", "50%", "100%", "50%"]];
    C.forEach(function (c, i) {
      var p = mk("i", "gp109"); p.style.cssText = "left:" + pos[i][0] + ";top:" + pos[i][1] + ";width:" + pos[i][2] + ";height:" + pos[i][3] + ";background:" + c[0] + ";opacity:.85";
      g.appendChild(p);
      var a = A(p, [{ transform: c[1], opacity: .9 }, { transform: "none", opacity: .85, offset: .55 }, { transform: "none", opacity: 0 }], { duration: 1100, delay: i * 90, easing: "cubic-bezier(.2,1,.3,1)", fill: "both" });
      setTimeout(function () { p.remove(); }, 1400 + i * 90); void a;
    });
  }
  function envelope(b) {
    if (b.__p9e) return; b.__p9e = 1;
    var ev = mk("span", "ev109"); ev.innerHTML = "<i></i><b></b><u></u><s></s>";
    var sv = b.querySelector("svg"); if (sv) { sv.replaceWith(ev); return; }
    var tn = null; for (var i = 0; i < b.childNodes.length; i++) { var n = b.childNodes[i]; if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { tn = n; break; } }
    if (tn) tn.nodeValue = tn.nodeValue.replace(/^\s*(📧|✉️|✉)\s*/, " ");
    b.insertBefore(ev, b.firstChild); b.style.display = b.style.display || "";
  }
  function shutter(inp, eye) {
    if (inp.__p9) return; inp.__p9 = 1; var wrap = inp.parentNode; if (!wrap) return;
    if (getComputedStyle(wrap).position === "static") wrap.style.position = "relative";
    var sh = mk("span", "sh109"); for (var i = 0; i < 4; i++) sh.appendChild(mk("i")); wrap.appendChild(sh);
    var last = inp.type;
    new MutationObserver(function () {
      if (inp.type === last) return; last = inp.type; if (RM) return;
      sh.classList.add("cl"); hap();
      setTimeout(function () { sh.classList.remove("cl"); }, 360);
    }).observe(inp, { attributes: true, attributeFilter: ["type"] });
    void eye;
  }
  function errStrip(el) {
    if (el.__p9) return; el.__p9 = 1; var last = "";
    function chk() { var t = (el.textContent || "").trim(); if (t === last) return; last = t; el.classList.remove("er109"); if (t && !/^⏳|^✅/.test(t) && el.style.color !== "var(--muted)") { void el.offsetWidth; el.classList.add("er109"); hap("medium"); } }
    new MutationObserver(chk).observe(el, { childList: true, characterData: true, subtree: true }); chk();
  }
  function login() {
    var tg = D.getElementById("auTg"); if (tg && !tg.__p9) { tg.__p9 = 1; tg.addEventListener("click", function () { plane(tg); }, true); }
    $$(".w4lc .btn.gold").forEach(function (b) { if (b.__p9 || !/telegram/i.test(b.textContent || "")) return; b.__p9 = 1; b.style.position = "relative"; b.style.overflow = "visible"; b.addEventListener("click", function () { plane(b); }, true); });
    $$("#auGoogle:not([hidden]),.w4g").forEach(function (g) { if (g.childElementCount) gPanels(g); });
    var em = D.getElementById("auEmailGo"); if (em) envelope(em);
    $$(".w4lc .w4em").forEach(envelope);
    var pw = D.getElementById("auPass"); if (pw) shutter(pw, D.getElementById("auEye"));
    $$(".w4lc input[type=password]").forEach(function (i) { shutter(i); });
    var ae = D.getElementById("authErr"); if (ae) errStrip(ae);
    $$(".w4lc .err,.w4lc .w4err").forEach(errStrip);
    var lg = D.getElementById("auLang"); if (lg && !lg.__p9) { lg.__p9 = 1; lg.classList.add("lp109"); lg.addEventListener("click", function () { lg.classList.remove("sl"); void lg.offsetWidth; lg.classList.add("sl"); }); }
    var sn = D.getElementById("auStepN"); if (sn && !sn.__p9) {
      sn.__p9 = 1; var last = sn.textContent;
      new MutationObserver(function () { if (sn.textContent === last) return; last = sn.textContent; if (RM) return; var host = D.querySelector("#auForm .au-steps"); if (!host) return; var p = mk("i", "pt109"); host.appendChild(p); setTimeout(function () { p.remove(); }, 800); }).observe(sn, { childList: true, characterData: true, subtree: true });
    }
  }

  /* ================= website hero: 3D coin ================= */
  function heroCoin() {            // mobile: sikka heading ke upar · desktop: sikka daayein (phone card ke upar tairta hua), heading baayein
    var hl = D.querySelector("#mgate .w4h .w4hl"); if (!hl || hl.__p9 || !W.ASBL3D) return; hl.__p9 = 1;
    var st_ = mk("div", "w4coin"); st_.setAttribute("aria-hidden", "true");
    var dev = D.querySelector("#mgate .w4h .w84dev"), wide = false; try { wide = matchMedia("(min-width:900px)").matches; } catch (e) {}
    if (wide && dev) { st_.classList.add("w4cr"); dev.insertBefore(st_, dev.firstChild); } else hl.insertBefore(st_, hl.firstChild);
    try { W.ASBL3D.mount(st_, { mini: true }); } catch (e) { st_.remove(); }
  }

  /* ================= Khadaan: zone ki parten, energy taala / bharna ================= */
  var ZC = [["#7a4a2a", "#5a3320"], ["#6b7280", "#4b5160"], ["#2a2a33", "#15151c"], ["#c0c8d6", "#8a94a8"], ["#e0a92a", "#a87410"], ["#5ad1f5", "#2a8fb8"], ["#ff6a1f", "#a8300a"]];
  function khadaan() {
    var w = D.querySelector(".khw"); if (!w) return;
    if (!w.__p9) {
      w.__p9 = 1;
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          [].forEach.call(m.addedNodes || [], function (n) {
            if (n.nodeType === 1 && n.classList && n.classList.contains("khzone") && !RM) {
              var s = mk("div", "khst109"); for (var i = 0; i < 6; i++) { var b = mk("i"), c = ZC[(i + 2) % ZC.length]; b.style.cssText = "top:" + (i * 17) + "%;background:linear-gradient(180deg," + c[0] + "," + c[1] + ");animation-delay:" + (i * .07) + "s"; s.appendChild(b); }
              w.appendChild(s); setTimeout(function () { s.remove(); }, 1900);
            }
          });
        });
      }).observe(w, { childList: true });
    }
    var en_ = w.querySelector(".khen"), bi = en_ && en_.querySelector(".bar i,.bar>b,.bar>span");
    if (en_ && bi) {
      var pc = parseFloat(bi.style.width) || 0, prev = en_.__pc;
      if (prev != null) {
        if (pc <= 0.5 && prev > 0.5) { en_.classList.remove("lk109"); void en_.offsetWidth; en_.classList.add("lk109"); hap("medium"); }
        if (pc - prev >= 12) { en_.classList.remove("rf109", "lk109"); void en_.offsetWidth; en_.classList.add("rf109"); setTimeout(function () { en_.classList.remove("rf109"); }, 1000); }
      }
      en_.__pc = pc;
    }
  }

  /* ================= chalao ================= */
  function tick() {
    try { header(); } catch (e) {}
    try { navCar(); } catch (e) {}
    try { watchTabs(); } catch (e) {}
    try { misc(); } catch (e) {}
    try { odometer(); } catch (e) {}
    try { drops(); } catch (e) {}
    try { tickets(); } catch (e) {}
    try { top(); } catch (e) {}
    try { redeem(); } catch (e) {}
    try { admin(); } catch (e) {}
    try { login(); } catch (e) {}
    try { heroCoin(); } catch (e) {}
    try { khadaan(); } catch (e) {}
  }
  tick(); setInterval(function () { if (!D.hidden) tick(); }, 450);
  try { var nv = D.querySelector("nav.tabs#nav"); if (nv) new MutationObserver(function () { try { navCar(); } catch (e) {} }).observe(nv, { attributes: true, subtree: true, attributeFilter: ["class"] }); } catch (e) {}
  W.addEventListener("resize", function () { try { navCar(); admin(); } catch (e) {} });
  W.ASBPro = { v: 109, tick: tick, odo: odoSet };
})();
