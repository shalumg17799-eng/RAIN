"""Version 2 alignment: the /api/v4/ui2/data payload the backend builds now, against the target payload, key by key.

  target   rain-api/seed/ultra_v2_target_payload.json (the live payload with every section/key Version 2 defines replaced
           by the UX export: its numbers are the UX spec numbers), with rain-api/seed/ultra_v2_target_additions.json
           applied: the persona copy in Version 2 wording, and constants.LINDA as a superset (the export's shape plus the
           fields the backend already serves, such as memberId and the Spanish day and date of her visit)
  payload  built in this process by rain-api/ui2_v4.py from rain_v4 (PG_HOST / PG_PORT / PG_DB_V4 / PG_USER / PG_PASSWORD),
           or read from a running server with --url http://host:port

Every leaf of the target's `sections` is compared and each difference lands in one of three lists:

  missing keys                  a key the target has and the payload does not
  text / structure differences  different wording, type, list length or flag; each is matched with an explanation
                                (EXPLAINED below: database rows, live public data, ...) or reported as UNEXPLAINED
  number-only differences       the same text with a different number (digits or number words), or a different numeric
                                value: the UX spec number against the number computed from the database

Keys only the payload has are not differences (the backend serves more than the UI reads); they are counted.

With --baseline (a saved payload of today's /api/v4/ui2/data, or the address of a server still running today's code) a
fourth list shows every key today's payload has that the new payload lacks. Version 2 itself removes a few (REMOVED
below); any other one is an error: the new payload must never drop a key.

Exit code 1 when a key is missing, a text / structure difference has no explanation, or a key was dropped.

Run (repo root):  PG_HOST=127.0.0.1 PG_PORT=55433 python scripts/e2e/ultra_v2_align_check.py [--all] [--json out.json]
                  [--url URL] [--baseline FILE_OR_URL]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TARGET = ROOT / "rain-api/seed/ultra_v2_target_payload.json"
ADDITIONS = ROOT / "rain-api/seed/ultra_v2_target_additions.json"

WORDS = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen "
         "eighteen nineteen twenty first second third fourth fifth").split()
NUMBER = re.compile(r"\d[\d,]*(?:\.\d+)?|\b(?:" + "|".join(WORDS) + r")\b", re.I)
RECORD_ID = re.compile(r"[A-Za-z]{1,5}-?\d+")       # M-40107, P12: another id is another row, not another number

# Target keys the backend does not serve, by agreement.
OPTIONAL = {"records.teresaWorklist": "optional in the brief: the UI derives Teresa's worklist from records.campaignMembers"}

# Why a text / structure difference is expected: (path pattern, reason). First match wins.
ROWS = "rows computed from rain_v4.synthetic (the UX file has its own generated rows: names, order and values differ)"
EXPLAINED = [
    (r"^(constants\.LINDA|records\.campaignMembers\[0\])\.language$", "synthetic.patient.language of M-40107 is Spanish; Version 2 says English. An existing row the running "
                                      "stack reads, so it was not changed"),
    (r"^records\.(campaignMembers|reminders|slots|pendingBookings)\b", ROWS),
    (r"^governance\.(swaps|accessPoints|SUBGROUP|FEATURES)\b", ROWS),
    (r"^datasets\.(teresa_top5|teresa_noreply|campaign_top10|reminders_unconfirmed|reminders_r|swaps|swaps_in|features)\.rows\b",
     "table rows computed from rain_v4.synthetic"),
    (r"^datasets\.lv_top5\.rows\b", "the five measures with the most services in rain_v4.synthetic.low_value_finding (the spec lists its own five)"),
    (r"^(constants\.NETWORKS|datasets\.networks\.rows)\b", "network order: the database lists grantees by start date (synthetic.grantee); same four networks"),
    (r"^constants\.LOW_BB_PLACES\b", "place order: by synthetic.broadband_coverage row; same six places"),
    (r"^constants\.COUNTIES\[\d+\]\.hpsa$", "live HRSA designation (public_data.hpsa_primary_care), not the spec's illustrative value"),
    (r"^sources\.PUBLIC_SOURCES\[\d+\]\.(freshness|status)$", "live: the source is not loaded in public_data, so it says so instead of the spec's freshness"),
    (r"^contracts\.\w+\.kpis\[\d+\]\.(value|liveSource)$", "KPI counted live from public_data"),
]

# Keys of today's payload that Version 2 removes on purpose: (path pattern, reason).
REMOVED = [
    (r"^contracts\.cmo\.steps\.(cmo_coding|cmo_ctx_gap|cmo_ctx_segment)$", "Version 2: no financial content on the CMO's care screens"),
    (r"^contracts\.cmo\.viz\.(v_coding|v_ctx_gap|v_ctx_segment)$", "Version 2: the visuals of the removed CMO steps"),
    (r"^datasets\.lv_top5\.rows\[\d+\]\.spend$", "Version 2: low-value care by services, without spend"),
]

# Number-only differences are grouped per key under these prefixes (too many rows to list one by one).
ROW_KEYS = re.compile(r"^(records\.\w+|governance\.\w+|sources\.\w+|constants\.(COUNTIES|NETWORKS|SITES|LV_MEASURES|LOCUMS|WINNEMUCCA_TREND|PMPM_TREND)"
                      r"|datasets\.\w+)")


def mask(text: str) -> str:
    return NUMBER.sub("#", text)


def is_number(v) -> bool:
    return isinstance(v, (int, float)) and not isinstance(v, bool)


class Compare:
    def __init__(self):
        self.missing, self.text, self.numbers, self.extra = [], [], [], 0

    def walk(self, target, payload, path: str) -> None:
        if isinstance(target, dict) and isinstance(payload, dict):
            for k, v in target.items():
                p = f"{path}.{k}" if path else k
                if k not in payload:
                    self.missing.append(p)
                else:
                    self.walk(v, payload[k], p)
            self.extra += sum(1 for k in payload if k not in target)
        elif isinstance(target, list) and isinstance(payload, list):
            if len(target) != len(payload):
                self.text.append((path, f"{len(target)} items", f"{len(payload)} items"))
            for i, (a, b) in enumerate(zip(target, payload)):
                self.walk(a, b, f"{path}[{i}]")
        elif is_number(target) and is_number(payload):
            if target != payload:
                self.numbers.append((path, target, payload))
        elif isinstance(target, str) and isinstance(payload, str):
            if target != payload:
                same_text = mask(target) == mask(payload) and not RECORD_ID.fullmatch(target)
                (self.numbers if same_text else self.text).append((path, target, payload))
        elif target != payload or type(target) is not type(payload):
            self.text.append((path, target, payload))


def explain(path: str, reasons=None) -> str | None:
    return next((why for pattern, why in (EXPLAINED if reasons is None else reasons) if re.search(pattern, path)), None)


def set_path(obj, path: str, value) -> None:
    """a.b[0].c = value"""
    parts = re.findall(r"[^.\[\]]+", path)
    for part in parts[:-1]:
        obj = obj[int(part)] if part.isdigit() else obj[part]
    obj[int(parts[-1]) if parts[-1].isdigit() else parts[-1]] = value


def has_path(obj, path: str) -> bool:
    for part in re.findall(r"[^.\[\]]+", path):
        try:
            obj = obj[int(part)] if part.isdigit() else obj[part]
        except (KeyError, IndexError, TypeError):
            return False
    return True


def with_additions(target: dict) -> tuple[dict, list]:
    """The target with the front-end side's additions; returns it and the key paths that only have to be present."""
    add = json.loads(ADDITIONS.read_text(encoding="utf-8"))
    for path, value in add["personas"]["set"].items():
        set_path(target["personas"], path, value)
    for path, value in add["personas"]["prepend"].items():
        key, _, field = path.partition(".")
        target["personas"][key][field] = [value, *target["personas"][key][field]]
    for path, value in add["linda"]["set"].items():
        set_path(target["constants"]["LINDA"], path, value)
    present = [f"constants.LINDA.{p}" for p in add["linda"]["present"]] + [f"constants.{k}" for k in add["constantsPresent"]]
    return target, present


def dropped_keys(base, payload, path: str, out: list) -> list:
    """Every key the baseline has and the payload lacks (list items are matched by position)."""
    if isinstance(base, dict) and isinstance(payload, dict):
        for k, v in base.items():
            p = f"{path}.{k}" if path else k
            if k not in payload:
                out.append(p)
            else:
                dropped_keys(v, payload[k], p, out)
    elif isinstance(base, list) and isinstance(payload, list):
        for i, (a, b) in enumerate(zip(base, payload)):
            dropped_keys(a, b, f"{path}[{i}]", out)
    return out


def read_payload(where: str) -> dict:
    if re.match(r"https?://", where):
        with urllib.request.urlopen(where.rstrip("/") + "/api/v4/ui2/data?clientId=rain", timeout=120) as r:
            return json.loads(r.read())["sections"]
    return json.loads(Path(where).read_text(encoding="utf-8"))["sections"]


def build_payload(url: str | None) -> dict:
    if url:
        with urllib.request.urlopen(url.rstrip("/") + "/api/v4/ui2/data?clientId=rain", timeout=120) as r:
            return json.loads(r.read())["sections"]
    sys.path.insert(0, str(ROOT / "rain-api"))
    import ui2_v4  # noqa: E402
    sections, _info = ui2_v4.load_sections_v2("rain")
    return json.loads(json.dumps(sections, default=str))


def short(v, n=110) -> str:
    s = json.dumps(v, ensure_ascii=False) if not isinstance(v, str) else v
    return s if len(s) <= n else s[:n - 1] + "…"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--url", help="read the payload from a running server (http://host:port) instead of building it here")
    ap.add_argument("--all", action="store_true", help="list every difference (rows are summarised per key otherwise)")
    ap.add_argument("--json", help="also write the lists to this file")
    ap.add_argument("--baseline", help="today's payload (a saved file, or http://host:port of a server running today's code): "
                                       "list every key it has that the new payload lacks")
    args = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    target, present = with_additions(json.loads(TARGET.read_text(encoding="utf-8"))["sections"])
    payload = build_payload(args.url)
    c = Compare()
    c.walk(target, payload, "")
    c.missing += [p for p in present if not has_path(payload, p)]      # no spec value for these: they only have to be there
    dropped = dropped_keys(read_payload(args.baseline), payload, "", []) if args.baseline else []
    dropped_unexplained = [p for p in dropped if not explain(p, REMOVED)]

    optional = [m for m in c.missing if m in OPTIONAL]
    missing = [m for m in c.missing if m not in OPTIONAL]
    explained, unexplained = defaultdict(list), []
    for path, a, b in c.text:
        why = explain(path)
        (explained[why] if why else unexplained).append((path, a, b))

    source = args.url or "built in process (rain-api/ui2_v4.py)"
    print(f"Version 2 alignment: payload {source} against {TARGET.relative_to(ROOT)} + {ADDITIONS.name}")
    print(f"  missing keys:                 {len(missing)}" + (f"  (+{len(optional)} optional, not served)" if optional else ""))
    print(f"  text / structure differences: {len(c.text)}  ({len(unexplained)} unexplained, {len(c.text) - len(unexplained)} explained)")
    print(f"  number-only differences:      {len(c.numbers)}")
    print(f"  keys only the payload has:    {c.extra} (not differences)")
    if args.baseline:
        print(f"  keys of today's payload gone: {len(dropped)}  ({len(dropped_unexplained)} unexplained, "
              f"{len(dropped) - len(dropped_unexplained)} removed by Version 2)")

    print("\n== 1. missing keys ==")
    for m in missing:
        print("  " + m)
    for m in optional:
        print(f"  {m}  [optional: {OPTIONAL[m]}]")
    if not c.missing:
        print("  none")

    print("\n== 2. text / structure differences ==")
    print(f"  UNEXPLAINED: {len(unexplained)}")
    for path, a, b in unexplained:
        print(f"    {path}\n        target:  {short(a, 300)}\n        payload: {short(b, 300)}")
    for why, items in explained.items():
        keys = defaultdict(int)
        for path, _a, _b in items:
            keys[re.sub(r"\[\d+\]", "[*]", path)] += 1
        print(f"  explained ({len(items)}): {why}")
        if args.all:
            for path, a, b in items:
                print(f"    {path}: {short(a, 80)}  ->  {short(b, 80)}")
        else:
            for k, n in sorted(keys.items()):
                print(f"    {k}  x{n}")

    print("\n== 3. number-only differences (UX spec value -> value computed from rain_v4) ==")
    grouped = defaultdict(list)
    for path, a, b in c.numbers:
        m = ROW_KEYS.match(path)
        grouped[m.group(1) if m and not args.all else path].append((path, a, b))
    for key, items in grouped.items():
        if len(items) == 1 and items[0][0] == key:
            print(f"  {key}: {short(items[0][1])}  ->  {short(items[0][2])}")
        else:
            print(f"  {key}: {len(items)} values, e.g.")
            for path, a, b in items[:3]:
                print(f"      {path[len(key):] or path}: {short(a, 70)}  ->  {short(b, 70)}")

    if args.baseline:
        print(f"\n== 4. keys today's payload ({args.baseline}) has that the new payload lacks ==")
        print(f"  UNEXPLAINED: {len(dropped_unexplained)}")
        for p in dropped_unexplained:
            print("    " + p)
        for p in dropped:
            if explain(p, REMOVED):
                print(f"  removed by Version 2: {p}  [{explain(p, REMOVED)}]")

    if args.json:
        Path(args.json).write_text(json.dumps({
            "missing": missing, "optional": optional,
            "text": [{"path": p, "target": a, "payload": b, "explanation": explain(p)} for p, a, b in c.text],
            "numbers": [{"path": p, "spec": a, "database": b} for p, a, b in c.numbers],
            "payloadOnlyKeys": c.extra,
            "dropped": [{"path": p, "explanation": explain(p, REMOVED)} for p in dropped]}, ensure_ascii=False, indent=1), encoding="utf-8")
    ok = not missing and not unexplained and not dropped_unexplained
    print(f"\n{'ALIGNED' if ok else 'NOT ALIGNED'}: {len(missing)} missing, {len(unexplained)} unexplained text / structure differences"
          + (f", {len(dropped_unexplained)} keys dropped without a Version 2 reason" if args.baseline else ""))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
