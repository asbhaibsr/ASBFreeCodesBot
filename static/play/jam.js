/* 🚗 Jam Chhudao — gaadi par tap karo: aage raasta khaali ho to gaadi parking se nikal kar bus-stop (waiting) par aati hai.
   Line me khade bachche apne rang ki gaadi me baithte hain; gaadi bhar gayi to chali jaati hai. Waiting jagah bhar gayi aur
   aage wala bachcha kisi me baith nahi paaya = JAM. Sab bachche ghar = jeet. Har level phone khud banata hai (unlimited).
   Data sirf phone me: localStorage "asb_jm" = {lv, wins} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.jam) return;
var el=A.el, t=A.t, B=A.B, KEY="asb_jm", G=null;
var COL=["red","blue","green","yellow","purple","orange","pink","cyan"], BUSC=["red","blue","green","yellow"];
var HEX={red:"#ff4545",blue:"#3b82f6",green:"#22c55e",yellow:"#facc15",purple:"#a855f7",orange:"#fb923c",pink:"#f472b6",cyan:"#22d3ee"};
var DIRS={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}, ROT={d:0,u:Math.PI,l:Math.PI/2,r:-Math.PI/2};
var IMG={};
function img(n){ if(!IMG[n]){ var i=new Image(); i.src="/brand/jm_"+n+".webp?v=1"; i.onload=function(){ if(G&&G.live) G.dirty=1; }; IMG[n]=i; } return IMG[n]; }
function ok(i){ return i&&i.complete&&i.naturalWidth>0; }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; return s; }
function body(){ return document.querySelector(".jmw .rmbody"); }
function back(){ stop(); A.hub(); }
function stop(){ if(G){ G.live=false; } }

/* ---------- level */
function cellsOf(v){ var o=[], d=DIRS[v.dir]; for(var k=0;k<v.len;k++) o.push([v.x-d[0]*k,v.y-d[1]*k]); return o; }   /* (x,y) = aage wala khaana */
function occ(vs,R,C,skip){ var g=[]; for(var y=0;y<R;y++){ g.push([]); for(var x=0;x<C;x++) g[y].push(-1); }
  vs.forEach(function(v,i){ if(v.gone||i===skip) return; cellsOf(v).forEach(function(c){ g[c[1]][c[0]]=i; }); }); return g; }
function clear(vs,i,R,C){ var v=vs[i], d=DIRS[v.dir], g=occ(vs,R,C,i), x=v.x+d[0], y=v.y+d[1];
  while(x>=0&&y>=0&&x<C&&y<R){ if(g[y][x]>=0) return false; x+=d[0]; y+=d[1]; } return true; }
function gen(L,seed){
  var R_=A.rng(A.hash(seed||("jm"+L)));
  var C=Math.min(8,5+Math.floor(L/8)), R=Math.min(9,5+Math.floor(L/6)), m=Math.min(8,2+Math.floor((L+1)/3));
  var cols=COL.slice(); for(var i=cols.length-1;i>0;i--){ var j=Math.floor(R_()*(i+1)), x=cols[i]; cols[i]=cols[j]; cols[j]=x; }
  cols=cols.slice(0,m); if(L>=4&&!cols.some(function(c){ return BUSC.indexOf(c)>=0; })) cols[0]="red";
  var vs=[], g=occ([],R,C), want=Math.min(22,Math.round(R*C*Math.min(0.46,0.26+L*0.01))), tries=0, keys=Object.keys(DIRS);
  while(vs.length<want&&tries<900){ tries++;
    var dir=keys[Math.floor(R_()*4)], col=cols[Math.floor(R_()*cols.length)], bus=L>=4&&BUSC.indexOf(col)>=0&&R_()<0.3;
    var v={x:Math.floor(R_()*C),y:Math.floor(R_()*R),dir:dir,len:bus?2:1,col:col,cap:bus?6:3,bus:bus,in:0};
    var cs=cellsOf(v), okp=cs.every(function(c){ return c[0]>=0&&c[1]>=0&&c[0]<C&&c[1]<R&&g[c[1]][c[0]]<0; });
    if(!okp) continue;
    if(!clear(vs.concat([v]),vs.length,R,C)) continue;      /* naya rakha tabhi jab uska raasta abhi khaali ho = level pakka hal hoga */
    vs.push(v); g=occ(vs,R,C);
  }
  /* jo kabhi nikal hi na sake unhe hata do; nikalne ka ek sahi kram (order) bhi yahi se */
  var gone=vs.map(function(){ return false; }), order=[], prog=true;
  while(prog){ prog=false; var can=[];
    vs.forEach(function(v,i){ if(gone[i]) return; var tmp=vs.map(function(w,k){ return gone[k]?Object.assign({},w,{gone:true}):w; }); if(clear(tmp,i,R,C)) can.push(i); });
    if(can.length){ prog=true; var pick=can[Math.floor(R_()*can.length)]; gone[pick]=true; order.push(pick); } }
  var keep=order.map(function(i){ return vs[i]; });
  /* line ke bachche: nikalne ke kram me, 2-2 gaadiyon ke bachche aapas me mile hue */
  var q=[]; for(i=0;i<keep.length;i+=2){ var grp=[]; keep.slice(i,i+2).forEach(function(v){ for(var k=0;k<v.cap;k++) grp.push(v.col); });
    for(var a=grp.length-1;a>0;a--){ var b=Math.floor(R_()*(a+1)), x2=grp[a]; grp[a]=grp[b]; grp[b]=x2; } q=q.concat(grp); }
  return {R:R,C:C,vs:keep.map(function(v){ return Object.assign({},v); }),q:q,slots:L>=10?5:4};
}

/* ---------- menu */
function menu(){
  stop(); var b=body(); if(!b){ A.screen("jmw"); b=body(); } b.textContent="";
  var st=load();
  b.appendChild(A.head(t("Jam Chhudao"),back,null,["jm_icon","🚗"]));
  var sc=el("div","rmscroll"); b.appendChild(sc);
  var hero=el("div","jmhero"); var hi=new Image(); hi.src="/brand/jm_banner.webp?v=1"; hi.alt=""; hero.appendChild(hi); sc.appendChild(hero);
  var PR=A.pro, dy=PR?PR.daily(KEY):null;
  if(PR){ var sr=el("div","st163"); sr.appendChild(el("span",null,"⭐ "+PR.total(KEY))); sr.appendChild(el("span",null,"🏆 "+st.wins+" "+t("jeet"))); sr.appendChild(el("span",null,"🔥 "+dy.streak+" "+t("din"))); sc.appendChild(sr);
    sc.appendChild(PR.path(KEY,st.lv,function(L){ play(L); })); }
  var pb=B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold",function(){ play(st.lv); }); pb.style.cssText+="width:100%;font-size:1.1rem;padding:14px"; sc.appendChild(pb);
  if(dy){ var db=el("button","dy163"+(dy.done?" ok":"")); db.type="button"; db.appendChild(el("i",null,dy.done?"✅":"🔥"));
    var dt=el("div"); dt.appendChild(el("b",null,t("Aaj ka Challenge"))); dt.appendChild(el("small",null,dy.done?t("Aaj ka ho gaya! Kal naya aayega · streak ")+dy.streak:t("Sabke liye ek hi parking — roz khelo, streak badhao")+(dy.streak?" · 🔥 "+dy.streak:""))); db.appendChild(dt);
    db.addEventListener("click",function(){ A.haptic&&A.haptic("light"); play(dy.L,{daily:dy}); }); sc.appendChild(db); }
  var hw=el("div","jmhow"); hw.appendChild(el("b",null,"🚗 "+t("Kaise khelein?")));
  [t("Gaadi par tap karo — teer ki taraf raasta khaali ho to gaadi nikal kar stop par aati hai."),t("Line ke bachche apne rang ki gaadi me baithte hain. Gaadi bhari = chali gayi."),t("Stop ki saari jagah bhar gayi aur bachcha baith na paaye = JAM! Soch kar gaadi nikalo."),t("Fanse? ➕ Ek extra jagah lo ya 🔄 dobara.")].forEach(function(x){ hw.appendChild(el("p",null,x)); });
  sc.appendChild(hw);
  sc.appendChild(el("p","rmfoot",t("♾ Har level aapka phone khud banata hai — levels kabhi khatam nahi honge.")));
}

/* ---------- khel */
function play(L,opt){
  opt=opt||{}; var b=body(); if(!b){ A.screen("jmw"); b=body(); } stop(); b.textContent="";
  var lv=gen(L,opt.daily?opt.daily.seed:null);
  G={L:L,daily:opt.daily||null,helps:0,opt:opt,R:lv.R,C:lv.C,vs:lv.vs,q:lv.q.slice(),q0:lv.q.length,slots:[],nslot:lv.slots,extra:0,anims:[],t0:Date.now(),live:true,won:false,lost:false,dirty:1,moves:0,lv:lv};
  var rb=el("button","rmwbtn","🔄"); rb.type="button"; rb.addEventListener("click",function(){ A.haptic&&A.haptic("light"); play(L,opt); });
  b.appendChild(A.head(t("Jam Chhudao")+" · "+(opt.daily?"🔥 "+t("Aaj ka Challenge"):t("Level")+" "+L),function(){ menu(); },rb,["jm_icon","🚗"]));
  var wrap=el("div","jmplay"); G.wrap=wrap; b.appendChild(wrap);
  var cv=document.createElement("canvas"); cv.className="jmcv"; wrap.appendChild(cv); G.cv=cv;
  var bar=el("div","jmbar");
  function ib(icon,label,fn){ var x=el("button","jmib"); x.type="button"; var i=new Image(); i.src="/brand/"+icon+".webp?v=1"; i.alt=""; x.appendChild(i); x.appendChild(el("small",null,label)); x.addEventListener("click",function(){ A.haptic&&A.haptic("light"); fn(); }); bar.appendChild(x); return x; }
  ib("wb_b_plus",t("+1 Jagah"),addSlot); ib("jm_jb_hint",t("Hint"),hint); ib("wb_b_restart",t("Dobara"),function(){ play(L,opt); });
  wrap.appendChild(bar);
  COL.forEach(function(c){ img("car_"+c); img("kid_"+c); img("kid_"+c+"_j"); }); BUSC.forEach(function(c){ img("bus_"+c); }); img("jt_arrow"); img("jt_park"); img("jt_stop");
  cv.addEventListener("pointerdown",tap);
  size(); loop();
}
function size(){ if(!G) return; var cv=G.cv, w=G.wrap.clientWidth||340, h=Math.max(320,(G.wrap.clientHeight||560)-72), d=Math.min(2,window.devicePixelRatio||1);
  cv.style.width=w+"px"; cv.style.height=h+"px"; cv.width=Math.round(w*d); cv.height=Math.round(h*d); G.d=d; G.W=w; G.H=h;
  G.qh=Math.min(64,h*0.12); G.sh=Math.min(92,h*0.17);
  var top=G.qh+G.sh+18, cs=Math.min((w-16)/G.C,(h-top-10)/G.R); G.cs=cs; G.gx=(w-cs*G.C)/2; G.gy=top+(h-top-cs*G.R)/2; G.dirty=1; }
function vRect(v){ var cs=G.cs, cl=cellsOf(v), xs=cl.map(function(c){ return c[0]; }), ys=cl.map(function(c){ return c[1]; });
  var x0=Math.min.apply(null,xs), y0=Math.min.apply(null,ys), x1=Math.max.apply(null,xs), y1=Math.max.apply(null,ys);
  return {x:G.gx+x0*cs,y:G.gy+y0*cs,w:(x1-x0+1)*cs,h:(y1-y0+1)*cs}; }
function drawVeh(cx,v,cx_,cy_,alongLen,acrossLen){ var im=img((v.bus?"bus_":"car_")+v.col);
  cx.save(); cx.translate(cx_,cy_); cx.rotate(ROT[v.dir]);
  var w=acrossLen*0.86, h=alongLen*0.92;
  if(ok(im)){ var r=im.naturalWidth/im.naturalHeight; var dw=Math.min(w,h*r), dh=dw/r; cx.drawImage(im,-dw/2,-dh/2,dw,dh); }
  else { cx.fillStyle=HEX[v.col]; cx.fillRect(-w/2,-h/2,w,h); }
  cx.restore(); }
function draw(){ if(!G||!G.cv) return; var cx=G.cv.getContext("2d"); cx.setTransform(G.d,0,0,G.d,0,0); cx.clearRect(0,0,G.W,G.H);
  var now=Date.now();
  /* 🧒 line */
  var kw=Math.min(36,G.qh*0.62), n=Math.min(G.q.length,Math.floor((G.W-20)/(kw*0.9)));
  cx.fillStyle="rgba(255,255,255,.08)"; roundRect(cx,6,4,G.W-12,G.qh-6,14); cx.fill();
  for(var i=0;i<n;i++){ var c=G.q[i], im=img("kid_"+c+(i===0?"_j":"")), x=G.W-14-(i+1)*kw*0.9, y=8+(i<6?Math.sin(now/260+i*1.3)*(i===0?3:1.6):0);
    if(ok(im)){ var r=im.naturalWidth/im.naturalHeight, hh=G.qh-14; cx.drawImage(im,x,y,hh*r,hh); } else { cx.fillStyle=HEX[c]; cx.beginPath(); cx.arc(x+kw/2,G.qh/2,kw/3,0,7); cx.fill(); } }
  cx.fillStyle="#fff"; cx.font="800 12px system-ui"; cx.textAlign="left"; cx.fillText("🧒 "+G.q.length,12,G.qh-8);
  /* 🅿 stop (waiting) */
  var sy=G.qh+6, sw=(G.W-12)/Math.max(4,G.nslot+G.extra), tot=G.nslot+G.extra;
  for(var s=0;s<tot;s++){ var sx=6+s*sw+(G.W-12-sw*tot)/2, pk=img("jt_park");
    cx.globalAlpha=.9; if(ok(pk)) cx.drawImage(pk,sx+3,sy,sw-6,G.sh); else { cx.fillStyle="#444"; cx.fillRect(sx+3,sy,sw-6,G.sh); } cx.globalAlpha=1;
    var v=G.slots[s]; if(!v) continue;
    var sv={dir:"u",bus:v.bus,col:v.col}; drawVeh(cx,sv,sx+sw/2,sy+G.sh/2,G.sh*0.92,sw*0.78);
    cx.fillStyle="rgba(0,0,0,.6)"; roundRect(cx,sx+sw/2-20,sy+G.sh-17,40,15,7); cx.fill(); cx.fillStyle="#fff"; cx.font="800 11px system-ui"; cx.textAlign="center"; cx.fillText(v.in+"/"+v.cap,sx+sw/2,sy+G.sh-6); }
  /* 🛣 parking */
  var rg=cx.createLinearGradient(0,G.gy,0,G.gy+G.cs*G.R); rg.addColorStop(0,"#3a3f4d"); rg.addColorStop(1,"#23262f");
  cx.fillStyle="rgba(0,0,0,.35)"; roundRect(cx,G.gx-6,G.gy-2,G.cs*G.C+12,G.cs*G.R+12,16); cx.fill();
  cx.fillStyle=rg; roundRect(cx,G.gx-6,G.gy-6,G.cs*G.C+12,G.cs*G.R+12,16); cx.fill();
  cx.strokeStyle="rgba(255,213,77,.55)"; cx.lineWidth=3; roundRect(cx,G.gx-6,G.gy-6,G.cs*G.C+12,G.cs*G.R+12,16); cx.stroke();
  cx.strokeStyle="rgba(255,255,255,.13)"; cx.lineWidth=1.5; cx.setLineDash([G.cs*0.22,G.cs*0.14]);
  for(var yy=1;yy<G.R;yy++){ cx.beginPath(); cx.moveTo(G.gx,G.gy+yy*G.cs); cx.lineTo(G.gx+G.cs*G.C,G.gy+yy*G.cs); cx.stroke(); }
  for(var xx=1;xx<G.C;xx++){ cx.beginPath(); cx.moveTo(G.gx+xx*G.cs,G.gy); cx.lineTo(G.gx+xx*G.cs,G.gy+G.cs*G.R); cx.stroke(); }
  cx.setLineDash([]);
  G.vs.forEach(function(v,i){ if(v.gone) return; var rc=vRect(v), an=G.anims.filter(function(a){ return a.i===i; })[0], ox=0, oy=0, al=1;
    if(an){ var p=Math.min(1,(now-an.t)/an.dur); if(an.k==="shake"){ var d=DIRS[v.dir]; ox=Math.sin(p*Math.PI*4)*5*d[0]; oy=Math.sin(p*Math.PI*4)*5*d[1]; }
      else { var d2=DIRS[v.dir], far=Math.max(G.W,G.H); ox=d2[0]*far*p*p; oy=d2[1]*far*p*p; al=1-p*0.6; } }
    var along=(v.dir==="u"||v.dir==="d")?rc.h:rc.w, across=(v.dir==="u"||v.dir==="d")?rc.w:rc.h;
    if(an&&an.k==="out"){ var dd=DIRS[v.dir], cxx=rc.x+rc.w/2+ox, cyy=rc.y+rc.h/2+oy; cx.strokeStyle="rgba(255,255,255,"+(0.5*al)+")"; cx.lineWidth=2; cx.lineCap="round";
      for(var q=-1;q<=1;q++){ var px=-dd[1]*q*across*0.28, py=dd[0]*q*across*0.28, l0=along*0.55, l1=along*(0.9+0.5*Math.abs(q)); cx.beginPath(); cx.moveTo(cxx+px-dd[0]*l0,cyy+py-dd[1]*l0); cx.lineTo(cxx+px-dd[0]*l1,cyy+py-dd[1]*l1); cx.stroke(); } }
    cx.shadowColor="rgba(0,0,0,.45)"; cx.shadowBlur=8; cx.shadowOffsetY=3;
    cx.globalAlpha=al; drawVeh(cx,v,rc.x+rc.w/2+ox,rc.y+rc.h/2+oy,along,across); cx.shadowColor="transparent"; cx.shadowBlur=0; cx.shadowOffsetY=0;
    /* teer */
    var ar=img("jt_arrow"), d3=DIRS[v.dir], s3=G.cs*0.34, ax=rc.x+rc.w/2+ox+d3[0]*(along/2-s3*0.2), ay=rc.y+rc.h/2+oy+d3[1]*(along/2-s3*0.2);
    cx.save(); cx.translate(ax,ay); cx.rotate(ROT[v.dir]+Math.PI); if(ok(ar)){ cx.globalAlpha=al*0.92; cx.drawImage(ar,-s3/2,-s3/2,s3,s3); } cx.restore(); cx.globalAlpha=1; });
  G.anims.forEach(function(a){ if(a.k!=="kid") return; var p=Math.min(1,(now-a.t)/a.dur), im=img("kid_"+a.col+"_j"); if(!ok(im)) return;
    var x=a.fx+(a.tx-a.fx)*p, y=a.fy+(a.ty-a.fy)*p-Math.sin(p*Math.PI)*28, hh=(G.qh-14)*(1-p*0.4), r=im.naturalWidth/im.naturalHeight;
    cx.globalAlpha=1-p*0.3; cx.drawImage(im,x-hh*r/2,y,hh*r,hh); cx.globalAlpha=1; });
  G.dirty=0; }
function pg(x,y){ var r=G.cv.getBoundingClientRect(); return {x:r.left+x,y:r.top+y}; }
function roundRect(cx,x,y,w,h,r){ cx.beginPath(); cx.moveTo(x+r,y); cx.arcTo(x+w,y,x+w,y+h,r); cx.arcTo(x+w,y+h,x,y+h,r); cx.arcTo(x,y+h,x,y,r); cx.arcTo(x,y,x+w,y,r); cx.closePath(); }
function loop(){ if(!G||!G.live) return; var now=Date.now(), had=G.anims.length;
  G.anims=G.anims.filter(function(a){ if(now-a.t<a.dur) return true; if(a.done) a.done(); return false; });
  if(had||G.dirty||now-(G.lastD||0)>60){ G.lastD=now; draw(); } requestAnimationFrame(loop); }
function at(px,py){ var x=Math.floor((px-G.gx)/G.cs), y=Math.floor((py-G.gy)/G.cs); if(x<0||y<0||x>=G.C||y>=G.R) return -1; var g=occ(G.vs,G.R,G.C); return g[y][x]; }
function tap(e){ if(!G||G.won||G.lost) return; var r=G.cv.getBoundingClientRect(), i=at(e.clientX-r.left,e.clientY-r.top); if(i<0) return;
  if(G.anims.some(function(a){ return a.i===i; })) return;
  var v=G.vs[i];
  if(!clear(G.vs,i,G.R,G.C)){ G.anims.push({i:i,k:"shake",t:Date.now(),dur:380}); A.sfx("error"); A.haptic&&A.haptic("heavy");
    if(A.fx){ var rb_=vRect(v), pb_=pg(rb_.x+rb_.w/2,rb_.y+rb_.h/2); A.fx.ring(pb_.x,pb_.y,{r:G.cs*0.7,color:"rgba(255,80,80,.9)"}); A.fx.text(pb_.x,pb_.y-10,"🚫",{size:24,life:600}); } return; }
  var tot=G.nslot+G.extra, used=G.slots.filter(Boolean).length+G.anims.filter(function(a){ return a.k==="out"; }).length;
  if(used>=tot){ A.toast("🅿 "+t("Stop par jagah nahi! Pehle bachche bitha do")); A.sfx("error"); return; }
  v.leaving=true; G.moves++; A.sfx("whoosh");
  if(A.fx){ var rv=vRect(v), dv=DIRS[v.dir], pv=pg(rv.x+rv.w/2,rv.y+rv.h/2); A.fx.burst(pv.x-dv[0]*G.cs*0.6,pv.y-dv[1]*G.cs*0.6,{n:12,dir:Math.atan2(-dv[1],-dv[0]),spread:1.4,speed:3,grav:-.02,size:10,colors:["rgba(220,225,235,.85)","rgba(170,175,190,.8)"],life:650}); }
  G.anims.push({i:i,k:"out",t:Date.now(),dur:420,done:function(){ v.gone=true; var k=G.slots.indexOf(undefined); var free=-1; for(var s=0;s<tot;s++){ if(!G.slots[s]){ free=s; break; } }
    if(free<0) free=G.slots.length; G.slots[free]={col:v.col,cap:v.cap,in:0,bus:v.bus}; A.sfx("place"); G.dirty=1; board(); }});
}
function board(){ if(!G||!G.live) return;
  if(!G.q.length){ check(); return; }
  var c=G.q[0], tot=G.nslot+G.extra, s=-1;
  for(var k=0;k<tot;k++){ var v=G.slots[k]; if(v&&v.col===c&&v.in<v.cap){ s=k; break; } }
  if(s<0){ check(); return; }
  G.q.shift(); var v2=G.slots[s]; v2.in++; A.sfx("tick"); G.dirty=1;
  var tot2=G.nslot+G.extra, sw2=(G.W-12)/Math.max(4,tot2), sx2=6+s*sw2+(G.W-12-sw2*tot2)/2;
  G.anims.push({i:-1,k:"kid",col:c,t:Date.now(),dur:260,fx:G.W-14-Math.min(36,G.qh*0.62)*0.9,fy:8,tx:sx2+sw2/2,ty:G.qh+6+G.sh*0.4});
  if(v2.in>=v2.cap){ setTimeout(function(){ if(!G||!G.live) return; G.slots[s]=null; A.sfx("coin"); G.dirty=1;
    if(A.fx){ var pf=pg(sx2+sw2/2,G.qh+6+G.sh/2); A.fx.burst(pf.x,pf.y,{n:16,shape:"star",size:8,colors:["#ffd54d","#fff3a0","#7cff8a"]}); A.fx.text(pf.x,pf.y-14,(v2.bus?"🚌 ":"🚗 ")+t("Chali gayi!"),{size:18,color:"#7cff8a"}); A.fx.combo&&A.fx.combo(pf.x,pf.y-40); }
    board(); },260); }
  else setTimeout(board,120);
}
function check(){ if(!G||G.won||G.lost) return;
  if(!G.q.length&&G.vs.every(function(v){ return v.gone; })&&!G.slots.some(Boolean)){ setTimeout(win,350); return; }
  var tot=G.nslot+G.extra, full=0; for(var k=0;k<tot;k++) if(G.slots[k]) full++;
  if(full>=tot&&G.q.length){ var c=G.q[0]; if(!G.slots.some(function(v){ return v&&v.col===c&&v.in<v.cap; })) lose(); }
}
function lose(){ G.lost=true; A.sfx("fail"); A.notify&&A.notify("error");
  A.over(G.wrap,"🚦 "+t("Jam ho gaya!"),t("Stop ki saari jagah bhar gayi — aage wale bachche ki gaadi stop par nahi thi."),null,
    [["➕ "+t("Ek extra jagah lo"),"gold",function(){ var o=G.wrap.querySelector(".rmover"); if(o) o.remove(); G.lost=false; addSlot(true); }],["🔄 "+t("Dobara"),"",function(){ play(G.L,G.opt); }]],0); }
function addSlot(force){ if(!G||G.won) return;
  if(G.extra>=1&&!force){ if(G.extra<2&&A.pro&&A.pro.canAd()){ A.pro.adHelp("slot",function(){ addSlot(true); }); A.toast("📺 "+t("Ad poora dekho = ek aur jagah")); } else A.toast("➕ "+t("Is level me ek hi extra jagah milti hai")); return; }
  G.helps++; if(G.extra>=2){ A.toast("➕ "+t("Aur jagah nahi — 🔄 dobara try karo")); return; } G.extra++; A.sfx("gift"); G.dirty=1; board(); }
function hint(){ if(!G||G.won) return; var c=G.q[0];
  var best=-1; G.vs.forEach(function(v,i){ if(v.gone||best>=0) return; if(v.col===c&&clear(G.vs,i,G.R,G.C)) best=i; });
  if(best<0) G.vs.forEach(function(v,i){ if(v.gone||best>=0) return; if(clear(G.vs,i,G.R,G.C)) best=i; });
  if(best<0){ A.toast("💡 "+t("Koi gaadi nahi nikal sakti — 🔄 dobara")); return; }
  G.anims.push({i:best,k:"shake",t:Date.now(),dur:700}); G.helps++; A.sfx("hint"); A.toast("💡 "+t("Is hilti gaadi ko nikalo"));
}
function win(){ if(!G||G.won) return; G.won=true; var st=load(), L=G.L, secs=Math.max(1,Math.round((Date.now()-G.t0)/1000)), PR=A.pro;
  var stars=G.helps===0?3:(G.helps<=1?2:1);
  A.sfx("win"); A.confetti&&A.confetti(); A.notify&&A.notify("success");
  if(G.daily){ var sk=PR?PR.dailyDone(KEY):1;
    var od=A.over(G.wrap,"🔥 "+t("Aaj ka Challenge paar!"),t("Streak")+": "+sk+" "+t("din")+" · ⏱ "+secs+"s · "+t("Kal naya challenge aayega"),null,
      [["📤 "+t("Dost ko challenge karo"),"gold",function(){ PR&&PR.share("Jam Chhudao","🔥",stars,t("aaj ka challenge")); }],["🚗 "+t("Menu"),"",function(){ menu(); }]],0);
    PR&&PR.winStars(od,stars); return; }
  if(L>=st.lv){ st.lv=L+1; st.wins++; } A.save(KEY,st); if(PR) PR.stars(KEY,L,stars);
  var o=A.over(G.wrap,"🎉 "+t(["Jam khul gaya!","Shandaar!","Kamaal!","Zabardast!"][L%4]),t("Level")+" "+L+" · ⏱ "+secs+"s · "+G.q0+" "+t("bachche ghar")+(stars<3?" · "+t("3⭐ ke liye bina madad ke khelo"):""),null,
    [["⏭ "+t("Agla level"),"gold",function(){ if(body()) play(L+1); }],["📤 "+t("Dost ko challenge karo"),"",function(){ PR&&PR.share("Jam Chhudao",L,stars); }],["🚗 "+t("Menu"),"",function(){ menu(); }]],st.wins);
  PR&&PR.winStars(o,stars); }
addEventListener("resize",function(){ if(G&&G.live&&document.body.contains(G.cv)){ size(); } });
(function(){ var s=document.createElement("style"); s.textContent=
".jmw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#2e5bd8,#101a4a 70%)}"+
".jmhero{border-radius:18px;overflow:hidden;margin:4px 0 12px;box-shadow:0 8px 24px rgba(0,0,0,.35)}.jmhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}"+
".jmlv{display:flex;flex-direction:column;align-items:center;gap:2px;margin:6px 0 12px}.jmlv b{font-size:2.6rem;line-height:1;background:linear-gradient(180deg,#fff3a0,#ffb300);-webkit-background-clip:text;background-clip:text;color:transparent}.jmlv small{opacity:.8}"+
".jmhow{margin-top:14px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}.jmhow p{margin:6px 0 0;font-size:.86rem;opacity:.9}"+
".jmplay{flex:1;min-height:0;display:flex;flex-direction:column}.jmcv{display:block;flex:1;touch-action:manipulation}"+
".jmbar{display:flex;justify-content:space-around;gap:6px;padding:6px 4px 10px}.jmib{display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;color:inherit;font-weight:800}.jmib img{width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35))}.jmib small{font-size:.7rem}"+
".rmw.lt.jmw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#dbeafe,#eef2ff 70%)}";
document.head.appendChild(s); })();
A.games.jam={open:function(){ menu(); },_t:{gen:gen,clear:clear,get G(){ return G; },play:play,tap:tap,board:board,win:win}};
})();
