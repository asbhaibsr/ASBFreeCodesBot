/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
/* 🍉 Phal Kaato v68 (Zen + Arcade) · v25 — asli phal ki tasveerein (Asad ki sheets). Ungli ghuma kar udte phal kaato, bomb mat kaato.
   Level kabhi khatam nahi, har level pehle se mushkil. Kuch free nahi: nayi chaku har 20 level jeet kar milti hai.
   Data sirf phone me: localStorage "asb_pk" = {lv, wins, best, blade} */
(function(){
"use strict";
var A=window.ASBG; if(!A||A.games.phal) return;
if(A.en) A.en({"Dheema": "Slow-mo", "Dil": "Heart", "Sab dheema!": "Slow motion!", "Dil pehle se pure hain": "Hearts are already full", "Safed": "White", "Aag": "Fire", "Neela": "Blue", "Satrangi": "Rainbow", "Talwar": "Sword", "Phal Kaato": "Fruit Slice", "3⭐: koi phal mat girao, bomb mat kaato": "3⭐: don't drop any fruit, don't cut a bomb", "Apni chaku chuno": "Pick your blade", "Bomb!": "Bomb!", "Chalu": "On", "Double score!": "Double score!", "Double score": "Double score", "Mat kaato!": "Don't cut!", "Phir se try karo — tum kar loge 💪": "Try again — you've got this 💪", "Ruka hua": "Paused", "Ruko": "Pause", "Sab dheere!": "Slow motion!", "Sab dheere": "Slow motion", "Sabse zyada": "Best", "Samay wala level!": "Timed level!", "Sona +5": "Gold +5", "score": "score", "📱 Ye game aapke phone ki storage se chalta hai — data clear karne par level mit jayenge.": "📱 This game saves on your phone — clearing app data will erase your levels.", "3 phal gir gaye!": "3 fruits dropped!", "Bomb ne haraya!": "The bomb got you!", "Kya kaata hai!": "What a slice!", "Zen": "Zen", "Arcade": "Arcade", "Naye mode": "More modes", "90 sec · koi bomb nahi · aaram se kaato": "90 sec · no bombs · slice and relax", "60 sec · bomb = -10 · 🧊 ⚡ 🌶 power": "60 sec · bomb = -10 · 🧊 ⚡ 🌶 powers", "Zen khatam": "Zen over", "Arcade khatam": "Arcade over", "Naya record!": "New record!", "Phir khelo": "Play again", "Record": "Record", "Phal-phal saaf!": "Every fruit sliced!", "Samay khatam!": "Time's up!", "Dost ko challenge karo": "Challenge a friend", "Menu": "Menu", "Level": "Level",
 "Ungli screen par ghumao — jo phal ungli se kate wo tumhara. Ek baar me 3 ya zyada kaato to 🔥 combo! Bomb kaata to ❤️ gaya. Phal bina kate neeche gira to ❌ — 3 ❌ = game over.": "Swipe across the screen — every fruit your finger cuts is yours. Cut 3 or more in one swipe for a 🔥 combo! Cut a bomb and you lose a ❤️. A fruit that falls uncut is a ❌ — 3 ❌ = game over.",
 "Level jeet kar khulegi": "Unlocks by winning level", "Nayi chaku mili!": "New blade unlocked!", "Anaar: 3 baar kaato": "Pomegranate: cut 3 times", "Dragon phal +10": "Dragon fruit +10", "Bijli: phal ki baarish": "Lightning: fruit rain", "Baraf bomb: chaku jam": "Ice bomb: blade freezes", "Aag bomb: sab jal": "Fire bomb: all burns", "Khopdi bomb: game over": "Skull bomb: game over", "Chaku jam gayi!": "Blade frozen!", "Phal ki baarish!": "Fruit rain!", "Sab jal gaya!": "Everything burned!", "Khopdi bomb!": "Skull bomb!", "Dil +1": "Heart +1", "Naye level par naye phal aur naye bomb aate hain": "New fruit and new bombs appear as you level up", "Sona": "Gold", "Baraf": "Ice", "Mirchi": "Chili", "Bomb": "Bomb"});
var el=A.el, t=A.t, B=A.B, KEY="asb_pk", G=null;
var AT={"w":1024,"h":1118,"f":{"t_b":[0,0,197,172],"t_r":[199,0,187,169],"t_w":[388,0,210,164],"t_f":[600,0,191,162],"t_s":[793,0,227,148],"p_win":[0,174,186,140],"p_over":[188,174,170,135],"ap":[360,174,105,108],"or":[467,174,100,108],"le":[569,174,97,108],"pi":[668,174,70,108],"mg":[740,174,95,108],"pe":[837,174,106,108],"gr":[0,316,104,108],"st":[106,316,87,108],"kw":[195,316,86,108],"pr":[283,316,101,108],"ch":[386,316,107,108],"pg":[495,316,81,108],"df":[578,316,94,108],"bomb":[674,316,101,108],"skull":[777,316,88,108],"bfire":[867,316,104,108],"bice":[0,426,108,108],"bgold":[110,426,95,108],"pp":[207,426,104,108],"pl":[313,426,103,108],"a_pan":[418,426,83,108],"a_par":[503,426,108,107],"h_sp":[613,426,108,107],"wm":[723,426,108,105],"co":[833,426,108,105],"a_bee":[0,536,108,105],"a_mon":[110,536,108,103],"h_mace":[220,536,108,103],"h_saw":[330,536,108,101],"ap_0":[440,536,95,99],"or_1":[537,536,88,99],"le_0":[627,536,98,99],"le_1":[727,536,91,99],"ba_0":[820,536,95,99],"ba_1":[917,536,76,99],"pi_0":[0,643,33,99],"pi_1":[35,643,59,99],"mg_0":[96,643,46,99],"mg_1":[144,643,60,99],"pe_0":[206,643,53,99],"pe_1":[261,643,85,99],"gr_0":[348,643,50,99],"gr_1":[400,643,97,99],"co_1":[499,643,63,99],"st_0":[564,643,42,99],"st_1":[608,643,69,99],"kw_0":[679,643,77,99],"kw_1":[758,643,49,99],"pr_0":[809,643,48,99],"pr_1":[859,643,56,99],"ch_0":[917,643,50,99],"ch_1":[0,744,56,99],"bl_0":[58,744,60,99],"bl_1":[120,744,66,99],"pg_0":[188,744,42,99],"df_0":[232,744,46,99],"df_1":[280,744,89,99],"ice":[371,744,108,99],"chili":[481,744,108,99],"pp_0":[591,744,57,99],"pp_1":[650,744,51,99],"pl_0":[703,744,50,99],"pl_1":[755,744,51,99],"a_tur":[808,744,108,98],"ba":[0,845,108,96],"j_g":[110,845,100,94],"gold":[212,845,108,94],"bl":[322,845,108,93],"j_y":[432,845,100,93],"co_0":[534,845,99,92],"j_b":[635,845,100,92],"j_w":[737,845,100,92],"ap_1":[839,845,99,91],"or_0":[0,943,99,91],"j_o":[101,943,100,91],"pg_1":[203,943,54,89],"j_r":[259,943,100,86],"j_p":[361,943,100,86],"i_coin":[463,943,83,84],"i_shield":[548,943,74,84],"i_zap":[624,943,69,84],"i_trophy":[695,943,83,84],"i_timer":[780,943,61,84],"i_target":[843,943,82,84],"wm_1":[0,1036,99,82],"i_mag":[101,1036,84,81],"wm_0":[187,1036,99,78],"i_snow":[288,1036,84,77],"i_torn":[374,1036,84,75],"i_star":[460,1036,84,74],"i_dia":[546,1036,84,73],"i_heart":[632,1036,84,71]},"j":{"wm":"r","ap":"r","or":"o","le":"y","ba":"y","pi":"y","mg":"o","pe":"o","gr":"p","co":"w","st":"r","kw":"g","pr":"g","ch":"r","bl":"b","pg":"r","df":"p","pp":"o","pl":"p"}};
var IMG=new Image(); IMG.src="/brand/pk_at.webp?v=3";
var BGN=["dojo","farm","x_market","garden","x_beach","night","x_diwali","x_dojo"], BGI={};
function bgImg(n){ if(!BGI[n]){ BGI[n]=new Image(); BGI[n].src="/brand/pk_bg_"+n+".webp?v=1"; } return BGI[n]; }
function ok(im){ return im&&im.complete&&im.naturalWidth>0; }
if(A.en) A.en({"Aara! Haath bacha ke":"Saw! Watch your hand","Bach gaya":"Saved","Janwar mat kaato! Bachao to +2":"Don't cut animals! Save them for +2","Aara aur kaante: ❤️ jayega":"Saws and spikes: lose a ❤️","🐒 Bandar ko kaata?!":"🐒 You cut the monkey?!","🐼 Panda ro raha hai!":"🐼 The panda is crying!","🦜 Tote ne gaali di!":"🦜 The parrot is swearing at you!","🐝 Madhumakkhi ne kaata!":"🐝 The bee stung you!","🐢 Kachhua naraz!":"🐢 The turtle is upset!","Janwar mat kaato!":"Don't cut animals!"});
/* v33.1: desi phal (aam, jamun, litchi, chikoo, amrood, kela) — apni tasveer + kate hue tukde */
var FK=[["wm","🍉"],["ap","🍎"],["x_mango","🥭"],["or","🍊"],["x_jamun","🫐"],["le","🍋"],["x_litchi","🍒"],["ba","🍌"],["x_guava","🍐"],["x_chikoo","🥔"],["x_banana","🍌"],["st","🍓"],["pi","🍍"],["mg","🥭"],["pe","🍑"],["gr","🍇"],["kw","🥝"],["pr","🍐"],["ch","🍒"],["co","🥥"],["bl","🫐"],["pp","🧡"],["pl","🟣"]];
var ANI=["a_mon","a_pan","a_par","a_bee","a_tur"], HAZ=["h_saw","h_sp","h_mace"];
var JC={r:"#ff2d3b",o:"#ff8a1f",y:"#ffd21f",g:"#7ed321",b:"#3b82ff",p:"#a855f7",w:"#f4f1e8"};
/* khaas cheezein: sprite, emoji, kis level se */
var SP={bomb:["bomb","💣",1],gold:["gold","⭐",2],ice:["ice","🧊",4],pg:["pg","🍎",5],chili:["chili","🌶️",6],df:["df","🐉",7],bice:["bice","❄️",9],zap:["i_zap","⚡",10],bfire:["bfire","🔥",12],heart:["i_heart","❤️",15],ani:["a_mon","🐒",8],haz:["h_saw","⚙️",14],skull:["skull","☠️",18]};
var BLADES=[{k:"w",n:"Safed",tr:"t_w",c:["#ffffff","#bfe9ff"],lv:0},{k:"a",n:"Aag",tr:"t_f",c:["#fff3a0","#ff6a00"],lv:20},{k:"n",n:"Neela",tr:"t_b",c:["#e0f7ff","#2f7bff"],lv:40},{k:"r",n:"Satrangi",tr:"t_r",c:null,lv:60},{k:"s",n:"Talwar",tr:"t_s",c:["#ffffff","#7fd3ff"],lv:80}];
function load(){ var s={}; try{ s=JSON.parse(localStorage.getItem(KEY)||"{}")||{}; }catch(e){} s.lv=Math.max(1,s.lv|0); s.wins=s.wins|0; s.best=s.best|0; s.blade=s.blade||"w"; return s; }
function body(){ return document.querySelector(".pkw .rmbody"); }
function bladeOpen(x,st){ return (st.lv-1)>=x.lv||(st.own||[]).indexOf(x.k)>=0; }
/* v31: 🪙 Phal Kaato ke sikkon se chaku khareedo (ya level jeet kar free) */
function bladeCost(x){ return x.lv*8; }
function buyBlade(x,done){ var C=A.coin, cost=bladeCost(x); if(!C){ A.toast("🔒 "+t("Level jeet kar khulegi")+" "+x.lv); return; }
  if(!C.spend(cost)){ C.poor(cost); return; } var s2=load(); s2.own=(s2.own||[]).concat([x.k]); s2.blade=x.k; A.save(KEY,s2); try{ A.notify("success"); A.confetti&&A.confetti(); }catch(e){}
  A.toast("🔪 "+t("Nayi chaku mili!")+" "+t(x.n)); if(done) done(); }
/* v28: shuru se mushkil — zyada bomb, tez phal, chhote phal, har 3rd level samay wala */
function cfg0(L){ return { need:24+Math.min(L,40)*5+Math.max(0,L-40)*3, bomb:Math.min(.4,.1+L*.01), gap:Math.max(.3,1-L*.02), wave:Math.min(7,1+Math.floor(L/3)),
  kinds:Math.min(FK.length,5+Math.floor(L/2)), spd:1.08+Math.min(.6,L*.012), rs:Math.max(.7,.96-L*.006),
  time:L>=5&&L%3===0?Math.max(35,62-Math.floor(L/3)):0 }; }
function cfgT(L){ var c=cfg0(L); if(c.time) c.need=Math.min(c.need,Math.round(c.time*3.2)); return c; }
function has(k){ if(!G) return false; if(G.M==="zen") return false; if(G.M==="arc") return ARC[k]===1; return G.L>=SP[k][2]; }
/* v44: 🧘 Zen (90s, koi bomb nahi) + 🕹 Arcade (60s, bomb = -10, power phal) — level se alag, sirf apna record */
var ARC={gold:1,ice:1,chili:1,zap:1,df:1};
function cfgM(m){ return m==="zen"?{need:1e9,bomb:0,gap:.55,wave:5,kinds:FK.length,spd:1.1,rs:.92,time:90}:{need:1e9,bomb:.13,gap:.5,wave:6,kinds:FK.length,spd:1.15,rs:.88,time:60}; }

/* ---- sprite helpers ---- */
var XI={}, XJ={x_mango:"y",x_jamun:"p",x_litchi:"w",x_chikoo:"o",x_guava:"g",x_banana:"y"};
function xim(n){ if(!XI[n]){ XI[n]=new Image(); XI[n].src="/brand/pkx_"+n.slice(2)+".webp?v=1"; } return XI[n]; }
function spr(c,n,cx,cy,size,rot){ if(n.indexOf("x_")===0){ var xi=xim(n); if(!ok(xi)) return false; var k0=size/Math.max(xi.naturalWidth,xi.naturalHeight)*1.08, w0=xi.naturalWidth*k0, h0=xi.naturalHeight*k0; c.save(); c.translate(cx,cy); if(rot) c.rotate(rot); c.drawImage(xi,-w0/2,-h0/2,w0,h0); c.restore(); return true; }
  var f=AT.f[n]; if(!f||!ok(IMG)) return false; var k=size/Math.max(f[2],f[3]), w=f[2]*k, h=f[3]*k;
  if(rot){ c.save(); c.translate(cx,cy); c.rotate(rot); c.drawImage(IMG,f[0],f[1],f[2],f[3],-w/2,-h/2,w,h); c.restore(); } else c.drawImage(IMG,f[0],f[1],f[2],f[3],cx-w/2,cy-h/2,w,h); return true; }
function dspr(n,size,cls){ var f=AT.f[n], s=el("span","pksp"+(cls?" "+cls:"")); if(!f) return s; var k=size/Math.max(f[2],f[3]);
  s.style.cssText="width:"+(f[2]*k).toFixed(1)+"px;height:"+(f[3]*k).toFixed(1)+"px;background-image:url(/brand/pk_at.webp?v=3);background-size:"+(AT.w*k).toFixed(1)+"px "+(AT.h*k).toFixed(1)+"px;background-position:-"+(f[0]*k).toFixed(1)+"px -"+(f[1]*k).toFixed(1)+"px"; return s; }
var EC={};
function emoCv(e,s){ var k=e+"|"+s; if(EC[k]) return EC[k]; var n=Math.ceil(s*1.3), cv=document.createElement("canvas"); cv.width=cv.height=n; var x=cv.getContext("2d");
  if(x){ x.font=Math.round(s)+"px system-ui,'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(e,n/2,n/2+s*.04); } return (EC[k]=cv); }
function emo(c,e,x,y,s,a){ var d=G.dpr||1, im=emoCv(e,Math.round(s*d)), n=im.width/d; c.save(); c.translate(x,y); c.rotate(a||0); c.drawImage(im,-n/2,-n/2,n,n); c.restore(); }

function menu(){
  stop(); var b=body(); if(!b){ A.screen("pkw"); b=body(); } b.textContent="";
  b.appendChild(A.head(t("Phal Kaato"),function(){ A.hub(); },null,["pk_ic2","🍉"]));
  var sc=el("div","rmscroll"); b.appendChild(sc); var st=load();
  var hero=el("div","pkhero"); hero.appendChild(A.img("/brand/pk_ban2.webp?v=1","","🍉🔪")); sc.appendChild(hero);
  var lv=el("div","shlv"); lv.appendChild(el("small",null,t("Agla level"))); lv.appendChild(el("b",null,String(st.lv))); lv.appendChild(el("small",null,"🏆 "+st.wins+" · "+t("Sabse zyada")+" "+st.best)); sc.appendChild(lv);
  sc.appendChild(B("▶ "+t("Level")+" "+st.lv+" "+t("khelo"),"gold djplay gmbig",function(){ play(st.lv); }));
  var md=el("div","pkmd"); [["zen","🧘","Zen","90 sec · koi bomb nahi · aaram se kaato",st.zb|0],["arc","🕹","Arcade","60 sec · bomb = -10 · 🧊 ⚡ 🌶 power",st.ab|0]].forEach(function(m){
    var c=el("button","pkmb pkm_"+m[0]); c.type="button"; c.appendChild(el("i",null,m[1])); var tx=el("span"); tx.appendChild(el("b",null,t(m[2]))); tx.appendChild(el("small",null,t(m[3]))); tx.appendChild(el("em",null,"🏅 "+t("Record")+" "+m[4])); c.appendChild(tx);
    c.addEventListener("click",function(){ A.haptic&&A.haptic(); play(0,m[0]); }); md.appendChild(c); }); sc.appendChild(md);
  sc.appendChild(el("p","rmhow",t("Ungli screen par ghumao — jo phal ungli se kate wo tumhara. Ek baar me 3 ya zyada kaato to 🔥 combo! Bomb kaata to ❤️ gaya. Phal bina kate neeche gira to ❌ — 3 ❌ = game over.")));
  var hw=el("div","pkhow"), all=[["gold","Sona +5",2],["ice","Sab dheere",4],["pg","Anaar: 3 baar kaato",5],["chili","Double score",6],["df","Dragon phal +10",7],["bice","Baraf bomb: chaku jam",9],["i_zap","Bijli: phal ki baarish",10],["bfire","Aag bomb: sab jal",12],["i_heart","Dil +1",15],["skull","Khopdi bomb: game over",18],["a_mon","Janwar mat kaato! Bachao to +2",8],["h_saw","Aara aur kaante: ❤️ jayega",14],["bomb","Mat kaato!",1]];
  all.forEach(function(x){ var lk=st.lv<x[2], d=el("div",lk?"lk":null); d.appendChild(dspr(x[0],40)); d.appendChild(el("small",null,lk?"🔒 L"+x[2]:t(x[1]))); hw.appendChild(d); }); sc.appendChild(hw);
  sc.appendChild(el("p","rmfoot",t("Naye level par naye phal aur naye bomb aate hain")));
  var bl=el("div","pkbl"); bl.appendChild(el("b",null,"🔪 "+t("Apni chaku chuno")));
  var row=el("div","pkblr"); BLADES.forEach(function(x){ var open=bladeOpen(x,st), c=el("button","pkbi"+(st.blade===x.k?" on":"")+(open?"":" lock")); c.type="button";
    c.appendChild(dspr(x.tr,54)); c.appendChild(el("small",null,open?t(x.n):"🔒 L"+x.lv)); c.addEventListener("click",function(){ if(!open){ if(A.shop) A.shop("phal"); else A.toast("🔒 "+t("Level jeet kar khulegi")+" "+x.lv); return; } var s2=load(); s2.blade=x.k; A.save(KEY,s2); A.haptic(); menu(); }); row.appendChild(c); });
  bl.appendChild(row); sc.appendChild(bl);
  sc.appendChild(el("p","rmfoot",t("📱 Ye game aapke phone ki storage se chalta hai — data clear karne par level mit jayenge.")));
}

function play(L,M){
  var b=body(); if(!b){ A.screen("pkw"); b=body(); } stop(); b.textContent="";
  var st=load(); M=M==="zen"||M==="arc"?M:""; L=M?Math.max(10,st.lv):(L||st.lv); var C=M?cfgM(M):cfgT(L), bl=BLADES.filter(function(x){ return x.k===st.blade&&bladeOpen(x,st); })[0]||BLADES[0];
  G={L:L,C:C,f:[],h:[],p:[],tr:[],txt:[],spl:[],score:0,miss:0,lives:3,t:0,spawn:.6,live:true,raf:0,last:performance.now(),pause:false,care:false,done:false,
    slow:0,dbl:0,frz:0,fz:0,combo:0,cT:0,maxC:0,shake:0,flash:0,fcol:"255,40,40",blade:bl,down:false,t0:Date.now(),R:A.rng(A.hash("pk"+L+":"+Date.now())),bg:M==="zen"?"garden":M==="arc"?"x_diwali":BGN[Math.floor((L-1)/5)%BGN.length],M:M};
  bgImg(G.bg);
  A.G={stop:stop,get care(){ return G&&G.care; },set care(v){ if(G) G.care=v; },get pause(){ return G&&G.pause; },set pause(v){ if(G) G.pause=v; }};
  b.appendChild(A.head(t("Phal Kaato"),function(){ menu(); },el("span","rminfo",M?(M==="zen"?"🧘 "+t("Zen"):"🕹 "+t("Arcade")):t("Level")+" "+L),["pk_ic2","🍉"]));
  var top=el("div","pktop"); G.sc=el("b","pksc","0 / "+C.need); G.lv=el("span","pklv",""); G.tm=el("span","pktm",""); top.appendChild(G.lv); top.appendChild(G.sc); top.appendChild(G.tm); b.appendChild(top);
  var bar=el("div","pkbar"); G.fill=el("i"); bar.appendChild(G.fill); b.appendChild(bar);
  var wrap=el("div","rmcw pkcw"), cv=document.createElement("canvas"); cv.className="pkcv"; wrap.appendChild(cv); b.appendChild(wrap); G.wrap=wrap;
  var bt=el("div","rmbtns b3"); bt.appendChild(B("⏸ "+t("Ruko"),"",function(b0){ if(!G||G.done) return; G.pause=!G.pause; if(b0) b0.textContent=G.pause?"▶ "+t("Chalu"):"⏸ "+t("Ruko"); }));   /* v105: Ruko button crash (this = undefined) theek */
  bt.appendChild(B("↺",'',function(){ play(L,M); })); bt.appendChild(B("🏠 "+t("Menu"),"",function(){ menu(); })); b.appendChild(bt);
  /* v98 round 3: 🐢 Dheema (Power) · ❤️ Dil wapas (Extra) — thaila / 🪙 / ad (Mini App) se */
  if(!M&&A.inv){ var pb=el("div","rmbtns b2");
    var sB=B("🐢 "+t("Dheema"),"",function(){ if(!G||G.done||G.slow>0) return; A.inv.use("power",G.L,function(){ if(!G||G.done) return false; G.slow=6; G.flash=.3; G.fcol="120,200,255"; pop("🐢 "+t("Sab dheema!"),G.W/2,G.H*.3,"#9be7ff"); A.sfx&&A.sfx("freeze"); },G); });
    var hB=B("❤️ "+t("Dil"),"",function(){ if(!G||G.done) return; if(G.lives>=3&&G.miss===0){ A.toast("❤️ "+t("Dil pehle se pure hain")); return; } A.inv.use("extra",G.L,function(){ if(!G||G.done) return false; if(G.lives<3) G.lives++; else G.miss=Math.max(0,G.miss-1); pop("❤️ +1",G.W/2,G.H*.3,"#ff5b6b"); A.sfx&&A.sfx("coin"); hud(); },G); });
    pb.appendChild(sB); pb.appendChild(hB); b.appendChild(pb); A.inv.tag(sB,"power",L,G); A.inv.tag(hB,"extra",L,G); }
  G.cv=cv; G.cx=cv.getContext("2d"); size(); bind(cv); hud(); loop();
  if(C.time&&!M) A.toast("⏱ "+t("Samay wala level!")+" "+C.time+"s");
}
function size(){ if(!G||!G.cv) return; var w=G.cv.parentNode, W=Math.max(260,w.clientWidth||340), H=Math.max(320,w.clientHeight||480); G.dpr=(window.__gdpr?__gdpr():Math.min(2,window.devicePixelRatio||1));
  G.W=W; G.H=H; G.cv.style.width=W+"px"; G.cv.style.height=H+"px"; G.cv.width=Math.round(W*G.dpr); G.cv.height=Math.round(H*G.dpr); G.r=Math.max(20,Math.min(W,H)*.075)*G.C.rs; G.g=H*1.05*G.C.spd*G.C.spd; }
function hud(){ if(!G) return; var C=G.C;
  if(G.M){ var lf=Math.max(0,Math.ceil(C.time-G.t)); G.sc.textContent=G.score+" "+t("score"); G.fill.style.width=Math.max(0,100-G.t/C.time*100)+"%"; G.lv.textContent=G.M==="zen"?"🧘 "+t("Zen"):"🕹 "+t("Arcade")+(G.dbl>0?" · x2":""); G.tm.textContent="⏱ "+lf; G.tm.classList.toggle("low",lf<=10); return; }
  G.sc.textContent=G.score+" / "+C.need; G.fill.style.width=Math.min(100,G.score/C.need*100)+"%";
  var s=""; for(var i=0;i<3;i++) s+=i<G.lives?"❤️":"🖤"; s+=" "; for(var j=0;j<3;j++) s+=j<G.miss?"❌":"·"; G.lv.textContent=s;
  if(C.time){ var left=Math.max(0,Math.ceil(C.time-G.t)); G.tm.textContent="⏱ "+left; G.tm.classList.toggle("low",left<=10); } }
function throwOne(kind,side){ var W=G.W,H=G.H,R=G.R, x=W*(.15+R()*.7), h=H*(.45+R()*.35), vy=-Math.sqrt(2*G.g*h), tt=-2*vy/G.g, tx=W*(.2+R()*.6), vx=(tx-x)/tt, y=H+G.r;
  if(side){ x=side<0?-G.r:W+G.r; y=H*(.55+R()*.3); vy=-Math.sqrt(2*G.g*H*(.25+R()*.2)); tt=-2*vy/G.g; vx=(side<0?1:-1)*W*(.5+R()*.4)/tt; }
  var f={x:x,y:y,vx:vx,vy:vy,a:R()*6,va:(R()-.5)*6,k:kind,cut:0,hp:1,cd:0};
  if(kind==="fruit"){ var q=FK[Math.floor(R()*G.C.kinds)]; f.n=q[0]; f.e=q[1]; f.j=AT.j[q[0]]||XJ[q[0]]||"r"; if(q[0].indexOf("x_")===0) xim(q[0]+"_c"); }
  else { var s=SP[kind]; f.n=s[0]; f.e=s[1]; f.j=kind==="pg"?"r":kind==="df"?"p":kind==="gold"?"y":kind==="ice"?"b":"o"; if(kind==="pg") f.hp=3; if(kind==="ani"){ f.n=ANI[Math.floor(R()*ANI.length)]; f.va*=.25; f.a=0; } if(kind==="haz"){ f.n=HAZ[Math.floor(R()*HAZ.length)]; f.va*=2.5; } if(kind==="df"){ f.vx*=1.5; f.va*=2; } }
  G.f.push(f); return f; }
function bad(k){ return k==="haz"||k==="bomb"||k==="bice"||k==="bfire"||k==="skull"; }
function spawn(){ var C=G.C,R=G.R, n=1+Math.floor(R()*C.wave); A.sfx&&A.sfx("launch");
  for(var i=0;i<n;i++){ var k="fruit", r=R();
    if(r<C.bomb&&G.t>2){ k="bomb"; var r2=R(); if(has("skull")&&r2<.08) k="skull"; else if(has("bfire")&&r2<.25) k="bfire"; else if(has("bice")&&r2<.4) k="bice"; else if(has("haz")&&r2<.62) k="haz"; }
    else if(has("ani")&&r>1-Math.min(.12,.05+G.L*.002)&&G.t>2) k="ani";
    else if(r<C.bomb+.12){ var o=[]; ["gold","ice","pg","chili","df","zap","heart"].forEach(function(s){ if(has(s)&&!(s==="ice"&&G.slow)&&!(s==="chili"&&G.dbl)&&!(s==="heart"&&G.lives>=3)&&!(s==="zap"&&G.fz>0)) o.push(s); });
      var w={gold:3,ice:2,pg:2,chili:2,df:1,zap:1,heart:.6}, tot=0; o.forEach(function(s){ tot+=w[s]; }); var u=R()*tot; for(var j=0;j<o.length;j++){ u-=w[o[j]]; if(u<=0){ k=o[j]; break; } } if(!o.length) k="fruit"; }
    throwOne(k); }
  G.spawn=C.gap*(.75+R()*.6)+n*.12; }
function juice(f,n,big){ for(var p=0;p<n;p++) part(f.x,f.y,JC[f.j]||"#ff2d3b",big?1.2:1); G.spl.push({x:f.x,y:f.y,n:"j_"+(f.j||"r"),life:1.8,r:G.r*(big?3.4:2.4)*(0.9+Math.random()*.4),a:Math.random()*6.28}); if(G.spl.length>10) G.spl.shift(); }
function cut(f){ if(f.cut||f.cd>0) return; if(G.frz>0) return; var s=G.dbl>0?2:1;
  if(bad(f.k)&&G.M){ f.cut=1; G.shake=.4; G.flash=.35; G.fcol="255,40,40"; A.haptic&&A.haptic("heavy"); A.sfx&&A.sfx("bomb"); for(var b0=0;b0<22;b0++) part(f.x,f.y,["#ff9a1f","#ffd60a","#555"][b0%3],1.5);
    G.score=Math.max(0,G.score-10); G.combo=0; pop("💣 -10",f.x,f.y,"#ff4d4d"); hud(); return; }
  if(bad(f.k)){ f.cut=1; G.shake=.5; A.haptic&&A.haptic("heavy");
    for(var b=0;b<26;b++) part(f.x,f.y,["#ff9a1f","#ffd60a","#555"][b%3],1.6);
    if(f.k==="bice"){ G.frz=2; G.fcol="120,200,255"; G.flash=.35; A.sfx&&A.sfx("freeze"); pop("❄️ "+t("Chaku jam gayi!"),f.x,f.y,"#9be7ff"); return; }
    G.flash=.4; G.fcol="255,40,40"; A.sfx&&A.sfx("bomb");
    if(f.k==="skull"){ G.lives=0; pop("☠️ "+t("Khopdi bomb!"),f.x,f.y,"#ff4d4d"); hud(); end(false); return; }
    G.lives--; pop(f.k==="haz"?"⚙️ "+t("Aara! Haath bacha ke"):"💥 "+t("Bomb!"),f.x,f.y,"#ff4d4d");
    if(f.k==="bfire"){ G.fcol="255,120,20"; pop("🔥 "+t("Sab jal gaya!"),G.W/2,G.H*.4,"#ff8a1f"); G.f.forEach(function(o){ if(!o.cut&&!bad(o.k)){ o.cut=1; for(var q=0;q<8;q++) part(o.x,o.y,"#ff6a00",1); } }); }
    hud(); if(G.lives<=0) end(false); return; }
  if(f.k==="ani"){ f.cut=1; G.lives--; G.shake=.35; G.flash=.25; G.fcol="255,120,180"; A.sfx&&A.sfx("hurt"); A.fun&&A.fun({p:1});
    pop(t(["🐒 Bandar ko kaata?!","🐼 Panda ro raha hai!","🦜 Tote ne gaali di!","🐝 Madhumakkhi ne kaata!","🐢 Kachhua naraz!"][ANI.indexOf(f.n)]||"Janwar mat kaato!"),f.x,f.y,"#ff7ab8");
    G.h.push({x:f.x,y:f.y,vx:(Math.random()-.5)*240,vy:-260,a:0,va:9,n:f.n,e:f.e,life:1.6}); hud(); if(G.lives<=0) end(false); return; }
  if(f.hp>1){ f.hp--; f.cd=.14; f.vy=Math.min(f.vy,0)-G.H*.35; G.score+=2*s; juice(f,8,false); A.sfx&&A.sfx("chop"); pop("+"+(2*s),f.x,f.y-G.r,"#ff5b6b"); hud(); if(G.score>=G.C.need) end(true); return; }
  f.cut=1; G.combo++; G.cT=.28; var pts=(f.k==="gold"?5:f.k==="df"?10:f.k==="pg"?3:1)*s; G.score+=pts; A.sfx&&A.sfx(f.k==="gold"||f.k==="df"?"coin":"slice");
  if(f.k==="fruit"&&Math.random()<.1){ var cb=10*s; G.score+=cb; pop("⚡ CRITICAL! +"+cb,f.x,f.y-G.r*1.7,"#ff3df2"); G.flash=.22; G.fcol="255,255,255"; G.shake=Math.max(G.shake||0,.18); juice(f,16,true); A.sfx&&A.sfx("chop"); try{ A.haptic&&A.haptic("heavy"); }catch(e){} }   /* v43: Fruit Ninja jaisa Critical vaar */
  if(f.k==="ice"){ G.slow=4; pop("🧊 "+t("Sab dheere!"),f.x,f.y,"#9be7ff"); }
  if(f.k==="chili"){ G.dbl=5; pop("🌶 "+t("Double score!"),f.x,f.y,"#ff6a3d"); }
  if(f.k==="zap"){ G.fz=3.2; G.fzT=0; pop("⚡ "+t("Phal ki baarish!"),G.W/2,G.H*.35,"#ffe14a"); A.sfx&&A.sfx("frenzy"); }
  if(f.k==="heart"){ G.lives=Math.min(3,G.lives+1); pop("❤️ +1",f.x,f.y,"#ff5b6b"); }
  if(f.k==="gold") pop("+5 ⭐",f.x,f.y,"#ffd60a"); if(f.k==="df") pop("+10 🐉",f.x,f.y,"#ff4fd8");
  var ang=Math.atan2(G.dy||1,G.dx||0)+Math.PI/2, pcs=[f.n+"_0",f.n+"_1"];
  if(f.n.indexOf("x_")===0) pcs=[f.n+"_c",f.n+"_c"]; else if(!AT.f[pcs[0]]) pcs=[f.n,f.n];
  for(var i=0;i<2;i++){ var sd=i?1:-1; G.h.push({x:f.x+Math.cos(ang)*sd*G.r*.3,y:f.y+Math.sin(ang)*sd*G.r*.3,vx:f.vx*.6+Math.cos(ang)*sd*110,vy:Math.min(f.vy,0)*.3-80,a:f.a,va:sd*(4+Math.random()*3),n:pcs[i],e:f.e,life:2}); }
  juice(f,14,f.k!=="fruit"); G.slash={x:f.x,y:f.y,a:ang-Math.PI/2,life:.18};
  if(G.score>=G.C.need) end(true); hud(); }
function part(x,y,c,k){ var a=Math.random()*6.283, v=(60+Math.random()*220)*k; G.p.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,c:c,life:.5+Math.random()*.5,r:2+Math.random()*3*k}); if(G.p.length>260) G.p.splice(0,40); }
function pop(s,x,y,c){ G.txt.push({s:s,x:x,y:y,c:c,life:1.1}); }
function segHit(ax,ay,bx,by,cx,cy,r){ var dx=bx-ax, dy=by-ay, l=dx*dx+dy*dy, u=l?((cx-ax)*dx+(cy-ay)*dy)/l:0; u=Math.max(0,Math.min(1,u)); var px=ax+u*dx-cx, py=ay+u*dy-cy; return px*px+py*py<=r*r; }
function bind(cv){
  function pt(e){ var r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; }
  cv.addEventListener("pointerdown",function(e){ if(!G||G.done) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} G.down=true; var p=pt(e); G.tr=[{x:p[0],y:p[1],t:G.t}]; });
  cv.addEventListener("pointermove",function(e){ if(!G||!G.down||G.done||G.pause) return; e.preventDefault(); var p=pt(e), l=G.tr[G.tr.length-1]||{x:p[0],y:p[1]};
    G.tr.push({x:p[0],y:p[1],t:G.t}); if(G.tr.length>14) G.tr.shift(); var d2=(p[0]-l.x)*(p[0]-l.x)+(p[1]-l.y)*(p[1]-l.y); if(d2<9) return; G.dx=p[0]-l.x; G.dy=p[1]-l.y;
    if(d2>400&&!G._sw){ G._sw=.25; A.sfx&&A.sfx("swipe"); }
    for(var i=0;i<G.f.length;i++){ var f=G.f[i]; if(!f.cut&&segHit(l.x,l.y,p[0],p[1],f.x,f.y,G.r*(f.k==="pg"?1.1:.9))) cut(f); if(G.done) return; } });
  function up(){ if(!G) return; G.down=false; } cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
}
function upd(dt){ var H=G.H, sd=dt*(G.slow>0?.45:1)*(G.cslo>0?.35:1);   /* v103: bade combo par 0.7 sec slow-motion (Play Store jaisa) */
  G.t+=dt; ["slow","dbl","shake","flash","frz","_sw","cslo"].forEach(function(k){ if(G[k]>0) G[k]=Math.max(0,G[k]-dt); });
  if(G.fz>0){ G.fz=Math.max(0,G.fz-dt); G.fzT-=dt; if(G.fzT<=0&&!G.done){ G.fzT=.16; throwOne("fruit",G.R()<.5?-1:1); } }
  if(G.slash){ G.slash.life-=dt; if(G.slash.life<=0) G.slash=null; }
  if(G.cT>0){ G.cT-=dt; if(G.cT<=0){ if(G.combo>=3){ var bonus=G.combo*(G.dbl>0?2:1); G.score+=bonus; if(G.combo>=4){ G.cslo=.7; G.flash=Math.max(G.flash,.25); G.fcol="255,214,10"; G.shake=Math.max(G.shake,.25); } pop("🔥 "+G.combo+" COMBO +"+bonus,G.W/2,G.H*.3,"#ffd60a"); A.sfx&&A.sfx("combo"); A.fun&&G.combo>=5&&A.fun("good"); G.maxC=Math.max(G.maxC,G.combo); hud(); if(G.score>=G.C.need) end(true); } G.combo=0; } }
  G.spawn-=dt; if(G.spawn<=0&&!G.done&&!(G.fz>0)) spawn();
  for(var i=G.f.length-1;i>=0;i--){ var f=G.f[i]; if(f.cd>0) f.cd-=dt; f.vy+=G.g*sd; f.x+=f.vx*sd; f.y+=f.vy*sd; f.a+=f.va*sd;
    if(f.cut){ G.f.splice(i,1); continue; }
    if(f.y>H+G.r*2&&f.vy>0){ G.f.splice(i,1); if(f.k==="ani"&&!f.cut&&!G.done){ G.score+=2; pop("🙂 "+t("Bach gaya")+" +2",f.x,H-G.r,"#7ee08a"); hud(); if(G.score>=G.C.need) end(true); } if((f.k==="fruit"||f.k==="pg")&&!G.done&&!G.M){ G.miss++; A.sfx&&A.sfx("lose"); pop("❌",f.x,H-G.r,"#ff4d4d"); hud(); if(G.miss>=3) end(false); } } }
  for(var j=G.h.length-1;j>=0;j--){ var h=G.h[j]; h.vy+=G.g*sd; h.x+=h.vx*sd; h.y+=h.vy*sd; h.a+=h.va*sd; h.life-=dt; if(h.y>H+G.r*3||h.life<=0) G.h.splice(j,1); }
  for(var k=G.p.length-1;k>=0;k--){ var p=G.p[k]; p.vy+=G.g*.6*sd; p.x+=p.vx*sd; p.y+=p.vy*sd; p.life-=dt; if(p.life<=0) G.p.splice(k,1); }
  for(var q=G.txt.length-1;q>=0;q--){ var x=G.txt[q]; x.y-=40*dt; x.life-=dt; if(x.life<=0) G.txt.splice(q,1); }
  for(var s=G.spl.length-1;s>=0;s--){ G.spl[s].life-=dt; if(G.spl[s].life<=0) G.spl.splice(s,1); }
  if(G.tr.length&&G.t-G.tr[0].t>.16) G.tr.shift();
  if(G.C.time&&!G.done){ if(Math.floor(G.t*4)!==G._ht){ G._ht=Math.floor(G.t*4); hud(); } if(G.t>=G.C.time){ if(G.M) endM(); else end(G.score>=G.C.need); } } }
function drawBg(c,W,H){ var im=bgImg(G.bg);
  if(ok(im)){ var k=Math.max(W/im.naturalWidth,H/im.naturalHeight), w=im.naturalWidth*k, h=im.naturalHeight*k; c.drawImage(im,(W-w)/2,(H-h)/2,w,h); c.fillStyle="rgba(10,6,20,.18)"; c.fillRect(0,0,W,H); }
  else { var gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,"#5a2d0c"); gr.addColorStop(1,"#2b1405"); c.fillStyle=gr; c.fillRect(0,0,W,H); } }
function drawTrail(c){ var tr=G.tr; if(tr.length<2) return; var bl=G.blade, a=tr[0], b=tr[tr.length-1], dx=b.x-a.x, dy=b.y-a.y, dist=Math.sqrt(dx*dx+dy*dy), f=AT.f[bl.tr];
  if(G.frz>0) return;
  if(f&&ok(IMG)&&dist>18){ var L=Math.min(dist,240)*1.05, th0=Math.atan2(-f[3],f[2]), th=Math.atan2(dy,dx), k=L/Math.sqrt(f[2]*f[2]+f[3]*f[3]);
    c.save(); c.translate(b.x-dx/dist*L*.42,b.y-dy/dist*L*.42); c.rotate(th-th0); c.globalAlpha=.95; c.drawImage(IMG,f[0],f[1],f[2],f[3],-f[2]*k/2,-f[3]*k/2,f[2]*k,f[3]*k); c.restore(); c.globalAlpha=1; }
  for(var i=1;i<tr.length;i++){ var p=tr[i-1], q=tr[i], u=i/tr.length; c.strokeStyle=bl.c?bl.c[0]:"hsl("+((G.t*400+i*30)%360)+",95%,70%)"; c.lineWidth=1+u*4; c.lineCap="round"; c.globalAlpha=u; c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(q.x,q.y); c.stroke(); } c.globalAlpha=1; }
function draw(){ var c=G.cx, W=G.W, H=G.H, d=G.dpr; c.setTransform(d,0,0,d,0,0); drawBg(c,W,H);
  if(G.shake>0){ c.translate((Math.random()-.5)*14*G.shake,(Math.random()-.5)*14*G.shake); }
  G.spl.forEach(function(s){ c.globalAlpha=Math.min(.75,s.life*.6); if(!spr(c,s.n,s.x,s.y,s.r,s.a)){ c.fillStyle="#f33"; c.beginPath(); c.arc(s.x,s.y,s.r*.4,0,6.283); c.fill(); } }); c.globalAlpha=1;
  if(G.slow>0){ c.fillStyle="rgba(120,200,255,.14)"; c.fillRect(0,0,W,H); }
  if(G.fz>0){ c.fillStyle="rgba(255,230,80,"+(.08+.06*Math.sin(G.t*20))+")"; c.fillRect(0,0,W,H); }
  var sz=G.r*2.3;
  G.f.forEach(function(f){ var s=f.k==="pg"?sz*1.15:f.k==="fruit"?sz:sz*1.05;
    if(bad(f.k)){ c.save(); c.globalAlpha=.3+.2*Math.sin(G.t*12); c.fillStyle=f.k==="bice"?"#5ac8ff":f.k==="skull"?"#b000ff":"#ff2d2d"; c.beginPath(); c.arc(f.x,f.y,G.r*1.25,0,6.283); c.fill(); c.restore(); }
    if(f.k==="ani"){ c.save(); c.globalAlpha=.35+.2*Math.sin(G.t*10); c.strokeStyle="#7ee08a"; c.lineWidth=4; c.beginPath(); c.arc(f.x,f.y,G.r*1.25,0,6.283); c.stroke(); c.restore(); }
    if(f.k==="pg"&&f.hp<3){ c.save(); c.globalAlpha=.5; c.strokeStyle="#fff"; c.lineWidth=3; c.beginPath(); c.arc(f.x,f.y,G.r*1.2,-1.57,-1.57+6.283*(3-f.hp)/3); c.stroke(); c.restore(); }
    if(!spr(c,f.n,f.x,f.y,s,f.a)) emo(c,f.e,f.x,f.y,sz*.9,f.a); });
  G.h.forEach(function(h){ c.globalAlpha=Math.max(0,Math.min(1,h.life)); if(!spr(c,h.n,h.x,h.y,sz*.95,h.a)) emo(c,h.e,h.x,h.y,sz*.7,h.a); }); c.globalAlpha=1;
  G.p.forEach(function(p){ c.globalAlpha=Math.max(0,Math.min(1,p.life*2)); c.fillStyle=p.c; c.beginPath(); c.arc(p.x,p.y,p.r,0,6.283); c.fill(); }); c.globalAlpha=1;
  if(G.slash){ var s2=G.slash; c.save(); c.translate(s2.x,s2.y); c.rotate(s2.a); c.globalAlpha=s2.life/.18; c.fillStyle="#fff"; c.beginPath(); c.ellipse(0,0,G.r*1.8,3,0,0,6.283); c.fill(); c.restore(); c.globalAlpha=1; }
  drawTrail(c);
  G.txt.forEach(function(x){ c.globalAlpha=Math.min(1,x.life*1.5); c.font="900 "+Math.round(G.r*.8)+"px system-ui,sans-serif"; c.textAlign="center"; c.lineWidth=5; c.strokeStyle="rgba(0,0,0,.7)"; c.strokeText(x.s,x.x,x.y); c.fillStyle=x.c; c.fillText(x.s,x.x,x.y); }); c.globalAlpha=1;
  var hx=10; c.font="900 16px system-ui"; c.textAlign="left";
  if(G.dbl>0){ spr(c,"chili",hx+12,20,26); c.fillStyle="#ff6a3d"; c.fillText("x2 · "+Math.ceil(G.dbl),hx+28,26); hx+=90; }
  if(G.slow>0){ spr(c,"ice",hx+12,20,26); c.fillStyle="#9be7ff"; c.fillText(Math.ceil(G.slow)+"s",hx+28,26); hx+=70; }
  if(G.frz>0){ c.fillStyle="rgba(120,200,255,.25)"; c.fillRect(0,0,W,H); c.fillStyle="#e0f7ff"; c.textAlign="center"; c.font="900 22px system-ui"; c.fillText("❄️ "+t("Chaku jam gayi!")+" "+G.frz.toFixed(1),W/2,H*.15); }
  if(G.flash>0){ c.fillStyle="rgba("+G.fcol+","+G.flash+")"; c.fillRect(-20,-20,W+40,H+40); }
  if(G.pause&&!G.done){ c.fillStyle="rgba(0,0,0,.45)"; c.fillRect(0,0,W,H); c.fillStyle="#fff"; c.font="900 26px system-ui"; c.textAlign="center"; c.fillText("⏸ "+t("Ruka hua"),W/2,H/2); } }
function loop(){ if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(!G||!G.live) return;
  if(!document.body.contains(G.cv)){ stop(); return; }
  var now=performance.now(), dt=Math.min(.05,(now-G.last)/1000); G.last=now;
  if(!G.pause&&!G.care&&!document.hidden) upd(dt); draw(); loop._r=G.raf=requestAnimationFrame(loop); }
function endM(){ if(!G||G.done) return; G.done=true; G.down=false; var st=load(), k=G.M==="zen"?"zb":"ab", old=st[k]|0, rec=G.score>old, M=G.M, sc=G.score, mx=G.maxC;
  if(rec){ st[k]=sc; } A.save(KEY,st); A.sfx(rec?"win":"coin"); if(rec){ A.confetti&&A.confetti(); A.notify&&A.notify("success"); }
  /* title 🧘/🕹 se shuru — Game Task me jeet/haar nahi ginta (sirf level wale ginte hain) */
  setTimeout(function(){ if(!G||!G.cv||!document.body.contains(G.cv)) return; var o=A.over(G.wrap,(M==="zen"?"🧘 "+t("Zen khatam"):"🕹 "+t("Arcade khatam")),sc+" "+t("score")+(mx>=3?" · 🔥 "+mx+" combo":"")+" · "+(rec?"🏅 "+t("Naya record!"):"🏅 "+t("Record")+" "+old),null,
    [["🔄 "+t("Phir khelo"),"gold",function(){ play(0,M); }],["🍉 "+t("Menu"),"",function(){ menu(); }]]); panel(o,rec?"p_win":"p_over"); },600); }
function end(won){ if(!G||G.done) return; if(G.M){ endM(); return; } G.done=true; G.down=false; var st=load(), L=G.L, PR=A.pro, secs=Math.round(G.t);
  if(G.score>st.best) st.best=G.score;
  if(won){ var sr=(G.lives===3&&G.miss===0)?3:(G.lives>=2&&G.miss<=1?2:1), nb=null; if(L>=st.lv){ st.lv=L+1; st.wins++; BLADES.forEach(function(x){ if(x.lv&&x.lv===L) nb=x; }); } if(nb) st.blade=nb.k; A.save(KEY,st); if(PR) PR.stars(KEY,L,sr);
    A.sfx("win"); A.confetti&&A.confetti(); A.notify&&A.notify("success");
    setTimeout(function(){ if(!G||!G.cv||!document.body.contains(G.cv)) return; var o=A.over(G.wrap,"🎉 "+t(["Kya kaata hai!","Shandaar!","Phal-phal saaf!","Zabardast!"][L%4]),t("Level")+" "+L+" · "+G.score+" "+t("score")+" · ⏱ "+secs+"s"+(G.maxC>=3?" · 🔥 "+G.maxC+" combo":"")+(nb?" · 🔪 "+t("Nayi chaku mili!")+" "+t(nb.n):"")+(sr<3?" · "+t("3⭐: koi phal mat girao, bomb mat kaato"):""),null,
      [["⏭ "+t("Agla level"),"gold",function(){ if(body()) play(L+1); }],["📤 "+t("Dost ko challenge karo"),"",function(){ PR&&PR.share("Phal Kaato",L,sr); }],["🍉 "+t("Menu"),"",function(){ menu(); }]],st.wins); panel(o,"p_win"); PR&&PR.winStars(o,sr); },650); }
  else { A.save(KEY,st); A.sfx("fail"); setTimeout(function(){ if(!G||!G.cv||!document.body.contains(G.cv)) return; var o=A.over(G.wrap,"💔 "+t(G.lives<=0?"Bomb ne haraya!":G.miss>=3?"3 phal gir gaye!":"Samay khatam!"),G.score+" / "+G.C.need+" · "+t("Phir se try karo — tum kar loge 💪"),null,
      [["🔄 "+t("Level dobara"),"gold",function(){ play(L); }],["🍉 "+t("Menu"),"",function(){ menu(); }]]); panel(o,"p_over"); },650); } }
function panel(o,n){ try{ if(!o||!o.querySelector) return; var box=o.querySelector(".rmovb")||o.firstChild||o; var p=dspr(n,200,"pkpan"); box.insertBefore(p,box.firstChild); }catch(e){} }
function stop(){ if(!G) return; G.live=false; cancelAnimationFrame(G.raf); if(loop._r){ cancelAnimationFrame(loop._r); loop._r=0; } if(A.G&&A.G.stop===stop) A.G=null; }
window.addEventListener("resize",function(){ if(G&&G.live&&G.cv&&document.body.contains(G.cv)) size(); });
(function(){ var s=document.createElement("style"); s.textContent=
".pkw .rmbody{background:radial-gradient(120% 80% at 50% 0%,#7a2a12,#2a0d06 70%)}.pkhero{border-radius:18px;overflow:hidden;margin:4px 0 12px;box-shadow:0 8px 24px rgba(0,0,0,.35)}.pkhero img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.pkhero .rmemo{display:block;font-size:4rem;text-align:center;padding:18px 0}"+
".pksp{display:inline-block;background-repeat:no-repeat;flex:none}.pkpan{display:block;margin:0 auto 6px;filter:drop-shadow(0 6px 12px rgba(0,0,0,.45))}"+
".pkhow{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}.pkhow div{text-align:center;padding:8px 2px;border-radius:12px;background:rgba(255,255,255,.07);display:flex;flex-direction:column;align-items:center;gap:4px}.pkhow div.lk .pksp{filter:grayscale(1) brightness(.6)}.pkhow small{font-size:.66rem;opacity:.9;line-height:1.15}"+
".pkbl{margin:10px 0;padding:10px;border-radius:14px;background:rgba(255,255,255,.06)}.pkblr{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:8px}.pkbi{border:1.5px solid rgba(255,255,255,.15);background:rgba(0,0,0,.25);color:#fff;border-radius:12px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:4px}.pkbi.on{border-color:#ffd60a;box-shadow:0 0 0 2px rgba(255,214,10,.35)}.pkbi.lock{opacity:.5}.pkbi.lock .pksp{filter:grayscale(1)}.pkbi small{font-size:.66rem}"+
".pktop{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-weight:800}.pksc{font-size:1.15rem}.pklv{font-size:.85rem;letter-spacing:1px}.pktm.low{color:#ff5b5b}"+
".pkbar{height:8px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:8px}.pkbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#22c55e,#ffd60a);transition:width .2s}"+
".pkmd{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 4px}.pkmb{display:flex;align-items:center;gap:8px;text-align:left;border:0;border-radius:16px;padding:10px;color:#fff;box-shadow:0 6px 16px rgba(0,0,0,.3)}.pkm_zen{background:linear-gradient(135deg,#0f766e,#14532d)}.pkm_arc{background:linear-gradient(135deg,#7c2d12,#9d174d)}.pkmb i{font-style:normal;font-size:1.8rem}.pkmb span{display:flex;flex-direction:column;gap:2px;min-width:0}.pkmb b{font-size:1rem}.pkmb small{font-size:.66rem;opacity:.85;line-height:1.2}.pkmb em{font-style:normal;font-size:.7rem;color:#ffe08a;font-weight:800}"+
".pkcw{flex:1;min-height:0;position:relative;display:flex;justify-content:center}.pkcv{touch-action:none;display:block;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.4)}";
document.head.appendChild(s); })();
A.games.phal={open:function(){ menu(); },
  shop:function(box,done){ var st=load(), row=el("div","pkblr");
    BLADES.forEach(function(x){ var open=bladeOpen(x,st), c=el("button","pkbi"+(st.blade===x.k?" on":"")+(open?"":" lock")); c.type="button"; c.appendChild(dspr(x.tr,54));
      c.appendChild(el("small",null,open?(st.blade===x.k?"✅ ":"")+t(x.n):"🪙 "+bladeCost(x)));
      c.addEventListener("click",function(){ if(open){ var s2=load(); s2.blade=x.k; A.save(KEY,s2); A.haptic(); if(done) done(); return; } buyBlade(x,done); }); row.appendChild(c); });
    box.appendChild(row); box.appendChild(el("p","mut small",t("Level")+" 20 / 40 / 60 / 80 "+t("par free")+" · "+t("ya")+" 🪙")); },
  _t:{cfg:cfgT,cfgM:cfgM,endM:endM,get G(){ return G; },play:play,cut:cut,upd:upd,draw:draw,end:end,throwOne:throwOne,segHit:segHit}};
})();
