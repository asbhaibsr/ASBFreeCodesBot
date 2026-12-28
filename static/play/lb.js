/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🌉 Pul Banao (v78) — line kheencho, wahi asli pul ban jaata hai (Matter.js physics, MIT).
   • Pul tukdon me bana hai, jod (joint) kheenchte hain: bhaari gaadi par jhukta hai, chee-chee karta hai, kamzor jod TOOT jaata hai.
   • Line ka sira zameen ke paas ho to 🔩 bolt lagta hai — sira hawa me raha to pul latak jaayega.
   • Gaadi khud chalti hai (🛑 se roko). Bahut khadi line = gaadi atak jaati / palat jaati hai.
   • Aage: bhaari truck, bus, 2-3 gaadiyan, beech ka khamba, upar latakta pathar, ⛵ naav ka raasta, 🪨 girte patthar, 💨 hawa, 🧊 barf, 🌋 lava, 🚀 kam gravity,
     ❓ ulta engineer (pul banne ke baad gaadi badal jaati hai). Har 10th level 👑 BOSS, har 30 level nayi duniya.
   Data sirf phone me: localStorage "asb_lb" (level) + "asb_lb_pw" (power). */
(function(){
"use strict";
var A=window.ASBG;
function js(src){ return new Promise(function(res,rej){ var s=document.createElement("script"); s.src=src; s.onload=res; s.onerror=function(){ s.remove(); rej(); }; document.head.appendChild(s); }); }
function ver(){ return String(A.v||"1").replace(/\./g,"-"); }
function kit(){ return Promise.all([window.AGK?0:js("/play/agk.v"+ver()+".js"), window.Matter?0:js("/play/matter.v"+ver()+".js")]); }
var F={"plank":[0,344,200,75],"beam":[202,344,200,89],"road":[606,344,200,90],"bolt":[808,344,200,139],"truck":[606,485,200,130],"brk":[808,485,200,98],"flag":[0,668,200,177],"splash":[202,668,200,132],"rock":[155,172,144,170],"burst":[786,172,170,169],"pencil":[301,172,139,170]};
var FV={"tractor":[0,0,158,115],"truck":[160,0,165,113],"ambulance":[486,0,162,108],"auto":[650,0,155,107],"erick":[807,0,153,107],"police":[962,0,161,105],"bus":[1283,0,168,98],"jeep":[1453,0,156,93],"taxi":[1611,0,162,91],"car":[1775,0,159,85]};
var FT={"grass":[515,0,64,64],"dirt":[581,0,64,64],"stone":[647,0,64,64],"dstone":[713,0,64,64],"sand":[779,0,64,64],"snow":[845,0,64,64],"lrock":[911,0,64,64],"sbrick":[462,74,64,64],"metal":[734,140,64,64],"ice":[668,140,64,64],"gbrick":[726,74,64,64],"spikes":[874,140,72,57],"cwall":[0,140,64,64]};
var FX_={"cloud":[448,425,110,74],"dust":[839,329,110,77],"bang":[0,224,110,103],"ex_rock":[819,425,110,69],"star":[560,425,78,74],"speed":[289,503,110,58]};
/* gaadiyan: m = bhaar, sp = raftaar, w = lambai (u me), fl = tasveer ulti */
var VH={car:{n:"🚗",m:1,sp:2.6,w:2.05},taxi:{n:"🚕",m:1.1,sp:2.6,w:2.1},auto:{n:"🛺",m:.8,sp:2.2,w:1.75},erick:{n:"🛺",m:.9,sp:2.2,w:1.8},jeep:{n:"🚙",m:1.4,sp:2.8,w:2.05},police:{n:"🚓",m:1.4,sp:3,w:2.1},ambulance:{n:"🚑",m:1.6,sp:2.8,w:2.15},bus:{n:"🚌",m:2.5,sp:2.2,w:2.9},tractor:{n:"🚜",m:2.3,sp:1.8,w:2.1},truck:{n:"🚚",m:3,sp:2,w:2.8,fl:1},dumper:{n:"🚛",m:3.3,sp:1.9,w:2.9,fl:1,ag:1}};
/* 🌍 har 30 level nayi duniya */
var WB=[
  {n:["Hara Ghaati","Green Valley"],bg:"/brand/bgx_teer4c.webp?v=1",top:"grass",fill:"dirt",below:"water",pk:"plank",g:1,fr:.9},
  {n:["Barf ka Desh","Snow Land"],bg:"/brand/bs_bg.webp?v=1",tint:"rgba(224,242,254,.38)",top:"snow",fill:"stone",below:"ice",pk:"beam",g:1,fr:.16},
  {n:["Registan","Desert"],bg:"/brand/st_bg.webp?v=1",tint:"rgba(251,191,36,.18)",top:"sand",fill:"sand",below:"water",pk:"plank",g:1,fr:.8,wind:1},
  {n:["Jwalamukhi","Volcano"],bg:"/brand/bz_bg.webp?v=1",tint:"rgba(127,29,29,.38)",top:"dstone",fill:"stone",below:"lava",pk:"beam",g:1,fr:.85},
  {n:["Aasmaan","Sky"],bg:"/brand/bs_bg.webp?v=1",top:"grass",fill:"dirt",below:"void",pk:"plank",g:1,fr:.9,wind:1},
  {n:["Raat ka Shehar","Night City"],bg:"/brand/bgx_teer4d.webp?v=1",top:"sbrick",fill:"dstone",below:"water",pk:"road",g:1,fr:.9,boat:1},
  {n:["Factory","Factory"],bg:"/brand/kh_bg.webp?v=1",tint:"rgba(30,41,59,.25)",top:"metal",fill:"gbrick",below:"spikes",pk:"beam",g:1,fr:.85,crate:1},
  {n:["Antariksh","Space"],bg:"/brand/bgx_teer4a.webp?v=1",top:"lrock",fill:"dstone",below:"void",pk:"beam",g:.45,fr:.9}];
var PW0={ink:2,steel:2,slow:2}, PRICE={ink:10,steel:15,slow:10};
function pwLoad(){ var o={}; try{ o=JSON.parse(localStorage.getItem("asb_lb_pw")||"{}")||{}; }catch(e){} Object.keys(PW0).forEach(function(k){ if(typeof o[k]!=="number") o[k]=PW0[k]; }); return o; }
function pwSave(o){ try{ localStorage.setItem("asb_lb_pw",JSON.stringify(o)); }catch(e){} }

/* 💡 madad wali line tabhi jab is level me ek baar haar chuke ho (pehle khud socho) */
function hfGet(lv){ try{ return (JSON.parse(localStorage.getItem("asb_lb_hf")||"{}")||{})[lv]|0; }catch(e){ return 0; } }
function hfAdd(lv){ try{ var o=JSON.parse(localStorage.getItem("asb_lb_hf")||"{}")||{}; o[lv]=(o[lv]|0)+1; var ks=Object.keys(o); if(ks.length>60) delete o[ks[0]]; localStorage.setItem("asb_lb_hf",JSON.stringify(o)); }catch(e){} }

function start(api,lv){
  var K=window.AGK, M=window.Matter, Bd=M.Bodies, B=M.Body, Cp=M.Composite, Cn=M.Constraint, Q=M.Query, Ev=M.Events;
  api.boosters([{e:"🖊",n:"…"},{e:"🔩",n:"…"}]); api.size();
  var at=K.atlas("/brand/ag_line.webp?v=1",F), va=K.atlas("/tn/a/veh4.webp",FV), tl=K.atlas("/tn/a/t25.webp",FT), fxa=K.atlas("/tn/a/x25.webp",FX_);
  var SND=api.SND, L=api.L, R=api.rng, LV=api.lv, e=lv, c=api.c, W=api.W, H=api.H;
  var u=Math.min(W/10,H/15), th=Math.max(8,u*.26), wi=Math.floor((LV-1)/30)%WB.length, wd=WB[wi];
  try{ var bgd=api.w.querySelector(".agbg"); if(bgd) bgd.style.backgroundImage="url("+wd.bg+")"; }catch(x){}
  var CAT={cliff:1,st:2,seg:4,end:8,car:16,rock:32};
  var eng=M.Engine.create({positionIterations:8,velocityIterations:6,constraintIterations:4}), world=eng.world; eng.gravity.y=wd.g;
  function wpick(pool){ var s=0; pool.forEach(function(p){ s+=p[1]; }); var r=R()*s; for(var i=0;i<pool.length;i++){ r-=pool[i][1]; if(r<=0&&pool[i][1]>0) return pool[i][0]; } return pool[0][0]; }

  /* ---------- level kaisa hoga ---------- */
  var BOSS=api.boss?["dumper","storm","convoy","quake"][(Math.round(LV/10)-1)%4]:null;
  var VLIST=[null,"car","car","taxi","auto","jeep","police","ambulance","bus","tractor"];
  var vk=VLIST[LV]||(BOSS==="dumper"?"dumper":BOSS==="storm"?"bus":BOSS==="convoy"?wpick([["car",2],["taxi",2],["jeep",1.5],["police",1.5]]):wpick([["car",3],["taxi",2],["jeep",2],["police",1.5],["ambulance",1.5],["erick",1],["bus",Math.min(3,e/12)],["tractor",Math.min(2,e/16)],["truck",Math.min(3,e/14)]]));
  var nCar=BOSS==="convoy"?3:BOSS?1:(LV>=14&&R()<Math.min(.45,.15+e*.005))?(LV>=30&&R()<.4?3:2):1;
  var twist=!BOSS&&LV>=11&&R()<.22, wind=BOSS==="storm"||(wd.wind&&R()<.7)||(LV>=20&&R()<.22), quake=BOSS==="quake";
  var rocksOn=BOSS==="dumper"||(LV>=15&&R()<.35)||(wd.crate&&R()<.6), pillarOn=LV>=12&&R()<.45, hangOn=LV>=18&&R()<.35, boatOn=(wd.boat&&R()<.8)||(LV>=25&&R()<.3);
  if(LV===12||BOSS==="dumper") pillarOn=true; if(LV===18) hangOn=true; if(LV===25) boatOn=true; if(LV===11) twist=true; if(LV===15) rocksOn=true; if(LV===20) wind=true; if(LV===14) nCar=2;
  if(window.__asbTest&&window.__lbForce){ var fo=window.__lbForce; if(fo.vk) vk=fo.vk; if(fo.n) nCar=fo.n; if(fo.tw!=null) twist=fo.tw; }
  if((wd.below!=="water"&&wd.below!=="ice")||BOSS) boatOn=false;   /* naav sirf paani par */
  if(boatOn) rocksOn=false;   /* naav + patthar ek saath nahi */
  var V=VH[vk], cwMax=u*Math.max(V.w,twist?VH.truck.w:0);

  /* ---------- zameen ---------- */
  var statics=[], rects=[], lx=Math.max(Math.min(W*(.17+R()*.1),u*4.5),cwMax+u*.95), gap=Math.min(W-lx-Math.max(cwMax*1.2,W*.18),W*(.3+Math.min(.28,e*.01))+R()*W*.06);
  gap=Math.min(gap,u*(4.5+Math.min(2.5,e*.05)));
  if(pillarOn&&gap<u*3.6){ lx=cwMax+u*.95; gap=Math.min(u*(4.5+Math.min(2.5,e*.05)),W-lx-Math.max(cwMax*1.15,W*.16)); }   /* khambe ke liye jagah */
  var rx=lx+gap, yl=H*(.5+R()*.13), dyUp=gap*Math.min(VH[vk].m>=2.3||twist?.26:.36,.1+e*.006), dyDn=gap*Math.min(.65,.18+e*.009), yr=Math.max(H*.34,Math.min(H*.74,yl+(R()<.5?-dyUp*R():dyDn*R()))), botY=H*.9;
  if(LV<=3) yr=yl+(LV-2)*u*.4;
  function addRect(x0,y0,x1,y1,tile,top,kind,ch){ var o={isStatic:true,friction:wd.fr,label:kind||"st",collisionFilter:{category:kind==="cliff"?CAT.cliff:CAT.st,mask:0xffff}}; if(ch) o.chamfer={radius:ch}; var b=Bd.rectangle((x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,o); Cp.add(world,b); statics.push(b); rects.push({x0:x0,y0:y0,x1:x1,y1:y1,tile:tile,top:top,b:b,k:kind}); return b; }
  addRect(-60,yl,lx,H+80,wd.fill,wd.top,"cliff",[0,u*.45,0,0]); addRect(rx,yr,W+60,H+80,wd.fill,wd.top,"cliff",[u*.45,0,0,0]);   /* kinare ka kona gol — pahiya atke nahi */
  var pil=null, hang=null, boat=null;
  if(pillarOn&&gap>u*3.4){ var pw=u*(.8+R()*.5), pxm=lx+gap*(.4+R()*.2), pty=Math.max(yl,yr)+u*(.3+R()*.6); addRect(pxm-pw/2,pty,pxm+pw/2,H+80,"stone","stone","pillar"); pil={x:pxm,y:pty,w:pw};
    if(!BOSS&&LV>=12) gap=gap; }
  var chMax=Math.max.apply(null,[vk,twist?"truck":vk].map(function(k){ var v=VH[k], f=v.ag?F.truck:FV[k]; return u*v.w*f[3]/f[2]; }));
  if(hangOn){ var hx=lx+gap*(.35+R()*.3), hw=u*(1.2+R()*1.2), hb=Math.min(yl,yr)-chMax*1.35-u*(.3+R()*.4); if(hb>u*2){ addRect(hx-hw/2,-60,hx+hw/2,hb,"stone","dstone","hang"); hang={x:hx,w:hw,y:hb}; } }
  if(boatOn&&!pil){ var zTop=Math.max(yl,yr)+u*(1.1+R()*.6); if(zTop<botY-u*1.2) boat={y0:zTop,x0:lx+u*.2,x1:rx-u*.2,x:lx,dir:1}; }
  var flagX=Math.min(W-u*.6,rx+cwMax*.9+u*.4);

  /* ---------- gaadi ---------- */
  var cars=[], carQ=[];
  function mkCar(k,x){ var v=VH[k], fr=v.ag?F.truck:FV[k]||FV.car, cw=u*v.w, ch=cw*fr[3]/fr[2], bh=ch*.42, wr=ch*.25, grp=B.nextGroup(true), cy=yl-wr*1.9-bh/2;
    var body=Bd.rectangle(x,cy,cw*.86,bh,{collisionFilter:{group:grp,category:CAT.car,mask:0xffff},density:.002*v.m,friction:.4,chamfer:{radius:bh*.3},label:"car"});
    var wA=Bd.circle(x-cw*.3,cy+bh*.45,wr,{collisionFilter:{group:grp,category:CAT.car,mask:0xffff},friction:.95,frictionStatic:5,density:.002*v.m,label:"wheel"}), wB=Bd.circle(x+cw*.3,cy+bh*.45,wr,{collisionFilter:{group:grp,category:CAT.car,mask:0xffff},friction:.95,frictionStatic:5,density:.002*v.m,label:"wheel"});
    var sA=Cn.create({bodyA:body,pointA:{x:-cw*.3,y:bh*.45},bodyB:wA,stiffness:.5,length:0,damping:.2}), sB=Cn.create({bodyA:body,pointA:{x:cw*.3,y:bh*.45},bodyB:wB,stiffness:.5,length:0,damping:.2});
    B.setMass(body,2.5*v.m); B.setMass(wA,.9*v.m); B.setMass(wB,.9*v.m);   /* bhaar sirf gaadi ke hisaab se — tasveer badi ho to bhaari na ho */
    Cp.add(world,[body,wA,wB,sA,sB]); var o={k:k,v:v,b:body,w:[wA,wB],s:[sA,sB],cw:cw,ch:ch,bh:bh,wr:wr,fr:fr,lastX:x,stT:0,flT:0,done:false}; cars.push(o); return o; }
  function rmCar(o){ Cp.remove(world,[o.b,o.w[0],o.w[1],o.s[0],o.s[1]]); cars.splice(cars.indexOf(o),1); }
  mkCar(vk,u*V.w*.5+u*.15); for(var qi=1;qi<nCar;qi++) carQ.push(vk);

  /* ---------- syahi ---------- */
  function ghost(){ var a=[lx-u*.35,yl-th*.5-1], b=[rx+u*.35,yr-th*.5-1], pts=[], i;
    if(pil){ var m=[pil.x,pil.y-th*.5-1]; for(i=0;i<=8;i++) pts.push([a[0]+(m[0]-a[0])*i/8,a[1]+(m[1]-a[1])*i/8]); for(i=1;i<=8;i++) pts.push([m[0]+(b[0]-m[0])*i/8,m[1]+(b[1]-m[1])*i/8]); return pts; }
    var up=boat?u*.6:gap*.06; for(i=0;i<=16;i++){ var k=i/16; pts.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-up*Math.sin(Math.PI*k)]); } return pts; }
  function plen(P){ var s_=0; for(var i=1;i<P.length;i++) s_+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); return s_; }
  var inkMax=plen(ghost())*(1.22+1.5*Math.exp(-(e-1)/14))+u*.6; if(BOSS) inkMax*=1.1; var ink=inkMax, PW=pwLoad(), boostInk=false, steel=false;
  var STR=1-Math.min(.32,e*.0055);   /* jod ki taqat (level ke saath kam) */

  /* ---------- haalat ---------- */
  var maxD=0, phase="draw", cur=null, chains=[], segs=[], joints=[], anchors=[], grpB=B.nextGroup(true), setT=0, brake=false, slowT=0, dead=false, won=false, endT=0, why="", lastHud="", breaks=0, bub=null, fxs=[], rocks=[], rockPlan=[], gust=0, gustT=2.5, boatX=0, quakeT=0, blkFx=null, twisted=false, maxSag=0, sayCd=0, hintT=LV===1?1:0;
  function say(t,ms){ bub={t:t,until:performance.now()+(ms||1700)}; }
  function carRect(o){ var b=o.b.bounds; return [b.min.x-u*.12,b.min.y-u*.6,b.max.x+u*.12,o.b.position.y+o.ch*.6]; }
  function blocked(a,p){ if(p[1]<4||p[1]>H-4||p[0]<2||p[0]>W-2) return true;
    if(Q.point(statics,{x:p[0],y:p[1]}).length) return true;
    for(var i=0;i<cars.length;i++){ var r=carRect(cars[i]); if(p[0]>r[0]&&p[0]<r[2]&&p[1]>r[1]&&p[1]<r[3]) return true; }
    if(boat&&p[0]>boat.x0-u*.2&&p[0]<boat.x1+u*.2&&p[1]>boat.y0) return true;
    return !!(a&&Q.ray(statics,{x:a[0],y:a[1]},{x:p[0],y:p[1]},th*.8).length); }
  function lift(p){ if(!Q.point(statics,{x:p[0],y:p[1]}).length) return p; for(var k=2;k<=th*2.4;k+=2){ if(!Q.point(statics,{x:p[0],y:p[1]-k}).length) return [p[0],p[1]-k-th*.5-1]; } return p; }
  api.cv.addEventListener("pointerdown",function(ev){ if(phase!=="draw"||cur) return; var p=lift(api.pt(ev)); if(blocked(null,p)){ blkFx={x:p[0],y:p[1],t:performance.now()}; SND.play("bad"); return; } cur={blk:false}; chains=[[p]]; try{ api.cv.setPointerCapture(ev.pointerId); }catch(x){} SND.play("click"); });
  api.cv.addEventListener("pointermove",function(ev){ if(!cur||phase!=="draw") return; var p=lift(api.pt(ev)), ch=chains[chains.length-1], q=ch[ch.length-1], d=Math.hypot(p[0]-q[0],p[1]-q[1]); if(d<6||ink<=0) return;
    if(cur.blk){ if(blocked(null,p)) return; chains.push([p]); cur.blk=false; return; }
    if(d>ink){ var k=ink/d; p=[q[0]+(p[0]-q[0])*k,q[1]+(p[1]-q[1])*k]; d=ink; }
    if(blocked(q,p)){ if(!cur.blk){ blkFx={x:p[0],y:p[1],t:performance.now()}; SND.play("tick"); } cur.blk=true; return; }
    ch.push(p); ink-=d; if(Math.random()<.25) SND.play("tick"); if(ink<=0){ SND.play("bad"); finish(); } });
  function finish(){ if(!cur) return; cur=null; chains=chains.filter(function(ch){ return ch.length>1&&plen(ch)>u*.5; }); if(!chains.length){ chains=[]; ink=inkMax; return; } build(); }
  api.cv.addEventListener("pointerup",finish); api.cv.addEventListener("pointercancel",finish);
  /* chhoti duri: point se sabse paas wali zameen (rect) */
  function nearSolid(p){ var best=1e9; rects.forEach(function(r){ var ddx=Math.max(r.x0-p[0],0,p[0]-r.x1), ddy=Math.max(r.y0-p[1],0,p[1]-r.y1); best=Math.min(best,Math.hypot(ddx,ddy)); }); return best; }
  function resample(ch,sl){ var out=[ch[0]], acc=0, prev=ch[0]; for(var i=1;i<ch.length;i++){ var p=ch[i], d=Math.hypot(p[0]-prev[0],p[1]-prev[1]); while(acc+d>=sl){ var k=(sl-acc)/d; prev=[prev[0]+(p[0]-prev[0])*k,prev[1]+(p[1]-prev[1])*k]; out.push(prev); d=Math.hypot(p[0]-prev[0],p[1]-prev[1]); acc=0; } acc+=d; prev=p; }
    var last=ch[ch.length-1]; if(Math.hypot(last[0]-out[out.length-1][0],last[1]-out[out.length-1][1])>sl*.35) out.push(last); else out[out.length-1]=last; return out; }
  function build(){ var sl=Math.max(16,Math.min(28,u*.62)), dens=.0026;
    /* sira kinare ki sateh par ho to use zameen ke barabar kar do — gaadi bina jhatke pul par chadhe */
    chains.forEach(function(ch0){ [0,ch0.length-1].forEach(function(ix){ var p=ch0[ix]; rects.forEach(function(r){ if(r.k==="cliff"&&p[0]>r.x0-th&&p[0]<r.x1+th&&Math.abs(p[1]-r.y0)<th*1.6) ch0[ix]=[p[0],r.y0+th*.45]; }); }); });
    chains.forEach(function(ch0){ var ch=resample(ch0,sl), list=[];
      for(var i=1;i<ch.length;i++){ var a=ch[i-1], b=ch[i], l=Math.hypot(b[0]-a[0],b[1]-a[1]), an=Math.atan2(b[1]-a[1],b[0]-a[0]);
        var isEnd=i===1||i===ch.length-1, s=Bd.rectangle((a[0]+b[0])/2,(a[1]+b[1])/2,l,th,{angle:an,density:dens,friction:Math.max(.6,wd.fr),frictionStatic:1,restitution:0,label:"seg",collisionFilter:{group:grpB,category:isEnd?CAT.end:CAT.seg,mask:isEnd?(CAT.st|CAT.car|CAT.rock):(CAT.cliff|CAT.st|CAT.car|CAT.rock)}}); s.hl=[Math.cos(an)*l/2,Math.sin(an)*l/2]; s.len=l; list.push(s); segs.push(s); }
      if(!list.length) return; Cp.add(world,list);
      for(i=1;i<list.length;i++){ var A_=list[i-1], B_=list[i], j=Cn.create({bodyA:A_,pointA:{x:A_.hl[0],y:A_.hl[1]},bodyB:B_,pointB:{x:-B_.hl[0],y:-B_.hl[1]},length:0,stiffness:.35,damping:.05}); j.dmg=0; joints.push(j); Cp.add(world,j); }
      for(i=2;i<list.length;i++){ var bj=Cn.create({bodyA:list[i-2],bodyB:list[i],stiffness:.35,damping:.05}); bj.bend=1; joints.push(bj); Cp.add(world,bj); }
      [[0,ch[0],-1],[list.length-1,ch[ch.length-1],1]].forEach(function(q){ var sg=list[q[0]], p=q[1]; if(nearSolid(p)<th*1.3+5){ var an_=Cn.create({pointA:{x:p[0],y:p[1]},bodyB:sg,pointB:{x:sg.hl[0]*q[2],y:sg.hl[1]*q[2]},length:0,stiffness:.6,damping:.05}); an_.dmg=0; an_.anc=1; an_.p=p; anchors.push(an_); Cp.add(world,an_); } else { anchors.push({free:1,p:p}); } }); });
    chains=[]; phase="settle"; setT=0; SND.play("thud"); hud(true); hintT=0;
    var fa=anchors.filter(function(a){ return a.free; }).length;
    say(fa?L("Arre! Pul ka sira hawa me hai 😨","Uh oh! One end is hanging 😨"):L(["Bhai pakka hai na? 😰","Ye pul hai ya jhoola? 😂","Main to aankh band kar raha hoon 🙈"][LV%3],["Bro, you sure? 😰","Is this a bridge or a swing? 😂","I'm closing my eyes 🙈"][LV%3]),1600); }

  /* ---------- power ---------- */
  function usePw(k,fn){ if(PW[k]>0){ PW[k]--; pwSave(PW); fn(); hud(true); return; }
    /* v95: khatam to 🎬 ad (+2, sirf Mini App / app) ya 🪙 — sh93 ki sheet */
    if(A.sh93&&A.sh93.adOrCoin){ A.sh93.adOrCoin("⚡ "+k.toUpperCase(),PRICE[k],2,function(kind){ if(kind==="ad"){ PW[k]+=1; pwSave(PW); fn(); hud(true); return; }
        if(A.coin&&A.coin.spend&&A.coin.spend(PRICE[k])){ A.toast("−"+PRICE[k]+" 🪙"); fn(); hud(true); return; } if(A.coin&&A.coin.poor) A.coin.poor(PRICE[k]); }); return; }
    if(A.coin&&A.coin.spend&&A.coin.spend(PRICE[k])){ A.toast("−"+PRICE[k]+" 🪙"); fn(); hud(true); return; } if(A.coin&&A.coin.poor) A.coin.poor(PRICE[k]); }
  function boostList(){ if(phase==="draw") return [
      {e:"🖊",n:L("Zyada syahi","More ink"),c:boostInk?"✔":(PW.ink||PRICE.ink+"🪙"),on:boostInk,fn:function(){ if(boostInk||cur) return; usePw("ink",function(){ boostInk=true; ink+=inkMax*.6; inkMax*=1.6; SND.play("ok"); }); }},
      {e:"🔩",n:L("Steel pul","Steel bridge"),c:steel?"✔":(PW.steel||PRICE.steel+"🪙"),on:steel,fn:function(){ if(steel) return; usePw("steel",function(){ steel=true; SND.play("clang"); say(L("Steel ka pul — double mazboot 💪","Steel bridge — twice as strong 💪"),1300); }); }}];
    var off=dead||won; return [
      {e:brake?"▶":"🛑",n:brake?L("Chalo","Go"):L("Ruko","Stop"),on:brake,fn:function(){ if(off) return; brake=!brake; SND.play(brake?"thud":"start"); hud(true); }},
      {e:"🐢",n:L("Dheema","Slow-mo"),c:slowT>0?"✔":(PW.slow||PRICE.slow+"🪙"),on:slowT>0,fn:function(){ if(off||slowT>0) return; usePw("slow",function(){ slowT=4; SND.play("slide"); }); }}]; }
  function hud(force){ var s=LV+"|"+Math.round(ink/inkMax*100)+"|"+phase+"|"+brake+"|"+(slowT>0)+"|"+cars.length+carQ.length+"|"+dead+won; if(!force&&s===lastHud) return; lastHud=s;
    var cn=(twisted?VH.truck.n:V.n)+(nCar>1?"×"+nCar:"")+(twist&&!twisted?" ❓":""); api.hud([["Level",LV],[L("Syahi","Ink"),Math.max(0,Math.round(ink/inkMax*100))+"%"],[L("Gaadi","Car"),cn]]); api.boosters(boostList()); }
  hud(true);

  /* ---------- haar / jeet ---------- */
  function fail(msg,o){ if(dead||won) return; dead=true; why=msg; endT=0; SND.play("bad"); SND.vib(160); api.fx.shake(.55); api.fx.flash("#ef4444",.22);
    say(L(["Mummyyy! 😱","Bachaooo! 😭","Engineer sahab ye kya kiya?! 😂","Mera insurance nahi hai! 😵"][Math.floor(Math.random()*4)],["Mommyyy! 😱","Heeelp! 😭","Engineer, what did you do?! 😂","I have no insurance! 😵"][Math.floor(Math.random()*4)]),2000); hud(true); }
  function winNow(){ if(dead||won) return; won=true; endT=0; SND.play("combo"); api.fx.flash("#fff7ae",.25); say(L(["Wah engineer sahab! 🏁","Paar ho gaye! 🎉","Pul zabardast tha! 😎"][LV%3],["Well done, engineer! 🏁","Made it across! 🎉","Great bridge! 😎"][LV%3]),2200); hud(true); }
  function crack(j,x,y){ Cp.remove(world,j); var i=joints.indexOf(j); if(i>=0) joints.splice(i,1); i=anchors.indexOf(j); if(i>=0) anchors[i]={free:1,p:j.p,broke:1}; breaks++;
    fxs.push({n:"bang",x:x,y:y,t:0,s:u*1.3}); SND.play("clang"); SND.vib(60); api.fx.shake(.35); if(performance.now()>sayCd){ sayCd=performance.now()+1500; say(L("KADAK! Pul toot raha hai 😱","CRACK! The bridge is breaking 😱"),1300); } }

  /* ---------- har kadam ---------- */
  var acc=0, STEP=1000/60, gs=function(){ return eng.gravity.y*eng.gravity.scale; };
  Ev.on(eng,"beforeUpdate",function(){
    var drive=phase==="drive"&&!brake&&!dead;
    cars.forEach(function(o){ var tgt=drive&&!o.done?o.v.sp/o.wr:0; o.w.forEach(function(wh){ var av=wh.angularVelocity; B.setAngularVelocity(wh,av+(tgt-av)*(drive?.25:.6)); }); if(o.done) o.w.forEach(function(wh){ B.setAngularVelocity(wh,wh.angularVelocity*.8); }); });
    if(gust!==0){ var f=gust*.00022; cars.forEach(function(o){ B.applyForce(o.b,o.b.position,{x:o.b.mass*f,y:0}); }); segs.forEach(function(s){ B.applyForce(s,s.position,{x:s.mass*f*1.4,y:0}); }); }
    if(quakeT>0){ segs.forEach(function(s){ B.applyForce(s,s.position,{x:(Math.random()-.5)*s.mass*.0016,y:(Math.random()-.5)*s.mass*.0022}); }); } });

  var creakCd=0;
  function check(dt){ var stF=steel?1.8:1, top=0; creakCd-=dt;
    joints.slice().forEach(function(j){ if(j.bend) return; var pa=Cn.pointAWorld(j), pb=Cn.pointBWorld(j), d=Math.hypot(pa.x-pb.x,pa.y-pb.y), lim=2.5*STR*stF; j.sm=(j.sm||0)*.85+d*.15; j.st=j.sm/lim; if(d>maxD) maxD=d; if(j.st>top) top=j.st;
      if(d>lim*1.75) crack(j,(pa.x+pb.x)/2,(pa.y+pb.y)/2); else if(j.sm>lim){ j.dmg+=dt*j.st*2.6; if(j.dmg>1) crack(j,(pa.x+pb.x)/2,(pa.y+pb.y)/2); } else j.dmg=Math.max(0,j.dmg-dt*.25); });
    if(top>.8&&creakCd<=0){ creakCd=.35+Math.random()*.3; SND.play(top>1?"bad":"slide"); if(top>.95&&performance.now()>sayCd){ sayCd=performance.now()+2500; say(L("Chee-chee... pul ro raha hai 😰","Creak... the bridge is crying 😰"),1200); } }
    anchors.slice().forEach(function(a){ if(a.free) return; var pb=Cn.pointBWorld(a), d=Math.hypot(a.p[0]-pb.x,a.p[1]-pb.y), lim=3.6*STR*stF; a.sm=(a.sm||0)*.85+d*.15; a.st=a.sm/lim; if(d>lim*1.75) crack(a,a.p[0],a.p[1]); else if(a.sm>lim){ a.dmg+=dt*a.st*2.4; if(a.dmg>1) crack(a,a.p[0],a.p[1]); } else a.dmg=Math.max(0,a.dmg-dt*.25); }); }

  /* ---------- tasveer ke tukde ---------- */
  var patC={}; function pat(n){ if(patC[n]) return patC[n]; var f=FT[n]; if(!f||!tl.img.complete||!tl.img.naturalWidth) return null; var s=Math.round(u*.9), o=document.createElement("canvas"); o.width=o.height=s; var x=o.getContext("2d"); x.drawImage(tl.img,f[0],f[1],f[2],f[3],0,0,s,s); try{ if(!x.getImageData(s>>1,s>>1,1,1).data[3]) return null; }catch(z){} x.fillStyle="rgba(0,0,0,.08)"; x.fillRect(0,s-1,s,1); x.fillRect(s-1,0,1,s); return (patC[n]=c.createPattern(o,"repeat")); }
  function rr(x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
  function stressCol(k){ k=Math.max(0,Math.min(1.4,k||0)); return k<.6?"#22c55e":k<.85?"#facc15":k<1?"#f97316":"#ef4444"; }
  var stars=[]; for(var si=0;si<40;si++) stars.push([R()*W,R()*H*.8,R()*1.6+.4]);

  api.loop(function(dt,t){
    if(phase!=="draw"){ var ts=slowT>0?.4:1; eng.timing.timeScale=ts; acc+=dt*1000; var n=0; while(acc>=STEP&&n<3){ M.Engine.update(eng,STEP); acc-=STEP; n++; } if(acc>STEP*3) acc=0; var gdt=dt*ts;
      check(gdt); if(slowT>0) slowT=Math.max(0,slowT-dt);
      if(phase==="settle"){ setT+=gdt; if(setT>1.15){ if(twist&&!twisted){ twisted=true; var o0=cars[0], x0=o0.b.position.x; rmCar(o0); mkCar("truck",x0); carQ=carQ.map(function(){ return "truck"; }); say(L("❗ Ulta! TRUCK aa gaya 😱","❗ Twist! A TRUCK showed up 😱"),1800); SND.play("bad"); setT=-.6; hud(true); }
          else { phase="drive"; SND.play("start"); hud(true); } } }
      if(phase==="drive"&&!dead&&!won){
        if(carQ.length&&cars.length){ var lc=cars[cars.length-1], nw=u*VH[carQ[0]].w; if(lc.b.position.x-lc.cw/2>nw+u*.5) mkCar(carQ.shift(),nw*.5+u*.15); }
        cars.forEach(function(o){ var p=o.b.position;
          if(o.gone) return;
          if(!brake&&!o.done&&!dead&&Math.random()<gdt*7) fxs.push({n:"dust",x:p.x-o.cw*.42,y:p.y+o.bh*.5,t:.12,s:u*.42}); /* v104: chalte pahiye se dhool */
          if(!o.done&&p.x>=flagX){ o.done=true; o.doneT=0; SND.play("coin"); fxs.push({n:"star",x:p.x,y:p.y-o.ch,t:0,s:u}); }
          if(o.done){ o.doneT+=gdt; if(o.doneT>.7){ o.gone=true; Cp.remove(world,[o.b,o.w[0],o.w[1],o.s[0],o.s[1]]); fxs.push({n:"star",x:p.x,y:p.y-o.ch*.5,t:0,s:u*1.4}); } return; }
          if(!brake&&!o.done){ if(p.x-o.lastX<2.5){ o.stT+=gdt; if(o.stT>2.8) fail(L("Gaadi atak gayi — chadhaai bahut khadi","The car got stuck — too steep"),o); } else { o.stT=0; o.lastX=p.x; } }
          var an=Math.abs(((o.b.angle%6.283)+9.425)%6.283-3.1416); if(an>1.75){ o.flT+=gdt; if(o.flT>.6) fail(L("Gaadi palat gayi! 🙃","The car flipped! 🙃"),o); } else o.flT=0;
          var lowY=wd.below==="water"||wd.below==="ice"||wd.below==="lava"?botY:H+40; if(p.y>lowY){ fxs.push({n:wd.below==="lava"?"bang":"splash",x:p.x,y:botY-u*.2,t:0,s:u*2.2,at:1}); fail(wd.below==="lava"?L("Gaadi lava me gir gayi! 🌋","The car fell into lava! 🌋"):wd.below==="void"||wd.below==="spikes"?L("Gaadi neeche gir gayi!","The car fell!"):L("Gaadi paani me gir gayi! 💦","The car fell into the water! 💦"),o); } });
        if(cars.length&&!carQ.length&&cars.every(function(o){ return o.done; })) winNow();
        /* girte patthar: pehli gaadi khaai ke upar aaye tab */
        if(rocksOn&&!rockPlan.done&&cars[0]&&cars[0].b.position.x>lx+u*.6){ rockPlan.done=1; var nr=BOSS?3:wd.crate?2:1+(e>30?1:0); for(var r_=0;r_<nr;r_++) rockPlan.push({t:.15+r_*.45,x:lx+gap*(.3+R()*.4)}); }
        rockPlan.forEach(function(q){ if(q.g) return; q.t-=gdt; if(q.t<=0){ q.g=1; var rr_=u*(wd.crate?.45:.38+R()*.2), b=wd.crate?Bd.rectangle(q.x,-u,rr_*2,rr_*2,{density:.004,label:"rock"}):Bd.polygon(q.x,-u,6,rr_,{density:.004,label:"rock"}); b.r=rr_; Cp.add(world,b); rocks.push(b); SND.play("whoosh"); } });
        if(quake&&cars[0]&&cars[0].b.position.x>lx){ if(!quake.t0){ quake={t0:1}; quakeT=2.4; say(L("Bhookamp!! 🌍😱","Earthquake!! 🌍😱"),1500); SND.play("thud"); } }
        if(quakeT>0){ quakeT-=gdt; api.fx.shake(.12); }
        var sag=0; segs.forEach(function(s){ var base=yl+(yr-yl)*((s.position.x-lx)/Math.max(1,gap)); sag=Math.max(sag,s.position.y-base); }); maxSag=Math.max(maxSag,sag);
        if(boat){ segs.concat(cars.filter(function(o){ return !o.gone; }).map(function(o){ return o.b; })).forEach(function(b){ if(dead) return; if(b.position.y>boat.y0-th*.3&&Math.abs(b.position.x-boatX)<u*1.3&&b.position.x>boat.x0&&b.position.x<boat.x1) fail(L("⛵ Naav pul se takra gayi!","⛵ The boat hit the bridge!"),null); }); } }
      if(wind&&!dead&&!won&&phase!=="draw"){ gustT-=gdt; if(gustT<=0){ if(gust){ gust=0; gustT=2+R()*1.5; } else { gust=(R()<.65?-1:1)*(BOSS==="storm"?1.6:1)*(.8+R()*.5); gustT=1.2+R()*.8; SND.play("whoosh"); } } }
      rocks.slice().forEach(function(b){ if(b.position.y>H+60){ Cp.remove(world,b); rocks.splice(rocks.indexOf(b),1); } });
      if(dead||won){ endT+=dt; if(endT>1.4&&endT-dt<=1.4){ if(won){ var left=ink/inkMax, st=left>=.45&&!breaks?3:left>=.2?2:1; awardPw(st); api.win(st,Math.round(120+left*380+LV*5-breaks*20)); } else { hfAdd(LV); api.lose(why); } } }
      hud(); }
    if(boat){ boatX+=dt*u*1.6*boat.dir; if(boatX>boat.x1-u*.6){ boat.dir=-1; } if(boatX<boat.x0+u*.6) boat.dir=1; }

    /* ===== draw ===== */
    c.clearRect(0,0,W,H);
    if(wd.tint){ c.fillStyle=wd.tint; c.fillRect(0,0,W,H); }
    if(wi===7||wi===5){ c.save(); c.fillStyle="#fff"; stars.forEach(function(s){ c.globalAlpha=.4+.4*Math.sin(t/500+s[0]); c.fillRect(s[0],s[1],s[2],s[2]); }); c.restore(); }
    /* neeche: paani / barf / lava / khaali / kaante */
    var bl=wd.below; if(bl==="water"||bl==="ice"||bl==="lava"){ var g=c.createLinearGradient(0,botY,0,H); if(bl==="lava"){ g.addColorStop(0,"#fde047"); g.addColorStop(.3,"#f97316"); g.addColorStop(1,"#7c2d12"); } else if(bl==="ice"){ g.addColorStop(0,"#e0f2fe"); g.addColorStop(1,"#38bdf8"); } else { g.addColorStop(0,"rgba(125,211,252,.95)"); g.addColorStop(1,"rgba(3,105,161,.98)"); }
      c.fillStyle=g; c.beginPath(); c.moveTo(0,H); for(var x=0;x<=W;x+=8) c.lineTo(x,botY+Math.sin(x/16+t/(bl==="lava"?600:300))*3); c.lineTo(W,H); c.fill();
      if(bl==="ice"){ c.fillStyle="rgba(255,255,255,.85)"; for(var fi=0;fi<4;fi++){ var fx_=(fi*W/4+t/40)%W; rr(fx_,botY+4,u*1.1,u*.3,u*.15); c.fill(); } }
      if(bl==="lava"){ c.fillStyle="#fde047"; for(var bi=0;bi<5;bi++){ var ph=(t/700+bi*.37)%1; c.globalAlpha=1-ph; c.beginPath(); c.arc((bi*97+40)%W,botY+8-ph*u*.8,3+ph*4,0,6.283); c.fill(); } c.globalAlpha=1; } }
    else if(bl==="spikes"){ for(var sx=0;sx<W;sx+=u*.8) tl.draw(c,"spikes",sx+u*.4,H-u*.35,u*.8,u*.65); }
    else if(wi===4){ for(var ci=0;ci<5;ci++) fxa.ds(c,"cloud",(ci*W/4+t/90)%(W+u*3)-u*1.5,H-u*(.6+ci%2*.5),u*3,.85); }
    if(boat){ c.save(); c.setLineDash([6,6]); c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=2; c.strokeRect(boat.x0,boat.y0,boat.x1-boat.x0,botY-boat.y0); c.restore();
      c.save(); c.translate(boatX,botY-u*.15+Math.sin(t/300)*2); if(boat.dir<0) c.scale(-1,1); c.fillStyle="#7c2d12"; c.beginPath(); c.moveTo(-u*1.1,-u*.3); c.lineTo(u*1.1,-u*.3); c.lineTo(u*.75,u*.25); c.lineTo(-u*.75,u*.25); c.fill(); c.fillStyle="#fff"; c.beginPath(); c.moveTo(0,-u*.35); c.lineTo(0,-u*1.6); c.lineTo(u*.85,-u*.4); c.fill(); c.strokeStyle="#451a03"; c.lineWidth=2; c.beginPath(); c.moveTo(0,-u*.3); c.lineTo(0,-u*1.7); c.stroke(); c.restore(); }
    rects.forEach(function(r){ var p=pat(r.tile); c.fillStyle=p||"#8b5a2b"; c.fillRect(r.x0,r.y0,r.x1-r.x0,Math.min(r.y1,H+2)-r.y0); if(r.top){ var tp=pat(r.top); if(tp){ c.fillStyle=tp; if(r.k==="hang") c.fillRect(r.x0,r.y1-u*.9,r.x1-r.x0,u*.9); else c.fillRect(r.x0,r.y0,r.x1-r.x0,u*.9); } }
      c.strokeStyle="rgba(0,0,0,.35)"; c.lineWidth=2; c.strokeRect(r.x0,Math.max(-2,r.y0),r.x1-r.x0,Math.min(r.y1,H+2)-Math.max(-2,r.y0)); });
    at.ds(c,"flag",flagX+u*.2,yr-u*.75,u*1.1);
    /* pul */
    var pk=steel?"beam":wd.pk;
    segs.forEach(function(s){ c.save(); c.translate(s.position.x,s.position.y); c.rotate(s.angle); if(!at.draw(c,pk,0,0,s.len+3,th*1.7)){ c.fillStyle="#a16207"; c.fillRect(-s.len/2,-th/2,s.len,th); } c.restore(); });
    joints.forEach(function(j){ if(j.bend||!(j.st>.32)) return; var p=Cn.pointAWorld(j); c.save(); c.fillStyle=stressCol(j.st); c.globalAlpha=Math.min(1,(j.st-.3)*3); c.beginPath(); c.arc(p.x,p.y,th*.38+(j.st>1?Math.sin(t/40)*1.5:0),0,6.283); c.fill(); c.restore(); });
    anchors.forEach(function(a){ if(a.free){ c.save(); c.globalAlpha=.55+.45*Math.sin(t/160); c.fillStyle="#ef4444"; c.font="900 "+Math.round(u*.5)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(a.broke?"💥":"✖",a.p[0],a.p[1]); c.restore(); return; }
      var pb=Cn.pointBWorld(a); at.ds(c,"bolt",pb.x,pb.y,u*.62); if(a.st>.6){ c.save(); c.strokeStyle=stressCol(a.st); c.lineWidth=3; c.beginPath(); c.arc(pb.x,pb.y,u*.36,0,6.283); c.stroke(); c.restore(); } });
    /* kheenchi jaa rahi line */
    if(chains.length){ c.save(); c.lineCap="round"; c.lineJoin="round"; [[th+5,"rgba(0,0,0,.3)"],[th,steel?"#94a3b8":"#b45309"],[2,"rgba(255,255,255,.45)"]].forEach(function(st){ c.strokeStyle=st[1]; c.lineWidth=st[0]; chains.forEach(function(ch){ c.beginPath(); ch.forEach(function(p,i){ if(i) c.lineTo(p[0],p[1]); else c.moveTo(p[0],p[1]); }); c.stroke(); }); });
      chains.forEach(function(ch){ [ch[0],ch[ch.length-1]].forEach(function(p,i){ if(i===0||!cur){ var ok=nearSolid(p)<th*1.3+5; c.fillStyle=ok?"#22c55e":"#ef4444"; c.beginPath(); c.arc(p[0],p[1],th*.55,0,6.283); c.fill(); } }); }); c.restore(); }
    rocks.forEach(function(b){ if(wd.crate){ c.save(); c.translate(b.position.x,b.position.y); c.rotate(b.angle); c.fillStyle=pat("cwall")||"#a16207"; c.fillRect(-b.r,-b.r,b.r*2,b.r*2); c.strokeStyle="#451a03"; c.lineWidth=2; c.strokeRect(-b.r,-b.r,b.r*2,b.r*2); c.restore(); } else at.ds(c,"rock",b.position.x,b.position.y,b.r*2.5,1,b.angle); });
    /* gaadiyan */
    cars.forEach(function(o){ if(o.gone) return; var b=o.b; c.save(); c.translate(b.position.x,b.position.y); c.rotate(b.angle); if(o.v.fl) c.scale(-1,1); var oy=o.bh*.45+o.wr-o.ch/2;
      if(o.v.ag) at.draw(c,"truck",0,oy,o.cw,o.ch); else va.draw(c,o.k,0,oy,o.cw,o.ch); c.restore(); });
    if(gust){ c.save(); c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=2; for(var gi=0;gi<7;gi++){ var gy=(gi*83+31)%(H*.8), gx=((t*.5*(gust>0?1:-1)+gi*137)%(W+120)+W+120)%(W+120)-60; c.beginPath(); c.moveTo(gx,gy); c.lineTo(gx-gust*u*1.4,gy); c.stroke(); } c.restore(); }
    fxs=fxs.filter(function(f){ f.t+=dt; if(f.t>.6) return false; (f.at?at:fxa).ds(c,f.n,f.x,f.y,f.s*(.6+f.t),1-f.t/.6); return true; });
    /* madad ki line */
    if(phase==="draw"&&hintT>0){ var gp=ghost(); c.save(); c.setLineDash([8,8]); c.lineDashOffset=-t/30; c.strokeStyle="rgba(255,255,255,.9)"; c.lineWidth=th*.8; c.lineCap="round"; c.shadowColor="rgba(0,0,0,.45)"; c.shadowBlur=6; c.beginPath(); gp.forEach(function(p,i){ if(i) c.lineTo(p[0],p[1]); else c.moveTo(p[0],p[1]); }); c.stroke(); c.restore();
      if(LV===1){ var k_=(t/1600)%1, gi_=Math.min(gp.length-1,Math.floor(k_*gp.length)); at.ds(c,"pencil",gp[gi_][0]+12,gp[gi_][1]-14,u*.9); } }
    if(blkFx&&performance.now()-blkFx.t<600){ var bk=(performance.now()-blkFx.t)/600; c.save(); c.globalAlpha=1-bk; c.strokeStyle="#ef4444"; c.lineWidth=4; c.beginPath(); c.arc(blkFx.x,blkFx.y,10+bk*14,0,6.283); c.stroke(); c.restore(); }
    /* syahi patti */
    var bw=Math.min(230,W*.56), bx=(W-bw)/2, by=8, k2=Math.max(0,ink/inkMax); c.save(); rr(bx-4,by-4,bw+8,18,9); c.fillStyle="rgba(0,0,0,.5)"; c.fill(); rr(bx,by,Math.max(10,bw*k2),10,5); c.fillStyle=k2>.45?"#22c55e":k2>.2?"#f59e0b":"#ef4444"; c.fill();
    [.2,.45].forEach(function(m){ c.fillStyle="rgba(255,255,255,.7)"; c.fillRect(bx+bw*m-1,by-2,2,14); }); at.ds(c,"pencil",bx-14,by+5,26); c.restore();
    if(slowT>0){ c.fillStyle="rgba(56,189,248,.10)"; c.fillRect(0,0,W,H); }
    /* baat */
    var c0=cars.filter(function(o){ return !o.gone; })[0], sp=c0?c0.b.position:{x:W*.7,y:yr-u};
    if(bub&&performance.now()<bub.until){ c.save(); c.font="800 "+Math.round(Math.max(12,u*.4))+"px system-ui"; var tw=c.measureText(bub.t).width, bh=u*.8, bxx=Math.max(6,Math.min(W-tw-24,sp.x-tw/2-9)), byy=Math.max(26,sp.y-u*1.6-bh);
      rr(bxx,byy,tw+18,bh,bh/2); c.fillStyle="#fff"; c.shadowColor="rgba(0,0,0,.3)"; c.shadowBlur=8; c.fill(); c.shadowBlur=0; c.beginPath(); c.moveTo(sp.x-6,byy+bh-1); c.lineTo(sp.x+6,byy+bh-1); c.lineTo(sp.x,byy+bh+9); c.fill();
      c.fillStyle="#1e1b4b"; c.textAlign="left"; c.textBaseline="middle"; c.fillText(bub.t,bxx+9,byy+bh/2+1); c.restore(); }
    if(phase==="draw"&&!chains.length&&LV<=3){ c.save(); c.globalAlpha=.65+.35*Math.sin(t/260); c.fillStyle="#fff"; c.font="900 "+Math.round(Math.max(15,u*.46))+"px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.55)";
      var tx=L("✏️ Ek kinare se doosre kinare tak pul kheencho","✏️ Draw a bridge from edge to edge"); c.strokeText(tx,W/2,H*.3,W-16); c.fillText(tx,W/2,H*.3,W-16); c.restore(); }
  });
  function awardPw(st){ var o=pwLoad(); if(st>=3||BOSS){ var ks=Object.keys(PW0), k=ks[Math.floor(Math.random()*ks.length)]; o[k]=(o[k]|0)+1; pwSave(o); setTimeout(function(){ A.toast("🎁 +1 "+({ink:"🖊",steel:"🔩",slow:"🐢"})[k]); },1600); } }
  var NEWS={1:L("Line kheencho — wahi pul hai, gaadi khud chalegi","Draw a line — it becomes the bridge"),3:L("Dono sire zameen ke paas rakho — 🔩 bolt tabhi lagega","Keep both ends near the ground — that's where 🔩 bolts go"),5:L("🚙 Jeep bhaari hai — jod laal ho to samjho khatra","🚙 The jeep is heavy — red joints mean danger"),8:L("🚌 Bus — lambi aur bhaari!","🚌 Bus — long and heavy!"),11:L("❓ Ulta engineer: pul banne ke baad gaadi badal sakti hai!","❓ Twist: the vehicle may change after you build!"),12:L("🗿 Beech me khamba — uska sahara lo","🗿 A pillar in the middle — use it"),14:L("🚗🚗 Do gaadiyan ek saath!","🚗🚗 Two cars at once!"),15:L("🪨 Upar se patthar girenge!","🪨 Rocks will fall!"),18:L("Upar latakta pathar — pul neeche se nikalo","A hanging rock — pass under it"),20:L("💨 Hawa! 🛑 se gaadi roko, phir chalao","💨 Wind! Use 🛑 to wait"),25:L("⛵ Naav ka raasta — pul jhuk kar naav se na takraaye","⛵ Boat lane — don't let the bridge sag into it")};
  var news=BOSS?({dumper:"👑 BOSS: "+L("Bada Dumper 🚛","Giant Dumper 🚛"),storm:"👑 BOSS: "+L("Toofan 💨","Storm 💨"),convoy:"👑 BOSS: "+L("3 Gaadiyan 🚗🚗🚗","3 Cars 🚗🚗🚗"),quake:"👑 BOSS: "+L("Bhookamp 🌍","Earthquake 🌍")})[BOSS]:(LV>1&&(LV-1)%30===0)?"🌍 "+L("Nayi duniya: ","New world: ")+L(wd.n[0],wd.n[1]):NEWS[LV]||"";
  if(window.__asbTest) window.__lbdbg=function(){ return {LV:LV,maxD:maxD,gap:gap,phase:phase,dead:dead,won:won,why:why,ink:ink,inkMax:inkMax,vk:vk,nCar:nCar,twist:twist,wind:wind,rocksOn:rocksOn,pil:!!pil,hang:!!hang,boat:!!boat,BOSS:BOSS,wd:wi,breaks:breaks,maxSag:maxSag,
    anchors:anchors.map(function(a){ return a.free?0:1; }),ancP:anchors.map(function(a){ return [Math.round(a.p[0]),Math.round(a.p[1]),a.free?(a.broke?"broke":"free"):"ok"]; }),joints:joints.filter(function(j){ return !j.bend; }).length,maxSt:Math.max.apply(null,[0].concat(joints.map(function(j){ return j.st||0; }))),cars:cars.map(function(o){ return [Math.round(o.b.position.x),Math.round(o.b.position.y),o.done]; }),ghost:ghost(),W:W,H:H,lx:lx,rx:rx,yl:yl,yr:yr}; };
  return {hint:function(){ if(LV>2&&hfGet(LV)<1&&phase==="draw"){ A.toast(L("🤔 Pehle khud socho! Ek baar haar gaye to 💡 madad wali line dikhegi.","🤔 Think first! Fail once and 💡 shows a helper line.")); return; } hintT=1; A.toast(pil?L("💡 Khambe ke upar se le jao — dono sire zameen par","💡 Go over the pillar — both ends on the ground"):(twist||V.m>=2.3||BOSS)?L("💡 Kinare se kinare tak, beech me thoda upar uthao. Bhaari gaadi / ❓ twist = 🔩 Steel pul lo!","💡 Edge to edge, lift the middle a bit. Heavy vehicle / ❓ twist = use 🔩 Steel!"):L("💡 Kinare se kinare tak, halki dhalaan, beech thoda upar","💡 Edge to edge, gentle slope, middle slightly raised")); }, resize:function(){}, wrap:api.w, news:news};
}
var GAME=null;
A.games.lb={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"lb",key:"asb_lb",n:"Pul Banao",cls:"lbw",e:"🌉",color:"#f97316",logo:"/brand/lb_logo.webp",bg:"/brand/lb_bg.webp",start:start,
  tag:"🌉 "+K.L("Line kheencho — pul banao, gaadi paar karao","Draw a line — build a bridge, get the car across"),
  how:[K.L("Ek kinare se doosre tak line kheencho — wahi asli pul ban jaata hai (jhukta hai, toot bhi sakta hai).","Draw from edge to edge — it becomes a real bridge (it sags and can break)."),
       K.L("Sira zameen ke paas ho to 🔩 bolt lagta hai. 🟢 sira = theek, 🔴 = hawa me.","Ends near the ground get a 🔩 bolt. 🟢 end = good, 🔴 = hanging."),
       K.L("Gaadi khud chalti hai — 🛑 se roko. Jod 🟡/🔴 ho to pul toot sakta hai. Bahut khadi line par gaadi atak/palat jaati hai.","The car drives itself — 🛑 to stop. 🟡/🔴 joints may snap. Too steep and the car stalls or flips."),
       K.L("Aage: truck, bus, 2-3 gaadiyan, khamba, naav, patthar, hawa, barf, lava, ❓ twist. Har 10th 👑 BOSS. Kam syahi = zyada ⭐.","Later: trucks, buses, convoys, pillars, boats, rocks, wind, ice, lava, ❓ twists. Every 10th is a 👑 BOSS. Less ink = more ⭐.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
