# v9.0 — Ads policy cleanup + `?view=` 2-minute unlock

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
