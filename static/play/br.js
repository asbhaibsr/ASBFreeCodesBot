/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🏍 Bike Daudao (v71) — blueprint ka Bike Racing. Pahadi raasta, ⛽ GAS daayein, 🛑 BRAKE baayein. Hawa me GAS = peeche jhuko, BRAKE = aage jhuko.
   Ulti zameen par utre = gir gaye. 🏁 tak pahuncho — jaldi = zyada ⭐. Flip (poora ghoomna) = bonus. Bike sab code se bani. Data: "asb_br". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
function start(api,lv){ var SND=api.SND, L=api.L, R=api.rng, K=window.AGK, BGI=K.img(["/brand/lb_bg.webp","/brand/bs_bg.webp","/brand/kz_bg.webp"][(lv-1)%3]);
  var AB=K.atlas("/brand/ag_bike.webp?v=1",{"bike":[0,0,300,271],"wheel":[302,0,157,160],"wheel2":[461,0,156,160],"flag":[619,0,154,160],"coin":[775,0,154,160],"fuel":[931,0,160,153],"ramp":[1093,0,260,138],"ground":[1355,0,256,134]}), PAT=null, PATW=128, coins=[], cgot=0;   /* v74: Asad ki tasveerein — Hill Climb jaisa look */
  var len=3000+lv*400, amp=40+Math.min(140,lv*7), ph=[R()*6,R()*6,R()*6], fr=[.004+R()*.002,.011+R()*.004,.023+R()*.006];
  var ramps=[]; for(var x0=900;x0<len-400;x0+=600+R()*700) if(R()<.4+lv*.02) ramps.push({x:x0,w:90+R()*60,h:40+R()*Math.min(90,lv*5)});
  function gy(x){ if(x<300) return 0; var k=Math.min(1,(x-300)/400), y=k*(Math.sin(x*fr[0]+ph[0])*amp+Math.sin(x*fr[1]+ph[1])*amp*.45+Math.sin(x*fr[2]+ph[2])*amp*.15*Math.min(1,lv/6));
    ramps.forEach(function(r){ if(x>r.x&&x<r.x+r.w) y-=(x-r.x)/r.w*r.h; }); return y; }
  var FUEL=lv>=5, fuel=100, burn=15+Math.min(7,lv*.18), cans=[]; if(FUEL) for(var cx0=900;cx0<len-200;cx0+=1600+Math.min(1000,lv*30)+R()*500) cans.push({x:cx0,got:0});   /* v72: Hill Climb jaisa ⛽ — net search */
  for(var qx=520;qx<len-180;qx+=260+R()*240){ var nC=3+((R()*3)|0), hh=30+R()*40; for(var qi=0;qi<nC;qi++) coins.push({x:qx+qi*34,h:hh+Math.sin(qi/(nC-1||1)*Math.PI)*26,got:0}); qx+=nC*34; }
  var b={x:120,y:0,vx:0,vy:0,a:0,va:0,ground:true}, gas=false, brk=false, done=false, t0=performance.now(), flips=0, spin=0, crashT=0, W, H, base;
  b.y=gy(b.x);
  function slope(x){ return Math.atan2(gy(x+12)-gy(x-12),24); }
  function hud(){ var s=(performance.now()-t0)/1000; api.hud([["Level",api.lv],["🏁",Math.max(0,Math.round((len-b.x)/10))+"m"],["🪙",cgot],FUEL?["⛽",Math.round(fuel)+"%"]:["🔄",flips]]);
    api.boosters([]); }
  var bt=[];
  function mkBtns(){ var w=api.w; bt.forEach(function(e){ e.remove(); }); bt=[];
    [["🛑 BRAKE","left","#ef4444","#7f1d1d",function(v){ brk=v; }],["⛽ GAS","right","#22c55e","#14532d",function(v){ gas=v; }]].forEach(function(o){ var e=document.createElement("button"); e.type="button"; e.textContent=o[0];
      e.style.cssText="position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));"+o[1]+":12px;z-index:5;width:42%;height:78px;border-radius:22px;border:4px solid "+o[3]+";background:linear-gradient(180deg,"+o[2]+","+o[3]+");color:#fff;font:900 1.3rem system-ui;box-shadow:0 6px 0 "+o[3]+";touch-action:none;user-select:none";
      var on=function(ev){ ev.preventDefault(); o[4](true); e.style.transform="translateY(4px)"; }, off=function(ev){ ev&&ev.preventDefault(); o[4](false); e.style.transform=""; };
      e.addEventListener("pointerdown",on); e.addEventListener("pointerup",off); e.addEventListener("pointerleave",off); e.addEventListener("pointercancel",off); w.appendChild(e); bt.push(e); }); }
  mkBtns();
  function key(e){ var d=e.type==="keydown"; if(e.key==="ArrowRight"||e.key==="d"){ gas=d; e.preventDefault(); } if(e.key==="ArrowLeft"||e.key==="a"){ brk=d; e.preventDefault(); } }
  window.addEventListener("keydown",key); window.addEventListener("keyup",key);
  function crash(){ if(done) return; done=true; crashT=performance.now(); SND.play("thud"); SND.play("bad"); SND.vib(150); setTimeout(function(){ api.lose(L("Bike ulat gayi!","You crashed!")); },900); }
  var hudT=0, eng=0;
  api.loop(function(dt,t){ var c=api.c; W=api.W; H=api.H; base=H*.6; c.clearRect(0,0,W,H);
    if(!done){ var g=900;
      for(var ci=0;ci<coins.length;ci++){ var cn=coins[ci]; if(cn.got||Math.abs(b.x-cn.x)>26) continue; if(b.y>gy(cn.x)-cn.h-70){ cn.got=1; cgot++; SND.play("coin"); } }
      if(FUEL){ if(gas&&fuel>0) fuel=Math.max(0,fuel-burn*dt); cans.forEach(function(k){ if(!k.got&&Math.abs(b.x-k.x)<45){ k.got=1; fuel=100; SND.play("coin"); A.toast("⛽ +100%"); } });
        if(fuel<=0&&b.ground&&Math.abs(b.vx)<12&&b.x<len){ done=true; SND.play("bad"); setTimeout(function(){ api.lose(L("Petrol khatam! Raste ke ⛽ dabbe uthao","Out of fuel! Grab the ⛽ cans")); },500); } }
      if(b.ground){ var sl=slope(b.x); b.a+=(sl-b.a)*Math.min(1,dt*12); var acc=(gas&&(!FUEL||fuel>0)?520:0)-(brk?700:0)+g*Math.sin(sl)*0.9; b.vx+=acc*dt*Math.cos(sl); b.vx*=(1-.25*dt); if(brk&&b.vx<0) b.vx=Math.max(b.vx,-60); b.vx=Math.min(b.vx,520+lv*6);
        var nx=b.x+b.vx*dt, ny=gy(nx), ball=b.y+b.vy*dt+.5*g*dt*dt;
        if(ny>ball+1.5&&b.vx>120){ b.ground=false; b.x=nx; b.vy+=g*dt; b.y=b.y+b.vy*dt; b.va=0; spin=0; SND.play("whoosh"); }
        else { b.vy=(ny-b.y)/dt; b.x=nx; b.y=ny; } }
      else { b.vy+=g*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.va+=((gas?-4.5:0)+(brk?4.5:0))*dt; b.va*=(1-.6*dt); b.a+=b.va*dt; spin+=b.va*dt;
        if(b.y>=gy(b.x)){ var sl2=slope(b.x), diff=Math.atan2(Math.sin(b.a-sl2),Math.cos(b.a-sl2)); if(Math.abs(diff)>1.0) crash(); else { b.ground=true; b.y=gy(b.x); b.vx*=Math.cos(diff)*.95; SND.play("thud");
            if(Math.abs(spin)>5.6){ var f=Math.floor(Math.abs(spin)/6.28+.12); flips+=f; SND.play("combo"); A.toast("🔄 FLIP x"+f+"!"); } } } }
      if(b.x>=len){ done=true; var s=(performance.now()-t0)/1000, par=len/420; SND.play("win"); setTimeout(function(){ api.win(s<=par*1.15?3:s<=par*1.6?2:1,Math.round(len/10+flips*100+Math.max(0,par*2-s)*20),flips?"🔄 "+flips:""); },400); }
      if(t-hudT>200){ hudT=t; hud(); }
      eng+=dt; if(gas&&eng>.14){ eng=0; SND.play("tick"); } }
    var cam=b.x-W*.3;
    /* aasmaan + pahad (v71: Asad ki tasveer peeche dheere khiskti hai) */ var sg=c.createLinearGradient(0,0,0,H); sg.addColorStop(0,"#38bdf8"); sg.addColorStop(1,"#fde68a"); c.fillStyle=sg; c.fillRect(0,0,W,H);
    if(K.ok(BGI)){ var bh2=H*.85, bw2=BGI.naturalWidth*bh2/BGI.naturalHeight, off=-(cam*.12)%(bw2*2); for(var xx=off;xx<W;xx+=bw2*2){ c.drawImage(BGI,xx,0,bw2,bh2); c.save(); c.translate(xx+bw2*2,0); c.scale(-1,1); c.drawImage(BGI,0,0,bw2,bh2); c.restore(); } }
    c.globalAlpha=.55; [[.2,"#93c5fd",80],[.45,"#60a5fa",50]].forEach(function(L2){ c.fillStyle=L2[1]; c.beginPath(); c.moveTo(0,H); for(var x=0;x<=W;x+=20){ var wx=x+cam*L2[0]; c.lineTo(x,base-L2[2]-Math.sin(wx*.006)*40-Math.sin(wx*.017)*15); } c.lineTo(W,H); c.fill(); }); c.globalAlpha=1;
    /* zameen */ c.fillStyle="#65a30d"; c.beginPath(); c.moveTo(0,H); for(var x=0;x<=W+10;x+=8) c.lineTo(x,base+gy(x+cam)); c.lineTo(W,H); c.fill();
    c.strokeStyle="#3f6212"; c.lineWidth=6; c.beginPath(); for(x=0;x<=W+10;x+=8){ var yy=base+gy(x+cam); if(x) c.lineTo(x,yy); else c.moveTo(x,yy); } c.stroke();
    if(!PAT&&K.ok(AB.img)){ try{ var oc=document.createElement("canvas"); oc.width=PATW; oc.height=64; var gf=AB.F.ground; oc.getContext("2d").drawImage(AB.img,gf[0]+gf[2]*.1,gf[1]+gf[3]*.5,gf[2]*.8,gf[3]*.38,0,0,PATW,64); PAT=c.createPattern(oc,"repeat"); }catch(e){ PAT=0; } }
    if(PAT&&PAT.setTransform){ try{ PAT.setTransform(new DOMMatrix().translate(-(cam%PATW),base)); }catch(e){} }
    c.fillStyle=PAT||"#a16207"; c.beginPath(); c.moveTo(0,H); for(x=0;x<=W+10;x+=8) c.lineTo(x,base+gy(x+cam)+18); c.lineTo(W,H); c.fill();
    /* 🏁 */ var fx=len-cam; if(fx<W+60){ var fy=base+gy(len); if(!AB.draw(c,"flag",fx+30,fy-52,96,100)){ c.fillStyle="#111"; c.fillRect(fx,fy-90,5,90); } }
    ramps.forEach(function(r){ var rx=r.x+r.w/2-cam; if(rx<-r.w||rx>W+r.w) return; var yb=base+gy(r.x-2), yt=base+gy(r.x+r.w-2); if(yb-yt<12) return; AB.draw(c,"ramp",rx,(yb+yt)/2+4,r.w*1.1,(yb-yt)*1.25); });
    var ct=performance.now()/1000; coins.forEach(function(cn){ if(cn.got) return; var kx=cn.x-cam; if(kx<-30||kx>W+30) return; var ky=base+gy(cn.x)-cn.h-14; var sx=Math.abs(Math.cos(ct*3+cn.x*.01)); if(!AB.draw(c,"coin",kx,ky,26*Math.max(.25,sx),26)){ c.fillStyle="#facc15"; c.beginPath(); c.arc(kx,ky,10,0,7); c.fill(); } });
    if(FUEL) cans.forEach(function(k){ if(k.got) return; var kx=k.x-cam; if(kx<-40||kx>W+40) return; var ky=base+gy(k.x)-26; if(!AB.draw(c,"fuel",kx,ky+Math.sin(performance.now()/300)*3,40,38)){ c.fillStyle="#b91c1c"; c.fillRect(kx-12,ky-14,24,30); } });
    /* bike (v74 tasveer) */ var bx=b.x-cam, by=base+b.y; c.save(); c.translate(bx,by); c.rotate(b.a); if(done&&crashT){ c.rotate((t-crashT)/150); }
    var BW=104, BH=BW*271/300, wr=BW*.165, wx0=-BW*.33, wx1=BW*.33, wsp=b.x/(wr||1);
    if(!AB.draw(c,"bike",0,-BH*.8-wr+BH/2,BW,BH)){ c.fillStyle="#dc2626"; c.fillRect(-24,-40,48,24); c.fillStyle="#111827"; c.beginPath(); c.arc(-20,-12,13,0,7); c.arc(22,-12,13,0,7); c.fill(); }
    else { AB.draw(c,"wheel",wx0,-wr,wr*2.05,wr*2.05,1,wsp); AB.draw(c,"wheel2",wx1,-wr,wr*2.05,wr*2.05,1,wsp); }
    c.restore();
    var pr=Math.min(1,b.x/len); c.fillStyle="rgba(0,0,0,.4)"; c.fillRect(W*.15,8,W*.7,10); c.fillStyle="#facc15"; c.fillRect(W*.15,8,W*.7*pr,10);
    if(FUEL){ c.fillStyle="rgba(0,0,0,.4)"; c.fillRect(W*.15,22,W*.7,8); c.fillStyle=fuel<25?(Math.floor(performance.now()/250)%2?"#ef4444":"#7f1d1d"):"#22c55e"; c.fillRect(W*.15,22,W*.7*fuel/100,8); } });
  hud();
  return {hint:function(){ A.toast(L("💡 Chadhai par GAS, utraai par halka BRAKE · hawa me seedha rakho","💡 Gas uphill, light brake downhill · stay level in the air")); }, resize:function(){}, wrap:api.w, off:function(){ window.removeEventListener("keydown",key); window.removeEventListener("keyup",key); bt.forEach(function(e){ e.remove(); }); }};
}
var GAME=null;
A.games.br={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"br",key:"asb_br",n:"Bike Daudao",cls:"brw",e:"🏍",color:"#dc2626",land:1,news:function(lv){ return lv===3?K.L("⛽ Petrol ab khatam hota hai — raste ke dabbe uthao! Ramp bhi aa gaye","⛽ Fuel runs out now — grab the cans! Ramps too"):""; },logo:"/brand/br_logo.webp",bg:"/brand/br_bg.webp",start:start,
  tag:"🏍 "+K.L("Pahadon par bike daudao","Ride the hills"),
  how:[K.L("⛽ GAS (daayein) = aage · 🛑 BRAKE (baayein) = ruko / peeche.","⛽ GAS (right) to go · 🛑 BRAKE (left) to slow."),
       K.L("Hawa me GAS = bike peeche jhukti hai, BRAKE = aage.","In the air GAS tilts back, BRAKE tilts forward."),
       K.L("Ulti ya bahut tedhi utri = gir gaye. Poora ghoom ke seedhe utre = 🔄 FLIP bonus.","Land at a bad angle and you crash. Full spins = 🔄 FLIP bonus."),
       K.L("🏁 tak pahuncho — jaldi = zyada ⭐.","Reach the 🏁 — faster = more ⭐.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
