# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""Sprite sheet (green bg) -> 10 transparent poses, same scale, feet aligned on one baseline, body centred."""
import numpy as np, json
from PIL import Image
from scipy import ndimage
im = np.asarray(Image.open("src/sheet.png").convert("RGB")).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
spill = g - np.maximum(r, b)                      # kitna "hara" hai
alpha = np.clip(1.0 - (spill - 40) / 90.0, 0, 1)  # pura hara = 0, character = 1, kinare = beech
alpha[(g > 200) & (r < 90) & (b < 90)] = 0
# despill: kinaron se hari chhaya hatao
g2 = np.where(spill > 0, np.maximum(r, b) + np.clip(spill, 0, 0) , g)
out = np.dstack([r, np.minimum(g, np.maximum(r, b) + 8), b, alpha * 255]).astype(np.uint8)
mask = alpha > 0.5
lab, n = ndimage.label(mask)
objs = ndimage.find_objects(lab)
sizes = ndimage.sum(mask, lab, range(1, n + 1))
H, W = mask.shape
cells = {}
for i, sl in enumerate(objs):
    if sizes[i] < 400: continue
    ys, xs = sl
    cy, cx = (ys.start + ys.stop) / 2, (xs.start + xs.stop) / 2
    # body ka centre (pairon ke hisaab se) se cell
    col, row = int(min(4, max(0, ((xs.start + xs.stop) / 2) // (W / 5)))), int(cy // (H / 2))
    cells.setdefault((row, col), []).append(i + 1)
print("components per cell:", {k: len(v) for k, v in sorted(cells.items())})
poses = []
for row in range(2):
    for col in range(5):
        ids = cells.get((row, col), [])
        m = np.isin(lab, ids)
        ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        # pairon ka centre: neeche ke 8% hisse me sabse left/right pixels
        fy = int(y1 - (y1 - y0) * 0.08)
        fx = np.where(m[fy:y1].any(axis=0))[0]
        foot_cx = (fx.min() + fx.max()) / 2
        crop = out[y0:y1, x0:x1].copy()
        crop[..., 3] = np.where(m[y0:y1, x0:x1] | (alpha[y0:y1, x0:x1] > 0.02), crop[..., 3], 0)
        # sirf apne components (padosi ka kuch na aaye)
        keep = ndimage.binary_dilation(m[y0:y1, x0:x1], iterations=2)
        crop[..., 3] = np.where(keep, crop[..., 3], 0)
        poses.append({"img": Image.fromarray(crop, "RGBA"), "foot": foot_cx - x0, "h": y1 - y0, "w": x1 - x0, "bottom": y1})
# ek hi canvas size me rakho: feet same baseline, body centre same x
L = max(int(p["foot"]) for p in poses) + 20; R = max(int(p["w"] - p["foot"]) for p in poses) + 20
T = max(p["h"] for p in poses) + 10
names = ["idle", "talk", "wave", "look", "point", "celebrate", "laugh", "cry", "angry", "shock"]
meta = {}
for nm, p in zip(names, poses):
    cv = Image.new("RGBA", (L + R, T), (0, 0, 0, 0))
    cv.paste(p["img"], (int(L - p["foot"]), T - p["h"]), p["img"])
    cv.save(f"pose_{nm}.png"); meta[nm] = cv.size
print(meta)
# preview on purple
prev = Image.new("RGBA", ((L + R) * 5, T * 2), (40, 20, 90, 255))
for i, nm in enumerate(names):
    pi = Image.open(f"pose_{nm}.png"); prev.alpha_composite(pi, ((i % 5) * (L + R), (i // 5) * T))
prev.convert("RGB").save("poses_preview.jpg", quality=88)
