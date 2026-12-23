# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""android/icon.png (koi bhi square tasveer, kam se kam 512x512) se app ke saare icon banata hai."""
import os
from PIL import Image
src = os.path.join(os.path.dirname(__file__), "..", "icon.png")
res = os.path.join(os.path.dirname(__file__), "..", "app", "src", "main", "res")
im = Image.open(src).convert("RGBA")
w, h = im.size; s = min(w, h)
im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
for d, z in [("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)]:
    folder = os.path.join(res, "mipmap-" + d)
    for f in os.listdir(folder):
        if f.endswith(".png"):
            im.resize((z, z), Image.LANCZOS).save(os.path.join(folder, f))
print("icons from android/icon.png:", im.size)
