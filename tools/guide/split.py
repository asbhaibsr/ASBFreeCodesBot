# Copyright by - @asbhaibsr
"""Guide ki awaaz: ek lambi ElevenLabs mp3 (har line ke beech 1.5s chup) -> har line ki chhoti mp3 + lip-sync data.

Chalane ka tareeka (GitHub Action ya apne PC par, ffmpeg chahiye):
    python tools/guide/split.py              # tools/guide/src.json se URL padhta hai
    python tools/guide/split.py g=a.mp3 b=b.mp3   # local file se

Nikalta hai: static/play/gdg_<key>.mp3, static/play/gdb_<key>.mp3, static/play/gdv.js
"""
import array
import json
import os
import re
import subprocess
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LINES = json.load(open(os.path.join(ROOT, "tools", "guide", "lines.json"), encoding="utf-8"))
KEYS = [x[0] for x in LINES]
OUT = os.path.join(ROOT, "static", "play")
FRAME = 0.06   # lip-sync: har 60ms ka ek hissa


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, check=False)


def duration(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path])
    return float(r.stdout.strip() or 0)


def silences(path, noise="-38dB", d="0.7"):
    r = run(["ffmpeg", "-hide_banner", "-i", path, "-af", "silencedetect=noise=%s:d=%s" % (noise, d), "-f", "null", "-"])
    st, out = None, []
    for line in r.stderr.splitlines():
        m = re.search(r"silence_start: ([0-9.]+)", line)
        if m:
            st = float(m.group(1))
        m = re.search(r"silence_end: ([0-9.]+)", line)
        if m and st is not None:
            out.append((st, float(m.group(1))))
            st = None
    if st is not None:
        out.append((st, duration(path)))
    return out


def envelope(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                       capture_output=True, check=True)
    a = array.array("h")
    a.frombytes(r.stdout[: len(r.stdout) // 2 * 2])
    n = int(8000 * FRAME)
    vals = []
    for i in range(0, len(a), n):
        ch = a[i:i + n]
        if not ch:
            break
        vals.append((sum(x * x for x in ch) / len(ch)) ** 0.5)
    top = sorted(vals)[int(len(vals) * 0.95)] if vals else 1
    top = top or 1
    s = ""
    for v in vals:
        q = v / top
        s += "0" if q < 0.18 else ("1" if q < 0.55 else "2")
    return s


def split(tag, src):
    tot = duration(src)
    want = len(KEYS) - 1
    gaps = []
    for noise, d in (("-38dB", "0.7"), ("-34dB", "0.6"), ("-30dB", "0.5"), ("-42dB", "0.8")):
        gaps = [g for g in silences(src, noise, d) if g[0] > 0.3 and g[1] < tot - 0.3]
        if len(gaps) >= want:
            break
    if len(gaps) < want:
        sys.exit("%s: sirf %d chup mile, %d chahiye" % (tag, len(gaps), want))
    gaps = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[:want])
    cuts = [(0.0, gaps[0][0])] + [(gaps[i][1], gaps[i + 1][0]) for i in range(want - 1)] + [(gaps[-1][1], tot)]
    data = {}
    for key, (a, b) in zip(KEYS, cuts):
        a = max(0.0, a - 0.06)
        b = min(tot, b + 0.12)
        dst = os.path.join(OUT, "gd%s_%s.mp3" % (tag, key))
        r = run(["ffmpeg", "-y", "-v", "error", "-ss", "%.3f" % a, "-to", "%.3f" % b, "-i", src,
                 "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,afade=t=in:d=0.02",
                 "-ac", "1", "-ar", "22050", "-c:a", "libmp3lame", "-b:a", "40k", dst])
        if r.returncode:
            sys.exit(r.stderr)
        data[key] = {"d": round(duration(dst), 2), "e": envelope(dst)}
        print(tag, key, data[key]["d"], "s")
    return data


def main():
    srcs = {}
    for a in sys.argv[1:]:
        k, _, v = a.partition("=")
        srcs[k] = v
    if not srcs:
        cfg = json.load(open(os.path.join(ROOT, "tools", "guide", "src.json"), encoding="utf-8"))
        for k, url in cfg.items():
            p = "/tmp/gd_src_%s.mp3" % k
            urllib.request.urlretrieve(url, p)
            srcs[k] = p
    allv = {}
    old = os.path.join(OUT, "gdv.js")
    if os.path.exists(old):
        m = re.search(r"window\.__GDV=(\{.*\});", open(old, encoding="utf-8").read(), re.S)
        if m:
            allv = json.loads(m.group(1))
    for tag, src in srcs.items():
        allv[tag] = split(tag, src)
    allv["v"] = allv.get("v", 0) + 1
    with open(old, "w", encoding="utf-8") as f:
        f.write("/* Copyright by - @asbhaibsr — guide ki awaaz ka lip-sync data (tools/guide/split.py ne banaya) */\n")
        f.write("window.__GDV=" + json.dumps(allv, separators=(",", ":"), sort_keys=True) + ";\n")
    print("ok", {k: len(v) for k, v in allv.items() if isinstance(v, dict)})


if __name__ == "__main__":
    main()
