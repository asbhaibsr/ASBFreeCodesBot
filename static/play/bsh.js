/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🫧 Bubble Shooter (v71) — ungli se nishana (deewar se takra kar bhi), 3+ ek rang = phoot, latke hue gir jaate hain.
   Har 7 shot par chhat neeche aati hai; laal line tak bubble pahunche = haar. Booster: 🌈 rainbow, 🔥 aag (seedha raasta jalaye), 🎯 lambi line.
   Data sirf phone: localStorage "asb_bsh". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"b_r":[0,0,150,148],"b_y":[152,0,150,149],"b_g":[304,0,150,149],"b_b":[456,0,150,148],"b_p":[608,0,150,148],"b_k":[760,0,150,148],"b_rb":[0,151,150,147],"b_fire":[152,151,136,150],"cannon":[290,151,145,150],"burst":[437,151,148,150],"stone":[587,151,150,149],"bstar":[739,151,144,150]};
var COLS=["b_r","b_y","b_g","b_b","b_p","b_k"], HEX=["#ef4444","#facc15","#22c55e","#3b82f6","#a855f7","#ec4899"];
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_bub.webp?v=1",F), R=api.rng, SND=api.SND, L=api.L;
  var NC=11, nCol=Math.min(6,3+Math.floor(lv/6)), rows=Math.min(11,5+Math.floor(lv/4)), shots=0, score=0, drop=Math.max(5,8-Math.floor(lv/15)), stones=lv>=10?Math.min(6,Math.floor(lv/10)):0;
  var g={}, r, ox, oy, rowH, cur, nxt, aim=null, fly=null, falling=[], pops=[], top=0, BO=api.bo({rb:1,fire:lv>=5?1:0,guide:2}), guideLong=0, special=null, lose=false;
  /* v95 round 3: 💣 L7+ bomb bubble (paas me phoota to 2 khaane tak sab udaa deta hai) · ⭐ L4+ sitaare wale bubble (+100) ·
     lagataar phodo = ⚡ COMBO guna · rang ki chhinte, jhatka, score udta hai */
  var combo=0, parts=[], texts=[], shake=0;
  function key(c,rw){ return c+","+rw; }
  function nCols(rw){ return (rw+top)%2?NC-1:NC; }
  function pos(c,rw){ return [ox+r+c*2*r+((rw+top)%2?r:0), oy+r+rw*rowH]; }
  function layout(){ r=Math.max(6,Math.floor(Math.min(api.W/(NC*2+.5),api.H/30))); rowH=r*Math.sqrt(3); ox=(api.W-NC*2*r)/2; oy=8; }
  layout();
  for(var rw=0;rw<rows;rw++) for(var c=0;c<nCols(rw);c++) g[key(c,rw)]={t:Math.floor(R()*nCol)};
  for(var i=0;i<stones;i++){ var sc=Math.floor(R()*NC), sr=Math.floor(R()*(rows-1)); if(g[key(sc,sr)]) g[key(sc,sr)]={t:-1}; }
  if(lv>=7) for(i=0;i<Math.min(3,Math.floor(lv/7));i++){ var bc=Math.floor(R()*NC), br=Math.floor(R()*(rows-1)); if(g[key(bc,br)]&&g[key(bc,br)].t>=0) g[key(bc,br)]={t:-4}; }
  if(lv>=4) for(i=0;i<4;i++){ var tc=Math.floor(R()*NC), tr=Math.floor(R()*rows); var tb=g[key(tc,tr)]; if(tb&&tb.t>=0) tb.st=1; }
  function spray(x,y,t,n){ for(var q=0;q<(n||7);q++) parts.push({x:x,y:y,vx:(Math.random()-.5)*360,vy:(Math.random()-.5)*360-60,l:1,c:t>=0?HEX[t]:"#9ca3af"}); }
  function boom(bk){ var p=bk.split(",").map(Number), q=pos(p[0],p[1]), n=0; delete g[bk]; SND.play("bad"); SND.vib(80); shake=.35; spray(q[0],q[1],-1,20); texts.push({x:q[0],y:q[1],t:"💥 BOOM",a:1});
    for(var k in g){ var p2=k.split(",").map(Number), q2=pos(p2[0],p2[1]); if(Math.hypot(q2[0]-q[0],q2[1]-q[1])<r*4.3){ var b=g[k]; if(b.t===-4){ boom(k); continue; } pops.push({x:q2[0],y:q2[1],t:b.t,t0:performance.now()}); if(b.st){ score+=100; texts.push({x:q2[0],y:q2[1],t:"⭐ +100",a:1}); } spray(q2[0],q2[1],b.t); delete g[k]; n++; } } score+=n*15; }
  function colorsLeft(){ var s={}; for(var k in g) if(g[k].t>=0) s[g[k].t]=1; return Object.keys(s).map(Number); }
  function pick(){ var cl=colorsLeft(); return cl.length?cl[Math.floor(Math.random()*cl.length)]:0; }
  cur={t:pick()}; nxt={t:pick()};
  function hud(){ api.hud([["Level",api.lv],[L("Shot","Shots"),shots],[L("Chhat","Drop"),drop-(shots%drop)],["Score",score]]);
    api.boosters([{k:"rb",e:"🌈",n:"Rainbow",c:BO.rb,on:special==="rb",fn:function(){ if(BO.rb>0&&!fly){ special=special==="rb"?null:"rb"; hud(); } }},{k:"fire",e:"🔥",n:L("Aag","Fire"),c:BO.fire,on:special==="fire",fn:function(){ if(BO.fire>0&&!fly){ special=special==="fire"?null:"fire"; hud(); } }},
      {k:"guide",e:"🎯",n:L("Lambi line","Aim"),c:BO.guide,on:guideLong>0,fn:function(){ if(BO.guide>0&&!guideLong){ BO.guide--; guideLong=3; hud(); } }},{e:"🔄",n:L("Badlo","Swap"),fn:function(){ var t=cur; cur=nxt; nxt=t; SND.play("click"); }}]); }
  var gunX=function(){ return api.W/2; }, gunY=function(){ return api.H-r*2.2; };
  function nbrs(c,rw){ var odd=(rw+top)%2; var d=odd?[[-1,0],[1,0],[0,-1],[1,-1],[0,1],[1,1]]:[[-1,0],[1,0],[-1,-1],[0,-1],[-1,1],[0,1]]; return d.map(function(x){ return [c+x[0],rw+x[1]]; }); }
  function snap(x,y){ var rw=Math.max(0,Math.round((y-oy-r)/rowH)), off=(rw+top)%2?r:0, c=Math.round((x-ox-r-off)/(2*r)); c=Math.max(0,Math.min(nCols(rw)-1,c));
    if(g[key(c,rw)]){ var best=null, bd=1e9; nbrs(c,rw).forEach(function(n){ if(n[1]<0||n[0]<0||n[0]>=nCols(n[1])||g[key(n[0],n[1])]) return; var p=pos(n[0],n[1]), d=Math.hypot(p[0]-x,p[1]-y); if(d<bd){ bd=d; best=n; } }); return best||[c,rw+1]; } return [c,rw]; }
  function flood(c,rw,t){ var seen={}, out=[], st=[[c,rw]]; while(st.length){ var p=st.pop(), k=key(p[0],p[1]); if(seen[k]) continue; seen[k]=1; var b=g[k]; if(!b||(t!=null&&b.t!==t)) continue; out.push(p); nbrs(p[0],p[1]).forEach(function(n){ st.push(n); }); } return out; }
  function dropFloating(){ var keep={}; for(var c=0;c<nCols(0);c++) if(g[key(c,0)]) flood(c,0,null).forEach(function(p){ keep[key(p[0],p[1])]=1; });
    var n=0; for(var k in g){ if(!keep[k]){ var p=k.split(",").map(Number), q=pos(p[0],p[1]); falling.push({x:q[0],y:q[1],vx:(Math.random()-.5)*120,vy:-60,t:g[k].t,st:g[k].st}); if(g[k].st){ score+=100; texts.push({x:q[0],y:q[1],t:"⭐ +100",a:1}); } delete g[k]; n++; } } if(n){ score+=n*20; SND.play("combo"); if(n>=6){ shake=.25; texts.push({x:api.W/2,y:api.H*.45,t:"🌧 "+n+" "+L("gire!","dropped!"),a:1}); } } }
  /* v103 (Asad: Play Store jaisa): gend lagte hi aas-paas ki gende lehar ki tarah hilti hain, aur jodi hui gende ek-ek karke (lagne ki jagah se door tak) phootti hain */
  var jig=null;
  function land(x,y,t){ var s=snap(x,y), k=key(s[0],s[1]); g[k]={t:t}; var lq0=pos(s[0],s[1]); jig={x:lq0[0],y:lq0[1],t0:performance.now()};
    var grp=t>=0?flood(s[0],s[1],t):[]; if(grp.length>=3){ combo++; var bombs={};
      grp.forEach(function(p){ var q=pos(p[0],p[1]), b=g[key(p[0],p[1])], dl=Math.hypot(q[0]-lq0[0],q[1]-lq0[1])/(r*2)*45; pops.push({x:q[0],y:q[1],t:b.t,t0:performance.now()+dl,chain:1}); (function(q_,t_){ setTimeout(function(){ spray(q_[0],q_[1],t_); },dl); })(q,b.t); if(b.st){ score+=100; texts.push({x:q[0],y:q[1],t:"⭐ +100",a:1}); SND.play("star"); }
        nbrs(p[0],p[1]).forEach(function(n){ var nb=g[key(n[0],n[1])]; if(nb&&nb.t===-4) bombs[key(n[0],n[1])]=1; }); delete g[key(p[0],p[1])]; });
      var add=grp.length*10*Math.min(5,combo); score+=add; var lq=pos(s[0],s[1]); texts.push({x:lq[0],y:lq[1]-r,t:"+"+add+(combo>=2?" ⚡x"+combo:""),a:1}); SND.play("pop"); SND.vib(15);
      Object.keys(bombs).forEach(function(bk){ if(g[bk]) boom(bk); }); dropFloating(); }
    else { combo=0; var hitB=null; nbrs(s[0],s[1]).forEach(function(n){ var nb=g[key(n[0],n[1])]; if(nb&&nb.t===-4) hitB=key(n[0],n[1]); }); if(hitB){ boom(hitB); dropFloating(); } else SND.play("tick"); } after(); }
  function after(){ shots++; if(shots%drop===0){ top++; var ng={}; for(var k in g){ var p=k.split(",").map(Number); ng[key(p[0],p[1]+1)]=g[k]; } g=ng; for(var c=0;c<nCols(0);c++) g[key(c,0)]={t:Math.floor(Math.random()*Math.max(1,colorsLeft().length||nCol))}; SND.play("thud"); }
    cur=nxt; nxt={t:pick()}; if(guideLong>0) guideLong--; hud();
    var any=false, maxY=0; for(var k2 in g){ if(g[k2].t>=0) any=true; var p2=k2.split(",").map(Number); maxY=Math.max(maxY,pos(p2[0],p2[1])[1]); }
    if(!any){ var st=shots<=12+lv?3:shots<=20+lv*1.5?2:1; api.win(st,score); return; }
    if(maxY+r>gunY()-r*2.6){ lose=true; api.lose(L("Bubble neeche tak aa gaye","Bubbles reached the line")); } }
  function shoot(){ if(fly||lose||!aim) return; var a=aim, sp=Math.min(api.W,api.H)*2.2, t=cur.t; if(special==="rb"){ BO.rb--; t=-2; } else if(special==="fire"){ BO.fire--; t=-3; } special=null;
    fly={x:gunX(),y:gunY(),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:t}; SND.play("whoosh"); hud(); }
  function setAim(e){ var p=api.pt(e), a=Math.atan2(p[1]-gunY(),p[0]-gunX()); a=Math.max(-Math.PI+.12,Math.min(-.12,a)); aim=a; }
  var down=false;
  api.cv.addEventListener("pointerdown",function(e){ down=true; setAim(e); }); api.cv.addEventListener("pointermove",function(e){ if(down) setAim(e); });
  api.cv.addEventListener("pointerup",function(e){ if(!down) return; down=false; setAim(e); shoot(); aim=null; });
  function guide(c,a){ var x=gunX(), y=gunY(), vx=Math.cos(a), vy=Math.sin(a), len=guideLong?2600:700, d=0; c.save(); c.fillStyle="rgba(255,255,255,.85)";
    while(d<len){ x+=vx*8; y+=vy*8; d+=8; if(x<ox+r){ x=ox+r; vx=-vx; } if(x>ox+NC*2*r-r){ x=ox+NC*2*r-r; vx=-vx; } if(y<oy+r) break; var hit=false; for(var k in g){ var p=k.split(",").map(Number), q=pos(p[0],p[1]); if(Math.hypot(q[0]-x,q[1]-y)<r*1.6){ hit=true; break; } } if(hit) break; if(d%24<8){ c.beginPath(); c.arc(x,y,3,0,7); c.fill(); } } c.restore(); }
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H); shake=Math.max(0,shake-dt); c.save(); if(shake>0) c.translate((Math.random()-.5)*shake*26,(Math.random()-.5)*shake*16);
    c.save(); c.fillStyle="rgba(10,5,30,.35)"; c.fillRect(ox,0,NC*2*r,api.H); c.restore();
    var ly=gunY()-r*2.6; c.save(); c.strokeStyle="rgba(255,60,90,.7)"; c.setLineDash([8,8]); c.lineWidth=2; c.beginPath(); c.moveTo(ox,ly); c.lineTo(ox+NC*2*r,ly); c.stroke(); c.restore();
    for(var k in g){ var p=k.split(",").map(Number), q=pos(p[0],p[1]), b=g[k];
      if(b.t===-4){ c.save(); var bg_=c.createRadialGradient(q[0]-r*.3,q[1]-r*.3,r*.1,q[0],q[1],r); bg_.addColorStop(0,"#6b7280"); bg_.addColorStop(1,"#111827"); c.fillStyle=bg_; c.beginPath(); c.arc(q[0],q[1],r*.98,0,7); c.fill(); c.font=Math.round(r*1.15)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("💣",q[0],q[1]+1);
        c.globalAlpha=.4+.4*Math.sin(t/140); c.strokeStyle="#f97316"; c.lineWidth=2; c.beginPath(); c.arc(q[0],q[1],r*1.02,0,7); c.stroke(); c.restore(); continue; }
      var wb=1+Math.sin(t/420+p[0]*.7+p[1])*.025, qx=q[0], qy=q[1];
      if(jig){ var je=(performance.now()-jig.t0)/1000; if(je<.6){ var jd=Math.hypot(qx-jig.x,qy-jig.y)/(r*2); if(jd>0&&jd<4){ var ja=Math.exp(-jd*.8)*Math.sin(je*28)*Math.exp(-je*7)*r*.35; qx+=(qx-jig.x)/(jd*r*2)*ja; qy+=(qy-jig.y)/(jd*r*2)*ja; } } else jig=null; }
      at.draw(c,b.t<0?"stone":COLS[b.t],qx,qy,r*2.05*wb);
      if(b.st) at.ds(c,"bstar",q[0],q[1],r*1.1,.9+.1*Math.sin(t/200)); }
    if(fly){ var steps=4; for(var s=0;s<steps;s++){ fly.x+=fly.vx*dt/steps; fly.y+=fly.vy*dt/steps; if(fly.x<ox+r){ fly.x=ox+r; fly.vx=-fly.vx; SND.play("tick"); } if(fly.x>ox+NC*2*r-r){ fly.x=ox+NC*2*r-r; fly.vx=-fly.vx; SND.play("tick"); }
        var hit=fly.y<oy+r; if(fly.t===-3){ for(var k3 in g){ var p3=k3.split(",").map(Number), q3=pos(p3[0],p3[1]); if(Math.hypot(q3[0]-fly.x,q3[1]-fly.y)<r*1.7){ pops.push({x:q3[0],y:q3[1],t:g[k3].t,t0:t}); delete g[k3]; score+=10; } } if(fly.y<oy){ fly=null; SND.play("combo"); dropFloating(); after(); break; } continue; }
        if(!hit) for(var k2 in g){ var p2=k2.split(",").map(Number), q2=pos(p2[0],p2[1]); if(Math.hypot(q2[0]-fly.x,q2[1]-fly.y)<r*1.75){ hit=true; break; } }
        if(hit){ var f=fly; fly=null; if(f.t===-2){ var s2=snap(f.x,f.y), best=null; nbrs(s2[0],s2[1]).forEach(function(n){ var b=g[key(n[0],n[1])]; if(b&&b.t>=0&&best==null) best=b.t; }); land(f.x,f.y,best==null?pick():best); } else land(f.x,f.y,f.t); break; } }
      if(fly) at.ds(c,fly.t===-2?"b_rb":fly.t===-3?"b_fire":COLS[fly.t],fly.x,fly.y,r*2.05,null,fly.t===-3?t/120:0); }
    falling=falling.filter(function(f){ f.vy+=1400*dt; f.x+=f.vx*dt; f.y+=f.vy*dt;
      if(!f.b&&f.y>api.H-r*1.2&&f.vy>0){ f.b=1; f.vy=-f.vy*.38; f.vx*=.6; try{ api.fx.burst(f.x,api.H-r*1.2,"#fde047",5); }catch(e){} } /* v104: gire bulbule neeche takra kar uchhalte + chingari */ at.ds(c,f.t<0?"stone":COLS[f.t],f.x,f.y,r*2,.85); return f.y<api.H+40; });
    pops=pops.filter(function(p){ var now_=performance.now(), k=p.chain?(now_-p.t0)/350:(t-p.t0)/350; if(k>=1) return false; if(k<0){ at.draw(c,p.t<0?"stone":COLS[p.t],p.x,p.y,r*2.05*(1+.06*Math.sin(now_/30))); return true; }
      if(k<.18&&p.t>=0) at.draw(c,COLS[p.t],p.x,p.y,r*2.05*(1+k*1.6)); if(p.chain&&!p.snd){ p.snd=1; try{ SND.play("pop"); }catch(e){} } at.ds(c,"burst",p.x,p.y,r*(2+k*2),1-k); return true; });
    if(aim!=null&&!fly) guide(c,aim);
    var gx=gunX(), gy=gunY(); at.ds(c,"cannon",gx,gy+r*.2,r*3.4,null,aim!=null?aim+Math.PI/2:0);
    if(!fly){ var nm=special==="rb"?"b_rb":special==="fire"?"b_fire":COLS[cur.t]; at.draw(c,nm,gx,gy,r*1.9); }
    at.draw(c,COLS[nxt.t],gx+r*3.6,gy+r*.6,r*1.3); c.save(); c.font="800 11px system-ui"; c.fillStyle="#fff"; c.textAlign="center"; c.fillText(L("agla","next"),gx+r*3.6,gy+r*2); c.restore();
    parts=parts.filter(function(o){ o.vy+=500*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.l-=dt*1.8; if(o.l<=0) return false; c.save(); c.globalAlpha=o.l; c.fillStyle=o.c; c.beginPath(); c.arc(o.x,o.y,1.5+o.l*2.5,0,7); c.fill(); c.restore(); return true; });
    texts=texts.filter(function(o){ o.y-=45*dt; o.a-=dt*.9; if(o.a<=0) return false; c.save(); c.globalAlpha=Math.min(1,o.a*1.6); c.font="900 17px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(o.t,o.x,o.y); c.fillStyle="#fde68a"; c.fillText(o.t,o.x,o.y); c.restore(); return true; });
    c.restore(); });
  hud();
  return {hint:function(){ guideLong=Math.max(guideLong,1); SND.play("tick"); A.toast(L("🎯 Agla shot lambi line ke saath","🎯 Next shot has a long guide")); }, resize:layout, wrap:api.w};
}
var GAME=null;
A.games.bsh={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"bsh",key:"asb_bsh",n:"Bubble Shooter",cls:"bshw",e:"🫧",color:"#06b6d4",logo:"/brand/bsh_logo.webp",bg:"/brand/bsh_bg.webp",start:start,
  tag:"🫧 "+K.L("Ek rang ke 3 milao, phoot do!","Match 3 of a colour and pop!"),
  how:[K.L("Screen par ungli rakho aur ghumao — dotted line nishana dikhati hai. Ungli uthao = shot.","Touch and drag to aim — the dotted line shows the path. Lift to shoot."),
       K.L("Ek hi rang ke 3 ya zyada jude = phoot. Upar se latakne wale bach gaye to gir jaate hain (zyada score).","3+ of the same colour pop; bubbles left hanging fall for bonus points."),
       K.L("Har kuch shot par chhat neeche aati hai — laal line tak pahunche to haar.","Every few shots the ceiling drops — reach the red line and you lose."),
       K.L("💣 Bomb bubble ke paas phodo = dhamaka. ⭐ Sitaare wale bubble = +100. Lagataar phodo = ⚡ COMBO.","💣 Pop next to a bomb for a blast. ⭐ Star bubbles = +100. Pop in a row for ⚡ COMBO."),
       K.L("🌈 kisi bhi rang se mil jaata hai · 🔥 raaste ke sab jala deta hai · 🔄 agla bubble badlo.","🌈 matches any colour · 🔥 burns its path · 🔄 swap with next.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
