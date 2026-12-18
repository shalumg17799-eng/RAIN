"""Step 5 (run time): database roles for the Insights Server's governed executor on rain_local.

Mirrors what dif-insights-server-agents/scripts/load_nfcu_db.py::_setup_access does for NFCU (that script is NFCU-specific,
so this is the RAIN equivalent, outside the repo). The executor never runs as the end user's login: it connects as ONE
app login and does `SET LOCAL ROLE insights_<role>`; the database then refuses every table that role was not granted.

    rain_insights_app            LOGIN, read-only by default, CONNECT on rain_local, NO table privileges of its own
    insights_<persona>           NOLOGIN, USAGE on public + SELECT on exactly the tables of that persona (app.yaml roles)

The app login's password is generated once into config/generated.env (RAIN_INSIGHTS_APP_PASSWORD) and never printed.
Safe to re-run: grants are reset per role first, so a changed persona model is reflected exactly. It works in the active PRD
profile's own database (v0.2: rain_v02) and only creates/changes that profile's persona roles: the PRD v0.4 roles
(insights_rain_*) and rain_local are not touched. The one login is shared by both builds.

    python tools/setup_rain_db_access.py [--verify-only]

The login is NOINHERIT (a deliberate tightening over the NFCU recipe, where the login inherits every persona's grants).
"""
from __future__ import annotations

import argparse
import secrets
import sys
from pathlib import Path

import yaml
from psycopg import sql

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import CONFIG, ensure_generated, load_env, pg_connect, targets  # noqa: E402

APP_LOGIN = "rain_insights_app"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--verify-only", action="store_true")
    args = ap.parse_args()
    env = load_env(".env")
    db = env["RAIN_LOCAL_DB_NAME"]
    roles = yaml.safe_load((CONFIG / "insights-apps" / targets()["app"] / "app.yaml").read_text(encoding="utf-8"))["roles"]
    password = ensure_generated("RAIN_INSIGHTS_APP_PASSWORD", lambda: secrets.token_urlsafe(24))
    env = load_env()  # now including the generated values

    with pg_connect(env) as conn:
        conn.autocommit = True
        existing_tables = {r[0] for r in conn.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'")}
        if not args.verify_only:
            verb = "ALTER ROLE {} WITH LOGIN PASSWORD {}" if conn.execute("SELECT 1 FROM pg_roles WHERE rolname=%s", (APP_LOGIN,)).fetchone() else "CREATE ROLE {} LOGIN PASSWORD {}"
            conn.execute(sql.SQL(verb).format(sql.Identifier(APP_LOGIN), sql.Literal(password)))
            conn.execute(sql.SQL("ALTER ROLE {} SET default_transaction_read_only = on").format(sql.Identifier(APP_LOGIN)))
            # NOINHERIT: membership lets the login `SET ROLE` into a persona role but does NOT hand it the union of every
            # persona's grants. Until the executor runs SET LOCAL ROLE the login can read nothing (fail closed).
            conn.execute(sql.SQL("ALTER ROLE {} NOINHERIT").format(sql.Identifier(APP_LOGIN)))
            conn.execute(sql.SQL("GRANT CONNECT ON DATABASE {} TO {}").format(sql.Identifier(db), sql.Identifier(APP_LOGIN)))
            conn.execute(sql.SQL("GRANT USAGE ON SCHEMA public TO {}").format(sql.Identifier(APP_LOGIN)))
            total = 0
            for app_role, spec in roles.items():
                db_role = sql.Identifier(f"insights_{app_role}")
                if not conn.execute("SELECT 1 FROM pg_roles WHERE rolname=%s", (f"insights_{app_role}",)).fetchone():
                    conn.execute(sql.SQL("CREATE ROLE {} NOLOGIN").format(db_role))
                conn.execute(sql.SQL("REVOKE {} FROM {}").format(db_role, sql.Identifier(APP_LOGIN)))  # re-grant picks up NOINHERIT
                conn.execute(sql.SQL("GRANT {} TO {}").format(db_role, sql.Identifier(APP_LOGIN)))
                conn.execute(sql.SQL("REVOKE ALL ON ALL TABLES IN SCHEMA public FROM {}").format(db_role))
                conn.execute(sql.SQL("GRANT USAGE ON SCHEMA public TO {}").format(db_role))
                tables = sorted(t for t in spec["tables"] if t in existing_tables)
                for t in tables:
                    conn.execute(sql.SQL("GRANT SELECT ON {} TO {}").format(sql.Identifier("public", t), db_role))
                total += len(tables)
                print(f"  insights_{app_role}: SELECT on {len(tables)} tables")
            print(f"{len(roles)} persona roles, {total} grants; login {APP_LOGIN} joins each and holds no table grant of its own")

    # ---- verify as the app login (never as the owner): the database must refuse what a persona was not granted ----
    import psycopg
    ok = True
    with psycopg.connect(host="localhost", port=int(env.get("RAIN_LOCAL_DB_PORT", "5432")), dbname=db, user=APP_LOGIN, password=password, connect_timeout=8) as c:
        c.autocommit = True
        direct = c.execute("SELECT has_table_privilege(current_user, 'public.patient', 'SELECT')").fetchone()[0]
        print(f"login itself may read patient: {direct} (expected False)")
        ok &= direct is False
        for app_role, spec in roles.items():
            granted = set(spec["tables"])
            denied = sorted(existing_tables - granted)[:1]
            c.execute("BEGIN")
            c.execute(sql.SQL("SET LOCAL ROLE {}").format(sql.Identifier(f"insights_{app_role}")))
            one = sorted(granted)[0]
            n = c.execute(sql.SQL("SELECT count(*) FROM {}").format(sql.Identifier("public", one))).fetchone()[0]
            refused = None
            if denied:
                try:
                    c.execute("SAVEPOINT s")
                    c.execute(sql.SQL("SELECT 1 FROM {} LIMIT 1").format(sql.Identifier("public", denied[0])))
                    refused = False
                except psycopg.errors.InsufficientPrivilege:
                    c.execute("ROLLBACK TO SAVEPOINT s")
                    refused = True
            c.execute("ROLLBACK")
            status = "ok" if (n >= 0 and refused in (True, None)) else "PROBLEM"
            ok &= status == "ok"
            print(f"  {app_role:14s} reads {one} ({n} rows); {denied[0] + ' refused' if refused else 'nothing withheld' if refused is None else denied[0] + ' NOT REFUSED'} -> {status}")
    print("access check:", "OK" if ok else "PROBLEMS above")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
