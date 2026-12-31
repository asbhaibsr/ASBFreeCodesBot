/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🚰 Paani Pahunchao (v71) — blueprint ke Water Connect + Pipe Puzzle ek game me (2 duniya).
   Pipe par tap = ghoomta hai. Nal se paani har 🌱 paudhe / 🛢 tanki tak pahunchao. Har level computer banata hai (sahi raasta pakka).
   Kam chaal = zyada ⭐. Data sirf phone: localStorage "asb_pp". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var SK=[{n:"Bagicha",k:"garden",ic:"/brand/pp_icon.webp",bg:"/brand/pp_bg.webp",logo:"/brand/pp_logo.webp"},{n:"Karkhana",k:"factory",ic:"/brand/pq_icon.webp",bg:"/brand/pq_bg.webp",logo:"/brand/pq_logo.webp"}];
var D=[[0,-1],[1,0],[0,1],[-1,0]];   /* 0 upar 1 daayein 2 neeche 3 baayein */
function rot(m,r){ var o=0; for(var i=0;i<4;i++) if(m&(1<<i)) o|=1<<((i+r)%4); return o; }
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function start(api,lv){ var SND=api.SND, L=api.L, sk=SK.indexOf(api.skin)>=0?api.skin:SK[0], R=sk.k==="garden"?api.rng:window.AGK.rng(window.AGK.hash("pp:"+sk.k+":"+lv)), G=sk.k==="garden";   /* v115: Karkhana ke apne level */
  var K=window.AGK, AP=K.atlas("/brand/ag_pipe.webp?v=1",{"g_s":[0,0,147,150],"g_c":[149,0,146,150],"g_t":[297,0,145,150],"g_x":[444,0,142,150],"g_src":[588,0,147,150],"g_dst":[737,0,145,150],"g_ok":[884,0,146,150],"f_s":[1032,0,149,150],"f_c":[1183,0,148,150],"f_t":[1333,0,145,150],"f_x":[1480,0,145,150],"f_src":[1627,0,139,150],"f_dst":[1768,0,139,150],"f_ok":[1909,0,135,150]}), PF=G?"g_":"f_";   /* v74: Asad ki pipe tasveerein */
  function pipeSprite(c,m,cx,cy,sz){ var B=[[10,"s"],[12,"c"],[11,"t"],[15,"x"]]; for(var bi=0;bi<B.length;bi++) for(var r=0;r<4;r++) if(rot(B[bi][0],r)===m){ var nm=PF+B[bi][1], filt=false;
      if(!G&&B[bi][1]==="t"){ nm="g_t"; filt=true; } if(filt){ c.save(); try{ c.filter="grayscale(1) brightness(1.12)"; }catch(e){} } var okd=AP.draw(c,nm,cx,cy,sz,sz,1,r*Math.PI/2); if(filt) c.restore(); return okd; } return false; }
  var N=Math.min(8,4+Math.floor(lv/4)), M=Math.min(10,N+1+Math.floor(lv/8)), NT=Math.min(4,1+Math.floor(lv/5)), base=[], cur=[], tg=[], src={x:0,y:0}, moves=0, done=false, wet={}, flowT=0, BO=api.bo({hint:3});
  for(var i=0;i<N*M;i++){ base.push(0); cur.push(0); }
  src={x:Math.floor(R()*N),y:0};
  /* raasta: nal se har target tak random walk (pehle wale raaste se judkar) */
  var tree={}; tree[src.y*N+src.x]=1;
  function link(a,b,d){ base[a]|=1<<d; base[b]|=1<<((d+2)%4); }
  for(var t=0;t<NT;t++){ var tx, ty, tries=0; do{ tx=Math.floor(R()*N); ty=Math.floor(M*.4+R()*M*.6); tries++; }while((tree[ty*N+tx]||tg.some(function(q){ return q.x===tx&&q.y===ty; }))&&tries<50);
    tg.push({x:tx,y:ty}); var x=tx, y=ty, seen={}; seen[y*N+x]=1;
    while(!tree[y*N+x]){ var opts=[]; for(var d=0;d<4;d++){ var nx=x+D[d][0], ny=y+D[d][1]; if(nx<0||ny<0||nx>=N||ny>=M||seen[ny*N+nx]) continue; var w=tree[ny*N+nx]?6:1; w+=(ny<y?2:0); for(var k=0;k<w;k++) opts.push(d); }
      if(!opts.length){ /* phans gaye — seedha nal ki taraf jodo */ while(!tree[y*N+x]){ var gd=y>src.y?0:x<src.x?1:x>src.x?3:2; var gx=x+D[gd][0], gy=y+D[gd][1]; link(y*N+x,gy*N+gx,gd); x=gx; y=gy; seen[y*N+x]=1; } break; }
      var dd=opts[Math.floor(R()*opts.length)], nx2=x+D[dd][0], ny2=y+D[dd][1]; link(y*N+x,ny2*N+nx2,dd); x=nx2; y=ny2; seen[y*N+x]=1; }
    Object.keys(seen).forEach(function(k){ tree[k]=1; }); }
  base[src.y*N+src.x]|=1;   /* nal upar se */
  /* khaali khaane: random pipe (bhatkane ke liye) */
  for(i=0;i<N*M;i++){ if(!base[i]&&R()<.55){ var ty2=[5,3,7,15][Math.floor(R()*(lv>8?4:3))]; base[i]=rot(ty2,Math.floor(R()*4)); } }
  for(i=0;i<N*M;i++){ var r0=Math.floor(R()*4); cur[i]=rot(base[i],r0); if(base[i]===15) cur[i]=15; }
  /* v95 round 3: 🔩 L6+ kase hue pipe (ghoomte nahi, pehle se sahi) · 💦 khula sira = paani tapakta dikhta hai · paani ki boondein pipe me chalti hain ·
     pipe ghoomta dikhta hai · paudhe/tanki tak pahuncha to chheente · ⏱ L10+ +10 sec booster */
  var lockd={}, rotA={}, splash=[], reached={};
  if(lv>=6) for(i=0;i<N*M;i++){ if(tree[i]&&base[i]&&base[i]!==15&&!(i===src.y*N+src.x)&&R()<Math.min(.25,.1+lv*.006)){ lockd[i]=1; cur[i]=base[i]; } }
  function flow(){ wet={}; var q=[[src.x,src.y]], s=src.y*N+src.x; if(!(cur[s]&1)) return; wet[s]=0;
    while(q.length){ var p=q.shift(), m=cur[p[1]*N+p[0]]; for(var d=0;d<4;d++){ if(!(m&(1<<d))) continue; var nx=p[0]+D[d][0], ny=p[1]+D[d][1]; if(nx<0||ny<0||nx>=N||ny>=M) continue; var j=ny*N+nx; if(j in wet) continue; if(!(cur[j]&(1<<((d+2)%4)))) continue; wet[j]=wet[p[1]*N+p[0]]+1; q.push([nx,ny]); } } }
  flow();
  var cell, ox, oy; function layout(){ cell=Math.floor(Math.min((api.W-16)/N,(api.H-40)/M)); ox=(api.W-cell*N)/2; oy=30+(api.H-30-cell*M)/2; } layout();
  var par=0; for(i=0;i<N*M;i++) if(tree[i]) par++;
  var TIM=lv>=10, tleft=TIM?Math.max(20,Math.round(par*1.5+8)):0, tshow=-1; if(TIM) BO=api.bo({hint:3,time:1});   /* v72: paani ka timer (net search: Water Rush / Pipes) */
  function hud(){ api.hud([["Level",api.lv],[L("Chaal","Moves"),moves],[G?"🌱":"🛢",tg.filter(function(q){ return q.y*N+q.x in wet; }).length+"/"+NT]].concat(TIM?[["⏱",Math.ceil(tleft)]]:[])); api.boosters([{k:"hint",e:"💡",n:"Hint",c:BO.hint,fn:hint}].concat(TIM?[{k:"time",e:"⏱",n:"+10s",c:BO.time,fn:function(){ if(done||BO.time<=0) return; BO.time--; tleft+=10; SND.play("coin"); A.toast("⏱ +10 sec"); hud(); }}]:[])); }
  function hint(){ if(done||BO.hint<=0) return; for(var i=0;i<N*M;i++){ if(tree[i]&&cur[i]!==base[i]){ cur[i]=base[i]; BO.hint--; moves++; SND.play("star"); flow(); hud(); chk(); return; } } }
  function chk(){ tg.forEach(function(q){ var j=q.y*N+q.x; if(j in wet&&!reached[j]){ reached[j]=1; for(var z=0;z<14;z++) splash.push({x:ox+q.x*cell+cell/2,y:oy+q.y*cell+cell/2,vx:(Math.random()-.5)*260,vy:-Math.random()*260-40,l:1}); } else if(!(j in wet)) reached[j]=0; });
    if(tg.every(function(q){ return q.y*N+q.x in wet; })){ done=true; flowT=performance.now(); SND.play("combo"); try{ api.fx.shake(.25); api.fx.flash("#7dd3fc",.2); }catch(e){} setTimeout(function(){ api.win(moves<=par*1.2?3:moves<=par*2?2:1,Math.max(50,500-moves*5)); },900); } }
  api.cv.addEventListener("pointerdown",function(e){ if(done) return; var p=api.pt(e), x=Math.floor((p[0]-ox)/cell), y=Math.floor((p[1]-oy)/cell); if(x<0||y<0||x>=N||y>=M) return; var i=y*N+x; if(!cur[i]||cur[i]===15) return;
    if(lockd[i]){ rotA[i]=-performance.now(); SND.play("tick"); A.toast("🔩 "+L("Ye pipe kasa hua hai — pehle se sahi hai","This pipe is bolted — it's already right")); return; }
    cur[i]=rot(cur[i],1); rotA[i]=performance.now(); moves++; SND.play("click"); SND.vib(6); var before=Object.keys(wet).length; flow(); if(Object.keys(wet).length>before) SND.play("pop"); hud(); chk(); });
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    if(TIM&&!done){ tleft-=dt; if(Math.ceil(tleft)!==tshow){ tshow=Math.ceil(tleft); hud(); if(tshow<=5&&tshow>0) SND.play("tick"); } if(tleft<=0){ done=true; SND.play("bad"); api.lose(L("Samay khatam! Paani bah gaya","Time up! The water leaked")); } }
    c.save(); c.fillStyle=G?"rgba(20,60,20,.55)":"rgba(30,30,40,.6)"; rr(c,ox-8,oy-8,cell*N+16,cell*M+16,16); c.fill(); c.restore();
    for(var i=0;i<N*M;i++){ var x=ox+(i%N)*cell, y=oy+Math.floor(i/N)*cell, m=cur[i], w=i in wet;
      c.fillStyle=G?"rgba(134,239,172,.18)":"rgba(148,163,184,.16)"; rr(c,x+2,y+2,cell-4,cell-4,8); c.fill(); if(!m) continue;
      var cx=x+cell/2, cy=y+cell/2, lw=cell*.28, ra=rotA[i]||0, rk=ra>0?Math.min(1,(t-ra)/140):1, shk=ra<0&&t+ra<260?Math.sin((t+ra)/25)*4:0;
      c.save(); if(rk<1||shk){ c.translate(cx+shk,cy); c.rotate(-(1-rk)*Math.PI/2); c.translate(-cx,-cy); }
      var drew=pipeSprite(c,m,cx,cy,cell-2);
      if(w&&drew){ for(var d3=0;d3<4;d3++) if(m&(1<<d3)){ var ph=((t/600-wet[i]*.25)%1+1)%1, fx_=cx+D[d3][0]*cell*.42*ph, fy_=cy+D[d3][1]*cell*.42*ph; c.fillStyle="rgba(255,255,255,.85)"; c.beginPath(); c.arc(fx_,fy_,Math.max(1.5,cell*.045),0,7); c.fill(); } }
      if(lockd[i]){ for(var bq=0;bq<4;bq++){ var bx_=x+(bq%2?cell-9:9), by_=y+(bq>1?cell-9:9); c.fillStyle="#94a3b8"; c.beginPath(); c.arc(bx_,by_,Math.max(2.5,cell*.06),0,7); c.fill(); c.strokeStyle="#334155"; c.lineWidth=1.5; c.beginPath(); c.moveTo(bx_-3,by_); c.lineTo(bx_+3,by_); c.stroke(); } }
      c.restore();
      if(w) for(var d4=0;d4<4;d4++){ if(!(m&(1<<d4))) continue; var nx4=(i%N)+D[d4][0], ny4=Math.floor(i/N)+D[d4][1]; if(i===src.y*N+src.x&&d4===0) continue; var leak=nx4<0||ny4<0||nx4>=N||ny4>=M||!(cur[ny4*N+nx4]&(1<<((d4+2)%4)));
        if(leak){ for(var dr=0;dr<3;dr++){ var ph2=((t/400+dr/3+i*.37)%1), ex=cx+D[d4][0]*cell*.48, ey=cy+D[d4][1]*cell*.48; c.save(); c.globalAlpha=1-ph2; c.fillStyle="#7dd3fc"; c.beginPath(); c.arc(ex+D[d4][0]*ph2*cell*.25+(dr-1)*ph2*cell*.12*(D[d4][1]?1:0),ey+D[d4][1]*ph2*cell*.25+ph2*ph2*cell*.3+(dr-1)*ph2*cell*.12*(D[d4][0]?1:0),Math.max(1.5,cell*.05),0,7); c.fill(); c.restore(); } } }
      if(drew){ if(w){ c.save(); c.globalAlpha=.55+.25*Math.sin(t/150-wet[i]); c.strokeStyle=G?"#38bdf8":"#22d3ee"; c.lineWidth=lw*.36; c.lineCap="round"; c.beginPath(); for(var d2=0;d2<4;d2++) if(m&(1<<d2)){ c.moveTo(cx,cy); c.lineTo(cx+D[d2][0]*cell*.42,cy+D[d2][1]*cell*.42); } c.stroke(); c.restore(); } continue; }
      for(var pass=0;pass<2;pass++){ c.strokeStyle=pass?(w?(G?"#38bdf8":"#22d3ee"):(G?"#a16207":"#64748b")):"rgba(0,0,0,.45)"; c.lineWidth=pass?lw*.62:lw; c.lineCap="round"; c.beginPath();
        for(var d=0;d<4;d++) if(m&(1<<d)){ c.moveTo(cx,cy); c.lineTo(cx+D[d][0]*cell/2,cy+D[d][1]*cell/2); } c.stroke(); }
      if(w){ c.fillStyle="rgba(255,255,255,"+(.3+.3*Math.sin(t/150-wet[i]))+")"; c.beginPath(); c.arc(cx,cy,lw*.22,0,7); c.fill(); }
      c.fillStyle=G?"#854d0e":"#475569"; c.beginPath(); c.arc(cx,cy,lw*.38,0,7); c.fill(); }
    splash=splash.filter(function(o){ o.vy+=600*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.l-=dt*1.4; if(o.l<=0) return false; c.save(); c.globalAlpha=o.l; c.fillStyle=G?"#86efac":"#7dd3fc"; c.beginPath(); c.arc(o.x,o.y,2+o.l*3,0,7); c.fill(); c.restore(); return true; });
    /* nal */ var sx=ox+src.x*cell+cell/2; if(AP.draw(c,PF+"src",sx,oy-cell*.42,cell*.84,cell*.84)){} else { c.save(); c.fillStyle=G?"#0ea5e9":"#94a3b8"; rr(c,sx-cell*.25,oy-28,cell*.5,26,6); c.fill(); c.fillStyle="#fff"; c.font="900 16px system-ui"; c.textAlign="center"; c.fillText("🚰",sx,oy-8); c.restore(); }
    tg.forEach(function(q){ var x=ox+q.x*cell+cell/2, y=oy+q.y*cell+cell/2, ok=q.y*N+q.x in wet; if(AP.draw(c,PF+(ok?"ok":"dst"),x,y,cell*.92,cell*.92)) return; c.save(); c.font=Math.round(cell*.6)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle";
      c.fillStyle="rgba(0,0,0,.35)"; c.beginPath(); c.arc(x,y,cell*.36,0,7); c.fill(); c.fillText(G?(ok?"🌻":"🌱"):(ok?"💧":"🛢"),x,y+2); c.restore(); }); });
  hud();
  return {hint:hint, resize:layout, wrap:api.w};
}
var GAME=null;
A.games.pp={open:function(){ kit().then(function(){ var K=window.AGK; SK[0].n=K.L("Bagicha","Garden"); SK[1].n=K.L("Karkhana","Factory"); GAME=GAME||K.make({k:"pp",key:"asb_pp",news:function(lv){ return lv===5?K.L("⏱ Ab timer hai — paani aane se pehle jodo!","⏱ Timer now — connect before the water comes!"):""; },n:"Paani Pahunchao",cls:"ppw",e:"🚰",color:"#0ea5e9",logo:"/brand/pp_logo.webp",bg:"/brand/pp_bg.webp",skins:SK,start:start,
  tag:"🚰 "+K.L("Pipe ghumao, paani pahunchao","Rotate pipes, deliver water"),
  how:[K.L("Pipe par tap = 90° ghoomta hai.","Tap a pipe to rotate it 90°."),
       K.L("🚰 nal se paani jude hue pipe me behta hai (neela).","Water from the 🚰 flows through connected pipes (blue)."),
       K.L("Saare 🌱 paudhe / 🛢 tanki tak paani = level paar. Kam chaal = zyada ⭐.","Reach every 🌱 / 🛢 to clear. Fewer moves = more ⭐."),
       K.L("🔩 L6 se kase hue pipe ghoomte nahi (wo sahi hain). 💦 Jahan paani tapke, wahan raasta adhoora hai.","🔩 From L6 bolted pipes don't turn (they're right). 💦 Dripping water means an open end."),
       K.L("Home par Bagicha (Water Connect) ya Karkhana (Pipe Puzzle) chuno.","Pick Garden or Factory on the home screen.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
