<div align="center">

# 🎁 ASB Rewards · Free Codes Bot

**Telegram Bot + Mini App + Website + ASB Games**

Roz free points, giveaway, redeem code drops, refer + commission, tyohaar events aur games — sab ek jagah.

*Telegram rewards bot + Mini App: daily bonus, giveaways, Google Play redeem codes, referral, festival events, mining and HTML5 games.*

[![Bot](https://img.shields.io/badge/Telegram-@ASBFreeCodesBot-26A5E4?logo=telegram&logoColor=white)](https://t.me/ASBFreeCodesBot)
[![Owner](https://img.shields.io/badge/Owner-@asbhaibsr-7c5cff?logo=telegram&logoColor=white)](https://t.me/asbhaibsr)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![aiogram](https://img.shields.io/badge/aiogram-3-2CA5E0)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/License-All%20rights%20reserved-red)
![Version](https://img.shields.io/badge/Version-0-ffc83d)

</div>

> [!IMPORTANT]
> **© Copyright by - @asbhaibsr · All rights reserved.** Code dekh kar seekh sakte ho aur **idea** le sakte ho — par code, design,
> tasveerein copy / deploy / bechna mana hai ([LICENSE](LICENSE)). Apna code, apna design, apna naam.

> [!TIP]
> **🛒 Ye bot / Mini App apne liye chahiye?** Likhit license + setup ke liye Telegram par baat karein: **[t.me/asbhaibsr](https://t.me/asbhaibsr)**

| ✨ Kya hai | |
|---|---|
| 🎡 Bonus Wheel, Daily Check-in, Aaj ka Khazana | 💸 UPI / Bank / Google Play withdraw |
| 🎁 Giveaway + free redeem code drops | 👥 Refer + har dost ki kamai par commission |
| 🎮 ASB Games (14 games) + TRUST NOTHING | 📺 Monetag ads, admin panel, fraud check |
| 🎉 Tyohaar events (Eid, Holi, Diwali, Republic Day…) + 📰 posters | ⛏ Khadaan (mining) + 🎁 Free Recharge giveaway |

**Stack:** Python 3.12 · aiogram 3 · MongoDB Atlas · aiohttp (website + Mini App ek hi server par, `$PORT`)

<details>
<summary><b>👤 User commands</b> (tap karke kholo)</summary>

```text
/start      Bot shuru karo / menu
/menu       Main menu
/app        Mini App kholo
/daily      Daily check-in bonus
/aaj        Aaj ke Khazana ke kaam
/kamai      Points kaise milte hain, paise kaise nikalte hain
/code       Redeem / giveaway code daalo
/refer      Apna invite link + mere dost
/wallet     Balance aur withdraw
/top        Leaderboard
/winners    Pichle winners (proof)
/giveaway   Chalu giveaway
/squad      Squad (team)
/help       Madad
/faq        Aam sawal
/about      Bot ke baare me
/support    Support se baat
/cancel     Chalu kaam band karo
```
</details>

<details>
<summary><b>👑 Admin commands</b></summary>

```text
/admin       Admin panel
/dash        Dashboard (users, kamai, aaj ka haal)
/funnel      Naye user kahan tak pahunche
/user 123    Kisi user ki poori jaankari
/hisaab 123  Kisi user ke points ka hisaab
/balance 123 Balance dekho
/adjust      Balance badlo (+ / -)
/refs 123    Kisi ke refer
/dupok 123   Ek phone par do account — allow karo
/ban 123     Ban      ·   /unban 123   Unban
/deleteuser  User hatao
/givespin    Kisi ko spin do
/ads         Monetag ads settings (inapp / banner / links / tag)
/adcheck     Ads aa rahe hain ya nahi — din ke hisaab se ginti
/boost 2 3   Bonus Points Hour (2x, 3 ghante) · /boost off
/autodrop    Roz ka points drop
/khazana     Aaj ka Khazana settings
/checkin     Check-in points
/postrate 60 Creator post views ka rate
/tnpoints    TRUST NOTHING challenge points
/budget      Hafte ka inaam budget
/goal        Goal settings
/autopost    Channel auto post
/updatemsg   Update message bhejo
/aiinfo      AI Madad ko nayi jaankari
/explore     Explore task
/dlink       App download link
/reel        Reel banao  ·  /reelmake
/errors      Bot ki aakhri galtiyan · /errors clear
```
</details>

<details>
<summary><b>🔑 Zaroori settings (env)</b></summary>

```env
BOT_TOKEN=123456:ABC...           # BotFather se
MONGO_URI=mongodb+srv://...       # MongoDB Atlas (Network Access: 0.0.0.0/0)
ADMIN_ID=123456789                # aapka Telegram ID
WEBSITE_URL=https://your-app-url  # deploy ke baad mila URL (Mini App yahi kholega)
PORT=8000
```
Baaki sab optional hain — poori list [.env.example](.env.example) me.
</details>

<details>
<summary><b>🚀 Deploy — Koyeb (free, recommended)</b></summary>

1. [koyeb.com](https://www.koyeb.com) → **Create Service** → **GitHub** → ye repo chuno.
2. Builder: **Dockerfile** · Port: **8000** · Health check: **`/health`**
3. **Environment variables** me upar wali settings daalo → **Deploy**.
4. Service ka URL copy karke `WEBSITE_URL` me daalo → **Redeploy**.
5. BotFather → `/setmenubutton` → wahi URL (Mini App button).
</details>

<details>
<summary><b>🚀 Deploy — Render (free)</b></summary>

1. [render.com](https://render.com) → **New → Web Service** → repo chuno.
2. Runtime: **Docker** · Health check path: **`/health`**
3. Env vars daalo → **Create Web Service**. URL ko `WEBSITE_URL` me daalo.

> Free plan 15 min bina traffic ke so jaata hai (bot bhi ruk jaata hai). 24x7 ke liye paid plan ya VPS lo.
</details>

<details>
<summary><b>🖥 Deploy — VPS (Ubuntu · Oracle Cloud free / koi bhi)</b></summary>

**Docker se (aasaan):**
```bash
sudo apt update && sudo apt install -y docker.io git
git clone https://github.com/asbhaibsr/ASBFreeCodesBot.git && cd ASBFreeCodesBot
cp .env.example .env && nano .env          # settings bharo
sudo docker build -t asbbot .
sudo docker run -d --name asbbot --restart always --env-file .env -p 80:8000 asbbot
```

**Bina Docker (systemd):**
```bash
sudo apt update && sudo apt install -y python3 python3-venv git
git clone https://github.com/asbhaibsr/ASBFreeCodesBot.git && cd ASBFreeCodesBot
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
cp .env.example .env && nano .env
sudo tee /etc/systemd/system/asbbot.service >/dev/null <<EOF
[Unit]
Description=ASB Bot
After=network.target
[Service]
WorkingDirectory=$PWD
EnvironmentFile=$PWD/.env
ExecStart=$PWD/.venv/bin/python bot.py
Restart=always
[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload && sudo systemctl enable --now asbbot
```
Log dekhne ke liye: `sudo journalctl -u asbbot -f` · Update: `git pull && sudo systemctl restart asbbot`
</details>

<details>
<summary><b>🧪 Local chalao (apne PC par)</b></summary>

```bash
pip install -r requirements.txt
cp .env.example .env   # settings bharo
python bot.py          # website: http://localhost:8000
```
</details>

📜 Saare badlav: **[CHANGES.md](CHANGES.md)** · Baaki kaam: **[PENDING.md](PENDING.md)**

<div align="center">

**© Copyright by - @asbhaibsr** · All rights reserved · [Telegram par baat karein](https://t.me/asbhaibsr)

</div>
