"""Step 1b (build time): run the KAG factory on the RAIN PRD, publishing the use-case KAG into the user's Neo4j database.

    python tools/run_kag_build.py [--rows 500] [--use-case <from the active PRD profile>]

Builds for the PRD named in config/active_prd.txt (v0.2: the 7-persona PRD). ADDITIVE: the profile has its own Neo4j database
(config/prd_v0.2/targets.yaml -> rain-v02-kag) and its own use case (rain-v02), so the PRD v0.4 KAG (rain-local-kag,
use case rain-local) is never touched. --clean (empty the profile's KAG database before a rebuild) is refused for the v0.4
database named in the root .env.

What it does, in order:
  1. creates the profile's Neo4j database when it does not exist (Enterprise edition; nothing is dropped).
  2. registers the KAG instance for kag_id rain:<use case> with the running builder (a kag_instances.yaml inside its
     container: the documented way, read again on every publish, no restart, no code change). Entries already registered
     (the v0.4 one) are kept; this one is added or replaced. The Neo4j password goes into that file because the running
     container has no environment variable for it; the file is mode 600 and lives only in the container.
  3. POSTs the PRD factory extract + the schema evidence + the use-case knowledge to /builds (auto-approved: the
     three human gates are skipped, so READ the artifacts before you rely on them) and waits for the run.
Never prints a secret.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import tempfile
import urllib.request
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ensure_neo4j_database, load_env, neo4j_driver, prd_extract, prd_version, profile_dir, protected_databases, targets  # noqa: E402
from load_landed_data import BUILDER_CONTAINER, api, builder_key  # noqa: E402


def multipart(fields: dict[str, str], files: dict[str, Path]) -> tuple[bytes, str]:
    boundary = uuid.uuid4().hex
    out = bytearray()
    for k, v in fields.items():
        out += f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for k, p in files.items():
        out += (f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"; filename="{p.name}"\r\n'
                f'Content-Type: application/octet-stream\r\n\r\n').encode() + p.read_bytes() + b"\r\n"
    out += f"--{boundary}--\r\n".encode()
    return bytes(out), f"multipart/form-data; boundary={boundary}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--use-case", default=targets()["use_case"])
    ap.add_argument("--rows", type=int, default=500)
    ap.add_argument("--clean", action="store_true", help="empty the profile's own KAG database first (refused for the v0.4 database)")
    args = ap.parse_args()
    env = load_env(".env")
    kag_id = f"rain:{args.use_case}"

    if env["RAIN_KAG_DB_NAME"] == protected_databases()["neo4j"] and args.clean:
        print(f"--clean refused: {env['RAIN_KAG_DB_NAME']} is the PRD v0.4 KAG database and is never wiped")
        return 3
    if ensure_neo4j_database(env):
        print(f"created Neo4j database {env['RAIN_KAG_DB_NAME']}")
    if args.clean:
        d = neo4j_driver(env)
        with d.session(database=env["RAIN_KAG_DB_NAME"]) as s:
            n = s.run("MATCH (n) RETURN count(n) AS n").single()["n"]
            s.run("MATCH (n) DETACH DELETE n").consume()
        d.close()
        print(f"--clean: removed {n} nodes from {env['RAIN_KAG_DB_NAME']}")

    # 2. the KAG instance entry (YAML is a superset of JSON). In the container the host Neo4j is host.docker.internal.
    uri = env["RAIN_KAG_DB_URI"].replace("127.0.0.1", "host.docker.internal").replace("localhost", "host.docker.internal")
    mine = {"kag_id": kag_id, "uri": uri.replace("neo4j://", "bolt://"), "user": env["RAIN_KAG_DB_USER"],
            "password": env["RAIN_KAG_DB_PASSWORD"], "database": env["RAIN_KAG_DB_NAME"]}
    # keep every other registered instance (the PRD v0.4 one): read the file back from the container, replace only this kag_id
    cur = subprocess.run(["docker", "exec", BUILDER_CONTAINER, "cat", "/app/kag_instances.yaml"], capture_output=True, text=True)
    try:
        others = [i for i in json.loads(cur.stdout).get("instances", []) if i.get("kag_id") != kag_id] if cur.returncode == 0 else []
    except ValueError:
        print("existing /app/kag_instances.yaml is not JSON: refusing to overwrite it"); return 4
    entry = {"instances": others + [mine]}
    with tempfile.TemporaryDirectory() as tmp:
        f = Path(tmp) / "kag_instances.yaml"
        f.write_text(json.dumps(entry), encoding="utf-8")
        subprocess.run(["docker", "cp", str(f), f"{BUILDER_CONTAINER}:/app/kag_instances.yaml"], check=True, capture_output=True)
    subprocess.run(["docker", "exec", "-u", "root", BUILDER_CONTAINER, "sh", "-c", "chown dif /app/kag_instances.yaml; chmod 600 /app/kag_instances.yaml"], check=True)
    print(f"KAG instance {kag_id} -> {mine['uri']} database {env['RAIN_KAG_DB_NAME']} (kept {len(others)} other registered instance(s): "
          f"{[i['kag_id'] for i in others]})")

    # 3. the build
    bi = profile_dir() / "build_inputs"
    body, ctype = multipart(
        {"use_case_id": args.use_case, "name": f"RAIN local (PRD {prd_version()})", "auto_approve": "true", "rows_per_table": str(args.rows), "seed": "42"},
        {"prd_file": prd_extract(), "schema_files": bi / "rain_schema.sql", "knowledge_file": bi / "rain_knowledge.yaml"})
    req = urllib.request.Request(env.get("DIF_API_URL", "http://127.0.0.1:8080") + "/builds?wait=true", data=body, method="POST",
                                 headers={"X-API-Key": builder_key(env), "Content-Type": ctype})
    with urllib.request.urlopen(req, timeout=900) as r:
        res = json.load(r)
    print("build:", res["status"], "run", res["run_id"], "| rebuild:", res["rebuild"], "| kag_instance:", res["kag_instance"])
    if res["status"] != "succeeded":
        print(json.dumps(res)[:800]); return 1
    arts = api(env, f"/artifacts?use_case={args.use_case}&include_body=false")
    arts = arts if isinstance(arts, list) else arts.get("artifacts", [])
    kr = max((a for a in arts if a["kind"] == "kag_release"), key=lambda a: a["id"])
    body = api(env, f"/artifacts/{kr['id']}")["body"]
    body = json.loads(body) if isinstance(body, str) else body
    print("kag_release:", "published" if body.get("published") else "NOT published", body.get("counts", {}).get("by_label"), "| validation:", str(body.get("validation"))[:200])
    return 0 if body.get("published") else 1


if __name__ == "__main__":
    raise SystemExit(main())
