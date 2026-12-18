# RAIN unified platform: build time and run time in one place

The three cloned repositories are **unmodified** (`git status` is clean in each; the only untracked file is the
`docker-compose.override.yml` that was already in `dif-insights-server-agents`). Everything below lives outside them: `tools/`, `config/`,
`docker-compose.yml`.

## Two builds, side by side (nothing of the first was removed)

| | **PRD v0.4** (first build, kept as built) | **PRD v0.2** (7 personas, built second) |
|---|---|---|
| PRD input | `RAIN_Platform_PRD_v0.4_factory_extract.txt` (14 personas, value-based care) | `RAIN_Platform_PRD_v0.2_factory_extract.txt` (7 personas, UC-01 smart scheduling, UC-02 population health) |
| Builder use case / KAG id | `rain-local` / `rain:rain-local` | `rain-v02` / `rain:rain-v02` |
| KAG (Neo4j database) | `rain-local-kag` (1,194 nodes, 53 tables) | `rain-v02-kag` (490 nodes, 21 tables), created for this build |
| Data (Postgres database) | `rain_local` (53 tables, 26,500 rows) | `rain_v02` (21 tables, 10,500 rows), created for this build |
| Insights app / API client | `rain` | `rain_v02` |
| Personas | 11: `rain_ceo rain_cmo rain_hargrove rain_cio rain_state rain_bell rain_chw rain_holloway rain_access rain_brooks rain_okafor` | 7: `rain2_martinez rain2_brooks rain2_holloway rain2_okafor rain2_hargrove rain2_bell rain2_lee` |
| Per-build files | `config/prd_v0.4/` | `config/prd_v0.2/` |

`config/active_prd.txt` (or the environment variable `RAIN_PRD`) says which PRD the **build tools** work on; `config/prd_<v>/targets.yaml` names that build's databases,
use case and app. The runtime serves both at once. Guards: `run_kag_build.py --clean` and `load_landed_data.py --recreate` refuse to touch `rain-local-kag` / `rain_local`
(the names in your `.env`), `run_kag_build.py` keeps the other KAG registered in the builder, `setup_rain_apidb.py` writes only its own client's rows, and
`make_rain_keys.py` writes the keys of every profile into the one keys file the server reads.

## Architecture as configured

```
BUILD TIME                                                                RUN TIME
RAIN PRD (RAIN_prd/): v0.4 and v0.2                                       user (one of the personas of either build)
  + schema evidence + knowledge (derived, see caveats)                       │  POST /api/auth/login  → JWT (persona, client, market)
        │                                                                    ▼
dif-knowledge-gathering-agents  (your running builder, :8080)             Insights API  rain-insights-api :8000      ← personas, data_sources (UltraMaster db rain_ultramaster)
        │ POST /builds                                                       │  POST /v1/ask  Bearer INSIGHTS_SERVER_KEY_<PERSONA>
        ├─► KAG  → Neo4j  rain-local-kag | rain-v02-kag                      ▼
        └─► data → Postgres rain_local | rain_v02                         Insights Server  rain-insights-server :8091  (apps "rain" and "rain_v02": router → KAG sliver → SQL → governed executor → shape → answer)
                    │                                                        │  sealed source + Cypher/SQL, HMAC envelope
   tools/project_kag_for_insights.py  (adapter, see findings)                ▼
   tools/build_rain_app.py  → config/insights-apps/<app>/                 Tool Access MCP  rain-insights-mcp :8765  → Neo4j (per app)  +  Postgres (per app)
   tools/setup_rain_db_access.py  → roles insights_<persona>                                                          (as rain_insights_app → SET ROLE insights_<persona>)
```

## Run it

```powershell
docker compose --env-file .env --env-file config/generated.env up -d --build      # starts mcp, server, api (not the DIF builder)
python tools/ask_rain.py "How many attributed members do we have by payer?" --persona rain_ceo          # PRD v0.4 build
python tools/ask_rain.py "How many open slots are there by clinic site?" --persona rain2_brooks         # PRD v0.2 build
python tools/ask_rain.py "..." --persona rain2_holloway --via api                 # the full chain: login → API → server → KAG + DB
python tools/chat_rain.py rain2_hargrove                                          # type questions in plain English, read answers as tables (run without a name to list personas)
python tools/ask_rain.py "..." --via api --components '[{"id":"c","type":"stat_tiles","items":[{"id":"no_show_percent","label":"No-show rate (%)","value":null}]}]'
docker compose --env-file .env --env-file config/generated.env down               # stop (data and KAG stay)
```

Logins and keys are in `config/generated.env` (never printed by the tools). `INSIGHTS_CONSOLE_STAGES=on` before `up` prints each pipeline stage in
`docker logs rain-insights-server`. The Insights Server's interactive docs are at http://127.0.0.1:8091/docs (the Insights API's `/docs` answers 405).

### The 7 personas of PRD v0.2 (proposed access, table level only)

| Id | Persona | Reads (tables) |
|---|---|---|
| `rain2_martinez` | Rosa Martínez, rural patient | `slot schedule clinic_site provider` (open slots and sites only) |
| `rain2_brooks` | Kayla Brooks, clinic scheduler / front desk | scheduling (7) + `patient clinic_site provider travel_time` |
| `rain2_holloway` | Denise Holloway, CHW / care coordinator | risk + scheduling + `patient`, sites, `travel_time`, clinical (5), county (2) |
| `rain2_okafor` | Dr. Samuel Okafor, provider | scheduling + `patient`, sites, clinical (5), `risk_score outreach_task` |
| `rain2_hargrove` | Dr. Linda Hargrove, clinic medical / quality director | `patient`, sites, clinical, risk, `claim`, scheduling, county |
| `rain2_bell` | Marcus Bell, State RHTP program manager | `county_metric broadband_coverage clinic_site` (no person-level column) |
| `rain2_lee` | Hannah Lee, payer / Medicaid MCO analyst (phase 2) | `eligibility_check county_metric broadband_coverage` |

## Rebuild from scratch, in order

Set `config/active_prd.txt` to the PRD (`v0.2` or `v0.4`) first. For v0.2 every step creates or fills only its own databases.

| # | Command | Result |
|---|---------|--------|
| 1 | `python tools/derive_build_inputs.py` | `config/prd_<v>/build_inputs/` schema DDL + knowledge from `rain_v4.synthetic` (read-only); only the tables the PRD extract names (v0.2: 21, v0.4: 53) |
| 2 | `python tools/run_kag_build.py` | creates the Neo4j database if missing, registers the KAG next to the existing one, drives your builder's `POST /builds` with the PRD → KAG + landed CSVs |
| 3 | `python tools/load_landed_data.py` | creates the Postgres database if missing, creates the tables, loads rows, adds FKs (v0.2: 21 tables, 10,500 rows, 25 FKs) |
| 4 | `python tools/project_kag_for_insights.py` | adds the Concept/Entity/Attribute view the Insights Server reads, to the same KAG database (v0.2: 33 concepts, 26 joins) |
| 5 | `PYTHONPATH=dif-insights-server-agents/src .runtime/venv-insights/Scripts/python tools/build_rain_app.py` | app profile `config/insights-apps/<app>/`, validated by the server's own `AppProfile` + `Catalog.load`; every example SQL is executed |
| 6 | `python tools/setup_rain_db_access.py` | login `rain_insights_app` (NOINHERIT) + NOLOGIN roles per persona with table-level grants, in the build's database |
| 7 | `python tools/setup_rain_apidb.py` | database `rain_ultramaster`, the build's client, its personas, its two `data_sources` rows (Fernet-encrypted) |
| 8 | `PYTHONPATH=… python tools/make_rain_keys.py` | per-persona Bearer keys of every profile (hashes in `config/keys.local.yaml`) and the MCP secret |
| 9 | `docker compose … up -d` | the runtime (new persona keys and `INSIGHTS_CLIENT_APPS` / `INSIGHTS_SERVER_APPS` are in `docker-compose.yml`) |

`python tools/run_kag_build.py --clean` empties the build's own KAG database before a rebuild; it is refused for `rain-local-kag`.

## What I found by comparing the modules (none of these needed a code change)

1. **The factory's KAG shape is not the one the Insights Server reads.** Factory: `Class/Table/Column` with `HAS_COLUMN`, `REFERENCES{target_column}`.
   Server (`dif` schema): `Concept → MAPS_TO → Entity → HAS_ATTRIBUTE → Attribute`. Without an adapter the server silently uses its catalog.
   `project_kag_for_insights.py` writes the second view next to the first (tagged `projected_from`; the factory's nodes are not touched). It also
   repairs joins the factory inferred that the real schema lacks (v0.4: `standing_order`/`travel_time` → `patient.id`; v0.2: `travel_time` → `patient.id`).
   The server reads the whole Neo4j database, which is why each build has its own database.
2. **Data access goes only through the Tool Access MCP server** (`python -m mcp_server`, secret shared with the server). It is a third container here.
3. **The server reads `client_personas` from the API database**, which the current API schema no longer creates. `setup_rain_apidb.py` creates it.
4. **`market_id` must match `^[a-z][a-z0-9_]{0,62}$`**: the API seed's `health-care` is refused (HTTP 422), so the market is `health_care`.
5. **`path_preference` defaults to `bypass`** (catalog only). The generated profiles set `kag`; `refine.path_used` in each answer says which path answered.
6. **insights-api HEAD cannot reach its own Insights Server path.** `AskService.ask` imports `ask_insights_server` but never calls it, and posts to a
   legacy `/ask` with `request.session_id`, which `AskRequest` no longer has: every `/api/ask` is HTTP 500. `tools/container/rain_api_shim.py` wraps that one
   method in memory (command + volume in `docker-compose.yml`). **It is the only place the stack alters the API's behaviour.** Remove it when the
   repo's `ask.py` calls `ask_insights_server` (one line). The direct route `--via server` does not need it.
7. The root `.env` leaves `INSIGHTS_LLM_BASE_URL` empty and names the key `ANTHROPIC_API_KEY`; compose supplies `https://api.anthropic.com/v1`, maps the key,
   and sets `INSIGHTS_LLM_STRUCTURED_OUTPUT=none`. Both model names in `.env` were tested live (`claude-haiku-4-5` resolves to `claude-haiku-4-5-20251001`).
8. **The run deadline is capped at 30 s by the agent definition** (`agents/insights-agent.yaml`, `deadline_ms: 30000`; the engine takes `min(agent, app)`).
   An app-level value above 30000 does nothing. The v0.4 `app.yaml` still says 100000 (it was set while debugging and changes nothing; left as built); the v0.2 one says 30000.
   A join-heavy question can pass 30 s and answers `failed` / `deadline`; asking again usually works. Raising it would need an edit to the repo's agent file, which I did not make.

## Caveats you should know before showing this to anyone

- **The data is synthetic and generic.** The build's schema evidence is derived from `rain_v4.synthetic` column names; the *rows* are the factory's, 500 per table.
  Values are not domain-calibrated (random word MRNs, birth dates inside the last three years, repeated measure names, ~5 % nulls, many clinic sites sharing a name,
  `no_show_rate.visit_type` mostly `all`), and some tables such as `social_vulnerability` (v0.4) do not hold one row per county. If you want realistic answers,
  `rain_v4.synthetic` already holds the prior prototype's rows under the same table names (e.g. 150 K claims); loading them is a decision for you, I did not do it.
- **The build was auto-approved**; no human gate ran. PRD entities such as `claim` and `encounter` came from the supplied DDL, not from the domain model.
- **What PRD v0.2 cannot answer yet.** Its factory extract names 21 entities. There is no `care_gap` table (care gaps are in the PRD text, FR-02-05, not in the extract),
  no utilization benchmark and no panel size, so M-06 (care-gap closure) and M-07 (ED visits per 1,000) are not answerable; no-show prediction is phase 2 (BR-02 uses rules).
- **The persona access models are PROPOSED** (`config/prd_<v>/rain_personas.yaml`): table-level grants only, enforced by Postgres roles. **Row-level scope (one site, own
  panel, assigned patients, own record) and the PRD's cell-size-below-11 suppression are not enforced.** A guard in `build_rain_app.py` refuses to build if an
  aggregate-only persona (state) is granted a table with person-level columns (it caught `travel_time` in v0.4 and `provider` clinician names in v0.2).
  Consequences in v0.2: Marcus Bell sees only county and site tables (no outcome roll-ups; those need aggregate views that do not exist), Hannah Lee only eligibility, and
  Rosa Martínez only open slots (the PRD's patient channel is SMS/voice, not this app).
- **Out-of-entitlement questions.** In v0.2 testing a patient asking for high-risk patients, the state manager asking for individual patients and the payer analyst asking
  for spend were all declined (`abstained`, low confidence). In v0.4 a state persona was once answered best-effort from the tables it may read (shortage-area ids under a
  "Patient" label); no patient row reaches either, but a decline is not guaranteed by design.
- **NLQ SQL is model-written and not deterministic across phrasings.** Testing produced wrong figures before anchors were added (v0.4: 473,713.12 vs 464,376.76, a join
  fan-out; v0.2: an improvised "0 patients over 60 minutes" because the question's words did not reach `travel_time`; the true count is 190). Fixes were vocabulary in
  `config/prd_<v>/kag_concept_maps.yaml`, metric expressions and `config/prd_<v>/rain_examples.yaml` (drafted by me, executed on the build's database, marked
  *human review pending*). Still not reliable: "How many patients with a high risk tier had an emergency visit?" answered 0 in some runs and 67 (correct) in others, because the
  model-written KAG retrieval sometimes leaves `claim` out of its schema slice and approximates from `encounter`; the answer's `assumptions` say so (`tools/chat_rain.py` prints them),
  so read them. The server appears to cache answers per persona and question (a repeat came back in 1 s with zero model tokens, still the earlier wrong 0), so a wrong earlier answer can return until the wording changes or the server restarts.
  Check any figure that matters against SQL (v0.4: `rain_cio` can see the SQL that ran; v0.2 has no persona with SQL visibility).
- **Secrets.** `config/generated.env` and `config/keys.local.yaml` hold credentials; keep them out of version control. Your Neo4j password also sits in
  plaintext in `/app/kag_instances.yaml` inside your running builder container (written by `run_kag_build.py`, which now keeps both KAG entries; it is lost when that container is recreated).
- The Postgres login for the Insights Server (`rain_insights_app`) is `NOINHERIT` on purpose; the NFCU recipe lets the login inherit every persona's grants. It is shared by both builds.
- Ports: Insights Server 8091 (your builder keeps 8080), API 8000, MCP internal only. All bound to 127.0.0.1.
