# ──────────────────────────────────────────────────────────────
#  Copyright by - @asbhaibsr · All rights reserved.
#  Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
#  Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
# ──────────────────────────────────────────────────────────────
"""🤖 AI se JSON — bina kisi key ke.
GitHub Actions ka apna GITHUB_TOKEN (workflow me `permissions: models: read`) → GitHub Models (free, rate-limited).
GEMINI_API_KEY secret ho to wo bhi try hota hai. Kuch na chale to None (bulane wala apna fallback chalata hai)."""
import json, os, re, urllib.request


def parse_json(txt: str):
    t = str(txt or "").strip()
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", t)
    try:
        return json.loads(t)
    except Exception:
        a, b = t.find("{"), t.rfind("}")
        if a >= 0 and b > a:
            try:
                return json.loads(t[a:b + 1])
            except Exception:
                return None
    return None


def github_models(prompt: str, system: str = "", temp: float = 0.7):
    tok = os.environ.get("GITHUB_TOKEN", "").strip()
    if not tok:
        return None
    seen = []
    for m in [os.environ.get("GH_MODEL", "").strip(), "openai/gpt-4.1-mini", "openai/gpt-4o-mini", "meta/Llama-3.3-70B-Instruct"]:
        if not m or m in seen:
            continue
        seen.append(m)
        body = {"model": m, "temperature": temp,
                "messages": [{"role": "system", "content": system or "Reply with one JSON object only."}, {"role": "user", "content": prompt}]}
        if m.startswith("openai/"):
            body["response_format"] = {"type": "json_object"}
        req = urllib.request.Request("https://models.github.ai/inference/chat/completions", data=json.dumps(body).encode(),
                                     headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json", "Accept": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                out = json.loads(r.read().decode())
            js = parse_json(out["choices"][0]["message"]["content"])
            if isinstance(js, dict):
                print("AI: GitHub Models", m, flush=True)
                return js
        except Exception as e:  # rate limit / model naam / JSON galat → agla model
            print("AI: GitHub Models", m, "fail:", repr(e)[:200], flush=True)
    return None


def gemini(prompt: str, temp: float = 0.8):
    keyv = os.environ.get("GEMINI_API_KEY", "").strip()
    if not keyv:
        return None
    body = json.dumps({"contents": [{"parts": [{"text": prompt}]}],
                       "generationConfig": {"responseMimeType": "application/json", "temperature": temp}}).encode()
    for model in [os.environ.get("GEMINI_MODEL", "").strip(), "gemini-2.5-flash", "gemini-flash-latest"]:
        if not model:
            continue
        try:
            req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={keyv}",
                                         data=body, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=60) as r:
                out = json.loads(r.read().decode())
            js = parse_json(out["candidates"][0]["content"]["parts"][0]["text"])
            if isinstance(js, dict):
                print("AI: Gemini", model, flush=True)
                return js
        except Exception as e:
            print("AI: Gemini", model, "fail:", repr(e)[:200], flush=True)
    return None


def ai_json(prompt: str, system: str = "", temp: float = 0.7):
    """Pehle GitHub Models (koi key nahi chahiye), phir Gemini (key ho to)."""
    return github_models(prompt, system, temp) or gemini((system + "\n\n" if system else "") + prompt, temp)
