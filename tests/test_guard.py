"""v73 integration test: production guard ($-injection, double-tap/idempotency, gzip, headers, Argon2id).
Chalao: python tests/test_guard.py"""
import sys, asyncio, json
import os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import site_app
from aiohttp.test_utils import TestServer, TestClient
async def main():
    ctx = {"db": None, "actions": {}, "bot_token": "1:test", "bot_username": "x", "admin_id": 1}
    app = site_app.create_app(ctx)
    from aiohttp import web
    cnt={"n":0}
    async def tidem(request):
        b=await request.json(); cnt["n"]+=1; await asyncio.sleep(0.3); return web.json_response({"ok":True,"n":cnt["n"],"b":b,"pad":"x"*3000})
    app.router.add_post("/api/test_idem", tidem)
    async with TestClient(TestServer(app)) as c:
        H={"Content-Type":"application/json","X-Idem":"abc123","Accept-Encoding":"gzip"}
        ra,rb=await asyncio.gather(c.post("/api/test_idem",data='{"a":1}',headers=H), c.post("/api/test_idem",data='{"a":1}',headers=H))
        ja,jb=await ra.json(),await rb.json()
        rc=await c.post("/api/test_idem",data='{"a":1}',headers=H); jc=await rc.json()
        rd=await c.post("/api/test_idem",data='{"a":2}',headers=H); jd=await rd.json()
        print("idem", ja["n"], jb["n"], jc["n"], jd["n"], "replay:", rb.headers.get("X-Idem-Replay"), rc.headers.get("X-Idem-Replay"), "enc:", ra.headers.get("Content-Encoding"))
        assert ja["n"] == jb["n"] == jc["n"] == 1 and jd["n"] == 2, "idempotency"
        assert rb.headers.get("X-Idem-Replay") == "1"
        r = await c.post("/api/claim", data=json.dumps({"init": "x", "q": {"$ne": 1}}), headers={"Content-Type": "application/json"})
        print("dollar", r.status, await r.text())
        assert r.status == 400, "dollar guard"
        r1 = await c.post("/api/claim", data=json.dumps({"init": "x"}), headers={"Content-Type": "application/json"})
        t1 = await r1.text()
        r2 = await c.post("/api/claim", data=json.dumps({"init": "x"}), headers={"Content-Type": "application/json"})
        print("claim1", r1.status, t1[:60], "| claim2", r2.status, r2.headers.get("X-Idem-Replay"))
        r3 = await c.post("/api/spin", data=json.dumps({"init": "x"}), headers={"Content-Type": "application/json"})
        print("spin", r3.status, r3.headers.get("X-Content-Type-Options"), r3.headers.get("X-Idem-Replay"))
        r4 = await c.get("/health"); print("health", r4.status)
        assert r4.status == 200 and r3.headers.get("X-Content-Type-Options") == "nosniff"
        h = site_app.hash_password("Test@123"); assert site_app.check_password("Test@123", h) and not site_app.check_password("x", h)
        print(site_app.perf_report())
asyncio.run(main())
print("✅ sab test pass")
