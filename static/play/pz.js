/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🟦 Rang Zameen (v74 — Asad: "paper io jaisa, computer ke saath"). Apni zameen se bahar niklo, lakeer khincho, wapas aao =
   ghera hua hissa tumhara. Koi tumhari lakeer kaat de = khatam; tum kisi ki lakeer kaato = wo khatam.
   Net search (Paper.io 2): trail band karo to zameen milti hai, khuli lakeer par takkar = out. Level = itna % zameen lo.
   Computer khiladi (bot) har level zyada aur tez, aage ke level me tumhari lakeer ka peecha bhi karte hain. Data sirf phone: "asb_pz". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var COLS=[["#3b82f6","#1d4ed8"],["#ef4444","#b91c1c"],["#22c55e","#15803d"],["#f59e0b","#b45309"],["#a855f7","#7e22ce"],["#ec4899","#be185d"],["#14b8a6","#0f766e"],["#64748b","#334155"]];
var NAMES=["Aap","Raju","Pinky","Sonu","Guddu","Chintu","Bablu","Munni"];

function start(api,lv){
  var SND=api.SND, L=api.L, R=api.rng, G=Math.min(80,56+lv), N2=G*G;
  var own=new Uint8Array(N2), trail=new Uint8Array(N2), P=[], done=false, goal=Math.min(62,22+lv*2), nb=Math.min(7,3+Math.floor(lv/3)), CS=16;
  var joy=null, t0=performance.now(), go=false;
  /* v95 round 3: ⚡ Raftaar booster (5 sec tez) · 🛡️ Kavach booster (8 sec koi lakeer nahi kaat sakta) · ⭐ naksha par sitaare (raftaar ya 5x5 zameen muft) ·
     nayi zameen chamakti hai, upar sabse aage wale 3 ki list */
  var BO=api.bo({speed:1,shield:1}), spdT=0, shT=0, stars=[], starT=4, flashC=null, flashT=0, lbs=[];   /* pehli ungli/key tak aap ruke raho */
  function idx(x,y){ return y*G+x; }
  function free(x,y){ for(var a=-3;a<=3;a++) for(var b=-3;b<=3;b++){ var xx=x+a, yy=y+b; if(xx<1||yy<1||xx>=G-1||yy>=G-1||own[idx(xx,yy)]||trail[idx(xx,yy)]) return false; } return true; }
  function spawn(id,bot){ var x,y,tr=0; do{ x=4+Math.floor(R()*(G-8)); y=4+Math.floor(R()*(G-8)); tr++; } while(tr<200&&!free(x,y));
    for(var a=-2;a<=2;a++) for(var b=-2;b<=2;b++) if(a*a+b*b<=5) own[idx(x+a,y+b)]=id;
    var p=P[id-1]||{id:id,col:COLS[(id-1)%COLS.length],name:NAMES[(id-1)%NAMES.length]}; p.x=x+.5; p.y=y+.5; p.ang=R()*6.28; p.ta=p.ang; p.alive=true; p.tl=[]; p.last=idx(x,y); p.bot=bot?{wp:[],mx:5+Math.floor(R()*5)+Math.min(8,Math.floor(lv/2)),dl:0}:null; p.dead=0; P[id-1]=p; return p; }
  var me=spawn(1,false); for(var i=0;i<nb;i++) spawn(i+2,true);
  function kill(p,by){ if(!p.alive) return; if(p===me&&shT>0&&by!==me){ api.fx.text(api.W/2,api.H*.35,"🛡️ "+L("Kavach ne bachaya!","Shield saved you!"),"#7dd3fc",1); SND.play("clang"); return; } p.alive=false; p.dead=performance.now(); for(var k=0;k<N2;k++){ if(own[k]===p.id) own[k]=0; if(trail[k]===p.id) trail[k]=0; } p.tl=[];
    if(p===me){ SND.play("lose"); api.fx.shake(.8); if(!done){ done=true; setTimeout(function(){ api.lose(by&&by!==me?by.name+L(" ne lakeer kaat di"," cut your trail"):L("Apni hi lakeer se takra gaye","You hit your own trail")); },700); } }
    else { SND.play(by===me?"combo":"pop"); if(by===me) api.fx.text(api.W/2,api.H*.3,"⚔️ "+p.name+L(" out!"," out!"),"#fde047",1); } }
  function capture(p){ var seen=new Uint8Array(N2), q=[], h=0, id=p.id;
    for(var k=0;k<p.tl.length;k++){ own[p.tl[k]]=id; trail[p.tl[k]]=0; }
    function push(k){ if(!seen[k]&&own[k]!==id){ seen[k]=1; q.push(k); } }
    for(var x=0;x<G;x++){ push(idx(x,0)); push(idx(x,G-1)); } for(var y=0;y<G;y++){ push(idx(0,y)); push(idx(G-1,y)); }
    while(h<q.length){ var c=q[h++], cx=c%G, cy=(c/G)|0; if(cx>0) push(c-1); if(cx<G-1) push(c+1); if(cy>0) push(c-G); if(cy<G-1) push(c+G); }
    var gain=0, fc=p===me?[]:null; for(var k2=0;k2<N2;k2++) if(!seen[k2]&&own[k2]!==id){ var o=own[k2]; own[k2]=id; gain++; if(fc) fc.push(k2); if(trail[k2]&&trail[k2]!==id){ var vic=P[trail[k2]-1]; trail[k2]=0; if(vic) kill(vic,p); } }
    P.forEach(function(o2){ if(o2!==p&&o2.alive&&own[idx(Math.floor(o2.x),Math.floor(o2.y))]===id&&o2.tl.length){ kill(o2,p); } });
    p.tl=[]; if(p===me){ flashC=fc; flashT=performance.now(); SND.play(gain>40?"combo":"coin"); if(gain>30) api.fx.text(api.W/2,api.H*.4,"+"+Math.round(gain*100/N2*10)/10+"%","#22c55e"); } }
  function pct(id){ var n=0; for(var k=0;k<N2;k++) if(own[k]===id) n++; return n*100/N2; }
  var myPct=pct(1), pctT=0;
  function hud(){ api.hud([["Level",api.lv],["🟦",myPct.toFixed(1)+"%"],["🎯",goal+"%"],["🤖",P.filter(function(p){ return p.bot&&p.alive; }).length]]);
    api.boosters([{k:"speed",e:"⚡",n:L("Raftaar","Speed"),c:BO.speed,on:spdT>0,fn:function(){ if(done||BO.speed<=0||spdT>0) return; BO.speed--; spdT=5; SND.play("whoosh"); hud(); }},
      {k:"shield",e:"🛡️",n:L("Kavach","Shield"),c:BO.shield,on:shT>0,fn:function(){ if(done||BO.shield<=0||shT>0) return; BO.shield--; shT=8; SND.play("star"); hud(); }}]); }
  hud();
  /* control: jahan ungli rakho wahin chhota joystick */
  function pd(e){ var p=api.pt(e); joy={x0:p[0],y0:p[1],x:p[0],y:p[1]}; if(!go){ go=true; t0=performance.now(); } }
  function pm(e){ if(!joy) return; var p=api.pt(e); joy.x=p[0]; joy.y=p[1]; var dx=joy.x-joy.x0, dy=joy.y-joy.y0; if(dx*dx+dy*dy>100) me.ta=Math.atan2(dy,dx); }
  function pu(){ joy=null; }
  api.cv.addEventListener("pointerdown",pd); api.cv.addEventListener("pointermove",pm); window.addEventListener("pointerup",pu); window.addEventListener("pointercancel",pu);
  function key(e){ var m={ArrowUp:-Math.PI/2,ArrowDown:Math.PI/2,ArrowLeft:Math.PI,ArrowRight:0}; if(m[e.key]!=null){ me.ta=m[e.key]; if(!go){ go=true; me.ang=me.ta; t0=performance.now(); } e.preventDefault(); } }
  window.addEventListener("keydown",key);
  function nearestOwn(p){ var bx=Math.floor(p.x), by=Math.floor(p.y), best=null, bd=1e9; for(var r=1;r<G;r++){ for(var a=-r;a<=r;a++) for(var b=-r;b<=r;b++){ if(Math.abs(a)!==r&&Math.abs(b)!==r) continue; var x=bx+a, y=by+b; if(x<0||y<0||x>=G||y>=G) continue; if(own[idx(x,y)]===p.id){ var d=a*a+b*b; if(d<bd){ bd=d; best=[x+.5,y+.5]; } } } if(best) return best; } return [p.x,p.y]; }
  function botThink(p,dt){ var B=p.bot, inside=own[idx(Math.floor(p.x),Math.floor(p.y))]===p.id;
    if(lv>=5&&me.alive&&me.tl.length>3&&R()<.02+lv*.002){ var tgt=me.tl[Math.floor(me.tl.length/2)], tx=tgt%G+.5, ty=((tgt/G)|0)+.5; if(Math.hypot(tx-p.x,ty-p.y)<8+lv*.3) B.wp=[[tx,ty]]; }
    if(!B.wp.length){ if(inside){ var a=R()*6.28, d=B.mx; var x1=p.x+Math.cos(a)*d, y1=p.y+Math.sin(a)*d, a2=a+(R()<.5?1.57:-1.57), x2=x1+Math.cos(a2)*d*.8, y2=y1+Math.sin(a2)*d*.8;
          B.wp=[[Math.max(1,Math.min(G-1,x1)),Math.max(1,Math.min(G-1,y1))],[Math.max(1,Math.min(G-1,x2)),Math.max(1,Math.min(G-1,y2))],"home"]; }
        else B.wp=["home"]; }
    if(p.tl.length>B.mx*3.2||(me.alive&&p.tl.length&&Math.hypot(me.x-p.x,me.y-p.y)<3.5&&R()<.5)) B.wp=["home"];
    var w=B.wp[0]; if(w==="home"){ w=nearestOwn(p); if(inside&&!p.tl.length){ B.wp.shift(); return; } }
    p.ta=Math.atan2(w[1]-p.y,w[0]-p.x); if(B.wp[0]!=="home"&&Math.hypot(w[0]-p.x,w[1]-p.y)<1) B.wp.shift();
    /* apni lakeer se bacho */ var nx=Math.floor(p.x+Math.cos(p.ang)*1.2), ny=Math.floor(p.y+Math.sin(p.ang)*1.2); if(nx>=0&&ny>=0&&nx<G&&ny<G&&trail[idx(nx,ny)]===p.id) p.ta=p.ang+1.6; }
  function move(p,dt){ var spd=(p.bot?5.6+Math.min(2.2,lv*.08):6.6*(spdT>0?1.5:1)), turn=p.bot?6:10, da=Math.atan2(Math.sin(p.ta-p.ang),Math.cos(p.ta-p.ang));
    p.ang+=Math.max(-turn*dt,Math.min(turn*dt,da)); p.x+=Math.cos(p.ang)*spd*dt; p.y+=Math.sin(p.ang)*spd*dt;
    /* kinare se takra kar diwar ke saath-saath fisalo (palat kar apni lakeer me nahi) */
    if(p.x<.5||p.x>G-.5){ p.x=Math.max(.5,Math.min(G-.5,p.x)); p.ang=Math.sin(p.ang)>=0?Math.PI/2:-Math.PI/2; if(p.bot||Math.abs(Math.cos(p.ta))>.7) p.ta=p.ang; }
    if(p.y<.5||p.y>G-.5){ p.y=Math.max(.5,Math.min(G-.5,p.y)); p.ang=Math.cos(p.ang)>=0?0:Math.PI; if(p.bot||Math.abs(Math.sin(p.ta))>.7) p.ta=p.ang; }
    var c=idx(Math.floor(p.x),Math.floor(p.y)); if(c===p.last) return; p.last=c;
    var tr=trail[c]; if(tr){ if(tr===p.id){ if(p.tl.length>2&&p.tl[p.tl.length-1]!==c) kill(p,p); return; } var vic=P[tr-1]; if(vic&&vic.alive) kill(vic,p); }
    if(own[c]!==p.id){ trail[c]=p.id; p.tl.push(c); } else if(p.tl.length) capture(p); }
  api.loop(function(dt,t){ var c=api.c, W=api.W, H=api.H; dt=Math.min(dt,.05); CS=Math.max(14,Math.min(22,Math.min(W,H)/24));
    if(!done&&go){ if(spdT>0){ spdT=Math.max(0,spdT-dt); if(!spdT) hud(); } if(shT>0){ shT=Math.max(0,shT-dt); if(!shT) hud(); }
      starT-=dt; if(starT<=0&&stars.length<3){ starT=6; for(var tr0=0;tr0<30;tr0++){ var sx0=2+Math.floor(R()*(G-4)), sy0=2+Math.floor(R()*(G-4)); if(own[idx(sx0,sy0)]!==1){ stars.push({x:sx0+.5,y:sy0+.5}); break; } } }
      for(var si=stars.length-1;si>=0;si--){ var st0=stars[si]; if(me.alive&&Math.hypot(st0.x-me.x,st0.y-me.y)<1.1){ stars.splice(si,1); SND.play("star");
          if(R()<.5){ spdT=Math.max(spdT,3); api.fx.text(api.W/2,api.H*.3,"⭐ ⚡ "+L("Raftaar!","Speed!"),"#fde047",1); }
          else { var cx0=Math.floor(st0.x), cy0=Math.floor(st0.y); for(var aa=-2;aa<=2;aa++) for(var bb=-2;bb<=2;bb++){ var xx0=cx0+aa, yy0=cy0+bb; if(xx0<0||yy0<0||xx0>=G||yy0>=G) continue; var kk=idx(xx0,yy0); if(trail[kk]) continue; own[kk]=1; } api.fx.text(api.W/2,api.H*.3,"⭐ +"+L("Zameen!","Land!"),"#22c55e",1); } hud(); } } }
    if(!done){ P.forEach(function(p){ if(p.alive){ if(p.bot) botThink(p,dt); if(p.bot||go) move(p,dt); } else if(p.bot&&performance.now()-p.dead>2500) spawn(p.id,true); });
      pctT-=dt; if(pctT<=0){ pctT=.4; myPct=pct(1); var cnt={}; for(var q0=0;q0<N2;q0++){ var oo=own[q0]; if(oo) cnt[oo]=(cnt[oo]||0)+1; } lbs=P.filter(function(p){ return p.alive; }).map(function(p){ return [p,(cnt[p.id]||0)*100/N2]; }).sort(function(a,b){ return b[1]-a[1]; }).slice(0,3); hud(); if(myPct>=goal&&me.alive){ done=true; SND.play("win"); api.fx.shake(.5); var sec=(performance.now()-t0)/1000, st=sec<60+lv*6?3:sec<110+lv*8?2:1; setTimeout(function(){ api.win(st,Math.round(myPct*100)); },600); } } }
    var camx=me.x*CS-W/2, camy=me.y*CS-H/2;
    /* v101 (Asad: realistic): maidan ke bahar gehra paani (lehren), maidan ek ubhra hua ghaas ka chabootra — 2x2 chaukhane, kinare par mitti ki deewar aur chhaya */
    var wg=c.createLinearGradient(0,0,0,H); wg.addColorStop(0,"#0b3a5c"); wg.addColorStop(1,"#06243d"); c.fillStyle=wg; c.fillRect(0,0,W,H);
    c.save(); c.strokeStyle="rgba(125,211,252,.12)"; c.lineWidth=2; var wo=(t/40)%40; for(var wy_=-40;wy_<H+40;wy_+=40){ c.beginPath(); for(var wx_=-20;wx_<W+20;wx_+=20) c.lineTo(wx_,wy_+wo+Math.sin((wx_+camx)/38+t/600)*5); c.stroke(); } c.restore();
    var x0=Math.max(0,Math.floor(camx/CS)), y0=Math.max(0,Math.floor(camy/CS)), x1=Math.min(G,Math.ceil((camx+W)/CS)+1), y1=Math.min(G,Math.ceil((camy+H)/CS)+1);
    var DEP=Math.round(CS*.9); c.save(); c.shadowColor="rgba(0,0,0,.45)"; c.shadowBlur=24; c.shadowOffsetY=14; c.fillStyle="#7c4a1e"; c.fillRect(-camx,-camy,G*CS,G*CS+DEP); c.restore();
    var eg=c.createLinearGradient(0,G*CS-camy,0,G*CS-camy+DEP); eg.addColorStop(0,"#a0652b"); eg.addColorStop(1,"#5b3412"); c.fillStyle=eg; c.fillRect(-camx,G*CS-camy,G*CS,DEP);
    c.fillStyle="#dcefc9"; c.fillRect(-camx,-camy,G*CS,G*CS); c.fillStyle="#cfe7b8";
    for(var cy_=y0-(y0%2);cy_<y1;cy_+=2) for(var cx_=x0-(x0%2);cx_<x1;cx_+=2){ if(((cx_+cy_)/2)%2) c.fillRect(cx_*CS-camx,cy_*CS-camy,CS*2,CS*2); }
    c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=3; c.strokeRect(-camx+1.5,-camy+1.5,G*CS-3,G*CS-3);
    for(var yy=y0;yy<y1;yy++) for(var xx=x0;xx<x1;xx++){ var k=idx(xx,yy), o=own[k], tr=trail[k], px=xx*CS-camx, py=yy*CS-camy;
      if(o){ var cc=P[o-1].col; c.fillStyle=cc[1]; c.fillRect(px,py+CS*.18,CS+.5,CS); c.fillStyle=cc[0]; c.fillRect(px,py,CS+.5,CS*.86); }
      if(tr){ c.fillStyle=P[tr-1].col[0]; c.globalAlpha=.5; c.fillRect(px-.5,py-.5,CS+1,CS+1); c.globalAlpha=.35; c.fillStyle="#fff"; c.fillRect(px+CS*.3,py+CS*.3,CS*.4,CS*.4); c.globalAlpha=1; }   /* v104: lakeer ab judi hui patti */ }
    if(flashC&&performance.now()-flashT<700){ var fk=1-(performance.now()-flashT)/700; c.fillStyle="rgba(255,255,255,"+(fk*.6)+")"; for(var fi=0;fi<flashC.length;fi++){ var fq=flashC[fi], fx_=(fq%G)*CS-camx, fy_=((fq/G)|0)*CS-camy; if(fx_<-CS||fy_<-CS||fx_>W||fy_>H) continue; c.fillRect(fx_,fy_,CS+.5,CS+.5); } }
    stars.forEach(function(st0){ var sx_=st0.x*CS-camx, sy_=st0.y*CS-camy; if(sx_<-30||sy_<-30||sx_>W+30||sy_>H+30) return; c.save(); c.translate(sx_,sy_); c.rotate(t/600); c.font=Math.round(CS*1.3)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("⭐",0,0); c.restore(); });
    P.forEach(function(p){ if(!p.alive) return; var px=p.x*CS-camx, py=p.y*CS-camy, s=CS*1.05;
      if(p===me&&shT>0){ c.save(); c.strokeStyle="rgba(56,189,248,"+(.5+.3*Math.sin(t/100))+")"; c.lineWidth=3; c.beginPath(); c.arc(px,py,s*1.1,0,7); c.stroke(); c.restore(); }
      if(p===me&&spdT>0){ c.save(); c.fillStyle="rgba(250,204,21,.4)"; for(var tl_=1;tl_<4;tl_++){ c.globalAlpha=.3/tl_; c.fillRect(px-Math.cos(p.ang)*tl_*s*.6-s/2,py-Math.sin(p.ang)*tl_*s*.6-s/2,s,s); } c.restore(); } if(px<-40||py<-40||px>W+40||py>H+40) return;
      /* v104 (Asad: store jaisa): khiladi ab gol kinaron wala chamakdar 3D dabba — neeche narm chhaya, upar roshni, aankhein chalne ki disha me, naam ek chhoti patti par */
      var bob=Math.sin(t/110+(p===me?0:p.col[0].length))*s*.05, rr_=s*.22;
      c.fillStyle="rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(px,py+s*.55,s*.55,s*.2,0,0,7); c.fill();
      c.fillStyle=p.col[1]; c.beginPath(); c.roundRect?c.roundRect(px-s/2,py-s/2+s*.12-bob,s,s,rr_):c.rect(px-s/2,py-s/2+s*.12-bob,s,s); c.fill();
      var bgp=c.createLinearGradient(0,py-s/2-bob,0,py+s/2-bob); bgp.addColorStop(0,"rgba(255,255,255,.35)"); bgp.addColorStop(.35,p.col[0]); bgp.addColorStop(1,p.col[0]); c.fillStyle=bgp; c.beginPath(); c.roundRect?c.roundRect(px-s/2,py-s/2-bob,s,s*.92,rr_):c.rect(px-s/2,py-s/2-bob,s,s*.92); c.fill();
      c.fillStyle="rgba(255,255,255,.45)"; c.beginPath(); c.ellipse(px-s*.18,py-s*.32-bob,s*.18,s*.07,-.3,0,7); c.fill();
      var ex=Math.cos(p.ang)*s*.16, ey=Math.sin(p.ang)*s*.12; [-1,1].forEach(function(sd_){ c.fillStyle="#fff"; c.beginPath(); c.arc(px+ex+sd_*s*.15,py+ey-s*.08-bob,s*.13,0,7); c.fill(); c.fillStyle="#1e293b"; c.beginPath(); c.arc(px+ex*1.4+sd_*s*.15,py+ey*1.4-s*.08-bob,s*.065,0,7); c.fill(); });
      c.font="800 11px system-ui"; var nw_=c.measureText(p.name).width+12; c.fillStyle=p===me?"rgba(37,99,235,.85)":"rgba(15,23,42,.6)"; c.beginPath(); c.roundRect?c.roundRect(px-nw_/2,py-s*.75-bob-13,nw_,16,8):c.rect(px-nw_/2,py-s*.75-bob-13,nw_,16); c.fill(); c.textAlign="center"; c.fillStyle="#fff"; c.fillText(p.name,px,py-s*.75-bob-1); });
    /* mini leaderboard */ var lb=P.filter(function(p){ return p.alive; }).map(function(p){ return [p, p===me?myPct:null]; });
    if(lbs.length){ c.save(); c.fillStyle="rgba(15,23,42,.55)"; c.fillRect(6,6,120,lbs.length*18+8); c.font="800 11px system-ui"; c.textAlign="left"; lbs.forEach(function(e,i){ c.fillStyle=e[0].col[0]; c.fillRect(12,12+i*18,10,10); c.fillStyle="#fff"; c.fillText((i+1)+". "+(e[0]===me?L("Aap","You"):e[0].name)+" "+e[1].toFixed(1)+"%",26,21+i*18); }); c.restore(); }
    if(joy){ c.strokeStyle="rgba(15,23,42,.25)"; c.lineWidth=3; c.beginPath(); c.arc(joy.x0,joy.y0,34,0,7); c.stroke(); var jd=Math.min(30,Math.hypot(joy.x-joy.x0,joy.y-joy.y0)), ja=Math.atan2(joy.y-joy.y0,joy.x-joy.x0); c.fillStyle="rgba(59,130,246,.55)"; c.beginPath(); c.arc(joy.x0+Math.cos(ja)*jd,joy.y0+Math.sin(ja)*jd,16,0,7); c.fill(); }
    if(!go){ c.fillStyle="rgba(15,23,42,.7)"; c.beginPath(); c.roundRect?c.roundRect(W/2-130,H*.62,260,40,20):c.rect(W/2-130,H*.62,260,40); c.fill(); c.fillStyle="#fff"; c.font="800 14px system-ui"; c.textAlign="center"; c.fillText(L("👆 Ungli rakh ke kheencho = chalo","👆 Touch and drag to move"),W/2,H*.62+25); }
    var bw=Math.min(W*.5,200); c.fillStyle="rgba(15,23,42,.12)"; c.fillRect(W/2-bw/2,H-34,bw,10); c.fillStyle="#3b82f6"; c.fillRect(W/2-bw/2,H-34,bw*Math.min(1,myPct/goal),10); c.fillStyle="#0f172a"; c.font="800 12px system-ui"; c.textAlign="center"; c.fillText(myPct.toFixed(1)+"% / "+goal+"%",W/2,H-40);
  });
  return {hint:function(){ A.toast(L("💡 Chhote chakkar lagao, lambi lakeer mat chhodo — bot kaat dete hain","💡 Make small loops — long trails get cut")); },wrap:api.w,
    off:function(){ window.removeEventListener("pointerup",pu); window.removeEventListener("pointercancel",pu); window.removeEventListener("keydown",key); }};
}
var GAME=null;
A.games.pz={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"pz",key:"asb_pz",n:"Rang Zameen",cls:"pzw",e:"🟦",color:"#3b82f6",logo:"/brand/pz_logo_v2.webp",bg:"/brand/pz_bg_v2.webp",start:start,
    news:function(lv){ return lv===5?K.L("Ab computer tumhari lakeer ka peecha karta hai!","Bots now chase your trail!"):""; },
    tag:"🟦 "+K.L("Lakeer khincho, ghero, zameen lo","Draw, loop back, own the land"),
    how:[K.L("Ungli screen par rakh ke jis taraf kheencho, wahi taraf chaloge.","Drag in any direction to steer."),
       K.L("Apni zameen se bahar niklo, ghoom ke wapas aao — ghera hua hissa tumhara.","Leave your land and come back — the loop becomes yours."),
       K.L("Koi tumhari khuli lakeer kaat de = out. Tum kisi ki kaato = wo out.","If someone cuts your open trail you're out — and the other way round."),
       K.L("⭐ sitaara uthao = raftaar ya muft zameen. ⚡ Raftaar aur 🛡️ Kavach dukaan se.","⭐ stars give speed or free land. ⚡ Speed and 🛡️ Shield from the shop."),
       K.L("🎯 jitna % zameen lo = level paar.","Own the 🎯 % of the map to clear the level.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
