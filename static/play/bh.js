/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🏃 Bhaago (v71) — blueprint ke Ninja Jump + Sky Runner + Zombie Escape ek game me (3 duniya, alag khatre).
   Khud daudta hai; tap = kood, hawa me dobara tap = double kood. 🏁 tak pahuncho. Sikke ikatthe karo (zyada sikke = zyada ⭐).
   🥷 Ninja: chhaton ke beech khaai, kaante, dushman · ☁️ Aasmaan: udte tapu, ⬆ pad · 🧟 Zombie: peeche bheed, takkar = dheema.
   Data sirf phone: localStorage "asb_bh". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"bang":[0,0,104,99],"n_idle":[106,0,145,170],"n_run":[253,0,148,170],"n_jump":[403,0,134,170],"n_spin":[539,0,170,160],"n_hurt":[711,0,170,135],"p_wood":[0,172,170,92],"p_stone":[172,172,170,97],"p_bamboo":[344,172,170,103],"spikes":[516,172,170,87],"shuriken":[688,172,170,156],"e_ninja":[860,172,153,170],"e_oni":[0,344,158,170],"coin_n":[160,344,160,170],"shield":[322,344,170,169],"dash":[494,344,170,95],"b_idle":[666,344,117,170],"b_run":[785,344,139,170],"b_jump":[0,516,135,170],"b_slide":[137,516,170,142],"b_hurt":[309,516,152,170],"i1":[463,516,170,139],"i2":[635,516,170,135],"i3":[807,516,170,140],"cloud":[0,688,170,79],"pad":[172,688,170,71],"coin_s":[344,688,165,170],"magnet":[511,688,170,158],"jet":[683,688,150,170],"shield_s":[835,688,167,170],"wind":[0,860,170,107],"z_b0":[172,860,127,170],"z_b1":[301,860,130,170],"z_b2":[433,860,150,170],"z_b3":[585,860,120,170],"z_b4":[707,860,150,170],"z1":[859,860,155,170],"z2":[0,1032,170,169],"z3":[172,1032,133,170],"z4":[307,1032,133,170],"zdog":[442,1032,161,170],"crate":[605,1032,163,170],"wreck":[770,1032,170,151],"fence":[0,1204,170,166],"portal":[172,1204,170,127],"magnet_z":[344,1204,170,163]};
var SK=[{n:"Ninja",k:"ninja",ic:"/brand/bn_icon.webp",bg:"/brand/bn_bg.webp",logo:"/brand/bn_logo.webp",run:["n_run","n_idle"],jump:"n_jump",dj:"n_spin",hurt:"n_hurt",slide:"n_spin",fly:"shuriken",plat:"p_stone",coin:"coin_n",pow:"shield",flip:0},
        {n:"Aasmaan",k:"sky",ic:"/brand/bs_icon.webp",bg:"/brand/bs_bg.webp",logo:"/brand/bs_logo.webp",run:["b_run","b_idle"],jump:"b_jump",dj:"b_slide",hurt:"b_hurt",slide:"b_slide",fly:"wind",plat:"i1",coin:"coin_s",pow:"shield_s",flip:0},
        {n:"Zombie",k:"zombie",ic:"/brand/bz_icon.webp",bg:"/brand/bz_bg.webp",logo:"/brand/bz_logo.webp",run:["z_b2","z_b3"],jump:"z_b0",dj:"z_b0",hurt:"z_b4",slide:"z_b1",fly:"zdog",plat:null,coin:"coin_s",pow:"magnet_z",flip:0}];
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_run.webp?v=1",F), SND=api.SND, L=api.L, R=api.rng, sk=SK.indexOf(api.skin)>=0?api.skin:SK[0], Z=sk.k==="zombie", SKY=sk.k==="sky";
  var bgI=K.img(sk.bg), goalM=250+lv*40, PX=8, goal=goalM*PX, speed0=280+Math.min(160,lv*5), speed=speed0, cam=0, done=false, coins=0, totalC=0, shield=0, magnet=0, slowT=0, horde=-230, BO=api.bo({sh:1,mag:1,fly:1}), jumpsLeft=2;
  /* v95 round 3: 🧲 Magnet booster (8 sec) · 🚀 Udaan booster (4 sec jetpack — hawa me, koi khatra nahi) · 💎 heere (10 sikke) ·
     lagataar sikke = 🔥 guna, raftaar ki lakeerein, kudne par jhatka */
  var flyT=0, cStreak=0, lastC=0, texts=[], shakeT=0;
  var W=api.W, H=api.H, groundY=H*.78, P={x:0,y:0,vy:0,on:true,w:40,h:64,dead:0}, plats=[], obs=[], coinL=[], pows=[], parts=[], genX=0;
  function gen(){ while(genX<cam+W*2.2&&genX<goal+W){ var last=plats[plats.length-1];
      if(!last){ plats.push({x0:-200,x1:W*2.4,y:groundY}); genX=W*2.4; continue; }
      var gap=Z?0:(R()<.75?(50+R()*Math.min(170,40+lv*7)):0), len=Z?(W*.8+R()*W*.6):(160+R()*Math.max(160,420-lv*6)), y=Z?groundY:Math.max(H*.45,Math.min(H*.86,last.y+(R()-.5)*Math.min(160,40+lv*5)));
      var x0=genX+gap, x1=x0+len; var pl={x0:x0,x1:x1,y:y,mov:SKY&&lv>5&&R()<.25?{a:30+R()*40,ph:R()*6}:null}; plats.push(pl); genX=x1;
      /* khatre */ var nObs=Z?2+Math.floor(R()*2):(len>260&&R()<.7?1:0);
      for(var k=0;k<nObs;k++){ var ox=x0+80+R()*(len-160); if(x0<W) continue;
        if(Z) obs.push({x:ox,plat:pl,type:["crate","wreck","fence"][Math.floor(R()*3)],w:56,h:52});
        else if(sk.k==="ninja") obs.push({x:ox,plat:pl,type:lv>4&&R()<.45?(R()<.5?"e_ninja":"e_oni"):"spikes",w:50,h:40,vx:0});
        else if(R()<.5) pows.push({x:ox,y:pl.y-30,type:"pad",plat:pl}); }
      if(lv>=6&&len>240&&x0>W&&R()<Math.min(.7,.25+lv*.02)){ var fx0=x0+60+R()*(len-120); if(!obs.some(function(o){ return Math.abs(o.x-fx0)<90; })) obs.push({x:fx0,plat:pl,type:sk.fly,w:46,h:36,fly:1}); }
      /* sikke */ var nC=3+Math.floor(R()*4), cx=x0+40, arc=R()<.5;
      for(k=0;k<nC;k++){ var xx=cx+k*36; if(xx>x1-20) break; var bad=obs.some(function(o){ return Math.abs(o.x-xx)<40; }); coinL.push({x:xx,y:y-50-(arc||bad?Math.sin(k/(nC-1||1)*Math.PI)*90:0),got:0,plat:pl,gem:R()<.05?1:0}); totalC++; }
      if(R()<.12) pows.push({x:x0+len/2,y:y-110,type:sk.pow,plat:pl}); } }
  gen(); P.x=W*.28; P.y=groundY;
  function hud(){ api.hud([["Level",api.lv],["🏁",Math.max(0,Math.ceil((goal-cam)/PX))+"m"],["🪙",coins]]); api.boosters([{k:"sh",e:"🛡",n:L("Kavach","Shield"),c:BO.sh,on:shield>0,fn:function(){ if(done||BO.sh<=0||shield) return; BO.sh--; shield=1; SND.play("coin"); hud(); }},
      {k:"mag",e:"🧲",n:"Magnet",c:BO.mag,on:magnet>0,fn:function(){ if(done||BO.mag<=0||magnet>0) return; BO.mag--; magnet=8; SND.play("star"); hud(); }},
      {k:"fly",e:"🚀",n:L("Udaan","Jetpack"),c:BO.fly,on:flyT>0,fn:function(){ if(done||BO.fly<=0||flyT>0||P.dead) return; BO.fly--; flyT=4; P.on=false; SND.play("whoosh"); SND.vib(30); hud(); }}]); }
  function jump(){ if(done||flyT>0) return; if(P.on){ P.vy=-860; P.on=false; jumpsLeft=1; SND.play("whoosh"); } else if(jumpsLeft>0){ P.vy=-760; jumpsLeft--; P.dj=performance.now(); SND.play("whoosh"); } }
  function slide(){ if(done||P.dead) return; if(!P.on){ P.vy=Math.max(P.vy,900); } P.sl=performance.now(); SND.play("slide"); }
  /* v72: Asad — "button control par ho": ⬆ KOOD (daayein) aur ⬇ SLIDE (baayein) bade button */
  var bt=[]; [["⬆","KOOD","right","#22c55e","#14532d",jump],["⬇","SLIDE","left","#3b82f6","#1e3a8a",slide]].forEach(function(o){ var e=document.createElement("button"); e.type="button"; e.innerHTML="<b style='font-size:1.6rem;line-height:1'>"+o[0]+"</b><small style='display:block;font-weight:900;font-size:.72rem;letter-spacing:.06em'>"+L(o[1],o[1]==="KOOD"?"JUMP":"SLIDE")+"</small>";
    e.style.cssText="position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));"+o[2]+":14px;z-index:5;width:86px;height:86px;border-radius:50%;border:4px solid "+o[4]+";background:radial-gradient(circle at 35% 30%,#fff8,transparent 40%),linear-gradient(180deg,"+o[3]+","+o[4]+");color:#fff;box-shadow:0 6px 0 "+o[4]+",0 10px 18px rgba(0,0,0,.4);touch-action:none;user-select:none;opacity:.92";
    e.addEventListener("pointerdown",function(ev){ ev.preventDefault(); e.style.transform="translateY(4px) scale(.96)"; o[5](); }); var up=function(){ e.style.transform=""; }; e.addEventListener("pointerup",up); e.addEventListener("pointerleave",up); api.w.appendChild(e); bt.push(e); });
  function key(e){ if(e.key===" "||e.key==="ArrowUp"){ e.preventDefault(); jump(); } if(e.key==="ArrowDown"){ e.preventDefault(); slide(); } } window.addEventListener("keydown",key);
  function die(why){ if(done||flyT>0) return; if(shield){ shield=0; P.inv=performance.now(); SND.play("clang"); hud(); return "saved"; } done=true; P.dead=performance.now(); P.vy=-600; SND.play("bad"); SND.vib(150); setTimeout(function(){ api.lose(why); },900); }
  function platY(pl,t){ return pl.y+(pl.mov?Math.sin(t/700+pl.mov.ph)*pl.mov.a:0); }
  var lt=0, hudT=0;
  api.loop(function(dt,t){ var c=api.c; W=api.W; H=api.H; c.clearRect(0,0,W,H);
    if(!done||P.dead){ var sp=slowT>0?speed*.55:speed; if(slowT>0) slowT-=dt; if(!P.dead){ cam+=sp*dt; speed=speed0+cam/goal*90; }
      gen();
      if(flyT>0){ flyT-=dt; P.vy=0; P.y+=(H*.42-P.y)*Math.min(1,dt*5); if(flyT<=0){ flyT=0; P.inv=t; hud(); } if(Math.random()<.8) parts.push({x:P.x-12,y:P.y-P.h*.2,t0:t,k:"fire"}); }
      P.vy+=(flyT>0?0:2300)*dt; var ny=P.y+P.vy*dt, wx=cam+P.x;
      if(!P.dead&&flyT>0){ /* hawa me: sirf sikke */ }
      else if(!P.dead){ var land=null; plats.forEach(function(pl){ var py=platY(pl,t); if(wx+P.w*.3>pl.x0&&wx-P.w*.3<pl.x1&&P.y<=py+2&&ny>=py) land=py; });
        if(land!=null&&P.vy>=0){ P.y=land; P.vy=0; if(!P.on){ P.on=true; jumpsLeft=2; P.lt=t; parts.push({x:P.x,y:P.y,t0:t,k:"dust"}); } } else { P.y=ny; P.on=false; }
        if(P.on){ var still=plats.some(function(pl){ return wx+P.w*.3>pl.x0&&wx-P.w*.3<pl.x1&&Math.abs(platY(pl,t)-P.y)<3; }); if(!still) P.on=false; else P.y=plats.filter(function(pl){ return wx+P.w*.3>pl.x0&&wx-P.w*.3<pl.x1; }).map(function(pl){ return platY(pl,t); }).sort(function(a,b){ return Math.abs(a-P.y)-Math.abs(b-P.y); })[0]; }
        if(P.y>H+80) die(L("Neeche gir gaye","You fell"));
        obs.forEach(function(o){ if(o.hit) return; if(o.type==="e_ninja"||o.type==="e_oni"){ o.x-=(o.type==="e_oni"?40:70)*dt; }
          var oy=platY(o.plat,t), sliding=P.sl&&t-P.sl<650&&P.on, bh=sliding?30:P.h, oTop=o.fly?oy-112:oy-o.h*.8, oBot=o.fly?oy-62:oy;
          if(Math.abs((o.x)-(wx))<(o.w*.5+P.w*.3)&&P.y>oTop&&P.y-bh<oBot){
            if(P.inv&&t-P.inv<900) return;
            if(Z){ o.hit=1; slowT=1; horde+=35; SND.play("thud"); SND.vib(60); parts.push({x:o.x-cam,y:oy-30,t0:t,k:"boom"}); }
            else if((o.type==="e_ninja"||o.type==="e_oni")&&P.vy>0&&P.y<oy-o.h*.5){ o.hit=1; P.vy=-700; coins+=3; SND.play("combo"); shakeT=.2; texts.push({x:o.x-cam,y:oy-60,t:"💥 +3",a:1}); parts.push({x:o.x-cam,y:oy-30,t0:t,k:"boom"}); }
            else { if(die(L("Takkar ho gayi","You crashed"))==="saved") o.hit=1; } } });
        coinL.forEach(function(cn){ if(cn.got) return; var cy=cn.y+(cn.plat.mov?platY(cn.plat,t)-cn.plat.y:0); if(magnet>0&&Math.abs(cn.x-wx)<220){ cn.x+=(wx-cn.x)*Math.min(1,dt*8); cn.y+=(P.y-30-cn.y)*Math.min(1,dt*8); }
          if(Math.abs(cn.x-wx)<30&&Math.abs(cy-(P.y-P.h*.5))<45){ cn.got=t; coins+=cn.gem?10:1; SND.play(cn.gem?"star":"coin"); if(t-lastC<1200) cStreak++; else cStreak=1; lastC=t; if(cn.gem) texts.push({x:P.x,y:P.y-P.h-10,t:"💎 +10",a:1}); else if(cStreak%10===0){ coins+=5; texts.push({x:P.x,y:P.y-P.h-10,t:"🔥 x"+cStreak+" +5",a:1}); } } });
        pows.forEach(function(pw){ if(pw.got) return; var py=pw.type==="pad"?platY(pw.plat,t)-8:pw.y; if(Math.abs(pw.x-wx)<34&&Math.abs(py-(P.y-P.h*.4))<50){
            if(pw.type==="pad"){ P.vy=-1250; P.on=false; jumpsLeft=1; SND.play("combo"); } else if(pw.type===sk.pow&&sk.pow!=="magnet_z"){ pw.got=t; shield=1; SND.play("star"); hud(); } else { pw.got=t; magnet=6; SND.play("star"); } } });
        if(magnet>0) magnet-=dt;
        if(Z){ horde+=(slowT>0?40:-18)*dt; horde=Math.max(-260,Math.min(0,horde)); if(horde>=-20) die(L("Zombie ne pakad liya!","The zombies caught you!")); }
        if(cam>=goal&&!done){ done=true; SND.play("win"); var r=totalC?coins/Math.max(1,coinL.filter(function(x){ return x.x<goal; }).length):1; setTimeout(function(){ api.win(r>=.75?3:r>=.45?2:1,coins*10+goalM); },500); }
      } else { P.y+=P.vy*dt; }
      plats=plats.filter(function(pl){ return pl.x1>cam-200; }); obs=obs.filter(function(o){ return o.x>cam-200; }); coinL=coinL.filter(function(x){ return x.x>cam-200||x.got; });
      if(magnet>0&&flyT>0) magnet-=dt;
      if(flyT>0) coinL.forEach(function(cn){ if(cn.got) return; if(Math.abs(cn.x-wx)<200){ cn.x+=(wx-cn.x)*Math.min(1,dt*8); cn.y+=(P.y-30-cn.y)*Math.min(1,dt*8); } if(Math.abs(cn.x-wx)<30){ cn.got=t; coins+=cn.gem?10:1; SND.play("coin"); } });
      if(flyT>0&&cam>=goal&&!done){ done=true; SND.play("win"); setTimeout(function(){ api.win(2,coins*10+goalM); },500); }
      if(t-hudT>250){ hudT=t; hud(); } }
    /* --- draw --- */
    if(K.ok(bgI)){ var bh=H, bw=bgI.naturalWidth*bh/bgI.naturalHeight, off=-(cam*.25)%(bw*2); for(var x=off;x<W;x+=bw*2){ c.drawImage(bgI,x,0,bw,bh); c.save(); c.translate(x+bw*2,0); c.scale(-1,1); c.drawImage(bgI,0,0,bw,bh); c.restore(); } }
    c.fillStyle="rgba(0,0,0,.12)"; c.fillRect(0,0,W,H);
    plats.forEach(function(pl){ var x0=pl.x0-cam, x1=pl.x1-cam, y=platY(pl,t); if(x1<-50||x0>W+50) return;
      if(Z){ c.fillStyle="#3f3f46"; c.fillRect(x0,y,x1-x0,H-y); c.fillStyle="#52525b"; c.fillRect(x0,y,x1-x0,10); c.fillStyle="rgba(250,204,21,.8)"; for(var k=x0-((cam*1)%60);k<x1;k+=60) c.fillRect(k,y+28,30,5); return; }
      if(SKY){ var n=Math.max(1,Math.round((x1-x0)/150)), w=(x1-x0)/n; for(var i=0;i<n;i++) at.draw(c,["i1","i2","i3"][(i+Math.floor(pl.x0))%3],x0+w*i+w/2,y+w*.33,w*1.06,w*.75); return; }
      c.fillStyle="#1f1a2e"; c.fillRect(x0+6,y+18,x1-x0-12,H-y); var n2=Math.max(1,Math.round((x1-x0)/120)), w2=(x1-x0)/n2; for(var j=0;j<n2;j++) at.draw(c,sk.plat,x0+w2*j+w2/2,y+22,w2+2,48); });
    pows.forEach(function(pw){ if(pw.got) return; var x=pw.x-cam; if(x<-40||x>W+40) return; var y=pw.type==="pad"?platY(pw.plat,t)-10:pw.y+Math.sin(t/200)*6; at.ds(c,pw.type,x,y,pw.type==="pad"?70:44); });
    coinL.forEach(function(cn){ var x=cn.x-cam; if(x<-30||x>W+30) return; var y=cn.y+(cn.plat.mov?platY(cn.plat,t)-cn.plat.y:0);
      if(cn.got){ var k=(t-cn.got)/300; if(k<1) at.ds(c,sk.coin,x,y-k*40,26*(1-k*.5),1-k); return; }
      if(cn.gem){ c.save(); c.translate(x,y+Math.sin(t/200+cn.x)*3); c.font="24px serif"; c.textAlign="center"; c.textBaseline="middle"; c.globalAlpha=.5+.3*Math.sin(t/150); c.fillStyle="#a5f3fc"; c.beginPath(); c.arc(0,0,16,0,7); c.fill(); c.globalAlpha=1; c.fillText("💎",0,0); c.restore(); return; }
      c.save(); c.translate(x,y); c.scale(Math.abs(Math.cos(t/250+cn.x)),1); at.ds(c,sk.coin,0,0,28); c.restore(); });
    obs.forEach(function(o){ var x=o.x-cam; if(x<-80||x>W+80) return; var y=platY(o.plat,t); c.save(); if(o.hit) c.globalAlpha=.45;
      if(o.fly){ at.ds(c,o.type,x+Math.sin(t/300+o.x)*6,y-87,o.w*1.15,null,o.type==="shuriken"?t/90:0); c.strokeStyle="rgba(239,68,68,.55)"; c.setLineDash([4,6]); c.beginPath(); c.moveTo(x-30,y-62); c.lineTo(x+30,y-62); c.stroke(); }
      else at.ds(c,o.type,x,y-o.h*.5,o.type==="e_oni"?70:o.w*1.1); c.restore(); });
    if(speed>speed0+40||flyT>0){ c.save(); c.strokeStyle="rgba(255,255,255,.35)"; c.lineWidth=2; for(var q=0;q<8;q++){ var ly=(q*97+(t/4|0)*11)%H, lx=((q*173-t*1.2)%W+W)%W; c.beginPath(); c.moveTo(lx,ly); c.lineTo(lx-50,ly); c.stroke(); } c.restore(); }
    if(shakeT>0){ shakeT-=dt; }
    /* khiladi */ var slid=P.sl&&t-P.sl<650&&P.on, fr=P.dead?sk.hurt:slid?sk.slide:!P.on?(P.dj&&t-P.dj<350?sk.dj:sk.jump):sk.run[Math.floor(t/110)%2], vis=!(P.inv&&t-P.inv<900&&Math.floor(t/80)%2);
    if(!P.dead){ var hgt=Math.max(0,groundY-P.y), shs=Math.max(.35,1-hgt/260); c.save(); c.fillStyle="rgba(0,0,0,"+(.28*shs)+")"; c.beginPath(); c.ellipse(P.x,groundY+2,P.h*.42*shs,P.h*.09*shs,0,0,7); c.fill(); c.restore(); } /* v104: parchhai + utarne par dabna (squash) */
    var lq=P.lt&&t-P.lt<160?Math.sin((t-P.lt)/160*Math.PI)*.18:0;
    if(vis){ c.save(); c.translate(P.x,P.y-(slid?P.h*.3:P.h*.55)); if(slid) c.scale(1.15,.6); else if(lq){ c.translate(0,P.h*.55*lq*.6); c.scale(1+lq,1-lq); } if(P.dead) c.rotate((t-P.dead)/200); if(sk.flip) c.scale(-1,1); at.ds(c,fr,0,0,P.h*1.25); c.restore(); }
    if(shield){ c.save(); c.globalAlpha=.35+.15*Math.sin(t/120); c.strokeStyle="#60a5fa"; c.lineWidth=5; c.beginPath(); c.arc(P.x,P.y-P.h*.5,P.h*.7,0,7); c.stroke(); c.restore(); }
    if(Z){ var hx=P.x+horde-40; ["z1","z3","zdog","z2","z4"].forEach(function(n,i){ var xx=hx-i*34, yy=groundY-34+Math.sin(t/140+i)*4; if(xx>-60) at.ds(c,n,xx,yy,n==="z2"?78:64); });
      c.save(); c.fillStyle="rgba(220,38,38,"+Math.max(0,(horde+200)/260)*.35+")"; c.fillRect(0,0,W*.12,H); c.restore(); }
    if(flyT>0){ c.save(); c.font="26px serif"; c.textAlign="center"; c.fillText("🚀",P.x-18,P.y-P.h*.2); c.restore(); }
    texts=texts.filter(function(o){ o.y-=40*dt; o.a-=dt*.9; if(o.a<=0) return false; c.save(); c.globalAlpha=Math.min(1,o.a*1.6); c.font="900 18px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(o.t,o.x,o.y); c.fillStyle="#fde68a"; c.fillText(o.t,o.x,o.y); c.restore(); return true; });
    parts=parts.filter(function(p){ var k=(t-p.t0)/350; if(k>=1) return false; if(p.k==="fire"){ c.save(); c.globalAlpha=1-k; c.fillStyle=k<.4?"#fde047":"#f97316"; c.beginPath(); c.arc(p.x-k*40,p.y+k*20,6*(1-k)+2,0,7); c.fill(); c.restore(); return true; } if(p.k==="dust"){ c.save(); c.globalAlpha=(1-k)*.6; c.fillStyle="#fff"; c.beginPath(); c.arc(p.x-10-k*20,p.y,6+k*10,0,7); c.fill(); c.restore(); } else at.ds(c,"dash",p.x,p.y,60*(1+k),1-k); return true; });
    if(cam<W*1.4&&!done){ c.save(); c.globalAlpha=Math.min(1,(W*1.4-cam)/200)*(.7+.3*Math.sin(t/200)); c.font="900 22px system-ui"; c.textAlign="center"; c.lineWidth=5; c.strokeStyle="rgba(0,0,0,.6)"; c.fillStyle="#fff"; var tx=L("⬆ KOOD · hawa me phir ⬆ = double · ⬇ SLIDE","⬆ JUMP · again mid-air = double · ⬇ SLIDE"); c.strokeText(tx,W/2,H*.3); c.fillText(tx,W/2,H*.3); c.restore(); }
    /* raste ki patti */ var pr=Math.min(1,cam/goal); c.save(); c.fillStyle="rgba(0,0,0,.45)"; c.fillRect(W*.15,8,W*.7,10); c.fillStyle="#facc15"; c.fillRect(W*.15,8,W*.7*pr,10); c.font="900 14px system-ui"; c.fillText("🏁",W*.85+4,20); c.restore(); });
  hud();
  return {hint:function(){ A.toast(L("💡 Khaai se pehle tap · hawa me dobara tap = double kood","💡 Tap before gaps · tap again mid-air to double jump")); }, resize:function(){ var ny=api.H*.78, d=ny-groundY; if(Math.abs(d)>.5){ [plats,obs,coinL,pows,parts].forEach(function(arr){ arr.forEach(function(o){ if(typeof o.y==="number") o.y+=d; }); }); P.y+=d; } groundY=ny; }   /* v115 (Asad: "Bhaago me achanak gir jaate"): screen ki oonchai badle (address bar / Telegram khulna) to zameen + sab cheezein saath khiskein — pehle naya raasta upar ban jata tha aur khiladi neeche gir jata */, wrap:api.w, off:function(){ window.removeEventListener("keydown",key); bt.forEach(function(e){ e.remove(); }); }};
}
var GAME=null;
A.games.bh={open:function(){ kit().then(function(){ var K=window.AGK; SK[1].n=K.L("Aasmaan","Sky"); GAME=GAME||K.make({k:"bh",key:"asb_bh",n:"Bhaago",cls:"bhw",e:"🏃",color:"#ef4444",land:1,news:function(lv){ return lv===4?K.L("Sar ki oonchai par udte khatre — ⬇ SLIDE se neeche se niklo!","Flying hazards at head height — ⬇ SLIDE under them!"):lv===3?K.L("Ab speed tez — khaai badi!","Faster now — bigger gaps!"):""; },logo:"/brand/bn_logo.webp",bg:"/brand/bn_bg.webp",skins:SK,start:start,
  tag:"🏃 "+K.L("⬆ Kood · ⬇ Slide · 🏁 tak bhaago","⬆ Jump · ⬇ Slide · run to the 🏁"),
  how:[K.L("Khiladi khud daudta hai. ⬆ KOOD button = kood, hawa me phir ⬆ = double kood. ⬇ SLIDE = jhuk kar niklo (hawa me dabao to jaldi neeche).","You run on your own. ⬆ JUMP, again mid-air = double jump. ⬇ SLIDE ducks (in the air it drops you fast)."),
       K.L("🧲 Magnet 8 sec · 🚀 Udaan 4 sec hawa me (koi khatra nahi) · 💎 heera = 10 sikke · lagataar sikke = 🔥 bonus.","🧲 Magnet 8s · 🚀 Jetpack 4s in the air (no danger) · 💎 gem = 10 coins · coin streaks = 🔥 bonus."),
       K.L("Khaai me gire ya kaante / dushman se takraye = haar (🛡 Kavach ek baar bachata hai).","Fall in a gap or hit spikes / enemies and you lose (🛡 saves you once)."),
       K.L("🥷 Ninja me dushman ke sar par kood ke maaro · ☁️ Aasmaan me ⬆ pad oonchi kood · 🧟 Zombie me takkar = dheema, bheed paas aati hai.","Stomp ninja enemies · ⬆ pads launch you · 🧟 crashes slow you and the horde gains."),
       K.L("🏁 tak pahuncho = jeet. Zyada sikke = zyada ⭐.","Reach the 🏁 to win. More coins = more ⭐.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
