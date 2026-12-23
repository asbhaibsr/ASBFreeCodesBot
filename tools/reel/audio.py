# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""Reel audio: halka khush music (khud bana) + scene ke hisaab se sound effects. python3 audio.py day1.json"""
import sys, json
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
D = json.load(open(sys.argv[1], encoding="utf-8")); TAG = sys.argv[1].rsplit(".", 1)[0]
SR = 44100; DUR = sum(s["d"] for s in D["scenes"]) + 0.05; N = int(DUR * SR); rng = np.random.default_rng(D["day"])
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x, axis=0)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x, axis=0)
mus = np.zeros((N, 2)); fx = np.zeros((N, 2))
def place(buf, t, sig, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    j = min(N, i + len(sig)); buf[i:j] += sig[:j - i] * g
def pluck(f, d=0.5):
    n = int(SR / f); buf = rng.uniform(-1, 1, n); out = np.zeros(int(d * SR))
    for k in range(len(out)):
        out[k] = buf[k % n]; buf[k % n] = 0.5 * (buf[k % n] + buf[(k + 1) % n]) * 0.996
    return lp(out, 5000) * np.exp(-tt(d) / (d * .55))
def bass(f, d): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t / .35) * np.minimum(1, t / .01)
def kick(): t = tt(.25); f = 45 + 90 * np.exp(-t / .03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .12)
def hat(): t = tt(.05); return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t / .012)
# ---- music: C G Am F, 104 bpm, pluck arpeggio + bass + kick/hat
BPM = 104; beat = 60 / BPM; e8 = beat / 2
CH = [(261.6, [261.6, 329.6, 392.0, 523.3]), (196.0, [246.9, 293.7, 392.0, 493.9]), (220.0, [261.6, 329.6, 440.0, 523.3]), (174.6, [261.6, 349.2, 440.0, 523.3])]
cache = {}
t0, bar = 0.0, 0
while t0 < DUR:
    root, notes = CH[bar % 4]
    for k in range(8):
        f = notes[[0, 1, 2, 3, 2, 1, 2, 3][k]] * (2 if k in (3, 7) else 1)
        if f not in cache: cache[f] = pluck(f, .45)
        place(mus, t0 + k * e8, cache[f], .16, pan=-.25 + .5 * (k % 2))
    for k in range(4):
        place(mus, t0 + k * beat, bass(root / 2, beat * .9), .22)
        if k in (0, 2): place(mus, t0 + k * beat, kick(), .35)
        place(mus, t0 + k * beat + e8, hat(), .08, pan=.2)
    t0 += 4 * beat; bar += 1
# ---- sfx
def popsnd(f0=600, f1=1400, d=0.09): t = tt(d); f = f0 + (f1 - f0) * t / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .03)
def ding(b=2093, d=.8):
    t = tt(d); return sum(a * np.sin(2 * np.pi * b * r * t) * np.exp(-t / dd) for r, a, dd in ((1, 1, .3), (2.01, .4, .18), (3, .2, .1))) * np.minimum(1, t / .002)
def whoosh(d=0.35):
    t = tt(d); n = rng.standard_normal(len(t)); o = np.zeros_like(n)
    for s0 in range(0, len(t), 256):
        u = s0 / len(t); fc = 600 + 4000 * u; o[s0:s0 + 256] = bp(n[s0:s0 + 256], fc * .6, min(fc * 1.6, 20000), 1)
    return o * (np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.6)
def coin(): t = tt(.35); f = rng.uniform(2400, 3300); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t / .07)
def womp(f, d):
    t = tt(d); vib = 1 + .012 * np.sin(2 * np.pi * 5.5 * t); ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 9)); return lp(s, 1600) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .08)
def buzz(d=.45): t = tt(d); s = np.sign(np.sin(2 * np.pi * 120 * t)) * .5; return bp(s, 90, 900) * np.exp(-t / .5)
st = 0.0; duck = np.ones(N)
def place_named(name, t0, s):
    if name == "win":
        for k, f in enumerate((1568, 2093, 2637, 3136)): place(fx, t0 + k * .08, ding(f, .7), .2)
        place(fx, t0, hp(rng.standard_normal(int(.7 * SR)), 5000) * np.exp(-tt(.7) / .25), .06)
    elif name == "coins":
        for k in range(12): place(fx, t0 + rng.uniform(0, 1.2), coin(), .14, pan=rng.uniform(-.6, .6))
    elif name == "sad":
        for k, f in enumerate((196.0, 185.0, 174.6)): place(fx, t0 + k * .42, womp(f, .4), .2)
        place(fx, t0 + 3 * .42, womp(164.8, .7), .2)
        a, b = int(t0 * SR), int((t0 + 1.9) * SR); duck[a:b] = .25
    elif name == "ding": place(fx, t0, ding(2093, 1.0), .2); place(fx, t0 + .08, ding(2637, 1.0), .16)
    elif name == "buzz": place(fx, t0, buzz(), .25)
for s in D["scenes"]:
    if st > 0: place(fx, st - .12, whoosh(), .16)
    for item in s.get("sfx", []):
        name, at = (item[0], float(item[1])) if isinstance(item, list) else (item, None)
        if at is not None:
            tt0 = st + at
            if name == "pop": place(fx, tt0, popsnd(500, 1300), .28)
            elif name == "whoosh": place(fx, tt0, whoosh(.4), .2)
            elif name == "tick1": place(fx, tt0, popsnd(900, 1900, .06), .22); place(fx, tt0 + .07, ding(2637, .4), .12)
            elif name == "pen": place(fx, tt0, hp(rng.standard_normal(int(.18 * SR)), 2500) * np.exp(-tt(.18) / .06), .1)
            elif name == "coin1": place(fx, tt0, coin(), .2); place(fx, tt0 + .08, coin(), .16)
            elif name == "rise":
                d_ = .6; tq = tt(d_); f = 300 + 900 * (tq / d_) ** 2; place(fx, tt0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tq / d_) * .6, .2)
            elif name in ("win", "coins", "sad", "ding", "buzz"):
                place_named(name, tt0, s)
            continue
        if name == "pop": place(fx, st + .03, popsnd(500, 1300), .3)
        elif name == "tick":
            for k in range(9): place(fx, st + .3 + k * .09, popsnd(1400, 1800, .03), .12)
        elif name == "win":
            for k, f in enumerate((1568, 2093, 2637, 3136)): place(fx, st + .35 + k * .08, ding(f, .7), .2)
            place(fx, st + .35, hp(rng.standard_normal(int(.7 * SR)), 5000) * np.exp(-tt(.7) / .25), .06)
        elif name == "coins":
            for k in range(14): place(fx, st + .4 + rng.uniform(0, 1.6), coin(), .14, pan=rng.uniform(-.6, .6))
        elif name == "sad":
            for k, f in enumerate((196.0, 185.0, 174.6)): place(fx, st + .35 + k * .42, womp(f, .4), .22)
            place(fx, st + .35 + 3 * .42, womp(164.8, 1.0), .22)
            a, b = int(st * SR), int((st + s["d"]) * SR); duck[a:b] = .25
        elif name == "buzz": place(fx, st + .3, buzz(), .25)
        elif name == "ding": place(fx, st + .3, ding(2093, 1.0), .22); place(fx, st + .38, ding(2637, 1.0), .18)
    st += s["d"]
duck = lp(duck, 6)                          # dheere dheere music kam / zyada
mix = mus * duck[:, None] * float(D.get("music_vol", .9)) + fx
mix = np.tanh(mix * 1.2) / 1.2; mix /= np.max(np.abs(mix)) / .9
fi, fo = int(.15 * SR), int(.6 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]; mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
wavfile.write(f"{TAG}_audio.wav", SR, (mix * 32767).astype(np.int16)); print("audio", DUR, "s")
