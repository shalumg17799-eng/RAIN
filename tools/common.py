"""Shared helpers for the RAIN unified-platform tools. Nothing here touches the three cloned repositories.

Every connection detail comes from the root .env (the user's LOCAL DB / KAG / LLM details) and, for the values this
setup generates (keys, secrets), from config/generated.env. Secrets are never printed.
"""
from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "config"


def load_env(*names: str, raw: bool = False) -> dict[str, str]:
    """Read KEY=VALUE files (default: root .env then config/generated.env). Real environment variables win.

    The active PRD profile (config/prd_<v>/targets.yaml) may name its own Postgres and Neo4j databases; they replace
    RAIN_LOCAL_DB_NAME / RAIN_KAG_DB_NAME so every tool follows the profile. raw=True returns the .env values as written
    (the PRD v0.4 targets), which is how the tools refuse to wipe them."""
    files = [ROOT / n for n in names] if names else [ROOT / ".env", CONFIG / "generated.env"]
    env: dict[str, str] = {}
    for f in files:
        if not f.is_file():
            continue
        for text_line in f.read_text(encoding="utf-8").splitlines():
            line = text_line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    env.update({k: v for k, v in os.environ.items() if k in env})
    if not raw:
        t = targets()
        if t.get("pg_db"):
            env["RAIN_LOCAL_DB_NAME"] = t["pg_db"]
        if t.get("kag_db"):
            env["RAIN_KAG_DB_NAME"] = t["kag_db"]
    return env


def targets() -> dict:
    """Where the active PRD profile builds: use case id, Insights app / client id, and (optional) its own databases."""
    import yaml

    t = {"use_case": "rain-local", "app": "rain", "client": "rain"}
    f = profile_dir() / "targets.yaml"
    if f.is_file():
        t.update(yaml.safe_load(f.read_text(encoding="utf-8")) or {})
    return t


def protected_databases() -> dict[str, str]:
    """The databases of the first build (PRD v0.4), as the user's .env names them. No tool may wipe or recreate their content."""
    e = load_env(".env", raw=True)
    return {"postgres": e.get("RAIN_LOCAL_DB_NAME", ""), "neo4j": e.get("RAIN_KAG_DB_NAME", "")}


def ensure_pg_database(env: dict[str, str]) -> bool:
    """Create the profile's Postgres database when it does not exist yet (additive; never drops). Returns True when created."""
    from psycopg import sql

    name = env["RAIN_LOCAL_DB_NAME"]
    with pg_connect(env, dbname="postgres") as c:
        c.autocommit = True
        if c.execute("SELECT 1 FROM pg_database WHERE datname=%s", (name,)).fetchone():
            return False
        c.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(name)))
        return True


def ensure_neo4j_database(env: dict[str, str]) -> bool:
    """Create the profile's Neo4j database when it does not exist yet (Enterprise; additive). Returns True when created."""
    name = env["RAIN_KAG_DB_NAME"]
    d = neo4j_driver(env)
    try:
        with d.session(database="system") as s:
            if any(r["name"] == name for r in s.run("SHOW DATABASES YIELD name")):
                return False
            s.run(f"CREATE DATABASE `{name}` WAIT").consume()
            return True
    finally:
        d.close()


# ---- which PRD the build is for --------------------------------------------------------------------------------------
# Everything that depends on the PRD (the factory extract, the persona/access model, the concept map, the example SQL, the
# schema evidence and knowledge given to the factory) lives in config/prd_<version>/. config/active_prd.txt names the one the
# tools work on; the environment variable RAIN_PRD overrides it for a single command.
PRD_EXTRACTS = {
    "v0.2": "RAIN_Platform_PRD_v0.2_factory_extract.txt",   # 7 personas, 2 use cases (smart scheduling, population health)
    "v0.4": "RAIN_Platform_PRD_v0.4_factory_extract.txt",   # 14 personas, value-based care added
}


def prd_version() -> str:
    v = os.environ.get("RAIN_PRD") or (CONFIG / "active_prd.txt").read_text(encoding="utf-8").strip()
    if v not in PRD_EXTRACTS:
        raise SystemExit(f"unknown PRD version {v!r}; choose one of {sorted(PRD_EXTRACTS)} (config/active_prd.txt or RAIN_PRD)")
    return v


def profile_dir() -> Path:
    return CONFIG / f"prd_{prd_version()}"


def prd_extract() -> Path:
    return ROOT / "RAIN_prd" / PRD_EXTRACTS[prd_version()]


GENERATED = CONFIG / "generated.env"


def ensure_generated(key: str, factory) -> str:
    """Return config/generated.env[key], creating it with factory() when absent. The value is never printed."""
    current = load_env("config/generated.env").get(key)
    if current:
        return current
    value = factory()
    GENERATED.parent.mkdir(parents=True, exist_ok=True)
    if not GENERATED.exists():
        GENERATED.write_text("# GENERATED secrets for the unified RAIN runtime. Not for version control. Never print.\n", encoding="utf-8")
    with GENERATED.open("a", encoding="utf-8") as f:
        f.write(f"{key}={value}\n")
    return value


def pg_connect(env: dict[str, str], dbname: str | None = None, **kw):
    import psycopg

    return psycopg.connect(
        host=kw.pop("host", "localhost"),
        port=int(env.get("RAIN_LOCAL_DB_PORT", "5432")),
        dbname=dbname or env["RAIN_LOCAL_DB_NAME"],
        user=kw.pop("user", env["RAIN_LOCAL_DB_USER"]),
        password=kw.pop("password", env["RAIN_LOCAL_DB_PASSWORD"]),
        connect_timeout=8,
        **kw,
    )


def neo4j_driver(env: dict[str, str]):
    from neo4j import GraphDatabase

    uri = env.get("RAIN_KAG_DB_URI_HOST", env["RAIN_KAG_DB_URI"])
    return GraphDatabase.driver(uri, auth=(env["RAIN_KAG_DB_USER"], env["RAIN_KAG_DB_PASSWORD"]))
