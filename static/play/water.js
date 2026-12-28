/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🧪 Rang Bharo — bottle me rang sort karo. Ek bottle ka upar wala rang dusri bottle me daalo (khaali ho ya upar wahi rang ho).
   Har bottle me ek hi rang (4 hisse) = jeet. Har level phone khud banata hai (unlimited) — level ke saath rang aur bottle badhte hain.
   Data sirf phone me: localStorage "asb_wb" = {lv, wins} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.water) return;
var el=A.el, t=A.t, B=A.B, KEY="asb_wb", CAP=4, G=null;
var COL=["red","orange","yellow","lime","green","teal","sky","blue","purple","pink","brown","white"];
var HEX={red:"#ff3b3b",orange:"#ff8a1f",yellow:"#ffd21f",lime:"#a6e22e",green:"#22c55e",teal:"#22d3ee",sky:"#38bdf8",blue:"#2f5bff",purple:"#b14dff",pink:"#ff4fb0",brown:"#9a5a2b",white:"#f2f2f2"};
var IMG={};
function img(n){ if(!IMG[n]){ var i=new Image(); i.src="/brand/"+n+".webp?v=1"; i.onload=function(){ if(G&&G.live) draw(); }; IMG[n]=i; } return IMG[n]; }
function ok(i){ return i&&i.complete&&i.naturalWidth>0; }
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; return s; }
function body(){ return document.querySelector(".wbw .rmbody"); }
function back(){ stop(); A.hub(); }
function inv(k,fn){ return (A.inv&&G)?A.inv.use(k,G.L,fn,G):(fn()!==false); }
function stop(){ if(G){ G.live=false; } }

/* ---------- level banana: L se rang ginti, shuffle, solver se pakka ki hal ho sakta hai */
function spec(L){ var n=Math.min(12,3+Math.floor((L-1)/3)); var empty=n>=9?(L>=45?2:3):2; return {n:n,empty:empty}; }   /* L45+ : 12 rang, sirf 2 khaali — asli mushkil */
function gen(L,seed){
  var sp=spec(L), R=A.rng(A.hash(seed||("wb"+L))), tries=0;
  while(true){ tries++;
    var cols=COL.slice(0,sp.n), seg=[]; cols.forEach(function(c){ for(var k=0;k<CAP;k++) seg.push(c); });
    for(var i=seg.length-1;i>0;i--){ var j=Math.floor(R()*(i+1)), x=seg[i]; seg[i]=seg[j]; seg[j]=x; }
    var bt=[]; for(var b=0;b<sp.n;b++) bt.push(seg.slice(b*CAP,b*CAP+CAP));
    for(var e=0;e<sp.empty;e++) bt.push([]);
    var bad=bt.some(function(x){ return x.length===CAP&&x.every(function(c){ return c===x[0]; }); });   /* pehle se bhari bottle nahi */
    if(bad&&tries<40) continue;
    if(solve(bt,9000)) return bt; if(tries>=6){ bt.push([]); return bt; }
  }
}
function done(bt){ return bt.every(function(x){ return !x.length||(x.length===CAP&&x.every(function(c){ return c===x[0]; })); }); }
function topRun(x){ if(!x.length) return 0; var c=x[x.length-1], n=0; for(var i=x.length-1;i>=0&&x[i]===c;i--) n++; return n; }
function canPour(bt,a,b){ if(a===b) return false; var A_=bt[a], B_=bt[b]; if(!A_.length||B_.length>=CAP) return false;
  if(B_.length&&B_[B_.length-1]!==A_[A_.length-1]) return false;
  if(!B_.length&&A_.every(function(c){ return c===A_[0]; })) return false;   /* poori ek-rang bottle ko khaali me daalna bekaar */
  return true; }
function pour(bt,a,b){ var n=Math.min(topRun(bt[a]),CAP-bt[b].length); for(var i=0;i<n;i++) bt[b].push(bt[a].pop()); return n; }
function key(bt){ return bt.map(function(x){ return x.join(","); }).sort().join("|"); }
function solve(bt0,limit){ var seen={}, st=[bt0.map(function(x){ return x.slice(); })], cnt=0;
  while(st.length){ var bt=st.pop(); if(done(bt)) return true; if(++cnt>limit) return false;
    for(var a=0;a<bt.length;a++) for(var b=0;b<bt.length;b++){ if(!canPour(bt,a,b)) continue;
      var nb=bt.map(function(x){ return x.slice(); }); pour(nb,a,b); var k=key(nb); if(seen[k]) continue; seen[k]=1; st.push(nb); } }
  return false; }
/* v16.9: level 12+ me kuch neeche wale rang "?" (chhupe) — upar aate hi dikh jaate hain */
function mkHid(bt,L,seed){ var R=A.rng(A.hash("wbq"+(seed||L))), p=L<12?0:Math.min(0.75,0.35+(L-12)*0.02);
  return bt.map(function(x){ return x.map(function(c,k){ return k<x.length-1&&R()<p; }); }); }
function snap(){ return {bt:G.bt.map(function(x){ return x.slice(); }),hid:G.hid.map(function(x){ return x.slice(); })}; }
function scr(i,fy){ var r=G.cv.getBoundingClientRect(), p=G.pos[i]; return {x:r.left+p.x+p.w/2,y:r.top+p.y+p.h*(fy==null?0.3:fy)}; }
function hint(bt){ for(var a=0;a<bt.length;a++) for(var b=0;b<bt.length;b++){ if(!canPour(bt,a,b)) continue;
    var nb=bt.map(function(x){ return x.slice(); }); pour(nb,a,b); if(solve(nb,2500)) return [a,b]; } return null; }

/* ---------- menu */
function menu(){
  stop(); var b=body(); if(!b){ A.screen("wbw"); b=body(); } b.textContent=""; if(A.art) A.art.bg(b,"bgx_water4");
  var st=load();
  b.appendChild(A.head(t("Rang Bharo"),back,null,["wb_icon","🧪"]));
  var sc=el("div","rmscroll"); b.appendChild(sc);
  var hero=el("div","wbhero"); var hi=new Image(); hi.src=ballMode()?"/brand/bs2_ban.webp?v=1":"/brand/wb_banner.webp?v=1"; hi.alt=""; hero.appendChild(hi); sc.appendChild(hero);
  /* v71: 🧪 Paani / 🔴 Ball Sort — ek hi khel, do look */
  var md=el("div","wbmode"); [["water","🧪 "+t("Paani")],["ball","🔴 Ball Sort"]].forEach(function(m){ var on=(m[0]==="ball")===ballMode(), bb=el("button","wbmb"+(on?" on":""),m[1]); bb.type="button";
    bb.addEventListener("click",function(){ try{ localStorage.setItem("asb_wb_mode",m[0]); }catch(e){} A.sfx("tap"); menu(); }); md.appendChild(bb); }); sc.appendChild(md);
  var PR=A.pro, dy=PR?PR.daily(KEY):null;
  if(PR){ var sr=el("div","st163"); sr.appendChild(el("span",null,"⭐ "+PR.total(KEY))); sr.appendChild(el("span",null,"🏆 "+st.wins+" "+t("jeet"))); sr.appendChild(el("span",null,"🔥 "+dy.streak+" "+t("din"))); sc.appendChild(sr);
    sc.appendChild(PR.path(KEY,st.lv,function(L){ play(L); })); }
  else { var lv=el("div","wblv"); lv.appendChild(el("small",null,t("Aapka level"))); lv.appendChild(el("b",null,String(st.lv))); sc.appendChild(lv); }
  var pb=B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold",function(){ play(st.lv); }); pb.style.cssText+="width:100%;font-size:1.1rem;padding:14px"; sc.appendChild(pb);
  if(dy){ var db=el("button","dy163"+(dy.done?" ok":"")); db.type="button"; db.appendChild(el("i",null,dy.done?"✅":"🔥"));
    var dt=el("div"); dt.appendChild(el("b",null,t("Aaj ka Challenge"))); dt.appendChild(el("small",null,dy.done?t("Aaj ka ho gaya! Kal naya aayega · streak ")+dy.streak:t("Sabke liye ek hi level — roz khelo, streak badhao")+(dy.streak?" · 🔥 "+dy.streak:""))); db.appendChild(dt);
    db.addEventListener("click",function(){ A.haptic&&A.haptic("light"); play(dy.L,{daily:dy}); }); sc.appendChild(db); }
  var hw=el("div","wbhow"); hw.appendChild(el("b",null,"🧪 "+t("Kaise khelein?")));
  [t("Ek bottle dabao, phir dusri — upar wala rang usme chala jayega."),t("Rang sirf khaali bottle me ya usi rang ke upar jata hai."),t("Har bottle me ek hi rang bhar do = level paar! 🎉"),t("Fanse? ↶ Wapas, 💡 Hint ya ➕ ek extra bottle lo.")].forEach(function(x){ hw.appendChild(el("p",null,x)); });
  sc.appendChild(hw);
  sc.appendChild(el("p","rmfoot",t("♾ Har level aapka phone khud banata hai — levels kabhi khatam nahi honge.")));
}

/* ---------- khel */
function play(L,opt){
  opt=opt||{}; var b=body(); if(!b){ A.screen("wbw"); b=body(); } stop(); b.textContent=""; if(A.art) A.art.bg(b,"bgx_water4");
  var bt=gen(opt.daily?L:L+2,opt.daily?opt.daily.seed:null);
  var hid=mkHid(bt,L,opt.daily?opt.daily.seed:null);
  /* v24: 🔒 taale wali bonus bottle — pehla rang poora karo to khulti hai (L8+, har 4th level) */
  var lockI=-1; if(L>=8&&L%4===0&&!opt.daily){ bt.push([]); hid.push([]); lockI=bt.length-1; }
  G={L:L,daily:opt.daily||null,helps:0,undos:0,anim:null,bt:bt,hid:hid,startHid:hid.map(function(x){ return x.slice(); }),start:bt.map(function(x){ return x.slice(); }),sel:-1,hist:[],moves:0,extra:0,hintAB:null,t0:Date.now(),live:true,won:false,lift:{},lockI:lockI,locked:lockI>=0};
  var info=el("button","rmwbtn","🔄"); info.type="button"; info.addEventListener("click",function(){ A.haptic&&A.haptic("light"); restart(); });
  b.appendChild(A.head(t("Rang Bharo")+" · "+(opt.daily?"🔥 "+t("Aaj ka Challenge"):t("Level")+" "+L),function(){ menu(); },info,["wb_icon","🧪"]));
  var wrap=el("div","wbplay"); G.wrap=wrap; b.appendChild(wrap);
  var cv=document.createElement("canvas"); cv.className="wbcv"; wrap.appendChild(cv); G.cv=cv;
  var bar=el("div","wbbar");
  function ib(icon,label,fn){ var x=el("button","wbib"); x.type="button"; var i=new Image(); i.src="/brand/"+icon+".webp?v=1"; i.alt=""; x.appendChild(i); x.appendChild(el("small",null,label)); x.addEventListener("click",function(){ A.haptic&&A.haptic("light"); fn(); }); bar.appendChild(x); return x; }
  var u_=ib("wb_b_undo",t("Wapas"),undo), h_=ib("wb_b_hint",t("Hint"),doHint); G.plusB=ib("wb_b_plus",t("+1 Bottle"),addBottle); ib("wb_b_restart",t("Dobara"),restart);
  if(A.inv){ A.inv.tag(u_,"undo",L,G); A.inv.tag(h_,"hint",L,G); A.inv.tag(G.plusB,"extra",L,G); }
  wrap.appendChild(bar);
  ["wb_bottle","wb_cork","wb_bottle_glow","wb_stream","wb_sparkle"].concat(COL.map(function(c){ return "wb_l_"+c; })).forEach(img);
  cv.addEventListener("pointerdown",tap);
  size(); draw(); loop();
  if(lockI>=0) setTimeout(function(){ if(G&&G.locked) A.toast("🔒 "+t("Ek bottle par taala hai — koi ek rang poora karo, taala khul jayega!")); },700);
  if(L===12&&!opt.daily) setTimeout(function(){ A.toast("❓ "+t("Naya: kuch rang chhupe hain — upar aate hi dikhenge!")); },600);
}
function size(){ if(!G) return; var cv=G.cv, w=G.wrap.clientWidth||340, h=Math.max(260,(G.wrap.clientHeight||520)-74), d=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  cv.style.width=w+"px"; cv.style.height=h+"px"; cv.width=Math.round(w*d); cv.height=Math.round(h*d); G.d=d; G.W=w; G.H=h; layout(); }
function layout(){ var n=G.bt.length, perRow=n<=6?n:Math.ceil(n/2), rows=Math.ceil(n/perRow);
  var bw=Math.min(84,(G.W-16)/perRow*0.8), bh=bw*1.87; if(rows*bh*1.25>G.H){ bh=G.H/rows/1.3; bw=bh/1.87; }
  var gapX=(G.W-perRow*bw)/(perRow+1), totalH=rows*bh+(rows-1)*bh*0.28, y0=(G.H-totalH)/2+bh*0.08;
  G.pos=[]; for(var i=0;i<n;i++){ var r=Math.floor(i/perRow), c=i%perRow, inRow=Math.min(perRow,n-r*perRow), gx=(G.W-inRow*bw)/(inRow+1);
    G.pos.push({x:gx+c*(bw+gx),y:y0+r*(bh*1.28),w:bw,h:bh}); } }
function seg(p,k){ /* bottle ke andar k-wa hissa (neeche se) */ var top=p.y+p.h*0.31, bot=p.y+p.h*0.925, sh=(bot-top)/CAP; return {x:p.x+p.w*0.15,y:bot-(k+1)*sh,w:p.w*0.70,h:sh+0.5}; }
function draw(){ if(!G||!G.cv) return; var cx=G.cv.getContext("2d"); cx.setTransform(G.d,0,0,G.d,0,0); cx.clearRect(0,0,G.W,G.H);
  var now=Date.now();
  var AN=G.anim, ak=0; if(AN){ ak=Math.min(1,(now-AN.t)/AN.dur); }
  G.bt.forEach(function(x,i){ var p0=G.pos[i], lf=(G.sel===i?-p0.h*0.12+Math.sin(now/170)*p0.h*0.015:0), p={x:p0.x,y:p0.y+lf,w:p0.w,h:p0.h};
    if(AN&&AN.a===i){ var q=G.pos[AN.b], side=(q.x>=p0.x)?-1:1, e=ak<0.35?ak/0.35:(ak>0.75?(1-ak)/0.25:1), ee=e*e*(3-2*e);
      var tx=q.x+q.w*0.5+side*q.w*0.55-p0.w*0.5, ty=q.y-p0.h*0.62;
      p={x:p0.x+(tx-p0.x)*ee,y:p0.y+(ty-p0.y)*ee,w:p0.w,h:p0.h};
      cx.save(); cx.translate(p.x+p.w/2,p.y+p.h*0.3); cx.rotate(-side*ee*1.15); cx.translate(-(p.x+p.w/2),-(p.y+p.h*0.3));
      drawOne(cx,x,p,i,now,false); cx.restore();
      if(ak>0.33&&ak<0.82){ var mx=p.x+p.w/2-side*p.w*0.62, my=p.y+p.h*0.2, ex=q.x+q.w/2, ey=q.y+q.h*0.5, sk=Math.min(1,(ak-0.33)/0.12), ek=ak>0.7?(ak-0.7)/0.12:0, col=HEX[AN.col]||"#fff";
        cx.save(); cx.lineCap="round"; cx.strokeStyle=col; cx.shadowColor=col; cx.shadowBlur=10; cx.lineWidth=Math.max(4,q.w*0.09)*(1-ek*0.7);
        var c1x=mx-side*q.w*0.25, c1y=my+(ey-my)*0.15; cx.beginPath();
        var t0=ek, t1=sk; function bz(tt){ var u=1-tt; return [u*u*mx+2*u*tt*c1x+tt*tt*ex,u*u*my+2*u*tt*c1y+tt*tt*ey]; }
        var a0=bz(t0); cx.moveTo(a0[0],a0[1]); for(var z=1;z<=12;z++){ var pp=bz(t0+(t1-t0)*z/12); cx.lineTo(pp[0],pp[1]); } cx.stroke();
        cx.shadowBlur=0; cx.globalAlpha=0.55; cx.strokeStyle="#fff"; cx.lineWidth=Math.max(1.5,q.w*0.025); cx.stroke();
        /* v104: girte rang ki chheente (splash) bottle ke andar */ if(sk>=1&&ek<.6){ cx.globalAlpha=.85; cx.fillStyle=col; for(var dz=0;dz<6;dz++){ var ph=((now/90+dz*.37)%1), dxs=Math.sin(dz*2.1+now/120)*q.w*.28*ph, dys=-Math.sin(ph*Math.PI)*q.h*.12; cx.beginPath(); cx.arc(ex+dxs,ey+dys,Math.max(1.5,q.w*.035)*(1-ph*.5),0,7); cx.fill(); } }
        cx.restore(); }
      return; }
    drawOne(cx,x,p,i,now,true); });
  if(G.locked&&G.pos[G.lockI]){ var lq=G.pos[G.lockI]; cx.save(); cx.globalAlpha=.55; cx.fillStyle="#000"; cx.fillRect(lq.x+lq.w*.1,lq.y+lq.h*.25,lq.w*.8,lq.h*.7); cx.globalAlpha=1;
    cx.font="900 "+Math.round(lq.w*.55)+"px system-ui"; cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText("🔒",lq.x+lq.w/2,lq.y+lq.h*.6); cx.restore(); }
  if(G.pourFx&&now<G.pourFx.t){ var q2=G.pos[G.pourFx.b], st3=img("wb_stream"); if(ok(st3)){ cx.globalAlpha=0.85; cx.drawImage(st3,q2.x+q2.w*0.3,q2.y-q2.h*0.32,q2.w*0.4,q2.h*0.55); cx.globalAlpha=1; } }
}
function drawOne(cx,x,p,i,now,hl){ var p0=p;
  if(true){
    var full=x.length===CAP&&x.every(function(c){ return c===x[0]; });
    if(G.hintAB&&(G.hintAB[0]===i||G.hintAB[1]===i)&&now<G.hintT){ cx.save(); cx.shadowColor="#ffd54d"; cx.shadowBlur=22; cx.fillStyle="rgba(255,213,77,.18)"; cx.fillRect(p.x,p.y+p.h*0.2,p.w,p.h*0.8); cx.restore(); }
    if(ballMode()){ drawBalls(cx,x,p,i,now,full); return; }   /* v71: 🔴 Ball Sort mode (blueprint ka Ball Sort isi game me) */
    var sk=A.skin&&A.skin("water"), skb=sk?img("s32bo_"+sk):null;   /* v33.1: dukaan se botal skin */
    if(skb&&ok(skb)){ cx.save(); if(G.sel===i){ cx.shadowColor="#ffe066"; cx.shadowBlur=p.w*0.35; } var kh=p.h*1.02, kw=Math.min(p.w*1.25,kh*skb.naturalWidth/skb.naturalHeight); cx.drawImage(skb,p.x+(p.w-kw)/2,p.y-p.h*0.02,kw,kh); cx.restore(); }
    else { var bi=img(G.sel===i?"wb_bottle_glow":"wb_bottle"); if(ok(bi)) cx.drawImage(bi,p.x,p.y,p.w,p.h); else { cx.strokeStyle="#cde"; cx.strokeRect(p.x+p.w*.15,p.y+p.h*.25,p.w*.7,p.h*.7); } }
    if(x.length){ var b0=seg(p,0), bt_=seg(p,x.length-1); cx.save(); cx.beginPath();
      var rr=b0.w*0.22; cx.moveTo(b0.x,bt_.y); cx.lineTo(b0.x+b0.w,bt_.y); cx.lineTo(b0.x+b0.w,b0.y+b0.h-rr); cx.quadraticCurveTo(b0.x+b0.w,b0.y+b0.h,b0.x+b0.w-rr,b0.y+b0.h); cx.lineTo(b0.x+rr,b0.y+b0.h); cx.quadraticCurveTo(b0.x,b0.y+b0.h,b0.x,b0.y+b0.h-rr); cx.closePath(); cx.clip();
      var FL=G.fl&&G.fl.b===i?G.fl:null, fk=FL?Math.min(1,(now-FL.t)/FL.dur):1, hd=G.hid&&G.hid[i]||[];
      x.forEach(function(c,k){ var s=seg(p,k), im=img("wb_l_"+c);
        if(FL&&k>=x.length-FL.n){ var e=1-Math.pow(1-fk,2), part=Math.max(0,Math.min(1,e*FL.n-(k-(x.length-FL.n)))); if(part<=0) return; s={x:s.x,y:s.y+s.h*(1-part),w:s.w,h:s.h*part}; }
        if(hd[k]){ var gg=cx.createLinearGradient(s.x,s.y,s.x+s.w,s.y); gg.addColorStop(0,"#3a3550"); gg.addColorStop(.5,"#5a5474"); gg.addColorStop(1,"#3a3550"); cx.fillStyle=gg; cx.fillRect(s.x,s.y,s.w,s.h);
          cx.fillStyle="rgba(255,255,255,.85)"; cx.font="900 "+Math.round(s.h*0.62)+"px system-ui,sans-serif"; cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText("?",s.x+s.w/2,s.y+s.h/2+1); return; }
        if(ok(im)) cx.drawImage(im,s.x-s.w*0.08,s.y-2,s.w*1.16,s.h+3); else { cx.fillStyle=HEX[c]; cx.fillRect(s.x,s.y,s.w,s.h); } });
      cx.restore();
      var tsg=seg(p,x.length-1), tc=x[x.length-1]; if(!hd[x.length-1]&&fk>=1){ cx.save(); cx.globalAlpha=0.45; cx.fillStyle="#fff"; cx.beginPath(); cx.ellipse(tsg.x+tsg.w/2,tsg.y+1.5,tsg.w*0.47,Math.max(1.5,tsg.h*0.09),0,0,7); cx.fill(); cx.restore(); }
      cx.save(); cx.globalAlpha=0.28; cx.fillStyle="#fff"; cx.fillRect(b0.x+b0.w*0.12,bt_.y+2,b0.w*0.1,(b0.y+b0.h)-bt_.y-6); cx.restore(); }
    if(full){ var ck=img("wb_cork"); if(ok(ck)) cx.drawImage(ck,p.x+p.w*0.27,p.y-p.h*0.04,p.w*0.46,p.w*0.5);
      var bb=img("wb_bubbles"); if(ok(bb)){ cx.globalAlpha=0.55; cx.drawImage(bb,p.x+p.w*0.18,p.y+p.h*0.38,p.w*0.64,p.h*0.5); cx.globalAlpha=1; } }
    if(G.fx&&G.fx.i===i&&now<G.fx.t){ var sp=img("wb_sparkle"); if(ok(sp)){ var a=(G.fx.t-now)/700; cx.globalAlpha=a; cx.drawImage(sp,p.x-p.w*0.2,p.y-p.w*0.5,p.w*1.4,p.w*1.4); cx.globalAlpha=1; } }
  }
}
/* v71: 🔴 Ball Sort — wahi khel, botal ki jagah kaanch ki nali aur rang ki jagah gend (Asad ki tasveer bs2_*) */
var BALLC={red:"red",orange:"orange",yellow:"yellow",lime:"lime",green:"green",teal:"black",sky:"sky",blue:"blue",purple:"purple",pink:"pink",brown:"brown",white:"white"};
function ballMode(){ try{ return localStorage.getItem("asb_wb_mode")==="ball"; }catch(e){ return false; } }
function drawBalls(cx,x,p,i,now,full){ var tb=img("bs2_tube"), tx=p.x+p.w*0.04, ty=p.y+p.h*0.12, tw=p.w*0.92, th=p.h*0.87, sh_=th*0.9/CAP;
  cx.save(); if(G.sel===i){ cx.shadowColor="#ffe066"; cx.shadowBlur=p.w*0.35; } if(ok(tb)) cx.drawImage(tb,tx,ty,tw,th); else { cx.strokeStyle="rgba(200,230,255,.8)"; cx.lineWidth=3; cx.strokeRect(tx,ty,tw,th); } cx.restore();
  var FL=G.fl&&G.fl.b===i?G.fl:null, fk=FL?Math.min(1,(now-FL.t)/FL.dur):1, hd=G.hid&&G.hid[i]||[], lift=G.sel===i&&x.length?p.h*0.12:0;
  x.forEach(function(c,k){ var d=Math.min(tw*0.84,sh_*0.98), bx=tx+tw/2, by=ty+th*0.965-(k+0.5)*sh_;
    if(FL&&k>=x.length-FL.n){ var e=1-Math.pow(1-fk,3); by=ty-d+(by-ty+d)*e; }
    if(k===x.length-1) by-=lift;
    if(hd[k]){ cx.save(); cx.fillStyle="#4b4763"; cx.beginPath(); cx.arc(bx,by,d*0.46,0,7); cx.fill(); cx.fillStyle="rgba(255,255,255,.85)"; cx.font="900 "+Math.round(d*0.5)+"px system-ui,sans-serif"; cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText("?",bx,by+1); cx.restore(); return; }
    var bi=img("bs2_"+(BALLC[c]||"white")); if(ok(bi)) cx.drawImage(bi,bx-d/2,by-d/2,d,d); else { cx.fillStyle=HEX[c]||"#fff"; cx.beginPath(); cx.arc(bx,by,d*0.46,0,7); cx.fill(); } });
  if(full){ var ck=img("bs2_cork"); if(ok(ck)) cx.drawImage(ck,p.x+p.w*0.25,p.y+p.h*0.1,p.w*0.5,p.w*0.42); }
  if(G.fx&&G.fx.i===i&&now<G.fx.t){ var sp=img("wb_sparkle"); if(ok(sp)){ var a=(G.fx.t-now)/700; cx.globalAlpha=a; cx.drawImage(sp,p.x-p.w*0.2,p.y-p.w*0.5,p.w*1.4,p.w*1.4); cx.globalAlpha=1; } } }
function loop(){ if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(!G||!G.live) return; var n_=Date.now(); if(G.anim||G.sel>=0||(G.fl&&n_<G.fl.t+G.fl.dur+30)||(G.fx&&n_<G.fx.t)||(G.pourFx&&n_<G.pourFx.t)||(G.hintAB&&n_<G.hintT)) draw(); loop._r=requestAnimationFrame(loop); }
function hit(x,y){ for(var i=0;i<G.pos.length;i++){ var p=G.pos[i]; if(x>=p.x-6&&x<=p.x+p.w+6&&y>=p.y-p.h*0.15&&y<=p.y+p.h+6) return i; } return -1; }
function tap(e){ if(!G||G.won||G.anim) return; var r=G.cv.getBoundingClientRect(), i=hit(e.clientX-r.left,e.clientY-r.top); if(i<0){ G.sel=-1; draw(); return; }
  if(G.locked&&i===G.lockI){ G.sel=-1; A.sfx("error"); A.toast("🔒 "+t("Pehle koi ek rang poora bharo — phir ye bottle khulegi")); if(A.fx) A.fx.shake(G.cv,4,200); draw(); return; }
  if(G.sel<0){ if(!G.bt[i].length) return; G.sel=i; A.sfx("pick"); draw(); return; }
  if(G.sel===i){ G.sel=-1; draw(); return; }
  var a=G.sel; G.sel=-1;
  if(!canPour(G.bt,a,i)){ if(G.bt[i].length){ G.sel=i; A.sfx("pick"); } else { A.sfx("error"); if(A.fx) A.fx.shake(G.cv,5,220); } draw(); return; }
  G.hintAB=null; G.anim={a:a,b:i,t:Date.now(),dur:520,col:G.bt[a][G.bt[a].length-1]}; A.sfx("whoosh");
  setTimeout(function(){ if(!G||!G.anim) return;
    G.hist.push(snap()); var n=pour(G.bt,a,i); G.moves++; A.sfx("place"); A.haptic&&A.haptic("light");
    for(var z=0;z<n;z++){ G.hid[a].pop(); G.hid[i].push(false); }
    var col=HEX[G.bt[i][G.bt[i].length-1]]||"#fff";
    G.fl={b:i,n:n,t:Date.now(),dur:260+n*70};
    if(A.fx){ var sp=scr(i,0.32); A.fx.burst(sp.x,sp.y,{n:10,color:col,speed:3.2,dir:-Math.PI/2,spread:1.6,grav:.28,size:5,life:520}); }
    if(G.hid[a].length&&G.hid[a][G.hid[a].length-1]){ G.hid[a][G.hid[a].length-1]=false; A.sfx("gem"); if(A.fx){ var rp=scr(a,0.5); A.fx.ring(rp.x,rp.y,{r:40,color:"#ffd54d"}); A.fx.text(rp.x,rp.y-20,"❓→🎨",{size:20}); } }
    var x=G.bt[i]; if(x.length===CAP&&x.every(function(c){ return c===x[0]; })){ G.fx={i:i,t:Date.now()+700};
      if(G.locked){ G.locked=false; setTimeout(function(){ A.sfx("gift"); A.toast("🔓 "+t("Taala khul gaya! Ek nayi khaali bottle mili")); if(A.fx&&G&&G.pos[G.lockI]){ var lp=scr(G.lockI,0.5); A.fx.ring(lp.x,lp.y,{r:46,color:"#ffd54d"}); } draw(); },500); } setTimeout(function(){ A.sfx("pop");
        if(A.fx){ var cp=scr(i,0.05); A.fx.burst(cp.x,cp.y,{n:22,colors:[col,"#fff","#ffd54d"],shape:"star",size:9,speed:6,life:800}); A.fx.text(cp.x,cp.y-26,["Bhar gaya!","Perfect!","Waah!"][Math.floor(Math.random()*3)],{color:col,size:22}); A.fx.combo(cp.x,cp.y-56); } },120); }
    draw(); if(done(G.bt)) setTimeout(win,450); },300);
  setTimeout(function(){ if(G) { G.anim=null; draw(); } },520); }
function undo(){ if(!G||G.won||G.anim||!G.hist.length) return; inv("undo",function(){ G.undos++; var s_=G.hist.pop(); G.bt=s_.bt; G.hid=s_.hid; G.fl=null; G.sel=-1; layout(); A.sfx("pick"); draw(); }); }
function restart(){ if(!G) return; G.bt=G.start.map(function(x){ return x.slice(); }); G.hid=G.startHid.map(function(x){ return x.slice(); }); G.fl=null; for(var e=0;e<G.extra;e++){ G.bt.push([]); G.hid.push([]); } G.hist=[]; G.sel=-1; G.moves=0; G.locked=G.lockI>=0; layout(); draw(); }
function addBottle(){ if(!G||G.won) return;
  if(G.extra>=2){ A.toast("➕ "+t("Is level me aur bottle nahi")); return; }
  inv("extra",function(){ G.extra++; G.helps++; G.hist.push(snap()); G.bt.push([]); G.hid.push([]); layout(); A.sfx("gift"); draw(); }); }
function doHint(){ if(!G||G.won||G.anim) return; var h;
  if(G.locked){ var map=[], sub=[]; G.bt.forEach(function(x,k){ if(k!==G.lockI){ map.push(k); sub.push(x); } }); h=hint(sub); if(h) h=h.map?h.map(function(k){ return map[k]; }):h; } else h=hint(G.bt); if(!h){ A.toast("💡 "+t("Koi seedha raasta nahi — ↶ Wapas ya ➕ Bottle lo")); return; } inv("hint",function(){ G.helps++; G.hintAB=h; G.hintT=Date.now()+1800; A.sfx("hint"); }); }
function win(){ if(!G||G.won) return; G.won=true; var st=load(), L=G.L, secs=Math.max(1,Math.round((Date.now()-G.t0)/1000)), PR=A.pro;
  var stars=(G.helps===0&&G.undos<=2)?3:(G.helps<=1&&G.undos<=6?2:1);
  A.sfx("win"); A.confetti&&A.confetti(); A.notify&&A.notify("success");
  if(G.daily){ var sk=PR?PR.dailyDone(KEY):1;
    var od=A.over(G.wrap,"🔥 "+t("Aaj ka Challenge paar!"),t("Streak")+": "+sk+" "+t("din")+" · ⏱ "+secs+"s · "+t("Kal naya challenge aayega"),null,
      [["📤 "+t("Dost ko challenge karo"),"gold",function(){ PR&&PR.share("Rang Bharo","🔥",stars,t("aaj ka challenge")); }],["🧪 "+t("Menu"),"",function(){ menu(); }]],0);
    PR&&PR.winStars(od,stars); return; }
  if(L>=st.lv){ st.lv=L+1; st.wins++; } A.save(KEY,st); if(PR) PR.stars(KEY,L,stars);
  var o=A.over(G.wrap,"🎉 "+t(["Shandaar!","Kamaal!","Zabardast!","Waah!"][L%4]),t("Level")+" "+L+" · ⏱ "+secs+"s · "+G.moves+" "+t("chaal")+(stars<3?" · "+t("3⭐ ke liye bina madad ke khelo"):""),null,
    [["⏭ "+t("Agla level"),"gold",function(){ if(body()) play(L+1); }],["📤 "+t("Dost ko challenge karo"),"",function(){ PR&&PR.share("Rang Bharo",L,stars); }],["🧪 "+t("Menu"),"",function(){ menu(); }]],st.wins);
  PR&&PR.winStars(o,stars); }
addEventListener("resize",function(){ if(G&&G.live&&document.body.contains(G.cv)){ size(); draw(); } });
(function(){ var s=document.createElement("style"); s.textContent=
".wbw .rmbody{background:linear-gradient(180deg,rgba(14,8,40,.5),rgba(14,8,40,.72)),url(/brand/wb_bg2.webp?v=1) center/cover}"+
".wbmode{display:flex;gap:8px;margin:0 0 12px}.wbmb{flex:1;padding:11px 8px;border-radius:14px;border:3px solid rgba(255,255,255,.25);background:rgba(10,6,30,.55);color:#fff;font-weight:900;font-size:.95rem}.wbmb.on{background:linear-gradient(180deg,#4ade80,#16a34a);border-color:#14532d;box-shadow:0 4px 0 #14532d}"+
".wbhero{border-radius:18px;overflow:hidden;margin:4px 0 12px;box-shadow:0 8px 24px rgba(0,0,0,.35)}.wbhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}"+
".wblv{display:flex;flex-direction:column;align-items:center;gap:2px;margin:6px 0 12px}.wblv b{font-size:2.6rem;line-height:1;background:linear-gradient(180deg,#fff3a0,#ffb300);-webkit-background-clip:text;background-clip:text;color:transparent}.wblv small{opacity:.8}"+
".wbhow{margin-top:14px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12)}.wbhow p{margin:6px 0 0;font-size:.86rem;opacity:.9}"+
".wbplay{flex:1;min-height:0;position:relative;display:flex;flex-direction:column}.wbcv{display:block;touch-action:manipulation;flex:1}"+
".wbbar{display:flex;justify-content:space-around;gap:6px;padding:6px 4px 10px}.wbib{display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;color:inherit;font-weight:800}.wbib img{width:48px;height:48px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35))}.wbib small{font-size:.7rem}"+
".rmw.lt.wbw .rmbody{background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.75)),url(/brand/wb_bg2.webp?v=1) center/cover}";
document.head.appendChild(s); })();
A.games.water={open:function(){ menu(); },_t:{gen:gen,solve:solve,done:done,canPour:canPour,pour:pour,get G(){ return G; },play:play,win:win}};
})();
