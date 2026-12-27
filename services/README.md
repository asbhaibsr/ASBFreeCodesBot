# Copyright by - @asbhaibsr — 2 chhoti free Koyeb services (ASB Rewards ke saath)

Dono isi repo se bante hain. Asli bot / site ko inse kuch nahi hota.

## 🛡 Pahredaar (watchdog) — `services/pahredaar/`
Har 3 min: asbrewards.online aur up.asbrewards.online check. Har 10 min: teeno repo ka Koyeb deploy (GitHub se).
Koi band (2 baar lagataar), bahut dheema, deploy fail / 45 min atka → Telegram par turant message. Roz subah 9 baje chhoti report.
Apne aap ko har 20 min jagata hai (free Koyeb 1 ghante bina traffic so jata hai).

Koyeb (free account) → Create Service → Web Service → GitHub → `asbhaibsr/ASBFreeCodesBot`, branch `main`
- Builder: **Dockerfile** · Dockerfile location: `services/pahredaar/Dockerfile`
- Environment variables:
  - `WD_TOKEN` = main bot ka token (wahi jo main service me `BOT_TOKEN` hai — ye sirf message bhejta hai, bot ko nahi chhedta)
  - `WD_CHAT` = aapki Telegram ID (main service ka `ADMIN_ID`)
  - (marzi) `WD_URLS` = `Movie bot|https://<movie-bot>.koyeb.app/health` — aur address comma se
- Port 8000, health check `/health`. Service ka address kholo → saara haal ek page par.

## 🧪 Test site — `services/testsite/`
Naya kaam (games / design) pehle `test` branch par jaata hai → yahan dikhta hai → "haan" ke baad hi `main` (asli site).
Asli database / bot ko kabhi nahi chhoota: sirf `static/` ki files + naqli user "Demo". Ads band, Google index nahi karta.

Koyeb (doosra free account) → Create Service → Web Service → GitHub → `asbhaibsr/ASBFreeCodesBot`, branch **`test`**
- Builder: **Dockerfile** · Dockerfile location: `services/testsite/Dockerfile`
- Koi environment variable nahi chahiye. Port 8000, health check `/health`.
