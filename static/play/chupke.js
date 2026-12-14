/* 🥷 Chupke Chupke — upar se dikhne wala chhupne ka game. Jagah par tap karo, ninja wahan chalega.
   Pahredaar ki peeli roshni (nazar) me mat aana. Peeche ya bagal se paas jao = pahredaar bahar 💫.
   Sab pahredaar hatao = level paar. Level 5 se ⭐ shuriken, level 8 se laser.
   Data sirf phone me: localStorage "asb_cc" = {lv, wins} ; taare "asb_cc_st" */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.chupke) return;
/* v24: English text (Settings me English chuno to) */
if(A.en) A.en({"Pehle naqshe par pada shuriken uthao": "First pick up the shuriken lying on the map", "Shuriken mila!": "Got a shuriken!", "Dhaal se takra gaya!": "It hit the shield!", "Laser (L8)": "Laser (L8)", "Kutta: tez chalta (L10)": "Dog: moves fast (L10)", "Dhaal: saamne se shuriken nahi (L12)": "Shield: blocks shuriken from the front (L12)", "Heera = 3⭐": "Gem = 3⭐", "Chupke Chupke": "Sneaky Ninja", "3⭐: heera uthao aur pakde mat jao": "3⭐: grab the gem and don't get caught", "Ab seedhi line wale pahredaar par tap karo": "Now tap a guard in a straight line", "Bahut door hai — 6 khaane tak": "Too far — 6 tiles max", "Beech me deewar hai": "There's a wall in the way", "Chalne wala": "Patrol", "Chalu": "On", "Chup chaap!": "Silent!", "Ek gaya!": "One down!", "Ghoomne wala": "Turner", "Heera mil gaya!": "Got the gem!", "Kahin bhi tap karo — ninja wahan chupke se chalega. Pahredaar ki peeli roshni uski nazar hai: usme gaye to pakde jaoge. Pahredaar ke peeche ya bagal me pahunch jao = wo bahar 💫. Pahredaar par tap karo to ninja khud peeche se jayega. Sab hatao = jeet!": "Tap anywhere and the ninja sneaks there. A guard's yellow light is what they see: step into it and you're caught. Reach a guard from behind or the side = they're out 💫. Tap a guard and the ninja goes around behind them. Clear them all = win!", "Laser se chhoo gaye!": "Touched the laser!", "Nazar se bacho": "Stay out of sight", "Pahredaar ke peeche jao 👆": "Get behind the guard 👆", "Pakde gaye!": "Caught!", "Phenko": "Throw", "Roshni ko dhyan se dekho — ghoomne wala pahredaar ghoomega, tab peeche se jao.": "Watch the light — the turning guard will turn, then sneak behind.", "Ruka hua": "Paused", "Ruko": "Pause", "Shhh...": "Shhh...", "Shuriken (L5)": "Shuriken (L5)", "Shuriken khatam": "No shuriken left", "Shuriken sirf seedhi line me jaata hai (upar-neeche ya daayen-baayen)": "A shuriken only flies in a straight line (up-down or left-right)", "Teen baar pakde gaye!": "Caught three times!", "Waha tak raasta nahi": "No way to get there", "💎 Heera bhi uthao aur ek baar bhi mat pakde jao = 3⭐. Level 8 se 🔴 laser — jab bujhe tab niklo.": "💎 Grab the gem and never get caught = 3⭐. From level 8 there are 🔴 lasers — pass when they switch off.", "Koi nahi jaan paya!": "Nobody noticed!", "Asli ninja!": "True ninja!", "Shhh... ho gaya!": "Shhh... done!", "Bina awaaz ke!": "Without a sound!", "Dost ko challenge karo": "Challenge a friend", "Menu": "Menu", "Level": "Level"});
var el=A.el, t=A.t, B=A.B, KEY="asb_cc", G=null;
var DX=[0,1,0,-1], DY=[-1,0,1,0];
/* v25: asli art (Asad ki sheets) */
var AT={"w":1024,"h":431,"f":{"n0":[0,0,90,120],"n1":[92,0,77,120],"n2":[171,0,71,120],"n3":[244,0,70,120],"n4":[316,0,85,120],"nx":[403,0,111,120],"gf":[516,0,72,120],"gf2":[590,0,67,120],"gb":[659,0,69,120],"gko":[730,0,110,120],"gl":[842,0,81,120],"gm":[925,0,93,120],"gw1":[0,122,65,120],"gw2":[67,122,78,120],"gsh":[147,122,116,120],"gzz":[265,122,112,120],"p_m":[379,122,83,120],"p_ko":[464,122,96,120],"dog":[562,122,96,117],"p_w1":[660,122,54,115],"p_w2":[716,122,64,115],"p_f":[782,122,64,115],"p_b":[848,122,61,115],"p_l":[0,244,115,113],"cone":[117,244,140,98],"fl":[259,244,96,96],"wall":[357,244,96,96],"crate":[455,244,90,96],"fl2":[547,244,96,96],"fl3":[645,244,96,96],"fl4":[743,244,96,96],"barrel":[841,244,53,80],"door":[896,244,65,80],"shur":[0,359,70,72],"chest":[72,359,80,66],"key":[154,359,42,66],"alarm":[198,359,80,65],"gem":[280,359,72,60],"gko2":[354,359,120,57],"lz":[476,359,64,56],"lz0":[542,359,64,54],"gem1":[608,359,53,54],"gem2":[663,359,46,50],"gem3":[711,359,46,50],"gem4":[759,359,45,49],"coin":[806,359,46,46]}}, IMG=new Image(); IMG.src="/brand/cc_at.webp?v=2";
function ok(){ return IMG.complete&&IMG.naturalWidth>0; }
/* sprite: (cx, paon ki line by) par khada, oonchai h */
function spr(c,n,cx,by,h,flip,rot){ var f=AT.f[n]; if(!f||!ok()) return false; var w=h*f[2]/f[3]; c.save(); c.translate(cx,by-h/2); if(rot) c.rotate(rot); if(flip) c.scale(-1,1); c.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-h/2,w,h); c.restore(); return true; }
function tile(c,n,x,y,w,h){ var f=AT.f[n]; if(!f||!ok()) return false; c.drawImage(IMG,f[0],f[1],f[2],f[3],x,y,w,h); return true; }
function dspr(n,size){ var f=AT.f[n], s=el("span","pksp"); if(!f) return s; var k=size/Math.max(f[2],f[3]);
  s.style.cssText="display:inline-block;background-repeat:no-repeat;width:"+(f[2]*k).toFixed(1)+"px;height:"+(f[3]*k).toFixed(1)+"px;background-image:url(/brand/cc_at.webp?v=2);background-size:"+(AT.w*k).toFixed(1)+"px "+(AT.h*k).toFixed(1)+"px;background-position:-"+(f[0]*k).toFixed(1)+"px -"+(f[1]*k).toFixed(1)+"px"; return s; }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; return s; }
function body(){ return document.querySelector(".ccw .rmbody"); }

/* ---------- level banana (har level pakka hal ho sakta hai) ---------- */
function cfg(L){ return { w:Math.min(9,6+Math.floor(L/6)), h:Math.min(13,9+Math.floor(L/5)), ng:Math.min(6,1+Math.floor(L/2)),
  rot:L>=2, pat:L>=3, R:L>=16?4:3, star:L>=5?1:0, dog:L>=10, shield:L>=12, laser:L>=8?Math.min(3,1+Math.floor((L-8)/6)):0, walls:Math.min(11,3+Math.floor(L/3)), crates:Math.min(7,2+Math.floor(L/4)), rotT:Math.max(1.3,1.8-L*.015) }; }
function vis(M,gx,gy,d,R){ var out=[], fx=DX[d], fy=DY[d], sx=DX[(d+1)%4], sy=DY[(d+1)%4];
  for(var k=1;k<=R;k++){ var sp=Math.floor(k/2); for(var o=-sp;o<=sp;o++){ var x=gx+fx*k+sx*o, y=gy+fy*k+sy*o; if(x<0||y<0||x>=M.w||y>=M.h) continue; if(M.t[y*M.w+x]) continue; if(los(M,gx,gy,x,y)) out.push(y*M.w+x); } }
  return out; }
function los(M,ax,ay,bx,by){ var n=Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay))*3); for(var i=1;i<n;i++){ var u=i/n, x=Math.round(ax+(bx-ax)*u), y=Math.round(ay+(by-ay)*u); if(M.t[y*M.w+x]) return false; } return true; }
function bfs(M,sx,sy,block){ var D=new Int16Array(M.w*M.h).fill(-1), q=[sy*M.w+sx]; D[q[0]]=0; for(var i=0;i<q.length;i++){ var c=q[i], x=c%M.w, y=(c/M.w)|0; for(var d=0;d<4;d++){ var nx=x+DX[d], ny=y+DY[d]; if(nx<0||ny<0||nx>=M.w||ny>=M.h) continue; var n=ny*M.w+nx; if(D[n]>=0||M.t[n]||(block&&block[n])) continue; D[n]=D[c]+1; q.push(n); } } return D; }
function run(M,x,y,d){ var c=[]; for(var k=0;k<5;k++){ var nx=x+DX[d]*k, ny=y+DY[d]*k; if(nx<0||ny<0||nx>=M.w||ny>=M.h||M.t[ny*M.w+nx]) break; c.push(ny*M.w+nx); } return c; }
function allVis(M,g,R){ var s={}; function add(x,y,d){ vis(M,x,y,d,R).forEach(function(i){ s[i]=1; }); }
  if(g.ty==="st") add(g.x,g.y,g.d); else if(g.ty==="rot") for(var d=0;d<4;d++) add(g.x,g.y,d); else g.path.forEach(function(c){ add(c%M.w,(c/M.w)|0,g.pd); add(c%M.w,(c/M.w)|0,(g.pd+2)%4); }); return s; }
function solvable(M,gs,R){ var alive=gs.slice(), guard=0;
  while(alive.length&&guard++<20){ var block={}; alive.forEach(function(g){ if(g.ty==="st") vis(M,g.x,g.y,g.d,R).forEach(function(i){ block[i]=1; }); (g.path||[g.y*M.w+g.x]).forEach(function(i){ block[i]=1; }); });
    var D=bfs(M,M.sx,M.sy,block), hit=-1;
    for(var i=0;i<alive.length&&hit<0;i++){ var g=alive[i], own=g.ty==="st"?vis(M,g.x,g.y,g.d,R):[];
      var cells=g.path?g.path:[g.y*M.w+g.x];
      cells.forEach(function(c){ var x=c%M.w,y=(c/M.w)|0; for(var d=0;d<4;d++){ var nx=x+DX[d],ny=y+DY[d]; if(nx<0||ny<0||nx>=M.w||ny>=M.h) continue; var n=ny*M.w+nx; if(D[n]>=0&&own.indexOf(n)<0) hit=i; } }); }
    if(hit<0) return false; alive.splice(hit,1); }
  return !alive.length; }
function gen(L){ var C=cfg(L), w=C.w, h=C.h;
  for(var tr=0;tr<900;tr++){ var R=A.rng(A.hash("cc"+L+":"+tr)), M={w:w,h:h,t:new Uint8Array(w*h),sx:Math.floor(w/2),sy:h-1};
    var ri=function(n){ return Math.floor(R()*n); };
    for(var i=0;i<C.walls;i++){ var x=ri(w), y=ri(h-2), d=ri(4), ln=2+ri(3); for(var k=0;k<ln;k++){ var nx=x+DX[d]*k, ny=y+DY[d]*k; if(nx<0||ny<0||nx>=w||ny>=h-2) break; M.t[ny*w+nx]=1; } }
    for(var j=0;j<C.crates;j++){ var cx=ri(w), cy=ri(h-2); if(!M.t[cy*w+cx]) M.t[cy*w+cx]=2; }
    var D=bfs(M,M.sx,M.sy), fl=0, rc=0; for(var c=0;c<w*h;c++){ if(!M.t[c]){ fl++; if(D[c]>=0) rc++; } } if(rc!==fl||fl<w*h*.55) continue;
    var gs=[], taken={}, ok=true, tries=0;
    while(gs.length<C.ng&&tries++<200){ var gx=ri(w), gy=ri(Math.max(1,h-4)); var ci=gy*w+gx; if(M.t[ci]||taken[ci]) continue;
      var near=false; gs.forEach(function(g){ if(Math.abs(g.x-gx)+Math.abs(g.y-gy)<(tr<500?4:3)) near=true; (g.path||[]).forEach(function(q){ if(Math.abs(q%w-gx)+Math.abs(((q/w)|0)-gy)<3) near=true; }); }); if(near) continue;
      var r=R(), ty=(C.pat&&r<.3)?"pat":(C.rot&&r<.65)?"rot":"st", g={x:gx,y:gy,d:ri(4),ty:ty};
      if(ty==="pat"){ var best=null; for(var d=0;d<4;d++){ var rn=run(M,gx,gy,d); if(rn.length>=3&&(!best||rn.length>best.length)){ best=rn; g.pd=d; } }
        if(!best){ g.ty="st"; } else { var bad=false; best.forEach(function(q){ if(taken[q]) bad=true; }); if(bad) continue; g.path=best; best.forEach(function(q){ taken[q]=1; }); g.d=g.pd; } }
      taken[ci]=1; gs.push(g); }
    if(gs.length<C.ng) continue;
    var st=M.sy*w+M.sx; gs.forEach(function(g){ if(allVis(M,g,C.R)[st]) ok=false; }); if(!ok) continue;
    /* pahredaar raasta band na karein: baaki sab khaali jagah pahunch me rahe */
    var gb={}; gs.forEach(function(g){ (g.path||[g.y*w+g.x]).forEach(function(q){ gb[q]=1; }); }); var D3=bfs(M,M.sx,M.sy,gb), cut=false; for(var c3=0;c3<w*h;c3++){ if(!M.t[c3]&&!gb[c3]&&D3[c3]<0) cut=true; } if(cut) continue;
    if(!solvable(M,gs,C.R)) continue;
    /* laser: ek line, jalti-bujhti */
    var lz=[]; for(var z=0;z<C.laser;z++){ for(var q2=0;q2<40;q2++){ var lx=ri(w), ly=1+ri(h-4), dd=R()<.5?1:2, cells=[]; for(var k2=0;k2<3;k2++){ var ax=lx+DX[dd]*k2, ay=ly+DY[dd]*k2; if(ax>=w||ay>=h-2||M.t[ay*w+ax]||taken[ay*w+ax]) break; cells.push(ay*w+ax); }
      if(cells.length>=3){ lz.push({c:cells,d:dd,ph:R()*3,on:1.3,off:1.8}); break; } } }
    /* heera: sabse door wali khaali jagah */
    var far=-1, fc=-1; for(var c2=0;c2<w*h;c2++){ if(!M.t[c2]&&!taken[c2]&&D[c2]>far){ far=D[c2]; fc=c2; } }
    M.gem=fc; M.gs=gs; M.lz=lz; M.C=C; M.seed=tr;
    gs.forEach(function(g){ g.sk=g.ty==="pat"&&C.dog&&R()<.45?"dog":g.ty==="st"&&C.shield&&R()<.5?"shield":g.ty==="rot"?"lamp":(R()<.5?"pol":"cop"); });
    M.sh=-1; if(C.star){ var cand=[]; for(var c4=0;c4<w*h;c4++){ if(!M.t[c4]&&!taken[c4]&&c4!==fc&&D[c4]>=3&&D[c4]<=far-2) cand.push(c4); } if(cand.length) M.sh=cand[ri(cand.length)]; }
    return M; }
  /* bachav: seedha saada level */
  var M2={w:w,h:h,t:new Uint8Array(w*h),sx:Math.floor(w/2),sy:h-1,C:C,lz:[],gem:0}; M2.gs=[{x:Math.floor(w/2),y:1,d:0,ty:"st"}]; return M2; }

/* ---------- menu ---------- */
function menu(){
  stop(); var b=body(); if(!b){ A.screen("ccw"); b=body(); } b.textContent="";
  b.appendChild(A.head(t("Chupke Chupke"),function(){ A.hub(); },null,["cc_ic2","🥷"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load();
  var hero=el("div","pkhero"); hero.appendChild(A.img("/brand/cc_ban2.webp?v=1","","🥷🔦")); sc.appendChild(hero);
  var lv=el("div","shlv"); lv.appendChild(el("small",null,t("Agla level"))); lv.appendChild(el("b",null,String(st.lv))); lv.appendChild(el("small",null,"🏆 "+st.wins)); sc.appendChild(lv);
  sc.appendChild(B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold djplay gmbig",function(){ play(st.lv); }));
  sc.appendChild(el("p","rmhow",t("Kahin bhi tap karo — ninja wahan chupke se chalega. Pahredaar ki peeli roshni uski nazar hai: usme gaye to pakde jaoge. Pahredaar ke peeche ya bagal me pahunch jao = wo bahar 💫. Pahredaar par tap karo to ninja khud peeche se jayega. Sab hatao = jeet!")));
  var hw=el("div","pkhow"); [["gf",t("Nazar se bacho"),1],["gl",t("Ghoomne wala"),2],["gw1",t("Chalne wala"),3],["shur",t("Shuriken (L5)"),5],["lz",t("Laser (L8)"),8],["dog",t("Kutta: tez chalta (L10)"),10],["gsh",t("Dhaal: saamne se shuriken nahi (L12)"),12],["gem",t("Heera = 3⭐"),1]].forEach(function(x){ var lk=st.lv<x[2], d=el("div",lk?"lk":null); d.appendChild(dspr(x[0],40)); d.appendChild(el("small",null,lk?"🔒 L"+x[2]:x[1])); hw.appendChild(d); }); sc.appendChild(hw);
  sc.appendChild(el("p","rmfoot",t("💎 Heera bhi uthao aur ek baar bhi mat pakde jao = 3⭐. Level 8 se 🔴 laser — jab bujhe tab niklo.")));
}

/* ---------- khel ---------- */
function play(L){
  var b=body(); if(!b){ A.screen("ccw"); b=body(); } stop(); b.textContent="";
  var st=load(); L=L||st.lv; var M=gen(L), C=M.C;
  G={L:L,M:M,C:C,gs:M.gs.map(function(g){ return {x:g.x,y:g.y,d:g.d,ty:g.ty,path:g.path,pd:g.pd,sk:g.sk||"cop",pi:0,dir:1,px:g.x,py:g.y,wait:0,rt:C.rotT*(.5+Math.random()*.5),out:0,al:0}; }),
    hx:M.sx,hy:M.sy,cx:M.sx,cy:M.sy,path:[],lives:3,hit:0,gem:M.gem>=0,got:false,star:0,shp:M.sh>=0,aim:false,proj:null,t:0,spot:0,live:true,raf:0,last:performance.now(),pause:false,care:false,done:false,fx:[],shake:0,flash:0,msg:"",msgT:0};
  A.G={stop:stop,get care(){ return G&&G.care; },set care(v){ if(G) G.care=v; },get pause(){ return G&&G.pause; },set pause(v){ if(G) G.pause=v; }};
  b.appendChild(A.head(t("Chupke Chupke"),function(){ menu(); },el("span","rminfo",t("Level")+" "+L),["cc_ic2","🥷"]));
  var top=el("div","pktop"); G.hl=el("span","pklv",""); G.gl=el("b","pksc",""); G.tl=el("span","pktm",""); top.appendChild(G.hl); top.appendChild(G.gl); top.appendChild(G.tl); b.appendChild(top);
  var wrap=el("div","rmcw"), cv=document.createElement("canvas"); cv.className="rmcv cccv"; wrap.appendChild(cv); b.appendChild(wrap); G.wrap=wrap;
  var bt=el("div","rmbtns "+(C.star?"b4":"b3"));
  bt.appendChild(B("⏸ "+t("Ruko"),"",function(){ if(!G||G.done) return; G.pause=!G.pause; this.textContent=G.pause?"▶ "+t("Chalu"):"⏸ "+t("Ruko"); }));
  if(C.star){ G.sb=B("⭐ "+t("Phenko")+" ×"+G.star,"",function(){ if(!G||G.done) return; if(G.star<=0){ A.toast(t(G.shp?"Pehle naqshe par pada shuriken uthao":"Shuriken khatam")); return; } G.aim=!G.aim; this.classList.toggle("gold",G.aim); if(G.aim) A.toast(t("Ab seedhi line wale pahredaar par tap karo")); }); bt.appendChild(G.sb); }
  bt.appendChild(B("↺",'',function(){ play(L); })); bt.appendChild(B("🏠",'',function(){ menu(); })); b.appendChild(bt);
  G.cv=cv; G.c=cv.getContext("2d"); size(); bind(cv); hud(); loop();
  if(L===1) say(t("Pahredaar ke peeche jao 👆"));
}
function say(s){ if(G){ G.msg=s; G.msgT=2.2; } }
function size(){ if(!G||!G.cv) return; var w=G.cv.parentNode, W=Math.max(260,w.clientWidth||340), H=Math.max(300,(w.clientHeight||480)-4), M=G.M;
  var cs=Math.floor(Math.min(W/M.w,H/M.h)); G.cs=cs; G.W=cs*M.w; G.H=cs*M.h; G.dpr=Math.min(2.5,window.devicePixelRatio||1);
  G.cv.style.width=G.W+"px"; G.cv.style.height=G.H+"px"; G.cv.width=Math.round(G.W*G.dpr); G.cv.height=Math.round(G.H*G.dpr); G.bg=null; }
function hud(){ if(!G) return; var left=G.gs.filter(function(g){ return !g.out; }).length; G.hl.textContent=("❤️".repeat(G.lives))+("🖤".repeat(3-G.lives)); G.gl.textContent="👮 "+left+" / "+G.gs.length;
  G.tl.textContent=(G.gem?(G.got?"💎✓":"💎"):"")+" ⏱ "+Math.floor(G.t); if(G.sb) G.sb.textContent="⭐ "+t("Phenko")+" ×"+G.star; }
function gcell(g){ return Math.round(g.py)*G.M.w+Math.round(g.px); }
function gvis(g){ var k=Math.round(g.px)+","+Math.round(g.py)+","+g.d; if(g._k!==k){ g._k=k; g._v=vis(G.M,Math.round(g.px),Math.round(g.py),g.d,G.C.R); } return g._v; }
function blocked(){ var b={}; G.gs.forEach(function(g){ if(!g.out) b[gcell(g)]=1; }); return b; }
/* ninja samajhdar hai: khade pahredaar ki roshni se bach kar raasta chunta hai, na mile to seedha */
function pathTo(tx,ty){ var M=G.M, bl=blocked(), sx=G.cx, sy=G.cy, tgt=ty*M.w+tx, safe={}; for(var k in bl) safe[k]=1;
  G.gs.forEach(function(g){ if(!g.out&&g.ty==="st") gvis(g).forEach(function(i){ if(i!==tgt) safe[i]=1; }); }); (M.lz||[]).forEach(function(z){ z.c.forEach(function(i){ if(i!==tgt) safe[i]=1; }); });
  var D=bfs(M,sx,sy,safe); if(D[tgt]<0) D=bfs(M,sx,sy,bl); if(D[tgt]<0) return null;
  var p=[tgt]; while(D[p[0]]>0){ var c=p[0], x=c%M.w, y=(c/M.w)|0, nx=-1; for(var d=0;d<4;d++){ var ax=x+DX[d], ay=y+DY[d]; if(ax<0||ay<0||ax>=M.w||ay>=M.h) continue; var n=ay*M.w+ax; if(D[n]===D[c]-1){ nx=n; break; } } if(nx<0) return null; p.unshift(nx); } p.shift(); return p; }
function bind(cv){ cv.addEventListener("pointerdown",function(e){ if(!G||G.done||G.pause) return; e.preventDefault(); var r=cv.getBoundingClientRect(), x=Math.floor((e.clientX-r.left)/G.cs), y=Math.floor((e.clientY-r.top)/G.cs); tap(x,y); }); }
function tap(x,y){ var M=G.M; if(x<0||y<0||x>=M.w||y>=M.h) return; var ci=y*M.w+x, gi=-1;
  G.gs.forEach(function(g,i){ if(!g.out&&gcell(g)===ci) gi=i; });
  if(G.aim&&gi>=0){ throwAt(G.gs[gi]); return; }
  if(gi>=0){ /* pahredaar par tap: uske peeche ya bagal wali sabse paas jagah */
    var g=G.gs[gi], v=gvis(g), best=null; for(var d=0;d<4;d++){ var ax=x+DX[d], ay=y+DY[d]; if(ax<0||ay<0||ax>=M.w||ay>=M.h||M.t[ay*M.w+ax]) continue; var p=(ax===G.cx&&ay===G.cy)?[]:pathTo(ax,ay); if(!p) continue; var sc=p.length+(v.indexOf(ay*M.w+ax)>=0?50:0)+(d===g.d?30:0); if(!best||sc<best.s) best={s:sc,p:p}; }
    if(best){ G.path=best.p; if(!best.p.length) arrive(); } else A.toast(t("Waha tak raasta nahi"));
    return; }
  if(M.t[ci]){ A.haptic&&A.haptic("light"); return; }
  var p2=pathTo(x,y); if(p2){ G.path=p2; G.tap={x:x,y:y,t:.5}; } }
function throwAt(g){ var gx=Math.round(g.px), gy=Math.round(g.py), M=G.M; G.aim=false; if(G.sb) G.sb.classList.remove("gold");
  if(gx!==G.cx&&gy!==G.cy){ A.toast(t("Shuriken sirf seedhi line me jaata hai (upar-neeche ya daayen-baayen)")); return; }
  var dist=Math.abs(gx-G.cx)+Math.abs(gy-G.cy); if(dist>6){ A.toast(t("Bahut door hai — 6 khaane tak")); return; }
  if(!los(M,G.cx,G.cy,gx,gy)){ A.toast(t("Beech me deewar hai")); return; }
  G.star--; G.proj={x:G.cx,y:G.cy,tx:gx,ty:gy,g:g,u:0,n:dist}; A.sfx&&A.sfx("whoosh"); hud(); }
function arrive(){ var M=G.M; if(G.shp&&G.cy*M.w+G.cx===M.sh){ G.shp=false; G.star++; A.sfx&&A.sfx("coin"); say("⭐ "+t("Shuriken mila!")); hud(); } if(G.gem&&!G.got&&G.cy*M.w+G.cx===M.gem){ G.got=true; A.sfx&&A.sfx("coin"); say("💎 "+t("Heera mil gaya!")); hud(); }
  var hc=G.cy*M.w+G.cx; G.gs.forEach(function(g){ if(g.out) return; var gx=Math.round(g.px), gy=Math.round(g.py); if(Math.abs(gx-G.cx)+Math.abs(gy-G.cy)!==1) return; if(gvis(g).indexOf(hc)>=0) return; knock(g); }); }
function knock(g){ g.out=1; g.ot=0; G.kt=.35; A.sfx&&A.sfx("pop"); A.haptic&&A.haptic("medium"); G.shake=.15; for(var i=0;i<10;i++) G.fx.push({x:g.px+.5,y:g.py+.5,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,l:.6,c:"#ffd60a"});
  var left=G.gs.filter(function(x){ return !x.out; }).length; say(left?["💫 "+t("Chup chaap!"),"💫 "+t("Ek gaya!"),"💫 "+t("Shhh...")][left%3]:"🎉"); hud(); if(!left) setTimeout(function(){ if(G&&!G.done) end(true); },450); }
function caught(g,why){ if(G.done||G.inv>0) return; G.lives--; G.hit++; G.flash=.5; G.shake=.4; A.sfx&&A.sfx("hurt"); A.haptic&&A.haptic("heavy");
  if(g){ g.al=.8; G.shot={x1:g.px+.5,y1:g.py+.5,x2:G.hx+.5,y2:G.hy+.5,l:.4}; } say(why==="laser"?"🔴 "+t("Laser se chhoo gaye!"):"❗ "+t("Pakde gaye!")); hud();
  if(G.lives<=0){ G.done=true; setTimeout(function(){ end(false); },700); return; }
  G.path=[]; G.hx=G.cx=G.M.sx; G.hy=G.cy=G.M.sy; G.spot=0; G.inv=1; }
function upd(dt){ var M=G.M, C=G.C; G.t+=dt; if(G.kt>0) G.kt-=dt; if(G.inv>0) G.inv-=dt; if(G.flash>0) G.flash-=dt; if(G.shake>0) G.shake-=dt; if(G.msgT>0) G.msgT-=dt; if(G.tap){ G.tap.t-=dt; if(G.tap.t<=0) G.tap=null; }
  if(Math.floor(G.t)!==G._ts){ G._ts=Math.floor(G.t); hud(); }
  /* pahredaar */
  G.gs.forEach(function(g){ if(g.out){ g.ot+=dt; return; } if(g.al>0) g.al-=dt; if(g.sus>0) g.sus-=dt;
    if(g.ty==="rot"){ g.rt-=dt; if(g.rt<=0){ g.d=(g.d+1)%4; g.rt=C.rotT; } }
    else if(g.ty==="pat"){ if(g.wait>0){ g.wait-=dt; if(g.wait<=0){ g.dir=-g.dir; g.d=(g.d+2)%4; } return; }
      var n=g.path.length-1, sp=(g.sk==="dog"?1.9:1.25)*dt; g.pi+=g.dir*sp; if(g.pi>=n){ g.pi=n; g.wait=.9; } if(g.pi<=0){ g.pi=0; g.wait=.9; }
      var a=g.path[Math.floor(g.pi)], bb=g.path[Math.min(n,Math.floor(g.pi)+1)], u=g.pi-Math.floor(g.pi); g.px=(a%M.w)*(1-u)+(bb%M.w)*u; g.py=((a/M.w)|0)*(1-u)+((bb/M.w)|0)*u;
      /* raste me ninja khada ho to rukta hai */
      var nc=gcell(g); if(nc===G.cy*M.w+G.cx){ g.pi-=g.dir*sp; } } });
  /* ninja chalna */
  if(G.path.length){ var nxt=G.path[0], tx=nxt%M.w, ty=(nxt/M.w)|0, bl=blocked();
    if(bl[nxt]){ G.path=[]; } else { var sp2=3.8*dt, dx=tx-G.hx, dy=ty-G.hy, dl=Math.abs(dx)+Math.abs(dy);
      if(dl<=sp2){ G.hx=tx; G.hy=ty; G.cx=tx; G.cy=ty; G.path.shift(); } else { if(dx) G.hx+=Math.sign(dx)*Math.min(sp2,Math.abs(dx)); else G.hy+=Math.sign(dy)*Math.min(sp2,Math.abs(dy)); if(Math.abs(G.hx-tx)<.5&&Math.abs(G.hy-ty)<.5){ G.cx=tx; G.cy=ty; } } } }
  /* khada ho to paas aaye pahredaar ko bhi peeche se pakad sakta hai */
  if(G.hx===G.cx&&G.hy===G.cy) arrive();
  /* shuriken */
  if(G.proj){ var p=G.proj; p.u+=dt*12/Math.max(1,p.n); if(p.u>=1){ var pg=p.g; if(!pg.out){ if(pg.sk==="shield"&&DX[pg.d]===-Math.sign(p.tx-p.x)&&DY[pg.d]===-Math.sign(p.ty-p.y)){ say("🛡 "+t("Dhaal se takra gaya!")); A.sfx&&A.sfx("bad"); pg.al=.6; } else knock(pg); } G.proj=null; } }
  /* laser */
  var hc=G.cy*M.w+G.cx; M.lz.forEach(function(z){ var per=z.on+z.off, ph=(G.t+z.ph)%per; z.act=ph<z.on; z.warn=!z.act&&per-ph<.4; if(z.act&&z.c.indexOf(hc)>=0) caught(null,"laser"); });
  /* nazar */
  var seen=null; G.gs.forEach(function(g){ if(!g.out&&gvis(g).indexOf(hc)>=0) seen=g; });
  if(seen&&G.inv<=0){ G.spot+=dt; seen.sus=.2; if(G.spot>.5){ G.spot=0; caught(seen); } } else G.spot=Math.max(0,G.spot-dt*2);
  for(var i=G.fx.length-1;i>=0;i--){ var f=G.fx[i]; f.x+=f.vx*dt; f.y+=f.vy*dt; f.l-=dt; if(f.l<=0) G.fx.splice(i,1); }
  if(G.shot){ G.shot.l-=dt; if(G.shot.l<=0) G.shot=null; } }
function bgDraw(){ if(!ok()) return null; var d=G.dpr, cv=document.createElement("canvas"); cv.width=G.cv.width; cv.height=G.cv.height; var c=cv.getContext("2d"); if(!c) return null; c.setTransform(d,0,0,d,0,0); paint(c); return cv; }
function paint(c){ var cs=G.cs, M=G.M;
  for(var y=0;y<M.h;y++) for(var x=0;x<M.w;x++){ var v=M.t[y*M.w+x], X=x*cs, Y=y*cs;
    if(!tile(c,["fl","fl2","fl","fl3"][(x*7+y*13)%4],X,Y,cs+.5,cs+.5)){ c.fillStyle=(x+y)%2?"#2b3140":"#30374a"; c.fillRect(X,Y,cs,cs); }
    if(v===1&&ok()){ tile(c,"wall",X,Y,cs+.5,cs+.5); continue; }
    if(v===2&&ok()){ tile(c,(x+y)%3?"crate":"barrel",X+cs*.06,Y+cs*.06,cs*.88,cs*.88); continue; }
    if(v===1){ c.fillStyle="#141822"; c.fillRect(X,Y,cs,cs); c.fillStyle="#475066"; c.fillRect(X,Y,cs,cs*.22); c.fillStyle="rgba(0,0,0,.35)"; c.fillRect(X,Y+cs,cs,Math.min(cs*.18,(M.h-y-1)?cs*.18:0)); }
    if(v===2){ var m=cs*.1; c.fillStyle="#8a5a2b"; c.fillRect(X+m,Y+m,cs-2*m,cs-2*m); c.strokeStyle="#5a3712"; c.lineWidth=Math.max(2,cs*.07); c.strokeRect(X+m,Y+m,cs-2*m,cs-2*m); c.beginPath(); c.moveTo(X+m,Y+m); c.lineTo(X+cs-m,Y+cs-m); c.moveTo(X+cs-m,Y+m); c.lineTo(X+m,Y+cs-m); c.stroke(); } }
  /* shuruat ka nishaan */
  c.fillStyle="rgba(34,197,94,.25)"; c.fillRect(M.sx*cs,M.sy*cs,cs,cs); }
function draw(){ var c=G.c, cs=G.cs, M=G.M, d=G.dpr; c.setTransform(d,0,0,d,0,0); if(!G.bg&&!G.nobg) G.bg=bgDraw();
  c.save(); if(G.shake>0) c.translate((Math.random()-.5)*10*G.shake,(Math.random()-.5)*10*G.shake);
  if(G.bg){ c.setTransform(1,0,0,1,0,0); c.drawImage(G.bg,0,0); c.restore(); c.save(); c.setTransform(d,0,0,d,0,0); if(G.shake>0) c.translate((Math.random()-.5)*10*G.shake,(Math.random()-.5)*10*G.shake); } else paint(c);
  /* laser */
  (M.lz||[]).forEach(function(z){ z.c.forEach(function(ci,i){ var x=(ci%M.w)*cs, y=((ci/M.w)|0)*cs; if(i===0||i===z.c.length-1){ if(!spr(c,z.act?"lz":"lz0",x+cs/2,y+cs*.8,cs*.6)){ c.fillStyle="#555"; c.beginPath(); c.arc(x+cs/2,y+cs/2,cs*.12,0,6.283); c.fill(); } } });
    var a=z.c[0], b=z.c[z.c.length-1]; if(z.act||z.warn){ c.strokeStyle=z.act?"rgba(255,40,40,.9)":"rgba(255,40,40,.25)"; c.lineWidth=z.act?cs*.12:cs*.05; c.shadowColor="#ff2020"; c.shadowBlur=z.act?12:0; c.beginPath(); c.moveTo((a%M.w)*cs+cs/2,((a/M.w)|0)*cs+cs/2); c.lineTo((b%M.w)*cs+cs/2,((b/M.w)|0)*cs+cs/2); c.stroke(); c.shadowBlur=0; } });
  /* nazar (roshni) */
  G.gs.forEach(function(g){ if(g.out) return; var v=gvis(g), al=g.al>0; c.fillStyle=al?"rgba(255,60,60,.4)":"rgba(255,226,110,.26)"; v.forEach(function(ci){ c.fillRect((ci%M.w)*cs+1,((ci/M.w)|0)*cs+1,cs-2,cs-2); }); });
  /* heera */
  if(G.gem&&!G.got&&M.gem>=0){ var gx=(M.gem%M.w)*cs+cs/2, gy=((M.gem/M.w)|0)*cs+cs/2+Math.sin(G.t*4)*cs*.05, r=cs*.26; if(spr(c,["gem","gem1","gem2","gem3","gem4"][G.L%5],gx,gy+cs*.32,cs*.62)){} else { c.fillStyle="#4de8ff"; c.beginPath(); c.moveTo(gx,gy-r); c.lineTo(gx+r,gy); c.lineTo(gx,gy+r*1.2); c.lineTo(gx-r,gy); c.closePath(); c.fill(); c.fillStyle="rgba(255,255,255,.7)"; c.beginPath(); c.moveTo(gx,gy-r); c.lineTo(gx+r*.4,gy); c.lineTo(gx,gy); c.fill(); } }
  if(G.shp&&M.sh>=0){ var sx2=(M.sh%M.w)*cs+cs/2, sy2=((M.sh/M.w)|0)*cs+cs/2; c.globalAlpha=.6+.4*Math.sin(G.t*5); if(!spr(c,"shur",sx2,sy2+cs*.28,cs*.56,false,G.t*2)){ c.fillStyle="#d8dde6"; c.fillRect(sx2-4,sy2-4,8,8); } c.globalAlpha=1; }
  if(G.tap){ c.strokeStyle="rgba(255,255,255,"+G.tap.t+")"; c.lineWidth=2; c.strokeRect(G.tap.x*cs+3,G.tap.y*cs+3,cs-6,cs-6); }
  /* raasta */
  if(G.path.length){ c.fillStyle="rgba(255,255,255,.35)"; G.path.forEach(function(ci){ c.beginPath(); c.arc((ci%M.w)*cs+cs/2,((ci/M.w)|0)*cs+cs/2,cs*.07,0,6.283); c.fill(); }); }
  /* pahredaar */
  G.gs.slice().sort(function(a,b){ return a.py-b.py; }).forEach(function(g){ var x=g.px*cs+cs/2, y=g.py*cs+cs/2, r=cs*.32;
    if(ok()){ var H=cs*1.25, by=y+cs*.42, fl=DX[g.d]<0;
      if(g.out){ c.globalAlpha=.9; spr(c,g.sk==="dog"?"dog":g.sk==="pol"?"p_ko":"gko",x,by,g.sk==="dog"?cs*.8:cs*.9,false,g.sk==="dog"?1.57:0); c.globalAlpha=1; for(var s3=0;s3<3;s3++){ var a3=g.ot*4+s3*2.09; c.fillStyle="#ffd60a"; c.font="bold "+Math.round(cs*.22)+"px sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("★",x+Math.cos(a3)*r,y-r*1.2+Math.sin(a3)*r*.4); } return; }
      c.fillStyle="rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x,by-cs*.04,cs*.3,cs*.1,0,0,6.283); c.fill();
      var n=g.sk==="dog"?"dog":g.sk==="shield"?"gsh":g.sk==="lamp"?"gl":g.ty==="pat"?(Math.floor(G.t*6)%2?"gw1":"gw2"):(g.d===0?"gb":"gf");
      if(g.al>.35&&g.sk!=="dog") n="gm";
      if(g.sk==="pol"){ n=g.al>.35?"p_m":g.ty==="pat"?(Math.floor(G.t*6)%2?"p_w1":"p_w2"):(g.d===0?"p_b":"p_f"); }
      spr(c,n,x,by,g.sk==="dog"?cs*.95:H,fl);
      if(g.ty==="rot"){ var left=g.rt/G.C.rotT; c.strokeStyle="rgba(255,255,255,.7)"; c.lineWidth=2; c.beginPath(); c.arc(x,y,r+3,-1.57,-1.57+6.283*left); c.stroke(); }
      var fx2=DX[g.d], fy2=DY[g.d]; c.fillStyle="rgba(255,240,150,.85)"; c.beginPath(); c.moveTo(x+fx2*cs*.62,y+fy2*cs*.62); c.lineTo(x+fx2*cs*.42-fy2*cs*.1,y+fy2*cs*.42+fx2*cs*.1); c.lineTo(x+fx2*cs*.42+fy2*cs*.1,y+fy2*cs*.42-fx2*cs*.1); c.fill();
      if(g.al>0||g.sus>0){ c.fillStyle=g.al>.35?"#ff3030":"#ffd60a"; c.font="900 "+Math.round(cs*.45)+"px sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=3; c.strokeStyle="#000"; c.strokeText(g.al>.35?"!":"?",x,by-H-cs*.1); c.fillText(g.al>.35?"!":"?",x,by-H-cs*.1); }
      return; }
    if(g.out){ c.globalAlpha=.75; c.fillStyle="#5b6478"; c.beginPath(); c.ellipse(x,y,r*1.1,r*.6,.5,0,6.283); c.fill(); c.globalAlpha=1; for(var s=0;s<3;s++){ var a=g.ot*4+s*2.09; c.fillStyle="#ffd60a"; c.font="bold "+Math.round(cs*.22)+"px sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("★",x+Math.cos(a)*r,y-r*.6+Math.sin(a)*r*.4); } return; }
    var fx=DX[g.d], fy=DY[g.d]; c.strokeStyle="#222"; c.lineWidth=cs*.1; c.beginPath(); c.moveTo(x+fx*r*.4,y+fy*r*.4); c.lineTo(x+fx*r*1.3,y+fy*r*1.3); c.stroke();
    c.fillStyle=g.ty==="rot"?"#3b6fd8":g.ty==="pat"?"#2f9e5b":"#b04040"; c.beginPath(); c.arc(x,y,r,0,6.283); c.fill(); c.lineWidth=2; c.strokeStyle="rgba(0,0,0,.5)"; c.stroke();
    c.fillStyle="#1d2230"; c.beginPath(); c.arc(x-fx*r*.15,y-fy*r*.15,r*.62,0,6.283); c.fill();
    c.fillStyle="#ffe0b8"; c.beginPath(); c.arc(x+fx*r*.4-fy*r*.3,y+fy*r*.4+fx*r*.3,r*.13,0,6.283); c.arc(x+fx*r*.4+fy*r*.3,y+fy*r*.4-fx*r*.3,r*.13,0,6.283); c.fill();
    if(g.ty==="rot"){ var left=g.rt/G.C.rotT; c.strokeStyle="rgba(255,255,255,.6)"; c.lineWidth=2; c.beginPath(); c.arc(x,y,r+3,-1.57,-1.57+6.283*left); c.stroke(); }
    if(g.al>0||g.sus>0){ c.fillStyle=g.al>.35?"#ff3030":"#ffd60a"; c.font="900 "+Math.round(cs*.45)+"px sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.fillText(g.al>.35?"!":"?",x,y-r*1.6); } });
  /* ninja */
  var hx=G.hx*cs+cs/2, hy=G.hy*cs+cs/2, hr=cs*.3, blink=G.inv>0&&Math.floor(G.t*10)%2;
  if(!blink&&ok()){ var nd0=G.path.length?G.path[0]:-1, mv=nd0>=0; if(mv){ var ddx=(nd0%M.w)-G.hx; if(ddx) G.nfl=ddx<0; }
    var nn=G.kt>0?"nx":mv?"n"+(1+Math.floor(G.t*10)%4):"n0"; c.fillStyle="rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(hx,hy+cs*.38,cs*.28,cs*.09,0,0,6.283); c.fill();
    if(G.spot>0){ c.strokeStyle="rgba(255,50,50,"+Math.min(1,G.spot*4)+")"; c.lineWidth=3; c.beginPath(); c.ellipse(hx,hy+cs*.38,cs*.4,cs*.15,0,0,6.283); c.stroke(); }
    spr(c,nn,hx,hy+cs*.42,G.kt>0?cs*1.3:cs*1.2,!!G.nfl); blink=true; }
  if(!blink){
    c.fillStyle="#111"; c.beginPath(); c.arc(hx,hy,hr,0,6.283); c.fill(); c.strokeStyle="#e0303a"; c.lineWidth=hr*.28; c.beginPath(); c.arc(hx,hy,hr*.86,3.5,5.9); c.stroke();
    var nd=G.path.length?G.path[0]:-1, ex=0, ey=-1; if(nd>=0){ ex=Math.sign((nd%M.w)-G.hx); ey=Math.sign(((nd/M.w)|0)-G.hy); if(!ex&&!ey) ey=-1; }
    c.fillStyle="#fff"; c.beginPath(); c.arc(hx+ex*hr*.35-ey*hr*.28,hy+ey*hr*.35+ex*hr*.28,hr*.14,0,6.283); c.arc(hx+ex*hr*.35+ey*hr*.28,hy+ey*hr*.35-ex*hr*.28,hr*.14,0,6.283); c.fill();
    if(G.spot>0){ c.strokeStyle="rgba(255,50,50,"+Math.min(1,G.spot*4)+")"; c.lineWidth=3; c.beginPath(); c.arc(hx,hy,hr+4,0,6.283); c.stroke(); } }
  if(G.aim){ c.strokeStyle="rgba(255,214,10,.6)"; c.setLineDash([4,4]); c.lineWidth=2; c.strokeRect(0,G.cy*cs,G.W,cs); c.strokeRect(G.cx*cs,0,cs,G.H); c.setLineDash([]); }
  if(G.proj){ var p=G.proj, px=(p.x+(p.tx-p.x)*p.u)*cs+cs/2, py=(p.y+(p.ty-p.y)*p.u)*cs+cs/2; if(spr(c,"shur",px,py+cs*.22,cs*.44,false,G.t*20)){} else { c.save(); c.translate(px,py); c.rotate(G.t*20); c.fillStyle="#d8dde6"; c.beginPath(); for(var k=0;k<8;k++){ var rr=k%2?cs*.06:cs*.18, an=k*Math.PI/4; c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr); } c.closePath(); c.fill(); c.restore(); } }
  if(G.shot){ c.strokeStyle="rgba(255,230,120,"+G.shot.l*2+")"; c.lineWidth=3; c.beginPath(); c.moveTo(G.shot.x1*cs,G.shot.y1*cs); c.lineTo(G.shot.x2*cs,G.shot.y2*cs); c.stroke(); }
  G.fx.forEach(function(f){ c.globalAlpha=Math.max(0,f.l/.6); c.fillStyle=f.c; c.fillRect(f.x*cs-2,f.y*cs-2,4,4); }); c.globalAlpha=1;
  c.restore(); c.setTransform(d,0,0,d,0,0);
  if(G.flash>0){ c.fillStyle="rgba(255,30,30,"+Math.min(.5,G.flash)+")"; c.fillRect(0,0,G.W,G.H); }
  if(G.msgT>0&&G.msg){ c.globalAlpha=Math.min(1,G.msgT*2); c.font="900 "+Math.round(Math.max(16,cs*.42))+"px system-ui,sans-serif"; c.textAlign="center"; c.textBaseline="middle"; c.lineWidth=5; c.strokeStyle="rgba(0,0,0,.7)"; c.strokeText(G.msg,G.W/2,G.H*.12); c.fillStyle="#fff"; c.fillText(G.msg,G.W/2,G.H*.12); c.globalAlpha=1; }
  if(G.pause&&!G.done){ c.fillStyle="rgba(0,0,0,.5)"; c.fillRect(0,0,G.W,G.H); c.fillStyle="#fff"; c.font="900 24px system-ui"; c.textAlign="center"; c.fillText("⏸ "+t("Ruka hua"),G.W/2,G.H/2); } }
function loop(){ if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(!G||!G.live) return; if(!document.body.contains(G.cv)){ stop(); return; }
  var now=performance.now(), dt=Math.min(.05,(now-G.last)/1000); G.last=now; if(!G.pause&&!G.care&&!document.hidden&&!G.done) upd(dt); draw(); loop._r=G.raf=requestAnimationFrame(loop); }
function end(won){ if(!G||(G.done&&won)) return; G.done=true; var st=load(), L=G.L, PR=A.pro, secs=Math.round(G.t);
  if(won){ var sr=1+(G.hit===0?1:0)+((G.got||!G.gem)?1:0); if(L>=st.lv){ st.lv=L+1; st.wins++; } A.save(KEY,st); if(PR) PR.stars(KEY,L,sr); A.sfx("win"); A.confetti&&A.confetti(); A.notify&&A.notify("success");
    setTimeout(function(){ if(!G||!G.cv||!document.body.contains(G.cv)) return; var o=A.over(G.wrap,"🥷 "+t(["Koi nahi jaan paya!","Asli ninja!","Shhh... ho gaya!","Bina awaaz ke!"][L%4]),t("Level")+" "+L+" · ⏱ "+secs+"s"+(sr<3?" · "+t("3⭐: heera uthao aur pakde mat jao"):""),null,
      [["⏭ "+t("Agla level"),"gold",function(){ A.inter(G).then(function(){ if(body()) play(L+1); }); }],["📤 "+t("Dost ko challenge karo"),"",function(){ PR&&PR.share("Chupke Chupke",L,sr); }],["🥷 "+t("Menu"),"",function(){ menu(); }]],st.wins); PR&&PR.winStars(o,sr); },500); }
  else { A.sfx("fail"); if(!G.cv||!document.body.contains(G.cv)) return; A.over(G.wrap,"🚨 "+t("Teen baar pakde gaye!"),t("Roshni ko dhyan se dekho — ghoomne wala pahredaar ghoomega, tab peeche se jao."),null,
      [["🔄 "+t("Level dobara"),"gold",function(){ play(L); }],["🥷 "+t("Menu"),"",function(){ menu(); }]]); } }
function stop(){ if(!G) return; G.live=false; cancelAnimationFrame(G.raf); if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(A.G&&A.G.stop===stop) A.G=null; }
window.addEventListener("resize",function(){ if(G&&G.live&&G.cv&&document.body.contains(G.cv)) size(); });
(function(){ var s=document.createElement("style"); s.textContent=".ccw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#1d2a44,#0a0e18 70%)}.cccv{touch-action:none}"+
".ccw .pkhero{border-radius:18px;overflow:hidden;margin:4px 0 12px;box-shadow:0 8px 24px rgba(0,0,0,.35)}.ccw .pkhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.ccw .pkhero .rmemo{display:block;font-size:4rem;text-align:center;padding:18px 0}"+
".ccw .pkhow{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}.ccw .pkhow div{text-align:center;padding:8px 2px;border-radius:12px;background:rgba(255,255,255,.07)}.ccw .pkhow b{display:block;font-size:1.6rem}.ccw .pkhow small{font-size:.7rem;opacity:.85}"+
".ccw .pktop{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-weight:800}.ccw .pksc{font-size:1.1rem}.ccw .pklv{font-size:.85rem}"; document.head.appendChild(s); })();
A.games.chupke={open:function(){ menu(); },_t:{gen:gen,cfg:cfg,vis:vis,solvable:solvable,play:play,tap:tap,upd:upd,draw:draw,arrive:arrive,get G(){ return G; },throwAt:throwAt,pathTo:pathTo}};
})();
