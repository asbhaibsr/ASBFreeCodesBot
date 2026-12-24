# 🎬 ASB 3D Reel (tools/reel3d)
Bot me `/video3d` (ya Admin panel → 🎬 3D Reel) → GitHub Actions "3D Reel" → 1080x1920 ~18 sec 3D video seedha admin ke Telegram par.
- Feature chuno (Redeem, Giveaway, Dost bulao, Wheel, Daily, Games, Creator, Drops, Tasks, Poora app): app ki **asli screen** 3D phone me, sikke / gift / wheel / icon, aakhir me JOIN.
- ✍️ Apna prompt: `/video3d Roz 8 baje free code drop` — GitHub secret `GEMINI_API_KEY` (aistudio.google.com se free) ho to Gemini poori script likhta hai; na ho to prompt ke shabd se milta feature.
- Local: `NO_CAPTURE=1 DRY_RUN=1 CHROME_PATH=/usr/bin/google-chrome python3 tools/reel3d/make3d.py '{"feature":"redeem"}'` → tools/reel3d/out/
Credits: record.py + serve.py = open-3d-skills (MIT, © 2026 exploraX, LICENSE-open-3d-skills.txt). three.js r171 (MIT) studio/vendor/.
