# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""TRUST NOTHING: ChatGPT ki hari (green screen) sheets -> game ke atlas (webp) + assets.js

python tools/tn_assets/build.py SRC_FOLDER
SRC_FOLDER me ye files (naam yahi rakho):
  hero.png skins.png traps.png cute.png funnyA.png funnyB.png bosses.png ui.png      (hara #00FF00 background, grid me)
  bg1.png bg2.png bg3.png                                                            (2x3 background panels)
Output: static/tn/a/*.webp + static/tn/assets.js
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "static", "tn", "a")

# naam: (file, har row me kitne item, item ke naam, atlas me height px)
SHEETS = {
    "hero": ("hero.png", [5, 5, 5], "idle run1 run2 run3 run4 jump fall crouch scared pop fly squash burnt zap win", 128),
    "skins": ("skins.png", [4, 4, 4], "red ninja bluecap king ghost pinkcap astro cape chef pirate doctor cricket", 128),
    "traps": ("traps.png", [5, 5, 5], "grass trapdoor spikes crumble glow ice metal bridge spring strip hammer stairs lava epool gpool", 96),
    "cute": ("cute.png", [5, 5, 6], "flower flowerbite mush coin coinboom balloon butterfly chest sun rainbow teddy bigteddy door2 chair2 flagg flagr", 96),
    "funa": ("funnyA.png", [5, 5], "toilet banana door eye laughground stairs shoe sofa statue fridge", 128),
    "funb": ("funnyB.png", [5, 5], "egg fish fan chair spoon bed tv hand robot bin", 128),
    "boss": ("bosses.png", [5, 5], "banana toilet eye frog fridge rat flymon fakefriend hydra copycat", 200),
    "ui": ("ui.png", [5, 5, 5], "bl br bu bd pause skull star trophy lock boom dust spark splash bubble logo", 128),
}
BG = [("bg1.png", "hvillage jtemple desert snow citynight castle"),
      ("bg2.png", "village haunted jungle canyon cityday sky"),
      ("bg3.png", "village2 jtemple2 desert2 snow2 citynight2 castle2")]


def key_green(rgb):
    """Sirf asli hara background hatao: kinare se juda pakka hara (+ haath-pair ke beech ke bade hare khane).
    Cheezon ke andar ka hara (ghaas, slime, hara jhanda) bacha rehta hai — kyunki wo kaali outline ke andar band hai."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    pure = (g > 232) & (r < 35) & (b < 40)
    lab, n = ndimage.label(pure)
    H, W = pure.shape
    keep = np.zeros(n + 1, bool)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    keep[edge] = True
    sizes = ndimage.sum(pure, lab, range(n + 1))
    keep[sizes >= 400] = True
    keep[0] = False
    bg = keep[lab]
    # pair ke neeche ki hari parchhai (shadow) bhi background — sirf jo background se chhoo rahi ho
    s = g - np.maximum(r, b)
    shade = (s > 90) & (r < 80) & (b < 80) & ~bg
    lab2, n2 = ndimage.label(shade)
    if n2:
        touch = np.unique(lab2[ndimage.binary_dilation(bg, iterations=1) & shade])
        bg |= np.isin(lab2, touch[touch > 0])
    band = ndimage.binary_dilation(bg, iterations=2) & ~bg
    s = g - np.maximum(r, b)
    alpha = np.ones(pure.shape, np.float32)
    alpha[bg] = 0
    alpha[band] = np.clip(1 - s[band] / 245, 0, 1)
    g2 = np.where(band, np.minimum(g, np.maximum(r, b) + 4), g)
    return np.dstack([r, g2, b]), alpha


def cut_sheet(path, rows):
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    H, W, _ = rgb.shape
    rgb, alpha = key_green(rgb)
    mask = ndimage.binary_opening(alpha > 0.5, iterations=1)
    lab, n = ndimage.label(ndimage.binary_closing(mask, iterations=3))
    lab = np.where(mask, lab, 0)
    objs = ndimage.find_objects(lab)
    sizes = ndimage.sum(mask, lab, range(1, n + 1))
    cells = {}
    nrows = len(rows)
    for i, sl in enumerate(objs):
        if sl is None or sizes[i] < 40:
            continue
        cy = (sl[0].start + sl[0].stop) / 2
        cx = (sl[1].start + sl[1].stop) / 2
        ri = min(nrows - 1, int(cy / H * nrows))
        ci = min(rows[ri] - 1, int(cx / W * rows[ri]))
        cells.setdefault((ri, ci), []).append(i + 1)
    out = []
    for ri, nc in enumerate(rows):
        for ci in range(nc):
            ids = cells.get((ri, ci), [])
            if not ids:
                out.append(None)
                continue
            m = np.isin(lab, ids)
            ys, xs = np.where(m)
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            a = (alpha[y0:y1, x0:x1] * m[y0:y1, x0:x1]).clip(0, 1)
            # aas-paas ke halki chhaya wale pixel bhi lo (anti-alias) par sirf is cell ke
            a = np.maximum(a, alpha[y0:y1, x0:x1] * ndimage.binary_dilation(m[y0:y1, x0:x1], iterations=2))
            img = np.dstack([rgb[y0:y1, x0:x1], a * 255]).clip(0, 255).astype(np.uint8)
            out.append(Image.fromarray(img, "RGBA"))
    return out


def pack(items):
    """Shelf packing: [(name, img)] -> atlas, frames {name: [x,y,w,h]}"""
    W = 1024
    x = y = rowh = 0
    pos = []
    for name, im in items:
        if x + im.width > W:
            x, y, rowh = 0, y + rowh + 2, 0
        pos.append((name, x, y, im))
        x += im.width + 2
        rowh = max(rowh, im.height)
    atlas = Image.new("RGBA", (W, y + rowh), (0, 0, 0, 0))
    frames = {}
    for name, px, py, im in pos:
        atlas.paste(im, (px, py))
        frames[name] = [px, py, im.width, im.height]
    return atlas, frames


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(OUT, exist_ok=True)
    manifest = {"atlas": {}, "bg": {}}
    for key, (fn, rows, names, th) in SHEETS.items():
        p = os.path.join(src, fn)
        if not os.path.isfile(p):
            print("skip", fn)
            continue
        names = names.split()
        imgs = cut_sheet(p, rows)
        items = []
        # ek sheet ke sab frame ek hi scale par (hero ke frames ka size aapas me sahi rahe)
        ref = max((im.height for im in imgs if im is not None), default=1)
        for name, im in zip(names, imgs):
            if im is None or name.startswith("_"):
                continue
            k = th / ref if key in ("hero",) else th / im.height
            if key == "ui" and name == "logo":
                k = 220 / im.height
            im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
            items.append((name, im))
        atlas, frames = pack(items)
        atlas.save(os.path.join(OUT, f"{key}.webp"), "WEBP", quality=88, method=6)
        manifest["atlas"][key] = {"src": f"a/{key}.webp", "f": frames}
        print(key, len(frames), atlas.size)
    for fn, names in BG:
        p = os.path.join(src, fn)
        if not os.path.isfile(p):
            continue
        im = Image.open(p).convert("RGB")
        W, H = im.size
        pw, ph = W / 2, H / 3
        for i, name in enumerate(names.split()):
            c, r = i % 2, i // 2
            box = (round(c * pw + 6), round(r * ph + 6), round((c + 1) * pw - 6), round((r + 1) * ph - 6))
            panel = im.crop(box)
            panel.save(os.path.join(OUT, f"bg_{name}.webp"), "WEBP", quality=80, method=6)
            manifest["bg"][name] = {"src": f"a/bg_{name}.webp", "w": panel.width, "h": panel.height}
        print("bg", fn)
    js = "self.TN_ASSETS=" + json.dumps(manifest, separators=(",", ":")) + ";\n"
    open(os.path.join(ROOT, "static", "tn", "assets.js"), "w").write(js)
    print("ok")


if __name__ == "__main__":
    main()
