/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🗼 Stack Tower (v71) — idhar-udhar chalta 3D dabba, tap = girao. Bahar nikla hissa kat kar gir jaata hai. Bilkul seedha = PERFECT
   (5 perfect lagataar = dabba wapas bada). Level = itni oonchai tak pahuncho; har level tez aur patla. Data sirf phone: "asb_st". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
function start(api,lv){ var AS=window.AGK.atlas("/brand/ag_stack.webp?v=1",{"sky":[0,0,318,1100],"s7":[320,0,240,220],"s5":[562,0,240,216],"s3":[804,0,240,215],"s1":[1046,0,240,214],"s6":[1288,0,240,205],"s4":[1530,0,240,204],"s0":[1772,0,240,203],"s2":[0,1102,240,203]}), SND=api.SND, L=api.L, goal=Math.min(80,10+lv*2), speed=1+Math.min(1.6,lv*.04), base0=Math.max(.45,.7-lv*.006);
  var W0, BH, D, tower=[], cur, cut=[], perfect=0, perf=0, score=0, camY=0, done=false, hue=(lv*37)%360, sparks=[], txt=null;
  /* v95 round 3: 🐢 Dheema (agle 5 dabbe aadhi speed) · 🎯 Seedha (agla dabba khud PERFECT) · har 10wi manzil 💰 sunehra dabba (PERFECT = +100) ·
     perfect par lehar, girte tukde ghoomte hain, halka jhatka, manzil ke nishaan */
  var BO=api.bo({slow:1,auto:1}), slowN=0, autoOn=false, rings=[], shake=0;
  function layout(){ W0=Math.min(api.W*.62,320); BH=Math.max(20,Math.min(34,api.H/22)); D=BH*.9; }
  layout();
  tower.push({x:api.W/2-W0*base0/2,w:W0*base0,h:hue});
  function next(){ var top=tower[tower.length-1], dir=tower.length%2?1:-1; cur={x:dir>0?-top.w:api.W,w:top.w,dir:dir,h:(hue+tower.length*9)%360,v:(160+lv*6)*speed*(api.W/400)}; if(lv>=6) cur.v*=.75+api.rng()*.7; if(lv>=12) cur.wob=1;
    if(tower.length%10===0) cur.gold=1; if(slowN>0){ cur.v*=.5; slowN--; } }   /* v72: speed badalti hai (net search: Stack/Spark Stack) */
  next();
  function hud(){ api.hud([["Level",api.lv],[L("Oonchai","Height"),(tower.length-1)+" / "+goal],["⭐ PERFECT",perf],["Score",score]]);
    api.boosters([{k:"slow",e:"🐢",n:L("Dheema","Slow"),c:BO.slow,on:slowN>0,fn:function(){ if(BO.slow>0&&!slowN&&!done){ BO.slow--; slowN=5; if(cur) cur.v*=.5; SND.play("whoosh"); hud(); } }},
      {k:"auto",e:"🎯",n:L("Seedha","Exact"),c:BO.auto,on:autoOn,fn:function(){ if(BO.auto>0&&!autoOn&&!done){ BO.auto--; autoOn=true; SND.play("tick"); A.toast("🎯 "+L("Agla dabba bilkul seedha girega","Next block drops exactly")); hud(); } }}]); }
  function drop(){ if(done||!cur) return; var top=tower[tower.length-1]; if(autoOn){ cur.x=top.x; autoOn=false; hud(); } var x0=Math.max(cur.x,top.x), x1=Math.min(cur.x+cur.w,top.x+top.w), ov=x1-x0;
    if(ov<=2){ done=true; cut.push({x:cur.x,w:cur.w,y:tower.length,h:cur.h,vy:0,vx:cur.dir*40}); cur=null; SND.play("bad"); SND.vib(100); setTimeout(function(){ api.lose(L("Dabba gir gaya","The block fell")); },700); return; }
    var off=Math.abs(cur.x-top.x);
    if(off<Math.max(4,top.w*.04)){ perfect++; perf++; SND.play(perfect>=3?"combo":"star"); txt={s:cur.gold?"💰 +100 PERFECT":perfect>=3?"PERFECT x"+perfect:"PERFECT!",t:performance.now()}; score+=20+perfect*5+(cur.gold?100:0); if(cur.gold) SND.play("coin");
      rings.push({x:top.x+top.w/2,w:top.w,i:tower.length,t:0});
      var w=top.w; if(perfect>=5){ w=Math.min(W0*base0,top.w*1.15); perfect=0; SND.play("coin"); }
      tower.push({x:top.x-(w-top.w)/2,w:w,h:cur.h,gold:cur.gold}); for(var i=0;i<12;i++) sparks.push({x:top.x+Math.random()*top.w,y:tower.length,vy:-Math.random()*3,vx:(Math.random()-.5)*4,l:1}); }
    else { perfect=0; SND.play("thud"); score+=10; shake=.18; var lo=cur.x<x0?{x:cur.x,w:x0-cur.x}:{x:x1,w:cur.x+cur.w-x1}; cut.push({x:lo.x,w:lo.w,y:tower.length,h:cur.h,vy:0,vx:(cur.x<x0?-1:1)*60}); tower.push({x:x0,w:ov,h:cur.h,gold:cur.gold}); }
    SND.vib(12); hud();
    if(tower.length-1>=goal){ done=true; cur=null; var st=perf>=goal*.35?3:perf>=goal*.15?2:1; setTimeout(function(){ api.win(st,score); },500); return; } next(); }
  api.cv.addEventListener("pointerdown",function(){ drop(); });
  function block(c,x,y,w,h,gold){ var sy=y; if(gold) h=45; var fg=c.createLinearGradient(0,sy,0,sy+BH); fg.addColorStop(0,"hsl("+h+","+(gold?95:82)+"%,"+(gold?62:62)+"%)"); fg.addColorStop(1,"hsl("+h+","+(gold?90:78)+"%,"+(gold?40:46)+"%)"); c.fillStyle=fg; c.fillRect(x,sy,w,BH);
    c.fillStyle="hsl("+h+","+(gold?100:85)+"%,"+(gold?78:74)+"%)"; c.beginPath(); c.moveTo(x,sy); c.lineTo(x+D*.6,sy-D*.5); c.lineTo(x+w+D*.6,sy-D*.5); c.lineTo(x+w,sy); c.closePath(); c.fill();
    c.fillStyle="hsl("+h+",75%,42%)"; c.beginPath(); c.moveTo(x+w,sy); c.lineTo(x+w+D*.6,sy-D*.5); c.lineTo(x+w+D*.6,sy+BH-D*.5); c.lineTo(x+w,sy+BH); c.closePath(); c.fill();
    c.fillStyle="rgba(255,255,255,.25)"; c.fillRect(x,sy,w,3); c.fillStyle="rgba(0,0,0,.12)"; c.fillRect(x,sy+BH-3,w,3);
    /* v101 (Asad: realistic): har manzil par khidkiyan — kuch jalti, kuch band (asli imaarat jaisi) */
    if(w>18&&BH>12){ var nw=Math.max(1,Math.floor(w/22)), ww_=Math.min(10,w/nw*.42), wh_=BH*.42, sd_=Math.floor(x*.37+sy*.11);
      for(var wi=0;wi<nw;wi++){ var wx_=x+(wi+.5)*w/nw-ww_/2, lit=((wi*7+sd_)%5)<2; c.fillStyle=lit?"rgba(255,236,160,.92)":"rgba(20,30,60,.38)"; c.fillRect(wx_,sy+BH*.28,ww_,wh_); c.fillStyle="rgba(255,255,255,.35)"; c.fillRect(wx_,sy+BH*.28,ww_,1.5); } }
    if(gold){ c.save(); c.globalAlpha=.45+.25*Math.sin(performance.now()/180); c.fillStyle="#fff7cc"; c.fillRect(x+w*.1,sy+3,w*.25,BH*.3); c.restore(); } }
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    if(window.AGK.ok(AS.img)){ var sf=AS.F.sky, sh=Math.max(api.H,api.W*sf[3]/sf[2]), up=Math.min(sh-api.H,camY*.25); c.save(); c.globalAlpha=.9; c.drawImage(AS.img,sf[0]+4,sf[1]+4,sf[2]-8,sf[3]-8,0,api.H-sh+up,api.W,sh); c.restore(); }   /* v74: aasmaan — upar jao to taare */
    var baseY=api.H-BH*3, want=Math.max(0,(tower.length-8)*BH); camY+=(want-camY)*Math.min(1,dt*4);
    function Y(i){ return baseY-i*BH+camY; }
    shake=Math.max(0,shake-dt); c.save(); if(shake>0) c.translate((Math.random()-.5)*shake*24,(Math.random()-.5)*shake*14);
    if(cur){ cur.x+=cur.v*cur.dir*dt*(cur.wob?1+.55*Math.sin(performance.now()*.0035+tower.length):1); if(cur.x<-cur.w*.2&&cur.dir<0) cur.dir=1; if(cur.x+cur.w>api.W+cur.w*.2&&cur.dir>0) cur.dir=-1; }
    /* neev */ c.fillStyle="rgba(0,0,0,.35)"; c.fillRect(api.W/2-W0*.45,Y(0)+BH,W0*.9,api.H);
    for(var i=0;i<tower.length;i++){ var b=tower[i], y=Y(i); if(y>api.H+BH||y<-BH*2) continue; block(c,b.x,y,b.w,b.h,b.gold);
      if(i&&i%10===0){ c.save(); c.font="800 11px system-ui"; c.fillStyle="rgba(255,255,255,.8)"; c.textAlign="right"; c.fillText(i+"",b.x-6,y+BH*.7); c.restore(); } }
    if(cur){ var top_=tower[tower.length-1], cy_=Y(tower.length); c.save(); c.globalAlpha=.22; c.fillStyle="#000"; c.fillRect(Math.max(cur.x,top_.x),cy_+BH,Math.max(0,Math.min(cur.x+cur.w,top_.x+top_.w)-Math.max(cur.x,top_.x)),5); c.restore(); block(c,cur.x,cy_,cur.w,cur.h,cur.gold);
      if(autoOn){ c.save(); c.strokeStyle="rgba(255,255,255,.85)"; c.setLineDash([6,5]); c.strokeRect(top_.x,cy_,top_.w,BH); c.restore(); } }
    rings=rings.filter(function(r){ r.t+=dt*1.8; if(r.t>=1) return false; var y=Y(r.i)+BH*.5; c.save(); c.globalAlpha=1-r.t; c.strokeStyle="#fff7ae"; c.lineWidth=3; c.beginPath(); c.ellipse(r.x,y,r.w*(.55+r.t*.6),BH*(.6+r.t*1.4),0,0,7); c.stroke(); c.restore(); return true; });
    cut=cut.filter(function(k){ k.vy+=900*dt; k.x+=k.vx*dt; k.yy=(k.yy||Y(k.y))+k.vy*dt; k.r=(k.r||0)+(k.vx>0?1:-1)*dt*2.2; c.save(); c.globalAlpha=.85; c.translate(k.x+k.w/2,k.yy+BH/2); c.rotate(k.r); block(c,-k.w/2,-BH/2,k.w,k.h); c.restore(); return k.yy<api.H+60; });
    sparks=sparks.filter(function(s){ s.l-=dt*1.5; s.x+=s.vx; s.yy=(s.yy||Y(s.y))+s.vy; c.save(); c.globalAlpha=Math.max(0,s.l); c.fillStyle="#fff7ae"; c.fillRect(s.x,s.yy,4,4); c.restore(); return s.l>0; });
    if(txt){ var k=(t-txt.t)/800; if(k>=1) txt=null; else { c.save(); c.globalAlpha=1-k; c.font="900 "+Math.round(30+k*8)+"px system-ui"; c.textAlign="center"; c.lineWidth=5; c.strokeStyle="rgba(0,0,0,.5)"; c.strokeText(txt.s,api.W/2,api.H*.25-k*30); c.fillStyle="#ffd24a"; c.fillText(txt.s,api.W/2,api.H*.25-k*30); c.restore(); } }
    /* goal line */ var gy=Y(goal); if(gy>-10&&gy<api.H){ c.save(); c.strokeStyle="rgba(255,255,255,.8)"; c.setLineDash([10,8]); c.lineWidth=2; c.beginPath(); c.moveTo(0,gy); c.lineTo(api.W,gy); c.stroke(); c.font="800 13px system-ui"; c.fillStyle="#fff"; c.fillText("🏁 "+goal,8,gy-6); c.restore(); } c.restore(); });
  hud(); api.hideHint(); if(lv>=10&&lv%10===0) setTimeout(function(){ A.toast("💰 "+L("Har 10wi manzil sunehri — PERFECT = +100","Every 10th floor is gold — PERFECT = +100")); },500);
  return {resize:layout, wrap:api.w};
}
var GAME=null;
A.games.st={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"st",key:"asb_st",news:function(lv){ return lv===4?K.L("Har block ki speed ab alag!","Every block has its own speed now!"):lv===5?K.L("Block beech me tez-dheema hota hai — dhyan se!","Blocks speed up and slow down mid-way!"):""; },n:"Stack Tower",cls:"stw",e:"🗼",color:"#3b82f6",logo:"/brand/st_logo.webp",bg:"/brand/st_bg.webp",start:start,
  tag:"🗼 "+K.L("Tap karo, sabse ooncha minar banao","Tap to build the tallest tower"),
  how:[K.L("Dabba idhar-udhar chalta hai — sahi waqt par tap karo.","The block slides — tap at the right moment."),
       K.L("Neeche wale se bahar nikla hissa kat jaata hai, dabba patla ho jaata hai.","The overhang is cut off and the block gets thinner."),
       K.L("Bilkul seedha = ⭐ PERFECT. 5 perfect lagataar = dabba wapas bada.","Exact drop = ⭐ PERFECT. 5 in a row grows it back."),
       K.L("🐢 Dheema aur 🎯 Seedha power dukaan se. 💰 Har 10wi manzil par PERFECT = +100.","🐢 Slow and 🎯 Exact powers from the shop. 💰 PERFECT on every 10th floor = +100."),
       K.L("🏁 line tak pahuncho = level paar. Zyada PERFECT = zyada star.","Reach the 🏁 line to clear. More perfects = more stars.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
