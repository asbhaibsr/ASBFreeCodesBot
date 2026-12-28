/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🀄 Tile Master (v71) — tahon (layers) me rakhe tile. Sirf upar wala (jis par kuch na ho) tap hota hai → neeche ki patti (7 jagah).
   Patti me 3 ek jaise = gayab. Patti bhar gayi = haar. Booster: ↩ Undo, 🔀 Milao, ⬆ 3 wapas. Data sirf phone: "asb_tm". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"apple":[0,0,135,150],"mango":[137,0,126,150],"grape":[265,0,136,150],"orange":[403,0,126,150],"kiwi":[531,0,150,148],"straw":[683,0,123,150],"bomb":[808,0,126,150],"rocket":[0,152,105,150],"rainbow":[107,152,139,150],"ice":[248,152,137,150],"box":[387,152,141,150],"boom":[530,152,137,150],"tile":[669,152,150,149],"tile2":[821,152,150,147],"cherry":[0,304,150,145],"leaf":[152,304,150,145],"star":[304,304,150,139],"heart":[456,304,150,125],"diamond":[608,304,150,126],"flower":[760,304,150,140],"mush":[0,451,150,144],"bell":[152,451,143,150],"crown":[297,451,150,123],"fish":[449,451,150,119],"carrot":[601,451,144,150],"cake":[747,451,137,150],"note":[0,603,150,141],"moon":[152,603,148,150],"sun":[302,603,150,143],"shell":[454,603,150,133],"fly":[606,603,150,122]};
var ICONS=["cherry","leaf","star","heart","diamond","flower","mush","bell","crown","fish","carrot","cake","note","moon","sun","shell","fly","apple","grape","orange","kiwi","straw","mango"];
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_fruit.webp?v=1",F), SND=api.SND, L=api.L, R=api.rng;
  var types=Math.min(15,4+Math.floor(lv/2)), sets=Math.min(3,1+Math.floor(lv/9)), layers=Math.min(5,2+Math.floor(lv/5)), COLS=Math.max(4,Math.min(7,Math.ceil(Math.sqrt(types*sets*3*.8)))), ROWS=COLS+1;
  var tiles=[], tray=[], hist=[], done=false, used=0, BO=api.bo({undo:2,mix:2,back:1,slot:0}), score=0, fx=[];
  /* v95 round 3: ⛓ L8+ zanjeer wale tile (pehla tap zanjeer todta hai) · ➕ Jagah booster (patti me 8vi jagah) · ⚡ jaldi jaldi 3 milao = COMBO ·
     🌟 L5+ ek sunehri kism (uski teen = +100) · tootne par chingaari, ginti udti hai, dabaane par tile dabta hai */
  var TRAY=7, picks=0, lastClr=-9, combo=0, burst=[], texts=[], goldN=null;
  var pool=ICONS.slice(); for(var k=pool.length-1;k>0;k--){ var j=Math.floor(R()*(k+1)), t=pool[k]; pool[k]=pool[j]; pool[j]=t; } pool=pool.slice(0,types);
  var bag=[]; pool.forEach(function(n){ for(var s=0;s<sets*3;s++) bag.push(n); });
  for(k=bag.length-1;k>0;k--){ j=Math.floor(R()*(k+1)); t=bag[k]; bag[k]=bag[j]; bag[j]=t; }
  /* jagah: har tah ki grid aadhe khaane se khiski hui */
  var slots=[]; for(var z=0;z<layers;z++){ var off=z%2?.5:0, cw=COLS-(z%2?1:0)-Math.floor(z/2), rh=ROWS-(z%2?1:0)-Math.floor(z/2), sx=(COLS-cw)/2, sy=(ROWS-rh)/2;
    for(var y=0;y<rh;y++) for(var x=0;x<cw;x++) slots.push({x:sx+x+(z%2?0:0),y:sy+y,z:z}); }
  /* neeche wali tah zyada bhari */
  slots.sort(function(a,b){ return a.z-b.z||R()-.5; });
  var perZ={}; slots.forEach(function(s){ perZ[s.z]=(perZ[s.z]||0)+1; });
  var take=[], need=bag.length, zs=Object.keys(perZ).map(Number);
  zs.forEach(function(zz){ var n=Math.round(need*(zz===0?.4:.6/(layers-1))); var cand=slots.filter(function(s){ return s.z===zz; }); for(var q=cand.length-1;q>0;q--){ var j2=Math.floor(R()*(q+1)), t2=cand[q]; cand[q]=cand[j2]; cand[j2]=t2; } take=take.concat(cand.slice(0,n)); });
  while(take.length<need){ var rest=slots.filter(function(s){ return take.indexOf(s)<0; }); if(!rest.length) break; take.push(rest[Math.floor(R()*rest.length)]); }
  take=take.slice(0,need); take.forEach(function(s,i){ tiles.push({x:s.x,y:s.y,z:s.z,n:bag[i],id:i,lock:lv>=8&&R()<Math.min(.22,.08+lv*.005)?1:0}); });
  if(lv>=5) goldN=pool[Math.floor(R()*pool.length)];
  var cell, ox, oy, trayY, tsz, TP=[];
  function layout(){ cell=Math.min((api.W-20)/COLS,(api.H-110)/ROWS); ox=(api.W-cell*COLS)/2; oy=8; trayY=oy+cell*ROWS+14; tsz=Math.min((api.W-24)/(typeof TRAY==="number"?TRAY:7),cell*1.05); }
  layout();
  function covered(tl){ for(var i=0;i<tiles.length;i++){ var o=tiles[i]; if(o===tl||o.z<=tl.z) continue; if(Math.abs(o.x-tl.x)<.98&&Math.abs(o.y-tl.y)<.98) return true; } return false; }
  function hud(){ api.hud([["Level",api.lv],[L("Bache","Left"),tiles.length+tray.length],["Score",score]]);
    api.boosters([{k:"undo",e:"↩",n:"Undo",c:BO.undo,fn:function(){ if(done||!hist.length||BO.undo<=0) return; var h=hist.pop(); tiles=h.t; tray=h.r; BO.undo--; used++; SND.play("slide"); hud(); }},
      {k:"mix",e:"🔀",n:L("Milao","Shuffle"),c:BO.mix,fn:function(){ if(done||BO.mix<=0) return; var ns=tiles.map(function(t){ return t.n; }); for(var q=ns.length-1;q>0;q--){ var j3=Math.floor(Math.random()*(q+1)), t3=ns[q]; ns[q]=ns[j3]; ns[j3]=t3; } tiles.forEach(function(t,i){ t.n=ns[i]; }); BO.mix--; used++; SND.play("whoosh"); hud(); }},
      {k:"back",e:"⬆",n:L("3 wapas","Pull 3"),c:BO.back,fn:function(){ if(done||BO.back<=0||!tray.length) return; var top=Math.max.apply(null,tiles.map(function(t){ return t.z; }).concat([0]))+1;
        tray.splice(0,3).forEach(function(n,i){ tiles.push({x:1.5+i*2,y:ROWS-1,z:top,n:n,id:1000+Math.random()}); }); BO.back--; used++; SND.play("whoosh"); hud(); }},
      {k:"slot",e:"➕",n:L("Jagah","Slot"),c:BO.slot,on:TRAY>7,fn:function(){ if(done||BO.slot<=0||TRAY>7) return; BO.slot--; TRAY=8; used++; layout(); SND.play("coin"); A.toast("➕ "+L("Patti me 8vi jagah!","8th tray slot!")); hud(); }}]); }
  function pick(tl){ if(done) return; if(tl.lock){ tl.lock=0; tl.sh=performance.now(); SND.play("clang"); SND.vib(20); for(var q=0;q<8;q++) burst.push({x:ox+tl.x*cell+cell/2,y:oy+tl.y*cell+cell/2,vx:(Math.random()-.5)*300,vy:-Math.random()*260,l:1,c:"#cbd5e1"}); return; }
    picks++; tl.dn=performance.now(); hist.push({t:tiles.map(function(t){ return {x:t.x,y:t.y,z:t.z,n:t.n,id:t.id,lock:t.lock}; }),r:tray.slice()}); if(hist.length>15) hist.shift();
    tiles.splice(tiles.indexOf(tl),1); var at2=tray.length; for(var i=tray.length-1;i>=0;i--) if(tray[i]===tl.n){ at2=i+1; break; } tray.splice(at2,0,tl.n);
    fx.push({n:tl.n,x:ox+tl.x*cell+cell/2,y:oy+tl.y*cell+cell/2,t0:performance.now(),to:at2}); SND.play("click"); SND.vib(8);
    var c3=tray.filter(function(n){ return n===tl.n; }).length;
    if(c3>=3){ setTimeout(function(){ var tw=tsz*TRAY+12, tx=(api.W-tw)/2, k2=0, idx=[]; tray.forEach(function(n,i){ if(n===tl.n&&idx.length<3) idx.push(i); });
        idx.forEach(function(i){ for(var q=0;q<9;q++) burst.push({x:tx+6+i*tsz+tsz/2,y:trayY+6+tsz/2,vx:(Math.random()-.5)*340,vy:-Math.random()*300-60,l:1,c:tl.n===goldN?"#facc15":"#fff7ae"}); });
        tray=tray.filter(function(n){ if(n===tl.n&&k2<3){ k2++; return false; } return true; });
        if(picks-lastClr<=3){ combo++; } else combo=1; lastClr=picks; var add=30+(combo>=2?combo*15:0)+(tl.n===goldN?100:0); score+=add;
        texts.push({x:api.W/2,y:trayY-10,t:(tl.n===goldN?"🌟 ":"")+"+"+add+(combo>=2?" ⚡x"+combo:""),a:1});
        SND.play("pop"); SND.play(tl.n===goldN?"star":"combo"); hud(); fin(); },220); }
    else if(tray.length>=TRAY){ done=true; setTimeout(function(){ api.lose(L("Patti bhar gayi","The tray is full")); },500); }
    hud(); }
  function fin(){ if(!tiles.length&&!tray.length){ done=true; setTimeout(function(){ api.win(used===0?3:used<=2?2:1,score+100); },400); } }
  api.cv.addEventListener("pointerdown",function(e){ var p=api.pt(e), cand=tiles.filter(function(t){ var x=ox+t.x*cell, y=oy+t.y*cell; return p[0]>=x&&p[0]<=x+cell&&p[1]>=y&&p[1]<=y+cell; }).sort(function(a,b){ return b.z-a.z; });
    if(cand.length){ if(covered(cand[0])){ SND.play("bad"); return; } pick(cand[0]); } });
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    tiles.slice().sort(function(a,b){ return a.z-b.z||a.y-b.y; }).forEach(function(tl){ var x=ox+tl.x*cell, y=oy+tl.y*cell-tl.z*3, cv=covered(tl), sh=tl.sh&&t-tl.sh<260?Math.sin((t-tl.sh)/22)*4:0;
      c.save(); c.translate(sh,0); c.fillStyle="rgba(0,0,0,.35)"; c.fillRect(x+4,y+6,cell-4,cell-4); at.draw(c,"tile",x+cell/2,y+cell/2,cell,cell);
      if(tl.n===goldN&&!cv){ c.save(); c.globalAlpha=.35+.2*Math.sin(t/200+tl.id); c.fillStyle="#fde047"; c.fillRect(x+4,y+4,cell-8,cell-8); c.restore(); }
      at.ds(c,tl.n,x+cell/2,y+cell/2-2,cell*.62);
      if(tl.lock){ c.save(); c.globalAlpha=.85; c.strokeStyle="#64748b"; c.lineWidth=Math.max(3,cell*.07); c.beginPath(); c.moveTo(x+4,y+4); c.lineTo(x+cell-4,y+cell-4); c.moveTo(x+cell-4,y+4); c.lineTo(x+4,y+cell-4); c.stroke(); c.font=Math.round(cell*.34)+"px serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("⛓",x+cell*.78,y+cell*.22); c.restore(); }
      if(cv){ c.fillStyle="rgba(20,10,40,.5)"; c.fillRect(x+3,y+3,cell-6,cell-6); }
      if(tl.hl&&t-tl.hl<1500){ c.strokeStyle="rgba(253,224,71,"+(.6+.4*Math.sin(t/90))+")"; c.lineWidth=4; c.strokeRect(x+2,y+2,cell-4,cell-4); } c.restore(); });
    /* patti */ var tw=tsz*TRAY+12, tx=(api.W-tw)/2; c.save(); c.fillStyle="rgba(60,30,10,.85)"; c.fillRect(tx,trayY,tw,tsz+12); c.strokeStyle="#f59e0b"; c.lineWidth=3; c.strokeRect(tx,trayY,tw,tsz+12);
    for(var i=0;i<TRAY;i++){ c.fillStyle=i===7?"rgba(34,197,94,.25)":"rgba(255,255,255,.08)"; c.fillRect(tx+6+i*tsz+2,trayY+6,tsz-4,tsz); }
    var flyTo={}; fx.forEach(function(f){ if(t-f.t0<240) flyTo[f.to]=1; });
    tray.forEach(function(n,i){ if(flyTo[i]) return; var x=tx+6+i*tsz, y=trayY+6, P=TP[i]; if(P==null) P=TP[i]=x; P+=(x-P)*Math.min(1,dt*18); TP[i]=P; at.draw(c,"tile",P+tsz/2,y+tsz/2,tsz-4,tsz-4); at.ds(c,n,P+tsz/2,y+tsz/2-2,tsz*.6); });
    if(tray.length>=TRAY-2){ c.strokeStyle="rgba(239,68,68,"+(.5+.5*Math.sin(t/120))+")"; c.lineWidth=4; c.strokeRect(tx,trayY,tw,tsz+12); } c.restore();
    burst=burst.filter(function(o){ o.vy+=700*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.l-=dt*1.5; if(o.l<=0) return false; c.save(); c.globalAlpha=o.l; c.fillStyle=o.c; c.beginPath(); c.arc(o.x,o.y,2+o.l*3,0,7); c.fill(); c.restore(); return true; });
    texts=texts.filter(function(o){ o.y-=50*dt; o.a-=dt*.9; if(o.a<=0) return false; c.save(); c.globalAlpha=Math.min(1,o.a*1.6); c.font="900 20px system-ui"; c.textAlign="center"; c.lineWidth=4; c.strokeStyle="rgba(0,0,0,.6)"; c.strokeText(o.t,o.x,o.y); c.fillStyle="#fde68a"; c.fillText(o.t,o.x,o.y); c.restore(); return true; });
    /* v104: tile ghoomti hui chaap (arc) me patti tak udti hai, pahunch kar dab jaati hai (Tile Master jaisa) */
    fx=fx.filter(function(f){ var k=(t-f.t0)/240; if(k>=1) return false; var e=1-Math.pow(1-k,3), x2=tx+6+f.to*tsz+tsz/2, y2=trayY+6+tsz/2, xx=f.x+(x2-f.x)*e, yy=f.y+(y2-f.y)*e-Math.sin(k*Math.PI)*cell*.6, sz=cell+(tsz-cell)*e;
      c.save(); c.translate(xx,yy); c.rotate(Math.sin(k*Math.PI)*.25); c.fillStyle="rgba(0,0,0,.25)"; c.fillRect(-sz/2+3,-sz/2+6,sz-4,sz-4); at.draw(c,"tile",0,0,sz-4,sz-4); at.ds(c,f.n,0,-2,sz*.6); c.restore(); return true; }); });
  hud();
  return {hint:function(){ var free=tiles.filter(function(t){ return !covered(t); }), best=null;
      free.forEach(function(t){ var inT=tray.filter(function(n){ return n===t.n; }).length, fr=free.filter(function(o){ return o.n===t.n; }).length; var sc=inT*3+fr; if(!best||sc>best.s) best={t:t,s:sc}; });
      if(best){ best.t.hl=performance.now(); SND.play("tick"); } }, resize:layout, wrap:api.w};
}
var GAME=null;
A.games.tm={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"tm",key:"asb_tm",n:"Tile Master",cls:"tmw",e:"🀄",color:"#16a34a",logo:"/brand/tm_logo.webp",bg:"/brand/tm_bg.webp",start:start,
  tag:"🀄 "+K.L("3 ek jaise tile patti me = gayab","3 matching tiles in the tray vanish"),
  how:[K.L("Sirf wo tile tap hota hai jiske upar koi tile na ho (dhundhle wale dabe hue hain).","Only uncovered tiles can be tapped (dim ones are covered)."),
       K.L("Tap kiya tile neeche ki patti me jaata hai. 3 ek jaise = gayab.","Tapped tiles go to the tray. 3 of a kind vanish."),
       K.L("Patti me 7 jagah — bhar gayi to haar. Sab tile saaf = jeet.","The tray holds 7 — fill it and you lose. Clear all to win."),
       K.L("⛓ L8 se zanjeer wale tile — pehla tap zanjeer todta hai. 🌟 Sunehri kism ki teen = +100. ➕ Jagah = patti me 8vi jagah.","⛓ From L8 chained tiles need a tap to break. 🌟 Three golden tiles = +100. ➕ Slot adds an 8th tray space."),
       K.L("↩ Undo · 🔀 Milao (tile badlo) · ⬆ patti ke 3 wapas board par. Bina madad = 3 ⭐.","↩ Undo · 🔀 Shuffle · ⬆ pull 3 back. No help = 3 ⭐.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
