/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🔢 Sudoku (v71) — har level computer khud banata hai (sirf ek hi sahi jawab, jaancha hua). Level badhe = khaane zyada khaali.
   Khaana chuno → neeche number dabao. ✏️ Notes, ⌫ Mitao, 💡 Hint. 3 galti = haar. Data sirf phone: "asb_sd". */
(function(){
"use strict";
var A=window.ASBG;
function kit(){ return window.AGK?Promise.resolve():new Promise(function(res,rej){ var s=document.createElement("script"); s.src="/play/agk.v"+String(A.v||"1").replace(/\./g,"-")+".js"; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
function rr(c,x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
/* ---- solver (bitmask) ---- */
function BOX(i){ return Math.floor(Math.floor(i/9)/3)*3+Math.floor((i%9)/3); }
function count(b,lim){ var R=new Array(9).fill(0), C=new Array(9).fill(0), X=new Array(9).fill(0), n=0, emp=[];
  for(var i=0;i<81;i++){ var v=b[i]; if(v){ var m=1<<v; R[Math.floor(i/9)]|=m; C[i%9]|=m; X[BOX(i)]|=m; } else emp.push(i); }
  (function go(k){ if(n>=lim) return; if(k===emp.length){ n++; return; }
    var bi=-1, bm=0, bc=10; for(var j=k;j<emp.length;j++){ var i=emp[j], used=R[Math.floor(i/9)]|C[i%9]|X[BOX(i)], fr=(~used)&1022, c=0, t=fr; while(t){ t&=t-1; c++; } if(c<bc){ bc=c; bi=j; bm=fr; if(c<=1) break; } }
    if(bc===0) return; var tmp=emp[k]; emp[k]=emp[bi]; emp[bi]=tmp; var i2=emp[k], r=Math.floor(i2/9), cc=i2%9, x=BOX(i2);
    for(var v=1;v<=9;v++){ var m=1<<v; if(!(bm&m)) continue; R[r]|=m; C[cc]|=m; X[x]|=m; b[i2]=v; go(k+1); b[i2]=0; R[r]&=~m; C[cc]&=~m; X[x]&=~m; if(n>=lim) break; }
    emp[bi]=emp[k]; emp[k]=tmp; })(0);
  return n; }
function full(rng){ var b=new Array(81).fill(0);
  (function go(i){ if(i===81) return true; var r=Math.floor(i/9), c=i%9, vs=[1,2,3,4,5,6,7,8,9]; for(var k=8;k>0;k--){ var j=Math.floor(rng()*(k+1)), t=vs[k]; vs[k]=vs[j]; vs[j]=t; }
    for(var q=0;q<9;q++){ var v=vs[q], ok=true; for(var t2=0;t2<9&&ok;t2++){ if(b[r*9+t2]===v||b[t2*9+c]===v) ok=false; }
      var br=Math.floor(r/3)*3, bc=Math.floor(c/3)*3; for(var y=br;y<br+3&&ok;y++) for(var x=bc;x<bc+3;x++) if(b[y*9+x]===v){ ok=false; break; }
      if(ok){ b[i]=v; if(go(i+1)) return true; b[i]=0; } } return false; })(0);
  return b; }
function puzzle(rng,holes){ var sol=full(rng), p=sol.slice(), idx=[]; for(var i=0;i<81;i++) idx.push(i);
  for(var k=80;k>0;k--){ var j=Math.floor(rng()*(k+1)), t=idx[k]; idx[k]=idx[j]; idx[j]=t; }
  var made=0; for(var q=0;q<81&&made<holes;q++){ var i2=idx[q], v=p[i2]; p[i2]=0; if(count(p.slice(),2)!==1) p[i2]=v; else made++; }
  return {p:p,s:sol}; }
function start(api,lv){ var SND=api.SND, L=api.L, holes=Math.min(58,30+Math.floor(lv*0.75)), P=puzzle(api.rng,holes), sol=P.s, giv=P.p.map(function(v){ return v>0; }), b=P.p.slice(),
    notes=b.map(function(){ return 0; }), sel=-1, mist=0, hints=0, noteMode=false, done=false, cell, ox, oy, pad, padY, flash={}, t0=performance.now(), BO=api.bo({hint:3,auto:1,life:1});
  /* v95 round 3: ✨ Auto-notes booster (saare sambhav number ek baar me) · ❤️ Galti maaf booster · 🔥 lagataar sahi = streak bonus ·
     takraate number laal, sahi number uchhalta hai, jeet par rang ki baarish */
  var streak=0, bestSt=0, popT={}, conf=[];
  for(var i=0;i<81;i++) if(!giv[i]){ sel=i; break; }
  function layout(){ var s=Math.min(api.W-16,(api.H-16)*.72); cell=Math.floor(s/9); ox=(api.W-cell*9)/2; oy=8; padY=oy+cell*9+14; pad=Math.min((api.W-16)/9,(api.H-padY-8)*.9); }
  layout();
  function hud(){ api.hud([["Level",api.lv],[L("Galti","Mistakes"),mist+"/3"],[L("Khaali","Empty"),b.filter(function(v){ return !v; }).length]].concat(streak>=3?[["🔥",streak]]:[]));
    api.boosters([{e:"⌫",n:L("Mitao","Erase"),fn:function(){ if(sel<0||giv[sel]||done) return; b[sel]=0; notes[sel]=0; SND.play("slide"); hud(); }},
      {e:"✏️",n:"Notes",on:noteMode,fn:function(){ noteMode=!noteMode; hud(); }},{k:"hint",e:"💡",n:"Hint",c:BO.hint,fn:hint},
      {k:"auto",e:"✨",n:L("Notes bharo","Auto notes"),c:BO.auto,fn:function(){ if(done||BO.auto<=0) return; BO.auto--; for(var i=0;i<81;i++){ if(b[i]) continue; var m=0; for(var v=1;v<=9;v++){ var ok=true; for(var j=0;j<81&&ok;j++){ if(b[j]===v&&b[j]===sol[j]&&(Math.floor(j/9)===Math.floor(i/9)||j%9===i%9||BOX(j)===BOX(i))) ok=false; } if(ok) m|=1<<v; } notes[i]=m; } SND.play("star"); A.toast("✨ "+L("Saare khaane me sambhav number likh diye","Pencilled every possible number")); hud(); }},
      {k:"life",e:"❤️",n:L("Galti maaf","Undo mistake"),c:BO.life,fn:function(){ if(done||BO.life<=0||mist<=0) return; BO.life--; mist--; SND.play("coin"); A.toast("❤️ "+L("Ek galti maaf!","One mistake forgiven!")); hud(); }}]); }
  function hint(){ if(done||BO.hint<=0) return; var c=sel>=0&&!giv[sel]&&b[sel]!==sol[sel]?sel:-1; if(c<0) for(var i=0;i<81;i++) if(!b[i]||b[i]!==sol[i]){ c=i; break; }
    if(c<0) return; BO.hint--; hints++; b[c]=sol[c]; giv[c]=true; notes[c]=0; sel=c; flash[c]=performance.now(); SND.play("star"); clearNotes(c,sol[c]); hud(); check(); }
  function clearNotes(i,v){ var r=Math.floor(i/9), c=i%9, bx=BOX(i); for(var j=0;j<81;j++) if(Math.floor(j/9)===r||j%9===c||BOX(j)===bx) notes[j]&=~(1<<v); }
  function put(v){ if(done||sel<0||giv[sel]) return;
    if(noteMode){ if(b[sel]) return; notes[sel]^=(1<<v); SND.play("tick"); return; }
    if(b[sel]===v){ return; } b[sel]=v; notes[sel]=0;
    if(v!==sol[sel]){ mist++; streak=0; flash[sel]=-performance.now(); SND.play("bad"); SND.vib(60); hud(); if(mist>=3){ done=true; setTimeout(function(){ api.lose(L("3 galti ho gayi","3 mistakes")); },500); } return; }
    SND.play("ok"); flash[sel]=performance.now(); popT[sel]=performance.now(); clearNotes(sel,v); streak++; bestSt=Math.max(bestSt,streak); if(streak>=3&&streak%3===0){ SND.play("combo"); A.toast("🔥 "+streak+" "+L("lagataar sahi!","in a row!")); }
    var r=Math.floor(sel/9), c=sel%9, bx=BOX(sel), rowDone=true, colDone=true, boxDone=true;
    for(var j=0;j<81;j++){ var ok=b[j]===sol[j]; if(Math.floor(j/9)===r&&!ok) rowDone=false; if(j%9===c&&!ok) colDone=false; if(BOX(j)===bx&&!ok) boxDone=false; }
    if(rowDone||colDone||boxDone){ SND.play("combo"); for(var j2=0;j2<81;j2++) if((rowDone&&Math.floor(j2/9)===r)||(colDone&&j2%9===c)||(boxDone&&BOX(j2)===bx)) flash[j2]=performance.now()+((j2%9)+Math.floor(j2/9))*15;
      /* v104: poori line / dabba par chamakti chingariyan lehar me + upar uthta shabd */
      for(var j3=0;j3<81;j3++) if((rowDone&&Math.floor(j3/9)===r)||(colDone&&j3%9===c)||(boxDone&&BOX(j3)===bx)) (function(j3){ setTimeout(function(){ try{ api.fx.burst(ox+(j3%9+.5)*cell,oy+(Math.floor(j3/9)+.5)*cell,["#fde047","#60a5fa","#34d399"][j3%3],4); }catch(e){} },((j3%9)+Math.floor(j3/9))*15); })(j3);
      try{ api.fx.text(ox+(c+.5)*cell,oy+(r+.5)*cell,(rowDone&&colDone)||(rowDone&&boxDone)||(colDone&&boxDone)?L("Dohra!","Double!"):L("Poora!","Complete!"),"#fde047",1); }catch(e){} }
    hud(); check(); }
  function check(){ for(var i=0;i<81;i++) if(b[i]!==sol[i]) return; done=true; var secs=(performance.now()-t0)/1000;
    for(var q=0;q<60;q++) conf.push({x:api.W*Math.random(),y:-20-Math.random()*api.H*.4,vx:(Math.random()-.5)*80,vy:120+Math.random()*160,r:Math.random()*6,vr:(Math.random()-.5)*8,c:["#f43f5e","#f59e0b","#22c55e","#3b82f6","#a855f7"][q%5]});
    setTimeout(function(){ api.win(mist===0&&hints===0?3:mist+hints<=2?2:1,Math.max(50,Math.round(holes*20-secs-mist*50-hints*40+bestSt*10)),"⏱ "+Math.floor(secs/60)+":"+("0"+Math.floor(secs%60)).slice(-2)); },400); }
  api.cv.addEventListener("pointerdown",function(e){ var p=api.pt(e), x=Math.floor((p[0]-ox)/cell), y=Math.floor((p[1]-oy)/cell);
    if(x>=0&&y>=0&&x<9&&y<9){ sel=y*9+x; SND.play("click"); return; }
    if(p[1]>=padY&&p[1]<=padY+pad){ var k=Math.floor((p[0]-(api.W-pad*9)/2)/pad); if(k>=0&&k<9) put(k+1); } });
  function key(e){ if(/^[1-9]$/.test(e.key)) put(+e.key); else if(e.key==="Backspace"&&sel>=0&&!giv[sel]){ b[sel]=0; } else { var m={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key]; if(m!=null&&sel>=0){ e.preventDefault(); sel=Math.max(0,Math.min(80,sel+m)); } } }
  window.addEventListener("keydown",key);
  api.loop(function(dt,t){ var c=api.c; c.clearRect(0,0,api.W,api.H);
    /* v101 (Asad: realistic): lakdi ka frame (chamak + chhaya), kaagaz jaisa board, har 3x3 dabba halka alag rang, diye hue ank ubhre tile par */
    c.save(); c.shadowColor="rgba(0,0,0,.45)"; c.shadowBlur=18; c.shadowOffsetY=8; var fr=c.createLinearGradient(ox,oy-12,ox,oy+cell*9+12); fr.addColorStop(0,"#b77b45"); fr.addColorStop(1,"#6b3f1d"); c.fillStyle=fr; rr(c,ox-11,oy-11,cell*9+22,cell*9+22,16); c.fill(); c.restore();
    c.save(); c.strokeStyle="rgba(255,220,170,.5)"; c.lineWidth=1.5; rr(c,ox-10,oy-10,cell*9+20,cell*9+20,15); c.stroke(); c.fillStyle="#fffaf0"; rr(c,ox-2,oy-2,cell*9+4,cell*9+4,6); c.fill();
    for(var bq=0;bq<9;bq++) if(bq%2){ c.fillStyle="#f3ead6"; c.fillRect(ox+(bq%3)*cell*3,oy+Math.floor(bq/3)*cell*3,cell*3,cell*3); }
    for(var gq=0;gq<81;gq++) if(giv[gq]){ var gx_=ox+(gq%9)*cell, gy_=oy+Math.floor(gq/9)*cell, gg=c.createLinearGradient(0,gy_,0,gy_+cell); gg.addColorStop(0,"rgba(255,255,255,.9)"); gg.addColorStop(1,"rgba(214,200,170,.55)"); c.fillStyle=gg; rr(c,gx_+2,gy_+2,cell-4,cell-4,cell*.14); c.fill(); }
    c.restore();
    var sv=sel>=0?b[sel]:0, sr=Math.floor(sel/9), sc=sel%9, sb=sel>=0?BOX(sel):-1;
    for(var i=0;i<81;i++){ var x=ox+(i%9)*cell, y=oy+Math.floor(i/9)*cell, r=Math.floor(i/9), cc=i%9;
      var bg=null; if(sel>=0&&(r===sr||cc===sc||BOX(i)===sb)) bg="#e0ecff"; if(sv&&b[i]===sv) bg="#bcd4ff"; if(i===sel) bg="#7aa7ff";
      var f=flash[i]; if(f){ var k=(t-Math.abs(f))/500; if(k>=0&&k<1) bg=f<0?"rgba(239,68,68,"+(1-k)+")":"rgba(250,204,21,"+(1-k)+")"; else if(k>=1) delete flash[i]; }
      if(bg){ c.fillStyle=bg; c.fillRect(x,y,cell,cell); }
      if(b[i]&&!giv[i]&&b[i]!==sol[i]){ c.save(); c.globalAlpha=.25+.15*Math.sin(t/140); c.fillStyle="#ef4444"; for(var j=0;j<81;j++){ if(j!==i&&b[j]===b[i]&&(Math.floor(j/9)===r||j%9===cc||BOX(j)===BOX(i))) c.fillRect(ox+(j%9)*cell+2,oy+Math.floor(j/9)*cell+2,cell-4,cell-4); } c.restore(); }
      if(b[i]){ var pk=popT[i]?Math.min(1,(t-popT[i])/260):1, psc=pk<1?1+.35*Math.sin(pk*Math.PI):1; c.save(); c.translate(x+cell/2,y+cell/2+2); c.scale(psc,psc); c.font=(giv[i]?"800 ":"700 ")+Math.round(cell*.6)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillStyle=giv[i]?"#1e293b":b[i]===sol[i]?"#2563eb":"#dc2626"; c.fillText(String(b[i]),0,0); c.restore(); }
      else if(notes[i]){ c.font="700 "+Math.round(cell*.24)+"px system-ui"; c.fillStyle="#64748b"; c.textAlign="center"; c.textBaseline="middle"; for(var v=1;v<=9;v++) if(notes[i]&(1<<v)) c.fillText(String(v),x+((v-1)%3+.5)*cell/3,y+(Math.floor((v-1)/3)+.5)*cell/3); } }
    c.strokeStyle="#94a3b8"; c.lineWidth=1; for(var k=1;k<9;k++){ if(k%3===0) continue; c.beginPath(); c.moveTo(ox+k*cell,oy); c.lineTo(ox+k*cell,oy+cell*9); c.stroke(); c.beginPath(); c.moveTo(ox,oy+k*cell); c.lineTo(ox+cell*9,oy+k*cell); c.stroke(); }
    c.strokeStyle="#1e293b"; c.lineWidth=3; for(k=0;k<=9;k+=3){ c.beginPath(); c.moveTo(ox+k*cell,oy); c.lineTo(ox+k*cell,oy+cell*9); c.stroke(); c.beginPath(); c.moveTo(ox,oy+k*cell); c.lineTo(ox+cell*9,oy+k*cell); c.stroke(); }
    /* number pad */ var px0=(api.W-pad*9)/2;
    for(var n=1;n<=9;n++){ var left=0; for(var j=0;j<81;j++) if(b[j]===n&&b[j]===sol[j]) left++; var x2=px0+(n-1)*pad+3, w=pad-6;
      var g2=c.createLinearGradient(0,padY,0,padY+pad); g2.addColorStop(0,left>=9?"#9ca3af":noteMode?"#fde68a":"#60a5fa"); g2.addColorStop(1,left>=9?"#4b5563":noteMode?"#f59e0b":"#2563eb");
      c.fillStyle="rgba(0,0,0,.3)"; rr(c,x2,padY+4,w,pad*.92,12); c.fill(); c.fillStyle=g2; rr(c,x2,padY,w,pad*.92,12); c.fill();
      c.font="900 "+Math.round(pad*.5)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillStyle="#fff"; c.fillText(String(n),x2+w/2,padY+pad*.42);
      c.font="800 "+Math.round(pad*.18)+"px system-ui"; c.fillStyle="rgba(255,255,255,.85)"; c.fillText(String(9-left),x2+w/2,padY+pad*.78); }
    conf=conf.filter(function(o){ o.x+=o.vx*dt; o.y+=o.vy*dt; o.r+=o.vr*dt; if(o.y>api.H+20) return false; c.save(); c.translate(o.x,o.y); c.rotate(o.r); c.fillStyle=o.c; c.fillRect(-5,-3,10,6); c.restore(); return true; }); });
  hud();
  return {hint:hint, resize:layout, wrap:api.w, off:function(){ window.removeEventListener("keydown",key); }};
}
var GAME=null;
A.games.sd={open:function(){ kit().then(function(){ var K=window.AGK; GAME=GAME||K.make({k:"sd",key:"asb_sd",n:"Sudoku",cls:"sdw",e:"🔢",color:"#2563eb",logo:"/brand/sd_logo.webp",bg:"/brand/sd_bg.webp",start:start,
  tag:"🧠 "+K.L("Har line, khana aur dabba me 1-9 ek baar","1-9 once in every row, column and box"),
  how:[K.L("Har line, har khada khana aur har 3x3 dabbe me 1 se 9 tak har number sirf ek baar.","Each row, column and 3x3 box needs 1-9 exactly once."),
       K.L("Khaali khaana chuno, phir neeche number dabao. Number ke neeche chhota number = kitne bache.","Pick a cell, then tap a number below. Small digit = how many left."),
       K.L("✏️ Notes chalu karke chhote number likh sakte ho. ⌫ mitata hai.","Turn on ✏️ Notes to pencil in. ⌫ erases."),
       K.L("✨ Notes bharo = har khaane ke sambhav number. ❤️ Galti maaf = ek galti hatao. 🔥 Lagataar sahi = bonus.","✨ Auto notes pencils every option. ❤️ forgives a mistake. 🔥 Correct streaks give a bonus."),
       K.L("3 galti = haar. 💡 Hint ek sahi number bhar deta hai. Bina galti + bina hint = 3 ⭐.","3 mistakes = fail. 💡 fills one cell. No mistakes, no hints = 3 ⭐.")]}); GAME.open(); }).catch(function(){ A.toast("📶 Net check karo"); }); },_t:{start:start,puzzle:puzzle,count:count}};
})();
