/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🪖 Fauj Control (v74 — Asad: "Mob Control jaisa banao", 5 screenshot dekh kar; purana "Fauj Badhao" git history me).
   Neeche apni TOP: ungli rakho = neeli fauj nikalti hai, idhar-udhar = top chalti hai. Fauj +N / ×N darwazon se guzre to badhti hai.
   Upar laal fauj ka QILA — laal sipahi neeche aate hain, neela-laal takrayein to dono khatam. Qila ka number 0 = jeet.
   Laal sipahi apni lakeer tak pahunche = ❤️ kam. Fauj chalane se ⭐ bharta hai — ⭐ CHAMPION button = bada neela pehalwan.
   Har level: kam multiplier, zyada laal fauj, hilte darwaze (L3+), number wale deewar (L4+), 👑 BOSS level par peela dev.
   v75: Asad ki tasveerein (fauj, top, darwaze, qila, sona, 15 boss, 12 dushman), tirchha 3D jaisa rasta, − aur ÷2 darwaze (L5+), tez/bhaari dushman (L6/8/12+).
   Net search: Mob Control = cannon se fauj, multiplier gates, moving gates, enemy base, champions, boss levels. Data sirf phone: "asb_fj". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var TH=[{n:"grass",side:"#4caf50",side2:"#2e7d32",road:"#8e9aa8",deco:"#1b5e20"},{n:"desert",side:"#e8b36a",side2:"#c98a3e",road:"#b9a48a",deco:"#2e7d32"},
        {n:"snow",side:"#eef4fb",side2:"#c7d6e6",road:"#9aa6b4",deco:"#2f6b3a"},{n:"beach",side:"#f3d9a4",side2:"#3ec7e6",road:"#7d8894",deco:"#2e9d4f"}];

var BOSSES=["gorilla","golem","robot","dragon","lava","iceking","slime","pharaoh","crab","vampire","mech","lich","darkwiz","kraken","doctor"];
var FA={"castle":[0,0,340,318],"giant":[342,0,260,232],"cannon":[604,0,177,200],"gb":[783,0,125,160],"gp":[910,0,126,160],"gold":[1038,0,150,145],"u_skel":[1190,0,88,110],"u_wiz":[1280,0,96,110],"u_knight":[1378,0,90,110],"u_eye":[1470,0,74,110],"u_lich":[1546,0,96,110],"u_drag":[1644,0,90,110],"u_arch":[1736,0,110,108],"u_robot":[1848,0,110,108],"u_golem":[0,320,110,103],"u_demon":[112,320,110,98],"u_gob":[224,320,110,95],"u_ogre":[336,320,110,86],"mb":[448,320,62,72],"mr":[512,320,60,72]}, FBS={"lich":[0,0,211,230],"dragon":[213,0,223,230],"darkwiz":[438,0,208,230],"lava":[648,0,219,230],"iceking":[869,0,215,230],"pharaoh":[1086,0,229,230],"vampire":[1317,0,221,230],"doctor":[1540,0,189,230],"kraken":[1731,0,222,230],"robot":[0,232,230,226],"gorilla":[232,232,230,220],"golem":[464,232,230,212],"slime":[696,232,230,212],"crab":[928,232,230,209],"mech":[1160,232,230,209]};
/* v75.2: 🛒 upgrade dukaan (phone me save) — design doc: coins, upgrades, powers */
var UPK="asb_fj_up";
function upLoad(){ try{ var o=JSON.parse(localStorage.getItem(UPK)||"{}"); return {c:o.c|0,f:o.f|0,s:o.s|0,h:o.h|0}; }catch(e){ return {c:0,f:0,s:0,h:0}; } }
function upSave(o){ try{ localStorage.setItem(UPK,JSON.stringify(o)); }catch(e){} }
function upCost(n){ return 40+n*35; }
/* v104 (Asad: "Play Store jaisa", 3D): ASLI 3D maidan (three.js, MIT) — zameen, rasta, kinare ki patti, baad, low-poly ped / pathar / jhaadi,
   suraj ki roshni + chhaya, aasmaan. Fauj, darwaze, qila, dev — Asad ki apni tasveerein hi (koi tasveer nahi hati), ab asli perspective me.
   Camera aise set hota hai ki neeche top aur upar qila wahi jagah rahein — khel bilkul wahi. WebGL na chale to purana 2D. */
var T3P=null; function three(){ return T3P||(T3P=import("/g/three/three.module.min.js")); }
function make3dF(api,THREE,th){
  var stage=api.cv.parentNode, gc=document.createElement("canvas"); gc.className="fj3d"; gc.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0;border-radius:inherit";
  stage.insertBefore(gc,api.cv); api.cv.style.position=api.cv.style.position||"relative"; api.cv.style.zIndex="1";
  var low=(navigator.hardwareConcurrency||4)<=4, ren=new THREE.WebGLRenderer({canvas:gc,antialias:!low,alpha:false,powerPreference:"high-performance"});
  ren.setPixelRatio(Math.min(low?1.2:1.6,window.devicePixelRatio||1)); ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.05; ren.outputColorSpace=THREE.SRGBColorSpace;
  var sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(42,1,5,8000), key="", V=new THREE.Vector3(), V2=new THREE.Vector3();
  var skyTop=new THREE.Color(th.n==="snow"?0x9cc3e6:th.n==="desert"?0x7cc0e8:0x5fb4f0), skyBot=new THREE.Color(0xdff1ff); sc.background=skyBot.clone(); sc.fog=new THREE.Fog(skyBot.getHex(),900,3200);
  sc.add(new THREE.HemisphereLight(0xffffff,0x5a6b3a,.95)); var sun=new THREE.DirectionalLight(0xfff1d6,2.1); sun.castShadow=true; sun.shadow.mapSize.set(low?1024:2048,low?1024:2048); var S_=sun.shadow.camera; S_.left=-900; S_.right=900; S_.top=1400; S_.bottom=-600; S_.near=10; S_.far=4000; sun.shadow.bias=-.0008; sc.add(sun); sc.add(sun.target);
  var grp=new THREE.Group(); sc.add(grp);
  function M(c,r){ return new THREE.MeshStandardMaterial({color:c,roughness:r==null?.85:r,flatShading:true}); }
  function build(W,H,RX,RW,topY,botY){ while(grp.children.length){ var o=grp.children.pop(); o.traverse&&o.traverse(function(n){ if(n.geometry) n.geometry.dispose(); }); }
    var span0=botY-topY;
    /* camera ko fit karo: neeche (botY) aur upar (topY) wahi screen jagah, neeche rasta poori chaudai, upar ~58% (asli perspective). KZ = rasta duniya me kitna lamba */
    cam.aspect=W/H; cam.updateProjectionMatrix();
    function err(h,d,l,f,k){ cam.fov=f; cam.updateProjectionMatrix(); cam.position.set(0,h,d); cam.lookAt(0,0,-l); cam.updateMatrixWorld(); var a=sy(0,0), b=sy(0,-span0*k), xr=sx(RW/2,0)-W/2, xt=sx(RW/2,-span0*k)-W/2; return Math.pow(a-botY,2)+Math.pow(b-topY,2)+Math.pow(xr-RW/2,2)*.5+Math.pow(xt-RW/2*.58,2)*.5; }
    var best=[700,600,span0,40,2], be=err.apply(null,best);
    for(var it=0;it<6000;it++){ var cnd=it<4000?[100+Math.random()*2900,-1000+Math.random()*3000,Math.random()*span0*3,25+Math.random()*50,1+Math.random()*3]:(function(sc_){ return [best[0]+(Math.random()-.5)*400*sc_,best[1]+(Math.random()-.5)*400*sc_,best[2]+(Math.random()-.5)*span0*sc_,Math.max(25,Math.min(75,best[3]+(Math.random()-.5)*10*sc_)),Math.max(1,Math.min(4,best[4]+(Math.random()-.5)*sc_))]; })(it<5200?.4:.08);
      if(cnd[0]<60) continue; var e=err.apply(null,cnd); if(e<be){ be=e; best=cnd; } }
    err.apply(null,best); R.fit=Math.sqrt(be); R.KZ=best[4];
    var span=span0*best[4], len=span+1400, z0=-span-700; var cd0=cam.position.length(); sc.fog.near=cd0+span*.6; sc.fog.far=cd0+span+2600;
    /* zameen: halke ubhar wali low-poly ghaas */
    var gg=new THREE.PlaneGeometry(5000,len+2200,60,60); gg.rotateX(-Math.PI/2); var pa=gg.attributes.position, cols=[], cS=new THREE.Color(th.side), cS2=new THREE.Color(th.side2);
    for(var i=0;i<pa.count;i++){ var x=pa.getX(i), z=pa.getZ(i); var far=Math.abs(x)>RW*.5+60?1:0; pa.setY(i,far*(Math.sin(x*.011)*Math.cos(z*.009)*18+Math.sin(x*.03+z*.02)*6)-2); var k=.5+.5*Math.sin(x*.05+z*.03); var cc=cS.clone().lerp(cS2,k*.6); cols.push(cc.r,cc.g,cc.b); }
    gg.setAttribute("color",new THREE.Float32BufferAttribute(cols,3)); gg.computeVertexNormals(); var gm=new THREE.Mesh(gg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true})); gm.position.z=(z0+400)/1; gm.receiveShadow=true; grp.add(gm);
    /* rasta + kinare */
    var road=new THREE.Mesh(new THREE.BoxGeometry(RW,6,len),M(th.road,.9)); road.position.set(0,1,-span/2-200); road.receiveShadow=true; grp.add(road);
    var red=new THREE.Mesh(new THREE.BoxGeometry(RW-8,7,700),M(0xb91c1c,.8)); red.position.set(0,1.6,-span+30*best[4]-350); red.receiveShadow=true; grp.add(red);
    [RW*.33-RW/2,RW*.66-RW/2].forEach(function(lx){ for(var z=60;z>-span-600;z-=46){ var dl=new THREE.Mesh(new THREE.BoxGeometry(4,1,22),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6})); dl.position.set(lx,4.6,z); grp.add(dl); } });
    for(var z2=80,ci=0;z2>-span-700;z2-=24,ci++){ [-1,1].forEach(function(sd){ var cb=new THREE.Mesh(new THREE.BoxGeometry(14,10,24),M(ci%2?0xffffff:0xe11d48,.6)); cb.position.set(sd*(RW/2+7),5,z2); cb.castShadow=true; cb.receiveShadow=true; grp.add(cb); }); }
    /* lakdi ki baad */
    for(var z3=60;z3>-span-500;z3-=60){ [-1,1].forEach(function(sd){ var po=new THREE.Mesh(new THREE.BoxGeometry(6,26,6),M(0x8d5524)); po.position.set(sd*(RW/2+30),13,z3); po.castShadow=true; grp.add(po); var rl=new THREE.Mesh(new THREE.BoxGeometry(4,4,60),M(0xa0673a)); rl.position.set(sd*(RW/2+30),20,z3-30); grp.add(rl); }); }
    /* ped, pathar, jhaadi (low-poly, apne bane) */
    var R_=function(n){ var v=Math.sin(n*12.9898)*43758.5453; return v-Math.floor(v); }, trunk=M(0x7c4a21), leaf=[M(th.deco),M(0x3f8f2f),M(0x2f7d32)], rock=M(0x9ca3af,.95);
    for(var j=0;j<70;j++){ var sd2=j%2?-1:1, x2=sd2*(RW/2+80+R_(j)*900), z4=60-R_(j+99)*(span+1400); var ty=R_(j+7);
      if(ty<.6){ var tr=new THREE.Group(), h_=60+R_(j+3)*70; var tk=new THREE.Mesh(new THREE.CylinderGeometry(5,7,h_*.45,6),trunk); tk.position.y=h_*.22; tr.add(tk);
        var lv_=leaf[j%3]; for(var q=0;q<3;q++){ var cn=new THREE.Mesh(th.n==="snow"||th.n==="grass"?new THREE.ConeGeometry(h_*.32-q*7,h_*.42,7):new THREE.IcosahedronGeometry(h_*.26-q*5,0),lv_); cn.position.y=h_*.45+q*h_*.2; cn.castShadow=true; tr.add(cn); }
        tr.position.set(x2,0,z4); tr.rotation.y=R_(j)*6; grp.add(tr); }
      else if(ty<.8){ var rk=new THREE.Mesh(new THREE.DodecahedronGeometry(14+R_(j)*22,0),rock); rk.position.set(x2,6,z4); rk.rotation.set(R_(j)*3,R_(j+1)*3,0); rk.castShadow=true; rk.receiveShadow=true; grp.add(rk); }
      else { var bu=new THREE.Mesh(new THREE.IcosahedronGeometry(16+R_(j)*12,0),leaf[(j+1)%3]); bu.position.set(x2,10,z4); bu.scale.y=.7; bu.castShadow=true; grp.add(bu); } }
    sun.position.set(-500,1400,600); sun.target.position.set(0,0,-span*.5); S_.top=span+800; S_.bottom=-600; S_.far=span*2+4000; S_.updateProjectionMatrix(); }
  function sx(x,z){ V.set(x,0,z).project(cam); return (V.x+1)/2*api.W; }
  function sy(x,z){ V.set(x,0,z).project(cam); return (1-V.y)/2*api.H; }
  var R={ok:true,
    frame:function(W,H,RX,RW,topY,botY){ var k=W+"x"+H+"|"+RW+"|"+topY+"|"+botY; if(k!==key){ key=k; ren.setSize(W,H,false); build(W,H,RX,RW,topY,botY); R.botY=botY; R.W=W; R.s0=null; } ren.render(sc,cam); },
    P:function(x,y){ var z=-(R.botY-y)*(R.KZ||1); V.set(x-R.W/2,0,z).project(cam); var X=(V.x+1)/2*api.W, Y=(1-V.y)/2*api.H; V2.set(x-R.W/2+10,0,z).project(cam); var s=((V2.x+1)/2*api.W-X)/10; return [X,Y,s]; },
    dispose:function(){ try{ ren.dispose(); }catch(e){} try{ gc.remove(); }catch(e){} R.ok=false; }};
  return R; }
var R3F=null;
function start(api,lv){
  var UP=upLoad(), paused=false, frz=0, BO=api.bo({fr:1,bm:1}), pw=BO;
  /* v95 round 3: ❄️ Jamao aur 💣 Bomb ab dukaan wale (har level 1 muft, phir 🎬 ad / 🪙) · 🎁 L3+ khazane ka darwaza (sipahi guzre = sikke) */
  var SND=api.SND, L=api.L, R=api.rng, W=api.W, H=api.H, th=TH[(api.lv-1)%TH.length];
  var K=window.AGK, AF=K.atlas("/brand/ag_fauj.webp?v=1",FA), AB=K.atlas("/brand/ag_boss.webp?v=1",FBS), bossName=BOSSES[Math.floor((api.lv-1)/10)%BOSSES.length];   /* v75: Asad ki tasveerein */
  var RW, RX, topY, botY, cannon={x:0,tx:0}, firing=false, fireT=0, rate=Math.max(6,9-lv*.04)*(1+UP.f*.08);
  var mobs=[], reds=[], gates=[], walls=[], fx=[], done=false, base=10, charge=0, champs=[], boss=null;
  var eHP=Math.round((90+lv*38)*(api.boss?1.35:api.hard?1.2:1)), eMax=eHP, redT=1.4, redRate=Math.max(.32,1.25-lv*.035), redBurst=Math.min(9,2+Math.floor(lv/3));
  function layout(){ W=api.W; H=api.H; RW=Math.min(W*.86,420); RX=(W-RW)/2; topY=H*.13; botY=H-110; }
  layout(); cannon.x=cannon.tx=W/2;
  var R3=null; try{ if(R3F){ R3F.dispose(); R3F=null; } [].forEach.call(api.cv.parentNode.querySelectorAll(".fj3d"),function(n){ n.remove(); }); }catch(e){}
  three().then(function(THREE){ if(!api.cv.isConnected) return; try{ R3=R3F=make3dF(api,THREE,th); }catch(e){ R3=null; } }).catch(function(){});
  /* darwaze: level jitna bada, utne kam aur chhote multiplier */
  var gid=0;
  function mkGate(y,x,w,kind,v,mv){ gates.push({id:++gid,y:y,x:x,w:w,x0:x,kind:kind,v:v,mv:mv||0,ph:R()*6}); }
  (function build(){
    var rows=Math.min(5,2+Math.floor(lv/3)), span=(botY-140)-(topY+120), rowY=[];
    for(var r=0;r<rows;r++){ var y=botY-160-r*span/rows, k=R(); rowY.push(y);
      var mul=k<Math.max(.25,.6-lv*.02), v=mul?(lv<4?2+Math.floor(R()*3):2+Math.floor(R()*2)):(lv<4?5+Math.floor(R()*10):1+Math.floor(R()*6));
      var w=RW*(lv<5?.42:.34)*(mul?.9:1), x=RX+R()*(RW-w), mv=lv>=3&&R()<Math.min(.7,.25+lv*.04)?(30+R()*50):0;
      mkGate(y,x,w,mul?"x":"+",v,mv);
      if(lv>=5&&!mv&&R()<Math.min(.55,.2+lv*.015)){ var wn=RW*.3, xn=x>RX+RW/2?RX+6:RX+RW-wn-6; if(xn+wn<x-4||xn>x+w+4){ var dv=R()<.5; mkGate(y,xn,wn,dv?"/":"-",dv?2:5+Math.floor(R()*(6+lv*.4)),0); gates[gates.length-1].rem=gates[gates.length-1].v; } }
      if(lv>=6&&R()<.5&&!mv){ var w2=RW*.26, x2=x>RX+RW/2?RX+8:RX+RW-w2-8; if(x2+w2<x||x2>x+w){ var sk=lv>=7&&R()<.45?(R()<.5?"S":"D"):"+"; mkGate(y,x2,w2,sk,sk==="+"?1+Math.floor(R()*4):0,0); } } }
    if(lv>=3&&R()<.6){ var cw0=RW*.22, cy0=topY+(botY-topY)*(.35+R()*.3), cx0=R()<.5?RX+6:RX+RW-cw0-6; if(!gates.some(function(g){ return Math.abs(g.y-cy0)<40; })) mkGate(cy0,cx0,cw0,"C",0,0); }
    if(lv>=4){ var nw=Math.min(3,1+Math.floor((lv-4)/4)); for(var i=0;i<nw;i++){ var ri=Math.min(rowY.length-1,1+Math.floor(R()*(rowY.length-1))), wy=(rowY[ri]+(rowY[ri-1]!=null?rowY[ri-1]:rowY[ri]+span/rows))/2-17, ww=RW*.24, wx=R()<.5?RX+6:RX+RW-ww-6; walls.push({x:wx,y:wy,w:ww,h:34,hp:Math.round(20+lv*6),max:0}); walls[walls.length-1].max=walls[walls.length-1].hp; } }
    if(api.boss) boss={x:W/2,y:topY+70,hp:Math.round(120+lv*14),max:0,vy:14+lv*.5,hit:0};
    if(boss) boss.max=boss.hp;
  })();
  var CH=null;
  function chBtn(){ if(CH) return; CH=document.createElement("button"); CH.type="button"; CH.className="fjch74";
    CH.style.cssText="position:absolute;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:6;width:74px;height:74px;border-radius:50%;border:4px solid #7c2d12;background:linear-gradient(180deg,#fde047,#f59e0b);color:#3b1600;font:900 12px system-ui;box-shadow:0 5px 0 #7c2d12;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;opacity:.45";
    CH.innerHTML='<b style="font-size:24px;line-height:1">⭐</b><span>'+L("CHAMPION","CHAMPION")+'</span>';
    CH.addEventListener("pointerdown",function(e){ e.preventDefault(); e.stopPropagation(); if(charge<1||done) return; charge=0; champs.push({x:cannon.x,y:botY-30,hp:28+lv+UP.h*3,big:1}); SND.play("combo"); api.fx.shake(.4); api.fx.text(cannon.x,botY-80,L("💪 CHAMPION!","💪 CHAMPION!"),"#fde047",1); upd(); });
    api.w.appendChild(CH); }
  function upd(){ if(CH){ CH.style.opacity=charge>=1?"1":".45"; CH.style.transform=charge>=1?"scale(1.08)":""; } }
  chBtn();
  var SB=[];
  function sbtn(ic,lab,bot,fn){ var b=document.createElement("button"); b.type="button"; b.className="fjsb75";
    b.style.cssText="position:absolute;left:6px;top:calc(36% + "+bot+"px);z-index:6;width:50px;height:50px;border-radius:16px;border:3px solid #1e3a8a;background:linear-gradient(180deg,#93c5fd,#2563eb);color:#fff;font:900 9px system-ui;box-shadow:0 4px 0 #1e3a8a;touch-action:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;";
    b.innerHTML='<b style="font-size:20px;line-height:1">'+ic+'</b><span>'+lab+'</span>';
    b.addEventListener("pointerdown",function(e){ e.preventDefault(); e.stopPropagation(); if(done) return; fn(b); }); api.w.appendChild(b); SB.push(b); return b; }
  function pwUpd(){ [["fr",1],["bm",2]].forEach(function(q){ var b=SB[q[1]], n=pw[q[0]]; b.style.opacity=n>0?"1":".55"; var bd=b.querySelector(".fjbd"); if(!bd){ bd=document.createElement("i"); bd.className="fjbd"; bd.style.cssText="position:absolute;top:-7px;right:-7px;min-width:20px;height:20px;border-radius:10px;background:#ef4444;color:#fff;font:900 11px/20px system-ui;font-style:normal;border:2px solid #fff"; b.appendChild(bd); } bd.textContent=n>0?n:"+"; bd.style.background=n>0?"#ef4444":"#16a34a"; }); }
  function needBuy(){ A.toast("🛒 "+L("Khatam — upar 🛒 Dukaan se aur lo","Used up — get more in the 🛒 shop above")); try{ var sb=api.w.querySelector(".ag93r button,.ag93r>*"); sb&&sb.click(); }catch(e){} }
  sbtn("🛒",L("DUKAAN","SHOP"),0,function(){ openShop(); });
  sbtn("❄️",L("JAMAO","FREEZE"),58,function(){ if(pw.fr<=0){ needBuy(); return; } pw.fr--; frz=3.2; SND.play("star"); api.fx.flash&&api.fx.flash("#bae6fd"); api.fx.text(W/2,H*.35,L("❄️ Laal fauj jam gayi!","❄️ Red army frozen!"),"#bae6fd",1); pwUpd(); });
  sbtn("💣",L("BOMB","BOMB"),116,function(){ if(pw.bm<=0){ needBuy(); return; } pw.bm--; var cy0=topY+(botY-topY)*.55, k=0; for(var i=reds.length-1;i>=0;i--){ if(Math.abs(reds[i].y-cy0)<(botY-topY)*.3){ hitPop(reds[i].x,reds[i].y,"#f97316"); reds.splice(i,1); k++; } } if(boss){ boss.hp=Math.max(1,boss.hp-Math.round(boss.max*.25)); boss.hit=.2; } SND.play("thud"); api.fx.shake(.8); api.fx.text(W/2,cy0,"💥 "+k,"#fdba74",1); pwUpd(); });
  pwUpd();
  var SHOP=null;
  function openShop(){ if(SHOP) return; paused=true; firing=false; UP=upLoad();
    SHOP=document.createElement("div"); SHOP.className="fjshop75"; SHOP.style.cssText="position:absolute;inset:0;z-index:9;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;touch-action:none;";
    var box=document.createElement("div"); box.style.cssText="width:min(330px,88%);background:linear-gradient(180deg,#1e3a8a,#172554);border:3px solid #fde047;border-radius:22px;padding:16px 14px;color:#fff;font:700 14px system-ui;box-shadow:0 10px 0 #0b1437;";
    SHOP.appendChild(box); SHOP.addEventListener("pointerdown",function(e){ e.stopPropagation(); if(e.target===SHOP) closeShop(); });
    function draw(){ box.innerHTML='<div style="text-align:center;font:900 20px system-ui;margin-bottom:4px">🛒 '+L("Fauj ki Dukaan","Army Shop")+'</div><div style="text-align:center;color:#fde047;font:900 18px system-ui;margin-bottom:10px">🪙 '+UP.c+'</div>';
      [["f","🔥",L("Tez goli","Fire rate"),L("+8% har level","+8% per level")],["s","👥",L("Double sipahi","Double soldier"),L("+6% mauka do sipahi","+6% chance of 2")],["h","⭐",L("Champion","Champion"),L("jaldi bhare + taqat","faster + stronger")]].forEach(function(r){
        var n=UP[r[0]], max=n>=10, cost=upCost(n), row=document.createElement("div"); row.style.cssText="display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.08);border-radius:14px;padding:8px 10px;margin:6px 0;";
        row.innerHTML='<b style="font-size:26px">'+r[1]+'</b><div style="flex:1"><div>'+r[2]+' <span style="color:#93c5fd">Lv '+n+'</span></div><small style="color:#cbd5e1;font-weight:600">'+r[3]+'</small></div>';
        var bb=document.createElement("button"); bb.type="button"; bb.textContent=max?"MAX":"🪙 "+cost; bb.disabled=max||UP.c<cost;
        bb.style.cssText="min-width:74px;height:40px;border-radius:12px;border:0;font:900 13px system-ui;color:#3b1600;background:"+(bb.disabled?"#64748b":"linear-gradient(180deg,#fde047,#f59e0b)")+";box-shadow:0 3px 0 "+(bb.disabled?"#334155":"#92400e")+";";
        bb.addEventListener("pointerdown",function(e){ e.stopPropagation(); if(bb.disabled) return; UP.c-=cost; UP[r[0]]++; upSave(UP); SND.play("coin"); if(r[0]==="f") rate=Math.max(6,9-lv*.04)*(1+UP.f*.08); hud(); draw(); });
        row.appendChild(bb); box.appendChild(row); });
      var cl=document.createElement("button"); cl.type="button"; cl.textContent=L("▶ Khelo","▶ Play"); cl.style.cssText="display:block;width:100%;margin-top:10px;height:46px;border-radius:14px;border:0;font:900 16px system-ui;color:#fff;background:linear-gradient(180deg,#4ade80,#16a34a);box-shadow:0 4px 0 #14532d;";
      cl.addEventListener("pointerdown",function(e){ e.stopPropagation(); closeShop(); }); box.appendChild(cl);
      var tip=document.createElement("div"); tip.style.cssText="text-align:center;color:#cbd5e1;font:600 11px system-ui;margin-top:8px"; tip.textContent=L("Har jeet par 🪙 milte hain — phone me save rehte hain","Every win gives 🪙 — saved on your phone"); box.appendChild(tip); }
    draw(); api.w.appendChild(SHOP); }
  function closeShop(){ if(SHOP&&SHOP.parentNode) SHOP.parentNode.removeChild(SHOP); SHOP=null; paused=false; }
  function hud(){ api.hud([["Level",api.lv],["🏰",Math.max(0,Math.ceil(eHP))],["❤️",base],["🪙",UP.c]]);
    api.boosters([{k:"fr",e:"❄️",n:L("Jamao","Freeze"),c:pw.fr,fn:function(){}},{k:"bm",e:"💣",n:"Bomb",c:pw.bm,fn:function(){}}]); try{ var bb=api.w.querySelector(".agboost"); if(bb&&bb.parentNode) bb.parentNode.style.display="none"; }catch(e){} try{ pwUpd(); }catch(e){} }
  /* control: ungli rakho = fire, ghumao = top chale */
  var drag=null;
  function pd(e){ if(done||paused) return; var p=api.pt(e); if(p[1]<topY) return; drag={x:p[0],sx:cannon.tx}; firing=true; }
  function pm(e){ if(!drag) return; var p=api.pt(e); cannon.tx=Math.max(RX+18,Math.min(RX+RW-18,drag.sx+(p[0]-drag.x)*1.2)); }
  function pu(){ drag=null; firing=false; }
  api.cv.addEventListener("pointerdown",pd); api.cv.addEventListener("pointermove",pm); window.addEventListener("pointerup",pu); window.addEventListener("pointercancel",pu);
  function key(e){ if(e.key==="ArrowLeft") cannon.tx=Math.max(RX+18,cannon.tx-30); if(e.key==="ArrowRight") cannon.tx=Math.min(RX+RW-18,cannon.tx+30); if(e.key===" ") firing=e.type==="keydown"; }
  window.addEventListener("keydown",key); window.addEventListener("keyup",key);
  function mob(x,y,seen){ if(mobs.length>=420) return; mobs.push({x:x,y:y,vx:(R()-.5)*30,seen:seen||{},ph:R()*6}); }
  function hitPop(x,y,col){ fx.push({x:x,y:y,t:0,col:col}); }
  function finish(win){ if(done) return; done=true; firing=false; var gain=win?15+lv*3+base*2:5; UP=upLoad(); UP.c+=gain; upSave(UP); setTimeout(function(){ try{ api.fx.text(W/2,H*.4,"+"+gain+" 🪙",  "#fde047",1); }catch(e){} },120); if(win){ SND.play("win"); api.fx.shake(.8); var st=base>=8?3:base>=4?2:1; setTimeout(function(){ api.win(st,Math.round(eMax*2+base*60)); },800); }
    else { SND.play("lose"); setTimeout(function(){ api.lose(L("Laal fauj ghus gayi","The red army broke through")); },600); } }
  hud();
  /* chhote sipahi: capsule + aankhein */
  function guy(c,x,y,col,dark,s,ph){ var b=Math.sin(ph)*1.5; c.fillStyle="rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(x,y+s*.9,s*.8,s*.3,0,0,7); c.fill();
    c.fillStyle=dark; c.beginPath(); c.arc(x-s*.35,y+s*.75+b,s*.22,0,7); c.arc(x+s*.35,y+s*.75-b,s*.22,0,7); c.fill();
    c.fillStyle=col; c.beginPath(); c.ellipse(x,y,s*.7,s*.85,0,0,7); c.fill(); c.beginPath(); c.moveTo(x-s*.5,y-s*.55); c.lineTo(x-s*.25,y-s*1.15); c.lineTo(x,y-s*.7); c.lineTo(x+s*.25,y-s*1.15); c.lineTo(x+s*.5,y-s*.55); c.fill();
    c.fillStyle="rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(x-s*.22,y-s*.3,s*.18,s*.28,0,0,7); c.fill();
    c.fillStyle="#fff"; c.beginPath(); c.arc(x-s*.22,y-s*.05,s*.14,0,7); c.arc(x+s*.22,y-s*.05,s*.14,0,7); c.fill(); }
  function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
  function num(c,t,x,y,sz,col){ c.font="900 "+sz+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=Math.max(3,sz*.16); c.strokeStyle="rgba(0,0,0,.65)"; c.strokeText(t,x,y); c.fillStyle=col||"#fff"; c.fillText(t,x,y); }
  api.loop(function(dt,t){ var c=api.c; if(api.W!==W||api.H!==H){ var ox=RX; layout(); var dx=RX-ox; cannon.x+=dx; cannon.tx+=dx; gates.forEach(function(g){ g.x+=dx; g.x0+=dx; }); walls.forEach(function(w){ w.x+=dx; }); }
    dt=Math.min(dt,.05);
    if(!done&&!paused){
      cannon.x+=(cannon.tx-cannon.x)*Math.min(1,dt*16);
      if(firing){ fireT-=dt; if(fireT<=0){ fireT=1/rate; mob(cannon.x+(R()-.5)*10,botY-34); if(UP.s&&R()<UP.s*.06) mob(cannon.x+(R()-.5)*16,botY-40); if(charge<1){ charge=Math.min(1,charge+.012*(1+UP.h*.15)); if(charge>=1){ SND.play("star"); upd(); } } if(R()<.3) SND.play("tick"); } }
      gates.forEach(function(g){ if(g.mv){ g.ph+=dt*1.3; g.x=Math.max(RX,Math.min(RX+RW-g.w,g.x0+Math.sin(g.ph)*g.mv)); } });
      /* laal fauj */
      redT-=dt; if(redT<=0){ redT=redRate*(1+R()*.6); var n=1+Math.floor(R()*redBurst); for(var i=0;i<n;i++){ var rk=R(), ty=null; if(lv>=12&&rk<.08) ty="u_ogre"; else if(lv>=8&&rk<.2) ty="u_knight"; else if(lv>=6&&rk<.35) ty=R()<.5?"u_skel":"u_gob";
          reds.push({x:RX+RW*.2+R()*RW*.6,y:topY+40+R()*10,ph:R()*6,ty:ty,hp:ty==="u_ogre"?4:ty==="u_knight"?2:1,sp:ty==="u_skel"||ty==="u_gob"?1.55:ty==="u_ogre"?.7:1}); } }
      if(frz>0) frz-=dt;
      if(boss){ if(frz<=0) boss.y+=boss.vy*dt; if(boss.hit>0) boss.hit-=dt; if(boss.y>botY-40){ base=0; hud(); finish(false); } }
      /* neeli fauj chalo */
      var spd=95+Math.min(40,lv*1.5);
      for(var m=mobs.length-1;m>=0;m--){ var o=mobs[m]; o.y-=spd*(o.sp||1)*dt; o.x+=o.vx*dt; o.vx*=.98; o.ph+=dt*12; if(o.x<RX+8){ o.x=RX+8; o.vx=Math.abs(o.vx); } if(o.x>RX+RW-8){ o.x=RX+RW-8; o.vx=-Math.abs(o.vx); }
        for(var gi=0;gi<gates.length;gi++){ var g=gates[gi]; if(o.seen[g.id]) continue; if(o.y<g.y+6&&o.y>g.y-10&&o.x>g.x&&o.x<g.x+g.w){ o.seen[g.id]=1;
            if(g.kind==="-"){ if(g.rem>0){ g.rem--; o.dead=1; if(R()<.3) SND.play("bad"); } continue; }
            if(g.kind==="/"){ g.tog=!g.tog; if(g.tog){ o.dead=1; } continue; }
            if(g.kind==="S"){ o.sp=1.6; continue; }   /* ⚡ tez */
            if(g.kind==="D"){ o.sh=1; continue; }     /* 🛡️ dhaal: ek takkar bacha leti hai */
            if(g.kind==="C"){ g.cnt=(g.cnt||0)+1; if(g.cnt%6===0){ UP.c++; upSave(UP); if(R()<.5) SND.play("coin"); fx.push({x:o.x,y:o.y,t:0,col:"#fde047"}); if(g.cnt%30===0) hud(); } continue; }
            var extra=g.kind==="x"?g.v-1:g.v;
            for(var e=0;e<extra;e++){ var sc={}; for(var kk in o.seen) sc[kk]=1; mob(o.x+(R()-.5)*26,o.y-6-R()*14,sc); var nm2=mobs[mobs.length-1]; if(nm2&&nm2.seen===sc){ nm2.sp=o.sp; nm2.sh=o.sh; } } if(R()<.25) SND.play("pop"); } }
        var gone=!!o.dead;
        for(var wi=0;wi<walls.length;wi++){ var wl=walls[wi]; if(wl.hp>0&&o.x>wl.x&&o.x<wl.x+wl.w&&o.y<wl.y+wl.h&&o.y>wl.y){ wl.hp--; gone=true; if(wl.hp<=0){ hitPop(wl.x+wl.w/2,wl.y+wl.h/2,"#fde047"); SND.play("thud"); api.fx.shake(.3); } break; } }
        if(!gone&&boss&&boss.hp>0&&Math.abs(o.x-boss.x)<46&&Math.abs(o.y-boss.y)<46){ boss.hp--; boss.hit=.05; gone=true; if(boss.hp<=0){ hitPop(boss.x,boss.y,"#fde047"); SND.play("combo"); api.fx.shake(.7); api.fx.text(boss.x,boss.y,L("Dev gira!","Giant down!"),"#fde047",1); boss=null; } }
        if(!gone&&o.y<topY+30){ eHP--; gone=true; if(Math.random()<.2) hitPop(o.x,topY+30,"#60a5fa"); if(eHP<=0){ hud(); finish(true); } }
        if(gone) mobs.splice(m,1); }
      /* laal chale + takkar */
      var rs=60+Math.min(50,lv*2);
      for(var r2=reds.length-1;r2>=0;r2--){ var rd=reds[r2]; if(frz<=0){ rd.y+=rs*(rd.sp||1)*dt; rd.ph+=dt*12; } var dead=false;
        for(var m2=mobs.length-1;m2>=0;m2--){ var o2=mobs[m2]; if(Math.abs(o2.x-rd.x)<(rd.hp>2?16:11)&&Math.abs(o2.y-rd.y)<13){ if(o2.sh){ o2.sh=0; } else mobs.splice(m2,1); rd.hp=(rd.hp||1)-1; if(rd.hp<=0) dead=true; break; } }
        if(!dead){ for(var cI=0;cI<champs.length;cI++){ var ch=champs[cI]; if(Math.abs(ch.x-rd.x)<26&&Math.abs(ch.y-rd.y)<26){ ch.hp--; dead=true; break; } } }
        if(!dead&&rd.y>botY-14){ dead=true; base--; SND.play("bad"); SND.vib(40); api.fx.shake(.25); hud(); if(base<=0) finish(false); }
        if(dead){ if(R()<.3) hitPop(rd.x,rd.y,"#ef4444"); reds.splice(r2,1); } }
      for(var cJ=champs.length-1;cJ>=0;cJ--){ var cp=champs[cJ]; cp.y-=58*dt; if(cp.hp<=0){ hitPop(cp.x,cp.y,"#60a5fa"); champs.splice(cJ,1); continue; }
        if(boss&&Math.abs(cp.x-boss.x)<60&&Math.abs(cp.y-boss.y)<60){ var dmg=Math.min(cp.hp,boss.hp); boss.hp-=dmg; cp.hp-=dmg; boss.hit=.1; if(boss.hp<=0){ hitPop(boss.x,boss.y,"#fde047"); boss=null; SND.play("combo"); } }
        if(cp.y<topY+30){ eHP-=Math.max(1,cp.hp); champs.splice(cJ,1); hitPop(cp.x,topY+30,"#fde047"); api.fx.shake(.5); if(eHP<=0){ hud(); finish(true); } } }
      if(Math.floor(t/300)!==Math.floor((t-dt*1000)/300)) hud();
    }
    /* ── dikhao (v75: tirchha 3D jaisa rasta + Asad ki tasveerein) ── */
    var ok=K.ok(AF.img), span=Math.max(1,botY-topY);
    var R3ok=false; if(R3&&R3.ok){ try{ R3.frame(W,H,RX,RW,topY,botY); R3ok=true; }catch(e){ console.error(e); R3.dispose(); R3=null; } }
    function dep(y){ var t=Math.max(-.25,Math.min(1.15,(y-topY)/span)); return .64+.36*t; }
    function P(x,y){ if(R3ok) return R3.P(x,y); var s2=dep(y); return [W/2+(x-W/2)*s2, y, s2]; }
    if(R3ok) c.clearRect(0,0,W,H);
    if(!R3ok){ var g0=c.createLinearGradient(0,0,0,H); g0.addColorStop(0,th.side2); g0.addColorStop(1,th.side); c.fillStyle=g0; c.fillRect(0,0,W,H);
    c.fillStyle=th.deco; for(var d=0;d<16;d++){ var dy=(d*97+(d%3)*31)%H, s3=dep(dy), side=d%2?-1:1, dx2=W/2+side*(RW/2*s3+18+((d*29)%Math.max(12,(W-RW*s3)/2-26))); c.globalAlpha=.6; c.beginPath(); c.arc(dx2,dy,(10+(d%4)*4)*s3,0,7); c.fill(); }
    c.globalAlpha=1;
    function quad(x0,x1,y0,y1,col){ var a=P(x0,y0), b=P(x1,y0), e=P(x1,y1), f=P(x0,y1); c.fillStyle=col; c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]); c.lineTo(e[0],e[1]); c.lineTo(f[0],f[1]); c.closePath(); c.fill(); }
    quad(RX-14,RX+RW+14,-40,H+40,"rgba(0,0,0,.22)"); quad(RX,RX+RW,-40,H+40,th.road);
    quad(RX+RW*.33-2,RX+RW*.33+2,-40,H+40,"rgba(255,255,255,.5)"); quad(RX+RW*.66-2,RX+RW*.66+2,-40,H+40,"rgba(255,255,255,.5)");
    for(var fy=-20;fy<H+20;fy+=24){ var pl=P(RX-10,fy), pr=P(RX+RW+10,fy), s4=pl[2]; c.fillStyle="#8d5524"; c.fillRect(pl[0]-3*s4,fy,6*s4,16*s4); c.fillRect(pr[0]-3*s4,fy,6*s4,16*s4); }
    /* laal maidan + qila */
    quad(RX+4,RX+RW-4,-40,topY+30,"#b91c1c"); }
    if(ok&&AF.F.castle){ var cp0=P(W/2,topY-10), cw=RW*.6*(R3ok?Math.max(.55,cp0[2]):cp0[2]); AF.draw(c,"castle",cp0[0],R3ok?cp0[1]-cw*.32:Math.max(cw*.45,topY-cw*.2),cw,cw*494/528); }
    var hb=P(W/2,topY+24); c.fillStyle="#1e3a8a"; rr(c,hb[0]-RW*.3*hb[2],topY+12,RW*.6*hb[2],24,8); c.fill(); c.fillStyle="#fde047"; rr(c,hb[0]-RW*.3*hb[2]+3,topY+15,(RW*.6*hb[2]-6)*Math.max(0,eHP/eMax),18,6); c.fill();
    num(c,"🏰 "+Math.max(0,Math.ceil(eHP)),hb[0],topY+24,17);
    /* deewar */ walls.forEach(function(wl){ if(wl.hp<=0) return; var a=P(wl.x+wl.w/2,wl.y+wl.h/2), ww=wl.w*a[2];
      if(!(ok&&AF.draw(c,"gold",a[0],a[1],ww,wl.h*1.6*a[2]))){ c.fillStyle="#f59e0b"; rr(c,a[0]-ww/2,a[1]-wl.h/2,ww,wl.h,8); c.fill(); } num(c,String(wl.hp),a[0],a[1]+2,18*a[2]+4); });
    /* darwaze */ gates.forEach(function(g){ var a=P(g.x+g.w/2,g.y), gw=g.w*a[2], gh=46*a[2], neg=g.kind==="-"||g.kind==="/";
      if(ok&&!neg) AF.draw(c,g.kind==="x"?"gp":"gb",a[0],a[1]-gh*.25,gw*1.12,gh*1.15);
      else { c.fillStyle=neg?"rgba(220,38,38,.78)":"#3b82f6"; rr(c,a[0]-gw/2,a[1]-gh*.6,gw,gh*.8,8); c.fill(); c.fillStyle="#fde047"; c.fillRect(a[0]-gw/2-3,a[1]-gh*.7,6,gh); c.fillRect(a[0]+gw/2-3,a[1]-gh*.7,6,gh); }
      num(c,g.kind==="x"?"×"+g.v:g.kind==="+"?"+"+g.v:g.kind==="/"?"÷2":g.kind==="S"?"⚡":g.kind==="D"?"🛡️":g.kind==="C"?"🎁":"−"+Math.max(0,g.rem),a[0],a[1]-gh*.22,20*a[2]+4,neg?"#fecaca":"#fff"); });
    /* boss */ if(boss){ var bp=P(boss.x,boss.y), bs=(boss.hit>0?1.06:1)*bp[2], BW=118*bs;
      if(!(K.ok(AB.img)&&AB.draw(c,bossName,bp[0],bp[1]-BW*.2,BW,BW))&&!(ok&&AF.draw(c,"giant",bp[0],bp[1]-BW*.2,BW,BW*530/595))){ c.fillStyle="#f59e0b"; c.beginPath(); c.arc(bp[0],bp[1],40*bs,0,7); c.fill(); }
      c.fillStyle="rgba(0,0,0,.45)"; c.fillRect(bp[0]-44,bp[1]-BW*.78,88,9); c.fillStyle="#ef4444"; c.fillRect(bp[0]-44,bp[1]-BW*.78,88*Math.max(0,boss.hp/boss.max),9); num(c,String(boss.hp),bp[0],bp[1]-BW*.78-11,14); }
    /* fauj: door wale pehle (peeche) */
    function unit(o,nm,col,dark,base,ph){ var a=P(o.x,o.y), sz=base*a[2], bob=Math.abs(Math.sin(ph))*2*a[2];
      if(ok&&AF.F[nm]){ c.fillStyle="rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(a[0],a[1]+sz*.42,sz*.36,sz*.12,0,0,7); c.fill(); AF.draw(c,nm,a[0],a[1]-bob,sz,sz); } else guy(c,a[0],a[1],col,dark,sz*.35,ph); }
    reds.forEach(function(rd){ unit(rd,rd.ty||"mr","#ef4444","#991b1b",rd.ty==="u_ogre"?44:rd.ty?32:26,rd.ph); if(rd.hp>1){ var a=P(rd.x,rd.y); num(c,String(rd.hp),a[0],a[1]-22*a[2],11); } });
    mobs.forEach(function(o){ unit(o,"mb","#3b82f6","#1e3a8a",26,o.ph); if(o.sh||o.sp){ var a=P(o.x,o.y); c.strokeStyle=o.sh?"rgba(250,204,21,.9)":"rgba(125,211,252,.9)"; c.lineWidth=2; c.beginPath(); c.arc(a[0],a[1],12*a[2],0,7); c.stroke(); } });
    if(frz>0){ c.fillStyle="rgba(186,230,253,"+Math.min(.28,frz*.1)+")"; c.fillRect(0,0,W,botY-20); }
    champs.forEach(function(cp){ var a=P(cp.x,cp.y); c.save(); c.globalAlpha=.35; c.fillStyle="#fde047"; c.beginPath(); c.arc(a[0],a[1],30*a[2],0,7); c.fill(); c.restore(); unit(cp,"mb","#60a5fa","#1e3a8a",58,t/90); num(c,String(cp.hp),a[0],a[1]-40*a[2],14,"#fde047"); });
    /* top */ var cx=cannon.x, cy=botY, rec=firing?Math.sin(t/40)*2:0;
    if(!(ok&&AF.draw(c,"cannon",cx,cy-8+rec,92,92*356/315))){ c.fillStyle="#2563eb"; rr(c,cx-20,cy-30,40,44,10); c.fill(); }
    if(charge>0){ c.strokeStyle="#fde047"; c.lineWidth=4; c.beginPath(); c.arc(cx,cy+4,40,-Math.PI/2,-Math.PI/2+charge*Math.PI*2); c.stroke(); }
    var ll=P(RX,botY-14), lr=P(RX+RW,botY-14); c.strokeStyle="rgba(239,68,68,.55)"; c.setLineDash([8,8]); c.lineWidth=2; c.beginPath(); c.moveTo(ll[0],ll[1]); c.lineTo(lr[0],lr[1]); c.stroke(); c.setLineDash([]);
    for(var f2=fx.length-1;f2>=0;f2--){ var p=fx[f2]; p.t+=dt; if(p.t>.35){ fx.splice(f2,1); continue; } var pp=P(p.x,p.y); c.globalAlpha=1-p.t/.35; c.strokeStyle=p.col; c.lineWidth=3; c.beginPath(); c.arc(pp[0],pp[1],6+p.t*60,0,7); c.stroke(); } c.globalAlpha=1;
    if(!firing&&!done&&mobs.length===0){ c.fillStyle="rgba(0,0,0,.45)"; rr(c,W/2-120,botY-130,240,34,17); c.fill(); num(c,L("👆 Ungli rakho = fauj chalao","👆 Hold to fire your army"),W/2,botY-113,14); }
  });
  return {hint:function(){ A.toast(L("💡 ×  wale darwaze me zyada fauj bhejo — fir ⭐ CHAMPION","💡 Send your mob through × gates — then use ⭐ CHAMPION")); },wrap:api.w,
    off:function(){ window.removeEventListener("pointerup",pu); window.removeEventListener("pointercancel",pu); window.removeEventListener("keydown",key); window.removeEventListener("keyup",key); if(CH&&CH.parentNode) CH.parentNode.removeChild(CH); CH=null; SB.forEach(function(b){ if(b.parentNode) b.parentNode.removeChild(b); }); SB=[]; closeShop(); }};
}
var GAME=null;
A.games.fj={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"fj",key:"asb_fj",n:"Fauj Control",cls:"fjw",e:"🪖",color:"#2563eb",logo:"/brand/fj_logo.webp",bg:"/brand/fj_bg.webp",start:start,
    news:function(lv){ return lv===3?K.L("Ab darwaze hilte hain — sahi waqt par fauj bhejo!","Gates move now — time your shots!"):lv===4?K.L("Number wali deewar — pehle todo!","Number walls — break them first!"):""; },
    tag:"🪖 "+K.L("Ungli rakho = fauj · ×darwaze = badhao","Hold to fire · × gates multiply"),
    how:[K.L("Ungli screen par rakho — top neeli fauj chalati hai. Idhar-udhar karo = top chale.","Hold your finger down to fire blue mobs. Slide to move the cannon."),
       K.L("+N aur ×N darwazon se guzar kar fauj badhti hai.","Mobs passing +N and ×N gates multiply."),
       K.L("Laal fauj se takkar = dono khatam. Laal tumhari lakeer tak aaye = ❤️ kam.","Blue meets red = both gone. Red reaching your line = lose a ❤️."),
       K.L("⭐ bhar jaye to CHAMPION dabao — bada pehalwan. Qila 0 = jeet!","When ⭐ is full press CHAMPION. Bring the castle to 0 to win!")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
