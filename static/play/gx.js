/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ASB Games · v16.9 "gx" pack
   1) ASBG.fx  — particles, floating text, rings, shake, flash (saare games use kar sakte hain)
   2) Naya pro home page (hero slider, continue, daily challenge + streak, categories, game cards)
   3) Menu (settings, reset, help) — app me koi points / login / contest nahi
   4) Har game me halka "juice": tap ring, jeet par stars ki baarish, button press feel */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.gxHome) return;
var X=A.gxb||{}, el=A.el;
function en(){ try{ return X.lang&&X.lang()==="en"; }catch(e){ return true; } }
function L(h,e){ return en()?e:h; }
function ls(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)||"null"); return v==null?d:v; }catch(e){ return d; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function hap(k){ try{ A.haptic(k); }catch(e){} }
function snd(n){ try{ A.sfx(n); }catch(e){} }
var RM_=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =============================== 1) FX =============================== */
var FX=(function(){
  var cv=null, cx=null, P=[], raf=0, dpr=1, W=0, H=0;
  function ensure(){
    if(cv&&document.body.contains(cv)) return;
    cv=document.createElement("canvas"); cv.className="gxfx"; cv.setAttribute("aria-hidden","true");
    document.body.appendChild(cv); cx=cv.getContext("2d"); size();
  }
  function size(){ if(!cv) return; dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1)); W=innerWidth; H=innerHeight; cv.width=W*dpr|0; cv.height=H*dpr|0; cv.style.width=W+"px"; cv.style.height=H+"px"; }
  addEventListener("resize",size);
  function loop(){
    raf=0; if(!cx) return; cx.setTransform(dpr,0,0,dpr,0,0); cx.clearRect(0,0,W,H);
    var now=performance.now(), alive=[];
    for(var i=0;i<P.length;i++){ var p=P[i], k=(now-p.t0)/p.life; if(k>=1) continue; alive.push(p);
      var dt=Math.min(40,now-(p.tl||p.t0))/16.7; p.tl=now;
      if(p.k==="txt"){ var y=p.y-p.vy*k*60, s=p.s*(k<.15?(.6+k/.15*.55):(1.15-Math.min(.15,(k-.15)*.5)));
        cx.globalAlpha=k>.7?(1-k)/.3:1; cx.font="900 "+s+"px system-ui,Trebuchet MS,sans-serif"; cx.textAlign="center"; cx.textBaseline="middle";
        cx.lineWidth=Math.max(3,s/6); cx.strokeStyle=p.st||"rgba(20,10,40,.85)"; cx.strokeText(p.m,p.x,y); cx.fillStyle=p.c; cx.fillText(p.m,p.x,y); continue; }
      if(p.k==="ring"){ var r=p.r0+(p.r1-p.r0)*(1-Math.pow(1-k,3)); cx.globalAlpha=(1-k)*.9; cx.strokeStyle=p.c; cx.lineWidth=p.w*(1-k)+1; cx.beginPath(); cx.arc(p.x,p.y,r,0,7); cx.stroke(); continue; }
      if(p.k==="flash"){ cx.globalAlpha=(1-k)*p.a; cx.fillStyle=p.c; cx.fillRect(0,0,W,H); continue; }
      p.vx*=p.drag; p.vy=p.vy*p.drag+p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.vr*dt;
      cx.globalAlpha=k<.7?1:(1-k)/.3; cx.fillStyle=p.c; var z=p.s*(p.shrink?(1-k*.7):1);
      cx.save(); cx.translate(p.x,p.y); cx.rotate(p.rot);
      if(p.sh==="star"){ cx.beginPath(); for(var j=0;j<10;j++){ var rr=j%2?z*.45:z, a=j*Math.PI/5-Math.PI/2; cx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr); } cx.closePath(); cx.fill(); }
      else if(p.sh==="sq"){ cx.fillRect(-z/2,-z/3,z,z*.66); }
      else if(p.sh==="spark"){ cx.globalCompositeOperation="lighter"; cx.beginPath(); cx.arc(0,0,z,0,7); cx.fill(); cx.globalCompositeOperation="source-over"; }
      else { cx.beginPath(); cx.arc(0,0,z/2,0,7); cx.fill(); }
      cx.restore();
    }
    cx.globalAlpha=1; P=alive; if(P.length) raf=requestAnimationFrame(loop); else cx.clearRect(0,0,W,H);
  }
  function go(){ if(!raf) raf=requestAnimationFrame(loop); }
  var PAL=["#ffd54d","#ff5d8f","#5ee7ff","#7cff8a","#b388ff","#ff9f43"];
  function burst(x,y,o){ o=o||{}; ensure(); var n=Math.round((o.n||18)*(RM_?.4:1)), cols=o.colors||(o.color?[o.color]:PAL), sp=o.speed||6, now=performance.now();
    for(var i=0;i<n;i++){ var a=o.dir!=null?(o.dir+(Math.random()-.5)*(o.spread||1.2)):Math.random()*Math.PI*2, v=sp*(.35+Math.random()*.9);
      P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),g:o.grav==null?.22:o.grav,drag:o.drag||.97,s:(o.size||7)*(.6+Math.random()*.8),c:cols[i%cols.length],
        sh:o.shape||"c",rot:Math.random()*6,vr:(Math.random()-.5)*.3,life:(o.life||800)*(.7+Math.random()*.6),t0:now,shrink:o.shrink!==false}); }
    if(P.length>600) P.splice(0,P.length-600); go(); }
  function text(x,y,m,o){ o=o||{}; ensure(); P.push({k:"txt",x:x,y:y,m:String(m),c:o.color||"#ffd54d",st:o.stroke,s:o.size||30,vy:o.rise==null?1.1:o.rise,life:o.life||950,t0:performance.now()}); go(); }
  function ring(x,y,o){ o=o||{}; ensure(); P.push({k:"ring",x:x,y:y,r0:o.r0||4,r1:o.r||46,w:o.w||6,c:o.color||"rgba(255,255,255,.9)",life:o.life||420,t0:performance.now()}); go(); }
  function flash(c,a){ ensure(); P.push({k:"flash",c:c||"#fff",a:a==null?.35:a,life:260,t0:performance.now()}); go(); }
  function shake(node,amp,ms){ if(!node||RM_) return; amp=amp||6; ms=ms||260; var t0=performance.now();
    (function f(){ var k=(performance.now()-t0)/ms; if(k>=1){ node.style.transform=""; return; } var a=amp*(1-k); node.style.transform="translate("+((Math.random()-.5)*2*a).toFixed(1)+"px,"+((Math.random()-.5)*2*a).toFixed(1)+"px)"; requestAnimationFrame(f); })(); }
  function at(node){ if(!node||!node.getBoundingClientRect) return {x:innerWidth/2,y:innerHeight/2}; var r=node.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; }
  function win(x,y){ if(x==null){ x=innerWidth/2; y=innerHeight*.42; }
    burst(x,y,{n:34,shape:"star",size:13,speed:9,grav:.16,life:1300});
    burst(x,y,{n:28,shape:"sq",size:9,speed:11,grav:.25,life:1500});
    ring(x,y,{r:Math.min(innerWidth,innerHeight)*.45,w:10,color:"rgba(255,213,77,.85)",life:600}); }
  var cmb={n:0,t:0};
  function combo(x,y){ var now=Date.now(); cmb.n=now-cmb.t<1600?cmb.n+1:1; cmb.t=now; if(cmb.n>=2){ text(x,y-10,cmb.n+"x COMBO",{color:cmb.n>4?"#ff5d8f":"#ffd54d",size:26+Math.min(16,cmb.n*2)}); } return cmb.n; }
  return {burst:burst,text:text,ring:ring,flash:flash,shake:shake,at:at,win:win,combo:combo,clear:function(){ P=[]; }};
})();
A.fx=FX;

/* =============================== 2) Home =============================== */
var CAT={lb:"puzzle",rd:"action",qr:"action",mj:"action",pz:"action",nb:"action",br:"action",gp:"action",pp:"puzzle",bx:"puzzle",ho:"brain",fj:"action",kz:"puzzle",bh:"action",km:"puzzle",ls:"puzzle",kw:"action",tm:"puzzle",nm:"brain",mm:"brain",wc:"brain",sd:"brain",fb:"puzzle",bsh:"puzzle",cn:"action",st:"action",pj:"puzzle",cam:"action",sg:"action",space:"action",carrom:"action",chess:"brain",ludo:"brain",phal:"action",chupke:"action",water:"puzzle",shelf:"puzzle",jam:"puzzle",tn:"puzzle",dabba:"puzzle",rm:"brain",line:"brain",hex:"brain",bhool:"action",maze:"action",TN:"action"};
var COL={lb:"#f97316",rd:"#2563eb",qr:"#7c3aed",mj:"#16a34a",pz:"#3b82f6",nb:"#22d3ee",br:"#dc2626",gp:"#16a34a",pp:"#0ea5e9",bx:"#a16207",ho:"#7c3aed",fj:"#2563eb",kz:"#d97706",bh:"#ef4444",km:"#f59e0b",ls:"#0ea5e9",kw:"#ea580c",tm:"#16a34a",nm:"#8b5cf6",mm:"#a855f7",wc:"#7c3aed",sd:"#2563eb",fb:"#f43f5e",bsh:"#06b6d4",cn:"#b45309",st:"#3b82f6",pj:"#f97316",cam:"#ff2d55",sg:"#ffc850",space:"#38bdf8",carrom:"#d84315",chess:"#c48a4a",ludo:"#22c55e",phal:"#ff5a36",chupke:"#3b6fd8",TN:"#ff4d6d",water:"#22d3ee",shelf:"#f59e0b",jam:"#ef4444",rm:"#a855f7",tn:"#fb923c",line:"#ec4899",dabba:"#3b82f6",hex:"#10b981",bhool:"#8b5cf6",maze:"#14b8a6"};
var ORD={lb:5.1,rd:-9.95,qr:-9.9,cam:-10,mj:-9.8,pz:-9.7,nb:-9.5,fb:-9,bsh:-8,cn:-7,kw:-6,bh:-5,pj:-4,jam:-3,km:-2,kz:-1,tm:0,mm:1,phal:2,shelf:3,water:4,ls:5,chupke:6,tn:7,TN:8,bhool:9,ludo:10,carrom:11,chess:12,sg:13,space:99,ho:15,bx:16,st:17,pp:18,gp:19,br:20,fj:21,rm:22,line:23,hex:24,dabba:25,maze:26,nm:27,wc:28,sd:29};
var TAG={lb:"NEW",rd:"NEW",qr:"NEW",mj:"NEW",pz:"NEW",nb:"NEW",br:"NEW",gp:"NEW",pp:"NEW",bx:"NEW",ho:"NEW",fj:"NEW",kz:"NEW",bh:"NEW",km:"NEW",ls:"NEW",kw:"NEW",tm:"NEW",nm:"NEW",mm:"NEW",wc:"NEW",sd:"NEW",fb:"NEW",bsh:"NEW",cn:"NEW",st:"NEW",pj:"NEW",cam:"HOT",sg:"3D",space:"3D",carrom:"NEW",chess:"NEW",ludo:"NEW",phal:"NEW",chupke:"NEW",water:"NEW",shelf:"NEW",jam:"NEW",rm:"HOT",tn:"HOT"};
var SUB={lb:["Pul banao, gaadi paar","Build bridges, cross cars"],rd:["Asli 3D daud","Real 3D runner"],qr:["Qila bachao, burj banao","Build towers, save the fort"],mj:["Jetpack jung","Jetpack battle"],pz:["Zameen gher lo","Capture the land"],nb:["Neon dabbe todo, boss harao","Break neon blocks, beat the boss"],br:["Pahadon par bike daudao","Ride the hills"],gp:["Golf aur Pool","Golf and Pool"],pp:["Pipe ghumao, paani pahunchao","Rotate pipes"],bx:["Dabbe dhakelo","Push the boxes"],ho:["Chhupi cheezein dhundo","Find hidden items"],fj:["Fauj chalao, qila todo","Fire your mob, smash the base"],kz:["Khod kar khazana dhundo","Dig for treasure"],bh:["Daudo, kudo, 🏁 tak","Run, jump, reach the 🏁"],km:["Pech kholo, takhte girao","Unscrew, drop the planks"],ls:["Kutte ko bachao — ek line","Save the dog with one line"],kw:["Chef, Mechanic, Ghar","Chef, Mechanic, House"],tm:["3 tile jodo","Match 3 tiles"],nm:["Jodo, 2048 tak","Merge to 2048"],mm:["Jodi milao","Match the pairs"],wc:["Shabd banao","Make words"],sd:["1-9 dimaagi khel","Classic sudoku"],fb:["Phal milao, dhamaka karo","Match fruit, make blasts"],bsh:["Nishana lagao, bubble phodo","Aim and pop bubbles"],cn:["Chaku phenko, nishana lagao","Throw knives, hit the target"],st:["Tap karo, minar banao","Tap to stack a tower"],pj:["Laal gaadi ko bahar nikalo","Get the red car out"],cam:["Camera se dost ko maaro — HEADSHOT!","Hit friends on camera — HEADSHOT!"],sg:["3D FPS — bhoot bhari bhool-bhulaiya","3D FPS — a maze full of demons"],space:["3D jahaaz se dushman udao","Blast enemies in a 3D starship"],carrom:["Striker chalao, gotiyan pocket karo","Flick the striker, pot the coins"],chess:["Computer, dost ya online","Vs computer, friend or online"],ludo:["Computer, dost ya online — dice ghumao","Vs computer, friends or online"],phal:["Ungli se phal kaato, bomb se bacho","Slice fruit, dodge bombs"],chupke:["Peeche se jao, pahredaar hatao","Sneak behind, take guards out"],water:["Bottle me ek-ek rang bharo","Pour colours until each bottle has one"],shelf:["3 ek jaise saaman jodo","Match 3 items on the shelves"],jam:["Gaadi nikalo, bachche ghar bhejo","Clear the jam, send kids home"],
  rm:["Rang jodo, box bharo","Connect colours, fill the board"],tn:["Teer sahi order me nikalo","Pull arrows out in the right order"],line:["Ek line me tasveer banao","Draw it in one stroke"],
  dabba:["Line bharo, dabba todo","Fill lines, break blocks"],hex:["Shapes me rang jodo","Connect colours on shapes"],bhool:["Raasta dhundo, bhoot se bacho","Find the way, dodge ghosts"],maze:["Maze ke andar se nikal ke dikhao","Escape the maze"]};
var NB={chess:"cm_ban",water:"bn2_water",jam:"bn2_jam",shelf:"bn2_shelf",rm:"bn2_rm",tn:"bn2_teer",line:"bn2_line",dabba:"bn2_dabba",hex:"bn2_hex",bhool:"bn2_bhool",maze:"bn2_maze",TN:"bn2_tn"};   /* v17: naye banner + icon */
var NI={lb:"lb_icon",rd:"rd_icon",qr:"qr_icon",mj:"mj_icon",pz:"pz_icon_v2",nb:"nb_icon_v2",br:"br_icon",gp:"gp_icon",pp:"pp_icon",bx:"bx_icon",ho:"ho_icon",fj:"fj_icon",kz:"kz_icon",bh:"bn_icon",km:"km_icon",ls:"ls_icon",kw:"kc_icon",tm:"tm_icon",nm:"nm_icon",mm:"mm_icon",wc:"wc_icon",sd:"sd_icon",fb:"fb_icon",bsh:"bsh_icon",cn:"cn_icon",st:"st_icon",pj:"pj_icon",cam:"cw2_icon",sg:"sg_icon",space:"sp_icon",carrom:"cr_icon",chess:"cm_icon",ludo:"ld_icon",water:"ic2_water",jam:"ic2_jam",shelf:"ic2_shelf",rm:"ic2_rm",tn:"ic2_teer",line:"ic2_line",dabba:"ic2_dabba",hex:"ic2_hex",bhool:"ic2_bhool",maze:"ic2_maze",TN:"ic2_tn"};
function ban(g){ return "/brand/"+(NB[g.k]||g.ban)+".webp?v=1"; }
function ico(g){ return "/brand/"+(NI[g.k]||g.ic||g.ban)+".webp?v=1"; }
function games(){ var gs=[]; try{ gs=(X.games&&X.games())||[]; }catch(e){} return gs.filter(function(g){ return !g.hide; }).sort(function(a,b){ return (ORD[a.k]||50)-(ORD[b.k]||50); }); }
function gst(g){ try{ return g.st()||{}; }catch(e){ return {}; } }
function tnSave(){ return ls("tn3",{})||{}; }
function totalWins(){ var n=0; games().forEach(function(g){ n+=+gst(g).wins||0; }); n+=Math.max(0,(+tnSave().lv||1)-1)*2; return n; }
var TITLES=[["Naya Khiladi","Rookie"],["Shaatir","Sharp"],["Ustaad","Pro"],["Champion","Champion"],["Legend","Legend"],["Mahaguru","Grandmaster"]];
function plv(){ var x=totalWins(), lv=1+Math.floor(x/20), ti=TITLES[Math.min(TITLES.length-1,Math.floor((lv-1)/5))]; return {lv:lv,p:(x%20)/20,t:en()?ti[1]:ti[0],x:x}; }
function day(d){ d=d||new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
function daily(){ var gs=games(); if(!gs.length) return null; var today=day(), D=ls("asb_gx_day",null);
  if(!D||D.d!==today){ var seed=0; for(var i=0;i<today.length;i++) seed=(seed*31+today.charCodeAt(i))|0; var g=gs[Math.abs(seed)%gs.length]; D={d:today,k:g.k,base:+gst(g).wins||0,need:3,done:0}; lsSet("asb_gx_day",D); }
  var g2=gs.filter(function(x){ return x.k===D.k; })[0]; if(!g2) return null; D.g=g2; D.have=Math.max(0,(+gst(g2).wins||0)-D.base); return D; }
function streak(){ return ls("asb_gx_streak",{n:0,last:""}); }
function checkDaily(D){ if(!D||D.done||D.have<D.need) return false;
  var s=streak(), y=new Date(); y.setDate(y.getDate()-1); s.n=s.last===day(y)?s.n+1:(s.last===day()?s.n:1); s.last=day(); s.best=Math.max(s.best||0,s.n); lsSet("asb_gx_streak",s);
  var d0=ls("asb_gx_day",{}); d0.done=1;
  /* v29: 🪙 roz ka tohfa — challenge poora = sikke, 7ve din sabse zyada */
  var got=0; if(!d0.paid){ got=TOHFA[(s.n-1)%7]|0; d0.paid=got; try{ if(A.coin&&got){ if(A.coin.addTo) A.coin.addTo(D.k,got); else A.coin.add(got); } }catch(e){} }
  lsSet("asb_gx_day",d0); D.done=1; D.got=got; return true; }
var TOHFA=[3,3,4,4,5,5,10];
function lastGame(){ return ls("asb_gx_last",null); }
function setLast(k){ lsSet("asb_gx_last",{k:k,t:Date.now()}); }
function img(src,cls){ var i=new Image(); i.alt=""; i.decoding="async"; i.src=src; if(cls) i.className=cls; i.onerror=function(){ i.style.visibility="hidden"; }; return i; }
function btn(cls,txt){ var b=el("button",cls,txt); b.type="button"; return b; }
function openGame(g){ hap("medium"); snd("open"); setLast(g.k); g.go(); }
function openTN(){ hap("medium"); snd("open"); setLast("TN"); location.href="/tn/?from=games"; }

function slideEl(o){ var s=document.createElement(o.href?"a":"button"); s.className="gxs"; if(o.href) s.href=o.href; else s.type="button"; s.style.setProperty("--c",o.c);
  s.appendChild(img(o.img,"gxsi")); var tx=el("span","gxst"); if(o.tag) tx.appendChild(el("i","gxstag",o.tag)); tx.appendChild(el("b",null,o.n)); tx.appendChild(el("small",null,o.sub));
  tx.appendChild(el("span","gxsplay","▶ "+L("Khelo","Play"))); s.appendChild(tx); s.addEventListener("click",function(e){ if(o.href){ e.preventDefault(); openTN(); } else o.go(); }); return s; }

/* v28: jis game ke sabse zyada level khele, wo sabse upar. TRUST NOTHING ab baaki games ke beech, apni ginti se. */
function plays(k,g){ if(k==="TN") return Math.max(0,(+tnSave().lv||1)-1); var s_=gst(g); return Math.max(+s_.wins||0,(+s_.lv||1)-1); }
/* v71: sabse sundar dikhne wale (zyada tasveer, HD graphic) games sabse upar — Asad */
var DEF={lb:15.1,rd:.05,qr:.1,cam:0,mj:.2,pz:.3,nb:.5,fb:1,bsh:2,cn:3,kw:4,bh:5,pj:6,jam:7,km:8,kz:9,tm:10,mm:11,phal:12,shelf:13,water:14,ls:15,chupke:16,tn:17,TN:18,bhool:19,ludo:20,carrom:21,chess:22,sg:23,space:99,ho:25,bx:26,st:27,pp:28,gp:29,br:30,fj:31,rm:32,line:33,hex:34,dabba:35,maze:36,nm:37,wc:38,sd:39};
/* v74: 🔁 naye games baari-baari upar — har din 3 alag naye game Camera War ke turant baad (Asad: "user ko naye game khelne ka mauka") */
var NEWEST=["lb","ls","rd","qr","mj"];
function spot(){ var pool=games().filter(function(g){ return TAG[g.k]==="NEW"&&NEWEST.indexOf(g.k)<0; }).map(function(g){ return g.k; }).sort();
  var day=Math.floor((Date.now()+19800000)/86400000), out=NEWEST.slice(0,3); for(var i=0;out.length<3&&i<pool.length;i++){ var k=pool[(day*3+i)%pool.length]; if(out.indexOf(k)<0) out.push(k); } return out; }
function ranked(){ var L_=games().map(function(g){ return {k:g.k,g:g,p:plays(g.k,g)}; }); L_.push({k:"TN",g:null,p:plays("TN")});
  var SP=spot(); L_.forEach(function(o){ var ix=SP.indexOf(o.k); o.sp=ix<0?99:ix; });
  /* v69: 📸 Camera War hamesha sabse upar (Asad ka faisla) */
  return L_.sort(function(a,b){ if(a.k==="cam"&&b.k!=="cam") return -1; if(b.k==="cam"&&a.k!=="cam") return 1; if(a.sp!==b.sp) return a.sp-b.sp; return (b.p-a.p)||((DEF[a.k]||50)-(DEF[b.k]||50)); }); }
function hero(){ var w=el("div","gxhero"), tr=el("div","gxtrack"), dots=el("div","gxdots"); w.appendChild(tr); w.appendChild(dots);
  var tn=tnSave(), S_=[];
  ranked().slice(0,6).forEach(function(r,i){ var tag=r.p>0?(i===0?"🔥 "+L("SABSE ZYADA KHELA","YOUR TOP GAME"):"⭐ "+L("Aapke level: ","Your levels: ")+r.p):(TAG[r.k]==="HOT"?"🔥 HOT":"🆕 NEW");
    if(r.k==="TN") S_.push({href:"/tn/?from=games",img:"/brand/bn2_tn.webp?v=1",n:"TRUST NOTHING 😂",sub:L("Kuch bhi bharosa mat karo · Level "+(tn.lv||1),"Trust nothing · Level "+(tn.lv||1)),tag:tag,c:COL.TN});
    else S_.push({img:ban(r.g),n:A.t(r.g.n),sub:SUB[r.k]?L(SUB[r.k][0],SUB[r.k][1]):A.t(r.g.sub||""),tag:tag,c:COL[r.k],go:(function(g){ return function(){ openGame(g); }; })(r.g)}); });
  S_.forEach(function(o,i){ tr.appendChild(slideEl(o)); var d=el("i",i?"":"on"); dots.appendChild(d); });
  var cur=0, tm=0, user=false;
  function mark(){ var i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth)); if(i!==cur){ cur=i; [].forEach.call(dots.children,function(d,j){ d.classList.toggle("on",j===i); }); } }
  tr.addEventListener("scroll",function(){ mark(); },{passive:true});
  tr.addEventListener("touchstart",function(){ user=true; },{passive:true});
  function tick(){ if(!document.body.contains(tr)){ clearInterval(tm); return; } if(user||document.hidden) return; var n=(cur+1)%S_.length; tr.scrollTo({left:n*tr.clientWidth,behavior:RM_?"auto":"smooth"}); }
  if(S_.length>1&&!RM_) tm=setInterval(tick,4800);
  return w; }

function card(g,o){ o=o||{}; var c=btn("gxc"), k=g.k, s_=gst(g); c.style.setProperty("--c",COL[k]||"#7c5cff"); c.dataset.cat=CAT[k]||"puzzle";
  var th=el("span","gxct"); th.appendChild(img(o.ban?"/brand/"+o.ban+".webp?v=1":ban(g),"gxcb")); if(TAG[k]) th.appendChild(el("i","gxtag "+(TAG[k]==="HOT"?"hot":""),TAG[k]==="HOT"?"🔥 HOT":"NEW"));
  var ic=el("span","gxci"); ic.appendChild(img(o.ic?"/brand/"+o.ic+".webp?v=1":ico(g))); th.appendChild(ic); c.appendChild(th);
  var tx=el("span","gxcx"); tx.appendChild(el("b",null,o.n||A.t(g.n))); tx.appendChild(el("small",null,o.sub||(SUB[k]?L(SUB[k][0],SUB[k][1]):A.t(g.sub||""))));
  var meta=el("span","gxcm"); var lv=+s_.lv||0, w=+s_.wins||0; meta.appendChild(el("em",null,lv>1?("Lv "+lv):(w?("🏆 "+w):L("Naya","New")))); meta.appendChild(el("span","gxcp","▶"));
  tx.appendChild(meta); c.appendChild(tx);
  c.addEventListener("click",function(){ if(o.go) o.go(); else openGame(g); }); return c; }
/* v78: 🃏 do-teen games jo ek parivaar ke hain — hub par ek ke upar ek (deck) card. Upar wala card dabao = wahi khulega; neeche ke card jhaankte hain,
   apne aap badalte hain (3.6 sec), bindu dabao ya card ko daayein-baayein khiskao to badlo. Skin wale games me sahi duniya chun kar khulta hai. */
/* v78.1: Line Se Bachao + Pul Banao ab do alag game = do alag card (saath-saath). Deck sirf 3-duniya wale games par. */
var STK={
  bh:[{s:0,ban:"bn_ban",ic:"bn_icon",n:["Ninja","Ninja"]},{s:1,ban:"bs_ban",ic:"bs_icon",n:["Aasmaan","Sky"]},{s:2,ban:"bz_ban",ic:"bz_icon",n:["Zombie","Zombie"]}],
  km:[{s:0,ban:"km_ban",ic:"km_icon",n:["Pech","Bolts"]},{s:1,ban:"kr_ban",ic:"kr_icon",n:["Rassi","Rope"]},{s:2,ban:"kp_ban",ic:"kp_icon",n:["Pin","Pins"]}],
  kw:[{s:0,ban:"kc_ban",ic:"kc_icon",n:["Chef","Chef"]},{s:1,ban:"kx_ban",ic:"kx_icon",n:["Mechanic","Mechanic"]},{s:2,ban:"kh_ban",ic:"kh_icon",n:["Ghar","House"]}]};
var STKIN={};   /* v78.1: Pul Banao ka apna alag card bhi (sirf deck me chhupa tha to dikhta nahi tha) */
function setSkin(k,i){ var key="asb_"+k, o={}; try{ o=JSON.parse(localStorage.getItem(key)||"{}")||{}; }catch(e){} o.skin=i; try{ localStorage.setItem(key,JSON.stringify(o)); }catch(e){} }
function stackCard(g){ var all=games(), mem=STK[g.k].map(function(m){ if(m.k){ var gg=m.k===g.k?g:all.filter(function(x){ return x.k===m.k; })[0]; return gg?{g:gg,o:null,ban:ban(gg)}:null; }
      return {g:g,o:{ban:m.ban,ic:m.ic,n:A.t(g.n)+" · "+L(m.n[0],m.n[1]),go:function(){ setSkin(g.k,m.s); openGame(g); }},ban:"/brand/"+m.ban+".webp?v=1"}; }).filter(Boolean);
  if(mem.length<2) return card(g);
  var n=mem.length, w=el("div","gxstk"), cur=0, fr=null, dots=el("div","gxstd"), last=0, tm=null;
  w.style.setProperty("--c",COL[g.k]||"#7c5cff"); w.dataset.cat=CAT[g.k]||"puzzle";
  try{ var lg=lastGame(); mem.forEach(function(m,i){ if(lg&&lg.k===m.g.k&&!m.o) cur=i; }); }catch(e){}
  var backs=[el("div","gxsb b1"),el("div","gxsb b2")]; backs.forEach(function(b){ b.appendChild(img(mem[0].ban,"")); w.appendChild(b); });
  function paintBacks(){ backs.forEach(function(b,i){ var m=mem[(cur+i+1)%n]; b.hidden=i>=n-1; var im=b.querySelector("img"); if(im&&im.getAttribute("src")!==m.ban) im.src=m.ban; }); }
  function make(){ var m=mem[cur], f=card(m.g,m.o); f.classList.add("gxstf"); var t=f.querySelector(".gxct"); if(t) t.appendChild(el("i","gxdtag","🃏 "+n+" in 1"));   /* v79: alag naam — upar wale bade card ka 🔥 HOT tag naam ke upar na chadhe */ return f; }
  function paintDots(){ [].forEach.call(dots.children,function(d,i){ d.classList.toggle("on",i===cur); d.setAttribute("aria-pressed",i===cur?"true":"false"); }); }
  function go(i){ i=(i+n)%n; if(i===cur) return; var old=fr; cur=i; fr=make(); w.insertBefore(fr,dots);
    if(old){ if(RM_) old.remove(); else { old.classList.add("gxsOut"); fr.classList.add("gxsIn"); setTimeout(function(){ old.remove(); fr.classList.remove("gxsIn"); },380); } }
    paintBacks(); paintDots(); }
  mem.forEach(function(m,i){ var d=btn("gxstdb"); d.setAttribute("aria-label",(m.o?m.o.n:A.t(m.g.n))); d.addEventListener("click",function(ev){ ev.stopPropagation(); last=Date.now(); hap(); go(i); }); dots.appendChild(d); });
  fr=make(); w.appendChild(fr); w.appendChild(dots); paintBacks(); paintDots();
  /* khiskao (swipe) se badlo — khiskaane par game na khule */
  var sx=null, sy=0, swiped=false;
  w.addEventListener("pointerdown",function(e){ sx=e.clientX; sy=e.clientY; swiped=false; },true);
  w.addEventListener("pointerup",function(e){ if(sx==null) return; var dx=e.clientX-sx, dy=e.clientY-sy; sx=null; if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){ swiped=true; last=Date.now(); hap(); go(cur+(dx<0?1:-1)); } },true);
  w.addEventListener("click",function(e){ if(swiped){ swiped=false; e.stopPropagation(); e.preventDefault(); } },true);
  if(!RM_) tm=setInterval(function(){ if(!document.body.contains(w)){ clearInterval(tm); return; } if(document.hidden||Date.now()-last<9000||w.hidden) return; var r=w.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return; go(cur+1); },3600);
  return w; }
function tnCard(){ var c=btn("gxc gxc-tn"); c.style.setProperty("--c",COL.TN); c.dataset.cat="action"; var sv=tnSave();
  var th=el("span","gxct"); th.appendChild(img("/brand/bn2_tn.webp?v=1","gxcb")); th.appendChild(el("i","gxtag hot","😂 TROLL")); var ic=el("span","gxci"); ic.appendChild(img("/brand/ic2_tn.webp?v=1")); th.appendChild(ic); c.appendChild(th);
  var tx=el("span","gxcx"); tx.appendChild(el("b",null,"TRUST NOTHING")); tx.appendChild(el("small",null,L("Shehar, jaal, dushman aur dhokha","City, traps, enemies and tricks")));
  var meta=el("span","gxcm"); meta.appendChild(el("em",null,"Lv "+(sv.lv||1))); meta.appendChild(el("span","gxcp","▶")); tx.appendChild(meta); c.appendChild(tx);
  c.addEventListener("click",openTN); return c; }

function continueRow(){ var l=lastGame(); if(!l) return null; var o=null;
  if(l.k==="TN"){ var sv=tnSave(); o={img:"/brand/ic2_tn.webp?v=1",n:"TRUST NOTHING",m:"Level "+(sv.lv||1),c:COL.TN,go:openTN}; }
  else { var g=games().filter(function(x){ return x.k===l.k; })[0]; if(!g) return null; var s_=gst(g); o={img:ico(g),n:A.t(g.n),m:(+s_.lv>1?"Level "+s_.lv:"🏆 "+(+s_.wins||0)),c:COL[g.k],go:function(){ openGame(g); }}; }
  var r=btn("gxcont"); r.style.setProperty("--c",o.c); r.appendChild(img(o.img,"gxcoi")); var tx=el("span"); tx.appendChild(el("small",null,L("Wahin se shuru karo","Continue playing"))); tx.appendChild(el("b",null,o.n)); tx.appendChild(el("em",null,o.m)); r.appendChild(tx);
  r.appendChild(el("span","gxcop","▶")); r.addEventListener("click",o.go); return r; }

function dailyCard(){ var D=daily(); if(!D) return null; var fresh=checkDaily(D), s=streak(), c=el("div","gxday"+(D.done?" done":"")); c.style.setProperty("--c",COL[D.k]||"#ffd54d");
  var top=el("div","gxdayt"); top.appendChild(img(ico(D.g),"gxdayi")); c.style.backgroundImage="linear-gradient(90deg,rgba(14,10,40,.92),rgba(14,10,40,.55)),url(/brand/bn2_daily.webp?v=1)"; var tx=el("div"); tx.appendChild(el("small",null,"🎯 "+L("Aaj ka challenge","Today's challenge")));
  tx.appendChild(el("b",null,D.done?L("Ho gaya! Kal naya challenge 🎉","Done! New one tomorrow 🎉"):L(A.t(D.g.n)+" me "+D.need+" level jeeto","Win "+D.need+" levels in "+A.t(D.g.n)))); top.appendChild(tx);
  var fl=el("span","gxfl"); fl.appendChild(el("b",null,"🔥 "+(s.n||0))); fl.appendChild(el("small",null,L("din","days"))); top.appendChild(fl); c.appendChild(top);
  var bar=el("div","gxbar"), f=el("i"); f.style.width=Math.min(100,Math.round(Math.min(D.have,D.need)*100/D.need))+"%"; bar.appendChild(f); c.appendChild(bar);
  var row=el("div","gxdayr"); row.appendChild(el("small",null,Math.min(D.have,D.need)+" / "+D.need)); if(!D.done){ var go=btn("gxdayb","▶ "+L("Khelo","Play")); go.addEventListener("click",function(){ openGame(D.g); }); row.appendChild(go); }
  else row.appendChild(el("small",null,L("Lagataar roz jeeto — streak badhegi","Come back daily to grow your streak"))); c.appendChild(row);
  /* v29: 7 din ka tohfa calendar */
  var cal=el("div","gxcal"), sn=s.n||0, pos=D.done?((sn-1)%7+7)%7:(sn%7);
  if(!D.done&&s.last!==day(new Date(Date.now()-864e5))&&s.last!==day()) pos=0;
  TOHFA.forEach(function(v,i){ var x=el("span","gxcd"+(i<pos||(D.done&&i===pos)?" got":"")+(i===pos?" now":"")+(i===6?" big":""));
    x.appendChild(el("small",null,L("Din ","Day ")+(i+1))); x.appendChild(el("b",null,"🪙"+v)); cal.appendChild(x); });
  c.appendChild(cal);
  if(fresh) setTimeout(function(){ var p=FX.at(c); FX.win(p.x,p.y); snd("win"); try{ A.toast("🔥 "+L("Challenge poora! Streak: ","Challenge done! Streak: ")+streak().n+(D.got?" · +"+D.got+" 🪙":"")); }catch(e){} },350);
  return c; }

function home(){
  try{ chIn(); }catch(e){}
  var body=X.screen("oghubw gmhub gxhome"); body.textContent=""; body.setAttribute("data-noemo","1");
  var w=el("div","gxw"); body.appendChild(w);
  /* top bar */
  var hd=el("div","gxtop"), mb=btn("gxib gxmenu"); mb.setAttribute("aria-label","Menu");
  mb.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h11M4 17h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  mb.addEventListener("click",function(){ hap(); menu(); }); hd.appendChild(mb);
  var lg=el("div","gxlogo"); lg.appendChild(img("/brand/ic2_app.webp?v=1")); var lt=el("div"); lt.appendChild(el("b",null,"ASB Games")); lt.appendChild(el("small",null,L("Bina net ke bhi khelo","Play even offline"))); lg.appendChild(lt); hd.appendChild(lg);
  if(!window.__ASBAPP){ var wb=btn("gxib","🏅"); wb.setAttribute("aria-label","Words"); wb.addEventListener("click",function(){ hap(); X.words&&X.words(); }); hd.appendChild(wb); }   /* v35: Play app me Words nahi */
  var sb=btn("gxib",X.sfxOn&&X.sfxOn()?"🔊":"🔇"); sb.setAttribute("aria-label","Sound"); sb.addEventListener("click",function(){ var v=!X.sfxOn(); X.sfxSet(v); sb.textContent=v?"🔊":"🔇"; hap(); }); hd.appendChild(sb);
  w.appendChild(hd);
  var sc=el("div","rmscroll gxsc"); w.appendChild(sc);
  /* player strip */
  var P=plv(), ps=el("div","gxpl"), av=el("span","gxav",String(P.lv)); ps.appendChild(av);
  var pt=el("div","gxplt"); var nm=""; try{ nm=(tnSave().name||"").trim(); }catch(e){}
  pt.appendChild(el("b",null,(nm?L("Namaste, ","Hi, ")+nm:L("Namaste, Khiladi","Hi, Player"))+" 👋")); pt.appendChild(el("small",null,P.t+" · "+L("Level ","Level ")+P.lv+" · "+P.x+" "+L("jeet","wins")));
  var xb=el("div","gxbar sm"), xf=el("i"); xf.style.width=Math.max(4,Math.round(P.p*100))+"%"; xb.appendChild(xf); pt.appendChild(xb); ps.appendChild(pt); sc.appendChild(ps);
  var ac=accCard(); if(ac) sc.appendChild(ac);
  var rc=restoreCard(); if(rc) sc.appendChild(rc);
  sc.appendChild(bagStrip());
  sc.appendChild(hero());
  var cr=continueRow(); if(cr) sc.appendChild(cr);
  var dc=dailyCard(); if(dc) sc.appendChild(dc);
  try{ sc.appendChild(chCard()); }catch(e){}
  /* categories */
  var hh=el("div","gxhd"); hh.appendChild(el("b",null,"🎮 "+L("Saare games","All games"))); sc.appendChild(hh);
  var chips=el("div","gxchips"), grid=el("div","gxgrid");
  [["all",L("Sab","All")],["action",L("⚡ Action","⚡ Action")],["puzzle",L("🧩 Puzzle","🧩 Puzzle")],["brain",L("🧠 Dimaag","🧠 Brain")]].forEach(function(x,i){ var b=btn("gxchip"+(i?"":" on"),x[1]);
    b.addEventListener("click",function(){ hap(); [].forEach.call(chips.children,function(z){ z.classList.toggle("on",z===b); });
      [].forEach.call(grid.children,function(c){ var on=x[0]==="all"||c.dataset.cat===x[0]; c.hidden=!on; if(on&&!RM_){ c.classList.remove("gxin"); void c.offsetWidth; c.classList.add("gxin"); } }); });
    chips.appendChild(b); });
  sc.appendChild(chips);
  ranked().forEach(function(r){ if(STKIN[r.k]) return; grid.appendChild(r.k==="TN"?tnCard():STK[r.k]?stackCard(r.g):card(r.g)); });
  [].forEach.call(grid.children,function(c,i){ c.style.setProperty("--d",(i*45)+"ms"); c.classList.add("gxin"); });
  sc.appendChild(grid);
  sc.appendChild(el("p","rmfoot gxfoot",L("📱 Games aapke phone me save hote hain — app hatane ya data clear karne par level mit jayenge.","📱 Progress is saved on this phone — uninstalling or clearing data resets it.")));
  try{ X.after&&X.after(); }catch(e){}
  return body;
}
A.gxHome=home;
/* v17: 🎒 madad ka thaila + 💾 save — home par */
function bagStrip(){ var C=A.coin, w=el("div","gxbag"); if(!C) return w;
  /* v31: 🪙 har game ke apne sikke — yahan sab games ke sikke, dabao to dukaan */
  var b=btn("gxbagb"); var r=el("span","gxbagi");
  if(C.of&&C.games){ games().filter(function(g){ return C.games[g.k]; }).sort(function(a,b2){ return C.of(b2.k)-C.of(a.k); }).slice(0,4).forEach(function(g){ var c=el("span","gxbagc"); c.appendChild(img(ico(g),"gxbagg")); c.appendChild(el("b",null,String(C.of(g.k)))); r.appendChild(c); }); }
  r.appendChild(C.el("sm"));
  b.appendChild(el("small",null,"🪙 "+L("Har game ke apne sikke · dukaan","Each game's coins · shop"))); b.appendChild(r);
  b.addEventListener("click",function(){ hap(); if(A.shopPick) A.shopPick(); });
  w.appendChild(b);
  var s=btn("gxsave"); s.appendChild(el("span",null,"💾")); s.appendChild(el("small",null,L("Save","Save"))); s.addEventListener("click",function(){ hap(); A.backup&&A.backup.sheet(); }); w.appendChild(s);
  return w; }
function restoreCard(){ var B_=A.backup; if(!B_||B_.has()) return null; try{ if(localStorage.getItem("asb_bk_restored")||localStorage.getItem("asb_gx_norest")) return null; }catch(e){}
  var c=el("div","gxrest"); c.appendChild(el("i",null,"📂")); var tx=el("div"); tx.appendChild(el("b",null,L("Pehle khela tha?","Played before?"))); tx.appendChild(el("small",null,L("Save file ya code se purana progress wapas lao","Bring back old progress from a save file or code"))); c.appendChild(tx);
  var y=btn("gxrestb",L("Wapas lao","Restore")); y.addEventListener("click",function(){ hap(); B_.sheet(); }); c.appendChild(y);
  var x=btn("gxrestx","✕"); x.addEventListener("click",function(){ try{ localStorage.setItem("asb_gx_norest","1"); }catch(e){} c.remove(); }); c.appendChild(x);
  return c; }

/* =============================== 3) Menu =============================== */
var RST=[["TRUST NOTHING 😂",["tn3","tn_pend"]],["Rang Bharo 🧪",["asb_wb"]],["Dukaan Jodo 🛒",["asb_sh"]],["Jam Chhudao 🚗",["asb_jm"]],["Rang Milao 🎨",["asb_rm","asb_rm_wx","asb_rm_last"]],
  ["Rang Shapes 🔷",["asb_hx"]],["Ek Line ✏️",["asb_ln"]],["Teer Nikalo 🏹",["asb_tn"]],["Dabba Jodo 🧱",["asb_dj"]],["Bhool Bhulaiya 🏃",["asb_bb"]],["Bhool Maze 🌀",["asb_mz"]]];
function vibOn(){ try{ return localStorage.getItem("asb_vib")!=="0"; }catch(e){ return true; } }
function confirmSheet(title,msg,yes,fn){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,title)); sh.appendChild(el("p","mut small",msg));
  var r=el("div","row2 mt"); r.appendChild(A.B(L("Nahi","No"),"sm",function(){ close(); })); var y=A.B(yes,"sm",function(){ close(); fn(); }); y.style.cssText+="background:#dc2626;color:#fff"; r.appendChild(y); sh.appendChild(r); }); }
function resetSheet(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"♻️ "+L("Game reset karo","Reset a game")));
  sh.appendChild(el("p","mut small",L("Sirf is phone ka level / jeet mit jayega.","Only this phone's levels and wins will be cleared.")));
  RST.forEach(function(g){ var r=el("div","gxrr"); r.appendChild(el("b",null,g[0])); r.appendChild(A.B(L("Reset","Reset"),"sm",function(){ close();
      confirmSheet(L("Pakka reset?","Reset for sure?"),g[0]+" — "+L("saare level shuru se. Ye wapas nahi aayega.","all levels start over. This can't be undone."),L("Haan, reset","Yes, reset"),function(){
        g[1].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} }); try{ A.toast("♻️ "+g[0]+" "+L("reset ho gaya","was reset")); }catch(e){} try{ X.hub(); }catch(e){} }); })); sh.appendChild(r); });
}); }

/* v19: ⚔️ Dost ko challenge — "tu ye karke dikha". Dost ko link bhejo: "Teer Nikalo me 5 level jeet ke dikha".
   Dost link kholta hai → challenge uske phone me shuru (us waqt se jeet ginti). Mushkil nahi, par mehnat chahiye. */
var CHN=[3,5,10];
function chGames(){ var a=[{k:"TN",n:"TRUST NOTHING",ic:"/brand/tn_icon.webp?v=1"}]; games().forEach(function(g){ a.push({k:g.k,n:A.t(g.n),ic:ico(g),g:g}); }); return a; }
function chFind(k){ var r=null; chGames().forEach(function(x){ if(x.k===k) r=x; }); return r; }
function chNow(k){ if(k==="TN"){ return Math.max(0,(+tnSave().lv||1)-1); } var x=chFind(k); return x&&x.g?(+gst(x.g).wins||0):0; }
function chMyLv(k){ if(k==="TN") return +tnSave().lv||1; var x=chFind(k); if(!x||!x.g) return 0; var s_=gst(x.g); return +s_.lv||+s_.wins||0; }
function chName(){ var n=""; try{ var a=X.acc&&X.acc(); n=(a&&a.name)||""; }catch(e){} if(!n){ try{ n=(tnSave().name||"").trim(); }catch(e){} } return n.slice(0,24); }
function b64e(o){ try{ return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }catch(e){ return ""; } }
function b64d(s){ try{ s=String(s).replace(/-/g,"+").replace(/_/g,"/"); while(s.length%4) s+="="; return JSON.parse(decodeURIComponent(escape(atob(s)))); }catch(e){ return null; } }
function chIn(){ try{ var m=/[?&]ch=([A-Za-z0-9_-]{8,600})/.exec(location.search), raw=null; try{ raw=localStorage.getItem("gx_chraw"); localStorage.removeItem("gx_chraw"); }catch(e){} if(!m&&raw&&/^[A-Za-z0-9_-]{8,600}$/.test(raw)) m=[0,raw]; if(m){ var o=b64d(m[1]); if(location.search.indexOf("ch=")>=0){ try{ history.replaceState(null,"",location.pathname); }catch(e){} } if(o&&o.g&&chFind(o.g)&&CHN.indexOf(+o.n)>=0) lsSet("gx_chin",{g:o.g,n:+o.n,nm:String(o.nm||"").slice(0,24),lv:+o.lv||0,at:Date.now()}); } }catch(e){} }
function chShare(tx){ if(navigator.share) navigator.share({text:tx}).catch(function(){}); else { try{ navigator.clipboard.writeText(tx); A.toast("📋 "+L("Copy ho gaya — dost ko bhej do","Copied — send it to your friend")); }catch(e){} } }
function chSend(){ A.sheet(function(sh,close){ sh.appendChild(el("h3",null,"⚔️ "+L("Dost ko challenge do","Challenge a friend")));
  sh.appendChild(el("p","mut small",L("Game chuno aur kitne level. Dost ko link jayega: \"tu ye karke dikha!\"","Pick a game and how many levels. Your friend gets a link: \"beat this!\"")));
  var pick={g:null,n:5}, gl=el("div","gxchg"), nl=el("div","gxchn"), go;
  chGames().forEach(function(x){ var b=btn("gxchgi"); b.appendChild(img(x.ic)); b.appendChild(el("small",null,x.n)); b.addEventListener("click",function(){ hap(); pick.g=x.k; [].forEach.call(gl.children,function(c){ c.classList.toggle("on",c===b); }); go.disabled=false; }); gl.appendChild(b); });
  sh.appendChild(gl);
  CHN.forEach(function(n){ var b=btn("gxchip"+(n===5?" on":""),n+" "+L("level","levels")); b.addEventListener("click",function(){ hap(); pick.n=n; [].forEach.call(nl.children,function(c){ c.classList.toggle("on",c===b); }); }); nl.appendChild(b); });
  sh.appendChild(nl);
  go=A.B("📤 "+L("Challenge bhejo","Send challenge"),"",function(){ if(!pick.g) return; var x=chFind(pick.g), nm=chName(), lv=chMyLv(pick.g);
    var u=location.origin+"/games?ch="+b64e({g:pick.g,n:pick.n,nm:nm,lv:lv});
    var tx="⚔️ "+(nm?nm+" ":"")+L("ka challenge: ","challenges you: ")+x.n+L(" me "+pick.n+" level jeet ke dikha! 😎"," — win "+pick.n+" levels! 😎")+(lv>1?L(" (Mera level: "," (My level: ")+lv+")":"")+"\n🎮 ASB Games: "+u;
    close(); chShare(tx); }); go.disabled=true; go.style.cssText+="width:100%;margin-top:12px"; sh.appendChild(go);
}); }
function chCard(){ var c=ls("gx_chin",null), w=el("div","gxch");
  var top=el("div","gxcht"); top.appendChild(img("/brand/ui5_challenge.webp?v=1","gxchi")); var tx=el("div"); w.appendChild(top);
  if(c&&chFind(c.g)){ var x=chFind(c.g); if(c.base==null){ c.base=chNow(c.g); lsSet("gx_chin",c); } var got=Math.max(0,chNow(c.g)-c.base), done=got>=c.n;
    tx.appendChild(el("small",null,"⚔️ "+(c.nm?c.nm+L(" ka challenge"," challenged you"):L("Dost ka challenge","Friend's challenge"))));
    tx.appendChild(el("b",null,done?L("Kar dikhaya! 🏆","You did it! 🏆"):(x.n+L(" me "+c.n+" level jeeto"," — win "+c.n+" levels")))); top.appendChild(tx);
    top.appendChild(el("span","gxchc",Math.min(got,c.n)+"/"+c.n));
    var bar=el("div","gxbar sm"), f=el("i"); f.style.width=Math.max(4,Math.round(Math.min(1,got/c.n)*100))+"%"; bar.appendChild(f); w.appendChild(bar);
    var r=el("div","gxchr");
    if(done){ if(!c.fx){ c.fx=1; lsSet("gx_chin",c); setTimeout(function(){ try{ FX.win(); }catch(e){} },300); }
      r.appendChild(A.B("📤 "+L("Dost ko batao","Tell your friend"),"sm",function(){ chShare("🏆 "+L("Maine kar dikhaya! ","I did it! ")+x.n+L(" me "+c.n+" level jeet liye 😎"," — "+c.n+" levels won 😎")+"\n🎮 ASB Games: "+location.origin+"/games"); }));
      r.appendChild(A.B(L("Naya challenge","New challenge"),"sm",function(){ try{ localStorage.removeItem("gx_chin"); }catch(e){} chSend(); })); }
    else { r.appendChild(A.B("▶ "+L("Khelo","Play"),"sm",function(){ if(c.g==="TN") openTN(); else openGame(x.g); }));
      r.appendChild(A.B("✕","sm",function(){ confirmSheet(L("Challenge chhod doge?","Give up the challenge?"),L("Ye challenge hat jayega.","This challenge will be removed."),L("Haan, hatao","Yes, remove"),function(){ try{ localStorage.removeItem("gx_chin"); }catch(e){} try{ X.hub(); }catch(e){} }); })); }
    w.appendChild(r); return w; }
  tx.appendChild(el("small",null,"⚔️ "+L("Dost ko challenge","Challenge a friend"))); tx.appendChild(el("b",null,L("\"Tu ye karke dikha!\" — link bhejo","\"Beat this!\" — send a link"))); top.appendChild(tx);
  var sb=A.B("📤 "+L("Bhejo","Send"),"sm",function(){ hap(); chSend(); }); top.appendChild(sb); return w; }
/* v19: 🔐 login (Google / Telegram) + 🏅 Game Badge + 🏆 Weekly Contest */
function accCard(){ if(!X.acc) return null; var a=X.acc(), w=el("div","gxacc");
  if(a.logged){ var bd=X.badge&&X.badge(); if(bd) w.appendChild(bd); }
  else { var t1=el("div","gxacct"); t1.appendChild(img("/brand/ui5_crown.webp?v=1","gxacci")); var tx=el("div"); tx.appendChild(el("b",null,L("Login karo, inaam jeeto","Log in and win rewards")));
    tx.appendChild(el("small",null,L("Har 200 level par +500 points, Game Badge aur Weekly Contest. Bina login bhi khel sakte ho.","+500 points every 200 levels, Game Badge and the Weekly Contest. You can play without login too."))); t1.appendChild(tx); w.appendChild(t1);
    var lb=btn("gxaccb",L("🔐 Google / Telegram se login","🔐 Log in with Google / Telegram")); lb.addEventListener("click",function(){ hap(); X.login&&X.login(); }); w.appendChild(lb); }
  var cb=btn("gxaccc"); cb.appendChild(img("/brand/ui5_medal.webp?v=1","gxacci2")); cb.appendChild(el("span",null,L("🏆 Weekly Contest — Top 20","🏆 Weekly Contest — Top 20"))); cb.appendChild(el("span","gxma","›"));
  cb.addEventListener("click",function(){ hap(); X.contest&&X.contest(); }); w.appendChild(cb);
  return w; }
function menu(){ var o=document.querySelector(".gxm"); if(o) o.remove();
  var bg=el("div","gxm"), p=el("aside","gxmp"); p.setAttribute("data-noemo","1"); bg.appendChild(p); document.body.appendChild(bg);
  function close(){ bg.classList.remove("on"); setTimeout(function(){ if(bg.parentNode) bg.remove(); },240); }
  bg.addEventListener("click",function(e){ if(e.target===bg) close(); });
  function item(ic,txt,fn){ var b=btn("gxmi"); b.appendChild(el("span",null,ic)); b.appendChild(el("span",null,txt)); b.appendChild(el("span","gxma","›")); b.addEventListener("click",function(){ hap(); fn(); }); return b; }
  function link(ic,txt,href){ var a=document.createElement("a"); a.className="gxmi"; a.href=href; a.appendChild(el("span",null,ic)); a.appendChild(el("span",null,txt)); a.appendChild(el("span","gxma","›")); return a; }
  function tog(ic,txt,on,fn){ var b=btn("gxmi"); b.appendChild(el("span",null,ic)); b.appendChild(el("span",null,txt)); var s=el("span","gxmt"+(on?" on":"")); b.appendChild(s);
    b.addEventListener("click",function(){ on=!on; s.classList.toggle("on",on); fn(on); hap(); }); return b; }
  var P=plv(), hd=el("div","gxmh"); hd.appendChild(el("span","gxav",String(P.lv))); var ht=el("div"); ht.appendChild(el("b",null,P.t)); ht.appendChild(el("small",null,"🔥 "+(streak().n||0)+" "+L("din ki streak","day streak")+" · "+P.x+" "+L("jeet","wins"))); hd.appendChild(ht); p.appendChild(hd);
  if(X.acc){ var ac=X.acc(); p.appendChild(el("p","gxms",L("Account","Account")));
    if(ac.logged){ p.appendChild(el("p","gxmacc","✅ "+(ac.name||L("ASB account","ASB account"))+(ac.uid?" · ID "+ac.uid:""))); p.appendChild(item("🚪",L("Logout","Log out"),function(){ close(); X.logout&&X.logout(); })); }
    else p.appendChild(item("🔐",L("Login karo (Google / Telegram)","Log in (Google / Telegram)"),function(){ close(); X.login&&X.login(); }));
    p.appendChild(item("🏆",L("Weekly Contest — Top 20","Weekly Contest — Top 20"),function(){ close(); X.contest&&X.contest(); })); }
  p.appendChild(el("p","gxms",L("Settings","Settings")));
  p.appendChild(tog("🌐",L("English me dikhao","Show in English"),en(),function(v){ X.setLang&&X.setLang(v?"en":"hi"); close(); setTimeout(function(){ try{ X.hub(); }catch(e){} },250); }));
  p.appendChild(tog("🔊",L("Awaaz","Sound"),X.sfxOn&&X.sfxOn(),function(v){ X.sfxSet(v); var sb=document.querySelectorAll(".gxtop .gxib")[2]; if(sb) sb.textContent=v?"🔊":"🔇"; }));
  p.appendChild(tog("📳",L("Vibration","Vibration"),vibOn(),function(v){ try{ localStorage.setItem("asb_vib",v?"1":"0"); }catch(e){} }));
  p.appendChild(tog("☀️",L("Light theme","Light theme"),X.theme&&X.theme()==="light",function(v){ X.setTheme&&X.setTheme(v?"light":"dark"); }));
  p.appendChild(tog("🎬",L("TRUST NOTHING fail clip","TRUST NOTHING fail clip"),(function(){ var s=tnSave(); return s.rec==null?true:!!s.rec; })(),function(v){ var s=tnSave(); s.rec=v?1:0; lsSet("tn3",s); }));
  p.appendChild(el("p","gxms",L("Games","Games")));
  if(!window.__ASBAPP) p.appendChild(item("🏅",L("Mere words","My words"),function(){ close(); X.words&&X.words(); }));
  p.appendChild(item("💾",L("Save my game progress","Save my game progress"),function(){ close(); A.backup&&A.backup.sheet(); }));
  p.appendChild(item("🎒",L("Madad ka thaila","Your helps"),function(){ close(); var b=document.querySelector(".gxbagb"); if(b) b.click(); }));
  p.appendChild(item("♻️",L("Game reset karo","Reset a game"),function(){ close(); resetSheet(); }));
  p.appendChild(el("p","gxms",L("Madad","Help")));
  p.appendChild(link("🛟",L("Help & Support","Help & Support"),"/games/support"));
  p.appendChild(link("🔒",L("Privacy Policy","Privacy Policy"),"/games/privacy"));
  p.appendChild(link("📜",L("Terms","Terms"),"/terms"));
  p.appendChild(item("📤",L("Dost ko app bhejo","Share with a friend"),function(){ var u=location.origin+"/games", tx="🎮 ASB Games — TRUST NOTHING + "+games().length+" "+L("mazedaar games, bina net ke bhi!","fun games, even offline!")+" "+u;
    if(navigator.share) navigator.share({text:tx}).catch(function(){}); else { try{ navigator.clipboard.writeText(tx); A.toast("📋 "+L("Link copy ho gaya","Link copied")); }catch(e){} } }));
  p.appendChild(el("p","gxmv","ASB Games · v19 · Made in India 🇮🇳"));
  requestAnimationFrame(function(){ bg.classList.add("on"); });
}

/* =============================== 4) Juice for every game =============================== */
document.addEventListener("pointerdown",function(e){ var w=e.target&&e.target.closest&&e.target.closest(".rmw:not(.gxhome)"); if(!w) return;
  if(e.target.tagName==="CANVAS") FX.ring(e.clientX,e.clientY,{r:26,w:4,life:300,color:"rgba(255,255,255,.75)"}); },{passive:true,capture:true});
(function(){ var o=A.over; if(!o) return; A.over=function(wrap,title){ var r=o.apply(this,arguments);
  try{ var bad=/^(💔|⏰|😢|⌛|😵|💥|❌|🙁|😞)/.test(String(title||"")); if(r){ r.classList.add("gxpop"); if(!bad){ setTimeout(function(){ FX.win(); },120); } else { FX.flash("#ff2a4a",.18); } } }catch(e){}
  return r; }; })();

/* =============================== CSS =============================== */
var st=document.createElement("style"); st.textContent=
".gxfx{position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000}"+
".gxhome .rmbody{padding:0!important}.gxw{display:flex;flex-direction:column;flex:1;min-height:0;background:radial-gradient(120% 60% at 50% -10%,#3b1d8f 0,#160b3d 45%,#0b0620 100%);color:#fff}"+
".gxtop{display:flex;align-items:center;gap:8px;padding:calc(var(--top,0px) + 10px) 12px 8px}.gxlogo{flex:1;min-width:0;display:flex;align-items:center;gap:9px}.gxlogo img{width:36px;height:36px;border-radius:11px;box-shadow:0 4px 14px rgba(0,0,0,.4)}"+
".gxlogo b{display:block;font-size:1.12rem;font-weight:900;letter-spacing:-.01em;background:linear-gradient(180deg,#fff,#ffd54d);-webkit-background-clip:text;background-clip:text;color:transparent}.gxlogo small{display:block;font-size:.68rem;opacity:.7}"+
".gxib{flex:none;width:40px;height:40px;border-radius:13px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:#fff;font-size:1.05rem;display:grid;place-items:center;transition:transform .12s}.gxib:active{transform:scale(.9)}"+
".gxsc{flex:1;overflow-y:auto;padding:4px 12px calc(env(safe-area-inset-bottom,0px) + 28px);-webkit-overflow-scrolling:touch}"+
".gxch{margin:0 0 12px;padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,rgba(255,77,109,.16),rgba(124,92,255,.16));border:1px solid rgba(255,120,140,.3)}.gxcht{display:flex;align-items:center;gap:10px}.gxcht>div{flex:1;min-width:0}"+
".gxcht small{display:block;font-size:.72rem;opacity:.8}.gxcht b{display:block;font-size:.92rem}.gxchi{width:46px;height:46px;object-fit:contain;flex:none}.gxchc{font-weight:900;font-size:1rem;color:#ffd54d}.gxch .gxbar{margin-top:8px}"+
".gxchr{display:flex;gap:8px;margin-top:8px}.gxchr .btn:first-child{flex:1}.gxchg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0}"+
".gxchgi{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit}.gxchgi img{width:38px;height:38px;object-fit:contain;border-radius:10px}"+
".gxchgi small{font-size:.62rem;font-weight:700;line-height:1.15;text-align:center}.gxchgi.on{border-color:#ffd54d;background:rgba(255,213,77,.15)}.gxchn{display:flex;gap:6px;flex-wrap:wrap}"+
".gxacc{display:flex;flex-direction:column;gap:8px;margin:0 0 12px}.gxacct{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,rgba(255,200,61,.16),rgba(124,92,255,.14));border:1px solid rgba(255,200,61,.3)}"+
".gxacct b{display:block;font-size:.92rem}.gxacct small{display:block;font-size:.72rem;opacity:.8;line-height:1.3}.gxacci{width:44px;height:44px;object-fit:contain;flex:none}"+
".gxaccb{width:100%;padding:11px;border-radius:14px;border:0;font-weight:900;color:#2a1600;background:linear-gradient(180deg,#ffe27a,#ffb300);box-shadow:0 4px 14px rgba(255,179,0,.35)}"+
".gxaccc{display:flex;align-items:center;gap:10px;width:100%;padding:8px 12px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;font-weight:800;text-align:left}.gxaccc span:nth-child(2){flex:1}.gxacci2{width:30px;height:30px;object-fit:contain}"+
".gxmacc{margin:2px 14px 6px;font-size:.78rem;opacity:.8}"+
".gxpl{display:flex;align-items:center;gap:11px;padding:10px 12px;margin:2px 0 12px;border-radius:18px;background:linear-gradient(135deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.1)}"+
".gxav{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:1.05rem;color:#2a1600;background:conic-gradient(#ffd54d,#ff9f43,#ffd54d);box-shadow:0 0 0 3px rgba(255,213,77,.25),0 6px 16px rgba(255,159,67,.35)}"+
".gxplt{flex:1;min-width:0}.gxplt b{display:block;font-size:.95rem}.gxplt small{display:block;font-size:.72rem;opacity:.75;margin:1px 0 6px}"+
".gxbar{height:9px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}.gxbar.sm{height:6px}.gxbar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ffd54d,#ff7a59);box-shadow:0 0 10px rgba(255,213,77,.6);transition:width .6s cubic-bezier(.2,.9,.3,1.2)}"+
".gxhero{position:relative;margin:0 -12px 12px}.gxtrack{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:0 12px;gap:10px;scroll-padding:0 12px}.gxtrack::-webkit-scrollbar{display:none}"+
".gxs{position:relative;flex:0 0 100%;scroll-snap-align:center;aspect-ratio:16/9;max-height:230px;border-radius:22px;overflow:hidden;border:0;padding:0;display:block;color:#fff;text-decoration:none;background:#140b38;box-shadow:0 12px 30px rgba(0,0,0,.45);box-shadow:0 12px 30px rgba(0,0,0,.45),0 0 0 1px color-mix(in srgb,var(--c) 45%,transparent)}"+
".gxsi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.02)}.gxs::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,4,24,.95) 0,rgba(8,4,24,.45) 45%,rgba(8,4,24,0) 70%)}"+
".gxst{position:absolute;left:14px;right:14px;bottom:12px;z-index:1;display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left}.gxst b{font-size:1.35rem;font-weight:900;line-height:1.1;text-shadow:0 2px 10px rgba(0,0,0,.6)}.gxst small{font-size:.75rem;opacity:.85}"+
".gxstag{font-style:normal;font-size:.62rem;font-weight:900;letter-spacing:.06em;padding:3px 8px;border-radius:99px;background:var(--c);color:#fff;margin-bottom:4px;box-shadow:0 4px 12px color-mix(in srgb,var(--c) 60%,transparent)}"+
".gxsplay{position:absolute;right:0;bottom:2px;padding:9px 16px;border-radius:99px;font-weight:900;font-size:.85rem;color:#2a1600;background:linear-gradient(180deg,#ffe27a,#ffb300);box-shadow:0 6px 18px rgba(255,179,0,.45);animation:gxpulse 1.8s ease-in-out infinite}"+
"@keyframes gxpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}"+
".gxdots{display:flex;justify-content:center;gap:6px;margin-top:8px}.gxdots i{width:6px;height:6px;border-radius:99px;background:rgba(255,255,255,.25);transition:all .3s}.gxdots i.on{width:20px;background:#ffd54d}"+
".gxcont{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 12px;padding:10px;border-radius:18px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.07);border:1px solid color-mix(in srgb,var(--c) 50%,transparent);background:linear-gradient(110deg,color-mix(in srgb,var(--c) 28%,transparent),rgba(255,255,255,.04));color:#fff;text-align:left}"+
".gxcoi{width:54px;height:54px;border-radius:14px;object-fit:cover;flex:none}.gxcont>span:nth-child(2){flex:1;min-width:0}.gxcont small{display:block;font-size:.68rem;opacity:.75;text-transform:uppercase;letter-spacing:.06em}.gxcont b{display:block;font-size:1rem}.gxcont em{font-style:normal;font-size:.74rem;color:#ffd54d}"+
".gxcop,.gxcp{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:900;color:#2a1600;background:linear-gradient(180deg,#ffe27a,#ffb300);box-shadow:0 4px 12px rgba(255,179,0,.4)}"+
".gxcal{display:flex;gap:4px;margin-top:10px}.gxcd{flex:1;min-width:0;text-align:center;padding:5px 2px;border-radius:10px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.1)}.gxcd small{display:block;font-size:.56rem;opacity:.75}.gxcd b{display:block;font-size:.72rem;white-space:nowrap}.gxcd.got{background:rgba(34,197,94,.25);border-color:rgba(34,197,94,.5)}.gxcd.now{border-color:#ffd54d;box-shadow:0 0 0 2px rgba(255,213,77,.35)}.gxcd.big{flex:1.3;background:rgba(255,213,77,.18)}"+
".gxday{margin:0 0 14px;padding:12px;border-radius:18px;background:linear-gradient(135deg,rgba(255,213,77,.16),rgba(124,92,255,.12));border:1px solid rgba(255,213,77,.3)}.gxday.done{border-color:rgba(74,222,128,.5);background:linear-gradient(135deg,rgba(74,222,128,.18),rgba(124,92,255,.1))}"+
".gxdayt{display:flex;align-items:center;gap:10px;margin-bottom:9px}.gxdayi{width:42px;height:42px;border-radius:12px;object-fit:cover;flex:none}.gxdayt>div{flex:1;min-width:0}.gxdayt small{display:block;font-size:.7rem;opacity:.8}.gxdayt b{display:block;font-size:.92rem}"+
".gxfl{flex:none;text-align:center;padding:5px 9px;border-radius:12px;background:rgba(255,120,40,.18);border:1px solid rgba(255,140,60,.35)}.gxfl b{display:block;font-size:1rem}.gxfl small{font-size:.6rem;opacity:.8}"+
".gxdayr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}.gxdayr small{font-size:.74rem;opacity:.85}.gxdayb{border:0;border-radius:99px;padding:7px 16px;font-weight:900;font-size:.8rem;color:#2a1600;background:linear-gradient(180deg,#ffe27a,#ffb300)}"+
".gxhd{display:flex;align-items:center;justify-content:space-between;margin:4px 2px 8px}.gxhd b{font-size:1.02rem}"+
".gxchips{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;margin:0 -12px 12px;padding:0 12px}.gxchips::-webkit-scrollbar{display:none}"+
".gxchip{flex:none;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;border-radius:99px;padding:7px 14px;font-weight:800;font-size:.78rem;transition:all .2s}.gxchip.on{background:linear-gradient(180deg,#ffe27a,#ffb300);color:#2a1600;border-color:transparent;box-shadow:0 4px 14px rgba(255,179,0,.35)}"+
".gxgrid{display:grid;grid-template-columns:1fr 1fr;gap:11px}"+
".gxc{position:relative;display:flex;flex-direction:column;padding:0;border-radius:18px;overflow:hidden;text-align:left;color:#fff;border:1px solid rgba(255,255,255,.14);background:#1a1045;box-shadow:0 8px 20px rgba(0,0,0,.35);border:1px solid color-mix(in srgb,var(--c) 45%,rgba(255,255,255,.1));background:linear-gradient(180deg,color-mix(in srgb,var(--c) 22%,#1a1045),#120a30);box-shadow:0 8px 20px rgba(0,0,0,.35),0 0 18px color-mix(in srgb,var(--c) 18%,transparent);transition:transform .14s}"+
".gxc:active{transform:scale(.96)}.gxc[hidden]{display:none}.gxc.gxin{animation:gxin .45s cubic-bezier(.2,.9,.3,1.25) both;animation-delay:var(--d,0ms)}@keyframes gxin{from{opacity:0;transform:translateY(14px) scale(.94)}to{opacity:1;transform:none}}"+
".gxstk{position:relative;display:grid;padding-top:16px;isolation:isolate}.gxstk>.gxc,.gxstk>.gxsb{grid-area:1/1}.gxstk>.gxc{z-index:3}"+
".gxsb{position:relative;border-radius:18px;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 30%,#1a1045),#120a30);border:1px solid color-mix(in srgb,var(--c) 50%,rgba(255,255,255,.12));box-shadow:0 6px 14px rgba(0,0,0,.35);transform-origin:50% 100%;transition:transform .35s,opacity .35s}"+
".gxsb img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;filter:saturate(.9) brightness(.7)}.gxsb.b1{z-index:2;transform:translateY(-8px) scale(.95) rotate(-2.2deg)}.gxsb.b2{z-index:1;transform:translateY(-16px) scale(.9) rotate(2.6deg);opacity:.8}"+
".gxdtag{position:absolute;left:7px;top:7px;z-index:1;font-style:normal;font-size:.56rem;font-weight:900;padding:3px 7px;border-radius:99px;background:rgba(10,6,40,.72);color:#fff;border:1px solid color-mix(in srgb,var(--c) 60%,#fff)}"+
".gxstd{position:absolute;z-index:4;top:0;right:10px;display:flex;gap:2px}.gxstdb{width:22px;height:14px;padding:0;border:0;background:none;display:flex;align-items:center;justify-content:center}.gxstdb::after{content:'';width:7px;height:7px;border-radius:99px;background:rgba(255,255,255,.45);transition:width .25s,background .25s}.gxstdb.on::after{width:16px;background:var(--c)}"+
".gxsOut{z-index:4!important;animation:gxsOut .38s ease-in forwards}.gxsIn{animation:gxsIn .38s cubic-bezier(.2,.9,.3,1.2) both}"+
"@keyframes gxsOut{to{opacity:0;transform:translate(-18%,-10px) rotate(-7deg) scale(.92)}}@keyframes gxsIn{from{opacity:.4;transform:translateY(-8px) scale(.95) rotate(-2.2deg)}to{opacity:1;transform:none}}"+
".rmw.lt .gxsb{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 18%,#fff),#fff)}.rmw.lt .gxstdb::after{background:rgba(60,30,120,.25)}"+
".gxc-tn{grid-column:1/-1}.gxc-tn .gxct{aspect-ratio:21/9}"+
".gxct{position:relative;display:block;aspect-ratio:16/10;overflow:hidden}.gxcb{width:100%;height:100%;object-fit:cover;display:block}.gxct::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(18,10,48,.85),rgba(18,10,48,0) 55%)}"+
".gxci{position:absolute;left:8px;bottom:-2px;z-index:1;width:40px;height:40px;border-radius:12px;overflow:hidden;border:2px solid var(--c);background:#160d3c;box-shadow:0 4px 12px rgba(0,0,0,.45)}.gxci img{width:100%;height:100%;object-fit:cover;display:block}"+
".gxtag{position:absolute;top:7px;right:7px;z-index:1;font-style:normal;font-size:.58rem;font-weight:900;letter-spacing:.05em;padding:3px 7px;border-radius:99px;background:#22c55e;color:#fff}.gxtag.hot{background:linear-gradient(90deg,#ff3d6e,#ff8a3d)}"+
".gxcx{display:flex;flex-direction:column;gap:2px;padding:9px 10px 10px}.gxcx b{font-size:.9rem;font-weight:900;line-height:1.15}.gxcx small{font-size:.66rem;opacity:.72;line-height:1.25;min-height:2.5em}"+
".gxcm{display:flex;align-items:center;justify-content:space-between;margin-top:5px}.gxcm em{font-style:normal;font-size:.7rem;font-weight:800;color:#ffd54d;background:rgba(255,213,77,.12);padding:3px 8px;border-radius:99px}.gxcm .gxcp{width:30px;height:30px;font-size:.75rem}"+
".gxfoot{margin-top:18px;text-align:center;opacity:.6}"+
".gxm{position:fixed;inset:0;z-index:9000;background:rgba(4,2,14,0);transition:background .24s}.gxm.on{background:rgba(4,2,14,.6)}"+
".gxmp{position:absolute;left:0;top:0;bottom:0;width:min(84vw,330px);overflow-y:auto;padding:calc(var(--top,0px) + 16px) 12px 24px;background:linear-gradient(180deg,#24135f,#120a30);color:#fff;transform:translateX(-102%);transition:transform .24s cubic-bezier(.2,.9,.3,1);box-shadow:8px 0 30px rgba(0,0,0,.5)}.gxm.on .gxmp{transform:none}"+
".gxmh{display:flex;align-items:center;gap:11px;padding:10px;border-radius:16px;background:rgba(255,255,255,.06);margin-bottom:6px}.gxmh b{display:block}.gxmh small{font-size:.72rem;opacity:.75}"+
".gxms{margin:14px 6px 6px;font-size:.66rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.55}"+
".gxmi{display:flex;align-items:center;gap:11px;width:100%;padding:11px 10px;border:0;border-radius:12px;background:none;color:#fff;text-decoration:none;font:inherit;font-size:.9rem;text-align:left}.gxmi:active{background:rgba(255,255,255,.08)}.gxmi>span:nth-child(2){flex:1}.gxma{opacity:.4}"+
".gxmt{width:40px;height:23px;border-radius:99px;background:rgba(255,255,255,.18);position:relative;transition:background .2s;flex:none}.gxmt::after{content:'';position:absolute;left:3px;top:3px;width:17px;height:17px;border-radius:50%;background:#fff;transition:transform .2s}.gxmt.on{background:#22c55e}.gxmt.on::after{transform:translateX(17px)}"+
".gxmv{margin-top:18px;text-align:center;font-size:.68rem;opacity:.45}.gxrr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07)}"+
".rmover.gxpop{animation:gxpop .5s cubic-bezier(.2,1.4,.4,1) both}@keyframes gxpop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}"+
".rmw .btn{transition:transform .1s}.rmw .btn:active{transform:scale(.95)}"+
/* light theme */
".rmw.lt .gxw{background:radial-gradient(120% 60% at 50% -10%,#ffe8a3 0,#fff6e0 40%,#f3efff 100%);color:#1d1240}.rmw.lt .gxlogo b{background:linear-gradient(180deg,#5b21b6,#db2777);-webkit-background-clip:text;background-clip:text}"+
".rmw.lt .gxib,.rmw.lt .gxchip{background:#fff;color:#1d1240;border-color:rgba(60,30,120,.14)}.rmw.lt .gxpl,.rmw.lt .gxday{background:#fff;border-color:rgba(60,30,120,.12);box-shadow:0 6px 18px rgba(60,30,120,.08)}"+
".rmw.lt .gxbar{background:rgba(60,30,120,.1)}.rmw.lt .gxc{color:#1d1240;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 14%,#fff),#fff);box-shadow:0 8px 18px rgba(60,30,120,.1)}.rmw.lt .gxct::after{background:linear-gradient(0deg,rgba(255,255,255,.5),rgba(255,255,255,0) 50%)}"+
".rmw.lt .gxcm em{color:#b45309;background:rgba(245,158,11,.14)}.rmw.lt .gxcont{color:#1d1240;background:linear-gradient(110deg,color-mix(in srgb,var(--c) 18%,#fff),#fff)}.rmw.lt .gxcont em{color:#b45309}"+
"@media(min-width:620px){.gxgrid{grid-template-columns:repeat(3,1fr)}.gxs{flex-basis:82%}}"+
"@media(prefers-reduced-motion:reduce){.gxsplay,.gxc.gxin,.rmover.gxpop{animation:none}}"+
/* v17 */
".gxday{background-size:cover;background-position:center}.rmw.lt .gxday{color:#fff}"+
".gxbag{display:flex;gap:8px;margin:0 0 12px}.gxbagb{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:8px 12px;border-radius:16px;border:1px solid rgba(255,213,77,.35);background:linear-gradient(135deg,rgba(124,92,255,.22),rgba(255,213,77,.08));color:inherit;text-align:left}"+
".gxbagb small{font-size:.72rem;font-weight:800;opacity:.85}.gxbagi{display:flex;gap:10px;flex-wrap:wrap}.gxbagc{display:inline-flex;align-items:center;gap:3px}.gxbagc b{font-size:.9rem}.gxbagg{width:24px;height:24px;border-radius:7px;object-fit:cover}"+
".gxsave{flex:none;width:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:16px;border:1px solid rgba(74,222,128,.5);background:linear-gradient(135deg,rgba(74,222,128,.25),rgba(13,148,136,.15));color:inherit;font-size:1.4rem}.gxsave small{font-size:.66rem;font-weight:800}"+
".gxrest{position:relative;display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:12px 36px 12px 12px;border-radius:16px;background:linear-gradient(135deg,#0d9488,#2563eb);color:#fff}.gxrest>i{font-style:normal;font-size:1.8rem}.gxrest>div{flex:1;min-width:0}.gxrest b{display:block}.gxrest small{font-size:.74rem;opacity:.9}"+
".gxrestb{flex:none;border:0;border-radius:99px;padding:8px 12px;font-weight:900;background:#fff;color:#0f766e}.gxrestx{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(255,255,255,.2);color:#fff}"+
".rmw.lt .gxbagb{background:#fff;border-color:rgba(60,30,120,.14)}";
document.head.appendChild(st);
})();
