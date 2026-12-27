/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🔪 Chaku Nishana (v71) — ghoomte nishane par chaku phenko (tap). Chaku chaku se takraya = haar. Saare chaku lage = level paar.
   Seb (🍎) par lage = bonus. Har 5th level BOSS (patthar) — tootne ka dhamaka. Ghoomna har level alag (ulta, tez, ruk-ruk ke).
   Chaku skin: steel → sona (L5) → laal (L15) → lakdi (L30). Data sirf phone: localStorage "asb_cn". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"t_wood":[0,0,255,260],"t_cheese":[257,0,256,260],"t_melon":[515,0,260,254],"t_stone":[0,262,253,260],"k_steel":[255,262,81,260],"k_gold":[338,262,81,260],"k_red":[421,262,80,260],"k_wood":[503,262,84,260],"apple":[589,262,242,260],"brk1":[0,524,260,249],"brk2":[262,524,260,216],"spark":[524,524,260,244]};
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_knife.webp?v=1",F), R=api.rng, SND=api.SND, L=api.L;
  var boss=api.boss||api.hard, tg=boss?"t_stone":["t_wood","t_cheese","t_melon"][Math.floor((api.lv-1)/3)%3];
  var s=JSON.parse(localStorage.getItem("asb_cn")||"{}"), maxLv=s.lv||1, kn=maxLv>=30?"k_wood":maxLv>=15?"k_red":maxLv>=5?"k_gold":"k_steel";
  var total=Math.min(12,5+Math.floor(lv/3)+(boss?2:0)), left=total, stuck=[], apples=[], ang=0, spd=1.6+Math.min(2.6,lv*.06), dir=1, flying=null, done=false, hitApples=0, slow=0, BO=api.bo({slow:2});
  var pre=Math.min(4,Math.floor(lv/4)); for(var i=0;i<pre;i++) stuck.push({a:R()*Math.PI*2,pre:1});
  var na=Math.min(3,1+Math.floor(R()*2)+(lv>8?1:0)); for(i=0;i<na;i++){ var a=R()*Math.PI*2; if(stuck.every(function(k){ return Math.abs(diff(k.a,a))>.4; })) apples.push({a:a,hit:0}); }
  var mode=lv<4?0:lv%3; /* 0 seedha, 1 ulta-palta, 2 ruk-ruk */
  function diff(a,b){ var d=(a-b)%(Math.PI*2); if(d>Math.PI) d-=Math.PI*2; if(d<-Math.PI) d+=Math.PI*2; return d; }
  function hud(){ api.hud([["Level",api.lv+(boss?" 👑":"")],[L("Chaku","Knives"),left],["🍎",hitApples]]);
    api.boosters([{k:"slow",e:"🐢",n:L("Dheema","Slow"),c:BO.slow,on:slow>0,fn:function(){ if(BO.slow>0&&!slow){ BO.slow--; slow=4; hud(); SND.play("whoosh"); } }}]); }
  var R0, cx, cy, kl;
  function layout(){ R0=Math.max(30,Math.min(api.W,api.H)*.26); cx=api.W/2; cy=api.H*.34; kl=R0*.9; }
  layout();
  var shake=0, pieces=[], t0=performance.now();
  function throwK(){ if(done||flying||left<=0) return; flying={y:api.H-kl*.7,v:-api.H*3.2}; left--; SND.play("whoosh"); SND.vib(8); hud(); }
  api.cv.addEventListener("pointerdown",function(){ throwK(); });
  api.loop(function(dt,t){ var c=api.c, T=(t-t0)/1000; c.clearRect(0,0,api.W,api.H);
    var sp=spd*(slow>0?.4:1); if(slow>0) slow=Math.max(0,slow-dt);
    if(mode===1&&Math.floor(T/2.2)%2) dir=-1; else if(mode===1) dir=1;
    var m=mode===2?(.35+Math.abs(Math.sin(T*1.3))):1; if(!done) ang+=sp*dir*m*dt;
    if(flying){ flying.y+=flying.v*dt; var hitY=cy+R0;
      if(flying.y<=hitY){ var a=Math.PI/2-ang; /* chaku neeche se aata hai → nishane ke frame me angle */
        var bad=stuck.some(function(k){ return Math.abs(diff(k.a,a))<.2; });
        if(bad){ done=true; flying={y:hitY,v:0,fall:1,vx:(Math.random()-.5)*300,vy:-200,r:0}; SND.play("clang"); SND.vib(120); shake=.5; setTimeout(function(){ api.lose(L("Chaku chaku se takra gaya","Knife hit a knife")); },700); }
        else { stuck.push({a:a}); apples.forEach(function(p){ if(!p.hit&&Math.abs(diff(p.a,a))<.22){ p.hit=t; hitApples++; SND.play("coin"); } }); flying=null; SND.play("thud"); shake=.12; hud();
          if(left<=0){ done=true; SND.play(boss?"combo":"ok"); for(var i=0;i<14;i++) pieces.push({x:cx,y:cy,vx:(Math.random()-.5)*600,vy:-Math.random()*600-100,r:Math.random()*6,vr:(Math.random()-.5)*10,n:i%2?"brk1":"brk2"});
            setTimeout(function(){ api.win(hitApples>=2?3:hitApples>=1?2:1,(total*10)+hitApples*50+(boss?100:0),boss?"👑 BOSS":""); },900); } } } }
    var sx=shake>0?(Math.random()-.5)*shake*30:0, sy=shake>0?(Math.random()-.5)*shake*30:0; shake=Math.max(0,shake-dt);
    c.save(); c.translate(sx,sy);
    if(!(done&&left<=0&&pieces.length)){
      c.save(); c.translate(cx,cy); c.rotate(ang);
      stuck.forEach(function(k){ c.save(); c.rotate(k.a-Math.PI/2); at.draw(c,kn,0,R0+kl*.32,kl*.3,kl); c.restore(); });
      apples.forEach(function(p){ if(p.hit&&t-p.hit>400) return; c.save(); c.rotate(p.a-Math.PI/2); var k=p.hit?(t-p.hit)/400:0; at.ds(c,"apple",0,R0+R0*.16+k*40,R0*.36*(1+k),1-k); c.restore(); });
      at.draw(c,tg,0,0,R0*2.15); c.restore(); }
    pieces=pieces.filter(function(p){ p.vy+=1500*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.r+=p.vr*dt; at.ds(c,p.n,p.x,p.y,R0*.7,null,p.r); return p.y<api.H+100; });
    c.restore();
    if(flying){ if(flying.fall){ flying.vy+=1500*dt; flying.x=(flying.x||0)+flying.vx*dt; flying.y+=flying.vy*dt; flying.r+=dt*12; at.draw(c,kn,cx+flying.x,flying.y,kl*.3,kl,null,flying.r); }
      else at.draw(c,kn,cx,flying.y,kl*.3,kl); }
    else if(!done&&left>0) at.draw(c,kn,cx,api.H-kl*.7,kl*.3,kl);
    /* bache chaku */
    for(var i=0;i<total;i++){ c.save(); c.globalAlpha=i<left?1:.25; at.draw(c,kn,18,api.H-20-i*22,10,34,null,Math.PI/2); c.restore(); } });
  hud();
  return {hint:function(){ slow=Math.max(slow,2); SND.play("tick"); A.toast(L("🐢 2 sec dheema","🐢 Slowed for 2s")); }, resize:layout, wrap:api.w};
}
var GAME=null;
A.games.cn={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"cn",key:"asb_cn",n:"Chaku Nishana",cls:"cnw",e:"🔪",color:"#b45309",logo:"/brand/cn_logo.webp",bg:"/brand/cn_bg.webp",start:start,
  tag:"🔪 "+K.L("Tap karo, chaku phenko — chaku par mat maarna!","Tap to throw — don't hit another knife!"),
  how:[K.L("Screen par kahin bhi tap = chaku upar ghoomte nishane me.","Tap anywhere to throw a knife into the spinning target."),
       K.L("Pehle se lage chaku ko chhua = haar. Saare chaku lag gaye = level paar.","Touching a stuck knife = fail. Land them all to clear."),
       K.L("🍎 seb par lagao = bonus star. Har 5th level 👑 BOSS (patthar).","Hit 🍎 apples for stars. Every 5th level is a 👑 boss."),
       K.L("🐢 booster nishana dheema karta hai. Level badhne par naye chaku (sona, laal, lakdi) khulte hain.","🐢 slows the target. New knife skins unlock as you level up.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
