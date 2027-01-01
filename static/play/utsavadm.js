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
".ua-po .bt{display:flex;flex-wrap:wrap;gap:6px;width:100%;padding-left:64px;box-sizing:border-box}.ua-po .bt .btn{width:auto;min-width:36px;padding:6px 8px}";
try{ var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st); }catch(e){}

function rawMedia(u){ return /\/m\/[A-Za-z0-9]+\/?$/.test(u||"")?String(u).replace(/\/$/,"")+"/raw":u; }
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

/* ---------------------------------------------------------------- form */
function form(e,p,bd){
  var x=A.d||{}, isNew=!e, pr=p||presetOf(e.kind), rw=(e&&e.rw)||{}, pt=rw.pts||{daily:20,once:0,hunt:30,ref:50,top:[500,300,200,100,100],fx:"coins",x2:true}, cd=rw.codes||{}, lk=rw.link||{};
  var ext=(e&&e.ext)||{teaser:true,start_line:true,chan:true,lastday:true}, look=(e&&e.look)||{c:pr.c,fx:pr.fx,ta:pr.ta};
  var w=B.screen("uafrm"); var hd=mk("div","cphead"); var bk=mk("button","cpbk","‹"); bk.type="button"; bk.addEventListener("click",function(){ w._close(); }); hd.appendChild(bk);
  hd.appendChild(mk("b",null,isNew?"🎉 Naya event":"✏️ Event badlo")); w.appendChild(hd);
  var f=mk("div","ua-frm"); w.appendChild(f);
  var st={kind:(e&&e.kind)||pr.k||"custom",media:(e&&e.media)||"",mtype:(e&&e.mtype)||"",c:(look.c||pr.c||["#ffd23f","#ffffff","#8b5cf6"]).slice(),fx:look.fx||"confetti",ta:look.ta||"chamak",rfx:pt.fx||"coins"};
  /* tyohaar */
  f.appendChild(mk("h4",null,"1. Tyohaar"));
  var kc=chips((x.presets||[]).map(function(q){ return [q.k,q.emoji+" "+q.name]; }),st.kind,function(k){ var q=presetOf(k); st.kind=k;
    if(isNew||confirm("Is tyohaar ke rang / effect / title bhar du?")){ ti.value=q.title||ti.value; su.value=q.sub||su.value; if(q.start){ s1.value=q.start; s2.value=q.end; }
      st.c=(q.c||st.c).slice(); st.fx=q.fx||st.fx; st.ta=q.ta||st.ta; colsPaint(); fxc.querySelectorAll("button").forEach(function(b){ b.classList.toggle("on",b.dataset.v===st.fx); }); tac.querySelectorAll("button").forEach(function(b){ b.classList.toggle("on",b.dataset.v===st.ta); }); }
    look_(); est(); });
  f.appendChild(kc);
  var ti=inp("text","Title (Home par dikhega)",(e&&e.title)||pr.title||""); ti.maxLength=60; f.appendChild(lab("Title",ti));
  var su=inp("text","Chhoti line",(e&&e.sub)||pr.sub||""); su.maxLength=90; f.appendChild(lab("Neeche ki line",su));
  var d2=mk("div"); var s1=inp("datetime-local","",(e&&e.start)||pr.start||""), s2=inp("datetime-local","",(e&&e.end)||pr.end||"");
  d2.appendChild(lab("Shuru (IST)",s1)); d2.appendChild(lab("Khatam (IST)",s2)); f.appendChild(d2);
  if(pr.k&&["eid","ramzan","bakrid","holi","diwali"].indexOf(pr.k)>=0) f.appendChild(mk("small","mut","ℹ️ Chaand / panchang wale din 1 din aage-peeche ho sakte hain — zarurat ho to date badal lo."));
  /* photo */
  f.appendChild(mk("h4",null,"2. Tasveer / video"));
  var md=mk("div","ua-md"); f.appendChild(md);
  var mi=inp("url","Photo / video link (bot /link wala bhi chalega)",st.media); f.appendChild(lab("Link",mi,"Khali = tyohaar ki apni tasveer"));
  var fi=document.createElement("input"); fi.type="file"; fi.accept="image/*,video/*"; fi.style.display="none"; f.appendChild(fi);
  var mr=mk("div","ua-acts"); var upb=U.B("⬆️ Upload","sm",function(){ fi.click(); }); mr.appendChild(upb);
  mr.appendChild(U.B("↺ Tyohaar wali tasveer","sm",function(){ st.media=""; st.mtype=""; mi.value=""; look_(); })); f.appendChild(mr);
  fi.addEventListener("change",function(){ var fl=fi.files&&fi.files[0]; if(!fl) return; if(fl.size>20*1024*1024){ toast("20MB se chhoti file"); return; }
    upb.disabled=true; upb.textContent="⬆️ 0%";
    B.upload(fl,function(p_){ upb.textContent="⬆️ "+p_+"%"; }).then(function(r){ upb.disabled=false; upb.textContent="⬆️ Upload"; fi.value="";
      if(r&&r.ok&&r.url){ st.media=r.url; st.mtype=/^video\//.test(fl.type)?"video":"photo"; mi.value=r.url; look_(); toast("✅ Upload ho gaya"); } else toast("⚠️ "+((r&&r.error)||"Upload nahi hua")); }); });
  mi.addEventListener("change",function(){ st.media=mi.value.trim(); st.mtype=/\.(mp4|webm|mov)(\?|$)/i.test(st.media)?"video":(st.media?"photo":""); look_(); });
  /* look */
  f.appendChild(mk("h4",null,"3. Rang, effect, title animation"));
  var cw=mk("div","ua-cols"); var ci=[0,1,2].map(function(i){ var c=inp("color","",st.c[i]); c.addEventListener("input",function(){ st.c[i]=c.value; look_(); }); cw.appendChild(c); return c; });
  function colsPaint(){ ci.forEach(function(c,i){ c.value=st.c[i]; }); }
  f.appendChild(lab("3 rang",cw));
  var fxc=chips((x.fx||Object.keys(FXN)).map(function(k){ return [k,FXN[k]||k]; }),st.fx,function(v){ st.fx=v; look_(); }); f.appendChild(lab("Effect",fxc));
  var tac=chips((x.ta||Object.keys(TAN)).map(function(k){ return [k,TAN[k]||k]; }),st.ta,function(v){ st.ta=v; look_(); }); f.appendChild(lab("Title animation",tac));
  var scn=null;
  function look_(){ md.textContent=""; var q=presetOf(st.kind), m;
    if(st.media&&st.mtype==="video"){ m=document.createElement("video"); m.muted=true; m.autoplay=true; m.loop=true; m.setAttribute("playsinline",""); m.src=rawMedia(st.media); }
    else { m=new Image(); m.alt=""; m.src=st.media?rawMedia(st.media):artUrl(q.art,"bg"); m.onerror=function(){ m.src=artUrl(q.art,"bg"); }; }
    md.appendChild(m); var cv=mk("canvas"); md.appendChild(cv); var tt=mk("div","ttl"); md.appendChild(tt); md.appendChild(mk("span","bdg","👁 Live preview"));
    try{ scn&&scn.stop(); }catch(e_){} if(window.UTFX){ UTFX.title(tt,ti.value||q.title||"Event",st.ta,st.c); scn=UTFX.scene(cv,st.fx,st.c,{density:.8}); } }
  ti.addEventListener("input",function(){ var tt=md.querySelector(".ttl"); if(tt&&window.UTFX) UTFX.title(tt,ti.value,st.ta,st.c); });
  /* inaam */
  f.appendChild(mk("h4",null,"4. Inaam"));
  f.appendChild(mk("p","mut small","Points user ki event kamai me jama hote hain — event khatam hote hi wallet me (100 pts = ₹1). 0 = band."));
  var g1=mk("div","ua-2"); var pD=inp("number","0",pt.daily|0), pO=inp("number","0",pt.once|0), pH=inp("number","0",pt.hunt|0), pR=inp("number","0",pt.ref|0);
  g1.appendChild(lab("🎁 Roz tohfa",pD)); g1.appendChild(lab("🎉 Ek baar (swagat)",pO)); g1.appendChild(lab("🔍 5 cheezein dhundo (roz)",pH)); g1.appendChild(lab("👥 Har naya dost",pR)); f.appendChild(g1);
  var pT=inp("text","500, 300, 200, 100, 100",(pt.top||[]).join(", ")); f.appendChild(lab("🏆 Top list inaam (1st, 2nd, 3rd…)",pT,"Comma se — 10 tak. Khali = Top list band"));
  var rfc=chips(Object.keys(RFN).map(function(k){ return [k,RFN[k]]; }),st.rfx,function(v){ st.rfx=v; }); f.appendChild(lab("Inaam milte waqt animation",rfc));
  f.appendChild(U.B("▶ Animation dekho","sm",function(){ if(window.UTFX) UTFX.reward(st.rfx,{amt:pD.value||20,label:"Preview",cols:st.c}); }));
  var x2=tick("📺 Ad dekh kar 2x tohfa (Mini App)",pt.x2!==false); f.appendChild(x2);
  f.appendChild(mk("h4",null,"5. Redeem codes"));
  var cOn=tick("Redeem code bhi do",cd.on); f.appendChild(cOn);
  var cL=inp("text","Jaise: ₹10 Google Play",cd.label||""); cL.maxLength=40; f.appendChild(lab("Code ka naam",cL));
  var cT=U.ta("Har line me ek code",20000); cT.rows=5; cT.value=((e&&x.codes&&x.codes[e._id])||[]).join("\n"); f.appendChild(lab("Codes (jo abhi kisi ko nahi mile)",cT,e?"Jo code user le chuke wo yahan nahi dikhte — wo unke 🔔 me hain":"Ek user = ek code"));
  var cM=chips([["first","⚡ Pehle aao pehle pao"],["top","🏆 Top list walon ko (end par)"]],cd.mode||"first"); f.appendChild(cM);
  f.appendChild(mk("h4",null,"6. Link button"));
  var lOn=tick("Event page par ek link button",lk.on); f.appendChild(lOn);
  var lg=mk("div","ua-2"); var lL=inp("text","Button ka naam",lk.label||""); lL.maxLength=30; var lU=inp("url","https://…",lk.url||""); lg.appendChild(lab("Naam",lL)); lg.appendChild(lab("Link",lU)); f.appendChild(lg);
  f.appendChild(mk("h4",null,"7. Rules (3 line)"));
  var rl=[0,1,2].map(function(i){ var r=inp("text",["Jaise: Roz aao, roz tohfa","Jaise: Chhupi cheezein dhundo","Jaise: Dost bulao, Top list me aao"][i],((e&&e.rules)||[])[i]||""); r.maxLength=90; f.appendChild(r); r.style.marginBottom="8px"; return r; });
  f.appendChild(mk("h4",null,"8. Budget"));
  var bu=inp("number","0 = koi had nahi",(e&&e.budget)||""); f.appendChild(lab("Kul points ki had",bu,"Had poori = tohfe band (Top list inaam alag)"));
  var es=mk("div","ua-est"); f.appendChild(es);
  function est(){ var a=ms(s1.value), b=ms(s2.value), days=a&&b&&b>a?Math.max(1,Math.ceil((b-a)/86400000)):0, per=(+pD.value||0)*days*(pt.x2!==false&&x2._c.checked?2:1)+(+pO.value||0)+(+pH.value||0)*days;
    var top=(pT.value.match(/\d+/g)||[]).slice(0,10).reduce(function(s,v){ return s+(+v); },0);
    es.textContent="📊 "+days+" din · ek user zyada se zyada ≈ "+N(per)+" pts (₹"+(per/100).toFixed(2)+") + dost bonus · Top inaam "+N(top)+" pts · 100 log ≈ ₹"+N(Math.round(per)+0)+" · 1000 log ≈ ₹"+N(Math.round(per*10))+(+bu.value?" · budget ₹"+N(Math.round(+bu.value/100)):""); }
  [pD,pO,pH,pT,bu,s1,s2].forEach(function(n){ n.addEventListener("input",est); }); x2._c.addEventListener("change",est); est();
  f.appendChild(mk("h4",null,"9. Extra"));
  var eT=tick("⏰ 1 din pehle 'Kal se' (Home + channel)",ext.teaser), eS=tick("🤖 Bot /start me event ki line",ext.start_line), eC=tick("📢 Shuru hone par channel post",ext.chan), eL=tick("⏳ Aakhri din yaad dilao",ext.lastday);
  [eT,eS,eC,eL].forEach(function(n){ f.appendChild(n); });
  f.appendChild(mk("p","mut small","Event link: "+((e&&e.link)||((x.site||"https://asbrewards.online")+"/event/…"))));
  function collect(){ var top=(pT.value.match(/\d+/g)||[]).slice(0,10).map(Number);
    var o={kind:st.kind,title:ti.value.trim(),sub:su.value.trim(),start:s1.value,end:s2.value,media:st.media,mtype:st.mtype,look:{c:st.c.slice(),fx:st.fx,ta:st.ta},
      rules:rl.map(function(r){ return r.value.trim(); }),budget:+bu.value||0,
      rw:{pts:{daily:+pD.value||0,once:+pO.value||0,hunt:+pH.value||0,ref:+pR.value||0,top:top,fx:st.rfx,x2:x2._c.checked},
          codes:{on:cOn._c.checked,label:cL.value.trim(),mode:cM._v||"first",list:cT.value},link:{on:lOn._c.checked,label:lL.value.trim(),url:lU.value.trim()}},
      ext:{teaser:eT._c.checked,start_line:eS._c.checked,chan:eC._c.checked,lastday:eL._c.checked}};
    if(e) o._id=e._id; return o; }
  function pvObj(){ var o=collect(), q=presetOf(o.kind), n=(o.rw.codes.list.match(/\S+/g)||[]).length;
    return {id:"preview",kind:o.kind,title:o.title||q.title,sub:o.sub,start:ms(o.start)||Date.now(),end:ms(o.end)||Date.now()+3*86400000,media:o.media,mtype:o.mtype,art:q.art,item:q.item,item_n:q.item_n,gw:q.gw,
      greet:q.greet||["",""],emoji:q.emoji,look:o.look,rules:o.rules,rw:{once:o.rw.pts.once,daily:o.rw.pts.daily,hunt:o.rw.pts.hunt,ref:o.rw.pts.ref,top:o.rw.pts.top,fx:o.rw.pts.fx,x2:o.rw.pts.x2,
      codes:{on:o.rw.codes.on,label:o.rw.codes.label,mode:o.rw.codes.mode,left:n},link:{on:o.rw.link.on&&/^https:\/\//.test(o.rw.link.url),label:o.rw.link.label,url:o.rw.link.url},over:false},link:""}; }
  var pvr=mk("div","ua-acts"); pvr.appendChild(U.B("👁 Event page","sm",function(){ preview(pvObj()); })); pvr.appendChild(U.B("👁 Swagat","sm",function(){ ASBG.utm&&ASBG.utm.previewSwagat(pvObj()); })); f.appendChild(pvr);
  var bar=mk("div","ua-bar"); w.appendChild(bar);
  function save(go,btn){ var o=collect(); if(o.title.length<2){ toast("Title likho"); ti.focus(); return; } if(!o.start||!o.end){ toast("Shuru aur khatam ki date chuno"); return; }
    if(go&&!confirm("🚀 Event "+(ms(o.start)<=Date.now()?"abhi":"time par")+" shuru karna hai?\n"+pretty(o.start)+" → "+pretty(o.end))) return;
    btn.disabled=true; aop("ut_save",{ev:o,go:go}).then(function(r){ btn.disabled=false; res(r,function(){ w._close(); events(bd); }); }); }
  var isLive=e&&(e.phase==="live"||e.phase==="soon");
  if(!isLive) bar.appendChild(U.B("💾 Draft","",function(b){ save(false,b); }));
  bar.appendChild(U.B(isLive?"💾 Update":"🚀 Start","gold",function(b){ save(true,b); }));
  function boot_(){ look_(); }
  if(window.UTFX) boot_(); else { var tries=0; (function wt(){ if(window.UTFX||++tries>40){ boot_(); return; } setTimeout(wt,100); })();
    var sc=document.createElement("script"); sc.src=B.src.fx; sc.async=true; document.head.appendChild(sc); }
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
      var bt=mk("div","bt");
      function act(d){ return function(b){ b.disabled=true; aop("ut_po_act",{id:p.id,do:d}).then(function(y){ res(y,reload); }); }; }
      if(i>0) bt.appendChild(U.B("⬆","sm",act("up"))); if(i<ps.length-1) bt.appendChild(U.B("⬇","sm",act("down")));
      bt.appendChild(U.B(p.on?"⏸":"▶","sm",act(p.on?"off":"on"))); bt.appendChild(U.B("✏️","sm",function(){ edit(p); }));
      bt.appendChild(U.B("🗑","sm",function(b){ if(!confirm("Poster hatana hai?")) return; act("del")(b); })); r.appendChild(bt); host.appendChild(r); });
    var ar=mk("div","ua-acts"); ar.appendChild(U.B("➕ Naya poster","sm gold",function(){ edit(null); })); ar.appendChild(U.B("👁 Dekho","sm",function(){ ASBG.utm&&ASBG.utm.posters(); })); host.appendChild(ar); }
  function reload(){ aop("ut_list").then(function(x){ if(x&&x.ok){ A.d=x; draw(x); } }); }
  function edit(p){
    var w=B.screen("uapo"); var hd=mk("div","cphead"); var bk=mk("button","cpbk","‹"); bk.type="button"; bk.addEventListener("click",function(){ w._close(); }); hd.appendChild(bk);
    hd.appendChild(mk("b",null,p?"✏️ Poster badlo":"➕ Naya poster")); w.appendChild(hd); var f=mk("div","ua-frm"); w.appendChild(f);
    var st={media:(p&&p.media)||"",mtype:(p&&p.mtype)||"photo"};
    var md=mk("div","ua-md"); md.style.aspectRatio="4/5"; f.appendChild(md);
    function show(){ md.textContent=""; if(!st.media){ md.appendChild(mk("span","bdg","Photo / video chuno (4:5 sabse achha)")); return; } var m;
      if(st.mtype==="video"){ m=document.createElement("video"); m.muted=true; m.autoplay=true; m.loop=true; m.setAttribute("playsinline",""); m.src=rawMedia(st.media); } else { m=new Image(); m.alt=""; m.src=/\/m\//.test(st.media)?rawMedia(st.media):st.media; } md.appendChild(m); }
    show();
    var mi=inp("url","Photo / video link — bot /link wala bhi",st.media); f.appendChild(lab("Link",mi));
    mi.addEventListener("change",function(){ st.media=mi.value.trim(); st.mtype=/\.(mp4|webm|mov)(\?|$)/i.test(st.media)?"video":"photo"; show(); });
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
    bar.appendChild(U.B("💾 Save","gold",function(b){ if(!st.media){ toast("Pehle photo / video daalo"); return; } b.disabled=true;
      aop("ut_po_save",{po:{id:p?p.id:"",media:st.media,mtype:st.mtype,title:ti.value.trim(),act:ac._v||"event",url:uu.value.trim(),aud:au._v||"all",start:a1.value,end:a2.value,on:on._c.checked}})
        .then(function(r){ b.disabled=false; res(r,function(){ w._close(); reload(); }); }); }));
  }
  if(A.d) draw(A.d); else reload();
}

ASBG.utadm={events:events,posters:posters};
})();
