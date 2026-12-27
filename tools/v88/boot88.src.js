/* Copyright by - @asbhaibsr · ASB Rewards v88 — Mini App loading: 3D sikka + ghoomte cards + warp tare + asli % ,
   loading ke andar hi data + tasveerein, phir 2 button: Telegram se chalo / Google se login (website).
   Sirf Telegram Mini App me (website aur ASB Games ka loader alag). Bina library — CSS 3D + canvas. */
(function(){try{
var D=document,W=window,b=D.getElementById("boot");if(!b)return;
if(/^\/tn\/games/.test(location.pathname)||/ASBGamesApp\//.test(navigator.userAgent)||W.ASBNative)return;
var TW=W.Telegram&&Telegram.WebApp,TG=!!(TW&&TW.initData)||/tgWebApp/.test(location.hash+location.search);if(!TG)return;
var RM=false;try{RM=matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){}
var LITE=(navigator.deviceMemory||4)<=2||(navigator.hardwareConcurrency||8)<=3;
var EN=true;try{EN=(localStorage.getItem("asb_lang")||"en")==="en";}catch(e){}
function L(h,e){return EN?e:h;}
var U=(TW&&TW.initDataUnsafe&&TW.initDataUnsafe.user)||{};
var css=
"#boot.x88on,#boot.x88on.v57,#boot.x88on.v57.bgs,#boot.x88on.b83{background:#070818!important;background-image:none!important;overflow:hidden}#boot.x88on>*:not(.x88){display:none!important}"+
".x88{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;font-family:Poppins,system-ui,sans-serif;"+
"background:radial-gradient(70% 45% at 50% 40%,#2a1670 0%,#120c3d 45%,#070818 100%);padding:calc(env(safe-area-inset-top) + 10px) 18px calc(env(safe-area-inset-bottom) + 18px);transition:clip-path .7s cubic-bezier(.7,0,.25,1),opacity .5s}"+
".x88c{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}"+
".x88st{position:relative;width:min(78vw,300px);height:min(78vw,300px);perspective:900px;display:grid;place-items:center;transition:transform .8s cubic-bezier(.2,.9,.2,1),margin .8s cubic-bezier(.2,.9,.2,1)}"+
/* ghoomta ring of cards */
".x88or{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(-16deg);animation:x88or 14s linear infinite}"+
"@keyframes x88or{to{transform:rotateX(-16deg) rotateY(-360deg)}}"+
".x88or span{position:absolute;left:50%;top:50%;width:86px;height:58px;margin:-29px 0 0 -43px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;"+
"background:linear-gradient(160deg,rgba(124,92,255,.62),rgba(58,24,140,.55));border:1px solid rgba(255,214,100,.55);box-shadow:0 10px 30px rgba(0,0,0,.4),0 0 18px rgba(124,92,255,.45),inset 0 1px 0 rgba(255,255,255,.35);"+
"-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transform:rotateY(calc(var(--i)*60deg)) translateZ(calc(min(78vw,300px)*.47));backface-visibility:hidden;font-size:20px}"+
"#boot.x88on .x88 .x88or img{width:28px!important;height:28px!important;animation:none!important;filter:drop-shadow(0 3px 6px rgba(0,0,0,.4))!important;position:static!important}"+
".x88or span b{font:800 10px/1.1 Poppins,system-ui;letter-spacing:.02em;color:#ffe8a3;text-align:center;white-space:nowrap}"+
/* 3D sikka */
".x88co{position:relative;width:46%;height:46%;transform-style:preserve-3d;animation:x88co 3.4s cubic-bezier(.45,0,.55,1) infinite}"+
"@keyframes x88co{0%{transform:rotateY(0) rotateX(8deg)}50%{transform:rotateY(180deg) rotateX(-8deg)}100%{transform:rotateY(360deg) rotateX(8deg)}}"+
".x88co i{position:absolute;inset:0;border-radius:50%;background:linear-gradient(90deg,#8a5a00,#ffcf3a 50%,#8a5a00)}"+
".x88co .f,.x88co .k{background:radial-gradient(circle at 35% 30%,#fff6c8 0%,#ffd23f 28%,#f0a000 62%,#a86a00 100%);box-shadow:inset 0 0 0 5px rgba(255,240,180,.55),inset 0 0 22px rgba(120,60,0,.6),0 0 50px rgba(255,200,61,.45);display:grid;place-items:center}"+
".x88co .f{transform:translateZ(7px)}.x88co .k{transform:rotateY(180deg) translateZ(7px)}.x88co .f,.x88co .k{-webkit-backface-visibility:hidden;backface-visibility:hidden}"+
"#boot.x88on .x88 .x88co .f img{position:static!important;width:72%!important;height:72%!important;max-width:none!important;margin:0!important;border-radius:50%!important;object-fit:cover!important;filter:none!important;animation:none!important;transform:none!important;box-shadow:0 0 0 3px rgba(120,60,0,.35)!important}"+
".x88co .k b{font:900 54px/1 Poppins,system-ui;color:#7a4300;text-shadow:0 2px 0 #ffe9a0}"+
".x88co .sh{position:absolute;inset:0;border-radius:50%;transform:translateZ(7.5px);background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.75) 48%,transparent 60%) -120% 0/250% 100% no-repeat;animation:x88sh 2.4s ease-in-out infinite}"+
"@keyframes x88sh{60%,100%{background-position:120% 0}}"+
".x88rg{position:absolute;width:64%;height:64%;transform:rotate(-90deg);overflow:visible}.x88rg circle{fill:none;stroke-width:2.6}.x88rg .t{stroke:rgba(255,255,255,.1)}"+
".x88rg .p{stroke:url(#x88g);stroke-linecap:round;filter:drop-shadow(0 0 5px rgba(255,200,61,.9))}"+
".x88gl{position:absolute;width:70%;height:70%;border-radius:50%;background:radial-gradient(circle,rgba(255,200,61,.35),transparent 65%);filter:blur(8px);animation:x88gl 2.2s ease-in-out infinite alternate}"+
"@keyframes x88gl{to{transform:scale(1.25);opacity:.6}}"+
/* naam: har akshar alag gehrai se */
".x88t{position:relative;font:900 clamp(26px,8vw,38px)/1 Poppins,system-ui;letter-spacing:.01em;perspective:500px;white-space:nowrap;margin-top:4px}"+
".x88t i{display:inline-block;font-style:normal;background:linear-gradient(180deg,#fff,#ffe27a 55%,#ffb400);-webkit-background-clip:text;background-clip:text;color:transparent;"+
"filter:drop-shadow(0 3px 0 rgba(91,33,182,.9));animation:x88t .9s cubic-bezier(.2,1.3,.35,1) both}"+
"@keyframes x88t{0%{opacity:0;transform:translate3d(var(--x),var(--y),-260px) rotateX(70deg) rotateZ(var(--r))}100%{opacity:1;transform:none}}"+
/* badalti line: purani bayein udti hai, nayi daayein se aati hai */
".x88ln{position:relative;height:22px;width:100%;max-width:330px;overflow:hidden}"+
".x88ln span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:6px;font:700 14px/1 Poppins,system-ui;color:#e9e3ff;white-space:nowrap}"+
".x88ln span.in{animation:x88in .55s cubic-bezier(.2,.9,.2,1) both}.x88ln span.out{animation:x88out .45s cubic-bezier(.7,0,.8,.3) both}"+
"@keyframes x88in{from{opacity:0;transform:translateX(46px) scale(.96);filter:blur(6px)}}@keyframes x88out{to{opacity:0;transform:translateX(-46px) scale(.96);filter:blur(6px)}}"+
".x88pc{font:800 13px/1 Poppins,system-ui;color:#ffd23f;font-variant-numeric:tabular-nums;letter-spacing:.06em;display:flex;align-items:center;gap:8px}"+
".x88pc u{display:block;width:min(52vw,200px);height:5px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;text-decoration:none}"+
".x88pc u i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#ff9d00,#ffd23f,#fff3b0);box-shadow:0 0 10px rgba(255,200,61,.8)}"+
".x88ft{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 12px);left:12px;right:12px;text-align:center;font:600 11px/1.3 Poppins,system-ui;color:rgba(255,255,255,.55);white-space:normal}"+
/* button wala hissa */
".x88go{display:none;flex-direction:column;gap:12px;width:100%;max-width:360px;margin-top:6px}"+
".x88.ch .x88go{display:flex}.x88.ch .x88st{transform:scale(.62);margin:-46px 0 -50px}.x88.ch .x88or{animation-duration:26s;opacity:.55}.x88.ch .x88pc{display:none}"+
".x88b{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:10px 16px;border-radius:20px;border:0;text-align:left;cursor:pointer;"+
"font:800 16px/1.15 Poppins,system-ui;color:#fff;-webkit-tap-highlight-color:transparent;transform-origin:50% 50%;animation:x88b .7s cubic-bezier(.2,1.3,.4,1) both;transition:transform .12s}"+
".x88b:active{transform:scale(.96)}.x88b small{display:block;font:600 11.5px/1.2 Poppins,system-ui;opacity:.82;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
".x88b span{flex:1;min-width:0}.x88b em{flex:none;width:40px;height:40px;border-radius:13px;display:grid;place-items:center;font-style:normal;font-size:22px;background:rgba(255,255,255,.18)}"+
".x88b.tg{background:linear-gradient(135deg,#2aabee,#1b7fd6 55%,#5b3df5);box-shadow:0 12px 30px rgba(42,171,238,.35),inset 0 1px 0 rgba(255,255,255,.35)}"+
".x88b.gg{background:linear-gradient(135deg,rgba(255,255,255,.12),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.22);animation-delay:.12s}"+
".x88b.gg em{background:#fff;color:#4285f4;font:900 22px/1 Arial,sans-serif}"+
".x88b::after{content:\"\";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent);transform:skewX(-18deg);animation:x88sw 2.6s 1s ease-in-out infinite}"+
"@keyframes x88sw{60%,100%{transform:translateX(480%) skewX(-18deg)}}@keyframes x88b{from{opacity:0;transform:translateY(40px) rotateX(40deg) scale(.9)}}"+
".x88b .au{position:absolute;left:0;bottom:0;height:3px;width:0;background:rgba(255,255,255,.85);border-radius:3px}"+
".x88.ch .x88b.tg .au{animation:x88au var(--au,7s) linear forwards}.x88.noauto .x88b.tg .au{animation:none;width:0}@keyframes x88au{to{width:100%}}"+
".x88hint{font:600 11.5px Poppins,system-ui;color:rgba(255,255,255,.6);text-align:center;animation:x88b .7s .25s both}"+
".x88slow{display:none;flex-direction:column;align-items:center;gap:10px;font:700 13px Poppins,system-ui}.x88.slow .x88slow{display:flex}"+
".x88slow button{min-height:44px;padding:0 20px;border-radius:14px;border:0;font:800 14px Poppins,system-ui;background:linear-gradient(180deg,#ffd23f,#f5a300);color:#2a1400}"+
".x88slow button+button{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.35)}"+
"#boot.x88on.hide,#boot.x88on.v57.bgs.hide,#boot.x88on.b83.hide{opacity:1!important;clip-path:none!important;transition:none!important;pointer-events:none;background:transparent!important}#boot.x88on.hide .x88{clip-path:circle(0% at var(--ex,50%) var(--ey,50%))}"+
".x88{clip-path:circle(150% at var(--ex,50%) var(--ey,50%))}"+
"@media (prefers-reduced-motion:reduce){.x88or,.x88co,.x88co .sh,.x88gl,.x88t i,.x88b,.x88b::after{animation:none!important}}";
var st=D.createElement("style");st.textContent=css;D.head.appendChild(st);
b.classList.add("x88on");
var x=D.createElement("div");x.className="x88";x.setAttribute("data-noemo","1");
var cards=[["l_gift",L("Daily Bonus","Daily Bonus")],["l_flash",L("8 PM Drop","8 PM Drop")],["l_spin",L("Bonus Wheel","Bonus Wheel")],["d_upi",L("UPI Redeem","UPI Redeem")],["e_trophy",L("Giveaway","Giveaway")],["e_game",L("Games","Games")]];
var or='<div class="x88or">'+cards.map(function(c,i){return '<span style="--i:'+i+'"><img src="/icons/'+c[0]+'.webp?v=6" alt="" style="width:26px;height:26px"><b>'+c[1]+'</b></span>';}).join("")+'</div>';
x.innerHTML='<canvas class="x88c"></canvas><div class="x88st"><div class="x88gl"></div>'+or+
'<svg class="x88rg" viewBox="0 0 100 100"><defs><linearGradient id="x88g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff7a00"/></linearGradient></defs><circle class="t" cx="50" cy="50" r="47"/><circle class="p" cx="50" cy="50" r="47"/></svg>'+
'<div class="x88co"><i style="transform:translateZ(-6px)"></i><i style="transform:translateZ(-3px)"></i><i></i><i style="transform:translateZ(3px)"></i><i style="transform:translateZ(6px)"></i><i class="k"><b>₹</b></i><i class="f"><img src="/icon-192.png" alt=""></i><i class="sh"></i></div></div>'+
'<div class="x88t"></div><div class="x88ln"></div><div class="x88pc"><u><i></i></u><b>0%</b></div>'+
'<div class="x88slow"><span>📶 '+L("Net dheema hai — thoda ruko","Slow network — hang on")+'</span><div style="display:flex;gap:10px"><button type="button" data-a="r">🔄 '+L("Dobara","Retry")+'</button><button type="button" data-a="s">'+L("Aage badho","Continue")+'</button></div></div>'+
'<div class="x88go"></div><div class="x88ft">🔒 100% FREE · '+L("OTP / PIN kabhi nahi","never OTP / PIN")+' · Powered by ASB</div>';
b.appendChild(x);
var ring=x.querySelector(".x88rg .p"),RL=2*Math.PI*47;ring.style.strokeDasharray=RL;ring.style.strokeDashoffset=RL;
var bar=x.querySelector(".x88pc i"),pcT=x.querySelector(".x88pc b");
/* naam — har akshar alag disha + gehrai se */
var tt=x.querySelector(".x88t"),name="ASB Rewards";name.split("").forEach(function(ch,i){var e=D.createElement("i");e.textContent=ch===" "?"\u00a0":ch;
e.style.setProperty("--x",((Math.random()*160-80)|0)+"px");e.style.setProperty("--y",((Math.random()*120-90)|0)+"px");e.style.setProperty("--r",((Math.random()*60-30)|0)+"deg");e.style.animationDelay=(.15+i*.055)+"s";tt.appendChild(e);});
/* line slideshow */
var lines=[["⚡",L("Roz raat 8 baje FREE drop","FREE drop every night at 8")],["🎁",L("Daily Bonus + Bonus Wheel","Daily bonus + bonus wheel")],["💸",L("Points → UPI / Google Play","Points → UPI / Google Play")],["🏆",L("Giveaway — winner ko points","Giveaways — points for winners")],["🎮",L("Games khelo, badge jeeto","Play games, win badges")],["✅",L("Har payment ka proof channel par","Every payment proof on our channel")]];
var ln=x.querySelector(".x88ln"),li=0,curS=null;
function nextLine(){var s=D.createElement("span");s.className="in";s.innerHTML="<em style='font-style:normal'>"+lines[li][0]+"</em>"+lines[li][1].replace(/</g,"&lt;");
if(curS){var o=curS;o.className="out";setTimeout(function(){if(o.parentNode)o.parentNode.removeChild(o);},460);}ln.appendChild(s);curS=s;li=(li+1)%lines.length;}
nextLine();var lnT=setInterval(function(){if(!b.isConnected){clearInterval(lnT);return;}nextLine();},1500);
/* warp tare — 3D gehrai, exit par tez */
var cv=x.querySelector(".x88c"),cx=cv.getContext&&cv.getContext("2d"),SP={v:RM?0:0.9},stars=[],run=true;
function fit(){var r=W.devicePixelRatio>1.5?1.5:1;cv.width=innerWidth*r;cv.height=innerHeight*r;cv.__r=r;}
if(cx&&!RM){fit();W.addEventListener("resize",fit);var NS=LITE?70:170;for(var n=0;n<NS;n++)stars.push({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random(),p:0});
(function fr(){if(!run||!b.isConnected)return;var w=cv.width,h=cv.height,r=cv.__r;cx.globalCompositeOperation="destination-out";cx.fillStyle="rgba(0,0,0,.34)";cx.fillRect(0,0,w,h);cx.globalCompositeOperation="source-over";
var mx=w/2,my=h*.42;for(var i=0;i<stars.length;i++){var s=stars[i],pz=s.z;s.z-=.0045*SP.v;if(s.z<=.02){s.x=Math.random()*2-1;s.y=Math.random()*2-1;s.z=1;pz=1;}
var k=.6/s.z,kp=.6/pz,X=mx+s.x*k*w*.5,Y=my+s.y*k*h*.5,PX=mx+s.x*kp*w*.5,PY=my+s.y*kp*h*.5;if(X<0||X>w||Y<0||Y>h)continue;
var a=Math.min(1,(1-s.z)*1.4);cx.strokeStyle=i%7===0?"rgba(255,210,90,"+a+")":"rgba(200,190,255,"+a+")";cx.lineWidth=(1-s.z)*2.4*r+.3;cx.beginPath();cx.moveTo(PX,PY);cx.lineTo(X,Y);cx.stroke();}
requestAnimationFrame(fr);})();}
/* asli progress */
var P={v:0,tg:6,data:false,t0:Date.now(),done:false};
function setP(v){P.v=v;ring.style.strokeDashoffset=RL*(1-v/100);bar.style.width=v+"%";pcT.textContent=Math.round(v)+"%";}
(function pt(){if(!b.isConnected)return;if(!P.data)P.tg=Math.min(64,6+(Date.now()-P.t0)/55);var nv=P.v+(P.tg-P.v)*.14;if(Math.abs(P.tg-nv)<.2)nv=P.tg;setP(nv);
if(P.data&&P.v>=99.5&&!P.done){P.done=true;phase2();}requestAnimationFrame(pt);})();
var slowT=setTimeout(function(){if(!P.data)x.classList.add("slow");},9000);
x.querySelector(".x88slow").addEventListener("click",function(e){var a=e.target&&e.target.getAttribute&&e.target.getAttribute("data-a");if(a==="r")location.reload();else if(a==="s")exit(null,true);});
var info={};
function preload(){ /* loading ke andar hi jo tasveerein dikhengi wo bhi aa jayein */
var list=[],seen={};function add(u){if(!u||seen[u]||!/^(\/|https?:\/\/(asbrewards\.online|127\.0\.0\.1))/.test(u))return;seen[u]=1;list.push(u);}
try{[].forEach.call(D.querySelectorAll("#app img,#nav img,header img"),function(im){if(!im.complete)add(im.currentSrc||im.src);});}catch(e){}
["/brand/logo.webp?v=21"].forEach(add);
var tot=list.length,got=0;if(!tot){P.tg=100;return;}
function one(){got++;P.tg=72+28*got/tot;}
list.slice(0,40).forEach(function(u){var im=new Image();im.onload=im.onerror=one;im.decoding="async";im.src=u;});
setTimeout(function(){P.tg=100;},2600);}
function phase2(){
clearTimeout(slowT);x.classList.remove("slow");
var minT=1900-(Date.now()-P.t0);if(minT>0){setTimeout(phase2,minT);return;}
var skip=info.deep;try{if(sessionStorage.getItem("asb_x88"))skip=true;}catch(e){}
if(skip){exit(null);return;}
var go=x.querySelector(".x88go"),nm=(info.name||U.first_name||"").slice(0,22),id=info.id||U.id||"";
go.innerHTML='<button type="button" class="x88b tg"><em>✈️</em><span>'+L("Telegram se chalo","Continue with Telegram")+'<small>'+(nm?nm.replace(/</g,"&lt;")+" · ":"")+(id?"ID "+id:L("Isi Telegram account se","With this Telegram account"))+'</small></span><i class="au"></i></button>'+
'<button type="button" class="x88b gg"><em>G</em><span>'+L("Google se login","Log in with Google")+'<small>'+L("asbrewards.online website par khulega","Opens the asbrewards.online website")+'</small></span></button>'+
'<div class="x88hint">'+L("Dono me wahi account, wahi points","Same account and points in both")+'</div>';
x.classList.add("ch");
var tgb=go.querySelector(".tg"),ggb=go.querySelector(".gg"),AUTO=7000;x.style.setProperty("--au",AUTO+"ms");
var auT=setTimeout(function(){exit(tgb);},AUTO);
x.addEventListener("pointerdown",function(e){if(!e.target.closest||!e.target.closest(".x88b")){clearTimeout(auT);x.classList.add("noauto");}},{once:true});
tgb.addEventListener("click",function(){clearTimeout(auT);exit(tgb);});
ggb.addEventListener("click",function(){clearTimeout(auT);var u=(location.origin.indexOf("127.0.0.1")>=0?location.origin:"https://asbrewards.online")+"/?login=google&from=tg";
try{if(TW&&TW.openLink)TW.openLink(u);else W.open(u,"_blank");}catch(e){W.open(u,"_blank");}exit(ggb);});
}
function exit(btn,force){
if(x.__out)return;x.__out=1;clearInterval(lnT);try{sessionStorage.setItem("asb_x88","1");}catch(e){}
try{if(TW&&TW.HapticFeedback)TW.HapticFeedback.impactOccurred("medium");}catch(e){}
SP.v=6; /* hyperspace */
var tx="50%",ty="42%";try{var av=D.getElementById("hdrAv")||D.getElementById("hdrProf");if(av){var r=av.getBoundingClientRect();if(r.width){tx=(r.left+r.width/2)+"px";ty=(r.top+r.height/2)+"px";}}}catch(e){}
if(btn){try{var br=btn.getBoundingClientRect(),dx=parseFloat(tx)-(br.left+br.width/2),dy=parseFloat(ty)-(br.top+br.height/2);
if(btn.animate&&!RM)btn.animate([{transform:"none",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale(.16)",opacity:.2}],{duration:560,easing:"cubic-bezier(.6,0,.3,1)",fill:"forwards"});}catch(e){}}
var co=x.querySelector(".x88st");if(co&&co.animate&&!RM)co.animate([{transform:getComputedStyle(co).transform,opacity:1},{transform:"scale(2.6)",opacity:0}],{duration:620,easing:"cubic-bezier(.6,0,.3,1)",fill:"forwards"});
x.style.setProperty("--ex",tx);x.style.setProperty("--ey",ty);
setTimeout(function(){b.classList.add("hide");b.__ent=2;setTimeout(function(){run=false;if(b.parentNode)b.parentNode.removeChild(b);},760);},force?0:300);
W.__x88.active=false;}
W.__x88={active:true,
ready:function(o){if(!W.__x88.active)return;info=o||{};P.data=true;P.tg=72;clearTimeout(slowT);x.classList.remove("slow");setTimeout(preload,60);},
kill:function(){if(!W.__x88.active)return;exit(null,true);}};
}catch(e){try{var bb=document.getElementById("boot");if(bb)bb.classList.remove("x88on");}catch(x){}}})();
