/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🛠 Kaam Wala (v71) — blueprint ke Chef Master + Car Mechanic + House Builder ek game me (3 duniya, kaam alag).
   👨‍🍳 Chef: grahak jo maange wo khaana jaldi do · 🔧 Mechanic: kharab hissa dekho, pehle sahi auzaar phir naya hissa · 🏠 Ghar: naksha dekh kar sahi kram me banao.
   Har kaam ka samay (⏳). Samay khatam = ek ❤️ gaya. 3 ❤️ gaye = haar. Saare kaam = level paar. Data sirf phone: localStorage "asb_kw". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"stove":[0,0,130,99],"tandoor":[132,0,130,114],"board":[264,0,130,94],"bell":[396,0,130,116],"plate":[528,0,130,71],"dough":[660,0,130,89],"roti":[792,0,130,84],"burnt":[0,118,130,85],"dal":[132,118,130,87],"rice":[264,118,130,76],"samosa":[396,118,130,101],"burger":[528,118,130,120],"pizza":[660,118,130,101],"lassi":[792,118,91,130],"chai":[885,118,130,123],"face1":[0,250,102,130],"face2":[104,250,130,119],"face3":[236,250,117,130],"naan":[355,250,130,60],"timer":[487,250,130,104],"car":[619,250,130,61],"tyre":[751,250,126,130],"tyre_bad":[879,250,130,112],"engine":[0,382,130,123],"engine_bad":[132,382,130,124],"battery":[264,382,130,107],"battery_bad":[396,382,130,115],"light":[528,382,130,80],"light_bad":[660,382,130,87],"exhaust":[792,382,130,105],"wrench":[0,508,125,130],"screwdriver":[127,508,130,118],"jack":[259,508,130,108],"spray":[391,508,61,130],"spark4":[454,508,125,130],"found":[581,508,150,73],"wall_b":[733,508,150,119],"wall_w":[0,640,150,121],"roof_r":[152,640,150,109],"roof_b":[304,640,150,114],"door":[456,640,121,150],"win1":[579,640,140,150],"win2":[721,640,150,120],"chimney":[873,640,97,150],"porch":[0,792,142,150],"paint":[144,792,139,150],"hammer":[285,792,130,150],"saw":[417,792,150,106],"bricks":[569,792,150,123],"planks":[721,792,150,96],"sofa":[873,792,120,107],"bed":[0,944,120,105],"wardrobe":[122,944,102,120],"drawer":[226,944,110,120],"books":[338,944,96,120],"table":[436,944,116,120],"chair":[554,944,85,120],"rocker":[641,944,120,111],"fire":[763,944,119,120],"tv":[884,944,110,120],"remote":[0,1066,112,120],"lamp":[114,1066,75,120],"fan":[191,1066,70,120],"fountain":[263,1066,120,113],"fence2":[385,1066,120,108]};
var SK=[{n:"Chef",k:"chef",ic:"/brand/kc_icon.webp",bg:"/brand/kc_bg.webp",logo:"/brand/kc_logo.webp"},{n:"Mechanic",k:"mech",ic:"/brand/kx_icon.webp",bg:"/brand/kx_bg.webp",logo:"/brand/kx_logo.webp"},{n:"Ghar",k:"house",ic:"/brand/kh_icon.webp",bg:"/brand/kh_bg.webp",logo:"/brand/kh_logo.webp"}];
var DISH=["roti","dal","rice","samosa","burger","pizza","lassi","chai","naan","dough"];
var PROB={tyre_bad:["jack","tyre"],engine_bad:["wrench","engine"],battery_bad:["screwdriver","battery"],light_bad:["screwdriver","light"],exhaust:["wrench","exhaust"],spark4:["spray"]};
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_kaam.webp?v=1",F), SND=api.SND, L=api.L, R=api.rng, sk=SK.indexOf(api.skin)>=0?api.skin:SK[0];
  var M=Math.min(10,3+Math.floor(lv/3)), lives=3, served=0, failed=0, mist=0, ord=null, oi=0, done=false, shelf=[], fx=[], wait=0, score=0, freeze=0, BO=api.bo({fr:2,auto:1});
  /* v95 round 3: 💸 jaldi kaam = TIP (lagataar jaldi = guna) · 👑 L6+ VIP grahak (kam samay, double inaam) · 🤖 Madadgaar booster (abhi ka kaam khud pura) ·
     sikke udkar score me jaate hain */
  var streak=0, coinsF=[], texts=[];
  function pick(a){ return a[Math.floor(R()*a.length)]; }
  if(sk.k==="chef") shelf=DISH.slice(0,Math.min(DISH.length,4+Math.floor(lv/2)));
  else if(sk.k==="mech") shelf=["tyre","engine","battery","light","exhaust","spray","wrench","screwdriver","jack"];
  else shelf=["found","wall_b","wall_w","door","win1","win2","roof_r","roof_b","chimney","paint","hammer","saw"];
  function mk(){ var o={t0:performance.now(),face:pick(["face1","face3","face1"])};
    if(sk.k==="chef"){ var n=Math.min(3,1+Math.floor(R()*(1+lv/5))); o.need=[]; for(var i=0;i<n;i++) o.need.push(pick(shelf)); o.show=o.need.slice(); o.time=Math.max(6,10+n*4-lv*.25); }
    else if(sk.k==="mech"){ var ps=Object.keys(PROB).slice(0,Math.min(6,3+Math.floor(lv/3))), n2=Math.min(3,1+Math.floor(R()*(1+lv/6))), got=[]; while(got.length<n2){ var p=pick(ps); if(got.indexOf(p)<0) got.push(p); }
      o.probs=got; o.need=[]; got.forEach(function(p){ o.need=o.need.concat(PROB[p]); }); o.show=o.need.slice(); o.time=Math.max(7,6+o.need.length*3.2-lv*.2); }
    else { var wall=pick(["wall_b","wall_w"]), roof=pick(["roof_r","roof_b"]), win=pick(["win1","win2"]); o.need=["found",wall,"door",win,roof]; if(lv>3&&R()<.6) o.need.push("chimney"); if(lv>6&&R()<.5) o.need.push("paint");
      o.show=o.need.slice(); o.wall=wall; o.roof=roof; o.win=win; o.time=Math.max(8,o.need.length*3.4-lv*.15); }
    o.vip=lv>=6&&R()<.2; if(o.vip) o.time*=.8; o.done=[]; o.left=o.time; return o; }
  function next(){ if(oi>=M){ fin(); return; } ord=mk(); oi++; SND.play("start"); hud(); }
  next();
  var sx, sy, sw, cols, rows;
  function layout(){ cols=sk.k==="house"?6:5; rows=Math.ceil(shelf.length/cols); sw=Math.min((api.W-20)/cols,(api.H*.3)/rows); sx=(api.W-sw*cols)/2; sy=api.H-sw*rows-6; }
  layout();
  function hud(){ api.hud([["Level",api.lv],[L("Kaam","Jobs"),served+"/"+M],["❤️",lives],["Score",score]]);
    api.boosters([{k:"fr",e:"⏸",n:L("Samay roko","Freeze"),c:BO.fr,on:freeze>0,fn:function(){ if(done||BO.fr<=0||freeze>0) return; BO.fr--; freeze=5; SND.play("whoosh"); hud(); }},
      {k:"auto",e:"🤖",n:L("Madadgaar","Helper"),c:BO.auto,fn:function(){ if(done||!ord||wait>0||BO.auto<=0) return; BO.auto--; ord.done=ord.done.concat(ord.need); ord.need=[]; SND.play("star"); ok(); }}]); }
  function tap(it){ if(done||!ord||wait>0) return; var need=ord.need[0];
    if(sk.k==="chef"){ var idx=ord.need.indexOf(it); if(idx>=0){ ord.need.splice(idx,1); ord.done.push(it); if(ord.need.length) ord.left=Math.min(ord.time,ord.left+ord.time*.2); fx.push({n:it,t0:performance.now()}); SND.play("pop"); if(!ord.need.length) ok(); } else bad(); return; }
    if(it===need){ ord.need.shift(); ord.done.push(it); if(ord.need.length) ord.left=Math.min(ord.time,ord.left+ord.time*.2); fx.push({n:it,t0:performance.now()}); SND.play(sk.k==="mech"?"clang":"thud"); SND.vib(10); if(!ord.need.length) ok(); } else bad(); }
  function ok(){ served++; var bonus=Math.round(ord.left*10), fast=ord.left/ord.time>.55, tip=0; if(fast){ streak++; tip=15*Math.min(5,streak); } else streak=0;
    var gain=(50+bonus+tip)*(ord.vip?2:1); score+=gain; SND.play("coin"); SND.play("ok"); wait=.8; ord.win=performance.now(); try{ api.fx.shake(.18); api.fx.flash("#fde68a",.18); }catch(e){} /* v104 */
    texts.push({x:api.W/2,y:api.H*.22,t:(ord.vip?"👑 x2 ":"")+(tip?"💸 TIP +"+tip+(streak>=2?" 🔥"+streak:""):"+"+gain),a:1});
    for(var q=0;q<7;q++) coinsF.push({x:api.W/2+(Math.random()-.5)*60,y:api.H*.3,t0:performance.now()+q*60}); hud(); }
  function bad(){ mist++; ord.left=Math.max(0,ord.left-ord.time*.12); ord.bad=performance.now(); SND.play("bad"); SND.vib(50); }
  function fail(){ failed++; lives--; streak=0; SND.play("lose"); ord.lost=performance.now(); wait=.9; hud(); if(lives<=0){ done=true; setTimeout(function(){ api.lose(L("Saare ❤️ khatam","Out of hearts")); },700); } }
  function fin(){ if(done) return; done=true; ord=null; var st=failed===0&&mist<=1?3:failed<=1?2:1; setTimeout(function(){ api.win(st,score); },300); }
  api.cv.addEventListener("pointerdown",function(e){ var p=api.pt(e); if(p[1]<sy) return; var cx=Math.floor((p[0]-sx)/sw), cy=Math.floor((p[1]-sy)/sw), i=cy*cols+cx; if(cx>=0&&cx<cols&&shelf[i]) tap(shelf[i]); });
  function house(c,o,cx,gy,w){ var have=function(n){ return o.done.indexOf(n)>=0; };
    if(have("found")) at.draw(c,"found",cx,gy-w*.06,w,w*.16);
    var wy=gy-w*.12-w*.32; if(have(o.wall)) at.draw(c,o.wall,cx,wy,w*.86,w*.62);
    if(have("door")) at.ds(c,"door",cx,gy-w*.12-w*.15,w*.2);
    if(have(o.win)){ at.ds(c,o.win,cx-w*.27,wy-w*.05,w*.22); at.ds(c,o.win,cx+w*.27,wy-w*.05,w*.22); }
    if(have(o.roof)) at.draw(c,o.roof,cx,wy-w*.31-w*.18,w*1.05,w*.4);
    if(have("chimney")) at.ds(c,"chimney",cx+w*.3,wy-w*.55,w*.13);
    if(have("paint")){ c.save(); c.globalAlpha=.5+.3*Math.sin(performance.now()/200); at.ds(c,"spark4",cx-w*.3,wy-w*.3,w*.2); at.ds(c,"spark4",cx+w*.35,wy,w*.15); c.restore(); } }
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    if(ord&&!done){ if(wait>0){ wait-=dt; if(wait<=0){ next(); } } else { if(freeze>0){ freeze-=dt; if(freeze<=0) hud(); } else ord.left-=dt; if(ord.left<=0){ ord.left=0; fail(); } } }
    var top=6, sh=sy-top-10;
    if(ord){ var k=ord.left/ord.time, cx=api.W/2;
      /* samay patti */ c.save(); c.fillStyle="rgba(0,0,0,.45)"; rr(c,api.W*.15,top,api.W*.7,12,6); c.fill(); c.fillStyle=freeze>0?"#60a5fa":k>.5?"#22c55e":k>.25?"#f59e0b":"#ef4444"; rr(c,api.W*.15,top,api.W*.7*k,12,6); c.fill(); c.restore();
      var big=Math.min(api.W*.55,sh*.55), gy=top+24+big;
      if(ord.vip){ c.save(); c.font=Math.round(big*.2)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.translate(sk.k==="chef"?cx-big*.28:cx,top+30+Math.sin(t/300)*3); c.fillText("👑",0,0); c.restore(); }
      if(sk.k==="chef"){ var face=ord.lost?"face2":k<.3||ord.bad&&t-ord.bad<500?"face2":ord.face; at.ds(c,face,cx-big*.28,top+30+big*.5,big*.8); if(ord.win&&t-ord.win<700) at.ds(c,"bell",cx-big*.28,top+30+big*.1,big*.3); }
      else if(sk.k==="mech"){ c.save(); var shk=ord.bad&&t-ord.bad<300?Math.sin(t/20)*5:0; at.ds(c,"car",cx+shk,top+30+big*.5,big*1.3); c.restore(); }
      else { c.save(); c.fillStyle="rgba(255,255,255,.18)"; rr(c,cx-big*.65,top+20,big*1.3,big*1.15,18); c.fill(); c.restore(); house(c,ord,cx,top+20+big*1.08,big*1.05); }
      /* maang ka gubbara */ var bx=sk.k==="chef"?cx+big*.05:cx-big*.75, by=sk.k==="house"?top+30+big*1.2:top+26, items=sk.k==="mech"?ord.probs.map(function(p){ return {n:p,ok:PROB[p].every(function(x){ return ord.done.indexOf(x)>=0; })}; }):ord.show.map(function(n,i){ return {n:n,ok:sk.k==="chef"?false:i<ord.done.length}; });
      if(sk.k==="chef"){ var dd=ord.done.slice(); items.forEach(function(it){ var j=dd.indexOf(it.n); if(j>=0){ it.ok=true; dd.splice(j,1); } }); }
      var isz=Math.min(54,(api.W*.9)/Math.max(3,items.length)-6), bw=items.length*(isz+6)+16, bxx=sk.k==="chef"?Math.min(api.W-bw-6,bx):(api.W-bw)/2, byy=sk.k==="chef"?top+30+big*.2:by;
      c.save(); c.fillStyle="#fff"; rr(c,bxx,byy,bw,isz+16,16); c.fill(); c.strokeStyle="rgba(0,0,0,.2)"; c.lineWidth=2; c.stroke();
      items.forEach(function(it,i){ var x=bxx+8+i*(isz+6)+isz/2, y=byy+8+isz/2; c.globalAlpha=it.ok?.35:1; at.ds(c,it.n,x,y,isz*.9); c.globalAlpha=1; if(it.ok){ c.fillStyle="#16a34a"; c.font="900 "+Math.round(isz*.55)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("✓",x,y); }
        if(sk.k==="mech"&&!it.ok){ c.fillStyle="#ef4444"; c.font="900 14px system-ui"; c.fillText("!",x+isz*.38,y-isz*.35); } });
      c.restore();
      if(ord.lost&&t-ord.lost<900){ c.save(); c.fillStyle="rgba(239,68,68,.25)"; c.fillRect(0,0,api.W,sy); c.font="900 30px system-ui"; c.textAlign="center"; c.fillStyle="#fff"; c.fillText("💔 "+L("Der ho gayi!","Too slow!"),cx,sh*.5); c.restore(); }
      if(ord.win&&t-ord.win<800){ c.save(); c.globalAlpha=1-(t-ord.win)/800; c.font="900 34px system-ui"; c.textAlign="center"; c.fillStyle="#fde047"; c.lineWidth=5; c.strokeStyle="rgba(0,0,0,.5)"; var s2=sk.k==="chef"?L("Shukriya! 😋","Thanks! 😋"):sk.k==="mech"?L("Gaadi theek! 🚗","Fixed! 🚗"):L("Ghar taiyaar! 🏠","House done! 🏠"); c.strokeText(s2,cx,sh*.55); c.fillText(s2,cx,sh*.55); c.restore(); } }
    /* shelf */ c.save(); c.fillStyle="rgba(40,20,5,.75)"; rr(c,sx-6,sy-6,sw*cols+12,sw*rows+10,16); c.fill(); c.restore();
    shelf.forEach(function(n,i){ var x=sx+(i%cols)*sw, y=sy+Math.floor(i/cols)*sw, f=fx.filter(function(q){ return q.n===n&&t-q.t0<200; })[0], s=f?1.15:1;
      c.save(); c.translate(x+sw/2,y+sw/2); c.scale(s,s); c.fillStyle="rgba(255,255,255,.9)"; rr(c,-sw/2+3,-sw/2+3,sw-6,sw-6,12); c.fill(); at.ds(c,n,0,0,sw*.74); c.restore(); });
    fx=fx.filter(function(q){ return t-q.t0<300; });
    coinsF=coinsF.filter(function(q){ var k=(t-q.t0)/650; if(k<0) return true; if(k>=1) return false; var e=k*k, x=q.x+(api.W-40-q.x)*e, y=q.y+(10-q.y)*e-Math.sin(k*Math.PI)*60; c.save(); c.font="20px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("🪙",x,y); c.restore(); return true; });
    texts=texts.filter(function(o){ o.y-=35*dt; o.a-=dt*.8; if(o.a<=0) return false; c.save(); c.globalAlpha=Math.min(1,o.a*1.6); c.font="900 20px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(o.t,o.x,o.y); c.fillStyle="#fde68a"; c.fillText(o.t,o.x,o.y); c.restore(); return true; }); });
  hud();
  return {hint:function(){ if(!ord||!ord.need.length) return; var n=ord.need[0], i=shelf.indexOf(n); if(i<0) return; fx.push({n:n,t0:performance.now()}); SND.play("tick"); A.toast("💡 "+L("Ye dabao","Tap this")); }, resize:layout, wrap:api.w};
}
var GAME=null;
A.games.kw={open:function(){ kit().then(function(){ var K=window.AGK; SK[2].n=K.L("Ghar","House"); GAME=GAME||K.make({k:"kw",key:"asb_kw",n:"Kaam Wala",cls:"kww",e:"🛠",color:"#ea580c",logo:"/brand/kc_logo.webp",bg:"/brand/kc_bg.webp",skins:SK,start:start,
  tag:"🛠 "+K.L("Jaldi jaldi kaam karo — Chef, Mechanic, Ghar","Work fast — Chef, Mechanic, House"),
  how:[K.L("Upar dekho kya chahiye, neeche ke saaman me se sahi par tap karo.","See what's needed on top, tap the right item below."),
       K.L("💸 Jaldi kaam = TIP, lagataar jaldi = zyada. 👑 VIP grahak = double inaam. 🤖 Madadgaar ek kaam khud karta hai.","💸 Fast service earns tips. 👑 VIP customers pay double. 🤖 Helper finishes one job."),
       K.L("👨‍🍳 Chef: grahak ke saare khaane do (kisi bhi kram me).","👨‍🍳 Chef: serve every dish (any order)."),
       K.L("🔧 Mechanic: pehle auzaar (jack / spanner / pechkas), phir naya hissa.","🔧 Mechanic: first the tool, then the new part."),
       K.L("🏠 Ghar: neev → deewar → darwaza → khidki → chhat (naksha dekh kar).","🏠 House: foundation → walls → door → window → roof."),
       K.L("⏳ samay khatam = ❤️ gaya. Galat tap = samay kam. ⏸ samay roko booster.","Timer runs out = lose a ❤️. Wrong taps cost time. ⏸ freezes time.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
