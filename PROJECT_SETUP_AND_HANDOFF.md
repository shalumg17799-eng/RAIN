# RAIN x ULTRA — Project Setup and Handoff

This document takes a developer from a clean machine to the same running application that exists
on the original development machine today: ULTRA (the multi-client frontend shell) with RAIN
wired in as a live client, backed by its own FastAPI service, Postgres and Neo4j.

It assumes nothing about the receiving machine: no Docker images, no database, no prior checkout,
no access to any other repository, and no familiarity with this codebase.

**One repository is enough.** `ULTRA/app` — the only part of the separate ULTRA platform repo RAIN
needs — is vendored directly into this branch (see [`ULTRA/VENDORED.md`](ULTRA/VENDORED.md)).
Cloning this branch is the only "source" step; nothing else needs to be cloned.

---

## 1. What "the application" actually is

One `docker compose` project, four long-running containers, plus an optional older UI:

| Service | Built from (in this repo) | Port | What it is |
| --- | --- | --- | --- |
| `ultra` | `ULTRA/app` (Dockerfile) | 8191 | ULTRA shell with RAIN wired in as a client — **the primary UI**. RAIN shows the care-management story (CMO hand-off from the CEO, CHW care management, Dr. Ruiz's care plan) and reads every value from `backend` |
| `backend` | repo root (`deploy/backend/Dockerfile`) | 8000 | `rain-api` — one FastAPI service serving all of RAIN's data, chat, and the legacy `/api/v2` insights router |
| `frontend` | `frontend/rain-app` (Dockerfile) | 8181 | An older, standalone RAIN UI (v0.4, the story from before the leadership feedback). **Not started by default**: `docker compose --profile legacy up -d frontend` |
| `postgres` | `postgres:17` image | 55433 | RAIN's synthetic + public data (database `rain_v4`, plus `rain`/`rain_v3`) |
| `neo4j` | `neo4j:5` image | 17474 (http), 17687 (bolt) | RAIN's knowledge graph (KAG) |

Two more entries are **one-shot** containers (each runs once per `docker compose up` and exits):
`db-apply`, which brings `rain_v4` to what the Ultra care-management UI needs (care plan tables,
medicine dose columns, UI templates, the app role's access to the write-back undo log; idempotent,
`deploy/scripts/apply_ultra_v2.py`), and `neo4j-seed`, which populates Neo4j. Neither is a
long-running service.

There is a second, entirely separate piece of software living in the same repository: an
**agentic build-time platform** (`insights/`, `skills/`, `agents/`, `knowledge-gathering/`) used to
turn a PRD into a data model and to run natural-language queries under governance. It is documented
in the repo's own [`README.md`](README.md) and is **not part of the docker-compose stack above** —
it runs natively on the host, is optional, and nothing in sections 1–8 of this document depends on
it. It is covered separately in [section 9](#9-optional-the-agentic-build-time-platform).

---

## 2. Prerequisites

For the application itself (sections 1–8), a fresh machine needs only:

| Requirement | Why |
| --- | --- |
| **Docker Desktop** (or Docker Engine + Compose v2), with at least **8 GB** of memory allocated to its VM | Everything in section 1 builds and runs inside containers — no local Python or Node install is needed for this part |
| **Git** | To clone the repository |
| ~10 GB free disk | Images, volumes, and the repo itself |

Windows, Linux and macOS all run Docker Desktop and Git the same way from here on; the commands
below are identical on all three except where noted (the one Windows-only script,
`deploy/scripts/make_pg_seed.ps1`, is a maintainer tool for *producing* the seed data below, not
something a recipient ever needs to run).

Section 9 (the optional agentic platform) additionally needs Python 3.11 on the host; that
section says so again where it matters.

---

## 3. Directory layout — what comes from where

```
RAIN/                              <- git clone (the only clone needed)
  docker-compose.yml
  rain-api/
    .env                           <- NOT in git: sent directly, see section 4
    .env.example                   <- the template this is filled in from
  apps/
    keys.local.yaml                <- NOT in git: sent directly, see section 4
  deploy/
    initdb/
      01-roles.sql                 <- NOT in git: sent directly, see section 4
      02-rain.sql                  <- NOT in git: sent directly, see section 4
      03-rain-v3.sql               <- NOT in git: sent directly, see section 4
      04-rain-v4.sql               <- NOT in git: sent directly, see section 4
  frontend/rain-app/
  ULTRA/
    app/                           <- vendored (part of this repo, see ULTRA/VENDORED.md)
  insights/, skills/, agents/,     <- the separate, optional agentic platform (section 9)
  knowledge-gathering/
```

Everything under `RAIN/` comes from one `git clone` of this branch, **except** the four items
marked "sent directly" above — those are gitignored (secrets, or a data dump too large for git)
and must come from whoever has the working environment today, over a channel other than GitHub
(a shared drive, zipped and sent directly, etc.), landing at exactly the paths shown.

---

## 4. The four files that are not in git

| File | Why it's not in git | What happens without it |
| --- | --- | --- |
| `rain-api/.env` | Holds `ANTHROPIC_API_KEY` and local DB connection values | Backend falls back to the defaults baked into the code (works for Postgres/Neo4j if their passwords are left at the compose defaults below; LLM-backed `/api/v2` extras are disabled without a real key) |
| `apps/keys.local.yaml` | Holds the SHA-256 hashes (not the raw tokens) of the `/api/v2` bearer keys | **The backend container refuses to start at all without a valid, non-empty keys file** (`insights/api/auth.py`: *"Fail closed: no keys, no server."*) — this is the one file that is a hard requirement, not a graceful-degradation case |
| `deploy/initdb/01-roles.sql` … `04-rain-v4.sql` | ~84 MB combined; this is a *data* dump (from `deploy/scripts/make_pg_seed.ps1`), not source | Postgres starts up with database `rain` empty — no synthetic data, no public data, nothing for the app to show |
| — | — | — |

Get all three from the person who has the working environment, placed exactly at the paths shown
in section 3, **before the first `docker compose up`** (Postgres and the keys file are only read
on first container creation / first request — see section 8's note on this).

`rain-api/.env.example` lists every key `rain-api/.env` can hold, with a comment on what each one
is for and what happens if it's left blank; copy it to `.env` and fill in real values, or use the
real file sent to you.

There is currently no lightweight way to mint a fresh, valid `apps/keys.local.yaml` without either
(a) getting the real file, or (b) running the repo's full `bootstrap.py --app rain`, which also
touches Postgres role/RLS setup and can overwrite the hand-tuned `apps/rain/app.yaml` and
`apps/rain/catalog/snapshot.json` — **don't run that on a machine that already has a working
setup**; for a genuinely fresh machine it is an option, but getting the file sent directly is
simpler and carries no risk of mismatched tokens with `frontend/rain-app`'s build.

---

## 5. Step-by-step: zero to running

```sh
# 1. Clone (this is the only clone needed — ULTRA/app is already in this branch)
git clone https://github.com/shalumg17799-eng/RAIN.git
cd RAIN
git checkout RAIN4.0_ULTRA_integratrion

# 2. Place the three files from section 4 at:
#      rain-api/.env
#      apps/keys.local.yaml
#      deploy/initdb/01-roles.sql, 02-rain.sql, 03-rain-v3.sql, 04-rain-v4.sql

# 3. Build and start everything
docker compose up -d --build
```

That one `docker compose up -d --build` is the whole startup sequence. In order, automatically:

1. `postgres` starts and, because its data volume is new, runs every `.sql` file in
   `deploy/initdb/` once (standard Postgres entrypoint behavior) — this loads `rain`, `rain_v3`,
   `rain_v4` and all seed data. Its healthcheck (`pg_isready`) only reports healthy once this has
   finished.
2. `neo4j` starts and reports healthy once it accepts Cypher queries.
3. `db-apply` runs once Postgres is healthy and applies the care-management additions to `rain_v4`
   (it changes nothing on a database that already has them). `neo4j-seed` then runs once, after
   Postgres, Neo4j and `db-apply` are done. It checks whether Neo4j already
   holds a release; if not (a fresh volume), it runs `scripts/e2e/kag_v4_refresh.py` against the
   now-loaded `rain_v4` database and publishes the KAG, then exits 0. **No manual KAG step is
   needed on a fresh setup.**
4. `backend` starts once Postgres and Neo4j are healthy, composes its own `rain-api/.env` from the
   mounted secrets plus docker-network overrides (`deploy/backend/entrypoint.sh`), and starts
   `rain-api/main.py` under `uvicorn`.
5. `ultra` starts once `backend` is up, serving its own nginx-built bundle.

### Validate

```sh
curl http://localhost:8000/health                                   # backend      -> 200
curl http://localhost:8191/                                         # ultra        -> 200
curl "http://localhost:8191/api/v4/ui2/data?clientId=rain"           # RAIN data through ultra -> 200
curl http://localhost:8181/                                         # legacy frontend -> 200 (only with --profile legacy)
curl http://localhost:17474/                                        # neo4j http   -> 200
docker exec $(docker compose ps -q postgres) pg_isready -U postgres -d rain
```

Then open `http://localhost:8191/login/rain`, log in, and use the persona switcher in the top
header to exercise all six personas: CMO, CIO, State, CHW, Access, Patient.

### Shut down / restart

```sh
docker compose down        # stops everything, KEEPS the data volumes
docker compose up -d       # starts again with the same data, no reseed
docker compose down -v     # also destroys the volumes; next `up` reseeds from scratch (needs section 4's files in place again)
```

---

## 6. Environment variables (complete reference)

All of these are read by `rain-api`. Compose already supplies the `PG_*`/`NEO4J_*` connection
values as container-network overrides (`docker-compose.yml`'s `backend`/`neo4j-seed` services) —
the ones below matter mainly for `rain-api/.env` itself and for running anything natively (outside
docker) on the host.

| Variable | Purpose | If unset |
| --- | --- | --- |
| `PG_HOST`, `PG_PORT` | Postgres connection | Default `127.0.0.1`/`5432` (docker overrides to `postgres`/`5432`) |
| `PG_DB` / `PG_DB_V3` / `PG_DB_V4` | Which database each API version reads | Default `rain` / `rain_v3` / `rain_v4` |
| `PG_USER`, `PG_PASSWORD` | Postgres credentials | Default `rain_app` / `rain_dev_pw` |
| `NEO4J_URI`, `NEO4J_USER`, `NEO4J_PASSWORD`, `NEO4J_DATABASE` | Neo4j connection | Default `bolt://127.0.0.1:7687` / `neo4j` / `password` / `neo4j` (docker overrides the URI to `bolt://neo4j:7687`) |
| `ANTHROPIC_API_KEY` | LLM calls for the `/api/v2` insights router (NOT used by the core `/api/v4` RAIN x ULTRA chat, which is deterministic) | `/api/v2`'s LLM-backed features are disabled; nothing else is affected |
| `INSIGHTS_LLM_PROVIDER`, `INSIGHTS_LLM_MODEL`, `INSIGHTS_LLM_MODEL_FAST`, `INSIGHTS_LLM_TIMEOUT_S` | Same scope as `ANTHROPIC_API_KEY` — config for the `/api/v2` LLM gateway | `INSIGHTS_LLM_PROVIDER` defaults to `none`, which cleanly disables that router's LLM calls |
| `RAIN_QUERY_PACK` | Picks which persona-query SQL pack loads | Has a code default; only relevant if you're intentionally switching packs |
| `PG_ADMIN_PASSWORD` | The `postgres` container's own superuser password (compose-level, not `rain-api/.env`) | Defaults to `root` |
| `BACKEND_PORT`, `FRONTEND_PORT`, `ULTRA_PORT`, `PG_HOST_PORT`, `NEO4J_HTTP_PORT`, `NEO4J_BOLT_PORT` | Host port overrides (compose-level) | Default to 8000/8181/8191/55433/17474/17687 |

---

## 7. MCP and tool inventory

This section exists because MCP is sometimes assumed to be load-bearing for an "agentic" project.
Here it is scoped precisely:

**The deployed application in section 1 — `ultra`, `backend`, `frontend`, `postgres`, `neo4j` — has
no MCP dependency of any kind.** Nothing in that stack starts, calls, or configures an MCP server.

Exactly **one** real MCP server is configured anywhere in this repository:

| Name | Purpose | Config | Used by |
| --- | --- | --- | --- |
| `atlassian` (Atlassian Rovo MCP — Jira/Confluence/Bitbucket) | Lets the *agentic build-time platform* look things up in Jira/Confluence during PRD intake | `mcp_servers.yaml` (repo root, committed — only `${ATLASSIAN_EMAIL}`/`${ATLASSIAN_API_KEY}` placeholders, no real credentials) | `dif/mcp_client.py`, called from the `mcp-call` knowledge-gathering skill, and from `dif/app.py`'s own `/mcp/servers` endpoints |

`dif/app.py` ("DIF Data Intelligence Factory") is a **separate FastAPI service, not part of
`docker-compose.yml`** — it has no container, no port mapping, nothing wiring it into the stack in
section 1. It is part of the optional platform in section 9 and is only relevant if you intend to
use that platform's Atlassian integration; `ATLASSIAN_EMAIL`/`ATLASSIAN_API_KEY` are plain
environment variables, read the same way `ANTHROPIC_API_KEY` is.

A fresh machine that only wants the application in section 1 does not need to configure, discover,
or validate any MCP server.

---

## 8. Database and data reproducibility — details

- **Postgres** self-seeds entirely from `deploy/initdb/*.sql` on a brand-new volume. There is no
  separate "run migrations" step. To regenerate those SQL files from a live database (maintainer
  task, not a recipient task), use `deploy/scripts/make_pg_seed.ps1` (Windows/PowerShell — this is
  the one tool in this repo that is not cross-platform, and it is never run by whoever is *receiving*
  this handoff).
- **Neo4j** has exactly one real index defined anywhere in the KAG-building code:
  `CREATE INDEX kag_enterprise_key IF NOT EXISTS FOR (n:Enterprise) ON (n.key, n.release)`
  (`scripts/e2e/kag_v4_refresh.py`). There are no uniqueness constraints. The graph is tagged with a
  `release` property on every node so successive publishes don't collide.
- **To update an already-published KAG** (not needed on a fresh setup — only if you change the
  underlying Postgres data and want the graph to reflect it):
  `docker compose run --rm neo4j-seed` will report "KAG already published ... nothing to do" and
  exit — the one-shot seed deliberately never overwrites an existing release. Instead run, with
  Postgres reachable: `python scripts/e2e/kag_v4_refresh.py` from the repo root (inside the backend
  container, or natively with the repo root on `PYTHONPATH` and the same `PG_*`/`NEO4J_*`
  environment variables as section 6).
- **Timing gotcha**: `neo4j-seed`'s `depends_on: service_healthy` on `postgres` relies on
  `pg_isready` not reporting healthy until the init scripts have finished running — this is standard
  behavior for the official `postgres` image, but if you ever swap in a different Postgres image or
  healthcheck, re-verify this ordering before assuming the automatic KAG publish will see the loaded
  data.

---

## 9. Optional: the agentic build-time platform

`insights/`, `skills/`, `agents/`, `knowledge-gathering/`, `dif/` — a LangGraph-based platform for
(a) natural-language querying over governed data and (b) turning a PRD document into a data model,
synthetic scenarios, and a KAG publish. It is fully documented in the repo's own
[`README.md`](README.md) and `insights/prd/README.md`; this section only says how it relates to
sections 1–8, not how to use it.

**Relationship to the deployed application**: none at runtime. The deployed `backend` container
imports `insights.api.rain_adapter` to mount the legacy `/api/v2` router (hence `PYTHONPATH=/app`
in `deploy/backend/Dockerfile`), but the core RAIN x ULTRA chat path (`/api/v4/*`, what `ultra`
actually calls) never reaches into this platform and never calls an LLM.

**To run it at all, on the host** (not in docker):

```sh
python -m venv .venv                    # Python 3.11 — this repo's checked-in .venv targets 3.11.9
# Windows: .venv\Scripts\activate   |   Linux/macOS: source .venv/bin/activate
pip install -r requirements-insights.txt -r requirements-dif.txt
python -m unittest discover -s insights -p "test_*.py" -t .    # validates the install
```

Further commands (`python -m insights.prd.pipeline ...`, the NLQ demo CLI, `dif/app.py`) are in the
README files referenced above. `ANTHROPIC_API_KEY` (section 6) is required for any of this to call
an LLM; without it, `INSIGHTS_LLM_PROVIDER` stays at its default of `none` and these tools report
that cleanly rather than failing unexpectedly.

---

## 10. Fresh-machine acceptance test

The handoff is complete only when someone who has never touched this project can, using only this
document and this branch:

- [ ] Clone the branch (section 5, step 1) — no second repository involved
- [ ] Place the three items from section 4 at the paths in section 3
- [ ] Run `docker compose up -d --build` once, successfully, with no manual KAG or migration step
- [ ] See all five containers report healthy / running (`docker compose ps`)
- [ ] Pass every check in section 5's "Validate" block
- [ ] Log in at `http://localhost:8191/login/rain` and get a real answer from each of the six
      personas (not a loading spinner or an error)
- [ ] Run `docker compose down` then `docker compose up -d` and see the same data, instantly (no
      reseed)
- [ ] Run `docker compose down -v` then `docker compose up -d --build` and watch the whole stack
      reseed itself from the files in section 4 alone

## 11. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `backend` container exits immediately, logs mention `StartupError` / "no API keys are configured" | `apps/keys.local.yaml` is missing, empty, or malformed | Get the real file (section 4) and place it at `apps/keys.local.yaml`, then `docker compose up -d backend` |
| `docker compose build` fails: path not found for `./ULTRA/app` | Shouldn't happen on this branch (it's vendored) — check you're on `RAIN4.0_ULTRA_integratrion` and that `ULTRA/app/Dockerfile` exists in your checkout | `git status`; re-clone if the folder is genuinely missing |
| Chat loads but shows placeholder/empty data | `rain-api/.env` missing, or Postgres came up with an empty `rain_v4` | Confirm `rain-api/.env` exists; confirm the four SQL files were present *before* the first `docker compose up` (see the next row if they weren't) |
| Postgres tables are empty after `docker compose up` | The SQL files in `deploy/initdb/` weren't in place before Postgres' first start — the official image only runs init scripts once, on a brand-new volume | `docker compose down -v` to discard the (empty) volume, place the SQL files, then `docker compose up -d --build` again |
| Rebuilt the `ultra` (or any) image but the running container didn't change | `docker compose up -d` doesn't always recreate a container just because its image was rebuilt | `docker compose up -d --force-recreate <service>` |
| Docker build is very slow or runs out of memory | Docker Desktop's VM has too little memory | Settings → Resources → raise memory to 8 GB or more |
| Legacy frontend (`:8181`) chat falls back to scripted answers instead of live `/api/v2` responses | Its build-time `VITE_RAIN_KEY_*` tokens don't match the bearer keys in your `apps/keys.local.yaml` (they must be generated together) | Not a failure of the core app — `ultra` (`:8191`) is unaffected. To fix, get a matching pair of `apps/keys.local.yaml` + frontend build from the same source, or rebuild both together |

---

## 12. What this document does not claim

- Validated end-to-end on **Windows with Docker Desktop**, including a from-scratch
  `docker compose down -v` + `up -d --build` cycle. Linux and macOS use the identical `docker
  compose` commands and the same images, but have not been executed here — if something differs,
  it is almost certainly in a host-level detail (file permissions, line endings, Docker Desktop
  resource settings), not in this repo's configuration.
- The agentic platform in section 9 is documented by reference, not re-validated here; see its own
  README files and test suites for that.
