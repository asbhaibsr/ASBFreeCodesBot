# Copyright by - @asbhaibsr · All rights reserved.
"""/start welcome animation banata hai: welcome_anim.html → static/brand/welcome.mp4 (960x540, 4 sec loop, bina awaaz).
Chalao:  python3 tools/welcome/make.py   (Chrome + ffmpeg chahiye; CHROME=/path/chrome se Chrome badlo)"""
import os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
D = Path(__file__).resolve().parent; OUT = D.parent.parent / "static" / "brand" / "welcome.mp4"; FPS = 30; SEC = 4.0
tmp = OUT.with_suffix(".tmp.mp4")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--allow-file-access-from-files", "--no-sandbox"])
    pg = b.new_page(viewport={"width": 960, "height": 540}, device_scale_factor=1)
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto((D / "welcome_anim.html").as_uri()); pg.evaluate("READY")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-", "-an",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", "-profile:v", "main", "-movflags", "+faststart", str(tmp)], stdin=subprocess.PIPE)
    for f in range(int(SEC * FPS)):
        pg.evaluate("t=>R(t)", f / FPS); ff.stdin.write(pg.screenshot(type="jpeg", quality=93))
    ff.stdin.close(); rc = ff.wait(); b.close()
if rc or errs:
    sys.exit(f"fail rc={rc} errs={errs[:3]}")
os.replace(tmp, OUT); print("ok", OUT, OUT.stat().st_size)
