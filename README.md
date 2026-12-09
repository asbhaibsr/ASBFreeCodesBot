# 🎁 ASB FreeCodes Bot (v6.1)

> ## v11.0 — Sab kuch Telegram Mini App me
> App / APK / download hata diya. Bot chup (sirf `/start` par ek jawab). Verify, drop claim, withdraw — sab Mini App ke andar. Browser me gate. Poori list: **[CHANGES.md](CHANGES.md)**.
>
> ## v10.0 — Optional rewarded ads + CPAGrip hataya
> Dil / hint / extra spin ke liye ad **sirf user ki marzi se** (tick + Cancel). Har 100 level par +5 hint (phone me save). Leaderboard / task ke baad kabhi-kabhi ad (4 min gap). CPAGrip poora hata diya. Poori list: **[CHANGES.md](CHANGES.md)**.
>
> ## v9.0 — Ads policy + `?view=` unlock
> Ad dekhne par ab koi inaam nahi (spin / points / dil / hint), har ad-option se pehle tick + Cancel popup, Adsterra static banners (Social Bar nahi), Monetag auto-ad 5–10 min gap + gameplay me band, aur naya `?view=<id>` 2-minute unlock flow.
> Poori list: **[CHANGES.md](CHANGES.md)**. Naya env: `VIEW_API_URL` (Upload Site ka URL).


Telegram Giveaway Bot + Website + Mini App — **Python · aiogram 3 · MongoDB Atlas · aiohttp**, Koyeb par deploy hone ke liye ready.
Bot: http://t.me/ASBFreeCodesBot

> ✅ Ye bot **100% free** hai. Yahan kabhi paise, OTP, password ya card detail nahi maangi jaati. Winner ka proof hamesha channel par post hota hai.

## 🆕 v6.7 (₹10 balance card me, naye user ko ₹5 welcome spin)

- ₹10 ka alag card hata — ab **balance card** (Home) aur **Redeem karo** card (Profile) ke andar: bar, "₹10 redeem ready ✅", "₹10 Redeem karo" button. Baad ke rule ki baat user ko nahi dikhayi jaati.
- Naye user ki pehli 3 spin me se **kisi ek** par ₹5 (500 pts) — har user ke liye alag (1st / 2nd / 3rd). `WELCOME_BONUS_RS`, `WELCOME_BONUS_IN`.

## 🆕 v6.6 (₹40 special spin, ads 10, Daily Bonus ad)

- Naye user ki 3 welcome spin ab **normal loop** se (pehle 0.50 → 42 → 0.10 fixed tha). `SPIN_WELCOME_SEQ` khaali = loop.
- Wheel ka ₹42 slice ab **₹40** (4,000 pts). Pehla ₹10 **Paid** hote hi user ko **ek SPECIAL spin** (`BIG_SPIN_RS`=40) + message/push — us spin par pakka ₹40. Sirf ek baar; jinhe pehle welcome me 42 mil chuka unhe nahi.
- Ad dekh kar spin: roz max **10** (`AD_DAILY_MAX`, pehle 15).
- Daily Bonus lene ke baad **ek ad** (game khula ho to nahi). Mini App ka auto ad uske 2 min baad tak ruka rehta hai.

## 🆕 v6.5 (pehla ₹10 withdraw)

- **Pehla withdraw ₹10** (`STARTER_WD_RS`): sirf ek baar, **bina dost, bina charge**, UPI / Bank / Mobile / Google Play. Shart: `STARTER_DAYS`(5) din Daily Bonus + `STARTER_TASKS`(3) task + Google se juda account + 1,000 pts balance. Home aur Profile par progress card + agla kaam ka button.
- Iske baad normal rule: ₹50 + refer loop (ye ₹10 wala loop me gina nahi jata). Reject hua to ₹10 phir se le sakta hai. Admin card par "🎁 PEHLA withdraw" likha aata hai.
- Mini App me game / popup / wheel ke beech interstitial ad nahi (v6.4).

## 🆕 v6.3 (wheel loop, floating Games button, nayi images)

- **Bonus Wheel loop** (`SPIN_LOOP`): welcome spin ke baad har user ka kram `5,0,5,10,5,0,10,5,10,50,5,10,0,50,5,0` (0 = Agli baar), phir dobara. Kabhi kabhi bonus: 500 (`SPIN_B500_PCT`=2%, 20+ din streak), 1000 (`SPIN_B1000_PCT`=1%, 20+ pakke dost), 4200 (`SPIN_B4200_PCT`=1%, 100+ dost **aur** 200 din streak). Roz ki limit poori ho to bonus nahi. Rules & Odds aur /rules page par yahi dikhta hai.
- **🎮 Games:** Home ka bada card hata — ab neeche kone me tairta (floating) button, scroll par bhi wahin. Games page par banner. Game time ke seedhe points nahi — sirf Gamer badge claim (v6.9).
- **v7.3 🏹 Teer Nikalo + Offline Games:** Home par neeche 'Offline Games' card (dono games). Teer Nikalo: teer par tap = nok ki seedh me bahar; takkar = -1 ❤️ (3 dil). Unlimited levels, har baar naya shape (dabba, dil, heera, gol, plus, A-Z, number, ASB) — har level ka hal pakka. '✍️ Apne naam ka level' ad dekh kar. Boosters sirf ad se (kabhi zabardasti nahi): 💡 Hint, 💣 Boom, ⏱ +30s, ❤️ dil wapas. Kuch timer level tez. Rang Milao me bhi timer level par 3 dil + ⏱ +30s. Dono me ☀️/🌙 Light/Dark mode. Skip nahi. Words: Teer ke bhi 10/25/50/100 (`teer` key, Admin me). Data: `asb_tn`, `asb_gm_theme`.
- **v7.4 🧘 Break reminder + safai:** Offline games + GameMonetize games ka roz ka time milakar (sirf phone me, `asb_play`) — 30 min, 1 ghanta, phir har +30 min par 'Thoda break le lo' popup (raat 11 PM–5 AM me 20 min par). Popup ke dauran level ka timer rukta hai; '👍 Break leta hoon' game band karta hai. Games ke task-words ab app/JSON me chhupe (XOR+base64: `rm_wx`), seedhe padhne me nahi aate. Bina kaam ka purana code hataya.
- **v8.0 🎮 Games hub + 🔊 awaaz + 2 naye games:** 🎮 button → Online / Offline Games. Net band = app khud Offline Games kholta hai; net aaye to upar "↩ Wapas jao" patti. Home ka Offline card hataya. Naye offline games **Dabba Jodo** (8x8 block, mission + classic) aur **Bhool Bhulaiya** (ASB stickman maze: bhoot, chaabi-darwaza, andhera, timer) — alag files `static/play/*.js` (route `/play/`), sirf kholne par aati hain, SW phone me rakhta hai. Rang Milao / Teer Nikalo zyada mushkil. ElevenLabs voice: `static/play/vo_game.mp3` + `vo_app.mp3` (line ka time `VO` map me), ⋮ menu me 'Bolne wali awaaz' ON/OFF. Ads sirf level ke beech (khel ke beech wala ad hataya). Game words ab har user ka apna code `WORD-AB12` (`game_code_sig` = JS `gSig`): task ka code = sirf WORD, server user ka code check karta hai.
- **v8.1 🔊 Awaaz har jagah:** Code se bani awaaz pehle se kaafi tez (compressor ke saath), har game action ki alag awaaz (pick, place, clear, combo, gem, whoosh, boom, thud, key, door, ghost, tick, fail, hint, power). `static/sfx/<naam>.mp3` daalo to wahi bajegi (ElevenLabs) — naam upar SFX block me. Header me 🔊/🔇 button (ghanti ke paas). Redeem par saaf likha: pehli baar ₹10, phir ₹50 se upar jitna bhi. Bhool Bhulaiya banner size fix.
- **v8.4 🏹 Teer Nikalo naya + 📋 Aaj ke kaam + ✨ chamakta games card:** Teer Nikalo ab poora board saanp jaise lambe teeron se bhara (pehle raaste banao, phir khel kar jaancho — atke to teer ulta/tukde; har level hal hota hai). Board level ke saath 30x39 tak, A-Z wale level hataye; tasveer wale shape (`TN_SIL`: chidiya, insaan ka sir, machhli, ghar, rocket, seb, billi, ped, titli, chaand-tara, cup, masjid, sitara). Chhote cells par 🔍 zoom (ungli se khiskao), tap ungli uthane par. Sthir teer alag canvas me (tez). App khulte hi "Aaj ke kaam" popup (daily, task, ad-spin, spin, giveaway, drop, 4 kaam, level/gamer inaam, ₹10 progress) + header 📋 button (gintee ke saath); 40 min me dobara nahi, "Aaj mat dikhao". 🎮 chooser me 200+ Online Games card chamakta (rang badalti border, shine, 🔥 badge, ▶ Khelo). 10 nayi ElevenLabs awaazein: open, gift, combo, gem, pop, fail, power, win, spin, success.
- **v8.5 🛠 Admin buttons + video points + jaanch:** Telegram me video ka ✅ Approve / ✅ Complete dabane par pehle poochta hai kitne points (default, aadhe, chauthai, apna number, 0); card par hi likha aata hai kya hua aur purane button hat jate hain. Withdraw card par "Paid kar diya" / "Reject" ka confirm usi card par (naya message neeche chhup jata tha). App ke Admin → Videos me bhi points poochta hai. Video limit: Free Fire edit roz 1, app wali video hafte me 1. Jaldi dabaya button ab gira nahi jata (pehle 0.6 sec ke andar wala chupchap gayab ho jata tha). Koi handler toote to user ko jawab + admin ko wajah (dp.errors). Top > Referrers aur admin "aaj diye points" me aggregate ka bug theek (pymongo async me await chahiye). GameMonetize game URL me gd_sdk_referrer_url (domain saaf jaye); report me "Aaj online games khele". Giveaway tab khaali data par crash nahi karta.
- **v7.2 🎨 Rang Milao (offline game):** Home par sabse neeche card + net jaate hi popup. Rang ke bindu jodo, poora box bharo; 5x5–10x10 sab khule, levels unlimited (phone khud banata hai, aage mushkil), kabhi-kabhi timer level. Sab data phone me (`asb_rm`). Net chalu ho to ~3 min me ek ad; hint sirf ad dekh kar. 10/25/50/100 jeet par word — Admin Panel → Settings → 'Rang Milao words' me dekho/badlo (task ka code bana sakte ho). `sw.js` v15 game ki tasveerein pehle se rakhta hai.
- **v7.1 Games:** feed ab mobile games (`platform=1`, `GAMES_MAX`=200). Game player me **🎬 Kaise khelein** — GameMonetize walkthrough video `/walk?id=` (apne domain par, kamai domain se; `GAMES_WALKTHROUGH=0` = band). Video ke points nahi, us dauran game time nahi ginta.
- **v7.0:** Gamer badge **har mahine** naye sire se (is mahine ka game time `gmo`, claim `gcl`+`gclm`). Channel goal par pichhle 7 din me app kholne walon ko **+500 pts** (`CHGOAL_PTS`, admin se badlo; sirf jab goal sach me pura ho) + purane jaisa spin. Squad / Channel goal cards naye icons ke saath saaf; extra cards par ▴ chhota-karo button; kisi ke naam par tap = poori profile (balance, streak, level, Gamer badge, achievements); achievements mushkil; Profile se 'Photo lagao' button aur Redeem card se photo hata.
- **v6.9 Gamer Badge Task:** kul game time se badge — Gamer (3 ghante) → 1000 pts, Pro Gamer (10 ghante) → 2000 pts, Game Master (25 ghante) → 3000 pts. Har badge EK BAAR claim (`/api/gamer/claim`, ledger type `gamer`). Roz max 2 ghante gine jaate hain (`GAMER_DAY_CAP_MIN`). Setting: `GAMER_TIERS=180:Gamer:1000,600:Pro Gamer:2000,1500:Game Master:3000`. Inaam ASB ki taraf se (GameMonetize support: loyalty system apni site me khud bana sakte ho). Top me **🎮 Top Gamers** (is hafte). Drops page par naya banner.
- **Refer:** dost ko 5 min game bhi khelna hoga (`REF_GAME_MIN`=5, 0 = band). Ye shart tabhi lagti hai jab games list chal rahi ho. Time tabhi ginta hai jab game khula ho, screen on ho aur game ko chhua ho.
- **Images:** `brand/ic_games.webp`, `ic_gametime.webp`, `games_banner.webp`, `top_banner.webp`, `splash.webp`, `ach_1..10.webp` (achievements).

## (purana) v6.2 (levels ki shartein, withdraw bill, refer loop, games)

**Badli files:** `bot.py`, `site_app.py`, `static/index.html`, naya `static/ads.txt`.

- **Popup fix (Mini App):** popup ab Telegram ki asli dikhne wali height ke andar khulta hai, lamba ho to andar scroll. Popup khulte hi neeche ka nav chhup jata hai.
- **Profile frame:** photo ke charo taraf level ka rang + chhota badge (header, Profile, Top list, entries). Level card me badge ke upar apni photo.
- **Level popup:** kisi bhi level par tap → kya milega + kya karna hai (kamai, task, spin, entry, dost) progress ke saath + "Karo" button.
- **Level shartein** (`LEVEL_REQS`, task:spin:entry:refer, Silver se Cosmic): `1:2:2:0,3:5:5:1,5:10:10:2,8:15:15:2,10:20:20:3,13:26:26:3,16:33:33:4,20:40:40:4,25:50:50:5`. Ginti har round me nayi.
- **Refer loop** (`WD_REF_EVERY`=3): withdraw #1 par 1 pakka dost, #2 #3 free, #4 par 1 naya dost … (`1` = har baar dost).
- **Pakka dost:** dost 1 giveaway entry (code daal kar) + pehle `REF_FRIEND_TASKS`(2) task kare.
- **Withdraw bill** (`WD_FEES`=`5,2,3`): Platform charge + App kharch + Server kharch, phir "Aap ab ₹X nikaal sakte ho". Google Play me code ki poori value, charges upar se. Level badhne par App kharch kam (`WD_APP_FEE_LEVELS`=`2:1.5,4:1,6:0.5`). Reject par poora kata hua wapas.
- **Achievements** (Profile), **Level-up share card**, **Weekend 2x** ab default ON (`WEEKEND_BOOST_MULT`=2, band karna ho to 1).
- **🎮 Games:** Home par Games card → GameMonetize games (`GAMES_FEED_URL`, `off` = band). Seedhe points nahi; Gamer badge claim par points (v6.9).
- **`/ads.txt`:** `static/ads.txt` (GameMonetize sabse upar). Aur lines: `ADS_TXT_EXTRA` env.

## (purana) v6.1 (samajhne me aasan + wapas aane wale users)

**Badli files:** `bot.py`, `site_app.py`, `static/index.html`, `static/icons.json`.

**Users ke liye**
- Bot start: ek bada **▶️ Shuru karo** (app), 🔑 Code daalo, ❓ Madad, ➕ Aur options. Messages chhote (button font waisa hi).
- **Code dono jagah:** bot me bhi aur Mini App → Giveaway me bhi (same lock, same channel-join check, same entry).
- **Withdraw rule saaf:** ₹ balance + pakke dost ka progress (Home, Kamai, Madad). Galat code lock `LOCK_HOURS` (default 6) — pehle se dikhta hai.
- Home: 3-step starter guide, Happy Hour banner, live payouts, 12 icon tiles; har tab ke upar 1 line "yahan kya karna hai".
- Aaj ke 4 kaam · Hafte ka mission (`WEEKLY_DAYS` din Daily Bonus = `WEEKLY_SPINS` spin) · Streak freeze (har 7 din 1) · Levels (Silver/Gold/Diamond bonus) · Ticket shop (`SHOP_SPINS_PER_TICKET` spin = 1 chance).
- "Wapas aao" DM: Day 1 / 3 / 7 (3 aur 7 par +1 free spin), raat me nahi, band karne ka button.

**Admin**
- Panel: 📈 Funnel · 🔎 User Dekho · ⚡ Happy Hour · 🗑 User Data Delete.
- `/funnel` · `/user <id>` · `/deleteuser <id>` · `/boost 2 3` (2x, 3 ghante) · `/boost off` · **`/updatemsg`** (users ko "bot update ho gaya" message — audience chuno, abhi ya schedule).
- **User data delete:** ID → card → delete (welcome spin dobara milegi ya nahi, dono option). Pending withdraw ho to rukta hai. Paid withdrawals / winners ka record bacha rehta hai; hisaab ki copy `deleted_users` me.
- Broadcast: audience (sab / naye / inactive / verified / verify baaki) + schedule (1 ghante baad / kal subah 9).
- "Problem batao" me pehle FAQ jawab, phir admin tak. Refer fraud alert (`FRAUD_REFS_PER_HOUR`).

**Naye env (sab optional):** `LOCK_HOURS`(6) · `WEEKEND_BOOST_MULT`(1=band, 2=Sat/Sun double) · `SHOP_SPINS_PER_TICKET`(3) · `SHOP_MAX_PER_DAY`(3) · `LEVELS_CFG`(Silver:20:2,Gold:100:3,Diamond:500:5) · `WEEKLY_DAYS`(5) · `WEEKLY_SPINS`(3) · `NUDGE_PER_RUN`(40) · `FRAUD_REFS_PER_HOUR`(8) · `MIS_BONUS_SPINS`(1)

## 📁 Files (GitHub repo me ye sab hone chahiye)

```
bot.py              ← main bot
site_app.py         ← website + Mini App API server
static/index.html   ← Mini App page
static/icons.json   ← saare 53 icons (ek text file)
static/Spin/        ← spin wheel images
requirements.txt  Dockerfile  .gitignore  .dockerignore  .env.example  README.md
```
GitHub app/web par `static/index.html` banane ke liye "Create new file" me naam `static/index.html` likhein — folder khud ban jayega.

**Update karna ho:** upar ki 4 file (`bot.py`, `site_app.py`, `static/index.html`, `static/icons.json`) replace karo, `.env.example` / `README.md` bhi. Naye env sab optional hain. Phir Koyeb redeploy.

## ✨ Features

### 🎁 Giveaway
| Feature | Kya karta hai |
|---|---|
| 🔑 Code entry | User code bhejta hai, ek giveaway me ek hi entry; galat code par lock (default 3 galat ke baad 6 ghante, `LOCK_HOURS`) |
| 📍 Multi-platform links | Ek hi video YouTube + Instagram par ho to **2-4 links** do (`Instagram - link`, `YouTube - link`). User kisi bhi platform par ja sakta hai; har platform ka alag button |
| 📝 Note | Link ke alawa bhi bata sakte ho ki code kahan milega (jaise "Channel ke pinned post me"). Link skip kar sakte ho |
| ⏰ Winner date/time | Optional. `12 nov 9pm`, `kal 8:30pm`, `15/11 21:00` likho ya quick button dabao. Post, entry-confirm aur website par dikhta hai |
| 🔔 Time par ping | Winner time aate hi admin ko message (Random Pick / Select Winner button ke saath). Auto-winner nahi hota, kyunki redeem code aap dete ho |
| ⏳ 1 ghante pehle reminder | Winner time se 1 ghanta pehle entry karne walon ko DM reminder (agar giveaway 1 ghante se zyada pehle bana ho) |
| 🔒 Entries band (optional) | Winner time ke baad naye log entry nahi kar sakte (Preview/Edit card me ON/OFF) |
| ✏️ Edit Giveaway | Code, links, note, winner time, admin message — jo chahe wahi badlo. Entries safe rehti hain. Channel post khud update hoti hai |
| 📣 Repost | **Sirf chal rahe giveaway** ki post channel par dubara bhejta hai (purani delete). Khatam giveaway ka data delete ho jata hai, isliye uski repost nahi hoti |
| 📩 Admin message | Sahi code daalne par user ko DM me jata hai (optional, Skip kar sakte ho) |
| 🏆 Multi-winner | Ek giveaway me 1 se 5 winners, har ek ka alag redeem code |
| 🎲 Random Pick | Tickets ke hisaab se weighted random winner |
| 📣 Winner Proof | Winner declare hote hi channel par proof post; purani giveaway post "khatam ho gaya" ho jati hai |
| 🏆 Pichhle Winners | User ke menu me button: pichhle 5 winners (poora naam) + proof link |

### 🚀 Growth features
| Feature | Kya karta hai |
|---|---|
| 🛡 Verification | 1-tap math captcha — fake accounts/bots rokta hai |
| 👥 Refer & Earn | Referral link; verified dost = +1 ticket |
| 🎁 Daily Bonus | Roz claim, streak 3/7/14/30 din par +1/+2/+3/+5 tickets |
| 🎯 Reward Cards | Streak / refer poore karo, redeem code pao |
| ⚡ Free Code Drops | Time par live drop; Fast (sabse pehle tap) ya Lucky (random) mode |
| 🏅 Leaderboard | Top referrers / streaks (poora naam) |
| 🤝 Sponsors | Admin sponsor channels add karta hai; code dene se pehle join karna padta hai |
| 📢 Promo Broadcast | Koi bhi message + optional link button |
| 📣 Mini App Notice | Maintenance / offer ka notice Mini App ke upar sabko dikhta hai |
| 🌐 Website + Mini App | Live giveaway (saare platform links + winner time), winners proof wall, leaderboard, sponsors, FAQ; Telegram ke andar personal dashboard |

## 💰 (purana) v3 — Wallet, Invite Code, Withdraw, Weekly Leaderboard

| Feature | Kaise kaam karta hai |
|---|---|
| **Refer = ₹0.20** | Dost verify + channel join kare, phir `REF_MATURE_DAYS` (v4: 3 din) channel me rahe to referrer ke **balance** me ₹0.20 (+ 1 chance + refer card progress). `REF_REWARD_RS` se badal sakte ho. |
| **Invite Code** | Har user ka invite code = uski **Telegram ID**. Bot (Refer & Earn → *Invite Code Daalo*) aur Mini App (Profile / Home) dono me daal sakte hain. Pehle channel join check hota hai — join nahi to mana, join karke dobara code daalna hota hai. Reciprocal (A↔B) aur apna code block hai. |
| **Weekly Leaderboard** | Sunday 00:00 IST → agla Sunday. Top 3 ko **₹15 / ₹10 / ₹5** automatically balance me (sirf jinke us hafte **10+ refers** ho). Result channel par bhi post hota hai. Fraud-flag wale ka prize ruk jata hai (admin ko alert). |
| **Reward Cards** | Card complete hone par user **Claim Now** dabata hai → paisa seedha profile balance me. |
| **Withdraw** | Balance ≥ ₹50 par UPI / Bank (A/C + IFSC) / Mobile + **sahi naam**. Request DB me pending save hoti hai, admin ko card jata hai (**Paid / Reject**). Aap paisa khud bhejte ho → *Paid* dabate hi user ko "paise mil gaye?" **Haan / Nahi** buttons jate hain, jawab aapko milta hai. *Reject* par paisa balance me wapas. Admin Panel → **💸 Withdrawals** me saari pending requests. |
| **Start menu** | Small-caps buttons: **▶️ Shuru karo (Mini App)** · *Code daalo* + *Madad* · *Video* · *Aur options* (Paise kamao, Spin, Channel, About). About me @asbhaibsr, channel aur group link. |
| **New-user log** | Har naye user ka message log channel me (spike me batch ho jata hai, flood nahi). |
| **Winner result post** | Channel par winner (pura naam, tappable) + participants (jo nahi jeete) side-by-side, quote style. Mini App → Top → Winners me bhi dikhta hai. |
| **Blocked winner** | Agar winner ne bot block/delete kiya hai to wahi code apne aap kisi aur entrant ko chala jata hai. |

**Naye DB fields/collections:** `users.balance_p / earned_p / withdrawn_p` (paise me), `users.wkc.<hafte ki Sunday date>` (weekly refer count), `withdrawals` collection. Purane users ka data safe hai (fields apne aap bante hain).

**Update kaise karein:** purani files (`bot.py`, `site_app.py`, `static/index.html`, `.env.example`, `README.md`) replace karo, naye env variables (upar `.env.example` me) optional hain — default already set hain. Redeploy karo.

## 🛡 (purana) v4 — Ledger, Anti-fraud, Bharosa, Auto Post

| Feature | Kaise kaam karta hai |
|---|---|
| **Paise ka ledger** | Balance har baar `wallet_apply()` se badalta hai: balance + ledger entry **ek transaction me** (credit/debit, refer id, balance_after, time). Same `ref` do baar apply nahi hota (double-credit nahi). Debit me balance kam ho to fail (double-spend nahi). Types: `refer, leaderboard, card, withdraw, refund, admin_adjust, clawback, opening`. Update ke baad pehli baar start par purane balance ki ek `opening` entry ban jati hai. |
| **Meri Kamai** | Bot: *Paise Kamao → Meri Kamai* (last 20). Mini App: *Kamai* tab → *Meri Kamai*. |
| **Invite code anti-fraud** | Sirf naye user (`INVITE_MAX_AGE_HOURS`=48). Galat code 5 baar/din → 24 ghante block. Code lagane se pehle "Ye code **Ravi** ka hai, pakka?" confirm. Pehle se code laga ho to bata deta hai kiska laga hai. |
| **Refer pending → pakka** | Dost verify + join kare to refer **pending**. `REF_MATURE_DAYS`=3 din channel me rahe tabhi paisa, 🎟 chance, card progress aur leaderboard count. Beech me channel chhoda to turant cancel (referrer ko message). Ek saath bahut refers → fraud flag, paisa **held**, admin alert. |
| **Mere Dost** | Har dost ka status: verify baaki / join baaki / pending (kitne din baaki) / pakka / cancel. Adhoora dost ko 24 ghante baad ek DM. ₹50 poora hote hi user ko alert. |
| **Bharosa** | Paid hote hi **proof channel** par post (UPI/account masked + total paid). Withdraw par expected time + **Withdraw status** screen. **Rules & FAQ**, **Problem batao** (admins ko jata hai, screenshot bhi). Mini App me total paid + proof button. |
| **Multi-admin** | `ADMINS` env: withdraw card sab admins ko; jo pehle Paid/Reject dabaye uska record, baaki ko "already done" aur unke card se buttons hat jate hain. |
| **Easy messages** | Chhote, simple Hinglish. Start message me **koi paisa nahi**. 🎟 ko "chance" bola gaya hai (zyada chance = random pick me jeetne ke zyada mauke). |
| **Image / video** | Links **bot.py ke bilkul upar** hain (`ENTRY_VIDEO_URL`, `DROP_VIDEO_URL`, `BOT_VIDEO_URL`, `WELCOME_IMAGE_URL`). Entry video button: start/menu, code daalo, galat code retry, channel giveaway post, Help, Mini App Entry tab. Drop video button: drop teaser/live/done posts, claim DM, Help, Mini App Drops tab. `BOT_VIDEO_URL` (poora bot kaise chalta hai) aur `WELCOME_IMAGE_URL` (start par image) abhi khaali hain — link daaloge to apne aap dikhne lagenge. **Link khaali = button / image dikhta hi nahi.** |
| **Mini App 5 tab** | Entry · Drops · Kamai (wallet, refer, dost, cards) · Top · Profile (sirf profile + settings + FAQ). Drops me "Drop kaise lein?" guide. |
| **Channel auto post** | Har 12 ghante me **ek** post, aur har baar **nayi cheez** (12 topics ghoomte hain): giveaway (kitne log, kitne ne entry ki), bot kaise use karein, weekly leaderboard, drop (kitne codes bache), kamai ke tarike, streak, winners, refer, free Google Play code kaise milta hai, chance (ticket) kya hai, sabse zyada kamai, about. Har post me asli ginti + "kaise karein" steps + buttons (Bot / Mini App / video). Jis topic ka data na ho (jaise drop nahi chal raha) wo skip. Naya post aate hi purana hat jata hai. |

### Admin commands
| Command | Kaun | Kya |
|---|---|---|
| `/balance <uid>` | sab admins | balance, kamaya/nikala, pending refers, ledger ke last 5, ledger-mismatch warning |
| `/adjust <uid> <+/-amount> <wajah>` | sab admins | confirm ke baad ledger me jata hai + user ko wajah ke saath message |
| `/refs <uid>` | sab admins | user ke refers (kaun, kab, status) + **Ban / Clawback / Held chhodo** buttons |
| `/dash` | sab admins | aaj ke naye users, refers, withdraws, total paid, liability |
| `/autopost` · `on` · `off` · `hours 12` · `now` | owner | channel auto post control |
| `/funnel` | admins | Start → Verify → Pehla kaam → Day-2 wapas → Withdraw (aaj / 7 din / sab) |
| `/user <uid>` | admins | user ka poora card (balance, dost, entry, lock, level, pending withdraw) |
| `/deleteuser <uid>` | admins | poora data delete (welcome spin dobara milegi ya nahi — chuno). Pending withdraw ho to rukta hai |
| `/boost 2 3` · `/boost off` | admins | Happy Hour: task inaam + 4-kaam bonus ×2, 3 ghante; channel par auto announce |
| `/updatemsg` | owner | "Bot update ho gaya" message users ko bhejo (audience + schedule) |

Admin Panel → **Stats** me ab sabke balance ka total (liability), total paid aur pending refers dikhte hain. **📅 Aaj ka Dashboard** button bhi hai.

### (purana) v4 update kaise karein
1. Ye files replace karo: `bot.py`, `site_app.py`, `static/index.html`, `.env.example`, `README.md`. Naye folders/files (`tests/`, `scripts/`, `.github/`, `requirements-dev.txt`, `pytest.ini`) optional hain.
2. **Pehle deploy ke baad** ek baar check karo: bot ko task channel me **admin** banana (auto post, proof post, channel-leave detect ke liye) — post karne ki permission ke saath.
3. Deploy ke waqt purane pending referral wale users: jo pehle hi credit ho chuke wo "pakka" ginte hain; jinke verify/join baaki the wo naye rule (3 din pending) se chalenge.
4. Purane users ke balance ke liye ek baar `opening` ledger entry banti hai. Deploy ke dauran 1-2 minute jab dono purana aur naya instance chalein, us beech koi balance change ho to `/balance <uid>` me "Ledger mismatch" aa sakta hai — `/adjust` se theek kar do.
5. Koyeb rolling deploy me kuch seconds purana bot bhi chalta hai — us dauran koi refer purane tareeke se credit ho sakta hai.

### (optional) Tests chalana — ye folder abhi repo me nahi hain
```
pip install -r requirements-dev.txt
python -m pytest -q
```
Tests **nakli database (mongomock) + nakli Telegram bot** se chalte hain: ledger, double-credit/double-spend, invite rules, refer pending/leave/burst/clawback, multi-admin withdraw, proof masking, routing, Mini App API, auto post, backup. ⚠️ Ye asli MongoDB Atlas ya asli Telegram nahi hai — transaction aur sach-much ki parallel race yahan test nahi hoti.

### (optional) DB backup — `scripts/` aur `.github/` abhi repo me nahi hain
- **Phone se (recommended):** repo **PRIVATE** rakho → Settings → Secrets and variables → Actions → secret `MONGO_URI`. `.github/workflows/backup.yml` roz 2:30 IST par backup banata hai; file *Actions → run → Artifacts* me (14 din). Turant chalana ho to *Actions → DB Backup → Run workflow*.
- **Kahin bhi chalana ho:** `MONGO_URI=... python scripts/backup.py` → `backups/backup-<date>.json.gz`. Restore: `python scripts/backup.py restore <file> --yes` (jo `_id` pehle se hai use overwrite nahi karta).
- ⚠️ Backup me users ka data hota hai — repo public na ho.

## 🌐 Website
Aapki Koyeb public URL ek proper website hai. Bot ke menu me **🎁 DAILY BONUS & REWARDS** button isi ko Telegram ke andar kholta hai (kuch install nahi karna). Mini App me user ka apna dashboard (tickets, streak, referrals, rank, referral link) dikhta hai — ye Telegram ke signed `initData` se verify hota hai, to koi doosre ka data nahi dekh sakta. Public page par sirf masked naam (`Ra***`) dikhte hain.

## 🔧 Setup (pehli baar)
1. **BotFather** se token → `BOT_TOKEN`.
2. **MongoDB Atlas** (M0 free): user banayein, Network Access `0.0.0.0/0`, connection string → `MONGO_URI`.
3. **Channels:** Log channel me bot **Admin**. Task channel me bot **Admin** (giveaway post, repost aur winner proof ke liye zaroori; `REQUIRE_JOIN=true` ho to membership check ke liye bhi).
4. Files GitHub par upload karein. ⚠️ `BOT_TOKEN`/`MONGO_URI` kabhi repo me na daalein.
5. **Koyeb:** Web Service → GitHub repo → Builder **Dockerfile** → Instance **Free** → env vars (`BOT_TOKEN`, `MONGO_URI`) → port **8000**, health check path **`/health`** → Deploy.
6. **Bot ko jagaye rakhna:** Koyeb free instance 1 ghante bina traffic ke sleep ho jata hai. UptimeRobot me HTTP monitor banayein: `https://<aapka-app-url>/health`, interval 5 min.
   ⚠️ Winner-time ping aur 1-ghante wala reminder tabhi chalte hain jab bot jaag raha ho, isliye UptimeRobot zaroor lagayein.

### (purana) Update karna (v2 → v2.1)
Naye `bot.py`, `site_app.py`, `static/index.html`, `README.md` repo me daalein — Koyeb auto-redeploy karega. Database purana hi rahega.
- Chal raha purana giveaway (sirf ek video link wala) waise hi kaam karta rahega.
- Edit me ek baar naye links daalte hi wo naye format me aa jayega.

## 👑 Admin guide (`/admin`)
| Button | Kaam |
|---|---|
| 📊 Stats | Users, verified, junk, locked, entries, referrals, sponsors, winners, active code, winner time |
| ➕ Add Giveaway Code | 5 step: Code → Links → Note → Winner time → Admin message → **Preview → Publish** |
| ✏️ Edit Giveaway | Kisi bhi cheez ko alag se badlo ya 🗑 hata do |
| 📣 Repost | Chal rahe giveaway ki channel post dubara bhejo |
| 🏆 Select Winner | ID type karein **ya** 🎲 Random Pick → Redeem Code → (➕ aur winner) → Confirm |
| 📢 Broadcast | Koi bhi message + optional link button |
| ⚡ Free Code Drop | Codes → time → mode → label → confirm |
| 🎯 Reward Cards / 📣 Notice | Mini App ke rewards aur notice |
| 🧹 Clear Junk | Blocked users permanently delete |
| 🤝 Sponsors | Sponsor add/remove (channel ID + join link; bot us channel me admin ho) |

Commands: `/admin`, `/ban <id>`, `/unban <id>`, `/cancel`.

### Links kaise dein (Step 2)
Har line me `platform - link`:
```
Instagram - https://instagram.com/reel/xxxx
YouTube - https://youtu.be/xxxx
```
Platform ka naam na likho to link se apne aap pehchan leta hai. Link nahi hai to **Skip** dabao aur Step 3 me likho ki code kahan milega.

### Winner time kaise dein (Step 4)
`12 nov 9pm` · `12 nov 9:30 pm` · `kal 8:30pm` · `aaj 9pm` · `3 din 9pm` · `15/11 21:00` (time hamesha IST). Ya quick buttons: Aaj / Kal / 3 din / 7 din, raat 9 baje.

### Giveaway ka data kab delete hota hai
Winner declare hote hi giveaway ka code, links, note aur sab entries delete ho jaati hain (aur galat-attempt locks reset). Sirf winner ka proof record (naam, date, proof link) bachta hai taaki "Pichhle Winners" me dikhe. Isliye khatam hue giveaway ko edit/repost nahi kar sakte — sirf jo abhi chal raha hai (winner declare nahi hua) wahi.

## ⚙️ Environment variables
`.env.example` me poori list hai. Ye hamesha apne Koyeb me set karke rakhein: `BOT_TOKEN`, `MONGO_URI`, `TASK_CHANNEL_ID`, `TASK_CHANNEL_LINK`, `LOG_CHANNEL_ID`, `WEBSITE_URL`.
Naye variables (v4 se v6.1 tak) `.env.example` ke neeche wale block me hain. Doosre: `REFERRAL_TICKETS` (1), `MAX_BONUS_TICKETS` (20), `MAX_SPONSORS` (5), `POST_WINNER_TO_CHANNEL` (true), `MAX_WRONG_ATTEMPTS` (3), `LOCK_HOURS` (6), `WINNER_NOTIFY` (`entries` ya `all`).

## 📝 Notes
- Tickets (users ko "chance" dikhte hain): entry = 1 chance. Entry se pehle mile bonus tickets entry par lag jaate hain; entry ke baad mile (referral/streak) seedha entry me jodte hain. Random pick me cap = 1 + `MAX_BONUS_TICKETS`.
- Naya giveaway shuru karte waqt agar purana chal raha ho to bot pooochta hai: ✏️ Edit karo ya 🆕 Naya (purani entries delete).
- Multi-winner me agar kisi winner ko DM na ja paye to jinko code chala gaya unki entry hata di jati hai aur giveaway wapas khul jata hai; baaki winner dobara chun kar declare karein.
- Admin ka input session ab 30 minute tak chalta hai.
- Website 20 sec cache ke saath chalti hai, free instance par halki rehti hai.
- Support: @asbhaibsr

---

## 📱 App (APK) — Phase 1: email + password login
> ⚠️ **v11: APK / app download hata diya (ye section purana hai).** Ab sab Telegram Mini App me.


Ab Telegram ke bina bhi chalta hai: website kholo ya APK install karo → **Naya account banao** (naam + email + password). Purane Telegram users bilkul waise hi chalte rahenge.

**Badli / nayi files:** `bot.py`, `site_app.py`, `static/index.html`, `static/sw.js` (nayi), `static/icon-192.png`, `static/icon-512.png`, `static/icon-maskable-512.png` (nayi), `.env.example`, `README.md`.

**Server par kya hua**
- `POST /api/auth/signup`, `POST /api/auth/login` — password PBKDF2 se hash hokar `app_accounts` collection me; koi plain password save nahi hota.
- Login ke baad ek signed token milta hai (user 90 din, admin 7 din). Baaki sab API pehle jaise hi chalte hain — `initData` ya `token`, dono me se koi ek.
- App-only user ki ID `100000000001` se shuru hoti hai (Telegram ID se kabhi nahi takrati). Account banate hi user verified hota hai, 3 welcome spin milte hain.
- Brute-force rokne ke liye: ek email par 5/min, ek IP par 10/min, ek IP se din me 20 signup, ek device = ek account (ye kamzor guard hai — storage clear karke bypass ho sakta hai).
- `/manifest.webmanifest`, `/sw.js`, icons, `/.well-known/assetlinks.json` — app install ke liye.

**Deploy (Git sirf yahin chahiye)**
1. GitHub par upar ki 9 files replace karo → Koyeb redeploy.
2. Koyeb → Environment: `APP_ADMIN_EMAILS` = aapka email, `APP_SECRET` = koi lamba random text.
3. Phone ke Chrome me apna Koyeb link kholo → login screen aani chahiye.

**APK banana (bina Git, bina PC)**
1. `pwabuilder.com` → apna Koyeb link daalo → Start → Package for stores → Android.
2. Package ID: `com.asbhaibsr.freecodes`, Signing key: *Create new* → Download.
3. Zip me `.apk`, signing key file aur `assetlinks.json` milenge. **Signing key sambhal ke rakho** (update ke liye wahi chahiye).
4. `assetlinks.json` ka content Koyeb env `ASSETLINKS_JSON` me paste karo → redeploy. APK install karo.

**Abhi nahi hua (Phase 2)**
- Admin tab app ke andar (giveaway banana, withdraw Paid/Reject, broadcast) — abhi ye sab Telegram bot se hi hota hai; app me sirf admin pehchaan (`me.is_admin`) aayi hai.
- App-only user ko giveaway ka code DM nahi ja sakta (Telegram hai hi nahi) — in-app inbox chahiye. Tab tak app-only users ko winner mat banao.
- Email verify nahi hota, password bhoolne par admin ko manually reset karna hoga.
- In-app tasks aur ads system.
- Channel-join / sponsor-join check app users ke liye skip hota hai (unka Telegram account nahi).

---

## 📱 v5 — ASB Free Codes App (Telegram + Android app)

### Telegram Mini App (simple)
- Sirf **Giveaway Entry, Drops, Winners, Leaderboard, Refer** dikhte hain.
- Tasks, Spin, Daily Bonus, Wallet, Rewards → ek **App** page par "📲 App Download karo" (link set nahi = *Coming soon*).
- Download link: bot me `/dlink https://...` (hatane ke liye `/dlink off`). Link set hote hi Mini App aur channel posts me "📲 App Download karo" button aa jata hai.
- **Refer:** channel join ki zaroorat nahi. Dost bot start kare + **3 baar giveaway entry** le → refer count (`REF_TASKS_NEEDED`).

### App (APK / Play Store)
- Login screen: **👤 User** (Telegram se Login *ya* email + password), **📢 Publisher**, **🛠 Admin**.
- *Telegram se Login*: app bot ka link kholta hai → user Start dabata hai → purana Telegram data (balance, entries, refer) app me. OTP nahi.
- Naya account par **Refer / Invite code** field. Har app user ka apna 6-ank ka code + share link `/get?ref=CODE`.
- **Publisher Panel**: Task / Ad / Sponsor request + admin se chat. Har request/message admin ko Telegram par bhi aata hai.
- **Admin Panel** (app ke ⋮ menu me, sirf `APP_ADMIN_EMAILS` wale email ya Telegram login se ADMIN_ID): Tasks/Ads banao, edit, ON/OFF, delete; Publisher requests approve/reject + reply.
- App users ke saare bot messages (winner code, withdraw status…) app ki 🔔 Notifications me aate hain.
- Play Store ke liye: `/privacy`, `/terms`, `/delete-account` pages + app me *Settings → Account delete*.

### Nayi / badli files
`bot.py`, `site_app.py`, `static/index.html`, `static/get.html`, `static/privacy.html`, `static/terms.html`, `static/delete-account.html`, `static/icon-192.png`, `static/icon-512.png`, `static/icon-maskable-512.png`, `static/sw.js`

---

## 🚀 v6 — App Admin poora + Phone notifications

### App ka Admin Panel (⋮ menu → 🛠 Admin Panel)
| Tab | Kya kar sakte ho |
|---|---|
| 📊 Stats | Users, app users, entries, pending withdraw, kitne phone par notification ON |
| 🎁 Giveaway | Naya giveaway LIVE (code, links, note, winner time, spins), latest entries, 🎲 random winner, redeem code daal kar **Declare** |
| ⚡ Drops | Naya drop (codes, time `10m / 2h / 9:30 PM`, label, Fast/Lucky, spins), drop Cancel / End |
| 💸 Withdraw | Pending / Paid / Rejected list, detail copy, **Paise bhej diye** / **Reject** (paisa wapas) |
| 📢 Broadcast | Sab users ko message (Telegram DM + app notification), Notice set/clear, App download link |
| ✅ Tasks | Tasks/Ads banao, edit, ON/OFF, delete |
| 🤝 Publishers | Requests approve/reject + chat |

Telegram ka admin panel bhi pehle jaisa chalta rehta hai — dono me se kahin se bhi kaam karo.

### 📲 Phone notifications (free, bina Firebase)
- App khulte hi "🔔 Notification chalu karo" card. Haan dabate hi phone par notification aane lagte hain (app band ho tab bhi).
- Kab aata hai: Drop set hua, **Drop LIVE**, naya Giveaway, Broadcast/Notice, aur personal messages (winner code, withdraw status).
- **Pehle app, phir Telegram:** Drop LIVE aur naye giveaway par app users ko turant notification, Telegram post `APP_HEADSTART_SEC` (default 20 sec) baad.
- Keys apne aap banti hain aur MongoDB (`config` → `vapid`) me save hoti hain. Koi setup nahi.
- APK banate waqt PWABuilder me **Notification delegation ON** rehna chahiye (default ON hota hai).

### Chhote messages
Winner DM, non-winner DM, Drop teaser aur Drop LIVE post ab chhote aur seedhe hain.

### Nayi dependency
`requirements.txt` me `cryptography` (push encryption ke liye) — Koyeb apne aap install karega.

---

## 🎨 v7 — ASB Rewards (app), Video program, Ads, Levels

- **App ka naam:** ASB Rewards (Telegram bot ka naam waisa hi). Naya logo, icon, background, banners, mascot, 10 level badges.
- **Telegram Mini App:** sirf Drops + Leaderboard + "Ad dekho". Giveaway, Refer, Tasks, Wallet sab app me. Admin → Broadcast → *Telegram me giveaway entry* ON/OFF.
- **Points:** 100 points = ₹1 (balance points me dikhta hai, withdraw ₹ me).
- **Levels 1-10:** har level par spin + points, badge ke saath (`LEVELS_CFG`).
- **Ads (Monetag Rewarded Popup):** "📺 Ad dekho = +points". Gap 3 min, roz max 10 (env se badlo). Home par chhota "Sponsored" link.
- **🎬 Video program:**
  - *Gameplay clip* (aapke channel ke liye): approve +500 pts, 500 views +500 pts, hafte me 1. Bot me `/video` se file bhejo ya app me link.
  - *App promo video* (user ke channel par, #asbfreecodes + #ad): approve +1000, 1k views +2000, 10k views +7000.
  - Har video ke saath user ka **consent** (permission) save hota hai — copyright proof.
  - Admin → 🎬 Videos: Approve / Reject / views milestone pay. Telegram par bhi Approve/Reject button aata hai.
- **Giveaway Rules card** (Entry free, limited winners, "not affiliated" disclaimer).
- **Publisher:** naye types — Video promo, Video editor chahiye + "Yahan kya kar sakte ho" card.

### v8.7
- 4 offline games mein ❤️ dil system: 3 dil, har dil 30 min mein wapas aata hai, agle level mein bhi wahi dil rehte hain. 0 dil = timer ruko ya ad dekho (1 ad = 1 dil). Dabba Jodo mein bhi dil (jagah khatam = 1 dil kam).
- Games mushkil: Rang Milao mein timer level zyada aur time kam, Teer mein bada/ghana board aur timer level zyada, Dabba mein zyada target/bhara board, Bhool mein bhoot jaldi aur zyada.
- Login slides par lines ab hamesha dikhti hain (tasveer chhoti ho jaati hai).
- PWABuilder: widgets, file_handlers, note_taking, tab_strip, window-controls-overlay + tabbed.

### v8.6
- Teer Nikalo: full screen, board frame hata, kone ke teer tap hote hain, neeche − / + zoom patti, ungli wala hint, har 10th level Boss (thoda bada/hard), glossy teer.
- Sab 4 offline games: naya background, logo, bada ▶ Khelo button, jeet par trophy + stars, pehli baar haath wala hint.
- Login: 4 nayi slides + app ke baare mein lines.
- Online game "Kaise khelein" video na mile to saaf message.
- App saved data se turant khulta hai (24h), Telegram login jaldi check hota hai.
- Naya update aane par upar "Refresh karo" patti.
- PWABuilder: manifest mein description, categories, screenshots, shortcuts, share target, launch handler; SW mein periodic/background sync.
