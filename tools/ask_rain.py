"""Ask the RAIN stack a natural-language question at run time.

    python tools/ask_rain.py "How many attributed members do we have by payer?"
    python tools/ask_rain.py "..." --persona rain_state            # who is asking (any persona of PRD v0.4 or v0.2)
    python tools/ask_rain.py "..." --via api                        # the real path: login -> Insights API -> Insights Server
    python tools/ask_rain.py "..." --raw                            # print the full JSON response
    python tools/ask_rain.py "..." --via api --components '[{"id":"cost","type":"stat_tiles","items":[{"id":"total_allowed_spend","label":"Total allowed spend","value":null}]}]'
        # the UI's own GenUI objects: the server fills each card (value, and any field sent as null) from the result columns

--via server (default)  POST http://127.0.0.1:8091/v1/ask with that persona's Bearer key (the contract the API uses)
--via api               POST http://127.0.0.1:8000/api/auth/login with the persona's own login, then /api/ask with its JWT

Credentials come from config/generated.env and are never printed.
"""
from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import yaml  # noqa: E402
from common import CONFIG, load_env, prd_version  # noqa: E402

MARKET = "health_care"


def personas_by_client() -> dict[str, tuple[str, str]]:
    """persona id -> (client id, PRD version) over every PRD profile in config/ (v0.4: client rain, v0.2: client rain_v02)."""
    out = {}
    for d in sorted(CONFIG.glob("prd_v*")):
        f = d / "rain_personas.yaml"
        if f.is_file():
            t = yaml.safe_load((d / "targets.yaml").read_text(encoding="utf-8")) if (d / "targets.yaml").is_file() else {}
            for pid in yaml.safe_load(f.read_text(encoding="utf-8"))["personas"]:
                out[pid] = (t.get("client", "rain"), d.name[4:])
    return out


def post(url: str, body: dict, headers: dict | None = None, timeout: int = 240):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"content-type": "application/json", **(headers or {})})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        raw = e.read().decode(errors="replace")
        try:
            return e.code, json.loads(raw)
        except ValueError:
            return e.code, {"raw": raw[:500]}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("question")
    known = personas_by_client()
    first = next((p for p, (_, v) in known.items() if v == prd_version()), "rain_ceo")
    ap.add_argument("--persona", default=first, help=f"default: first persona of the active PRD ({prd_version()}). Known: {', '.join(known)}")
    ap.add_argument("--via", choices=["server", "api"], default="server")
    ap.add_argument("--raw", action="store_true")
    ap.add_argument("--components", help="JSON list of GenUI component objects to send (default: none via server, the API's two empty defaults via api)")
    ap.add_argument("--server", default="http://127.0.0.1:8091")
    ap.add_argument("--api", default="http://127.0.0.1:8000")
    a = ap.parse_args()
    env = load_env()
    CLIENT = known.get(a.persona, ("rain", ""))[0]

    if a.via == "server":
        status, body = post(f"{a.server}/v1/ask", {
            "request_id": str(uuid.uuid4()), "query": a.question, "user_id": a.persona, "persona_id": a.persona,
            "client_id": CLIENT, "market_id": MARKET, "genui_component": json.loads(a.components) if a.components else []},
            {"Authorization": "Bearer " + env[f"INSIGHTS_SERVER_KEY_{a.persona.upper()}"]})
    else:
        s, tok = post(f"{a.api}/api/auth/login", {"username": a.persona, "password": env[f"RAIN_LOGIN_PASSWORD_{a.persona.upper()}"]})
        if s != 200:
            print("login failed:", s, tok)
            return 1
        status, body = post(f"{a.api}/api/ask", {"query": a.question, **({"genui_component": json.loads(a.components)} if a.components else {})}, {"Authorization": "Bearer " + tok["access_token"]})

    print(f"HTTP {status}  persona={a.persona}  via={a.via}")
    if a.raw or not isinstance(body, dict):
        print(json.dumps(body, indent=2, default=str)[:20000])
        return 0 if status == 200 else 1
    if a.via == "server":
        for k in ("status", "answer", "message", "confidence", "path"):
            if k in body:
                print(f"{k}: {body[k] if not isinstance(body[k], (dict, list)) else json.dumps(body[k], default=str)[:1500]}")
        if body.get("genui_components"):
            print("genui_components:", json.dumps(body["genui_components"], default=str)[:3000])
        data = body.get("data") or {}
        if data:
            print("data:", json.dumps(data, default=str)[:3000])
        print("(--raw for the full response)")
    else:
        print(json.dumps(body, indent=2, default=str)[:6000])
    return 0 if status == 200 else 1


if __name__ == "__main__":
    raise SystemExit(main())
