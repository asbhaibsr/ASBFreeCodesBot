# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""Feature reel: har reel me app ka EK feature barik se (Redeem, Entry, Refer, Spin, Daily Bonus, Games, Creator post, Free code drop, Tasks).

Bot: /reelmake -> feature chuno -> GitHub Actions (reel.yml) ye script chalata hai -> video + voice script + caption admin ke Telegram par.
Local test:  REEL_DATA='{"feature":"redeem"}' DRY_RUN=1 python3 make_feature.py
Purana "Day N" reel ab nahi banta (data me "feature" na ho to bhi redeem wali reel banti hai).
v16.1: phone ke andar ab ASLI Mini App ke screenshots (capture.py) — bane hue nakli screens sirf tab jab capture fail ho.
"""
import json, re, os, sys, html
from pathlib import Path

D = Path(__file__).resolve().parent
sys.path.insert(0, str(D))
from make_day import run, tg_send, timings  # noqa: E402

HOOK_SFX = [["whoosh", 0.05], ["pop", 0.35]]
RES_SFX = [["win", 0.3], ["coins", 0.5]]
END_SFX = [["pop", 0.25], ["ding", 0.9]]


def step(n, cap, screen, tap=None, over=None, pose="point", d=4.6, sfx=None, later=None, right=False):
    s = {"id": f"s{n}", "type": "step", "n": n, "d": d, "cap": cap, "screen": screen, "pose": pose, "sfx": sfx or []}
    if tap:
        s["tap"] = {"id": tap[0], "at": tap[1]}
        s["sfx"] = s["sfx"] + [["pop", tap[1]]]
    if over:
        s["over"] = over
    if later:
        s["later"] = later
    if right:
        s["right"] = True
    return s


HDR = {"t": "hdr"}
FEATURES = {
    "redeem": dict(
        title="Points ko ₹ me kaise badlein?",
        hook=("Points ko *₹ me* kaise badlein? 🤔", "💰", "look"),
        steps=[
            step(1, "Home par apna *Wallet* dekho 👀", [HDR, {"t": "wallet", "pts": 7030, "count": [0, 7030, .5, 1.8]}, {"t": "btn", "label": "🎁 Redeem karo", "id": "r"}, {"t": "tabs", "on": 0}], tap=("r", 3.2), sfx=[["coin1", 1.0]]),
            step(2, "*UPI / Google Play* chuno, ID daalo ✍️", [{"t": "title", "text": "🎁 Redeem"}, {"t": "chips", "items": ["UPI", "Google Play", "Paytm"], "sel": 0, "ids": ["c0"]},
                                                             {"t": "input", "label": "UPI ID", "ph": "aapka@upi", "text": "asad@okaxis", "t0": .8, "cps": 10},
                                                             {"t": "input", "label": "Kitne points", "ph": "5000", "text": "5000", "t0": 2.3, "cps": 8}, {"t": "btn", "label": "✅ Request bhejo", "id": "s", "c": "green"}],
                 tap=("s", 3.4), d=5.0, sfx=[["pen", .9], ["pen", 2.4]]),
            step(3, "Bas! *24 ghante* me paisa aapke account me 🎉", [HDR, {"t": "card", "icon": "l_wallet", "title": "Request bheji ✅", "sub": "5000 pts = ₹50 · UPI"}],
                 over=[{"t": "notif", "icon": "d_tick", "title": "✅ Payment mila — ₹50", "sub": "ASB Rewards · abhi", "at": 1.0}], pose="celebrate", d=4.0, sfx=[["ding", 1.0]]),
        ],
        result=("✅", "100 pts = ₹1", "UPI, Google Play code ya Paytm — jo chaho!"),
        caption="Points ko ₹ me kaise badlein? 💰 Sirf 3 step — Redeem karo → UPI / Bank / Google Play chuno → request bhejo. Har payment ka proof channel par!",
        vo=["पॉइंट्स को रुपये में कैसे बदलें? देखो!", "होम पर अपना वॉलेट देखो, और रिडीम करो दबाओ।", "यूपीआई या गूगल प्ले चुनो, अपनी आईडी डालो और रिक्वेस्ट भेजो।",
            "बस! चौबीस घंटे में पैसा आपके अकाउंट में।", "सौ पॉइंट्स बराबर एक रुपया!", "टेलीग्राम पर सर्च करो, लिंक बायो में!"]),
    "entry": dict(
        title="Giveaway me entry kaise karein?",
        hook=("Giveaway me *entry* kaise? 🏆", "🎟", "shock"),
        steps=[
            step(1, "Home par *Giveaway LIVE* card kholo", [HDR, {"t": "card", "icon": "l_gift", "title": "Giveaway", "live": True, "sub": "1,240 log entry kar chuke", "btn": "Entry karo", "id": "e"}, {"t": "card", "icon": "l_ticket", "title": "Mere tickets", "sub": "0 abhi"}, {"t": "tabs", "on": 0}], tap=("e", 2.6), d=4.2),
            step(2, "Video / post me *chhupa code* dhundo 🔍", [{"t": "title", "text": "🏆 Giveaway"}, {"t": "video", "hid": "CODE: ASB7K", "hidAt": 2.2, "id": "v"}, {"t": "card", "icon": "d_megaphone", "title": "Code video me chhupa hai", "sub": "Dhyan se dekho 👀"}],
                 tap=("v", 1.2), d=4.4, sfx=[["ding", 2.2]], later=[2.2, "shock"]),
            step(3, "Code daalo — *Entry pakki!* ✅", [{"t": "title", "text": "🔑 Code daalo"}, {"t": "input", "ph": "Code yahan likho", "text": "ASB7K", "t0": .6, "cps": 6}, {"t": "btn", "label": "✅ Entry pakki karo", "id": "p", "c": "green"}],
                 tap=("p", 2.2), over=[{"t": "pop", "e": "🎟", "title": "Entry pakki!", "sub": "3 tickets mile · result channel me", "at": 2.6}], d=4.8, sfx=[["win", 2.6]], later=[2.6, "celebrate"]),
        ],
        result=("🏆", "Winner ka naam app + channel me", "Jitne tickets, utna chance!"),
        caption="Giveaway me entry kaise karein? 🏆 Video me chhupa code dhundo → app me daalo → entry pakki! 🎟",
        vo=["गिवअवे में एंट्री कैसे करें?", "होम पर गिवअवे लाइव कार्ड खोलो।", "वीडियो में छुपा कोड ढूंढो।", "कोड डालो — एंट्री पक्की!", "विनर का नाम ऐप और चैनल में आता है!", "लिंक बायो में!"]),
    "refer": dict(
        title="Dosto ko bulao, points kamao",
        hook=("Dosto ko bulao, *points kamao* 🤝", "👥", "wave"),
        steps=[
            step(1, "*Kamao* tab me Refer card", [HDR, {"t": "card", "icon": "l_referral", "title": "Refer & Earn", "sub": "Har dost par +20 pts", "btn": "Share", "id": "s"}, {"t": "card", "icon": "d_users", "title": "Mere dost", "sub": "3 jud chuke"}, {"t": "tabs", "on": 2}], tap=("s", 2.6), d=4.2),
            step(2, "*WhatsApp / Telegram* par link bhejo 📤", [{"t": "title", "text": "📤 Apna link"}, {"t": "code", "code": "t.me/…?start=ref"}, {"t": "share"}], tap=("wa", 2.2), d=4.0),
            step(3, "Dost juda — *+20 pts* turant! 🎉", [HDR, {"t": "wallet", "pts": 7090, "count": [7030, 7090, .8, 2.6]}],
                 over=[{"t": "notif", "icon": "d_users", "title": "👥 Rahul juda! +20 pts", "sub": "abhi", "at": .7}], pose="celebrate", d=4.2, sfx=[["coin1", .9], ["coin1", 1.6], ["coin1", 2.3]]),
        ],
        result=("💰", "Jitne dost, utne points", "Dost bhi khush, aap bhi!"),
        caption="Dosto ko bulao, points kamao 🤝 Har pakke dost par points — apna link share karo bas!",
        vo=["दोस्तों को बुलाओ, पॉइंट्स कमाओ!", "कमाओ टैब में रेफर कार्ड।", "व्हाट्सऐप या टेलीग्राम पर लिंक भेजो।", "दोस्त जुड़ा — बीस पॉइंट्स तुरंत!", "जितने दोस्त, उतने पॉइंट्स!", "लिंक बायो में!"]),
    "spin": dict(
        title="FREE Bonus Wheel",
        hook=("Roz *FREE spin* — kya milega? 🎡", "🎡", "look"),
        steps=[
            step(1, "Home par *🎁 FREE Bonus Spin*", [HDR, {"t": "card", "icon": "l_spin", "title": "FREE Bonus Spin", "sub": "Roz 1 free + extra", "btn": "+1 🎡"}, {"t": "btn", "label": "🎡 Spin ghumao", "id": "w"}, {"t": "tabs", "on": 0}], tap=("w", 2.4), d=4.0),
            step(2, "Wheel ghoomta hai… *aur…* 🤞", [{"t": "title", "text": "🎡 Bonus Wheel"}, {"t": "wheel", "t0": .6, "dur": 2.6, "turns": 5, "stop": 4}],
                 over=[{"t": "pop", "e": "🎉", "title": "+100 points!", "sub": "Seedha wallet me", "at": 3.4}], pose="shock", later=[3.4, "celebrate"], d=5.2, sfx=[["rise", .6], ["win", 3.4]]),
        ],
        result=("🎡", "Roz aao, roz ghumao", "Tasks aur dosto se aur spin!"),
        caption="Roz FREE spin 🎡 Wheel ghumao, points jeeto — seedha wallet me!",
        vo=["रोज़ फ्री स्पिन — क्या मिलेगा?", "होम पर फ्री बोनस स्पिन।", "व्हील घूमता है… और… सौ पॉइंट्स!", "रोज़ आओ, रोज़ घुमाओ!", "लिंक बायो में!"]),
    "daily": dict(
        title="Daily Bonus aur Streak",
        hook=("Roz aao, *inaam pao* 🔥", "🔥", "talk"),
        steps=[
            step(1, "Roz *Daily Bonus* claim karo", [HDR, {"t": "card", "icon": "l_daily", "title": "Aaj ka Daily Bonus", "sub": "5 din ki streak 🔥"}, {"t": "streak", "n": 5, "lightAt": 3.0}, {"t": "btn", "label": "✅ Abhi claim karo", "id": "d"}], tap=("d", 2.6), d=4.6, sfx=[["ding", 3.0]]),
            step(2, "Streak badhao — *7 din* par bada inaam 🎁", [HDR, {"t": "streak", "n": 6}, {"t": "wallet", "pts": 7130, "count": [7030, 7130, .8, 2.2]}],
                 over=[{"t": "pop", "e": "🎁", "title": "+1 spin · +100 pts", "sub": "Streak 6 🔥 — kal mat bhoolna!", "at": 2.4}], pose="celebrate", d=4.6, sfx=[["coins", .9], ["win", 2.4]]),
        ],
        result=("🔥", "Streak mat todo!", "Ek din miss? Freeze card bacha lega 🧊"),
        caption="Roz aao, inaam pao 🔥 Daily Bonus + streak = extra spin aur points!",
        vo=["रोज़ आओ, इनाम पाओ!", "रोज़ डेली बोनस क्लेम करो।", "स्ट्रीक बढ़ाओ — सात दिन पर बड़ा इनाम!", "स्ट्रीक मत तोड़ो!", "लिंक बायो में!"]),
    "games": dict(
        title="ASB Games",
        hook=("Bore ho rahe ho? *Games khelo!* 🎮", "🎮", "laugh"),
        steps=[
            step(1, "*Games* kholo — 6 apne games + 200 online", [HDR, {"t": "grid", "items": [["😂", "TRUST NOTHING", "tn"], ["🔷", "Rang Milao Hex"], ["🏹", "Teer Nikalo"], ["🧱", "Dabba Jodo"]]}, {"t": "tabs", "on": 0}], tap=("tn", 2.6), d=4.2),
            step(2, "Rang jodo, board bharo — *har level naya!* 🔷", [{"t": "title", "text": "🔷 Rang Milao Hex"},
                 {"t": "hex", "cols": [["#ff2d2d", .6], ["#ff2d2d", .8], ["#ff2d2d", 1.0], ["#2f6bff", 1.2], ["#2f6bff", 1.4], ["#19c23a", 1.6], ["#19c23a", 1.8], ["#19c23a", 2.0], ["#ffe600", 2.2], ["#ffe600", 2.4],
                                       ["#ff8a00", 2.6], ["#ff8a00", 2.8], ["#ff3df2", 3.0], ["#ff3df2", 3.1], ["#00e5ff", 3.2], ["#00e5ff", 3.3], ["#9b59ff", 3.4], ["#9b59ff", 3.5], ["#ffe600", 3.6], ["#2f6bff", 3.7]]}],
                 over=[{"t": "pop", "e": "🏆", "title": "Level paar!", "sub": "Weekly Game Contest me points", "at": 4.0}], pose="point", later=[4.0, "celebrate"], d=5.0, sfx=["tick", ["win", 4.0]]),
        ],
        result=("😂", "TRUST NOTHING — har cheez jhooth bolti hai!", "Dost ko challenge do 😈"),
        caption="Bore ho rahe ho? 🎮 TRUST NOTHING, Rang Milao Hex, Teer Nikalo… sab FREE, bina net ke bhi!",
        vo=["बोर हो रहे हो? गेम्स खेलो!", "गेम्स खोलो — छह अपने गेम्स और दो सौ ऑनलाइन।", "रंग जोड़ो, बोर्ड भरो — हर लेवल नया!", "ट्रस्ट नथिंग — हर चीज़ झूठ बोलती है!", "लिंक बायो में!"]),
    "creator": dict(
        title="Post daalo, views se kamao",
        hook=("Apni post daalo, *views se kamao* 📤", "📤", "point"),
        steps=[
            step(1, "*Apni post daalo* dabao", [HDR, {"t": "card", "icon": "d_megaphone", "title": "Creators ki posts", "sub": "Views par points"}, {"t": "btn", "label": "➕ Apni post daalo", "id": "p", "c": "vio"}, {"t": "tabs", "on": 0}], tap=("p", 2.4), d=4.0),
            step(2, "Title, photo / video aur *link* daalo ✍️", [{"t": "title", "text": "📤 Nayi post"}, {"t": "input", "label": "Title", "ph": "Title", "text": "Mera Free Fire trick 🔥", "t0": .6, "cps": 12},
                                                             {"t": "video"}, {"t": "btn", "label": "🚀 Post karo", "id": "g", "c": "green"}], tap=("g", 3.2), d=4.6, sfx=[["pen", .7]]),
            step(3, "Log dekhte hain — *views badhte hain* 👁", [{"t": "title", "text": "📊 Meri post"}, {"t": "views", "from": 0, "to": 1000, "t0": .5, "t1": 3.0, "miles": [["100", "+1🎡", 1.0], ["300", "+2🎡", 1.6], ["1000", "+200", 3.0]]}],
                 over=[{"t": "pop", "e": "🏁", "title": "1000 views!", "sub": "+200 pts bonus", "at": 3.3}], pose="shock", later=[3.3, "celebrate"], d=5.0, sfx=["tick", ["win", 3.3]]),
        ],
        result=("💸", "Har 1000 views = points", "Milestone par bonus alag se!"),
        caption="Apni post daalo, views se kamao 📤 Creator page → upload site par post → asli views par points 👁",
        vo=["अपनी पोस्ट डालो, व्यूज़ से कमाओ!", "अपनी पोस्ट डालो दबाओ।", "टाइटल, फोटो या वीडियो और लिंक डालो।", "लोग देखते हैं — व्यूज़ बढ़ते हैं — बोनस मिलता है!", "हर हज़ार व्यूज़ पर पॉइंट्स!", "लिंक बायो में!"]),
    "drops": dict(
        title="Free code drops",
        hook=("*FREE redeem code* chahiye? ⚡", "⚡", "shock"),
        steps=[
            step(1, "Notification aaya — *Drop LIVE!* 🔔", [HDR, {"t": "card", "icon": "d_live", "title": "Drop #42", "live": True, "sub": "Google Play code", "btn": "CLAIM", "id": "c"}, {"t": "tabs", "on": 1}],
                 over=[{"t": "notif", "icon": "l_flash", "title": "⚡ Drop LIVE hai!", "sub": "Jaldi — pehle aao pehle pao", "at": .5}], tap=("c", 2.6), d=4.4, sfx=[["ding", .5]]),
            step(2, "Sabse pehle *CLAIM* — code aapka! 🎁", [{"t": "title", "text": "⚡ Drop #42"}, {"t": "code", "code": "7XK2-PL9Q-ASB4", "reveal": 1.2}, {"t": "btn", "label": "📋 Copy karo", "id": "cp", "c": "green"}],
                 tap=("cp", 2.6), pose="celebrate", d=4.4, sfx=[["win", 1.2]]),
        ],
        result=("🔔", "Notification ON rakho", "Drop kabhi bhi aa sakta hai!"),
        caption="FREE redeem code chahiye? ⚡ Drop LIVE hote hi CLAIM — sabse pehle wale ko code! 🔔",
        vo=["फ्री रिडीम कोड चाहिए?", "नोटिफिकेशन आया — ड्रॉप लाइव!", "सबसे पहले क्लेम करो — कोड आपका!", "नोटिफिकेशन ऑन रखो!", "लिंक बायो में!"]),
    "tasks": dict(
        title="Tasks karke points",
        hook=("Chhote *tasks*, pakke *points* ✅", "✅", "talk"),
        steps=[
            step(1, "*Tasks* list me koi bhi kaam chuno", [HDR, {"t": "list", "items": [["l_tasks", "Channel join karo", "Karo", "t1"], ["l_flash", "Video dekho", "Karo"], ["l_coins", "App try karo", "Karo"]], "doneAt": 3.4}, {"t": "tabs", "on": 2}], tap=("t1", 2.4), d=4.6, sfx=[["coin1", 3.4]]),
            step(2, "Kaam poora — *points wallet me* 💰", [HDR, {"t": "wallet", "pts": 7080, "count": [7030, 7080, .6, 2.0]}], over=[{"t": "pop", "e": "✅", "title": "+50 pts!", "sub": "Task poora", "at": 2.2}], pose="celebrate", d=4.2, sfx=[["coins", .6], ["win", 2.2]]),
        ],
        result=("💰", "Roz naye tasks", "Jitna kaam, utne points!"),
        caption="Chhote tasks, pakke points ✅ Roz naye tasks — kaam karo, points pao!",
        vo=["छोटे टास्क, पक्के पॉइंट्स!", "टास्क लिस्ट में कोई भी काम चुनो।", "काम पूरा — पॉइंट्स वॉलेट में!", "रोज़ नए टास्क!", "लिंक बायो में!"]),
}


# ---- v16.1: ASLI app ke screenshots (capture.py) — reel me wahi dikhta hai jo user ke phone me dikhega.
# har step: (caption, shot no., tap kab (sec) ya None, upar aane wala popup/notif, pose, kitne sec, sfx, pose badlo [sec, pose])
def rs(n, cap, shot, tap=None, over=None, pose="point", d=4.4, sfx=None, later=None):
    return {"n": n, "cap": cap, "shot": shot, "tap": tap, "over": over, "pose": pose, "d": d, "sfx": sfx or [], "later": later}


REAL = {
    "redeem": dict(steps=[
        rs(1, "Home par *Redeem karo* dabao 💰", 1, 2.6, sfx=[["coin1", 1.0]]),
        rs(2, "Redeem card me *Abhi redeem karo* ✅", 2, 2.6),
        rs(3, "*UPI / Bank / Google Play* chuno → Request bhejo", 3, None, over=[{"t": "notif", "icon": "d_tick", "title": "💸 Payment ka proof channel par", "sub": "ASB Rewards", "at": 2.6}],
           pose="celebrate", d=4.4, sfx=[["ding", 2.6]]),
    ], result=("✅", "100 pts = ₹1", "UPI, Bank ya Google Play code — jo chaho!"),
        vo=["पॉइंट्स को रुपये में कैसे बदलें? देखो!", "होम पर रिडीम करो दबाओ।", "रिडीम कार्ड में अभी रिडीम करो।",
            "यूपीआई, बैंक या गूगल प्ले चुनो और रिक्वेस्ट भेजो।", "सौ पॉइंट्स बराबर एक रुपया!", "टेलीग्राम पर सर्च करो, लिंक बायो में!"]),
    "entry": dict(steps=[
        rs(1, "Home par *Giveaway* kholo 🎁", 1, 2.6),
        rs(2, "*Code wala video* dekho — code usme chhupa hai 🔍", 2, 2.6, later=[3.0, "shock"]),
        rs(3, "Code daalo → *Entry karo* ✅", 3, 2.2, over=[{"t": "pop", "e": "🎟", "title": "Entry pakki!", "sub": "Result channel par", "at": 2.7}],
           d=4.6, sfx=[["win", 2.7]], later=[2.7, "celebrate"]),
    ], result=("🏆", "Winner ka naam app + channel me", "Jitni entries, utna mauka!"),
        vo=["गिवअवे में एंट्री कैसे करें?", "होम पर गिवअवे खोलो।", "कोड वाला वीडियो देखो — कोड उसमें छुपा है।", "कोड डालो, एंट्री करो — पक्की!",
            "विनर का नाम ऐप और चैनल में आता है!", "लिंक बायो में!"]),
    "refer": dict(steps=[
        rs(1, "*Dost bulao* → apna code / link bhejo 📤", 1, 2.6),
        rs(2, "Dost juda → *har pakke dost par points* 🎉", 2, None, over=[{"t": "notif", "icon": "d_users", "title": "👥 Rahul juda!", "sub": "pakka hote hi points", "at": .8}],
           pose="celebrate", d=4.2, sfx=[["coin1", 1.0], ["coin1", 1.7]]),
    ], result=("💰", "Jitne dost, utne points", "Dost ko bhi bonus!"),
        vo=["दोस्तों को बुलाओ, पॉइंट्स कमाओ!", "दोस्त बुलाओ — अपना कोड या लिंक भेजो।", "दोस्त जुड़ा — हर पक्के दोस्त पर पॉइंट्स!", "जितने दोस्त, उतने पॉइंट्स!", "लिंक बायो में!"]),
    "spin": dict(steps=[
        rs(1, "Home par *Bonus* dabao 🎡", 1, 2.4, d=4.0),
        rs(2, "*Bonus Wheel* ghumao — points jeeto 🤞", 2, 2.2, over=[{"t": "pop", "e": "🎉", "title": "Points jeete!", "sub": "Seedha wallet me", "at": 3.2}],
           pose="shock", later=[3.2, "celebrate"], d=4.8, sfx=[["rise", 2.2], ["win", 3.2]]),
    ], result=("🎡", "Roz aao, roz ghumao", "Tasks aur dosto se extra bonus!"),
        vo=["रोज़ बोनस व्हील — क्या मिलेगा?", "होम पर बोनस दबाओ।", "बोनस व्हील घुमाओ — पॉइंट्स जीतो!", "रोज़ आओ, रोज़ घुमाओ!", "लिंक बायो में!"]),
    "daily": dict(steps=[
        rs(1, "Roz *Check-in karo* 🔥", 1, 2.6, over=[{"t": "pop", "e": "✅", "title": "Check-in ho gaya!", "sub": "Streak +1 🔥", "at": 3.1}], d=4.6, sfx=[["ding", 3.1]], later=[3.1, "celebrate"]),
        rs(2, "Streak badhao — *Din 7* par bada inaam 🎁", 2, None, pose="talk", d=4.0),
    ], result=("🔥", "Streak mat todo!", "Ek din miss? Freeze bacha lega 🧊"),
        vo=["रोज़ आओ, इनाम पाओ!", "रोज़ चेक-इन करो।", "स्ट्रीक बढ़ाओ — सातवें दिन बड़ा इनाम!", "स्ट्रीक मत तोड़ो!", "लिंक बायो में!"]),
    "games": dict(steps=[
        rs(1, "Home par *Games* kholo 🎮", 1, 2.4, d=4.0),
        rs(2, "*ASB Games* — TRUST NOTHING + aur games, bina net 😂", 2, None, pose="laugh", d=4.4),
    ], result=("😂", "TRUST NOTHING — har cheez jhooth bolti hai!", "Dost ko challenge do 😈"),
        vo=["बोर हो रहे हो? गेम्स खेलो!", "होम पर गेम्स खोलो।", "ए एस बी गेम्स — ट्रस्ट नथिंग और बाकी गेम्स, बिना नेट के!", "ट्रस्ट नथिंग — हर चीज़ झूठ बोलती है!", "लिंक बायो में!"]),
    "creator": dict(steps=[
        rs(1, "Home par *Creator* kholo 📤", 1, 2.4, d=4.0),
        rs(2, "Post daalo, link share karo — *views se points* 👁", 2, None, pose="talk", d=4.6),
    ], result=("💸", "Asli views = points", "Upload site par apni post"),
        vo=["अपनी पोस्ट डालो, व्यूज़ से कमाओ!", "होम पर क्रिएटर खोलो।", "पोस्ट डालो, लिंक शेयर करो — व्यूज़ से पॉइंट्स!", "असली व्यूज़ बराबर पॉइंट्स!", "लिंक बायो में!"]),
    "drops": dict(steps=[
        rs(1, "*Drops* tab — notification ON rakho 🔔", 1, 2.8, over=[{"t": "notif", "icon": "l_flash", "title": "⚡ Drop LIVE hai!", "sub": "Pehle aao pehle pao", "at": .6}], sfx=[["ding", .6]]),
        rs(2, "Live hote hi *CLAIM NOW* — code aapka 🎁", 2, None, pose="celebrate", d=4.4),
    ], result=("🔔", "Notification ON rakho", "Drop kabhi bhi aa sakta hai!"),
        vo=["फ्री रिडीम कोड चाहिए?", "ड्रॉप्स टैब — नोटिफिकेशन ऑन रखो।", "लाइव होते ही क्लेम नाउ — कोड आपका!", "नोटिफिकेशन ऑन रखो!", "लिंक बायो में!"]),
    "tasks": dict(steps=[
        rs(1, "*Kamao* → Tasks → *Karo* ✅", 1, 2.6),
        rs(2, "Task chuno, poora karo — *points wallet me* 💰", 2, 2.4, over=[{"t": "pop", "e": "✅", "title": "Task poora!", "sub": "Points wallet me", "at": 3.2}],
           pose="celebrate", d=4.6, sfx=[["coins", 3.0], ["win", 3.2]]),
    ], result=("💰", "Roz naye tasks", "Jitna kaam, utne points!"),
        vo=["छोटे टास्क, पक्के पॉइंट्स!", "कमाओ में टास्क — करो दबाओ।", "टास्क चुनो, पूरा करो — पॉइंट्स वॉलेट में!", "रोज़ नए टास्क!", "लिंक बायो में!"]),
}


def real_steps(key: str):
    """capture.py ke shots ho to asli app wale steps, warna None (purane bane hue screens chalenge)."""
    r = REAL.get(key)
    meta_f = D / "shots" / "shots.json"
    if not r or not meta_f.exists():
        return None
    shots = json.loads(meta_f.read_text(encoding="utf-8")).get(key) or []
    out = []
    for st in r["steps"]:
        k = st["shot"] - 1
        if k >= len(shots) or not (D / shots[k]["src"]).exists():
            return None
        sh = shots[k]
        scr = {"t": "shot", "src": sh["src"]}
        s = {"id": f"s{st['n']}", "type": "step", "n": st["n"], "d": st["d"], "cap": st["cap"], "pose": st["pose"], "sfx": list(st["sfx"])}
        if st["tap"] is not None and sh.get("tap"):
            scr["tap"] = sh["tap"]
            s["tap"] = {"id": "tap", "at": st["tap"]}
            s["sfx"].append(["pop", st["tap"]])
        s["screen"] = [scr]
        if st["over"]:
            s["over"] = st["over"]
        if st["later"]:
            s["later"] = st["later"]
        out.append(s)
    return out


# ---- v16.3: ✍️ APNI SCRIPT se reel — bot me script paste karo (Hook / 1. 2. 3. steps / End). Har step ke shabd dekh kar sahi asli screen chunti hai.
KW = [("redeem", ["redeem", "withdraw", "upi", "paisa", "payment", "wallet", "₹", "rupay", "kamai"]), ("entry", ["giveaway", "entry", "code"]),
      ("refer", ["refer", "dost", "invite", "friend"]), ("spin", ["spin", "wheel", "bonus", "ghuma"]), ("daily", ["daily", "check-in", "checkin", "streak", "roz"]),
      ("games", ["game", "khel", "trust"]), ("drops", ["drop", "claim"]), ("tasks", ["task", "kaam"]), ("creator", ["creator", "post", "upload", "view"])]


def parse_script(txt: str) -> dict:
    hook, steps, end, res = "", [], "", ""
    for raw in str(txt or "").splitlines():
        ln = raw.strip()
        if not ln:
            continue
        low = ln.lower()
        m = re.match(r"^(?:step\s*)?(\d+)[.):\-]\s*(.+)$", ln, re.I) or re.match(r"^[•\-*]\s*(.+)$", ln)
        if low.startswith(("hook:", "hook -", "shuru:")):
            hook = ln.split(":", 1)[-1].strip() if ":" in ln else ln[6:].strip()
        elif low.startswith(("end:", "ant:", "last:", "cta:")):
            end = ln.split(":", 1)[1].strip()
        elif low.startswith(("result:", "natija:")):
            res = ln.split(":", 1)[1].strip()
        elif m:
            steps.append(m.groups()[-1].strip())
        elif not hook:
            hook = ln
        elif steps and not end:
            end = ln
        else:
            steps.append(ln)
    return {"hook": hook[:90] or "Ye dekho! 👇", "steps": [x[:90] for x in steps[:6]] or ["ASB Rewards kholo"], "end": end[:90], "res": res[:80]}


def custom_plan(sc: dict) -> list:
    plan, used = [], {}
    for i, st in enumerate(sc["steps"]):
        low = st.lower(); key = None
        for k, words in KW:
            if any(w in low for w in words):
                key = k; break
        key = key or ["redeem", "spin", "games", "refer", "daily"][i % 5]
        n = used.get(key, 0) + 1; used[key] = n
        plan.append((key, n))
    return plan


def build_custom(data: dict) -> tuple:
    sc_ = parse_script(data.get("script") or "")
    plan = custom_plan(sc_)
    meta = {}
    mf = D / "shots" / "shots.json"
    if mf.exists():
        meta = json.loads(mf.read_text(encoding="utf-8"))
    def emo(t, d):
        m = re.search(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", t or ""); return m.group(0) if m else d
    sc = [{"id": "hook", "type": "hook", "d": 3.0, "cap": sc_["hook"], "big": emo(sc_["hook"], "🔥"), "pose": "shock", "sfx": HOOK_SFX}]
    for i, (st, (key, n)) in enumerate(zip(sc_["steps"], plan), 1):
        shots = meta.get(key) or []
        cap = st if "*" in st else st
        s = {"id": f"s{i}", "type": "step", "n": i, "d": 4.2, "cap": cap, "pose": ["point", "talk", "celebrate"][i % 3], "sfx": []}
        if shots:
            sh = shots[(n - 1) % len(shots)]
            if (D / sh["src"]).exists():
                scr = {"t": "shot", "src": sh["src"]}
                if sh.get("tap"):
                    scr["tap"] = sh["tap"]; s["tap"] = {"id": "tap", "at": 2.3}; s["sfx"].append(["pop", 2.3])
                s["screen"] = [scr]
        if "screen" not in s:   # screenshot na mila to us feature ka bana hua screen
            f = FEATURES.get(key) or FEATURES["redeem"]; base = dict(f["steps"][(n - 1) % len(f["steps"])]); base.update({"id": f"s{i}", "n": i, "cap": cap}); s = base
        sc.append(s)
    if sc_["res"]:
        sc.append({"id": "result", "type": "result", "d": 3.4, "cap": "Itna aasan! 😎", "big": emo(sc_["res"], "✅"), "title": sc_["res"], "sub": "", "pose": "celebrate", "right": True, "sfx": RES_SFX})
    users = int(data.get("users") or 0)
    sc.append({"id": "end", "type": "end", "d": 3.8, "cap": sc_["end"] or "Abhi join karo — *100% FREE* 👇", "pose": "wave", "right": True,
               "sub": (f"{users:,}+ log jud chuke · Telegram par search karo" if users >= 100 else "Telegram par search karo aur Mini App kholo"), "sfx": END_SFX})
    reel = {"day": 99, "feature": "custom", "bot": data.get("bot") or "@ASBFreeCodesBot", "tpl": "feature_tpl.html", "music_vol": 0.55, "scenes": sc}
    lines = [sc_["hook"]] + sc_["steps"] + ([sc_["res"]] if sc_["res"] else []) + [sc_["end"] or "Link bio me — abhi join karo!"]
    vo = list(zip([s["id"] for s in sc], lines + [""] * max(0, len(sc) - len(lines))))
    caption = (f"{sc_['hook']}\n\n" + "\n".join(f"{i}. {x}" for i, x in enumerate(sc_["steps"], 1)) +
               f"\n\n👉 Telegram par search karo: {reel['bot']}\nApp 100% FREE · link bio me 👆\n\n#ASBRewards #FreeRedeemCode #EarnMoneyOnline #ReelsIndia")
    return reel, vo, caption


def build(data: dict) -> tuple:
    if str(data.get("feature")) == "custom":
        return build_custom(data)
    key = str(data.get("feature") or "redeem")
    f = FEATURES.get(key) or FEATURES["redeem"]
    hk = f["hook"]
    sc = [{"id": "hook", "type": "hook", "d": 3.0, "cap": hk[0], "big": hk[1], "pose": hk[2], "sfx": HOOK_SFX}]
    rst = real_steps(key)
    sc += rst if rst else [dict(s) for s in f["steps"]]
    r = (REAL.get(key) or {}).get("result") if rst else None
    r = r or f["result"]
    vo_lines = (REAL[key]["vo"] if rst else f["vo"])
    sc.append({"id": "result", "type": "result", "d": 3.6, "cap": "Itna aasan! 😎", "big": r[0], "title": r[1], "sub": r[2], "pose": "celebrate", "right": True, "sfx": RES_SFX})
    users = int(data.get("users") or 0)
    sc.append({"id": "end", "type": "end", "d": 3.8, "cap": "Abhi join karo — *100% FREE* 👇", "pose": "wave", "right": True,
               "sub": (f"{users:,}+ log jud chuke · Telegram par search karo" if users >= 100 else "Telegram par search karo aur Mini App kholo"), "sfx": END_SFX})
    idx = list(FEATURES).index(key) + 1 if key in FEATURES else 1
    reel = {"day": idx, "feature": key, "bot": data.get("bot") or "@ASBFreeCodesBot", "tpl": "feature_tpl.html", "music_vol": 0.55, "scenes": sc}
    vo = list(zip([s["id"] for s in sc], vo_lines + [""] * max(0, len(sc) - len(vo_lines))))
    bot = reel["bot"]
    caption = (f"{f['caption']}\n\n👉 Telegram par search karo: {bot}\nApp 100% FREE · link bio me 👆\n\n"
               f"#ASBRewards #{key.capitalize()} #FreeRedeemCode #EarnMoneyOnline #ReelsIndia")
    return reel, vo, caption


def main():
    data = json.loads(os.environ.get("REEL_DATA") or (Path(sys.argv[1]).read_text(encoding="utf-8") if len(sys.argv) > 1 else "{}"))
    chat = str(data.get("chat") or os.environ.get("REEL_CHAT", ""))
    dry = os.environ.get("DRY_RUN") == "1"
    if str(data.get("feature")) in ("custom", "story"):
        # v45: apni script -> STORY reel (har line app ki images se hoti hui dikhti hai) — make_story.py
        import make_story
        return make_story.main()
    try:
        if os.environ.get("NO_CAPTURE") != "1":
            try:   # v16.1: asli app ke screenshots (na bane to purane bane-hue screens)
                from capture import capture
                if str(data.get("feature")) == "custom":
                    capture(sorted({k for k, _ in custom_plan(parse_script(data.get("script") or ""))}))
                else:
                    capture([str(data.get("feature") or "redeem")])
            except Exception as ce:
                print("capture fail — drawn screens:", repr(ce), flush=True)
        reel, vo, caption = build(data)
        name = f"feat_{reel['feature']}"
        (D / f"{name}.json").write_text(json.dumps(reel, ensure_ascii=False, indent=1), encoding="utf-8")
        run([sys.executable, "audio.py", f"{name}.json"])
        run([sys.executable, "render.py", f"{name}.json", "scenes"])
        out = D / f"ASB-{reel['feature'].capitalize()}-reel.mp4"
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{name}_video.mp4", "-i", f"{name}_audio.wav", "-map", "0:v", "-map", "1:a",
             "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(out)])
        tm = timings(reel)
        script = "\n\n".join(text for _, text in vo if text)
        table = "\n".join(f"{i + 1}. {a:.1f} – {b:.1f} sec  ({sid})" for i, (sid, a, b) in enumerate(tm))
        print(script, "\n", table, "\n", caption)
        if dry or not chat:
            print("DRY RUN — Telegram par nahi bheja:", out)
            return
        with open(out, "rb") as fh:
            tg_send("sendVideo", {"chat_id": chat, "caption": f"🎬 {FEATURES.get(reel['feature'], {}).get('title', reel['feature'])} — reel ready ({sum(s['d'] for s in reel['scenes']):.0f} sec)",
                                  "supports_streaming": "true", "width": "1080", "height": "1920"}, {"video": (out.name, fh, "video/mp4")})
        tg_send("sendMessage", {"chat_id": chat, "parse_mode": "HTML",
                                "text": "🎙 <b>Hindi voice script</b> (ElevenLabs me daalo, har line apne scene par):\n\n<pre>" + html.escape(script) + "</pre>\n\n"
                                        "⏱ <b>Scene timing:</b>\n<pre>" + html.escape(table) + "</pre>"})
        tg_send("sendMessage", {"chat_id": chat, "parse_mode": "HTML", "text": "📝 <b>Caption</b> (daba kar copy):\n\n<pre>" + html.escape(caption) + "</pre>"})
    except Exception as e:
        print("FAILED:", repr(e), flush=True)
        if chat and not dry and os.environ.get("BOT_TOKEN"):
            try:
                tg_send("sendMessage", {"chat_id": chat, "text": f"⚠️ Reel nahi bani: {str(e)[:300]}\nGitHub → Actions → Reel me detail dekho, ya /reelmake dobara chalao."})
            except Exception:
                pass
        raise


if __name__ == "__main__":
    main()
