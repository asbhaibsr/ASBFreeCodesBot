/* Copyright by - @asbhaibsr */
/* v107 FX — ASB Rewards ke apne animations (Mini App + website):
   rain()  : din me ek baar — logo se sikkon ki baarish, sone ki lahar "ASB Rewards" ke akshar baha le jaati hai,
             sandook (naav) unhe bacha leta hai aur khul jaata hai
   coins() : points badhe to sikke udkar wallet ke number me girte hain
   tear()  : check-in — aaj ka din calendar ke panne ki tarah phatkar girta hai, aag badhti hai
   drop()  : 8 PM drop LIVE — "DROP" upar se girta hai aur code ke tukdon me phatta hai
   plane() : redeem / withdraw — "₹" kaagaz ka hawai jahaaz banke ud jaata hai
   dot()   : website — shabd ki aakhri bindi (.) sikka banke phone ke points me girti hai
   Sab sirf transform / opacity / canvas. Tap karo to turant band. "Kam motion" setting par kuch nahi chalta. */
(function(){
  "use strict";
  if(window.FX107) return;
  var W=window, D=document;
  var RM=false; try{ RM=W.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  var LOW=(navigator.deviceMemory||4)<=2||(navigator.hardwareConcurrency||8)<=3;
  var COIN="/brand/kd2_coin8.webp", CHEST="/brand/kd2_chest3.webp", LOGO="/brand/logo_v2.webp?v=1";
  function pre(u){ var i=new Image(); i.decoding="async"; i.src=u; return i; }
  var IC=pre(COIN), ICH=pre(CHEST);
  var FX={en:false, busy:0};
  var lastTap={el:null,t:0};
  D.addEventListener("pointerdown",function(e){ var b=e.target&&e.target.closest&&e.target.closest("button,.btn,[role=button],a"); if(b){ lastTap.el=b; lastTap.t=Date.now(); try{ lastTap.r=b.getBoundingClientRect(); }catch(_){ lastTap.r=null; } } },true);
  function tapRect(){ if(!lastTap.el||Date.now()-lastTap.t>8000) return null; return rect(lastTap.el)||lastTap.r||null; }

  var css=
  ".fx7{position:fixed;inset:0;z-index:2147483000;pointer-events:none;overflow:hidden;contain:strict}"+
  ".fx7 *{box-sizing:border-box}"+
  ".fx7c{position:absolute;left:0;top:0;width:var(--s,28px);height:var(--s,28px);margin:calc(var(--s,28px)/-2) 0 0 calc(var(--s,28px)/-2);background:url("+COIN+") 0 0/calc(var(--s,28px)*8) var(--s,28px) no-repeat;animation:fx7sp .56s steps(8) infinite;will-change:transform,opacity;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}"+
  "@keyframes fx7sp{to{background-position:calc(var(--s,28px)*-8) 0}}"+
  ".fx7ring{position:absolute;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;border:3px solid #ffd23f;box-shadow:0 0 18px rgba(255,200,61,.8),inset 0 0 12px rgba(255,200,61,.6)}"+
  /* sikkon ki baarish */
  ".fx7rain{pointer-events:auto;background:radial-gradient(80% 55% at 50% 30%,rgba(58,28,150,.94),rgba(12,8,40,.96) 60%,rgba(5,6,20,.98));opacity:0;transition:opacity .22s;touch-action:none}"+
  ".fx7rain.on{opacity:1}.fx7rain.out{opacity:0;transition:opacity .38s}"+
  ".fx7rain canvas{position:absolute;inset:0;width:100%;height:100%}"+
  ".fx7lg{position:absolute;left:50%;top:15%;width:min(30vw,128px);aspect-ratio:1;margin-left:calc(min(30vw,128px)/-2);border-radius:26%;overflow:hidden;box-shadow:0 0 0 3px rgba(255,214,100,.85),0 0 30px rgba(255,190,40,.55),0 14px 30px rgba(0,0,0,.45);animation:fx7lg .6s cubic-bezier(.2,1.4,.4,1) both}"+
  ".fx7lg img{width:100%;height:100%;object-fit:cover;display:block}"+
  "@keyframes fx7lg{from{opacity:0;transform:translateY(-60px) scale(.3) rotate(-25deg)}}"+
  ".fx7tt{position:absolute;left:0;right:0;top:calc(15% + min(30vw,128px) + 18px);display:flex;justify-content:center;font:900 clamp(30px,10vw,46px)/1 Poppins,system-ui,sans-serif;letter-spacing:.01em;white-space:nowrap}"+
  ".fx7tt i{display:inline-block;font-style:normal;background:linear-gradient(180deg,#fff 0%,#ffe27a 50%,#ffae00 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(91,33,182,.95)) drop-shadow(0 8px 14px rgba(0,0,0,.4));animation:fx7in .5s cubic-bezier(.2,1.5,.4,1) both;will-change:transform}"+
  "@keyframes fx7in{from{opacity:0;transform:translateY(34px) scale(.4) rotate(18deg)}}"+
  ".fx7sub{position:absolute;left:0;right:0;top:calc(15% + min(30vw,128px) + 18px);text-align:center;font:800 clamp(15px,4.4vw,19px)/1.2 Poppins,system-ui,sans-serif;color:#fff3c4;opacity:0;text-shadow:0 2px 10px rgba(0,0,0,.5)}"+
  ".fx7sub.on{animation:fx7su .5s cubic-bezier(.2,1.3,.4,1) both}@keyframes fx7su{from{opacity:0;transform:translateY(16px) scale(.9)}to{opacity:1;transform:none}}"+
  ".fx7ch{position:absolute;left:0;top:0;width:min(44vw,190px);aspect-ratio:305/300;background:url("+CHEST+") 0 0/300% 100% no-repeat;will-change:transform;filter:drop-shadow(0 12px 16px rgba(0,0,0,.45))}"+
  ".fx7ch.f1{background-position:50% 0}.fx7ch.f2{background-position:100% 0}"+
  ".fx7skip{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 14px);text-align:center;font:700 11px Poppins,system-ui;color:rgba(255,255,255,.55)}"+
  /* check-in panna */
  ".fx7pg{position:absolute;margin:0;transform-origin:8% 0;will-change:transform,opacity;box-shadow:0 14px 26px rgba(0,0,0,.45)}"+
  ".fx7pg:before{content:'';position:absolute;left:4px;right:4px;top:-3px;height:6px;background:radial-gradient(circle at 3px 3px,transparent 2.2px,rgba(255,255,255,.75) 2.6px) 0 0/7px 6px repeat-x;opacity:.8}"+
  ".fx7fl{position:absolute;font-size:var(--z,40px);line-height:1;margin:calc(var(--z,40px)/-2) 0 0 calc(var(--z,40px)/-2);filter:drop-shadow(0 0 12px rgba(255,120,0,.9)) drop-shadow(0 0 26px rgba(255,200,61,.7))}"+
  ".fx7st{position:absolute;font:900 18px/1 Poppins,system-ui;color:#ffd23f;white-space:nowrap;text-shadow:0 2px 0 #7a3c00,0 0 14px rgba(255,200,61,.8);transform:translate(-50%,-50%)}"+
  /* DROP */
  ".fx7dl{position:absolute;font:900 clamp(56px,17vw,84px)/1 Poppins,system-ui,sans-serif;color:#ffd23f;-webkit-text-stroke:3px #5b21b6;paint-order:stroke fill;text-shadow:0 6px 0 #3b0f8a,0 14px 26px rgba(0,0,0,.5);transform:translate(-50%,-50%);will-change:transform,opacity}"+
  ".fx7cd{position:absolute;font:900 15px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;color:#fff3c4;background:linear-gradient(180deg,#3a2490,#1d1150);border:2px solid #ffc83d;box-shadow:0 0 14px rgba(255,200,61,.55);border-radius:8px;padding:5px 8px;white-space:nowrap;transform:translate(-50%,-50%);will-change:transform,opacity}"+
  /* ₹ jahaaz */
  ".fx7rs{position:absolute;font:900 64px/1 Poppins,system-ui;color:#ffd23f;text-shadow:0 3px 0 #8a4b00,0 0 20px rgba(255,200,61,.8);transform:translate(-50%,-50%)}"+
  ".fx7pl{position:absolute;left:0;top:0;width:68px;height:68px;margin:-34px 0 0 -34px;will-change:transform;filter:drop-shadow(0 6px 10px rgba(0,0,0,.4))}"+
  ".fx7tr{position:absolute;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:#fff;box-shadow:0 0 8px #9fd4ff;animation:fx7tr .7s ease-out forwards}"+
  "@keyframes fx7tr{to{opacity:0;transform:scale(.2)}}";
  var st=D.createElement("style"); st.textContent=css; (D.head||D.documentElement).appendChild(st);

  function layer(cls){ var d=D.createElement("div"); d.className="fx7 "+(cls||""); d.setAttribute("data-noemo","1"); d.setAttribute("aria-hidden","true"); D.body.appendChild(d); return d; }
  function rect(el){ try{ if(!el||!el.isConnected) return null; var r=el.getBoundingClientRect(); return (r.width||r.height)?r:null; }catch(e){ return null; } }
  function onScreen(r){ return r&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth; }
  function cx(r){ return r.left+r.width/2; } function cy(r){ return r.top+r.height/2; }
  function ani(el,kf,o){ try{ if(el.animate) return el.animate(kf,o); }catch(e){} return null; }
  function done(a,fn,ms){ var f=false; function go(){ if(f) return; f=true; try{ fn(); }catch(e){} } if(a) a.onfinish=go; setTimeout(go,ms||1000); }
  function later(fn,ms){ return setTimeout(function(){ try{ fn(); }catch(e){} },ms); }
  function coinEl(L,x,y,s){ var c=D.createElement("i"); c.className="fx7c"; c.style.setProperty("--s",s+"px"); c.style.transform="translate("+x+"px,"+y+"px)"; c.style.animationDelay=(-Math.random()*.56).toFixed(2)+"s"; L.appendChild(c); return c; }
  function ring(L,x,y,col){ var r=D.createElement("i"); r.className="fx7ring"; r.style.left=x+"px"; r.style.top=y+"px"; if(col) r.style.borderColor=col; L.appendChild(r);
    ani(r,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.7)",opacity:0}],{duration:520,easing:"cubic-bezier(.2,.8,.3,1)",fill:"forwards"}); }
  function bump(el){ ani(el,[{transform:"scale(1)"},{transform:"scale(1.14)",filter:"brightness(1.6) drop-shadow(0 0 10px rgba(255,200,61,.9))"},{transform:"scale(1)"}],{duration:300,easing:"ease-out"}); }
  function sfx(n){ try{ W.ASBG&&ASBG.sfx&&ASBG.sfx(n); }catch(e){} }
  function haptic(k){ try{ var h=W.Telegram&&Telegram.WebApp&&Telegram.WebApp.HapticFeedback; if(h) h.impactOccurred(k||"light"); }catch(e){} }

  /* ================= 1) sikkon ki baarish ================= */
  FX.rain=function(cb){
    if(RM||FX.busy||D.querySelector(".fx7rain")){ cb&&cb(); return false; }
    FX.busy=1; var en=!!FX.en;
    var L=layer("fx7rain");
    L.innerHTML='<canvas></canvas><div class="fx7lg"><img src="'+LOGO+'" alt=""></div><div class="fx7tt"></div><div class="fx7sub"></div><div class="fx7ch"></div><div class="fx7skip">'+(en?"Tap to skip":"Tap karo — aage badho")+'</div>';
    var cv=L.querySelector("canvas"), g=cv.getContext&&cv.getContext("2d"), tt=L.querySelector(".fx7tt"), sub=L.querySelector(".fx7sub"), ch=L.querySelector(".fx7ch"), lg=L.querySelector(".fx7lg");
    var dpr=Math.min(2,W.devicePixelRatio||1), Wd=innerWidth, Hd=innerHeight;
    cv.width=Wd*dpr; cv.height=Hd*dpr; if(g) g.setTransform(dpr,0,0,dpr,0,0);
    var word="ASB Rewards", spans=[];
    Array.prototype.forEach.call(word,function(c,i){ var s=D.createElement("i"); s.textContent=c===" "?"\u00a0":c; s.style.animationDelay=(160+i*45)+"ms"; tt.appendChild(s); spans.push(s); });
    sub.textContent=en?"Today's coins are here!":"Aaj ke sikke aa gaye!";
    requestAnimationFrame(function(){ L.classList.add("on"); });
    var t0=performance.now(), end=false, coins=[], glints=[], burst=0, chW=0, chH=0, CHX=-200, opened=0, washed=false;
    var WL0=Hd+30, WL1=Hd*0.7;
    function wl(t){ var k=Math.min(1,Math.max(0,(t-850)/700)); k=1-Math.pow(1-k,3); return WL0+(WL1-WL0)*k; }
    function wy(x,t){ return wl(t)+Math.sin(x*0.021+t*0.0052)*7+Math.sin(x*0.009-t*0.0031)*9; }
    function lgCrown(){ var r=rect(lg); return r?{x:cx(r),y:r.top+r.height*0.18,w:r.width}:{x:Wd/2,y:Hd*0.2,w:100}; }
    var MAXC=LOW?26:52, made=0;
    function emit(t){ var due=Math.min(MAXC,Math.floor((t-380)/14)); var c0=lgCrown();
      while(made<due){ made++; var a=-Math.PI/2+(Math.random()-0.5)*2.3, sp=3+Math.random()*4.5;
        coins.push({x:c0.x+(Math.random()-0.5)*c0.w*0.5,y:c0.y,vx:Math.cos(a)*sp*0.9,vy:Math.sin(a)*sp,s:18+Math.random()*16,f:Math.random()*8,fs:0.25+Math.random()*0.25,up:false}); } }
    function drawCoin(c){ var s=c.s, fr=Math.floor(c.f)%8;
      if(IC.complete&&IC.naturalWidth) g.drawImage(IC,fr*128,0,128,128,c.x-s/2,c.y-s/2,s,s);
      else { g.fillStyle="#ffc83d"; g.beginPath(); g.arc(c.x,c.y,s/2,0,7); g.fill(); } }
    function wave(t){ var top=wl(t); if(top>Hd+20) return;
      var grd=g.createLinearGradient(0,top-20,0,Hd); grd.addColorStop(0,"rgba(255,226,110,.96)"); grd.addColorStop(.25,"rgba(246,168,0,.95)"); grd.addColorStop(1,"rgba(120,62,0,.98)");
      g.fillStyle=grd; g.beginPath(); g.moveTo(0,Hd); for(var x=0;x<=Wd+8;x+=8) g.lineTo(x,wy(x,t)); g.lineTo(Wd,Hd); g.closePath(); g.fill();
      g.strokeStyle="rgba(255,250,210,.9)"; g.lineWidth=2.5; g.beginPath(); for(x=0;x<=Wd+8;x+=8){ var y=wy(x,t); if(x) g.lineTo(x,y); else g.moveTo(x,y); } g.stroke();
      /* lahar ke andar ghoomte sikke (sone ka samundar) */
      for(var i=0;i<14;i++){ var px=((i*97+t*0.05*(i%2?1:-1))%(Wd+60)+Wd+60)%(Wd+60)-30, py=wy(px,t)+14+(i%4)*16; if(py>Hd) continue;
        var fr=Math.floor(t/70+i)%8; g.globalAlpha=0.55; if(IC.complete&&IC.naturalWidth) g.drawImage(IC,fr*128,0,128,128,px-11,py-11,22,22); g.globalAlpha=1; } }
    function frame(now){
      if(end) return; var t=now-t0;
      if(!g){ if(t>2400) finish(); else requestAnimationFrame(frame); return; }
      g.clearRect(0,0,Wd,Hd);
      if(t>380&&t<1300) emit(t);
      /* sandook = naav: baayein se aakar lahar par tairta hai */
      if(!chW){ var rr=rect(ch); if(rr){ chW=rr.width; chH=rr.height; } }
      if(t>950){ var k=Math.min(1,(t-950)/650); k=1-Math.pow(1-k,3); CHX=-chW+(Wd/2+chW)*k; }
      var sY=wy(CHX,t), sl=(wy(CHX+12,t)-wy(CHX-12,t))/24, ang=Math.atan(sl)*0.9;
      ch.style.transform="translate("+(CHX-chW/2).toFixed(1)+"px,"+(sY-chH*0.66).toFixed(1)+"px) rotate("+ang.toFixed(3)+"rad)";
      /* akshar baha le jaati hai lahar, sandook bacha leta hai */
      if(!washed&&t>1420){ washed=true; wash(t); }
      if(!opened&&t>1980){ opened=1; ch.classList.add("f1"); haptic("medium"); sfx("open"); }
      if(opened===1&&t>2100){ opened=2; ch.classList.remove("f1"); ch.classList.add("f2"); burst=1; sub.classList.add("on");
        for(var j=0;j<(LOW?10:20);j++){ var a=-Math.PI/2+(Math.random()-0.5)*1.6, sp=6+Math.random()*6; coins.push({x:CHX,y:sY-chH*0.6,vx:Math.cos(a)*sp*0.7,vy:Math.sin(a)*sp,s:16+Math.random()*12,f:Math.random()*8,fs:0.35,up:true}); }
        sfx("coin"); }
      if(burst>0){ var bx=CHX, by=sY-chH*0.55, rad=chW*(0.8+burst*0.9); var rg=g.createRadialGradient(bx,by,4,bx,by,rad);
        rg.addColorStop(0,"rgba(255,248,200,"+(0.9*burst)+")"); rg.addColorStop(.4,"rgba(255,200,61,"+(0.45*burst)+")"); rg.addColorStop(1,"rgba(255,200,61,0)");
        g.fillStyle=rg; g.fillRect(bx-rad,by-rad,rad*2,rad*2); burst=Math.max(0,burst-0.018); }
      for(var i=coins.length-1;i>=0;i--){ var c=coins[i]; c.vy+=0.32; c.x+=c.vx; c.y+=c.vy; c.f+=c.fs;
        var sy=wy(c.x,t); if(c.y>sy+4&&(!c.up||c.vy>0)){ glints.push({x:c.x,y:sy,l:1}); coins.splice(i,1); continue; }
        if(c.y>Hd+40||c.x<-40||c.x>Wd+40){ coins.splice(i,1); continue; } drawCoin(c); }
      wave(t);
      for(i=glints.length-1;i>=0;i--){ var q=glints[i]; q.l-=0.06; if(q.l<=0){ glints.splice(i,1); continue; }
        g.strokeStyle="rgba(255,255,230,"+q.l+")"; g.lineWidth=2; g.beginPath(); g.ellipse(q.x,q.y,14*(1.4-q.l),4*(1.4-q.l),0,0,7); g.stroke(); }
      if(t>3050) { finish(); return; }
      requestAnimationFrame(frame);
    }
    function wash(t){
      var fx=Wd/2, wyF=WL1-chH*0.66+chH*0.3;
      spans.forEach(function(s,i){ var r=rect(s); if(!r) return; var x0=cx(r), y0=cy(r);
        var dx1=(x0<Wd/2?-1:1)*(14+Math.random()*22), dy1=(WL1-30)-y0;
        var dx2=fx-x0, dy2=wyF-y0;
        ani(s,[{transform:"none",opacity:1},
               {transform:"translate("+dx1+"px,"+(dy1*0.55)+"px) rotate("+((Math.random()-0.5)*80)+"deg)",opacity:1,offset:.42},
               {transform:"translate("+(dx1*0.4+dx2*0.5)+"px,"+(dy1*0.8)+"px) rotate("+((Math.random()-0.5)*140)+"deg) scale(.8)",opacity:1,offset:.66},
               {transform:"translate("+dx2+"px,"+dy2+"px) rotate(0deg) scale(.2)",opacity:0}],
            {duration:620,delay:i*34,easing:"cubic-bezier(.45,0,.55,1)",fill:"forwards"});
      });
      ani(lg,[{transform:"none"},{transform:"translateY(-8px) scale(.92)"}],{duration:500,fill:"forwards"});
    }
    function finish(){ if(end) return; end=true; L.classList.add("out"); later(function(){ L.remove(); FX.busy=0; cb&&cb(); },400); }
    L.addEventListener("pointerdown",function(e){ e.preventDefault(); e.stopPropagation(); finish(); });
    requestAnimationFrame(frame);
    later(finish,4600);   /* kisi bhi haal me band */
    return true;
  };

  /* ================= 2) sikke udkar points me ================= */
  FX.coins=function(target,n,from){
    if(RM) return; var tr=rect(target); if(!onScreen(tr)) return;
    var src=from?rect(from):tapRect();
    var sx=src?cx(src):innerWidth/2, sy=src?cy(src):innerHeight-70;
    if(Math.abs(sy-cy(tr))<30&&Math.abs(sx-cx(tr))<60){ sy=Math.min(innerHeight-40,cy(tr)+160); }
    var k=Math.max(5,Math.min(LOW?7:12,Math.round(Math.log(Math.max(2,+n||10))*1.8)));
    var L=layer(), tx=cx(tr), ty=cy(tr), arrived=0;
    for(var i=0;i<k;i++)(function(i){
      var s=30+Math.random()*12, x0=sx+(Math.random()-0.5)*50, y0=sy+(Math.random()-0.5)*20;
      var mx=(x0+tx)/2+(Math.random()-0.5)*140, my=Math.min(y0,ty)-60-Math.random()*90;
      var c=coinEl(L,x0,y0,s); c.style.opacity="0";
      var a=ani(c,[{transform:"translate("+x0+"px,"+y0+"px) scale(.3)",opacity:0},
                   {transform:"translate("+x0+"px,"+(y0-16)+"px) scale(1.05)",opacity:1,offset:.12},
                   {transform:"translate("+mx+"px,"+my+"px) scale(1.15)",opacity:1,offset:.55},
                   {transform:"translate("+tx+"px,"+ty+"px) scale(.45)",opacity:.9}],
                  {duration:720+i*55,delay:i*45,easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"});
      done(a,function(){ c.remove(); arrived++; if(arrived===1||arrived%3===0){ bump(target); sfx("coin"); } if(arrived===k){ ring(L,tx,ty); haptic("light"); later(function(){ L.remove(); },560); } },820+i*100);
    })(i);
  };

  /* ================= 3) check-in: panna phatkar girta hai ================= */
  FX.tear=function(tile,pts){
    if(RM) return; var r=rect(tile); if(!onScreen(r)) return;
    var L=layer(), cs=getComputedStyle(tile), pg=tile.cloneNode(true);
    pg.className="fx7pg"; pg.removeAttribute("id");
    ["background","border","borderRadius","color","font","padding","display","flexDirection","alignItems","justifyContent","textAlign","gap","lineHeight"].forEach(function(p){ try{ pg.style[p]=cs[p]; }catch(e){} });
    pg.style.left=r.left+"px"; pg.style.top=r.top+"px"; pg.style.width=r.width+"px"; pg.style.height=r.height+"px";
    L.appendChild(pg);
    var dx=(Math.random()<.5?-1:1)*(40+Math.random()*50), fall=innerHeight-r.top+60;
    var a=ani(pg,[{transform:"none",opacity:1},
                  {transform:"rotate(9deg) translateY(3px)",opacity:1,offset:.16},
                  {transform:"rotate(-5deg) translate(4px,8px)",opacity:1,offset:.3},
                  {transform:"translate("+dx+"px,"+fall+"px) rotate("+(dx>0?70:-70)+"deg) scale(.85)",opacity:0}],
              {duration:1150,easing:"cubic-bezier(.5,0,.75,.4)",fill:"forwards"});
    var fl=D.createElement("i"); fl.className="fx7fl"; fl.textContent="🔥"; fl.style.left=cx(r)+"px"; fl.style.top=cy(r)+"px"; fl.style.setProperty("--z",Math.round(r.height*.8)+"px"); L.appendChild(fl);
    ani(fl,[{transform:"scale(0)",opacity:0},{transform:"scale(.3)",opacity:1,offset:.15},{transform:"scale(1.7) translateY(-4px)",opacity:1,offset:.45},{transform:"scale(1.25) translateY(-10px)",opacity:1,offset:.7},{transform:"scale(1.6) translateY(-46px)",opacity:0}],
        {duration:1300,delay:180,easing:"cubic-bezier(.2,.9,.3,1)",fill:"both"});
    if(pts){ var sp=D.createElement("b"); sp.className="fx7st"; sp.textContent="+"+pts+" pts"; sp.style.left=cx(r)+"px"; sp.style.top=(r.top-6)+"px"; L.appendChild(sp);
      ani(sp,[{transform:"translate(-50%,-30%) scale(.4)",opacity:0},{transform:"translate(-50%,-90%) scale(1.15)",opacity:1,offset:.3},{transform:"translate(-50%,-260%) scale(1)",opacity:0}],{duration:1300,delay:260,easing:"ease-out",fill:"both"}); }
    haptic("medium");
    done(a,function(){ later(function(){ L.remove(); },500); },1300);
  };

  /* ================= 4) DROP girta hai, code ke tukde ================= */
  FX.drop=function(card){
    if(RM) return; var r=rect(card); if(!onScreen(r)) return;
    var L=layer(), mid=cx(r), y=Math.max(80,Math.min(innerHeight*0.45,r.top+r.height*0.4)), letters="DROP".split(""), gap=Math.min(innerWidth*0.17,70);
    var CH="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    function code(){ var s="",n=2+Math.floor(Math.random()*3); for(var i=0;i<n;i++) s+=CH[Math.floor(Math.random()*CH.length)]; return s; }
    letters.forEach(function(c,i){ var s=D.createElement("b"); s.className="fx7dl"; s.textContent=c; var x=mid+(i-1.5)*gap; s.style.left=x+"px"; s.style.top=y+"px"; L.appendChild(s);
      var a=ani(s,[{transform:"translate(-50%,-50%) translateY("+(-y-120)+"px) rotate("+(i%2?14:-14)+"deg)",opacity:1},
                   {transform:"translate(-50%,-50%) translateY(0) scaleY(.72) scaleX(1.18)",opacity:1,offset:.55},
                   {transform:"translate(-50%,-50%) translateY(-22px) scale(1.02)",opacity:1,offset:.72},
                   {transform:"translate(-50%,-50%) translateY(0) scale(1)",opacity:1}],
                  {duration:620,delay:i*95,easing:"cubic-bezier(.55,0,.7,.4)",fill:"both"});
      if(i===0) later(function(){ haptic("heavy"); sfx("boom"); },400);
      later(function(){ /* phatta hai */
        ani(s,[{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:"translate(-50%,-50%) scale(1.35)",opacity:0}],{duration:220,fill:"forwards"});
        for(var k=0;k<(LOW?3:5);k++){ var p=D.createElement("i"); p.className="fx7cd"; p.textContent=code(); p.style.left=x+"px"; p.style.top=y+"px"; L.appendChild(p);
          var an=Math.random()*Math.PI*2, ds=70+Math.random()*110, ex=Math.cos(an)*ds, ey=Math.sin(an)*ds*0.8+40;
          ani(p,[{transform:"translate(-50%,-50%) scale(.3) rotate(0)",opacity:1},{transform:"translate(calc(-50% + "+(ex*0.7)+"px),calc(-50% + "+(ey*0.5-30)+"px)) scale(1.1) rotate("+((Math.random()-0.5)*50)+"deg)",opacity:1,offset:.45},
                 {transform:"translate(calc(-50% + "+ex+"px),calc(-50% + "+(ey+60)+"px)) scale(.8) rotate("+((Math.random()-0.5)*120)+"deg)",opacity:0}],{duration:1150+Math.random()*350,easing:"cubic-bezier(.2,.8,.4,1)",fill:"forwards"}); }
        if(i===1) ring(L,mid,y);
      },1050+i*60);
    });
    later(function(){ L.remove(); },2900);
  };

  /* ================= 5) ₹ hawai jahaaz ================= */
  var PLANE='<svg viewBox="0 0 64 64"><path d="M4 30 60 6 44 58 32 40Z" fill="#fff"/><path d="M32 40 60 6 26 36Z" fill="#cfe6ff"/><path d="M26 36 32 40 28 52Z" fill="#9cc6f5"/><path d="M4 30 26 36 60 6Z" fill="#eef6ff"/></svg>';
  FX.plane=function(from){
    if(RM) return; var r=rect(from)||tapRect();
    var x0=r?cx(r):innerWidth/2, y0=r?cy(r):innerHeight*0.6; var L=layer();
    var rs=D.createElement("b"); rs.className="fx7rs"; rs.textContent="₹"; rs.style.left=x0+"px"; rs.style.top=y0+"px"; L.appendChild(rs);
    ani(rs,[{transform:"translate(-50%,-50%) scale(.3)",opacity:0},{transform:"translate(-50%,-50%) scale(1.5)",opacity:1,offset:.45},{transform:"translate(-50%,-50%) scale(1.1) rotate(-20deg)",opacity:1,offset:.7},{transform:"translate(-50%,-50%) scale(.2) rotate(-80deg)",opacity:0}],{duration:640,easing:"ease-out",fill:"forwards"});
    var pl=D.createElement("div"); pl.className="fx7pl"; pl.innerHTML=PLANE; pl.style.opacity="0"; L.appendChild(pl);
    var P=[[x0,y0],[x0-innerWidth*0.35,y0-40],[x0+innerWidth*0.2,y0-innerHeight*0.55],[innerWidth+80,-80]];
    function bz(t,i){ var a=P[0][i],b=P[1][i],c=P[2][i],d=P[3][i],u=1-t; return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d; }
    var t0=0, lastTr=0, dur=1250;
    later(function(){ haptic("medium"); sfx("whoosh"); t0=performance.now(); pl.style.opacity="1";
      (function f(now){ var k=Math.min(1,(now-t0)/dur), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
        var x=bz(e,0), y=bz(e,1), x2=bz(Math.min(1,e+0.02),0), y2=bz(Math.min(1,e+0.02),1), an=Math.atan2(y2-y,x2-x)*180/Math.PI+20;
        pl.style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) rotate("+an.toFixed(1)+"deg) scale("+(0.7+0.5*Math.sin(Math.PI*Math.min(1,k*1.4)))+")";
        if(now-lastTr>34){ lastTr=now; var d=D.createElement("i"); d.className="fx7tr"; d.style.left=x+"px"; d.style.top=y+"px"; L.appendChild(d); later(function(){ d.remove(); },720); }
        if(k<1) requestAnimationFrame(f); else later(function(){ L.remove(); },700); })(t0);
    },420);
  };

  /* ================= 6) website: bindi → sikka ================= */
  FX.dot=function(word,target){
    if(RM||!word||!target) return; var is=word.querySelectorAll("i"), dot=null;
    for(var i=is.length-1;i>=0;i--){ if(is[i].textContent==="."){ dot=is[i]; break; } }
    var r=rect(dot), tr=rect(target); if(!onScreen(r)||!onScreen(tr)) return;
    var L=layer(), s=Math.max(26,Math.min(40,r.height*0.8)), x0=cx(r), y0=r.bottom-r.height*0.22, tx=cx(tr), ty=cy(tr);
    dot.style.transition="opacity .12s"; dot.style.opacity="0";
    var c=coinEl(L,x0,y0,s);
    var mx=Math.max(x0,tx)+40, my=Math.min(y0,ty)-80;
    var a=ani(c,[{transform:"translate("+x0+"px,"+y0+"px) scale(.25)"},
                 {transform:"translate("+x0+"px,"+(y0-46)+"px) scale(1.35)",offset:.28},
                 {transform:"translate("+mx+"px,"+my+"px) scale(1.1)",offset:.62},
                 {transform:"translate("+tx+"px,"+ty+"px) scale(.55)"}],
                {duration:1500,easing:"cubic-bezier(.45,0,.55,1)",fill:"forwards"});
    done(a,function(){ c.remove(); ring(L,tx,ty); bump(target.parentNode||target); later(function(){ L.remove(); },560);
      if(dot.isConnected){ dot.style.opacity="1"; ani(dot,[{transform:"scale(0)"},{transform:"scale(1.6)"},{transform:"scale(1)"}],{duration:380,easing:"ease-out"}); } },1600);
  };

  FX.ok=!RM;
  W.FX107=FX;
  try{ D.dispatchEvent(new Event("fx107")); }catch(e){}
})();
