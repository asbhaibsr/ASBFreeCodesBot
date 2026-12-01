# ASB Free Codes — App setup (Hinglish, step by step)

## 1) Server update (Koyeb)
1. GitHub repo me ye files replace karo: `bot.py`, `site_app.py`, `static/index.html`, `Dockerfile`.
2. Ye NAYI add karo: `app_api.py`, `android-app/` folder, `.github/workflows/build-aab.yml`, `SETUP_APP.md`.
3. (Optional) Koyeb env: `APP_SECRET` = koi lamba random text, `CONTACT_EMAIL` = aapki email.
4. Koyeb redeploy karo. Naye DB collections apne aap ban jate hain.
5. Check: `https://AAPKA-URL/privacy` khule. Bot me admin se `/dlink` bhejo (abhi khaali = "Coming soon").

## 2) Android AAB banana (GitHub me, phone se ho jata hai)
1. Repo → Settings → Secrets and variables → Actions → New repository secret:
   - `APP_URL` = aapki Koyeb website ka URL (https://… poora)
   - `KEY_PASS` = koi password (6+ akshar, yaad rakho)
2. Actions tab → **Build Play Store AAB** → Run workflow (10-15 min).
3. Khatam hone par Artifacts: `ASB-Free-Codes-release` (.aab Play ke liye, .apk phone par test) aur `upload-keystore-BACKUP` (safe jagah rakho, kisi ko mat do).
4. Package name: `com.asbfreecodes.app` (purana PWABuilder package use nahi hoga).

## 3) Play Console
- Naya app → package `com.asbfreecodes.app`, .aab upload.
- Privacy policy URL: `APP_URL/privacy` · Account delete URL: `APP_URL/delete-account` · Terms: `APP_URL/terms`
- Naya personal account ho to production se pehle closed test: 12 testers, 14 din.
- Data safety: name, user ID, device/ad ID (ads lagane par), koi payment/card data nahi. Target audience 18+.
- Play link milte hi bot me: `/dlink https://play.google.com/store/apps/details?id=com.asbfreecodes.app`

## 4) Kaise chalta hai
- App ek asli app hai (icon, loading screen, login). Andar aapki hi website kholti hai, isliye har server update app me turant dikhta hai (naya AAB nahi chahiye).
- Login: Telegram se (bot me START, OTP nahi) ya username+password. Telegram login se purana poora data aa jata hai.
- Telegram Mini App me ab sirf Entry/Drop/Refer; baaki sab par "App download karo" page.
- Profile me: Publisher panel (sponsor/task/ad request, aapko Telegram par alert), Admin panel (requests approve/reject), Privacy, Terms, Logout, Delete account.

## 5) Abhi NAHI hua (agle chat me)
- Admin panel se ads/tasks/codes/drops add karna (abhi bot ke admin panel se) · Push notification (Firebase `google-services.json` chahiye) · AdMob ads (aapki AdMob ID chahiye) · Bot me refer rule "3 entry, channel join nahi" · Play ke liye gradle build yahan test nahi ho saka (GitHub par pehli run me error aaye to log bhejo).
