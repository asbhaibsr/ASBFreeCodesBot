/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ✏️ Line Se Bachao (v71) — ungli se line kheencho (syahi seemit), phir ▶ Chalo. Blueprint ke "Draw To Save" + "Bridge Builder" ek game me:
   🐶 Kutta Bachao — madhumakhkhiyan 10 sec tak kutte par aati hain, tumhari line deewar ban kar rokti hai.
   🌉 Pul Banao — gaadi khud chalti hai; line hi pul hai — khaai paar karke 🏁 tak pahunchao (bahut khadi line par gaadi atak jaati hai).
   Kam syahi = zyada ⭐. Data sirf phone: localStorage "asb_ls". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"dog_ok":[0,0,136,170],"dog_fear":[138,0,170,152],"dog_joy":[310,0,147,170],"dog_hurt":[459,0,145,170],"bee":[606,0,170,154],"hive":[778,0,140,170],"swarm":[0,172,153,170],"rock":[155,172,144,170],"pencil":[301,172,139,170],"bar0":[442,172,170,61],"bar1":[614,172,170,62],"burst":[786,172,170,169],"plank":[0,344,200,75],"beam":[202,344,200,89],"rope":[404,344,200,73],"road":[606,344,200,90],"bolt":[808,344,200,139],"cliffL":[0,485,200,168],"cliffR":[202,485,200,181],"car":[404,485,200,108],"truck":[606,485,200,130],"brk":[808,485,200,98],"flag":[0,668,200,177],"splash":[202,668,200,132]};
var SK=[{n:L0("Kutta Bachao","Save the Dog"),k:"dog",ic:"/brand/ls_icon.webp",bg:"/brand/ls_bg.webp",logo:"/brand/ls_logo.webp"},{n:L0("Pul Banao","Build a Bridge"),k:"bridge",ic:"/brand/lb_icon.webp",bg:"/brand/lb_bg.webp",logo:"/brand/lb_logo.webp"}];
function L0(h,e){ try{ return window.AGK?window.AGK.L(h,e):h; }catch(x){ return h; } }
function segDist(px,py,ax,ay,bx,by){ var dx=bx-ax, dy=by-ay, l=dx*dx+dy*dy, t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0, qx=ax+dx*t, qy=ay+dy*t; return [Math.hypot(px-qx,py-qy),qx,qy]; }
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_line.webp?v=1",F), SND=api.SND, L=api.L, R=api.rng, sk=SK.indexOf(api.skin)>=0?api.skin:SK[0], dogM=sk.k==="dog";
  var W, H, strokes=[], curS=null, inkMax, ink, phase="draw", t0=0, done=false, bees=[], spawnT=0, hives=[], rocks=[], dog, car, cliffs, waterY, flagX, stuckT=0, survive=Math.min(14,8+Math.floor(lv/6)), splash=null, hurt=0;
  function setup(){ W=api.W; H=api.H; var gY=H*.84;
    if(dogM){ inkMax=W*(1.15-Math.min(.55,lv*.018)); dog={x:W*(.3+R()*.4),y:gY-34,r:30}; if(lv>6&&R()<.5) dog.y=H*(.55+R()*.15);
      var nh=lv>=8?2:1; for(var i=0;i<nh;i++) hives.push({x:W*(nh===1?(.2+R()*.6):(i?.78:.22)),y:H*(.1+R()*.08)});
      var nr=Math.min(3,Math.floor(lv/4)); for(i=0;i<nr;i++) rocks.push({x:W*(.15+R()*.7),y:H*(.32+R()*.3),r:22+R()*12});
      rocks=rocks.filter(function(r){ return Math.hypot(r.x-dog.x,r.y-dog.y)>90; }); cliffs=[{x0:0,x1:W,y:gY}]; if(dog.y<gY-60) cliffs.push({x0:dog.x-60,x1:dog.x+60,y:dog.y+34,ledge:1}); }
    else { inkMax=W*(.9-Math.min(.3,lv*.01)); var gap=W*(.28+Math.min(.3,lv*.012)), lx=W*(.12+R()*.22), yl=H*(.55+R()*.15), yr=H*(.45+R()*.3);
      if(lv>10&&R()<.5) yr=yl-H*(.08+R()*.1);
      cliffs=[{x0:-10,x1:lx,y:yl},{x0:lx+gap,x1:W+10,y:yr}]; waterY=H*.9; flagX=W-26; car={x:Math.min(20,lx*.3),y:yl,vy:0,ang:0,go:0};
      if(lv>14&&R()<.6) rocks.push({x:lx+gap*(.35+R()*.3),y:Math.min(yl,yr)-H*(.05+R()*.1),r:20}); }
    ink=inkMax; }
  setup();
  function used(){ var s=0; strokes.forEach(function(st){ for(var i=1;i<st.length;i++) s+=Math.hypot(st[i][0]-st[i-1][0],st[i][1]-st[i-1][1]); }); return s; }
  function hud(){ api.hud([["Level",api.lv],[L("Syahi","Ink"),Math.max(0,Math.round(ink/inkMax*100))+"%"],dogM?["⏱",phase==="run"?Math.max(0,Math.ceil(survive-(performance.now()-t0)/1000)):survive]:["🏁",L("Paar karo","Cross")]]);
    api.boosters(phase==="draw"?[{e:"🧽",n:L("Mitao","Erase"),fn:function(){ strokes=[]; ink=inkMax; SND.play("slide"); hud(); }},{e:"▶",n:L("Chalo!","GO!"),fn:go}]:[]); }
  function go(){ if(phase!=="draw"||done) return; if(!strokes.length){ A.toast(L("✏️ Pehle ungli se line kheencho","✏️ Draw a line first")); return; } phase="run"; t0=performance.now(); SND.play("start"); hud(); if(!dogM) car.go=1; }
  function okPt(x,y){ if(dogM&&Math.hypot(x-dog.x,y-dog.y)<dog.r+8) return false; if(y<4||y>H-4||x<2||x>W-2) return false; return true; }
  api.cv.addEventListener("pointerdown",function(e){ if(phase!=="draw"||done||ink<4) return; var p=api.pt(e); if(!okPt(p[0],p[1])) return; curS=[p]; strokes.push(curS); try{ api.cv.setPointerCapture(e.pointerId); }catch(x){} });
  api.cv.addEventListener("pointermove",function(e){ if(!curS) return; var p=api.pt(e), q=curS[curS.length-1], d=Math.hypot(p[0]-q[0],p[1]-q[1]); if(d<5) return;
    if(!okPt(p[0],p[1])||ink<=0){ curS=null; return; } if(d>ink){ var k=ink/d; p=[q[0]+(p[0]-q[0])*k,q[1]+(p[1]-q[1])*k]; d=ink; } curS.push(p); ink-=d; if(Math.random()<.3) SND.play("tick"); if(ink<=0){ curS=null; SND.play("bad"); } hud(); });
  function up(){ if(curS&&curS.length<2) strokes.pop(); curS=null; hud(); }
  api.cv.addEventListener("pointerup",up); api.cv.addEventListener("pointercancel",up);
  function segs(){ var o=[]; strokes.forEach(function(st){ for(var i=1;i<st.length;i++) o.push([st[i-1][0],st[i-1][1],st[i][0],st[i][1]]); }); return o; }
  function endWin(){ if(done) return; done=true; var left=ink/inkMax; SND.play("win"); setTimeout(function(){ api.win(left>=.5?3:left>=.25?2:1,Math.round(100+left*400)); },700); }
  function endLose(why){ if(done) return; done=true; hurt=performance.now(); SND.play("bad"); SND.vib(120); setTimeout(function(){ api.lose(why); },900); }
  /* sateh: kis x par kaunse y (gaadi ke liye) */
  function surf(x){ var ys=[]; cliffs.forEach(function(cl){ if(x>=cl.x0&&x<=cl.x1) ys.push(cl.y); }); segs().forEach(function(s){ var a=Math.min(s[0],s[2]), b=Math.max(s[0],s[2]); if(x>=a&&x<=b&&b-a>.5){ var k=(x-s[0])/(s[2]-s[0]); ys.push(s[1]+(s[3]-s[1])*k-3); } }); return ys; }
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H); if(api.W!==W||api.H!==H){ /* size badla */ }
    var SG=segs();
    if(phase==="run"&&!done){
      if(dogM){ var el=(t-t0)/1000; hud();
        spawnT-=dt; if(spawnT<=0&&el<survive-1){ spawnT=Math.max(.12,.5-lv*.012); hives.forEach(function(h){ bees.push({x:h.x+(Math.random()-.5)*20,y:h.y+20,vx:(Math.random()-.5)*80,vy:60,r:11}); }); }
        var sp=150+Math.min(120,lv*5);
        bees.forEach(function(b){ var dx=dog.x-b.x, dy=dog.y-b.y, d=Math.hypot(dx,dy)||1; b.vx+=(dx/d*sp-b.vx)*dt*1.6+(Math.random()-.5)*300*dt; b.vy+=(dy/d*sp-b.vy)*dt*1.6+(Math.random()-.5)*300*dt;
          var vm=Math.hypot(b.vx,b.vy); if(vm>sp*1.3){ b.vx*=sp*1.3/vm; b.vy*=sp*1.3/vm; }
          b.x+=b.vx*dt; b.y+=b.vy*dt;
          SG.forEach(function(s){ var q=segDist(b.x,b.y,s[0],s[1],s[2],s[3]); if(q[0]<b.r+4){ var nx=(b.x-q[1])/(q[0]||1), ny=(b.y-q[2])/(q[0]||1); b.x=q[1]+nx*(b.r+4.5); b.y=q[2]+ny*(b.r+4.5); var dot=b.vx*nx+b.vy*ny; if(dot<0){ b.vx-=1.6*dot*nx; b.vy-=1.6*dot*ny; } } });
          rocks.forEach(function(r){ var dx2=b.x-r.x, dy2=b.y-r.y, dd=Math.hypot(dx2,dy2); if(dd<r.r+b.r){ b.x=r.x+dx2/dd*(r.r+b.r); b.y=r.y+dy2/dd*(r.r+b.r); b.vx=dx2/dd*sp; b.vy=dy2/dd*sp; } });
          cliffs.forEach(function(cl){ if(b.x>cl.x0&&b.x<cl.x1&&b.y>cl.y-b.r&&b.y<cl.y+20){ b.y=cl.y-b.r; b.vy=-Math.abs(b.vy)*.6; } });
          if(b.x<b.r){ b.x=b.r; b.vx=Math.abs(b.vx); } if(b.x>W-b.r){ b.x=W-b.r; b.vx=-Math.abs(b.vx); } if(b.y<b.r){ b.y=b.r; b.vy=Math.abs(b.vy); }
          if(Math.hypot(b.x-dog.x,b.y-dog.y)<dog.r+b.r-6) endLose(L("Makhkhi ne kaat liya!","A bee stung the dog!")); });
        if(el>=survive) endWin(); }
      else if(car.go){ var nx=car.x+130*dt, ys=surf(nx), best=null;
        ys.forEach(function(y){ if(y>=car.y-Math.max(10,130*dt*1.7)&&(best===null||y<best)) best=y; });
        if(best===null){ var any=ys.some(function(y){ return y<car.y; }); if(any){ stuckT+=dt; if(stuckT>1.2) endLose(L("Gaadi atak gayi — line bahut khadi","The car got stuck — too steep")); } else { car.x=nx; car.vy+=1500*dt; car.y+=car.vy*dt; } }
        else { stuckT=0; car.x=nx; if(best>car.y+2){ car.vy+=1500*dt; car.y=Math.min(best,car.y+car.vy*dt); if(car.y>=best){ car.vy=0; } } else { car.y=best; car.vy=0; } }
        rocks.forEach(function(r){ if(Math.hypot(car.x-r.x,car.y-12-r.y)<r.r+14) endLose(L("Gaadi patthar se takrai","The car hit a rock")); });
        var yb=surf(car.x-16).filter(function(y){ return Math.abs(y-car.y)<30; })[0], yf=surf(car.x+16).filter(function(y){ return Math.abs(y-car.y)<30; })[0];
        car.ang+=((yb!=null&&yf!=null?Math.atan2(yf-yb,32):0)-car.ang)*Math.min(1,dt*10);
        if(car.y>waterY){ splash={x:car.x,t:t}; endLose(L("Gaadi paani me gir gayi","The car fell in the water")); }
        if(car.x>=flagX) endWin(); } }
    /* --- draw --- */
    if(!dogM){ c.fillStyle="rgba(186,230,253,.45)"; c.fillRect(0,0,W,H); }
    if(!dogM){ var wg=c.createLinearGradient(0,waterY-10,0,H); wg.addColorStop(0,"rgba(56,189,248,.85)"); wg.addColorStop(1,"rgba(3,105,161,.95)"); c.fillStyle=wg; c.fillRect(0,waterY,W,H-waterY);
      c.strokeStyle="rgba(255,255,255,.5)"; c.lineWidth=2; c.beginPath(); for(var x=0;x<=W;x+=12) c.lineTo(x,waterY+Math.sin(x/20+t/300)*3); c.stroke(); }
    cliffs.forEach(function(cl,i){ if(dogM){ c.save(); c.fillStyle=cl.ledge?"#8b5a2b":"rgba(120,80,40,.0)"; if(cl.ledge){ c.fillRect(cl.x0,cl.y,cl.x1-cl.x0,14); c.fillStyle="#22c55e"; c.fillRect(cl.x0,cl.y-4,cl.x1-cl.x0,6); } else { c.fillStyle="#65a30d"; c.fillRect(0,cl.y,W,6); c.fillStyle="#a16207"; c.fillRect(0,cl.y+6,W,H-cl.y); } c.restore(); return; }
      var w=cl.x1-cl.x0; c.save(); c.fillStyle="#7c4a1e"; c.fillRect(cl.x0,cl.y,w,H-cl.y); at.draw(c,i?"cliffR":"cliffL",cl.x0+w/2,cl.y+Math.min(H-cl.y,w*1.1)/2,w+10,Math.min(H-cl.y,w*1.1)); c.fillStyle="#3f3f46"; c.fillRect(cl.x0,cl.y-4,w,8); c.fillStyle="#fde047"; for(var k=cl.x0+6;k<cl.x1;k+=24) c.fillRect(k,cl.y-1,12,2); c.restore(); });
    if(!dogM){ c.save(); at.ds(c,"flag",flagX,cliffs[1].y-30,40); c.restore(); }
    rocks.forEach(function(r){ at.ds(c,"rock",r.x,r.y,r.r*2.4); });
    hives.forEach(function(h){ at.ds(c,"hive",h.x,h.y,58); });
    /* line */ c.save(); c.lineCap="round"; c.lineJoin="round"; strokes.forEach(function(st){ c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=11; c.beginPath(); st.forEach(function(p,i){ if(i) c.lineTo(p[0]+2,p[1]+3); else c.moveTo(p[0]+2,p[1]+3); }); c.stroke();
      c.strokeStyle=dogM?"#1e293b":"#f59e0b"; c.lineWidth=8; c.beginPath(); st.forEach(function(p,i){ if(i) c.lineTo(p[0],p[1]); else c.moveTo(p[0],p[1]); }); c.stroke(); }); c.restore();
    if(dogM){ var dn=hurt?"dog_hurt":phase==="run"?(done?"dog_joy":"dog_fear"):"dog_ok"; at.ds(c,dn,dog.x,dog.y,dog.r*2.6);
      bees.forEach(function(b){ c.save(); c.translate(b.x,b.y); if(b.vx<0) c.scale(-1,1); at.ds(c,"bee",0,Math.sin(t/60+b.x)*2,b.r*2.8); c.restore(); });
      if(done&&!hurt){ at.ds(c,"burst",dog.x,dog.y-dog.r*1.4,50,.8); } }
    else { c.save(); c.translate(car.x,car.y-14); c.rotate(car.ang); at.ds(c,"car",0,0,58); c.restore(); if(splash&&t-splash.t<900) at.ds(c,"splash",splash.x,waterY-10,90,1-(t-splash.t)/900); }
    /* syahi patti */ var bw=Math.min(220,W*.55), bx=(W-bw)/2, by=6; c.save(); c.fillStyle="rgba(0,0,0,.45)"; c.fillRect(bx-3,by-3,bw+6,16); var k2=Math.max(0,ink/inkMax); c.fillStyle=k2>.5?"#22c55e":k2>.25?"#f59e0b":"#ef4444"; c.fillRect(bx,by,bw*k2,10); at.ds(c,"pencil",bx-16,by+5,26); c.restore();
    if(phase==="draw"&&!strokes.length){ c.save(); c.globalAlpha=.6+.4*Math.sin(t/250); c.fillStyle="#fff"; c.font="900 18px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.5)"; var tx=dogM?L("✏️ Kutte ko bachane ke liye line kheencho","✏️ Draw to protect the dog"):L("✏️ Khaai par pul kheencho","✏️ Draw a bridge over the gap");
      c.strokeText(tx,W/2,H*.3); c.fillText(tx,W/2,H*.3); c.restore(); } });
  hud(); if(window.__asbTest) window.__lsdbg=function(){ return {cliffs:cliffs,car:car,dog:dog,W:W,H:H,phase:phase,done:done}; };
  return {hint:function(){ A.toast(dogM?L("💡 Kutte ke upar chhatri jaisi gol line banao, dono taraf zameen tak","💡 Draw an umbrella-shaped arc over the dog, down to the ground"):L("💡 Baayein kinare se daayein kinare tak halki dhalaan wali seedhi line","💡 Draw a gentle straight line from edge to edge")); }, resize:function(){}, wrap:api.w};
}
var GAME=null;
A.games.ls={open:function(){ kit().then(function(){ var K=window.AGK; SK[0].n=K.L("Kutta Bachao","Save the Dog"); SK[1].n=K.L("Pul Banao","Bridge"); GAME=GAME||K.make({k:"ls",key:"asb_ls",n:"Line Se Bachao",cls:"lsw",e:"✏️",color:"#0ea5e9",logo:"/brand/ls_logo.webp",bg:"/brand/ls_bg.webp",skins:SK,start:start,
  tag:"✏️ "+K.L("Ek line kheencho — bachao ya pul banao","Draw one line — protect or build"),
  how:[K.L("Ungli se line kheencho. Syahi (upar ki patti) seemit hai. 🧽 Mitao = phir se.","Draw with your finger. Ink (top bar) is limited. 🧽 erases."),
       K.L("Taiyaar ho to ▶ Chalo dabao.","Press ▶ GO when ready."),
       K.L("🐶 Kutta Bachao: makhkhiyan kutte ki taraf aati hain — line deewar hai. Samay poora = jeet.","🐶 Save the Dog: bees fly at the dog — your line is a wall. Survive the timer."),
       K.L("🌉 Pul Banao: gaadi line par chal kar 🏁 tak jaaye. Bahut khadi line par atak jaati hai.","🌉 Bridge: the car drives on your line to the 🏁. Too steep and it gets stuck."),
       K.L("Kam syahi = zyada ⭐.","Less ink = more ⭐.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
