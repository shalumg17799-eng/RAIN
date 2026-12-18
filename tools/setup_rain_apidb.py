"""Step 6 (run time): the Insights API's own database ("UltraMaster") for the RAIN client, plus the platform secrets.

Why: the Insights Server resolves, per request, WHERE a client's data and KAG live from the `data_sources` table of the
Insights API database (read with a read-only login, passwords Fernet-encrypted), and the Insights API logs users in from its
`personas` table. Neither can be pre-wired from files, so this stands the database up and fills it:

  host Postgres   role rain_api (owner)      database rain_ultramaster      (insights-api/db/01_schema.sql applied)
                  role rain_apidb_ro         SELECT on data_sources only -> INSIGHTS_APIDB_URL for the Insights Server
  rows            market health_care, the profile's client (rain for PRD v0.4, rain_v02 for PRD v0.2) with its personas (id == Insights
                  Server role, one login each), and its data_sources: datasource 'RAIN Local DB' and kag 'RAIN Local KAG', pointing at
                  the profile's own databases (v0.4: rain_local / rain-local-kag; v0.2: rain_v02 / rain-v02-kag).
                  ADDITIVE: only this client's rows are written; the other client's rows are not touched.
  secrets         config/generated.env (ENCRYPTION_KEY, JWT_SECRET, ADMIN_PASSWORD, db passwords, persona logins) - never printed

The rows are written by a throw-away container of the Insights API image running tools/container/seed_rain_apidb.py, so the
API's own hash_password and DataSourcesService (Fernet) are used unchanged. Safe to re-run.

    python tools/setup_rain_apidb.py
"""
from __future__ import annotations

import base64
import json
import os
import secrets
import subprocess
import sys
from pathlib import Path

import yaml
from psycopg import sql

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, ensure_generated, load_env, pg_connect, prd_version, profile_dir, targets  # noqa: E402

DB = "rain_ultramaster"
API_ROLE = "rain_api"
RO_ROLE = "rain_apidb_ro"
CLIENT = targets()["client"]   # rain (PRD v0.4) or rain_v02 (PRD v0.2): a second client in the same API database, side by side
# underscore, not the API seed's 'health-care': the Insights Server's market_id must match ^[a-z][a-z0-9_]{0,62}$ (HTTP 422 otherwise)
MARKET = "health_care"
IMAGE = "rain-insights-api:local"


def main() -> int:
    env0 = load_env(".env")
    personas = yaml.safe_load((profile_dir() / "rain_personas.yaml").read_text(encoding="utf-8"))["personas"]
    fernet = lambda: base64.urlsafe_b64encode(os.urandom(32)).decode()  # noqa: E731  (a Fernet key is 32 url-safe base64 bytes)
    ensure_generated("ENCRYPTION_KEY", fernet)
    ensure_generated("JWT_SECRET", lambda: secrets.token_urlsafe(48))
    ensure_generated("ADMIN_PASSWORD", lambda: secrets.token_urlsafe(24))
    ensure_generated("RAIN_API_DB_PASSWORD", lambda: secrets.token_urlsafe(24))
    ensure_generated("RAIN_APIDB_RO_PASSWORD", lambda: secrets.token_urlsafe(24))
    for pid in personas:
        ensure_generated(f"RAIN_LOGIN_PASSWORD_{pid.upper()}", lambda: secrets.token_urlsafe(14))
    env = load_env()
    assert env.get("RAIN_INSIGHTS_APP_PASSWORD"), "run tools/setup_rain_db_access.py first"

    # ---- 1. database, owner role, schema ---------------------------------------------------------------------------
    with pg_connect(env, dbname="postgres") as c:
        c.autocommit = True
        verb = "ALTER ROLE {} WITH LOGIN PASSWORD {}" if c.execute("SELECT 1 FROM pg_roles WHERE rolname=%s", (API_ROLE,)).fetchone() else "CREATE ROLE {} LOGIN PASSWORD {}"
        c.execute(sql.SQL(verb).format(sql.Identifier(API_ROLE), sql.Literal(env["RAIN_API_DB_PASSWORD"])))
        if not c.execute("SELECT 1 FROM pg_database WHERE datname=%s", (DB,)).fetchone():
            c.execute(sql.SQL("CREATE DATABASE {} OWNER {}").format(sql.Identifier(DB), sql.Identifier(API_ROLE)))
            print(f"created database {DB} (owner {API_ROLE})")
    schema_sql = (ROOT / "insights-api" / "db" / "01_schema.sql").read_text(encoding="utf-8")
    with pg_connect(env, dbname=DB, user=API_ROLE, password=env["RAIN_API_DB_PASSWORD"]) as c:
        c.execute(schema_sql)  # idempotent (IF NOT EXISTS)
        # GAP BETWEEN THE TWO MODULES (neither is changed): the Insights Server's readiness check and offline tools read
        # `client_personas` (client_name, market, is_active) from this database (insights/apidb/sources.py, its deploy SQL
        # grants it to the read-only role), but the current Insights API schema/migrations no longer create it. Same columns
        # as the API's onboard_halvora.py writes.
        c.execute("CREATE TABLE IF NOT EXISTS client_personas ("
                  "persona_id TEXT PRIMARY KEY, client_name VARCHAR(128) NOT NULL, market VARCHAR(128) NOT NULL, "
                  "display_name VARCHAR(255), role VARCHAR(255), is_active BOOLEAN NOT NULL DEFAULT true, "
                  "created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())")
        for pid, p in personas.items():
            c.execute("INSERT INTO client_personas (persona_id, client_name, market, display_name, role) VALUES (%s,%s,%s,%s,%s) "
                      "ON CONFLICT (persona_id) DO UPDATE SET client_name=EXCLUDED.client_name, market=EXCLUDED.market, "
                      "display_name=EXCLUDED.display_name, role=EXCLUDED.role, is_active=true",
                      (pid, CLIENT, MARKET, p["name"], p["title"]))
        c.commit()

    # ---- 2. rows, written by the API's own code in a throw-away container ----------------------------------------
    seed = {
        "market": {"id": MARKET, "name": "Health Care"},
        "client": {"id": CLIENT, "name": f"RAIN - Rural AI Network (PRD {prd_version()})", "tagline": "Care Intelligence (synthetic data)", "primary_color": "#0F766E", "slug": CLIENT},
        "personas": [
            {"id": pid, "username": pid, "name": p["name"], "role": p["title"], "greeting": p["name"].split()[0].rstrip(","),
             "initials": "".join(w[0] for w in p["name"].replace(",", "").split()[:2]).upper(), "is_default": i == 0,
             "password": env[f"RAIN_LOGIN_PASSWORD_{pid.upper()}"]}
            for i, (pid, p) in enumerate(personas.items())],
        "data_sources": [
            {"client_name": CLIENT, "market": MARKET, "source_name": "RAIN Local DB", "source_category": "datasource",
             "source_type": "postgresql", "host_url": "host.docker.internal:5432", "database_name": env["RAIN_LOCAL_DB_NAME"],
             "username": "rain_insights_app", "password": env["RAIN_INSIGHTS_APP_PASSWORD"],
             "options": {"default_schema": "public", "schemas": ["public"]}},
            {"client_name": CLIENT, "market": MARKET, "source_name": "RAIN Local KAG", "source_category": "kag",
             "source_type": "neo4j", "host_url": "bolt://host.docker.internal:7687", "database_name": env["RAIN_KAG_DB_NAME"],
             "username": env["RAIN_KAG_DB_USER"], "password": env["RAIN_KAG_DB_PASSWORD"], "options": {}},
        ],
    }
    child_env = {**os.environ,
                 "DATABASE_URL": f"postgresql://{API_ROLE}:{env['RAIN_API_DB_PASSWORD']}@host.docker.internal:5432/{DB}",
                 "ENCRYPTION_KEY": env["ENCRYPTION_KEY"], "JWT_SECRET": env["JWT_SECRET"], "ADMIN_PASSWORD": env["ADMIN_PASSWORD"],
                 "RAIN_SEED_JSON": json.dumps(seed)}
    cmd = ["docker", "run", "--rm", "--add-host", "host.docker.internal:host-gateway", "-e", "PYTHONPATH=/app",
           "-e", "DATABASE_URL", "-e", "ENCRYPTION_KEY", "-e", "JWT_SECRET", "-e", "ADMIN_PASSWORD", "-e", "RAIN_SEED_JSON",
           "-v", f"{ROOT / 'tools' / 'container'}:/seed:ro", IMAGE, "python", "/seed/seed_rain_apidb.py"]
    r = subprocess.run(cmd, env=child_env, capture_output=True, text=True)
    print(r.stdout.strip())
    if r.returncode:
        print("seed failed:", r.stderr.strip()[-1500:])
        return 1

    # ---- 3. the read-only login the Insights Server uses ---------------------------------------------------------
    with pg_connect(env, dbname=DB) as c:
        c.autocommit = True
        # rows of an earlier run that used another market id (this client only)
        c.execute("DELETE FROM data_sources WHERE client_name = %s AND market <> %s", (CLIENT, MARKET))
        c.execute("DELETE FROM markets m WHERE m.id <> %s AND m.id = 'health-care' AND NOT EXISTS (SELECT 1 FROM clients WHERE market_id = m.id) "
                  "AND NOT EXISTS (SELECT 1 FROM personas WHERE market_id = m.id)", (MARKET,))
        verb = "ALTER ROLE {} WITH LOGIN PASSWORD {}" if c.execute("SELECT 1 FROM pg_roles WHERE rolname=%s", (RO_ROLE,)).fetchone() else "CREATE ROLE {} LOGIN PASSWORD {}"
        ro = sql.Identifier(RO_ROLE)
        c.execute(sql.SQL(verb).format(ro, sql.Literal(env["RAIN_APIDB_RO_PASSWORD"])))
        c.execute(sql.SQL("ALTER ROLE {} SET default_transaction_read_only = on").format(ro))
        c.execute(sql.SQL("GRANT CONNECT ON DATABASE {} TO {}").format(sql.Identifier(DB), ro))
        c.execute(sql.SQL("GRANT USAGE ON SCHEMA public TO {}").format(ro))
        c.execute(sql.SQL("REVOKE ALL ON ALL TABLES IN SCHEMA public FROM {}").format(ro))
        c.execute(sql.SQL("GRANT SELECT ON {} TO {}").format(sql.Identifier("public", "data_sources"), ro))
        if c.execute("SELECT to_regclass('public.client_personas')").fetchone()[0]:  # only some API versions create it
            c.execute(sql.SQL("GRANT SELECT ON {} TO {}").format(sql.Identifier("public", "client_personas"), ro))
    with pg_connect(env, dbname=DB, user=RO_ROLE, password=env["RAIN_APIDB_RO_PASSWORD"]) as c:
        n = c.execute("SELECT count(*) FROM data_sources WHERE client_name=%s AND market=%s AND is_active", (CLIENT, MARKET)).fetchone()[0]
        can_write = c.execute("SELECT has_table_privilege(current_user, 'public.data_sources', 'INSERT')").fetchone()[0]
        can_users = c.execute("SELECT has_table_privilege(current_user, 'public.personas', 'SELECT')").fetchone()[0]
    print(f"{RO_ROLE}: reads {n} active data_sources of {CLIENT}/{MARKET}; may insert: {can_write}; may read personas: {can_users}")
    return 0 if (n == 2 and not can_write and not can_users) else 1


if __name__ == "__main__":
    raise SystemExit(main())
