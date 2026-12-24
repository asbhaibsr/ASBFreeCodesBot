# ⏳ PENDING — jo kaam abhi baaki hai (24 Dec 2026, poori list)

Ye file Asad ke Claude Code ("cloud") aur Claude Duet dono ke liye hai. Kuch bhi chhoda nahi gaya.
Jab koi kaam ho jaye, use yahan se hata kar CHANGES.md me likho.
Saath wale files (folder `pending/`):
- `pending/blueprint_40_games.md` — Asad ka 40 games wala poora blueprint (ChatGPT se).
- `pending/prompts_40_naye_games_aur_hd.md` — 134 image prompts (40 naye games ke logo/bg/sheet + 13 purane games ke HD background), har ek ke saath "repo me hai ya nahi".
- `pending/prompt_sheet_90.md` — 90 prompt wali tasveer sheet: kaunsi ban gayi, kaunsi baaki.
- `pending/prompts_round18.md` — round 18 ke 5 prompt.
- `pending/image_audit_63_unused.md` — repo ki 63 tasveerein jo abhi kahin nahi lagi + kahan lagengi.

---

## ✅ Ho chuka (chhota)
- Bot + Mini App + website + ASB Games: v16.7 se v70.2 tak sab push (poori list CHANGES.md me).
- v71 (24 Dec): Phal Dhamaka, Bubble Shooter, Chaku Nishana, Stack Tower, Parking Jam (+Traffic +Lakdi) ban gaye; aggregate bug theek.
- v71 batch 2: Bhaago (Ninja+Sky+Zombie), Kholo Master (Screw+Rope+Pin), Line Se Bachao (Draw To Save+Bridge), Kaam Wala (Chef+Mechanic+House), Tile Master, Number Merge, Memory Match, Word Connect, Sudoku.
- v67–v70.2 (24 Dec, Asad ka Claude Code): /join naya design, Asad ki tasveerein games me (v68), Camera War (v69/v70), Seventh Gun + Antariksh Jung 3D games (v70.1), 3D Reel studio + PUBG jaise button (v70.2).
- ASB Links (repo asbhaibsr/Asbhaibsr-): shortener v50–v65, Google login (v58–v64), tez link banana (v65).
- 13 purane games ka HD/loader/kamzor phone mode (v48, v48.1). Bhool + Car Jam HD background lag gaye (bgx_bhool5/5n, bgx_jam3/4).
- 90 prompt sheet me 89 tasveer par "ban gayi" tick hai.
- ⚠️ Koi bhi version asli phone par test nahi hua (Claude ke paas browser/phone nahi tha).

---

## ⏳ Baaki hai (poora)

### 🎮 ASB Games — 40 naye games (Asad Claude Code me banayega)
- Blueprint: `pending/blueprint_40_games.md`. Har game alag, naya game (home page nahi). 6 phase me:
  1 Puzzle: Parking Jam, Traffic Escape, Ball Sort, Fruit Blast, Block Escape.
  2 Brain: Sudoku, Chess Master, Memory Match, Word Connect, Tile Master.
  3 Physics: Bridge Builder, Rope Master, Screw Master, Pin Rescue, Draw To Save.
  4 Arcade: Bubble Shooter, Knife Hit, Stack Tower, Ninja Jump, Sky Runner.
  5 Adventure: Treasure Hunt, House Builder, Car Mechanic, Chef Master, Zombie Escape.
  6 Baaki sab + testing + publish.
- Apne naam (kisi aur game ka naam nahi): Parking Nikalo, Raasta Do, Gend Jamao, Phal Dhamaka, Lakdi Nikalo, Mithai Match (Candy Crush nahi), ASB Ludo (Ludo King nahi), Chaku Nishana (Knife Hit), Line Se Bachao (Draw To Save). Chess Master / ASB Ludo = purane chess.js / ludo.js ko upgrade.
- Image name prefix (batch 1–8): pj te bs fb be | sd cm mm wc tm | bb2 rm2 sm pr ls | bsh cn st nj sr | th hb cmk cf ze | bwb nm wcn pp am | mt ho me cmt bp | ms2 br mg pm al. Common: ui6_sheet, lvl_sheet.
- 134 prompt: `pending/prompts_40_naye_games_aur_hd.md`. 24 Dec ko inme se ek bhi naam repo me nahi mila (Asad ne kuch bana li ho to abhi chat/phone me hain, repo me daalni hain).
- Batch-batch banana, har batch ki tasveer aane par ek push.
- Games app (Play Store) me **bottom nav bar nahi aur Rewards nahi** — wo sirf Mini App + website me.
- Har game ki checklist (blueprint #6): logo, home bg, Play, Continue, level select (lock/unlock), How to Play, Pause, Restart, Sound/Music alag, Vibration, Hint, Boosters, Stars, auto Save, jeet/haar screen, animation, kamzor Android par smooth.
- Awaaz: blueprint ke hisaab se har game ki apni (click pop, start tune, sahi/galat, level complete, star, coin, game over). Music abhi repo me nahi — ElevenLabs se music ka idea (Asad ke credits) Asad se poochna.
- 🙋 3 faisle Asad se baaki (Claude ki salah bracket me):
  1. Har game ka home: (common layout + har game ki apni theme)
  2. Level complete: (1–3 star + score)
  3. Ads: (rewarded + kabhi kabhi interstitial, beech level me kabhi nahi)

### 🎮 Purane 13 games
- 13 HD background ke prompt (teer_hd, rangmilao_hd, rangshapes_hd, ekline_hd, maze_hd, dabba_hd, rangbharo_hd, dukaan_hd, phalkaato_hd, chupke_hd, ludo_hd, chess_hd, carrom_hd) — tasveer aate hi lagani (abhi wale bg ~466x832 chhote hain). Prompts: `pending/prompts_40_naye_games_aur_hd.md` ka "Purane games HD" hissa.
- Asli 3D nahi hua (three.js / Godot rewrite chahiye) — skills aur repos neeche.
- Round 18: `level_ribbon` tasveer nahi aayi (s32cnribbon repo me hai, uski jagah laga sakte). Baaki 4 (jam_play_bg, jam_menu_bg, bhool_bg_day, bhool_bg_night) lag gayi.
- 63 tasveerein repo me hain par kahin nahi lagi — kahan lagengi: `pending/image_audit_63_unused.md` (level complete stars, gift/chest, boosters, lock, coin, NEW/POPULAR label, Asad mascot ms_* 10 pose, mz_* maze set, ld_d1–6 Ludo dice, cr_board, cj_man1–4, Phal Kaato theme bg, asbgames_feature).
- Ads sheet (f8b074c9) native app ke liye rakhi hai. 3 Phal Kaato ki milti-julti sheet use nahi hui.
- Bhool Bhulaiya / Dabba Jodo / Rang Shapes / Ek Line me gehra upgrade nahi hua (sirf common effects).
- Round 13 se baaki: TRUST NOTHING Shadow-Fight jaisa look (tasveer chahiye), Mini App splash tasveer, guide ki tasveerein, Chupke hero art, Phal Kaato me sikkon se blade, har awaaz ko sahi action se jodna (awaazon par naam chahiye).
- 🚗 **Car Jam** — gaadi, sawari wale log, mela background, banner lag gaye (v43.1, v68). Baaki: bus me sawari bithane wala hissa — *Asad ka jawab chahiye*.
- 🏃 **TRUST NOTHING Safar** — (v68: Gufa + Hari Ghati duniya aur ninja hero lag gaye) baaki: open world (ghoomo kahin bhi, ghar / building / zameen ke neeche), Shadow Fight jaisi ladai, sabse zyada troll. Ek hi bahut lamba, bahut mushkil Level 1. Tasveer: hero 8 pose, 4 dushman, 12 block, 6 ghar, aasmaan, gufa, banner.
- ✏️ Ek Line advanced, Rang Bharo me asli paani jaisa, games user ke khel ke hisaab se badlein.
- Purane games ke text theek karna.
- Lambe samay ka goal: Play Store ka native Android app, bina server, levels phone par hi bante hain.

### 🧰 Free skills repos (Claude Code me use karne ke liye)
- https://github.com/gamedev-skills/awesome-gamedev-agent-skills — 79 SKILL.md (Godot, Unity, three.js/Phaser, shaders). Tasveer nahi hai isme.
- https://github.com/cloudai-x/threejs-skills — 13 three.js guide (MIT).
- https://github.com/majidmanzarpour/blender-game-skills — tasveer se 3D model. Cloud Claude Code me Blender headless chalega, uske liye network **Full** karna padega. Model APK ke andar jayenge.
- Jaan-boojh kar chhode: scenario-labs/skills (Scenario account/credit chahiye), awesome-3d-skills (sirf links ki list).

### 🖼 3D / graphics / sounds repos (Asad ne 22 Dec ko diye)
Asad ke shabd: inme se kaam ki cheezein lo (3D games, graphics, awaaz). ⚠️ License abhi kisi ka check nahi hua — code ya awaaz sirf wahan se jahan license allow kare (MIT / CC0 jaisa), LICENSE + CREDITS saath rakho. Game ka idea le sakte hain, naam / tasveer / look copy nahi.
- Dhoondhne ki jagah (GitHub topics):
  - https://github.com/topics/3d-game
  - https://github.com/topics/play-online
  - https://github.com/topics/threejs-game
  - https://github.com/topics/open-source-game?o=desc&s=updated
  - https://github.com/topics/survival-game-browser-game
  - https://github.com/topics/game3d
  - https://github.com/topics/web-games
  - https://github.com/topics/unity-3d-game
  - https://github.com/topics/3d-graphics-engine
- Collections: https://threejs-games.github.io/ (repo https://github.com/threejs-games/threejs-games.github.io) — Graveyard Survival, Warplane, Kill All the Orcs, Moon Landing. sausi-7/games (142 browser games), AURUM Game Hub (100 browser games).
- Games jo Asad ne naam se bataye: Claude of Tanks (tank ladai, 311 gaadi, 33 maidan, 15 mode), Afterfall (3D zombie survival + colony, Three.js + TypeScript), MineWorld (voxel sandbox, mobile touch), FlooDead (3D horror survival, WebGL roshni).
- GTA Vice City WebAssembly port bhi list me tha — ye Rockstar ka game hai, iska code / data use nahi kar sakte.
- Awaaz: https://github.com/JimLynchCodes/Game-Sound-Effects, https://github.com/Citedy/game-sounds
- Pehle se ho chuka is tarah ke repos se: Seventh Gun, Antariksh Jung (v70.1), Free Firearm Sound Library (v70). Neeche wali list dekho.

### 🎮 Asad ke diye repos (24 Dec) — kya hua, kya baaki
- ✅ Seventh Gun, Antariksh Jung (MIT) laga diye. ✅ Free Firearm Sound Library (CC0) ki awaaz Camera War me.
- ⏳ **Browser Shooter** (vkopitsa, MIT, CS jaisa 5v5) — React + bahut saari libraries (npm) chahiye; yahan npm band hai. Next: GitHub Actions me build karke /g/fps/ par lagana.
- ⏳ **War is War** (fpsoto) — LICENSE nahi hai, code copy nahi kar sakte. Idea (pul par sena, +1 SOLDIER board ko goli maaro) se apna naya game banana baaki.
- PanderMusubi wali repo me sirf 2 sample hain (PPSh + talwar) — talwar wali awaaz Chupke game me lag sakti hai.
- Tomoya / ramonsaraiva (Unity, bina license) — sirf idea: Dibba Uchaal ban gaya.
- 3D games ke banner game ki screen se bane — Asad ChatGPT se acche banner de to badal denge.

### 📸 Camera War (v70) — asli phone par jaanch
- AI (MediaPipe) internet se aata hai (jsDelivr / unpkg) — yahan test me ye site band thi, isliye nakli camera + nakli pose se jaancha. Asli phone par dekhna: sar ke upar jaan ki patti + chot ke nishaan sahi jagah chipakte hain ya nahi.
- ASB Games app: naya APK (1.1) /ASB-Games-beta.apk par — purana hata kar naya daalna (Play Store wali key se bana hai; jab Play Store par aayega tab bhi yahi key).
- Hathiyar abhi code se bani tasveer hain — Asad chahe to ChatGPT se weapon sheet banaye, wo laga denge.

### 🖼 Tasveer (Asad banayega)
- 90 prompt wali sheet: https://claude.ai/artifact/3hVHHSRaGK2kRkca2vKXeZ — 24 Dec ko 89/90 par "ban gayi" tick (sirf CHS-02 baaki, wo 💤 code se banegi). Jo bani hain, unme se jo chat/repo me nahi aayi, wo bhejni hain. Puraani line "57 prompt baaki" ab purani ho gayi. Poori list: `pending/prompt_sheet_90.md`.
- 40 naye games + 13 HD: https://claude.ai/artifact/R1a7cuo28fDXCC6Wu6JBUH (tick sirf Asad ke phone me) — 134 prompt `pending/` me copy.
- Camera War ki asli dikhne wali bandook + button ki tasveer: ElevenLabs par 24 Dec ko "busy" aaya — dobara banana, ya Asad ChatGPT se de.

### 🎬 3D Reel / reels
- GitHub → Settings → Secrets → Actions me `GEMINI_API_KEY` daalna (aistudio.google.com → Get API key, free) — tab "apna prompt" wali reel AI likhega. Bina key bhi chalti hai (milta feature).
- Story reel (v45) ka asli Telegram par bhejna test nahi hua. GH_TOKEN (reels) Asad ka step.

### 📱 Mini App / website
- 🎤 Online game me awaaz wali baat (voice chat) bani hui hai par lagi nahi — v53 ne website par mic band kiya hai (Permissions-Policy microphone=()). Asad haan bole to mic sirf games page par kholna + Android app me RECORD_AUDIO.
- 🟦 Google H5 Games Ads ka code bana hua hai (lagaya nahi) — AdSense + H5 approval ke baad lagana.
- 🎯 Game Tasks: har game ki apni "jeet" ginti hoti hai. Jin games me haar ka screen alag emoji se aata hai (💔 ⏰ 😵 🚦 🚨 ke alawa), wahan "lagataar jeet" wala task haar par 0 nahi hoga — naya game banate waqt yahi emoji rakhna.
- 🎯 Game Tasks ka koi admin command abhi nahi (limit env se badalti hai: GT_DAY_MAX, GT_DAY_PTS, GT_GAP, GT_SHARE_PTS, GT_SHARE_DAY).
- Posts par "Dekho = +10 pts" + cover tasveer (APP-05 aani hai).
- Aadhi khaali tasveerein, home tiles ka overlap dobara check.
- Channel ke messages naye design me (CH-01…07 background aani hain) + channel chhodne se rokne ke idea.
- Website games: Monetag ke "website zone" aur "Direct Link" Admin Panel → Ads me bhare hone chahiye (tabhi website par ads + "ad dekho → sikke" chalega).
- Mini App ka page abhi bhi bada hai (purana game code andar) — todne ke liye asli browser test chahiye.
- "Aaj ka Khazana" ka ad wala task sirf Telegram ke andar chalta hai (website par nahi).
- Ads: Asad ke hisaab se Mini App me ads Dec 21 se nahi aa rahe the — /adcheck se dekhna, Monetag dashboard / Admin Panel → Ads settings jaanchna. Live ads yahan se verify nahi hue.
- Upload site par apne hi post ke views alag nahi kar sakte (owner pata nahi) — 15/din cap hai.

### 🔗 ASB Links (repo asbhaibsr/Asbhaibsr-, up.asbrewards.online)
- v51 blueprint me baaki: FastAPI rewrite, Redis/CDN, public payouts feed.
- Dec 23 13:50 ko up.asbrewards.online v49 dikha raha tha — Koyeb us repo ke main se deploy ho raha hai ya nahi, Asad jaanche.
- "Not secure" wali baat dobara nahi dikhi — Asad se exact address lena hai.
- Link banana abhi bhi dheema ho sakta hai: Koyeb free ka jagna, Atlas Koyeb se door region me.
- UP-01 / UP-02 tasveer lagani (agar abhi tak nahi lagi).

### 🤖 Bot
- 📱 v44 (ek phone = ek account): asli phone par test baaki — 2 Telegram account ek hi Telegram app me switch karke Mini App kholo; doosre par laal patti + bot message aana chahiye. Telegram X/Plus, data clear, incognito pakde nahi jaate.
- 🧭 Explore task: ad slot me banner code daalna (/explore slot1 …) + Monetag se poochna ki inaam wale (incentive) visit allowed hain.
- Asad /errors chala kar output bheje — jis command me galti hai wo theek karni hai.
- BOT-01 tasveer: BotFather → Edit Bot → Edit Description Picture (Asad khud lagayega).
- Games admin code-paste (/tn/games?admin=1) live server par test nahi hua.

### 🙋 Asad ke jawab chahiye
1. "Pts nahi" wala game kaunsa hai?
2. Ludo / Chess: dost ke saath online + ek phone par, dono?
3. Car Jam me bus me sawari bitana bhi?
4. 40 games ke 3 faisle (upar likhe).
5. Games ke liye music chahiye? (ElevenLabs credits lagenge)

### 🧑‍🔧 Asad ke apne kaam (checklist)
- [ ] Har push ke baad dono Koyeb service redeploy (bot + ASB Links).
- [ ] Bot Koyeb: `GAMES_ADMIN_KEY` (admin code-paste), free AI key (optional, AI Madad): GROQ_API_KEY / CEREBRAS_API_KEY / GEMINI_API_KEY / CF_AI_ACCOUNT_ID+CF_AI_TOKEN / OPENROUTER_API_KEY.
- [ ] `EDGE_SECRET`: pehle Cloudflare Worker secret, phir dono Koyeb env me same.
- [ ] ASB Links Koyeb: PUBLIC_URL, TG_BOT_TOKEN (= ASB Links bot), TG_LOG_CHANNEL, ADMIN_TG_ID (bot /myid), lamba ADMIN_KEY, MONGODB_URI_2 (optional), GOOGLE_CLIENT_ID (23 Dec ko set bataya), redeploy.
- [ ] Google login: Authorized JavaScript origins me ASB Links ka Koyeb address bhi (asbrewards.online + up.asbrewards.online ho gaye); app In production ho gaya.
- [ ] Google Search Console: dono domain (Cloudflare DNS verify), dono sitemap submit, indexing request.
- [ ] Monetag verification (deploy ke baad).
- [ ] MongoDB Atlas: Network Access 0.0.0.0/0, cluster paused na ho (status.mongodb.com).
- [ ] Telegram login widget ke liye BotFather /setdomain (agar nahi kiya).
- [ ] GitHub Actions secret GEMINI_API_KEY; GH_TOKEN (reels).
- [ ] Naya APK 1.1 phone par daalna.
- [ ] **Sab kuch phone par test** (koi version phone par test nahi hua).

### 🏪 Play Store / baaki (Asad ke haath me)
- Google Play $25 (Visa / Mastercard card), 12 testers × 14 din, production, AdMob link.
- Har hafte /budget dekhna.
- Shortlink sites ki API details.

---

## 📏 Asad ke rules (hamesha)
- Saare games poore phone par chalein (website aur Mini App wale games bhi). Koyeb / Mini App par kuch bhaari nahi — server sirf code deta hai aur record karta hai ki user ne khela. Shuru me ek accha loading page jo sab load kare.
- Sab apna banaya hua: koi bahar ki site/service nahi, website par kisi aur site ka naam nahi (Monetag rahega).
- Browser ke apne function (Image, fetch, canvas) kabhi patch mat karo (v48 me isse Monetag ads ruk gaye the).
- Free code / awaaz sirf wahan se jahan license allow kare (MIT, CC0 wagairah) — LICENSE file + CREDITS saath rakho.
- Kaam batch me karo, main par ek hi baar push. Push se pehle `git pull`.
- "Copyright by - @asbhaibsr" header aur license checks mat hatao (v48.3 startup check, v55 Ref parts).
- Kisi aur game ka naam, character ya look copy nahi — apne naam aur apna design.
- Kaam aadha chhod kar "pending" mat rakho — jo maanga wo poora karke push karo, aur saaf batao kya baaki hai.
