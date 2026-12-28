/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🚗 Jam Chhudao (v17) — 3D parking lot (dil / gol / heera / plus shape), har gaadi par teer.
   Gaadi par tap karo: teer ki taraf raasta khaali ho to gaadi nikal kar bus-stop par aati hai.
   Line ke bachche apne rang ki gaadi me baithte hain; gaadi bhari = chali gayi. Stop ki jagah bhar gayi
   aur aage wala bachcha baith na paaye = JAM. Sab bachche ghar = jeet.
   Levels unlimited (phone khud banata hai), har level thoda mushkil: zyada rang, badi parking, "?" gaadiyan (L12+).
   Madad (➕ jagah, 💡 hint, 💥 crane) free nahi — 🎒 thaile se aati hai (ASBG.inv), jo level jeetne par bharta hai.
   Data sirf phone me: localStorage "asb_jm" = {lv, wins} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.jam) return;
var el=A.el, t=A.t, B=A.B, KEY="asb_jm", G=null, ART=A.art, INV=A.inv;
var L2=A.L2||function(h){ return h; };
var COL=["red","blue","green","yellow","purple","orange","pink","cyan"], BUSC=["red","blue","green","yellow"];
var HEX={red:"#ff4545",blue:"#3b82f6",green:"#22c55e",yellow:"#facc15",purple:"#a855f7",orange:"#fb923c",pink:"#f472b6",cyan:"#22d3ee"};
var DIRS={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
var ROT={d:0,u:Math.PI,l:Math.PI/2,r:-Math.PI/2};          /* sprite ka muh neeche hai */
var ARW={d:Math.PI/2,u:-Math.PI/2,l:Math.PI,r:0};           /* teer ka kona */
var SHAPES=["heart","circle","diamond","plus","rect","heart","circle","diamond"];
var IMG={};
function img(n){ if(!IMG[n]){ var i=new Image(); i.src="/brand/"+n+".webp?v=1"; i.onload=function(){ if(G&&G.live) G.dirty=1; }; IMG[n]=i; } return IMG[n]; }
function ok(i){ return i&&i.complete&&i.naturalWidth>0; }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; return s; }
function body(){ return document.querySelector(".jmw .rmbody"); }
function back(){ stop(); A.hub(); }
function stop(){ if(G){ G.live=false; clearInterval(G.tk); } if(A.G===G) A.G=null; }
function haptic(k){ try{ A.haptic&&A.haptic(k||"light"); }catch(e){} }
function sfx(k){ try{ A.sfx(k); }catch(e){} }
function inv(k,fn){ if(INV) return INV.use(k,G.L,fn,G); return fn()!==false; }

/* ---------- shape */
function inShape(k,x,y,C,R){ var u=((x+0.5)/C)*2-1, v=((y+0.5)/R)*2-1;
  if(k==="heart"){ var X=u*1.18, Y=1.22-(v+1)*1.15, a=X*X+Y*Y-1; return a*a*a-X*X*Y*Y*Y<=0; }
  if(k==="circle") return u*u+v*v<=1.08;
  if(k==="diamond") return Math.abs(u)+Math.abs(v)<=1.25;
  if(k==="plus") return Math.abs(u)<=0.45||Math.abs(v)<=0.4;
  return true; }
function boss(L){ return L>=10&&L%10===0; }
function shapeOf(L,R_){ if(L<=3) return "rect"; if(boss(L)) return "heart"; return SHAPES[Math.floor(R_()*SHAPES.length)]; }

/* ---------- level */
function cellsOf(v){ return [[v.x,v.y]]; }
function occ(vs,R,C,skip){ var g=[]; for(var y=0;y<R;y++){ g.push([]); for(var x=0;x<C;x++) g[y].push(-1); }
  vs.forEach(function(v,i){ if(v.gone||v.leaving||i===skip) return; g[v.y][v.x]=i; }); return g; }
function clear(vs,i,R,C,g){ var v=vs[i], d=DIRS[v.dir]; g=g||occ(vs,R,C,i); var x=v.x+d[0], y=v.y+d[1];
  while(x>=0&&y>=0&&x<C&&y<R){ if(g[y][x]>=0&&g[y][x]!==i) return false; x+=d[0]; y+=d[1]; } return true; }
function gen(L,seed){
  var R_=A.rng(A.hash(seed||("jm17"+L))), bs=boss(L);
  var C=Math.min(8,5+Math.floor(L/6)), R=Math.min(10,6+Math.floor(L/5));
  if(L<=1){ C=4; R=4; } else if(L===2){ C=5; R=5; }
  if(bs){ C=Math.min(9,C+1); R=Math.min(10,R+1); }
  var shape=shapeOf(L,R_), mask=[], cnt=0, x, y, i;
  if(shape==="heart"&&C%2===0) C=C<9?C+1:C-1;
  for(y=0;y<R;y++){ mask.push([]); for(x=0;x<C;x++){ var m=inShape(shape,x,y,C,R); mask[y].push(m); if(m) cnt++; } }
  if(cnt<10){ shape="rect"; cnt=R*C; for(y=0;y<R;y++) for(x=0;x<C;x++) mask[y][x]=true; }
  var m_=L<=1?2:Math.min(8,3+Math.floor(L/4)+(bs?1:0));
  var cols=COL.slice(); for(i=cols.length-1;i>0;i--){ var j=Math.floor(R_()*(i+1)), tmp=cols[i]; cols[i]=cols[j]; cols[j]=tmp; }
  cols=cols.slice(0,m_);
  var dens=L<=1?0.4:Math.min(0.66,0.36+L*0.011+(bs?0.06:0));
  var want=Math.min(64,Math.max(4,Math.round(cnt*dens))), vs=[], g=occ([],R,C), tries=0, keys=Object.keys(DIRS);
  var cells=[]; for(y=0;y<R;y++) for(x=0;x<C;x++) if(mask[y][x]) cells.push([x,y]);
  while(vs.length<want&&tries<2500){ tries++;
    var cc=cells[Math.floor(R_()*cells.length)]; if(g[cc[1]][cc[0]]>=0) continue;
    var dir=keys[Math.floor(R_()*4)], col=cols[Math.floor(R_()*cols.length)], rr_=R_();
    var kind=(L>=3&&rr_<0.4)?"bus":((L>=2&&rr_<0.72)?"van":"car");   /* v28: zyada bus aur van, log andar dikhte hain */
    var v={x:cc[0],y:cc[1],dir:dir,col:col,kind:kind,cap:kind==="bus"?6:(kind==="van"?4:3),in:0};
    if(!clear(vs.concat([v]),vs.length,R,C)) continue;      /* rakhte waqt raasta khaali = level pakka hal hoga */
    vs.push(v); g=occ(vs,R,C);
  }
  /* nikalne ka ek sahi kram */
  var gone=vs.map(function(){ return false; }), order=[], prog=true;
  while(prog){ prog=false; var tmpv=vs.map(function(w,k){ return gone[k]?Object.assign({},w,{gone:true}):w; }), gg=occ(tmpv,R,C), can=[];
    vs.forEach(function(v2,k){ if(!gone[k]&&clear(tmpv,k,R,C,gg)) can.push(k); });
    if(can.length){ prog=true; var pick=can[Math.floor(R_()*can.length)]; gone[pick]=true; order.push(pick); } }
  var keep=order.map(function(k){ return Object.assign({},vs[k]); });
  /* "?" gaadiyan: jo shuru me nahi nikal sakti, unka rang chhupa */
  if(L>=8){ var g2=occ(keep,R,C), pm=Math.min(0.45,0.16+(L-8)*0.012);
    keep.forEach(function(v3,k){ if(!clear(keep,k,R,C,g2)&&R_()<pm) v3.myst=true; }); }
  /* line ke bachche: nikalne ke kram me, kuch-kuch gaadiyon ke bachche aapas me mile hue */
  var gs=L<=1?1:(L<6?2:(L<15?3:4)), q=[];   /* v28: bachche jaldi mil-jul jaate hain = mushkil */
  for(i=0;i<keep.length;i+=gs){ var grp=[]; keep.slice(i,i+gs).forEach(function(v4){ for(var k=0;k<v4.cap;k++) grp.push(v4.col); });
    for(var a=grp.length-1;a>0;a--){ var b=Math.floor(R_()*(a+1)), x2=grp[a]; grp[a]=grp[b]; grp[b]=x2; } q=q.concat(grp); }
  /* sajawat: jhaadi / khamba sirf un khaali khaano me jahan se koi gaadi nahi guzregi */
  var path={}; keep.forEach(function(v5){ var d=DIRS[v5.dir], px=v5.x+d[0], py=v5.y+d[1]; while(px>=0&&py>=0&&px<C&&py<R){ path[px+","+py]=1; px+=d[0]; py+=d[1]; } });
  var deco=[]; for(y=0;y<R;y++) for(x=0;x<C;x++) if(!mask[y][x]&&!path[x+","+y]&&R_()<0.5) deco.push({x:x,y:y,k:R_()<0.72?"bush":"lamp"});
  return {R:R,C:C,mask:mask,shape:shape,vs:keep,q:q,slots:L>=10?5:4,deco:deco,boss:bs};
}

/* ---------- menu */
function menu(){
  stop(); var b=body(); if(!b){ A.screen("jmw"); b=body(); } b.textContent=""; if(ART) ART.bg(b,desi()?"bgx_jam2":"cj_banner");
  var st=load();
  b.appendChild(A.head(t("Jam Chhudao"),back,null,["ic2_jam","🚗"]));
  var sc=el("div","rmscroll"); b.appendChild(sc);
  var hero=el("div","jmhero"); var hi=new Image(); hi.src="/brand/bn2_jam.webp?v=1"; hi.alt=""; hi.onerror=function(){ hi.onerror=null; hi.src="/brand/jm_banner.webp?v=1"; }; hero.appendChild(hi);
  hero.appendChild(el("span","jmhl","Level "+st.lv)); sc.appendChild(hero);
  var PR=A.pro, dy=PR?PR.daily(KEY):null;
  if(PR){ var sr=el("div","st163"); sr.appendChild(el("span",null,"⭐ "+PR.total(KEY))); sr.appendChild(el("span",null,"🏆 "+st.wins+" "+t("jeet"))); sr.appendChild(el("span",null,"🔥 "+dy.streak+" "+t("din"))); sc.appendChild(sr);
    sc.appendChild(PR.path(KEY,st.lv,function(L){ play(L); })); }
  var pb=B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold",function(){ play(st.lv); }); pb.style.cssText+="width:100%;font-size:1.15rem;padding:15px"; sc.appendChild(pb);
  if(dy){ var db=el("button","dy163"+(dy.done?" ok":"")); db.type="button"; db.appendChild(el("i",null,dy.done?"✅":"🔥"));
    var dt=el("div"); dt.appendChild(el("b",null,t("Aaj ka Challenge"))); dt.appendChild(el("small",null,dy.done?t("Aaj ka ho gaya! Kal naya aayega · streak ")+dy.streak:t("Sabke liye ek hi parking — roz khelo, streak badhao")+(dy.streak?" · 🔥 "+dy.streak:""))); db.appendChild(dt);
    db.addEventListener("click",function(){ haptic(); play(dy.L,{daily:dy}); }); sc.appendChild(db); }
  /* v24: ⏱ Rush Hour — ghadi ke saath, ek ke baad ek parking */
  var rh=el("button","dy163 jmrh"); rh.type="button"; rh.appendChild(el("i",null,"⏱")); var rt=el("div"); rt.appendChild(el("b",null,"Rush Hour"));
  rt.appendChild(el("small",null,L2("Samay khatam hone se pehle parking khaali karo — har jeet par agli, aur samay kam!","Clear the lot before time runs out — each win brings the next, with less time!")+(st.rush?" · 🏆 "+st.rush:""))); rh.appendChild(rt);
  rh.addEventListener("click",function(){ haptic(); play(Math.max(4,Math.min(st.lv,12)),{rush:1}); }); sc.appendChild(rh);
  if(INV){ var bag=el("div","jmbag"); bag.appendChild(el("b",null,"🎒 "+L2("Madad ka thaila","Your helps"))); bag.appendChild(INV.table(null,st.lv));
    bag.appendChild(el("small",null,L2("Madad free nahi — level jeeto, thaila bharta hai.","Helps aren't free — win levels to fill the bag."))); sc.appendChild(bag); }
  var hw=el("div","jmhow"); hw.appendChild(el("b",null,"🚗 "+t("Kaise khelein?")));
  [L2("Gaadi par tap karo — teer ki taraf raasta khaali ho to gaadi nikal kar bus-stop par aati hai.","Tap a car — if the road ahead is clear it drives out to the bus stop."),
   L2("Line ke bachche apne rang ki gaadi me baithte hain. Gaadi bhari = chali gayi.","Kids board the car of their colour. Full car = gone."),
   L2("Stop ki saari jagah bhar gayi aur aage wala bachcha baith na paaye = JAM!","If every stop space fills and the front kid can't board = JAM!"),
   L2("Level 12 ke baad \"?\" gaadiyan: rang tabhi dikhega jab raasta khulega.","After level 12: \"?\" cars show their colour only when their road opens."),
   L2("➕ Extra jagah · 💡 Hint · 💥 Crane (koi bhi gaadi utha lo) — thaile se.","➕ Extra space · 💡 Hint · 💥 Crane (lift any car) — from your bag.")].forEach(function(x){ hw.appendChild(el("p",null,x)); });
  sc.appendChild(hw);
  sc.appendChild(el("p","rmfoot",L2("♾ Har level aapka phone khud banata hai — levels kabhi khatam nahi honge, aur har baar thoda mushkil.","♾ Your phone makes every level — they never end, and each one is a bit harder.")));
}

/* ---------- khel */
function play(L,opt){
  opt=opt||{}; var b=body(); if(!b){ A.screen("jmw"); b=body(); } stop(); b.textContent=""; if(ART) ART.bg(b,desi()?"bgx_jam":"cj_bg_fair");
  var lv=gen(opt.daily?L:L+2,opt.daily?opt.daily.seed:null);
  G={L:L,daily:opt.daily||null,helps:0,opt:opt,R:lv.R,C:lv.C,mask:lv.mask,deco:lv.deco,vs:lv.vs,q:lv.q.slice(),q0:lv.q.length,slots:[],nslot:lv.slots,extra:0,
     anims:[],t0:Date.now(),live:true,won:false,lost:false,dirty:1,moves:0,lv:lv,pow:0,hintI:-1};
  A.G=G;
  var rb=el("button","rmwbtn","🔄"); rb.type="button"; rb.addEventListener("click",function(){ haptic(); play(L,opt); });
  var ttl=t("Jam Chhudao")+" · "+(opt.daily?"🔥 "+t("Aaj ka Challenge"):(opt.rush?"⏱ Rush "+opt.rush:t("Level")+" "+L+(lv.boss?" 👑":"")));
  b.appendChild(A.head(ttl,function(){ menu(); },rb,["ic2_jam","🚗"]));
  var wrap=el("div","jmplay"); G.wrap=wrap; b.appendChild(wrap);
  if(opt.rush){ G.lim=Math.max(25,Math.round(lv.q.length*4.2+30-opt.rush*4)); var rtb=el("div","jmrt","⏱ "+G.lim+"s"); wrap.appendChild(rtb);
    G.tk=setInterval(function(){ if(!G||!G.live||G.won||G.lost) return; var left=G.lim-Math.floor((Date.now()-G.t0)/1000); rtb.textContent="⏱ "+Math.max(0,left)+"s"; rtb.classList.toggle("low",left<=8); if(left<=0) rushOut(); },400); }
  var cv=document.createElement("canvas"); cv.className="jmcv"; wrap.appendChild(cv); G.cv=cv;
  var bar=el("div","jmbar"); G.bar=bar;
  var JB={plus:"s32jbspace",b_hint:"s32jbhint",hammer:"s32jbcrane",b_play:"s32jbshuffle"};
  function ib(sheet,fr,label,fn,k){ var x=el("button","jmib"); x.type="button"; if(JB[fr]){ var ji=new Image(); ji.src="/brand/"+JB[fr]+".webp?v=1"; ji.alt=""; ji.style.cssText="width:40px;height:40px;object-fit:contain"; x.appendChild(ji); } else x.appendChild(ART?ART.el(sheet,fr,40):el("i",null,"•")); x.appendChild(el("small",null,label));
    x.addEventListener("click",function(){ haptic(); fn(x); }); bar.appendChild(x); if(k&&INV) INV.tag(x,k,L,G); return x; }
  ib("ui","plus",L2("+1 Jagah","+1 Space"),function(){ addSlot(); },"extra");
  ib("ui","b_hint","Hint",function(){ hint(); },"hint");
  ib("ui","hammer","Crane",function(){ powBtn(); },"power");
  ib("ui","b_play",L2("Dobara","Retry"),function(){ play(L,opt); });
  wrap.appendChild(bar);
  if(ART) ART.warm("jam","ui"); BUSC.forEach(function(c){ img("jm_bus_"+c); });
  cv.addEventListener("pointerdown",tap);
  if(L===1&&!opt.daily) setTimeout(function(){ if(G&&G.live&&G.L===1) A.toast("👆 "+L2("Gaadi par tap karo — teer ki taraf nikalegi","Tap a car — it drives the way its arrow points")); },500);
  size(); requestAnimationFrame(function(){ size(); }); loop();
  if(window.ResizeObserver){ try{ var ro=new ResizeObserver(function(){ if(G&&G.wrap===wrap&&G.live) size(); else ro.disconnect(); }); ro.observe(wrap); }catch(e){} }
}
function size(){ if(!G||!G.cv) return; var cv=G.cv, w=G.wrap.clientWidth||340, bh=G.bar?(G.bar.offsetHeight||72):72;
  var h=Math.max(300,(G.wrap.clientHeight||600)-bh), d=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  if(G.W===w&&G.H===h&&G.d===d) return;
  cv.style.width=w+"px"; cv.style.height=h+"px"; cv.width=Math.round(w*d); cv.height=Math.round(h*d); G.d=d; G.W=w; G.H=h;
  G.qh=Math.max(48,Math.min(70,h*0.11)); G.sh=Math.max(66,Math.min(104,h*0.155)); G.sy=G.qh+12;
  var top=G.sy+G.sh+16, side=Math.max(8,w*0.03);
  var cs=Math.min((w-side*2)/G.C,(h-top-14)/(G.R+0.3)); cs=Math.min(cs,84); G.cs=cs; G.dz=Math.max(5,cs*0.2);
  G.gx=(w-cs*G.C)/2; G.gy=top+Math.max(0,(h-top-14-cs*G.R-G.dz)/2); G.dirty=1; }

/* --- jagah (slot) ki ginti */
function tot(){ return G.nslot+G.extra; }
function slotGeo(){ var n=tot(), ghost=(!G.won&&G.extra<2)?1:0, signW=G.sh*0.5, avail=G.W-20-signW, bw=Math.min(G.sh*0.82,avail/(n+ghost)), x0=10+signW+(avail-bw*(n+ghost))/2;
  return {bw:bw,x0:x0,n:n,ghost:ghost,signW:signW}; }
function slotC(s){ var g=slotGeo(); return {x:g.x0+s*g.bw+g.bw/2,y:G.sy+G.sh/2,w:g.bw}; }
function cellC(x,y){ return {x:G.gx+(x+0.5)*G.cs,y:G.gy+(y+0.5)*G.cs}; }
function freeSlot(){ for(var s=0;s<tot();s++) if(!G.slots[s]) return s; return -1; }

/* ---------- draw */
function rr(cx,x,y,w,h,r){ r=Math.min(r,w/2,h/2); cx.beginPath(); cx.moveTo(x+r,y); cx.arcTo(x+w,y,x+w,y+h,r); cx.arcTo(x+w,y+h,x,y+h,r); cx.arcTo(x,y+h,x,y,r); cx.arcTo(x,y,x+w,y,r); cx.closePath(); }
/* v28 (Asad): asli jaisi gaadi — upar se dikhti, sheeshe ki chhat, andar seat. Parking me khaali, stop par log baithte dikhte hain. */
function shade(h,a){ var n=parseInt(h.slice(1),16), r=(n>>16)+a, g=((n>>8)&255)+a, b=(n&255)+a; r=r<0?0:r>255?255:r; g=g<0?0:g>255?255:g; b=b<0?0:b>255?255:b; return "rgb("+r+","+g+","+b+")"; }
var SKIN=["#f1c27d","#e0ac69","#c68642","#8d5524","#ffdbac"], HAIR=["#1b1b1b","#3b2314","#55330f","#222"];
function person(cx,x,y,r,shirt,k){ cx.fillStyle=shirt; cx.beginPath(); cx.ellipse(x,y+r*0.35,r*1.05,r*0.72,0,0,7); cx.fill();
  cx.fillStyle=SKIN[k%SKIN.length]; cx.beginPath(); cx.arc(x,y-r*0.1,r*0.62,0,7); cx.fill();
  cx.fillStyle=HAIR[k%HAIR.length]; cx.beginPath(); cx.arc(x,y-r*0.28,r*0.58,Math.PI*0.95,Math.PI*2.05); cx.fill(); }
/* v33.1: dukaan se "Desi gaadiyan" skin — peeli school bus/taxi, neela tempo, laal tractor, hara auto */
var VHM={yellow:["school","taxi"],blue:["tempo","tempo"],red:["tractor","tractor"],green:["auto","auto"]}, VHI={};
function vhImg(v){ try{ if(!(A.skin&&A.skin("jam")==="desi")) return null; var L=VHM[v.col]; if(!L) return null; var n="s32vh_"+L[v.kind==="car"?1:0], i=VHI[n];
  if(!i){ i=new Image(); i.onload=function(){ if(G&&G.live) G.dirty=1; }; i.src="/brand/"+n+".webp?v=1"; VHI[n]=i; } return i.complete&&i.naturalWidth?i:null; }catch(e){ return null; } }
/* v43: Asad ki asli gaadiyan (upar se) — har rang me rangi hui, chhat par sawari ki seat */
var CJI={}, CJT={};
function cjImg(n){ var i=CJI[n]; if(!i){ i=new Image(); i.onload=function(){ if(G&&G.live) G.dirty=1; }; i.src="/brand/"+n+".webp?v=1"; CJI[n]=i; } return i.complete&&i.naturalWidth?i:null; }
var BWC={red:1,blue:1,green:1,yellow:1,purple:1};   /* v71: "Bus Wale Bhaiya" ki asli bus aur sawari (Asad ki tasveer) — inhi 5 rang me */
function cjSprite(v){ if(v.kind==="bus"&&BWC[v.col]){ var bw=cjImg("bw_bus_"+v.col); if(bw) return bw; } var n=v.kind==="bus"?"cj_car4":v.kind==="van"?"cj_car3":((v.cap+(v.col||"").length)%2?"cj_car2":"cj_car1"), k=n+":"+v.col; if(CJT[k]) return CJT[k];
  var im=cjImg(n); if(!im) return null; try{ var c=document.createElement("canvas"); c.width=im.naturalWidth; c.height=im.naturalHeight; var x=c.getContext("2d"); x.drawImage(im,0,0);
    if(v.col!=="red"){ x.globalCompositeOperation="color"; x.fillStyle=HEX[v.col]||"#888"; x.fillRect(0,0,c.width,c.height); x.globalCompositeOperation="destination-in"; x.drawImage(im,0,0); x.globalCompositeOperation="source-over"; }
    CJT[k]=c; return c; }catch(e){ return null; } }
/* v44: Asad ke laal "sawari" log (cj_man1-4) — har rang me rang kar line me khade, chalte hue gaadi tak */
var CJM={};
function desi(){ return !!(A.skin&&A.skin("jam")==="desi"); }
function manSp(f,col){ var k=f+":"+col; if(CJM[k]) return CJM[k]; var im=cjImg("cj_man"+f); if(!im) return null;
  try{ var c=document.createElement("canvas"); c.width=im.naturalWidth; c.height=im.naturalHeight; var x=c.getContext("2d"); x.drawImage(im,0,0);
    if(col!=="red"){ x.globalCompositeOperation="color"; x.fillStyle=HEX[col]||"#888"; x.fillRect(0,0,c.width,c.height); x.globalCompositeOperation="destination-in"; x.drawImage(im,0,0); x.globalCompositeOperation="source-over"; }
    CJM[k]=c; return c; }catch(e){ return null; } }
function kid(cx,col,x,y,h,f){ var sp=desi()?null:(BWC[col]&&cjImg("bw_kid_"+col))||manSp(f||1,col);
  if(sp){ var w=h*sp.width/sp.height; cx.drawImage(sp,x-w/2,y-h/2,w,h); return true; }
  return !!(ART&&ART.at(cx,"jam","kid_"+col,x,y,h)); }
function veh(cx,v,x,y,len,rot,dark){
  var sp=(A.skin&&A.skin("jam")==="desi")?null:cjSprite(v);
  if(sp){ var kk2=v.kind, HH2=len*(kk2==="bus"?1.0:(kk2==="van"?0.92:0.86)), WW2=Math.min(HH2*sp.width/sp.height,len*0.64), col2=HEX[v.col]||"#888";
    cx.save(); cx.translate(x,y); cx.rotate(rot+Math.PI); cx.shadowColor="rgba(0,0,0,.45)"; cx.shadowBlur=len*.12; cx.shadowOffsetY=len*.05; cx.drawImage(sp,-WW2/2,-HH2/2,WW2,HH2); cx.shadowColor="transparent";
    var cols2=2, rows2=Math.max(1,Math.ceil((v.cap|0)/2)), gw2=WW2*.52, gh2=HH2*.44, cw2=gw2/cols2, ch2=gh2/rows2, pr2=Math.min(cw2,ch2)*.34, n2=0;
    for(var r2=0;r2<rows2;r2++) for(var c2=0;c2<cols2;c2++){ if(n2>=(v.cap|0)) break; var sx2=-gw2/2+cw2*(c2+.5), sy2=-gh2/2+ch2*(r2+.5)+HH2*.06;
      cx.fillStyle="rgba(20,22,34,.55)"; cx.beginPath(); cx.arc(sx2,sy2,pr2*1.25,0,7); cx.fill(); if(n2<(v.in|0)) person(cx,sx2,sy2,pr2,col2,n2+(v.x|0)*3+(v.y|0)); n2++; }
    if(dark){ cx.fillStyle="rgba(38,40,58,.82)"; rr(cx,-WW2/2,-HH2/2,WW2,HH2,WW2*0.2); cx.fill(); } cx.restore(); return; }
  var vi=vhImg(v); if(vi){ var kk=v.kind, HH=len*(kk==="bus"?0.98:(kk==="van"?0.9:0.8)), WW=HH*vi.naturalWidth/vi.naturalHeight; cx.save(); cx.translate(x,y); cx.rotate(rot); cx.drawImage(vi,-WW/2,-HH/2,WW,HH);
    if(dark){ cx.fillStyle="rgba(38,40,58,.82)"; rr(cx,-WW/2,-HH/2,WW,HH,WW*0.16); cx.fill(); } cx.restore(); return; }
  var k=v.kind, col=HEX[v.col]||"#888", W=len*(k==="car"?0.54:0.58), H=len*(k==="bus"?0.98:(k==="van"?0.9:0.8)), rad=W*(k==="car"?0.3:0.16);
  cx.save(); cx.translate(x,y); cx.rotate(rot);
  /* body */
  var bg=cx.createLinearGradient(-W/2,0,W/2,0); bg.addColorStop(0,shade(col,-70)); bg.addColorStop(0.18,shade(col,-10)); bg.addColorStop(0.5,shade(col,30)); bg.addColorStop(0.82,shade(col,-10)); bg.addColorStop(1,shade(col,-70));
  cx.fillStyle=bg; rr(cx,-W/2,-H/2,W,H,rad); cx.fill(); cx.strokeStyle="rgba(0,0,0,.55)"; cx.lineWidth=Math.max(1,len*0.02); rr(cx,-W/2,-H/2,W,H,rad); cx.stroke();
  /* lights (aage = +y) */
  cx.fillStyle="#fff7c2"; rr(cx,-W*0.42,H/2-len*0.04,W*0.2,len*0.03,2); cx.fill(); rr(cx,W*0.22,H/2-len*0.04,W*0.2,len*0.03,2); cx.fill();
  cx.fillStyle="#d61f2c"; rr(cx,-W*0.42,-H/2+len*0.012,W*0.18,len*0.025,2); cx.fill(); rr(cx,W*0.24,-H/2+len*0.012,W*0.18,len*0.025,2); cx.fill();
  /* mirrors */
  cx.fillStyle=shade(col,-50); cx.fillRect(-W/2-len*0.04,H*0.2,len*0.045,len*0.05); cx.fillRect(W/2-len*0.005,H*0.2,len*0.045,len*0.05);
  /* windshield */
  var wy=H/2-len*(k==="car"?0.2:0.12), wg=cx.createLinearGradient(0,wy,0,wy+len*0.08); wg.addColorStop(0,"#1c2b44"); wg.addColorStop(1,"#4b6c96");
  cx.fillStyle=wg; cx.beginPath(); cx.moveTo(-W*0.4,wy); cx.lineTo(W*0.4,wy); cx.lineTo(W*0.34,wy+len*0.08); cx.lineTo(-W*0.34,wy+len*0.08); cx.closePath(); cx.fill();
  /* glass roof + andar */
  var gx0=-W*0.34, gw=W*0.68, gy0=-H/2+len*(k==="car"?0.12:0.05), gh=wy-gy0-len*0.01;
  cx.fillStyle="#2a2f38"; rr(cx,gx0,gy0,gw,gh,rad*0.5); cx.fill();
  var cols_=2, rows=Math.ceil(v.cap/2)+1, ch=gh/rows, cw=gw/cols_, pr=Math.min(cw,ch)*0.3, n=0;
  for(var rI=0;rI<rows;rI++) for(var c=0;c<cols_;c++){ var sx=gx0+cw*(c+0.5), sy=gy0+gh-ch*(rI+0.5), front=rI===0;
    cx.fillStyle="#4a515d"; rr(cx,sx-cw*0.36,sy-ch*0.34,cw*0.72,ch*0.7,3); cx.fill(); cx.fillStyle="#3a4049"; rr(cx,sx-cw*0.36,sy-ch*0.4,cw*0.72,ch*0.16,2); cx.fill();
    if(front){ if(c===0) person(cx,sx,sy,pr,"#5b6470",7); continue; }
    if(n<v.cap){ if(n<(v.in|0)) person(cx,sx,sy,pr,col,n+(v.x|0)*3+(v.y|0)); n++; } }
  var gl=cx.createLinearGradient(gx0,gy0,gx0+gw,gy0+gh); gl.addColorStop(0,"rgba(190,225,255,.28)"); gl.addColorStop(0.45,"rgba(190,225,255,.06)"); gl.addColorStop(0.55,"rgba(255,255,255,.22)"); gl.addColorStop(0.62,"rgba(190,225,255,.05)"); gl.addColorStop(1,"rgba(190,225,255,.18)");
  cx.fillStyle=gl; rr(cx,gx0,gy0,gw,gh,rad*0.5); cx.fill(); cx.strokeStyle="rgba(0,0,0,.6)"; cx.lineWidth=Math.max(1,len*0.018); rr(cx,gx0,gy0,gw,gh,rad*0.5); cx.stroke();
  if(k==="bus"){ cx.fillStyle="rgba(255,255,255,.85)"; cx.fillRect(-W/2+1,-len*0.02,len*0.02,len*0.12); }
  if(dark){ cx.fillStyle="rgba(38,40,58,.9)"; rr(cx,-W/2-1,-H/2-1,W+2,H+2,rad); cx.fill(); }
  cx.restore(); }
function badge(cx,v,x,y,s){ cx.save(); cx.translate(x,y);
  cx.fillStyle="rgba(255,255,255,.94)"; cx.strokeStyle="rgba(10,20,60,.35)"; cx.lineWidth=Math.max(1,s*0.1); cx.beginPath(); cx.arc(0,0,s,0,7); cx.fill(); cx.stroke();
  if(v.myst){ cx.fillStyle="#6d28d9"; cx.font="900 "+Math.round(s*1.4)+"px system-ui"; cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText("?",0,s*0.08); cx.restore(); return; }
  cx.rotate(ARW[v.dir]); cx.fillStyle="#1e2a5a"; cx.beginPath(); cx.moveTo(s*0.72,0); cx.lineTo(s*0.02,-s*0.6); cx.lineTo(s*0.02,-s*0.22); cx.lineTo(-s*0.66,-s*0.22); cx.lineTo(-s*0.66,s*0.22); cx.lineTo(s*0.02,s*0.22); cx.lineTo(s*0.02,s*0.6); cx.closePath(); cx.fill();
  cx.restore(); }
function draw(){ if(!G||!G.cv) return; var cx=G.cv.getContext("2d"); cx.setTransform(G.d,0,0,G.d,0,0); cx.clearRect(0,0,G.W,G.H);
  var now=Date.now(), cs=G.cs, R=G.R, C=G.C, M=G.mask, x, y;
  /* 🧒 line board */
  var qh=G.qh; cx.fillStyle="rgba(8,16,48,.62)"; rr(cx,6,4,G.W-12,qh,16); cx.fill(); cx.strokeStyle="rgba(255,213,77,.65)"; cx.lineWidth=2; rr(cx,6,4,G.W-12,qh,16); cx.stroke();
  var kh=qh*0.8, kw=kh*0.74, pill=58, n=Math.max(1,Math.min(G.q.length,Math.floor((G.W-24-pill)/(kw*0.86))));
  for(var i=n-1;i>=0;i--){ var c=G.q[i], big=i===0, h_=big?kh*1.06:kh*0.86, kx=18+kw*0.5+i*kw*0.86, ky=4+qh/2+(big?Math.sin(now/180)*2.6-1:Math.sin(now/300+i*1.1)*1.2+2);
    if(big){ cx.fillStyle="rgba(255,255,255,.22)"; cx.beginPath(); cx.ellipse(kx,4+qh-6,kw*0.52,5,0,0,7); cx.fill(); }
    if(!kid(cx,c,kx,ky,h_*(desi()?1:1.08),big&&!G.won&&!G.lost&&Math.floor(now/260)%2?4:1)){ cx.fillStyle=HEX[c]; cx.beginPath(); cx.arc(kx,ky,kw*0.34,0,7); cx.fill(); } }
  cx.fillStyle="#ffd54d"; rr(cx,G.W-12-pill,4+qh/2-14,pill-4,28,14); cx.fill(); cx.fillStyle="#3a2400"; cx.font="900 14px system-ui"; cx.textAlign="center"; cx.textBaseline="middle";
  cx.fillText("🧒 "+G.q.length,G.W-14-pill/2,4+qh/2+1);
  /* 🚏 stop */
  var sg=slotGeo(), sy=G.sy, sh=G.sh, free=0;
  var pg=cx.createLinearGradient(0,sy-4,0,sy+sh+6); pg.addColorStop(0,"#3a3f4a"); pg.addColorStop(1,"#23262d"); cx.fillStyle=pg; rr(cx,6,sy-4,G.W-12,sh+10,14); cx.fill();
  cx.fillStyle="#c9ced6"; rr(cx,6,sy+sh+2,G.W-12,5,2); cx.fill();
  for(var aw=0,aww=14,awx=10;awx<G.W-10;awx+=aww,aw++){ cx.fillStyle=aw%2?"#f8fafc":"#e23b3b"; cx.fillRect(awx,sy-8,Math.min(aww,G.W-10-awx),7); }
  cx.fillStyle="rgba(0,0,0,.25)"; cx.fillRect(10,sy-1,G.W-20,3);
  if(!(ART&&ART.at(cx,"jam","busstop",10+sg.signW/2,sy+sh/2,sh*0.92))){ cx.fillStyle="#3b82f6"; cx.fillRect(10,sy,sg.signW-6,sh); }
  for(var s=0;s<sg.n+sg.ghost;s++){ var bx=sg.x0+s*sg.bw, ghost=s>=sg.n;
    if(ghost){ cx.fillStyle="rgba(255,255,255,.06)"; rr(cx,bx+3,sy+2,sg.bw-6,sh-4,10); cx.fill(); cx.strokeStyle="rgba(255,255,255,.35)"; cx.lineWidth=2; cx.setLineDash([5,4]); rr(cx,bx+3,sy+2,sg.bw-6,sh-4,10); cx.stroke(); cx.setLineDash([]); }
    else { cx.fillStyle="rgba(0,0,0,.22)"; cx.fillRect(bx+4,sy+2,sg.bw-8,sh-4);
      cx.strokeStyle="#ffd54d"; cx.lineWidth=2.5; cx.beginPath(); cx.moveTo(bx+4,sy+sh-2); cx.lineTo(bx+4,sy+4); cx.lineTo(bx+sg.bw-4,sy+4); cx.lineTo(bx+sg.bw-4,sy+sh-2); cx.stroke(); }
    if(ghost){ if(ART) ART.at(cx,"ui","plus",bx+sg.bw/2,sy+sh/2-6,Math.min(sg.bw,sh)*0.42); cx.fillStyle="rgba(255,255,255,.75)"; cx.font="800 10px system-ui"; cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText(L2("Jagah","Space"),bx+sg.bw/2,sy+sh-9); continue; }
    var v=G.slots[s]; if(!v){ free++; cx.fillStyle="rgba(255,213,77,.22)"; cx.font="900 "+Math.round(sh*0.34)+"px system-ui"; cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText("P",bx+sg.bw/2,sy+sh/2); continue; }
    if(v.arr||v.goT) continue;
    veh(cx,v,bx+sg.bw/2,sy+sh*0.44,Math.min(sh*0.8,sg.bw*1.15),Math.PI,false);
    var dots=v.cap, dr=Math.min(4,(sg.bw-14)/(dots*2.6)), dx0=bx+sg.bw/2-(dots-1)*dr*1.3;
    for(var k=0;k<dots;k++){ cx.fillStyle=k<v.in?HEX[v.col]:"rgba(255,255,255,.35)"; cx.beginPath(); cx.arc(dx0+k*dr*2.6,sy+sh-8,dr,0,7); cx.fill(); } }
  if(!G.won&&!G.lost&&G.q.length&&free<=1){ if(ART) ART.at(cx,"jam","angry",G.W-24,sy+10+Math.sin(now/120)*2,22);
    if(free===0&&!G._warned){ G._warned=1; A.toast("⚠️ "+L2("Stop bhar gaya! Sahi rang ki gaadi nikalo ya ➕ jagah lo","The stop is full! Free the right colour or get ➕ space")); } }
  if(free>1) G._warned=0;
  /* 🛣 parking: footpath + achha asphalt */
  var gx=G.gx, gy=G.gy, dz=G.dz, kb=Math.max(4,cs*0.13);
  function cells(pad){ cx.beginPath(); for(var yy=0;yy<R;yy++) for(var xx=0;xx<C;xx++) if(M[yy][xx]) cx.rect(gx+xx*cs-pad,gy+yy*cs-pad,cs+pad*2,cs+pad*2); }
  for(y=0;y<R;y++) for(x=0;x<C;x++){ if(!M[y][x]) continue; if(y+1<R&&M[y+1][x]) continue;
    var sg2=cx.createLinearGradient(0,gy+(y+1)*cs+kb,0,gy+(y+1)*cs+kb+dz); sg2.addColorStop(0,"#8d939c"); sg2.addColorStop(1,"#4a4f57"); cx.fillStyle=sg2; cx.fillRect(gx+x*cs-kb,gy+(y+1)*cs+kb-1,cs+kb*2,dz); }
  cx.fillStyle="rgba(0,0,0,.35)"; cells(kb+3); cx.fill();
  var kg=cx.createLinearGradient(0,gy-kb,0,gy+cs*R+kb); kg.addColorStop(0,"#e6e9ee"); kg.addColorStop(1,"#b7bdc6"); cx.fillStyle=kg; cells(kb); cx.fill();
  var ag=cx.createLinearGradient(0,gy,0,gy+cs*R); ag.addColorStop(0,"#454a55"); ag.addColorStop(1,"#30343c"); cx.fillStyle=ag; cells(0.5); cx.fill();
  if(!G.grain||G.grain.cs!==cs||G.grain.R!==R){ var gr=[], sd=R*31+C*7; for(var gi=0;gi<R*C*10;gi++){ sd=(sd*9301+49297)%233280; var r1=sd/233280; sd=(sd*9301+49297)%233280; var r2=sd/233280; sd=(sd*9301+49297)%233280; gr.push([r1*C,r2*R,sd/233280]); } G.grain={cs:cs,R:R,pts:gr}; }
  G.grain.pts.forEach(function(g){ var gxx=g[0]|0, gyy=g[1]|0; if(!M[gyy]||!M[gyy][gxx]) return; cx.fillStyle=g[2]<0.5?"rgba(255,255,255,.07)":"rgba(0,0,0,.18)"; cx.fillRect(gx+g[0]*cs,gy+g[1]*cs,Math.max(1.5,cs*0.035),Math.max(1.5,cs*0.035)); });
  cx.strokeStyle="rgba(255,255,255,.5)"; cx.lineWidth=Math.max(1.2,cs*0.03); cx.lineCap="round"; cx.beginPath();
  var tk=cs*0.14;
  for(y=0;y<=R;y++) for(x=0;x<=C;x++){ var a1=y>0&&x>0&&M[y-1][x-1], a2=y>0&&x<C&&M[y-1][x], a3=y<R&&x>0&&M[y][x-1], a4=y<R&&x<C&&M[y][x];
    if((a1?1:0)+(a2?1:0)+(a3?1:0)+(a4?1:0)<2) continue; var ppx=gx+x*cs, ppy=gy+y*cs;
    if(a1||a2){ cx.moveTo(ppx,ppy-tk); cx.lineTo(ppx,ppy); } if(a3||a4){ cx.moveTo(ppx,ppy); cx.lineTo(ppx,ppy+tk); }
    if(a1||a3){ cx.moveTo(ppx-tk,ppy); cx.lineTo(ppx,ppy); } if(a2||a4){ cx.moveTo(ppx,ppy); cx.lineTo(ppx+tk,ppy); } }
  cx.stroke(); cx.lineCap="butt";
  cx.strokeStyle="rgba(0,0,0,.35)"; cx.lineWidth=Math.max(2,cs*0.05); cx.beginPath();
  for(y=0;y<R;y++) for(x=0;x<C;x++){ if(!M[y][x]) continue; var qx=gx+x*cs, qy=gy+y*cs;
    if(y===0||!M[y-1][x]){ cx.moveTo(qx,qy+1); cx.lineTo(qx+cs,qy+1); } if(x===0||!M[y][x-1]){ cx.moveTo(qx+1,qy); cx.lineTo(qx+1,qy+cs); } }
  cx.stroke();
  G.deco.forEach(function(dc){ var p=cellC(dc.x,dc.y); if(ART) ART.at(cx,"jam",dc.k,p.x,p.y-(dc.k==="lamp"?cs*0.1:0),cs*(dc.k==="lamp"?1.05:0.82)); });
  /* 🚗 gaadiyan */
  var amap={}; G.anims.forEach(function(a){ if(a.i>=0) amap[a.i]=a; });
  G.vs.forEach(function(v,i){ if(v.gone) return; var a=amap[i]; if(a&&(a.k==="out"||a.k==="lift")) return;
    var p=cellC(v.x,v.y), ox=0, oy=0;
    if(a&&a.k==="shake"){ var pr=Math.min(1,(now-a.t)/a.dur), d=DIRS[v.dir]; ox=Math.sin(pr*Math.PI*5)*cs*0.09*d[0]; oy=Math.sin(pr*Math.PI*5)*cs*0.09*d[1]; }
    if(i===G.hintI){ cx.fillStyle="rgba(255,230,80,"+(0.35+0.25*Math.sin(now/120))+")"; cx.beginPath(); cx.arc(p.x,p.y,cs*0.56,0,7); cx.fill(); }
    cx.save(); cx.translate(p.x+ox+cs*0.04,p.y+oy+cs*0.07); cx.rotate(ROT[v.dir]); cx.fillStyle="rgba(0,0,0,.38)"; rr(cx,-cs*0.27,-cs*0.44,cs*0.54,cs*0.88,cs*0.16); cx.fill(); cx.restore();
    veh(cx,v,p.x+ox,p.y+oy,cs,ROT[v.dir],v.myst);
    var dd=DIRS[v.dir]; badge(cx,v,p.x+ox+dd[0]*cs*0.3,p.y+oy+dd[1]*cs*0.3,cs*0.13); });
  /* udti gaadiyan + bachche */
  G.anims.forEach(function(a){ var pr=Math.min(1,(now-a.t)/a.dur);
    if(a.k==="out"||a.k==="lift"){ var v=G.vs[a.i], P, rot, sc=1;
      if(a.k==="lift"){ var e=pr<0.5?2*pr*pr:1-Math.pow(-2*pr+2,2)/2; P={x:a.p0.x+(a.p2.x-a.p0.x)*e,y:a.p0.y+(a.p2.y-a.p0.y)*e-Math.sin(pr*Math.PI)*cs*1.6}; rot=ROT[v.dir]+(Math.PI-ROT[v.dir])*e; sc=1+Math.sin(pr*Math.PI)*0.35-(1-a.endS)*e;
        cx.strokeStyle="rgba(255,213,77,.8)"; cx.lineWidth=2; cx.beginPath(); cx.moveTo(P.x,0); cx.lineTo(P.x,P.y-cs*0.4); cx.stroke(); }
      else if(pr<0.55){ var q1=pr/0.55; q1=q1*q1; P={x:a.p0.x+(a.p1.x-a.p0.x)*q1,y:a.p0.y+(a.p1.y-a.p0.y)*q1}; rot=ROT[v.dir];
        var d2=DIRS[v.dir]; cx.strokeStyle="rgba(255,255,255,.45)"; cx.lineWidth=2; cx.lineCap="round";
        for(var z=-1;z<=1;z+=2){ var qx=-d2[1]*z*cs*0.18, qy=d2[0]*z*cs*0.18; cx.beginPath(); cx.moveTo(P.x+qx-d2[0]*cs*0.5,P.y+qy-d2[1]*cs*0.5); cx.lineTo(P.x+qx-d2[0]*cs*1.1,P.y+qy-d2[1]*cs*1.1); cx.stroke(); } cx.lineCap="butt";
        /* v104: peeche dhuaan ke gole (nikalti gaadi) */ for(var pf=0;pf<4;pf++){ var pk=((now/140)+pf*.25)%1, pr2=cs*(0.1+pk*0.22); cx.fillStyle="rgba(229,231,235,"+(0.55*(1-pk))+")"; cx.beginPath(); cx.arc(P.x-d2[0]*cs*(0.55+pk*0.7)+Math.sin(pf*2.3)*cs*0.08,P.y-d2[1]*cs*(0.55+pk*0.7)+Math.cos(pf*1.7)*cs*0.08,pr2,0,7); cx.fill(); } }
      else { var q2=(pr-0.55)/0.45, e2=1-(1-q2)*(1-q2); P={x:a.p1.x+(a.p2.x-a.p1.x)*e2,y:a.p1.y+(a.p2.y-a.p1.y)*e2}; rot=ROT[v.dir]+(Math.PI-ROT[v.dir])*e2; sc=1-(1-a.endS)*e2; }
      cx.fillStyle="rgba(0,0,0,.3)"; cx.beginPath(); cx.ellipse(P.x,P.y+cs*0.12,cs*0.34*sc,cs*0.4*sc,0,0,7); cx.fill();
      veh(cx,v,P.x,P.y,cs*sc,rot,false); }
    else if(a.k==="kid"){ var x3=a.fx+(a.tx-a.fx)*pr, y3=a.fy+(a.ty-a.fy)*pr-Math.sin(pr*Math.PI)*30, h3=kh*(1-pr*0.45); cx.globalAlpha=1-pr*0.25; kid(cx,a.col,x3,y3,h3,Math.floor(now/90)%2?2:3); cx.globalAlpha=1; }
    else if(a.k==="go"){ var sv=G.slots[a.s]; if(!sv) return; var sc2=slotC(a.s), e3=pr*pr; cx.globalAlpha=1-pr*0.7; veh(cx,sv,sc2.x,G.sy+G.sh*0.44-e3*(G.sy+G.sh),Math.min(G.sh*0.8,sc2.w*1.15),Math.PI,false); cx.globalAlpha=1; } });
  if(G.pow){ cx.fillStyle="rgba(255,213,77,.95)"; cx.font="900 13px system-ui"; cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText("💥 "+L2("Kisi bhi gaadi par tap karo","Tap any car"),G.W/2,G.gy-8); }
  G.dirty=0; }
function pg(x,y){ var r=G.cv.getBoundingClientRect(); return {x:r.left+x,y:r.top+y}; }
function loop(){ if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(!G||!G.live) return; var now=Date.now();
  G.anims=G.anims.filter(function(a){ if(now-a.t<a.dur) return true; if(a.done) a.done(); return false; });
  if(G.anims.length||G.dirty||now-(G.lastD||0)>45){ G.lastD=now; draw(); } loop._r=requestAnimationFrame(loop); }
function at(px,py){ var x=Math.floor((px-G.gx)/G.cs), y=Math.floor((py-G.gy)/G.cs); if(x<0||y<0||x>=G.C||y>=G.R) return -1; var g=occ(G.vs,G.R,G.C); return g[y][x]; }
function busy(i){ return G.anims.some(function(a){ return a.i===i&&(a.k==="out"||a.k==="lift"); }); }

/* ---------- tap */
function tap(e){ if(!G||G.won||G.lost) return; var r=G.cv.getBoundingClientRect(), px=e.clientX-r.left, py=e.clientY-r.top;
  if(py>=G.sy&&py<=G.sy+G.sh){ var sg=slotGeo(); if(sg.ghost&&px>=sg.x0+sg.n*sg.bw&&px<=sg.x0+(sg.n+1)*sg.bw){ addSlot(); return; } }
  var i=at(px,py); if(i<0||busy(i)) return;
  var v=G.vs[i];
  if(G.pow){ if(freeSlot()<0){ A.toast("🅿 "+L2("Pehle stop par jagah chahiye","You need a free stop space first")); sfx("error"); return; }
    if(G.pow===2){ G.pow=0; lift(i); return; }
    inv("power",function(){ if(freeSlot()<0) return false; G.pow=0; return lift(i); }); return; }
  if(!clear(G.vs,i,G.R,G.C)){ G.anims.push({i:i,k:"shake",t:Date.now(),dur:420}); sfx("error"); haptic("heavy");
    if(A.fx){ var c0=cellC(v.x,v.y), pb_=pg(c0.x,c0.y); A.fx.ring(pb_.x,pb_.y,{r:G.cs*0.6,color:"rgba(255,80,80,.9)"}); A.fx.text(pb_.x,pb_.y-10,"🚫",{size:22,life:600}); } return; }
  var s=freeSlot(); if(s<0){ A.toast("🅿 "+L2("Stop par jagah nahi! Pehle bachche bitha do","No space at the stop! Board the kids first")); sfx("error"); haptic("heavy"); return; }
  G.moves++; G.hintI=-1; sfx("whoosh"); haptic("light");
  var c1=cellC(v.x,v.y), d=DIRS[v.dir], ex=c1.x, ey=c1.y;
  if(d[0]) ex=d[0]>0?G.gx+G.cs*G.C+G.cs*0.6:G.gx-G.cs*0.6; else ey=d[1]>0?G.gy+G.cs*G.R+G.cs*0.6:G.gy-G.cs*0.6;
  ex=Math.max(G.cs*0.3,Math.min(G.W-G.cs*0.3,ex)); ey=Math.max(G.sy+G.sh,Math.min(G.H-G.cs*0.3,ey));
  if(A.fx){ var pv=pg(c1.x,c1.y); A.fx.burst(pv.x-d[0]*G.cs*0.5,pv.y-d[1]*G.cs*0.5,{n:10,dir:Math.atan2(-d[1],-d[0]),spread:1.4,speed:3,grav:-.02,size:9,colors:["rgba(220,225,235,.85)","rgba(170,175,190,.8)"],life:600}); }
  send(i,s,{x:c1.x,y:c1.y},{x:ex,y:ey},"out",Math.round(380+Math.hypot(ex-c1.x,ey-c1.y)*0.5)); }
function send(i,s,p0,p1,k,dur){ var v=G.vs[i], sc=slotC(s); v.leaving=true;
  G.slots[s]={col:v.col,cap:v.cap,in:0,kind:v.kind,arr:true};
  /* v46: parking me sirf 1 jagah bachi — pehle hi bata do (haar se pehle sambhal jao) */
  try{ var fr=0; for(var q=0;q<tot();q++) if(!G.slots[q]) fr++; if(fr===1&&!G.warn1&&G.q.length){ G.warn1=1; A.toast("⚠️ "+L2("Parking me sirf 1 jagah bachi — soch kar chalo!","Only 1 parking spot left — think first!")); A.haptic&&A.haptic("medium"); }
    if(fr>=2) G.warn1=0; }catch(e){}
  G.anims.push({i:i,k:k,t:Date.now(),dur:dur,p0:p0,p1:p1,p2:{x:sc.x,y:G.sy+G.sh*0.44},endS:Math.min(G.sh*0.8,sc.w*1.15)/G.cs,done:function(){
    v.gone=true; if(G.slots[s]) G.slots[s].arr=false; sfx("place"); G.dirty=1; board(); }});
  reveal(); }
function reveal(){ if(!G) return; var g=occ(G.vs,G.R,G.C);
  G.vs.forEach(function(v,i){ if(v.myst&&!v.gone&&!v.leaving&&clear(G.vs,i,G.R,G.C,g)){ v.myst=false;
    if(A.fx){ var c=cellC(v.x,v.y), p=pg(c.x,c.y); A.fx.burst(p.x,p.y,{n:12,shape:"star",size:7,colors:[HEX[v.col],"#fff"]}); } sfx("pop"); } }); }
function lift(i){ var v=G.vs[i], s=freeSlot(); if(s<0) return false; G.helps++; G.hintI=-1; var c=cellC(v.x,v.y); sfx("gift"); haptic("medium");
  send(i,s,{x:c.x,y:c.y},null,"lift",720); return true; }

/* ---------- bachche baithna */
function board(){ if(!G||!G.live) return;
  if(!G.q.length){ check(); return; }
  var c=G.q[0], s=-1;
  for(var k=0;k<tot();k++){ var v=G.slots[k]; if(v&&!v.arr&&!v.goT&&v.col===c&&v.in<v.cap){ s=k; break; } }
  if(s<0){ check(); return; }
  G.q.shift(); var v2=G.slots[s]; v2.in++; sfx("tick"); G.dirty=1;
  var sc=slotC(s), kw=G.qh*0.8*0.74;
  G.anims.push({i:-1,k:"kid",col:c,t:Date.now(),dur:240,fx:18+kw*0.5,fy:4+G.qh/2,tx:sc.x,ty:G.sy+G.sh*0.4});
  if(v2.in>=v2.cap){ v2.goT=1; setTimeout(function(){ if(!G||!G.live) return; sfx("whoosh"); sfx("coin");
      G.anims.push({i:-1,k:"go",s:s,t:Date.now(),dur:420,done:function(){ G.slots[s]=null; G.dirty=1; board(); }});
      if(A.fx){ var pf=pg(sc.x,G.sy+G.sh/2); A.fx.burst(pf.x,pf.y,{n:16,shape:"star",size:8,colors:["#ffd54d","#fff3a0","#7cff8a"]}); A.fx.text(pf.x,pf.y-14,(v2.kind==="bus"?"🚌 ":"🚗 ")+L2("Chali gayi!","Off it goes!"),{size:17,color:"#7cff8a"}); A.fx.combo&&A.fx.combo(pf.x,pf.y-40); } },240);
    setTimeout(board,140); }
  else setTimeout(board,110);
}
function check(){ if(!G||G.won||G.lost) return;
  if(!G.q.length&&G.vs.every(function(v){ return v.gone; })&&!G.slots.some(Boolean)){ setTimeout(win,300); return; }
  var full=0, moving=false; for(var k=0;k<tot();k++){ var v=G.slots[k]; if(v){ full++; if(v.arr||v.goT) moving=true; } }
  if(moving||G.anims.some(function(a){ return a.k==="out"||a.k==="lift"; })) return;
  if(full>=tot()&&G.q.length){ var c=G.q[0]; if(!G.slots.some(function(v){ return v&&v.col===c&&v.in<v.cap; })) lose(); }
}
function rushOut(){ G.lost=true; clearInterval(G.tk); sfx("fail"); A.notify&&A.notify("error"); G.dirty=1; var st=load(), n=G.opt.rush|0, best=Math.max(st.rush|0,n-1); st.rush=best; A.save(KEY,st);
  A.over(G.wrap,"⏰ "+L2("Samay khatam!","Time's up!"),L2("Rush Hour me "+(n-1)+" parking khaali ki","You cleared "+(n-1)+" lots in Rush Hour")+" · 🏆 "+best,null,
    [["🔄 "+L2("Phir se Rush","Rush again"),"gold",function(){ play(Math.max(4,Math.min(load().lv,12)),{rush:1}); }],["🚗 "+t("Menu"),"",function(){ menu(); }]],0); }
function lose(){ G.lost=true; clearInterval(G.tk); sfx("fail"); A.notify&&A.notify("error"); G.dirty=1;
  A.over(G.wrap,"🚦 "+L2("Jam ho gaya!","Traffic jam!"),L2("Stop ki saari jagah bhar gayi — aage wale bachche ki gaadi stop par nahi thi.","Every stop space is full — the front kid's car wasn't there."),null,
    [["➕ "+L2("Ek extra jagah lo","Get one more space"),"gold",function(){ if(G.extra>=2){ A.toast("➕ "+L2("Is level me aur jagah nahi — 🔄 dobara khelo","No more spaces this level — 🔄 try again")); return; }
        inv("extra",function(){ var o=G.wrap.querySelector(".rmover"); if(o) o.remove(); G.lost=false; G.extra++; G.helps++; sfx("gift"); G.dirty=1; board(); }); }],
     ["🔄 "+L2("Dobara","Try again"),"",function(){ play(G.L,G.opt); }]],0); }
function addSlot(){ if(!G||G.won||G.lost) return;
  if(G.extra>=2){ A.toast("➕ "+L2("Is level me 2 se zyada extra jagah nahi","Max 2 extra spaces per level")); return; }
  inv("extra",function(){ G.extra++; G.helps++; sfx("gift"); G.dirty=1; board(); }); }
function bestCar(){ var g=occ(G.vs,G.R,G.C), c=G.q[0], has={}, best=-1, sc=-1;
  G.slots.forEach(function(v){ if(v&&v.in<v.cap) has[v.col]=1; });
  G.vs.forEach(function(v,i){ if(v.gone||v.leaving||!clear(G.vs,i,G.R,G.C,g)) return;
    var pos=G.q.indexOf(v.col), score=(v.col===c&&!has[c])?1000:(pos<0?0:500-pos);
    if(score>sc){ sc=score; best=i; } }); return best; }
function hint(){ if(!G||G.won||G.lost) return;
  var best=bestCar(); if(best<0){ A.toast("💡 "+L2("Abhi koi gaadi nahi nikal sakti — bachche baith rahe hain","No car can leave right now — kids are boarding")); return; }
  inv("hint",function(){ G.hintI=best; G.helps++; G.anims.push({i:best,k:"shake",t:Date.now(),dur:800}); sfx("hint"); A.toast("💡 "+L2("Chamakti gaadi nikalo","Free the glowing car")); }); }
function powBtn(){ if(!G||G.won||G.lost) return;
  if(G.pow){ G.pow=0; G.dirty=1; return; }
  if(!INV){ G.pow=2; G.dirty=1; return; }
  if(INV.locked("power",G.L)||INV.left("power",G)<=0){ INV.use("power",G.L,function(){ G.pow=2; G.dirty=1; A.toast("💥 "+L2("Ab kisi bhi gaadi par tap karo — crane utha legi","Now tap any car — the crane lifts it")); return false; },G); return; }
  if(freeSlot()<0){ A.toast("🅿 "+L2("Pehle stop par jagah chahiye","You need a free stop space first")); return; }
  G.pow=1; G.dirty=1; sfx("tap"); A.toast("💥 "+L2("Kisi bhi gaadi par tap karo — crane utha legi","Tap any car — the crane lifts it")); }
function win(){ if(!G||G.won) return; G.won=true; G.dirty=1; clearInterval(G.tk);
  if(G.opt&&G.opt.rush){ var rn=G.opt.rush, rs=load(); rs.rush=Math.max(rs.rush|0,rn); A.save(KEY,rs); sfx("win"); A.toast("⏱ Rush "+rn+" "+L2("paar! Agli parking…","cleared! Next lot…")); var rL=G.L;
    setTimeout(function(){ if(document.querySelector(".jmw")) play(rL+1,{rush:rn+1}); },800); return; } var st=load(), L=G.L, secs=Math.max(1,Math.round((Date.now()-G.t0)/1000)), PR=A.pro;
  var stars=G.helps===0?3:(G.helps<=1?2:1);
  sfx("win"); A.confetti&&A.confetti(); A.notify&&A.notify("success");
  if(G.daily){ var sk=PR?PR.dailyDone(KEY):1;
    var od=A.over(G.wrap,"🔥 "+t("Aaj ka Challenge paar!"),t("Streak")+": "+sk+" "+t("din")+" · ⏱ "+secs+"s · "+t("Kal naya challenge aayega"),null,
      [["📤 "+t("Dost ko challenge karo"),"gold",function(){ PR&&PR.share("Jam Chhudao","🔥",stars,t("aaj ka challenge")); }],["🚗 "+t("Menu"),"",function(){ menu(); }]],0);
    PR&&PR.winStars(od,stars); return; }
  if(L>=st.lv){ st.lv=L+1; st.wins++; } A.save(KEY,st); if(PR) PR.stars(KEY,L,stars);
  var W=[["Jam khul gaya!","Jam cleared!"],["Shandaar!","Brilliant!"],["Kamaal!","Amazing!"],["Zabardast!","Superb!"]][L%4];
  var o=A.over(G.wrap,(G.lv.boss?"👑 ":"🎉 ")+L2(W[0],W[1]),t("Level")+" "+L+" · ⏱ "+secs+"s · "+G.q0+" "+L2("bachche ghar","kids home")+(stars<3?" · "+L2("3⭐ ke liye bina madad ke khelo","play without help for 3⭐"):""),null,
    [["⏭ "+t("Agla level"),"gold",function(){ if(body()) play(L+1); }],["📤 "+t("Dost ko challenge karo"),"",function(){ PR&&PR.share("Jam Chhudao",L,stars); }],["🚗 "+t("Menu"),"",function(){ menu(); }]],st.wins);
  PR&&PR.winStars(o,stars); }
addEventListener("resize",function(){ if(G&&G.live&&document.body.contains(G.cv)){ size(); } });
(function(){ var s=document.createElement("style"); s.textContent=
".jmrh{border-color:rgba(61,214,255,.7)!important;background:linear-gradient(135deg,rgba(61,214,255,.18),rgba(120,80,255,.14))!important}"+
".jmplay{position:relative}.jmrt{position:absolute;top:6px;left:50%;transform:translateX(-50%);z-index:3;padding:5px 14px;border-radius:99px;background:rgba(0,0,0,.6);color:#fff;font-weight:900;font-size:1rem;pointer-events:none}.jmrt.low{background:#e11d48;animation:jmbl .5s infinite alternate}@keyframes jmbl{to{opacity:.5}}"+
".jmw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#2e5bd8,#101a4a 70%)}"+
".jmhero{position:relative;border-radius:18px;overflow:hidden;margin:4px 0 12px;box-shadow:0 8px 24px rgba(0,0,0,.35)}.jmhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}"+
".jmhl{position:absolute;right:10px;bottom:10px;padding:5px 12px;border-radius:999px;background:linear-gradient(180deg,#ffe27a,#ffb300);color:#3a2400;font-weight:900;box-shadow:0 3px 0 #b97a00}"+
".jmbag{margin-top:12px;padding:12px 14px;border-radius:16px;background:rgba(10,18,50,.55);border:1px solid rgba(255,213,77,.35)}.jmbag small{display:block;margin-top:6px;opacity:.8}"+
".jmhow{margin-top:12px;padding:12px 14px;border-radius:16px;background:rgba(10,18,50,.5);border:1px solid rgba(255,255,255,.14)}.jmhow p{margin:6px 0 0;font-size:.86rem;opacity:.92}"+
".jmplay{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}.jmcv{display:block;flex:1;min-height:0;touch-action:manipulation}"+
".jmbar{flex:none;display:flex;flex-wrap:wrap;justify-content:space-around;gap:4px;padding:6px 4px calc(8px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,rgba(8,14,40,0),rgba(8,14,40,.75))}"+
".jmib{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:58px;background:none;border:0;color:#fff;font-weight:800;padding:2px}.jmib .art17{filter:drop-shadow(0 3px 5px rgba(0,0,0,.45))}.jmib small{font-size:.7rem;text-shadow:0 1px 2px #000}"+
".rmw.lt.jmw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#dbeafe,#eef2ff 70%)}";
document.head.appendChild(s); })();
A.games.jam={open:function(){ menu(); },_t:{gen:gen,clear:clear,get G(){ return G; },play:play,tap:tap,board:board,win:win,inShape:inShape,draw:draw,size:size}};
})();
