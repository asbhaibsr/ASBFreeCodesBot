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
  var tiles=[], tray=[], hist=[], done=false, used=0, BO=api.bo({undo:2,mix:2,back:1}), score=0, fx=[];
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
  take=take.slice(0,need); take.forEach(function(s,i){ tiles.push({x:s.x,y:s.y,z:s.z,n:bag[i],id:i}); });
  var cell, ox, oy, trayY, tsz;
  function layout(){ cell=Math.min((api.W-20)/COLS,(api.H-110)/ROWS); ox=(api.W-cell*COLS)/2; oy=8; trayY=oy+cell*ROWS+14; tsz=Math.min((api.W-24)/7,cell*1.05); }
  layout();
  function covered(tl){ for(var i=0;i<tiles.length;i++){ var o=tiles[i]; if(o===tl||o.z<=tl.z) continue; if(Math.abs(o.x-tl.x)<.98&&Math.abs(o.y-tl.y)<.98) return true; } return false; }
  function hud(){ api.hud([["Level",api.lv],[L("Bache","Left"),tiles.length+tray.length],["Score",score]]);
    api.boosters([{k:"undo",e:"↩",n:"Undo",c:BO.undo,fn:function(){ if(done||!hist.length||BO.undo<=0) return; var h=hist.pop(); tiles=h.t; tray=h.r; BO.undo--; used++; SND.play("slide"); hud(); }},
      {k:"mix",e:"🔀",n:L("Milao","Shuffle"),c:BO.mix,fn:function(){ if(done||BO.mix<=0) return; var ns=tiles.map(function(t){ return t.n; }); for(var q=ns.length-1;q>0;q--){ var j3=Math.floor(Math.random()*(q+1)), t3=ns[q]; ns[q]=ns[j3]; ns[j3]=t3; } tiles.forEach(function(t,i){ t.n=ns[i]; }); BO.mix--; used++; SND.play("whoosh"); hud(); }},
      {k:"back",e:"⬆",n:L("3 wapas","Pull 3"),c:BO.back,fn:function(){ if(done||BO.back<=0||!tray.length) return; var top=Math.max.apply(null,tiles.map(function(t){ return t.z; }).concat([0]))+1;
        tray.splice(0,3).forEach(function(n,i){ tiles.push({x:1.5+i*2,y:ROWS-1,z:top,n:n,id:1000+Math.random()}); }); BO.back--; used++; SND.play("whoosh"); hud(); }}]); }
  function pick(tl){ if(done) return; hist.push({t:tiles.map(function(t){ return {x:t.x,y:t.y,z:t.z,n:t.n,id:t.id}; }),r:tray.slice()}); if(hist.length>15) hist.shift();
    tiles.splice(tiles.indexOf(tl),1); var at2=tray.length; for(var i=tray.length-1;i>=0;i--) if(tray[i]===tl.n){ at2=i+1; break; } tray.splice(at2,0,tl.n);
    fx.push({n:tl.n,x:ox+tl.x*cell+cell/2,y:oy+tl.y*cell+cell/2,t0:performance.now(),to:at2}); SND.play("click"); SND.vib(8);
    var c3=tray.filter(function(n){ return n===tl.n; }).length;
    if(c3>=3){ setTimeout(function(){ var k2=0; tray=tray.filter(function(n){ if(n===tl.n&&k2<3){ k2++; return false; } return true; }); score+=30; SND.play("pop"); SND.play("combo"); hud(); fin(); },220); }
    else if(tray.length>=7){ done=true; setTimeout(function(){ api.lose(L("Patti bhar gayi","The tray is full")); },500); }
    hud(); }
  function fin(){ if(!tiles.length&&!tray.length){ done=true; setTimeout(function(){ api.win(used===0?3:used<=2?2:1,score+100); },400); } }
  api.cv.addEventListener("pointerdown",function(e){ var p=api.pt(e), cand=tiles.filter(function(t){ var x=ox+t.x*cell, y=oy+t.y*cell; return p[0]>=x&&p[0]<=x+cell&&p[1]>=y&&p[1]<=y+cell; }).sort(function(a,b){ return b.z-a.z; });
    if(cand.length){ if(covered(cand[0])){ SND.play("bad"); return; } pick(cand[0]); } });
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    tiles.slice().sort(function(a,b){ return a.z-b.z||a.y-b.y; }).forEach(function(tl){ var x=ox+tl.x*cell, y=oy+tl.y*cell-tl.z*3, cv=covered(tl);
      c.save(); c.fillStyle="rgba(0,0,0,.35)"; c.fillRect(x+4,y+6,cell-4,cell-4); at.draw(c,"tile",x+cell/2,y+cell/2,cell,cell); at.ds(c,tl.n,x+cell/2,y+cell/2-2,cell*.62);
      if(cv){ c.fillStyle="rgba(20,10,40,.45)"; c.fillRect(x+3,y+3,cell-6,cell-6); }
      if(tl.hl&&t-tl.hl<1500){ c.strokeStyle="rgba(253,224,71,"+(.6+.4*Math.sin(t/90))+")"; c.lineWidth=4; c.strokeRect(x+2,y+2,cell-4,cell-4); } c.restore(); });
    /* patti */ var tw=tsz*7+12, tx=(api.W-tw)/2; c.save(); c.fillStyle="rgba(60,30,10,.85)"; c.fillRect(tx,trayY,tw,tsz+12); c.strokeStyle="#f59e0b"; c.lineWidth=3; c.strokeRect(tx,trayY,tw,tsz+12);
    for(var i=0;i<7;i++){ c.fillStyle="rgba(255,255,255,.08)"; c.fillRect(tx+6+i*tsz+2,trayY+6,tsz-4,tsz); }
    tray.forEach(function(n,i){ var x=tx+6+i*tsz, y=trayY+6; at.draw(c,"tile",x+tsz/2,y+tsz/2,tsz-4,tsz-4); at.ds(c,n,x+tsz/2,y+tsz/2-2,tsz*.6); });
    if(tray.length>=5){ c.strokeStyle="rgba(239,68,68,"+(.5+.5*Math.sin(t/120))+")"; c.lineWidth=4; c.strokeRect(tx,trayY,tw,tsz+12); } c.restore();
    fx=fx.filter(function(f){ var k=(t-f.t0)/200; if(k>=1) return false; var x2=tx+6+f.to*tsz+tsz/2, y2=trayY+6+tsz/2; at.ds(c,f.n,f.x+(x2-f.x)*k,f.y+(y2-f.y)*k,tsz*.6); return true; }); });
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
       K.L("↩ Undo · 🔀 Milao (tile badlo) · ⬆ patti ke 3 wapas board par. Bina madad = 3 ⭐.","↩ Undo · 🔀 Shuffle · ⬆ pull 3 back. No help = 3 ⭐.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start}};
})();
