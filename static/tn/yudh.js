/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🥊 TRUST NOTHING · YUDDH (v76 — Asad: "Shadow Fight jaisa ladai"). 1 vs 1 saaya-ladai, Asad ki tasveer-sheet (naranji hero, laal dushman).
   👊 mukka, 🦶 laat, 🛡️ bachao (dabaye rakho), ⬆ kood (hawa me laat = zor ka vaar), ⚡ saaya-vaar (urja bhar jaane par).
   3 round (2 jeete = jeet). Har level naya dushman, zyada hoshiyaar. Har 5 level BOSS (laathi ke saath). Level 3 se hero ke paas talwar.
   Net search (fighting games): hit-stun, block me kam nuksaan, combo, round timer — idea hi liye, naam/chitra apne. Data sirf phone: "tn_yd". */
(function(){
"use strict";
if(window.YUDH) return;
var FF={"p_idle":[0,0,132,220],"p_punch":[134,0,198,220],"p_kick":[334,0,159,220],"p_block":[495,0,185,220],"p_jump":[682,0,146,220],"p_hurt":[830,0,189,220],"e_idle":[1021,0,131,220],"e_punch":[1154,0,190,220],"e_kick":[1346,0,152,220],"e_block":[1500,0,186,220],"e_jump":[1688,0,127,220],"e_hurt":[1817,0,175,220],"sword":[0,222,55,220],"staff":[57,222,24,220]}, AX={"p_idle":0.548,"p_punch":0.507,"p_kick":0.446,"p_block":0.536,"p_jump":0.41,"p_hurt":0.48,"e_idle":0.513,"e_punch":0.475,"e_kick":0.529,"e_block":0.504,"e_jump":0.491,"e_hurt":0.462,"sword":0.61,"staff":0.543};
var IMG=new Image(); IMG.decoding="async"; IMG.src="/brand/ag_fight.webp?v=1";
function ok(){ return IMG.complete&&IMG.naturalWidth>0; }
/* v77: TRUST NOTHING ke level ke aakhir wali saaya-ladai — asli TN hero (purani hero sheet) + purane ladaku (goonda, ninja, pahalwan, kankaal) */
var H25={"idle":[0,0,108,150],"upper":[444,152,90,150],"fkick":[536,152,168,150],"block":[318,152,124,150],"pup":[431,304,95,150],"down":[253,304,176,150],"fall":[495,456,159,150],"bat1":[0,152,161,150],"bat2":[163,152,153,150],"dash":[0,304,251,150]}, F25={"bat_i":[0,0,118,150],"bat_w":[120,0,105,150],"bat_p":[227,0,135,150],"bat_k":[364,0,125,150],"bat_b":[491,0,112,150],"bat_h":[605,0,104,150],"nin_i":[711,0,124,150],"nin_w":[837,0,119,150],"nin_p":[0,152,150,150],"nin_k":[152,152,137,150],"nin_b":[291,152,112,150],"nin_h":[405,152,112,150],"bru_i":[519,152,117,150],"bru_w":[638,152,115,150],"bru_p":[755,152,138,150],"bru_k":[895,152,123,150],"bru_b":[0,304,112,150],"bru_h":[114,304,110,150],"skl_i":[226,304,127,150],"skl_w":[355,304,105,150],"skl_p":[462,304,127,150],"skl_k":[591,304,127,150],"skl_b":[720,304,118,150],"skl_h":[840,304,102,150],"bat_ko":[0,456,162,80],"nin_ko":[164,456,207,80],"bru_ko":[373,456,162,80],"skl_ko":[537,456,175,80]}, AXN={"h_idle":0.483,"h_upper":0.409,"h_fkick":0.536,"h_block":0.474,"h_pup":0.546,"h_down":0.553,"h_fall":0.626,"h_bat1":0.351,"h_bat2":0.375,"h_dash":0.492,"bat_i":0.54,"bat_w":0.491,"bat_p":0.415,"bat_k":0.389,"bat_b":0.501,"bat_h":0.47,"nin_i":0.457,"nin_w":0.492,"nin_p":0.346,"nin_k":0.353,"nin_b":0.491,"nin_h":0.44,"bru_i":0.487,"bru_w":0.515,"bru_p":0.427,"bru_k":0.397,"bru_b":0.481,"bru_h":0.442,"skl_i":0.539,"skl_w":0.502,"skl_p":0.562,"skl_k":0.388,"skl_b":0.488,"skl_h":0.48,"bat_ko":0.516,"nin_ko":0.534,"bru_ko":0.517,"skl_ko":0.452};
var IMGS={}; function imS(src){ var i=IMGS[src]; if(!i){ i=new Image(); i.decoding="async"; i.src=src; IMGS[src]=i; } return i; }
function okI(i){ return i&&i.complete&&i.naturalWidth>0; }
function fmap(pre,ko){ return {idle:pre+"_i",walk:pre+"_w",punch:pre+"_p",kick:pre+"_k",block:pre+"_b",jump:pre+"_w",hurt:pre+"_h",ko:pre+"_ko"}; }
var SKINS={
  agp:{src:"/brand/ag_fight.webp?v=1",F:FF,ax:AX,ref:"p_idle",map:{idle:"p_idle",walk:"p_idle",punch:"p_punch",kick:"p_kick",block:"p_block",jump:"p_jump",hurt:"p_hurt",ko:"p_hurt"},sh:0},
  age:{src:"/brand/ag_fight.webp?v=1",F:FF,ax:AX,ref:"e_idle",map:{idle:"e_idle",walk:"e_idle",punch:"e_punch",kick:"e_kick",block:"e_block",jump:"e_jump",hurt:"e_hurt",ko:"e_hurt"},sh:0,nm:["Laal Saaya","Red Shade"]},
  tnh:{src:"/tn/a/h25.webp?v=1",F:H25,ax:AXN,axp:"h_",ref:"idle",map:{idle:"idle",walk:"idle",punch:"upper",kick:"fkick",block:"block",jump:"pup",hurt:"fall",ko:"down",wpn:"bat1",wpn2:"bat2",special:"dash"},sh:1,rim:"#d8b4fe"},
  bat:{src:"/tn/a/f25.webp?v=1",F:F25,ax:AXN,ref:"bat_i",map:fmap("bat"),sh:1,nm:["Gali ka Goonda","Street Goon"]},
  nin:{src:"/tn/a/f25.webp?v=1",F:F25,ax:AXN,ref:"nin_i",map:fmap("nin"),sh:1,nm:["Kaala Ninja","Black Ninja"]},
  bru:{src:"/tn/a/f25.webp?v=1",F:F25,ax:AXN,ref:"bru_i",map:fmap("bru"),sh:1,nm:["Pahalwan","Wrestler"]},
  skl:{src:"/tn/a/f25.webp?v=1",F:F25,ax:AXN,ref:"skl_i",map:fmap("skl"),sh:1,nm:["Kankaal Yoddha","Skeleton Warrior"]}};
var EORDER=["bat","nin","bru","skl","age"];
/* saaya (Shadow Fight jaisa): kaala badan + chamakti kinaari — ek baar bana ke cache */
var SIL={};
function sil(sk,key,rim){ var id=sk+"|"+key+"|"+rim; if(SIL[id]) return SIL[id]; var S=SKINS[sk], r=S.F[key], i=imS(S.src); if(!r||!okI(i)) return null;
  var p=12, a=document.createElement("canvas"); a.width=r[2]+p*2; a.height=r[3]+p*2; var x=a.getContext("2d"); x.drawImage(i,r[0],r[1],r[2],r[3],p,p,r[2],r[3]);
  x.globalCompositeOperation="source-in"; x.fillStyle="#08060c"; x.fillRect(0,0,a.width,a.height);
  var b=document.createElement("canvas"); b.width=a.width; b.height=a.height; var y=b.getContext("2d"); y.shadowColor=rim; y.shadowBlur=13; y.drawImage(a,0,0); y.drawImage(a,0,0); y.drawImage(a,0,0); y.shadowBlur=0; y.drawImage(a,0,0);
  SIL[id]={cv:b,p:p}; return SIL[id]; }
var OPP=[["Kaala Bhediya","Black Wolf"],["Laal Saaya","Red Shade"],["Jungli Cheeta","Wild Cheetah"],["Toofani Baaz","Storm Hawk"],["Laathi Raja","Staff King"],["Zehreela Naag","Venom Cobra"],["Aag Ka Gola","Fireball"],["Lohe Ka Haath","Iron Fist"],["Raat Ka Raahi","Night Walker"],["Bijli Pahalwan","Thunder Brawler"]];
var THEMES=[["#ffcf7a","#ff6b3d","#6b1a3a","#3d0d27","#24061a"],["#9ad7ff","#4a7bd8","#1b2a6b","#101a46","#070c26"],["#d8f5a2","#5fb84a","#1f5a32","#123d22","#071f11"],["#ffd36b","#ff3d2e","#7a0f12","#4a070a","#220304"],["#e7c6ff","#a855f7","#4c1d95","#2e1065","#14062e"]];
var SV={lv:1,wins:0,best:0}; try{ var o=JSON.parse(localStorage.getItem("tn_yd")||"null"); if(o) for(var k in o) SV[k]=o[k]; }catch(e){}
function save(){ try{ localStorage.setItem("tn_yd",JSON.stringify(SV)); }catch(e){} }
function L(h,e){ var l="hi"; try{ l=(window.ASBG&&window.ASBG.lang)||localStorage.getItem("asb_lang")||"hi"; }catch(e2){} return l==="en"?e:h; }
/* awaaz: /sfx ki asli awaazein */
var AC=null, BUF={};
function ac(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(AC&&AC.state==="suspended") try{ AC.resume(); }catch(e){} return AC; }
function load(n){ var a=ac(); if(!a||BUF[n]||!window.fetch) return; BUF[n]=1; fetch("/sfx/"+n+".mp3").then(function(r){ return r.arrayBuffer(); }).then(function(b){ return new Promise(function(res,rej){ a.decodeAudioData(b,res,rej); }); }).then(function(b){ BUF[n]=b; }).catch(function(){ BUF[n]=0; }); }
function snd(n,v,r){ var a=AC, b=BUF[n]; if(!a||!b||b===1) return; try{ var s=a.createBufferSource(), g=a.createGain(); s.buffer=b; s.playbackRate.value=r||1; g.gain.value=v==null?.7:v; s.connect(g); g.connect(a.destination); s.start(); }catch(e){} }
var MOVES={punch:{d:.3,a0:.09,a1:.2,dm:7,rg:.64},kick:{d:.46,a0:.17,a1:.3,dm:11,rg:.72},air:{d:.6,a0:.05,a1:.6,dm:14,rg:.7},special:{d:.55,a0:.05,a1:.5,dm:24,rg:.7}};

function open(opts){ opts=opts||{}; var root=document.createElement("div"); root.className="yd76";
  root.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#000;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;font-family:system-ui,sans-serif";
  var EMB=!!opts.embed;
  function fitRoot(){ if(!opts.rot) return; var iw=innerWidth, ih=innerHeight, r=ih>iw*1.05; root.style.inset="auto"; root.style.left="0"; root.style.top="0"; root.style.transformOrigin="0 0";
    if(r){ root.style.width=ih+"px"; root.style.height=iw+"px"; root.style.transform="translateX("+iw+"px) rotate(90deg)"; } else { root.style.width=iw+"px"; root.style.height=ih+"px"; root.style.transform="none"; } }
  fitRoot();
  var cv=document.createElement("canvas"); cv.style.cssText="position:absolute;inset:0;width:100%;height:100%"; root.appendChild(cv); document.body.appendChild(root);
  var c=cv.getContext("2d"), W=0, H=0, DPR=1, BG=null, raf=0, alive=true, G=null;
  ["whoosh","thud","thud_2","hurt","hurt_2","boom","power","win","fail","combo","tick","levelup"].forEach(load);
  var css=document.createElement("style"); css.textContent=".yd76 .yb{position:absolute;border:0;border-radius:50%;color:#fff;font:900 13px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;box-shadow:0 4px 0 rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.35);-webkit-tap-highlight-color:transparent}.yd76 .yb b{font-size:24px;line-height:1}.yd76 .yb.on{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.45)}"+
    ".yd76 .ym{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55)}.yd76 .ybox{width:min(340px,88%);background:linear-gradient(180deg,#2a0f1e,#12060d);border:3px solid #ff9a3d;border-radius:22px;padding:18px 16px;color:#fff;text-align:center;box-shadow:0 10px 0 #000}"+
    ".yd76 .ybtn{display:block;width:100%;height:50px;margin-top:10px;border:0;border-radius:14px;font:900 17px system-ui;color:#2b0d00;background:linear-gradient(180deg,#ffd36b,#ff8a1e);box-shadow:0 4px 0 #7a2e00}.yd76 .ybtn.g{background:linear-gradient(180deg,#e5e7eb,#9ca3af);box-shadow:0 4px 0 #374151}";
  root.appendChild(css);
  var close=document.createElement("button"); close.type="button"; close.textContent="✕"; close.style.cssText="position:absolute;left:12px;top:calc(10px + env(safe-area-inset-top));z-index:3;width:42px;height:42px;border-radius:50%;border:2px solid rgba(255,255,255,.6);background:rgba(0,0,0,.45);color:#fff;font:900 18px system-ui";
  close.addEventListener("click",function(){ exit(); }); root.appendChild(close);
  /* buttons */
  var BTN={}, held={};
  function mk(k,ic,lab,col){ var b=document.createElement("button"); b.type="button"; b.className="yb"; b.innerHTML="<b>"+ic+"</b>"+(lab?"<span>"+lab+"</span>":""); b.style.background=col;
    b.addEventListener("pointerdown",function(e){ e.preventDefault(); ac(); held[k]=1; b.classList.add("on"); press(k); });
    function up(e){ held[k]=0; b.classList.remove("on"); } b.addEventListener("pointerup",up); b.addEventListener("pointercancel",up); b.addEventListener("pointerleave",up);
    root.appendChild(b); BTN[k]=b; return b; }
  mk("l","◀","","linear-gradient(180deg,#4b5563,#1f2937)"); mk("r","▶","","linear-gradient(180deg,#4b5563,#1f2937)"); mk("j","⬆","","linear-gradient(180deg,#4b5563,#1f2937)");
  mk("p","👊",L("MUKKA","PUNCH"),"linear-gradient(180deg,#ff9a3d,#c2410c)"); mk("k","🦶",L("LAAT","KICK"),"linear-gradient(180deg,#f87171,#b91c1c)"); mk("b","🛡️",L("BACHAO","BLOCK"),"linear-gradient(180deg,#60a5fa,#1d4ed8)"); mk("s","⚡",L("SAAYA","SHADOW"),"linear-gradient(180deg,#c084fc,#6d28d9)");
  function layout(){ fitRoot(); DPR=Math.min(2,window.devicePixelRatio||1); W=root.clientWidth; H=root.clientHeight; cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR); c.setTransform(DPR,0,0,DPR,0,0); BG=null;
    var s=Math.max(56,Math.min(72,Math.min(W,H)*.16)), by=H-s-22, gap=10;
    function put(k,x,y,sz){ var b=BTN[k]; b.style.width=b.style.height=sz+"px"; b.style.left=x+"px"; b.style.top=y+"px"; }
    put("l",12,by,s); put("r",12+s+gap,by,s); put("j",12+(s+gap)/2,by-s-gap,s);
    put("p",W-s*2-gap-12,by,s); put("k",W-s-12,by,s); put("b",W-s*2-gap-12,by-s-gap,s); put("s",W-s-12,by-s-gap,s);
    if(G){ G.gy=groundY(); G.fh=fh(); } }
  function groundY(){ return W>H*1.2?H*.84:H-Math.max(56,Math.min(72,Math.min(W,H)*.16))*2-60; }
  function fh(){ return W>H*1.2?Math.max(120,Math.min(H*.5,260)):Math.max(120,Math.min(H*.3,W*.44,240)); }
  window.addEventListener("resize",layout); layout();
  /* ---------- pichhli tasveer (saaya-mandir, pahaad) ---------- */
  var BGI=opts.bg?imS(opts.bg):null; if(BGI&&!okI(BGI)) BGI.onload=function(){ BG=null; };
  function bgWorld(th){ var b=document.createElement("canvas"); b.width=Math.round(W*DPR); b.height=Math.round(H*DPR); var x=b.getContext("2d"); x.scale(DPR,DPR); var gy=groundY();
    var asp=BGI.naturalWidth/BGI.naturalHeight, bw=Math.max(W,gy*1.25*asp), bh=bw/asp; x.drawImage(BGI,(W-bw)/2,gy-bh*.86,bw,bh);
    /* shaam ki roshni: upar naranji, neeche gehra — saaye ubhar ke dikhen */
    var g=x.createLinearGradient(0,0,0,gy); g.addColorStop(0,"rgba(40,10,60,.55)"); g.addColorStop(.55,"rgba(255,120,50,.28)"); g.addColorStop(1,"rgba(255,190,120,.32)"); x.fillStyle=g; x.fillRect(0,0,W,gy);
    var sun=x.createRadialGradient(W*.5,gy*.62,0,W*.5,gy*.62,Math.min(W,H)*.45); sun.addColorStop(0,"rgba(255,240,200,.55)"); sun.addColorStop(1,"rgba(255,200,150,0)"); x.fillStyle=sun; x.fillRect(0,0,W,gy);
    var gg=x.createLinearGradient(0,gy,0,H); gg.addColorStop(0,"#1a0d14"); gg.addColorStop(1,"#000"); x.fillStyle=gg; x.fillRect(0,gy,W,H-gy);
    var mist=x.createLinearGradient(0,gy-60,0,gy+8); mist.addColorStop(0,"rgba(255,220,200,0)"); mist.addColorStop(1,"rgba(255,220,200,.3)"); x.fillStyle=mist; x.fillRect(0,gy-60,W,68);
    x.fillStyle="rgba(255,255,255,.07)"; for(var st=0;st<W;st+=46) x.fillRect(st,gy+4,30,3);
    var vg=x.createRadialGradient(W/2,H*.5,Math.min(W,H)*.3,W/2,H*.5,Math.max(W,H)*.75); vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(0,0,0,.5)"); x.fillStyle=vg; x.fillRect(0,0,W,H);
    return b; }
  function bg(th){ if(BGI&&okI(BGI)) return bgWorld(th); var b=document.createElement("canvas"); b.width=Math.round(W*DPR); b.height=Math.round(H*DPR); var x=b.getContext("2d"); x.scale(DPR,DPR); var gy=groundY();
    var g=x.createLinearGradient(0,0,0,gy); g.addColorStop(0,th[2]); g.addColorStop(.55,th[1]); g.addColorStop(1,th[0]); x.fillStyle=g; x.fillRect(0,0,W,H);
    var sun=x.createRadialGradient(W*.62,gy*.5,0,W*.62,gy*.5,Math.min(W,H)*.32); sun.addColorStop(0,"rgba(255,255,230,.95)"); sun.addColorStop(.35,"rgba(255,240,200,.55)"); sun.addColorStop(1,"rgba(255,240,200,0)"); x.fillStyle=sun; x.fillRect(0,0,W,gy);
    function hills(col,base,amp,f,seed){ x.fillStyle=col; x.beginPath(); x.moveTo(0,gy); for(var i=0;i<=W+10;i+=8){ var y=base-Math.abs(Math.sin(i*f+seed))*amp-Math.sin(i*f*3.1+seed)*amp*.2; x.lineTo(i,y); } x.lineTo(W,gy); x.closePath(); x.fill(); }
    hills(th[3]+"aa",gy*.72,gy*.22,.006,1); hills(th[3],gy*.86,gy*.16,.011,2.4);
    /* mandir */ function pag(px,py,s){ x.fillStyle=th[4]; x.fillRect(px-8*s,py-70*s,16*s,70*s); for(var t=0;t<3;t++){ var yy=py-70*s+t*22*s, ww=(46-t*10)*s; x.beginPath(); x.moveTo(px-ww,yy+6*s); x.quadraticCurveTo(px,yy-8*s,px+ww,yy+6*s); x.lineTo(px+ww*.7,yy+12*s); x.lineTo(px-ww*.7,yy+12*s); x.closePath(); x.fill(); x.fillRect(px-ww*.55,yy+12*s,ww*1.1,10*s); } x.fillRect(px-2*s,py-96*s,4*s,26*s); }
    pag(W*.18,gy*.9,Math.min(1.3,W/420)); pag(W*.86,gy*.94,Math.min(1,W/520));
    /* torii */ x.fillStyle=th[4]; var tx=W*.5, ts=Math.min(1.2,W/400); x.fillRect(tx-46*ts,gy-90*ts,8*ts,90*ts); x.fillRect(tx+38*ts,gy-90*ts,8*ts,90*ts); x.beginPath(); x.moveTo(tx-66*ts,gy-96*ts); x.quadraticCurveTo(tx,gy-108*ts,tx+66*ts,gy-96*ts); x.lineTo(tx+62*ts,gy-88*ts); x.lineTo(tx-62*ts,gy-88*ts); x.fill(); x.fillRect(tx-52*ts,gy-78*ts,104*ts,6*ts);
    /* daal (upar kona) */ x.strokeStyle=th[4]; x.lineCap="round"; x.lineWidth=10; x.beginPath(); x.moveTo(-10,gy*.12); x.quadraticCurveTo(W*.25,gy*.1,W*.42,gy*.2); x.stroke(); x.lineWidth=5; x.beginPath(); x.moveTo(W*.18,gy*.12); x.lineTo(W*.24,gy*.24); x.moveTo(W*.32,gy*.15); x.lineTo(W*.36,gy*.05); x.stroke();
    x.fillStyle=th[4]; for(var lf=0;lf<16;lf++){ var lx=W*.05+lf*W*.025, ly=gy*.12+Math.sin(lf)*gy*.04; x.beginPath(); x.ellipse(lx,ly,6,3,lf,0,7); x.fill(); }
    /* zameen */ var gg=x.createLinearGradient(0,gy,0,H); gg.addColorStop(0,th[4]); gg.addColorStop(1,"#000"); x.fillStyle=gg; x.fillRect(0,gy,W,H-gy);
    var mist=x.createLinearGradient(0,gy-40,0,gy+10); mist.addColorStop(0,"rgba(255,255,255,0)"); mist.addColorStop(1,"rgba(255,230,210,.22)"); x.fillStyle=mist; x.fillRect(0,gy-40,W,50);
    x.fillStyle="rgba(255,255,255,.06)"; for(var st=0;st<W;st+=46) x.fillRect(st,gy+4,30,3);
    return b; }
  /* ---------- ladaka ---------- */
  function F(side,lv,sk,bossF){ var boss=bossF!=null?!!bossF:side==="e"&&lv%5===0; return {sk:sk||(side==="p"?"agp":"age"),side:side,x:0,y:0,vy:0,face:side==="p"?1:-1,hp:100,max:100,st:"idle",t:0,mv:null,hitDone:false,en:0,stun:0,vx:0,blk:false,boss:boss,sc:boss?1.14:1,wpn:side==="p"?(lv>=3?"sword":""):(boss?"staff":""),trail:[]}; }
  function newRound(){ var gy=groundY(); G.p.x=W*.3; G.e.x=W*.7; [G.p,G.e].forEach(function(f){ f.y=0; f.vy=0; f.st="idle"; f.t=0; f.mv=null; f.stun=0; f.vx=0; f.hp=f.max; f.trail=[]; });
    G.timer=60; G.phase="intro"; G.pt=0; G.gy=gy; G.fh=fh(); G.slow=0; snd("power",.5); }
  function startLevel(){ var lv=EMB?(opts.lv|0||1):SV.lv, o=OPP[(lv-1)%OPP.length];
    if(EMB){ var esk=opts.skin||EORDER[(lv-1)%EORDER.length], en=SKINS[esk].nm||o, bo=!!opts.boss;
      G={lv:lv,emb:1,need:bo?2:1,p:F("p",lv,"tnh",false),e:F("e",lv,esk,bo),round:1,wins:[0,0],fx:[],shake:0,txt:[],combo:0,ai:{t:0,blockT:0},th:THEMES[Math.floor((lv-1)/5)%THEMES.length],name:(opts.name||L(en[0],en[1]))+(bo?" 👑":"")};
      G.e.max=Math.round((bo?150:85)+lv*(bo?14:8)); G.p.max=100+Math.min(80,lv*4); BG=null; newRound(); hideMenu(); return; }
    G={lv:lv,need:2,p:F("p",lv),e:F("e",lv),round:1,wins:[0,0],fx:[],shake:0,txt:[],combo:0,ai:{t:0,blockT:0},th:THEMES[Math.floor((lv-1)/5)%THEMES.length],name:L(o[0],o[1])+(lv%5===0?" 👑":"")};
    G.e.max=Math.round(100+lv*9*(G.e.boss?1.5:1)); G.p.max=100+Math.min(60,lv*3); BG=null; newRound(); hideMenu(); }
  /* AI: level ke saath tez */
  function aiP(){ var lv=G.emb?1+(G.lv-1)*.75:G.lv; return {react:Math.max(.12,.5-lv*.03),blk:Math.min(.72,.12+lv*.05),aggr:Math.min(.92,.38+lv*.045),dm:1+lv*.07}; }
  function press(k){ if(!G||G.phase!=="fight") return; var p=G.p; if(p.st==="ko") return;
    if(k==="p") attack(p,p.y<-4?"air":"punch"); else if(k==="k") attack(p,p.y<-4?"air":"kick"); else if(k==="j") jump(p); else if(k==="s"&&p.en>=100) attack(p,"special"); }
  function busy(f){ return f.st==="punch"||f.st==="kick"||f.st==="air"||f.st==="special"||f.st==="hurt"||f.st==="ko"; }
  function attack(f,m){ if(busy(f)&&!(m==="air"&&f.st==="jump")) return; if(m==="special"){ if(f.en<100) return; f.en=0; snd("power",.8); G.shake=.3; }
    f.st=m; f.mv=MOVES[m]; f.t=0; f.hitDone=false; f.hitN=(f.hitN|0)+1; snd("whoosh",.55,m==="kick"?.85:1.1); }
  function jump(f){ if(f.y<0||busy(f)) return; f.vy=-Math.sqrt(2*2600*G.fh*.55); f.st="jump"; snd("whoosh",.35,.7); }
  function spark(x,y,col,n){ for(var i=0;i<n;i++){ var a=Math.random()*6.28, s=120+Math.random()*260; G.fx.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.35+Math.random()*.25,c:col}); } }
  function say(s,col,big){ G.txt.push({s:s,c:col||"#fff",t:0,big:big}); }
  function hitCheck(a,b){ var m=a.mv; if(!m||a.hitDone||b.st==="ko"||G.phase!=="fight") return; if(a.t<m.a0||a.t>m.a1) return; var fhh=G.fh*a.sc, dx=(b.x-a.x)*a.face;
    if(dx<-fhh*.12||dx>fhh*m.rg) return; if(a.st==="punch"&&b.y<-fhh*.45) return; if(a.st!=="air"&&a.st!=="special"&&b.y<-fhh*.7) return;
    a.hitDone=true; var dmg=m.dm*(a.side==="e"?aiP().dm*(a.boss?1.25:1):1)*(a.wpn?(a.side==="p"?1.35:1.25):1), blocked=b.blk&&b.face===-a.face&&b.st!=="hurt";
    var hx=b.x-b.face*fhh*.1, hy=G.gy+b.y-fhh*(a.st==="kick"?.45:.62);
    if(blocked){ dmg*=a.st==="special"?.5:.18; b.vx=a.face*180; spark(hx,hy,"#93c5fd",8); snd("thud_2",.6,1.3); say(L("BACHAAV!","BLOCK!"),"#93c5fd"); if(a.side==="e") G.p.en=Math.min(100,G.p.en+4); }
    else { b.st="hurt"; b.t=0; b.mv=null; b.stun=.3+(a.st==="special"?.25:0); b.vx=a.face*(a.st==="special"?520:a.st==="kick"||a.st==="air"?330:220); spark(hx,hy,a.side==="p"?"#ffb347":"#ff4d4d",a.st==="special"?26:12); snd(Math.random()<.5?"hurt":"hurt_2",.7); snd(a.st==="punch"?"thud":"boom",a.st==="punch"?.6:.5,1.2); G.shake=Math.max(G.shake,a.st==="special"?.45:.18);
      a.en=Math.min(100,a.en+12); b.en=Math.min(100,b.en+6); if(a.side==="p"){ G.combo++; if(G.combo>=3) say(G.combo+" COMBO!","#fde047",1); } else G.combo=0; }
    b.hp=Math.max(0,b.hp-dmg); if(b.hp<=0){ b.st="ko"; b.t=0; b.vx=a.face*420; b.vy=-500; G.slow=.9; snd("boom",.9,.8); say("K.O.!","#ff3d3d",1); endRound(a.side==="p"?0:1); } }
  function endRound(w){ if(G.phase!=="fight") return; G.phase="ko"; G.pt=0; G.wins[w]++; G.rw=w; }
  function step(f,o,dt){ var fhh=G.fh*f.sc; f.t+=dt; if(f.stun>0) f.stun-=dt;
    if(f.st==="hurt"&&f.stun<=0) f.st=f.y<0?"jump":"idle";
    if(f.mv&&(f.st==="punch"||f.st==="kick"||f.st==="air"||f.st==="special")){ if(f.st==="special"){ f.x+=f.face*900*dt; f.trail.push({x:f.x,y:f.y,l:.25}); } hitCheck(f,o); if(f.t>=f.mv.d&&f.st!=="air"){ f.st="idle"; f.mv=null; } }
    f.vy+=2600*dt; f.y+=f.vy*dt; if(f.y>=0){ f.y=0; f.vy=0; if(f.st==="jump"||f.st==="air"){ f.st="idle"; f.mv=null; } }
    f.x+=f.vx*dt; f.vx*=Math.pow(.02,dt);
    if(f.st!=="ko"&&!busy(f)) f.face=o.x>f.x?1:-1;
    var mn=fhh*(SKINS[f.sk].sh?.56:.46); if(Math.abs(f.x-o.x)<mn&&f.y>-fhh*.5&&o.y>-fhh*.5){ var push=(mn-Math.abs(f.x-o.x))/2*(f.x<o.x?-1:1); f.x+=push; }
    f.x=Math.max(fhh*.25,Math.min(W-fhh*.25,f.x));
    for(var i=f.trail.length-1;i>=0;i--){ f.trail[i].l-=dt; if(f.trail[i].l<=0) f.trail.splice(i,1); } }
  function ai(dt){ var e=G.e, p=G.p, P=aiP(), d=Math.abs(p.x-e.x), fhh=G.fh*e.sc; G.ai.t-=dt; if(G.ai.blockT>0){ G.ai.blockT-=dt; e.blk=true; } else e.blk=false;
    if(e.st==="ko"||busy(e)&&e.st!=="jump") return;
    var threat=(p.st==="punch"||p.st==="kick"||p.st==="air"||p.st==="special")&&p.t<.12&&d<fhh*.85;
    if(threat&&G.ai.blockT<=0&&!G.ai.decided){ G.ai.decided=1; if(Math.random()<P.blk){ G.ai.blockT=.45; e.blk=true; return; } else if(Math.random()<.2&&e.y===0){ jump(e); e.vx=-e.face*260; return; } }
    if(!threat) G.ai.decided=0;
    if(G.ai.t>0){ if(e.walk) e.x+=e.walk*fhh*1.25*dt; return; }
    G.ai.t=P.react*(.7+Math.random()*.6); e.walk=0;
    if(e.en>=100&&d<fhh*.9&&Math.random()<.6){ attack(e,"special"); return; }
    if(d>fhh*.7){ if(Math.random()<P.aggr) e.walk=e.face; else if(Math.random()<.3) e.walk=-e.face*.6; if(Math.random()<.08&&e.y===0){ jump(e); } }
    else { var r=Math.random(); if(e.y<0) attack(e,"air"); else if(r<P.aggr*.55) attack(e,d>fhh*.6?"kick":"punch"); else if(r<P.aggr*.8) attack(e,"kick"); else if(r<.9&&e.hp<e.max*.4) e.walk=-e.face; else if(Math.random()<.25){ G.ai.blockT=.35; } } }
  /* ---------- chitra ---------- */
  function pose(f){ return f.st==="special"?"special":f.st==="punch"?"punch":f.st==="kick"||f.st==="air"?"kick":f.st==="ko"?"ko":f.st==="hurt"?"hurt":f.st==="jump"||f.y<-6?"jump":f.blk?"block":(Math.abs(f.walk||0)>.1||Math.abs(f.mvx||0)>.1)?"walk":"idle"; }
  function frame(f){ var S=SKINS[f.sk], p=pose(f), m=S.map; if(p==="punch"&&f.wpn&&m.wpn) return f.hitN%2&&m.wpn2?m.wpn2:m.wpn; if(p==="special") return m.special||m.punch; return m[p]||m.idle; }
  function drawF(f,t){ var S=SKINS[f.sk]; if(S.sh) return drawS(f,t); var n=frame(f), fr=FF[n]; if(!fr) return; var fhh=G.fh*f.sc, sc=fhh/fr[3], w=fr[2]*sc, ax=AX[n]||.5, x=f.x, y=G.gy+f.y;
    c.fillStyle="rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(x,G.gy+4,fhh*.22*(1+f.y/(fhh*3)),fhh*.05,0,0,7); c.fill();
    f.trail.forEach(function(tr){ c.save(); c.globalAlpha=tr.l*2; c.translate(tr.x,G.gy+tr.y); if(f.face<0) c.scale(-1,1); if(ok()) c.drawImage(IMG,fr[0],fr[1],fr[2],fr[3],-w*ax,-fhh,w,fhh); c.restore(); });
    c.save(); c.translate(x,y); if(f.face<0) c.scale(-1,1); var br=f.st==="idle"?1+Math.sin(t/260)*.012:1; c.scale(1,br);
    if(f.st==="hurt"&&Math.floor(t/50)%2) c.globalAlpha=.75; if(f.st==="special"){ c.shadowColor="#c084fc"; c.shadowBlur=24; }
    if(ok()) c.drawImage(IMG,fr[0],fr[1],fr[2],fr[3],-w*ax,-fhh,w,fhh); else { c.fillStyle="#111"; c.fillRect(-fhh*.15,-fhh,fhh*.3,fhh); }
    c.shadowBlur=0;
    /* hathiyar */ if(f.wpn&&ok()){ var wf=FF[f.wpn], ww=fhh*.62*wf[2]/wf[3], wh=fhh*.62; c.save();
      if(f.st==="punch"||f.st==="special"||f.st==="air"){ var k2=f.mv?Math.min(1,f.t/(f.mv.a1||.2)):1; c.translate(fhh*.32,-fhh*.62); c.rotate(-1.2+k2*2.0); }
      else { c.translate(fhh*.14,-fhh*.5); c.rotate(f.blk?-.2:.35); }
      c.drawImage(IMG,wf[0],wf[1],wf[2],wf[3],-ww/2,-wh*.85,ww,wh); c.restore();
      if((f.st==="punch"||f.st==="special")&&f.t>.06&&f.t<.24){ c.strokeStyle="rgba(255,255,255,.7)"; c.lineWidth=5; c.beginPath(); c.arc(fhh*.2,-fhh*.6,fhh*.42,-1.4,.5); c.stroke(); } }
    c.restore(); }
  /* saaya wala chitra (TN hero + purane ladaku) */
  function drawS(f,t){ var S=SKINS[f.sk], n=frame(f), fr=S.F[n], ref=S.F[S.ref]; if(!fr||!ref) return; var fhh=G.fh*f.sc, sc=fhh/ref[3], w=fr[2]*sc, h=fr[3]*sc, ax=(S.ax[(S.axp||"")+n]||.5), x=f.x, y=G.gy+f.y;
    var rim=f.side==="p"?(S.rim||"#ffb347"):(f.boss?"#ffd23f":"#ff3b3b"), q=sil(f.sk,n,rim);
    c.fillStyle="rgba(0,0,0,.5)"; c.beginPath(); c.ellipse(x,G.gy+4,fhh*.22*(1+f.y/(fhh*3)),fhh*.05,0,0,7); c.fill();
    if(!q){ c.fillStyle="#111"; c.fillRect(x-fhh*.15,y-fhh,fhh*.3,fhh); return; }
    var dw=q.cv.width*sc, dh=q.cv.height*sc, ox=-w*ax-q.p*sc, oy=-h-q.p*sc;
    f.trail.forEach(function(tr){ c.save(); c.globalAlpha=tr.l*2; c.translate(tr.x,G.gy+tr.y); if(f.face<0) c.scale(-1,1); c.drawImage(q.cv,ox,oy,dw,dh); c.restore(); });
    c.save(); c.translate(x,y); if(f.face<0) c.scale(-1,1); var br=f.st==="idle"?1+Math.sin(t/260)*.012:1; c.scale(1,br);
    if(f.st==="hurt"&&Math.floor(t/50)%2) c.globalAlpha=.78; if(f.st==="special"){ c.shadowColor="#c084fc"; c.shadowBlur=26; }
    c.drawImage(q.cv,ox,oy,dw,dh); c.shadowBlur=0;
    if((f.st==="punch"||f.st==="special")&&f.wpn&&f.t>.05&&f.t<.24){ c.strokeStyle="rgba(255,255,255,.75)"; c.lineWidth=5; c.beginPath(); c.arc(fhh*.18,-fhh*.58,fhh*.46,-1.5,.55); c.stroke(); }
    c.restore(); }
  function bar(x,y,w,h,v,col,right){ c.fillStyle="rgba(0,0,0,.6)"; c.fillRect(x-2,y-2,w+4,h+4); c.fillStyle="#3f0d0d"; c.fillRect(x,y,w,h); var g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,col[0]); g.addColorStop(1,col[1]); c.fillStyle=g; var vw=w*Math.max(0,Math.min(1,v)); c.fillRect(right?x+w-vw:x,y,vw,h); c.fillStyle="rgba(255,255,255,.25)"; c.fillRect(right?x+w-vw:x,y,vw,h*.35); }
  function txt(s,x,y,sz,col,al){ c.font="900 "+sz+"px system-ui"; c.textAlign=al||"center"; c.textBaseline="middle"; c.lineWidth=Math.max(3,sz*.16); c.strokeStyle="rgba(0,0,0,.8)"; c.strokeText(s,x,y); c.fillStyle=col||"#fff"; c.fillText(s,x,y); }
  var last=0, petals=[];
  function loop(ts){ if(!alive) return; raf=requestAnimationFrame(loop); var dt=last?Math.min(.05,(ts-last)/1000):.016; last=ts; if(!G){ return; }
    if(G.slow>0){ G.slow-=dt; dt*=.3; }
    if(G.phase==="intro"){ G.pt+=dt; if(G.pt>1.6){ G.phase="fight"; snd("levelup",.6); } }
    else if(G.phase==="fight"){ var p=G.p; p.blk=!!held.b&&!busy(p)&&p.y===0;
      p.mvx=0; if(!busy(p)&&!p.blk){ var mv=(held.r?1:0)-(held.l?1:0); p.mvx=mv; if(mv) p.x+=mv*G.fh*1.35*dt; }
      G.timer-=dt; if(G.timer<=0){ G.timer=0; var w=G.p.hp/G.p.max>=G.e.hp/G.e.max?0:1; say(L("Samay khatam!","Time up!"),"#fde047",1); endRound(w); } ai(dt); }
    else if(G.phase==="ko"){ G.pt+=dt; if(G.pt>2.2){ if(G.wins[0]>=(G.need||2)||G.wins[1]>=(G.need||2)) result(G.wins[0]>=(G.need||2)); else { G.round++; newRound(); } } }
    if(G.phase!=="intro"){ step(G.p,G.e,dt); step(G.e,G.p,dt); }
    /* draw */
    if(!BG) BG=bg(G.th); var sh=G.shake>0?G.shake*14:0; G.shake=Math.max(0,G.shake-dt*1.6);
    c.save(); c.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh); c.drawImage(BG,0,0,W,H);
    if(petals.length<26) petals.push({x:Math.random()*W,y:-10,v:30+Math.random()*50,s:2+Math.random()*3,ph:Math.random()*6});
    c.fillStyle=G.th[0]; petals.forEach(function(q){ q.y+=q.v*dt; q.x+=Math.sin(q.ph+=dt*2)*20*dt; c.globalAlpha=.7; c.beginPath(); c.ellipse(q.x,q.y,q.s,q.s*.55,q.ph,0,7); c.fill(); }); c.globalAlpha=1; petals=petals.filter(function(q){ return q.y<H; });
    var order=G.p.st==="punch"||G.p.st==="kick"?[G.e,G.p]:[G.p,G.e]; order.forEach(function(f){ drawF(f,ts); });
    for(var i=G.fx.length-1;i>=0;i--){ var q=G.fx[i]; q.l-=dt; if(q.l<=0){ G.fx.splice(i,1); continue; } q.x+=q.vx*dt; q.y+=q.vy*dt; q.vy+=600*dt; c.globalAlpha=Math.min(1,q.l*3); c.fillStyle=q.c; c.beginPath(); c.arc(q.x,q.y,3,0,7); c.fill(); } c.globalAlpha=1;
    c.restore();
    /* HUD */ var top=Math.max(14,(window.visualViewport?0:0))+58, bw=Math.min(W*.38,190);
    bar(W/2-bw-28,top,bw,16,G.p.hp/G.p.max,["#fde047","#f59e0b"],true); bar(W/2+28,top,bw,16,G.e.hp/G.e.max,["#fca5a5","#dc2626"],false);
    bar(W/2-bw-28,top+22,bw*.7,7,G.p.en/100,["#e9d5ff","#a855f7"],true); bar(W/2+28+bw*.3,top+22,bw*.7,7,G.e.en/100,["#e9d5ff","#a855f7"],false);
    txt(String(Math.ceil(G.timer)),W/2,top+8,22,"#fff"); txt(L("Aap","You"),W/2-28,top-12,12,"#fde047","right"); txt(G.name,W/2+28,top-12,12,"#fecaca","left");
    for(var r=0;r<(G.need||2);r++){ c.fillStyle=G.wins[0]>r?"#fde047":"rgba(255,255,255,.25)"; c.beginPath(); c.arc(W/2-40-r*14,top+44,5,0,7); c.fill(); c.fillStyle=G.wins[1]>r?"#ef4444":"rgba(255,255,255,.25)"; c.beginPath(); c.arc(W/2+40+r*14,top+44,5,0,7); c.fill(); }
    txt("Level "+G.lv,W-12,top-30,13,"#fff","right");
    BTN.s.style.opacity=G.p.en>=100?"1":".45"; BTN.s.style.filter=G.p.en>=100?"drop-shadow(0 0 10px #c084fc)":"";
    if(G.phase==="intro"){ var k=G.pt, iy=Math.max(150,G.gy-G.fh*1.1); if(G.emb&&G.need===1){ txt(L("⚔️ SAAYA YUDDH","⚔️ SHADOW DUEL"),W/2,iy-20,34,"#fff"); txt(G.name,W/2,iy+14,20,"#fecaca"); } else txt(L("ROUND ","ROUND ")+G.round,W/2,iy,40,"#fff"); if(k>.8) txt(L("LADO!","FIGHT!"),W/2,iy+50,46,"#ff9a3d"); }
    for(var j=G.txt.length-1;j>=0;j--){ var tt=G.txt[j]; tt.t+=dt; if(tt.t>1){ G.txt.splice(j,1); continue; } c.globalAlpha=1-tt.t; txt(tt.s,W/2,Math.max(140,G.gy-G.fh*1.15)-tt.t*30-(G.txt.length-1-j)*30,tt.big?34:20,tt.c); } c.globalAlpha=1; }
  /* ---------- menu / natija ---------- */
  var MENU=null;
  function hideMenu(){ if(MENU&&MENU.parentNode) MENU.parentNode.removeChild(MENU); MENU=null; Object.keys(BTN).forEach(function(k){ BTN[k].style.display=""; }); }
  function menu(html,btns){ hideMenu(); Object.keys(BTN).forEach(function(k){ BTN[k].style.display="none"; }); MENU=document.createElement("div"); MENU.className="ym"; var box=document.createElement("div"); box.className="ybox"; box.innerHTML=html; MENU.appendChild(box);
    btns.forEach(function(b){ var x=document.createElement("button"); x.type="button"; x.className="ybtn"+(b[2]?" g":""); x.textContent=b[0]; x.addEventListener("click",function(){ ac(); b[1](); }); box.appendChild(x); }); root.appendChild(MENU); }
  function home(){ var lv=SV.lv, o=OPP[(lv-1)%OPP.length];
    if(!G){ G={lv:lv,p:F("p",lv),e:F("e",lv),round:1,wins:[0,0],fx:[],shake:0,txt:[],combo:0,ai:{t:0,blockT:0},th:THEMES[Math.floor((lv-1)/5)%THEMES.length],name:L(o[0],o[1]),phase:"menu",timer:60,gy:groundY(),fh:fh()}; G.p.x=W*.3; G.e.x=W*.7; }
    menu('<div style="font:900 26px system-ui;color:#ffb347">🥊 '+L("YUDDH","DUEL")+'</div><div style="opacity:.85;margin:4px 0 10px;font-weight:700">'+L("Saaye ki ladai — 1 vs 1","Shadow duel — 1 vs 1")+'</div>'+
      '<div style="font:800 18px system-ui">Level '+lv+' · '+L("Dushman","Enemy")+': <span style="color:#fca5a5">'+L(o[0],o[1])+(lv%5===0?" 👑":"")+'</span></div>'+
      '<div style="font-size:13px;opacity:.85;margin-top:8px;line-height:1.5">👊 '+L("mukka","punch")+' · 🦶 '+L("laat","kick")+' · 🛡️ '+L("dabaye rakho = bachao","hold = block")+'<br>⬆ '+L("kood + 🦶 = zor ki laat","jump + 🦶 = flying kick")+' · ⚡ '+L("urja bhari = saaya-vaar","full energy = shadow strike")+(lv<3?'<br>🗡️ '+L("Level 3 par talwar milegi","Sword unlocks at level 3"):'<br>🗡️ '+L("Talwar haath me!","Sword in hand!"))+'</div>',
      [[L("▶ LADO","▶ FIGHT"),startLevel],[L("⬅ Wapas","⬅ Back"),exit,1]]); }
  function result(win){ G.phase="end"; var coins=0;
    if(G.emb){ if(win){ snd("win",.8); menu('<div style="font:900 30px system-ui;color:#fde047">'+L("🏆 SAAYA HAARA!","🏆 SHADOW DEFEATED!")+'</div><div style="margin:8px 0;font-weight:800;opacity:.9">'+G.name+'</div>',[]); setTimeout(function(){ done(true); },1500); }
      else { snd("fail",.7); menu('<div style="font:900 30px system-ui;color:#f87171">'+L("💀 Saaye ne hara diya","💀 The shadow won")+'</div><div style="opacity:.88;margin:8px 0">'+L("🛡️ Uske vaar par BACHAO dabao, fir palat ke maaro!","🛡️ Block their hit, then strike back!")+'</div>',
        [[L("🔁 Fir se lado","🔁 Fight again"),startLevel],[L("🏠 Ghar","🏠 Home"),exit,1]]); } return; }
    if(win){ coins=20+G.lv*5+(G.e.boss?50:0); SV.wins++; SV.lv++; SV.best=Math.max(SV.best,SV.lv-1); save(); snd("win",.8); try{ opts.addC&&opts.addC(coins); }catch(e){} }
    else snd("fail",.7);
    menu('<div style="font:900 30px system-ui;color:'+(win?"#fde047":"#f87171")+'">'+(win?L("🏆 JEET!","🏆 VICTORY!"):L("💀 HAAR","💀 DEFEAT"))+'</div><div style="margin:8px 0;font-weight:800">'+G.wins[0]+' – '+G.wins[1]+'</div>'+(win?'<div style="font:900 20px system-ui;color:#fde047">+'+coins+' 🪙</div>':'<div style="opacity:.85">'+L("🛡️ Dushman ke vaar par bachao dabao, fir palat ke maaro!","🛡️ Block their attack, then strike back!")+'</div>'),
      win?[[L("▶ Agla dushman","▶ Next enemy"),startLevel],[L("⬅ Wapas","⬅ Back"),exit,1]]:[[L("🔁 Fir se","🔁 Retry"),startLevel],[L("⬅ Wapas","⬅ Back"),exit,1]]); }
  function kd(e){ if(!G) return; var m={ArrowLeft:"l",ArrowRight:"r",ArrowUp:"j",a:"l",d:"r",w:"j",j:"p",k:"k",l:"b",i:"s"}[e.key]; if(!m) return; if(e.type==="keydown"){ if(!held[m]){ held[m]=1; press(m); } } else held[m]=0; }
  window.addEventListener("keydown",kd); window.addEventListener("keyup",kd);
  function done(w){ alive=false; cancelAnimationFrame(raf); window.removeEventListener("resize",layout); window.removeEventListener("keydown",kd); window.removeEventListener("keyup",kd); if(root.parentNode) root.parentNode.removeChild(root); try{ w?opts.onWin&&opts.onWin():opts.onExit&&opts.onExit(); }catch(e){} }
  function exit(){ alive=false; cancelAnimationFrame(raf); window.removeEventListener("resize",layout); window.removeEventListener("keydown",kd); window.removeEventListener("keyup",kd); if(root.parentNode) root.parentNode.removeChild(root); try{ opts.onExit&&opts.onExit(); }catch(e){} }
  if(EMB){ G=null; startLevel(); } else home(); raf=requestAnimationFrame(loop);
  return {exit:exit,_g:function(){ return G; }};
}
window.YUDH={open:open};
})();
