"""Runs INSIDE a throw-away container of the Insights API image (see tools/setup_rain_apidb.py), so the API's own code does
the hashing and the encryption: app.core.security.hash_password for persona logins and DataSourcesService.create (Fernet,
the same ENCRYPTION_KEY the Insights Server decrypts with) for the data-source and KAG rows. Nothing in the repo is changed.

Input: RAIN_SEED_JSON in the environment (never on the command line). Output: counts only, never a secret.
"""
import asyncio
import json
import os

from app.core.security import hash_password
from app.db.connection import close_pool, get_pool, init_pool
from app.db.migrations import run_migrations
from app.models.request import DataSourceIn
from app.services.datasources import DataSourcesService


async def main() -> None:
    seed = json.loads(os.environ["RAIN_SEED_JSON"])
    await init_pool()
    try:
        await run_migrations()
        pool = await get_pool()
        m, c = seed["market"], seed["client"]
        async with pool.acquire() as conn:
            async with conn.transaction():
                await conn.execute(
                    "INSERT INTO markets (id, name, gradient_from, gradient_to) VALUES ($1,$2,$3,$4) "
                    "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name",
                    m["id"], m["name"], "#10b981", "#0ea5e9")
                await conn.execute(
                    "INSERT INTO clients (id, market_id, name, tagline, primary_color, slug) VALUES ($1,$2,$3,$4,$5,$6) "
                    "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, tagline = EXCLUDED.tagline, market_id = EXCLUDED.market_id",
                    c["id"], m["id"], c["name"], c["tagline"], c["primary_color"], c["slug"])
                for p in seed["personas"]:
                    await conn.execute(
                        "INSERT INTO personas (id, client_id, market_id, name, initials, role, greeting, is_default, username, password_hash) "
                        "VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) "
                        "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, initials = EXCLUDED.initials, role = EXCLUDED.role, "
                        "greeting = EXCLUDED.greeting, is_default = EXCLUDED.is_default, username = EXCLUDED.username, "
                        "password_hash = EXCLUDED.password_hash, client_id = EXCLUDED.client_id, market_id = EXCLUDED.market_id, is_active = true",
                        p["id"], c["id"], m["id"], p["name"], p["initials"], p["role"], p["greeting"], p["is_default"],
                        p["username"], hash_password(p["password"]))
                # the rows of this client and market are ours alone: replace them so a re-run reflects the config
                await conn.execute("DELETE FROM data_sources WHERE client_name = $1 AND market = $2", c["id"], m["id"])
        svc = DataSourcesService()
        made = []
        for row in seed["data_sources"]:
            out = await svc.create(DataSourceIn(**row))
            made.append(f"{out.source_category}/{out.source_type} '{out.source_name}' queryable={out.queryable} has_password={out.has_password}")
        async with pool.acquire() as conn:
            n_p = await conn.fetchval("SELECT count(*) FROM personas WHERE client_id = $1", c["id"])
        print(f"client {c['id']} / market {m['id']}: {n_p} personas")
        for line in made:
            print("  data source:", line)
    finally:
        await close_pool()


asyncio.run(main())
