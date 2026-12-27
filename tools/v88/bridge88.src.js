/* ================= v88 (Asad): bridge — loading ke 2 button, ek call me sab data, roz ka "sab ek saath" popup band ================= */
(function(){try{
  window.__noAajSheet=true;            /* sab kaam ek saath wala popup band — ab v88.js har 2 min me EK cheez dikhata hai */
  var W88={}, WITH=["squad","quest","post_mile","post_feed"], CACHE=/^\/api\/(squad|quest|post\/mile|post\/feed)$/;
  var appDone=false, appRes=null, appWait=new Promise(function(r){ appRes=r; });
  setTimeout(function(){ appDone=true; if(appRes) appRes(); },7000);      /* app ka jawab der se aaye to bhi kuch na atke */
  var _a88=api;
  api=function(path,extra){
    var p=String(path||"");
    if(p==="/api/app"){
      var ex={}; try{ for(var k0 in (extra||{})) ex[k0]=extra[k0]; }catch(e){}
      if(!ex["with"]) ex["with"]=WITH;
      var pr=_a88.call(this,path,ex);
      try{ pr.then(function(d){ if(d&&d._with){ var now=Date.now(); for(var k in d._with) W88[k]={t:now,v:d._with[k]}; } appDone=true; if(appRes) appRes(); }).catch(function(){ appDone=true; if(appRes) appRes(); }); }catch(e){}
      return pr;
    }
    var key="";
    if(p==="/api/squad"&&(!extra||!extra.op||extra.op==="me")) key="squad";
    else if(p==="/api/quest"&&(!extra||!extra.claim)) key="quest";
    else if(p==="/api/post/mile") key="post_mile";
    else if(p==="/api/post/feed"&&(!extra||((!extra.sort||extra.sort==="new")&&!(+extra.skip)))) key="post_feed";
    if(key&&W88[key]&&Date.now()-W88[key].t<20000) return Promise.resolve(W88[key].v);   /* abhi /api/app ke saath aa chuka */
    if(key&&!appDone){ var self=this, args=arguments;                       /* app ka pehla jawab aane do — usi me ye bhi aata hai */
      return appWait.then(function(){ if(W88[key]&&Date.now()-W88[key].t<20000) return W88[key].v; return _a88.apply(self,args); }); }
    if(!CACHE.test(p)&&p!=="/api/state") W88={};              /* koi kaam hua — agli baar taaza */
    return _a88.apply(this,arguments);
  };
  /* v89: login hote hi agli baar takda "Swagat hai" animation (website reload ke baad) */
  try{ var _ss89=saveSession; saveSession=function(d){ var r=_ss89.apply(this,arguments); if(r){ try{ sessionStorage.setItem("asb_welc",String((d&&d.name)||"1").slice(0,30)); }catch(e){} } return r; }; }catch(e){}
  /* v88: Google button kabhi kat'ta nahi — dabba jitna chauda ho utna hi bane */
  try{ var _gb88=gButton; gButton=function(host,cb){
      try{ var pw=0, pn=host&&host.parentNode; if(pn){ var cs=getComputedStyle(pn); pw=pn.getBoundingClientRect().width-parseFloat(cs.paddingLeft||0)-parseFloat(cs.paddingRight||0); }
        var w=Math.floor(Math.min(400,Math.max(200,Math.min(pw||9999,window.innerWidth-48))));
        host.style.width=w+"px"; host.style.maxWidth="100%"; host.style.marginLeft=host.style.marginRight="auto"; }catch(e){}
      return _gb88.apply(this,arguments); }; }catch(e){}
  window.__asb88={
    S:S, go:function(x){ try{ go(x); }catch(e){} }, t:function(s){ try{ return t(s); }catch(e){ return s; } },
    aaj:function(){ try{ return aajItems(S.data)||[]; }catch(e){ return []; } },
    aajOpen:function(){ try{ aajSheet(S.data,false); }catch(e){} },
    haptic:function(k){ try{ haptic(k); }catch(e){} }, toast:function(m){ try{ toast(m); }catch(e){} },
    reload:function(){ try{ S.lastLoad=0; load(); }catch(e){} },
    inTG:inTG, lang:function(){ return S.lang; },
    games:function(){ try{ var seen={}; return OGAMES.filter(function(g){ if(g.hide||!g.ic||seen[g.n]) return false; seen[g.n]=1; return true; }).map(function(g){ return {n:t(g.n),ic:g.ic,k:g.k,e:g.e}; }); }catch(e){ return []; } }
  };
  window.__asbEnter=function(b){
    var X=window.__x88; if(!X||!X.active) return false;
    if(!S.data){   /* data abhi nahi aaya: loading par hi ruko (sab kuch loading ke andar) — galti aaye to hato */
      b.__ent=0; setTimeout(function(){ if(S.loadErr&&!S.data){ try{ X.kill(); }catch(e){} } },80); return true; }
    try{ var u=(tg&&tg.initDataUnsafe&&tg.initDataUnsafe.user)||{}, me=S.data.me||{};
      var deep=/[?&](go|post|ref|v)=/.test(location.search)||!!(tg&&tg.initDataUnsafe&&tg.initDataUnsafe.start_param);
      X.ready({id:u.id||me.id||"", name:u.first_name||me.name||"", deep:deep}); return true; }catch(e){ return false; }
  };
}catch(e){}})();
