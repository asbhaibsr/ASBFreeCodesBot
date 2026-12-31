/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🏃 Bhool Bhulaiya — ASB Rewards ka apna offline maze game (v8).
   ASB stickman se ungli se raasta khincho — wo us raaste par daudega. Khazane tak pahuncho!
   Aage ke level: bade maze, 👻 ghoomte bhoot (chhu gaye to ❤️ gaya), 🔑 chaabi + 🚪 darwaza, 🌑 andhera, ⏱ timer.
   Level kabhi khatam nahi. Saara data sirf phone me: localStorage "asb_bb" = {lv, wins, words:[{m,w,at}]} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.bhool) return;
var el=A.el, t=A.t, B=A.B, KEY="asb_bb";
if(A.en) A.en({"Ungli ghaseeto — ladka usi taraf chalega. Tez swipe = seedha agle mod tak daudega. Khazane 🧰 tak pahuncho! 👻 Bhoot ko chhua to ek ❤️ gaya. 🔑 Chaabi lekar hi 🚪 darwaza khulega.":"Drag your finger — the boy walks that way. Quick swipe = he runs to the next turn. Reach the chest 🧰! 👻 Touch a ghost and lose a ❤️. 🔑 Only the key opens the 🚪 door.","Ungli ghaseeto ya swipe karo — wo usi taraf daudega":"Drag or swipe — he runs that way"});
var D=[[-1,0,1,4],[0,1,2,8],[1,0,4,1],[0,-1,8,2]];   /* dr, dc, ye taraf khula, ulti taraf */
/* v32: har bhoot alag — chashme wala, baraf, kaddu, neend wala, slime, safed */
var GH32=["cool","pump","slime","ice","sleep","white"].map(function(n){ var im=new Image(); im.src="/brand/s32gh"+n+".webp?v=1"; return im; });
function gh32(c,ix,x,y,sz,fl){ var im=GH32[ix%GH32.length]; if(!im||!im.complete||!im.naturalWidth) return false; var w=sz, h=sz*im.naturalHeight/im.naturalWidth, bob=Math.sin(performance.now()/260+ix)*sz*.05;
  c.save(); c.translate(x,y+bob); if(fl) c.scale(-1,1); c.globalAlpha=.96; c.drawImage(im,-w/2,-h/2,w,h); c.restore(); return true; }
var IMG={}; ["bb_man","bb_man_win","bb_man_fear","bb_ghost","bb_chest","bb_key","bb_door"].forEach(function(n){ var im=new Image(); im.src="/brand/"+n+".webp?v=1"; IMG[n]=im; });
function ok(im){ return im&&im.complete&&im.naturalWidth>0; }
/* v33.1: maze me power-up (level 3 se): ❄ bhoot jam, 🛡 dhaal, 👟 tez joote, 🔦 mashaal (+waqt), 🧴 spray (bhoot wapas), 🧲 chumbak (chaabi khud aaye)
   aur har kuch level par alag darwaza/chaabi (lakdi, sone, baraf darwaza · crystal/scarab chaabi) */
var PU=["freeze","shield","shoes","torch","spray","magnet"], PUI={}, DK={};
function puImg(n){ if(!PUI[n]){ PUI[n]=new Image(); PUI[n].src="/brand/s32pu"+n+".webp?v=1"; } return PUI[n]; }
function dkImg(n){ if(!DK[n]){ DK[n]=new Image(); DK[n].src="/brand/s32bt_"+n+".webp?v=1"; } return DK[n]; }
function dkDraw(c,n,x,y,s){ var im=dkImg(n); if(!ok(im)) return false; var w=s, h=s*im.naturalHeight/im.naturalWidth; c.drawImage(im,x-w/2,y-h/2,w,h); return true; }
function puSetup(){ var M=G.M, L=G.L; G.pu={}; if(L<3) return; var b=bfs(M,M.start||0), cand=[];
  for(var i=0;i<b.dist.length;i++) if(b.dist[i]>3&&i!==M.goal&&i!==M.key&&i!==M.door&&i!==M.start) cand.push(i);
  var n=Math.min(3,1+Math.floor(L/8)); for(var k=0;k<n&&cand.length;k++){ var j=(Math.random()*cand.length)|0; G.pu[cand[j]]=PU[(L+k*2)%PU.length]; cand.splice(j,1); } }
function puGet(v){ var p=G.pu&&G.pu[v]; if(!p) return; delete G.pu[v]; A.sfx("power");
  if(p==="freeze"){ G.frzT=5; A.toast("❄ "+t("Bhoot jam gaye!")); }
  else if(p==="shield"){ G.shield=1; A.toast("🛡 "+t("Dhaal — ek baar bhoot se bachoge")); }
  else if(p==="shoes"){ G.fastT=8; A.toast("👟 "+t("Tez joote!")); }
  else if(p==="torch"){ if(G.M.timed){ G.used=Math.max(0,G.used-15); A.toast("🔦 +15s"); } else { G.slowT=Math.max(G.slowT,8); A.toast("🔦 "+t("Bhoot dheere")); } }
  else if(p==="spray"){ G.ghosts.forEach(function(g){ g.s=g.s0; g.dir=g.d0; }); A.toast("🧴 "+t("Bhoot wapas bhaage!")); }
  else if(p==="magnet"){ if(G.M.key>=0&&!G.key){ G.key=true; A.sfx("key"); if(G.kt) G.kt.textContent="🔑 ✓"; A.toast("🧲 "+t("Chaabi khud aa gayi!")); } else { G.slowT=Math.max(G.slowT,6); A.toast("🧲 "+t("Bhoot dheere")); } } }
function puDraw(c,cs,now){ if(!G.pu) return; for(var k in G.pu){ var v=+k, x=cx(v%G.M.C), y=cx((v/G.M.C)|0)+Math.sin(now/260+v)*cs*0.06, im=puImg(G.pu[k]);
    c.save(); c.globalAlpha=.45; c.fillStyle="#7ff"; c.beginPath(); c.arc(x,y,cs*0.42,0,7); c.fill(); c.restore(); if(ok(im)) c.drawImage(im,x-cs*0.4,y-cs*0.4,cs*0.8,cs*0.8); } }
function load(){ return A.store(KEY); }
function save(s){ A.save(KEY,s); }
var G=null;

/* ---------- maze banao (har level ka apna, hamesha same) ---------- */
function bfs(M,src,block){
  var n=M.C*M.R, dist=new Int32Array(n).fill(-1), prev=new Int32Array(n).fill(-1), q=[src]; dist[src]=0;
  for(var h=0;h<q.length;h++){ var u=q[h], r=(u/M.C)|0, c=u%M.C;
    for(var k=0;k<4;k++){ if(!(M.open[u]&D[k][2])) continue; var v=(r+D[k][0])*M.C+c+D[k][1]; if(dist[v]>=0||(block&&block[v])) continue; dist[v]=dist[u]+1; prev[v]=u; q.push(v); } }
  return {dist:dist,prev:prev};
}
function pathTo(b,dst){ if(b.dist[dst]<0) return null; var p=[dst]; while(b.prev[p[0]]>=0) p.unshift(b.prev[p[0]]); return p; }
function gen(L){
  var R_=A.rng(A.hash("bbm"+L)), C=Math.min(21,10+Math.floor(L/2)), R=Math.round(C*1.35), n=C*R;
  var open=new Uint8Array(n), vis=new Uint8Array(n), st=[0], pr=Math.min(0.75,0.25+L/50); vis[0]=1;
  while(st.length){ var ix=R_()<pr?((R_()*st.length)|0):st.length-1, cur=st[ix], r=(cur/C)|0, c=cur%C, op=[];
    for(var k=0;k<4;k++){ var nr=r+D[k][0], nc=c+D[k][1]; if(nr>=0&&nc>=0&&nr<R&&nc<C&&!vis[nr*C+nc]) op.push(k); }
    if(!op.length){ st.splice(ix,1); continue; }
    var d=op[(R_()*op.length)|0], nx=(r+D[d][0])*C+c+D[d][1]; open[cur]|=D[d][2]; open[nx]|=D[d][3]; vis[nx]=1; st.push(nx); }
  var M={L:L,C:C,R:R,open:open,start:0};
  var ghosts=L<2?0:Math.min(12,1+Math.floor((L-2)/1.6));
  if(ghosts){ var br=Math.min(0.22,0.08+L/300);   /* kuch chakkar (loop) — bhoot se bach kar nikalne ka raasta */
    for(var i=0;i<n;i++){ var bits=open[i], cnt=(bits&1?1:0)+(bits&2?1:0)+(bits&4?1:0)+(bits&8?1:0); if(cnt!==1||R_()>br) continue;
      var rr=(i/C)|0, cc=i%C, cand=[]; for(var k2=0;k2<4;k2++){ var a=rr+D[k2][0], b2=cc+D[k2][1]; if(a>=0&&b2>=0&&a<R&&b2<C&&!(open[i]&D[k2][2])) cand.push(k2); }
      if(cand.length){ var dd=cand[(R_()*cand.length)|0]; open[i]|=D[dd][2]; open[(rr+D[dd][0])*C+cc+D[dd][1]]|=D[dd][3]; } } }
  var b0=bfs(M,0), far=0; for(i=0;i<n;i++) if(b0.dist[i]>b0.dist[far]) far=i; M.goal=far;
  var sol=pathTo(b0,far); M.door=-1; M.key=-1;
  if(L>=4&&(L%2===0||L>=10)){
    for(var k3=Math.floor(sol.length*0.55);k3<sol.length-2;k3++){ var blk={}; blk[sol[k3]]=1; if(bfs(M,0,blk).dist[far]<0){ M.door=sol[k3]; break; } }
    if(M.door>=0){ var blk2={}; blk2[M.door]=1; var reach=bfs(M,0,blk2), onP={}; sol.forEach(function(x){ onP[x]=1; });
      var q=[], dp=new Int32Array(n).fill(-1); sol.forEach(function(x){ if(reach.dist[x]>=0){ dp[x]=0; q.push(x); } });
      for(var h=0;h<q.length;h++){ var u=q[h], ur=(u/C)|0, uc=u%C; for(var k4=0;k4<4;k4++){ if(!(open[u]&D[k4][2])) continue; var v=(ur+D[k4][0])*C+uc+D[k4][1]; if(v===M.door||dp[v]>=0||reach.dist[v]<0) continue; dp[v]=dp[u]+1; q.push(v); } }
      var best=-1; for(i=0;i<n;i++) if(i!==0&&dp[i]>=0&&(best<0||dp[i]>dp[best]||(dp[i]===dp[best]&&reach.dist[i]>reach.dist[best]))) best=i;
      M.key=best>0?best:-1; if(M.key<0) M.door=-1; }
  }
  var bad={}; bad[0]=1; bad[M.goal]=1; if(M.key>=0) bad[M.key]=1; if(M.door>=0) bad[M.door]=1;
  /* v20: asli raasta (shuru -> chaabi -> khazana) par koi bhoot nahi baithega — nikalne ka raasta hamesha khula */
  var dB={}; if(M.door>=0) dB[M.door]=1; var solP=M.key>=0?(pathTo(bfs(M,0,dB),M.key)||[]).concat(pathTo(bfs(M,M.key),M.goal)||[]):sol;
  solP.forEach(function(x){ bad[x]=1; var xr=(x/C)|0, xc=x%C; for(var k6=0;k6<4;k6++){ if(!(open[x]&D[k6][2])) continue; bad[(xr+D[k6][0])*C+xc+D[k6][1]]=1; } });
  M.ghosts=[]; var gBlk={};
  for(var gi=0,tries=0;gi<ghosts&&tries<600;tries++){
    var s0=(R_()*n)|0; if(bad[s0]||b0.dist[s0]<5) continue;
    var route=[s0], used={}, want=4+((R_()*6)|0); used[s0]=1;
    while(route.length<want){ var cu=route[route.length-1], cr=(cu/C)|0, ccl=cu%C, nb=[];
      for(var k5=0;k5<4;k5++){ if(!(open[cu]&D[k5][2])) continue; var w=(cr+D[k5][0])*C+ccl+D[k5][1]; if(!used[w]&&!bad[w]&&b0.dist[w]>=3) nb.push(w); }
      if(!nb.length) break; var nn=nb[(R_()*nb.length)|0]; used[nn]=1; route.push(nn); }
    if(route.length<3) continue;
    /* v19: bhoot kabhi akele raaste par nahi — uske poore chakkar ko band maan kar bhi khazana / chaabi tak doosra raasta hona chahiye */
    var blkG={}; Object.keys(gBlk).forEach(function(x){ blkG[x]=1; }); route.forEach(function(x){ blkG[x]=1; });
    if(M.door>=0) blkG[M.door]=1; var bg=bfs(M,0,blkG); if(M.door>=0) delete blkG[M.door]; if(M.key<0&&bg.dist[M.goal]<0) continue; if(M.key>=0&&bg.dist[M.key]<0) continue;
    if(M.key>=0){ var bk=bfs(M,M.key,blkG); if(bk.dist[M.goal]<0) continue; }
    route.forEach(function(x){ gBlk[x]=1; });
    M.ghosts.push({route:route,s:R_()*(route.length-1),dir:R_()<0.5?1:-1}); gi++;
  }
  M.fog=L>=12&&(L%3===0||(L>=30&&L%2===0));
  var tR=A.rng(A.hash("bbt"+L)); M.timed=L>=5&&tR()<0.3; M.tight=tR()<0.4;
  var bgA=bfs(M,0,gBlk), need=Math.max(sol.length,bgA.dist[M.goal]+1)+(M.key>=0?(Math.max(reach2(M),bgA.dist[M.key])*2):0);
  M.tlim=Math.round(need*(M.tight?0.45:0.66)+(M.tight?7:11)+M.ghosts.length*3);
  M.gspeed=2.6+Math.min(2.6,L/18);
  return M;
}
function reach2(M){ if(M.key<0) return 0; var b=bfs(M,0); return Math.max(0,b.dist[M.key]); }

/* ---------- screens ---------- */
function body(){ return document.querySelector(".bbw .rmbody"); }
function menu(){
  if(G) stop(); DYC=null; var b=body(); if(!b){ A.screen("bbw"); b=body(); } b.textContent=""; if(A.art){ A.art.bg(b,"bgx_bhool4"); A.art.warm("bh4"); }
  var wb=el("button","rmwbtn","🏅 "+t("Words")); wb.type="button"; wb.addEventListener("click",function(){ A.haptic(); A.wordsSheet(); });
  b.appendChild(A.head(t("Bhool Bhulaiya"),function(){ A.hub(); },wb,["bb_icon","🏃"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load();
  sc.appendChild(A.img("/brand/bb_logo.webp?v=1","gmlogo",""));
  var nt=el("div","rmnote"+(A.online()?" on":"")); nt.appendChild(A.img("/brand/gm_offline.webp?v=1","","📴")); var nw=el("div");
  nw.appendChild(el("b",null,t("Offline bhi chalne wala game"))); nw.appendChild(el("small",null,A.online()?t("📶 Bina net ke bhi chalta hai."):t("📴 Abhi offline ho — maze se khelo 🙂")));
  nt.appendChild(nw); sc.appendChild(nt);
  sc.appendChild(el("p","rmhow",t("Ungli ghaseeto — ladka usi taraf chalega. Tez swipe = seedha agle mod tak daudega. Khazane 🧰 tak pahuncho! 👻 Bhoot ko chhua to ek ❤️ gaya. 🔑 Chaabi lekar hi 🚪 darwaza khulega.")));
  var hw=el("div","bbhow");
  [["bb_man","🏃",t("Aap")],["bb_ghost","👻",t("Bhoot — bacho!")],["bb_key","🔑",t("Chaabi")],["bb_door","🚪",t("Darwaza")],["bb_chest","🧰",t("Khazana")]].forEach(function(x){ var d=el("div"); d.appendChild(A.img("/brand/"+x[0]+".webp?v=1","",x[1])); d.appendChild(el("small",null,x[2])); hw.appendChild(d); });
  sc.appendChild(hw);
  sc.appendChild(B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold djplay gmbig",function(){ play(null); }));
  if(A.dyBtn) A.dyBtn(KEY,sc,"Sabke liye ek hi bhool-bhulaiya — roz khelo, streak badhao",function(dy){ play(dy); });
  if(A.open){ var mz=el("button","bbmz"); mz.type="button"; mz.appendChild(A.img("/brand/mz_tile.webp?v=1","","🌀")); var mt=el("div");
    mt.appendChild(el("b",null,"🌀 "+t("Naye Maze")+" "+"✨")); mt.appendChild(el("small",null,t("Classic ⬛ · Gol ⭕ · Tikona 🔺 · Chhatta ⬢ — ungli se raasta kheencho")));
    mz.appendChild(mt); mz.appendChild(el("span","oghplay","▶")); mz.addEventListener("click",function(){ A.haptic(); A.open("maze"); }); sc.appendChild(mz); }
  sc.appendChild(el("p","rmfoot","🏆 "+st.wins+" "+t("level jeete")+" · "+t("Level paar karke hi agla khulta hai.")));
  sc.appendChild(el("p","rmfoot",t("📱 Ye game aapke phone ki storage se chalta hai — app uninstall karne ya data clear karne par level aur words mit jayenge.")));
  sc.appendChild(el("p","rmfoot",t("Is game ke seedhe points nahi milte. 10, 25, 50, 100 level jeetne par aapka apna word-code milta hai — kabhi Tasks me kaam aata hai.")));
}
var DYC=null;   /* v24: aaj ka challenge chal raha ho to (dobara khelne par bhi wahi) */
function play(dy){ if(dy!==undefined) DYC=(dy&&typeof dy==="object")?dy:null;
  var b=body(); if(!b){ A.screen("bbw"); b=body(); }
  var prev=G; if(G) stop(); b.textContent=""; if(A.art){ A.art.bg(b,"bgx_bhool4"); A.art.warm("bh4"); }
  if(prev&&prev.failed) A.vo.say("phirse",{force:true}); else if(!prev||prev.won) A.vo.say("shuru");
  var st=load(), L=DYC?30+DYC.L:st.lv, M=gen(L+2); if(A.art&&M.fog) A.art.bg(b,"bgx_bhool4n");
  G={L:L,M:M,pos:0,px:0,py:0,face:1,path:[],walk:null,key:false,doorOpen:false,hearts:3,done:false,pause:false,care:false,used:0,hints:0,
    hint:null,slowT:0,fear:0,flash:0,ghosts:M.ghosts.map(function(g){ return {route:g.route,s:g.s,dir:g.dir,s0:g.s,d0:g.dir}; }),live:true,raf:0,last:0,drawing:false,said10:false};
  puSetup();
  A.G={stop:stop,draw:draw,get care(){ return G&&G.care; },set care(v){ if(G) G.care=v; },get pause(){ return G&&G.pause; },set pause(v){ if(G) G.pause=v; }};
  var info=el("span","rminfo",t("Level")+" "+L);
  b.appendChild(A.head(t("Bhool Bhulaiya"),function(){ menu(); },info,["bb_icon","🏃"]));
  var top=el("div","tntop bbtop"); G.hw=el("span","gmhearts"); top.appendChild(G.hw);
  var tags=el("span","bbtags"); if(M.key>=0) tags.appendChild(G.kt=el("span","bbtag","🔑 "+t("chaabi lao"))); if(M.ghosts.length) tags.appendChild(el("span","bbtag","👻 "+M.ghosts.length)); if(M.fog) tags.appendChild(el("span","bbtag","🌑 "+t("andhera"))); top.appendChild(tags);
  if(M.timed){ var tb=el("span","tntime"); tb.appendChild(A.img("/brand/rm_timer.webp?v=1","","⏱")); G.tl=el("b",null,""); tb.appendChild(G.tl); if(M.tight) tb.appendChild(el("small",null,t("tez!"))); top.appendChild(tb); }
  b.appendChild(top); A.hearts(G);
  var wrap=el("div","rmcw bbcw"), cv=document.createElement("canvas"); cv.className="bbcv"; wrap.appendChild(cv); b.appendChild(wrap);
  if(A.hand) A.hand(wrap,t("Ungli ghaseeto ya swipe karo — wo usi taraf daudega"),"bb",true);
  var bt=el("div","rmbtns b3");
  var hb=B("",'gold',function(){ hint(); }); hb.textContent=""; hb.appendChild(A.img("/brand/rm_hint.webp?v=1","","💡")); hb.appendChild(el("span",null,t("Raasta"))); bt.appendChild(hb); if(A.inv) A.inv.tag(hb,"hint",L,G);
  if(M.ghosts.length){ var sb=B("🐢 "+t("Bhoot dheere"),"vio",function(){ if(G.done) return; (A.help||function(g,k,c,f){ f(); })(G,"slow",1,function(){ G.slowT=20; A.toast("🐢 "+t("20 second tak bhoot dheere!")); }); }); bt.appendChild(sb); if(A.inv) A.inv.tag(sb,"power",L,G); }
  else bt.appendChild(B("🏠 "+t("Menu"),"",function(){ menu(); }));
  bt.appendChild(B("↺",'',function(){ play(); }));
  bt.classList.add("bbbtns"); b.appendChild(bt);
  if(M.fog) A.toast("🌑 "+t("Andhera level — dhyan se, sirf paas ka dikhega!"));
  G.cv=cv; G.cx=cv.getContext("2d"); size(); place(0); bind(cv); G.last=performance.now(); loop();
}
function place(cell){ G.pos=cell; G.px=cell%G.M.C; G.py=(cell/G.M.C)|0; }

/* ---------- size / draw ---------- */
function size(){
  if(!G||!G.cv) return; var M=G.M, wrap=G.cv.parentNode, W=Math.min(wrap.clientWidth||340,620), H=wrap.clientHeight||W*1.35;
  var cs=Math.max(12,Math.floor(Math.min((W-4)/M.C,(H-4)/M.R))); G.cs=cs; G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  G.w=cs*M.C+4; G.h=cs*M.R+4; G.cv.style.width=G.w+"px"; G.cv.style.height=G.h+"px"; G.cv.width=Math.round(G.w*G.dpr); G.cv.height=Math.round(G.h*G.dpr); G.bg=null;
}
function cx(c){ return 2+(c+0.5)*G.cs; }
/* v46: screen par kahan (effects ke liye) */
function scr(v){ var r=G.cv.getBoundingClientRect(), C=G.M.C; return {x:r.left+cx(v%C),y:r.top+cx((v/C)|0)}; }
function fxAt(v,o){ try{ if(!A.fx||!G||!G.cv) return; var p=scr(v); A.fx.burst(p.x,p.y,o.b||{n:18,shape:"star",size:9,colors:["#ffd54d","#fff3a0","#ffffff"]}); if(o.txt) A.fx.text(p.x,p.y-G.cs*0.8,o.txt,{size:20,color:o.c||"#ffd54d"}); if(o.ring) A.fx.ring(p.x,p.y,{r:G.cs*1.6,color:o.ring}); }catch(e){} }
function prerender(){
  if(A.art&&A.art.ready("bh4")) return prerender4();
  var M=G.M, cs=G.cs, LT=A.theme()==="light", cv=document.createElement("canvas"); cv.width=G.cv.width; cv.height=G.cv.height;
  var c=cv.getContext("2d"); c.scale(G.dpr,G.dpr);
  var fl=c.createLinearGradient(0,0,0,G.h); fl.addColorStop(0,LT?"#e0f2fe":"#122061"); fl.addColorStop(1,LT?"#bfdbfe":"#0b1442"); c.fillStyle=fl; c.fillRect(0,0,G.w,G.h);
  for(var r=0;r<M.R;r++) for(var k=0;k<M.C;k++) if((r+k)%2){ c.fillStyle=LT?"rgba(59,130,246,.06)":"rgba(255,255,255,.025)"; c.fillRect(2+k*cs,2+r*cs,cs,cs); }
  var segs=[];
  for(r=0;r<M.R;r++) for(k=0;k<M.C;k++){ var i=r*M.C+k, x=2+k*cs, y=2+r*cs;
    if(!(M.open[i]&2)) segs.push([x+cs,y,x+cs,y+cs]); if(!(M.open[i]&4)) segs.push([x,y+cs,x+cs,y+cs]);
    if(r===0) segs.push([x,y,x+cs,y]); if(k===0) segs.push([x,y,x,y+cs]); }
  function stroke(col,w,dx,dy){ c.strokeStyle=col; c.lineWidth=w; c.lineCap="round"; c.beginPath(); segs.forEach(function(s){ c.moveTo(s[0]+dx,s[1]+dy); c.lineTo(s[2]+dx,s[3]+dy); }); c.stroke(); }
  var ww=Math.max(3,cs*0.26);
  stroke(LT?"rgba(30,58,138,.45)":"rgba(0,0,0,.55)",ww,0,cs*0.09);
  stroke(LT?"#1d4ed8":"#2f6fe0",ww,0,cs*0.035);
  stroke(LT?"#3b82f6":"#7cc4ff",ww*0.82,0,0);
  stroke(LT?"rgba(255,255,255,.85)":"rgba(225,245,255,.75)",Math.max(1,ww*0.22),-ww*0.08,-ww*0.12);
  G.bg=cv; G.bgT=A.theme();
}
/* v33.3 (Asad): "har baar hara (green) hi aata hai" — ab har level naya roop: qila (eent), baraf, registan, kaal-kothri (lakdi), gaon, crystal gufa */
var BBTH=[{w:"brick",fl:"stone",tint:"rgba(70,25,10,.10)",dark:"#3a140c",mid:"#9c4630"},
  {w:"ice",fl:"snow",tint:"rgba(120,190,255,.10)",dark:"#163f66",mid:"#69c3f2"},
  {w:"sandw",fl:"sand",tint:"rgba(120,80,20,.05)",dark:"#5a3a12",mid:"#d4a457"},
  {w:"wood",fl:"stone",tint:"rgba(12,6,34,.34)",dark:"#2b1708",mid:"#7a4a22"},
  {w:"bricke",fl:"sand",tint:"rgba(255,170,80,.08)",dark:"#3a140c",mid:"#b4523a"},
  {w:"icee",fl:"stone",tint:"rgba(70,130,255,.22)",dark:"#10335a",mid:"#4aa8e0"}];
function bbTheme(){ return BBTH[(Math.max(1,G.L|0)-1)%BBTH.length]; }
function floorName(){ return bbTheme().fl; }
function texReady(n){ var im=dkImg(n); if(im.complete&&im.naturalWidth) return im; if(!im._bb){ im._bb=1; im.addEventListener("load",function(){ if(G&&G.live) G.bg=null; }); } return null; }
function prerender4(){
  var M=G.M, cs=G.cs, cv=document.createElement("canvas"); cv.width=G.cv.width; cv.height=G.cv.height; var c=cv.getContext("2d"); c.scale(G.dpr,G.dpr);
  var art=A.art, th=bbTheme(), fn=th.fl, snow=fn==="snow"?texReady("snow"):null;
  c.fillStyle=fn==="sand"?"#c9a35c":fn==="snow"?"#e4f1fb":"#5b5f6e"; c.fillRect(0,0,G.w,G.h);
  for(var r=0;r<M.R;r++) for(var k=0;k<M.C;k++){ var fx=2+k*cs-0.5, fy=2+r*cs-0.5;
    if(fn==="snow"){ if(snow) c.drawImage(snow,fx,fy,cs+1,cs+1); } else art.draw(c,"bh4",fn,fx,fy,cs+1,cs+1);
    if((r+k)%2){ c.fillStyle="rgba(0,0,0,.06)"; c.fillRect(2+k*cs,2+r*cs,cs,cs); } }
  c.fillStyle=th.tint; c.fillRect(0,0,G.w,G.h);
  var segs=[];
  for(r=0;r<M.R;r++) for(k=0;k<M.C;k++){ var i=r*M.C+k, x=2+k*cs, y=2+r*cs;
    if(!(M.open[i]&2)) segs.push([x+cs,y,x+cs,y+cs]); if(!(M.open[i]&4)) segs.push([x,y+cs,x+cs,y+cs]);
    if(r===0) segs.push([x,y,x+cs,y]); if(k===0) segs.push([x,y,x,y+cs]); }
  var ww=Math.max(5,cs*0.42), tex=texReady(th.w), pat=null;
  if(tex){ try{ pat=c.createPattern(tex,"repeat"); var sc=Math.max(.08,ww*1.25/tex.naturalWidth); if(pat.setTransform) pat.setTransform(new DOMMatrix([sc,0,0,sc,0,0])); }catch(e){ pat=null; } }
  function stroke(col,w,dx,dy){ c.strokeStyle=col; c.lineWidth=w; c.lineCap="round"; c.beginPath(); segs.forEach(function(s){ c.moveTo(s[0]+dx,s[1]+dy); c.lineTo(s[2]+dx,s[3]+dy); }); c.stroke(); }
  stroke("rgba(0,0,0,.4)",ww*1.08,cs*0.06,cs*0.13);
  stroke(th.dark,ww*1.14,0,0);
  stroke(th.mid,ww,0,0);
  if(pat) stroke(pat,ww*0.9,0,0);
  stroke("rgba(255,255,255,.2)",Math.max(1,ww*0.18),-ww*0.12,-ww*0.16);
  G.bg=cv; G.bgT=A.theme(); G.bgArt=1;
}
function img(n,x,y,s,flip,alpha){ var im=IMG[n]; if(!ok(im)) return false; var c=G.cx; c.save(); if(alpha!=null) c.globalAlpha=alpha; c.translate(x,y); if(flip) c.scale(-1,1); c.drawImage(im,-s/2,-s/2,s,s); c.restore(); return true; }
function gpos(g){ var r=g.route, i=Math.floor(g.s), f=g.s-i, a=r[i], b=r[Math.min(r.length-1,i+1)], C=G.M.C; return [(a%C)*(1-f)+(b%C)*f, ((a/C)|0)*(1-f)+((b/C)|0)*f]; }
function draw(){
  if(!G||!G.cx) return; if(!G.bg||G.bgT!==A.theme()||(!G.bgArt&&A.art&&A.art.ready("bh4"))) prerender(); var c=G.cx, M=G.M, cs=G.cs, now=performance.now(), LT=A.theme()==="light";
  c.setTransform(1,0,0,1,0,0); c.drawImage(G.bg,0,0); c.setTransform(G.dpr,0,0,G.dpr,0,0);
  /* khazana */
  var gx=cx(M.goal%M.C), gy=cx((M.goal/M.C)|0), pul=1+0.06*Math.sin(now/260);
  c.save(); c.globalAlpha=0.5; var rg=c.createRadialGradient(gx,gy,0,gx,gy,cs*1.1); rg.addColorStop(0,"rgba(255,214,77,.9)"); rg.addColorStop(1,"rgba(255,214,77,0)"); c.fillStyle=rg; c.fillRect(gx-cs*1.2,gy-cs*1.2,cs*2.4,cs*2.4); c.restore();
  var th=Math.floor((G.L||1)/4)%4;
  if(M.fog) dkDraw(c,"candle",gx-cs*0.75,gy,cs*0.62);
  /* v104: khazane se sunehri kirne nikalti hain (ghoomti) */ (function(){ var nw=performance.now()/1000; c.save(); c.globalCompositeOperation="lighter"; c.translate(gx,gy); c.rotate(nw*.6);
    for(var ry=0;ry<8;ry++){ c.rotate(Math.PI/4); var rg2=c.createLinearGradient(0,0,cs*1.3,0); rg2.addColorStop(0,"rgba(253,224,71,.35)"); rg2.addColorStop(1,"rgba(253,224,71,0)"); c.fillStyle=rg2; c.beginPath(); c.moveTo(0,0); c.lineTo(cs*1.3,-cs*.13); c.lineTo(cs*1.3,cs*.13); c.closePath(); c.fill(); } c.restore(); })();
  if(!img("bb_chest",gx,gy,cs*1.15*pul)){ c.font=Math.round(cs*0.8)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("🧰",gx,gy); }
  if(M.door>=0&&!G.doorOpen){ var dx=cx(M.door%M.C), dy=cx((M.door/M.C)|0); if(!(th&&dkDraw(c,["","wdoor","gdoor","idoor"][th],dx,dy,cs*1.02))&&!img("bb_door",dx,dy,cs*1.02)){ c.font=Math.round(cs*0.8)+"px system-ui"; c.fillText("🚪",dx,dy); } }
  if(M.key>=0&&!G.key){ var kx=cx(M.key%M.C), ky=cx((M.key/M.C)|0); c.save(); c.translate(kx,ky); c.rotate(0.25*Math.sin(now/300)); c.translate(-kx,-ky); if(!(th&&dkDraw(c,["","ckey","scarab","ckey"][th],kx,ky,cs*0.95))&&!(A.art&&A.art.at(c,"bh4","key",kx,ky,cs*0.9))&&!img("bb_key",kx,ky,cs*0.95)){ c.font=Math.round(cs*0.75)+"px system-ui"; c.fillText("🔑",kx,ky); } c.restore(); }
  /* hint ka raasta */
  if(G.hint&&now<G.hint.until){ c.save(); c.setLineDash([cs*0.18,cs*0.2]); c.lineDashOffset=-now/40; c.strokeStyle="rgba(255,214,77,.95)"; c.lineWidth=cs*0.16; c.lineCap="round"; c.beginPath();
    G.hint.p.forEach(function(v,i){ var x=cx(v%M.C), y=cx((v/M.C)|0); if(i) c.lineTo(x,y); else c.moveTo(x,y); }); c.stroke(); c.restore(); }
  /* banaya hua raasta */
  var P=G.walk?G.walk.p.slice(G.walk.k):G.path;
  if(P.length>1||(G.walk&&P.length)){ c.save(); c.strokeStyle="#ff2d55"; c.shadowColor="#ff2d55"; c.shadowBlur=LT?4:cs*0.5; c.lineWidth=cs*0.22; c.lineCap="round"; c.lineJoin="round"; c.beginPath();
    c.moveTo(cx(G.px),cx(G.py)); P.forEach(function(v){ c.lineTo(cx(v%M.C),cx((v/M.C)|0)); }); c.stroke(); c.shadowBlur=0; c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=cs*0.06; c.stroke(); c.restore(); }
  /* pairon ke nishaan */
  if(G.trail&&A.art) G.trail.forEach(function(v,i){ var a2=(i+1)/G.trail.length*0.45; c.globalAlpha=a2; A.art.at(c,"bh4","foot",cx(v%M.C),cx((v/M.C)|0),cs*0.55); c.globalAlpha=1; });
  puDraw(c,cs,now);
  /* bhoot */
  G.ghosts.forEach(function(g,ix){ var p=gpos(g), x=cx(p[0]), y=cx(p[1])+Math.sin(now/220+ix)*cs*0.08;
    if(!gh32(c,ix,x,y,cs*1.3,g.dir<0)&&!(A.art&&A.art.at(c,"bh4",ix%2?"ghost2":"ghost",x,y,cs*1.3,0,g.dir<0))&&!img("bb_ghost",x,y,cs*1.25,g.dir<0,0.95)){ c.font=Math.round(cs*0.9)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("👻",x,y); } });
  /* stickman */
  var sx=cx(G.px), sy=cx(G.py), bob=G.walk?Math.abs(Math.sin(now/70))*cs*0.12:0, n=G.fear>now?"bb_man_fear":(G.won?"bb_man_win":"bb_man");
  c.save(); c.globalAlpha=0.3; c.fillStyle="#000"; c.beginPath(); c.ellipse(sx,sy+cs*0.5,cs*0.36,cs*0.12,0,0,6.2832); c.fill(); c.restore();
  var hn=G.won?null:(G.hdir||"hd"), hf=G.fear>now&&Math.floor(now/90)%2; if(hf) c.globalAlpha=0.45;
  var drew=hn&&A.art&&A.art.at(c,"bh4",hn,sx,sy-bob-cs*0.12,cs*1.35); c.globalAlpha=1;
  if(!drew&&!img(n,sx,sy-bob-cs*0.05,cs*1.45,G.face<0)){ c.font=Math.round(cs*0.9)+"px system-ui"; c.textAlign="center"; c.textBaseline="middle"; c.fillText("🏃",sx,sy); }
  /* andhera */
  if(M.fog&&!G.won){ var fc=G.fog; if(!fc||fc.width!==G.cv.width){ fc=G.fog=document.createElement("canvas"); fc.width=G.cv.width; fc.height=G.cv.height; }
    var f=fc.getContext("2d"); f.setTransform(1,0,0,1,0,0); f.globalCompositeOperation="source-over"; f.clearRect(0,0,fc.width,fc.height); f.fillStyle="rgba(3,5,20,.82)"; f.fillRect(0,0,fc.width,fc.height);      /* v115: .96 → .82 — bahar ki deewarein halki dikhti rahein */
    f.globalCompositeOperation="destination-out"; var d=G.dpr, rad=Math.max(cs*3.4,Math.min(fc.width,fc.height)/d*.2)*d, g2=f.createRadialGradient(sx*d,sy*d,rad*0.25,sx*d,sy*d,rad); g2.addColorStop(0,"rgba(0,0,0,1)"); g2.addColorStop(1,"rgba(0,0,0,0)"); f.fillStyle=g2; f.beginPath(); f.arc(sx*d,sy*d,rad,0,6.2832); f.fill();
    var g3=f.createRadialGradient(gx*d,gy*d,0,gx*d,gy*d,cs*0.9*d); g3.addColorStop(0,"rgba(0,0,0,.75)"); g3.addColorStop(1,"rgba(0,0,0,0)"); f.fillStyle=g3; f.beginPath(); f.arc(gx*d,gy*d,cs*0.9*d,0,6.2832); f.fill();
    c.setTransform(1,0,0,1,0,0); c.drawImage(fc,0,0); c.setTransform(G.dpr,0,0,G.dpr,0,0); }
  if(G.flash>now){ c.fillStyle="rgba(255,45,85,"+((G.flash-now)/600*0.35)+")"; c.fillRect(0,0,G.w,G.h); }
  /* v46: bhoot paas ho to kinare laal chamakte hain (khatra!) */
  if(!G.done&&G.ghosts.length&&!(G.frzT>0)){ var nd=99; G.ghosts.forEach(function(g){ var p=gpos(g), d=Math.abs(p[0]-G.px)+Math.abs(p[1]-G.py); if(d<nd) nd=d; });
    if(nd<2.6){ var k=(2.6-nd)/2.6, pu=0.55+0.45*Math.sin(now/(nd<1.4?90:160)), W=G.w, H=G.h, rg2=c.createRadialGradient(W/2,H/2,Math.min(W,H)*0.32,W/2,H/2,Math.max(W,H)*0.72);
      rg2.addColorStop(0,"rgba(255,30,60,0)"); rg2.addColorStop(1,"rgba(255,30,60,"+(0.5*k*pu).toFixed(3)+")"); c.fillStyle=rg2; c.fillRect(0,0,W,H);
      if(nd<1.4&&now-(G.hbT||0)>520){ G.hbT=now; try{ A.haptic&&A.haptic("light"); }catch(e){} } } }
}

/* ---------- chalna, bhoot, timer ---------- */
function loop(){ if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; }
  if(!G||!G.live) return; var now=performance.now(), dt=Math.min(0.05,(now-G.last)/1000); G.last=now;
  if(!G.done&&!G.pause&&!G.care&&!document.hidden){
    var sp=G.M.gspeed*(G.slowT>0?0.45:1)*(G.frzT>0?0:1); if(G.slowT>0) G.slowT=Math.max(0,G.slowT-dt);
    G.ghosts.forEach(function(g){ var L=g.route.length-1; g.s+=g.dir*sp*dt; if(g.s>=L){ g.s=L-(g.s-L); g.dir=-1; } if(g.s<=0){ g.s=-g.s; g.dir=1; } });
    if(G.walk) step(dt);
    if(G.M.timed){ G.used+=dt; var left=Math.max(0,Math.ceil(G.M.tlim-G.used)); if(G.tl){ G.tl.textContent=Math.floor(left/60)+":"+("0"+(left%60)).slice(-2); G.tl.parentNode.classList.toggle("low",left<=10); }
      if(left===10&&!G.said10){ G.said10=true; A.vo.say("jaldi"); } if(left>0&&left<=10&&left!==G.lastTick){ G.lastTick=left; A.sfx("tick"); } if(left<=0) timeUp(); }
    if(!G.done) caught();
    if(G.frzT>0) G.frzT=Math.max(0,G.frzT-dt); if(G.fastT>0) G.fastT=Math.max(0,G.fastT-dt);
  }
  draw(); loop._r=G.raf=requestAnimationFrame(loop);
}
function step(dt){
  /* v18: tez chaal; ungli ke saath-saath chalta hai (live), raasta sirf khuli galiyon se */
  var w=G.walk, C=G.M.C, sp=(G.drawing?11:9.5)*dt*(G.fastT>0?1.5:1);
  while(sp>0&&w&&w.p.length>w.k){ var tgt=w.p[w.k], tx=tgt%C, ty=(tgt/C)|0, dx=tx-G.px, dy=ty-G.py, d=Math.abs(dx)+Math.abs(dy);
    if(dx) G.face=dx>0?1:-1; G.hdir=Math.abs(dx)>=Math.abs(dy)?(dx>0?"hr":"hl"):(dy>0?"hd":"hu");
    if(d<=sp){ G.trail=(G.trail||[]); G.trail.push(G.pos); if(G.trail.length>9) G.trail.shift(); G.px=tx; G.py=ty; sp-=d; G.pos=tgt; if(w.live){ w.p.shift(); } else w.k++; arrive(tgt); if(!G.walk||G.done) return; }
    else { /* pehle us line par aao jahan se mudna hai (deewar ke aar-paar kabhi nahi) */
      var ox=G.pos%C, oy=(G.pos/C)|0;
      if(Math.abs(G.py-oy)>1e-3&&tx!==ox){ var m=Math.min(Math.abs(oy-G.py),sp); G.py+=Math.sign(oy-G.py)*m; sp-=m; continue; }
      if(Math.abs(G.px-ox)>1e-3&&ty!==oy){ var m2=Math.min(Math.abs(ox-G.px),sp); G.px+=Math.sign(ox-G.px)*m2; sp-=m2; continue; }
      G.px+=Math.sign(dx)*Math.min(Math.abs(dx),sp); G.py+=Math.sign(dy)*Math.min(Math.abs(dy),sp); sp=0; } }
  if(w&&w.live&&!w.p.length){ /* ungli ruki: beech raste me ho to apne khane par aa jao */
    var ox2=G.pos%C, oy2=(G.pos/C)|0, ex=ox2-G.px, ey=oy2-G.py, e=Math.abs(ex)+Math.abs(ey); if(e>1e-3){ var s2=Math.min(e,sp); if(Math.abs(ex)>1e-3) G.px+=Math.sign(ex)*Math.min(Math.abs(ex),s2); else G.py+=Math.sign(ey)*Math.min(Math.abs(ey),s2); }
    if(!G.drawing&&e<=1e-3){ G.walk=null; G.path=[]; } return; }
  if(G.walk&&!G.walk.live&&G.walk.k>=G.walk.p.length){ G.walk=null; G.path=[]; }
}
function arrive(v){
  var M=G.M; puGet(v);
  if(v===M.key&&!G.key){ G.key=true; A.sfx("key"); fxAt(v,{txt:"🔑 +1",ring:"rgba(255,213,77,.9)"}); A.haptic&&A.haptic("light"); A.toast("🔑 "+t("Chaabi mil gayi! Ab darwaza khulega")); if(G.kt) G.kt.textContent="🔑 ✓"; }
  if(v===M.door&&!G.doorOpen){ G.doorOpen=true; A.sfx("door"); fxAt(v,{b:{n:16,shape:"sq",size:8,colors:["#c58b4a","#ffd54d","#8a5a2b"]},ring:"rgba(255,255,255,.8)"}); A.toast("🚪 "+t("Darwaza khul gaya!")); }
  if(v===M.goal){ fxAt(v,{b:{n:40,shape:"star",size:12,speed:10,colors:["#ffd54d","#fff3a0","#7cff8a","#ffffff"]},txt:"🧰 "+t("Khazana!"),ring:"rgba(255,213,77,.95)"}); win(); }
}
function caught(){ if(G.frzT>0) return;
  for(var i=0;i<G.ghosts.length;i++){ var p=gpos(G.ghosts[i]); if(Math.abs(p[0]-G.px)+Math.abs(p[1]-G.py)<0.7){ if(G.shield){ G.shield=0; G.ghosts[i].s=G.ghosts[i].s0; A.sfx("power"); A.toast("🛡 "+t("Dhaal ne bacha liya!")); return; } return hit("👻 "+t("Bhoot ne pakad liya! Ek ❤️ gaya")); } }
}
function hit(msg){
  G.hearts=Math.max(0,G.hearts-1); A.hearts(G,true); A.sfx("ghost"); setTimeout(function(){ A.sfx("hurt"); },350); G.flash=performance.now()+600; G.fear=performance.now()+900;
  try{ if(A.fx) A.fx.shake(G.cv,9,320); A.haptic&&A.haptic("heavy"); }catch(e){}
  G.walk=null; G.path=[]; G.drawing=false;
  if(G.hearts<=0){ G.done=true; G.failed=true; setTimeout(function(){ A.sfx("fail"); },700); A.vo.say("dilkhatam",{force:true,delay:1300}); return fail(); }
  A.toast(msg+" — "+t("shuru se")); G.key=false; G.doorOpen=false; if(G.kt) G.kt.textContent="🔑 "+t("chaabi lao"); place(G.M.start);
  G.ghosts.forEach(function(g){ g.s=g.s0; g.dir=g.d0; });
}
function timeUp(){
  if(G.done) return; G.hearts=Math.max(0,G.hearts-1); A.hearts(G,true); A.sfx("hurt");
  if(G.hearts>0){ G.used=0; G.said10=false; A.vo.say("timeup",{force:true}); A.toast("⏰ "+t("Time khatam — ek ❤️ gaya, timer phir se shuru")); return; }
  G.done=true; G.failed=true; A.sfx("fail"); A.vo.say("dilkhatam",{force:true,delay:900}); fail(true);
}
function fail(time){
  var wrap=document.querySelector(".bbw .rmcw"), btns=[];
  btns.push(["🔄 "+t("Level dobara"),"gold",function(){ play(); }]);
  btns.push(["🏠 "+t("Menu"),"",function(){ menu(); }]);
  A.over(wrap,"💔 "+t("Dil khatam!"),t("Naya ❤️ 30 min mein milta hai. Tab tak ruko ya dusra game khelo."),null,btns);
}
function win(){
  if(G.done) return; G.done=true; G.won=true; G.walk=null; G.path=[];
  if(DYC&&A.dyWin){ A.sfx("levelup"); var w0=document.querySelector(".bbw .rmcw"), hz=G.hints, hr=G.hearts; setTimeout(function(){ if(G&&G.won) A.dyWin(KEY,w0,"Bhool Bhulaiya","🏃",hz?2:(hr<3?2:3),"❤️ "+hr,menu); },700); return; }
  var st=load(), word=null; st.lv=G.L+1; st.wins++;
  var mi=A.miles.indexOf(st.wins); if(mi>=0){ word=(A.words().bhool||[])[mi]; if(word) st.words.push({m:st.wins,w:word,at:Date.now()}); }
  save(st); A.sfx("levelup"); A.confetti(); A.vo.say("raasta",{force:true,delay:600});
  setTimeout(function(){ if(!G||!G.won) return; var praise=["Shabaash!","Wah!","Kya baat hai!","Zabardast!","Mast!"][st.wins%5];
    A.over(document.querySelector(".bbw .rmcw"),"🎉 "+t(praise),t("Level")+" "+G.L+" "+t("paar")+" · 🏆 "+st.wins,word,
      [["⏭ "+t("Agla level"),"gold",function(){ A.inter(G).then(function(){ if(document.querySelector(".bbw")) play(); }); }],["🏠 "+t("Menu"),"",function(){ menu(); }]],st.wins,t("level")); },700);
}
function hint(){
  if(!G||G.done) return; if(G.hints>=2){ A.toast("🧠 "+t("Is level me 2 baar raasta dekh liya — ab khud dhundo!")); return; }
  (A.help||function(g,k,c,f){ f(); })(G,"hint",2,function(){
    var M=G.M, block={}; if(M.door>=0&&!G.doorOpen&&!G.key) block[M.door]=1;
    var tgt=(M.key>=0&&!G.key)?M.key:M.goal, b=bfs(M,G.pos,block), p=pathTo(b,tgt);
    if(p&&tgt===M.key){ var b2=bfs(M,M.key), p2=pathTo(b2,M.goal); if(p2) p=p.concat(p2.slice(1)); }
    if(p){ G.hints++; G.hint={p:p,until:performance.now()+4000}; A.toast("💡 "+t("Raasta 4 second dikh raha hai — yaad rakho!")); }
  });
}

/* ---------- ungli se raasta ---------- */
function cellAt(e){ var r=G.cv.getBoundingClientRect(), x=e.clientX-r.left-2, y=e.clientY-r.top-2, c=Math.floor(x/G.cs), rr=Math.floor(y/G.cs);
  if(c<0||rr<0||c>=G.M.C||rr>=G.M.R) return -1; return rr*G.M.C+c; }
function can(a,k){ return !!(G.M.open[a]&D[k][2]); }
function enter(v){ if(v===G.M.door&&!G.key&&!G.doorOpen){ if(!G.saidDoor){ G.saidDoor=true; A.toast("🔒 "+t("Darwaza band hai — pehle chaabi lao!")); } return false; } return true; }
function blockNow(){ var M=G.M, b={}; if(M.door>=0&&!G.key&&!G.doorOpen) b[M.door]=1; return b; }
function extend(to){
  /* v18: ungli jahan bhi ho, wahan tak khuli gali ka sabse chhota raasta (BFS) — deewar ke aar-paar nahi */
  var last=G.path.length?G.path[G.path.length-1]:G.pos; if(last===to) return;
  var ix=G.path.indexOf(to); if(ix>=0){ G.path.length=ix+1; return; }
  if(to===G.pos){ G.path.length=0; return; }
  var bl=blockNow(), b=bfs(G.M,last,bl), p=pathTo(b,to);
  if(!p){ if(G.M.door===to&&!G.key&&!G.saidDoor){ G.saidDoor=true; A.toast("🔒 "+t("Darwaza band hai — pehle chaabi lao!")); } return; }
  if(p.length-1>22) return;
  for(var i=1;i<p.length;i++){ var v=p[i], j=G.path.indexOf(v); if(v===G.pos){ G.path.length=0; continue; } if(j>=0){ G.path.length=j+1; continue; } G.path.push(v); }
}
/* v33.3 (Asad): "jahan chhuo wahan line ban ke banda chala jaata hai — bahut aasaan". Ab: ungli ghaseeto = banda usi taraf ek-ek khaana chalta hai,
   tez swipe = seedha gali ke agle mod / chauraahe tak daudta hai. Deewar ke paar ya door tak khud raasta nahi dhoondta. */
function endCell(){ return G.path.length?G.path[G.path.length-1]:G.pos; }
function opens(v){ var n=0; for(var k=0;k<4;k++) if(can(v,k)) n++; return n; }
function stepDir(k){ var M=G.M, last=endCell(), r=(last/M.C)|0, c=last%M.C;
  if(!can(last,k)) return -1; var nr=r+D[k][0], nc=c+D[k][1]; if(nr<0||nc<0||nr>=M.R||nc>=M.C) return -1; var v=nr*M.C+nc;
  if(!enter(v)) return -1;
  if(!G.walk||!G.walk.live){ G.path=[]; G.walk={p:G.path,k:0,live:1}; }
  var j=G.path.indexOf(v); if(v===G.pos){ G.path.length=0; } else if(j>=0){ G.path.length=j+1; } else G.path.push(v);
  return k; }
function run(k){ var M=G.M, n=0, back=(k+2)%4, cur=k;
  while(n<60){ if(stepDir(cur)<0) break; n++; var v=endCell();
    if(v===M.goal||v===M.key||v===M.door) break;
    if(G.pu&&G.pu[v]) break;
    /* gali me mod ho to mud jao, chauraaha (2+ raaste) aaye to ruk jao */
    var from=(cur+2)%4, outs=[]; for(var q=0;q<4;q++) if(q!==from&&can(v,q)) outs.push(q);
    if(outs.length!==1) break; cur=outs[0]; }
  return n; }
function bind(cv){ var sx=0,sy=0,st=0,ax=0,ay=0,moved=0,down=false;
  cv.addEventListener("pointerdown",function(e){
    if(!G||G.done) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
    down=true; sx=ax=e.clientX; sy=ay=e.clientY; st=performance.now(); moved=0; G.drawing=true; G.saidDoor=false; });
  cv.addEventListener("pointermove",function(e){ if(!down||!G||G.done) return; e.preventDefault();
    var dx=e.clientX-ax, dy=e.clientY-ay, th=Math.max(14,G.cs*.62);
    if(Math.abs(dx)<th&&Math.abs(dy)<th) return;
    var k=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);
    if(stepDir(k)>=0){ moved++; if(moved===1) A.sfx("pick"); } else if(!G.bump||performance.now()-G.bump>350){ G.bump=performance.now(); A.haptic&&A.haptic("light"); }
    ax=e.clientX; ay=e.clientY; });
  function up(e){ if(!down) return; down=false; if(!G) return; G.drawing=false;
    var dx=(e&&e.clientX!=null?e.clientX:ax)-sx, dy=(e&&e.clientY!=null?e.clientY:ay)-sy, dt=performance.now()-st;
    if(moved<=1&&dt<380&&Math.hypot(dx,dy)>=18){ if(moved===1){ G.path.pop(); } var k=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0); if(run(k)>0) A.sfx("whoosh"); else if(A.haptic) A.haptic("light"); }
    else if(G.path.length&&!G.done) A.sfx("whoosh"); }
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
}
/* v38.2: laptop / desktop — Arrow ya W A S D = ek khaana, Shift + Arrow = agle mod tak daudo */
document.addEventListener("keydown",function(e){ if(!G||G.done||!G.live||!document.querySelector("body>.rmw.bbw")||document.querySelector(".sheet")) return;
  if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  var k={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3}[e.code]; if(k==null) return; e.preventDefault();
  if(e.shiftKey){ if(run(k)>0) A.sfx("whoosh"); } else if(stepDir(k)>=0) A.sfx("pick"); else if(A.haptic) A.haptic("light"); });
function stop(){ if(!G) return; G.live=false; cancelAnimationFrame(G.raf); if(A.G&&A.G.stop===stop) A.G=null; }
window.addEventListener("resize",function(){ if(G&&G.live&&G.cv&&document.body.contains(G.cv)){ size(); } });
(function(){ var s=document.createElement("style"); s.textContent=
".djban{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:16px;display:block;margin:2px 0 10px}.djplay{width:100%;margin-top:10px;font-size:1.05rem!important;padding:13px!important}"+
".bbcw{flex:1;min-height:0;display:flex;justify-content:center;align-items:flex-start;position:relative}.bbcv{touch-action:none;display:block;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.35)}"+
".bbtop{display:flex;align-items:center;gap:8px;margin-bottom:8px}.bbtags{flex:1;display:flex;gap:6px;flex-wrap:wrap;min-width:0}.bbtag{font-size:.74rem;font-weight:800;padding:3px 9px;border-radius:99px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16)}"+
".bbhow{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:6px 0 4px}.bbhow div{text-align:center;padding:6px 2px;border-radius:12px;background:rgba(255,255,255,.06)}.bbhow img{width:42px;height:42px;display:block;margin:0 auto 2px}.bbhow small{font-size:.66rem;opacity:.85}"+
".bbbtns .btn{display:flex;align-items:center;justify-content:center;gap:5px;font-size:.84rem}.bbbtns .btn img{width:22px;height:22px}"+
".bbmz{display:flex;align-items:center;gap:10px;width:100%;margin-top:12px;padding:8px;border-radius:18px;border:1.5px solid rgba(255,77,77,.5);background:linear-gradient(135deg,#3a0d1e,#1b1450);color:#fff;text-align:left}.bbmz img{width:84px;height:84px;border-radius:12px;flex:none;object-fit:cover}.bbmz div{flex:1;min-width:0}.bbmz b{display:block;font-size:1rem}.bbmz small{display:block;opacity:.8;font-size:.74rem;line-height:1.3;margin-top:2px}"+
".rmw.lt .bbtag{background:rgba(124,92,255,.08);border-color:rgba(124,92,255,.2)}.rmw.lt .bbhow div{background:rgba(124,92,255,.07)}";
document.head.appendChild(s); })();
A.games.bhool={open:function(){ menu(); },_t:{gen:gen,bfs:bfs,pathTo:pathTo,get G(){ return G; },play:play,extend:extend,arrive:arrive,step:step,bind:bind}};
})();
