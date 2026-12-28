/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🔍 Dhundo Toh Jaane (v71) — blueprint ka Hidden Object. Kamre / dukaan / tapu me bikhri cheezon me se neeche ki list wali cheezein dhundo.
   Sahi tap = mil gaya. Galat tap = ⏰ -5 sec. Samay khatam = haar. 🔍 Magnifier ek cheez chamkata hai. Data sirf phone: "asb_ho". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var FK={"stove":[0,0,130,99],"tandoor":[132,0,130,114],"board":[264,0,130,94],"bell":[396,0,130,116],"plate":[528,0,130,71],"dough":[660,0,130,89],"roti":[792,0,130,84],"burnt":[0,118,130,85],"dal":[132,118,130,87],"rice":[264,118,130,76],"samosa":[396,118,130,101],"burger":[528,118,130,120],"pizza":[660,118,130,101],"lassi":[792,118,91,130],"chai":[885,118,130,123],"face1":[0,250,102,130],"face2":[104,250,130,119],"face3":[236,250,117,130],"naan":[355,250,130,60],"timer":[487,250,130,104],"car":[619,250,130,61],"tyre":[751,250,126,130],"tyre_bad":[879,250,130,112],"engine":[0,382,130,123],"engine_bad":[132,382,130,124],"battery":[264,382,130,107],"battery_bad":[396,382,130,115],"light":[528,382,130,80],"light_bad":[660,382,130,87],"exhaust":[792,382,130,105],"wrench":[0,508,125,130],"screwdriver":[127,508,130,118],"jack":[259,508,130,108],"spray":[391,508,61,130],"spark4":[454,508,125,130],"found":[581,508,150,73],"wall_b":[733,508,150,119],"wall_w":[0,640,150,121],"roof_r":[152,640,150,109],"roof_b":[304,640,150,114],"door":[456,640,121,150],"win1":[579,640,140,150],"win2":[721,640,150,120],"chimney":[873,640,97,150],"porch":[0,792,142,150],"paint":[144,792,139,150],"hammer":[285,792,130,150],"saw":[417,792,150,106],"bricks":[569,792,150,123],"planks":[721,792,150,96],"sofa":[873,792,120,107],"bed":[0,944,120,105],"wardrobe":[122,944,102,120],"drawer":[226,944,110,120],"books":[338,944,96,120],"table":[436,944,116,120],"chair":[554,944,85,120],"rocker":[641,944,120,111],"fire":[763,944,119,120],"tv":[884,944,110,120],"remote":[0,1066,112,120],"lamp":[114,1066,75,120],"fan":[191,1066,70,120],"fountain":[263,1066,120,113],"fence2":[385,1066,120,108]}, FZ={"chest":[0,0,140,128],"chest_open":[142,0,125,140],"scroll":[269,0,140,135],"map":[411,0,140,138],"compass":[553,0,113,140],"glass":[668,0,126,140],"shovel":[796,0,125,140],"xmark":[0,142,140,123],"hole":[142,142,140,99],"foot":[284,142,111,140],"palm":[397,142,127,140],"rock":[526,142,140,117],"bush":[668,142,140,128],"skull":[810,142,120,140],"coin":[0,284,139,140]};
var FF={"apple":[0,0,135,150],"mango":[137,0,126,150],"grape":[265,0,136,150],"orange":[403,0,126,150],"kiwi":[531,0,150,148],"straw":[683,0,123,150],"cherry":[0,304,150,145],"leaf":[152,304,150,145],"star":[304,304,150,139],"heart":[456,304,150,125],"diamond":[608,304,150,126],"flower":[760,304,150,140],"mush":[0,451,150,144],"crown":[297,451,150,123],"fish":[449,451,150,119],"carrot":[601,451,144,150],"cake":[747,451,137,150],"note":[0,603,150,141],"moon":[152,603,148,150],"sun":[302,603,150,143],"shell":[454,603,150,133],"fly":[606,603,150,122]};
var POOL=[["k","sofa"],["k","bed"],["k","drawer"],["k","books"],["k","table"],["k","chair"],["k","rocker"],["k","tv"],["k","remote"],["k","lamp"],["k","fan"],["k","stove"],["k","bell"],["k","plate"],["k","roti"],["k","samosa"],["k","burger"],["k","pizza"],["k","lassi"],["k","chai"],["k","timer"],["k","tyre"],["k","battery"],["k","wrench"],["k","screwdriver"],["k","spray"],["k","paint"],["k","hammer"],["k","saw"],["k","door"],
  ["z","chest"],["z","scroll"],["z","map"],["z","compass"],["z","glass"],["z","shovel"],["z","coin"],["z","skull"],
  ["f","apple"],["f","mango"],["f","grape"],["f","orange"],["f","kiwi"],["f","straw"],["f","cherry"],["f","star"],["f","heart"],["f","diamond"],["f","crown"],["f","fish"],["f","carrot"],["f","cake"],["f","note"],["f","moon"],["f","sun"],["f","shell"],["f","fly"],["f","mush"]];
var NAME={sofa:"Sofa",bed:"Palang",drawer:"Almari",books:"Kitaabein",table:"Mez",chair:"Kursi",rocker:"Jhoola kursi",tv:"TV",remote:"Remote",lamp:"Lamp",fan:"Pankha",stove:"Chulha",bell:"Ghanti",plate:"Plate",roti:"Roti",samosa:"Samosa",burger:"Burger",pizza:"Pizza",lassi:"Lassi",chai:"Chai",timer:"Ghadi",tyre:"Tyre",battery:"Battery",wrench:"Spanner",screwdriver:"Pechkas",spray:"Spray",paint:"Rang ka dibba",hammer:"Hathoda",saw:"Aari",door:"Darwaza",chest:"Sandook",scroll:"Chitthi",map:"Naksha",compass:"Compass",glass:"Doorbeen",shovel:"Belcha",coin:"Sikka",skull:"Khopdi",apple:"Seb",mango:"Aam",grape:"Angoor",orange:"Santra",kiwi:"Kiwi",straw:"Strawberry",cherry:"Cherry",star:"Taara",heart:"Dil",diamond:"Heera",crown:"Mukut",fish:"Machhli",carrot:"Gaajar",cake:"Cake",note:"Sangeet",moon:"Chaand",sun:"Sooraj",shell:"Seep",fly:"Titli",mush:"Khumbi"};
var BGS=["/brand/hd_dukaan.webp","/brand/kc_bg.webp","/brand/kh_bg.webp","/brand/kx_bg.webp","/brand/kz_bg.webp","/brand/hd_ludo.webp","/brand/mm_bg.webp","/brand/hd_rangbharo.webp","/brand/hd_chupke.webp","/brand/bz_bg.webp"];
function start(api,lv){ var K=window.AGK, AT={k:K.atlas("/brand/ag_kaam.webp?v=1",FK),z:K.atlas("/brand/ag_kz.webp?v=1",FZ),f:K.atlas("/brand/ag_fruit.webp?v=1",FF)}, SND=api.SND, L=api.L, R=api.rng;
  var bg=K.img(BGS[(lv-1)%BGS.length]+"?v=1"), NI=Math.min(42,16+lv), NT=Math.min(8,4+Math.floor(lv/4)), time=Math.max(45,100-lv*1.5), left=time, items=[], targets=[], found=0, done=false, wrong=0, BO=api.bo({mag:2,time:1}), fx=[], mag=null;
  /* v95 round 3: 🔦 L8+ har 4th level andhera kamra (ungli ke paas hi roshni) · 🦋 L12+ kuch cheezein dheere dheere hilti hain · L16+ list me sirf parchhai ·
     ⚡ jaldi jaldi dhundo = COMBO · mili cheez udkar list me jaati hai · ⏰ +15 sec booster */
  var dark=api.lv>=8&&api.lv%4===0, spot={x:api.W/2,y:api.H*.4,r:0}, SIL=lv>=16, lastF=-9, combo=0, flies=[], texts=[], shake=0, score=0;
  var pool=POOL.slice(); for(var i=pool.length-1;i>0;i--){ var j=Math.floor(R()*(i+1)), t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
  var W, H, listH=64;
  function place(){ W=api.W; H=api.H; var areaH=H-listH-8; items=[]; var tries=0;
    for(var k=0;k<NI&&tries<4000;tries++){ var it=pool[k%pool.length], s=Math.max(30,Math.min(60,W*.12))*(.75+R()*.5), x=s/2+R()*(W-s), y=s/2+R()*(areaH-s);
      if(items.some(function(o){ return Math.hypot(o.x-x,o.y-y)<(o.s+s)*.42; })) continue; items.push({a:it[0],n:it[1],x:x,y:y,s:s,r:(R()-.5)*1.2,fl:R()<.4,al:.82+R()*.18,id:k}); k++; }
    targets=items.slice(0,NT).map(function(o){ return o; });
    if(lv>=12) items.forEach(function(o){ if(R()<.3){ var a=R()*Math.PI*2, v=8+R()*10; o.vx=Math.cos(a)*v; o.vy=Math.sin(a)*v; } }); }
  place();
  function hud(){ api.hud([["Level",api.lv],["🔍",found+"/"+targets.length],["⏰",Math.ceil(left)]]); api.boosters([{k:"time",e:"⏰",n:"+15s",c:BO.time,fn:function(){ if(done||BO.time<=0) return; BO.time--; left+=15; SND.play("coin"); A.toast("⏰ +15 sec"); hud(); }},{k:"mag",e:"🔍",n:L("Magnifier","Magnifier"),c:BO.mag,fn:function(){ if(done||BO.mag<=0) return; var t=targets.filter(function(o){ return !o.got; })[0]; if(!t) return; BO.mag--; mag={o:t,t0:performance.now()}; SND.play("star"); hud(); }}]); }
  api.cv.addEventListener("pointermove",function(e){ if(!dark) return; var p=api.pt(e); spot.x=p[0]; spot.y=p[1]; });
  api.cv.addEventListener("pointerdown",function(e){ if(done) return; var p=api.pt(e); if(dark){ spot.x=p[0]; spot.y=p[1]; } if(p[1]>H-listH-8) return;
    var hit=null; items.forEach(function(o){ if(o.got) return; if(Math.hypot(o.x-p[0],o.y-p[1])<o.s*.55) hit=o; });
    if(hit&&targets.indexOf(hit)>=0){ var tN=performance.now()/1000; hit.got=performance.now(); found++; SND.play("ok"); SND.vib(15); fx.push({x:hit.x,y:hit.y,t0:performance.now()});
      if(tN-lastF<2.2){ combo++; score+=combo*20; texts.push({x:hit.x,y:hit.y-20,t:"⚡ COMBO x"+combo,a:1}); if(combo>=3) SND.play("combo"); } else combo=1; lastF=tN;
      var bw0=W/targets.length, ti=targets.indexOf(hit); flies.push({a:hit.a,n:hit.n,x:hit.x,y:hit.y,tx:bw0*ti+bw0/2,ty:H-listH+20,s:hit.s,t0:performance.now()});
      hud(); if(found>=targets.length){ done=true; setTimeout(function(){ api.win(wrong===0&&BO.mag===2?3:wrong<=2?2:1,Math.round(left*10)+found*50+score); },600); } }
    else { wrong++; combo=0; shake=.2; left=Math.max(0,left-5); SND.play("bad"); SND.vib(40); fx.push({x:p[0],y:p[1],t0:performance.now(),bad:1}); hud(); } });
  var hudT=0;
  api.loop(function(dt,t){ var c=api.c; if(api.W!==W||api.H!==H) place(); c.clearRect(0,0,W,H);
    if(!done){ left-=dt; if(left<=0){ left=0; done=true; api.lose(L("Samay khatam","Time's up")); } if(t-hudT>500){ hudT=t; hud(); } }
    shake=Math.max(0,shake-dt); c.save(); if(shake>0) c.translate((Math.random()-.5)*shake*30,0);
    if(lv>=12&&!done){ var ah=H-listH-8; items.forEach(function(o){ if(!o.vx||o.got) return; o.x+=o.vx*dt; o.y+=o.vy*dt; if(o.x<o.s/2||o.x>W-o.s/2) o.vx=-o.vx; if(o.y<o.s/2||o.y>ah-o.s/2) o.vy=-o.vy; }); }
    if(K.ok(bg)){ var ih=H-listH-8, iw=bg.naturalWidth*ih/bg.naturalHeight; c.drawImage(bg,(W-Math.max(W,iw))/2,0,Math.max(W,iw),ih); }
    /* v104: mili cheez chamak kar neeche ki list me apni jagah udti hai (hidden-object games jaisa) */
    var ti_=targets.length, y0_=H-listH-4+24, bw_=W/Math.max(1,ti_), FLY=[];
    items.forEach(function(o){ if(o.got&&t-o.got>600) return; var k=o.got?(t-o.got)/600:0, ix=targets.indexOf(o);
      if(o.got&&ix>=0){ FLY.push([o,k,ix]); return; }
      c.save(); c.globalAlpha=o.al*(1-k); c.translate(o.x,o.y-k*30); c.rotate(o.r); if(o.fl) c.scale(-1,1); AT[o.a].ds(c,o.n,0,0,o.s*(1+k*.4)); c.restore(); });
    if(dark&&!done){ spot.r+=(Math.max(70,Math.min(W,H)*.2)-spot.r)*Math.min(1,dt*4); var dg=c.createRadialGradient(spot.x,spot.y,spot.r*.55,spot.x,spot.y,spot.r*1.35); dg.addColorStop(0,"rgba(0,0,0,0)"); dg.addColorStop(1,"rgba(3,3,12,.96)"); c.fillStyle=dg; c.fillRect(0,0,W,H-listH-8);
      c.save(); c.globalAlpha=.25; c.strokeStyle="#fde68a"; c.lineWidth=2; c.beginPath(); c.arc(spot.x,spot.y,spot.r*.6,0,7); c.stroke(); c.restore(); }
    if(mag&&t-mag.t0<2200){ var k2=(t-mag.t0)/2200; c.save(); c.strokeStyle="rgba(253,224,71,"+(1-k2)+")"; c.lineWidth=5; c.beginPath(); c.arc(mag.o.x,mag.o.y,mag.o.s*(1.6-k2*.8),0,7); c.stroke(); c.restore(); }
    c.restore();
    fx=fx.filter(function(f){ var k=(t-f.t0)/500; if(k>=1) return false; c.save(); c.globalAlpha=1-k; if(f.bad){ c.strokeStyle="#ef4444"; c.lineWidth=4; c.beginPath(); c.moveTo(f.x-12,f.y-12); c.lineTo(f.x+12,f.y+12); c.moveTo(f.x+12,f.y-12); c.lineTo(f.x-12,f.y+12); c.stroke(); } else { c.strokeStyle="#22c55e"; c.lineWidth=4; c.beginPath(); c.arc(f.x,f.y,20+k*30,0,7); c.stroke(); } c.restore(); return true; });
    /* list */ var y0=H-listH-4; c.save(); c.fillStyle="rgba(20,10,40,.85)"; c.fillRect(0,y0,W,listH+4); var bw=W/targets.length;
    targets.forEach(function(o,i){ var x=bw*i+bw/2; c.globalAlpha=o.got?.3:1; if(SIL&&!o.got) c.filter="brightness(0) invert(1)"; AT[o.a].ds(c,o.n,x,y0+24,Math.min(36,bw*.6)); c.filter="none"; c.fillStyle="#fff"; c.font="800 10px system-ui"; c.textAlign="center"; c.fillText(L(NAME[o.n]||o.n,o.n),x,y0+56); c.globalAlpha=1; if(o.got){ c.fillStyle="#22c55e"; c.font="900 26px system-ui"; c.fillText("✓",x,y0+34); } }); c.restore();
    FLY.forEach(function(q){ var o=q[0], k=q[1], ix=q[2], e=k<.25?0:Math.pow((k-.25)/.75,2), tx_=bw_*ix+bw_/2, sc=k<.25?1+k*1.2:1.3-1.0*e, xx=o.x+(tx_-o.x)*e, yy=o.y+(y0_-o.y)*e-Math.sin(e*Math.PI)*80;
      c.save(); c.globalCompositeOperation="lighter"; c.globalAlpha=(1-k)*.6; var hg=c.createRadialGradient(xx,yy,0,xx,yy,o.s); hg.addColorStop(0,"rgba(253,224,71,.9)"); hg.addColorStop(1,"rgba(253,224,71,0)"); c.fillStyle=hg; c.beginPath(); c.arc(xx,yy,o.s,0,7); c.fill(); c.restore();
      c.save(); c.translate(xx,yy); c.rotate(o.r*(1-e)); AT[o.a].ds(c,o.n,0,0,o.s*Math.max(.4,sc)); c.restore(); });
    flies=flies.filter(function(f){ var k=(t-f.t0)/550; if(k>=1) return false; var e=1-Math.pow(1-k,3), x=f.x+(f.tx-f.x)*e, y=f.y+(f.ty-f.y)*e-Math.sin(k*Math.PI)*60; c.save(); c.globalAlpha=1-k*.3; AT[f.a].ds(c,f.n,x,y,f.s*(1-k*.4)); c.restore(); return true; });
    texts=texts.filter(function(o){ o.y-=40*dt; o.a-=dt*.9; if(o.a<=0) return false; c.save(); c.globalAlpha=Math.min(1,o.a*1.6); c.font="900 18px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(o.t,o.x,o.y); c.fillStyle="#fde68a"; c.fillText(o.t,o.x,o.y); c.restore(); return true; }); });
  if(dark) setTimeout(function(){ A.toast("🔦 "+L("Andhera kamra! Ungli ghumao — roshni wahin","Dark room! Move your finger — the light follows")); },500);
  hud();
  return {hint:function(){ var t=targets.filter(function(o){ return !o.got; })[0]; if(t){ mag={o:t,t0:performance.now()-1200}; SND.play("tick"); } }, resize:function(){}, wrap:api.w};
}
var GAME=null;
A.games.ho={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"ho",key:"asb_ho",n:"Dhundo Toh Jaane",cls:"hobw",e:"🔍",color:"#7c3aed",logo:"/brand/ho_logo.webp",bg:"/brand/ho_bg.webp",start:start,
  tag:"🔍 "+K.L("Chhupi cheezein dhundo","Find the hidden objects"),
  how:[K.L("Neeche ki list wali cheezein upar ki tasveer me dhundo aur tap karo.","Find the items listed at the bottom and tap them."),
       K.L("Galat tap = ⏰ 5 sec kam. Samay khatam = haar.","Wrong taps cost 5 seconds. Run out of time and you lose."),
       K.L("🔍 Magnifier ek cheez ke aas-paas chamakta hai. Bina galti, bina madad = 3 ⭐.","🔍 Magnifier highlights an item. No mistakes, no help = 3 ⭐."),
       K.L("🔦 Andhere kamre me ungli ke paas roshni. L12 se kuch cheezein hilti hain, L16 se list me sirf parchhai.","🔦 In dark rooms the light follows your finger. From L12 some items drift, from L16 the list shows silhouettes."),
       K.L("Har level naya kamra / jagah aur zyada cheezein.","Every level has a new place and more items.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
