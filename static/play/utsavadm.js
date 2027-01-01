/* ──────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ────────────────────────────────────────────────────────────── */
/* 🛠 ASB Utsav admin (v0) — Admin Panel → 🎉 Event (aane wale tyohaar, form, preview, Start / Band) aur 📢 → 📰 Posters. */
(function(){
"use strict";
var B=window.ASBG&&ASBG.ut; if(!B||ASBG.utadm) return;
var U=B.ui, A={d:null};
function mk(tag,cls,txt){ var n=document.createElement(tag); if(cls) n.className=cls; if(txt!=null) n.textContent=txt; return n; }
function rm(n){ if(n&&n.parentNode) n.parentNode.removeChild(n); }
function aop(op,a){ return B.aop(op,a||{}); }
function toast(m){ B.toast(m); }
function res(x,then){ if(x&&x.ok){ toast(x.msg||"✅ Ho gaya"); if(then) then(x); } else toast("⚠️ "+((x&&x.error)||"Kuch gadbad hui")); }
function inp(type,ph,val){ var i=mk("input","inp"); i.type=type; if(ph) i.placeholder=ph; if(val!=null) i.value=val; return i; }
function lab(t,node,hint){ var w=mk("label","ua-f"); w.appendChild(mk("span",null,t)); w.appendChild(node); if(hint) w.appendChild(mk("small",null,hint)); return w; }
function tick(t,on){ var l=mk("label","ua-tk"), c=document.createElement("input"); c.type="checkbox"; c.checked=!!on; l.appendChild(c); l.appendChild(document.createTextNode(" "+t)); l._c=c; return l; }
function chips(list,val,onPick){ var w=mk("div","ua-ch"); list.forEach(function(it){ var b=mk("button",it[0]===val?"on":"",it[1]); b.type="button"; b.dataset.v=it[0];
  b.addEventListener("click",function(){ B.haptic(); [].forEach.call(w.children,function(x){ x.classList.toggle("on",x===b); }); w._v=it[0]; onPick&&onPick(it[0]); }); w.appendChild(b); }); w._v=val; return w; }
function N(n){ try{ return Number(n||0).toLocaleString("en-IN"); }catch(e){ return String(n); } }
function ms(s){ var m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s||""); if(!m) return 0; return Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5])-19800000; }
function pretty(s){ if(!s) return "—"; var t=ms(s); try{ return new Date(t).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit",timeZone:"Asia/Kolkata"}); }catch(e){ return s.replace("T"," "); } }
var FXN={confetti:"🎊 Confetti",taare:"✨ Taare",barf:"❄️ Barf",phool:"🌼 Phool",gubbare:"🎈 Gubbare",aatish:"🎆 Aatishbaazi",rang:"🎨 Rang",lantern:"🏮 Lantern",patang:"🪁 Patang",diya:"🪔 Diye"};
var TAN={chamak:"✨ Chamak",uchhal:"⤴️ Uchhal",ghoom:"🔄 3D ghoom",lahar:"〰️ Lahar",neon:"💡 Neon",type:"⌨️ Typing"};
var RFN={coins:"🪙 Sikke barsein",gift:"🎁 Gift box khule",chest:"💎 Khazana khule"};
var ACN={event:"🎉 Event page",khadaan:"⛏ Khadaan",giveaway:"🏆 Giveaway",freerecharge:"📱 Free Recharge",games:"🎮 Games",tasks:"✅ Tasks",refer:"👥 Refer",wallet:"💰 Wallet",daily:"📅 Daily Bonus",url:"🔗 Koi bhi link"};
var PH={draft:["📝 Draft","#94a3b8"],live:["🟢 Chal raha","#22c55e"],soon:["⏰ Jaldi shuru","#f59e0b"],ended:["✅ Khatam","#64748b"]};
var CSS=".ua-row{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.ua-row:last-child{border-bottom:0}"+
".ua-row img{width:74px;height:46px;object-fit:cover;border-radius:10px;flex:none;background:#111}.ua-row .nm{flex:1;min-width:0}.ua-row .nm b{display:block;font-size:.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
".ua-row .nm small{display:block;color:var(--muted);font-size:.74rem;margin-top:2px}.ua-row .btn{width:auto;flex:none}"+
".ua-ph{display:inline-block;font-size:.66rem;font-weight:900;padding:3px 8px;border-radius:99px;color:#fff;margin-right:6px;vertical-align:1px}"+
".ua-acts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}.ua-acts .btn{width:auto;flex:1 1 30%;min-width:96px}"+
".ua-st{font-size:.76rem;color:var(--muted);margin:6px 0 0;line-height:1.5}"+
".ua-rep{white-space:pre-wrap;font-size:.76rem;background:var(--surface2);border-radius:12px;padding:10px;margin-top:8px;color:var(--muted)}"+
".ua-frm{padding:12px 14px calc(env(safe-area-inset-bottom,0px) + 90px);max-width:640px;margin:0 auto}"+
".ua-frm h4{margin:18px 0 8px;font-size:.98rem}.ua-frm h4:first-child{margin-top:4px}"+
".ua-f{display:block;margin:0 0 10px}.ua-f>span{display:block;font-size:.78rem;font-weight:800;margin:0 0 5px;color:var(--muted)}.ua-f>small{display:block;font-size:.7rem;color:var(--muted);margin-top:4px}"+
".ua-f .inp{width:100%;min-width:0;box-sizing:border-box}.ua-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}"+
".ua-ch{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 10px}.ua-ch button{min-height:38px;padding:0 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font-weight:700;font-size:.82rem}"+
".ua-ch button.on{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 22%,transparent);box-shadow:0 0 0 2px color-mix(in srgb,var(--gold) 30%,transparent)}"+
".ua-tk{display:flex;align-items:center;gap:8px;min-height:40px;font-size:.86rem;font-weight:700}.ua-tk input{width:20px;height:20px;accent-color:var(--gold)}"+
".ua-md{position:relative;border-radius:16px;overflow:hidden;background:#111;aspect-ratio:9/12;max-height:360px;margin:0 0 8px}.ua-md img,.ua-md video{width:100%;height:100%;object-fit:cover;display:block}"+
".ua-md canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.ua-md .ttl{position:absolute;left:0;right:0;bottom:16px;text-align:center;font-size:1.5rem;padding:0 10px}"+
".ua-md .bdg{position:absolute;top:10px;left:10px;background:rgba(0,0,0,.6);color:#fff;border-radius:10px;padding:4px 9px;font-size:.72rem;font-weight:800}"+
".ua-cols{display:flex;gap:10px;margin:0 0 10px}.ua-cols input{width:54px;height:44px;border:0;border-radius:12px;padding:0;background:none}"+
".ua-bar{position:fixed;left:0;right:0;bottom:0;z-index:80;display:flex;gap:8px;padding:10px 12px calc(env(safe-area-inset-bottom,0px) + 10px);background:linear-gradient(transparent,var(--bg) 30%)}.ua-bar .btn{flex:1}"+
".ua-est{font-size:.76rem;color:var(--muted);background:var(--surface2);border-radius:12px;padding:9px 11px;margin:0 0 10px;line-height:1.5}"+
".ua-po{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.ua-po:last-child{border-bottom:0}.ua-po .th{width:54px;height:68px;border-radius:10px;object-fit:cover;background:#111;flex:none}"+
".ua-po .nm{flex:1;min-width:0}.ua-po .nm b{display:block;font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ua-po .nm small{display:block;font-size:.72rem;color:var(--muted)}"+
".ua-po .bt{display:flex;flex-wrap:wrap;gap:6px;width:100%;padding-left:64px;box-sizing:border-box}.ua-po .bt .btn{width:auto;min-width:36px;padding:6px 8px}"+
".ua-pv{aspect-ratio:16/10;max-height:230px}"+
".ua-gn{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}.ua-gn .ua-bad,.ua-gn .ua-wait{font-size:.7rem;line-height:1.3;font-weight:800}.ua-wait{color:#fde68a}"+
".ua-md .bdg.bad{top:auto;bottom:10px;left:10px;right:10px;background:rgba(190,24,60,.9);line-height:1.4;white-space:normal}.ua-bad{display:block;color:#fda4af!important;font-weight:800;margin-top:3px}"+
".ua-steps{position:sticky;top:0;z-index:5;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:8px 0 10px;margin:0 0 6px;background:var(--bg)}.ua-steps::-webkit-scrollbar{display:none}"+
".ua-steps button{flex:none;min-height:36px;padding:0 12px;border-radius:99px;border:1px solid var(--line);background:var(--surface2);color:var(--muted);font-weight:800;font-size:.78rem;white-space:nowrap}"+
".ua-steps button.on{color:#1a1030;background:linear-gradient(180deg,#ffe680,#ffb300);border-color:#ffb300}.ua-steps button.ok{color:var(--text);border-color:rgba(34,197,94,.5)}"+
".ua-hint{font-size:.78rem;color:var(--muted);line-height:1.45;margin:0 0 10px}"+
".ua-gal{display:flex;flex-direction:column;gap:8px}.ua-gr{display:flex;align-items:center;gap:8px;padding:8px;border-radius:14px;background:var(--surface2);border:1px solid var(--line)}"+
".ua-gr .th{width:52px;height:64px;border-radius:10px;object-fit:cover;background:#111;flex:none}.ua-gr .inp{flex:1;min-width:0}.ua-gr .bt{display:flex;gap:5px;flex:none}.ua-gr .bt .btn{width:auto;min-width:36px;padding:6px 8px}"+
".ua-box{border:1px solid var(--line);border-radius:16px;padding:12px;margin:6px 0 12px;background:var(--surface2)}.ua-box>b{display:block;font-size:.92rem}.ua-box>small{display:block;font-size:.74rem;color:var(--muted);margin:3px 0 10px;line-height:1.4}"+
".ua-more{margin:8px 0 10px;border:1px solid var(--line);border-radius:14px;padding:10px 12px}.ua-more summary{font-weight:800;font-size:.86rem;cursor:pointer}.ua-more[open] summary{margin-bottom:10px}"+
".ua-sum{border:1px solid var(--line);border-radius:16px;overflow:hidden;margin:4px 0 12px}.ua-sr{display:flex;gap:10px;justify-content:space-between;padding:10px 12px;border-bottom:1px solid var(--line);font-size:.82rem}"+
".ua-sr:last-child{border-bottom:0}.ua-sr span{color:var(--muted);flex:none}.ua-sr b{text-align:right;min-width:0;overflow:hidden;text-overflow:ellipsis}";
try{ var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st); }catch(e){}

function rawMedia(u){ u=String(u||"");   /* v0: share wale link (Drive / Dropbox / GitHub / YouTube) bhi seedhe photo ki tarah */
  if(/\/m\/[A-Za-z0-9]+\/?$/.test(u)) return u.replace(/\/$/,"")+"/raw";
  var m=/drive\.google\.com\/(?:file\/d\/|open\?(?:.*&)?id=|uc\?(?:.*&)?id=)([A-Za-z0-9_-]{10,})/.exec(u); if(m) return "https://drive.google.com/thumbnail?id="+m[1]+"&sz=w1600";
  if(/^https?:\/\/(www\.)?dropbox\.com\//i.test(u)){ var d=u.replace(/([?&])dl=0(&|$)/,"$1raw=1$2"); return /[?&](raw|dl)=1(&|$)/.test(d)?d:d+(d.indexOf("?")>=0?"&":"?")+"raw=1"; }
  m=/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i.exec(u); if(m) return "https://raw.githubusercontent.com/"+m[1]+"/"+m[2]+"/"+m[3];
  m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(u); if(m) return "https://i.ytimg.com/vi/"+m[1]+"/hqdefault.jpg";
  return u; }
/* v0 (Asad: "banner wali image nahi aa rahi, link lagaye hain"): bahar ka link (Drive / Telegram post / ChatGPT / imgbb…) ->
   server asli photo laakar apne paas save kar leta hai — fir wo hamesha aur jaldi khulti hai */
var FIXED={};     /* ek baar khule page me har poster ek hi baar */
function ownLink(u){ try{ var x=new URL(u,location.href); return x.origin===location.origin||/\/m\/[A-Za-z0-9]+(\/raw)?\/?$/.test(x.pathname); }catch(e){ return true; } }
function grabLink(u,cb){ u=String(u||"").trim(); if(!/^https?:\/\//i.test(u)||ownLink(u)||!B.grab){ cb({ok:true,url:u,same:1}); return; }
  toast("⏳ Link se photo la raha hu…"); B.grab(u).then(function(r){ cb(r&&r.ok&&r.url?r:{ok:false,error:(r&&r.error)||"Link se photo nahi aayi — Upload karo"}); }); }
function grabDone(it,r){ delete it.busy; if(r.ok&&!r.same){ it.u=r.url; it.k=r.kind==="video"?"video":"photo"; delete it.bad; toast("✅ Photo apne server par save — ab hamesha jaldi khulegi"); }
  else if(!r.ok){ it.bad=r.error; toast("⚠️ "+r.error); } }
function artUrl(a,p){ return "/brand/ev_"+(a||"cu")+"_"+p+".webp?v=1"; }

/* ---------------------------------------------------------------- 🎉 Event tab */
function events(bd){
  bd.textContent=""; bd.appendChild(U.empty("Loading…"));
  aop("ut_list").then(function(x){
    bd.textContent=""; if(!x||!x.ok){ bd.appendChild(U.empty((x&&x.error)||"Error")); return; } A.d=x;
    var c1=U.card("hero"); c1.appendChild(mk("h3",null,"🎉 Mere events"));
    if(!x.events.length) c1.appendChild(mk("p","mut small","Abhi koi event nahi — neeche tyohaar chuno, form khud bhar jayega."));
    x.events.forEach(function(e){ c1.appendChild(evRow(e,bd)); });
    bd.appendChild(c1);
    var c2=U.card(); c2.appendChild(mk("h3",null,"📅 Aane wale tyohaar"));
    c2.appendChild(mk("p","mut small","Tap karo → date, tasveer, rang aur effect pehle se bhare milenge. Photo dekho, inaam set karo, 🚀 Start."));
    x.presets.forEach(function(p){ var r=mk("div","ua-row"), im=new Image(); im.src=artUrl(p.art,"ban"); im.alt=""; r.appendChild(im);
      var nm=mk("div","nm"); nm.appendChild(mk("b",null,p.emoji+" "+p.name)); nm.appendChild(mk("small",null,p.start?(pretty(p.start)+" → "+pretty(p.end)):(p.k==="custom"?"Apni marzi ka event — rang, effect, title sab aap chuno":"Date khud chuno")));
      r.appendChild(nm); r.appendChild(U.B("Banao","sm gold",function(){ form(null,p,bd); })); c2.appendChild(r); });
    bd.appendChild(c2);
    var c3=U.card(); c3.appendChild(mk("h3",null,"ℹ️ Kaise chalta hai"));
    ["Event ke points user ki 'event kamai' me jama hote hain — end date par apne aap wallet me.","Top list ko inaam, bache redeem code aapko Telegram par, baaki event data apne aap delete.",
     "Event ka apna link: asbrewards.online/event/… — kahin bhi share karo.","📰 Posters: 📢 Broadcast tab me."].forEach(function(t){ c3.appendChild(mk("p","mut small","• "+t)); });
    bd.appendChild(c3);
  });
}
function evRow(e,bd){
  var w=mk("div"); w.style.cssText="padding:10px 0;border-bottom:1px solid var(--line)";
  var r=mk("div","ua-row"); r.style.borderBottom="0"; r.style.padding="0"; var im=new Image(); im.alt="";
  im.src=e.media&&e.mtype==="photo"?rawMedia(e.media):artUrl(e.art,"ban"); r.appendChild(im);
  var nm=mk("div","nm"), ph=PH[e.phase]||PH.draft, b=mk("b"); var pill=mk("span","ua-ph",ph[0]); pill.style.background=ph[1]; b.appendChild(pill); b.appendChild(document.createTextNode(e.title)); nm.appendChild(b);
  nm.appendChild(mk("small",null,pretty(e.start)+" → "+pretty(e.end))); r.appendChild(nm); w.appendChild(r);
  var s=e.st||{}; w.appendChild(mk("p","ua-st","👥 "+N(s.users)+" log · 🎁 "+N(s.claims)+" tohfe · 🔍 "+N(s.hunts)+" hunt · 👥 "+N(s.refs)+" dost · 🎟 "+N(s.codes)+" code · 💰 "+N(s.pts)+" pts"+(e.budget?" / budget "+N(e.budget):"")));
  var a=mk("div","ua-acts");
  if(e.phase!=="ended") a.appendChild(U.B("✏️ Badlo","sm",function(){ form(e,null,bd); }));
  a.appendChild(U.B("👁 Dekho","sm",function(){ preview(fromRow(e)); }));
  a.appendChild(U.B("🔗 Link","sm",function(){ B.copy(e.link,"✅ Event link copy"); }));
  if(e.phase==="live"||e.phase==="soon") a.appendChild(U.B(e.phase==="live"?"⏹ Band karo":"⏸ Roko","sm",function(btn){
    if(!confirm(e.phase==="live"?"Event abhi band karna hai? Sabki kamai wallet me chali jayegi.":"Event rokna hai? (draft me wapas)")) return; btn.disabled=true;
    aop("ut_act",{id:e._id,do:"stop"}).then(function(x){ res(x,function(){ setTimeout(function(){ events(bd); },e.phase==="live"?1500:0); }); btn.disabled=false; }); }));
  if(e.phase==="draft"||e.phase==="ended"||e.phase==="soon") a.appendChild(U.B("🗑","sm",function(btn){ if(!confirm("Ye event hatana hai?")) return; btn.disabled=true;
    aop("ut_act",{id:e._id,do:"delete"}).then(function(x){ res(x,function(){ events(bd); }); btn.disabled=false; }); }));
  w.appendChild(a);
  if(e.report) w.appendChild(mk("div","ua-rep",e.report));
  return w;
}
function presetOf(k){ return ((A.d&&A.d.presets)||[]).filter(function(p){ return p.k===k; })[0]||{}; }
function fromRow(e){ var p=presetOf(e.kind), rw=e.rw||{}, pt=rw.pts||{}, cd=rw.codes||{}, lk=rw.link||{};
  return {id:e._id,kind:e.kind,title:e.title,sub:e.sub,start:ms(e.start),end:ms(e.end),media:e.media||"",mtype:e.mtype||"",art:e.art||p.art,item:p.item,item_n:p.item_n,gw:p.gw,
    greet:p.greet||["",""],emoji:p.emoji,look:e.look||{c:p.c,fx:p.fx,ta:p.ta},rules:e.rules||[],
    rw:{once:pt.once|0,daily:pt.daily|0,hunt:pt.hunt|0,ref:pt.ref|0,top:pt.top||[],fx:pt.fx||"coins",x2:!!pt.x2,codes:{on:!!cd.on,label:cd.label||"",mode:cd.mode||"first",left:(cd.n|0)-((e.st||{}).codes|0)},link:{on:!!lk.on,label:lk.label||"",url:lk.url||""},over:false},
    link:e.link}; }
function preview(ev){ if(!ASBG.utm){ toast("Thoda ruko…"); return; } ASBG.utm.preview(ev,{pts:120,days:[],x2:[],today:false,once:false,day:"",hunt:{found:[0,2],spots:[],tok:[],on:ev.rw.hunt>0,done:false},code:"",refs:2}); }

/* ---------------------------------------------------------------- form — v0: 5 aasan step (Asad: "samajh nahi aa raha tha") */
var PLN={home_top:"🏠 Home upar",home_mid:"🏠 Home beech me",home_end:"🏠 Home neeche",earn:"💰 Kamao",drops:"⚡ Drops",top:"🏆 Top",me:"👤 Profile"};
function multi(list,vals,onCh){ var w=mk("div","ua-ch"); w._v=vals.slice(); list.forEach(function(it){ var b=mk("button",vals.indexOf(it[0])>=0?"on":"",it[1]); b.type="button";
  b.addEventListener("click",function(){ var k=w._v.indexOf(it[0]); if(k>=0){ if(w._v.length>1) w._v.splice(k,1); } else w._v.push(it[0]); b.classList.toggle("on",w._v.indexOf(it[0])>=0); if(onCh) onCh(w._v); }); w.appendChild(b); }); return w; }
function form(e,p,bd){
  var x=A.d||{}, isNew=!e, pr=p||presetOf(e.kind), rw=(e&&e.rw)||{}, pt=rw.pts||{daily:20,once:0,hunt:30,ref:50,top:[500,300,200,100,100],fx:"coins",x2:true,adb:10,stamp:100,stamp_n:5}, cd=rw.codes||{}, lk=rw.link||{};
  var ext=(e&&e.ext)||{teaser:true,start_line:true,chan:true,lastday:true}, look=(e&&e.look)||{c:pr.c,fx:pr.fx,ta:pr.ta}, hh=(e&&e.hh)||{on:false,a:"20:00",b:"21:00",x:2};
  var w=B.screen("uafrm"); var hd=mk("div","cphead"); var bk=mk("button","cpbk","‹"); bk.type="button"; bk.addEventListener("click",function(){ w._close(); }); hd.appendChild(bk);
  hd.appendChild(mk("b",null,isNew?"🎉 Naya event":"✏️ Event badlo")); w.appendChild(hd);
  var f=mk("div","ua-frm"); w.appendChild(f);
  var gal0=((e&&e.gal)||[]).slice(); if(!gal0.length&&e&&e.media) gal0=[{u:e.media,k:e.mtype||"photo"}];
  var st={kind:(e&&e.kind)||pr.k||"custom",gal:gal0,c:(look.c||pr.c||["#ffd23f","#ffffff","#8b5cf6"]).slice(),fx:look.fx||"confetti",ta:look.ta||"chamak",rfx:pt.fx||"coins",place:((e&&e.place)||["home_top"]).slice()};
  /* live preview (hamesha upar): pehli photo / video + effect + title animation */
  var md=mk("div","ua-md ua-pv"); f.appendChild(md);
  var steps=mk("div","ua-steps"), SN=["🎨 Naam","📅 Kab + kahan","🖼 Photo","🎁 Inaam","🚀 Start"], sec=[]; f.appendChild(steps);
  SN.forEach(function(n,k){ var b=mk("button",null,(k+1)+". "+n); b.type="button"; b.addEventListener("click",function(){ show(k); }); steps.appendChild(b); var d=mk("div","ua-sec"); f.appendChild(d); sec.push(d); });
  var cur=0;
  function show(k){ cur=Math.max(0,Math.min(sec.length-1,k)); sec.forEach(function(d,i){ d.hidden=i!==cur; }); md.hidden=!(cur===0||cur===2); [].forEach.call(steps.children,function(b,i){ b.classList.toggle("on",i===cur); b.classList.toggle("ok",i<cur); });
    try{ steps.children[cur].scrollIntoView({inline:"center",block:"nearest"}); }catch(e_){} prevB.style.visibility=cur?"visible":"hidden"; nextB.hidden=cur>=sec.length-1; goB.hidden=cur<sec.length-1; if(drB) drB.hidden=cur<sec.length-1;
    if(cur===sec.length-1) summary(); w.scrollTo?w.scrollTo(0,0):0; }
  /* ---- 1. naam + animation */
  var s1=sec[0];
  s1.appendChild(mk("p","ua-hint","Tyohaar chuno — naam, rang aur animation apne aap bhar jayenge. Phir jo chaho badlo, upar live dikhega."));
  var kc=chips((x.presets||[]).map(function(q){ return [q.k,q.emoji+" "+q.name]; }),st.kind,function(k){ var q=presetOf(k); st.kind=k;
    if(isNew||confirm("Is tyohaar ka naam / rang / effect bhar du?")){ ti.value=q.title||ti.value; su.value=q.sub||su.value; if(q.start){ d1.value=q.start; d2.value=q.end; }
      st.c=(q.c||st.c).slice(); st.fx=q.fx||st.fx; st.ta=q.ta||st.ta; colsPaint(); mark(fxc,st.fx); mark(tac,st.ta); }
    look_(); est(); });
  s1.appendChild(kc);
  var ti=inp("text","Jaise: Republic Day Utsav 🇮🇳",(e&&e.title)||pr.title||""); ti.maxLength=60; s1.appendChild(lab("✏️ Event ka naam (bada, animation ke saath)",ti));
  var tac=chips((x.ta||Object.keys(TAN)).map(function(k){ return [k,TAN[k]||k]; }),st.ta,function(v){ st.ta=v; look_(); }); s1.appendChild(lab("✨ Naam ki animation",tac));
  var su=inp("text","Chhoti line — jaise: Roz tohfa, roz inaam",(e&&e.sub)||pr.sub||""); su.maxLength=90; s1.appendChild(lab("Neeche ki chhoti line",su));
  var fxc=chips((x.fx||Object.keys(FXN)).map(function(k){ return [k,FXN[k]||k]; }),st.fx,function(v){ st.fx=v; look_(); }); s1.appendChild(lab("🎆 Peeche ka effect",fxc));
  var cw=mk("div","ua-cols"); var ci=[0,1,2].map(function(i){ var c=inp("color","",st.c[i]); c.addEventListener("input",function(){ st.c[i]=c.value; look_(); }); cw.appendChild(c); return c; });
  function colsPaint(){ ci.forEach(function(c,i){ c.value=st.c[i]; }); }
  s1.appendChild(lab("🎨 3 rang",cw));
  function mark(w_,v){ w_.querySelectorAll("button").forEach(function(b){ b.classList.toggle("on",b.dataset.v===v); }); }
  /* ---- 2. kab + kahan */
  var s2=sec[1];
  var d1=inp("datetime-local","",(e&&e.start)||pr.start||""), d2=inp("datetime-local","",(e&&e.end)||pr.end||"");
  s2.appendChild(lab("▶ Shuru (IST)",d1)); s2.appendChild(lab("⏹ Khatam (IST)",d2));
  if(pr.k&&["eid","ramzan","bakrid","holi","diwali"].indexOf(pr.k)>=0) s2.appendChild(mk("p","ua-hint","ℹ️ Chaand / panchang wale din 1 din aage-peeche ho sakte hain — zarurat ho to date badal lo."));
  var plc=multi(Object.keys(PLN).filter(function(k){ return !x.places||x.places.indexOf(k)>=0; }).map(function(k){ return [k,PLN[k]]; }),st.place,function(v){ st.place=v.slice(); });
  s2.appendChild(lab("📍 Event card kahan dikhe (ek se zyada chun sakte ho)",plc,"Header ka 🎁 icon aur swagat popup hamesha dikhte hain"));
  /* ---- 3. photo / video (kai saare — slideshow) */
  var s3=sec[2];
  s3.appendChild(mk("p","ua-hint","Kai photo / video jodo — app me slideshow chalega. Khali chhodo = tyohaar ki apni tasveer."));
  var gl=mk("div","ua-gal"); s3.appendChild(gl);
  var fi=document.createElement("input"); fi.type="file"; fi.accept="image/*,video/*"; fi.style.display="none"; s3.appendChild(fi); var upTo=null;
  function kindOf(u,hint){ return /\.(mp4|webm|mov)(\?|$)/i.test(u||"")?"video":(hint||"photo"); }
  function galPaint(){ gl.textContent="";
    st.gal.forEach(function(g,i){ var r=mk("div","ua-gr"), th; if(g.k==="video"){ th=document.createElement("video"); th.muted=true; th.preload="metadata"; th.src=rawMedia(g.u); } else { th=new Image(); th.alt=""; th.src=rawMedia(g.u); }
      th.className="th"; r.appendChild(th); var li=inp("url","https://… ya bot ka /link",g.u); li.addEventListener("change",function(){ var v=li.value.trim(); if(!v){ st.gal.splice(i,1); } else { g.u=v; g.k=kindOf(v,g.k); delete g.bad; g.busy=1; grabLink(v,function(r_){ grabDone(g,r_); galPaint(); look_(); }); } galPaint(); look_(); });
      var nb=mk("div","ua-gn"); nb.appendChild(li); if(g.busy) nb.appendChild(mk("small","ua-wait","⏳ Photo la raha hu…")); else if(g.bad) nb.appendChild(mk("small","ua-bad","⚠️ "+g.bad));
      (function(nb_){ th.addEventListener("error",function(){ if(g.busy||nb_.querySelector(".ua-bad")) return; nb_.appendChild(mk("small","ua-bad","⚠️ Ye tasveer nahi khul rahi — ⬆️ Upload karo ya photo ka seedha link do")); }); })(nb);
      r.appendChild(nb); var bt=mk("div","bt");
      if(i>0) bt.appendChild(U.B("⬆","sm",function(){ var t_=st.gal[i-1]; st.gal[i-1]=g; st.gal[i]=t_; galPaint(); look_(); }));
      bt.appendChild(U.B("✕","sm",function(){ st.gal.splice(i,1); galPaint(); look_(); })); r.appendChild(bt); gl.appendChild(r); });
    if(!st.gal.length) gl.appendChild(mk("p","ua-hint","Abhi koi photo / video nahi — tyohaar ki tasveer dikhegi."));
    var ad=mk("div","ua-acts"); if(st.gal.length<8){ ad.appendChild(U.B("⬆️ Upload","sm gold",function(){ fi.click(); }));
      ad.appendChild(U.B("➕ Link jodo","sm",function(){ var v=prompt("Photo / video ka link — Drive, Telegram post, Instagram… kuch bhi (server photo apne paas save kar lega):",""); if(!v) return; v=v.trim(); var it={u:v,k:kindOf(v),busy:1}; st.gal.push(it); galPaint(); look_();
        grabLink(v,function(r_){ grabDone(it,r_); galPaint(); look_(); }); })); }
    ad.appendChild(mk("small","ua-hint",st.gal.length+"/8")); gl.appendChild(ad); upTo=ad.firstChild; }
  fi.addEventListener("change",function(){ var fl=fi.files&&fi.files[0]; if(!fl) return; if(fl.size>20*1024*1024){ toast("20MB se chhoti file"); return; }
    var ub=upTo; if(ub){ ub.disabled=true; ub.textContent="⬆️ 0%"; }
    B.upload(fl,function(p_){ if(ub) ub.textContent="⬆️ "+p_+"%"; }).then(function(r){ fi.value="";
      if(r&&r.ok&&r.url){ st.gal.push({u:r.url,k:/^video\//.test(fl.type)?"video":"photo"}); toast("✅ Upload ho gaya"); } else toast("⚠️ "+((r&&r.error)||"Upload nahi hua")); galPaint(); look_(); }); });
  galPaint();
  /* ---- 4. inaam */
  var s4=sec[3];
  s4.appendChild(mk("p","ua-hint","Points user ki event kamai me jama hote hain — event khatam hote hi wallet me (100 pts = ₹1). 0 = band."));
  var g1=mk("div","ua-2"); var pD=inp("number","0",pt.daily|0), pH=inp("number","0",pt.hunt|0), pR=inp("number","0",pt.ref|0), pA=inp("number","0",pt.adb==null?10:pt.adb|0), pO=inp("number","0",pt.once|0);
  g1.appendChild(lab("🎁 Roz tohfa",pD)); g1.appendChild(lab("🔍 5 cheezein dhundo",pH)); g1.appendChild(lab("📺 Roz ad bonus",pA)); g1.appendChild(lab("👥 Har naya dost",pR)); g1.appendChild(lab("🎉 Swagat (ek baar)",pO)); s4.appendChild(g1);
  var x2=tick("📺 Ad dekh kar 2x tohfa",pt.x2!==false); s4.appendChild(x2);
  var pT=inp("text","500, 300, 200, 100, 100",(pt.top||[]).join(", ")); s4.appendChild(lab("🏆 Top list inaam (1st, 2nd, 3rd…)",pT,"Comma se — 10 tak. Khali = Top list band"));
  var sb=mk("div","ua-box"); sb.appendChild(mk("b",null,"🎫 Stamp card")); sb.appendChild(mk("small",null,"Roz ke saare kaam (tohfa + dhundo + ad) poore = 1 stamp. Itne stamp = bada inaam."));
  var g2=mk("div","ua-2"); var pS=inp("number","0 = band",pt.stamp|0), pN=inp("number","5",pt.stamp_n||5); g2.appendChild(lab("Bada inaam (pts)",pS)); g2.appendChild(lab("Kitne stamp",pN)); sb.appendChild(g2); s4.appendChild(sb);
  var hb=mk("div","ua-box"); var hOn=tick("⏰ Happy Hour — roz is time inaam double",hh.on); hb.appendChild(hOn);
  var g3=mk("div","ua-2"); var hA=inp("time","",hh.a||"20:00"), hB=inp("time","",hh.b||"21:00"); g3.appendChild(lab("Se",hA)); g3.appendChild(lab("Tak",hB)); hb.appendChild(g3);
  var hX=chips([["2","2x"],["3","3x"]],String(hh.x||2)); hb.appendChild(hX); s4.appendChild(hb);
  var rfc=chips(Object.keys(RFN).map(function(k){ return [k,RFN[k]]; }),st.rfx,function(v){ st.rfx=v; }); s4.appendChild(lab("Inaam milte waqt animation",rfc));
  s4.appendChild(U.B("▶ Animation dekho","sm",function(){ if(window.UTFX) UTFX.reward(st.rfx,{amt:pD.value||20,label:"Preview",cols:st.c}); }));
  var es=mk("div","ua-est"); s4.appendChild(es);
  var more=mk("details","ua-more"); more.appendChild(mk("summary",null,"⚙️ Aur options — codes, link, rules, budget")); s4.appendChild(more);
  var cOn=tick("🎟 Redeem code bhi do",cd.on); more.appendChild(cOn);
  var cL=inp("text","Jaise: ₹10 Google Play",cd.label||""); cL.maxLength=40; more.appendChild(lab("Code ka naam",cL));
  var cT=U.ta("Har line me ek code",20000); cT.rows=4; cT.value=((e&&x.codes&&x.codes[e._id])||[]).join("\n"); more.appendChild(lab("Codes",cT,e?"Jo code user le chuke wo yahan nahi dikhte":"Ek user = ek code"));
  var cM=chips([["first","⚡ Pehle aao pehle pao"],["top","🏆 Top list walon ko (end par)"]],cd.mode||"first"); more.appendChild(cM);
  var lOn=tick("🔗 Event page par ek link button",lk.on); more.appendChild(lOn);
  var lg=mk("div","ua-2"); var lL=inp("text","Button ka naam",lk.label||""); lL.maxLength=30; var lU=inp("url","https://…",lk.url||""); lg.appendChild(lab("Naam",lL)); lg.appendChild(lab("Link",lU)); more.appendChild(lg);
  var rl=[0,1,2].map(function(i){ var r=inp("text",["Rule 1 — jaise: Roz aao, roz tohfa","Rule 2 — jaise: Chhupi cheezein dhundo","Rule 3 — jaise: Dost bulao, Top list me aao"][i],((e&&e.rules)||[])[i]||""); r.maxLength=90; more.appendChild(r); r.style.marginBottom="8px"; return r; });
  var bu=inp("number","0 = koi had nahi",(e&&e.budget)||""); more.appendChild(lab("💰 Kul points ki had (budget)",bu,"Had poori = tohfe band (Top list inaam alag)"));
  var eT=tick("⏰ 1 din pehle 'Kal se' (Home + channel)",ext.teaser), eS=tick("🤖 Bot /start me event ki line",ext.start_line), eC=tick("📢 Shuru hone par channel post",ext.chan), eL=tick("⏳ Aakhri din yaad dilao",ext.lastday);
  [eT,eS,eC,eL].forEach(function(n){ more.appendChild(n); });
  function est(){ var a=ms(d1.value), b=ms(d2.value), days=a&&b&&b>a?Math.max(1,Math.ceil((b-a)/86400000)):0, hx=hOn._c.checked?(+hX._v||+String(hh.x||2)):1;
    var per=(+pD.value||0)*days*(x2._c.checked?2:1)+(+pO.value||0)+(+pH.value||0)*days+(+pA.value||0)*days+(+pS.value||0);
    var top=(pT.value.match(/\d+/g)||[]).slice(0,10).reduce(function(s_,v){ return s_+(+v); },0);
    es.textContent="📊 "+days+" din · ek user zyada se zyada ≈ "+N(per)+" pts (₹"+(per/100).toFixed(2)+")"+(hx>1?" (Happy Hour me aur zyada)":"")+" + dost bonus · Top inaam "+N(top)+" pts · 1000 log ≈ ₹"+N(Math.round(per*10))+(+bu.value?" · budget ₹"+N(Math.round(+bu.value/100)):""); }
  [pD,pO,pH,pA,pS,pT,bu,d1,d2].forEach(function(n){ n.addEventListener("input",est); }); [x2,hOn].forEach(function(t_){ t_._c.addEventListener("change",est); }); hX.addEventListener("click",function(){ setTimeout(est,0); }); est();
  /* ---- 5. dekho + start */
  var s5=sec[4], sm_=mk("div","ua-sum"); s5.appendChild(sm_);
  var pvr=mk("div","ua-acts"); pvr.appendChild(U.B("👁 Event page dekho","sm",function(){ preview(pvObj()); })); pvr.appendChild(U.B("👁 Swagat popup","sm",function(){ ASBG.utm&&ASBG.utm.previewSwagat(pvObj()); })); s5.appendChild(pvr);
  s5.appendChild(mk("p","ua-hint","Event link: "+((e&&e.link)||((x.site||"https://asbrewards.online")+"/event/…"))));
  function summary(){ var o=collect(); sm_.textContent="";
    [["✏️ Naam",o.title||"—"],["✨ Animation",TAN[o.look.ta]||o.look.ta],["📅 Kab",pretty(o.start)+" → "+pretty(o.end)],["📍 Kahan",o.place.map(function(k){ return PLN[k]||k; }).join(", ")],
     ["🖼 Photo / video",o.gal.length?o.gal.length+" (slideshow)":"Tyohaar ki tasveer"],
     ["🎁 Inaam",["daily","hunt","adb","ref","once"].filter(function(k){ return o.rw.pts[k]>0; }).map(function(k){ return ({daily:"tohfa ",hunt:"dhundo ",adb:"ad ",ref:"dost ",once:"swagat "})[k]+o.rw.pts[k]; }).join(" · ")||"—"],
     ["🎫 Stamp",o.rw.pts.stamp>0?o.rw.pts.stamp_n+" stamp = "+o.rw.pts.stamp+" pts":"Band"],["⏰ Happy Hour",o.hh.on?o.hh.a+"–"+o.hh.b+" · "+o.hh.x+"x":"Band"]].forEach(function(r){
      var row=mk("div","ua-sr"); row.appendChild(mk("span",null,r[0])); row.appendChild(mk("b",null,r[1])); sm_.appendChild(row); }); }
  var scn=null;
  function look_(){ md.textContent=""; var q=presetOf(st.kind), m, g0=st.gal[0];
    if(g0&&g0.k==="video"){ m=document.createElement("video"); m.muted=true; m.autoplay=true; m.loop=true; m.setAttribute("playsinline",""); m.src=rawMedia(g0.u); }
    else { m=new Image(); m.alt=""; m.src=g0?rawMedia(g0.u):artUrl(q.art,"bg"); m.onerror=function(){ m.src=artUrl(q.art,"bg"); }; }
    md.appendChild(m); var cv=mk("canvas"); md.appendChild(cv); var tt=mk("div","ttl"); md.appendChild(tt); md.appendChild(mk("span","bdg","👁 Live"+(st.gal.length>1?" · "+st.gal.length+" slide":"")));
    try{ scn&&scn.stop(); }catch(e_){} if(window.UTFX){ UTFX.title(tt,ti.value||q.title||"Event",st.ta,st.c); scn=UTFX.scene(cv,st.fx,st.c,{density:.8}); } }
  ti.addEventListener("input",function(){ var tt=md.querySelector(".ttl"); if(tt&&window.UTFX) UTFX.title(tt,ti.value,st.ta,st.c); });
  function collect(){ var top=(pT.value.match(/\d+/g)||[]).slice(0,10).map(Number), g=st.gal.filter(function(z){ return z.u; }).slice(0,8).map(function(z){ return {u:z.u,k:z.k}; });
    var o={kind:st.kind,title:ti.value.trim(),sub:su.value.trim(),start:d1.value,end:d2.value,media:g[0]?g[0].u:"",mtype:g[0]?g[0].k:"",gal:g,place:st.place.slice(),
      hh:{on:hOn._c.checked,a:hA.value||"20:00",b:hB.value||"21:00",x:+(hX._v||hh.x||2)},look:{c:st.c.slice(),fx:st.fx,ta:st.ta},
      rules:rl.map(function(r){ return r.value.trim(); }),budget:+bu.value||0,
      rw:{pts:{daily:+pD.value||0,once:+pO.value||0,hunt:+pH.value||0,ref:+pR.value||0,adb:+pA.value||0,stamp:+pS.value||0,stamp_n:+pN.value||5,top:top,fx:st.rfx,x2:x2._c.checked},
          codes:{on:cOn._c.checked,label:cL.value.trim(),mode:cM._v||"first",list:cT.value},link:{on:lOn._c.checked,label:lL.value.trim(),url:lU.value.trim()}},
      ext:{teaser:eT._c.checked,start_line:eS._c.checked,chan:eC._c.checked,lastday:eL._c.checked}};
    if(e) o._id=e._id; return o; }
  function pvObj(){ var o=collect(), q=presetOf(o.kind), n=(o.rw.codes.list.match(/\S+/g)||[]).length, days=Math.max(1,Math.ceil(((ms(o.end)||Date.now()+3*86400000)-(ms(o.start)||Date.now()))/86400000));
    return {id:"preview",kind:o.kind,title:o.title||q.title,sub:o.sub,start:ms(o.start)||Date.now(),end:ms(o.end)||Date.now()+3*86400000,media:o.media,mtype:o.mtype,gal:o.gal,place:o.place,hh:o.hh,art:q.art,item:q.item,item_n:q.item_n,gw:q.gw,
      greet:q.greet||["",""],emoji:q.emoji,look:o.look,rules:o.rules,rw:{once:o.rw.pts.once,daily:o.rw.pts.daily,hunt:o.rw.pts.hunt,ref:o.rw.pts.ref,adb:o.rw.pts.adb,stamp:o.rw.pts.stamp,stamp_n:Math.min(o.rw.pts.stamp_n||5,days),top:o.rw.pts.top,fx:o.rw.pts.fx,x2:o.rw.pts.x2,
      codes:{on:o.rw.codes.on,label:o.rw.codes.label,mode:o.rw.codes.mode,left:n},link:{on:o.rw.link.on&&/^https:\/\//.test(o.rw.link.url),label:o.rw.link.label,url:o.rw.link.url},over:false},link:""}; }
  var bar=mk("div","ua-bar"); w.appendChild(bar);
  var prevB=U.B("‹ Pichhla","",function(){ show(cur-1); }), nextB=U.B("Aage ›","gold",function(){ if(cur===0&&ti.value.trim().length<2){ toast("Event ka naam likho"); ti.focus(); return; } if(cur===1&&(!d1.value||!d2.value)){ toast("Shuru aur khatam ki date chuno"); return; } show(cur+1); });
  bar.appendChild(prevB); bar.appendChild(nextB);
  function save(go,btn){ var o=collect(); if(o.title.length<2){ toast("Event ka naam likho"); show(0); ti.focus(); return; } if(!o.start||!o.end){ toast("Shuru aur khatam ki date chuno"); show(1); return; }
    if(go&&!confirm("🚀 Event "+(ms(o.start)<=Date.now()?"abhi":"time par")+" shuru karna hai?\n"+pretty(o.start)+" → "+pretty(o.end))) return;
    if(st.gal.some(function(z){ return z.busy; })){ toast("⏳ Photo abhi aa rahi hai — 2 sec ruko, fir dabao"); return; }
    btn.disabled=true; aop("ut_save",{ev:o,go:go}).then(function(r){ btn.disabled=false; res(r,function(){ w._close(); events(bd); }); }); }
  var isLive=e&&(e.phase==="live"||e.phase==="soon"), drB=null;
  if(!isLive){ drB=U.B("💾 Draft","",function(b){ save(false,b); }); bar.appendChild(drB); }
  var goB=U.B(isLive?"💾 Update":"🚀 Start","gold",function(b){ save(true,b); }); bar.appendChild(goB);
  function boot_(){ look_(); }
  if(window.UTFX) boot_(); else { var tries=0; (function wt(){ if(window.UTFX||++tries>40){ boot_(); return; } setTimeout(wt,100); })();
    var sc=document.createElement("script"); sc.src=B.src.fx; sc.async=true; document.head.appendChild(sc); }
  show(0);
}

/* ---------------------------------------------------------------- 📰 Posters */
function posters(c){
  var host=c; function draw(x){ host.textContent=""; host.appendChild(mk("h3",null,"📰 Posters (Mini App khulte hi)"));
    host.appendChild(mk("p","mut small","Free Fire jaise — app khulte hi swipe wale posters. User 'Aaj mat dikhao' se din bhar chhupa sakta hai; naya poster phir dikhega. Event chal raha ho to uska poster apne aap sabse pehle."));
    var ps=x.posters||[]; if(!ps.length) host.appendChild(mk("p","mut small","Abhi koi poster nahi."));
    ps.forEach(function(p,i){ var r=mk("div","ua-po"), im; if(p.mtype==="video"){ im=document.createElement("video"); im.muted=true; im.preload="metadata"; im.src=rawMedia(p.media); } else { im=new Image(); im.alt=""; im.src=/\/m\//.test(p.media)?rawMedia(p.media):p.media; }
      im.className="th"; r.appendChild(im);
      var nm=mk("div","nm"); nm.appendChild(mk("b",null,(p.on?"🟢 ":"⏸ ")+(p.title||ACN[p.act]||p.act)));
      nm.appendChild(mk("small",null,"Tap → "+(ACN[p.act]||p.act)+(p.act==="url"?" ("+String(p.url).replace(/^https:\/\//,"").slice(0,28)+")":"")));
      nm.appendChild(mk("small",null,({all:"👥 Sab",new:"🆕 Naye user",old:"👴 Purane user"})[p.aud||"all"]+(p.start||p.end?" · "+(p.start?pretty(p.start):"abhi")+" → "+(p.end?pretty(p.end):"hamesha"):"")));
      nm.appendChild(mk("small",null,"👁 "+N(p.views)+" dekhe · 👆 "+N(p.taps)+" tap")); r.appendChild(nm);
      if(im.tagName==="IMG") im.addEventListener("error",function(){ nm.appendChild(mk("small","ua-bad","⚠️ Tasveer nahi khul rahi — ✏️ Badlo dabao aur photo Upload karo")); });
      var bt=mk("div","bt");
      function act(d){ return function(b){ b.disabled=true; aop("ut_po_act",{id:p.id,do:d}).then(function(y){ res(y,reload); }); }; }
      if(i>0) bt.appendChild(U.B("⬆","sm",act("up"))); if(i<ps.length-1) bt.appendChild(U.B("⬇","sm",act("down")));
      bt.appendChild(U.B(p.on?"⏸ Band":"▶ Chalu","sm",act(p.on?"off":"on"))); bt.appendChild(U.B("✏️ Badlo","sm",function(){ edit(p); }));
      bt.appendChild(U.B("🗑","sm",function(b){ if(!confirm("Poster hatana hai?")) return; act("del")(b); })); r.appendChild(bt); host.appendChild(r); });
    var ar=mk("div","ua-acts"); ar.appendChild(U.B("➕ Naya poster","sm gold",function(){ edit(null); })); ar.appendChild(U.B("👁 Dekho","sm",function(){ ASBG.utm&&ASBG.utm.posters(); })); host.appendChild(ar); }
  /* v0: purane poster jinki photo bahar ke link par hai (Drive / ChatGPT / Telegram…) — apne aap apne server par save, Asad ko kuch nahi karna */
  function fixOld(ps){ var todo=(ps||[]).filter(function(p){ return p.mtype!=="video"&&/^https?:\/\//i.test(p.media||"")&&!ownLink(p.media)&&!FIXED[p.id]; });
    if(!todo.length||!B.grab) return;
    (function next(k){ if(k>=todo.length) return; var p=todo[k]; FIXED[p.id]=1;
      B.grab(p.media).then(function(r){ if(!(r&&r.ok&&r.url)){ next(k+1); return; }
        aop("ut_po_save",{po:{id:p.id,media:r.url,mtype:r.kind==="video"?"video":"photo",title:p.title||"",act:p.act,url:p.url||"",aud:p.aud||"all",start:p.start||"",end:p.end||"",on:!!p.on}})
          .then(function(y){ if(y&&y.ok){ toast("✅ Poster “"+(p.title||"photo")+"” ki photo ab apne server par — jaldi khulegi"); reload(); } else next(k+1); }); }); })(0); }
  function reload(){ aop("ut_list").then(function(x){ if(x&&x.ok){ A.d=x; draw(x); fixOld(x.posters); } }); }
  function edit(p){
    var w=B.screen("uapo"); var hd=mk("div","cphead"); var bk=mk("button","cpbk","‹"); bk.type="button"; bk.addEventListener("click",function(){ w._close(); }); hd.appendChild(bk);
    hd.appendChild(mk("b",null,p?"✏️ Poster badlo":"➕ Naya poster")); w.appendChild(hd); var f=mk("div","ua-frm"); w.appendChild(f);
    var st={media:(p&&p.media)||"",mtype:(p&&p.mtype)||"photo"};
    var md=mk("div","ua-md"); md.style.aspectRatio="4/5"; f.appendChild(md);
    function show(){ md.textContent=""; if(st.busy) md.appendChild(mk("span","bdg","⏳ Photo la raha hu…")); if(!st.media){ md.appendChild(mk("span","bdg","Photo / video chuno (4:5 sabse achha)")); return; } var m;
      if(st.bad) md.appendChild(mk("span","bdg bad","⚠️ "+st.bad));
      if(st.mtype==="video"){ m=document.createElement("video"); m.muted=true; m.autoplay=true; m.loop=true; m.setAttribute("playsinline",""); m.src=rawMedia(st.media); } else { m=new Image(); m.alt=""; m.src=/\/m\//.test(st.media)?rawMedia(st.media):st.media; }
      m.addEventListener("error",function(){ if(st.busy||st.bad) return; md.appendChild(mk("span","bdg bad","⚠️ Ye tasveer nahi khul rahi — ⬆️ Upload karo ya seedha photo ka link do (.jpg / .png / .webp)")); }); md.appendChild(m); }
    show();
    var mi=inp("url","Photo / video link — bot /link wala bhi",st.media); f.appendChild(lab("Link",mi));
    mi.addEventListener("change",function(){ var v=mi.value.trim(); st.media=v; st.mtype=/\.(mp4|webm|mov)(\?|$)/i.test(v)?"video":"photo"; st.bad=""; if(v) st.busy=1; show();
      if(v) grabLink(v,function(r_){ if(mi.value.trim()!==v) return; var it={u:v}; grabDone(it,r_); st.busy=0; if(r_.ok&&!r_.same){ st.media=it.u; st.mtype=it.k; mi.value=it.u; } else if(!r_.ok) st.bad=r_.error; show(); }); });
    var fi=document.createElement("input"); fi.type="file"; fi.accept="image/*,video/*"; fi.style.display="none"; f.appendChild(fi);
    var upb=U.B("⬆️ Upload karo","sm",function(){ fi.click(); }); f.appendChild(upb);
    fi.addEventListener("change",function(){ var fl=fi.files&&fi.files[0]; if(!fl) return; if(fl.size>20*1024*1024){ toast("20MB se chhoti file"); return; } upb.disabled=true;
      B.upload(fl,function(x_){ upb.textContent="⬆️ "+x_+"%"; }).then(function(r){ upb.disabled=false; upb.textContent="⬆️ Upload karo"; fi.value="";
        if(r&&r.ok&&r.url){ st.media=r.url; st.mtype=/^video\//.test(fl.type)?"video":"photo"; mi.value=r.url; show(); } else toast("⚠️ "+((r&&r.error)||"Upload nahi hua")); }); });
    var ti=inp("text","Chhoti line (optional) — poster ke neeche",(p&&p.title)||""); ti.maxLength=60; f.appendChild(lab("Title",ti));
    var ac=chips(Object.keys(ACN).map(function(k){ return [k,ACN[k]]; }),(p&&p.act)||"event",function(v){ uw.hidden=v!=="url"; }); f.appendChild(lab("Tap karne par kya khule",ac));
    var uu=inp("url","https://…",(p&&p.url)||""), uw=lab("Link",uu); uw.hidden=((p&&p.act)||"event")!=="url"; f.appendChild(uw);
    var au=chips([["all","👥 Sab"],["new","🆕 Naye (7 din)"],["old","👴 Purane"]],(p&&p.aud)||"all"); f.appendChild(lab("Kisko dikhe",au));
    var g=mk("div"), a1=inp("datetime-local","",(p&&p.start)||""), a2=inp("datetime-local","",(p&&p.end)||""); g.appendChild(lab("Kab se (optional)",a1)); g.appendChild(lab("Kab tak (optional)",a2)); f.appendChild(g);
    var on=tick("Chalu",!p||p.on); f.appendChild(on);
    var bar=mk("div","ua-bar"); w.appendChild(bar);
    bar.appendChild(U.B("💾 Save","gold",function(b){ if(!st.media){ toast("Pehle photo / video daalo"); return; } if(st.busy){ toast("⏳ Photo abhi aa rahi hai — 2 sec ruko"); return; } b.disabled=true;
      aop("ut_po_save",{po:{id:p?p.id:"",media:st.media,mtype:st.mtype,title:ti.value.trim(),act:ac._v||"event",url:uu.value.trim(),aud:au._v||"all",start:a1.value,end:a2.value,on:on._c.checked}})
        .then(function(r){ b.disabled=false; res(r,function(){ w._close(); reload(); }); }); }));
  }
  if(A.d){ draw(A.d); fixOld(A.d.posters); } else reload();
}

ASBG.utadm={events:events,posters:posters};
})();
