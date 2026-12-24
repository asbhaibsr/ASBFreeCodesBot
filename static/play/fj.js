/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🪖 Fauj Badhao (v71) — apna naya game (idea: pul par sena, board ko goli maar kar sipahi badhao — kisi game ka code / naam / look nahi).
   Ungli se fauj ko daayein-baayein le jao. Hare darwaze (+5, x2) se fauj badhti hai, laal (-4, ÷2) se ghatti hai.
   Fauj khud goli chalati hai — "+N" board todo to sipahi milte hain. Raaste me dushman ki toli = ladai. Aakhir me 🏰 qila — fauj qile se badi = jeet.
   Data sirf phone: localStorage "asb_fj". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
var FR={"b_run":[785,344,139,170],"b_idle":[666,344,117,170],"z1":[859,860,155,170],"z3":[172,1032,133,170],"z4":[307,1032,133,170],"crate":[605,1032,163,170]}, FL={"plank":[0,344,200,75],"flag":[0,668,200,177]};
function start(api,lv){ var SND=api.SND, L=api.L, R=api.rng, K=window.AGK, AR=K.atlas("/brand/ag_run.webp?v=1",FR), AL=K.atlas("/brand/ag_line.webp?v=1",FL);
  var len=2400+lv*260, speed=230+Math.min(120,lv*4), z=0, n=8+Math.min(12,lv), px=0, tx=0, done=false, items=[], bullets=[], parts=[], shootT=0, fight=null, boss=null, maxN=n, BO={x2:1};
  /* raasta banao: har ~320 par kuch */
  for(var d=620;d<len-300;d+=260+R()*120){ var r=R();
    if(r<.42){ var good=Math.ceil(2+R()*(3+lv*.6)), bad=Math.ceil(2+R()*(2+lv*.5)), mul=R()<.3, sideGood=R()<.5;
      items.push({z:d,type:"gate",l:sideGood?(mul?{op:"x",v:2}:{op:"+",v:good}):(R()<.25?{op:"/",v:2}:{op:"-",v:bad}),r:sideGood?(R()<.25?{op:"/",v:2}:{op:"-",v:bad}):(mul?{op:"x",v:2}:{op:"+",v:good})}); }
    else if(r<.7){ items.push({z:d,type:"board",x:R()*1.6-.8,hp:Math.ceil(4+lv*1.2+R()*6),give:Math.ceil(3+lv*.5+R()*4)}); }
    else items.push({z:d,type:"enemy",x:R()*1.2-.6,n:Math.ceil(3+lv*1.4+R()*lv)});
    if(lv>=8&&R()<Math.min(.4,.12+lv*.008)) items.push({z:d+135,type:"saw",x0:R()*1.2-.6,ph:R()*6,sp:1.4+Math.min(1.6,lv*.03)}); }   /* v72: ghoomta aara (net search: Count Masters traps)'+' */
  var bossHP=Math.ceil(15+lv*5); boss={z:len,hp:bossHP};
  var W, H, roadW, cy;
  function layout(){ W=api.W; H=api.H; roadW=Math.min(W*.92,420); cy=H*.78; } layout();
  function sx(x){ return W/2+x*roadW*.42; }
  function sy(zz){ return cy-(zz-z)*0.55; }
  function hud(){ api.hud([["Level",api.lv],["🪖",n],["🏰",boss.hp]]); api.boosters([{e:"✖2",n:L("Double","Double"),c:BO.x2,fn:function(){ if(done||BO.x2<=0) return; BO.x2--; n*=2; maxN=Math.max(maxN,n); SND.play("combo"); burst(px,"#22c55e"); hud(); }}]); }
  function burst(x,col){ for(var i=0;i<14;i++) parts.push({x:sx(x),y:cy,vx:(Math.random()-.5)*300,vy:-Math.random()*300,c:col,t0:performance.now()}); }
  function apply(g){ var o=n; if(g.op==="+") n+=g.v; else if(g.op==="-") n-=g.v; else if(g.op==="x") n*=g.v; else n=Math.floor(n/g.v); n=Math.max(0,n); maxN=Math.max(maxN,n);
    SND.play(n>o?"coin":"bad"); SND.vib(n>o?10:50); burst(px,n>o?"#22c55e":"#ef4444"); hud(); if(n<=0) end(false,L("Fauj khatam ho gayi","Your army is gone")); }
  function end(w,why){ if(done) return; done=true; if(w){ SND.play("win"); setTimeout(function(){ api.win(n>=bossHP*0.6?3:n>=bossHP*0.25?2:1,n*10+lv*20,"🪖 "+n); },600); } else { SND.play("lose"); setTimeout(function(){ api.lose(why); },600); } }
  var down=false;
  api.cv.addEventListener("pointerdown",function(e){ down=true; var p=api.pt(e); tx=Math.max(-1,Math.min(1,(p[0]-W/2)/(roadW*.42))); });
  api.cv.addEventListener("pointermove",function(e){ if(!down&&e.pointerType!=="mouse") return; var p=api.pt(e); tx=Math.max(-1,Math.min(1,(p[0]-W/2)/(roadW*.42))); });
  api.cv.addEventListener("pointerup",function(){ down=false; });
  /* v72: ◀ ▶ button bhi (dabaye rakho = chalti rahe) */
  var hold=0, bt=[]; [["◀","left",-1],["▶","right",1]].forEach(function(o){ var e=document.createElement("button"); e.type="button"; e.textContent=o[0];
    e.style.cssText="position:absolute;bottom:calc(96px + env(safe-area-inset-bottom));"+o[1]+":12px;z-index:5;width:72px;height:72px;border-radius:50%;border:4px solid #1e3a8a;background:linear-gradient(180deg,#60a5fa,#1d4ed8);color:#fff;font:900 1.7rem system-ui;box-shadow:0 5px 0 #1e3a8a;touch-action:none;user-select:none;opacity:.9";
    e.addEventListener("pointerdown",function(ev){ ev.preventDefault(); hold=o[2]; e.style.transform="translateY(3px)"; }); var up=function(){ if(hold===o[2]) hold=0; e.style.transform=""; }; e.addEventListener("pointerup",up); e.addEventListener("pointerleave",up); e.addEventListener("pointercancel",up); api.w.appendChild(e); bt.push(e); });
  function key(e){ var d=e.type==="keydown"; if(e.key==="ArrowLeft") hold=d?-1:(hold<0?0:hold); if(e.key==="ArrowRight") hold=d?1:(hold>0?0:hold); } window.addEventListener("keydown",key); window.addEventListener("keyup",key);
  /* v71: fauj = Asad ke daudte ladke, dushman = zombie (tasveer); 45 se zyada ho to peeche wale gol nishaan */
  function soldiers(c,x,y,cnt,col,t){ var m=Math.min(cnt,90), rad=Math.min(70,6+Math.sqrt(m)*6.2), mine=col==="#3b82f6", ord=[];
    for(var i=0;i<m;i++){ var a=i*2.399, r=Math.sqrt(i/m)*rad; ord.push([x+Math.cos(a)*r, y+Math.sin(a)*r*.6+Math.sin(t/90+i)*1.2, i]); }
    ord.sort(function(p,q){ return p[1]-q[1]; });
    ord.forEach(function(o){ var xx=o[0], yy=o[1], i=o[2]; c.fillStyle="rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(xx,yy+8,7,3,0,0,7); c.fill();
      if(i<45){ var fr=mine?((Math.floor(t/120)+i)%2?"b_run":"b_idle"):(i%3?"z1":(i%2?"z3":"z4")); if(AR.ds(c,fr,xx,yy-6,mine?22:24)) return; }
      c.fillStyle=col; c.beginPath(); c.arc(xx,yy,6,0,7); c.fill(); c.fillStyle="rgba(0,0,0,.35)"; c.beginPath(); c.arc(xx,yy-2,4.2,Math.PI,0); c.fill(); });
    c.save(); c.font="900 18px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.fillStyle="#fff"; c.strokeText(String(cnt),x,y-rad*.6-14); c.fillText(String(cnt),x,y-rad*.6-14); c.restore(); }
  api.loop(function(dt,t){ var c=api.c; layout(); c.clearRect(0,0,W,H);
    if(hold){ tx=Math.max(-1,Math.min(1,tx+hold*dt*2.2)); }
    if(!done&&!fight){ z+=speed*dt; px+=(tx-px)*Math.min(1,dt*10); }
    /* sadak */ c.save(); var rx=W/2-roadW/2; c.fillStyle="#3b3f4a"; c.fillRect(rx,0,roadW,H); c.fillStyle="#2b2e36"; c.fillRect(rx-10,0,10,H); c.fillRect(rx+roadW,0,10,H);
    c.fillStyle="rgba(255,255,255,.5)"; for(var y=-((z*0.55)%60);y<H;y+=60) c.fillRect(W/2-3,y,6,30); c.restore();
    /* cheezein */
    items.forEach(function(it){ if(it.gone) return; var y=sy(it.z); if(y<-80||y>H+80) return;
      if(it.type==="gate"){ [["l",-.5],["r",.5]].forEach(function(sd){ var g=it[sd[0]], good=g.op==="+"||g.op==="x", x=sx(sd[1]), w=roadW*.44;
          c.save(); c.globalAlpha=.75; c.fillStyle=good?"#22c55e":"#ef4444"; rr(c,x-w/2,y-34,w,60,10); c.fill(); c.globalAlpha=1; c.strokeStyle=good?"#bbf7d0":"#fecaca"; c.lineWidth=3; rr(c,x-w/2,y-34,w,60,10); c.stroke();
          c.fillStyle="#fff"; c.font="900 28px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText((g.op==="/"?"÷":g.op==="x"?"×":g.op)+g.v,x,y-4); c.restore(); });
        if(!done&&Math.abs(y-cy)<10&&!it.hit){ it.hit=1; apply(px<0?it.l:it.r); } }
      else if(it.type==="board"){ var x=sx(it.x); c.save(); c.fillStyle="#92400e"; c.fillRect(x-4,y,8,30); if(!AL.draw(c,"plank",x,y-17,96,52)){ c.fillStyle="#fbbf24"; rr(c,x-42,y-40,84,46,8); c.fill(); } c.fillStyle="rgba(255,236,160,.75)"; rr(c,x-34,y-34,68,34,6); c.fill();
        c.fillStyle="#78350f"; c.font="900 15px system-ui"; c.textAlign="center"; c.fillText("+"+it.give+" 🪖",x,y-20); c.font="800 12px system-ui"; c.fillText("❤ "+it.hp,x,y-4); c.restore();
        if(!done&&Math.abs(y-cy)<20&&Math.abs(it.x-px)<.3&&!it.hit){ it.hit=1; it.gone=1; n=Math.max(0,n-Math.ceil(it.hp/4)); SND.play("thud"); burst(px,"#f59e0b"); hud(); if(n<=0) end(false,L("Board se takra gaye","Crashed into a board")); } }
      else if(it.type==="enemy"){ var x2=sx(it.x); soldiers(c,x2,y,it.n,"#ef4444",t);
        if(!done&&!fight&&Math.abs(y-cy)<26&&Math.abs(it.x-px)<.55){ fight={it:it,t:0}; SND.play("clang"); } }
      else if(it.type==="saw"){ var now=performance.now()/1000, sv=Math.max(-.85,Math.min(.85,it.x0+Math.sin(now*it.sp+it.ph)*.6)), x4=sx(sv), rad=22;
        c.save(); c.fillStyle="rgba(0,0,0,.35)"; c.fillRect(sx(-.95),y-3,sx(.95)-sx(-.95),6); c.translate(x4,y); c.rotate(now*9); c.fillStyle="#cbd5e1"; c.beginPath();
        for(var q=0;q<16;q++){ var aa=q/16*Math.PI*2, rq=q%2?rad*.72:rad; c.lineTo(Math.cos(aa)*rq,Math.sin(aa)*rq); } c.closePath(); c.fill(); c.strokeStyle="#475569"; c.lineWidth=2; c.stroke();
        c.fillStyle="#ef4444"; c.beginPath(); c.arc(0,0,6,0,7); c.fill(); c.restore();
        if(!done&&!fight&&Math.abs(y-cy)<16&&Math.abs(sv-px)<.3&&!it.hit){ it.hit=1; var kk=Math.ceil(n*.25)+2; n=Math.max(0,n-kk); SND.play("bad"); SND.vib(60); burst(px,"#ef4444"); hud(); if(n<=0) end(false,L("Aare ne fauj kaat di","The saw cut your army")); } } });
    /* ladai */ if(fight&&!done){ fight.t+=dt; var k=Math.max(1,Math.round(dt*40)); for(var q=0;q<k&&fight.it.n>0&&n>0;q++){ fight.it.n--; n--; } if(Math.random()<.3) SND.play("tick");
      if(fight.it.n<=0){ fight.it.gone=1; fight=null; SND.play("ok"); hud(); } else if(n<=0){ end(false,L("Dushman jeet gaya","The enemy won")); } else hud(); }
    /* goli */ shootT-=dt; if(!done&&!fight&&shootT<=0&&n>0){ shootT=Math.max(.06,.22-Math.min(.16,n*.004)); bullets.push({x:px+(Math.random()-.5)*.15,z:z+30}); }
    bullets=bullets.filter(function(b){ b.z+=900*dt; var hit=false; items.forEach(function(it){ if(hit||it.gone||it.type!=="board") return; if(Math.abs(it.z-b.z)<20&&Math.abs(it.x-b.x)<.32){ hit=true; it.hp-=Math.max(1,Math.ceil(n/15)); if(it.hp<=0){ it.gone=1; n+=it.give; maxN=Math.max(maxN,n); SND.play("combo"); burst(it.x,"#fbbf24"); hud(); } } });
      if(!hit&&Math.abs(boss.z-b.z)<30&&boss.hp>0){ hit=true; }
      var y=sy(b.z); if(!hit&&y>-20){ c.fillStyle="#fde047"; c.fillRect(sx(b.x)-2,y-8,4,12); } return !hit&&y>-20; });
    /* qila */ var by=sy(boss.z); if(by>-160){ c.save(); var bx=W/2; c.fillStyle="#78716c"; c.fillRect(bx-roadW*.45,by-120,roadW*.9,120); c.fillStyle="#57534e"; for(var i=0;i<6;i++) c.fillRect(bx-roadW*.45+i*roadW*.18,by-140,roadW*.1,24);
      c.fillStyle="#292524"; rr(c,bx-40,by-70,80,70,30); c.fill(); c.fillStyle="#fff"; c.font="900 26px system-ui"; c.textAlign="center"; c.lineWidth=5; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText("🏰 "+boss.hp,bx,by-150); c.fillText("🏰 "+boss.hp,bx,by-150); c.restore();
      if(!done&&by>=cy-30){ var k2=Math.max(1,Math.round(dt*50)); for(var q2=0;q2<k2&&boss.hp>0&&n>0;q2++){ boss.hp--; n--; } hud(); if(boss.hp<=0) end(true); else if(n<=0) end(false,L("Qila nahi toota","The fort held")); } }
    /* apni fauj */ if(n>0||!done) soldiers(c,sx(px),cy,Math.max(0,n),"#3b82f6",t);
    parts=parts.filter(function(p){ var k=(t-p.t0)/600; if(k>=1) return false; p.vy+=600*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; c.globalAlpha=1-k; c.fillStyle=p.c; c.fillRect(p.x,p.y,5,5); c.globalAlpha=1; return true; });
    var pr=Math.min(1,z/len); c.fillStyle="rgba(0,0,0,.45)"; c.fillRect(W*.15,8,W*.7,10); c.fillStyle="#22c55e"; c.fillRect(W*.15,8,W*.7*pr,10); });
  hud();
  return {hint:function(){ A.toast(L("💡 Hare darwaze se niklo, laal se bacho · board par goli chalti rehti hai","💡 Go through green gates, avoid red · keep shooting boards")); }, resize:layout, wrap:api.w, off:function(){ window.removeEventListener("keydown",key); window.removeEventListener("keyup",key); bt.forEach(function(e){ e.remove(); }); }};
}
var GAME=null;
A.games.fj={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"fj",key:"asb_fj",news:function(lv){ return lv===5?K.L("🪚 Ghoomte aare aa gaye — unse bacho!","🪚 Spinning saws — dodge them!"):""; },n:"Fauj Badhao",cls:"fjw",e:"🪖",color:"#2563eb",logo:"/brand/fj_logo.webp",bg:"/brand/fj_bg.webp",start:start,
  tag:"🪖 "+K.L("Fauj badhao, qila todo!","Grow your army, break the fort!"),
  how:[K.L("Ungli se fauj ko daayein-baayein le jao.","Drag to move your army left and right."),
       K.L("Hare darwaze (+, ×) se fauj badhti hai, laal (−, ÷) se ghatti hai.","Green gates (+, ×) grow the army, red (−, ÷) shrink it."),
       K.L("Fauj khud goli chalati hai — peela board todo to +sipahi. Board se takraye to nuksaan.","Your army shoots — break yellow boards for soldiers. Don't crash into them."),
       K.L("Laal dushman = ladai (ek-ek kam). Aakhir me 🏰 qila — fauj badi ho to jeet.","Red enemies fight one-for-one. Beat the 🏰 fort at the end.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
