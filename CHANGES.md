# Version 0 (1 Jan 2027 se)
> Asad: "version sab ka 0 kardo — bahut bada update (sab kuch badle) tab hi version badlega." Ab se har chhota badlav **Version 0** me hi judta hai (tareekh ke saath); GitHub release `v0`. Neeche ki v1–v120 purani history hai.

## v0 — wheel 1500 aur test task hataya (2 Jan 2027)
- Asad ke kehne par wheel ka 4000 pts khana ab 1500 pts (chance aur shartein wahi). 1000 pts wala waisa hi.
- Sponsor kaam ka admin "Test task" button hataya, sirf asli AdsGram kaam dikhte hain.

## v0 — spin ke inaam aur chhote (2 Jan 2027)
- Asad ke kehne par: special spin (pehle withdraw ke baad) ab 10 pts, naye user ka welcome inaam 2 pts.
- Wheel ka ₹5 wala khana ab 2 pts ka. Purane ₹5 label se koi crash nahi.

## v0 — 💸 Withdraw ke niyam kade + spin ke bade inaam kam (2 Jan 2027, dopahar)
- **📺 Video ad roz 10** (pehle 30), har ad 5 pts, 10ve par +10. Apne aap khulne wale ad kisi ginti me nahi.
- **Pehla withdraw ₹10** (30 ad / kaam ke baad, bina dost). Khadaan ka hafte ka 1,000 Sona wala rule waisa hi.
- **₹20+ withdraw:** is hafte **20 ad / kaam** (user ke khud chalaye: video ad, Khadaan ad, sponsor kaam, task — bot chat me apne aap aane wala ad nahi) **+ is hafte Khadaan me 5,000 Sona**. Har hafte nayi ginti (user field `adw`). Dost wala rasta hata. Admin → Khadaan me `wd_need2`.
- **Fee wapas 10%** (5 + 2 + 3).
- **🎡 Spin:** naye user ka ₹5 welcome inaam → **50 pts**, pehle withdraw ke baad wali ₹40 special spin → **50 pts** (bina kaam ke withdraw na ho).

## v0 — 💰 Naya kamai plan + ⛏ Khadaan v3 (2 Jan 2027)
Asad: "user ko kamane do, meri kamai ho" — user ki kamai badhi, har point ke peeche ad.
- **📺 Video ad:** har video = pakke **5 pts** (pehle +1 spin), roz **30** (pehle 10), 10ve / 20ve / 30ve video par +10 / +20 / +30. Card par agla bonus dikhta hai. (`AD_VIDEO_PTS`, `AD_VIDEO_DAY`)
- **🎯 Sponsor kaam (AdsGram task):** 10 → **25 pts** (`AG_TASK_P2`).
- **👥 Dost:** dost verify + **20 ad / kaam** (video ad, sponsor kaam, task, Khadaan ad) → refer pakka: bulane wale ko **100 pts**, dost ko 100 pts. Dost ke **100 ad / kaam** par bulane wale ko **+200** (ek baar). Commission 10% → **15%**, ab sponsor kaam + Khadaan par bhi. Naya user field `adk` (video / Khadaan ad ki ginti).
- **💸 Withdraw:** pehla **₹5** sirf **30 ad / kaam** ke baad (bina dost, bina charge). Phir **₹20** se, **kisi bhi din** (Sunday wala rule hata): 1 naya dost YA 50 ad / kaam (pichle withdraw ke baad). Fee kul 10% → **5%**. Khazana ad kamai ka 50% → **60%**. Payout "24 ghante"; 18 ghante purani request par admin ko yaad (har 6 ghante).
- **⛏ Khadaan:** free khana 8 → **3 ghante**, ad = **3 ghante** (din me 8). Sona → points rate 50 → **25** (kamai dugni; admin ne khud badla ho to wahi). **Har khadaan ka apna niyam** — Mitti 10 Sona/patthar … Lava 24 (sone wala 30 → 120). Agli khadaan aur kulhadi ab **~1–2 mahine** me (Patthar 25,000 m, Koyla 55,000 m …), badge bhi mushkil (30 din streak, 10 dost, 2 lakh Sona). Admin Panel me "free khana" aur "ek ad = ghante" bhi.
- **⛏ Gudda ab 7 alag jagah khodta hai** (deewaron ke paas), har 20–40 sec chal kar nayi jagah, baayin deewar par ulta mudkar. Khadaan file `khadaan.v107-2.js`.

## v0 — 🎯 Sponsor kaam (AdsGram Task) theek (2 Jan 2027)
- **Kaam karke wapas aane par card dobara ban jaata tha:** user bot / channel se lautta → app data dobara laata → Tasks poora dobara banta → AdsGram ka card nikal kar phir lagta, kaam ka "Inaam lo" kho jaata (AdsGram ko bhi kaam poora nahi dikhta). Ab jab tak card par kaam chalu hai, peeche ka reload us tab ko nahi chhedta (har 2 min wala reload bhi).
- **"Session lamba" par har second naya request band** — pehle card har second dobara banta tha. Ab us baar ke liye ruk jaata hai.
- Task na mile to card 30 ki jagah 5 min baad phir try (galti par 10 min). Card tabhi banta hai jab AdsGram ka task element sach me taiyaar ho.
- 👑 Admin ko card ki jagah wajah dikhti hai (task nahi mila / galti / session lamba) + **🧪 Test task** (AdsGram ka test kaam, points nahi). Bot `/adsgram` me ab: dikha · inaam · task nahi · galti · session lamba.

## v0 — Free Recharge: Telegram kaam + bina share entry (2 Jan 2027)
- Chance list me naye kaam (bot asli member check karta hai, chhodo to chance ghat jaata): 📢 ASB channel join +2 (subtitle me ❤️ reaction ki baat — channel reaction Telegram anonymous rakhta hai, isliye ginti nahi), 👥 group join +2, 💬 group me 1-2 baar baat (+1 har baar, 30 sec farak), 🛟 backup channel join +2.
- Group / backup repo me nahi the: group me admin `/frgroup` likhe, backup channel me `/frbackup` post kare (ya `/fr group ID LINK`, `/fr backup off`; env FR_GROUP_ID / FR_BACKUP_ID / FR_BACKUP_LINK). Tab tak wo kaam page par chhupe.
- Entry poori ka doosra rasta: share nahi karna to neeche ke saare khud-karne wale kaam (Telegram judo, Khadaan, site, ASB Links, channel/group/backup, group baat, Mini App ke kaam, giveaway entry) = entry poori. Page par ginti dikhti hai (X/Y). Ek baar poori = poori.
- Entry poori hote hi / share karke lautne par page apne aap "chance badhao" list par scroll + line "naam upar aayega, recharge jaldi hoga · jitne dost aayenge utna chance".

## v0 — Free Recharge winner ka proof (2 Jan 2027)
- `/win CODE` ya card par "✅ Recharge kar diya" ke baad bot recharge ka screenshot maangta hai; photo aate hi Payment Proof channel (PAYPROOF_CHANNEL_ID) par post: pehla naam, SIM, time (number kabhi nahi) + button "🎁 Free Recharge — register karo" (asbrewards.online/freerecharge) aur "📊 All payment stats".
- "⏭ Bina screenshot post karo" / "🚫 Channel par mat dalo"; winner card par "📸 Proof channel par" (naya screenshot = purana post hat kar naya). Dobara post nahi hota (fr_reg me pp_msg).


## Version 0 · 1 Jan 2027 (raat 4) — 🎁 Free Recharge: dost ka link seedha site + 🌐 website par ads + 🎬 App kaise chalaye video
- **🎁 Dost ka link ab SEEDHA site kholta hai (Asad: "captcha wala link pehle hi aa raha hai, aise koi karega nahi"):** WhatsApp / Telegram par bheja link ab `asbrewards.online/freerecharge-<code>` — pehle captcha / ad wala page nahi. Dost ke aate hi round ginta hai (pehle jaisa, ek browser ek baar).
- **🔗 Link hamesha asbrewards.online ka:** Koyeb / mistral.run wala pata ab link me nahi aata. Sirf tab doosra pata jab main site band ho aur bot ne apne aap fallback lagaya ho.
- **🎯 "Ek baar link verify karo" form save hone ke BAAD:** registration ke baad page par card (15 sec · +1 chance · naam upar). Entry poori hone par bhi ek baar yaad dilata hai. Pehle ye sirf poori entry ke baad khulta tha. Entry ki shart wahi: form + 2 dost + 3 dost + 1 group.
- **🌐 Website par bhi ads:** browser me app ke andar (login ke baad) admin panel wala website ad zone (Monetag) chalta hai, aur "✨ Sponsor offers" me website ka Direct Link. Telegram Mini App aur ASB Games app me koi badlav nahi.
- **🎁 Website par "ad dekho → bonus / 2x":** Monetag ke rule me website par ad ke badle inaam dena mana hai (account band ho jata hai) — isliye website par ye button dabane par saaf sheet: "Ad wala bonus Telegram me milta hai" + **🚀 Telegram me kholo** (wahi account, wahi points). Telegram me pehle jaise ad chalta hai.
- **🖼 BotFather loading icon v3:** BotFather ne kaha "path 1024 byte se bada" — naya simple icon (taj + gola + ASB), path sirf ~0.7 KB. Bot me **/splash** ab yahi file bhejta hai (purani v2 file rakhi hai).
- **🎬 App kaise chalaye (tour video):** Admin panel → Settings → "▶️ Samjhane wali videos" → **"🎬 App kaise chalaye (tour video) — YouTube link"** me link daalo. Users ko Home par "🎬 App kaise chalaye?" card dikhega — tap karte hi video app ke andar hi chalta hai (YouTube par dekho ka button bhi). Bot ke /start me bhi "▶️ How the bot works" button aata hai.

## Version 0 · 1 Jan 2027 (raat 3) — 🧹 Posts poore hatae + 🔗 ASB Links link pakke + 📱 Free Recharge form saaf
- **📤 Posts / 👀 Post dekho poora hata:** Mini App ka Posts page, "+ Apni post", `?view=` unlock, Home / Creator wali posts patti, drop-claim ke kaam me "Post dekho", Khazana me "post", Kamai guide, search, admin ka Creator Posts — sab band. Server: `/api/post/*`, `/p/<id>`, `/api/view/*` (post wale) hataye. Bot: `/postrate`, `/start p_…`, post views ka inaam hata. **Data mita:** `posts`, `post_views`, `post_reports` + config `posts` + user ka `pv_d` (ek baar, startup par). Baaki kuch nahi chhua.
- **💎 Aaj ka Khazana ab 2 kaam:** ad + game level (`/khazana ads levels pts spins week`). DB me purana "5 post" pada ho to bhi 0.
- **🧹 Aur purani cheezein:** purane Android app ka "App download link" + "entry sirf app me" (admin + `/dlink`), #ASB10KChallenge ki Reel Report, Adsterra ki purani keys, khaali "Survey & Offers" (partner jude tabhi dikhega), bot ki "PubScale" line. Website ka "Earn Money" hissa ab ASB Links (link banao) ki baat karta hai — pehle ek galti se wo kabhi dikhta hi nahi tha.
- **🔗 ASB Links link (Asad: "API de di, link kyu nahi ban rahi"):** har ASB Links call 3 pate par (bot me rakha / up.asbrewards.online / seedha Koyeb), redirect nahi maanta, chala hua pata 10 min yaad. `/asblinks KEY` ki jaanch bhi 3 pate par — site atki ho to bhi key save (pehle "Key nahi chali" aa kar save hi nahi hoti thi). ASB Links ka jawab "/abc" (adhoora) aaye to poora pata jodta hai. `/fr` me **🔗 ASB Links jaancho** (asli test link bana kar batata hai) + **🔑 ASB Links key** (key chipkao, bot message mita deta hai). Alert me seedhi bhasha me wajah.
- **ASB Links repo:** `/api/v1/shorten` ab hamesha poora short link deta hai (PUBLIC_URL khaali ho tab bhi) — ASB Links Koyeb me **Redeploy** chahiye.
- **📱 Free Recharge form:** recharge apps jaisa — "📱 Aapka mobile number" (10 ank, +91 / 0 nahi), **🔁 Recharge kis number par? [Isi number par | Doosra number]**, "📶 Recharge wale number ki SIM", sirf prepaid, aur ek **live recharge parchi** (+91 98765 43210 · Jio · PREPAID) — "galat number par recharge wapas nahi hota, ek baar dekh lo". Zaroori bas: 2 dost + 3 dost + 1 group.
- **🟢 Abhi jude:** page par asli aakhri registration ke pehle naam (kitne min pehle) — koi banawati naam / message nahi.
- **🔐 Login page scroll theek (website ke dono login):** login sheet aur Email/password wala page ab upar-neeche scroll hote hain (chamak wali design ne `overflow:hidden` se scroll band kar diya tha, chhote phone par neeche ke button kat jaate the).
- **✏️ Apna naam khud rakho:** Google se naya account banate hi "👋 Aapka naam sahi hai?" — badal sakte ho. Profile me naam ke paas ✏️ (Mini App + website dono). 2–24 akshar, Hindi bhi; link / @ / "admin / official / ASB" jaise naam nahi; din me 3 baar tak. Rakha hua naam Telegram / Google login par wapas nahi badalta.
- **🖼 Mini App loading icon (BotFather):** nayi SVG (ek hi `<path>`, sirf M/L/C/Z) — bot me **/splash** se file aati hai, seedha BotFather ko forward karo.

## Version 0 · 1 Jan 2027 (raat 2) — 📱 Free Recharge v2: asli kaam, /win, winners ke message
- **Mahine wala hataya:** koi aakhri din / ghadi nahi — giveaway chalta rahega. Top list me sirf **poori entry**; jo sabse upar, Asad jab chahe recharge kare.
- **Kaam asli:** share ka har round tabhi poora jab us round ke baad kam se kam **1 dost link khole** (sirf WhatsApp kholkar wapas aane se nahi). Page khud har 5 sec dekhta hai — dost aaya to round apne aap poora. "Website dekho / ASB Links site dekho" tabhi gine jab 15 sec wahan rahe. Jinhone pehle kar liya / chance badha liye — unka waise hi.
- **🎯 Ad wala link (captcha):** ASB Links ka link na bane to hamari site ka apna page — captcha (sahi chees dabao) + 10 sec → +1 chance. Seedha aakhri page kholne se nahi milta. Ab ye kaam hamesha aata hai.
- **Form:** "Recharge isi number par" (pehle se tick). Tick hatao to doosra number + us number ki SIM — sirf Telegram log me jaata hai.
- **Asad ke liye (bot):** `/win CODE` = recharge ho gaya → naam page par upar **🏆 Recharge mil gaya** me, top list se hat jaata hai. `/win` ya `/fr` → 🏆 Top list → naam dabao = code, chance, **📱 Number dekho** (wahi log message), ✅ Recharge kar diya / ↩️ wapas / 🗑 nakli hatao. Admin menu → Giveaway me bhi.
- **Winner ka message:** Telegram juda ho to winner ko DM — wahin 1 line reply = page par. Page par bhi likh sakta hai. Link / number apne aap hat jaate hain, ek winner = ek message. Page par sirf aakhri 3, baaki server se mit jaate (Asad ko log me mil chuke, wahan 🗑 Page se hatao button).
- Entry ab 45 ki jagah 365 din rehti hai. Chhota halka check (server par bojh nahi): winners ki patti 60 sec cache.
- **Posters:** purane poster jinki photo bahar ke link par thi (Drive / ChatGPT / Telegram…) — Admin Panel kholte hi apne aap apne server par save.
- Free Recharge link share karne par nayi photo (Asad ki ChatGPT wali): `static/brand/fr_og_v2.jpg` — "Mobile ka FREE Recharge · Top par raho". Purani `fr_og.jpg` rakhi hai.

## Version 0 · 1 Jan 2027 (raat) — 🎁 Chhoti entry + 💰 Entry points + 📺 Ads jaldi + 🖼 Photo link pakke
- **Giveaway entry message chhote (bot + channel post + Mini App):** sirf 3 cheez — 🔑 Code kahan hai? (note ho to note, link ho to link ka button — video, app, Instagram, YouTube, Telegram kuch bhi), code daalo, entry FREE. Lambi fine print, "Entry kaise karein" wala dabba, 3 line ka disclaimer hate; rules ek chhote "📜 Giveaway rules" dabbe me.
- **💰 Entry par custom points:** admin jitne chahe likhe (0–1,00,000). Bot: Naya giveaway → "💰 Entry points (tap = likho)", live giveaway → "💰 Points (entry par)" (10 / 25 / 50 / 100 / 200 / 500 ya khud likho). Mini App admin ke dono form me bhi (₹ hisaab ke saath). User ko entry par ek baar seedha wallet me; channel post, bot DM aur Mini App me "+N points" dikhta hai.
- **📺 Ads jaldi:** AdsGram ki file app khulte hi (1.5 sec intezaar nahi), dono ad block pehle se taiyaar. Ad abhi band ho to bekaar "doosra ad dhoondh raha hu" wala intezaar nahi. App khulte hi wala ad ab swagat / poster popup band hone ke baad aata hai (poster ke upar nahi). Ads card ki setting ka naam sach: auto ad Mini App + website dono par lagta hai.
- **🖼 Poster / event photo hamesha khule:** admin koi bhi link de (Google Drive, Telegram post, Dropbox, GitHub, imgbb jaisa page, ChatGPT ki photo, YouTube) — server photo laakar apne paas save kar leta hai (jaldi khulti hai, kuch ghante baad band nahi hoti). Link me photo na mile to wahin laal likha aata hai kyun. Purane Drive / Dropbox / GitHub / YouTube link bhi ab photo ki tarah khulte hain; tooti photo wala poster slide apne aap hat jaata hai; poster ki photo pehle se load.

## Version 0 · 1 Jan 2027 (shaam) — 🛠 Aasan Admin + ⛏ Khadaan v2 + 🎉 Event v2
- **Admin Panel (Mini App):** ab bade tiles ka menu (Giveaway, Drops, Withdraw, Event, Post, Tasks, Proofs, Videos, Khadaan, Users, Link banao, Partners, Settings, Report) — pending wale par laal ginti. Tile ke andar upar chhote button (jaise Giveaway → Abhi ka / Winner / Naya), ek waqt me ek kaam.
- **Saari "⚠️ ye shabd mat likhna" chetavniyan hatai** (Mini App + bot dono). Ads card se purani policy lines hatai, Telegram entry ab sirf 📢 Post me, Auto post bhi Post me.
- **Task banana aasan:** upar sirf naam, kya karna hai, 1 button, category, points — baaki "⚙️ Aur options" me. Drop me saaf chunav: 💰 Points drop / 🎟 Codes drop.
- **Bot /admin:** 10 group (Aaj ka kaam, Giveaway, Drop, Message, Users, Points, Sponsor, Video tools, Safai, Saare commands) → andar kaam ke button.
- **⛏ Khadaan v2:** ✋ haath mode me ⚡ Taakat (ek saath 40 patthar, 90 sec me +1) + din ki had 1,000 Sona (pehle 1,500) + 2 sec me 1 patthar — jaldi paise nahi ban sakte. 📺 ad se taakat full (din me 3). Pehli baar 5 slide ki kahani (Chhotu), neeche hamesha "aage kya karein" (1 Start · 2 Khana · 3 Patthar · 4 Wallet), patthar wali slab, chamakta button, 🎒 thaila. Admin → ⛏ Khadaan se saari had badlo.
- **💸 Withdraw ka naya rule:** is hafte Khadaan me 1,000 Sona jodo, tab withdraw (pehla ₹10 bhi). Admin se had / band.
- **🎉 Event v2:** kai photo / video (slideshow), card kahan dikhe (Home upar / beech / neeche, Kamao, Drops, Top, Profile), form 5 aasan step me (naam + animation live), ✅ roz ke 3 kaam (tohfa · dhundo · 📺 ad bonus), 🎫 stamp card (saare kaam = 1 stamp, poora card = bada inaam), ⏰ Happy Hour (roz ek time tohfe 2x / 3x).
- **Ads:** dabate hi "📺 Ad aa raha hai…", ad na mile to 2 baar aur apne aap dhundta hai.
- **Halka server:** sabka saanjha data 8 ki jagah 20 sec me dobara (kuch badle to turant), entries ki ginti cache, admin report 60 sec cache.
- **Sundar:** Squad chest card naya (ring, ✓, khaali jagah, patti), Home par 🔴 TAAZA chalti patti. Alert me aane wala "ConnectionResetError: Connection lost" ab shor nahi.
- **ASB Links admin:** 6 group (Paisa, Log, Links, Site, Haal, System) → andar kaam.

## Version 0 · 1 Jan 2027 — 🎉 Tyohaar Event + 📰 Posters
- **Admin Panel → 🎉 Event:** aane wale tyohaar date ke saath (Republic Day, Ramzan, Eid, Holi, Bakrid, Independence Day, Diwali, New Year, Custom). Tap → form bhara milta hai: title, date, tasveer / video (upload ya bot ka /link), 3 rang, 10 effect, 6 title animation, live preview → 🚀 Start ya 💾 Draft.
- **Inaam ke alag hisse:** roz tohfa (scratch card + din ka calendar), ek baar ka swagat tohfa, 5 chhupi cheezein (roz nayi jagah), dost bulao bonus, Top list inaam, redeem codes (pehle aao / Top list), ek link button, budget ki had, "ad dekho = 2x".
- **User ko:** din me ek baar swagat screen (tyohaar ki tasveer + effect + gift box), poori app me sajawat (jhandiyan / lantern / rang / diye), header me event icon, Home par event card, event ka apna page, 1 din pehle "Kal se", bot /start me line, channel post, aakhri din yaad.
- **Event ka link:** asbrewards.online/event/<id> — share par photo + countdown; khatam ke baad "Event khatam — agla jaldi".
- **End date par apne aap:** event kamai wallet me, Top list ko inaam, top-list codes, bache codes Asad ko Telegram par, report, baaki saara event data delete.
- **📰 Posters (📢 Broadcast tab):** Mini App khulte hi Free Fire jaise swipe posters, tap = koi bhi link ya app ka hissa, sab / naye / purane user, date, views / taps, "aaj mat dikhao", 🔔 me bhi.
- Asad ki 13 tasveerein (gift box, sitara, gubbara, lantern, patang + 4 tyohaar ke 9:16 aur 4:5) — `static/brand/ev_*`.
- Admin Panel se upload ab Telegram Mini App me bhi chalta hai.
- **License:** sirf dekhne / seekhne ke liye; idea lo, code nahi. Dono repo ka description, tags aur `v0` release.

## v120 — 🎨 Rang Zameen + Neon Toofan ki nayi art (1 Jan 2027, Asad ki 8 tasveerein)
- Dono games ka logo, background, banner aur icon ab Asad ki ChatGPT wali tasveerein (pehle code se bane saade dabbe / text). Games home ke card, game ka home / loading screen aur ASB Games app ka icon — sab jagah.
- Purani tasveerein delete nahi hui — nayi `_v2` naam se (pz_*_v2, nb_*_v2).

## v119 — 🎆 2027 (1 Jan 2027, Asad: "jahan 2026 ho wahan 2027")
- Website ke pages (About, Earn money online, Free redeem code) ka footer © 2027 — ab saal apne aap lagta hai.
- Terms, Privacy, Rules, ASB Games Privacy: "Last updated: 1 January 2027". LICENSE: 2025-2027.
- Purani tareekhein (changelog, streak ki ginti, reel ka Day 1) waise hi — wo itihaas / hisaab hai.

## v118 — Free Recharge ka dost wala link: purani ASB Links API se bhi (1 Jan 2027, alert: "up.asbrewards.online: 404 not_found | seedha: 404 not_found")
- Dono pate (domain + seedha) par "404 not_found" = ASB Links ke server par Free Recharge wala naya raasta (/api/public/fr) abhi chal hi nahi raha (uska naya code wahan live nahi hua).
- Ab dost wala link pehle key wali API (/api/v1/shorten — ASB Links ke har version me) se banta hai: main site ka /sl/frs_<code>_<check> pata, jo seedha /freerecharge-<code> par le jaata hai. Na bane to purana raasta, phir alert me har raaste ki wajah (key na ho to "key: nahi").

## v117 — "link nahi bana: not_found" ka pakka ilaaj + phone par purana Khadaan (1 Jan 2027)
- Bot ab ASB Links ko do raaste se poochhta hai: pehle domain (up.asbrewards.online), na chale to ASB Links ka seedha (Koyeb) pata. Redirect nahi maanta (redirect par POST, GET ban kar "not_found" deta tha). Key wala shorten na chale to Free Recharge wala raasta (key ke saath) — alert sirf tab jab sab raaste fail hon, aur alert me har raaste ki wajah.
- Phone par purana Khadaan dikhta tha (website par naya): Khadaan file ka version haath se badalna padta tha aur "107-1" par hi ruka tha, to phone 7 din purani copy chalata tha. Ab game / Khadaan files ka version file ki likhai se apne aap banta hai — file badli, phone naya le aata hai.

## v116 — 📤 Free Recharge ka WhatsApp message theek (1 Jan 2027, Asad: "message galat ja raha hai, net par dekh ke achha likho")
- WhatsApp par emoji "�" ban jaate the: wa.me link emoji tod deta hai. Ab api.whatsapp.com/send — emoji sahi jaate hain (Free Recharge page, Mini App ka refer share, ASB Links ka share).
- Naya message dost ki zabaan me (jaise dost khud bhej raha ho): "Bhai ye dekh 👀 / 1 mahine ka FREE recharge" — kya milega, koi paisa / OTP / PIN nahi, last date, aur neeche link. Group wale round me "Sab log ye dekho". Hindi / English / Hinglish teeno.
- Bot alert "ASB Links link nahi bana: not_found": bot ab /asblinks wali key saath bhejta hai (ho to), ASB Links key dekh kar turant link banata hai. Alert me ab asli wajah bhi dikhti hai (jaise http_403 / net), aur likha hai ki dost ko tab bhi seedha link jaata hai.

## v115 — 🎮 Games: pehla round (1 Jan 2027, Asad: "saare 40+ games theek karo, ek-ek karke")
- Saare 45 game card khol kar jaancha (phone size): koi galti / gayab tasveer / awaaz nahi — har game ka screenshot.
- 🖼 Kit wale 26 games: khel shuru hone se pehle saari tasveerein aa jati hain (dheema net par chhota loading bar); tasveer na aaye to 1 baar dobara. Pehle dheeme net par khiladi / cheezein gayab dikhti thi.
- 🏃 Bhaago: screen ki oonchai badalne (address bar / Telegram khulna) par zameen upar khisak jati thi aur khiladi bina wajah gir jata tha — teeno duniya me. Ab sab saath khiskta hai.
- 🃏 3-in-1 / 2-in-1: Parking Jam ke Parking aur Traffic me ek jaise level the — ab har duniya ke apne level (Traffic me zyada lambi bus). Kholo Master (Pech / Rassi / Pin) aur Paani Pahunchao (Bagicha / Karkhana) me bhi apne-apne naqshe. Kholo Master ke chhote level par rang ki galti theek.
- 🍉 Phal Dhamaka: Mithai me Bubble Shooter ki aur Jungle me traffic (gaadiyon) ki tasveer lagi thi — ab mithai ki dukaan aur jungle.
- 🌑 Bhool Maze + Bhool Bhulaiya ke andhere level: roshni badi, bahar ki deewarein halki dikhti hain ("kuch dikhta nahi" theek).
- 📝 pending/prompts_round21.md: Rang Zameen + Neon Toofan ki nayi art ke 8 prompt (abhi code wali saadi art hai).

## v114 — Free Recharge "ad wala link" theek (1 Jan 2027)
- Bot alert "Free Recharge ka ASB Links link nahi bana: not_found" ki wajah: link ka gupt code DB me baad me save hota tha, ASB Links pehle hi pooch leta tha. Ab pehle save, phir link.
- /api/fr/chk ki had 120 → 900/min (saari jaanch ASB Links server ke ek hi IP se aati hai).

## v113 — 🎬 Bot /start par 3D animation + bhasha (1 Jan 2027, Asad ne haan kaha)
- /start par 4 sec ki 3D sikka animation (bina awaaz, loop), wahi chhota message + buttons. Ek baar upload, phir Telegram file_id se turant. Na chale to purani photo.
- Admin: /welcomeanim off (purani photo) · /welcomeanim on.
- Bhasha: English default; Hindi Telegram par Hinglish; user /language se khud badle (yaad rehta hai).
- Animation banane ka tool: tools/welcome (make.py + welcome_anim.html).

## v112 — 🎁 Free Recharge: form sabse upar, zaroori sirf 5 dost + 1 group (1 Jan 2027, Asad)
- Page khulte hi pehle screen par form (naam, number, SIM, Register). Khadaan / Telegram ab zaroori nahi.
- Zaroori: form + 5 dost + 1 group ko bhejna — bas. Baaki sab "⭐ Naam upar le jao (optional)": Khadaan +3, dost aaye +1, dost register +2, ad link, website, ASB Links, Mini App ke kaam.
- Winners = top list ke 1, 2, 3 (poori entry wale). Page, niyam, share message, Status photo me "Top 3".
- Chhota hero: heading ke akshar udte hain, 5 SIM alag dishaon se ghoomte aate hain, chhoti ghadi. 3D recharge card ab top list me "inaam" bankar girta hai.
- Battery 4 khaane (form + 3 round). Bhasha badalne par list dobara nahi udti. Chhote phone par bhi "+chance" dikhta hai.
- Bot /start fr_<code>: "Free Recharge se jud gaye — Khadaan = +3 chance".
- ASB Links v77: admin panel aasaan — har kaam ek bada dabba + ek line ka matlab; 💰 Rate / kamai: rate ₹ me dikhta hai, − / + se badlo, Save = turant (Koyeb env nahi chhedna), ↩ Koyeb wala rate wapas.

## v111 — 🎁 Free Recharge page: naya design + Khadaan kadam + apne aap share link (1 Jan 2027)
- 3 aasaan kadam (anpadh bhi kar le): ⛏ 1) Telegram me ASB Rewards kholo → Khadaan me khudai (page apne aap pakadta hai) · 📝 2) naam + number + SIM · 📣 3) 2 dost → 3 dost → 1 group. Har kadam ke saath 🔊 Hindi awaaz me samjhana. Bhasha: हिंदी / Hinglish / English.
- Animation: SIM card chaaron taraf se ghoomte hue aate hain, 3D recharge card upar se girta hai, heading ke akshar alag-alag jagah se udte hain (Hindi me poore shabd), har dabba alag disha se (darwaze jaisa ghoom kar), battery har kadam par charge hoti hai, podium upar uthta hai, gift khulta hai + sikkon ki baarish. Kamzor phone par halki, "kam animation" setting maani jaati hai.
- Share: WhatsApp seedha message ke saath (sabse tez), Telegram, Facebook, Instagram (Story photo + link copy), Status photo (1080x1920, phone par hi banti hai), koi bhi app, message copy. WhatsApp se wapas aate hi round apne aap poora (10 sec ke baad).
- Message sach wala, 3 bhasha me: ASB Rewards ka apna giveaway, koi sarkari yojana / "maine bhi kiya" nahi.
- Dost ka link apne aap ASB Links par (captcha + ad page) — Asad ko kuch daalna nahi: ASB Links /api/public/fr, main site /api/fr/chk se asli entry check. Preview photo static/brand/fr_og.jpg.
- Entry poori = Khadaan + form + 5 dost + 1 group. Zyada chance: dost link khol kar aaye +1 (60 tak), dost register +2, website +1, ASB Links site +1, ad link +1 (din me 5), ASB ke saare kaam.
- Monetag: website zone page khulte hi; Vignette sirf entry poori hone ke baad (share ke beech koi ad link na pakde).
- Data: form sirf Telegram log channel me. DB me sirf code, pehla naam, number ka hash, ginti — 45 din baad apne aap saaf. Kadam 1 ke khaali record 2 din baad saaf.
- IP had dheeli (Jio/Airtel me ek IP par bahut log): asli rok = 1 Telegram + 1 number.

## v110.4 — 🎁 Free Recharge: Asad ke badlaav (31 Dec 2026)
- Test entries (Aman = Asad ka test) ek baar apne aap hat jaati hain (startup par, sirf 31 Dec 23:23 IST se pehle wali).
- Page chhota: chhota hero, kam likhawat, 4 line ke niyam.
- Zyada chance = ASB ke saare kaam: "Telegram se jodo" ke baad registration ke baad wali wallet entries se asli ginti — Daily check-in, Bonus Wheel, sponsor kaam / ad, games, Aaj ka Khazana, giveaway entry, Khadaan; saath me ASB Links ad link, ASB Links site, dost ka register.
- Website dekho wala chance hataya (Asad: website abhi tayyar nahi).

## v110 — 🎁 Free Recharge giveaway page (31 Dec 2026)
- Naya page asbrewards.online/freerecharge (dost ka link /freerecharge-<code>): ghoomti SIM ring, ungli / phone jhukane se jhukta holographic recharge card, palat-ti ghadi, 3D gift box + sone ki baarish.
- Form: naam + mobile + SIM (Jio / Airtel / Vi / BSNL / MTNL, sirf naam aur rang, kisi company ka logo nahi). Poora form sirf Telegram log channel me; log channel tak na pahunche to entry nahi banti. DB (fr_reg) me mobile NAHI — sirf code, pehla naam, mobile ka hash (ek number = ek entry), ginti; 45 din baad apne aap saaf.
- Entry poori = share ke 3 round (2 dost, 3 dost, 1 group), har round ke baad 10 second ka intezaar. Page kabhi jhootha "check fail" nahi dikhata.
- Zyada chance (top list me upar): ASB Links shortlink (+1, ASB Links ki ginti se asli check, din me 5), dost register kare (+2), Khadaan (+3, bot /start fr_<code> se Telegram judta hai, phir asli check), ASB Links site (+1), website (+1).
- Top list: sirf pehla naam + chance. Mini App ?tab=khadaan se Khadaan khud khulti hai. "Meri entry hatao" button (user apna data khud hata sakta hai). WhatsApp se wapas aane par page dobara khule to bhi 10 sec ki ghadi wahin se chalti hai.
- Admin: /fr (ginti + top 10) · /fr winners 1 · /fr max 299 · /fr end 2027-01-31 · /fr result 2027-02-02 · /fr links 5 · /fr on|off · /fr del CODE.
- Share message sach wala (ASB Rewards ke naam se; sarkari yojana / "3 mahine" / "maine bhi kiya" nahi).

## v104 — gehra kaam (ek saath push, Asad ka niyam)
- 🏆 Sab kit games ki jeet screen: bada score ginti karta badhta hai, sikke udkar upar ke batue me jaate hain. Har achhe tap (sikka / star / pop / combo) par ungli wali jagah chamakti chingari.
- 🪖 Fauj Control: asli 3D maidan (three.js) — low-poly zameen, rasta, laal-safed kinara, lakdi ki baad, ped / pathar / jhaadi, suraj ki chhaya; camera asli perspective me. Fauj, darwaze, qila, dev Asad ki tasveeron se hi.
- 🍉 Phal Kaato: 4+ combo par 0.7 sec slow-motion + sunehri chamak + jhatka.
- 🔢 Sudoku: line / dabba poora hone par lehar me chingari + "Poora!" / "Dohra!". 🔤 Word Connect: shabd milte hi har khaane par chingari.
- 🟦 Rang Zameen: khiladi gol kinaron wala chamakdar 3D dabba, aankhein, naam ki patti, judi hui lakeer. 🎨 Rang Milao: rang judne par chamakti lehar + awaaz.
- 🏍 Bike Daudao: letkar (landscape) me pedal chhote, bike upar — ab chhupti nahi. ⛳ Golf: hole me gend = chingari, BIRDIE / PAR shabd. 💧 Paani Pahunchao: jeet par chamak.
- 📝 pending/prompts_round20.md: Mini Jung, Bike Daudao, Qila Raksha ke 6 tasveer prompt — Asad ne 6 tasveerein bhej di, sab lag gayin:
  - 🪂 Mini Jung: 3 parat parallax (aasmaan + suraj, pahaad + tambu + machaan, paas ke ped), ghaas-mitti ke chabootre, lakdi ke dabbe wale khambe, lohe ka pul, hathiyar ke dabbe par chamakta hathiyar (SMG / Shotgun / Sniper / Rocket / Dawai). Purani sipahi / bandook tasveerein wahi.
  - 🏍 Bike Daudao: 3 nayi bike (Laal / Neeli / Sunehri, apne ghoomte pahiye) — 🏍 button se badlo (phone par yaad), purani bike "Classic" me. Ghaas / ret / barf ki zameen dhalaan ke saath chalti hai.
  - 🏰 Qila Raksha: Hara Jungle (level 1–10) me nayi ghaas ki zameen.
  - Tasveerein kaat kar (checkerboard / kaala / safed background hata kar) halki webp: kul ~430 KB.
- 🛸 Neon Toofan: rangeen antariksh (nebula, grah, 3 parat taare), dhaatu ka jahaz + 2 engine ki lau + pankh ki batti, chamakti goliyan, dhamake ki lehar.
- 🔢 Number Merge: juda dabba khisak kar aata hai phir uchhalta hai. 🃏 Memory Match: palatte waqt card upar uthta hai. 🀄 Tile Master: tile ghoomti hui patti tak udti hai, patti ke tile khisakte hain.
- 🚗 Parking Jam: laal gaadi nikalte waqt dhuaan + raftaar ki lakeer. 🔪 Chaku Nishana: chaku lagte hi lakdi par chamak.
- 🧰 Kholo Master / 👨‍🍳 Kaam Wala / 🏴‍☠️ Khazana Khojo / 📦 Dabba Dhakelo: jeet / kaam poora hone par jhatka + chamak.
- 🌉 Pul Banao: chalte pahiye se dhool. 🐝 Line Se Bachao: makhkhi ke peeche raftaar ki lakeer. 🏃 Bhaago: parchhai + kood ke baad dabna. 🔍 Dhundo Toh Jaane: mili cheez chamak kar neeche list me udti hai. 🍓 Phal Dhamaka: bade jod par jhatka, lagaataar combo par "Badhiya! / Zabardast! / Kamaal!".
- Core games: achhi awaaz par ungli wali jagah chingari (sab core games me). 💧 Rang Bharo: girte rang ki chheente. 🛒 Dukaan Jodo: teen jude to takhta uchhalta hai. 🚗 Jam Chhudao: nikalti gaadi ka dhuaan. 🌀 Maze: darwaze par dhadakti roshni. 🏃 Bhool Bhulaiya: khazane se ghoomti kirne. ⬡ Shapes: rang jude to raaste par lehar. ✏️ Ek Line: kalam ki nok chamakti hai. ➜ Teer Nikalo: teer dheere shuru ho kar tez nikalta hai + lakeer. 🧱 Dabba Jodo: uthaye tukde ki chhaya. 🫧 Bubble Shooter: gire bulbule neeche uchhalte hain.
- 🎲 Ludo: goti ghar pahunche to rangeen phuljhadi. ♟ Chess: pichhli chaal ke dono khaane peele + maarne par lehar. 🎯 Carrom: goti pocket me jaate hi chamakti lehar. 🏃 Rasta Daud 3D: tez raftaar par hawa ki lakeeren.
- GV 104.0.0, SW v148.

## v103 — Play Store jaisa (gehra kaam, 3 games)
- 🗼 Stack Tower: ab asli 3D (three.js, MIT) — roshni + chhaya, chamakdar dabbe, kata tukda ghoomta hua girta hai, PERFECT par lehar + 3D chingari, oonchai ke saath aasmaan ka rang badalta hai. Khel wahi. WebGL na chale to purana 2D.
- 🧱 Dabba Jodo: rakhte hi dabbe uchhalte hain, line beech se kinaron tak lehar me toot-ti hai, chamakti ghoomti chingari, bade combo par board ka jhatka.
- 🫧 Bubble Shooter: gend lagte hi aas-paas ki gende hilti hain, jodi gende lagne ki jagah se ek-ek karke phootti hain (har ek ki awaaz).
- GV 103.0.0, SW v147.

## v102 — realistic look (batch 2)
- 🪂 Mini Jung: suraj ki chamak, baadal neeche se saaye wale, pahaad door dhundhle, ped do rang ke.
- 🔢 Number Merge: andar dhanse khaane, board par chhaya. 🏢 Stack Tower: har manzil par jalti / band khidkiyan.
- 🔷 Rang Shapes: bindu ab 3D moti, raasta chamakdar nali. ✏️ Ek Line: dhaatu ki keel, dhansi khaanch, chamakdar line.
- 🥷 Chupke Chupke: raat ka andhera — sirf ninja ke paas, torch aur saaman par roshni.
- 🎨 Rang Milao: dhanse khaane, chamakdar raasta. 🏹 Teer Nikalo: teer ke neeche chhaya.
- GV 102.0.0, SW v146.

## v101 — bot ki galti + games ka naya look
- 🐞 Bot: autopost post_goal / post_sunday me KeyError 'target' — GOAL_DEF me ek comment line ke beech me tha aur "target" + "rs" ko chhupa raha tha. Theek kiya.
- 🐞 Galti-alert: MongoDB Atlas ka akela heartbeat timeout (pymongo khud dobara judta hai) ab alert nahi bhejta.
- 🎮 Saare kit games: kinaron par halki roshni-chhaya (vignette), upar se garam roshni, hawa me tairte chamakte kan, chamakti chingari.
- 📦 Dabba Dhakelo: pathar ka farsh, 2.5D eent ki deewar + chhaya. 🏴‍☠️ Khazana Khojo: ubhri ret ke tile, khude gaddhe.
- 🟦 Rang Kabza: ghaas ka ubhra chabootra, bahar lehron wala paani. 🔤 Word Connect: chamakdar tile, sheeshe jaisa pahiya, 3D akshar goliyan.
- 🔢 Sudoku: lakdi ka frame, 3x3 dabbe alag rang, diye ank ubhre tile par. ⛳ Golf: kati ghaas ki dhaariyan + chhaya.
- GV 101.0.0, SW v145.

## v100 — round 3 (batch 7)
- 🎨 Rang Milao: timer wale level me ⏱ +20 sec (Extra: thaila / 🪙 / ad).
- GV 100.0.0, SW v144.

## v99 — round 3 (batch 6): purane core games
- 🍉 Phal Kaato: 🐢 Dheema (Power) aur ❤️ Dil wapas (Extra) button.
- 🧱 Dabba Jodo: jagah khatam par ek baar "💥 Jagah banao, khel jaari" (sabse bhara 3x3 saaf, ❤️ wapas).
- ✏️ Ek Line: ✨ Raah — agle 3 sahi kadam khud (galat raaste par ho to shuru se).
- 🌀 Maze: race me ⏳ +12 sec, bhoot wale maze me 👻 Bhagao (12 sec).
- 🔷 Rang Shapes: 🎨 Do rang — ek Power me 2 rang ke sahi raaste.
- GV 99.0.0, SW v143.

## v98 — round 3 (batch 5): 6 games
- 🪂 Mini Jung: 💊 Dawai (+60 ❤️), 🚀 Rocket booster, 🔥 3 kill = Killing spree, 5 kill = 😡 10 sec double vaar, chot ki ginti udti, goli ki chamak.
- 🪖 Fauj Control: ❄️ Jamao + 💣 Bomb ab dukaan wale (har level 1 muft, phir 🎬 / 🪙), 🎁 L3+ khazane ka darwaza (sipahi guzre = sikke).
- 🔤 Word Connect: 📖 Pura shabd booster, 🌟 sunehra khaana +50, ⏰ har 10wa level samay wala, ⚡ COMBO, akshar udkar khaano me, pahiya ghoomta.
- 🏰 Qila Raksha: 🧺 Saaman, 🔨 Marammat, ⚡ Bijli (baayein button), 🎁 din me sandook, banane ki jagah ka saaya.
- 🌉 Pul Banao + 🧊 Line Se Bachao: power khatam = 🎬 ad (+2, Mini App/app) ya 🪙 (sh93 ki sheet).
- GV 98.0.0, SW v142.

## v97 — round 3 (batch 4): 7 games gehre
- 🚗 Gaadi Nikalo: 🚧 L15+ na hilne wala cone, ⏱ L10+ chaal seemit, 💡 Hint / ↩ Undo dukaan se, gaadi khisak kar baithti, nikalne par confetti.
- 🛸 Neon Toofan: 💣 Bomb, 🛡️ Kavach, 💰 L5+ sone ke dabbe (sikke girte), 🔩 L10+ lohe ke dabbe, 👹 aadhe par gusse wala boss (5 goli), jahaz jhukta, engine ki lau.
- 🟦 Rang Zameen: ⚡ Raftaar, 🛡️ Kavach, ⭐ naksha par sitaare (raftaar / 5x5 zameen), nayi zameen chamakti, top-3 list.
- 🛠 Kaam Wala: 💸 jaldi kaam = TIP (streak guna), 👑 L6+ VIP grahak (double), 🤖 Madadgaar, sikke udte.
- 🔩 Kholo Master: 🧊 L8+ jame pech, 💣 L12+ bomb takhta (ginti), ⚡ COMBO, chingaari, pech ghoomta nikalta.
- ⛳ Gend Maaro: 🎯 Lambi line (poora raasta takkar ke saath), ➕ Ek shot, ⭐ golf sitaare, 🌀 L10+ portal, 🎱 COMBO, gend ki lakeer, lehar.
- 🏃 Bhaago: 🧲 Magnet, 🚀 Udaan jetpack, 💎 heere, 🔥 sikka streak, raftaar ki lakeerein.
- GV 97.0.0, SW v141.

## v96 — round 3 (batch 3): 9 games gehre
- 📦 Dabba Dhakelo: 🎨 L12+ rang wale dabbe, 💡 asli hint (computer hal dhoondh kar agla dhakka dikhata hai), ☠️ kone me phansa dabba laal, chikni chaal, dhool; ↩ Undo ab dukaan wala (har level 5 muft).
- 🏴‍☠️ Khazana Khojo: 🧨 Dhamaka (3x3), 🦜 tota disha batata hai, 🔒 L12+ taala + 🗝 chaabi, ret, khule sandook ki roshni, tapu ki lehrein.
- 🀄 Tile Master: ⛓ L8+ zanjeer wale tile, ➕ 8vi jagah booster, ⚡ COMBO, 🌟 sunehri kism +100, chingaari, udta score.
- 🚰 Paani Pahunchao: 🔩 L6+ kase hue pipe, 💦 khule sire se paani tapakta, pipe me chalti boondein, ghoomne ki chaal, chheente, ⏱ +10s booster.
- 🔢 Number Merge: 🃏 L8+ JOKER ✖2, 🧊 L16+ jame dabbe, ⚡ COMBO, 🔀 Milao booster, rang ki chingaari aur lehar.
- 🧠 Sudoku: ✨ Auto-notes, ❤️ Galti maaf, 🔥 streak bonus, takraate number laal, number uchhalta, jeet par rang ki baarish.
- 🔍 Dhundo Toh Jaane: 🔦 andhera kamra (L8+ har 4th), 🦋 L12+ hilti cheezein, L16+ parchhai list, ⚡ COMBO, mili cheez udkar list me, ⏰ +15s.
- 🫧 Bubble Shooter: 💣 L7+ bomb bubble, ⭐ L4+ sitaare +100, ⚡ COMBO guna, chhinte, jhatka.
- 🏍 Bike Daudao: 🚀 Nitro, 🪂 Bachao, ✈️ lambi udaan bonus, dhool/dhuaan, raftaar ki lakeerein, subah/shaam/raat; landscape me bike button ke upar.
- Kit: upar ki 2-line ginti sirf khade (portrait) phone me.
- GV 96.0.0, SW v140.

## v95 — round 3 (batch 2): board games ki dukaan, Seventh Gun ke dil, 3 games gehre
- ♟ Chess (computer ke saath): 💡 Chaal (sabse achhi chaal chamakti hai, shuru me 3) + ↩ Wapas (shuru me 5) — khatam to 🎬 ad +3 (Mini App/app) ya 🪙 40 = +1.
- 🎲 Ludo (computer / ek phone): 🎯 Pakka 6 — agla dice 6. 🎯 Carrom (computer / ek phone): 🔮 Raah dekho — agle 3 shot me striker aur pehli goti ka raasta. Online khel me koi power nahi (sab barabar).
- 🔫 Seventh Gun: marne par ❤️ 1 kam, dil khatam to khel shuru hone se pehle dil wali screen (online Arena par nahi).
- 🔪 Chaku Nishana: 🛡️ lohe ki patti (L10+, chaku uchhalta hai, utne faltu chaku), 🌟 sunehra seb +150, ⚡ COMBO, lakdi ke chhilke, nishana hilta hai, chaku ki lakeer, bache chaku = bonus.
- 🗼 Stack Tower: 🐢 Dheema + 🎯 Seedha power, 💰 har 10wi manzil sunehri, perfect par lehar, girte tukde ghoomte, jhatka, manzil nishaan.
- 🃏 Memory Match: 💣 bomb card (baaki card ghoomte), 🌟 sunehri jodi +200, L15+ har 4 galti par card ghoomte, ⏰ +15s booster, card ki chamak, sitaare.
- GV 95.0.0, SW v139.

## v94 — 🍉 Phal Dhamaka round 3 + 📸 Camera War / 🥷 Chupke Chupke me dil aur dukaan
- Phal Dhamaka: phal badalte waqt chikna khiskna (galat chaal par wapas khisakta hai + halka jhatka), girte phal zameen par uchhalte hain.
- Naya level type 🌰 Akhrot: akhrot ko sabse neeche ki line tak laao (uske neeche ke phal todo), +500 score har akhrot.
- Naya rukawat 🟫 Keechad (level 15 ke baad): bagal me match karo to hatega; nahi kiya to har chaal par ek khaana aur kha jaata hai.
- Khel ke upar ki ginti 4 se zyada ho to 2 line me (pehle "M…" jaise kat jaati thi) — saare kit games me.
- 📸 Camera War aur 🥷 Chupke Chupke: ❤️ 5 dil (haarne par 1 kam, har 20 min 1 wapas), haar ki screen par ❤️ ginti + 🛒 Dukaan + (Mini App / app me) 🎬 ad se dil wapas. Dil khatam → game khulne se pehle dil wali screen. Nayi file /play/sh93.js. Data sirf phone me.
- GV 94.0.0, SW asb-shell-v138.

## v93 — 🛒 Har game ki apni dukaan (kuch free nahi) + ❤️ dil ad se + 🏃 naya Rasta Daud 3D
- 27 games (Bubble Shooter, Phal Dhamaka, Tile Master, Number Merge, Memory, Word Connect, Sudoku, Kholo Master, Khazana, Bhaago, Chaku Nishana, Stack Tower, Parking Jam, Bike, Gend, Paani, Dabba Dhakelo, Dhundo, Pul Banao, Line Se Bachao, Kaam Wala, Qila, Mini Jung, Rang Zameen, Neon Toofan, Fauj Control…): har game me 🛒 Dukaan (home par aur khel ke upar).
  - ❤️ 5 dil: haarne par 1 kam, har 20 min 1 wapas. Dil khatam → 🎬 ad dekho = 5 dil, ya 🪙 50 = 1 dil, ya ruko. Haar ki screen par "Ad dekho → dil wapas + phir se".
  - 💡 Hint ab free nahi (jo hint raasta / jodi dikhata hai): shuru me 3, phir 🪙 40 ya ad = +3. Sirf salaah wale tip free.
  - 🚀 Booster (Rainbow, Bomb, Undo, Magnet…): level wale ke upar dukaan se aur — 🪙 60 ya ad = +2. Khatam booster dabao = seedha dukaan.
- Purane games (Teer Nikalo, Rang Milao, Bhool Bhulaiya, Dabba Jodo): dil khatam → 🎬 ad = saare dil wapas, 🪙 50 = 1 dil.
- Ad ke badle inaam SIRF Telegram Mini App (AdsGram) aur ASB Games app (AdMob) me. Website par Monetag ki policy — wahan sirf sikke (ad button nahi dikhta).
- Saara saamaan sirf phone me (asb_s93_<game>), server par kuch nahi jaata — Koyeb / database par bojh nahi.
- 🏃 Rasta Daud 3D poora naya (v2): asli 3D shehar (4 duniya: din, shaam ka bazaar, neon raat, barish), 3 rail ki patri, khadi train + saamne se aati train (batti + bhopu), peeli ramp se train ki chhat par daud, neechi / oonchi rok, deewar, 6 power-up (🧲 🛡️ ✖2 🚀 👟 ⭐), har 500 m naya level (tez + mushkil, har 5 = HARD, har 10 = TOOFAN), mission + score ✖, dukaan (power-up upgrade + 6 kapde), revive (sikke ya Mini App me ad). Kamzor phone par apne aap halka. Save "asb_rd" (purana best / runs wahi).
- GV 93.0.0 (games ki nayi files), SW cache asb-shell-v137.

## v92 — 🎮 Games ab Mini App ke andar hi + neeche gol tairta 🎮 button + Games page ki galti theek
- Mini App me 🎮 dabao → Games Mini App ke andar hi khulte hain (pehle Chrome me jaate the). Wahi account, login apne aap.
- Mini App ke andar games me ad = sirf Mini App wala AdsGram (inaam wale ad). Monetag ka koi ad / link wahan load nahi hota. Website par games pehle jaise, Monetag ke saath.
- Telegram ka "Peeche": khula popup band → game band karke games ki list → phir Mini App. Ad chalte waqt games ki screen peeche, ad ke baad wahi game.
- Header wala gol 🎮 button hata ke neeche daayein, tab bar ke theek upar: bada (66px), ghoomti ring, uchhalta 🎮, "GAMES" patti. Har tab par, scroll karne par bhi wahin. Popup / game / guide chuno khula ho to chhup jata hai. Riya / Kabir guide uske peeche nahi chhupte. "Kam animation" wale phone par animation band. Website ke upar wale patte ka button waisa hi.
- Galti theek: "Cannot read properties of undefined (reading 'initData')" — Games page login se pehle (?lt= link) crash nahi karta.
- TRUST NOTHING (/tn/) Mini App ke andar khule to bhi Monetag nahi. SW cache asb-shell-v136.

## v91 — 🎮 har page par upar gol "Games" button + Games me bade card
- Mini App ke har tab (Home, Drops, Kamao, Top, Profile) ke header me 🔍 ➕ ⚙ ke saath gol 🎮 button: ghoomti rang-birangi ring, halki chamak, 🎮 halka uchhalta. Dabao = Games khulte hain (Mini App me Chrome me, website par /tn/games).
- Website ke upar wale patte (🌙 EN 👤) me bhi wahi button. Light + dark dono me.
- Chhote phone (360px) par kuch nahi katta: naam lamba ho to "…", ➕ se saare icon khulein to button thode chhote. "Kam animation" wale phone par animation band.
- Games section (/tn/games, /games): har game ka card bada — square tasveer, bada naam (2 line tak), saaf likha, bada ▶ button. Bade screen par 3 card ek line me.
- SW cache asb-shell-v135. Koi game ka khel, koi tasveer nahi badli.

## v90.9 — 🎯 Sponsor kaam: card waisa hi rahe, chhupa timer sirf bahar rehne par, 5 sec me apne aap "Inaam lo"
- Wapas aane par wahi ad, wahi "Karo" button — na ad badalta, na ✅ tick, na koi chetavni.
- Chhupa 15 sec timer sirf tab chalta hai jab user bahar (bot / channel me) ho; jaldi wapas aaye to ruk jata hai.
- 15 sec se pehle button dabaya → wahi bot / channel phir khulta hai (AdsGram ka link yaad rehta hai).
- 15 sec ke baad dabaya → button me 5 sec chakkar → apne aap "Inaam lo" → +10 pts. Inaam ke baad hi agla ad.
- AdsGram khud "done" dikhaye (bina inaam) to tick nahi, chupchap agla kaam.
- Video bonus ka "Claim karo" check 3 → 5 sec. Server: bahar rehne ki had 15 sec. sw v134.

## v90.8 — 🎡 Wheel ke button ab kat-te nahi, sponsor kaam "bahut aasan", chhupa timer, video bonus 25 sec
- Bonus Wheel: wheel apne aap chhota hota hai taaki title, "BONUS (3)", video button aur sponsor button sab poore dikhein (pehle neeche se kat rahe the).
- Sponsor kaam ka card: "Isme bas itna karna hai: bot aaye to Start karo, channel aaye to Join karo — points mil jayenge". Time ka koi niyam user ko nahi dikhta.
- Wapas aane par button "Karo" jaisa hi rehta hai (andar chhupa 15 sec timer). Dabane par 3 sec check → tab asli "Inaam lo". Time poora na ho / bahar na raha ho → "Kaam poora nahi hua" + naya card. Bahar rehne ki had 10 → 8 sec.
- Sponsor kaam ab "har 2 min ek cheez" wali upar aane wali patti me bhi (jaise "task baaki").
- Video bonus: dabate hi saaf nirdesh "25 second dekho, phir Claim karo". Ad ke baad "Claim karo" (chhupa timer) → 3 sec check → "Bonus lo". Server bhi 25 sec se pehle nahi deta, aur jaldi aane par nonce bacha rehta hai (baad me chal jata hai).
- sw v133.

## v90.7 — 🔎 Inline mode theek + bekaar alert band
- Kisi bhi chat me "@ASBFreeCodesBot" likhne par invite / Mini App / games card ab aate hain (pehle har baar "ValueError: too many values to unpack" — button ki line galat ban rahi thi).
- User beech me app band kare to "Connection lost" ab galti ki tarah maalik ko nahi jaata.

## v90.6 — 🎯 Sponsor kaam ke niyam (jaldi wapas = inaam nahi), Tasks ke beech + Wheel me, 🛡 Pahredaar + 🧪 Test site
- AdsGram sponsor kaam: "Karo" dabate hi server time likhta hai. "Inaam lo" tabhi chalta hai jab kam se kam 15 sec hue ho aur app ne dekha ho ki user 10 sec se zyada bahar (channel / app me) raha. Jaldi wapas aaya to "Inaam lo" AdsGram tak jaata hi nahi, us kaam ka inaam nahi, saaf sandesh + chetavni (x/5). Roz 5 chetavni = us din ke sponsor kaam band + maalik ko bot me message. Niyam card par pehle se likha.
- Ek "go" = ek hi inaam (do baar dabana / do tab se nahi). Purana "do kaam ke beech 15 sec" isi me aa gaya.
- Sponsor kaam ka EK hi card, sirf kamaai wali jagah: Tasks me 2 kaam ke baad (kaamon ke beech), Kamao me upar, Bonus Wheel me "🎯 Sponsor kaam · +10 pts" button → panel, wheel ke "Aur spin kaise paayein?" me bhi. Home par sirf chhoti patti (ab Tasks kholti hai). Profile / Top / Drops par nahi.
- Wheel ka video spin button saaf: "Video dekho → +1 Spin · Aaj 3/10", ruko to "Agla video spin 1:12", had poori to "kal phir". (Video ad AdsGram poora dekhne par hi inaam deta hai — wahan wapas-aakar-claim pehle se nahi chalta.)
- 🛡 services/pahredaar: alag free Koyeb service — har 3 min site + ASB Links, har 10 min teeno repo ka Koyeb deploy; band / dheema / deploy fail → Telegram message, subah 9 baje report.
- 🧪 services/testsite: alag free Koyeb service (branch `test`) — naya kaam pehle yahan, naqli "Demo" user, asli DB / ads / withdraw kuch nahi, Google index nahi.
- sw v132.

## v90.4 / v90.5 — 📋 AdsGram task zyada, 👑 admin ke naye button, 👤 proof me naam = profile
- AdsGram Task: ek kaam hote hi agla apne aap; har kaam +10 points, roz 10 kaam tak (pehle +5, 5 tak) — paisa phir bhi khazane ki had me hi bahar jaata hai. Home par "Naye sponsor kaam" ki patti → Kamao.
- 👑 Admin → Users → user card (sirf maalik): "📋 Task jodo / ghatao" (task ginti), "🔓 Withdraw bina rok" (khazana, hafte ki had, dost / task / Sunday / Google / ek-phone / same-UPI rok nahi). Points do/lo pehle se. Har badlav ka log (admlog).
- ✅ Payment proof (proof channel + main channel): user ka naam ab link hai + "👤 … ki profile" button → Mini App me us user ki profile khulti hai (t.me/…/Asbrewards?startapp=u_<id>). Bot restart ke baad bhi chale isliye id DB me.
- sw v131.

## v90.3 — 🔧 Withdraw "Kuch gadbad hui" theek
- Khazana ka hisaab (database ka jod) galat tareeke se bulaya ja raha tha → withdraw / wdcheck par server tootta tha. Theek. Inaam wale ad ki ginti bhi ab sahi judti hai (pehle chup-chaap 0 aata tha).
- Galti ka message admin ko ab 30 sec me (pehle 60). User ko "Kuch gadbad hui" / "Network error" dikhe to admin ko bhi message — kaunsi API aur kya jawab aaya. sw v130.

## v90.2 — 📺 AdsGram ki galti sirf admin ko
- Block abhi chalu nahi (moderation) / ad nahi mila wala AdsGram ka apna popup users ko kabhi nahi dikhta — admin ko Mini App me ek baar popup + bot me message (har block 6 ghante me ek baar). Band block ko 30 min dobara nahi chheda jaata (baar baar popup / request band). Ad 90 sec me na aaye to chhod diya jaata hai. sw v129.

## v90 — 📺 Telegram me sirf AdsGram, 💰 withdraw kamai ki had me (hafte ka khazana + line), 🔫 Seventh Gun live
- Telegram Mini App se Monetag poora hata (SDK, auto-ad, sponsor link). Ab: inaam wala ad = AdsGram Reward 68305, apne aap wala beech ka ad = AdsGram Interstitial int-68306 (purani gap / ghante ki had ke saath), Kamao me "Naye sponsor kaam" = AdsGram Task task-68307 (har kaam +5 points, roz 5 tak, "task" me ginta hai). Website / ASB Links par Monetag waisa hi (AdsGram wahan nahi chalta).
- Inaam wale ad me ab 6 sec ka niyam (AdsGram poora dekhne par hi "done" deta hai) — pehle 15 sec tha.
- Bot me AdsGram ad: /start ke thodi der baad, ek user ko 4 ghante me ek. Kaam karke "Claim" dabaya to AdsGram Reward URL (/api/adsgram/reward?uid=[userId]&b=bot) → +5 points + bot message. Sirf usi ko jise sach me ad gaya ho (24 ghante, ek baar). 👑 /adsgram — aaj ki ginti, token, block, on/off.
- 💰 Hafte ka khazana: withdraw sirf utna jitna ads se kamaya — pichle hafton ki kamai ka 50% (+ admin ka daala paisa) − jitna nikal chuka. Kam pade to user ko "Aap line me #N" (points surakshit), khazana bharte hi bot message aur 48 ghante baari pakki. Har level ki hafte ki had: Bronze ₹50, Silver ₹100, Gold ₹150, Emerald/Sapphire ₹200, Ruby/Diamond ₹300, Platinum/Legend ₹400, Cosmic ₹500 (zyada balance ho to utna hi, baaki points rehte hain). Pehla ₹10 bhi khazane se. 👑 /payout — haal, asli kamai daalo, apna paisa jodo, on/off.
- 🔫 Seventh Gun (sg89) live: tedha khel, Asad ke button icon, bayen haath ka Fire, 7 khane tap = bandook, nishana zoom, halka aim-assist, kill patti, map beej ka chhota naksha + "Aaj ka map".
- sw v128.

## v89.1 — 🔗 Inam x2: "bad_url" ki asli wajah
- Bot x2 ka aakhri page Koyeb wale pate par banata tha; ASB Links us pate ko bhi "apna hi link" maan kar mana karta tha. Ab ASB Links (v74.1) Koyeb aur asbrewards.online dono ka /sl/ maanta hai, aur bot bad_url aane par apne aap asbrewards.online wala pata try karta hai. Admin message me ab pata bhi likha aata hai.

## v89 — 🔧 Inam x2 link theek, har galti admin ko, website ka kona + theme, 44 games tasveer ke saath, hang nahi, banner background
- 🔗 Inam double (x2): "Link abhi nahi bana" theek — ASB Links main site (asbrewards.online/sl/…) ko "apna hi link" maan kar mana kar deta tha. Ab sirf /sl/ wala rasta allow. Link na bane to admin ko wajah ke saath message.
- 🚨 Teeno bot (ASB Free Codes, ASB Links, movie bot): chhoti se chhoti galti bhi admin ko message — har 60 sec ek saath (ek hi galti 30 min me ek baar), password / token chhupa kar. Mini App / website / ASB Links ke browser ki JS galti bhi server tak (/api/cerr) aur wahan se admin ko.
- 🌐 Website: upar daayein kone me 🌙 theme (light / dark), HI/EN, login icon. Neeche ka "Telegram" button poora dikhta hai.
- 🎮 Website games: asli ginti (44), har game ki apni tasveer ke saath chalti patti, ek hi game baar baar nahi.
- 🔐 Captcha (website + ASB Links): bada dabba, likha code dikhta hai, chhote / bade akshar dono sahi, phone keyboard se "galat" nahi aata. Google login button kona nahi kat'ta.
- ✨ Login aur game kholte waqt zor ka entry animation (chamak + ghoomta ghera), seedha jump nahi.
- ⚡ Hang nahi: dheemi request par upar patli loading patti + "Load ho raha hai…" apne aap; kam kaam wala DOM observer; transform wale animation; kamzor phone par float band. ASB Links v1 API ki had 300/min.
- 🎮 Games hub: upar ka kachra hata kar ek chhoti chip patti; har 1 minute sabse neeche wala game upar aata hai ("✨ Abhi upar aaya"); sidebar me fail clip / helps wali faltu line hati, emoji ki jagah apni tasveerein.
- 🖼 Bade banner (Drops wagairah) ab background — content unke upar se scroll hota hai, kinare ghule hue. Text / tasveer / logo phone ke hisaab se apne aap (text zoom bhi sambhala).
- 🧩 /join bio page: tiles / CTA / drop me emoji ki jagah Asad ki tasveerein. "13 games" ki jagah "40+".

## v88 — 🚀 naya 3D loading + 2 button, ek call me data, Kamao ke card, Profile ke hisse, har 2 min ek cheez, guide poora bolta hai, website/ASB Links/bio page naye
- Mini App loading: 3D ghoomta sikka (ASB face / ₹ peeche), uske chaaron taraf ghoomte cards (Daily Bonus, 8 PM Drop…), warp tare, har akshar alag disha se aata naam, badalti line (purani bayein udti, nayi daayein se), asli % (data + tasveerein loading ke andar hi). Phir 2 button: ✈️ Telegram se chalo (naam + ID ke saath, 7 sec me apne aap) aur G Google se login (website par login khud khulta hai). Telegram dabate hi button udkar upar avatar me, sikka zoom, poori screen avatar me simat jaati hai. Net dheema = "Dobara / Aage badho". Deep link par button nahi.
- Ek call: /api/app ab squad + khazana + post mile + post feed bhi saath laata hai — app khulte hi 10 ki jagah 5 request (Koyeb / MongoDB par kam bojh).
- Wallpaper hata (saaf gehra rang). Header poora dhaka — neeche ki cheez uske peeche se nahi dikhti, naam button ke neeche nahi jaata. Neeche nav ke peeche / neeche content nahi dikhta.
- Aaj ka Khazana sirf Home par, chhota (3 kaam ek line me). Kamao se upar ka balance hata; Video banao bada card; kamane ke tareeke 2-2 card me — icon upar (halka tairta), naam, chhoti line, beech me button "Kholo", chamak.
- Profile: 4 hisse (💰 Wallet · 📊 Hisaab · 🏅 Badge · ⚙️ Aur) — scroll bahut kam.
- App khulte hi "sab kaam ek saath" wala popup band — ab har 2 minute me EK cheez upar se ghoom kar aati hai (icon door se udkar, shabd ek-ek karke), 7 sec baad khud jaati hai.
- Tab badalte hi cards 3D me udte hue aate hain, nav ka icon udkar page ke title tak jaata hai. Har tap par chamak + chingari (Mini App + website).
- Guide: jab tak poora na bole band nahi; hilane / tab badalne / bubble tap se awaaz nahi kat'ti (line me lagta hai).
- Website: upar ke "Earn Money / My account" button hate; neeche ke button ek line me (icon kat'ta nahi); games me Download ke saath "▶ Online khelo"; login par captcha code + "sharten padh li" tick (Google, Telegram, email sab par); login ki cheezein alag-alag disha se udkar aati hain; Google button kabhi kat'ta nahi.
- Bio page (/join): tiles par ghoomti chamakti border, 3D jhukaav, girte ₹ sikke, mascot hilta hai, live payment patti (/proofs).
- Server: ek IP se 1 minute me 2400+ /api request = 429 (attack / bot se bachao, Jio/Airtel CGNAT ke liye had badi).
- Bot /start chhota aur saaf + "✅ Payment proof" button.

## v87 — 📢 Main channel par bhi proof, /proof se purani payment ka proof
- Proof channel par post hote hi main channel (@asfreecodes) par chhota message: "✅ Payment ho gaya! 👤 Naam ko ₹X mila — ASB Rewards se" + "📸 Payment proof dekho" (Payment Proof channel ka link) + "🎁 Aap bhi kamao". Ek withdraw ka ek hi baar. `PROOF_MAIN=off` = band.
- Naya 👑 `/proof`: haal ke 8 paid withdraw ki list (✅ proof channel par · 📢 main par bhi · — kahin nahi). Dabao → screenshot photo bhejo → dono jagah. Pehle text post tha to screenshot aane par purana hata kar naya photo post. ⏭ = bina screenshot (pehle se proof hai to sirf main channel).

## v86 — ✅ Payment Proof channel, ek UPI = 2 account, drop me 3 drop ka gap, commands theek
- ✅ Payment proof: admin "Paid" dabata hai to bot screenshot maangta hai (kya dikhana hai — amount, Successful, date, pehla naam; kya chhupana hai — poora UPI / mobile / account no., UTR, apna naam / balance). Screenshot photo bhejo → naye Payment Proof channel (-1005865377021) par: "👤 Naam ne ASB Rewards se kamaya", amount, time, total paid + "📊 Poore payment stats" aur "🎁 Aap bhi kamao" button. ⏭ = bina screenshot, 🚫 = channel par nahi. Google Play code wale apne aap text post.
- Website par naya /proofs page (saare proof + total), website home par proof patti, Mini App Profile me proof patti (channel + sab dekho), ASB Links landing aur sidebar me bhi. User ko "paise bhej diye" message me proof channel ka link.
- 🚫 Ek UPI / account / mobile sirf 2 ASB account me (pehle 1 tha). Teesre account par roka + admin ko khabar.
- 🎯 Drop: jisne drop jeeta wo agle 3 drop nahi le sakta (dusron ko mauka) — Mini App aur bot dono me saaf message ("Drop #N se phir").
- 🐞 Bot ke 15 command kabhi chalte hi nahi the (/asblinks, /junkdb, /backup, /perf, /hisaab, /goal, /budget, /autodrop, /wdunlock, /aaj, /kamai, /khazana, /checkin, /postrate, /tnpoints) — beech ka "sab message" wala handler unhe rok leta tha. Ab sab chalte hain.
- 🗄 Database: hamesha 2 garam connection, atka request 15s me chhoot jaata; Atlas free ka chhota jhatka (1-2 min) par "Database connect nahi" alert nahi — 3 min se zyada rahe tabhi.

## v85.1 — 🗑 Kachra DB (safety ke saath)
- `/junkdb mongodb+srv://…` — purane BAND bot ka free MongoDB jodo (message turant mitta hai; pata sirf main DB ke config me). Code / repo se koi password nahi padha jaata.
- Filter bot ke 4 DB (kzp8k, kvd5504, pv6aojo, ssbscwz) aur main DB kabhi nahi liye jaate. Hamara data alag `asb_junk` DB me (AI sawal ginti 3 din, spin x2 koshish — apne aap mitte).
- Purana data apne aap nahi mitta: bot list + MB dikhata hai, ✅ dabao tabhi. Kachra DB dheema / band = sab apne aap main DB par. `/junkdb off` · `/junkdb on` · `/junkdb hatao`.

## v85 — 🛠 Asad ki shikayatein theek: button ek-dusre par, kat-ta text, guide button ke upar, Camera War me "kaun hai", Rasta Daud boring
- Buttons: motion system ab button ki position / overflow nahi badalta (pehle absolute wale button jagah chhod kar dusron par chadh jaate the, badge kat jaate the). Dabane par label ka upar-neeche hona band, phone par 3D jhukaav band, "Ruko…" ke waqt text khisakta nahi. ASB Links par bhi naya motion (v71).
- Guide (Riya / Kabir): 4 sec baad ya scroll par kinare me chhup jaata hai (sirf chhota hissa), tap = bahar. Koi sheet / popup khula ho to upar chala jaata hai — neeche ke button ke upar bubble nahi.
- Website: neeche wali patti ke button me icon ab text ke saath ek line me.
- 📸 Camera War: 👕 Pehchaan — lobby me har khiladi apna kapda scan karta hai (front camera, 2 sec); khel me camera jis insaan ko dekhe uske upar Free Fire jaisa tag: NAAM, team rang, jaan ki patti, doori (m). Team me sathi = "🤝" aur goli band; jo kisi khiladi se na mile = "👤 Khiladi nahi", us par goli nahi. (Idea: 2026 ka viral Light Wars AR / Troll app ka kapde se pehchaan — code apna.)
- 🔫 Seventh Gun: 7 bandook slot me Camera War wali asli bandook tasveerein (jo nahi mili wo dhundhli + number).
- 🏃 Rasta Daud 3D: tez hota khel, ghane rukawat, naye 🕳 gaddhe (kood) aur 🚧 girta-uthta phatak (jhuko), "bal-bal bache" bonus, har run ka 🎯 mission (+50🪙, phir agla mushkil), pehli takkar par gir jaana + 🐕 kutta peeche (6 sec me dobara takraaye = out).
- 🚀 Antariksh Jung: mudte waqt jahaaz jhukta hai.
- 📱 3D Reel: sirf phone nahi — har teesri line hoarding / laptop / LED TV / smartwatch par.

## v84 — 💎 Professional look: loading screen, button ke badalte shabd, naya Kamao, dono website, ASB Links sidebar, 3D games ke andar asli detail
- Mini App loading screen: peeche chalti aurora + udte taare, logo par chamak, ghoomta % ring, naam ke akshar ek-ek girte, neeche badalte shabd ("Roz kamao 💰 / Free code drops ⚡ / …"), loading ke bindu, khulte waqt gol parda.
- Har bada button: dabate hi label upar ko lipat-ta hai; kaam chale to button me "⟳ Ruko…"; ho jaye to hari patti "✓ Ho gaya" (copy = "✓ Copy ho gaya", claim = "🎉 Mil gaya!", login = "✓ Andar ja rahe hain"); galti par laal "✕ Phir try karo" + halka jhatka. Button ka asli text kabhi nahi badalta (upar se parat aati hai). ASB Links par bhi.
- 💰 Kamao page: upar "Aapke points" wallet (bada sunehra number, ₹, redeem tak progress + sikka chalta), Redeem / Hisaab chhote button, 3 khane ki patti (spin baaki, naye task, aaj ke kaam), "Video banao" sabse upar chamakti kinari ke saath, baaki sab ek saaf list me (icon, naam, chhota chip, ›). Box-box wala grid hata.
- 🌐 asbrewards.online: chhote buttons (nav 36px, CTA 46px), hero ki badi tasveer ki jagah code se bana chalta wallet (7 din streak bharti, points badhte, "Aman ko 10,000 pts mile" jaisi patti), headline ke akshar ek-ek uthte + "Roz jeeto / Roz kamao / Roz redeem" ghoomta shabd, upar typing. "What you get" ki 5 badi tasveer hata kar chalte SVG icon (wheel ghoome, gift ka dhakkan khule, link jude, trophy chamke, sikka wallet me gire), saaf list. Games ki tasveer ki jagah naam wali chalti patti, steps = timeline, FAQ = saaf rekha.
- ASB Links (repo Asbhaibsr-, v70, public/sh84.js): dashboard me asli app jaisa sidebar (upar account + balance + Withdraw, chalti active patti, chhota karne ka button = sirf icon, Log out), phone par neeche 5 button wali bar (Home, Links, ➕, Kamai, Menu) + menu parda (ungli se band). Dashboard: 3 alag box = ek bada panel, 4 box = ek patti. Landing: hero tasveer ki jagah chalta "lamba link → chhota link → visits / points" demo, publisher ke liye code window, advertiser ke liye ad stats, features / security / steps / FAQ box-box nahi, desktop par baayein "Is page par" sidebar.
- 🎮 3D games ke andar (khel ke niyam wahi): Rasta Daud 3D — asli sadak (kaali sadak, tyre ke nishan, ghisi patti, daraar), kaala-peela kerb, footpath ki tiles, ghaas, imaraton par khidki + parde + AC + paani ki tanki + dukaan ka shutter / chhajja / board, raat ko khidkiyan + street light jalti, taare, baadal, naram parchhai, sone ke sikke chamakte, train me pahiye / AC / darwaze, barrier par jhapakti batti. Antariksh Jung — naya detail wala jahaaz (pankh, cockpit sheesha, engine ki aag), dushman ki laal aankh, boss par chhoti machine + dhadakta core, goli ki chamak, deck par plate + chalti batti, chattanein, nebula, gol taare. Seventh Gun — deewar / farsh par mashaal ki asli roshni + ubhar, halki jhilmil, hawa me dhool. Kamzor phone par parchhai / dhool band.
- Screen Reel me se deen wali cheezein hata di (Asad: channel band hai) — ab sirf ASB wala theme.

## v83.1 — 📱 Screen Reel (Asad ki 2 Instagram tasveer se idea) + 📣 purane bot ke users ko invite
- `/screenreel` (Admin panel → 📱 Screen Reel): har line ek alag app ki screen me — Payment, Heart rate, Globe, Compass, Alarm, Battery, Calendar, Weather, Music, Search, Chat, Notes, Notification, Fitness (14 app, sab code se bane, screen par animation: tick, dhadkan, ghoomti duniya, typing…). Kai phone ek raaste par, EK camera bina cut ke, rang dheere gehra. Line → app: shabd se, AI (GitHub Models) ho to behtar.
- 🏙 3D studio me code se bana shehar (Blender procedural city wale idea se): building + jalti khidkiyan, sadak, neon board, street light, baadal, dhoop ki kirne, dhundh — koi image / model nahi.
- `/oldbcast`: purane filter / movie bot ke users ko EK baar naye bot ka invite — purane bot ke hi token se, token + DB pata sirf memory me (message turant mitta hai), preview ke baad sirf ✅ Bhejo par jaata hai; ~20 msg/sec, beech me ruke to wahin se aage. Aakhir me token /revoke karne ki yaad.

## v83 — ✨ Poore ASB me animation system (Mini App + website + bio page + ASB Links) + bot me Telegram ke 🎉 effect
- Ek motion system (tools/motion/m83core.src.js, 0 KB library — browser ka Web Animations + CSS): har button (dabna + spring, chamak, loading ghoomta ring, success hari chamak + ✓, galti par jhatka), har heading shabd-shabd, points / balance ginte hue, icon pop + tap par hilna, form (focus chamak, galti par input hile, checkbox / switch uchhle), card (tap par kaanch ki chamak), grid beech se bahar (anime.js wala idea), SVG rekha khud bane, photo dheere saaf, details smooth khule, toast hara / laal.
- Har page ki alag pehchaan: Home upar uthe, Drops pop + chamak, Kamao baari-baari, Top 3D palte, Profile parda, Giveaway ghoom kar, Tasks cascade, Check-in uchhal, Refer jhool, Notification daayein se, tab badle to usi disha se slide, header / nav pehli baar andar aaye, wheel ghoom kar aaye, menu slide.
- Website: hero ke shabd, har section alag andaz, cards 3D jhukaav, hero ke peeche WebGL fluid chamak (MIT, PavelDoGreat / Thomas Kabalin — static/g/fluid/LICENSE.txt; sirf website, Mini App me nahi; idle par ruk jaata hai).
- Bio page (/join, Instagram wala): peeche fluid chamak, tiles beech se bahar 3D palat kar, emoji pop. Rules / privacy / terms / SEO / help / explore page: sab par (static/play/pg83.js).
- Kamzor phone = "lite" (chhote, bina blur / 3D / fluid). "Animation kam karo" wala phone = sirf halki fade. Pehle wala lite164 mode SAB animation band kar deta tha — ab sirf lagatar chalne wali chamak ek baar.
- Service worker: "/" pehle naya page laata hai (3.5 sec), tabhi purana — naya version pehli baar me dikhe.
- Bot: inam / paise / jeet wale DM par Telegram ka 🎉 (ya streak par 🔥) message effect (sirf 1-to-1 chat, broadcast me nahi, MSG_EFFECTS=0 = band). Menu me withdraw tak ▰▰▰▱▱ progress.
- ASB Links (repo Asbhaibsr-, v69): apni "link chain" pehchaan — neela-baingani, tirchhi entry, chart parda, table rows, API code type, key ke akshar ghoomte, naya link chamke, hero ke peeche neeli fluid; visitor /go page par sirf halka hissa.
- Asli phone par test baaki (browser me 390×844 phone size par test hua).

## v82 – v82.3 — Guide (Riya / Kabir) + spin x2 + pehli animation
- Mini App guide: ladki / ladka chuno, khiskao, ✕ se band, Menu me on/off, Hinglish + Hindi awaaz (ElevenLabs, har line ki chhoti file, lip-sync).
- Bonus Wheel ke baad "x2 Double inam" (ASB Links ka link, sirf captcha; ASB Links ne visit gina ho tabhi). Admin: /asblinks <key>.
- Bot ka swagat message chhota.

## v80.1 — 🧠 Fact Video (bot me /factvideo) — bina kisi key ke (Asad: "Gemini key nahi la sakta")
- `/factvideo <topic>` ya `/factvideo <YouTube link>` (Admin panel me "🧠 Fact Video" button bhi). `Topic | @handle` = video ke neeche apna naam.
- Facts Wikipedia se (free). Script AI likhta hai — GitHub Models (GitHub Actions ka apna token, koi key / card nahi). Gemini key ho to wo bhi chalega.
- YouTube link: video download / copy NAHI — sirf uska naam topic banta hai, script apni (YouTube ki reused-content policy se bachav).
- 3D studio me naya "fact" scene: ghoomta emoji card, #number, 3D sona heading, chamakte tukde. ~25 sec, 1080x1920, music + sound.
- Telegram par: video + YouTube title / description / tags + voice script (ElevenLabs ke liye) + Wikipedia link.
- /video3d ka "apna prompt" bhi ab bina Gemini key ke AI se.

## v80 — 🔎 Google / Bing / AI me site dikhe + 🔒 security + 🛟 site band ho to khabar (Asad ki 3 tasveer wali list)
- 🤖 /llms.txt — ChatGPT, Gemini, Perplexity jaise AI tools ke liye site ka saaf parichay (pages ke link ke saath).
- ⚡ IndexNow — deploy ke baad din me ek baar Bing / Yandex ko saare page bata deta hai (Bing account ke bina bhi). Key file /<key>.txt.
- 🔎 Google Search Console / Bing Webmaster ka code: Koyeb env GOOGLE_SITE_VERIFICATION / BING_SITE_VERIFICATION (ya Asad code bheje to code me laga denge) → home + games page par apne aap.
- 📤 WhatsApp / Google preview: games page ka apna title, likhawat aur photo (pehle home wala aata tha). Privacy, Terms, Rules, Games privacy/support aur TRUST NOTHING page par description + preview + canonical. Sitemap me /tn/.
- 🔒 http:// se khule to turant https:// (home, games, /join). CSP me upgrade-insecure-requests. Cloudflare worker (repo me) me bhi http→https — Cloudflare me paste karna baaki.
- 🔒 Upload: photo / video ke andar ke bytes bhi jaanchte hain (naam .jpg par andar HTML / zip ho to mana). Admin upload me aisi file document ban kar jaati hai.
- 🛟 Game ki file me galti aaye to upar patti "😵 Game me kuch gadbad hui · 🔄 Dobara kholo" (khali / atki screen nahi). Ads / Telegram ki galti par kuch nahi.
- 🛟 Uptime alert (GitHub Actions, har 15 min): site band → GitHub par "🔴 Site down" issue + Telegram par admin ko message (Reel wala BOT_TOKEN secret); wapas chalu → ✅ message, issue band.
- Test: tests/test_seo.py (CI me bhi).
- Pehle se tha (list me tha, kuch nahi badla): caching + ETag + offline, ek-saath double request rokna (X-Idem), API retry (dheere-dheere), offline / server-busy screen, reduced motion, HSTS, nosniff, frame-ancestors, initData/token login (cookie nahi = CSRF ka khatra nahi), upload size limit, login link ek hi baar, timeout + 503 busy (backpressure), band hote waqt saaf shutdown, sitemap, robots, OG tags (home/join/SEO pages).
## v79.1 — 📱 Camera War apne aap tedha (Asad: "rotate nahi ho raha")
- ASB Games app: purane app me sirf `orient` tha, naye me `setLandscape` — ab dono se tedha karte hain (pehle sirf setLandscape dekhte the, isliye purane app me ghoomta hi nahi tha).
- Chrome / browser: full screen + landscape lock. Browser ise sirf ungli lagne par karne deta hai — isliye game me pehli tap par bhi koshish hoti hai.
- Telegram: Telegram wala full screen (naye Telegram me).
- Seedhe phone par beech me tap wala button: "📱↻ Yahan tap karo — game tedha ho jayega". Na ho paye (iPhone / Auto-rotate band) to likha aata hai "Settings me Auto-rotate ON karo". Bahut purane app me: "Naya ASB Games app lo".
- GV 79.1.0, hub file gx.v79-1-0.js, cache tn-v77 / asb-shell-v120.

## v79 — 📸 Camera War bada update (Asad: robot saamne nahi aate, phone tedha karke khelo, medkit, 4 phone / 2 vs 2, button khiskao)
- 📱 Game ab tedhe phone (landscape) me khulta hai — ASB Games app me apne aap ghoomta hai, browser me full screen + ghoomne ka ishara. Game band hote hi phone wapas seedha.
- 🤖 Robot Hamla naye sire se: robot ab saamne ke dibbe / crate / tijori ke andar se nikalte hain (dibba hilta, tootta, phatta). Ghoomne par kinare par 🔺 teer batata hai robot kidhar hai, aur goli kis taraf se lagi. 6 robot (drone, spider, walker, jet, tank, BOSS har 5th level). Robot ki goli maar kar kaat sakte ho. Robot gira to kabhi 🩹 dawa / 💣 bomb / goli / 🦺 jacket / ❤️ milta hai.
- 🩹 Dawa (medkit) simple: ek button, 2 second me +40 jaan (us waqt goli nahi chalti). 💣 Bomb button (fenko, 70 damage).
- 🎛 Button apni jagah: ⚙ dabao → ungli se khiskao, size (50–170%) aur dikhna (25–100%) badlo, 3 alag set (Preset 1/2/3), "Pehle jaisa" se reset. Menu me "🎛 Button set karo" bhi.
- 🔫 Bandook upar 2 khane me (Free Fire jaisa) — tap = badlo, dabaye rakho = us khane me doosri bandook chuno. 🎯 Nishana button (zoom).
- 👥 Naya mode Team Jung — 2 vs 2: 4 phone, ek room code (server wala, player ID ke saath). 🔵 Neela (1st + 3rd) vs 🔴 Laal (2nd + 4th). Team ki saanjhi jaan, 3 me se 2 round jeeto. Sathi ko goli nahi lagti — kapde ke rang se pehchaan (apni team ke rang ka kapda pehno). Dawa se poori team ki jaan +35. 2 minute me round khatam na ho to jiski jaan zyada wo jeeta.
- 🆔 Har phone ki apni 5 ank wali ID (naam ke saath dikhti hai — "Khiladi #12345").
- 🖼 Asad ki nayi tasveerein lagi (naye naam se, purani nahi hati): cw2_ui (12 button + 6 bandook + 8 cheez + team badge), cw2_bots (6 robot + 9 dibbe), cw2_icon, cw2_logo, cw2_ban, cw2_lobby. Hub par Camera War ka naya icon + banner.
- Hub: bade card par 🔥 HOT tag ab naam ke upar nahi chadhta (v78 ki galti theek).
- Haarne wale ko ab trophy nahi dikhti (😢).
- GV 79.0.0, hub file gx.v79-0-0.js, cache tn-v76 / asb-shell-v119. Server me koi badlav nahi (room pehle se 4 seat deta tha).

## v78.1 — 🌉 Pul Banao hub par dikhe (Asad: "Bridge wala game nahi dikh raha")
- Pul Banao ab apna alag card hai, Line Se Bachao ke bagal me. Pehle sirf deck card ke peeche chhupa tha.
- Line Se Bachao bhi normal card (dono alag game). Ek-ke-upar-ek deck sirf Bhaago / Kholo Master / Kaam Wala par.
- Hub ki file ka naam badla (gx.v78-1-0.js) — phone me purani hub file atki na rahe. GV 78.1.0, cache tn-v75 / asb-shell-v118.

## v78 — ✏️ Line Se Bachao naye sire se (asli physics) + 🌉 Pul Banao alag game + hub par 🃏 ek-ke-upar-ek card (Asad ki shikayat ke baad)
- Physics engine: Matter.js 0.20 (MIT, license file ke andar) → `/play/matter.js`. Dono game isi par.
- 🐶 Line Se Bachao (sirf kutta): EK line. Ungli uthate hi line asli cheez (gir sakti hai, khisak sakti hai) aur khatra turant shuru — ▶ Chalo button hata diya.
  🐝 makhkhiyan chhatte se turant niklti hain, line se takra kar phisalti hain aur khaali jagah dhoondti hain (atak jaayein to bagal se raasta) — jagah chhodi to pahunch jaayengi.
  Khatre: 🐝 makhkhi, 🪨 patthar barish, 💧 paani (nali se behta hai), 🌋 lava, ⚫ kaante wala gola (dhalaan se), 🐉 dragon ke aag ke gole; L10 ke baad combo.
  Jagah: zameen, oonchi patti, gaddha (paani/lava), patli patti (neeche gaddha), seedhi, upar pathar (gufa), hawa me pathar.
  👑 har 10th level BOSS: Rani Makhkhi / Patthar Toofan / Bada Dragon / Paani ki Lehar. 🌍 har 25 level nayi duniya (Baagh, Aasmaani Tapu, Raat ka Shehar, Antariksh (kam gravity), Bhootiya Gaon, Construction).
  Har level pichhle se mushkil: syahi madad-line ki lambai ka shuru me 2.7 guna → aage sirf 1.25 guna, zyada chhatte, tez makhkhi, lamba waqt. Har level ki madad (💡) wali line se level hal hota hai (test kiya).
  Kutte ke chehre: aaram / darr / khushi / chot + mazedaar baatein ("Oye! Sar pe kyun? 😂", "Mummyyy!"). Kutte ke paas laal ghera = yahan line nahi. Kam syahi = zyada ⭐.
  Power: 🖊 zyada syahi, 🧊 pakki line (girti nahi), 🛡 kawach (4 sec), 🐢 dheema — 2 muft, khatam ho to 🪙 sikkon se khel ke andar hi. 3⭐ / boss jeet = +1 power.
- 🌉 Pul Banao (naya alag game, data "asb_lb"): line = asli pul (tukde + jod). Bhaari gaadi par jhukta hai, jod 🟡/🔴 hote hain, chee-chee awaaz, kamzor jod TOOT jaata hai.
  Sira kinare ke paas = 🔩 bolt (🟢), hawa me = 🔴 (pul latak jaata hai). Gaadi khud chalti hai, 🛑 Ruko/▶ Chalo. Bahut khadi = atak / palat.
  Gaadiyan (TRUST NOTHING ki gaadi sheet): car, taxi, auto, e-rickshaw, jeep, police, ambulance, bus, tractor, truck, dumper — har ek ka alag bhaar/raftaar.
  Aage: 2-3 gaadiyan, beech ka khamba, upar latakta pathar, ⛵ naav ka raasta (pul jhuk kar naav se na takraaye), 🪨 girte patthar/dabbe, 💨 hawa, ❓ ulta engineer (pul ke baad truck aa jaata hai).
  👑 har 10th BOSS: Bada Dumper / Toofan / 3 Gaadiyan / Bhookamp. 🌍 har 30 level: Hara Ghaati, Barf (phislan), Registan (hawa), Jwalamukhi (lava), Aasmaan, Raat ka Shehar (naav), Factory (kaante), Antariksh (kam gravity).
  Power: 🖊 zyada syahi, 🔩 steel pul (double mazboot), 🐢 dheema.
- 🃏 Hub: jo games ek parivaar ke hain unka ek-ke-upar-ek card: Line Se Bachao + Pul Banao, Bhaago (Ninja/Aasmaan/Zombie), Kholo Master (Pech/Rassi/Pin), Kaam Wala (Chef/Mechanic/Ghar).
  Peeche ke card jhaankte hain, 3.6 sec me apne aap badalte hain, bindu dabao ya daayein-baayein khiskao. Card dabao = wahi game / wahi duniya khulti hai.

## v77 — 😈 TRUST NOTHING: ek hi khel, har level me sab kuch (Asad ki shikayat ke baad)
- Purane engine wala 😈 map band: pehle Level 2 ka beech wala map purane TRUST NOTHING (alag khel) me chala jaata tha. Ab har level, har map, open world — sab ek hi khel, unlimited level.
- ⛏ Minecraft jaisa: mitti/patthar/koyla/tamba/sona/heera/ruby/panna ke block (purani block sheet). Talwar se khodo (⬇+talwar = neeche, ⬆+talwar = upar), dhaatu se 🪙/💎.
  Pahaadi (andar chhupa sandook), band surang (khod ke hi raasta), 🧱 pul (lambi khaai), oonchi deewar.
- 🧱 Block rakho: naya 🧱 button — saamne, seedhi, ya hawa me pairon ke neeche. Dabaye rakho = chalte-chalte pul. 🧱 dabba = +10 block.
- 🔫 Rambo jaisa morcha: Pistol / SMG / Shotgun / Rocket (Mini Jung ki tasveer), 🔫 button dabaye rakho. Police / sipahi / SWAT / ninja / pahalwan dushman (purani dushman sheet) —
  sipahi pehle laal laser se nishana lete hain, phir goli. Talwar se goli wapas bhejo! Barood ke peepe phatte hain, rocket block todta hai. Pinjre me band hero chhudao (+20 🪙).
- 🏃 Vector jaisa parkour: daudte hue chhoti rukawat par khud kalabaazi (vault), neeche ke chhed me khud phisal (slide — dushman ko laat bhi), hara pad = lamba uchhaal, deewar ke kinaare par khud chadhna, deewar-kood shaft.
- 🥊 Har level ke aakhir me laal torii darwaza = SAAYA-LADAI (Shadow Fight jaisa) — usi duniya ki tasveer peeche, apna TN hero saaya bana ke.
  Dushman duniya ke hisaab se: Goonda, Ninja, Pahalwan, Kankaal. Boss level me pehle Boss, phir "Boss ka Saaya" (3 round). Jeet = level paar. Haar = 🔁 fir se lado.
  Alag 🥊 Yuddh button hata diya (ab ladai level ke andar hi).
- Graphics: roshni ki kirne, saamne jhaadiyan/bel (gehraai), Gufa/Khaan me andhera + hero/mashaal/heere ki roshni, baarish + bijli, kood-girne par hero dabta-khinchta, uchhaal par parchhai, block ke tukde udte hain.
- Level 1 me hi sab: kood-rukawat, pahaadi, surang, morcha, slide, pul, aakhir me saaya-ladai.
- 👑 Har level me BOSS (pehle sirf har 3rd/5th level me tha): aakhri map me boss, phir uska saaya. L6+ beech ke map me bhi boss, L12+ do, L20+ har map me.
  15 naye bade boss Asad ki boss sheet se (Gorilla, Patthar Dev, Loha Robot, Aag Dragon, Lava Raakshas, Baraf Raja, Jelly Dev, Mummy Firaun, Kekda Raja, Khoon Chamgadad, Jung Mech, Kankaal Jaadugar, Kaala Jaadugar, Pagal Doctor, Samundri Dev).
- 😈 Har level pichhle se zyada khatarnak, bina had ke: dushman ki jaan har level +6%, dushman/boss tez (L27 tak +65%), zyada jaal (16 tak), morche me 7 tak sipahi, sipahi jaldi nishana lete hain, boss ki jaan har level +7%.
- 🛒 Khel ke andar hi dukaan (upar 🛒 ya ⏸ me): dil bharo, dhaal, Pistol/SMG/Shotgun/Rocket, goli, 15 block, aag/baraf power, jetpack petrol — kharido aur wahi se khel jaari. Hathiyar/pet/shakti bhi yahin se.
- 🏠 Khud ka GHAR banao (20 🧱, 🛒 me): andar khade raho = har 3 sec ek dil wapas + checkpoint, andar lantern, chhat par jhanda.
  🏰 BURJ banao (25 🧱): patthar ka burj, upar pehredaar (heroes sheet ka teerandaz) dushmanon par khud teer chalata hai.
- 🌍 Khula Sansaar: upar chhota naksha (duniya, aap, 🏮 checkpoint, 👑 boss) + jahan chhoda tha wahin se shuru (checkpoint save).

## v76.2 — 🎲 Ludo: auto-chaal + 6 par jashn
- Sirf ek chaal ho (ya saari goti ek hi jagah) to goti khud chal jaati hai.
- 6 aane par sunehri chingaariyan.

## v76.1 — 🏃 Naya ASLI 3D game: Rasta Daud 3D (Asad: "games 3D kardo")
- three.js (MIT, repo me pehle se) se poora 3D: shehar ki sadak, imaratein (khidkiyan), ped, aasmaan, 3D hero (daudta, koodta, jhukta).
- 👈👉 swipe = raasta badlo, 👆 kood, 👇 jhuko. Rukawat: neechi patti (kood), oonchi patti (jhuko), rail-gaadi (raasta badlo).
- 🪙 sikke, 🧲 magnet, 🛡️ dhaal (ek takkar maaf), ✖2 sikke. Dheere-dheere tez. Din → shaam → raat (imaraton me batti jalti hai).
- Phansne wali jagah nahi banti (rail ke baad wahi raasta khula). Best + sikke phone me ("asb_rd"). Offline bhi (three.js cache me).
- Hub: sabse upar naye games me (Rasta Daud 3D, Qila Raksha, Mini Jung).

## v76 — 🥊 TRUST NOTHING me naya mode: Yuddh (Shadow Fight jaisa 1 vs 1)
- TRUST NOTHING ke ghar par naya button "🥊 Yuddh". Asad ki ladaku tasveer-sheet (naranji hero, laal dushman, talwar, laathi).
- 👊 mukka, 🦶 laat, 🛡️ bachao (dabaye rakho), ⬆ kood + 🦶 = hawa me laat, ⚡ saaya-vaar (urja bharne par, peeche parchhai ke saath).
- 3 round (2 jeete = jeet), 60 sec timer, combo, K.O. slow-motion, chingaariyan, asli awaaz (/sfx).
- Har level naya dushman (10 naam), zyada tez aur zyada bachaav. Har 5 level BOSS 👑 (bada, laathi ke saath). Level 3 se hero ke haath me talwar.
- Saaya-mandir, torii, pahaad, girte patte — har 5 level naya rang (shaam, chaandni, jungle, aag, baingani). Landscape aur portrait dono me theek.
- Jeet par 🪙 TRUST NOTHING ke sikke me judte hain. Data sirf phone: "tn_yd".

## v75.2 — 🏰 Naya game: Qila Raksha (Asad ka Survival + Kingdom + Tower Defense design) + 🪖 Fauj Dukaan
- 🏰 Qila Raksha: khula maidan, din me ped kaato (🪵) aur patthar todo (🪨) — hero paas jaate hi khud kaatta hai.
  🧱 Deewar, 🏹 Teer Burj, 🔥 Aag Burj (L4+) hero ke saamne banta hai. Raat me shaitan chaaron taraf se qile par aate hain.
  Raat ka andhera + roshni (qila, hero, burj), chhota naksha, har subah inaam + qila thoda theek. Saari raatein bacha lo = jeet.
  5 duniya (har 10 level): Hara Jungle, Registan, Barf Pahaad, Lava Bhoomi, Andhera Lok — alag zameen aur ped.
  7 hero (Asad ki tasveer se) level ke saath khulte hain — 🔄 button se badlo. 10 tarah ke shaitan + boss level par bada Boss.
- 🪖 Fauj Control: 🛒 Dukaan (🔥 tez goli, 👥 double sipahi, ⭐ champion) — har jeet par 🪙 (phone me save).
  ❄️ Jamao (laal fauj 3 sec ruk jaati hai) aur 💣 Bomb — har level ek-ek baar. L7+ naye darwaze: ⚡ tez aur 🛡️ dhaal.
- Hub: Qila Raksha sabse upar (naye games ki ghoomti list me).

## v75.1 — 🎯 Carrom, 🎲 Ludo, 🪂 Mini Jung me Asad ki nayi tasveerein
- Carrom: naya lakdi ka board, kaali/safed gotiyan, Rani, naya striker (jeb physics ke saath milti hai).
- Ludo: naye ghar (laal/hara/peela/neela), nayi gotiyan, 3D dice tasveer, neela chamakdar frame.
- Mini Jung: neele/laal jetpack sipahi (khade, daudte, udte), haath me asli bandook ki tasveer (pistol, SMG, shotgun, sniper, rocket), hathiyar ka dabba, dawai ka dabba, grenade. Baadal, suraj, 3 parat pahaad, ped, mitti-ghaas wale platform.

## v75 — 🪖 Fauj Control asli Mob Control jaisa (Asad ki 8 nayi tasveer-sheet)
- Tirchha 3D jaisa rasta (door ka hissa chhota), neeli/laal fauj, top, neela/baingani darwaza, laal qila, sone ki deewar — sab Asad ki tasveer se.
- 👑 Boss level: har 10 level par alag boss (Gorilla, Golem, Robot, Dragon, Lava, Ice King, Slime, Pharaoh, Crab, Vampire, Mech, Lich, Dark Wizard, Kraken, Doctor).
- Naye dushman: L6+ tez Kankaal/Goblin, L8+ Knight (2 vaar), L12+ Ogre (4 vaar).
- Naye darwaze (design doc ke hisaab se): L5+ laal "−N" (fauj kam) aur "÷2" (aadhi) — sahi raasta chuno.
- Tasveerein repo me: Mini Jung sipahi + bandook, 24 hero, ladaku (TRUST NOTHING), Carrom, Ludo (agle update me lagengi).

## v74.5 — 🪂 Mini Jung (Mini Militia jaisa, thoda alag)
- 2D maidan, jetpack (peeli patti = fuel), do joystick apni pakki jagah par: baayan CHALO (upar = udo), daayan GOLI (nishana + fire), 💣 grenade button.
- 5 bandook: Pistol, SMG, Shotgun, Sniper, Rocket (dabba uthao), ➕ jaan. Sar par goli = zyada nuksaan.
- Free-for-all: sab ek doosre se ladte hain, pehle 🎯 kill tak pahuncho = jeet. Har level zyada aur hoshiyaar dushman. Ghuma ke (landscape) bhi.
- Abhi computer ke saath (offline). Apna banner / icon / logo.

## v74.4 — 🟦 Rang Zameen (Paper.io jaisa, computer ke saath)
- Ungli rakh ke kheencho = chalo (chhota joystick dikhta hai). Zameen se bahar lakeer, wapas aao = ghera hua hissa tumhara.
- Khuli lakeer kati = out; tum bot ki lakeer kaato = bot out (bot 2.5 sec baad wapas). Kinare par diwar ke saath fisalte ho.
- Level = 🎯 % zameen (22% se badhta). Har level zyada aur tez bot; level 5 se bot tumhari lakeer ka peecha karte hain.
- Apna banner / icon / logo; hub me sabse naye games ke saath upar.

## v74.3 — 🍉 Phal Dhamaka: Candy Crush jaise combo
- Do special aapas me ghisao (match ki zaroorat nahi): 🚀+🚀 = ✚ Cross, 💣+💣 = 5×5 Mega, 🚀+💣 = 3 line + 3 column Super.
- 🌈 + special = us rang ke sab phal special ban ke ek saath phatte hain.
- 🍉 PHAL CRUSH: level jeetne par bachi chaal (12 tak) rocket ban kar phatti hain — bonus score.

## v74.2 — 🪖 Fauj Control (Mob Control jaisa — Asad ki 5 screenshot dekh kar)
- Neeche neeli TOP: ungli rakho = fauj nikle, idhar-udhar = top chale. +N / ×N darwaze (L3 se hilte), number wali deewar (L4 se).
- Upar laal qila (number = jaan), laal fauj neeche aati hai — takkar = dono khatam; lakeer par pahunche = ❤️ kam (10).
- ⭐ CHAMPION button (asli button, kone me): fauj chalane se bharta hai, bada pehalwan bhejo.
- 👑 Boss level: peela dev neeche chalta hai — rokna padega. 4 duniya: ghaas, registan, barf, beach.

## v74.1 — 🛸 Neon Toofan (Antariksh Jung ki jagah) + naye games baari-baari upar
- Asad ki screenshot jaisa: number wale neon dabbe saanp ki tarah utarte hain, jahaz apne aap goli chalata hai, ungli se idhar-udhar.
  ✈️+ dabba = saathi jahaz (4 tak), 🔫+ = ek aur goli line (5 tak), aakhir me laal BOSS (bada number, goli chalata hai). ❤️ 3.
  Har level zyada dabbe, bade number, tez; level 4 se lehrate dabbe, level 8 se boss 3 goli. Apna neon banner/icon/logo.
- "Antariksh Jung" hub se hata (files rakhi hain).
- 🔁 Har din 3 naye game Camera War ke turant baad upar aate hain (baari-baari), sabse naya game hamesha pehle.

## v74 — Asad ki 8 tasveerein games me lagi
- 🏍 Bike Daudao: asli bike + rider, ghoomte pahiye, 🪙 sikke (raste me arc me), ⛽ dabba, 🏁 jhanda, lakdi ka ramp, mitti-ghaas zameen (Hill Climb jaisa look). HUD me 🪙.
- ⛳ Golf: ghaas, chhed + jhanda, ret, paani, lakdi ki deewar, gend — sab tasveer se. 🎱 Pool: asli table, 1-15 number wali gend, lakdi ka cue.
- 🚰 Paani Pahunchao: bagicha / karkhana ki pipe tile, nal, gamla (sookha / phool), barrel.
- 🔢 Number Merge: chamakdaar rang wali tile. 🃏 Memory Match: nayi card (15 chehre + peeche ka design). 🧱 Stack: aasmaan — upar jao to taare. ♟ Chess: nayi mohre.

## v73 — production-ready (pehla hissa) + blueprint ke naye page
- 🔒 Naye password Argon2id se; purane password login par apne aap Argon2id me badal jaate hain.
- 🔒 Har API par: "$" wali chalaki (database injection) ruk jaati hai, security headers (nosniff, HSTS), 45 sec timeout.
- 🔁 Double-tap rok: claim / withdraw / redeem / code daalna 4 sec me do baar dabaya to ek hi baar hota hai (X-Idem key ho to 10 min).
- ⚡ Badi JSON API gzip me jaati hai (kam data, tez).
- 📈 Har API ki speed record — bot me /perf (p50 / p95 / p99, sabse dheemi API). Dheemi/fail request JSON log me.
- 🛟 Hafte me 1 baar (har Itwaar raat 3-5 baje IST) bot khud poora backup bhejta hai — 18 zaroori collection .jsonl.gz ban ke log channel me. /backup = haal, /backup run = abhi. (ASB Links ka backup bhi ab hafte me 1 baar.)
- 🧪 tests/test_guard.py + GitHub Actions "Server tests" (har push par).
- 🤖 Bot: /drop (seedha Free Drop) aur /entries (Meri Entries) naye command.
- 📱 Mini App: loading me tagline + sone ki bar + "Powered by ASB", net dheema ho to 🔄 Retry; 🎟 Meri Entries (Active / Results / Meri Jeet, har entry ka ID); 📜 Drop History; 💸 Withdraw ka haal (Pending → Processing → Paid → Mil gaya); 👤 Profile me "Mera Hisaab"; 🏠 📰 Taaza patti; entries search debounce.

## v72.2 — 🌍 TRUST NOTHING: Khula Sansaar (open world)
- Home par naya button "🌍 Khula Sansaar": 5 se 9 duniya (Gaon, Qila, Shehar, Gufa, Badal...) ek hi lambe raaste me — beech me koi "level khatam" screen nahi.
- Do duniya ke milne par dhalaan (seedha chal ke paar) + 🏮 checkpoint; marne par wahi se shuru.
- Duniya badalte hi "📍 naam · 3/5" dikhta hai, zameen/rang/dushman us duniya ke.
- Tez chale isliye door wale dushman ruk jaate hain (sirf paas wale chalte hain).
- Jeet par zyada 🪙 (har duniya ka 30). Normal levels ka unlock isse nahi badalta.

## v72.1 — har game me naya khatra (net par har game ka design padh ke)
- 🏍 Bike Daudao: Hill Climb jaisa ⛽ petrol (level 3 se) — raste ke dabbe uthao, warna bike ruk jayegi. 3⭐ ke liye ab tez chalana padega.
- 🧱 Stack Tower: level 4 se har block ki speed alag, level 5/8+ me block beech me tez-dheema hota hai.
- 🚰 Paani Pahunchao: level 5 se ⏱ timer — paani aane se pehle pipe jodo.
- 🪖 Fauj Badhao: level 5 se 🪚 ghoomte aare (fauj ka chautha hissa kaat dete hain).
- ⛳ Gend Maaro (Golf): level 5 se hilti deewar — sahi waqt par shot.
- 👨‍🍳 Kaam Wala: lambe order me ek cheez dene par grahak ka sabr thoda wapas (Cooking Fever jaisa).
- 🔢 Sudoku: hard/boss level me aur kam ank (asli Hard/Expert jaisa).

## v72 — 🔥 games mushkil + mazedaar (Play Store jaisa mushkil-pan)
- Net par search karke (Candy Crush, Knife Hit, Bubble Shooter, Subway Surfers, Screw Jam, Parking Jam ke design) sab 21 naye games me: har 5th level 🔥 **HARD**, har 10th 👑 **BOSS**, uske baad ek aasaan "saans" level. Asli mushkil level number ke 1.6 guna se badhti hai (pehle bahut aasaan tha).
- Level shuru hote hi bada banner: LEVEL N + 🔥 HARD / 👑 BOSS + 🆕 naya khatra kya hai.
- Juice: combo par "Badhiya! / Shandaar! / Kamaal!" uthte shabd + jhatka + chamak, galti par laal chamak + jhatka, takkar par halka jhatka — har game me apne aap.
- 🏃 Bhaago: ab bade ⬆ KOOD aur ⬇ SLIDE button (screen par kahin bhi tap nahi). Level 4 se sar ki oonchai par udte khatre (shuriken / hawa / kutta) — slide se niklo.
- 🪖 Fauj Badhao: ◀ ▶ button (dabaye rakho) + ungli se kheenchna bhi.
- 🔄 Bhaago aur Bike Daudao ab "Ghuma ke khelo (bada screen)" — app me phone khud landscape, game band = wapas seedha (app 1.3).
- Parking Jam ke level phone par atakte nahi (0.4 sec me sabse mushkil level chunta hai). Tile Master / Number Merge / Fauj ke boss level had se zyada lambe nahi.

## v71.1 — 🛠 games ki jaanch + sundar games upar
- Saare naye games chhote phone (320 x 568 tak) par jaanche: upar ka 💡 button aur neeche ke booster ab kabhi screen se bahar nahi jaate, home ke button bhi poore dikhte hain.
- ASB Games ki list me ab sabse upar wo games jinki graphic sabse acchi aur tasveerein sabse zyada hain (Camera War, Phal Dhamaka, Bubble Shooter, Chaku Nishana, Kaam Wala, Bhaago, Parking Jam, Jam Chhudao …), code se bane simple games neeche.
- 🪖 Fauj Badhao: fauj ab daudte ladke (tasveer), dushman zombie, board lakdi ka. 🏍 Bike Daudao: peeche Asad ki pahad / nadi / tapu wali tasveer.
- Game files ka naya version (71.1) — phone me purani file atki ho to bhi nayi aayegi.

## v71 (batch 4) — 🎮 blueprint ke aakhri 7 game (5 naye games me)
- 🚰 **Paani Pahunchao** = Water Connect + Pipe Puzzle (🌱 Bagicha / 🛢 Karkhana): pipe par tap = ghoomta hai, nal se paani har paudhe / tanki tak. Har level me sahi raasta pakka.
- 📦 **Dabba Dhakelo** (Box Puzzle): godam me dabbe ❌ par dhakelo — computer ulti chaal se level banata hai, isliye har level hal hota hai. Swipe / teer, ↩ Undo, 🔄 Reset.
- 🔍 **Dhundo Toh Jaane** (Hidden Object): dukaan / rasoi / garage / tapu / kamre me bikhri cheezon me se list wali dhundo, ⏰ samay, galat tap = −5 sec, 🔍 magnifier.
- 🏍 **Bike Daudao** (Bike Racing): pahadi raasta, ⛽ GAS / 🛑 BRAKE, hawa me jhukao, ramp se kood, 🔄 FLIP bonus, galat utre = gir gaye.
- ⛳ **Gend Maaro** = Mini Golf + Pool Master: kheencho-chhodo shot, dotted nishana. Golf me deewar, 💧 paani, ret, par. Pool me 6 pocket, rangeen gend, safed gend andar = +1 shot.
- In games ki tasveerein (logo / icon / banner) code se bani + background Asad ki tasveeron se (bagicha, workshop, khilona-ghar, khazane ki gufa).
- Ab blueprint ke saare 40 game ASB Games me hain (kuch milte-julte ek game me alag duniya bankar, kuch purane games me): poori list PENDING.md me.

## v71 (batch 3) — 📱 ASB Games app sirf games + 🔔 game ki yaad + purane games HD
- **ASB Games app (Play Store):** upar ka profile / ID / "Invite" / Restore / sikke-shop / 🎯 Game Task card, game card par 🎯 ginti aur jeet par "Game task" patti — app me sab hata diye. Ab sirf games (slider + saare games). App ka apna koi database nahi — sab phone me. Server se sirf **dost ke saath online khel** (Ludo / Chess / Carrom / Camera War ke kamre, jo apne aap mit jaate hain) — pehle app me ye bhi band tha.
- 🔔 **Game wali notification (app):** 4 alag yaad — aapka pichhla game + level ("🍉 Phal Dhamaka — Level 6 tumhara intezaar…"), naya game jo nahi khela, dost ko challenge, aur 7 din baad "hum aapko miss kar rahe hain". Pehli jeet ke baad ijazat poochta hai (naye games me bhi). Sab phone ke andar se, server nahi. App version 1.2 (naya APK /ASB-Games-beta.apk).
- 🖼 **Purane 13 games ke HD background** (Asad ki tasveerein): Teer Nikalo, Rang Milao, Rang Shapes, Ek Line, Maze, Dabba Jodo, Rang Bharo, Dukaan Jodo, Phal Kaato, Chupke Chupke, Ludo, Chess, Carrom.
- 🔴 **Ball Sort** ab Rang Bharo ke andar: menu me "🧪 Paani / 🔴 Ball Sort" — wahi levels, kaanch ki nali + rangeen gend.
- 🚌 **Bus Wale Bhaiya** Car Jam ke andar: badi bus ab Asad wali rangeen bus (seat ke saath) aur line ke log nayi sawari tasveer se.
- 🏴‍☠️ **Khazana Khojo** (blueprint ka Treasure Hunt): tapu par khudai, ⛏ seemit, har khudi jagah batati hai khazana kitna door (🔥 / 🙂 / ❄️ + ginti), 💀 jaal, 🗺 naksha, 🔍 doorbeen. Asad ki Treasure Hunt tasveerein.
- 🪖 **Fauj Badhao** — apna naya game (War-is-War wala idea, code / naam / look apna): ungli se fauj chalao, hare darwaze (+ / ×) se fauj badhao, laal (− / ÷) se bacho, fauj khud goli chala kar "+N" board todti hai, laal dushman se ladai, aakhir me 🏰 qila.
- ♟ Chess ka naya logo / banner (Chess Master, Asad ki tasveer).

## v71 (batch 2) — 🎮 9 aur naye games (blueprint ke milte-julte games ek me, bas duniya alag)
- 🏃 **Bhaago** = Ninja Jump + Sky Runner + Zombie Escape: khud daudta hai, tap = kood, double kood, sikke, 🛡 kavach, 🧲 magnet. 🥷 Ninja (khaai, kaante, dushman ke sar par kood), ☁️ Aasmaan (udte / hilte tapu, ⬆ pad), 🧟 Zombie (peeche bheed, takkar = dheema).
- 🔩 **Kholo Master** = Screw Master + Rope Master + Pin Rescue: takhte ek ke upar ek, sirf khula pech nikalta hai, rang ke dabbe (3-3), 5 jagah ki patti, khaali takhta girta hai. Har level me ek sahi raasta pakka (computer jaanch kar banata hai). 3 duniya: Pech / Rassi / Pin.
- ✏️ **Line Se Bachao** = Draw To Save + Bridge Builder: syahi seemit, ▶ Chalo. 🐶 Kutta Bachao (makhkhiyan 10+ sec), 🌉 Pul Banao (gaadi line par chal kar 🏁 tak, bahut khadi line = atak jaati hai).
- 🛠 **Kaam Wala** = Chef Master + Car Mechanic + House Builder: ⏳ samay me kaam — grahak ka khaana, gaadi me pehle auzaar phir naya hissa, ghar ka naksha (neev → deewar → darwaza → khidki → chhat). 3 ❤️.
- 🀄 **Tile Master** (tahon wale tile, 7 jagah ki patti, ↩ 🔀 ⬆), 🔢 **Number Merge** (2048, 5x5 + 🪨 patthar aage), 🃏 **Memory Match** (3 → 15 jodi, ⏰ L10 se, COMBO), 🔤 **Word Connect** (201 level, bonus shabd = 🪙), 🧠 **Sudoku** (har level naya, sirf ek sahi jawab, ✏️ notes, 3 galti).
- Saare games ki tasveerein Asad ki 101 tasveeron se kaati (logo, icon, background, banner, sprite sheet) — koi nayi tasveer nahi banani padi. Har duniya ka apna logo + background home par.
- Sab offline (ASB Games app me pehli baar me hi phone me aa jaate hain), data sirf phone me, Game Task me gine jaate hain.

## v71 — 🎮 5 naye games (Asad ki 101 tasveeron se) + 2 server bug theek
- 🍉 **Phal Dhamaka** — 3 ek jaise milao (8x8): 4 = 🚀 rocket, L/T = 💣 bomb, 5 = 🌈 rainbow; barf (🧊) aur dabbe todo, chaal ginti, 3 duniya (Phal / Mithai / Jungle). Blueprint ke Fruit Blast + Mithai Match + Animal Match ek hi game me (bas skin alag).
- 🫧 **Bubble Shooter** — ungli se nishana (deewar se takra kar bhi), dotted line, 3+ ek rang = phoot, latke hue gir jaate hain, chhat neeche aati hai, boosters 🌈 🔥 🎯 🔄.
- 🔪 **Chaku Nishana** — ghoomta nishana (lakdi / cheese / tarbooz, har 5th level 👑 patthar BOSS), seb = bonus, chaku par chaku = haar, ghoomna ulta / ruk-ruk ke, naye chaku (sona, laal, lakdi) level se khulte hain.
- 🗼 **Stack Tower** — tap = dabba girao, bahar wala hissa kat ke girta hai, PERFECT x5 = dabba wapas bada, 🏁 line tak = level paar.
- 🚗 **Parking Jam** — Parking Jam + Traffic Escape + Block Escape (Lakdi Nikalo) ek game, 3 duniya. Har level computer khud banata hai aur jaanchta hai ki hal hota hai (kam se kam chaal = ⭐ Best), 💡 Hint agli sahi chaal dikhata hai, ↩ Undo, 🔄 Reset — levels kabhi khatam nahi.
- Sab games: Play Store jaise rangeen button (hara PLAY, peela Continue, neela Levels…), Level chuno (30 per page, lock, star), Kaise khelein, Pause (Resume / Restart / Settings / Home), Awaaz / Music / Vibration alag, jeet = 1-3 ⭐ + score + sikke + "Dost ko challenge" link, haar = phir se. Sab **bina net** chalte hain, data sirf phone me (localStorage). Game Task me gine jaate hain.
- Nayi common file `/play/agk.js` (ASB Game Kit) — aage ke saare naye games isi se banenge. Awaaz code se (koi file nahi).
- ASB Games app (/tn/): naye games + 3D games (Seventh Gun, Antariksh Jung) ab ek baar khulne ke baad bina net bhi.
- 🐞 Theek: TRUST NOTHING leaderboard ka din/hafta tab (site_app.py) aur bot ka /adcheck "ads done" ginti — dono jagah `await` chhuta hua tha.

## v70.2 — 🎬 3D Reel studio + PUBG / Free Fire jaise button
- **/video3d** (ya Admin panel → 🎬 3D Reel): Mini App / website ke kisi bhi feature ki 3D video (1080x1920, ~18 sec) — app ki **asli screen ek 3D phone me** ghoomti hai, ungli ka tap, sone ke 3D akshar, chamakta farsh, neon, sikkon ki baarish / gift khulna / bonus wheel / icon, aakhir me JOIN. Music + sound, Hindi voice script + caption saath me Telegram par. Features: Poora app, Redeem, Giveaway, Dost bulao, Wheel, Daily, Games, Creator, Drops, Tasks, ya **✍️ apna prompt** (kuch bhi likho).
- Apna prompt: GitHub secret `GEMINI_API_KEY` (Google AI Studio, free) ho to Gemini poori 3D script likhta hai; na ho to prompt ke shabd se sabse milta feature + tumhari line.
- Banta hai GitHub Actions "3D Reel" par (~8 min), Koyeb par kuch nahi. Recording: open-3d-skills (MIT) ka frame-exact recorder. three.js 3D sab code se.
- **Button:** Camera War, Seventh Gun, Antariksh Jung — PUBG / Free Fire jaise gol, aar-paar dikhne wale button, saaf icon (goli, haath, map, pause, record, camera palto, awaaz, band, shop). Antariksh Jung me naya 🔥 FIRE button.
- **Graphics:** Seventh Gun ke textures ab saaf (pixel wale nahi) + asli roshni (ACES). Antariksh Jung me chamak (bloom), taaron bhara antariksh, nebula.

## v70.1 — 🎮 2 naye 3D games (Asad ke diye repos se, MIT license)
- 🔫 **Seventh Gun** (/g/sg/) — 3D FPS: bhool-bhulaiya me bhoot, 7 bandook, 7 map campaign, random maze, map editor. Phone par: baayein stick = chalo, daayein ghasito = dekho, FIRE / USE / MAP button. Sab awaaz / texture code se banta hai. Multiplayer arena band (uska alag server chahiye).
- 🚀 **Antariksh Jung** (/g/space/) — 3D space shooter: dushman, 3 boss, parts SHOP (upgrade). Humne phone joystick, 🛒 SHOP button aur Hinglish tip joda.
- Dono games hub me Camera War ke baad (slider + grid), "3D" tag, apna banner (game ki apni screen se). Iframe me khulte hain, "← ASB Games" se wapas. Game Task me nahi gine jaate (inki jeet hum tak nahi aati).
- Code MIT license ke saath (har folder me LICENSE.txt, static/g/CREDITS.txt). three.js r171 /g/three/ par.
- Server: naya route /g/... (sirf html/js/css/json/txt/svg/png/webp/mp3/ogg, folder ke bahar kuch nahi).

## v70 — 📸 Camera War 2.0 + camera permission theek
- **Naya look:** 12 hathiyar ab HD cartoon tasveer me (code se bane — Pistol pe "ASB", AK lakdi wali, Sniper scope, Laser, Baraf gun, Rocket launcher, chappal, tamatar, gubbara, tawa, bomb) — dastane wala haath, nali hamesha nishane ki taraf, jhatka (recoil), reload me neeche jhukna, khaali kartoos udte hain (tan-tan). Menu aur HUD me bhi yahi tasveerein.
- **Dost ke sharir par chot ke nishaan** (AI aankh ke points se chipakte hain, dost hile to saath hilein): goli ke chhed, patti 🩹, kaali aankh (headshot), tamatar ka daag tapakta hua, paani ka chhapaak, tawe se sar par gumad, chappal ka nishaan, bomb se kaala chehra + dhuaan, baraf. Jaan kam ho to paseena 💦.
- **K.O.:** slow-motion, safed chamak, "K.O." thappa, sar ke upar ghoomte taare, aatma (bhoot) udti hai + funny line ("Aatma nikal gayi!"), upar kill feed. Nishane par aaye to laal "lock" kone. COMBO x3/x5…, "AAG LAGA DI!".
- **Asad ki effect tasveerein** (dhamaka, dhuaan, barf, taare, sikke) bomb / rocket / baraf / robot ke marne par.
- **Asli bandook ki awaaz:** Pistol, AK, Shotgun, Sniper, reload, khaali trigger — Free Firearm Sound Library (CC0, public domain) se. Baaki ki code wali awaazen jaisi thi.
- **Naya 4th mode 🥫 Dibba Uchaal** (idea: Tomoya-Matsubara ka AR cans game — unka code / tasveer nahi li): jahan tap wahan goli, "ASB" dibbe hawa me rakho, gire to ❤️ kam; level ke saath zyada dibbe + tez girna. Jeet par sikke, Game Task me ginti.
- **Naya HUD:** hathiyar chunne ki patti (tap → saare khule hathiyar), goliyon ke daane, MAARO button par reload ka gol ghera, MAARO ab daayein beech me (bandook dikhti rahe), apni jaan neeche baayein.
- **Camera permission:** pehli baar "📷 Camera chalu karo" (tap se maangte hain — kai phone bina tap ke rok dete hain). Na mile to saaf screen: kyun nahi chala + Telegram / ASB Games app / Chrome / iPhone ke hisaab se steps + 🔄 Dobara, 🌐 Chrome me kholo (Telegram me), 📲 Naya app (purane app par), ya bina camera Dibba / Robot. Phone me rakhe purane page par purana "camera band" header ho to SW ab naya header lagata hai (SW v104) aur game ek baar khud reload karke wahi mode kholta hai.
- **AI aankh:** jsDelivr na chale to unpkg; Google ka model na mile to apni site se (/play/pose_lite.task, MediaPipe Apache-2.0). AI beech me atke to seedha mode.
- **ASB Games app (Android):** version 1.1 (camera wala). Har build ab /ASB-Games-beta.apk par aata hai (pehle sirf bina key wala).
- GV 70.0.0, SW v104.

## v69 — 📸 Camera War (games me sabse upar) + room code theek
- Naya game **Camera War** (`static/play/cam.js`), hub me sabse upar (slider ka pehla slide bhi, chahe user ne doosre games zyada khele hon). 3 mode:
  - 📸 **Camera Masti** — ek phone: camera me dost dikhe to AI (MediaPipe Pose, phone par hi chalta hai, video kahin nahi jaata) uska sar/body pehchanta hai. Sar ke upar jaan ki patti, HEADSHOT = 2x, body 1x, haath-pair 0.7x, jaan khatam = K.O. + taare, 4 sec me wapas. 3 log tak ek saath. AI na chale to "seedha mode" (nishana dost par rakh kar maaro).
  - ⚔️ **Dost se Jung** — 2 phone, 5 akshar ka room code (ya link `?cam=CODE`). Jo maaro wo dost ke phone me jaan ghatati hai, 3 me se 2 round, emoji bhejo. Is mode ki jeet Game Task me nahi ginti.
  - 🤖 **Robot Hamla** — akele: kamre me portal se bhoot, chamgadad, slime, mummy aate hain; har 5th level par boss (mech, gunner, samurai). Phone ghuma kar nishana (sensor na ho to ungli se). Dil, gem, bomb pickup. Level jeeto = sikke + naye hathiyar. Camera band ho to 3D background.
- 12 hathiyar: Pistol, Chappal, Tamatar (laal daag), AK Rifle, Paani Gubbara, Shotgun, Tawa, Sniper, Baraf Gun (dheema karta hai), Laser, Bomb, Rocket — har ek ki apni awaaz (WebAudio), robot level ya sikkon se khulte hain.
- 🔴 Reel record (watermark ke saath), camera palto, awaaz band, pehli baar safety sheet ("sirf khel hai, phone mat phenko").
- Website header: `Permissions-Policy: camera=(self)` (pehle camera band tha). Android app: CAMERA permission + WebView ko sirf asbrewards.online ke liye camera.
- 🔑 **Room code theek** (Ludo / Chess / Carrom / Camera War): room ab MongoDB me (`rooms`, `room_ev`, TTL), pehle sirf server ki RAM me tha — har deploy / restart par aur Koyeb ke 2 instance hone par code "nahi mila" aata tha. DB na ho to RAM wala purana tareeka. Server busy ho to game "busy" bata kar dobara koshish karta hai.
- GV 69.0.0, SW v103.

## v68 — Asad ki tasveerein games aur Mini App me (11Pictures + APP-03)
- 🍉 Fruit Slice: 2 naye mode — 🧘 Zen (90 sec, koi bomb nahi) aur 🕹 Arcade (60 sec, bomb = -10, 🧊 ⚡ 🌶 power phal). Apna alag record. Game Task me jeet/haar nahi ginte (sirf level wale).
- 🚗 Car Jam: Asad ke laal "sawari" log (4 pose) har rang me — line me khade, chalte hue gaadi tak; menu par Asad ka banner, khel me mela background (desi skin par purane).
- 🧭 Maze: 🔑 chaabi (L4+ jodi level — bina chaabi darwaza band), 💰 khazana (+🪙), 🔦 mashaal (andhere maze me zyada dikhe), ⏳ ghadi (race me +8 sec), 👻 bhoot (L8+, pakde to 6 kadam peeche), 👣 pairon ke nishaan, pathar / jhaadi / candy wali deewar, menu par Maze logo. Hint pehle chaabi tak le jaata hai.
- 🥷 Chupke: 😵 behosh pahredaar (CHK-03), 💥 effects — talwar, dhamaka, dhuaan (CHK-08), 📹 CCTV camera + laser ki tasveer (CHK-09), 6 naye ninja dukaan me apni tasveer ke saath (CHK-13): Barf Safed, Peela Toofan, Cyber Ninja, Samurai Rani, Kaali Chhaya, Panda Ninja.
- 🏃 TRUST NOTHING Safar: 2 nayi duniya — 🕳 Gufa (zameen ke neeche: pathar, barf; bhoot, chamgadad, slime, mummy) aur ⛰ Hari Ghati (aasmaan, ghaas ke block, peeche 6 ghar). Home par "🥷 Ninja hero lagao" — Asad ka laal dupatta wala ninja (8 pose).
- 📱 Mini App: upar ke search, + aur menu (⚙) button ke naye 3D icon (APP-03).
- GV 68.0.0, SW v102, TN SW v56, safar.js v68.

## v67 — /join ka naya ek-screen design (Instagram walon ke liye)
- Ek hi screen me sab, scroll nahi: upar ASB Rewards logo, mascot ladki jo funny Hinglish baatein type karti hai, aaj raat ke free code drop ka live countdown (GOAL_DROP_HOUR, default 8 PM IST).
- Bada peela 3D button "Telegram Channel join karo" + 6 tile: Codes Bot, ASB Links, ASB Games, Group, Website, Links Bot. Group / Links Bot ka link na ho to tile apne aap chhupta hai, baaki tile jagah bhar lete hain.
- 🔊 Asad ki funny awaazen (boing, viral sounds, sikke): mascot ko tap karo to awaaz + naya pose + mazedaar line; har button par sikke udte hain aur awaaz, phir link khulta hai. Upar 🔊 / 🔇 button (yaad rehta hai). Browser pehle tap ke baad hi awaaz bajne deta hai.
- Ads (Asad ke kehne par): Admin Panel → Ads ka "website zone" 1.5 sec baad, Vignette 9 sec baad, aur "Ad · Sponsor" patti (Direct Link) — dabana user ki marzi.
- Instagram ke browser me Telegram link par tip: "⋯ → Browser me kholo". 360×600 se 412×800 tak bina scroll jaancha.

## v66 — Instagram bio ka links page (/join)
- Naya page asbrewards.online/join: Telegram channel, Telegram group, ASB Free Codes bot, ASB Links: Short & Earn bot, ASB Links website aur ASB Games, ek jagah. Har card par ek line Hinglish samjhaav + "Shuru kaise karein" 3 steps.
- Mobile-first (Instagram ka andar wala browser), light/dark dono, bina ads, bina script. /bio, /insta, /start bhi /join par le jaate hain. Sitemap me joda.
- Channel / group / bot ke link bot ki settings (TASK_CHANNEL_LINK, GROUP_LINK, BOT_LINK) se aate hain. ASB Links bot ka username ASB Links site ke /api/family se (30 min cache), ya env ASB_LINKS_BOT se. Na mile to wo card chhup jaata hai.

## v63 — adblocker pakdo
- Jahan ads hain wahan adblocker mile to popup: "Bhai, aapne adblocker laga rakha hai. Ise hata dijiye, tabhi aap ise use kar paoge." + "Maine hata diya, dobara check karo" (page dobara jaanchta hai).
- Telegram Mini App (Monetag SDK chali ya nahi + chaara div) aur asbrewards.online/games browser me (website ad script). Main website (bina ads) aur ASB Games Android app me nahi.
- Galti se na ruke: do baar jaanch, net band ho to nahi, apna server jawab de tabhi "script ruki" maana; Mini App me SDK ek baar dobara load karke dekhte hain.
- SW v101.

## v60 — Google search (SEO)
- Naye search pages: /earn-money-online, /free-redeem-code, /about (Hinglish + English, FAQ, schema). Sitemap me jode.
- Home ka title / schema (Organization, ASB Games app, FAQ). Website footer me in pages aur ASB Links ke links.
- Koyeb wala address Google me nahi aayega (robots "Disallow" + noindex), sirf asbrewards.online. Cloudflare Worker ka X-Forwarded-Host / CF-Worker header se asli domain pehchana jaata hai.
- SW v100.

## v59 — Google login sabse upar
- Google login ka token ab site ke andar hi jaancha jaata hai (Google ki public keys cache me). Har login par Google ke "tokeninfo" address ko call nahi, isliye bheed me bhi dheema nahi.
- Website login: "Google se login" sabse upar, phir Telegram; email / password wala button neeche.
- SW v99.

## v58 — ads sirf games par, website saaf, "upload" naam hataya
- Website (browser) ke main pages par ab koi ad / sponsor link nahi. Website ad sirf asbrewards.online/games (games ka page) par, browser me. Telegram Mini App ke ads pehle jaise. ASB Games Android app me ye web ad nahi.
- Naya loading screen website par nahi dikhta, sirf Telegram Mini App aur ASB Games me.
- Website: upar numbers ki patti (13+ games, 8 PM drop, 100 pts = ₹1, OTP kabhi nahi), phone par neeche chipki "Telegram me kholo / Games" patti, saaf FAQ, "13 apne games".
- "Upload site" ka zikr hataya (website login page, FAQ, Creator steps, bot ki kamai guide). Purane post-views wale pts ASB Links card se hataye.
- SW v98.

## v57 — 🎮 naya loading screen, Mini App saaf
- Mini App / website se ASB Links ka link banane wala card aur andar ke ASB Links pages hataye. "ASB Links" button ab seedha ASB Links website kholta hai (link, withdraw, API key wahin). Support ticket "Support se baat karo" me rehta hai.
- Home ki "Posts · +10 pts" video patti hatayi (home khulte hi posts wali call bhi band). "Aaj ka Khazana" ka post task wahi hai.
- "ASB parivaar" footer hataya. Copyright + asli ASB ke link ab sirf copy wali jagah ke page par.
- Naya loading screen: ASB Games me purple + royal blue, beech me chamakta logo, ghoomte game icons, sunehri patti, "Loading Your Gaming World...", "Play More. Enjoy More.", halki intro awaaz (jab phone allow kare). Mini App me wahi style "ASB Rewards". Page ke andar hi hai, net na ho tab bhi. Loading ke baad seedha home ("Andar chalo" wala panel band).
- SW v97.

## v56 — 🎫 Support aur 🔑 API key Mini App me
- Mini App / website: ASB Links → Aur me apni API key (👁 Dikhao, 📋 Copy, Nayi key) aur 🎫 Support ticket (banao, jawab dekho, jawab do, band karo). "Support se baat karo" me bhi ticket button. Madad me ASB Links / API key / ticket ke sawal.
- SW v96.

## v55 — 🛡 copy pakdo, domain band ho to Koyeb, neeche ASB parivaar
- Copy: koi notice / naam (asbhaibsr) badal kar chalaye to uska bot aur site chalte rahte hain, par har user asli ASB Rewards (website / @ASBFreeCodesBot) par bheja jaata hai. Asad ka apna bot (@ASBFreeCodesBot) aur apne address (domain + Koyeb) par ye kabhi nahi — sirf admin ko khabar. Asli address hex me (dhoondho-badlo se nahi badalte).
- Domain: har 10 min /api/whoami se check. 3 baar (30 min) domain na khule aur Koyeb address chale to bot ke button, menu button, Mini App ke andar ke link, ASB Links address sab Koyeb par; domain wapas = wapas. Admin ko khabar. Domain khatam hone se 30 din pehle se roz khabar (RDAP).
- Cloudflare Worker: EDGE_SECRET (Worker secret + Koyeb env) — sirf apna Worker visitor IP bata sakta hai.
- Neeche "ASB parivaar": Mini App aur website par ASB Rewards website / Mini App, ASB Links.
- SW v95.

## v54 — 🔒 asli IP + aur pakki security
- Asli IP: ab X-Forwarded-For ka AAKHRI hop (jo Koyeb khud jodta hai) maana jaata hai; Cloudflare Worker se aaya ho to uske pehle wala (Worker visitor ka IP likhta hai). Private hop hatte hain. Pehle pehla wala liya jaata tha — koi bhi header badal kar har limit (login, signup, ads, claim) se bach sakta tha.
- Games admin code: ghante me 20 galat key (kisi bhi IP se) = 1 ghanta sab band.
- /link wale likhe page ka HTML app me saaf karke dikhta hai (script, iframe, on…=, javascript: link hatte hain).
- SW v94.

## v53 — 🔗 ASB Links ab Mini App aur website ke andar · pakki security
- Mini App + website: purana v50 link system (bahar ki site kholna, "Sabke links" patti aur list) hataya. Naya: home par ASB Links card (balance, link chipkao, Short karo, Copy / Share), aur poora ASB Links page: Banao, Mere links (dhoondho, copy, share), Withdraw (tareeka + rakam, pichli requests), Aur (stats, API key, support, profile, rules, bot). Wahi account jo ASB Links bot / website par hai.
- Login: Mini App /api/links/pass se 2 min ka ek-baar wala pass leti hai (Telegram initData ya app login se), upload site use /api/links/check se puchhti hai. Alag chaabi (view pass se mel nahi). ASB Links token sirf sessionStorage me, 12 ghante.
- Security: HSTS, Permissions-Policy, X-Permitted-Cross-Domain-Policies, HTML par frame-ancestors (sirf Telegram + apni site), base-uri / object-src band; aage ki tareekh wala initData nahi chalta; pass par rate limit, band user ko pass nahi.
- Creator / Publisher / "Create link" buttons, khoj aur kamai guide sab naye ASB Links page par. Post dekho (+pts) waise hi.
- SW v93.

## v50.1 — 🗄 DB bharne se pehle purana data Telegram me · ASB Links naqli click rok
- Bot: har 6 ghante MongoDB ka size dekhta hai. DB_ARCHIVE_AT_MB (400 MB) se upar: sirf itihaas wala data (90 din purana bonus spin log — 4000+ wale nahi, 90 din purane post view record, 120 din purane drop claim, 180 din purani ledger lines) .jsonl.gz file bana kar LOG_CHANNEL_ID me, phir DB se hatta hai. Ledger me har user ki ek "archived" line, jod wahi rehta hai. Balance, user, withdraw, referral, pending KABHI nahi hatte.
- Admin: /dbsize (DB kitna bhara, kaunsi collection kitni badi, kaunsi file gayi) · /dbsize run (abhi bhejo).
- Website: "Creators ke liye" card ab ASB Links (Create link). "Shuru kaise karein" me bhi.
- Upload site (alag repo): naqli click rok, 1 lakh+ links, doosra free MongoDB (MONGODB_URI_2), purane links Telegram archive (kholne par wapas).
- SW v92.

## v50 — 🔗 Create link, earn money (upload site ab link shortener)
- Upload site (alag repo) ab "ASB Links" shortener: koi bhi user lamba link daal kar short link banata hai, har asli visit par kamai ($2 / 1000 visits, env SHORT_PER_1000_USD). API key bhi (GPLinks jaisa format: /api?api=KEY&url=...) — movies bot me SHORTLINK_URL + SHORTLINK_API.
- Link kholne wale ka page: captcha code + 10 sec + "Link kholo"; ads Main App ki website zone (/ads) se; report button; /terms.
- Mini App: Creator page ab "🔗 Create link, earn money" (Create link, API key, Meri kamai, Login, Rules). Purana "Apni Post daalo — Views se kamao" hata. Home par "🔗 Sabke links" patti (doosre users ke links) aur poora list page; purani posts "Purani posts dekho" se. Website ka "Earn Money" hissa bhi shortener wala.
- SW v91.

## v49 — 📱 ek phone = ek free withdraw · ₹40 unlock (QR + UTR → admin) · pakki phone pehchan · security
- Ek phone par jis account ka withdraw PEHLE hua, wahi free. Usi phone ka doosra account withdraw dabaye to: wajah + ₹40 ka QR (Asad ki UPI) + UTR daalne ki jagah. Request seedhe Asad (ADMIN_ID) ko Approve / Reject buttons ke saath. Kuch apne aap nahi khulta; khulne ke baad bhi normal withdraw rules lagu.
  - Rok sirf tab dikhti hai jab user sach me withdraw kar sakta tha (balance + shartein poori). Ek baar lagi to rehti hai (data clear se nahi hatti).
  - Admin: /wdunlock ID (free kholo — jaise ghar ka ek phone). Env: PHONE_WD_LOCK, WD_UNLOCK_FEE_RS (40), WD_UNLOCK_UPI.
  - Withdraw card me: "🔓 rok khuli (UTR / admin)" + "🤔 Shak: same phone model + same internet".
- Phone ki pehchan: localStorage + cookie + IndexedDB + Telegram DeviceStorage me; ek mite to baaki se wapas. dev_links collection me har phone par chale saare account hamesha ke liye.
- Upload site (alag repo) par bhi same rok + ₹40 UTR + admin panel me "📱 ₹40 unlock requests".
- 🔐 Security: "Telegram se login" link par ab pehle "Haan, main hi login kar raha hoon" (koi aur link bhej kar account na le sake). Upload site admin key ab barabar-time compare.
- 🔒 Copyright notice ki doosri jaanch web server me bhi (notice hata to website / Mini App band, /health chalta rahe).
- SW v90.

## v48.3 — 👥 refer ka design wala card (dono ko) + naya README + copyright / license
- Galti mili: bot "chup mode" (BOT_SILENT) me tha, isliye refer wala message sirf admin (Asad) tak jaata tha, doosre user tak nahi. Ab ye message "zaroori" maane jaate hain: referrer aur link kholne wala DONO ko bot me + app ke 🔔 inbox me.
- Referrer ko ab banner wala card: dost ka naam (tap = uski Telegram profile), dost bane kab se, dost ki kamai ab tak, aapki commission ab tak, refer pakka / adhoora. Button: "Poori detail app me" (Dost bulao page) + "Mere dost". Pehle se ASB user ke liye bhi card.
- Mini App → Dost bulao → Mere dost: kisi bhi dost par tap = design wala card (kamai, commission, kab se, refer ka haal).
- README.md poora naya: chhota, badges, user + admin commands copy karne wale khane me (tap karke khulte hain), Koyeb / Render / VPS (Docker + systemd) / local deploy steps.
- LICENSE: All rights reserved — bina likhit permission copy / deploy / bechna mana. Har code file (62) ke upar "Copyright by - @asbhaibsr" + Telegram link. Naam 3 hisson me 3 files me (bot.py, site_app.py, ai_help.py) + index.html: notice hataya / badla to bot start hi nahi hota (saaf message ke saath). Sirf ASB_LICENSE_CODE env sahi ho tab chalega. (sw.js nahi chhua — usme ad ka code hai.)
- GV 48.3.0, SW v89, TN v55.

## v48.2 — 📺 ad jaanch (/adcheck) + refer me "pehle se user" dono ko
- Ads: 21 Dec se pehle aur ab ka saara ad code milaya (Mini App + website + bot + server). v48 wale badlav (v48.1 me hata diye) ke alawa koi ad code nahi badla, kuch hata nahi. Mini App ka Monetag SDK (12395325), website zones, Vignette 12535171 sab pehle jaise.
- Naya: phone chupchap batata hai ki Monetag ki script aayi ya nahi, aur reward ad poora hua / chhoda / error (sirf din ki ginti, kisi user ki jaankari nahi). Admin bot me /adcheck bheje: settings (auto ad / banner / website ON-OFF) + pichhle 4 din ki ginti + server par kitne reward ad ka inaam mila.
- Refer: pehle se ASB user kisi ka invite link khole to ab DONO ko message: referrer ko naam (pehle jaisa) aur link kholne wale ko "aap pehle se ASB par ho, ye naya refer nahi ginta".
- Refer: apka hi dost phir se aapka link khole (ya aapka code daale) to aapko: dost ki ab tak ki kamai, aapko us dost se ab tak commission, refer pakka hai ya adhoora. Dost ko: "aap pehle se X ke hi dost ho". Ek hi baat 6 ghante me ek baar.
- GV 48.2.0, SW v88, TN v54.

## v48.1 — 📢 Ads wapas (Mini App + website)
- v48 me loading ke liye browser ke apne Image / fetch / canvas wale function badal diye gaye the. Monetag jaisa ad SDK aise badle hue function ko gadbad (fraud) samajh kar ad nahi deta. Ab ye sab hata diya: browser ke asli function waise hi hain jaise pehle the.
- Loading screen ab bhi game ki tasveerein aur awaazein aane tak rukti hai, bas ab browser ki "kitni files aayi" wali list dekh kar (kuch badle bina).
- Ad ka code (Mini App 12395325, website zones, Vignette 12535171) chhua tak nahi. Device pehchaan par koi asar nahi.
- Halka mode ab sirf canvas chhota karta hai (blur wala badlav hataya).
- GV 48.1.0, SW v87, TN v53.

## v48 — ⚡ Games hang-free + ek loading me sab load + HD background (round 20)
- ⏳ Game kholte hi loading tab tak rehti hai jab tak us game ki saari tasveerein aur awaazein na aa jaayein (asli %, max 12 sec). Pehle loading game screen aate hi hat jaati thi aur tasveerein khel ke beech aati thi. Rang Milao aur Teer me bhi wahi loading.
- 📱 Games website par ek baar khulte hi saare 14 game files, nayi tasveerein aur 176 game awaazein phone me save (dobara turant, bina net bhi).
- 🐢→⚡ Kamzor phone (RAM 3GB ya kam / 4 core): canvas 1.5x (pehle 3x tak). Game 30 fps se neeche chale to "halka mode" apne aap: 1.25x, chamak (blur) kam — aur us phone par yaad rehta hai. Sab 13 games + Ludo, Chess, Carrom + TRUST NOTHING.
- 🖼 HD: tasveerein ab saaf scale hoti hain (high quality). Asad ki nayi HD tasveerein: Bhool Bhulaiya din/raat background, Car Jam menu aur khel ka background.
- Device pehchaan (ek phone = ek account) par koi asar nahi.
- GV 48.0.0, SW v86, TN v52 (safar.js v38).

## v47 — 🔌 MongoDB free plan par "Database connect nahi ho raha" ka ilaaj
- DB se kuch second jawab na aaye (Atlas M0 ka jhatka / Koyeb network) to har DB kaam 1-2 sec ruk kar apne aap ek baar dobara hota hai (server hi na mila = query gayi hi nahi, isliye points/paisa double nahi hote; paise wale transaction me dobara nahi).
- Timeouts free tier ke hisaab se: server dhundhna 12s, connect 10s, socket 20s, retryReads/retryWrites on, idle connection 5 min tak (har baar naya TLS nahi). Env se badal sakte ho: MONGO_SEL_MS, MONGO_CONNECT_MS, MONGO_SOCKET_MS, MONGO_POOL, MONGO_IDLE_MS, DB_FAST_FAIL_SEC.
- DB "down" ho to har kaam 4 sec me jawab de deta hai (users 12-12 sec atke nahi, bot hang nahi). Monitor har 10-20s DB check karta hai aur wapas aate hi sab normal — bot restart ki zarurat nahi.
- Bot start par DB na mile to crash/restart loop nahi: ~2.5 min tak ruk ruk kar jodta hai.
- /start ab nahi girta: DB band ho to user ko "Mini App kholo" button ke saath jawab, aur DB wapas aate hi us user ka account + refer link chupchap save.
- Button / command par DB dikkat: user ko "Server abhi thoda busy hai — 1 minute baad" (pehle "Abhi ye kaam nahi hua").
- Admin ko har galti par alag "Bot me galti" message nahi aata — ek dikkat = ek "🔴 Database connect nahi ho raha" (aadha ghanta me ek se zyada nahi, Atlas me kya dekhna hai uske saath) aur wapas aane par ek "🟢 OK" (kitne minute rahi, kitni request atki).
- Mini App: DB ruk jaye to purana data (1 ghante tak) dikhata hai; naya user / kuch na mile to "busy" (app khud dobara try karti hai) — 500 error nahi.
- Share-link wala page (1.3 MB) ab har view par main thread me gzip nahi hota (free CPU par bot ~0.5 sec rukta tha, kai view ek saath = DB ki jaanch time out). Ab alag thread + chhota cache.

## v46 — 🎉 Games khelne me aur maza (round 18)
- Sab games: level shuru hote hi bada chamakta "LEVEL 7" banner (game ka icon + "Chalo shuru!"), har 10ve level par "⭐ Naya padaav!" aur sitaron ki baarish. Banner tap nahi rokta, 1.5 sec me gayab.
- Jeet ki screen: "🔥 3 jeet lagataar" (har 5 par bada STREAK!), "🏅 Naya record! Level 23" jab apna sabse uncha level paar ho. Har game ka alag, phone me save.
- Haar ki screen: himmat wali line ("Bas thoda sa reh gaya! 💪"), aur ek hi level par 3 baar haarne ke baad us game ki 💡 tip.
- Game ki screen halki si fade ke saath khulti hai.
- 🏃 Bhool Bhulaiya: chaabi, darwaza aur khazane par chamak + sitare; bhoot ne pakda to screen hilti hai; bhoot paas aaye to kinare laal dhadakte hain (aur phone halka kaanpta hai).
- 🚗 Car Jam: parking me sirf 1 jagah bache to pehle hi chetavni.
- 🥷 Chupke Chupke: daudte waqt pairon se dhool.
- 🏃 TRUST NOTHING: tez daud par pairon se dhool.
- Koi points / sikke / ads ka hisaab nahi badla. GV 46.0.0, SW v85, TN v51.

## v45 — 🎬 "Apni script se reel" ab app ki images se kahani DIKHATI hai (sirf caption nahi)
- Bot me /reelmake → "✍️ Apni script se reel (images + animation)". Script ki har line = ek scene, poori reel 20-30 sec (awaaz ke hisaab se har scene ka time).
- Har line ke shabd (Hindi ya Hinglish) se samajhta hai kya ho raha hai aur wahi app ki asli images se HOTA dikhata hai: points ginte + coins wallet me udte, ₹ UPI notification, dost (avatars) judte +pts, gift khulta + code type hota, 3-2-1 drop + CLAIM tap, wheel ghoomta, 7 din streak jalti, tasks tick, views counter, video upload → APPROVED, bot chat (/start, menu button, video bhejna), browser me asbrewards.online, login, notification, contest podium, badge seedhi, games (naam liya to wahi game ka banner), aur kuch na mile to app ki cheezon ka collage.
- Mascot (purple hoodie wala ladka) har scene me react karta hai. "Home par / button / kholo" wali line ya dobara wali baat par Mini App ki ASLI screen phone me — zoom, peela ring, ungli tap.
- Screen par chhota caption; kahani tasveer batati hai. Hook + End scene apne aap.
- Video ke saath Telegram par: ElevenLabs voice prompt + settings, Hindi (Devanagari) awaaz ka poora text, har scene ka time, video me kya dikhaya, Instagram caption.
- Reel screenshots fix: Mini App ki nayi "Andar chalo" screen aur Daily Check-in popup ab screenshot ko nahi dhakte (feature reels bhi theek).
- Naye files: tools/reel/make_story.py, tools/reel/story_tpl.html. Feature buttons (Redeem, Entry…) wali reels pehle jaisi.

## v44.1 — 📱 sirf same phone ka refer rukta hai · halka, friendly notice
- Asad ka rule: doosre phone wale dost ka refer hamesha normal ginta hai (points + commission), chahe account kisi phone ka doosra account ho. Rukta sirf tab hai jab dost aur bulane wala EK hi phone par hon.
- v44 ka "dost ke phone par purana account" wala cancel hataya; us ~30 min me cancel hue aise refer wapas pending (apne aap pakke honge). Commission sirf same-phone wale dost se band (baaki cancel wale pehle jaise — mig_void441).
- Home ki laal patti hatayi. Sabko ek baar friendly sheet (✅ apne phone wala dost = inaam · ❌ isi phone ka doosra account = nahi). Doosre account ko bhi wahi sheet + "Is phone par pehla account: <naam>"; Dost bulao page par sirf ek chhoti halki line. Bot message bhi friendly.
- Invite code daalte hi: code isi phone ke account ka hai to turant "📱 isi phone ka code hai, inaam nahi" (lagta hi nahi).
- Admin: /dupok ID — galat pakda gaya (jaise ghar ka ek phone) to "doosra account" ka nishaan hatao.
- /start, invite rules aur Rules page ki line naram. SW v84.

## v44 — 📱 ek phone = ek account · refer par "pehle se user" naam ke saath · har dost se kitni commission
- 📱 Mini App (Telegram ke andar bhi) ab phone ki pehchan (install ID) bhejta hai. Ek phone par jitne account chale, unme sabse **purana** asli; baaki "doosra account" (dup_of). Kisi ko ban nahi.
  - Doosre account ko: bot message + Mini App me laal patti "Ye is phone ka doosra account hai — pehla: <naam>". Admin ko alert.
  - Uska refer cancel (agar abhi pakka nahi hua), referrer ko naam ke saath message. Doosre account ki kamai se commission nahi.
  - Withdraw ke admin message me "📱 Ye DOOSRA account hai — pehla: …".
- 👤 Pehle se ASB user ne kisi ka refer link / code dabaya: referrer ko ek baar message "<naam> pehle se ASB user hai (date se) — refer nahi gina", aur "Mere dost" list me bhi dikhta hai.
- 💰 Dost bulao page: "Commission (kul)" + har dost ke naam ke neeche "ab tak commission". Purani commission ek baar ledger se gin kar bhari (mig_comm44). Bot ki "mere dost" list me bhi.
- ⚠️ Sabko ek baar chetavni sheet "Ek phone = ek account" + invite rules, /start message aur Rules page me line.
- Pehle se cancel hue refers (channel chhoda / same phone / clawback) ke dost se ab commission nahi (ref_void).
- SW v83.

## v43.3 — 📺 games home ka chhupa click ad hataya
- Galti theek: v43.2 me Vignette (zone 12535171) galti se hata tha — wapas pehle jaisa (game khatam par, TRUST NOTHING me level khatam par).
- Hataya: games ki list (home) par 20 sec baad lagne wala Monetag tag, zone 12535170 (al5sm.com/tag.min.js, Onclick). Ye poore page par chhupa rehta tha, dikhta nahi tha, aur kahin bhi tap karo to wahi dabta tha. Baaki sab ads pehle jaise.

## v43.1 — 🚗 Car Jam me asli gaadiyan · 🍉 Fruit Slice "Critical"
- 🚗 Car Jam: Asad ki gaadiyon ki tasveer (upar se — hatchback, sedan, SUV, van) har rang me rangi hui, parchhai ke saath; chhat par sawari ki seat (bhari = aadmi). Desi skin wale ko wahi desi gaadi.
- 🍉 Fruit Slice: Fruit Ninja jaisa "⚡ CRITICAL!" vaar — kabhi-kabhi ek phal par +10, screen chamakti hai, zyada ras.
- GV 43.1.0, SW v82.

## v43 — 📺 ads (Asad ke zone) · 💸 nayi withdraw shartein · 🏆 contest theek · 🔊 Asad ki awaazen · 💬 game me baat · 🎲 Ludo takda
- 📺 Games website par Asad ke naye Monetag zone: Vignette 12535171 (pehli baar game khatam hone par, 45 sec baad) + doosra tag 12535170 (games ki list par 20 sec baad, khel ke beech shuru nahi). TRUST NOTHING me Vignette level khatam par. Admin / env se badal sakte: WEB_VIG_ZONE/SRC, WEB_POP_ZONE/SRC.
- Website game over screen par har doosri baar "📢 Sponsor dekho · Ad" (Direct Link, bina inaam, marzi se).
- 🎡 Bonus wheel / rewarded ad: 15 sec se pehle wapas aaye to kuch nahi (server AD_MIN_WATCH_SEC=15 + phone par bhi) — ya ad khol kar dekha ho tab.
- 💸 Withdraw: pehla ₹10 wahi (1 dost YA 3 task + 3 din + 10 spin). Uske baad ₹50+: 1 naya dost YA 5 task + 5 din Daily Bonus + 2 giveaway entry (pichle withdraw ke baad). ₹50+ withdraw sirf Ravivaar (Sunday, IST) ko. Home par shartein nahi dikhti (sirf Redeem / withdraw par). Env: WD2_TASKS, WD2_DAYS, WD2_ENTRIES, WD_SUNDAY_ONLY.
- 🏆 Weekly contest: pehle sirf 200+ online games ka time ginta tha — ab apne saare games (Ludo, Carrom, Teer…) + TRUST NOTHING ka bhi (login ho to). Isliye contest khaali tha.
- ⏳ Mini App se game kholne par ab 2 baar loading nahi (login ke baad page reload hata diya). Game link (?g=, ?ludo=) par "Andar chalo" wali screen nahi. Loading ki bhaari ghoomti kirne "Andar chalo" par ruk jaati hain (phone garam / hang kam).
- 🔊 Asad ki awaazen: Teer Nikalo me teer udne par swoosh (throw), Fruit Slice me asli kaatne ki ASMR, Car Jam me gaadi chalne / tap ki asli awaaz, har tap / back par bekar funny click ki jagah saaf halki awaaz, Ludo me goti ki tik tez.
- 🏹 Teer: board ka rang (sangmarmar wagaira) ab poori screen par — beech ka safed dabba hataya.
- 🏃 TRUST NOTHING: Laat / Power button ab shuru se hamesha apni jagah (band ho to halke) — beech khel me buttons nahi khiskte. Har button chhota / bada: Menu ya ⏸ → "🎮 Buttons set karo".
- 💬 Online Ludo / Chess / Carrom me 💬 button: pehle baat ki request, dost "Haan" kare tabhi message (jaldi wale message + apna likho, link / number apne aap chhupte hain).
- 🎲 Ludo: 3D jaise khaane, lakdi + sone ka frame, goti har khaane par uchhal ke chalti hai, dice ki ludhakti parchhai, girne par dhool, maarne par rang ka dhamaka.
- 💰 Kamao page: 2-2 ke rectangle cards (aadha scroll), bada banner aur Home wala khazana (duplicate) hataya, "🎮 Game Tasks" card joda.
- 🎬 Posts: 🔒 ki jagah "+10 pts" badge + ▶ button, bade card — log samajhte the post band hai.
- GV 43.0.0, SW v81, TN v50.

## v42 — 🎮 Tasks me alag "Games" tab · Ludo me har khiladi ka apna dice · jeet ki screen phone me fit · games Chrome me
- 🧭 Explore (view wala) task hata diya (server par bhi band — /explore on se hi wapas).
- 🎮 Tasks me "Sab / Social / App" ke saath naya tab "🎮 Games" — har game ka apna alag task (13 game = 13 task), har ek me: Task #, kya karna hai, progress, points, "Kaise?" steps, "▶ Game kholo" (seedha wahi game, Chrome me).
  - Neeche ek "📢 Sponsor ka page" (Advertisement likha) — man ho to dekho, koi points nahi, koi zabardasti nahi.
- 🎯 Task ki mushkil: aasaan games (Rang Bharo, Dukaan, Rang Milao, Teer, Jam, Ek Line, Shapes) = 50 level · Dabba / Phal = 30 · Bhool / Maze / Chupke = 20 · TRUST NOTHING = 15 · dost wale: Ludo 5, Carrom 5, Chess 3 jeet (har task ke baad +1). Lagataar / aaj hi / jaldi wale task isi hisaab se. Points 60 se 250. Roz max 6 task / 400 pts.
- 🎲 Ludo: neeche ka ek button hataya — har khiladi ka apna 🎲 button uske ghar ke kone par (upar / neeche), apni baari par chamakta hai, dice wahi se board par udta hai. Doosre ka dabaya to batata hai "ye Hara ka dice hai — abhi Laal ki baari".
- 🎯 Carrom (ek phone): Kale ki patti upar, Safed ki neeche — apni baari par hi chalti hai.
- 📱 Har game ki jeet / haar wali screen ab hamesha phone ki screen me (beech me, chhoti tasveer, zarurat ho to scroll). Game ke touch se scroll nahi rukta.
- 🌐 Telegram se games ab Chrome me khulte hain (try_browser). ?g=ludo jaisa link = seedha wahi game.
- 😴 "Server se jud nahi pa raha" patti ab tabhi jab /health bhi fail ho — pehle 1-2 baar khud dobara try (deploy ke waqt jhoothi patti nahi).
- 💸 Website par ad dekhne ka inaam (+20 sikke, ❤️ wapas) band — Monetag me "incentivized clicks" mana hai (account band ho sakta hai). Telegram Mini App me Monetag ka apna rewarded format chalta rahega.
- GV 42.0.0, SW v80.

## v41.3 — 🎯 Carrom (Computer · ek phone · online code)
- Asad ki gotiyan (safed, kali, laal Rani, striker) + uski carrom file ki asli awaaz: strike, gotiyon ki takkar (jitni zor ki takkar utni tez awaaz), pocket ki dhap.
- Neeche patti se (ya striker ko line par) sarkao → board par peeche kheencho (gulel jaisa) — safed dotted line nishana + taakat ki patti → chhodo.
- Niyam: apni goti pocket = ek aur chaal · striker pocket = foul (ek goti wapas beech me) · Rani daal kar usi baari apni goti = cover (+3) warna Rani wapas · 9 gotiyan pehle = jeet.
- 🤖 Computer khud nishana dhundta hai (goti → pocket, beech me rukawat dekhta hai). 📱 ek phone par 2 · 🌐 online code (https://asbrewards.online/tn/games?carrom=CODE).
- Online me har phone par bilkul ek jaisi physics (sirf jod-ghata-guna-bhaag) — sirf shot ka nishana server se jata hai.
- Galti par batata hai: "striker goti par hai — sarkao", "thoda aur kheencho", "computer ki baari — ruko".

## v41.2 — ♟ Chess (Computer 3 level · ek phone · online code)
- Asad ke HD mohre, lakdi ka board, chaal ki awaaz, maarne par dhamaka + halka jhatka.
- Poore niyam: castling, en passant, pyada → Rani, shah (raja laal chamakta hai), shah-maat, stalemate / barabari.
- 🤖 Computer: Aasan / Theek / Mushkil (sochta hai, mohre bachata hai). ↩ Wapas (undo) sirf computer wale me. Beech me chhoda to "jaari rakho".
- 📱 Ek phone par dost · 🌐 Online code se (Ludo wala hi room, link https://asbrewards.online/tn/games?chess=CODE). 🏳 Haar maano.
- Galti par batata hai: "ye Kala mohra hai — aap Safed ho", "yahan nahi ja sakta — hare dot dekho", "isse aapka raja khatre me aayega", "pehle raja ko shah se bachao".
- 🎯 Game Tasks me Chess apne aap (computer / online jeet).

## v41.1 — 🌄 loading par scenic background + "Andar chalo"
- Loading screen par Asad ki 6 nayi scenic tasveerein (chaand wala ghar, jungle, gufa, sheher, treehouse) — har baar alag. Games kholne wala loader aur TRUST NOTHING ka loader bhi.
- Load poora hote hi "kahan kya hai" (Home, Drops, Kamao, Top, Profile / games me: games, task, Ludo online, save) + bada "▶ Andar chalo" button. Tabhi andar.
- "Agli baar seedha andar" tick karo to aage se seedha app.

## v41 — 🎲 Ludo (Computer · ek phone · online code se)
- Naya game Ludo — Asad ki gotiyan + uski Ludo file ki asli awaaz (dice, har khaane ki tik), maar par fighting wali awaaz.
- 🎲 Dice dabao → board par ludhak kar girta hai, ghoomta hai, har baar NAYI jagah (pichli jagah ke paas nahi).
- 🤖 Computer ke saath (2-4, computer samajhdaar: maarta hai, ⭐ par rukta hai, khatre se bachta hai) — beech me chhoda to "jaari rakho".
- 📱 Ek phone par 2-4 dost (baari-baari).
- 🌐 Online dost ke saath: "Room banao" → 5 akshar ka code / link (https://asbrewards.online/tn/games?ludo=CODE) → dost "Code se judo" → host "Shuru karo". Har chaal dono phone par.
  - Server par sirf RAM me room (DB nahi), 40 min chup = band, chaal ka chhota sa sandesh. /api/room/new|join|send|poll — aage Chess / Carrom bhi isi se.
- Galti par batata hai: "6 chahiye bahar aane ke liye", "ye Hara goti hai — apni chuno", "pehle dice ghumao", "ghar ke liye exact 3 chahiye", "abhi Ravi ki baari".
- 6 = ek aur baari, maar = ek aur baari, ghar = ek aur baari, 3 baar 6 = baari gayi. ⭐ khaane safe.
- 🎯 Game Tasks me Ludo apne aap (computer / online jeet ginti hai, ek phone wala nahi). GV 41.0.0, SW v76.

## v40 — 🎯 Game Tasks (har game ka apne aap) + 🧹 Home saaf + ⏳ takda loading
- 🧭 Explore task ab baaki tasks ki list ke andar ek normal task jaisa ("Task dekho ▾" → steps → "Task shuru karo"). Pehle button kaam nahi karta tha — server ko explore_sessions collection nahi mili thi (500). Theek.
- 🧹 Home saaf: "Aaj ke 4 kaam" (Earn → Daily me hai), "Kamai kaise" (Earn + Profile me hai), Advertiser (Earn me hai) home se hataye. Squad chest → "Dost bulao" page, "Log kya keh rahe" → Profile. "Recent payments" me "NaN d ago" theek.
- 🎯 Game Tasks — har game (abhi 9 + TRUST NOTHING, aage jo naya game OGAMES me aayega uska bhi apne aap):
  - 4 tarah ke task baari-baari: 🏆 N jeet · 🔥 lagataar N jeet (ek haar = 0) · 📅 aaj hi N jeet · ⚡ N jeet W min me. Har 4 ke baad aur mushkil (10→20→30 jeet…). Points 25 se 150.
  - Har task me "Kaise?" — kya karna hai, step by step + us game ki tip.
  - Jeet / haar game ki result screen se apne aap gini jati hai; result screen par "🎯 Game task 4/10" line. TRUST NOTHING ki jeet (level paar) / haar (marna) bhi.
  - Progress PHONE me (localStorage asb_gt40) — server par sirf start ka time + claim. Task poora → points + Tasks me +1 (withdraw ke 3 task me ginta) → us game ka agla task.
  - Games page par "🎯 Game Tasks" card + har game tile par 🎯 4/10. Mini App → Tasks me "🎮 Game Tasks" item (games kholta hai).
  - Server jaanch: step ek-ek karke hi, task ka kam se kam samay (N × 25 sec), roz max 6 task / 300 pts, do claim me 2 min ka gap, ek task ek hi baar (env GT_DAY_MAX, GT_DAY_PTS, GT_GAP).
- 📤 Dost ko games ka link (https://asbrewards.online/tn/games?gr=ID): dost Telegram se jude (verified) aur apna PEHLA game task poora kare → bhejne wale ko +50 pts. Ek dost = ek baar, roz max 10, apne aap ko nahi (env GT_SHARE_PTS, GT_SHARE_DAY).
- ⏳ Loading screen aur takda: moti chamakti patti, chalti dhariyan, aage chamakta sitara, 0→97% ginti, glow. Mini App, website, games, TRUST NOTHING sab me.
- 💰 Withdraw wali line (Wallet + Redeem): moti, chalti dhariyan, chamak, aage sitara; 100% par satrangi.
- SW cache asb-shell-v75, TN cache tn-v48.

## v39 — 🧭 Explore Utility Tool task
- Mini App → Tasks me sabse upar card "🧭 Explore Utility Tool & Earn Points" (aaj kitne hue, agla kab, progress).
- "Start Task" → server 10 min ka ek-baar token banata hai (user ke Telegram ID se juda, HMAC sign) → https://asbrewards.online/explore-tool?token=… khulta hai.
- Tool page (static/explore.html): 3 asli tool — 🎯 Sensitivity / DPI calculator (eDPI, cm/360, game se game convert), 🧾 Text & JSON formatter, ✅ Giveaway checklist + chhota guide. Har baar alag tool.
- ⏳ 35 sec timer sirf jab page screen par dikhe (tab badla = ruk jata hai) + kam se kam 1 asli kaam (type / chuna / tick / scroll). Phir points apne aap — "Return to Telegram" button.
- Server dobara jaanchta hai: token sahi + usi user ka + pehle use nahi hua + 10 min ke andar + 35 sec beete + roz 5 se kam + pichle se 10 min ka gap. Phir points + 1 task gina (withdraw / goal ke liye).
- Ads: sirf 2 jagah ("Advertisement" likha, buttons se door). Khali rehti hain jab tak admin code na daale. Is page par popunder / click wale ads nahi.
- Admin: /explore — aaj ki ginti + badlo: on/off, pts (default 5), max (5), cool (10 min), sec (35), slot1/slot2 ad code.
- DB: explore_sessions (4 din baad apne aap delete).

## v38.2 — 🌐 games hamesha asbrewards.online par + 💻 laptop par keyboard
- Mini App ka 🎮 button ab hamesha https://asbrewards.online/tn/games kholta hai (pehle Koyeb wala pata khulta tha). Env WEB_BASE se badal sakte ho.
- Koi browser me Koyeb wala pata khole (/, /tn/games, /tn/) to apne aap asbrewards.online par chala jata hai — pehle check karta hai ki site chal rahi hai (logo load ho). Telegram Mini App aur ASB Games app ko kuch nahi hota.
- 💻 Laptop / desktop:
  - App aur games beech me phone jaisa (app 560px, games 720px), side me andhera background.
  - ⌨️ Bhool Bhulaiya: Arrow / W A S D = ek khaana, Shift + Arrow = agle mod tak daudo.
  - ⌨️ Bhool Maze: Arrow / W A S D = us taraf daudo.
  - ⌨️ Chupke Chupke: Arrow / W A S D = chalo (dabaye rakho), Space = sabse paas pahredaar par vaar, B = bomb.
  - TRUST NOTHING: ← → / A D chalo, ↑ / Space kood, J vaar, Shift dash (pehle se tha) — ab neeche ishaara bhi dikhta hai.
  - Baaki games mouse se (tap = click, swipe = kheencho); har game kholte hi ek baar ishaara.
- GV 38.2.0, TN cache tn-v47.

## v38.1 — 🎮 Games website par + ⏳ naya loading screen
- 🌐 Games ab website par bhi chalte hain (asbrewards.online/tn/games + TRUST NOTHING /tn/) — pehle "sirf app me" wala page aata tha.
  - Wahan Monetag website zone ke ads (Admin Panel → Ads → website). "Ad dekho" (Direct Link, naya tab, 15 sec) se: sikke kam hon to +50, ❤️ wapas, har 2 jeet par +20 sikke.
  - ✈️ "Telegram se connect karo" card + pehli baar login poochta hai — tasks, badge, contest ke points account me.
  - Telegram Mini App ka 🎮 Games button ab website ke games kholta hai — wahi account apne aap jud jata hai (/api/auth/handoff, 10 min ka ek-baar token ?lt=).
- ⏳ Ek hi takda loading screen: Mini App, website, games page, TRUST NOTHING — ghoomti kirne, chamakta logo, chalti patti, chhote tips. Game kholte waqt bhi wahi (asbLoader).
- 📋 PENDING.md — saare baaki kaam ek jagah.

## v38 — 🛠 Bot ki galtiyan + tasveer + withdraw ki nayi shart
- 🖼 Tasveer na dikhne ki galti: /brand/n37/ (naye icon) aur /brand/av/ (anime avatar) server par khulte hi nahi the (404) — ab route bana diya.
- 💬 Admin reply me ab sticker, photo, video, GIF, voice sab jaata hai (pehle sirf text). Problem report par "💬 Reply" button, aur user ka sticker/video bhi admin tak aata hai.
- 💰 Drop ke paise:
  - Bot panel: "✏️ Apna amount likho" (jaise 7 150). /autodrop 7x150 bhi chalta hai.
  - Amount badalte hi aaj ka laga hua (abhi live nahi) auto drop bhi naye amount par — channel teaser bhi badal jata hai.
  - App ka Admin Panel → Drops: "💰 Roz ka Auto Drop" card (on/off, winners, points, time, abhi ek drop). Naya drop ab winners × points se (codes ki zaroorat nahi; purana codes wala tarika bhi hai).
- 🐞 /errors — bot ki aakhri 30 galtiyan (kis command/button me, kya galti). /errors clear se saaf.
- 💸 Withdraw (₹10 ho ya ₹50): pichle withdraw ke baad 1 naya pakka dost YA 3 task + 3 din Daily Bonus + 10 spin. Bot + app dono me progress dikhta hai. Env: WD_ALT_ON / WD_ALT_TASKS / WD_ALT_DAYS / WD_ALT_SPINS.

## v37.2 — 🧪 Rang Bharo ki nayi background
- Asad ki nayi "jaadu ki lab" tasveer (WAT-01) ab Rang Bharo ki default background. Purani backgrounds dukaan me abhi bhi hain (purani wali ab 150 coin me, sab mix).

## v37.1 — 📱 Mini App me nayi tasveer + 🎭 16 FREE anime avatar
- Home ke 8 tile (Bonus, Tasks, Dost bulao, Video banao, Creator, Games, Puzzle, Giveaway) ke naye 3D icon.
- Neeche ke 5 tab (Home, Drops, Kamao, Top, Profile) ke naye icon.
- Drops page ki nayi badi tasveer (khazana + bijli), Creator page par "Post dekho = points" wali nayi tasveer.
- Profile → avatar: pehle 16 anime avatar (bilkul FREE, ek tap me lagta hai, leaderboard / winners me sabko dikhta hai), neeche "Apni photo lagao · 500 pts" (purana tarika).
- Server: /api/avatar op "preset" (n 1–16) — points nahi katte. Files: static/brand/av/av_01..16.jpg, static/brand/n37/.
- Purani tasveerein delete nahi ki.

## v37 — 🥷 Chupke Chupke ka naya roop (Asad ki nayi tasveer)
- Sab kuch upar se dikhta hai: ninja chalne ki disha me ghoomta hai; daudna, talwar ka vaar, dash, chhupna — sabki alag tasveer.
- Naye pahredaar: torch wala, sipahi, dhaal wala, kutta (dekh le to alag pose). Pehelwan, nishanebaaz, dhaavak alag rang me. Bhaari goli wala = suit wala bodyguard.
- 3 naye boss: L10 samurai, L20 robot, L30 minigun bodyguard (phir chakkar).
- 6 nayi duniya (har 3 level par badalti): 📦 Godown, ⛓️ Jail, 🏛️ Purana Mahal, 🏢 Office Tower, 🚢 Jahaaz, 🌃 Neon Shehar — har ek ki apni zameen, deewar aur saaman.
- 🌿 Naya: jhaadi / gamla / dabbe / locker / sofa ke paas ruk jao = chhup gaye (pahredaar door se nahi dekhte; bilkul paas aaye ya alarm ho to dekh lega). Har kamre me chhupne ki jagah zyada.
- Vaar par chamakti talwar ki lakeer + thoda lamba slow-motion. Khoon hata diya — pahredaar behosh hokar ⭐ ghoomte hain (Play Store safe).
- Naya banner (cc_ban3). Purani tasveerein delete nahi ki — nayi tasveer load na ho to purani dikhti hai.
- GV 37.0.0

## v36 — 🔊 Games ki nayi awaazen (app ki awaazen wahi purani)
- Sirf games ke andar awaaz badli. App ke button / back / notification / game kholne-band karne ki awaazen bilkul pehle jaisi.
- Asad ki "1000+ Funny Sound Effects" file me 472 alag awaazen nikli. Jinme koi bolta / gaata hai (gaali ho sakti thi) wo sab hata di — sirf 112 bina-bol wali awaazen (tik, thud, whoosh, boom, upar-neeche wali, jingle) games me lagi.
- 51 nayi awaazen khud banayi: 🍉 phal neeche se upar aana, phal katna (5 tarah), chaku ka swipe, 2 baar wala phal (chop), combo (3/4/5), baraf (freeze), 🚗 horn, gaadi chalna, 🧪 paani dalna, bulbule, glass, coin, boing, pop, kadam, jeet ki dhun.
- Har baar alag awaaz bajti hai (ek hi awaaz baar baar nahi). Har game ka apna set: Phal Kaato, Jam Chhudao (horn / gaadi), Rang Bharo (paani / bulbule), Chupke Chupke (chaku vaar, pahredaar gira — bina dhamake), baaki games me common set.
- Phal Kaato: phal upar aaye = woosh, kate = slice, combo = combo dhun, bomb = dhamaka, baraf = freeze, phal gira = "oops".
- Purana meme pack (fx3) games me band — haar par ab nayi mazedaar (bina bol) awaaz.
- TRUST NOTHING (Safar + purane level): "computer wali" beep hata di — har kaam (jump, talwar, vaar, coin, spring, horn, dhamaka) par asli awaaz. Awaaz file load hone tak hi purani beep (chup nahi rehta).
- Nayi awaazen /gsnd/ se aati hain aur phone me save ho jaati hain (bina net bhi). GV 36.0.0, TN cache tn-v45.

## v35.1 — 🏆 Winner chunna asaan + bot ka naya description
- Select Winner: shuru me hi "Kitne winner?" — 🎲 1 / 2 / 3 / 5, sab ek saath random (tickets ke hisaab se). Ab baar baar "ek aur winner" nahi.
- 🔄 Dusra random: random winner pasand nahi to turant naya — cancel nahi karna padta (pichhla wala dobara nahi aata).
- Confirm card par 🔄 #1 / #2 / #3 badlo — sirf us ek winner ko turant badlo.
- Kai winner ek saath ho to inaam ek tap me sabko (💰 500 / 1,000 / 2,000 / 5,000 pts).
- Bot ka description aur about naya: roz raat 8 baje Points Drop, Daily Bonus, Games, UPI / Google Play redeem, 100% FREE.

## v35 — 💰 Koi redeem code nahi: drop + giveaway ka inaam seedha POINTS me
- 💰 Roz ka Auto Points Drop: har din raat 8 baje bot khud drop lagata hai (teaser 6 baje). Default 5 winners × 200 pts (₹2 har ek) — jo pehle CLAIM kare (aaj ke 3 kaam karke) usko points seedha wallet me. Admin Panel → ⚡ Free Code Drop → 💰 Roz ka Auto Drop (chalu/band, 5×200 · 10×100 · 3×500 · 1×1000, abhi ek drop). Command: `/autodrop`, `/autodrop 10 100`, `/autodrop off`, `/autodrop hour 20`, `/autodrop now`.
- Hath se drop: New Drop me codes ki jagah `5x200` likho = points drop. Asli code bhejne ka option bhi hai.
- 🏆 Giveaway winner: Step 2 me ek tap — 💰 500 / 1,000 / 2,000 / 5,000 pts. Code ki zaroorat nahi.
- Mini App: points drop par "5 winners × 200 pts — seedha wallet me", jeetne par "+200 pts" popup (code copy nahi), Mere Codes me points wale nahi dikhte. Channel teaser / live / final post aur promo posts me points ki baat.
- Sabka goal (drop rokna) ab default BAND — drop roz khulta hai, sirf 3 kaam ki shart. Chahiye to Admin Panel se chalu.
- 🎮 ASB Games (Play Store app): secret Words hata diye (inaam se juda feature — Play policy safe). Mini App me Words pehle jaise. GV 35.0.0.

## v34.3 — ✅ Drop pehle jaisa (asli code, jo pehle claim kare) + sirf 3 kaam ki shart
- Drop me ab bhi asli Google Play redeem code, aur jo sabse pehle claim kare usi ko. Bas claim se pehle us din ke 3 kaam (`/goal need 3`, 0 = shart band).
- Kaam ginte hain: 🎁 Daily Bonus · 📺 Ad dekho · 👀 Post dekho · 🎡 Bonus Wheel · 🎟 Giveaway entry · 🎮 Game task. 👥 1 dost bulao (join + verify) = saare kaam ek saath pure.
- Apne-aap aane wale points (creator views, weekly contest) kaam nahi ginte.
- Mini App: Home par patti "Aaj raat 8 baje FREE code drop — kaam 1/3", dabao to checklist: har kaam ka seedha button. Drops page par "📝 Kaam pure karo". Claim par kaam baaki ho to toast ki jagah wahi checklist.
- Drop se 30 min pehle: app par push + jinhone 🔔 lagaya aur kaam baaki hain unko DM. Channel teaser me bhi 3 kaam wali line.
- 3 kaam ki shart ab sabke goal se alag: `/goal off` karo to drop roz khulega par 3 kaam phir bhi zaroori. Admin Panel me kaam ➖/➕.

## v34.2 — ⏰ Raat 8 baje ke drop ke hisaab se
- 🎯 Goal ka "din" ab raat 8 baje se agle din raat 8 baje tak gina jaata hai (8 baje ke baad kiya kaam kal ke drop me judta hai, bekaar nahi jaata). Mini App: "Aaj raat 8 baje ka ₹10 drop" / 8 ke baad "Kal raat 8 baje".
- 🎁 Sunday Bada Drop default raat 8 baje — Sunday ka normal drop pehle chalta/rukta hai, uske turant baad bada drop (15 min baad). Pehle ki tarah 7 baje nahi.
- Admin: `/goal hour 20` (drop ka time badla to), `/goal sunday 20`.
- v34.1: naye autopost topics ki wajah se bot start nahi ho raha tha (Koyeb deploy fail) — theek; purana version chalta raha tha.

## v34 — 💰 Inaam ka naya system: pehle user kaam kare, tabhi inaam (Asad ka kharcha kam)
- 🏆 Giveaway winner ko code ki jagah POINTS: winner select karte waqt code wale khaane me `₹20` likho = 2,000 pts seedha wallet me (ya `P2000` / `2000 pts`). Asli code likhoge to pehle jaisa code hi jayega.
- 🎟 Giveaway ke baaki entry walon ko tasalli inaam: har ek ko 10 pts (`/goal thanks 10`, 0 = band).
- 🎯 Aaj ka Goal: sab users milkar roz X kaam karein (Daily Bonus, Task, Video, Entry, Games level, Wheel…). Goal pura → aaj ka ₹10 drop apne time par khulta hai. Goal adhoora → drop rukta hai aur 🎁 Sunday Bada Drop me jud jaata hai (codes bekaar nahi jaate, naya code kharidna nahi padta).
- 🎁 Sunday Bada Drop: Sunday shaam (default 7 baje) saare ruke codes ek bade drop me — channel par khud post.
- 🔒 Drop claim tabhi jab user ne us din kam se kam 2 kaam kiye hon (`/goal need 2`). Mini App me "Aaj ka Goal" card: progress, aapke kaam, Sunday pot.
- 💰 Budget: har hafte `/budget 500` (is hafte ki kamai ₹) → inaam ka budget 40%. Budget khatam → is hafte ke drops Sunday ko.
- ⚙️ Admin Panel me "🎯 Aaj ka Goal + Sunday Drop" button (chalu/band, target ±50, Sunday drop abhi). Command: `/goal`, `/goal 250`, `/goal off`, `/goal rs 10`, `/goal sunday 19`, `/goal release`.
- 🖼 Channel posts ki nayi tasveerein (chx_*): khaali aadhe hisse me bada title + line — ab aadhi khaali nahi lagti. Purani tasveerein rakhi hain.
- Channel autopost me 2 naye post: Aaj ka Goal (progress) aur Sunday pot.

## v33.6 — 🔍 Poori jaanch (app mode, sab 12 games + hub)
- Har game kholo → level shuru → dukaan → back: sab 12 games me koi error nahi, koi cheez screen ke bahar nahi, back se seedha games list.
- 📐 Game board ab hamesha bachi jagah me fit hota hai (upar ki patti / tasveerein baad me load hon to bhi) — Bhool Maze neeche khisak kar chhota dikhta tha, Color Match upar chipka tha; ab beech me aur bada.
- 🚫 Android app me Google login ka script load hi nahi hota (login nahi hai; bekaar network call band).

## v33.5 — 📺 Asad ke asli AdMob ad units + ads narmi se
- android/admob.txt me Asad ke ad units: Interstitial, Rewarded, App open (ye public hote hain). App ID aur banner unit abhi baaki.
- Asli ads sirf Play Store wale (asli key se sign) build me; beta APK me hamesha Google ke TEST ads (beta ka package alag hai).
- Ads narmi se: bada ad 2 min me max 1, app khulne ke pehle 2 min koi bada ad nahi; App-open ad sirf 3rd baar khulne ke baad, 4 ghante me 1 baar, aur sirf jab 4 sec me taiyaar ho.
- Banner / app-open unit khaali ho to wo ad band (test ad nahi).
- /app-ads.txt me publisher pub-4087557969310644 default (Koyeb env ki zaroorat nahi).
- CI: logo se bane icons beta APK push ko nahi rokte.

## v33.4 — 🧹 Atki tasveerein, board fit, ad se madad, dukaan, shaktiyan, notification, naya loading
- 🖼 Games list par atki tasveerein (bag, robot, pizza) hatai — Dukaan Jodo me kheenchte waqt ki "parchhaai" kabhi-kabhi screen par reh jaati thi; ab har haal me saaf.
- 🔷 Rang Shapes: board ab neeche ke buttons (Wapas/Dobara/Hint) ke upar nahi chadhta (jagah badle to khud fit).
- 💡 App me hint/wapas/extra/power par level ka taala nahi; khatam ho to sabse upar "🎬 Ad dekho → 1 abhi".
- 🛒 Har game me sikkon wali pill par 🛒 — dabao to usi game ki dukaan (madad, background, skin).
- ♾ Sab games unlimited; 1000 level par "🏆 Game poora!" (ek baar), aage bhi level chalte rahenge.
- 💪 TRUST NOTHING Dukaan → Shakti: Tezi, Uchhal, Kavach (dobara banta), Chumbak, Dash, Zor — har shakti ke level. ⏸ me 🎮 Buttons: chhote/normal/bade + baayein/daayein.
- 🥷 Chupke: naye dushman Dhaavak (L5) + Nishanebaaz (L9), 4 naye ninja (Toofan, Bhoot Ninja, Raja Ninja, Kaal); dushman kab aate hain wali list sahi.
- 🎬 Naya loading screen (ghoomti roshni, chamakta logo, progress patti).
- 🔔 App: roz ki yaad (phone par hi, server nahi) — 2 jeet ke baad ijazat poochta hai; har baar khulne par agli yaad ~20 ghante baad.
- 🖌 App ka logo: android/icon.png badlo → GitHub khud saare size bana deta hai.
- GV 33.4.0, shell v74, tn-v44.

## v33.3 — 📱 Android app ki dikkatein theek + ads + 3 games sudhre (App version 1.0)
- 🏆 Jeet ka popup ab screen ke beech me poora (v33.1b ki CSS galti se kat kar right me chala jaata tha — sab games me).
- 🔙 Phone ka back button: pehle menu / popup / game band, games ki list par app band. Har popup (sheet) me upar ✕.
- 📜 TRUST NOTHING: Dukaan / Levels / sab screen ab upar-niche scroll hote hain; app me TN aadi (landscape) screen me khulta hai (ghumi hui screen nahi). Dukaan me "🎬 Ad → +60 sikke" (din me 25).
- 🚫 App me: redeem-code dibbe wali tasveer + "Aapka reward wallet khul raha hai" hataya (ASB Games icon), login popup / login toast hataye, server (/api) par kuch nahi jaata. "Koi zabardasti ad nahi" line hatai.
- 🆔 Apni ID (ASB-XXXXXX) phone par hi banti hai + "📨 Dost ko bulao" (link /games/app → Koyeb env PLAY_STORE_URL, tab tak website). "💡 Naya game chahiye? Batao" (email).
- 📺 Ads: har jeet par bada ad (app 1.5 min gap rakhta hai, shuru ke 45 sec nahi). Sikke kam → "🎬 Ad dekho → +50 sikke" (din me 30). Madad (hint…) khatam → "📺 Ad dekh kar 1 lo".
- 🌀 Bhool Maze: kahin bhi swipe = ladka usi taraf agle mod / chauraahe tak daudta hai (pehle sirf line ke sire se kheench sakte the).
- 🏃 Bhool Bhulaiya: "jahan chhuo wahan khud chala jaata tha" hataya — ab ungli ghaseeto / swipe. Har level naya roop: qila eent, baraf, registan, kaal-kothri, gaon, crystal gufa (hamesha hara nahi).
- 🥷 Chupke: khatarnak — zyada pahredaar, door tak dekhte, turant pakadte, tez daudte, goli zyada lagti, naye dushman jaldi; maar par tagdi awaaz + screen hilna + slow-motion.
- Android: version 1.0 (android/version.txt), ASBNative.orient() / exit(). GV 33.3.0, shell v73, tn-v43.

## v33.2 — 🏪 Play Store ki taiyaari + chhote sudhaar
- 📱 App (native) me games hub ka "Log in and win rewards" card, Google/Telegram login button aur Weekly Contest bhi chhupa (menu me bhi) — AdMob paise ke badle ad dekhwane ki ijazat nahi deta.
- 🔒 Games privacy policy (/games/privacy) ab sach batati hai: Android app me Google AdMob ads, advertising ID, consent, opt-out. Website/bot par "koi ad nahi / no ads" ki jagah "bilkul free / totally free" (app me ads aate hain, isliye purani line galat ho jaati).
- 🔐 /tools/b64 — keystore ko Base64 banane ka offline page (file kahin upload nahi hoti) → GitHub secret ANDROID_KEYSTORE_B64.
- GitHub app build: key di ho aur AdMob IDs na hon (ya test IDs hon) to build ruk jaata hai — Play Store par galti se test ads nahi jaayenge.
- /app-ads.txt: ADMOB_PUB_ID me poora App ID (ca-app-pub-…~…) bhi chalega.
- TRUST NOTHING home: cover tasveer poori dikhti hai (pehle CSS ki galti se zoom/kati hui thi), landscape me buttons chhote — upar "TRUST NOTHING" aur hero dikhte hain. tn-v42.
- Play Store kit (icon, feature graphic, 9 screenshot, listing text, step-by-step guide) Asad ko bheja.

## v33.1 — 💰 asli Android app (Google AdMob ads) + bachi hui saari tasveerein games me
- 📱 Naya ASB Games Android app (android/ folder): games WebView me + Google AdMob ads (neeche banner sirf menu me, level jeet par kabhi-kabhi bada ad — 2 min gap, aur user ki marzi wala "ad dekho → inaam" ad). Europe wagairah ke liye consent popup (UMP). App me Monetag band, points/contest/login wale hisse chhupe (Play Store ke liye).
- GitHub khud app banata hai (.github/workflows/android.yml) — APK + Play Store wala AAB. Key/AdMob ID na ho to Google ki TEST ads wala beta: asbrewards.online/ASB-Games-beta.apk. /app-ads.txt (Koyeb env ADMOB_PUB_ID).
- TRUST NOTHING: jeet par 🎬 "2x sikke" (ad), har 2 level par bada ad; ⚔️ Dost ka Challenge (code TN-level-maut-time, jeet/haar); Levels screen par naksha tasveer; purane 😈 troll level ke buttons naye.
- Teer Nikalo: 12 teer skin (aag, baraf, sona, satrangi…). Jam Chhudao: "Desi gaadiyan" skin (tempo, school bus, tractor, auto) + naye madad icon. Rang Bharo: 6 botal skin.
- Phal Kaato: 6 desi phal (aam, jamun, litchi, chikoo, amrood, kela) kate tukdon ke saath + 4 nayi background (bazaar, beach, Diwali, dojo).
- Dabba Jodo: level 3 se khaas dabbe — ⭐ sitara, ❄ baraf, 💣 bomb, 🔒 taala, 🌈 satrangi, 🪨 patthar.
- Bhool Bhulaiya: maze me 6 power-up (❄ bhoot jam, 🛡 dhaal, 👟 tez, 🔦 mashaal, 🧴 spray, 🧲 chumbak) + har kuch level par alag darwaza/chaabi, andhere level me mombatti. Bhool Maze: deewar par eent/baraf/ret/lakdi ki banawat.
- Chupke Chupke: level 3 se 6 gadget (🌫 dhuaan, 🥷 nakli ninja, ⚡ EMP, 🍌 kela, 🪝 rassi, 🟣 gayab chadar).
- Sab games: jeet par aatishbaazi/taj/sandook ka jashn, nayi trophy; haar par toota dil / ghadi. Ek Line: har jeet par sticker + album. Mini App search me nayi 18 icon.
- Version 33.1.0 (shell cache v72, tn-v41). Phone par abhi test nahi hua.

## v33.0 — TRUST NOTHING: sirf Level 1, 2, 3… (har level me kai map), bahut hard, beech me koi likhai nahi
- Duniya/naksha hataya. Ab sirf Level 1, Level 2… (unlimited, phone khud banata hai, har level pichhle se hard).
- Har level ke andar kai map: Level 1 me 2, phir 3, 4… (max 6). Map khatam → darwaza → andhera → agla map (dusri duniya ki tasveer). Saari tasveerein ghoom ghoom ke aati hain: 6 duniya ke tiles + background, 12 dushman, 7 boss, NPC, jaal.
- Har 5th level bada boss 💀, 3rd/8th… mini-boss 👹, aur kuch level (2, 6, 10…) ka beech wala map purana 😈 troll level.
- Level Devil jaisa: kaante, khaai aur jaal = seedha maut, 1 sec me wapas map ki shuruaat se (ya checkpoint). Upar 💀 maut ginti + ⏱ time. Star: 0 maut = 3⭐, 3 tak = 2⭐.
- Naye jaal: zameen se achanak kaante, pair rakhte hi girne wali zameen, paas aate hi khulne wali khaai, ulta control wala sign (screen baingani). Nakli sikka, piano, girta patthar, laser, nakli jhanda ab seedha maut.
- Khel ke beech koi likhai nahi (pehle "Jetpack!", "Bal bal bache", NPC ki baatein, combo likha aata tha) — ab sirf effect, chehre, awaaz. Combo upar chhote chip me. Pehli baar ungli ke ishaare (👉 👇) se sikhata hai, koi text nahi.
- Graphics: zameen ki parchhai, har duniya ki halki hawa (patte/jugnu/chingari/baarish), kinaaron par halka andhera, map badalne par fade. Maut par NPC hasta hai 😂.
- Purane v32 ke hathiyar, pets, upgrade saath aate hain (tn33 save). tn-v40. Phone par abhi test nahi hua.

## v32.2 — TRUST NOTHING ek hi khel (koi alag mode / naam nahi)
- Asad: "naya naam mat do, mode mat do — sab ek me". Ab TRUST NOTHING kholte hi seedha ek hi khel: ek "▶ Khelo" button. "SAFAR 2.0" naam aur "Troll levels (purana)" alag button hata diye.
- Purane troll level ab usi naksha me 😈 level ban ke aate hain — har duniya me 10 level + 2 😈 troll level, sab ek hi raaste me (1-2-3-😈-4…8-😈-…-💀). Troll level jeeto → "▶ Aage chalo" → wapas naksha.
- Home par Awaaz on/off aur "🎮 Aur games" bhi. Purana menu sirf tab dikhta hai jab naya khel load na ho paaye (net nahi).
- tn-v39. Phone par abhi test nahi hua.

## v32.1 — 🎨 games me nayi tasveerein: skin, background, bhoot, mascot
- 🎨 Dukaan me naya "Skin" hissa: Dabba Jodo ke block (Jelly, Candy, Lakdi, Heera, Neon), Rang Milao ke bindu (Kaanch, Candy, Heera, Neon), Rang Shapes ke heere. Asli wala hamesha free.
- 🖼 Har game me 4-4 nayi background (dukaan se): Rang Bharo (jaadu, lab, rasoi, beach), Dukaan Jodo (mithai, Diwali, khilone, stationery), Bhool Bhulaiya (jungle, candy, space, samundar raasta), Bhool Maze (bagicha, candy, lava, neon), Dabba (lakdi, candy, baraf, space), Rang Shapes, Ek Line (neon shehar, bokeh…).
- 👻 Bhool Bhulaiya: har bhoot alag — chashme wala, kaddu, slime, baraf, neend wala, safed.
- 🛒 Dukaan Jodo: 7 naye desi saaman (barfi, rasgulla, peda, panipuri, vada pav, lattu, ball).
- 🪙 Game ke upar sikke ka chip ab asli sikka tasveer. Jeet par 3 star ki nayi chamakti tasveer.
- 🙂 Khaali jagah ("abhi koi nahi…") par chhota dost (mascot) — sochta, dhoondhta, ishaara karta.
- 👥 Dost bulao page par bada invite banner.
- Version 32.1.0 (shell cache v71, tn-v38). Phone par abhi test nahi hua.

## v32.0 — ⚔️ TRUST NOTHING 2.0: SAFAR (naya game mode)
- Asad ki 3 batch ki 60 tasveerein (hero ke 5 sheet, 6 duniya ke tiles, 12 dushman, 4 mini-boss, 3 boss, 6 pets, 12 hathiyar, slash/effects, troll jaal, NPC, chehre, buttons) kaat ke /tn/b/ me lagayi.
- TRUST NOTHING menu me naya bada button "⚔️ SAFAR 2.0 — NAYA!". Purana khel "😈 Troll levels (purana)" waise hi hai, kuch delete nahi.
- 6 duniya (Gaon, Jungle, Qila, Khaan, Shehar, Badal) × 10 level = 60 level. Level 5 par mini-boss, 10 par bada boss. Zameen upar-neeche: dhalaan, seedhi, rassi, spring, khaai, toot-ne wale patthar, chalti patri, do manzil (neeche dushman, upar khazana).
- Hero: daudna, kood, deewar se kood, seedhi/rassi chadhna, 🚀 jetpack (hawa me dobara jump dabaa ke rakho), 💨 dash, ⚔ talwar ke 3 vaar ka combo (teesra ghoomta hai), upar se girke dushman dabana.
- 12 hathiyar (lakdi/loha/aag/baraf/bijli/sona + funny: mummy ki chappal, tawa TANNN, kela, cricket bat chhakka, chhata, chammach), 6 pets (kutta, tota, billi, ullu, drone, baby dragon) — dukaan me TRUST NOTHING ke sikkon se.
- 12 dushman ki alag chaal (kankal dhaal se rokta hai, murga daudta hai, bandar kela phenkta hai, bhaunra gend ban ke ghoomta hai, khumb badbu chhodta hai…). 7 boss ki alag chaal + gusse wala dusra roop.
- 😈 Troll jaal: girta piano, mukka, nakli jhanda (kaatta hai), bhaagta darwaza, kela, rubber murga, baarish ka badal, kaatne wali zameen, girta patthar, laser, nakli sikka, ulta sign. Nakli sandook (mimic).
- Chaabi-darwaza, lever-laser gate, tooti deewar ke peeche 🤫 gupt khazana, checkpoint, power (🔥❄🌪❤🛡🧲), 3 star, inaam, "Dost ko dikhao" share.
- Awaaz: har kaam ki apni awaaz (talwar, maar, tawa ka TANNN, chappal, spring, piano, sikka, sandook, darwaza, boss) + Hindi awaaz (shabash, combo…) + funny pack.
- Phone seedha ho to bhi tircha (landscape) dikhta hai. Baayein haath joystick, daayein 4 button. Sab phone me save (server par kuch nahi).
- tn-v37 (offline cache me Safar bhi). Phone par abhi test nahi hua.

## v31.1 — TRUST NOTHING: kaala look hataya
- Asad: "Chhaya" (Limbo) aur "Suraj" wala kaala look hata diya — sab kuch kaala ho jaata tha, kuch dikhta nahi tha. Ab pehle jaisa rangeen. Menu ka "🎨 Look" button bhi hataya.
- Combo ladai (hit-stop, "3 HIT COMBO!", combo par sikke + awaaz) aur toote block ke cube tukde rakhe.
- tn-v36.

## v31.0 — 🪙 har game ke apne sikke + dukaan, 🌑 TRUST NOTHING ka naya look, Khazana theek, saari galtiyan saaf
- Galti theek (badi): Mini App / website ka page settings aane se pehle ban jaata tha, isliye 💎 Aaj ka Khazana kabhi dikhta hi nahi tha aur admin se badle check-in points / post rate app tak nahi pahunchte the. Ab settings badalte hi (15 sec me) page naya banta hai.
- Galti theek (badi): games ka English kabhi lagta hi nahi tha (ASBG.en ek galat jagah likh raha tha). Ab Phal Kaato, Chupke Chupke, Dukaan, Rang Bharo, Ek Line, Dabba, Bhool… sab English mode me English. 77 nayi lines bhi.
- Game level ke points: 2 sec ki jagah ab do level ke beech 12 sec (GLV_GAP), script se farming band. Phone ruke hue level baad me bhejta hai, koi jeet nahi chhootti.
- 🪙 Har game ke apne sikke: jis game me jeeto, usi ke sikke. Purane sanjhe sikke + madad pehle khule game me chale jaate hain (ek baar, sandesh ke saath). Har game ke upar 🪙 chip → 🏪 us game ki dukaan: madad (hint/wapas/extra/power), 🖼 naye background (150/250/400), Phal Kaato me 🔪 chaku (sikkon se ya level se). Games app home par sab games ke sikke. Roz ka challenge ka tohfa usi game me.
- 🌑 TRUST NOTHING: "Chhaya Duniya" (Limbo jaisi — dhundh, parchhai, film grain, chamakti aankhen) aur "🌅 Suraj Dhalta" (jungle sunset, acacia ped, panchhi). Auto: har 5 level me; menu me "🎨 Look" se chuno. Phone dheema ho to apne aap rangeen.
- 👊 TRUST NOTHING ladai: maar par hit-stop jhatka, combo ginti ("3 HIT COMBO!"), combo par sikke + awaaz. ⛏ Toote block ke chhote cube tukde.
- 👀 Post dekho +10 pts saaf: har post par 🎁 +10 / ✅ mil chuka, timer patti me "pehle mil chuka" / "Verify karo", aur har nateeje ka saaf sandesh (pehle mila, timer nahi gina, view check nahi hua).
- 🔎 Search: Creator / Reels / Rang Milao theek; naye — Khazana, Kamai guide, Post dekho, Teer, Phal Kaato, Chupke, Dabba, Rang Shapes, Bhool Bhulaiya. "13 games".
- ASB Games install page: 13 games, nayi "Kya naya hai", naye screenshots. Dabba ka "chhota ad aata hai" text hataya. Website par "Create Your Task" → "Apni Post daalo, Views se kamao".
- Buttons: gold button par halki chamak, tap par lehar (halka mode me band). Line ke beech wale bade emoji-icon chhote.
- Server bojh kam: khaali samay me /api/state har 30 sec (pehle 15).
- Bot: dohre button hataye (video menu me ek jaise 2 button, withdraw me "back" bhi refer kholta tha).
- Version 31.0.0 (shell cache v70, tn-v35). Phone par abhi test nahi hua.

## v30.1 — ⚡ Mini App jaldi khule
- Pehle: din ka pehla khulna (ya 24 ghante baad) splash par tab tak atka rehta tha jab tak server ka saara data na aa jaaye. Ab 1.2 sec me app ka dhaancha dikh jaata hai aur data aate hi bhar jaata hai. Pichhli baar ka data ab 7 din tak turant dikhta hai (pehle 24 ghante).
- Server /api/app: pehle ~10 database kaam ek ke baad ek hote the. Ab saath-saath (ek kaam fail ho to baaki chalte rehte hain).
- Share link (?view=) wala page pehle bina compress 1.2MB jaata tha, ab gzip (~370KB).
- Splash aur logo ki tasveer chhoti ki (88KB→64KB, 59KB→42KB), naap wahi.
- Version 30.1.0 (shell cache v69). Phone par abhi test nahi hua; live site yahan se naap nahi saka.

## v30.0 — 💡 Kamai kaise hoti hai, post dekhne ka asli inaam, professional buttons (round 15)
- Galti theek: Mini App ki posts ab upload site se aati hain (2 min wala unlock). Is raaste par dekhne wale ko +10 pts nahi milte the aur Khazana ka "5 post dekho" bhi nahi ginta tha. Ab server khud dekhta hai: post kab khuli (/api/view/open), upload site ne view pass kiya (/api/view/check), aur kam se kam 110 sec (VIEW_REWARD_MIN_S) beete. Tab /api/view/reward par +10 pts (POST_VIEW_PTS), roz 15 post tak (POST_VIEW_DAY), 1 post = 1 baar, sirf verified. Ye Khazana me bhi ginta hai.
- Posts screen: button "🔓 Dekho · 2 min · 🎁 +10 pts", neeche likha "aapko +10 pts aur creator ko 1 view", upar "🎁 Aaj 3/15" ginti aur ℹ️ button. Unlock hone par "🎁 +10 pts aapko mile! Aaj 4/15" (ya roz ki limit / pehle Verify karo). Upar wali timer patti me bhi "+10 pts".
- Naya "💡 Kamai kaise hoti hai?" (Home, Kamao aur Profile me, aur ?go=kamai): 100 pts = ₹1, aapka balance, har tarika asli numbers ke saath (Daily Bonus, Bonus Wheel, ad, post dekho, Khazana, ASB Games, tasks, dost bulao, Creator), withdraw ke kadam (kam se kam pts, dost, UPI/Bank/Google Play, charges, kitne ghante), progress bar, aur kya mana hai. Har line dabao to wahi jagah khulti hai.
- Bot: naya /kamai — saare tarike aur withdraw ke niyam, "Poori guide kholo" button.
- Buttons: sab ek jaise professional — kam se kam 46px oonchai, gol kinare, gold/purple naya chamakdaar rang, dabane par halka andar, keyboard focus ring, band button saaf feeka.
- Khazana: post wala kaam ab "2 min dekho" likhta hai (pehle 10 sec likha tha) aur Dekho button seedha posts kholta hai.
- Version 30.0.0 (shell cache v68). Phone par abhi test nahi hua.

## v29.0 — 💎 Aaj ka Khazana, bot aur games me sudhaar (round 14)
- Mini App: naya "💎 Aaj ka Khazana" (Home aur Kamao ke upar). Roz 3 kaam: 3 ad dekho, 5 post dekho, ASB Games app me 5 level jeeto. Teeno hone par khazana: +15 pts + 1 Bonus spin. Har 7ve din lagataar +2 spin extra. Ginti server karta hai (ad, post, level ke apne counter), din me 1 baar, sirf verified user. Website par bhi dikhta hai; ad wala kaam sirf Telegram Mini App me hota hai.
- Bot: /aaj (ya /khazana) se aaj ke kaam ka hisaab + "Khazana kholo" button. Admin: /khazana 3 5 5 15 1 2 (ad, post, level, pts, spin, 7ve din spin) · /khazana off. Shaam ke streak reminder me Khazana ki ek line.
- Bot /start: "🎮 Games khelo" aur "🕹 ASB Games app" dono ek hi jagah le jaate the — ab ek hi games button, aur naya "💎 Aaj ka Khazana" button. "🏆 Giveaway" button pehle Mini App ka Home kholta tha, ab seedha Giveaway.
- Mini App games sheet: pehle sirf 5 game ke icon (aur purana "koi ad nahi" text) — ab saare 13.
- ASB Games app: "Aaj ka challenge" poora karne par ab sikke milte hain — 7 din ka tohfa (🪙3, 3, 4, 4, 5, 5, 10). Card par 7 din ka calendar. Pehle sirf streak badhti thi, koi inaam nahi.
- Version 29.0.0 (shell cache v67).

## v28.0 — 🎮 ASB Games round 13: points theek, sikke, TRUST NOTHING buttons, Jam asli, Chupke heroes
- Points: ab sab 13 games ke jeete level server par ginte hain (pehle sirf 6). Jaldi jeete level phone me ruk kar baad me judte hain. Har level par chhota sandesh: "+1 level juda · X aur, phir +500 pts". Login na ho to yaad dilata hai.
- Games list: jo game sabse zyada khela, wahi upar ("🔥 SABSE ZYADA KHELA"). TRUST NOTHING ab hamesha upar chipka nahi.
- Sikke 🪙: madad (hint, undo, extra, power) ab free nahi. Har jeet par 2 sikke (roz 10 jeet ke baad 1), 3⭐ par +1. Madad sikkon se ya ad dekh kar.
- TRUST NOTHING: naya start page (tasveer saaf dikhe, buttons neeche chhote dibbe me). "🎮 Buttons set karo": har button ko ungli se kahin bhi rakho, ➕➖ se bada-chhota, Save (seedha aur tircha alag yaad). Dil jaane par laal flash, beech me bada sandesh "💔 −1 dil · Kisne: ..." aur thoda slow-motion; haarne par bhi kisne haraya. Raaste ke sikke aadhe, dukaan mehngi (card 60, dil 40). Level 8 se 3 me se 2 dil.
- Chupke Chupke: 4 naye hero (Bijli, Pehalwan, Barfani, Agni) heeron se. Ninja par ungli rakh kar kheencho to jidhar ungli, udhar chalega. Maarne par awaaz, pahredaar wapas jaata hai to awaaz + "🤷 wapas gaya". Bade naqshe, zyada pahredaar, har 3 level par nayi jagah, heere kam.
- Jam Chhudao: gaadiyan upar se asli jaisi (car, van, bus), sheeshe ki chhat me seatein, driver hamesha, stop par bharne ke baad log baithe dikhte. Level 8 se chhupi (kaali) gaadiyan, zyada rang mile hue.
- Teer Nikalo: patle teer, 🎨/🌑/⚫⚪ button (Rangeen, Gehra, Kaala-Safed), ➖➕ zoom. Level 8 se 2 dil.
- Mushkil: Phal Kaato (zyada bomb, tez, chhote phal, har 3rd level samay), Ek Line (zyada lakeerein), Maze aur Bhool Bhulaiya (bade, zyada aur tez bhoot).
- Har game me pehli baar "Kaise khelein" guide (3 kadam). Mazaak wali awaaz ab sirf haarne par; chot par kabhi-kabhi.
- Mini App: dusron ki post 10 sec dekho = +10 pts (roz 15 post tak, POST_VIEW_PTS / POST_VIEW_DAY se badlo). Bot /start me "🌐 Website kholo" aur "🕹 ASB Games app" button.
- Phone par abhi test nahi hua.

## v27.0 — 🥷 Chupke Chupke: galti theek, bada naqsha, saaf graphics
- Galti theek: phone me purani tasveer-sheet atki reh gayi thi, isliye zameen par har khaane me pahredaar, darwaze, heere dikh rahe the. Ab sheet ka naya naam hai, aur galat size ki sheet mili to game khud nayi mangata hai.
- Bada naqsha (level 1 par 22x22 khaane, aage 36x29 tak). Camera ninja ke saath chalta hai, screen par lagbhag 7 khaane chaude dikhte hain.
- Kone me chhota naqsha: deewarein, sab pahredaar (laal = dekh liya) aur aap.
- Saaf zameen: har kamre ka apna farsh (cement, tile, lakdi, ghaas), moti kinare wali deewarein, dabbon ke dher, khambe aur chhoti deewarein aad (cover) ke liye. Saaman kam aur sirf kone me.
- Torch ki roshni safed-peeli, shak par narangi, pakde jaane par laal. Chalne ka raasta narangi teer jaisa. Pahredaar girne ki jagah par nishaan.
- Phone par abhi test nahi hua.

## v26.0 — 🥷 ASB Games round 12: Chupke Chupke bilkul naya, Asad ki file ki saari awaazein
- Chupke Chupke poora naya banaya (apna original game, upar se dikhne wala): jahan tap karo ninja wahan chalta hai, koi joystick nahi.
- Pahredaaron ke haath me torch: roshni ka kona peela, shak hone par narangi, dekh liya to laal. Andhere aur deewar ke peeche chhupo, peeche ya bagal se paas jaate hi chaku se apne aap waar.
- Ek saath maaro to DOUBLE / TRIPLE. Har pahredaar heere giraata hai.
- Pahredaar goli chalate hain, ninja ka HP bar. Ek ne dekha to paas wale sab daudte hain. Awaaz sun kar dhoondhne aate hain.
- Naye dushman level ke saath: kutta (soongh leta hai), bhaari bandook wala (lakdi ke dabbe tod deta hai), dhaal wala (saamne se nahi marta), bada pahalwan, camera, laser darwaze, har 10 level par BOSS.
- 💣 bomb utha kar rakho, pahredaar aaye to phatta hai. ❤ dil aur 🎁 khazana bhi.
- 💎 heeron se 6 ninja khareedo (tez, mazboot, lambi talwar, chhaya, sona ninja).
- 6 jagah har 5 level par badalti hain: Purana Qila, Godown, Gupt Lab, Fauji Adda, Cyber Shehar, Haveli. 3D deewarein, parchhai, Asad ki tasveerein.
- Level kabhi khatam nahi, har level naya naksha, level 1 se mushkil.
- Awaaz: Asad ki mp3 file 65 second ki hai, usme 62 alag awaazein mili. Ab saari 62 + purani 31 = 93 awaazein (fx3.mp3).
- Phone par abhi test nahi hua.

## v25.0 — 🎮 ASB Games round 11: Asad ki sab tasveerein, mazedaar awaazein, kuch bhi muft nahi
- TRUST NOTHING: 3 nayi tarah ki jagah — ⛏ Khudai (zameen khod ke neeche jao, dhaatu, seedhi, mashaal), 🥊 Ladai (factory/akhada me dushman se ladke darwaza kholo, HP bar, hathiyar), 🌫 Dhundh (andhere me roshni ke ghere me chalo). Asad ki 5 nayi TN sheets (t25, h25, f25, x25, bg25) game me.
- TRUST NOTHING: Asad ki dushman wali sheet se 50 naye dushman (police, SWAT, ninja, zombie, mummy, kutta, chooha, saanp, golem, bhoot…), har duniya ke hisaab se.
- Phal Kaato: Asad ki nayi tasveerein (phal, chaku, 4 background), naye phal papita aur aaloo-bukhara, 🐾 jaanwar (kaato to jaan jaati hai, chhod do to +2), ⚙️ aara/kaante/gada.
- Chupke Chupke: Asad ki nayi tasveerein, police wale pahredaar, kutte, dhaal wale, 5 tarah ke heere.
- Awaaz: Asad ki mp3 se 79 mazedaar awaazein sab games me (fx2.mp3).
- Kuch muft nahi: madad ka thaila shuru me khaali, har 20 level par inaam. Purana muft saaman ek baar hata diya. Roz ka muft dabba hataya. Dukaan me fansne par madad ab thaile se.
- Sab games level 1 se thode mushkil (L+2), aage aur mushkil, levels unlimited.
- Asad ki UI sheet ke bache icon (next, share, hint, streak, ghadi, target, thaila, settings, vs, awaaz, mute, mukka) ab games ke buttons par.
- Ads wali sheet native app ke liye rakhi hai; web par koi ad nahi joda.
- Phone par abhi test nahi hua.

## v24.0 — 🎮 ASB Games round 10: baaki saara kaam
- TRUST NOTHING: Asad ki purani "traps" tasveer se 6 naye jaal — 🔨 jhoolte hathode, 🔥 laava ka gaddha (lakdi ke takhte), ⚡ bijli wala paani (jalta-bujhta), ☠️ zeher ka paani, 🕳 chor-darwaza (gir kar spring se bahar), ⚙️ ulti chalne wali patti. Level 1 me 2, baaki har level me 2 random.
- TRUST NOTHING: purani "boss" tasveer se 8 naye BOSS — 🍌 Kela, 🚽 Toilet, 🐸 Mendhak, 🐀 Chooha, 🦇 Udta bhoot, 🤝 Nakli dost, 🐉 Hydra, 🪞 Copycat. Ab 12 boss baari-baari aate hain, har ek ka apna hamla.
- Bhool Maze: 🔥 Aaj ka Maze (roz naya, streak), ⏱ Time Race (ghadi ke against, har jeet par bada maze), 💡 Raasta button.
- Aaj ka Challenge (roz naya, sabke liye ek hi level, streak): Teer Nikalo, Rang Milao (8x8), Rang Shapes, Ek Line, Bhool Bhulaiya, Dabba Jodo.
- Jam Chhudao: ⏱ Rush Hour mode. Dabba Jodo: 🔃 Ghumao (dabba 90° ghumao). Rang Bharo: 🔒 taale wali bonus bottle (L8+, har 4th level).
- Phal Kaato aur Chupke Chupke: English text.
- 🛠 Admin code-paste: /tn/games?admin=1 — Koyeb me GAMES_ADMIN_KEY daalne ke baad apna HTML/JS (ad code) games app me laga sakte ho (50KB tak).
- Phone par abhi test nahi hua.

## v23.0 — 🎮 ASB Games round 9: galtiyan theek, TRUST NOTHING me upar-neeche duniya, 2 naye games
- Dukaan Jodo: ab koi level phansne wala nahi banta (har level pehle khud hal karke dekha jaata hai). Khelte waqt fans gaye to muft madad: band shelf khulti hai, barf pighalti hai, nayi khaali shelf, aur jagah bhi na ho to 🧲 chumbak 3 ek jaise saaman utha leta hai.
- TRUST NOTHING: seedhi ke upar pahunch kar ab banda apne aap side wali zameen par chala jaata hai (bedroom wali seedhi theek). Seedhi par chadhte waqt banda beech me rehta hai, chhat se nahi atakta.
- TRUST NOTHING: level 3 ka sone ke daant wala gate — ab kood kar, maar kar ya bhaag kar paar ho jaata hai.
- TRUST NOTHING: 4 nayi upar-neeche jagah — 🏢 Imarat (3-4 manzil, andar Asad ki kitchen/kamra/dukaan/school wali tasveerein, seedhi se upar, chhat par jhopdi aur tanki), 🏙 Chhat-se-chhat (oonchi-neechi imaratein, gali kood kar), ⛏ Khaan (zameen ke andar do manzil ki gufa), ⛰ Pahaad (lakdi ke takhton par zig-zag chadhai).
- TRUST NOTHING: naya jaal "girta saaman" (fridge, TV, sofa, pankha upar se girta hai) aur "⬇ Neeche utro" button (lakdi ke farsh se neeche kudo). Purani funa/funb/skins tasveerein ab game me.
- TRUST NOTHING: level 1 se 60 tak har level ka raasta computer se check (0 band raaste).
- Naya game 🍉 Phal Kaato: ungli se phal kaato, 💣 bomb se bacho, 3 phal gire to game over, combo, ⭐ sona, 🧊 slow, 🌶 double, samay wale level, chaku ke rang taaron se khulte hain. Level kabhi khatam nahi.
- Naya game 🥷 Chupke Chupke: upar se dikhne wala chhupne ka game. Tap karo, ninja chalta hai; pahredaar ki roshni se bacho, peeche se jaakar hatao. Ghoomne wale, chalne wale pahredaar, ⭐ shuriken (L5), 🔴 laser (L8), 💎 heera. Har level ka hal pakka.
- Dono naye games home page, games app aur offline list me.

## v22.0
- TRUST NOTHING: firing wale gaddhe ab seedhi-daar aur khule (mitti ke dabbe hataye), banda aasaani se bahar nikalta hai.
- Zameen ke andar asli mitti: gehrai ke saath andhera, keede aur patthar; ghaas wali tile ab neeche repeat nahi hoti.
- 7 naye mazedaar jaal (net par troll games dekh ke): chhupa patthar (sar takrata hai), bomb sikka, kabootar ki beet, chhat se tamatar gunda, daant wala phool, nakli manhole dhakkan, ulta SHORTCUT portal. Har level me 3 naye jaal.
- Purani na use hui tasveerein lagayi: kabootar, gunda, tamatar, phool, dhakkan, portal, aur 25 duniya ki bg tasveerein (pause/jeet/haar screens par).
- Hang kam: Jam, Rang Bharo, Dabba, Bhool me har naye level par loop dohra ho jaata tha, ab ek hi chalta hai. TN me halka mode (phone dheema ho to barikee kam).
- Maze, Hex, Line games me bhi background tasveer.
- Offline: sab awaazein (sfx) aur baaki tasveerein bhi pehli baar me phone me save.

## v21.0 — 😂 TRUST NOTHING round 7: tircha khel poori screen par + zameen ke andar gufa + asli jaal har level me

- 📱 Tircha (landscape) khel ab poori screen par: pehle phone ka asli "resize" signal purane hisaab se screen ko aadha kar deta tha (duniya ek kone me, hero chhota, baaki kaala). Ab duniya, HUD aur buttons poori tirchi screen par, hero bada dikhta hai. Menu aur naksha hamesha seedhe rehte hain; sirf level khelte waqt screen tirchi hoti hai.
- ⛏ Naya jaal "Gufa" (Minecraft jaisa): upar nadi hai jo paar nahi hoti, isliye kuen se zameen ke andar jaana padta hai. Andar patthar/khanij wali gufa, laaltein, chhat neeche aakar raasta patla, kaante, girti mitti, toota patthar, upar ka raasta band, neeche ki doosri manzil, wahan plate dabate hi saamne se tez patthar, chooha, seedhiyon se wapas upar aur aakhir me seedhi se bahar.
- 🔥 Naya jaal "Upar se firing": laal chetavni + ulti ginti, phir poore hisse par ek saath goliyan (3 lehar). Door aage aur peeche gaddhe hain, sirf unme chhupne se bachoge. Firing ruk-ruk kar phir aati hai.
- 🔁 Naya jaal "Badalte raaste": nadi ke upar patthar baari-baari aate-jaate hain, gaayab hone se pehle chamakte hain.
- 🪨 Plate wala patthar ab zyada tar saamne se aata hai.
- ✅ Har level me ab pakka: gufa, upar se firing, plate-patthar, upar-neeche manzil, kaante aur badalte raaste (level 1 me bhi). Level 1 aur lamba.
- Gaddhe ab gehre (pani neeche), duniya 24 khaane oonchi.

## v20.0 — 🎮 ASB Games round 6: Asad ki v19 test wali saari dikkatein theek

- 😂 TRUST NOTHING: game shuru hote hi buttons dikhte hain (pehle chhup jaate the). Ab phone ghuma kar (tircha) khelne ka game — seedha pakdo to bhi screen apne aap tirchi ho jaati hai; seedha khelna ho to menu me "📱↔️ Tircha khelo" band karo. Neeche ki mitti ab gehri / andheri, poori screen par ek jaisi zameen nahi. Mazedaar meme awaazein (fx.mp3) aur Hindi awaaz (shabash / phir se / jaldi) wapas: marne, jaal khulne, mazaak wale text, boss par.
- 🌀 Bhool Bhulaiya: bhoot kabhi us raaste par nahi baithte jo bahar jaane ke liye zaroori hai (chaabi ke saath aur bina) — 120 level test.
- 🔷 Classic maze: ungli khinchte waqt purani line chhoo jaye to hero wahan nahi kudta. Sirf line ke aakhri sire se aage, ya ek kadam peeche.
- 🎨 Rang Milao: ek rang ki line doosre rang ki line par khinchne se wo nahi hatti. Hatani ho to us line par tap karo.
- 🏹 Teer: patle teer, zoom max 250%, bade board par chhaya band — zoom par phone hang nahi.
- 🚗 Jam Chhudao: naya look — footpath wala parking, asphalt, parking ke nishaan, badi gaadiyan, gaadi jaisi chhaya, bus stop par chhat aur peeli bay.
- 🛒 Dukaan Jodo: shelf ab asli lakdi ki almari jaisi (peeche ki deewar, aage ka patta). Kam level par bade dabbe, level badhe to chhote; sab screen ke beech me.
- 🔊 Sab games me: haar / chot / galti par mazedaar meme awaaz (/tn/fx.mp3); "shuru", "phir se", "jaldi", "combo" wali awaazein jo chup thi wo wapas. Koi sound file nahi hata — sab repo me hain.
- sw.js cache v58, tn/sw.js tn-v25, game files v20-0-0

## v19.0 — 🎮 ASB Games round 5: TRUST NOTHING lambi duniya + 30 naye jaal, login + contest wapas, dost ko challenge, naya back button

- 😂 TRUST NOTHING (tn/index.html, nayi art /tn/a/tn7.webp + hero7.webp): har level ek poori duniya ka lamba safar, paar karo to agli duniya. Level 3 se har level ke aakhir me BOSS. Naye jaal: upar se drone ki goli + khulta gaddha, tunnel jo patli hoti jaaye, nikalte kaante, dabao to patthar aata hai, chain reaction, mystery box (11 tarah ke inaam / mazaak), nakli crash / nakli jeet, bhaagta darwaza, thakne wala saand, sote jeev jo kudne se jaagte hain, din / raat / baarish / toofan, jelly / barf / keechad ki zameen, hawa, tairte tukde, boomerang, slow-mo / fast, do darwaze (ek asli), dikhte-chhupte platform, ulti ginti, sheeshe wala hamshakal, ulti gravity, ghoomti duniya, rang badalta raasta, chhota karne wali dawa, chheenk wala panel, "baal baal bache", ruk gaye to patthar, peeche gaye to patthar. Upar raasta kitna bacha wali patti.
- 💡 Robot ke tips kam: ek hi jagah 3 baar haare tabhi asli tarika batata hai. 🔄 button se phone ghuma kar (tedha) khelna. Nayi back / pause / retry / home buttons (ui5).
- 🏹 Teer: ruka hua teer dobara dabao (beech me kuch na hila ho) to ❤️ dobara nahi katta; jo teer raasta rok raha hai wo peela chamakta hai.
- ⬅ Har game ke upar naya back button (ui5_back).
- 🔐 ASB Games app me login (Google / Telegram) wapas, Game Badge, har 200 level par points aur 🏆 Weekly Contest (home par card + ☰ menu). v16.9 wali rok hata di.
- ⚔️ Dost ko challenge: "tu ye karke dikha" — game + 3 / 5 / 10 level chuno, link share karo. Dost link kholta hai to uske home par challenge card (jeet ginti usi waqt se), poora hone par jashn + "Dost ko batao".
- sw.js cache v57, tn/sw.js tn-v24, game files v19-0-0

## v18.0 — 🎮 ASB Games round 4: TRUST NOTHING poora naya + Bhool, Teer, Dabba, Dukaan sudhar (Asad ki 41 nayi tasveerein)

- 🏙 TRUST NOTHING poora naya (static/tn/index.html, art /tn/a/*.webp + /tn/assets4.js): page ghoomta nahi, phone par kuch katta nahi, khel ke page par 🏠 back button. Powers sirf button se, aur tabhi jab kamaai ho (double jump unlock ke baad hi). Asli ghar andar se (kamre, seedhi, tehkhana), deewar par likhe text hata diye, kaala hissa nahi — khula sheher / gaon / jungle. Theme: sundar dikhne wali cheez jaal, bhaddi dikhne wali safe. Gunde, daaku, ladai, logon ki madad, gaon, gaadiyan, boss. Har 3 level ek duniya, level kabhi khatam nahi. 45 level test me bina galti chale.
- 🌀 Bhool Bhulaiya: ungli se chalna theek — hero ungli ke peeche chalta hai, kabhi deewar ke paar nahi jaata (test kiya). Nayi art: ret / patthar / ghaas ka farsh, jhaadi wali deewar, hero chaaron taraf mudta hai, bhoot, pairon ke nishaan, naya background (andhere wale level ka alag).
- 🏹 Teer Nikalo: 3D teer (nayi art), tap ki jagah "3x COMBO", board ke peeche ka dabba hata. Aage ke level me board bada (58 tak) — screen se bada ho to ungli se khiska kar khelo. 🔥 Challenge: pehla 200 teer, phir 300, har baar +100, koi ant nahi. Har 5 level par nayi duniya ka background.
- 🧱 Dabba Jodo: 2 se 5 khaane wale har aakar (ulte-seedhe sab), purane aakar bhi. Jo line tootne wali hai wo pakde hue dabbe ke rang me chamakti hai + roshni ki patti. Naye chamakdaar block, naya background.
- 🛒 Dukaan Jodo: 20 naya 3D saaman, har 5 level par nayi dukaan (lakdi / kaanch / fridge / sona). 🧊 Barf wali shelf (kuch jod ke baad pighalti hai), 📦 band dabbe (peeche ka saaman chhupa), 🔒 zanjeer wali shelf. Saaman ungli se khinch kar bhi rakh sakte ho. "3x COMBO".
- 🧪 Rang Bharo: naya background.
- sw.js cache v56, tn/sw.js tn-v23, game files v18-0-0

## v17.0 — 🎮 ASB Games pro: nayi art, Jam Chhudao naya, madad level se, progress save

- 🖼 Asad ki 18 nayi tasveerein: har game ke liye atlas (/brand/at_*.webp: jam, ui, rang, shelf, water, dabba, bhool, tn), naye background (bgx_*), banner (bn2_*), icon (ic2_*), Teer ke board texture (tx_*). Purani tasveerein bhi chalti rehti hain.
- 🚗 Jam Chhudao poora naya (play/jam.js): 3D parking lot dil / gol / diamond / plus shape me, rang-birangi gaadiyan teer ke saath, upar log ki line (queue board), bus stop par 4-5 jagah, van + bus, "?" chhupi gaadi, booster bar (➕ jagah, 💡 hint, 💥 crane). Har level phone khud banata hai, har level thoda mushkil; 80 level tak sab hal hone wale (test kiya).
- 🎒 Madad ka thaila (ASBG.inv): hint / wapas / extra / power ab muft nahi — level jeet kar milte hain, kuch level ke baad khulte hain. Jam, Rang Bharo, Dukaan Jodo, Dabba, Bhool, Rang Milao, Teer, Rang Shapes (hex), Ek Line sab isi se. Jeet par "🎁 Mila" + 3⭐ par +1 hint. Ad sirf Mini App me.
- 💾 "Save my game progress": saare games ka data ek file me (Downloads) ya code me; dobara install ke baad wahi file / code daal ke wapas.
- 🙂 Zyada khelne wala message naya: preachy nahi, aaj ka hisaab + chhota break ka option.
- 🏹 Teer Nikalo: 9 board theme (Raat, Lakdi, Kaagaz free; baaki level 5-30 par), board jaldi bada + uljha, har 5va level BOSS "👑 Sirf 1% hi paar kar paate", jeet par "top 1%".
- 🎨 Rang Milao: chamakdaar gem dots + naya background. 🛒 Dukaan Jodo: naya saaman, kam khaali shelf aage ke level me. 🧪 Rang Bharo: aage kam khaali bottle.
- 🏙 TRUST NOTHING: naya start screen, dushman / gaadi / CHHOTU / seedhi / gate ab asli tasveer se. Naye dushman: 🐒 Bandar, 🫖 Garam Ketli, 🐦 Kabootar, 🎈 Gubbara, 🛺 AUTO RAJA. Naye kamre: Chhat, Bazaar, Auto Raja (Level 1 ke floor 1 se). 8 naye sheher background. Floor 20 ke baad remix lambe hote jaate hain aur dushman tez (max +55%).
- Buttons chhote phone par bhi poore dikhte hain (chhoti screen ke liye CSS).
- sw.js cache v55, tn/sw.js tn-v21, game files v17-0-0

## v16.9 — 🎮 ASB Games app: naya home, game feel, points app se bahar

- 🏠 Naya games home (play/gx.js): upar slider (TRUST NOTHING + naye games), "Continue playing", roz ka challenge + streak, category chips (Action / Puzzle / Brain), 2-column game cards (banner, icon, NEW / HOT, level). Player level + XP bar (jeet se badhta hai). Menu: language, sound, vibration, light theme, mere words, reset, help / privacy / terms.
- ✨ Saare games ke liye FX: chingari, ring, combo text, screen shake, jeet par jashn (ASBG.fx).
- 🧪 Rang Bharo: girta hua chamakdaar paani, bharti bottle ka animation, bulbule, level 12+ me chhupe "?" rang.
- 🌀 Bhool Maze: 3D deewar + glow, chalti raah ki roshni, hero bounce, har level me 3 sikke (3⭐), har 5th level me andhera (fog).
- 🛒 Dukaan Jodo: match par tare + combo text, chuna saaman uchhalta hai, peeche ka saaman pop hoke aage aata hai.
- 🚗 Jam Chhudao: asli sadak jaisa parking, gaadi nikalte waqt dhuan + speed lines, ruki gaadi par laal ring, bhari gaadi jaate waqt tare.
- 🏹 Teer Nikalo: nikalte teer par chingari + combo, takkar par laal ring + shake.
- 🚫 ASB Games app me ab points / login / contest nahi (Play Store safe). App sirf secret words deta hai — Mini App users unhe Mini App me use karte hain. "Mere words" me optional Player ID (Mini App wala) — codes usi se bante hain. TRUST NOTHING me bhi account / points wale button aur text hata diye.
- sw.js cache v54, tn/sw.js tn-v19, game files v16-9-0
- v16.9b · 🏙 TRUST NOTHING shehar: floor ke aakhir me darwaze ki jagah PATTHAR KI SEEDHI (upar chadh ke agla floor; nakli / bhaagti seedhi bhi). 🌀 Jaadui gate = kisi aur map par (kisi ka ghar 🏠 ya tehkhana 🕸), wahan se gate se wapas — floor wahi.
- 😈 Gunde + ajeeb monster (Gunda Golu, Tamatar Tyson, Aloo Bhoot, Chuha Chacha, Chappal Chor) — sar par kood ke maaro. 🤖 Pinjre wala dost CHHOTU azaad karo = saath chal ke dushmanon ko maarta hai. 🚗 Gaadi chalao (gunde udte hain), 🅿 par ruk jaati hai.
- 💪 Powers khelne se milti hain, har ek ka card "isse ye hoga": 👟 Kood-Dhishoom (shuru se), 👊 Mukka (floor 3), 🦘 Double jump (floor 5), 🛡 Kavach (floor 8, har floor ek maut maaf). Ghar ke 🎁 dabbe se bhi kavach.
- Level 1 (floor 1-12) me naye kamre mix: galli, gate, gaadi, dost; remix floors me bhi. tn/sw.js tn-v20
## v16.8 — 🤖 Madad Chat bina key ke bhi

- Madad Chat ab hamesha dikhta hai (Help tab, Menu → "Sawal pucho", Search). Aam sawal (withdraw, refer, giveaway, drop, spin, check-in, login, language, support, ban, expire…) ka jawab app ke andar ki FAQ se turant — koi server, koi key, koi limit nahi.
- Jawab na mile to milte-julte 3 sawal + "Support se baat karo" button.
- AI key Koyeb me ho to sirf mushkil / lambe sawal AI ke paas jaate hain; AI busy ho to bhi FAQ ka jawab.
- sw.js cache v53

## v16.7 — 🌐 English default + 🤖 AI Madad (Mini App)

- 🌐 Mini App ab English me khulta hai. Settings / Menu → Language se Hinglish; choice phone me yaad rehti hai. ~1,100 aur lines ka English, toast / popup ke messages bhi.
- 🤖 AI Madad: Help tab, Menu aur Search me "AI se pucho". App ke baare me sawal ka chhota jawab, user ki language me. Sirf app ke sawal; paise / OTP / guarantee wali baat nahi.
- Free AI services, ek busy ho to agli: Groq → Cerebras → Gemini → Cloudflare Workers AI → OpenRouter. Keys sirf Koyeb env me (GROQ_API_KEY, CEREBRAS_API_KEY, GEMINI_API_KEY, CF_AI_ACCOUNT_ID + CF_AI_TOKEN, OPENROUTER_API_KEY). Koi key nahi = AI button chhupa rehta hai.
- Roz ki limit har user: AI_DAILY_LIMIT (default 15). Same sawal ka jawab 6 ghante cache. Sab services busy = sawal ginti me nahi.
- Admin: `/aiinfo text` = AI ko naya rule / feature batao, `/aiinfo clear`, `/aiinfo` = dekho.
- sw.js cache v52

## v16.6 — 📺 Monetag: SDK backup, In-App (aapki settings), postback

- 🔌 Bonus Wheel par "Ad load nahi hua" = Monetag ka SDK (`show_12395325`) phone par bana hi nahi. Ab: Telegram script head me SDK se pehle (Monetag SDK ko Telegram user chahiye), aur libtl.com 6 sec me na khule to Monetag ka doosra official SDK host (yoszi.com — Monetag ke npm package wala) apne aap lagta hai. Bonus dabane par bhi pehle backup try hota hai ("Ad load ho raha hai…").
- 📺 Monetag In-App Interstitial chalu — dashboard wali settings: 6 min me max 2 ad, 30 sec gap, pehla 5 sec baad. Ye chal jaye to hamare apne auto-ad (open / back / timer) band, taaki do-do ad ek saath na aayein. Admin Panel → In-App OFF = ye bhi band.
- 🧾 Monetag postback: `/api/mgpb` (secret key wala). Admin Panel → Ads me "Monetag postback copy" button + aaj / kal ki ginti (paid / unpaid ad, click, ~$). Sirf ginti — bonus pe asar nahi.
- 🌐 Website ke Monetag tags ab page load ke 1.5 sec baad (pehle 4 sec).
- sw.js cache v51
- v16.6b: `/api/mgpb` ab har GET / POST par turant 200 deta hai (Monetag URL save karte waqt ya test me khali macros bheje to bhi) — ginti sirf sahi key + asli event par.

## v16.5 — 📺 Mini App me Monetag ads phir se
- Wajah: pehla ad app khulne ke 1 min baad tak band tha, auto ad 2½–4½ min baad aata tha, aur Daily Check-in popup band karne par 1 min ki aur rok lag jaati thi — zyada log usse pehle app band kar dete the, isliye ad dikhta hi nahi tha.
- Ab ad sahi moment par: app khulte hi (popup band hone ke ~3 sec baad), 20+ sec baad app par wapas aane par, koi page (Creator / Reels / Help / Menu) band karne par, entry pakki aur Daily Bonus ke baad. 2 ad ke beech kam se kam 2 min, ghante ki limit, game / popup / typing ke waqt kabhi nahi.
- Monetag ka purana site-verify meta (25b6…69a5) wapas lagaya (v16.1 me hata diya tha) — naya (6b0e…c059) bhi saath me hai.
- 🎁 "Get more bonus" (ad dekho = +1 bonus): poora ad dekhne ke baad bhi "Ad poora nahi hua" aata tha. Wajah: hum sirf Monetag ke "valued" par inaam dete the — par Monetag ke docs me valued / non_valued ka matlab kamai hui ya nahi hai, ad dekha ya nahi nahi. Ab ad dikh kar band hua = bonus. Ad mila hi nahi ("Empty feed") to "Abhi koi ad available nahi — 1-2 min baad try karo", SDK load nahi hua to "net check karo".
- sw.js cache v50 (naya page jaldi pahunche). ASB Games app aur website par koi badlav nahi.

## v16.4 — 🔎 Search, inline mode, upload-post task, link preview, halka mode
- 🔎 Mini App ke upar kone me Search: pehle "haal hi me + popular", type karo to bonus / redeem / games / tasks sab milta hai.
- @bot inline mode: kisi bhi chat me "@ASBFreeCodesBot" likho → apna invite link, Mini App, Games, Giveaway, Drop ek tap me bhejo. Mini App ka "Telegram share" (refer / game challenge) ab inline se — app band nahi hota.
- 📋 Naya task type: task ka code "UPLOADPOST" rakho → user apni Upload site post ka link daalta hai, bot khud check karta hai (ek link sirf ek user).
- 🔗 asbrewards.online/?view=ID (Upload post) ki WhatsApp / Telegram jhalak: post ka title + photo.
- ⚡ Purane / kam RAM phone par apne aap halka mode (animation / blur band); sab tasveerein lazy-load.

## v16.3 — Games PRO (⭐, level map, roz ka challenge, dost ko challenge, animation), reel me apni script + 3D, upload site share
- 🌟 Rang Bharo / Dukaan Jodo / Jam Chhudao: har level ke 1-3 ⭐ (bina madad = 3⭐), menu me level ka raasta (purane level dobara khelo), ⭐ total + 🔥 streak.
- 🔥 Aaj ka Challenge: har game me roz ek naya level (sabke liye same), streak badhti hai — roz aane ki aadat.
- 📤 Jeet ke baad "Dost ko challenge karo" (Telegram share / WhatsApp) — free promotion.
- 🎬 Animation: bottle uthkar jhuk kar rang daalti hai, saaman udkar shelf me jata hai, bachche kood kar gaadi me baithte hain, jeet par bade ⭐.
- 📺 Sirf Telegram Mini App me: free madad khatam hone par "Ad dekho = ek aur" (user khud chune). ASB Games app me ab bhi koi ad nahi.
- 🎬 Reel: bot me /reelmake → "✍️ Apni script se reel" — Hook + 1. 2. 3. steps paste karo, har step ke shabd se app ki asli screen chunti hai. Phone ab 3D me ghoomta / jhoolta hai, tap par aage jhukta hai.
- ☁ Upload site: share = WhatsApp / Telegram / Copy sheet; share link ki jhalak (title + ASB photo) WhatsApp / Telegram me.

## v16.2 — 3 naye games (unlimited), aapke 3D icons + mascot, channel posts me photo, website ke Monetag ads
- 🎮 Naye games (har level phone khud banata hai — kabhi khatam nahi): 🧪 Rang Bharo (bottle me rang sort), 🛒 Dukaan Jodo (shelf par 3 jodo, peeche ki line aage aati hai, 🔒 inaam shelf), 🚗 Jam Chhudao (gaadi nikalo, bachche apne rang ki gaadi me, stop bhara = JAM). Games list: TRUST NOTHING ke baad sabse upar. Kul 11 games.
- 🌀 Bhool Maze me aapka hero (4 disha) aur chamakta darwaza; Ek Line / Rang Shapes / Bhool Maze ke naye icon + banner; wapas = games list.
- 🎨 Mini App: 40 emoji ki jagah aapke 3D sticker icons (🎮 🎡 🏆 🔒 🚀 ✅ ❌ …). Khaali screen par aapka mascot (udaas / so raha / dhundh raha…).
- 📣 Bot channel posts ab banner photo ke saath (giveaway, drop, wheel, games, refer, leaderboard, streak, kamao). TRUST NOTHING post me game ka apna banner.
- 😂 TRUST NOTHING: maut par LOL / NOOB / OOPS / WHY?! sticker (clip me bhi).
- 🌐 Website ads (sirf browser): Monetag In-Page Push (12470719) + Vignette (12470718); website ka Sponsor button = Direct Link 12470717. Telegram Mini App me pehle wala Monetag.
- 🔏 Monetag site verify: unki sw.js lines hamari /sw.js ke upar.
- ☁ Upload site: 3D icons + hero banner (alag repo — Koyeb par Redeploy dabana hai).
- 📦 Play Store ke liye ASB Games feature graphic: static/brand/asbgames_feature.png (1024×500).

## v16.1 — Sirf Monetag ads, Telegram link ab SAAMNE khulte, Level 1 = 20 floor, Ek Line / Shapes / Maze alag games, chhote channel posts, reel me asli app
- 📺 Ads: Monetag site-verify meta (6b0e…c059) lagaya, purana meta hataya. Adsterra poori tarah band (Mini App, website, post share pages, privacy page). Telegram Mini App = Monetag (pehle jaisa). Website = Monetag website zone — Admin Panel → Ads → "🌐 Website ad (Monetag)" me code daalo (jab tak nahi daloge, website par koi ad nahi). Banner (In-Page Push) Mini App me band.
- 🔗 Mini App ke Telegram link (Channel join, Group, Support, Bot kholo, Video bot, Refer "Telegram pe share", Task / Sponsor channel, Giveaway channel) chat ko Mini App ke PEECHE kholte the (Telegram Bot API 7.0+ ka niyam) — "Back" dabane par dikhte the. Ab phone par link khulte hi app band hota hai taaki chat saamne aaye (agar Telegram khud app chhota na kare). Wapas aao (15 min) to wahi screen.
- 🧱 Overlay fix: koi bhi naya sheet / page hamesha sabse upar (peeche nahi chhupta). Full page (Creator, Reels, Games, Wheel…) khula ho aur neeche tab badle to pehle wo band hota hai.
- 🎮 TRUST NOTHING: Level 1 me phir se 20 floor (lambe wale). Har floor + checkpoint phone me save. Floor 21 se aage phone khud banata hai, 10 floor = 1 level. Purane khiladi apne floor par.
- 🎮 ASB Games: "Ek Line" (Rang Milao ke andar tha), "Rang Shapes", "Bhool Maze" (Bhool Bhulaiya ke andar tha) ab alag games, upar. Total 8 games.
- 📣 Bot channel posts chhote (3–4 line). "App download karo" hataya (alag app nahi hai) — sab Mini App. Naye posts: 🎮 ASB Games, 😂 TRUST NOTHING. Bot ka "Android app" button ab 🎮 ASB Games.
- 🎬 Reel maker: phone ke andar ab ASLI Mini App ke screenshots (tools/reel/capture.py demo data ke saath app chalata hai), ungli asli button par. Captions ab asli app jaise.

## v16 — TRUST NOTHING: lambe floor, scrolling camera, aapki photos game me, naye jaal, 🎬 fail clip · ASB Games: side menu, contest me naam, alag Privacy / Support
- 🗺 Map ab ek dibba nahi: camera aage-peeche aur upar-neeche chalta hai. Har purana floor (jo pasand tha) waisa hi rakha, uske aage naye kamre jude. Floor 1 = 173 column (pehle 30), Floor 2 = 148, baaki 65–116. Level = 5 lambe floor (pehle 20 chhote). Purane khiladi apne aage wale level par.
- 🪤 Naye jaal (photos se): lava, bijli wala paani, trapdoor, barf (phislan), ulti chalti patti + hathoda, SEEDHI se tehkhana (andhera, chalta dabba, chhupe kaante), teddy jo bhalu ban kar peechha kare, "FREE" khazana jo kaat-ta hai, sikke (ek BOMB 💣), gubbara (pakdo, upar le jaye, phat bhi jaye), gusse wala suraj (aag ke gole), chamakte gayab hote platform, toot-ta pul ("RUKO" jhooth), udta platform, chalta saaman (fridge, toilet, robot…), apni hi PARCHHAI (rukoge to pakad legi), nakli "LEVEL PAAR 🎉 … MAZAAK THA!", peechhe button dabao to aage ka darwaza (aur peechhe se patthar).
- 🚩 Checkpoint jhanda (kuch nakli 😜). 3 jaan; saari jaan gayi = wahi floor shuru se (pehle Floor 1). Boss checkpoint par thak jaata hai, speed max 7.6.
- 🎨 Har floor ki zameen + sajawat (palm, shehar, candy, jwalamukhi, barf, circus…) aapki platform photo se; khiladi ke maut ke alag chehre (jala, bijli, pichka), darr / chaunkne wale chehre.
- 🎬 Fail clip: pichhle ~10 sec ka 9:16 video (awaaz ke saath, upar logo + "Floor X · ☠ N", neeche "Tum 1 baar me paar karke dikhao!") → Share (Instagram / WhatsApp) ya Save. Maut ke baad 🎬 chamakta hai. Phone dheema ho to khud band. Camera / mic / screen record nahi.
- 💡 Hint ab jis kamre me ho uska. Bot test: saare 20 floor ke saare naye kamre + 13 floor poore (shuru se darwaze tak) paar.
- 🎮 ASB Games app: ☰ side menu — kis account se login (naam + ID) / Login / Logout, Settings (awaaz, vibration, light theme, TN clip), har game ka alag Reset (confirm ke saath), Weekly Contest Top 20, Help & Support, Privacy, Terms, Account delete, dost ko app bhejo.
- 🏆 Weekly Contest card: top 5 naam + minute + level, "Poori list", aapka number, inaam, kitna time baaki, pichhla winner. Naya `GET /api/games/contest` (60 sec cache, login nahi chahiye).
- 🐞 Fix: Game Contest Itwaar raat chalta tha jabki hafta Itwaar 00:00 se shuru hota hai — sirf ek din ka khel ginta tha. Ab Shanivaar raat 11:50 (poora hafta).
- 📄 `/games/privacy` aur `/games/support` (Play Store ke liye, ASB Games ke hisaab se — koi ad nahi, progress phone me, login optional, clip upload nahi). Sitemap me bhi.

## v15.4 — bug fix: ad bonus, aadhi raat, Reward Cards; 21 din wale users ka data saaf; Google search
- 📺 Ad bonus: ad ka "nonce" ab DB me bhi (server restart / deploy ke beech ad dekha ho tab bhi bonus milta hai). Fail ho to saaf wajah dikhti hai (ad poora nahi hua / time nikal gaya / limit).
- 🌅 Aadhi raat (IST) ke baad app apne aap naya data leta hai — purana "4/4 kaam poore" dikh kar claim mana nahi hota. Mission claim par "Naya din shuru" message.
- 🎯 Reward Cards: target se aage nikal gaye ho (beech me ginti uchhli / admin ne target badla) to bhi card milta hai. Cards page kholte hi chhoote card ban jaate hain aur aakhri (200) card ke baad ginti 0 se naya cycle.
- 🧹 21+3 din na aaye users (points expire ho chuke): purani hisaab history (21 din se purani), spin log, inbox, post views aur bhaari purane fields saaf — chhota record bachta hai (welcome / refer dobara na le sake). Wapas aate hi normal.
- 🔎 Google: title / description / OG image / canonical / schema meta, `/robots.txt`, `/sitemap.xml`.

## v15.3 — TRUST NOTHING aur mushkil, ASB Games install page, laal bindu, wallet me khazana
- 😂 TRUST NOTHING: zameen ke saare kaante ab CHHUPE rehte hain — paas aate hi nikalte hain (mazedaar line ke saath). Darwaze ke theek aage chhupa kaanta (jahan upar jagah ho) — chal kar nahi, kood kar ghuso. Level 1 me jaan wapas nahi milti (sirf 3). Hint sirf 💡 dabane par (pause me 3 maut ke baad). Har jaal har baar wahi jagah — seekh kar paar ho sakta hai (bot test: floor 1, 13–20 paar).
- 🎮 Games icon → ASB Games install page (icon, size, screenshots, "Is app ke baare me", Install button → download + ghoomta circle + install ke 3 step). Saaf likha hai ki APK seedha ASB se aata hai.
- 🔴 Laal bindu sirf jab sach me kuch baaki ho: Bonus bacha, naye Tasks, aaj ki Puzzle, Giveaway me entry baaki, Games page nahi dekha, naye Posts, check-in baaki; neeche Kamao / Profile (redeem khula). Ads par nahi.
- 💰 Wallet card me ab khazane ka dibba (coins + gift).

## v15.2 — Home saaf (har cheez ek baar), header ka (+) button, Games download theek
- 🏠 Home ab professional earning apps jaisa: 1) Wallet card (balance + redeem tak progress + Redeem / Aur kamao) 2) Daily Check-in ki 7 din patti 3) "⚡ Kamao" grid — Bonus, Tasks, Dost bulao, Video banao, Creator, Games, Puzzle, Giveaway 4) 🎬 Posts 5) Aaj ke 4 kaam, Channel goal, Squad chest.
- Hataye (do-do baar the): treasure banner, alag icon row, bade tiles, ASB Games bada banner, Puzzle card, Game Badge card, neeche ki chhoti buttons, "Roz aao: 1 free bonus…" line, FREE Bonus (video) card.
- Header: naam ke saath (+) button — dabao to Tasks / Awaaz / Notification ke icon aate hain (naam chhup jata hai), (×) dabao to andar. Naya notification ho to (+) par laal bindu.
- 🎮 Games icon: ab hamesha ASB Games APK (/dlink wala purana link Mini App par wapas le jaata tha).

## v15.1 — Posts = Reels (upload site ke posts Mini App me), Mini App me alag post banana band
- 🎬 Home par "Posts" patti (icons ke neeche) + "Sab dekho" → Reels screen: Instagram jaisa upar-neeche swipe. Har post locked; "Unlock karo · 2 min" dabao → wahi purana timer (upar patti), 2 min baad post khulti hai aur creator ko 1 view.
- Upload site: naya `GET /api/public/feed` (naye posts pehle, content locked — sirf title / naam / views / photo-link).
- Creator page me bhi "Sabki posts" (Reels). Mini App wala "Apni post daalo" / Profile ka "Meri Post" band — post sirf upload site par (server: POST_INAPP=1 se wapas chalu).
- Unlock ke "1 kaam" list se "creator post dekho" hataya.

## v15 — naya home, Creator page, Game Badge + Game Tasks, "spin" hata, payment patti, games app home
- 🏠 Home: upar bada banner (naam + balance + "Aaj ka bonus") aur 4 icon — 📤 Creator, 🎮 Games (seedha ASB Games APK download), 🎁 Bonus, 🎯 Game Tasks. Creator posts aur "Abhi mile payments" card home se hataye.
- 📤 Creator page: "Create Your Task — Earn Money" (upload site), rate: 1 view = 50 pts · 1,000 views = 50,000 pts · $5 hote hi withdraw. Creators ki posts isi ke andar. "Kaise kaam karta hai" button hata.
- 🎮 Game Badge: ASB Games me har jeeta level ginta hai (TRUST NOTHING bhi) — har 200 level par +500 pts apne aap, unlimited. 5 badge: Bronze 200 · Silver 1,000 · Gold 5,000 · Diamond 20,000 · Legend 1,00,000. Roz max 200 level gine jaate hain (env GLV_DAY_CAP / GLV_STEP / GLV_BONUS).
- 🎯 Game Tasks (roz): 5 level = 10 pts, 20 level = 30 pts, 2 alag games = 20 pts. 🏆 Weekly Contest + Top Gamers wapas (Top tab + Game Tasks + games app).
- 🎁 "spin" shabd har jagah "Bonus" (Mini App, website, bot ke message / button, bot description) — 🎡 ki jagah 🎁. /commands wahi.
- 💸 Payments ki patti header ke neeche news jaisi chalti hai.
- 🔽 Header ke icons chhupao / dikhao (▴/▾) · 150+ akshar wale lambe text 2 line me, "aur padho ▾".
- Buttons / tiles chhote, Channel goal saaf, Wallet me ladki ki jagah wallet photo, Reward Cards me Streak / Refer ke naye banner. Ad box me saaf "Sponsored" label + chamakta border.
- 👀 View (Mini App post + upload site link) tabhi ginta hai jab dekhne wale ne app me kam se kam 1 bonus liya ho aur profile kholi ho — user ko sirf "explore karo" dikhta hai.
- 🌐 Website: alag chamakta "💰 Earn Money" button + "Create Your Task, Earn Money" hissa. Website par login karte hi poora app (bina Telegram). 13+ → 18+.
- 🎮 ASB Games app ka home AHA Games jaisa: ⭐ Weekly New bada card, 🔥 Hot Games 3-column grid, Game Badge, Game Tasks, Weekly Contest.
- Upload site: link post (photo seedha upload nahi — photo ka link), kamai points me, $5 min withdraw, 21 din na khola to links hat jaate hain (kamai bachi rehti hai), asli visitor IP.
- Games APK link ab poora URL (Telegram me relative link khulta nahi tha). Bot menu se /reel hataya.

## v14.4 — naya website home, ek Login, notification wapas, TRUST NOTHING floors, safai + anti-cheat
- 🔔 Notifications: Mini App seedha kholne wale (bina /start) aur website / Google / email se naye user ab bhi "New User Joined" log me aate hain (`via 📱 Mini App` / `🌐 Website`). "Bot start / update" alert wapas chalu (v13b me chup ho gaya tha).
- 🌐 Website home naya: bada "Roz khelo. Roz jeeto." heading, photos ka dher (har 3.4 sec badalta, har baar alag), tairte chips, "Kya-kya milta hai" aamne-saamne rows, ASB Games hissa (APK download), steps, FAQ.
- 🔐 Ek hi Login button (upar kone me) → 3 tab: 👤 User (Google / Telegram / email), 📤 Publisher (Upload site login + 📢 Advertiser request form → admin ko Telegram par), 🛡 Admin. Advertiser request: `POST /api/adreq` (IP par limit, `ad_requests` collection).
- 📤 Mini App: "Kaise kaam karta hai?" creator guide 4 steps me.
- 👀 Views anti-cheat: Mini App post ka view ab server khud time ginta hai (phone ka bheja `sec` nahi maana jaata) + sirf verified user. Upload site (`?view=`) ka view tabhi ginta hai jab dekhne wala login ho: `/api/view/pass` (15 min ka signed pass) → upload site `/api/view/check` se poochhti hai. Ek user ek post = 1 view, ek user din me max 200.
- 😂 TRUST NOTHING: Level 1 = 20 floor (saare maps), 3 jaan, har 5 floor par +1 jaan, darwaza khulte hi roshni aur agla floor. Jaan khatam = wapas Floor 1. Level 2+ = 8 mushkil floor. Score sync me level ek baar me zyada nahi badh sakta (fake level band); challenge points sirf verified account ko.
- 📲 ASB Games APK `/ASB-Games.apk` se (admin `/dlink` se badal sakta hai). assetlinks pehle se sahi.
- 🧹 Safai: `static/ASB-FreeCodes.apk` (4.4 MB, route 410 deta tha), `static/get.html`, 5 bekaar photos hataye. index.html me 27 purane function body (jinko baad wala version poori tarah badal deta tha, ~18 KB) khali kiye.

## v14.3 — bot ke bug + Mini App ka saaf look
- 🔥 Daily Check-in: ab roz points milte hain (7 din ka chakkar: 5, 5, 10, 10, 15, 15, 30 pts). Pehle sirf 20/50/100 din par card milta tha, isliye log bolte the "points nahi mile". Admin: `/checkin 5 5 10 10 15 15 30`, `/checkin off`, Admin Panel → "🔥 Daily Check-in Points".
- 👥 Refer: website/app se share kiya link (`/get?ref=CODE`) code gira deta tha — ab bot ke `start=ref_<id>` par jaata hai. Dost ki shart: verify + koi bhi 3 kaam (giveaway entry, task ya alag-alag din check-in) — pehle giveaway entry zaroori thi, giveaway band ho to refer atak jaata tha.
- 📤 Creator posts: "Pakka task" views milestone inaam (100 views = spin…) band — sirf 1000 views = 60 pts. Wapas chalu: `/postrate miles on`.
- 🎨 Mini App: chhote button/akshar, naya Daily Check-in page (din wala grid), naya Dost bulao page (code, share, dost ki list), badges grid, wallet me khaali jagah aur hari line theek, ASB Games banner ka button chhota.
- 🌐 Website: Login button nahi katta, Publisher chhota, gift photo ka khaali purple hissa kata.

## v14.2 — games upgrade (screenshots wale features, purane games ke andar)
- 🌀 Bhool Bhulaiya: naya "Naye Maze" button → 4 tarah ke maze (Classic chaukor, Gol, Tikona, Chhatta), ungli se raasta, unlimited levels, har 10va BOSS, zoom.
- 🎨 Rang Milao: "✏️ Ek Line" (machhli, dil, lifafa, ghar, taara, naav, ped, batakh… phir unlimited titli-jaal) + Shapes me "🧊 3D Dabbe" board + sher/panda/penguin shapes.
- 🏹 Teer Nikalo: 6 naye janwar (sher, panda, kutta, penguin, jiraaf, vhel) + "🔥 Challenge Mode" (bahut bada board, 250–950 teer).
- 😂 TRUST NOTHING: 2 naye theme (crystal gufa, makbara), aag ke jet, latakti makdi, shaitaan boss; level 19 "Aag ka Raasta", level 20 "Makdi Gufa"; remix me aag/makdi.
- Win popup ab seedha beech me aata hai (pehle 0.4 sec baayen se khisakta tha).

# v14 — Games app me, Rang Milao Shapes, TRUST NOTHING bada update

**Mini App**
- Games ab Mini App me nahi — "ASB Games" app me (`/tn/games`). Mini App ka games card / sheet wahan bhejta hai (v12 jaisa).
- Awaaz: har tap par AudioContext jagta hai (ad ke baad / app peeche jaane ke baad chup ho jaata tha).
- Wallet / reward card ke bade shabd chhote. Advertiser tile + ad buttons: dabate hi seedha ad (koi tick / popup nahi).
- Website: login ho tab bhi pehle website ka page; "Mera account" dabao tab app.

**ASB Games (`/tn/games`)** — purane games bilkul waise hi (Rang Milao, Teer Nikalo, Dabba Jodo, Bhool Bhulaiya) + TRUST NOTHING. Bina login, bina ad, progress phone me, offline (`/tn/sw.js`).
- Rang Milao Hex alag game nahi — Rang Milao menu me "Shapes levels" (chhatta, 8, dil, 3 chhalle, do chhalle, batakh, machhli…), wahi awaaz / rang / theme. Level 1 bada board.
- Game files ke naam me version (`hex.v14-0-0.js`) — Cloudflare purani copy nahi deta. Worker cache key me `?v=` bhi.

**TRUST NOTHING**
- Jump theek: phone par chhota tap bhi ~2.8 tile (pehle 1 tile se kam uchhalta tha), daba ke rakho to 3.3.
- Level 1 naya + mushkil: bhaagta button, patthar ka peechha, kaante, chhat ka kaanta-patthar, darwaze ke paas kaante.
- Naye jaal: kaante wala patthar (Thwomp), laser, rang wale button + deewar, chamgadad, deewar pakad kar kudna, chhupa 🥚 anda.
- 6 naye level (13–18) + remix me naye tukde.
- 🎮 Buttons ki jagah / size / gehra / doori khud set karo (Menu ya Pause → Buttons).
- Awaaz: ElevenLabs wali Hindi lines (Shabash, Zabardast, Jaldi karo, Phir se…) + Asad ka funny sound pack (maut / jaal par).
- 📜 Har 10 maut par Death Certificate (share / save), 🏅 16 badge, 🔥 streak, 📅 roz ka challenge, 🎁 Mystery Box, 1/2/3 din challenge.
- Top list: Aaj / Is hafte / Sabse best. Challenge points server check karke (`/api/tn/claim`), admin: `/tnpoints 50 150 400`.


# v13 — TRUST NOTHING naya (Level Devil jaisa), sab games wapas + Rang Milao Hex, inaam wale ads, naya wallet, creator milestone, feature reels

| Kya | Detail |
|---|---|
| 😂 **TRUST NOTHING (naya)** | Poora level ek screen me, bada. Phone seedha ho to game khud tircha (CSS rotate) · ⟳ / ⛶ button se full screen + landscape lock. 12 haath se bane level: patthar wala button (peeche bhaago, 1 sec ruke to gaye), bhaagta darwaza, achanak kaante, girti chhat, jhoothe button, ulte controls, peeche se patthar, nakli zameen, phool ka jhoola, Toilet Raja boss, aari, aakhri dhokha. Phir unlimited Remix (har 5va boss). 3 maut par 💡 hint. Skins / Levels screen scroll + ⬅ Wapas. Video record hata. |
| 🎮 **Games wapas** | Hub: TRUST NOTHING card, 🔷 Rang Milao Hex (naya — chhatta, 8, dil, chidiya, machhli…, har 10va BOSS), Rang Milao, Teer Nikalo (20 nayi shakal, har 5va BOSS), Dabba Jodo + Bhool Bhulaiya (mushkil), 200+ online. Gamer task / contest / Top Gamers wapas. |
| 🎁 **Ads** | "▶ Ad" ki jagah "FREE Bonus Spin" card, tick wala popup hata. Interstitial: entry pakki hone ke baad, game kholne se pehle, wapas aane par (2 min gap + ghante ki limit). |
| 💰 **Home** | Naya wallet card, reviews swipe, creator card me naam/views + "Kaise kaam karta hai" + website link + 🏁 milestone (100/300/1000/3000/10000/25000 views) `/api/post/mile`. |
| 🌐 **Website login** | Telegram link asli button par (popup block nahi), tick hata, wapas aate / reload par login apne aap pura. |
| 🔗 **Upload-site link (?view=)** | Pehle app me 1 kaam (spin / task / entry / puzzle / post dekhna), tab view ka timer. |
| 🤖 **Bot** | Restart / slow / traffic / memory wale admin message band (`ADMIN_ALERTS_ALL=1` par wapas). /start me Games + Giveaway button. |
| 🎬 **Reel** | Day 1 / Day 2 band. `/reelmake` → feature chuno (Redeem, Entry, Refer, Spin, Daily, Games, Creator, Drops, Tasks) → animated phone demo reel + Hindi voice script + caption (`tools/reel/make_feature.py`, `feature_tpl.html`). |

# v12.2 — Asli website + login, Mini App ads wapas, Roz ki Puzzle, tez loading, TRUST NOTHING bada upgrade

| Kya | Detail |
|---|---|
| 🌐 **Website** | Browser me (login se pehle) asli website: menu, hero, "Kya-kya milta hai", ASB Games, "Shuru kaise karein", FAQ, footer + Adsterra (300x250 + native). Login sheet: Telegram (wahi account) / Google / Email. **Login ke baad poora app** (Home, Tasks, Profile, points, creator post) browser me — v11 ka gate sirf login se pehle. |
| 📢 **Ads** | Telegram Mini App = Monetag: ▶ Ad (bonus spin), Advertiser tile, auto interstitial — sab wapas. Website (browser) = Adsterra: naye key (banner `73a1…16b9`, native `436e…6f16`), tabs + post page + landing. |
| 🧩 **Roz ki Puzzle** | Home me: 3x3 tiles 1-8 lagao → +1 FREE spin (din me 1). Server board sign karta hai aur user ki saari chalein dobara chala kar check karta hai (bot ke liye mushkil), kam se kam 8 sec. |
| 🎮 **Games section** | Home me "ASB Games" card + sheet: browser me khelo / app download (`/dlink` wala link, `/api/games/dl`). |
| ⚡ **Tez loading** | `tools/cloudflare/worker.js` v2: page, photo, game files Cloudflare edge par (server so raha ho tab bhi turant), cron se server jaagta rehta hai. |
| 😂 **TRUST NOTHING** | Chalne wale dushman (sir par kudo = khatam), har level 3 star (upar ke platform / tower par), kuch level me 🔑 chaabi — darwaza band, peeche jaakar dhoondho; seedhiyan, tapu, tower; gaana (khud bana), Hindi awaaz (phone ki Hindi voice), camera smooth, kam DPR + background cache (atakna kam), video by default band. Naam "ASB Games". |

---
# v12.1 — Ads saaf (Adsterra sirf website par, Monetag chup-chaap) · TRUST NOTHING me ChatGPT wali images · Level 1 haath se bana · maut ka video share

| Kya | Detail |
|---|---|
| 📢 **Adsterra Mini App se hata** | `ADSX.ON=false`: tab / feed / post ke saare Adsterra banner band. Adsterra ab sirf website par: `/p/<id>` (bahar share hone wala post page) me ek 300x250 banner. Env: `ADSTERRA_WEB=0` (band), `ADSTERRA_WEB_KEY`, `ADSTERRA_WEB_HOST`. |
| 🤫 **Monetag chup-chaap** | App me kahin "Ad dekho" / "▶ Ad" / "Bonus spin" / "Advertiser" button nahi (wheel, home, earn, tasks se hata). Ad ke badle koi inaam nahi. Monetag in-app interstitial apne aap sahi waqt par: tab badalne par, kaam poora hone par, post band karne par — gap 2½–4½ min, 2 ad ke beech kam se kam 2 min, ghante me max 12. Game / popup / typing / post dekhte waqt kabhi nahi. |
| 🎨 **ChatGPT images game me** | `tools/tn_assets/build.py`: hari sheets -> atlas (`static/tn/a/*.webp`) + `static/tn/assets.js`. Background hari cheezon (ghaas, slime, hara jhanda) ko nahi kaat-ta — sirf kinare se juda pakka hara. Hero ke 15 pose (daudna, kudna, darna, aankh bahar, ulta udna, pichakna, jalna, current), 12 kapde (skins), jaal, pyaari-khatarnak cheezein, chalti cheezein (toilet, fridge, joota, machhli, chammach…), 10 boss, buttons + logo, 18 background (Desi Gaon, Jungle, Shehar, Registan, Bhootiya Gaon, Barf…). |
| 😂 **Level 1 haath se bana** | Desi Gaon: "Level 1 😇 bahut aasan" board → 3ra sikka phatta hai → nakli zameen (gire to zameen hansti hai) → kaatne wala phool → nakli checkpoint → mushroom aasmaan me → "SAFE HAI 👉" → aasmaan se chammach → chhupe kaante → **peeche se toilet bhaagta hai** → nakli Exit darwaza (pair nikal kar bhaagta) + udta joota + aakhri gaddha → asli darwaza. |
| 📹 **Maut ka video** | Har koshish ka chhota video (sirf game, buttons nahi; neeche "TRUST NOTHING 😂 · asbrewards.online/tn" likha). Maut ke baad "📹 Ye maut share karo" → Instagram / WhatsApp (MP4 jahan phone support kare). Menu me 📹 se on/off. Maut ka funny message ab game ke andar likha aata hai (video me bhi dikhe). Har 10 maut par "Dost ko bhejo" yaad. |

**Test:** Playwright: 25 level har hisse me draw (koi error nahi), god-mode se Level 1 aur boss Level 5 poore, maut ke baad video button aaya. Mini App JS `node --check` saaf. **Asli phone par video share test nahi hua.**

---
# v12.0 — Broadcast + /start photo theek · 📤 Creator posts · 😂 TRUST NOTHING (alag game) · ads beech me · domain taiyar

| Kya | Detail |
|---|---|
| 🐞 **Broadcast user tak nahi jata tha** | Wajah: `BOT_SILENT=1` me `/broadcast` aur App Admin Panel ka broadcast bhi chup ho jata tha (sirf log me likha aata tha). Ab `run_broadcast(..., allow_silent=True)`: admin ka bheja broadcast, update message aur drop-reminder (jo user ne khud manga) **user tak jate hain**. Bot ke apne auto nudge (streak yaad, entry yaad…) ab bhi chup. |
| 🐞 **/start par `/link` wali photo nahi aati thi** | Wajah 1: silent mode me /start fixed text bhejta tha, photo dekhta hi nahi tha. Wajah 2: `/link` ka link (`…/m/<id>`) ek web page hai — Telegram use photo nahi maanta. Ab `welcome_photo_src()` us link ki asli photo (file_id) nikalta hai. /start = photo + chhota message + "🚀 Mini App kholo". |
| 📤 **Creator posts** | Har user ki **1 live post**: title, baat, button (link), photo ya video (≤ `POST_MAX_VIDEO_S`=40 sec, 20MB). File Telegram log channel me (`/api/post/upload`), Mongo me sirf id. Link `…/p/<id>` → Telegram Mini App me post khulti hai (`/start p_<id>` / `?post=`). **View** = Mini App me 10 sec saamne rahi, 1 user = 1 view, apna view nahi (`post_views` unique). **Points** = admin rate (`POST_RATE_PTS`, default 1000 views = 100 pts), "milli-points" se hisaab — rate badle tab bhi sahi. **Safety:** post turant live; admin chat me har post "🗑 Hatao / 🚫 Post ban" ke saath; 3 report = post apne aap chhupti; 18+ / betting / loan / OTP wale shabd reject. Admin Panel (Stats) me "📤 Creator Posts": rate, on/off, list, Hatao / Live / Ban. |
| 🌐 **Website par creator login** | Telegram ke bahar gate me "📤 Creator ho?" → Telegram se login (ya Google, agar pehle jod rakha ho). Login ke baad **Creator Studio** (apni post, views, points, share link, Google jodo). Points Mini App ke wallet me. `api_google_link` ab Telegram account ko bhi Google se jodta hai; `api_google` me `existing_only`. |
| 🎮 **Mini App se games hataye** | Floating 🎮, gamer task, Top Gamers, contest card, net-gaya game popup — sab band. Koi bhi purana game button ab "😂 TRUST NOTHING — game app kholo" dikhata hai (`GAMES_APP_URL` ya `/tn/`). |
| 😂 **TRUST NOTHING** (`static/tn/`) | Alag offline game (PWA, apna service worker, ad bilkul nahi): 4 button, unlimited levels (har level naya map, 15 theme ghoomte), 26 tarah ke jaal (nakli zameen, khulta gaddha, chhupe kaante, tootta pul, gayab platform, barf, mushroom launch, hathauda, chalte platform, teer, ari, icicle, peeche se pathar, chidiya, bijli wala paani / safe hara paani, aag (kabhi nakli), kaatne wala phool, phatne wala sikka, nakli checkpoint, nakli dost, adrishya deewar, ulta control, girti deewar, bijli wala badal, gubbara, jaal ka badla, titli), har 5 level par boss, nakli Exit darwaza, mystery level, 7 skins, funny maut. ASB account (Telegram) jodo → khelne ka time Weekly Game Contest me (`/api/game/ping`), best level Top list (`/api/tn/top`). PWABuilder se APK ban sakta hai. |
| 📢 **Adsterra content ke beech** | Har tab ka banner ab 2 card ke beech (button ke theek upar / neeche nahi). Creator feed me 4 post ke baad, post ke neeche ek banner. |
| 💰 **Monetag thoda zyada** | Auto-ad gap 3–5½ min (pehle 4–7), 2 ad ke beech kam se kam 2½ min, ghante me max 10. Post dekh kar band karne par "moment" ad. Game / popup / post dekhte waqt kabhi nahi. |
| 🌐 **Domain** | `tools/cloudflare/worker.js`: asbrewards.online → bot server, up.asbrewards.online → upload site (Koyeb free par custom domain nahi lagta, isliye Cloudflare Worker). Domain active hone ke baad Koyeb env `WEBSITE_URL=https://asbrewards.online`. |

**Test:** `py_compile` + `ruff` (undefined names) saaf. Playwright (Telegram stub + mock API): gate + creator login, Creator Studio (khali / post ke saath), post form, feed, post viewer (10 sec timer), games sheet — koi JS error nahi. TRUST NOTHING: 40 level bot-playtest (koi crash nahi), god-mode se level 1 aur boss level 5 poore; mushroom launch bug pakda aur theek kiya. **Asli Telegram / MongoDB par nahi chala** (sandbox me aiogram nahi).

---
# v11.0 — Sab kuch Telegram Mini App me (app / APK hata diya)

| Kya | Detail |
|---|---|
| 📲 **App / APK / download hata** | `ASB-FreeCodes.apk` aur `get.html` delete. `/get` ab Mini App par redirect, `/ASB-FreeCodes.apk` ab 410. "App Download" card / tab / buttons, PWA manifest link, channel post ke download buttons — sab hata. |
| 🚪 **Browser / purane app ke liye gate** | Telegram ke bahar index page par sirf "Telegram me kholo" + Rules / Privacy / Terms + chhota "Staff login". Admin / publisher browser me pehle jaise (login ke baad). `?view=` unlock page alag chalta hai. |
| 💸 **Withdraw / Drop claim ab Mini App me** | Pehle Telegram ke andar "sirf app me" ka rok tha (`appOnlySheet`, `drop_app_only`). Hata diya. Withdraw screen par `PAYOUT_NOTE` dikhta hai. Drop post ka button Mini App kholta hai, claim wahin hota hai (code app me dikhta hai). |
| 🛡 **Verify ab Mini App me** | Pehle bot ke andar captcha tha. Ab `/api/verify/q` + `/api/verify/a` (signed captcha, 5 galat par 10 min lock). Sahi hone par bot jaisa hi: verified + referral credit + welcome spins. "Pehle Verify karein" wala koi bhi toast verify sheet khol deta hai. |
| 👤 **Auto-register** | User seedha Mini App khole (bot `/start` kiye bina) to account khud ban jata hai (`site_register`). |
| 🤫 **Bot chup (`BOT_SILENT=1`)** | `SilentBot` middleware: user ko koi DM nahi (nudge, reminder, broadcast, referral ping, drop alert, menu...). Bacha: (1) `/start` par ek jawab + "Mini App kholo" button, (2) channel / group / admin / staff ke message pehle jaise, (3) **paisa / code wale 1-to-1 DM** (Redeem Code, withdraw paid / reject, proof result, admin reply, winner) — ye DM bhi jate hain aur app ke 🔔 inbox me bhi save hote hain. `BOT_TX_DM=0` karo to ye sirf 🔔 me aayenge. Admin ka `/broadcast` `BOT_SILENT=1` par user tak nahi jayega. |
| 📺 **Rewarded ad: Monetag ke rules ke hisaab se** | Sirf Telegram ke andar (`inTG`). Inaam sirf jab Monetag ka `result.reward_event_type` = `"valued"` (pehle beech me band karne par bhi inaam mil jata tha — bug). Sponsor-link fallback hata diya. `ymid` = Telegram user id bheja jata hai. Button par sirf "▶ Ad"; popup me "Ye ek sponsored ad hai — Cancel kar sakte ho" (inaam ka zikr nahi). |
| 🐞 **Gate ka purana dead HTML hata** | Purana `#gate` block (Telegram-only version ka bacha hua) hata diya. |

**Test:** Playwright (Telegram mock + Monetag stub): gate, TG boot, withdraw sheet, verify (sahi / galat / re-open), valued / not_valued, wheel ad-spin, heart / hint ad, banner storage — sab pass. `SilentBot` aur verify endpoints ke alag unit test (14 + 12) pass. **Asli Telegram / MongoDB / Monetag par nahi chala.**

---
# v10.1 — Proof bug fix, banner fix, Advertiser page, chamakte Bonus buttons

| Kya | Detail |
|---|---|
| 🐞 **Proof screenshot admin tak nahi pahunchta tha** | Wajah: web-server ko `ad_proofs` collection di hi nahi gayi thi (`bot.py` ke `site_ctx["db"]` me missing) → upload `KeyError` se 500 deta tha, photo Telegram tak jaati hi nahi thi, user ko generic "dobara try karein". Ab `ad_proofs=db["ad_proofs"]` jodi. (Baaki saari collections check kar li — sirf yehi missing thi.) |
| 🐞 **Banner (Earn / Top / Games menu) khali** | Wajah: ad iframe `sandbox` me `allow-same-origin` nahi tha → ad script `localStorage` / cookie chhoote hi error (browser test me BLOCKED aaya). Ab `allow-same-origin` hai; `top-navigation` ab bhi band. Dhyan: ye iframe ab app ke origin ka hai (Home ka native banner aur Monetag SDK pehle se page me chalte hain). Wapas purana karna ho to `index.html` me `setAttribute("sandbox"` wali line se `allow-same-origin` hata do. |
| 🐞 **Naam-takraav (meri galti)** | Mera naya helper `adReward` purane `adReward(a)` (task ka reward chip) ko override kar raha tha → Tasks tab toot sakta tha. Naam `rewardedAd` kiya. |
| ✨ **Advertiser page** | Naya page `adv`: saare sponsor / direct links chamakte cards me, "ADVERTISER" label ke saath. Kholne se pehle popup: "Ye ek ad hai" + Kholo / Cancel. Koi "click karo" jaisa text nahi. Home aur Earn ke chhote "Sponsored ↗" link ki jagah ab "✨ Advertiser ✨" tile. |
| 🎁 **Chamakta Bonus button** | Wheel, Home, Earn, Tasks: button par sirf "🎁 Bonus" (chamak ke saath). Tap karne par popup me saaf likha aata hai ki ye ad hai aur poora dekhne par kya milega — ye jaan-bujhkar rakha (ad se pehle disclosure). Drops / Daily screen se ye button hata diya. Bonus Wheel tile Home / Earn me hamesha chamakta. |
| 📋 **Tasks chhote** | Shuru me sirf title + inaam + "Task dekho ▾"; tap par poora task khulta hai. |
| ⏱ **Auto-ad thoda jaldi** | 4–7 min (pehle 5–10). Kisi bhi 2 ad ke beech kam se kam 3 min, ghante me max 8 moment-ad. |

---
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
