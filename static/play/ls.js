/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ✏️ Line Se Bachao (v78) — 🐶 Kutta Bachao, asli physics (Matter.js, MIT) ke saath.
   • Sirf EK line: ungli uthate hi line asli cheez ban jaati hai (gir sakti hai, khisak sakti hai) aur khatra turant shuru — koi GO button nahi.
   • 🐝 makhkhiyan kutte ki taraf udti hain, line se takra kar raasta (khaali jagah) dhoondti hain — jagah chhodi to pahunch jaayengi.
   • Khatre: 🐝 makhkhi · 🪨 patthar barish · 💧 paani · 🌋 lava · ⚫ kaante wala gola · 🐉 aag ke gole — aage combo bhi.
   • Har 10th level 👑 BOSS (Rani Makhkhi / Patthar Toofan / Dragon / Paani ki Lehar), har 25 level nayi duniya.
   • ⭐ kam syahi = zyada star. Power: 🖊 zyada syahi · 🧊 pakki line · 🛡 kawach · 🐢 dheema — khatam ho to sikkon se.
   Data sirf phone me: localStorage "asb_ls" (level) + "asb_ls_pw" (power). */
(function(){
"use strict";
var A=window.ASBG;
function js(src){ return new Promise(function(res,rej){ var s=document.createElement("script"); s.src=src; s.onload=res; s.onerror=function(){ s.remove(); rej(); }; document.head.appendChild(s); }); }
function ver(){ return String(A.v||"1").replace(/\./g,"-"); }
function kit(){ return Promise.all([window.AGK?0:js("/play/agk.v"+ver()+".js"), window.Matter?0:js("/play/matter.v"+ver()+".js")]); }
var F={"dog_ok":[0,0,136,170],"dog_fear":[138,0,170,152],"dog_joy":[310,0,147,170],"dog_hurt":[459,0,145,170],"bee":[606,0,170,154],"hive":[778,0,140,170],"swarm":[0,172,153,170],"rock":[155,172,144,170],"pencil":[301,172,139,170],"bar0":[442,172,170,61],"bar1":[614,172,170,62],"burst":[786,172,170,169],"plank":[0,344,200,75],"beam":[202,344,200,89],"rope":[404,344,200,73],"road":[606,344,200,90],"bolt":[808,344,200,139],"cliffL":[0,485,200,168],"cliffR":[202,485,200,181],"car":[404,485,200,108],"truck":[606,485,200,130],"brk":[808,485,200,98],"flag":[0,668,200,177],"splash":[202,668,200,132]};
/* TRUST NOTHING ki apni tasveerein (blocks / fx / boss) — hamare hi app ki */
var FT={"grass":[515,0,64,64],"dirt":[581,0,64,64],"stone":[647,0,64,64],"dstone":[713,0,64,64],"sand":[779,0,64,64],"snow":[845,0,64,64],"lrock":[911,0,64,64],"gravel":[0,74,64,64],"sbrick":[462,74,64,64],"plank":[594,74,64,64],"gbrick":[726,74,64,64],"cwall":[0,140,64,64],"lava":[206,140,64,64],"water":[272,140,64,64],"wood":[536,140,64,64],"leaves":[602,140,64,64],"ice":[668,140,64,64],"metal":[734,140,64,64],"spikes":[874,140,72,57]};
var FX_={"fball":[0,503,110,64],"ex_f":[199,329,110,91],"ex_o":[430,224,110,97],"dust":[839,329,110,77],"star":[560,425,78,74],"cloud":[448,425,110,74],"bang":[0,224,110,103],"ex_rock":[819,425,110,69],"heart":[401,503,59,57],"crown":[336,425,110,75]};
var FB={"dragon":[213,0,223,230],"golem":[464,232,230,212]};
/* 🌍 har 25 level nayi duniya (sab tasveerein app me pehle se) */
var WD=[
  {n:["Hara Baagh","Green Garden"],bg:"/brand/bgx_teer4c.webp?v=1",top:"grass",fill:"dirt",plat:"plank",g:1},
  {n:["Aasmaani Tapu","Sky Island"],bg:"/brand/bs_bg.webp?v=1",top:"grass",fill:"dirt",plat:"wood",g:1},
  {n:["Raat ka Shehar","Night City"],bg:"/brand/bgx_teer4d.webp?v=1",top:"sbrick",fill:"dstone",plat:"metal",g:1},
  {n:["Antariksh","Space"],bg:"/brand/bgx_teer4a.webp?v=1",top:"lrock",fill:"dstone",plat:"metal",g:.6},
  {n:["Bhootiya Gaon","Haunted Village"],bg:"/brand/bz_bg.webp?v=1",top:"gravel",fill:"stone",plat:"wood",g:1},
  {n:["Ghar ka Kaam","Building Site"],bg:"/brand/kh_bg.webp?v=1",top:"sand",fill:"stone",plat:"plank",g:1}];
var PW0={ink:2,ice:1,shield:2,slow:2}, PRICE={ink:10,ice:20,shield:15,slow:10};
function pwLoad(){ var o={}; try{ o=JSON.parse(localStorage.getItem("asb_ls_pw")||"{}")||{}; }catch(e){} Object.keys(PW0).forEach(function(k){ if(typeof o[k]!=="number") o[k]=PW0[k]; }); return o; }
function pwSave(o){ try{ localStorage.setItem("asb_ls_pw",JSON.stringify(o)); }catch(e){} }

/* 💡 madad wali line tabhi jab is level me ek baar haar chuke ho (pehle khud socho) */
function hfGet(lv){ try{ return (JSON.parse(localStorage.getItem("asb_ls_hf")||"{}")||{})[lv]|0; }catch(e){ return 0; } }
function hfAdd(lv){ try{ var o=JSON.parse(localStorage.getItem("asb_ls_hf")||"{}")||{}; o[lv]=(o[lv]|0)+1; var ks=Object.keys(o); if(ks.length>60) delete o[ks[0]]; localStorage.setItem("asb_ls_hf",JSON.stringify(o)); }catch(e){} }

function start(api,lv){
  var K=window.AGK, M=window.Matter, Bd=M.Bodies, B=M.Body, Cp=M.Composite, Q=M.Query, Ev=M.Events;
  var at=K.atlas("/brand/ag_line.webp?v=1",F), tl=K.atlas("/tn/a/t25.webp",FT), fxa=K.atlas("/tn/a/x25.webp",FX_), bsa=K.atlas("/brand/ag_boss.webp?v=1",FB);
  api.boosters([{e:"🖊",n:"…"},{e:"🧊",n:"…"}]); api.size();   /* neeche ki patti pehle — taaki maidan ka naap baad me na badle */
  var SND=api.SND, L=api.L, R=api.rng, LV=api.lv, e=lv, c=api.c, W=api.W, H=api.H;
  var u=Math.min(W/10,H/15), th=Math.max(7,u*.24), wi=Math.floor((LV-1)/25)%WD.length, wd=WD[wi];
  try{ var bgd=api.w.querySelector(".agbg"); if(bgd) bgd.style.backgroundImage="url("+wd.bg+")"; }catch(x){}
  var eng=M.Engine.create({positionIterations:8,velocityIterations:6,constraintIterations:3}), world=eng.world; eng.gravity.y=wd.g;
  var CAT={st:1,line:2,dog:4,bee:8,rock:16,liq:32,wall:64,top:128,fire:256,shad:512};
  var ALL=0xffff;
  function wpick(pool){ var s=0; pool.forEach(function(p){ s+=p[1]; }); var r=R()*s; for(var i=0;i<pool.length;i++){ r-=pool[i][1]; if(r<=0&&pool[i][1]>0) return pool[i][0]; } return pool[0][0]; }

  /* ---------- level kaisa hoga ---------- */
  var BOSS=api.boss?["queen","rockrain","dragon","wave"][(Math.round(LV/10)-1)%4]:null;
  var TUT={1:["bee"],2:["bee"],3:["rock"],4:["water"],5:["bee"],6:["ball"],7:["lava"],8:["bee"],9:["rock","bee"]};
  function pickHz(){ var a=wpick([["bee",3],["rock",2],["water",2],["lava",1.4],["ball",1.4],["fire",LV>20?1.2:0]]), out=[a];
    if(R()<Math.min(.65,.12+(LV-10)*.018)){ var b=a, n=0; while(b===a&&n++<9) b=wpick([["bee",3],["rock",2],["ball",1.2],["fire",LV>20?1:0]]); if(b!==a) out.push(b); }
    return out; }
  var HZ=BOSS?[BOSS]:(TUT[LV]||pickHz()), has=function(k){ return HZ.indexOf(k)>=0; };
  var liquid=has("water")||has("lava")||has("wave");
  var LAY=LV<=4?"flat":LV===5?"ledge":LV===8?"pit":BOSS==="wave"?"ledge":BOSS?"flat":wpick([["flat",2],["ledge",LV>=5?2:0],["pit",LV>=8?2:0],["blocks",LV>=12?2:0],["float",LV>=16?1.6:0],["cave",LV>=20?1.4:0],["step",LV>=10?1.5:0]]);
  if(has("ball")&&(LAY==="float"||LAY==="pit"||LAY==="ledge")) LAY=LV>=12&&R()<.5?"blocks":"flat";
  var survive=BOSS?14:Math.min(14,8+Math.floor(LV/8)+(api.hard?1:0));

  /* ---------- duniya banao ---------- */
  var gY=H-u*2.3, dogR=u*.72, plat=null, statics=[], drawS=[], pits=[], hives=[], pipes=[], ramps=[], dragon=null, blockers=[];
  function addStatic(x0,y0,x1,y1,tile,top,ang){ var w=x1-x0, h=y1-y0, b=Bd.rectangle(x0+w/2,y0+h/2,w,h,{isStatic:true,angle:ang||0,friction:.9,label:"st",collisionFilter:{category:CAT.st,mask:ALL}});
    Cp.add(world,b); statics.push(b); blockers.push(b); drawS.push({b:b,w:w,h:h,tile:tile||wd.fill,top:top}); return b; }
  function addPit(x0,x1,kind){ var p=Bd.rectangle((x0+x1)/2,gY+u*1.4,x1-x0,u*1.2,{isStatic:true,isSensor:true,label:"pit",collisionFilter:{category:CAT.st,mask:CAT.dog|CAT.rock}}); Cp.add(world,p); pits.push({x0:x0,x1:x1,y:gY+u*.55,k:kind,b:p}); }
  var pitKind=has("lava")?"lava":"water";
  var dx=W*(.3+R()*.4), dSup=gY;   // kutta kahan baithega (dSup = uske neeche ki zameen)
  if(LAY==="flat"||LAY==="blocks"||LAY==="cave"||LAY==="ledge"){ addStatic(-60,gY,W+60,H+80,wd.fill,wd.top); }
  if(LAY==="ledge"){ var lw=dogR*2+u*Math.max(.9,2.6-e*.04), ly=gY-u*(2.4+R()*2); dx=Math.max(lw/2+u,Math.min(W-lw/2-u,dx)); addStatic(dx-lw/2,ly,dx+lw/2,ly+u*.55,wd.plat,null); plat=[dx-lw/2,dx+lw/2,ly]; dSup=ly; }
  if(LAY==="pit"){ var pw=u*(2.2+R()*1.4), side=R()<.5?-1:1, px=W*.5+side*u*.4; addStatic(-60,gY,px-pw/2,H+80,wd.fill,wd.top); addStatic(px+pw/2,gY,W+60,H+80,wd.fill,wd.top); addPit(px-pw/2,px+pw/2,pitKind);
    dx=side<0?px+pw/2+(dogR*1.42+th*1.5+8)+th+u*(.1+R()*.5):px-pw/2-(dogR*1.42+th*1.5+8)-th-u*(.1+R()*.5); }
  if(LAY==="float"){ var fw=dogR*2+u*(.6+R()*.5), fy=gY-u*(1.8+R()*1.6); dx=W*(.35+R()*.3); addStatic(-60,gY,u*1.6,H+80,wd.fill,wd.top); addStatic(W-u*1.6,gY,W+60,H+80,wd.fill,wd.top); addPit(u*1.6,W-u*1.6,pitKind);
    addStatic(dx-fw/2,fy,dx+fw/2,fy+u*.5,wd.plat,null); plat=[dx-fw/2,dx+fw/2,fy]; dSup=fy; }
  if(LAY==="step"){ var sx=W*(.38+R()*.24), hi=u*(1.2+R()*.9), lft=R()<.5; addStatic(-60,lft?gY-hi:gY,sx,H+80,wd.fill,wd.top); addStatic(sx,lft?gY:gY-hi,W+60,H+80,wd.fill,wd.top);
    dx=lft?sx-(dogR*1.42+th*1.5+8)-th-u*(.1+R()*.5):sx+(dogR*1.42+th*1.5+8)+th+u*(.1+R()*.5); dSup=gY-hi; }
  if(LAY==="cave"){ var cw=u*(2.6+R()*1.4), cy=gY-u*(4.4+R()*.8); addStatic(dx-cw,cy,dx+cw,cy+u*.7,"stone",null); }
  if(LAY==="blocks"){ var nb=1+Math.floor(R()*Math.min(3,1+e/14)); for(var bi=0;bi<nb;bi++){ var bw=u*(.9+R()*1.1), bx=dx+(R()<.5?-1:1)*u*(1.6+R()*2.2), by=gY-u*(2+R()*3);
      if(Math.abs(bx-dx)<(dogR*1.42+th*1.5+8)+th+bw/2+4) continue; addStatic(bx-bw/2,by-bw/2,bx+bw/2,by+bw/2,R()<.5?"stone":"gbrick",null); } }
  dx=Math.max(dogR+u*.4,Math.min(W-dogR-u*.4,dx));
  /* parde ke kinare (sab ke liye) + upar ki chhat (sirf makhkhiyon ke liye) */
  [[-30,H/2,60,H*3,CAT.wall],[W+30,H/2,60,H*3,CAT.wall],[W/2,-30,W*2,60,CAT.top]].forEach(function(q){ Cp.add(world,Bd.rectangle(q[0],q[1],q[2],q[3],{isStatic:true,label:"wall",collisionFilter:{category:q[4],mask:q[4]===CAT.top?CAT.bee:(CAT.bee|CAT.liq|CAT.dog|CAT.line|CAT.rock)}})); });
  var dog=Bd.rectangle(dx,dSup-dogR*.86,dogR*1.5,dogR*1.7,{chamfer:{radius:dogR*.45},density:.004,friction:.95,frictionStatic:1,restitution:0,label:"dog",collisionFilter:{category:CAT.dog,mask:ALL}});
  B.setInertia(dog,Infinity); Cp.add(world,dog); blockers.push(dog);
  /* 💧/🌋 nali */
  function addPipe(kind,sd){ var py=u*(2.3+R()*1.3), mx=sd<0?u*(1.8+R()*1.2):W-u*(1.8+R()*1.2), x0=sd<0?-20:mx, x1=sd<0?mx:W+20;
    var pb=Bd.rectangle((x0+x1)/2,py,x1-x0,u*.62,{isStatic:true,label:"pipe",collisionFilter:{category:CAT.st,mask:ALL}}); Cp.add(world,pb); blockers.push(pb);
    pipes.push({k:kind,x:mx,y:py,sd:sd,b:pb,w:x1-x0,cx:(x0+x1)/2,rate:BOSS==="wave"?30:Math.min(30,18+e*.25),acc:0}); }
  if(has("water")) addPipe("water",dx>W/2?-1:1);
  if(has("lava")) addPipe("lava",dx>W/2?-1:1);
  if(BOSS==="wave"){ addPipe("water",-1); addPipe("water",1); }
  /* 🐝 chhatte */
  var nh=has("bee")?(e<6?1:e<18?2:(R()<.5?2:3)):0; if(BOSS==="queen") nh=3;
  for(var hi_=0;hi_<nh;hi_++){ var hx=nh===1?W*(.15+R()*.7):W*(.14+hi_*(.72/(nh-1)))+(R()-.5)*u*.6, hy=u*(1.3+R()*1.5);
    if(LAY==="cave"&&Math.abs(hx-dx)<u*4) hy=Math.min(hy,u*1.2);
    pipes.forEach(function(p){ var x0=p.cx-p.w/2-u*.8, x1=p.cx+p.w/2+u*.8; if(hx>x0&&hx<x1&&Math.abs(hy-p.y)<u*1.3) hx=p.sd<0?x1+u*.3:x0-u*.3; });
    var hb=Bd.circle(hx,hy,u*.55,{isStatic:true,label:"hive",collisionFilter:{category:CAT.st,mask:ALL}}); Cp.add(world,hb); blockers.push(hb);
    hives.push({x:hx,y:hy,b:hb,left:Math.min(36,(BOSS==="queen"?14:8)+Math.floor(e*.7)),cd:.05+hi_*.12,sh:0}); }
  /* ⚫ dhalaan + gola */
  var balls=[], ballQ=[];
  function addRamp(sd){ var ex=dx+sd*(dogR+u*(3+R()*1.2)), ey=dSup-u*.1, sxp=sd<0?-u*.5:W+u*.5, syp=ey-u*(4+R()*1.4);
    if(sd<0&&ex<u*2.5) ex=u*2.5; if(sd>0&&ex>W-u*2.5) ex=W-u*2.5;
    var mx=(sxp+ex)/2, my=(syp+ey)/2, ln=Math.hypot(ex-sxp,ey-syp), an=Math.atan2(ey-syp,ex-sxp);
    var rb=Bd.rectangle(mx,my-u*.2,ln,u*.4,{isStatic:true,angle:an,friction:.2,label:"ramp",collisionFilter:{category:CAT.st,mask:ALL}}); Cp.add(world,rb); blockers.push(rb); ramps.push({b:rb,ln:ln});
    ballQ.push({x:sd<0?u*.9:W-u*.9,y:syp-u*1.1,t:1.1+balls.length*.3}); }
  if(has("ball")){ addRamp(dx>W/2?-1:1); if(LV>=25&&R()<.5) addRamp(dx>W/2?1:-1); }
  if(has("fire")||BOSS==="dragon"){ var dsd=dx>W/2?-1:1; dragon={x:dsd<0?u*1.4:W-u*1.4,y:u*3,sd:dsd,cd:1.2,big:BOSS==="dragon"}; }

  /* ---------- syahi ---------- */
  var inkMax=1, ink=1, PW=pwLoad(), boostInk=false, iceArm=false;

  /* ---------- haalat ---------- */
  var shadow=null, blkFx=null, phase="draw", cur=null, line=null, lineAX=0, chains=[], iceLine=false, runT=0, dead=false, won=false, endT=0, why="", lastHud="";
  var bees=[], rocks=[], liqs=[], fires=[], shieldT=0, slowT=0, rockCd=.4, fxs=[], bub=null, dogHitT=0, sayCd=0, hintT=0, hurtT=0, joyT=0;
  function say(t,ms){ bub={t:t,until:performance.now()+(ms||1600)}; }
  say(L(["Bhai bachao! 🙏","Jaldi line kheencho!","Mujhe darr lag raha hai 😨","Ek line... sahi wali 😅"][LV%4],["Help me! 🙏","Draw a line, quick!","I'm scared 😨","One line... a good one 😅"][LV%4]),2600);

  /* ---------- line kheenchna ---------- */
  /* zameen ke andar ungli ho to line ko zameen ki sateh par utha do (zameen se line shuru karna aasaan) */
  function lift(p){ if(!Q.point(statics,{x:p[0],y:p[1]}).length) return p; for(var k=2;k<=th*2.2;k+=2){ var q=[p[0],p[1]-k]; if(!Q.point(statics,{x:q[0],y:q[1]}).length) return [q[0],q[1]-th*.5-1]; } return p; }
  function blocked(a,b){ if(b[1]<3||b[1]>H-3||b[0]<3||b[0]>W-3) return true; if(Math.hypot(b[0]-dog.position.x,b[1]-dog.position.y)<SAFE()) return true;
    if(Q.point(blockers,{x:b[0],y:b[1]}).length) return true; return !!(a&&Q.ray(blockers,{x:a[0],y:a[1]},{x:b[0],y:b[1]},th*.8).length); }
  function curLen(){ var s=0; chains.forEach(function(ch){ for(var i=1;i<ch.length;i++) s+=Math.hypot(ch[i][0]-ch[i-1][0],ch[i][1]-ch[i-1][1]); }); return s; }
  api.cv.addEventListener("pointerdown",function(ev){ if(phase!=="draw"||cur) return; var p=lift(api.pt(ev)); if(blocked(null,p)){ say(L("Yahan se nahi — khaali jagah se shuru karo","Not here — start in empty space"),1300); SND.play("bad"); return; }
    cur={blk:false}; chains=[[p]]; try{ api.cv.setPointerCapture(ev.pointerId); }catch(x){} SND.play("click"); });
  api.cv.addEventListener("pointermove",function(ev){ if(!cur||phase!=="draw") return; var p=lift(api.pt(ev)), ch=chains[chains.length-1], q=ch[ch.length-1], d=Math.hypot(p[0]-q[0],p[1]-q[1]);
    if(d<7||ink<=0) return;
    if(cur.blk){ if(blocked(null,p)) return; chains.push([p]); cur.blk=false; return; }
    if(d>ink){ var k=ink/d; p=[q[0]+(p[0]-q[0])*k,q[1]+(p[1]-q[1])*k]; d=ink; }
    if(blocked(q,p)){ if(!cur.blk){ blkFx={x:p[0],y:p[1],t:performance.now()}; SND.play("tick"); } cur.blk=true; return; }
    ch.push(p); ink-=d; if(Math.random()<.25) SND.play("tick"); if(ink<=0){ SND.play("bad"); finish(); } });
  function finish(){ if(!cur) return; cur=null; chains=chains.filter(function(ch){ return ch.length>1; });
    if(curLen()<u*.7){ chains=[]; ink=inkMax; return; } build(); }
  api.cv.addEventListener("pointerup",finish); api.cv.addEventListener("pointercancel",finish);
  /* Matter.js jodi hui (compound) cheez ka ghoomne ka bhaar (inertia) galat ginta hai — sahi karo, warna line kaanpti / udti hai */
  function fixI(b){ if(b.parts.length<2) return; var I=0; for(var i=1;i<b.parts.length;i++){ var p=b.parts[i], ddx=p.position.x-b.position.x, ddy=p.position.y-b.position.y; I+=p.inertia+4*p.mass*(ddx*ddx+ddy*ddy); } B.setInertia(b,I); }
  function build(){ var parts=[], opt={density:.004,friction:.9,frictionStatic:1.2,restitution:0,collisionFilter:{category:CAT.line,mask:ALL}};
    chains.forEach(function(ch){ for(var i=1;i<ch.length;i++){ var a=ch[i-1], b=ch[i], l=Math.hypot(b[0]-a[0],b[1]-a[1]); parts.push(Bd.rectangle((a[0]+b[0])/2,(a[1]+b[1])/2,l+th*.7,th,Object.assign({angle:Math.atan2(b[1]-a[1],b[0]-a[0])},opt))); } });
    if(!parts.length){ chains=[]; return; }
    line=parts.length===1?parts[0]:B.create(Object.assign({parts:parts},opt)); fixI(line); line.label="line"; line.collisionFilter={category:CAT.line,mask:ALL&~(CAT.bee|CAT.liq|CAT.rock|CAT.fire)};
    var sopt={isStatic:false,label:"shad",collisionFilter:{category:CAT.shad,mask:CAT.bee|CAT.liq|CAT.rock|CAT.fire}}, sp_=[];
    chains.forEach(function(ch){ for(var i=1;i<ch.length;i++){ var a=ch[i-1], b=ch[i], l=Math.hypot(b[0]-a[0],b[1]-a[1]); sp_.push(Bd.rectangle((a[0]+b[0])/2,(a[1]+b[1])/2,l+th*.7,th,Object.assign({angle:Math.atan2(b[1]-a[1],b[0]-a[0])},opt,sopt))); } });
    shadow=sp_.length===1?sp_[0]:B.create(Object.assign({parts:sp_},opt,sopt)); shadow.collisionFilter={category:CAT.shad,mask:CAT.bee|CAT.liq|CAT.rock|CAT.fire}; B.setStatic(shadow,true); Cp.add(world,shadow);
    if(iceArm){ B.setStatic(line,true); iceLine=true; }
    lineAX=line.angle; var ox=line.position.x, oy=line.position.y; chains=chains.map(function(ch){ return ch.map(function(p){ return [p[0]-ox,p[1]-oy]; }); });
    Cp.add(world,line); phase="run"; runT=0; SND.play("whoosh"); hud(true); hintT=0;
    var T={bee:["Makhkhiyan aa gayi!! 🐝","Bees are coming!! 🐝"],rock:["Upar dekho — patthar! 🪨","Look up — rocks! 🪨"],water:["Paani! Mujhe geela nahi hona 😭","Water! I don't want to get wet 😭"],lava:["Garam garam lava! 🌋","Hot hot lava! 🌋"],ball:["Gola aa raha hai! ⚫","A ball is coming! ⚫"],fire:["Dragon!! 🐉","Dragon!! 🐉"],queen:["Rani Makhkhi aa gayi! 👑🐝","The Queen Bee! 👑🐝"],rockrain:["Patthar toofan!! 🪨🪨","Rock storm!! 🪨🪨"],dragon:["Bada Dragon! 🐉🔥","Big Dragon! 🐉🔥"],wave:["Lehar aa rahi hai! 🌊","Here comes the wave! 🌊"]}[HZ[0]];
    if(T) say(L(T[0],T[1]),1800); }

  /* ---------- power (boosters) ---------- */
  function usePw(k,fn){ if(PW[k]>0){ PW[k]--; pwSave(PW); fn(); hud(true); return; }
    /* v95: khatam to 🎬 ad (+2, sirf Mini App / app) ya 🪙 — sh93 ki sheet */
    if(A.sh93&&A.sh93.adOrCoin){ A.sh93.adOrCoin("⚡ "+k.toUpperCase(),PRICE[k],2,function(kind){ if(kind==="ad"){ PW[k]+=1; pwSave(PW); fn(); hud(true); return; }
        if(A.coin&&A.coin.spend&&A.coin.spend(PRICE[k])){ A.toast("−"+PRICE[k]+" 🪙"); fn(); hud(true); return; } if(A.coin&&A.coin.poor) A.coin.poor(PRICE[k]); }); return; }
    if(A.coin&&A.coin.spend&&A.coin.spend(PRICE[k])){ A.toast("−"+PRICE[k]+" 🪙"); fn(); hud(true); return; }
    if(A.coin&&A.coin.poor) A.coin.poor(PRICE[k]); else A.toast("🪙 "+PRICE[k]); }
  function boostList(){ if(dead||won) return [{e:"🛡",n:L("Kawach","Shield"),fn:function(){}},{e:"🐢",n:L("Dheema","Slow-mo"),fn:function(){}}];
    if(phase==="draw") return [
      {e:"🖊",n:L("Zyada syahi","More ink"),c:boostInk?"✔":(PW.ink||PRICE.ink+"🪙"),on:boostInk,fn:function(){ if(boostInk||cur) return; usePw("ink",function(){ boostInk=true; ink+=inkMax*.6; inkMax*=1.6; SND.play("ok"); say(L("Waah, syahi bhar gayi! ✏️","Ink refilled! ✏️"),1200); }); }},
      {e:"🧊",n:L("Pakki line","Frozen line"),c:iceArm?"✔":(PW.ice||PRICE.ice+"🪙"),on:iceArm,fn:function(){ if(iceArm) return; usePw("ice",function(){ iceArm=true; SND.play("ok"); say(L("Line ab giregi nahi 🧊","Your line won't fall 🧊"),1300); }); }}];
    return [
      {e:"🛡",n:L("Kawach","Shield"),c:shieldT>0?"✔":(PW.shield||PRICE.shield+"🪙"),on:shieldT>0,fn:function(){ if(shieldT>0) return; usePw("shield",function(){ shieldT=4; SND.play("star"); }); }},
      {e:"🐢",n:L("Dheema","Slow-mo"),c:slowT>0?"✔":(PW.slow||PRICE.slow+"🪙"),on:slowT>0,fn:function(){ if(slowT>0) return; usePw("slow",function(){ slowT=4; SND.play("slide"); }); }}]; }
  function hud(force){ var left=Math.max(0,Math.ceil(survive-runT)), s=LV+"|"+Math.round(ink/inkMax*100)+"|"+left+"|"+phase+"|"+shieldT.toFixed(0)+slowT.toFixed(0)+"|"+dead+won;
    if(!force&&s===lastHud) return; lastHud=s;
    api.hud([["Level",LV],[L("Syahi","Ink"),Math.max(0,Math.round(ink/inkMax*100))+"%"],["⏱",phase==="draw"?survive:left]]); api.boosters(boostList()); }
  hud(true);

  /* ---------- khatre paida karo ---------- */
  var beeSp=Math.min(6,3.6+e*.05)*(wd.g<1?.85:1);
  function spawnBee(h,queen){ var b=Bd.circle(h.x+(R()-.5)*u*.4,h.y+u*.75,queen?u*.48:u*.2,{density:queen?.003:.0004,frictionAir:.02,friction:.05,restitution:.5,label:"bee",collisionFilter:{category:CAT.bee,mask:CAT.st|CAT.shad|CAT.dog|CAT.bee|CAT.wall|CAT.top}});
    b.ag={side:R()<.5?-1:1,stuck:0,t:0,lx:b.position.x,ly:b.position.y,q:!!queen}; B.setVelocity(b,{x:(R()-.5)*5,y:1+R()*2}); Cp.add(world,b); bees.push(b); h.sh=.25; }
  function spawnRock(big){ var r=u*(big?.55+R()*.35:.3+R()*.28), x=Math.max(r+4,Math.min(W-r-4,dog.position.x+(R()-.5)*u*(BOSS==="rockrain"?7:5))), b=Bd.polygon(x,-r-10,5+Math.floor(R()*3),r,{density:.004,friction:.6,restitution:.15,label:"rock",collisionFilter:{category:CAT.rock,mask:ALL&~CAT.top}});
    B.setAngularVelocity(b,(R()-.5)*.2); b.r=r; Cp.add(world,b); rocks.push(b); }
  function spawnLiq(p){ var r=u*.19, b=Bd.circle(p.x+(p.sd<0?u*.2:-u*.2)+(R()-.5)*u*.15,p.y+u*.56,r,{density:.0005,friction:0,frictionStatic:0,frictionAir:.008,restitution:.05,slop:.02,label:p.k,collisionFilter:{category:CAT.liq,mask:CAT.st|CAT.shad|CAT.dog|CAT.liq|CAT.rock|CAT.wall}});
    B.setVelocity(b,{x:-p.sd*(1.4+R()*.8),y:.5}); b.k=p.k; b.age=0; b.r=r; Cp.add(world,b); liqs.push(b); }
  function spawnBall(q){ var r=u*.55, b=Bd.circle(q.x,q.y,r,{density:.006,friction:.05,frictionAir:.001,restitution:.2,label:"ball",collisionFilter:{category:CAT.rock,mask:ALL&~CAT.top}}); b.r=r; Cp.add(world,b); balls.push(b); }
  function spawnFire(){ var r=u*(dragon.big?.34:.28), b=Bd.circle(dragon.x+dragon.sd*-u*.9,dragon.y+u*.2,r,{density:.002,frictionAir:0,label:"fire",collisionFilter:{category:CAT.fire,mask:CAT.st|CAT.shad|CAT.dog}});
    var ddx=dog.position.x-b.position.x, ddy=dog.position.y-b.position.y, d=Math.hypot(ddx,ddy)||1, sp=(dragon.big?4.4:3.6)+Math.min(1.6,e*.02);
    B.setVelocity(b,{x:ddx/d*sp,y:ddy/d*sp}); b.r=r; Cp.add(world,b); fires.push(b); SND.play("whoosh"); }
  function kill(arr,b){ var i=arr.indexOf(b); if(i>=0) arr.splice(i,1); Cp.remove(world,b); }
  function boom(x,y,n,sc){ fxs.push({n:n,x:x,y:y,t:0,s:sc||u*1.4}); }

  /* ---------- haar / jeet ---------- */
  function hurt(msg,src){ if(dead||won) return; if(shieldT>0){ if(src) B.setVelocity(src,{x:(src.position.x-dog.position.x)*.2,y:-4}); return; }
    dead=true; why=msg; endT=0; hurtT=performance.now(); SND.play("bad"); SND.vib(160); api.fx.shake(.6); api.fx.flash("#ef4444",.25);
    say(L(["Aaaauuu! 😭","Mummyyy! 😭","Arre baap re! 😵","Bhaiii! Kya kiya? 😂"][Math.floor(Math.random()*4)],["Owww! 😭","Mommyyy! 😭","Oh no! 😵","Bro! What was that? 😂"][Math.floor(Math.random()*4)]),2000); hud(true); }
  function winNow(){ if(dead||won) return; won=true; endT=0; joyT=performance.now(); SND.play("combo"); api.fx.flash("#fff7ae",.25);
    B.setVelocity(dog,{x:0,y:-6}); say(L(["Shukriya bhai! 🐶❤️","Tum to engineer nikle! 😎","Bach gaya! Party! 🎉"][LV%3],["Thanks bro! 🐶❤️","You're a genius! 😎","Saved! Party! 🎉"][LV%3]),2200); hud(true); }
  function pairs(ev){ ev.pairs.forEach(function(p){ var a=p.bodyA.parent||p.bodyA, b=p.bodyB.parent||p.bodyB, o=a===dog?b:b===dog?a:null; if(!o) return;
    var lb=o.label;
    if(lb==="bee") hurt(o.ag&&o.ag.q?L("Rani Makhkhi ne kaat liya!","The Queen Bee stung the dog!"):L("Makhkhi ne kaat liya!","A bee stung the dog!"),o);
    else if(lb==="rock"&&Math.hypot(o.velocity.x-dog.velocity.x,o.velocity.y-dog.velocity.y)>2.4) hurt(L("Patthar sar par gira!","A rock hit the dog!"),o);
    else if(lb==="ball") hurt(L("Kaante wale gole ne maara!","The spiky ball hit the dog!"),o);
    else if(lb==="water") hurt(L("Kutta bheeg gaya! 💧","The dog got wet! 💧"),null);
    else if(lb==="lava") hurt(L("Lava ne jala diya! 🌋","Burnt by lava! 🌋"),null);
    else if(lb==="fire"){ boom(o.position.x,o.position.y,"ex_f"); kill(fires,o); hurt(L("Aag ka gola laga! 🔥","Hit by a fireball! 🔥"),null); }
    else if(lb==="pit") hurt(pitKind==="lava"?L("Kutta lava me gir gaya!","The dog fell into lava!"):L("Kutta paani me gir gaya!","The dog fell into the water!"),null);
    else if(lb==="line"&&phase==="run"&&dogHitT<=0&&Math.hypot(o.velocity.x,o.velocity.y)>1.5){ dogHitT=3; if(!dead) say(L("Oye! Sar pe kyun? 😂","Hey! Not on my head! 😂"),1100); SND.play("thud"); } }); }
  Ev.on(eng,"collisionStart",pairs); Ev.on(eng,"collisionActive",function(ev){ if(!dead&&!won) ev.pairs.forEach(function(p){ var a=p.bodyA.parent||p.bodyA, b=p.bodyB.parent||p.bodyB, o=a===dog?b:b===dog?a:null; if(o&&(o.label==="bee"||o.label==="water"||o.label==="lava")) pairs({pairs:[p]}); }); });
  Ev.on(eng,"collisionStart",function(ev){ ev.pairs.forEach(function(p){ [p.bodyA,p.bodyB].forEach(function(x){ var b=x.parent||x; if(b.label==="fire"&&fires.indexOf(b)>=0){ var o=(p.bodyA.parent||p.bodyA)===b?(p.bodyB.parent||p.bodyB):(p.bodyA.parent||p.bodyA); if(o!==dog){ boom(b.position.x,b.position.y,"ex_f",u*1.1); kill(fires,b); SND.play("thud"); } } }); }); });

  /* ---------- har physics kadam ---------- */
  Ev.on(eng,"beforeUpdate",function(){ var g=eng.gravity, gs=g.y*g.scale, tx=dog.position.x, ty=dog.position.y;
    bees.forEach(function(b){ B.applyForce(b,b.position,{x:0,y:-b.mass*gs});
      var ag=b.ag, gx=tx, gy=ty; if(won||dead&&ag.t>400){ gx=b.position.x+(b.position.x<W/2?-300:300); gy=-300; }
      var ddx=gx-b.position.x, ddy=gy-b.position.y, d=Math.hypot(ddx,ddy)||1, ux=ddx/d, uy=ddy/d, sp=beeSp*(ag.q?.75:1)*(dead?.6:1);
      ag.t++; if(ag.t%10===0){ var mv=Math.hypot(b.position.x-ag.lx,b.position.y-ag.ly); ag.lx=b.position.x; ag.ly=b.position.y;
        if(mv<sp*3.2&&d>dogR*2) ag.stuck=Math.min(1,ag.stuck+.34); else ag.stuck=Math.max(0,ag.stuck-.2); if(ag.stuck>=1&&Math.random()<.07) ag.side*=-1; }
      var an=ag.side*ag.stuck*1.3, ca=Math.cos(an), sa=Math.sin(an), vx=ux*ca-uy*sa+(Math.random()-.5)*.9, vy=ux*sa+uy*ca+(Math.random()-.5)*.9, v=b.velocity;
      B.setVelocity(b,{x:v.x+(vx*sp-v.x)*.085,y:v.y+(vy*sp-v.y)*.085}); });
    liqs.forEach(function(b){ var v=b.velocity, sp=Math.hypot(v.x,v.y); if(sp>5.5) B.setVelocity(b,{x:v.x*5.5/sp,y:v.y*5.5/sp}); });
    fires.forEach(function(f){ B.applyForce(f,f.position,{x:0,y:-f.mass*gs}); });
    if(shieldT>0) bees.concat(rocks,liqs,balls).forEach(function(o){ var ddx=o.position.x-dog.position.x, ddy=o.position.y-dog.position.y, d=Math.hypot(ddx,ddy); if(d<dogR*2.1&&d>1){ B.applyForce(o,o.position,{x:ddx/d*o.mass*.004,y:ddy/d*o.mass*.004}); } }); });

  /* makhkhi line ko dhakel kar nahi hata sakti (warna halki line ud jaati) — makhkhi khud line se takra kar phisalti hai aur raasta dhoondti hai */
  /* makhkhi / paani / lava line ki 'parchhai' (sthir copy) se takraate hain — asli line ko dhakel nahi sakte (Matter.js me halke kan bhi bhaari cheez khiska dete hain).
     Patthar, gola, aag ka gola bhi parchhai se takraate hain. Asli line sirf girti/tikti hai (zameen, patti, kutte par). */
  Ev.on(eng,"beforeUpdate",function(){ if(shadow&&line){ B.setPosition(shadow,line.position); B.setAngle(shadow,line.angle); } });
  /* ---------- madad (hint): bhoot jaisi line ---------- */
  var SAFE=function(){ return dogR*1.42+th/2; };
  function ghost(){ var pts=[], cx=dog.position.x, cy=dog.position.y, base=(plat?plat[2]:dSup)-th*.5-1, i;
    /* chhatri (aadha ellipse) — sire zameen / patti ke kone par tikte hain, kutte ke upar jagah */
    var rx_=plat?Math.max(SAFE()+th*.5+4,(plat[1]-plat[0])/2+th*.62):SAFE()+th*.5+8, ry_=(base-cy)+SAFE()+th*.5+6;
    if(plat) for(i=0;i<=2;i++) pts.push([cx-rx_,plat[2]+u*.4-(plat[2]+u*.4-base)*i/2]);
    for(var k=plat?1:0;k<=24;k++){ var a=Math.PI+k/24*Math.PI; pts.push([cx+Math.cos(a)*rx_,base+Math.sin(a)*ry_]); }
    if(plat) for(i=1;i<=2;i++) pts.push([cx+rx_,base+(plat[2]+u*.4-base)*i/2]);
    return pts; }
  function plen(P){ var s_=0; for(var i=1;i<P.length;i++) s_+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); return s_; }

  /* ---------- tasveer ke tukde ---------- */
  var patC={}; function pat(n){ if(patC[n]) return patC[n]; var f=FT[n]; if(!f||!tl.img.complete||!tl.img.naturalWidth) return null; var s=Math.round(u*.9), o=document.createElement("canvas"); o.width=o.height=s; var x=o.getContext("2d"); x.drawImage(tl.img,f[0],f[1],f[2],f[3],0,0,s,s); try{ if(!x.getImageData(s>>1,s>>1,1,1).data[3]) return null; }catch(z){} x.fillStyle="rgba(0,0,0,.08)"; x.fillRect(0,s-1,s,1); x.fillRect(s-1,0,1,s); return (patC[n]=c.createPattern(o,"repeat")); }
  var liqC=document.createElement("canvas"), lx_=liqC.getContext("2d");
  function drawStatic(s){ var b=s.b; c.save(); c.translate(b.position.x,b.position.y); c.rotate(b.angle); var w=s.w, h=Math.min(s.h,H+80-b.position.y+s.h/2), p=pat(s.tile);
    c.fillStyle=p||"#8b5a2b"; c.fillRect(-w/2,-s.h/2,w,h); if(s.top){ var tp=pat(s.top); if(tp){ c.fillStyle=tp; c.fillRect(-w/2,-s.h/2,w,u*.9); } }
    c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=2; c.strokeRect(-w/2,-s.h/2,w,Math.min(h,s.h)); c.restore(); }
  function strokeChains(col,al){ c.save(); c.lineCap="round"; c.lineJoin="round"; c.globalAlpha=al||1;
    [[th+5,"rgba(0,0,0,.28)",2,3],[th,col,0,0],[Math.max(2,th*.25),"rgba(255,255,255,.35)",-1,-th*.25]].forEach(function(s){ c.strokeStyle=s[1]; c.lineWidth=s[0]; chains.forEach(function(ch){ c.beginPath(); ch.forEach(function(p,i){ if(i) c.lineTo(p[0]+s[2],p[1]+s[3]); else c.moveTo(p[0]+s[2],p[1]+s[3]); }); c.stroke(); }); }); c.restore(); }
  function rr(x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }

  /* ---------- game loop ---------- */
  /* syahi = madad wali line ki lambai x (shuru me 2.7 guna → aage sirf 1.25 guna) — har level hal ho sakta hai, par aage soch kar */
  var inkMax=plen(ghost())*(1.25+1.45*Math.exp(-(e-1)/12))+(has("ball")?u*1.2:0)+(liquid?u*.8:0); if(BOSS) inkMax*=1.12; ink=inkMax;
  var acc=0, STEP=1000/60;
  api.loop(function(dt,t){
    if(phase!=="draw"){ var ts=slowT>0?.42:1; eng.timing.timeScale=ts; acc+=dt*1000; var n=0; while(acc>=STEP&&n<3){ M.Engine.update(eng,STEP); acc-=STEP; n++; } if(acc>STEP*3) acc=0;
      var gdt=dt*ts; if(!dead&&!won){ runT+=gdt; if(runT>=survive) winNow(); } else { endT+=dt; if(endT>1.25&&endT-dt<=1.25){ if(won){ var left=ink/inkMax, st=left>=.5?3:left>=.25?2:1; awardPw(st); api.win(st,Math.round(100+left*400+LV*5)); } else { hfAdd(LV); api.lose(why); } } }
      if(shieldT>0) shieldT=Math.max(0,shieldT-dt); if(slowT>0) slowT=Math.max(0,slowT-dt); if(dogHitT>0) dogHitT-=dt;
      /* paida karna */
      if(!won&&!dead){ var dts=gdt;
        hives.forEach(function(h,i){ if(h.left<=0) return; h.cd-=dts; if(h.cd<=0){ spawnBee(h,BOSS==="queen"&&i===1&&h.left===Math.min(36,14+Math.floor(e*.7))); h.left--; h.cd=Math.max(.08,.32-e*.006)*(BOSS==="queen"?.8:1); } });
        if(has("rock")||BOSS==="rockrain"){ rockCd-=dts; if(rockCd<=0&&runT<survive-1.2){ spawnRock(BOSS==="rockrain"&&R()<.4); rockCd=BOSS==="rockrain"?.22:Math.max(.25,.6-e*.008); } }
        pipes.forEach(function(p){ if(runT>survive-1.5||liqs.length>(BOSS==="wave"?190:150)) return; p.acc+=dts*p.rate; while(p.acc>=1){ p.acc--; spawnLiq(p); } });
        ballQ.forEach(function(q){ if(!q.done&&runT>=q.t){ q.done=1; spawnBall(q); SND.play("thud"); } });
        if(dragon){ dragon.y=u*2.6+(Math.sin(runT*1.3)*.5+.5)*Math.max(u,dSup-u*5.5); dragon.cd-=dts; if(dragon.cd<=0&&runT<survive-1){ spawnFire(); dragon.cd=dragon.big?.75:Math.max(.8,1.5-e*.012); } } }
      liqs.slice().forEach(function(b){ b.age+=dt; if(b.position.y>H+40||b.age>(BOSS==="wave"?9:7)) kill(liqs,b); });
      rocks.slice().forEach(function(b){ if(b.position.y>H+60) kill(rocks,b); }); fires.slice().forEach(function(b){ if(b.position.x<-60||b.position.x>W+60||b.position.y>H+60||b.position.y<-80) kill(fires,b); });
      if(!dead&&!won&&dog.position.y>H+20) hurt(L("Kutta neeche gir gaya!","The dog fell!"),null);
      if(won) bees.slice().forEach(function(b){ if(b.position.y<-20) kill(bees,b); });
      hud(); }
    else if(LV===1&&!chains.length) hintT=Math.max(hintT,.01);

    /* ===== draw ===== */
    c.clearRect(0,0,W,H);
    if(wi===2||wi===4){ c.fillStyle="rgba(10,6,40,.18)"; c.fillRect(0,0,W,H); }
    pits.forEach(function(p){ var g=c.createLinearGradient(0,p.y,0,H); if(p.k==="lava"){ g.addColorStop(0,"#fde047"); g.addColorStop(.25,"#f97316"); g.addColorStop(1,"#7c2d12"); } else { g.addColorStop(0,"rgba(125,211,252,.95)"); g.addColorStop(1,"rgba(3,105,161,.98)"); }
      c.fillStyle=g; c.beginPath(); c.moveTo(p.x0,H); for(var x=p.x0;x<=p.x1;x+=8) c.lineTo(x,p.y+Math.sin(x/14+t/(p.k==="lava"?500:280))*3); c.lineTo(p.x1,H); c.fill(); });
    drawS.forEach(drawStatic);
    ramps.forEach(function(r){ var b=r.b; c.save(); c.translate(b.position.x,b.position.y); c.rotate(b.angle); c.fillStyle=pat("metal")||"#64748b"; c.fillRect(-r.ln/2,-u*.2,r.ln,u*.4); c.strokeStyle="rgba(0,0,0,.4)"; c.lineWidth=2; c.strokeRect(-r.ln/2,-u*.2,r.ln,u*.4); c.restore(); });
    pipes.forEach(function(p){ c.save(); var g=c.createLinearGradient(0,p.y-u*.31,0,p.y+u*.31); g.addColorStop(0,"#94a3b8"); g.addColorStop(.5,"#e2e8f0"); g.addColorStop(1,"#475569"); c.fillStyle=g; c.fillRect(p.cx-p.w/2,p.y-u*.31,p.w,u*.62);
      c.fillStyle="#334155"; c.fillRect(p.sd<0?p.x-u*.2:p.x,p.y-u*.42,u*.2,u*.84); if(phase==="draw"){ c.globalAlpha=.6+.4*Math.sin(t/200); c.font="900 "+Math.round(u*.6)+"px system-ui"; c.textAlign="center"; c.fillText(p.k==="lava"?"🌋":"💧",p.x-p.sd*u*.5,p.y+u*1.1); } c.restore(); });
    hives.forEach(function(h){ h.sh=Math.max(0,h.sh-dt); at.ds(c,"hive",h.x+(h.sh>0?Math.sin(t/25)*3:0),h.y,u*1.5); });
    if(dragon){ c.save(); c.translate(dragon.x,dragon.y); if(dragon.sd>0) c.scale(-1,1); bsa.ds(c,"dragon",0,Math.sin(t/180)*3,u*(dragon.big?3.2:2.3)); c.restore(); }
    ballQ.forEach(function(q){ if(!q.done){ c.save(); c.globalAlpha=.85; drawBall(q.x,q.y,u*.55,t/600); c.restore(); } });
    /* paani / lava: chhote gole ek saath mila kar */
    if(liqs.length){ if(liqC.width!==Math.ceil(W/3)){ liqC.width=Math.ceil(W/3); liqC.height=Math.ceil(H/3); } lx_.clearRect(0,0,liqC.width,liqC.height);
      ["water","lava"].forEach(function(k){ lx_.fillStyle=k==="lava"?"#ea580c":"#0ea5e9"; lx_.beginPath(); liqs.forEach(function(b){ if(b.k!==k) return; var x=b.position.x/3, y=b.position.y/3, r=b.r*1.45/3; lx_.moveTo(x+r,y); lx_.arc(x,y,r,0,6.283); }); lx_.fill();
        lx_.fillStyle=k==="lava"?"#facc15":"#7dd3fc"; lx_.beginPath(); liqs.forEach(function(b){ if(b.k!==k) return; var x=b.position.x/3, y=b.position.y/3-b.r*.25/3, r=b.r*.95/3; lx_.moveTo(x+r,y); lx_.arc(x,y,r,0,6.283); }); lx_.fill(); });
      c.save(); c.globalAlpha=.92; c.imageSmoothingEnabled=true; c.drawImage(liqC,0,0,W,H); c.restore(); }
    /* line */
    if(line){ c.save(); c.translate(line.position.x,line.position.y); c.rotate(line.angle-lineAX); strokeChains(iceLine?"#7dd3fc":"#231942"); c.restore(); }
    else if(chains.length){ strokeChains(iceArm?"#7dd3fc":"#231942",.95); }
    rocks.forEach(function(b){ at.ds(c,"rock",b.position.x,b.position.y,b.r*2.5,1,b.angle); });
    balls.forEach(function(b){ drawBall(b.position.x,b.position.y,b.r,b.angle); });
    /* kutta */
    var dn=dead?"dog_hurt":won?"dog_joy":phase==="run"?"dog_fear":"dog_ok", dp=dog.position, sq=dead?1+Math.sin(t/40)*.04:won?1+Math.sin(t/90)*.06:1;
    c.save(); c.translate(dp.x,dp.y); c.scale(sq,2-sq); at.ds(c,dn,phase==="run"&&!dead&&!won?Math.sin(t/35)*1.2:0,-dogR*.08,dogR*2.25); c.restore();
    if(shieldT>0){ c.save(); c.globalAlpha=.35+.2*Math.sin(t/90); c.strokeStyle="#7dd3fc"; c.lineWidth=4; c.fillStyle="rgba(125,211,252,.18)"; c.beginPath(); c.arc(dp.x,dp.y,dogR*1.9,0,6.283); c.fill(); c.stroke(); c.restore(); }
    bees.forEach(function(b){ var bv=b.velocity, bs=b.ag.q?u*1.5:u*.62; for(var gh=2;gh>=1;gh--){ c.save(); c.globalAlpha=.14*gh; c.translate(b.position.x-bv.x*gh*1.6,b.position.y-bv.y*gh*1.6); if(bv.x<0) c.scale(-1,1); at.ds(c,"bee",0,0,bs*.92); c.restore(); } }); /* v104: makhkhi ke peeche dhundhli lakeer (raftaar) */
    bees.forEach(function(b){ c.save(); c.translate(b.position.x,b.position.y); if(b.velocity.x<0) c.scale(-1,1); var sz=b.ag.q?u*1.5:u*.62; at.ds(c,"bee",0,Math.sin(t/50+b.id)*1.5,sz); if(b.ag.q) fxa.ds(c,"crown",0,-sz*.55,sz*.45); c.restore(); });
    fires.forEach(function(b){ c.save(); c.translate(b.position.x,b.position.y); c.rotate(Math.atan2(b.velocity.y,b.velocity.x)+Math.PI); fxa.ds(c,"fball",0,0,b.r*4); c.restore(); });
    fxs=fxs.filter(function(f){ f.t+=dt; if(f.t>.45) return false; fxa.ds(c,f.n,f.x,f.y,f.s*(.6+f.t),1-f.t/.45); return true; });
    if(won&&joyT&&performance.now()-joyT<1200) at.ds(c,"burst",dp.x,dp.y-dogR*1.6,u*1.6,.85);
    if(phase==="draw"){ c.save(); c.setLineDash([5,7]); c.strokeStyle="rgba(239,68,68,.45)"; c.lineWidth=2; c.beginPath(); c.arc(dp.x,dp.y,SAFE(),0,6.283); c.stroke(); c.restore(); }
    if(blkFx&&performance.now()-blkFx.t<600){ var bk=(performance.now()-blkFx.t)/600; c.save(); c.globalAlpha=1-bk; c.strokeStyle="#ef4444"; c.lineWidth=4; c.beginPath(); c.arc(blkFx.x,blkFx.y,10+bk*14,0,6.283); c.stroke(); c.font="900 16px system-ui"; c.textAlign="center"; c.fillStyle="#ef4444"; c.fillText("✖",blkFx.x,blkFx.y+6); c.restore(); }
    /* madad ki bhoot line */
    if(phase==="draw"&&hintT>0){ var gp=ghost(); c.save(); c.setLineDash([8,8]); c.lineDashOffset=-t/30; c.strokeStyle="rgba(255,255,255,.85)"; c.lineWidth=th*.8; c.lineCap="round"; c.shadowColor="rgba(0,0,0,.4)"; c.shadowBlur=6; c.beginPath(); gp.forEach(function(p,i){ if(i) c.lineTo(p[0],p[1]); else c.moveTo(p[0],p[1]); }); c.stroke(); c.restore();
      if(LV===1){ var k_=(t/1400)%1, gi=Math.min(gp.length-1,Math.floor(k_*gp.length)); at.ds(c,"pencil",gp[gi][0]+12,gp[gi][1]-14,u*.9); } }
    /* syahi ki patti */
    var bw=Math.min(230,W*.56), bx=(W-bw)/2, by=8, k2=Math.max(0,ink/inkMax); c.save(); rr(bx-4,by-4,bw+8,18,9); c.fillStyle="rgba(0,0,0,.5)"; c.fill(); rr(bx,by,Math.max(10,bw*k2),10,5); c.fillStyle=k2>.5?"#22c55e":k2>.25?"#f59e0b":"#ef4444"; c.fill();
    [.25,.5].forEach(function(m){ c.fillStyle="rgba(255,255,255,.7)"; c.fillRect(bx+bw*m-1,by-2,2,14); }); at.ds(c,"pencil",bx-14,by+5,26); c.font="900 11px system-ui"; c.textAlign="left"; c.fillStyle="#fde047"; c.fillText("⭐⭐⭐",bx+bw*.5+3,by+27); c.fillText("⭐⭐",bx+bw*.25+3,by+27); c.restore();
    /* waqt ka gola */
    if(phase==="run"&&!won){ var fr=Math.max(0,1-runT/survive), cx=W-u*.95, cy=u*1.45; c.save(); c.fillStyle="rgba(0,0,0,.45)"; c.beginPath(); c.arc(cx,cy,u*.7,0,6.283); c.fill(); c.strokeStyle=fr<.3?"#22c55e":"#fde047"; c.lineWidth=5; c.beginPath(); c.arc(cx,cy,u*.58,-Math.PI/2,-Math.PI/2+6.283*fr); c.stroke();
      c.fillStyle="#fff"; c.font="900 "+Math.round(u*.62)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(String(Math.max(0,Math.ceil(survive-runT))),cx,cy+1); c.restore(); }
    if(slowT>0){ c.save(); c.fillStyle="rgba(56,189,248,.10)"; c.fillRect(0,0,W,H); c.restore(); }
    /* kutte ki baat */
    if(bub&&performance.now()<bub.until){ c.save(); c.font="800 "+Math.round(Math.max(12,u*.4))+"px system-ui"; var tw=c.measureText(bub.t).width, bh=u*.8, bxx=Math.max(6,Math.min(W-tw-24,dp.x-tw/2-9)), byy=Math.max(26,dp.y-dogR*1.5-bh-12);
      rr(bxx,byy,tw+18,bh,bh/2); c.fillStyle="#fff"; c.shadowColor="rgba(0,0,0,.3)"; c.shadowBlur=8; c.fill(); c.shadowBlur=0; c.beginPath(); c.moveTo(dp.x-6,byy+bh-1); c.lineTo(dp.x+6,byy+bh-1); c.lineTo(dp.x,byy+bh+9); c.fill();
      c.fillStyle="#1e1b4b"; c.textAlign="left"; c.textBaseline="middle"; c.fillText(bub.t,bxx+9,byy+bh/2+1); c.restore(); }
    if(phase==="draw"&&!chains.length&&LV<=3){ c.save(); c.globalAlpha=.65+.35*Math.sin(t/260); c.fillStyle="#fff"; c.font="900 "+Math.round(Math.max(15,u*.48))+"px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.55)";
      var tx=L("✏️ Ek line kheencho — ungli uthate hi khel shuru!","✏️ Draw one line — lifting your finger starts it!"); c.strokeText(tx,W/2,H*.58,W-16); c.fillText(tx,W/2,H*.58,W-16); c.restore(); }
  });
  function drawBall(x,y,r,a){ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle="#334155"; c.beginPath(); for(var i=0;i<12;i++){ var an=i/12*6.283, an2=an+.26; c.lineTo(Math.cos(an)*r*1.32,Math.sin(an)*r*1.32); c.lineTo(Math.cos(an2)*r*.92,Math.sin(an2)*r*.92); } c.closePath(); c.fill();
    var g=c.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r); g.addColorStop(0,"#94a3b8"); g.addColorStop(1,"#1e293b"); c.fillStyle=g; c.beginPath(); c.arc(0,0,r,0,6.283); c.fill(); c.restore(); }
  function awardPw(st){ var o=pwLoad(); if(st>=3||BOSS){ var ks=Object.keys(PW0), k=ks[Math.floor(Math.random()*ks.length)]; o[k]=(o[k]|0)+1; pwSave(o); setTimeout(function(){ A.toast("🎁 +1 "+({ink:"🖊",ice:"🧊",shield:"🛡",slow:"🐢"})[k]); },1600); } }
  var NEWS={1:L("Line kheencho — makhkhiyan line se takra kar khaali jagah dhoondengi!","Draw a line — bees will search for any gap!"),3:L("🪨 Patthar barish! Kutte ke upar chhat banao","🪨 Rock rain! Build a roof over the dog"),4:L("💧 Paani! Kutte ko geela mat hone do","💧 Water! Keep the dog dry"),5:L("Oonchi patti par kutta — line kahan tikegi?","Dog on a ledge — where will your line rest?"),6:L("⚫ Kaante wala gola dhalaan se aayega!","⚫ A spiky ball rolls down the ramp!"),7:L("🌋 Lava! Ek boond bhi nahi","🌋 Lava! Not a single drop"),8:L("Paas me gaddha — line gire to kutta na dhakele","A pit nearby — don't push the dog in")};
  var news=BOSS?({queen:"👑 BOSS: Rani Makhkhi",rockrain:"👑 BOSS: "+L("Patthar Toofan","Rock Storm"),dragon:"👑 BOSS: Dragon 🐉",wave:"👑 BOSS: "+L("Paani ki Lehar","Tidal Wave")})[BOSS]:(LV>1&&(LV-1)%25===0)?"🌍 "+L("Nayi duniya: ","New world: ")+L(wd.n[0],wd.n[1]):NEWS[LV]||(LV===21?L("🐉 Ab dragon bhi aayega!","🐉 Dragons join in!"):"");
  if(window.__asbTest) window.__lsdbg=function(){ return {LV:LV,line:line?[line.position.x,line.position.y,line.angle,line.isStatic]:null,beeP:bees.map(function(b){ return [Math.round(b.position.x),Math.round(b.position.y)]; }),phase:phase,dead:dead,won:won,why:why,runT:runT,survive:survive,HZ:HZ,LAY:LAY,BOSS:BOSS,ink:ink,inkMax:inkMax,dog:{x:dog.position.x,y:dog.position.y,r:dogR},dSup:dSup,ghost:ghost(),bees:bees.length,liqs:liqs.length,rocks:rocks.length,W:W,H:H,u:u,wd:wi,hives:hives.map(function(h){ return [h.x,h.y]; })}; };
  return {hint:function(){ if(LV>2&&hfGet(LV)<1&&phase==="draw"){ A.toast(L("🤔 Pehle khud socho! Ek baar haar gaye to 💡 madad wali line dikhegi.","🤔 Think first! Fail once and 💡 shows a helper line.")); return; } hintT=1; A.toast(L("💡 Kutte ke upar chhatri jaisi gol line, dono sire zameen tak — koi jagah khaali mat chhodo","💡 An umbrella arc over the dog, both ends down to the ground — leave no gap")); }, resize:function(){}, wrap:api.w, news:news};
}
var GAME=null;
A.games.ls={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"ls",key:"asb_ls",n:"Line Se Bachao",cls:"lsw",e:"✏️",color:"#0ea5e9",logo:"/brand/ls_logo.webp",bg:"/brand/ls_bg.webp",start:start,
  tag:"🐶 "+K.L("Ek line kheencho — kutte ko bachao","Draw one line — save the dog"),
  how:[K.L("Ungli se EK line kheencho. Ungli uthate hi line asli ban jaati hai (gir bhi sakti hai) aur khatra turant aata hai.","Draw ONE line. When you lift your finger it becomes real (it can fall) and danger starts right away."),
       K.L("🐝 Makhkhiyan line se takra kar khaali jagah dhoondti hain — koi raasta mat chhodo. ⏱ waqt poora = jeet.","🐝 Bees look for any gap — leave none. Survive the ⏱ timer."),
       K.L("🪨 patthar, 💧 paani, 🌋 lava, ⚫ gola, 🐉 dragon — har level pichhle se mushkil. Har 10th level 👑 BOSS.","🪨 rocks, 💧 water, 🌋 lava, ⚫ balls, 🐉 dragons — every level is harder. Every 10th is a 👑 BOSS."),
       K.L("Kam syahi = zyada ⭐. Power: 🖊 🧊 🛡 🐢 — khatam ho to sikkon se lo.","Less ink = more ⭐. Powers: 🖊 🧊 🛡 🐢 — buy more with coins.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
