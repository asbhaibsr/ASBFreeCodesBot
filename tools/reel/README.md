# #ASB10KChallenge daily reel

Roz ki reel yahin se banti hai (9:16, 30fps, ~26 sec).

1. `dayN.json` banao (pichhle din ki copy, numbers / naam / comments / mood badlo).
2. `python3 audio.py dayN.json` — music + sound effects.
3. `python3 render.py dayN.json stills hook:2.0 users:2.5` — pehle kuch frame dekh lo.
4. `python3 render.py dayN.json scenes` — poori video.
5. `ffmpeg -i dayN_video.mp4 -i dayN_audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest ASB-10K-Challenge-DayN.mp4`

Character: `src/sheet.png` (10 pose, hara background) -> `python3 cut.py` -> `pose_*.png`.
Data: bot me `/reel` ya app Admin Panel → Dashboard → 🎬 Reel Report.

## ✍️ Apni script se reel (v45 — story reel)
Bot: /reelmake → "✍️ Apni script se reel" → script bhejo (Hook / har line ek scene / End). `make_story.py` + `story_tpl.html`.
Local:  REEL_DATA='{"feature":"custom","script":"Hook: ...\n1. ...\n2. ..."}' DRY_RUN=1 CHROME=/path/chrome python3 make_story.py
Naye tarah ka scene: make_story.py me CONCEPTS (shabd) + RECIPES (r_xxx function, layers) me jodo.
