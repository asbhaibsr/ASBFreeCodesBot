# ASB Games — tasveeron ki jaanch (round 19, Dec 21, 2026)

Repo me ~910 tasveerein hain (static/brand, static/tn/a, static/tn/b). Inme se ~850 kahin na kahin lagi hain. 63 abhi kahin nahi lagi. asb-games-art/out me 227 kati hui tasveerein (zyada tar pehle se repo me).

## Aapki 4 nayi tasveerein (Dec 21)
- IMG_1000077013 = jam_play_bg → Car Jam khel ki screen ka background (parking lot)
- IMG_1000077014 = jam_menu_bg → Car Jam ka apna home page
- IMG_1000077015 = bhool_bg_day → Bhool Bhulaiya home + din wale level
- IMG_1000077016 = bhool_bg_night → Bhool Bhulaiya andhere wale level
- level_ribbon abhi nahi aayi (zaroori nahi, banner bina iske bhi chalta hai)

## Jo tasveerein abhi kahin nahi lagi — inka naya kaam
| Tasveer | Kahan lagegi |
| --- | --- |
| g_3stars, g_starburst, g_trophy | Har game ki "Level Complete" screen (stars + chamak) |
| g_gear | Pause / Settings button |
| g_gift, s32cngift, s32cnchest, s32cnsack, s32cnbag | Daily gift / chest (sirf Mini App + website, games app me nahi) |
| g_bomb, s32jbmagnet, s32jbrocket | Boosters: Phal Dhamaka (bomb, rocket), Car Jam (magnet) |
| s32cnlock | Level selection me band (locked) level |
| s32cnribbon | Level banner / level complete ka ribbon (level_ribbon ki jagah) |
| s32cnstar, s32cnstack | Sikke ka icon / sikkon ka dher (dukaan) |
| s32cnsign, s32cntag | Game home par "NEW" / "POPULAR" label |
| s32wthumb | Jeet par 👍 reaction |
| ms_* (Asad mascot, 10 poses) | "How to Play" guide, jeet par ms_party, haar par ms_cry/ms_down, soch me ms_think, hint par ms_thumb |
| mz_* (11: chest, key, ghost, torch, fog, foot, glass, 3 deewar) | Maze Escape / Bhool Maze ka naya roop (candy, jhaadi, patthar ki deewar) |
| mz_logo, ln_logo, rs_logo | Bhool Maze, Ek Line, Rang Shapes ke apne home page ka logo |
| ln_dots, ln_pen, rs_blocks, rs_rotate | Ek Line aur Rang Shapes ke "How to Play" + button |
| ld_d1–ld_d6 | Ludo ka asli dice (abhi bana-hua dice dikhta hai) |
| cr_board | Carrom board ka asli photo jaisa look |
| cj_man1–4 (laal stickman) | Draw To Save / Pin Rescue ka hero (naye games) |
| cj_banner, cj_bg_fair | Bus Wale Bhaiya / mela theme ka home |
| s32bg_pkbg_beach/diwali/dojo/market | Phal Kaato ke naye level theme (beach, Diwali, dojo, bazaar) |
| asbgames_feature | Games app ka bada main banner / Play Store feature graphic |

## Pehle se lagi tasveerein jo blueprint me kaam aayengi
- ui5_* buttons: Play (hara), Next (hara), Retry (orange), Pause, Home, Hint (peela), Settings, Sound, Mute, Share, Back, Medal, Crown, Stopwatch, Target, VS — blueprint ke zyada tar buttons mil gaye.
- ic2_* (12 game icons) + bn2_* (12 banners): main home ke game cards aur bada slider.
- bgx_* (17 backgrounds): Bhool, Dabba, Jam, Rang, Dukaan, Teer (5), Rang Bharo — har game ke home/khel ka background.
- s32vh_* gaadiyan (auto, taxi, tempo, school bus, ambulance, tractor) + cj_car1–4 + Car Jam ki gaadiyan: Parking Nikalo aur Raasta Do (naye games) me seedha.
- pkx_* phal (aam, kela, amrood, jamun, litchi, chikoo + kate hue): Phal Dhamaka (match-3) ke tukde.
- badge_*, ach_*, gamer_*, gbadge_*: sirf Mini App / website (games app me rewards nahi).
- TRUST NOTHING (static/tn/a 111, tn/b 28): sab lagi hain.

## Blueprint ke 40 games me aapke 14 games kahan
| Blueprint | Aapka game (rahega) |
| --- | --- |
| 03 Bus Wale Bhaiya | Car Jam / Jam Chhudao (bus + sawari) |
| 07 Tile Master | Dukaan Jodo |
| 08 Ball Sort / 26 Color Match | Rang Bharo (bottle) — Gend Jamao naya alag game |
| 10 Water Connect | Rang Milao + Rang Shapes |
| 25 Maze Escape | Bhool Bhulaiya + Bhool Maze |
| 29 Zombie Escape (jaisa) | Chupke Chupke |
| 31 Ninja Jump / 32 Sky Runner (jaisa) | TRUST NOTHING |
| 36 Chess Master | Chess |
| 37 Ludo | ASB Ludo (naam "Ludo King" nahi) |
| (blueprint me nahi, rahenge) | Teer Nikalo, Ek Line, Dabba Jodo, Phal Kaato, Carrom |

Naye banenge: baaki ~28 games, blueprint ke 6 phase me.
