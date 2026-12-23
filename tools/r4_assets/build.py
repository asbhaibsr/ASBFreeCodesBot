# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""Round 4 (v18): Asad ki ChatGPT images (transparent PNG) -> game atlases (webp) + frame maps.

python tools/r4_assets/build.py SRC_FOLDER
SRC_FOLDER me prompts_round4.md ke naam wali files: TN-1.png ... TN-31.png, BH-1.png, BH-2.png, TEER-1.png, TEER-2.png,
DB-1.png, DB-2.png, DK-1.png, DK-2.png, DK-3.png, RB-1.png
Output: static/tn/a/*.webp + static/tn/assets4.js, static/brand/at_*.webp + tools/r4_assets/frames.json
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TN = os.path.join(ROOT, "static", "tn", "a")
BR = os.path.join(ROOT, "static", "brand")
S = lambda s: s.split()

# atlas: (out folder, [(file, cols, rows, names)], scale)   — ek scale poori sheet ke liye (aapas me size sahi rahe)
TN_SHEETS = {
    "hero4": ([("TN-1", 4, 4, S("idle idle2 bored watch run1 run2 run3 run4 crouchj rise flip fall land crouch slide ladder")),
               ("TN-2", 4, 4, S("punch0 punch kick sweep superp push throw shield hit dizzy pancake burnt ghost zap win dance"))], .55),
    "robo4": ([("TN-3", 4, 4, S("hover fly wave point bulb warn scan ball shield heal key heart laugh scared sleep broken"))], .42),
    "goon4": ([("TN-4", 4, 4, S("g_idle g_punch g_dizzy g_ko l_idle l_swing l_throw l_hit d_idle d_swing d_rope d_hit t_run t_run2 b_idle b_charge"))], .5),
    "troll4": ([("TN-5", 4, 4, S("banana toilet eye fridge rat frog door statue shadow slipper sofa fan flower teddy icecream coin"))], .42),
    "boss4": ([("TN-6", 2, 2, S("daku fridge eye auto"))], .55),
    "help4": ([("TN-7", 4, 4, S("braid_key braid_wave clg_map clg_thumb dadi chai police doctor farmer kid shop mech beard grumpy dog cow"))], .45),
    "bld4": ([("TN-8", 3, 2, S("hut brick house2 apart shop haveli"))], .62),
    "int4": ([("TN-9", 4, 4, S("w_brick w_plaster w_wood w_stone win_day win_night door door_open stairs ladder rail roof pipe bulb clock frame"))], .45),
    "furn4": ([("TN-11", 4, 4, S("sofa bed almirah fridge tv dining chair matka stove books safe carpet lamp mirror cooler charpai"))], .42),
    "prop4": ([("TN-12", 4, 4, S("well cart hay pump chulha sacks banyan mango fence gate scarecrow buffalo sign pots fire bridge"))], .45),
    "veh4": ([("TN-13", 4, 3, S("car taxi police jeep tractor truck bike cycle ambulance bus auto erick"))], .45),
    "sky4": ([("TN-15", 4, 3, S("cloud1 cloud2 cloud3 rain birds kite balloon plane sun moon rainbow star"))], .4),
    "gnd4": ([("TN-22", 4, 4, S("vl vm vr vf cl cm cr cf jl jm jr jf sl sm sr sf")),
              ("TN-23", 4, 4, S("dl dm dr df hl hm hr hf p_wood p_stone p_cloud p_metal fake roof plank water"))], .42),
    "trap4": ([("TN-24", 4, 4, S("grass crack break flag mouthdoor uglydoor redbtn greybtn tree bridge bridge2 spring spikes peel laser glass"))], .42),
    "item4": ([("TN-25", 4, 4, S("coin gem heart key chest chest_open mimic bag laddoo medkit map bomb flag star lock magnet"))], .4),
    "fx4": ([("TN-26", 4, 4, S("dust ring sparkle flash boom impact speed heal shield smoke confetti beam splash fire zap wisp"))], .4),
    "btn4": ([("TN-27", 4, 4, S("left right jump punch kick slide power pause back home restart hint sound mute settings map"))], .42),
    "hud4": ([("TN-28", 4, 4, S("heart heart0 coin skull barl barm barr face flag lock key star panel cert timer bubble"))], .45),
    "card4": ([("TN-29", 5, 2, S("double shield magnet slow superp dash heal xray ghost giant"))], .5),
}
BR_SHEETS = {
    "bh4": ([("BH-2", 4, 4, S("hedge stone sand grass hu hd hl hr portal key coin foot ghost ghost2 torch arrow"))], .5),
    "teer4": ([("TEER-1", 4, 3, S("head_w head_r head_b head_g tube corner tail dot combo spark heart heart2"))], .5),
    "db4": ([("DB-1", 8, 3, S("b0 b1 b2 b3 b4 b5 b6 b7 g0 g1 g2 g3 g4 g5 g6 g7 empty beamh beamv burst spark crown trophy flame"))], .6),
    "dk4": ([("DK-2", 4, 3, S("wood glass fridge gold chain shutter ice crate trolley basket sparkle star"))], .5),
    "dkg4": ([("DK-3", 5, 4, S("pizza burger popcorn soda choco honey pickle bread eggs paste soap shampoo duck robot train top phones watch bag bottle"))], .42),
}
# poori tasveer wale background: (file, split cols, rows, names, max width)
BGS = [("TN-10", 2, 2, S("in_kitchen in_bedroom in_shop in_cave"), TN, 1100),
       ("TN-14", 2, 2, S("sky_day sky_sunset sky_night sky_storm"), TN, 1100),
       ("TN-30", 1, 1, ["start4"], TN, 900), ("TN-31", 1, 1, ["map4"], TN, 900),
       ("BH-1", 2, 1, S("bgx_bhool4 bgx_bhool4n"), BR, 720), ("TEER-2", 2, 2, S("bgx_teer4a bgx_teer4b bgx_teer4c bgx_teer4d"), BR, 720),
       ("DB-2", 1, 1, ["bgx_dabba4"], BR, 820), ("DK-1", 1, 1, ["bgx_shelf4"], BR, 820), ("RB-1", 1, 1, ["bgx_water4"], BR, 820)]
WORLDS = [("TN-16", "gaon"), ("TN-17", "shehar"), ("TN-18", "jungle"), ("TN-19", "haveli"), ("TN-20", "baraf"), ("TN-21", "registan")]


FLOOR = {"TN-26": 90}   # is sheet me halki dhundh (haze) — use hatao


def rgba(path):
    a = np.asarray(Image.open(path).convert("RGBA")).copy()
    fl = FLOOR.get(os.path.basename(path)[:-4])
    if fl:
        al = a[..., 3].astype(np.float32)
        a[..., 3] = np.clip((al - fl) * 255 / (255 - fl), 0, 255).astype(np.uint8)
    return a


def cut(path, cols, rows):
    """har khane (cell) ka tukda. Har tukda (component) us khane ka jisme uska zyada hissa ho;
    jo tukda do khano me bada hissa rakhe (do cheezein judi hui), use khane ki lakeer par kaat do."""
    a = rgba(path)
    H, W = a.shape[:2]
    mask = a[..., 3] > 24
    lab, n = ndimage.label(ndimage.binary_dilation(mask, iterations=2))
    lab = np.where(mask, lab, 0)
    cw, ch = W / cols, H / rows
    gy = np.minimum(rows - 1, (np.arange(H) // ch).astype(int))
    gx = np.minimum(cols - 1, (np.arange(W) // cw).astype(int))
    cell = gy[:, None] * cols + gx[None, :]
    # har component x har cell ka area
    idx = lab[mask]
    cc = cell[mask]
    tab = np.zeros((n + 1, rows * cols), np.int64)
    np.add.at(tab, (idx, cc), 1)
    tot = tab.sum(1)
    own = np.full((H, W), -1, np.int64)
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        if sl is None or tot[i] < 30:
            continue
        srt = np.sort(tab[i])[::-1]
        m = lab[sl] == i
        o = own[sl]
        if srt[1] > 0.06 * tot[i] and srt[1] > 300:   # judi hui cheezein: grid se kaato
            o[m] = cell[sl][m]
        else:
            o[m] = int(tab[i].argmax())
    out = []
    for k in range(rows * cols):
        m = own == k
        if not m.any():
            out.append(None)
            continue
        ys, xs = np.nonzero(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        sub = a[y0:y1, x0:x1].copy()
        sub[..., 3] = np.where(m[y0:y1, x0:x1], sub[..., 3], 0)
        out.append(Image.fromarray(sub))
    return out


def pack(items, maxw=2048, pad=2):
    """shelf packing -> (atlas image, {name: [x,y,w,h]})"""
    items = sorted(items, key=lambda t: -t[1].size[1])
    x = y = rowh = 0
    pos = {}
    for name, im in items:
        w, h = im.size
        if x + w > maxw:
            x, y, rowh = 0, y + rowh + pad, 0
        pos[name] = (x, y, w, h)
        x += w + pad
        rowh = max(rowh, h)
    W = max(p[0] + p[2] for p in pos.values())
    H = y + rowh
    at = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for name, im in items:
        p = pos[name]
        at.paste(im, (p[0], p[1]))
    return at, {k: list(v) for k, v in pos.items()}


def build_sheet(src, parts, k):
    items = []
    for f, cols, rows, names in parts:
        ims = cut(os.path.join(src, f + ".png"), cols, rows)
        for nm, im in zip(names, ims):
            if im is None:
                print("  !! khali khana:", f, nm)
                continue
            w, h = im.size
            items.append((nm, im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)))
    return pack(items)


def save(im, path, q=86):
    im.save(path, "WEBP", quality=q, method=6)
    return os.path.getsize(path)


def main(src):
    frames = {"tn": {}, "brand": {}}
    for nm, (parts, k) in TN_SHEETS.items():
        at, f = build_sheet(src, parts, k)
        sz = save(at, os.path.join(TN, nm + ".webp"))
        frames["tn"][nm] = {"src": "a/" + nm + ".webp", "w": at.size[0], "h": at.size[1], "f": f}
        print(nm, at.size, sz // 1024, "KB")
    for nm, (parts, k) in BR_SHEETS.items():
        at, f = build_sheet(src, parts, k)
        sz = save(at, os.path.join(BR, "at_" + nm + ".webp"))
        frames["brand"][nm] = {"w": at.size[0], "h": at.size[1], "f": f}
        print(nm, at.size, sz // 1024, "KB")
    for f, cols, rows, names, out, mw in BGS:
        im = Image.open(os.path.join(src, f + ".png")).convert("RGB")
        W, H = im.size
        cw, ch = W / cols, H / rows
        for i, nm in enumerate(names):
            r, c = divmod(i, cols)
            inset = 6 if cols * rows > 1 else 0
            p = im.crop((round(c * cw) + inset, round(r * ch) + inset, round((c + 1) * cw) - inset, round((r + 1) * ch) - inset))
            if p.size[0] > mw:
                p = p.resize((mw, round(p.size[1] * mw / p.size[0])), Image.LANCZOS)
            sz = save(p, os.path.join(out, nm + ".webp"), 80)
            print(nm, p.size, sz // 1024, "KB")
    frames["tn"]["worlds"] = {}
    for f, nm in WORLDS:
        a = rgba(os.path.join(src, f + ".png"))
        H = a.shape[0]
        rowsum = (a[..., 3] > 24).sum(1)
        bands = []
        for b in range(3):
            y0, y1 = round(b * H / 3), round((b + 1) * H / 3)
            ys = np.nonzero(rowsum[y0:y1] > 3)[0]
            if len(ys) == 0:
                continue
            t, bt = y0 + ys[0], y0 + ys[-1] + 1
            p = Image.fromarray(a[t:bt])
            sz = save(p, os.path.join(TN, "w_%s_%d.webp" % (nm, b)), 84)
            bands.append([p.size[0], p.size[1]])
            print("w", nm, b, p.size, sz // 1024, "KB")
        frames["tn"]["worlds"][nm] = bands
    js = {k: v for k, v in frames["tn"].items()}
    with open(os.path.join(ROOT, "static", "tn", "assets4.js"), "w") as fh:
        fh.write("self.TN4=" + json.dumps(js, separators=(",", ":")) + ";\n")
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "frames.json"), "w") as fh:
        json.dump(frames["brand"], fh, separators=(",", ":"))


if __name__ == "__main__":
    main(sys.argv[1])


def clean_band_tops(folder="static/tn/a"):
    """Bands ke upar ki patli line (crop ka nishaan) hatao."""
    import glob
    from PIL import Image
    for f in sorted(glob.glob(folder + "/w_*_*.webp")):
        im = Image.open(f).convert("RGBA"); a = im.split()[3]; w, h = im.size
        frac = [sum(a.getpixel((x, y)) > 40 for x in range(0, w, 4)) / (w / 4) for y in range(min(14, h))]
        gap = next((y for y in range(1, len(frac)) if frac[y] < .25), None)
        if frac[0] > .6 and gap is not None and gap <= 10:
            px = im.load()
            for y in range(gap):
                for x in range(w):
                    r, g, b, _ = px[x, y]; px[x, y] = (r, g, b, 0)
            im.save(f, "WEBP", quality=82, method=6); print("clean", f, gap)


if __name__ == "__main__" and "--clean-bands" in sys.argv:
    clean_band_tops()
