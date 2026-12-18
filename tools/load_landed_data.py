"""Step 2 (build time -> data): land the factory's synthetic rows in the local Postgres database (rain_local).

The KAG factory writes its landed data to its own artifact store (CSV per table, labelled synthetic). The Insights Server
queries PostgreSQL, so the same tables, with the same DDL the factory was given as schema evidence, are created in
rain_local and filled from those CSVs. Foreign keys are added AFTER the load, which also proves the factory's
"referential integrity" claim: a violating row would fail the ALTER TABLE.

    python tools/load_landed_data.py [--use-case <from the active PRD profile>] [--recreate]

ADDITIVE: loads into the active profile's own database (config/prd_v0.2/targets.yaml -> rain_v02; created when missing), never
into the PRD v0.4 database (rain_local). --recreate drops only the tables of this profile's schema evidence, inside its own
database, and is refused for the v0.4 database.

Reads: DIF_API_URL / DIF_API_KEY (default http://127.0.0.1:8080 and the key of the running builder container),
       the root .env for the database. Never prints a secret. The landed files are copied to data/landed/<run>/.
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, ensure_pg_database, load_env, pg_connect, prd_version, profile_dir, protected_databases, targets  # noqa: E402

BUILDER_CONTAINER = "dif-api-local"
LANDED = ROOT / "data" / "landed"


def builder_key(env: dict[str, str]) -> str:
    if env.get("DIF_API_KEY"):
        return env["DIF_API_KEY"]
    out = subprocess.run(["docker", "inspect", BUILDER_CONTAINER, "--format", "{{range .Config.Env}}{{println .}}{{end}}"],
                         capture_output=True, text=True, check=True).stdout
    keys = next(l.split("=", 1)[1] for l in out.splitlines() if l.startswith("DIF_API_KEYS="))
    entries = [e.split(":") for e in keys.split(",")]
    admin = [e for e in entries if len(e) > 2 and e[2] in ("admin", "approver", "user")]
    return (admin or entries)[0][0]


def api(env: dict[str, str], path: str):
    req = urllib.request.Request(env.get("DIF_API_URL", "http://127.0.0.1:8080") + path, headers={"X-API-Key": builder_key(env)})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def latest_data_assets(env, use_case: str) -> dict:
    arts = api(env, f"/artifacts?use_case={use_case}&include_body=false")
    arts = arts if isinstance(arts, list) else arts.get("artifacts", [])
    da = max((a for a in arts if a["kind"] == "data_assets"), key=lambda a: a["id"])
    body = api(env, f"/artifacts/{da['id']}")["body"]
    return json.loads(body) if isinstance(body, str) else body


def split_ddl(ddl: str) -> tuple[dict[str, str], list[tuple[str, str, str, str]]]:
    """CREATE TABLE statements without their inline REFERENCES, plus the list of (table, column, ref table, ref column)."""
    tables: dict[str, str] = {}
    fks: list[tuple[str, str, str, str]] = []
    for m in re.finditer(r"CREATE TABLE (\w+) \((.*?)\n\);", ddl, re.S):
        name, body = m.group(1), m.group(2)
        lines = []
        for line in body.split("\n"):
            r = re.search(r"^\s*(\w+)\s+.*?\s+REFERENCES\s+(\w+)\((\w+)\)", line)
            if r:
                fks.append((name, r.group(1), r.group(2), r.group(3)))
                line = re.sub(r"\s+REFERENCES\s+\w+\(\w+\)", "", line)
            lines.append(line)
        tables[name] = f"CREATE TABLE {name} (\n" + "\n".join(lines) + "\n)"
    return tables, fks


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--use-case", default=targets()["use_case"])
    ap.add_argument("--recreate", action="store_true", help="drop and recreate the tables of the schema evidence first (not for the v0.4 database)")
    args = ap.parse_args()
    env = load_env(".env")
    if env["RAIN_LOCAL_DB_NAME"] == protected_databases()["postgres"]:
        print(f"{env['RAIN_LOCAL_DB_NAME']} is the PRD v0.4 database: this tool does not load into it (kept as built)")
        return 3
    if ensure_pg_database(env):
        print(f"created Postgres database {env['RAIN_LOCAL_DB_NAME']}")

    assets = latest_data_assets(env, args.use_case)
    if assets.get("readiness_status") != "synthetic":
        print("data_assets is not synthetic/landed:", assets.get("readiness_status"))
        return 1
    run_dir = assets["landing_uri"].rstrip("/").rsplit("/", 1)[-1]
    local = LANDED / run_dir
    if not local.is_dir():
        local.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["docker", "cp", f"{BUILDER_CONTAINER}:/data/artifacts/landing/rain/{args.use_case}/{run_dir}", str(local)], check=True)
    ddl_tables, fks = split_ddl((profile_dir() / "build_inputs" / "rain_schema.sql").read_text(encoding="utf-8"))
    landed = {t["name"]: t for t in assets["tables"] if t.get("status") == "landed"}
    names = [n for n in ddl_tables if n in landed]
    print(f"run {run_dir}: {len(landed)} landed tables, {len(ddl_tables)} in the DDL, {len(names)} to load; not in DDL: "
          f"{sorted(set(landed) - set(ddl_tables))}")

    with pg_connect(env) as conn:
        existing = {r[0] for r in conn.execute("select table_name from information_schema.tables where table_schema='public'")}
        clash = sorted(existing & set(names))
        if clash and not args.recreate:
            print(f"tables already exist in {env['RAIN_LOCAL_DB_NAME']}: {clash[:5]}... use --recreate to rebuild them")
            return 2
        for n in names:
            conn.execute(f'DROP TABLE IF EXISTS public."{n}" CASCADE')
        for n in names:
            conn.execute(ddl_tables[n])
        total = 0
        for n in names:
            text = (local / f"{n}.csv").read_text(encoding="utf-8")
            header = next(csv.reader(io.StringIO(text)))
            with conn.cursor() as cur, cur.copy(f'COPY public."{n}" ({", ".join(chr(34) + h + chr(34) for h in header)}) FROM STDIN WITH (FORMAT csv, HEADER true)') as cp:
                cp.write(text)
            total += conn.execute(f'select count(*) from public."{n}"').fetchone()[0]
        for t, col, rt, rc in fks:
            if t in names and rt in names:
                conn.execute(f'ALTER TABLE public."{t}" ADD CONSTRAINT "fk_{t}_{col}" FOREIGN KEY ("{col}") REFERENCES public."{rt}"("{rc}")')
        # the PRD's policy: synthetic data is labelled as such wherever it is shown
        for n in names:
            conn.execute(f"COMMENT ON TABLE public.\"{n}\" IS 'SYNTHETIC (labelled): generated by the Data Intelligence Factory from RAIN PRD {prd_version()}; no real patient data.'")
        conn.commit()
        print(f"loaded {len(names)} tables, {total} rows, {sum(1 for t, _, rt, _ in fks if t in names and rt in names)} foreign keys, "
              f"into {env['RAIN_LOCAL_DB_NAME']}.public")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
