"""v80 test: SEO (llms.txt, IndexNow key, sitemap, page preview tags, Search Console code), security headers, upload file check.
Chalao: python tests/test_seo.py"""
import sys, asyncio, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
os.environ["GOOGLE_SITE_VERIFICATION"] = "abcDEF123_test-code"
import site_app
from aiohttp.test_utils import TestServer, TestClient


async def main():
    ctx = {"db": None, "actions": {}, "bot_token": "1:test", "bot_username": "x", "admin_id": 1}
    app = site_app.create_app(ctx)
    H = {"X-Forwarded-Host": "asbrewards.online"}
    async with TestClient(TestServer(app)) as c:
        r = await c.get("/llms.txt", headers=H); t = await r.text()
        print("llms", r.status, t.splitlines()[0])
        assert r.status == 200 and t.startswith("# ASB Rewards") and "https://asbrewards.online/tn/games" in t
        r = await c.get("/llms.txt"); print("llms (koyeb address)", r.status)
        assert r.status == 404
        r = await c.get("/sitemap.xml", headers=H); t = await r.text()
        assert r.status == 200 and "/tn/</loc>" in t and "/tn/games</loc>" in t and "/proofs</loc>" in t
        r = await c.get("/tn/games", headers=H); t = await r.text()
        assert 'content="ASB Games — 200+ free games' in t and "lg_1.webp" in t and 'google-site-verification" content="abcDEF123_test-code"' in t
        r = await c.get("/", headers=H); t = await r.text()
        assert 'google-site-verification" content="abcDEF123_test-code"' in t and "v80: 🔒" in t
        for pth in ("/privacy", "/terms", "/rules", "/games/privacy", "/games/support"):
            r = await c.get(pth, headers=H); t = await r.text()
            csp = r.headers.get("Content-Security-Policy", "")
            assert r.status == 200 and 'property="og:title"' in t and 'rel="canonical"' in t, pth
            assert "upgrade-insecure-requests" in csp and "frame-ancestors" in csp, pth
        print("pages ok, CSP:", csp)
    src = open(site_app.__file__, encoding="utf-8").read()
    k = src.split('_INDEXNOW_KEY = "', 1)[1].split('"', 1)[0]
    async with TestClient(TestServer(site_app.create_app(dict(ctx)))) as c:
        r = await c.get("/" + k + ".txt"); t = await r.text()
        print("indexnow key", r.status, t == k)
        assert r.status == 200 and t == k
    mk = site_app.media_kind
    assert mk(b"\xff\xd8\xff\xe0" + b"0" * 20) == "image" and mk(b"\x89PNG\r\n\x1a\n" + b"0" * 20) == "image"
    assert mk(b"RIFF\x00\x00\x00\x00WEBPVP8 ") == "image" and mk(b"\x00\x00\x00\x18ftypheic" + b"0" * 8) == "image"
    assert mk(b"\x00\x00\x00\x18ftypmp42" + b"0" * 8) == "video" and mk(b"\x1a\x45\xdf\xa3" + b"0" * 20) == "video"
    assert mk(b"<!doctype html><script>") == "" and mk(b"PK\x03\x04zip") == ""
    print("upload check ok")


asyncio.run(main())
print("✅ sab test pass")
