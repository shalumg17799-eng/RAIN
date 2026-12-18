"""Chat with one RAIN persona in plain English. You type a question, you read the answer as a table.

    python tools/chat_rain.py rain2_hargrove          # Dr. Linda Hargrove, PRD v0.2 build
    python tools/chat_rain.py rain_ceo                # any persona of either build
    python tools/chat_rain.py                         # lists the personas

Each question goes to the Insights Server with that persona's own key, the call the Insights API makes for the persona after login,
so the persona's database role limits what it can read. A question outside the persona's tables is declined ("abstained").
Type `exit` (or an empty line twice) to leave. Keys come from config/generated.env and are never printed.
"""
from __future__ import annotations

import sys
import time
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ask_rain import MARKET, personas_by_client, post  # noqa: E402
from common import load_env  # noqa: E402

SERVER = "http://127.0.0.1:8091"
MAX_ROWS = 25


def table(columns: list[str], rows: list[list]) -> str:
    cells = [[("" if v is None else (f"{v:,.2f}" if isinstance(v, float) else str(v)))[:38] for v in r] for r in rows[:MAX_ROWS]]
    widths = [max([len(c)] + [len(r[i]) for r in cells]) for i, c in enumerate(columns)]
    line = lambda vals: "  ".join(v.ljust(w) for v, w in zip(vals, widths))  # noqa: E731
    out = [line(columns), line(["-" * w for w in widths])] + [line(r) for r in cells]
    if len(rows) > MAX_ROWS:
        out.append(f"... {len(rows) - MAX_ROWS} more rows (showing the first {MAX_ROWS} of {len(rows)})")
    return "\n".join(out)


def main() -> int:
    known = personas_by_client()
    if len(sys.argv) < 2 or sys.argv[1] not in known:
        print("Usage: python tools/chat_rain.py <persona>\nPersonas:")
        for pid, (client, prd) in known.items():
            print(f"  {pid:16s} PRD {prd}  (client {client})")
        return 0 if len(sys.argv) < 2 else 1
    persona = sys.argv[1]
    client = known[persona][0]
    key = load_env().get(f"INSIGHTS_SERVER_KEY_{persona.upper()}")
    if not key:
        print(f"no key for {persona} in config/generated.env: run tools/make_rain_keys.py")
        return 1
    print(f"Asking as {persona} (client {client}, PRD {known[persona][1]}). Type a question in plain English; `exit` to leave.\n")
    blanks = 0
    while True:
        try:
            q = input(f"{persona}> ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            return 0
        if not q:
            blanks += 1
            if blanks >= 2:
                return 0
            continue
        blanks = 0
        if q.lower() in ("exit", "quit", "q"):
            return 0
        t = time.time()
        status, j = post(f"{SERVER}/v1/ask", {"request_id": str(uuid.uuid4()), "query": q, "user_id": persona, "persona_id": persona,
                                            "client_id": client, "market_id": MARKET, "genui_component": []},
                         {"Authorization": "Bearer " + key})
        took = time.time() - t
        if status != 200 or not isinstance(j, dict):
            print(f"  HTTP {status}: {str(j)[:300]}\n")
            continue
        state = j.get("status")
        if state == "answered":
            d = j.get("data") or {}
            cols = [c["name"] for c in d.get("columns", [])]
            rows = d.get("rows") or []
            print(table(cols, rows) if rows else "  (the query ran and returned no rows)")
            path = (j.get("refine") or {}).get("path_used")
            print(f"\n  {len(rows)} row(s) | answered via {path} | {took:.0f}s")
            for a in (j.get("assumptions") or [])[:3]:
                print(f"  assumption: {a[:160]}")
        else:
            reason = j.get("reason") or {}
            print(f"  {state}: {reason.get('message') or j.get('message') or j.get('clarification') or ''} ({reason.get('code', '')})")
            if state == "abstained":
                print("  (this persona may not read the tables this question needs, or the question was too vague: try asking it differently)")
        print()


if __name__ == "__main__":
    raise SystemExit(main())
