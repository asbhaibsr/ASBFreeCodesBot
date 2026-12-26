# 🎬 ASB 3D Reel (tools/reel3d)
Bot me `/video3d` (ya Admin panel → 🎬 3D Reel) → GitHub Actions "3D Reel" → 1080x1920 ~18 sec 3D video seedha admin ke Telegram par.
- Feature chuno (Redeem, Giveaway, Dost bulao, Wheel, Daily, Games, Creator, Drops, Tasks, Poora app): app ki **asli screen** 3D phone me, sikke / gift / wheel / icon, aakhir me JOIN.
- ✍️ Apna prompt: `/video3d Roz 8 baje free code drop` — AI poori script likhta hai: GitHub Models (workflow ka apna GITHUB_TOKEN, **koi key nahi**); `GEMINI_API_KEY` secret ho to wo bhi. AI na chale to prompt ke shabd se milta feature.
- Local: `NO_CAPTURE=1 DRY_RUN=1 CHROME_PATH=/usr/bin/google-chrome python3 tools/reel3d/make3d.py '{"feature":"redeem"}'` → tools/reel3d/out/
Credits: record.py + serve.py = open-3d-skills (MIT, © 2026 exploraX, LICENSE-open-3d-skills.txt). three.js r171 (MIT) studio/vendor/.

## 🧠 Fact video (`/factvideo`, workflow "Fact Video", `fact.py`)
- `/factvideo Octopus` ya `/factvideo https://youtu.be/...` (public video — sirf uska naam topic banta hai, video download / copy nahi) · `Octopus | @handle` = neeche apna naam.
- Facts: Wikipedia (free, bina key) → AI (GitHub Models, bina key) aasaan Hinglish script → 3D studio ka naya `fact` shot (bada emoji card, #number, 3D heading) → ~25 sec 1080x1920 + music → Telegram par video + YouTube title / description / tags + voice script + Wikipedia link.
- AI na chale to Wikipedia ki lines se seedhi video. Local: `FACT_FAKE=1 DRY_RUN=1 CHROME_PATH=/usr/bin/google-chrome python3 tools/reel3d/fact.py '{"topic":"Octopus"}'`

## 📱 Screen Reel (`/screenreel`, v83) — har line ek app ki screen me
- Bot me `/screenreel` (ya Admin panel → 📱 Screen Reel) → har line nayi line par bhejo (2–14). `@handle` = neeche naam, `#deen` = hara-sona Islamic rang (@DeenReminders par apne aap).
- Har line ke liye app: paisa / rizq → Payment, dil → Heart rate, duniya → Globe, qibla → Compass, namaz / waqt → Alarm, sabr → Battery, din / ramzan → Calendar, barish / rehmat → Weather, dua → Chat, ilm / quran → Notes… (AI GitHub Models se behtar chunta hai, na chale to shabd se).
- Kai phone ek raaste par, EK camera bina cut ke ek se doosre tak udta hai, rang dheere-dheere gehra; peeche code se bana 🏙 shehar (building + jalti khidkiyan, sadak, neon board, street light, baadal, dhoop ki kirne, dhundh) — koi image / model file nahi. Idea: Instagram ki "lyrics in 16 phone screens" reel + Blender procedural city — code apna (three.js).
- Local: `NO_CAPTURE=1 DRY_RUN=1 CHROME_PATH=/usr/bin/google-chrome python3 tools/reel3d/make3d.py '{"mode":"screens","theme":"deen","lines":["Allah rizq deta hai","Dil ko sukoon zikr me hai"]}'`
