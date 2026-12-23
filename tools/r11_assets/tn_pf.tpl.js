/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* ================= v25 (Asad round 11): asli duniya — khudai (Terraria jaisa), ladai (combo, hathiyar), dhundh (andhera jungle) ================= */
(function(){
  var J=__TN25__; for(var k in J){ A4[k]=J[k]; loadImg(k,"/tn/"+J[k].src+"?v=1"); }
  SOLID[31]=1; SOLID[32]=1; SOLID[33]=1; SOLID[34]=1; SOLID[35]=0; ONEW[31]=0; ONEW[32]=0; ONEW[33]=0; ONEW[34]=0; ONEW[35]=0;
  var DIG={31:1,32:2,33:2}, ORE=["gold","dia","gold","ruby","emer","copper","coal"];
  function oreOf(x,y){ return ORE[(((x*73856093)^(y*19349663))>>>0)%ORE.length]; }
  TIPS.khudai="Pahaad raste me! Upar se nahi jaa sakte… ⛏"; SOL.khudai="Deewar ke paas ⛏ Khodo dabao (ya mukka maaro) — mitti 1 baar, patthar 2 baar me tootta hai. Andar gufa hai: neeche utro, lava ke upar kood jao, kankaal ko haraao, aage ke patthar khodo, seedhi se upar. Chamakte patthar (sona, heera) khodne se inaam milta hai.";
  TIPS.ladai="LADAI ka maidaan! 👊 Darwaza band ho jayega…"; SOL.ladai="Hathiyar utha lo (bat/pipe/talwar). Mukka jaldi-jaldi 3 baar = combo, teesra vaar upar uchhaal deta hai. Hawa me mukka = flying kick. Kankaal dhaal se rokta hai: peeche se maaro, laat maaro ya combo ka teesra vaar. '!!' dikhe to peeche hato.";
  TIPS.dhundh="Andhera jungle… kuch dikh nahi raha 🌫"; SOL.dhundh="Aage sirf thoda dikhta hai. Dheere chalo. Makdi ke jaale me phans ke dheere ho jaoge — jaala chhota hai, kood ke nikal jao. Gaddhe aur kaante andhere me chhupe hain.";
  var WP={bat:{d:1,r:1.45,n:12,nm:"Bat"},pipe:{d:1,r:1.55,n:16,nm:"Pipe"},sword:{d:2,r:1.65,n:10,nm:"Talwar"}};
  var FQ={bat:{hp:4,spd:2.6,h:1.9,w:.75,r:1.1,wind:.45,cool:1.1,blk:.15,bt:.6,kb:7,c:2},nin:{hp:4,spd:3.7,h:1.85,w:.7,r:1.15,wind:.3,cool:.85,blk:.3,bt:.45,kb:7,c:2},
    bru:{hp:9,spd:1.7,h:2.2,w:.95,r:1.3,wind:.7,cool:1.4,blk:0,bt:0,kb:13,c:5},skl:{hp:5,spd:2,h:1.95,w:.75,r:1.2,wind:.5,cool:1.2,blk:.6,bt:.85,kb:7,c:3}};
  var FN={bat:"Gunda",nin:"Ninja",bru:"Pehalwan",skl:"Kankaal"}, HIT=null;

  /* ---- naye dushman: lade waale (fighter) ---- */
  var _mk=mkEn; mkEn=function(kind,sub,x,y,lv){ if(kind!=="fighter") return _mk(kind,sub,x,y,lv); var q=FQ[sub]||FQ.bat;
    var e={k:"fighter",s:sub,x:x,y:y,vx:0,vy:0,face:-1,st:"walk",t:0,cd:.8+Math.random()*.6,on:false,fl:0,hx:x,hit:0,dead:0,sp:1+Math.min(.5,lv*.02),hp:q.hp+Math.floor(lv/4),spd:q.spd,h:q.h,w:q.w};
    e.mx=e.hp; return e; };
  var _ue=updEn; updEn=function(e,dt,m){ if(e.k!=="fighter") return _ue(e,dt,m); fight(e,dt,m); };
  function fight(e,dt,m){ var s=dt*(G.pw.slow>0?.5:1); if(G.stun>0) s=0; e.t+=s; e.fl-=dt; e.cd-=s;
    var q=FQ[e.s]||FQ.bat, dx=P.x-e.x, dy=P.y-e.y, adx=Math.abs(dx);
    if(e.st==="ko"){ e.vx*=.92; e.vy+=38*dt; moveAct(e,dt,m); if(e.t>1.6) e.dead=1; return; }
    if(tget(m,e.x,e.y-.2)===35){ e.hp=0; e.st="ko"; e.t=0; e.vy=-8; G.kills++; ftxt("Lava me! 🔥",e.x,e.y-2,"#ff9b3d"); snd("boom"); return; }
    if(e.st==="drop"){ e.vx=0; grav(e,s,m); if(e.on){ e.st="walk"; e.t=0; e.cd=.6; shake(.18); snd("boom"); addFx("x25","dust3",e.x,e.y,1.3,.4); } return; }
    if(e.st==="hurt"){ e.vx*=.86; if(e.t>.35){ if(q.blk&&Math.random()<q.blk){ e.st="block"; } else e.st="walk"; e.t=0; e.cd=Math.max(e.cd,.25); } }
    else if(e.st==="block"){ e.vx=0; e.face=dx>0?1:-1; if(e.t>q.bt){ e.st="walk"; e.t=0; } }
    else if(e.st==="wind"){ e.vx=0; e.face=dx>0?1:-1; if(e.t>q.wind/Math.min(1.4,e.sp)){ e.st="atk"; e.t=0; e.did=0; e.ak=Math.random()<.5?"p":"k"; if(e.s==="nin") e.vx=e.face*8.5; snd(e.ak==="k"?"kick":"punch"); } }
    else if(e.st==="atk"){ if(e.s==="nin") e.vx*=.86; else e.vx=0;
      if(e.t>.08&&!e.did){ e.did=1; var r=q.r+(e.ak==="k"?.25:0); if(!P.dead&&adx<r+.45&&Math.abs(dy)<1.5&&(dx>0?1:-1)===e.face){ if(hurtHero(1,"hit",e.x)){ P.vx=e.face*q.kb; ftxt(e.s==="bru"?"DHAM! 💥":"Aah! 🤕",P.x,P.y-2.2,"#ff7b7b"); } } }
      if(e.t>.42){ e.st="walk"; e.t=0; e.cd=q.cool/Math.min(1.5,e.sp); } }
    else { if(!P.dead&&adx<11&&Math.abs(dy)<4){ e.face=dx>0?1:-1;
        if(P.atk&&P.atk.t<.06&&adx<2.2&&q.blk&&e.cd<.7&&Math.random()<q.blk*.6){ e.st="block"; e.t=0; }
        else if(adx>q.r){ e.vx=e.face*e.spd*e.sp; if(e.on&&ledge(e,m)) e.vx=0; }
        else { e.vx=0; if(e.cd<=0){ e.st="wind"; e.t=0; addFx("x25","bang",e.x+e.face*.2,e.y-e.h-.35,.75,q.wind); } } }
      else { if(Math.abs(e.x-e.hx)>2.5) e.face=e.x>e.hx?-1:1; e.vx=e.face*e.spd*.35; if((e.on&&ledge(e,m))||e.hitW) e.face*=-1; } }
    grav(e,s,m);
    if(P.dead||P.win) return; var hb=heroBox(), eb=box(e);
    if(ovb(hb,eb)){ var prevB=P.y-P.vy*dt; if(P.vy>1&&prevB<=e.y-e.h+.45){ dmgEn(e,G.pw.giant>0?99:2,0); P.vy=-10.5; P.jumps=1; P.spr=1; snd("boing"); } else P.x+=(dx>0?1:-1)*2.2*dt; } }
  var _dm=dmgEn; dmgEn=function(e,d,kx){
    if(e.k==="fighter"&&e.st!=="ko"&&e.st!=="drop"){ var front=(P.x-e.x)*e.face>0, strong=HIT&&HIT.strong;
      if(e.st==="block"&&front&&!strong){ snd("lock"); addFx("x25","sp_y",e.x+e.face*.45,e.y-e.h*.6,.8,.25); ftxt(e.s==="skl"?"Dhaal! 🛡":"Roka! ✋",e.x,e.y-e.h-.3,"#9fd0ff"); e.vx=kx*.3; e.t=Math.min(e.t,q2(e)); if(HIT) HIT.blocked=1; return; }
      if(e.st==="block"&&strong) ftxt("Dhaal toot gayi! 💥",e.x,e.y-e.h-.3,"#ffd23f",1); }
    var was=e.st; _dm(e,d,kx);
    if(e.k==="fighter"){ if(HIT&&HIT.up&&e.st!=="ko"){ e.vy=-9.5; } if(e.st==="ko"&&was!=="ko"){ var q=FQ[e.s]||FQ.bat; if(q.c>1) dropCoins(e.x,e.y-.5,q.c-1); ftxt(FN[e.s]+" dhher! 💪",e.x,e.y-e.h-.6,"#7CFC9A");
        if(e.s==="bat"&&Math.random()<.35) G.m.ob.push({k:"wp25",w:"bat",x:e.x,y:e.y,drop:1}); } } };
  function q2(e){ return Math.max(0,(FQ[e.s]||FQ.bat).bt-.25); }

  /* ---- hero: combo, flying kick, hathiyar, khudai ---- */
  var _at=attack; attack=function(k){ if(!P||P.acd>0||P.clm||P.dead||P.win) return _at(k);
    if(k==="p"){ P.cmb=(G.t-(P.cmbT==null?-9:P.cmbT)<.62)?((P.cmb|0)+1)%3:0; P.cmbT=G.t; }
    _at(k); var a=P.atk; if(!a) return; a.cmb=k==="p"?P.cmb:0; if(P.wp) a.wp=P.wp.w; if(!P.on&&k==="p"){ a.fk=1; P.vx=P.face*8; P.vy=Math.min(P.vy,-1.5); }
    if(a.cmb===2) P.acd=Math.max(P.acd,.38); };
  heroHit=function(){ var a=P.atk, gi=G.pw.giant>0, w=a.wp?WP[a.wp]:null, rr=(a.k==="k"?1.25:(a.sp?1.7:.95))*(gi?1.5:1), dmg=(a.k==="k"?2:1)*(a.sp?3:1)*(gi?2:1), kb=a.k==="k"?8:(a.sp?11:4.5);
    if(w){ rr=Math.max(rr,w.r*(gi?1.4:1)); dmg+=w.d; kb+=2; } if(a.cmb===2){ dmg+=1; kb+=5; } if(a.fk){ dmg+=1; rr+=.35; kb+=4; }
    HIT={strong:a.k==="k"||a.cmb===2||!!a.fk||!!w||!!a.sp||gi,up:a.cmb===2};
    var hb=[P.face>0?P.x-.1:P.x-rr,P.y-P.h*(gi?1.5:1)+.05,P.face>0?P.x+rr:P.x+.1,P.y-.15], m=G.m, hitAny=false;
    m.en.forEach(function(e){ if(e.dead||e.st==="ko"||e.hit===a.id) return; if(ovb(hb,box(e))){ e.hit=a.id; dmgEn(e,dmg,P.face*kb); hitAny=true;
      addFx("x25",w?(a.wp==="sword"?"sl_p":"sl_o"):(a.cmb===2?"sl_f":"sl_b"),e.x-P.face*.1,e.y-e.h*.55,1.05,.22,P.face<0?Math.PI:0); } });
    m.ob.forEach(function(o){ if(o.k==="exit"&&!o.real&&!o.ko&&hb[2]>o.x-.8&&hb[0]<o.x+.8&&hb[1]<o.y&&hb[3]>o.y-2.4){ o.hp=(o.hp==null?2:o.hp)-(a.k==="k"||a.sp||gi||w?2:1); o.bite=0; shake(.15); snd("hit"); addFx("fx4","impact",o.x,o.y-1.2,1.2,.3);
      if(o.hp<=0){ o.ko=1; o.koT=0; snd("boom"); ftxt("Nakli darwaza dhher! 💥",o.x,o.y-2.6,"#9dff7a",1); dropCoins(o.x,o.y-1,3); } else ftxt("Ek aur! 👊",o.x,o.y-2.4,"#ffd23f"); hitAny=true; } });
    for(var x=Math.floor(hb[0]);x<=Math.floor(hb[2]);x++) for(var y=Math.floor(hb[1]);y<=Math.floor(hb[3]);y++) if(tget(m,x,y)===9||tget(m,x,y)===22){ if(tget(m,x,y)===22){ ftxt("Chhupa raasta! 🤫",x+.5,y-.5,"#9dff7a"); } tset(m,x,y,0); snd("crack"); addFx("fx4","flash",x+.5,y+1,1,.3); }
    if(!hitAny&&!a.dug&&m.type!=="room"){ a.dug=1; var fx=Math.floor(P.x+P.face*.72), d1=digAt(m,fx,Math.floor(P.y-.3),a.k==="k"?2:1), d2=digAt(m,fx,Math.floor(P.y-1.25),a.k==="k"?2:1); if(d1||d2){ P.digT=.3; hitAny=true; } }
    if(hitAny){ P.acd=Math.max(P.acd,.12); if(w&&P.wp&&!HIT.blocked&&!P.digT){ P.wp.n--; if(P.wp.n<=0){ ftxt(w.nm+" toot gaya! 💔",P.x,P.y-2.3,"#ff9b9b",1); snd("crack"); P.wp=null; } } }
    HIT=null; };
  function digAt(m,x,y,pw){ var c=tget(m,x,y); if(!DIG[c]) return false; m.dg=m.dg||{}; var key=x+","+y; m.dg[key]=(m.dg[key]|0)+pw;
    addFx("x25","dust",x+.5,y+.9,.75,.3); shake(.06);
    if(m.dg[key]<DIG[c]){ snd("hit"); return true; }
    delete m.dg[key]; tset(m,x,y,y>=(m.g0||11)?19:0); snd("crack"); addFx("x25","ex_rock",x+.5,y+1,1,.35); G.dug=(G.dug|0)+1;
    if(c===33){ var o=oreOf(x,y); if(o==="dia"||o==="ruby"||o==="emer"){ m.it.push({k:"gem",x:x+.5,y:y+.4,vy:-5,b:0,drop:1}); ftxt(o==="dia"?"Heera mila! 💎":(o==="ruby"?"Laal mila! ♦":"Panna mila! 💚"),x+.5,y-.4,"#9ff",1); }
      else { dropCoins(x+.5,y+.4,o==="gold"?3:1); ftxt(o==="gold"?"Sona! 🪙":"Sikka!",x+.5,y-.4,"#ffe066"); } }
    return true; }
  /* ⛏ Khodo button */
  var DIGO={k:"dig"}, DIGA={o:DIGO,l:"⛏ Khodo"};
  function digTarget(){ if(!G||!P||G.m.type==="room"||P.dead||P.win||P.clm) return null; var m=G.m, fx=Math.floor(P.x+P.face*.72);
    if(DIG[tget(m,fx,Math.floor(P.y-.3))]) return [fx,Math.floor(P.y-.3)]; if(DIG[tget(m,fx,Math.floor(P.y-1.25))]) return [fx,Math.floor(P.y-1.25)];
    if(P.on&&DIG[P.gt]) return [P.gx,Math.round(P.y)]; return null; }
  var _sa=setAct; setAct=function(n){ if(!n&&digTarget()) n=DIGA; _sa(n); };
  var _da=doAct; doAct=function(){ if(ACT&&ACT.o===DIGO){ var t=digTarget(); if(t&&!(P.digCd>0)){ digAt(G.m,t[0],t[1],1); P.digT=.3; P.digCd=.26; if(t[1]>=Math.round(P.y)) P.on=0; } return; } _da(); };

  /* ---- har frame: hathiyar uthana, ladai ka maidaan, jaala, lava, neeche khodna ---- */
  var _un=window.updNew; window.updNew=function(wd,dt,m){ if(_un) _un(wd,dt,m); if(!G||!P) return;
    if(P.digT>0) P.digT-=wd; if(P.digCd>0) P.digCd-=wd;
    if(ACT===DIGA&&!digTarget()) _sa(null);
    if(m.type==="room") return; var alive=!P.dead&&!P.win;
    if(K.D&&alive&&P.on&&DIG[P.gt]&&!(P.digCd>0)){ digAt(m,P.gx,Math.round(P.y),1); P.digT=.3; P.digCd=.3; }
    if(alive&&tget(m,P.x,P.y-.15)===35){ if(hurtHero(1,"boom",null,P.inv<=0)) ftxt("Garam! 🔥🔥",P.x,P.y-2.2,"#ff9b3d",1); P.vy=-13; addFx("x25","flame",P.x,P.y,1.2,.4); }
    P.web=0;
    for(var i=0;i<m.ob.length;i++){ var o=m.ob[i];
      if(o.k==="wp25"&&!o.taken){ if(o.drop){ o.vy=(o.vy||-4)+30*wd; o.y+=o.vy*wd; var c=tget(m,o.x,o.y); if(SOLID[c]&&o.vy>0){ o.y=Math.floor(o.y); o.drop=0; } }
        if(alive&&Math.abs(P.x-o.x)<.8&&Math.abs(P.y-.6-o.y+.4)<1.3){ o.taken=1; var W1=WP[o.w]; P.wp={w:o.w,n:W1.n}; snd("power"); ftxt(W1.nm+" mila! "+W1.n+" vaar 💪",P.x,P.y-2.3,"#ffd23f",1); } }
      else if(o.k==="web25"&&alive&&P.x>o.x0&&P.x<o.x1&&Math.abs(P.y-o.y)<1.2){ P.web=1; P.vx*=.55; if(P.vy<-6) P.vy=-6; if(!o.said){ o.said=1; ftxt("Jaale me phans gaye! 🕸",P.x,P.y-2.2,"#ddd"); } }
      else if(o.k==="ladai") arena(o,wd,m,alive); } };
  function arena(o,wd,m,alive){ o.t+=wd;
    if(o.st===0){ if(alive&&P.x>o.x0+2.2&&Math.abs(P.y-o.y)<3){ o.st=1; o.t=0; (m.gate[o.gin]||[]).forEach(function(q){ tset(m,q[0],q[1],12); }); snd("lock"); shake(.3); say("LADAI! Darwaze band 😤 Sabko haraao!","warn",2200); spawn(o,m); } return; }
    if(o.st===1){ var left=m.en.filter(function(e){ return e.ar===o&&!e.dead&&e.st!=="ko"; }).length;
      if(left===0&&o.t>.6){ if(o.wi<o.wv.length){ o.t=0; spawn(o,m); } else { o.st=2; openGate(m,o.gin); openGate(m,o.gout); snd("win"); shake(.2); ftxt("Ladai jeet gaye! 🏆",(o.x0+o.x1)/2,o.y-3,"#7CFC9A",1); dropCoins((o.x0+o.x1)/2,o.y-2,2+Math.min(6,G.L.lv)); } } } }
  function spawn(o,m){ var w=o.wv[o.wi++]||[]; w.forEach(function(s,i){ var lft=(i%2===1)&&P.x>o.x0+5, x=lft?o.x0+1.6+i*.3:o.x1-1.6-i*.6, e=mkEn("fighter",s,x,o.y-7,G.L.lv); e.st="drop"; e.ar=o; e.face=x>P.x?-1:1; m.en.push(e); });
    if(o.wi>1) ftxt("Aur aaye! 😱",(o.x0+o.x1)/2,o.y-4,"#ffd23f",1); }

  /* ---- hero ki tasveer: khudai, combo, hathiyar ---- */
  var _dh=drawHero; drawHero=function(){ if(!G||!P||P.gf||P.dead||P.win||P.clm||G.pw.giant>0||G.pw.tiny>0) return _dh(); var a=P.atk, n=null;
    if(P.digT>0) n=P.digT>.15?"pick1":"pick2";
    else if(a){ if(a.wp==="bat") n=a.t<.07?"bat1":"bat2"; else if(a.fk) n="fkick"; else if(a.cmb===2) n="upper"; }
    else if(P.web) n="crawl";
    else if(P.wp&&P.wp.w==="bat"&&P.on&&Math.abs(P.vx)<.5&&!(P.kbT>0)) n="batI";
    if(!n){ _dh(); if(P.wp&&!(a&&a.wp==="bat")) wpIcon(a); return; }
    var px=SX(P.x), py=SY(P.y)+T*.04, h=T*1.86, al=(P.inv>0&&Math.floor(P.inv*12)%2)?.45:1; if(G.pw.ghost>0) al*=.55; if(n==="fkick") h=T*1.55; if(n==="crawl") h=T*1.05;
    ds("h25",n,px,py,h,P.face<0,al); if(G.pw.shield>0) ds("fx4","shield",px,py+T*.2,h*1.15,false,.55+.15*Math.sin(G.t*6));
    if(a&&a.wp&&a.wp!=="bat") wpIcon(a); };
  function wpIcon(a){ var px=SX(P.x), py=SY(P.y-1); var sw=a&&a.wp&&a.wp!=="bat", ang=sw?(P.face>0?-1.1+a.t*9:1.1-a.t*9):(P.face>0?.9:-.9);
    ds("x25","w_"+P.wp.w,px+P.face*T*(sw?.55:-.15),py+T*.55,T*.95,P.face<0,1,ang); }

  /* ---- dushman ki tasveer ---- */
  var _de=drawEn; drawEn=function(m){ var all=m.en, f=[]; m.en=all.filter(function(e){ if(e.k==="fighter"){ f.push(e); return false; } return true; }); try{ _de(m); } finally{ m.en=all; }
    f.forEach(function(e){ var px=SX(e.x), py=SY(e.y); if(px<-4*T||px>W+4*T) return; var al=(e.fl>0&&Math.floor(e.fl*30)%2)?.45:1, s=e.st, st="i";
      if(s==="ko"){ st="ko"; if(e.t>1.1) al*=Math.max(0,1-(e.t-1.1)/.5); } else if(s==="hurt") st="h"; else if(s==="block") st="b"; else if(s==="atk") st=e.t<.06?"i":e.ak; else if(s==="wind"){ st="i"; px+=Math.sin(e.t*70)*T*.05; }
      else if(Math.abs(e.vx)>.3) st=(Math.floor(e.t*7)%2)?"w":"i";
      var hh=st==="ko"?T*.85:e.h*T*1.04; cx.fillStyle="rgba(0,0,0,.25)"; cx.beginPath(); cx.ellipse(px,py,T*.5,T*.12,0,0,6.283); cx.fill();
      ds("f25",e.s+"_"+st,px,py+T*.04,hh,e.face<0,al);
      if(s!=="ko"&&e.hp<e.mx){ var bw=T*.9, bx=px-bw/2, by=py-e.h*T-T*.35; cx.fillStyle="rgba(0,0,0,.55)"; cx.fillRect(bx,by,bw,T*.1); cx.fillStyle=e.s==="bru"?"#ff8a3d":"#ff4d6d"; cx.fillRect(bx,by,bw*Math.max(0,e.hp/e.mx),T*.1); } }); };

  /* ---- naye tiles ---- */
  var _dt=drawTiles; drawTiles=function(m){ _dt(m); if(!G||m.type==="room") return; var x0=Math.floor(G.cam.x)-1, x1=Math.ceil(G.cam.x+W/T)+1, y0=Math.floor(G.cam.y)-1, y1=Math.ceil(G.cam.y+H/T)+1, T1=T+1;
    for(var y=y0;y<=y1;y++) for(var x=x0;x<=x1;x++){ var c=tget(m,x,y); if(c<31||c>35) continue; var px=SX(x), py=SY(y), n;
      if(c===31){ var up=tget(m,x,y-1); n=(!SOLID[up]&&up!==19&&up!==10)?"grass":"dirt"; } else if(c===32) n="stone"; else if(c===33) n=oreOf(x,y); else if(c===34) n="dstone"; else n="lava";
      if(c===35){ dpart("t25","lava",0,0,1,1,px,py+Math.sin(G.t*3+x)*T*.04,T1,T1); continue; }
      dpart("t25",n,0,0,1,1,px,py,T1,T1);
      if(c===33&&(Math.floor(G.t*2+x*7+y*3)%5===0)){ cx.globalAlpha=.7; ds("x25","sp_y",px+T*.7,py+T*.45,T*.35); cx.globalAlpha=1; }
      var dg=m.dg&&m.dg[x+","+y]; if(dg) ds("x25","crack",px+T/2,py+T*.95,T*.9,false,.9); } };

  /* ---- jagah ki badi tasveer (gufa me lava, maidaan me factory/imarat, dhundh me jungle) ---- */
  function coverIm(im,al){ if(!im||!im._ok) return; var r=Math.max(W/im.width,H/im.height), w=im.width*r, h=im.height*r; cx.globalAlpha=al; cx.drawImage(im,(W-w)/2,(H-h)/2,w,h); cx.globalAlpha=1; }
  var _db=drawBg; drawBg=function(m){ _db(m); if(!G||!P||m.type==="room"||!m.z25) return;
    for(var i=0;i<m.z25.length;i++){ var z=m.z25[i], d=Math.max(z.x0-P.x,P.x-z.x1); if(d>6) continue; var al=Math.min(1,Math.max(0,(6-d)/5));
      if(z.bg==="bg25_lava"&&P.y<z.y+.5) al*=.35; coverIm(pic(z.bg),al*.95); if(z.dark){ cx.fillStyle="rgba(5,8,18,"+(.35*al)+")"; cx.fillRect(0,0,W,H); } } };
  /* dhundh: hero ke aas-paas hi dikhe + aankhen */
  var _dd=drawFx; drawFx=function(){ _dd(); if(!G||!P||G.m.type==="room") return; var m=G.m;
    m.ob.forEach(function(o){ if(o.k!=="dhundh") return; var d=Math.max(o.x0-P.x,P.x-o.x1); if(d>4) return; var al=Math.min(1,(4-d)/3)*.8, hx=SX(P.x), hy=SY(P.y-.8), r=T*3.9;
      var gr=cx.createRadialGradient(hx,hy,r*.35,hx,hy,r); gr.addColorStop(0,"rgba(6,10,20,0)"); gr.addColorStop(1,"rgba(6,10,20,"+al+")"); cx.fillStyle=gr; cx.fillRect(0,0,W,H);
      for(var k=0;k<4;k++){ var ex=o.x0+3+k*6.3, ey=o.y-3.2-(k%2)*1.4; if(Math.floor(G.t*1.3+k*1.7)%4===0) continue; var qx=SX(ex), qy=SY(ey); if(Math.abs(qx-hx)<r*.6) continue;
        cx.globalAlpha=al; cx.fillStyle="#ffd84a"; cx.beginPath(); cx.arc(qx-T*.12,qy,T*.06,0,6.283); cx.arc(qx+T*.12,qy,T*.06,0,6.283); cx.fill(); cx.globalAlpha=1; } }); };
  /* hathiyar, jaala, board */
  var _do=drawObs; drawObs=function(m){ _do(m); if(!G||m.type==="room") return;
    m.ob.forEach(function(o){ if(o.k==="wp25"&&!o.taken){ if(!visX(o.x)) return; var bob=Math.sin(G.t*3+o.x)*T*.08; cx.globalAlpha=.35+.2*Math.sin(G.t*5); ds("x25","ring",SX(o.x),SY(o.y)-T*.05,T*1.1); cx.globalAlpha=1;
        ds("x25","w_"+o.w,SX(o.x),SY(o.y)-T*.25+bob,T*1.1,false,1,-.6); }
      else if(o.k==="web25"){ for(var x=o.x0;x<o.x1;x+=.9){ if(!visX(x)) continue; ds("t25","web",SX(x+.45),SY(o.y)+T*.05,T*.95,false,.85); } }
      else if(o.k==="sign25"){ if(!visX(o.x)) return; ds("t25","door",SX(o.x),SY(o.y),T*1.2); ds("x25","w_ham",SX(o.x)+T*.5,SY(o.y)-T*1.05,T*.7,false,1,.5); } }); };
  /* ---- v25b: Asad ki dushman sheet (50 naye chehre: police, gunde, ninja, bhoot, janwar, chalti cheezein) ---- */
  var SKW={gaon:["lumber","brute","dog","dog2","zombie","goblin","barrel","totem","crate"],shehar:["police","police2","police3","swat","swat2","beret","gunman","agent","brute","lumber"],
    jungle:["goblin","troll","wolf","plant","demon","totem","golem","dog2"],haveli:["mage","wraith","skel","vamp","witch","ghostgirl","ghost","zombie"],
    baraf:["icegolem","wolf","golem","mace","troll","crate"],registan:["mummy","cactus","flame","lavagolem","scorp","barrel","skel","golem"]};
  var NIN=["nin1","nin2","nin3","nin4","nin5","nin6","nin7"], CRT={rat:["rat","spider","scorp","snake","rat"],frog:["frog","snake","frog"],eye:["bat","crow","fish"]};
  var SKH={dog:1.3,dog2:1.3,mace:1.15,barrel:1.25,crate:1.3,flame:1.4,ghost:1.75,wraith:1.8,plant:1.45,cactus:1.6,totem:1.6};
  function hsh(a,b){ return (((a*73856093)^(b*19349663))>>>0); }
  var _mk2=mkEn; mkEn=function(kind,sub,x,y,lv){ var e=_mk2(kind,sub,x,y,lv);
    try{ var h=hsh(Math.round(x*7)+11,((lv|0)+3)*977); h=Math.imul(h^(h>>>13),2654435761)>>>0; h=(h^(h>>>16))>>>0; var wd=WORLDS[worldOf(lv|0)]; var pool=(wd&&SKW[wd.id])||SKW.gaon;
      if(kind==="goon"&&h%100<70){ e.sk=(lv>=4&&h%7===0)?NIN[(h>>>5)%NIN.length]:pool[(h>>3)%pool.length]; e.skh=SKH[e.sk]||1; }
      else if(kind==="troll"&&CRT[sub]&&!e.hide&&h%100<55){ var c=CRT[sub]; e.sk=c[(h>>3)%c.length]; e.skh=1; } }catch(err){}
    return e; };
  var _de2=drawEn; drawEn=function(m){ var ok=IM.en46&&IM.en46._ok, all=m.en, s=[]; if(ok) m.en=all.filter(function(e){ if(e.sk&&e.st!=="hide"){ s.push(e); return false; } return true; });
    try{ _de2(m); } finally{ m.en=all; }
    s.forEach(function(e){ var px=SX(e.x), py=SY(e.y); if(px<-4*T||px>W+4*T) return; var fl=e.face<0, al=(e.fl>0&&Math.floor(e.fl*30)%2)?.45:1, st=e.st,
        hh=e.h*T*(e.k==="goon"?1.12:1.25)*(e.skh||1)/((e.skh||1)>1.2?1.15:1), rot=0, bob=0, sx=1;
      if(st==="ko"){ rot=Math.min(1.5,e.t*4)*(fl?-1:1); if(e.t>.7) al*=Math.max(0,1-(e.t-.7)/.4); }
      else if(st==="hurt"||st==="dizzy"){ rot=Math.sin(e.t*40)*.18; }
      else if(st==="atk"||st==="charge"||st==="throw"){ rot=(fl?-1:1)*.16; sx=1.08; }
      else if(e.fly){ rot=Math.sin(e.t*6)*.15; bob=Math.sin(e.t*9)*T*.08; }
      else if(Math.abs(e.vx)>.3){ bob=-Math.abs(Math.sin(e.t*11))*T*.09; rot=Math.sin(e.t*11)*.07; }
      else bob=Math.sin(G.t*3+e.x)*T*.02;
      if(!e.fly){ cx.fillStyle="rgba(0,0,0,.22)"; cx.beginPath(); cx.ellipse(px,py,T*.42,T*.1,0,0,6.283); cx.fill(); }
      ds("en46",e.sk,px,py+T*.04+bob,hh,fl,al,rot,sx);
      if(st==="dizzy") ds("fx4","sparkle",px,py-hh,T*.6); }); };
  /* cheat se test ke liye */
  window.__tn25={dig:function(x,y,p){ return digAt(G.m,x,y,p||1); },WP:WP,FQ:FQ};
})();
