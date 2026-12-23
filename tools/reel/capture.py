# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""ASLI Mini App ke screenshots (reel ke phone ke andar yahi dikhte hain — drawing nahi).

static/index.html ko demo data (appshots/app.json) ke saath local chalata hai, har feature ke steps par screenshot leta hai
aur jis button par "tap" dikhana hai uski jagah (0..1) bhi likhta hai.  python3 capture.py redeem  ->  shots/redeem_1.png ...
"""
import json, os, re, subprocess, sys, time, socket
from pathlib import Path
from playwright.sync_api import sync_playwright

D = Path(__file__).resolve().parent
OUT = D / "shots"
PORT = 8899
VW, VH, DPR = 390, 726, 2          # reel phone screen ka ratio (632 x 1176, upar status bar)
TG = """window.Telegram={WebApp:{initData:'query_id=1&user=%7B%22id%22%3A1%7D&hash=x',initDataUnsafe:{user:{id:1,first_name:'Arsad'}},
platform:'android',version:'8.0',colorScheme:'dark',themeParams:{},isExpanded:true,viewportHeight:726,viewportStableHeight:726,
ready(){},expand(){},close(){},onEvent(){},offEvent(){},sendData(){},openLink(){},openTelegramLink(){},showAlert(m,c){c&&c()},showConfirm(m,c){c&&c(true)},
showPopup(p,c){c&&c('ok')},setHeaderColor(){},setBackgroundColor(){},setBottomBarColor(){},disableVerticalSwipes(){},enableClosingConfirmation(){},
HapticFeedback:{impactOccurred(){},notificationOccurred(){},selectionChanged(){}},BackButton:{show(){},hide(){},onClick(){},offClick(){}},
MainButton:{show(){},hide(){},setText(){},onClick(){},offClick(){},setParams(){}},CloudStorage:{getItem(k,c){c&&c(null,'')},setItem(k,v,c){c&&c(null,true)}}}};
try{localStorage.setItem('asb_lang','hi');localStorage.setItem('asb_onb','1');localStorage.setItem('asb_auto_enter','1');}catch(e){}window.__noDailySheet=1;"""

# har feature: steps -> {go: tab, js: code, scroll: text, tap: text-regex (jahan ungli dabegi), click: True = tap ke baad aage badho}
FLOWS = {
    "redeem": [{"go": "home", "tap": r"^Redeem karo$"},
               {"go": "me", "scroll": r"Redeem karo", "tap": r"Abhi redeem karo", "click": False},
               {"js": "__asb.showWithdraw(__asb.S.data.me,{})", "tap": None}],
    "entry": [{"go": "home", "tap": r"^Giveaway$"},
              {"go": "giveaway", "tap": r"Code wala video"},
              {"go": "giveaway", "fill": "ASB7K", "tap": r"Entry|Bhejo|pakki"}],
    "refer": [{"go": "refer", "tap": r"^Dost ko bhejo$"},
              {"go": "refer", "scroll": r"Kaise milta hai|Mere dost|Status", "tap": None}],
    "spin": [{"go": "home", "tap": r"^Bonus"},
             {"js": "document.querySelectorAll('.sheet-bg').forEach(e=>e.remove()); if(!document.querySelector('.wbg')) __asb.openWheel()", "tap": r"^BONUS|Ghumao|SPIN"}],
    "daily": [{"go": "daily", "tap": r"Check-in karo"},
              {"go": "daily", "scroll": r"streak", "tap": None}],
    "games": [{"go": "home", "tap": r"^Games$"},
              {"tap": None}],
    "creator": [{"go": "home", "tap": r"^Creator$"},
                {"tap": None}],
    "drops": [{"go": "drops", "tap": r"Drop kaise lein"},
              {"tap": None}],
    "tasks": [{"go": "earn", "tap": r"^Karo$"},
              {"go": "tasks", "tap": r"Task dekho"}],
}

FIND = """(re)=>{ const rx=new RegExp(re,'i'); const ok=e=>{ const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return r.width>4&&r.height>4&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.closest('#nav'); };
  const top=[...document.querySelectorAll('.sheet-bg,.cpw,.cr15,.rl15,.gi15,.wbg,.gmw,.gmp')].filter(ok).pop()||document;
  const c=[...top.querySelectorAll('button,a,[role=button],.tile,.gh15g,.card')].filter(e=>ok(e)&&rx.test((e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ')));
  c.sort((a,b)=>(a.innerText||'').length-(b.innerText||'').length); return c[0]||null; }"""


def wait_port(p, t=15):
    t0 = time.time()
    while time.time() - t0 < t:
        try:
            socket.create_connection(("127.0.0.1", p), .5).close(); return True
        except OSError:
            time.sleep(.2)
    return False


def capture(features=None):
    OUT.mkdir(exist_ok=True)
    srv = subprocess.Popen(["node", str(D / "appshots" / "server.js")], env=dict(os.environ, PORT=str(PORT)))
    meta = {}
    try:
        if not wait_port(PORT):
            raise RuntimeError("app server start nahi hua")
        with sync_playwright() as p:
            exe = os.environ.get("CHROME") or None
            b = p.chromium.launch(executable_path=exe, args=["--no-sandbox"]) if exe else p.chromium.launch()
            for key in (features or FLOWS):
                ctx = b.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=DPR, locale="en-IN")
                ctx.route(lambda u: not u.startswith(f"http://127.0.0.1:{PORT}"), lambda r: r.abort())
                ctx.add_init_script(TG)
                pg = ctx.new_page()
                pg.goto(f"http://127.0.0.1:{PORT}/", wait_until="load"); pg.wait_for_timeout(2600)
                pg.add_style_tag(content="#toast,.netbar,#updBar{display:none!important}*{caret-color:transparent}")
                pg.evaluate("document.querySelectorAll('.sheet-bg').forEach(e=>e.remove()); document.body.classList.remove('cplock','wlock')")
                shots = []
                for i, st in enumerate(FLOWS[key], 1):
                    if st.get("go"):
                        pg.evaluate("document.querySelectorAll('.sheet-bg').forEach(e=>e.remove())")
                        pg.evaluate(f"__asb.go({json.dumps(st['go'])})"); pg.wait_for_timeout(700)
                    if st.get("js"):
                        pg.evaluate(st["js"]); pg.wait_for_timeout(900)
                    if st.get("fill"):
                        pg.evaluate("(v)=>{ const i=[...document.querySelectorAll('input')].find(x=>x.getBoundingClientRect().width>0); if(i){ i.value=v; i.dispatchEvent(new Event('input',{bubbles:true})); } }", st["fill"])
                    if st.get("scroll"):
                        pg.evaluate("(re)=>{ const rx=new RegExp(re,'i'); const e=[...document.querySelectorAll('h2,h3,h4,b,summary,button,small,p')].find(x=>x.getBoundingClientRect().height>0&&rx.test(x.innerText||'')); if(e) e.scrollIntoView({block:'center'}); }", st["scroll"])
                        pg.wait_for_timeout(500)
                    box = None
                    if st.get("tap"):
                        h = pg.evaluate_handle(f"({FIND})({json.dumps(st['tap'])})")
                        el = h.as_element()
                        if el:
                            el.evaluate("e=>{ const r=e.getBoundingClientRect(); if(r.top<70||r.bottom>%d) e.scrollIntoView({block:'center'}); }" % (VH - 90))
                            pg.wait_for_timeout(350)
                            r = el.bounding_box()
                            if r:
                                box = [round(r["x"] / VW, 4), round(r["y"] / VH, 4), round(r["width"] / VW, 4), round(r["height"] / VH, 4)]
                    f = OUT / f"{key}_{i}.png"
                    pg.screenshot(path=str(f))
                    shots.append({"src": f"shots/{f.name}", "tap": box})
                    print(key, i, "tap" if box else "-", st.get("tap"), flush=True)
                    if box and i < len(FLOWS[key]) and st.get("click", True):
                        try:
                            el.click(timeout=2500)
                        except Exception:
                            pass
                        pg.wait_for_timeout(1100)
                meta[key] = shots
                ctx.close()
            b.close()
    finally:
        srv.terminate()
    (OUT / "shots.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
    return meta


if __name__ == "__main__":
    print(json.dumps(capture(sys.argv[1:] or None), indent=1))
