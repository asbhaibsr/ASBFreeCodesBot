# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""ASB 10K Challenge reel: python3 render.py day1.json stills hook:1.0 ... | scenes | all"""
import sys, subprocess, os, json, time
from pathlib import Path
from playwright.sync_api import sync_playwright
D = Path(__file__).resolve().parent
FPS = 30
DAYF = D / sys.argv[1]; DATA = json.load(open(DAYF, encoding="utf-8")); TAG = DAYF.stem
tpl = (D / DATA.get("tpl", "stage_tpl.html")).read_text(encoding="utf-8")
(D / "stage.html").write_text(tpl.replace("/*__DATA__*/{}", json.dumps(DATA, ensure_ascii=False)), encoding="utf-8")
def open_stage(p):
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--allow-file-access-from-files", "--no-sandbox"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.goto((D / "stage.html").as_uri()); pg.evaluate("READY"); return b, pg, errs
def stills(pairs):
    out = D / "stills"; out.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b, pg, errs = open_stage(p); ids = {s["id"]: k for k, s in enumerate(DATA["scenes"])}
        for sid, t in pairs:
            pg.evaluate("([i,t])=>R(i,t)", [ids[sid], t]); pg.wait_for_timeout(40)
            pg.screenshot(path=str(out / f"{TAG}_{sid}_{t:.2f}.jpg"), type="jpeg", quality=85)
        print("errors:", errs[:5]); b.close()
def scenes():
    parts = D / "parts" / TAG; parts.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b, pg, errs = open_stage(p)
        for i, s in enumerate(DATA["scenes"]):
            n = round(s["d"] * FPS); tmp = parts / f"s{i:02d}.tmp.mp4"; fin = parts / f"s{i:02d}.mp4"
            ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                                   "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS), str(tmp)], stdin=subprocess.PIPE)
            t0 = time.time()
            for f in range(n):
                pg.evaluate("([i,t])=>R(i,t)", [i, f / FPS]); ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
            ff.stdin.close(); rc = ff.wait()
            if rc == 0: os.replace(tmp, fin)
            print(f"scene {i} {s['id']}: {n} frames rc={rc} {time.time()-t0:.0f}s", flush=True)
        print("errors:", errs[:5]); b.close()
    with open(parts / "list.txt", "w") as f:
        for i in range(len(DATA["scenes"])): f.write(f"file 's{i:02d}.mp4'\n")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(parts / "list.txt"), "-c", "copy", str(D / f"{TAG}_video.mp4")], check=True)
if __name__ == "__main__":
    cmd = sys.argv[2]
    if cmd == "stills": stills([(a.split(":")[0], float(a.split(":")[1])) for a in sys.argv[3:]])
    elif cmd == "scenes": scenes()
