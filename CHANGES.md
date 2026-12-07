# v10.0 — Optional rewarded ads (tick + Cancel) + CPAGrip poora hata diya

Rule ek hi hai: **ad dekhna hamesha user ki marzi se** — pehle popup (kya milega saaf likha), tick, phir ad. Cancel kabhi bhi. Kuch bhi zabardasti nahi.

## Files jo badli
| File | Kya badla |
|---|---|
| `static/index.html` | Consent popup (`adConsent`) me "kya milega" line · rewarded ad (`ADS.rewarded`, `adReward`) · dil / hint ka ad · jama hints (`HSTASH`) · wheel ka extra-spin · kaam ke baad kabhi-kabhi ad · CPAGrip hataya |
| `site_app.py` | `/api/adr/start` + `/api/adr/claim` wapas (nonce + gap + roz limit + min watch time) · CPAGrip (feed, Offer Wall script, postback, routes) hataya |
| `bot.py` | Sirf `/ads` command ka text |
| `static/sw.js` | Cache `v30`, game files `?v=9.1.0` |
| `static/rules.html`, `static/privacy.html` | Optional ad ka zikr |
| `.env.example` | `AD_REWARD_SPINS`, `AD_GAP_SEC`, `AD_DAILY_MAX`, `AD_MIN_WATCH_SEC` |

## 1) Games (Rang Milao, Teer Nikalo, Dabba Jodo, Bhool Bhulaiya)
- **Dil khatam:** timer waisa hi chalta hai (free). Saath me "📺 Ad dekho, ❤️ lo" — tick + Cancel ke baad ad poora dekhne par **1 dil turant** (timer ka intezar nahi).
- **Madad (Hint / Boom / +30s / Bhoot dheere / Naye dabbe):** pehle **jama hint** kharch hota hai; na ho to tick + Cancel wala ad. Popup khulte hi game pause, band hote hi resume. Har level me pehle jaisi limit.
- **Har 100 level par +5 hint** (kisi bhi game me, har game ka apna hisaab). Sirf phone me save (`asb_hints`, `asb_hint_ms`). `HSTASH.PER` (5) aur `HSTASH.STEP` (100) badal sakte ho. Jo player pehle se 100/200… level paar kar chuke hain unhe bhi mil jaata hai.
- Game ke **beech me ya level ke baad koi zabardasti ad nahi**.

## 2) Bonus Wheel — extra spin (optional)
- Wheel me "📺 Extra spin (optional ad)", "Aur spin kaise paayein" panel me button, aur Home / Earn / Tasks ke upar "Bonus Spin (optional)" card.
- Flow: `/api/adr/start` → tick + Cancel → ad poora → `/api/adr/claim` → +1 spin.
- Server: ek-baar-wala nonce, kam se kam `AD_MIN_WATCH_SEC` (6) sec, do ad-spin me `AD_GAP_SEC` (90) sec, roz `AD_DAILY_MAX` (10).
- Dhyan: ad "poora hua" client se aata hai (Monetag promise). Server nonce / time / gap / limit dekhta hai. Pakka verification ke liye Monetag postback lagana hoga.

## 3) Kabhi-kabhi ads (zyada nahi)
- **Leaderboard (Top) dekh kar** jab user dusre tab par jaye (kam se kam 4 sec dekha ho) · **task complete** hone ke baad · **Daily Bonus** ke baad.
- Kisi bhi 2 ad ke beech **kam se kam 4 min** (auto + moment + user-wale sab milakar) · moment-ad ghante me **max 6** · app khulne ke pehle 90 sec me nahi.
- Game / wheel / popup / typing ke waqt kabhi nahi. Admin `/ads inapp off` kare to ye sab band.
- Pehle jaisa 5–10 min wala auto-ad aur Adsterra static banners waise hi.

## 4) CPAGrip — poora hataya
Client (Survey & Offers ke CPAGrip tasks, Bonus Offer Wall, iframe) aur server (feed, postback, routes, env) — sab. `CPAGRIP_*` / `CPA_*` env ab use nahi hote.
**Nahi chhua:** admin ke generic survey partner links (`walls`, jaise TimeWall) aur `/api/postback/{net}`.

## Test (Playwright, Monetag SDK nakli)
Hints milna / kharch hona · consent popup (tick ke bina button band, Cancel par game resume) · dil 0→1 · wheel extra-spin start→claim · ad frequency limits · page me JS error nahi. Server endpoints ka sirf syntax check hua — deploy ke baad ek baar asli MongoDB par try karo.

---
# (purana) # v9.0 — Ads policy cleanup + `?view=` 2-minute unlock

Sab changes safe rakhe gaye hain: games, wheel, daily claim, badges, levels, points, dil/lives timer, Mini App / PWA / APK ka code waisa hi hai. Sirf ads ke inaam hataye gaye.

## Files jo badli (baaki sab file bilkul waisi hi)

| File | Kya badla |
|---|---|
| `static/index.html` | Ads policy layer (naya block, boot ke theek pehle) + purane incentive ads hataye + `?view=` unlock module |
| `static/play/bhool.js` | Maze: "(ad)" wale hint / bhoot-dheere / +30s / dil-wapas buttons ad se alag. Dil khatam = sirf timer |
| `static/play/dabba.js` | Box: "(ad)" wale Boom / Naye dabbe free (har game me 1 baar). "Jagah khatam" par ad se line saaf karne ka button hata |
| `site_app.py` | `/api/adr/start` + `/api/adr/claim` ab inaam nahi dete (band). Naya `GET /api/view/cfg` (sirf Upload Site ka URL batata hai) |
| `bot.py` | Sirf `/ads` command ka text (ab "Reward ad band", "Auto ad 5–10 min") |
| `static/sw.js` | Cache version v29 + game files `?v=9.0.0` (taaki phone naya code le) |
| `static/rules.html`, `static/privacy.html` | "optional ads se spin" line hata di; privacy me Adsterra ka naam |
| `.env.example` | Purane `AD_*` inaam variables hataye, naya `VIEW_API_URL` |

**Bilkul nahi chhua:** CPAGrip Locker URL, Ping/Postback (`/api/postback/cpagrip`), RSS feed (`/api/cpa/offers`), Bonus Offer Wall, `offerGate` (padho-aur-tick wala popup) — sab waise hi.

## 1) CPAGrip
Locker / Postback / RSS / Offer Wall code ek line bhi nahi badla. Offerwall (Survey & Offers) wale page se sirf "Aaj ka sponsor offer … dekhne se hamein support milta hai" wala extra card hataya (wo CPAGrip ka nahi, Monetag direct-link ka tha).

## 2) Ad ke badle inaam / lalach — hataya
- Home / Earn / Tasks ke upar "📺 Ad dekh kar +1 Spin lo" card — hataya. Home "Aaj ke kaam" ki ad wali row — hatayi.
- Wheel: "Ad dekh kar +1 Spin" buttons / lines — hataye (spin sirf daily free, dost, tasks se).
- `/api/adr/*` server par band: ab ad se spin/points milna technically bhi possible nahi.
- Games: ad se dil, +30s, hint, boom, naye dabbe, line saaf, naam wala level — sab ad se alag. Hint = har level me 2 (free), baaki helps = har level me 1 (free).
- Dil khatam: sirf normal 30 min timer. "Ad dekho — 1 ❤️" kahin nahi.
- "Dekhne se support milta hai" jaisa lalach text hata.

## 3) Tick + Cancel popup
`adConsent()` — jahan bhi user ko ad kholna ho (abhi: "Sponsored ↗" link, aur `watchAd`), pehle popup: tick **"Main yeh ad apni marzi se dekh raha/rahi hoon"** + **Cancel**. Tick ke bina "Ad dekho" button disabled. Popup me points/spin/hint ka koi zikr nahi.

## 4) Adsterra (Social Bar nahi)
Aapke diye 3 code exact use hue. Har tab me sirf **ek** static slot, content ke **neeche** (nav ke upar), upar "ADVERTISEMENT" label, koi fixed/float nahi:
- Native Banner → Home, Refer, Profile (Badges/Levels). Ek hi container-id hai isliye ek time par ek jagah.
- Banner 320×50 → Leaderboard (Top).
- Banner 300×250 → Earn tab aur Games menu (Offline Games hub). Gameplay screen par kabhi nahi.
- 320×50 aur 300×250 **apne-apne alag iframe** me — isse `atOptions` ek dusre ko overwrite nahi karta. Iframe me `allow-same-origin` / top-navigation nahi (ad app ko redirect ya app ka data padh nahi sakta).
- Slot tab ke content ke bahar rehta hai, isliye app ke data refresh par ad baar-baar reload nahi hota.

## 5) Monetag auto-ad
Ab ek hi controller (`ADS`) — Monetag ka apna `inApp` auto-mode band. Rules: 5–10 min random gap (phone me yaad rehta hai, reload se bypass nahi), pehla ad bhi ≥5 min baad, game / wheel / popup / task / offerwall / typing ke waqt nahi (aur band hone ke 1 min baad tak bhi nahi), Adsterra load hote waqt nahi. Game ke level-end ke ads aur Daily Bonus ke baad wala ad band. Floating In-Page Push (Monetag banner) client me band.

## 6) `?view=<id>` unlock (Main App)
`https://MAIN-APP/?view=<id>` → upar countdown bar → 120 sec (app khula + screen par, background me jaate hi pause) → content unlock + server par 1 verified view. Pehle se unlock kar chuka visitor dobara wait nahi karta aur view dobara nahi ginta. Env: `VIEW_API_URL=<Upload Site URL>` (khali = feature band).
Upload Site alag repo me hai: `asb-upload-site/` (README me Koyeb steps).

## Dhyan do
- Is zip me **Word Search, Bingo aur Explore** naam ke games/tab nahi mile. Games: Rang Milao, Teer Nikalo, Dabba Jodo, Bhool Bhulaiya (+ GameMonetize online games). Rules in sab par aur kisi bhi naye game par bhi lagte hain jiska screen `.rmw` / `.gmw` / `.gmp` class ya `data-asb-gameplay` attribute rakhta ho.
- Adsterra ke liye `ads.txt` me apni publisher line `ADS_TXT_EXTRA` env se jodo.
- `?view=` link browser / PWA / APK me chalta hai. Telegram Mini App me tabhi, jab uska URL `?view=` ke saath khule.
