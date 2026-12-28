/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🃏 Memory Match (v71) — shuru me sab card 1-2 sec dikhte hain, phir palat jaate hain. Do-do palto, jodi milao.
   Level badhe = zyada card (3 jodi → 15 jodi), L10 ke baad ⏰ samay. Lagataar jodi = COMBO. 👁 Jhaanko booster. Data: "asb_mm". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"back":[0,0,132,150],"apple":[134,0,131,150],"cat":[267,0,125,150],"rocket":[394,0,129,150],"sun":[525,0,135,150],"star":[662,0,150,148],"heart":[814,0,150,150],"car":[0,152,147,150],"fish":[149,152,149,150],"flower":[300,152,148,150],"ice":[450,152,144,150],"ball":[596,152,142,150],"guitar":[740,152,138,150],"house":[880,152,141,150],"moon":[0,304,143,150],"tree":[145,304,140,150],"crown":[287,304,137,150],"cake":[426,304,135,150],"umb":[563,304,137,150],"fly":[702,304,140,150],"c_teal":[844,304,150,148],"c_white":[0,456,150,149],"sq_cream":[152,456,149,150],"sq_yel":[303,456,148,150],"shuffle":[453,456,150,117],"bulb":[605,456,142,150],"coin":[749,456,150,146],"spark":[0,608,140,150]};
var FACES=["apple","mango","banana","grapes","melon","cat","dog","panda","lion","rabbit","car","rocket","star","heart","crown"];   /* v74: nayi card tasveerein */
var F2={"back":[0,0,147,200],"apple":[149,0,146,200],"mango":[297,0,147,200],"banana":[446,0,147,200],"grapes":[595,0,147,200],"melon":[744,0,146,200],"cat":[892,0,146,200],"dog":[1040,0,146,200],"panda":[1188,0,141,200],"lion":[1331,0,141,200],"rabbit":[1474,0,141,200],"car":[1617,0,141,200],"rocket":[1760,0,152,200],"star":[0,202,152,200],"heart":[154,202,152,200],"crown":[308,202,152,200]};
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_mem.webp?v=1",F), a2=K.atlas("/brand/ag_mem2.webp?v=1",F2), SND=api.SND, L=api.L, R=api.rng;
  var pairs=lv<=1?3:lv<=2?4:lv<=4?6:lv<=6?8:lv<=9?10:lv<=20?12:15, cols=pairs<=3?3:pairs<=4?4:pairs<=8?4:pairs<=12?4:5;
  /* v95 round 3: 💣 bomb card (L6+, kabhi kabhi) — palto to baaki card ghoom kar jagah badal lete hain · 🌟 sunehri jodi (L3+) = +200 aur ⏰ +8 ·
     L15+ har 4 galti par card ghoomte hain · card ghoom kar nayi jagah jaate hain, piche ki chamak, jodi par sitaare · ⏰ +15 sec booster */
  var bomb=lv>=6&&R()<.55?1:0, rows=Math.ceil((pairs*2+bomb)/cols), miss=0, stars=[];
  var time=lv>=10?Math.round(pairs*5.5+20-Math.min(25,(lv-10))):0, left=time, cards=[], open=[], moves=0, combo=0, best=0, done=false, lock=true, BO=api.bo({peek:2,time:time?1:0}), peekT=0, score=0;
  var pool=FACES.slice(); for(var k=pool.length-1;k>0;k--){ var j=Math.floor(R()*(k+1)), t=pool[k]; pool[k]=pool[j]; pool[j]=t; }
  var list=[]; for(var i=0;i<pairs;i++){ list.push(pool[i%pool.length]); list.push(pool[i%pool.length]); }
  for(k=list.length-1;k>0;k--){ j=Math.floor(R()*(k+1)); t=list[k]; list[k]=list[j]; list[j]=t; }
  if(bomb){ list.splice(Math.floor(R()*(list.length+1)),0,"BOMB"); }
  var goldF=lv>=3?pool[Math.floor(R()*Math.min(pairs,pool.length))]:null;
  list.forEach(function(f,i){ cards.push({f:f,i:i,up:1,gone:0,flip:1,shake:0,gold:f===goldF}); });
  var cw, ch, ox, oy;
  function layout(){ var gap=8, w=(api.W-16-gap*(cols-1))/cols, h=(api.H-16-gap*(rows-1))/rows; cw=Math.min(w,h/1.25); ch=cw*1.25; ox=(api.W-(cw*cols+gap*(cols-1)))/2; oy=(api.H-(ch*rows+gap*(rows-1)))/2; cards.forEach(function(c){ c.tx=ox+(c.i%cols)*(cw+gap); c.ty=oy+Math.floor(c.i/cols)*(ch+gap); if(c.x==null||!c.mv){ c.x=c.tx; c.y=c.ty; } }); }
  function shuffleHidden(){ var hid=cards.filter(function(c){ return !c.gone&&!c.up; }), idx=hid.map(function(c){ return c.i; });
    for(var k=idx.length-1;k>0;k--){ var j=Math.floor(Math.random()*(k+1)), t=idx[k]; idx[k]=idx[j]; idx[j]=t; } hid.forEach(function(c,n){ c.i=idx[n]; c.mv=1; }); layout(); SND.play("whoosh"); }
  layout();
  var prev=Math.max(900,2200-lv*80); setTimeout(function(){ cards.forEach(function(c){ c.up=0; }); SND.play("whoosh"); lock=false; },prev);
  function hud(){ var it=[["Level",api.lv],[L("Chaal","Moves"),moves],[L("Jodi","Pairs"),cards.filter(function(c){ return c.gone&&c.f!=="BOMB"; }).length/2+"/"+pairs]]; if(time) it.push(["⏰",Math.ceil(left)]); api.hud(it);
    api.boosters([{k:"peek",e:"👁",n:L("Jhaanko","Peek"),c:BO.peek,fn:function(){ if(done||lock||BO.peek<=0) return; BO.peek--; peekT=1.2; cards.forEach(function(c){ if(!c.gone) c.up=1; }); lock=true; SND.play("whoosh");
      setTimeout(function(){ cards.forEach(function(c){ if(!c.gone&&open.indexOf(c)<0) c.up=0; }); lock=false; },1200); hud(); }}].concat(time?[{k:"time",e:"⏰",n:"+15s",c:BO.time,fn:function(){ if(done||BO.time<=0) return; BO.time--; left+=15; SND.play("coin"); A.toast("⏰ +15 sec"); hud(); }}]:[])); }
  function tap(c){ if(lock||done||c.gone||c.up) return; c.up=1; SND.play("click");
    if(c.f==="BOMB"){ lock=true; SND.play("bad"); SND.vib(80); A.toast("💣 "+L("Bomb! Card ghoom gaye","Bomb! Cards shuffled")+(time?" · ⏰ -5":"")); if(time) left=Math.max(1,left-5);
      setTimeout(function(){ c.gone=performance.now(); open.forEach(function(o){ o.up=0; }); open=[]; shuffleHidden(); setTimeout(function(){ lock=false; hud(); },500); },600); return; }
    open.push(c);
    if(open.length===2){ moves++; lock=true; var a=open[0], b=open[1];
      if(a.f===b.f){ combo++; best=Math.max(best,combo); score+=100+combo*20; if(a.gold){ score+=200; if(time) left+=8; setTimeout(function(){ A.toast("🌟 "+L("Sunehri jodi! +200","Golden pair! +200")+(time?" · ⏰ +8":"")); SND.play("star"); },360); }
        [a,b].forEach(function(o){ for(var q=0;q<10;q++) stars.push({x:o.x+cw/2,y:o.y+ch/2,vx:(Math.random()-.5)*260,vy:-Math.random()*260-40,l:1,g:a.gold}); }); setTimeout(function(){ a.gone=b.gone=performance.now(); open=[]; lock=false; SND.play(combo>=3?"combo":"ok"); SND.vib(15); if(combo>=2) A.toast("🔥 COMBO x"+combo); hud(); fin(); },350); }
      else { combo=0; miss++; if(lv>=15&&miss%4===0) setTimeout(function(){ A.toast("🔀 "+L("4 galti — card ghoom rahe hain!","4 misses — cards shuffle!")); shuffleHidden(); },900); setTimeout(function(){ a.shake=b.shake=performance.now(); SND.play("bad"); },300); setTimeout(function(){ a.up=b.up=0; open=[]; lock=false; hud(); },850); }
      hud(); } }
  function fin(){ if(cards.every(function(c){ return c.gone||c.f==="BOMB"; })){ done=true; var st=moves<=pairs*1.5?3:moves<=pairs*2.2?2:1; setTimeout(function(){ api.win(st,score+(time?Math.ceil(left)*10:0)); },500); } }
  api.cv.addEventListener("pointerdown",function(e){ var p=api.pt(e); for(var i=0;i<cards.length;i++){ var c=cards[i]; if(p[0]>=c.x&&p[0]<=c.x+cw&&p[1]>=c.y&&p[1]<=c.y+ch){ tap(c); return; } } });
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    if(time&&!done&&!lock){ left-=dt; if(left<=0){ left=0; done=true; api.lose(L("Samay khatam","Time's up")); } if(Math.floor(left)!==Math.floor(left+dt)) hud(); }
    cards.forEach(function(cd){ if(cd.mv){ cd.x+=(cd.tx-cd.x)*Math.min(1,dt*7); cd.y+=(cd.ty-cd.y)*Math.min(1,dt*7); if(Math.abs(cd.tx-cd.x)<.5&&Math.abs(cd.ty-cd.y)<.5){ cd.x=cd.tx; cd.y=cd.ty; cd.mv=0; } }
      var target=cd.up?1:0; cd.flip+=(target-cd.flip)*Math.min(1,dt*12); var sx=Math.abs(cd.flip*2-1), face=cd.flip>.5;
      if(cd.gone){ var k=(t-cd.gone)/400; if(k>1) return; c.save(); c.globalAlpha=1-k; c.translate(cd.x+cw/2,cd.y+ch/2); c.scale(1+k*.3,1+k*.3); a2.draw(c,cd.f,0,0,cw*.98,ch*.98); c.restore();
        if(k<.6) at.ds(c,"spark",cd.x+cw/2,cd.y+ch/2,cw*(.6+k),1-k/.6); return; }
      var sh=cd.shake&&t-cd.shake<300?Math.sin((t-cd.shake)/25)*6:0;
      var lift=Math.sin(Math.max(0,Math.min(1,cd.flip))*Math.PI); /* v104: palatte waqt card upar uthta hai (asli card jaisa), chhaya door jaati hai */
      c.save(); c.fillStyle="rgba(0,0,0,"+(.18+.12*lift)+")"; c.beginPath(); c.ellipse(cd.x+cw/2+sh+lift*6,cd.y+ch*1.0+lift*8,cw*.42*Math.max(.3,sx),ch*.06+lift*4,0,0,7); c.fill(); c.restore();
      c.save(); c.translate(cd.x+cw/2+sh,cd.y+ch/2-lift*ch*.08); c.scale(Math.max(.04,sx)*(1+lift*.1),1+lift*.1); c.fillStyle="rgba(0,0,0,.3)"; c.fillRect(-cw/2+3,-ch/2+6,cw-6,ch-4);
      if(face&&cd.f==="BOMB"){ c.fillStyle="#1f2937"; c.beginPath(); if(c.roundRect) c.roundRect(-cw/2,-ch/2,cw,ch,cw*.12); else c.rect(-cw/2,-ch/2,cw,ch); c.fill(); c.font=Math.round(cw*.55)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("💣",0,0); }
      else a2.draw(c,face?cd.f:"back",0,0,cw,ch);
      if(face&&cd.gold){ c.save(); c.globalAlpha=.55+.3*Math.sin(t/170); c.strokeStyle="#facc15"; c.lineWidth=4; c.strokeRect(-cw/2+2,-ch/2+2,cw-4,ch-4); c.restore(); }
      if(!face){ var sp=((t/1400+cd.i*.13)%1.6)-.3; c.save(); c.globalAlpha=.18; c.fillStyle="#fff"; c.beginPath(); c.moveTo(-cw/2+sp*cw*1.4,-ch/2); c.lineTo(-cw/2+sp*cw*1.4+cw*.22,-ch/2); c.lineTo(-cw/2+sp*cw*1.4-cw*.1,ch/2); c.lineTo(-cw/2+sp*cw*1.4-cw*.32,ch/2); c.closePath(); c.fill(); c.restore(); }
      c.restore(); });
    stars=stars.filter(function(p){ p.vy+=500*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.l-=dt*1.3; if(p.l<=0) return false; c.save(); c.globalAlpha=p.l; c.fillStyle=p.g?"#facc15":"#fff7ae"; c.beginPath(); c.arc(p.x,p.y,2+p.l*3,0,7); c.fill(); c.restore(); return true; }); });
  hud();
  return {hint:function(){ if(done||lock) return; var up=open[0]; var m=up?cards.filter(function(c){ return c!==up&&!c.gone&&c.f===up.f; })[0]:null;
      if(!m){ var by={}; cards.forEach(function(c){ if(!c.gone){ (by[c.f]=by[c.f]||[]).push(c); } }); var k=Object.keys(by)[0]; if(!k) return; m=by[k][0]; }
      m.shake=performance.now(); SND.play("tick"); }, resize:layout, wrap:api.w};
}
var GAME=null;
A.games.mm={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"mm",key:"asb_mm",n:"Memory Match",cls:"mmw",e:"🃏",color:"#a855f7",logo:"/brand/mm_logo.webp",bg:"/brand/mm_bg.webp",start:start,
  tag:"🃏 "+K.L("Yaad rakho, jodi milao","Remember and match pairs"),
  how:[K.L("Shuru me saare card thodi der dikhte hain — yaad rakho!","All cards show for a moment at the start — remember them!"),
       K.L("Do card palto. Same = jodi gayab. Alag = wapas palat jaate hain.","Flip two cards. Same = gone. Different = they flip back."),
       K.L("Kam chaal = zyada ⭐. Lagataar jodi = 🔥 COMBO (zyada score).","Fewer moves = more ⭐. Matches in a row = 🔥 COMBO."),
       K.L("💣 Bomb card palta = baaki card ghoom jaate hain. 🌟 Sunehri jodi = +200.","💣 A bomb card shuffles the rest. 🌟 Golden pair = +200."),
       K.L("Level 10 se ⏰ samay. 👁 Jhaanko = sab card 1 sec ke liye dikhao.","From level 10 there's a ⏰ timer. 👁 Peek shows all cards briefly.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
