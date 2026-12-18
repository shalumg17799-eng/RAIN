"""python tools/api_walkthrough.py   (stack must be up; prints status codes and non-secret fields only)

End-to-end API walkthrough: build-time registry -> health -> market/client/persona lookup -> login -> JWT -> /me -> /ask -> refresh -> logout -> failure cases."""
import base64, json, sys, time, uuid
import requests
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import load_env
import load_landed_data as ll
env = load_env()
API, SRV = "http://127.0.0.1:8000", "http://127.0.0.1:8091"

def h(t): print(f"\n=== {t}")
def short(x, n=170): s = json.dumps(x, default=str) if not isinstance(x, str) else x; return s if len(s) <= n else s[:n] + "…"
def claims(tok):
    p = tok.split(".")[1]; p += "=" * (-len(p) % 4)
    c = json.loads(base64.urlsafe_b64decode(p)); return {k: c[k] for k in c if k not in ("jti",)}

h("0. BUILD TIME  (repo 1: dif-knowledge-gathering-agents, running builder :8080)")
ucs = ll.api(env, "/usecases")
ucs = ucs if isinstance(ucs, list) else ucs.get("use_cases", ucs)
for u in ucs:
    if str(u.get("use_case_id", "")).startswith("rain"):
        arts = ll.api(env, f"/artifacts?use_case={u['use_case_id']}&include_body=false")
        arts = arts if isinstance(arts, list) else arts.get("artifacts", [])
        kinds = sorted({a["kind"] for a in arts})
        print(f"use case {u['use_case_id']:10s} name={u.get('name')!r}  artifacts={len(arts)}  kinds={kinds[:6]}…")

h("1. RUN TIME HEALTH  (repo 3 :8000 and repo 2 :8091)")
print("insights-api   /health        ", requests.get(API + "/health", timeout=10).json())
r = requests.get(SRV + "/health/ready", timeout=20).json()
print("insights-server /health/ready ", r["status"], "| apps:", r["checks"]["apps"], "| keys:", r["checks"]["keys"])
for k, v in r["checks"].items():
    if k.startswith("data:"): print("   ", k, "->", v[:95])

h("2. MARKET -> CLIENT -> PERSONA lookup  (public config endpoints, no login)")
print("GET /api/config/markets            ", [(m["id"], m.get("client_count", m.get("clients"))) for m in requests.get(API + "/api/config/markets").json()])
cl = requests.get(API + "/api/config/clients", params={"market_id": "health_care"}).json()
print("GET /api/config/clients?market_id=health_care ", [(c["id"], c["name"][:34]) for c in cl])
for cid in ("rain", "rain_v02"):
    ps = requests.get(API + "/api/config/personas", params={"client_id": cid}).json()
    print(f"GET /api/config/personas?client_id={cid:9s}", len(ps), "personas:", [p["id"] for p in ps][:11])
    if ps: print("      fields exposed per persona:", sorted(ps[0].keys()))

def session(persona, pw_env=None):
    s = requests.Session()
    pw = env[f"RAIN_LOGIN_PASSWORD_{persona.upper()}"]
    r = s.post(API + "/api/auth/login", json={"username": persona, "password": pw}, timeout=20)
    return s, r

h("3. LOGIN (v0.2 build, persona rain2_brooks)  POST /api/auth/login")
s, r = session("rain2_brooks")
print("status", r.status_code, "| body keys", sorted(r.json().keys()), "| expires_in", r.json().get("expires_in"), "s | token_type", r.json().get("token_type"))
print("refresh cookie set:", [c.name for c in s.cookies], "(HttpOnly, path /api/auth)" )
tok = r.json()["access_token"]
print("JWT claims:", claims(tok))
auth = {"Authorization": "Bearer " + tok}

h("4. WHO AM I  GET /api/auth/me")
print(requests.get(API + "/api/auth/me", headers=auth).json())

h("5. NLQ  POST /api/ask  (market/client/persona come from the token, never from the body)")
comp = [{"id": "noshow", "type": "stat_tiles", "items": [{"id": "no_show_percent", "label": "No-show rate (%)", "value": None}, {"id": "scheduled_visits", "label": "Scheduled visits", "value": None}]}]
t = time.time(); r = requests.post(API + "/api/ask", headers=auth, json={"query": "What is the no show rate overall and how many scheduled visits is it based on?", "genui_component": comp}, timeout=130)
print(f"status {r.status_code} in {time.time()-t:.0f}s ->", short({k: [(i["id"], i["value"]) for i in v["items"]] for k, v in r.json().items()}))
t = time.time(); r = requests.post(API + "/api/ask", headers=auth, json={"query": "Which patients have inactive or lapsed coverage? Give the count by status."}, timeout=130)
print(f"status {r.status_code} in {time.time()-t:.0f}s (default components) ->", short(r.json(), 260))

h("6. REFRESH then LOGOUT  (cookie-based session)")
r = s.post(API + "/api/auth/refresh"); print("refresh ->", r.status_code, "new token issued:", "access_token" in r.json() if r.ok else r.text[:80])
r = s.post(API + "/api/auth/logout"); print("logout  ->", r.status_code)
r = s.post(API + "/api/auth/refresh"); print("refresh after logout ->", r.status_code, short(r.text, 80))

h("7. SAME FLOW, OTHER BUILD (v0.4, persona rain_ceo)")
s2, r = session("rain_ceo"); tok2 = r.json()["access_token"]; print("login", r.status_code, "| claims:", claims(tok2))
t = time.time(); r = requests.post(API + "/api/ask", headers={"Authorization": "Bearer " + tok2}, timeout=130,
    json={"query": "How many attributed members do we have by payer?", "genui_component": [{"id": "m", "type": "stat_tiles", "items": [{"id": "attributed_members", "label": "Attributed members", "value": None}]}]})
print(f"/api/ask {r.status_code} in {time.time()-t:.0f}s ->", short(r.json(), 200))

h("8. FAILURE CASES  (what a caller sees when something is wrong)")
print("wrong password          ->", session_status := requests.post(API + "/api/auth/login", json={"username": "rain2_brooks", "password": "not-the-password"}).status_code)
print("unknown user            ->", requests.post(API + "/api/auth/login", json={"username": "nobody_here", "password": "x"}).status_code)
print("/api/ask without token  ->", requests.post(API + "/api/ask", json={"query": "hi"}).status_code)
print("/api/ask garbage token  ->", requests.post(API + "/api/ask", headers={"Authorization": "Bearer abc.def.ghi"}, json={"query": "hi"}).status_code)
bad = tok[:-4] + ("AAAA" if not tok.endswith("AAAA") else "BBBB")
print("/api/ask tampered token ->", requests.post(API + "/api/ask", headers={"Authorization": "Bearer " + bad}, json={"query": "hi"}).status_code)
print("/api/ask after logout (access token still valid until expiry) ->", requests.post(API + "/api/ask", headers=auth, json={"query": "Hello"}).status_code, "(greeting path, no data query)")
print("datasources w/o admin   ->", requests.get(API + "/api/datasources").status_code)

h("9. DIRECT TO THE INSIGHTS SERVER  (repo 2 :8091, what the API does on your behalf)")
body = lambda p, c: {"request_id": str(uuid.uuid4()), "query": "How many open slots are there by clinic site?", "user_id": p, "persona_id": p, "client_id": c, "market_id": "health_care", "genui_component": []}
key = env["INSIGHTS_SERVER_KEY_RAIN2_BROOKS"]
print("no key                                 ->", requests.post(SRV + "/v1/ask", json=body("rain2_brooks", "rain_v02")).status_code)
print("wrong key                              ->", requests.post(SRV + "/v1/ask", headers={"Authorization": "Bearer isk_wrong"}, json=body("rain2_brooks", "rain_v02")).status_code)
r = requests.post(SRV + "/v1/ask", headers={"Authorization": "Bearer " + key}, json=body("rain2_okafor", "rain_v02"))
print("Brooks' key claiming persona Okafor    ->", r.status_code, short(r.text, 120))
r = requests.post(SRV + "/v1/ask", headers={"Authorization": "Bearer " + key}, json=body("rain2_brooks", "rain"))
print("Brooks' key against client rain (v0.4) ->", r.status_code, short(r.text, 140))
r = requests.post(SRV + "/v1/ask", headers={"Authorization": "Bearer " + key}, json=body("rain2_brooks", "rain_v02"))
j = r.json(); print("correct key + persona + client         ->", r.status_code, j.get("status"), "path:", (j.get("refine") or {}).get("path_used"), "rows:", len((j.get("data") or {}).get("rows") or []))

h("10. ADMIN VIEW  (HTTP Basic admin; shows market -> client -> data sources, no passwords)")
adm = (env.get("ADMIN_USERNAME", "admin"), env["ADMIN_PASSWORD"])
for d in requests.get(API + "/api/datasources", auth=adm).json():
    if d.get("client_name", "").startswith("rain"):
        print(f"  market={d['market']:12s} client={d['client_name']:9s} {d['source_category']:10s} {d['source_type']:10s} db={d.get('database_name'):14s} host={d.get('host_url')} has_password={d.get('has_password')}")
