/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🍉 Phal Dhamaka (v71) — match-3. Blueprint ke 3 game ek me: Fruit Blast + Mithai Match + Animal/Jungle Match (bas skin alag).
   Do saath wale phal badlo → 3+ ek line = toot. 4 = 🚀 rocket (poori line), L/T = 💣 bomb (3x3), 5 = 🌈 rainbow (us rang ke sab).
   Level: target (kuch phal todo) limited moves me; aage barf (ice) aur lakdi ke dabbe. Booster: 💣 🚀 🌈 (tap karke lagao).
   Levels kabhi khatam nahi (seed se banta hai). Data sirf phone: localStorage "asb_fb". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
var F={"apple":[0,0,135,150],"mango":[137,0,126,150],"grape":[265,0,136,150],"orange":[403,0,126,150],"kiwi":[531,0,150,148],"straw":[683,0,123,150],"bomb":[808,0,126,150],"rocket":[0,152,105,150],"rainbow":[107,152,139,150],"ice":[248,152,137,150],"box":[387,152,141,150],"boom":[530,152,137,150],"tile":[669,152,150,149],"tile2":[821,152,150,147],"cherry":[0,304,150,145],"leaf":[152,304,150,145],"star":[304,304,150,139],"heart":[456,304,150,125],"diamond":[608,304,150,126],"flower":[760,304,150,140],"mush":[0,451,150,144],"bell":[152,451,143,150],"crown":[297,451,150,123],"fish":[449,451,150,119],"carrot":[601,451,144,150],"cake":[747,451,137,150],"note":[0,603,150,141],"moon":[152,603,148,150],"sun":[302,603,150,143],"shell":[454,603,150,133],"fly":[606,603,150,122]};
var SK=[{n:"Phal",ic:"/brand/fb_icon.webp",bg:"/brand/fb_bg.webp",set:["apple","mango","grape","orange","kiwi","straw"]},
        {n:"Mithai",ic:"/brand/fb_icon.webp",bg:"/brand/s32bg_shbg_sweet.webp",set:["cherry","cake","heart","star","diamond","crown"]},
        {n:"Jungle",ic:"/brand/fb_icon.webp",bg:"/brand/s32bg_path_jungle.webp",set:["leaf","flower","mush","carrot","fish","fly"]}];
function start(api,lv){ var K=window.AGK, at=K.atlas("/brand/ag_fruit.webp?v=1",F), R=api.rng, SND=api.SND, L=api.L, sk=SK.indexOf(api.skin)>=0?api.skin:SK[0];
  var C=Math.min(6,4+Math.floor((lv+2)/6)), N=8, M=8, moves=Math.max(14,30-Math.floor(lv/8)), goalK=Math.floor(R()*C), goalN=12+Math.min(40,lv*2), got=0, score=0;
  var iceN=lv>=4?Math.min(14,Math.floor(lv/3)):0, boxN=lv>=8?Math.min(10,Math.floor((lv-4)/4)):0;
  /* v94 round 3: 🌰 akhrot neeche tak laao (har 3rd level 6 ke baad) · 🟫 keechad (15 ke baad) har chaal par phailta hai jab tak uske paas match na ho */
  var nutN=(lv>=6&&lv%3===0)?Math.min(4,1+Math.floor(lv/12)):0, nutGot=0, nutOut=0, mudN=lv>=15?Math.min(8,2+Math.floor((lv-15)/5)):0, mud=[], mudHit=false;
  var g=[], ice=[], box=[], busy=false, sel=null, fx=[], tool=null, BO=api.bo({bomb:1+(lv%5===0?1:0),rocket:1,rainbow:lv>=3?1:0}), hintT=0, hintM=null, last=performance.now();
  function at_(x,y){ return x>=0&&y>=0&&x<N&&y<M; }
  function mk(x,y){ var t; do{ t=Math.floor(R()*C); }while(x>=2&&g[y][x-1]&&g[y][x-2]&&g[y][x-1].t===t&&g[y][x-2].t===t||y>=2&&g[y-1][x]&&g[y-2][x]&&g[y-1][x].t===t&&g[y-2][x].t===t); return {t:t,sp:null,x:x,y:y,dy:0,a:1}; }
  for(var y=0;y<M;y++){ g.push([]); ice.push([]); box.push([]); mud.push([]); for(var x=0;x<N;x++){ g[y].push(null); ice[y].push(0); box[y].push(0); mud[y].push(0); } }
  for(y=0;y<M;y++) for(x=0;x<N;x++) g[y][x]=mk(x,y);
  for(var i=0;i<iceN;i++) ice[Math.floor(R()*M)][Math.floor(R()*N)]=1;
  for(i=0;i<boxN;i++){ var bx=Math.floor(R()*N), by=2+Math.floor(R()*(M-2)); box[by][bx]=2; g[by][bx]=null; }
  for(i=0;i<mudN;i++){ var mx=Math.floor(R()*N), my=M-1-Math.floor(R()*3); if(!box[my][mx]){ mud[my][mx]=1; g[my][mx]=null; } }
  function nutDrop(){ if(nutOut>=nutN) return; var cols=[]; for(var x=0;x<N;x++) if(g[0][x]&&!g[0][x].sp&&g[0][x].t>=0&&!box[0][x]&&!mud[0][x]) cols.push(x); if(!cols.length) return; var cx=cols[Math.floor(R()*cols.length)]; g[0][cx]={t:-2,nut:1,sp:null,x:cx,y:0,dy:-1,a:1}; nutOut++; }
  if(nutN) nutDrop();
  var mudLeft=function(){ var n=0; for(var y=0;y<M;y++) for(var x=0;x<N;x++) n+=mud[y][x]; return n; };
  var iceLeft=function(){ var n=0; for(var y=0;y<M;y++) for(var x=0;x<N;x++) n+=ice[y][x]; return n; };
  var cell, ox, oy;
  function layout(){ cell=Math.floor(Math.min((api.W-12)/N,(api.H-12)/M)); ox=(api.W-cell*N)/2; oy=(api.H-cell*M)/2; }
  layout();
  function hud(){ var H=[[L("Chaal","Moves"),moves],["🎯 "+goalN,Math.max(0,goalN-got)]]; if(iceN) H.push([L("Barf","Ice"),iceLeft()]); if(nutN) H.push(["🌰",nutGot+"/"+nutN]); if(mudN) H.push(["🟫",mudLeft()]); H.push(["Score",score]); api.hud(H);
    api.boosters([{k:"bomb",e:"💣",n:"Bomb",c:BO.bomb,on:tool==="bomb",fn:function(){ use("bomb"); }},{k:"rocket",e:"🚀",n:"Rocket",c:BO.rocket,on:tool==="rocket",fn:function(){ use("rocket"); }},{k:"rainbow",e:"🌈",n:"Rainbow",c:BO.rainbow,on:tool==="rainbow",fn:function(){ use("rainbow"); }}]); }
  function use(k){ if(busy) return; if(BO[k]<=0){ A.toast(L("Ye booster khatam — level jeet kar aur milega","Out of this booster — win levels to get more")); return; } tool=tool===k?null:k; hud(); if(tool) A.toast(L("Board par jahan lagana ho wahan tap karo","Tap the board where to use it")); }
  /* matches */
  function find(){ var mark=[], runs=[]; for(var y=0;y<M;y++){ mark.push([]); for(var x=0;x<N;x++) mark[y].push(0); }
    for(y=0;y<M;y++){ var x=0; while(x<N){ var t=g[y][x]&&g[y][x].t, e=x; if(t==null||t<0){ x++; continue; } while(e+1<N&&g[y][e+1]&&g[y][e+1].t===t) e++; if(e-x>=2){ runs.push({h:1,y:y,x0:x,x1:e,t:t}); for(var k=x;k<=e;k++) mark[y][k]=1; } x=e+1; } }
    for(x=0;x<N;x++){ y=0; while(y<M){ var t2=g[y][x]&&g[y][x].t, e2=y; if(t2==null||t2<0){ y++; continue; } while(e2+1<M&&g[e2+1][x]&&g[e2+1][x].t===t2) e2++; if(e2-y>=2){ runs.push({h:0,x:x,y0:y,y1:e2,t:t2}); for(var k2=y;k2<=e2;k2++) mark[k2][x]=1; } y=e2+1; } }
    return {mark:mark,runs:runs}; }
  function pop(x,y,why){ var p=g[y][x]; if(ice[y][x]){ ice[y][x]=0; fx.push({k:"ice",x:x,y:y,t:performance.now()}); }
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var nx=x+d[0], ny=y+d[1]; if(at_(nx,ny)&&box[ny][nx]){ box[ny][nx]--; fx.push({k:"box",x:nx,y:ny,t:performance.now()}); } if(at_(nx,ny)&&mud[ny][nx]&&why!=="mud"){ mud[ny][nx]=0; mudHit=true; fx.push({k:"box",x:nx,y:ny,t:performance.now()}); score+=30; } });
    if(!p||p.nut) return; g[y][x]=null; if(p.t===goalK) got++; score+=10; fx.push({k:"pop",x:x,y:y,t:performance.now(),s:sk.set[p.t]||"boom"});
    if(p.sp==="rocketH"){ for(var i=0;i<N;i++) if(g[y][i]) pop(i,y); fx.push({k:"lineH",y:y,t:performance.now()}); }
    else if(p.sp==="rocketV"){ for(var j=0;j<M;j++) if(g[j][x]) pop(x,j); fx.push({k:"lineV",x:x,t:performance.now()}); }
    else if(p.sp==="bomb"){ for(var a=-1;a<=1;a++) for(var b=-1;b<=1;b++) if(at_(x+a,y+b)&&g[y+b][x+a]) pop(x+a,y+b); fx.push({k:"boom",x:x,y:y,t:performance.now()}); SND.play("thud"); } }
  function popColor(t){ for(var y=0;y<M;y++) for(var x=0;x<N;x++) if(g[y][x]&&g[y][x].t===t) pop(x,y); }
  function resolve(swapA,swapB,chain){ var f=find(); if(!f.runs.length){ return false; }
    /* special banao: 5 = rainbow, L/T = bomb, 4 = rocket */
    var spawn=[]; f.runs.forEach(function(r){ var len=r.h?r.x1-r.x0+1:r.y1-r.y0+1, px, py;
      var cand=[swapA,swapB].filter(function(c){ return c&&(r.h?c.y===r.y&&c.x>=r.x0&&c.x<=r.x1:c.x===r.x&&c.y>=r.y0&&c.y<=r.y1); })[0];
      px=cand?cand.x:(r.h?r.x0+1:r.x); py=cand?cand.y:(r.h?r.y:r.y0+1);
      if(len>=5) spawn.push({x:px,y:py,t:-1,sp:"rainbow"}); else if(len===4) spawn.push({x:px,y:py,t:r.t,sp:r.h?"rocketV":"rocketH"}); });
    for(var y=0;y<M;y++) for(var x=0;x<N;x++){ if(!f.mark[y][x]) continue; var hz=0, vt=0; f.runs.forEach(function(r){ if(r.h&&r.y===y&&x>=r.x0&&x<=r.x1) hz=1; if(!r.h&&r.x===x&&y>=r.y0&&y<=r.y1) vt=1; }); if(hz&&vt&&!spawn.some(function(s){ return s.x===x&&s.y===y; })) spawn.push({x:x,y:y,t:g[y][x].t,sp:"bomb"}); }
    for(y=0;y<M;y++) for(x=0;x<N;x++) if(f.mark[y][x]) pop(x,y);
    spawn.forEach(function(s){ if(!box[s.y][s.x]) g[s.y][s.x]={t:s.t,sp:s.sp,x:s.x,y:s.y,dy:0,a:1}; });
    SND.play(chain>0?"combo":"pop"); if(chain>0) score+=20*chain; SND.vib(12);
    try{ if(spawn.length){ api.fx.shake(.18); api.fx.flash("#fff7d6",.16); } if(chain>=2){ api.fx.shake(.12+chain*.05); api.fx.text(api.W/2,api.H*.3,(chain>=4?"🔥 ":"")+L(["","","Badhiya!","Zabardast!","Kamaal!","Phal Dhamaka!"],["","","Nice!","Great!","Amazing!","Fruit Blast!"])[Math.min(5,chain)],chain>=4?"#fb923c":"#fde047",chain>=4); } }catch(e){} /* v104: bade jod par jhatka, lagaataar combo par shabd */
    return true; }
  function fall(){ for(var x=0;x<N;x++){ var w=M-1; for(var y=M-1;y>=0;y--){ if(box[y][x]||mud[y][x]){ w=y-1; continue; } if(g[y][x]){ if(w!==y){ g[w][x]=g[y][x]; g[w][x].dy-=(w-y); g[y][x]=null; } w--; } }
      for(var k=w;k>=0;k--){ if(box[k][x]||mud[k][x]) continue; var n=mk(x,k); n.dy=-(w+2); g[k][x]=n; } }
    /* 🌰 neeche pahuncha = mil gaya */
    for(var x2=0;x2<N;x2++){ var b=g[M-1][x2]; if(b&&b.nut){ g[M-1][x2]=null; nutGot++; score+=500; fx.push({k:"nut",x:x2,y:M-1,t:performance.now()}); SND.play("star"); api.fx.text(ox+(x2+.5)*cell,oy+(M-1)*cell,"🌰 +1","#fde047",1); } }
    if(nutN&&nutGot+countNuts()<nutN&&R()<.35) nutDrop(); }
  function countNuts(){ var n=0; for(var y=0;y<M;y++) for(var x=0;x<N;x++) if(g[y][x]&&g[y][x].nut) n++; return n; }
  function spread(){ if(!mudN||mudHit||mudLeft()===0){ mudHit=false; return; } var c=[]; for(var y=0;y<M;y++) for(var x=0;x<N;x++) if(mud[y][x]) [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var nx=x+d[0], ny=y+d[1]; if(at_(nx,ny)&&!mud[ny][nx]&&!box[ny][nx]&&g[ny][nx]&&!g[ny][nx].sp&&!g[ny][nx].nut) c.push([nx,ny]); });
    if(c.length){ var q=c[Math.floor(R()*c.length)]; g[q[1]][q[0]]=null; mud[q[1]][q[0]]=1; fx.push({k:"mud",x:q[0],y:q[1],t:performance.now()}); SND.play("thud"); A.toast(L("🟫 Keechad phail gaya — uske bagal me match karo!","🟫 The mud spread — match next to it!")); } mudHit=false; }
  function step(chain,a,b,cb){ busy=true; setTimeout(function(){ if(resolve(a,b,chain)){ hud(); setTimeout(function(){ fall(); setTimeout(function(){ step(chain+1,null,null,cb); },230); },150); } else { if(chain>0||a) spread(); busy=false; cb&&cb(); check(); } },chain?0:120); }
  var crushed=false;
  function check(){ hud(); if(got>=goalN&&iceLeft()===0&&nutGot>=nutN&&mudLeft()===0){ var st=moves>=8?3:moves>=3?2:1;
      if(moves>0&&!crushed){ crushed=true; busy=true; var left=Math.min(moves,12), bonus=0; api.fx.text(api.W/2,api.H*.35,L("🍉 PHAL CRUSH!","🍉 FRUIT CRUSH!"),"#fde047",1); SND.play("combo");
        var tick=function(){ if(left<=0){ fall(); setTimeout(function(){ api.win(st,score+moves*50+bonus); },700); return; } left--; var tries=0, x6, y6; do{ x6=Math.floor(R()*N); y6=Math.floor(R()*M); tries++; } while(tries<40&&!(g[y6]&&g[y6][x6]));
          if(g[y6]&&g[y6][x6]){ g[y6][x6].sp=R()<.5?"rocketH":"rocketV"; pop(x6,y6); bonus+=120; SND.play("whoosh"); api.fx.shake(.25); } setTimeout(tick,170); };
        setTimeout(tick,500); return; }
      if(!crushed) api.win(st,score+moves*50); return; } if(moves<=0){ api.lose(L("Chaal khatam","Out of moves")); return; } if(!anyMove()) shuffle(); }
  function canSwap(a,b){ var p=g[a.y][a.x], q=g[b.y][b.x]; if(!p||!q) return false; g[a.y][a.x]=q; g[b.y][b.x]=p; var ok=find().runs.length>0; g[a.y][a.x]=p; g[b.y][b.x]=q; return ok; }
  function anyMove(){ for(var y=0;y<M;y++) for(var x=0;x<N;x++){ if(g[y][x]&&(g[y][x].sp==="rainbow")) return {a:{x:x,y:y},b:{x:x,y:y}}; if(x+1<N&&canSwap({x:x,y:y},{x:x+1,y:y})) return {a:{x:x,y:y},b:{x:x+1,y:y}}; if(y+1<M&&canSwap({x:x,y:y},{x:x,y:y+1})) return {a:{x:x,y:y},b:{x:x,y:y+1}}; } return null; }
  function shuffle(){ var arr=[]; for(var y=0;y<M;y++) for(var x=0;x<N;x++) if(g[y][x]&&!g[y][x].sp&&!g[y][x].nut) arr.push(g[y][x].t); for(var i=arr.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=arr[i]; arr[i]=arr[j]; arr[j]=t; }
    var k=0; for(y=0;y<M;y++) for(x=0;x<N;x++) if(g[y][x]&&!g[y][x].sp&&!g[y][x].nut) g[y][x].t=arr[k++]; if(find().runs.length||!anyMove()) return shuffle(); A.toast("🔀 "+L("Koi chaal nahi bachi — phal mila diye","No moves left — shuffled")); }
  function trySwap(a,b){ if(busy||!at_(b.x,b.y)||box[b.y][b.x]) return; var p=g[a.y][a.x], q=g[b.y][b.x]; if(!p||!q) return; hintM=null; hintT=0;
    /* v74 Candy Crush jaisa: do special aapas me = bada combo (match ki zaroorat nahi) */
    var isR=function(o){ return o.sp==="rocketH"||o.sp==="rocketV"; };
    if(p.sp&&q.sp&&p.sp!=="rainbow"&&q.sp!=="rainbow"){ moves--; busy=true; var cx=b.x, cy=b.y; g[a.y][a.x]=null; g[b.y][b.x]=null; SND.play("combo"); api.fx.shake(.6);
      if(isR(p)&&isR(q)){ for(var i2=0;i2<N;i2++) if(g[cy][i2]) pop(i2,cy); for(var j2=0;j2<M;j2++) if(g[j2][cx]) pop(cx,j2); fx.push({k:"lineH",y:cy,t:performance.now()}); fx.push({k:"lineV",x:cx,t:performance.now()}); api.fx.text(ox+cx*cell,oy+cy*cell,L("✚ Cross!","✚ Cross!"),"#fde047",1); }
      else if(p.sp==="bomb"&&q.sp==="bomb"){ for(var a2=-2;a2<=2;a2++) for(var b2=-2;b2<=2;b2++) if(at_(cx+a2,cy+b2)&&g[cy+b2][cx+a2]) pop(cx+a2,cy+b2); fx.push({k:"boom",x:cx,y:cy,t:performance.now()}); api.fx.text(ox+cx*cell,oy+cy*cell,L("💥 Mega!","💥 Mega!"),"#fde047",1); }
      else { for(var d3=-1;d3<=1;d3++){ for(var i3=0;i3<N;i3++) if(at_(i3,cy+d3)&&g[cy+d3][i3]) pop(i3,cy+d3); for(var j3=0;j3<M;j3++) if(at_(cx+d3,j3)&&g[j3][cx+d3]) pop(cx+d3,j3); fx.push({k:"lineH",y:Math.max(0,Math.min(M-1,cy+d3)),t:performance.now()}); fx.push({k:"lineV",x:Math.max(0,Math.min(N-1,cx+d3)),t:performance.now()}); } api.fx.text(ox+cx*cell,oy+cy*cell,L("🚀 Super!","🚀 Super!"),"#fde047",1); }
      fall(); step(1,null,null); return; }
    if((p.sp==="rainbow")!==(q.sp==="rainbow")&&(p.sp||"")!==""&&(q.sp||"")!==""){ moves--; busy=true; var rb=p.sp==="rainbow"?p:q, ot=p.sp==="rainbow"?q:p, col=ot.t, sp2=ot.sp; g[a.y][a.x]=null; g[b.y][b.x]=null;
      for(var y4=0;y4<M;y4++) for(var x4=0;x4<N;x4++){ var o4=g[y4][x4]; if(o4&&o4.t===col&&!o4.sp) o4.sp=sp2==="bomb"?"bomb":(R()<.5?"rocketH":"rocketV"); }
      SND.play("combo"); api.fx.shake(.8); api.fx.text(api.W/2,api.H*.4,L("🌈 Rainbow Combo!","🌈 Rainbow Combo!"),"#fde047",1);
      setTimeout(function(){ for(var y5=0;y5<M;y5++) for(var x5=0;x5<N;x5++){ var o5=g[y5][x5]; if(o5&&o5.t===col&&o5.sp) pop(x5,y5); } fall(); step(1,null,null); },350); return; }
    if(p.sp==="rainbow"||q.sp==="rainbow"){ moves--; var t=p.sp==="rainbow"?q.t:p.t; g[a.y][a.x]=null; if(p.sp==="rainbow"&&q.sp==="rainbow"){ for(var y=0;y<M;y++) for(var x=0;x<N;x++) if(g[y][x]) pop(x,y); } else { if(q.sp==="rainbow") g[b.y][b.x]=null; popColor(t); }
      SND.play("combo"); fall(); step(1,null,null); return; }
    if(p.nut&&q.nut) return;
    g[a.y][a.x]=q; g[b.y][b.x]=p; var tmp=p.x; p.x=q.x; q.x=tmp; tmp=p.y; p.y=q.y; q.y=tmp; SND.play("slide");
    /* chikna khiskao (swap ka animation) */ var now=performance.now(); p.ax=a.x-b.x; p.ay=a.y-b.y; p.at=now; q.ax=b.x-a.x; q.ay=b.y-a.y; q.at=now;
    if(!find().runs.length){ setTimeout(function(){ g[a.y][a.x]=p; g[b.y][b.x]=q; var t2=p.x; p.x=q.x; q.x=t2; t2=p.y; p.y=q.y; q.y=t2; var n2=performance.now(); p.ax=b.x-a.x; p.ay=b.y-a.y; p.at=n2; q.ax=a.x-b.x; q.ay=a.y-b.y; q.at=n2; SND.play("bad"); api.fx.shake(.12); },200); return; }
    moves--; step(0,a,b); }
  function cellAt(px,py){ return {x:Math.floor((px-ox)/cell),y:Math.floor((py-oy)/cell)}; }
  var drag=null;
  api.cv.addEventListener("pointerdown",function(e){ if(busy) return; var p=api.pt(e), c=cellAt(p[0],p[1]); if(!at_(c.x,c.y)) return;
    if(tool){ var k=tool; tool=null; BO[k]--; moves=moves; busy=true; if(k==="bomb"){ for(var a=-1;a<=1;a++) for(var b=-1;b<=1;b++) if(at_(c.x+a,c.y+b)&&g[c.y+b][c.x+a]) pop(c.x+a,c.y+b); fx.push({k:"boom",x:c.x,y:c.y,t:performance.now()}); SND.play("thud"); }
      else if(k==="rocket"){ for(var i=0;i<N;i++) if(g[c.y][i]) pop(i,c.y); fx.push({k:"lineH",y:c.y,t:performance.now()}); SND.play("whoosh"); }
      else if(g[c.y][c.x]){ popColor(g[c.y][c.x].t); SND.play("combo"); }
      setTimeout(function(){ fall(); setTimeout(function(){ step(1,null,null); },220); },160); hud(); return; }
    drag={c:c,x:p[0],y:p[1]}; sel=c; });
  api.cv.addEventListener("pointermove",function(e){ if(!drag) return; var p=api.pt(e), dx=p[0]-drag.x, dy=p[1]-drag.y; if(Math.max(Math.abs(dx),Math.abs(dy))<cell*.35) return;
    var b=Math.abs(dx)>Math.abs(dy)?{x:drag.c.x+(dx>0?1:-1),y:drag.c.y}:{x:drag.c.x,y:drag.c.y+(dy>0?1:-1)}; var a=drag.c; drag=null; sel=null; trySwap(a,b); });
  api.cv.addEventListener("pointerup",function(e){ if(!drag) return; var p=api.pt(e), c=cellAt(p[0],p[1]); drag=null; if(sel&&(sel.x!==c.x||sel.y!==c.y)&&Math.abs(sel.x-c.x)+Math.abs(sel.y-c.y)===1){ var a=sel; sel=null; trySwap(a,c); } });
  var bgTile=K.img("/brand/ag_fruit.webp?v=1");
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    /* board */
    c.save(); c.fillStyle="rgba(15,8,40,.55)"; rr(c,ox-6,oy-6,cell*N+12,cell*M+12,18); c.fill(); c.strokeStyle="rgba(255,255,255,.25)"; c.lineWidth=2; c.stroke(); c.restore();
    for(var y=0;y<M;y++) for(var x=0;x<N;x++){ var px=ox+x*cell, py=oy+y*cell; c.fillStyle=(x+y)%2?"rgba(255,255,255,.07)":"rgba(255,255,255,.13)"; c.fillRect(px,py,cell,cell);
      if(ice[y][x]){ at.draw(c,"ice",px+cell/2,py+cell/2,cell*.98,null,.55); }
      if(box[y][x]){ at.draw(c,"box",px+cell/2,py+cell/2,cell*.95); if(box[y][x]===1){ c.strokeStyle="rgba(0,0,0,.5)"; c.lineWidth=3; c.beginPath(); c.moveTo(px+cell*.25,py+cell*.3); c.lineTo(px+cell*.55,py+cell*.6); c.lineTo(px+cell*.4,py+cell*.8); c.stroke(); } } }
    if(!busy) hintT+=dt; if(hintT>6&&!hintM&&!busy) hintM=anyMove();
    for(y=0;y<M;y++) for(x=0;x<N;x++){ if(mud[y][x]){ var mpx=ox+x*cell, mpy=oy+y*cell; c.save(); var mg=c.createRadialGradient(mpx+cell*.4,mpy+cell*.35,2,mpx+cell/2,mpy+cell/2,cell*.6); mg.addColorStop(0,"#a16207"); mg.addColorStop(1,"#422006"); c.fillStyle=mg; rr(c,mpx+2,mpy+2,cell-4,cell-4,cell*.3); c.fill(); c.fillStyle="rgba(255,255,255,.18)"; c.beginPath(); c.arc(mpx+cell*.35,mpy+cell*.32,cell*.1,0,7); c.fill(); c.restore(); } }
    for(y=0;y<M;y++) for(x=0;x<N;x++){ var p=g[y][x]; if(!p) continue; if(p.dy<0){ p.dy=Math.min(0,p.dy+dt*(14+Math.abs(p.dy)*2)); if(p.dy===0) p.land=t; }
      var sw=p.at?Math.max(0,1-(t-p.at)/130):0; if(sw<=0) p.at=0;
      var cx=ox+(x+(p.at?p.ax*sw:0))*cell+cell/2, cy=oy+(y+p.dy+(p.at?p.ay*sw:0))*cell+cell/2, s=cell*.86, wob=1;
      if(p.land){ var lk=(t-p.land)/160; if(lk>=1) p.land=0; else wob*=1+Math.sin(lk*Math.PI)*.1; }
      if(p.nut){ c.save(); c.font=Math.round(s*.8)+"px system-ui,'Noto Color Emoji',sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.shadowColor="rgba(0,0,0,.5)"; c.shadowBlur=6; c.fillText("🌰",cx,cy+Math.sin(t/300)*2); c.restore(); continue; }
      if(sel&&sel.x===x&&sel.y===y) wob=1.12+Math.sin(t/90)*.04;
      if(hintM&&((hintM.a.x===x&&hintM.a.y===y)||(hintM.b.x===x&&hintM.b.y===y))) wob=1+Math.abs(Math.sin(t/180))*.14;
      var nm=p.sp==="rainbow"?"rainbow":sk.set[p.t];
      at.draw(c,nm,cx,cy,s*wob);
      if(p.sp==="rocketH"||p.sp==="rocketV") at.ds(c,"rocket",cx+s*.28,cy-s*.28,s*.42,null,p.sp==="rocketH"?Math.PI/2:0);
      if(p.sp==="bomb") at.draw(c,"bomb",cx+s*.28,cy-s*.28,s*.45); }
    fx=fx.filter(function(f){ var k=(t-f.t)/420; if(k>=1) return false; var cx=ox+(f.x+.5)*cell, cy=oy+(f.y+.5)*cell;
      if(f.k==="pop"){ at.ds(c,f.s,cx,cy,cell*.86*(1+k*.6),1-k); at.ds(c,"boom",cx,cy,cell*(.4+k),(1-k)*.8,k*3); }
      else if(f.k==="boom") at.ds(c,"boom",cx,cy,cell*(1.2+k*2.2),1-k);
      else if(f.k==="ice"){ c.save(); c.globalAlpha=1-k; c.fillStyle="#bfe9ff"; for(var i=0;i<6;i++){ c.beginPath(); c.arc(cx+Math.cos(i)*k*cell*.6,cy+Math.sin(i*2)*k*cell*.6,4,0,7); c.fill(); } c.restore(); }
      else if(f.k==="lineH"){ c.save(); c.globalAlpha=1-k; c.fillStyle="#fff7ae"; c.fillRect(ox,oy+(f.y+.35)*cell,cell*N,cell*.3); c.restore(); }
      else if(f.k==="lineV"){ c.save(); c.globalAlpha=1-k; c.fillStyle="#fff7ae"; c.fillRect(ox+(f.x+.35)*cell,oy,cell*.3,cell*M); c.restore(); }
      else if(f.k==="nut"){ c.save(); c.globalAlpha=1-k; c.fillStyle="#fde047"; for(var n9=0;n9<10;n9++){ var a9=n9/10*6.28; c.beginPath(); c.arc(cx+Math.cos(a9)*k*cell,cy+Math.sin(a9)*k*cell,5,0,7); c.fill(); } c.restore(); }
      else if(f.k==="mud"){ c.save(); c.globalAlpha=(1-k)*.8; c.strokeStyle="#a16207"; c.lineWidth=4; c.beginPath(); c.arc(cx,cy,cell*(.3+k*.5),0,7); c.stroke(); c.restore(); }
      else if(f.k==="box"){ c.save(); c.globalAlpha=1-k; c.fillStyle="#a16207"; for(var j=0;j<5;j++){ c.fillRect(cx+(j-2)*k*cell*.3,cy+k*cell*.4-(j%2)*8,6,6); } c.restore(); }
      return true; });
    /* goal icon */
    at.draw(c,sk.set[goalK],ox+14,oy-2>20?oy-14:14,26); });
  hud(); if(nutN) setTimeout(function(){ A.toast(L("🌰 Akhrot ko neeche tak pahunchao — uske neeche ke phal todo","🌰 Bring the nuts to the bottom — pop fruits under them")); },1500); else if(mudN&&lv===15) setTimeout(function(){ A.toast(L("🟫 Naya: keechad! Bagal me match karo warna phailega","🟫 New: mud! Match next to it or it spreads")); },1500);
  return {hint:function(){ hintM=anyMove(); hintT=7; SND.play("tick"); }, resize:function(){ layout(); }, wrap:api.w};
}
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
var GAME=null;
A.games.fb={open:function(){ kit().then(function(){ GAME=GAME||window.AGK.make({k:"fb",key:"asb_fb",n:"Phal Dhamaka",cls:"fbw",e:"🍉",color:"#22c55e",logo:"/brand/fb_logo.webp",bg:"/brand/fb_bg.webp",skins:SK,start:start,
  tag:"🍉 "+window.AGK.L("3 ya zyada ek jaise phal milao","Match 3 or more"),
  how:[window.AGK.L("Kisi phal ko ungli se bagal wale par khiskao — 3 ya zyada ek line me = toot jaate hain.","Swipe a fruit onto its neighbour — 3+ in a line pop."),
       window.AGK.L("4 ek line = 🚀 rocket (poori line saaf). L ya T shape = 💣 bomb (3x3). 5 = 🌈 rainbow (us phal ke sab).","4 in a row = 🚀 rocket, L/T = 💣 bomb, 5 = 🌈 rainbow."),
       window.AGK.L("Upar 🎯 wala phal jitna bola utna todo aur saari barf hatao — chaal khatam hone se pehle.","Pop the 🎯 target amount and clear all ice before moves run out."),
       window.AGK.L("🌰 Akhrot wale level me akhrot ko sabse neeche ki line tak laao. 🟫 Keechad uske bagal me match karke hatao — warna har chaal par phailta hai.","🌰 Nut levels: bring nuts to the bottom row. 🟫 Clear mud by matching next to it — or it spreads every move."),
       window.AGK.L("Neeche booster: tap karo, phir board par jahan lagana ho wahan tap.","Boosters: tap one, then tap the board."),
       window.AGK.L("Upar 'Duniya' me Phal / Mithai / Jungle skin badlo — khel wahi.","Switch the Fruit / Sweets / Jungle skin on the home screen.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start,SK:SK}};
})();
