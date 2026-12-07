# Ultra — the AI experience platform (frontend)

One frontend for every market, client and persona: a shared shell and runtime, a
component catalog with published schemas, one response contract (`AiTurn`) and
one API seam. Tenants are configuration and data. Vite + React 19 + TypeScript +
Tailwind v4.

```
Market          financial-services · healthcare · commercial · oil-gas · telecom · sled
  └─ Client     nfcu · ussfcu · esfcu · penfed · aramco · att · sclac · …   (13)
       └─ Persona  supervisor · ceo · hse_gm · billing_operator · …          (46 registrations)
            └─ Experience = a PersonaManifest (flows · data · catalog components · pages)
```

## Start here

| For | Read |
|---|---|
| The rules everything follows | [docs/standard/README.md](docs/standard/README.md) |
| The backend contract (six endpoints, `AiTurn`) | [docs/standard/api.md](docs/standard/api.md) |
| Every component the AI can draw, with JSON Schema | [docs/catalog/catalog.json](docs/catalog/catalog.json) · `/catalog` in the app (platform sign-in) |
| Handing the frontend to the backend team | [docs/handover/BACKEND_HANDOVER.md](docs/handover/BACKEND_HANDOVER.md) |
| Adding a market, client, persona or catalog component | [CONTRIBUTING.md](CONTRIBUTING.md) |
| How the standardization was done, phase by phase | [docs/standard/PLAN.md](docs/standard/PLAN.md) |
| Notes for one client (presenter notes, handovers, memos) | `docs/clients/<client>/` |

## Scripts

```bash
npm run dev               # dev server
npm run check             # the full gate: typecheck, tests, lint ratchet, catalog drift, standard audit, registration, build
npm test                  # vitest, incl. the card and page render nets for all 46 personas
npm run catalog           # regenerate docs/catalog/catalog.json from the registry
npm run mock-api          # serve the recorded API (today's scripts) on :5650
npm run audit:standard    # counts for every rule of the standard (ratchet)
npm run lint:ratchet      # lint counts per rule may only fall
npm run find:component -- <words>    # the catalog or bespoke type an answer should use; -- --type <t> for its exact props
npm run scaffold:market -- --help    # a market with its first client and persona, registered everywhere
npm run scaffold:client -- --help    # a client with its first persona, sign-in door and branding
npm run scaffold:persona -- --help   # a persona on a client
npm run scaffold:component -- --help # a catalog (tier 2–3) or bespoke (tier 4) component, after the gap ladder
npm run remove -- --help             # remove a persona, client or market and every registration it has
npm run check:registration           # every client registered on every surface the app reads
```

Working with an AI assistant: [AGENTS.md](../AGENTS.md) (all assistants) and
[CLAUDE.md](../CLAUDE.md) (Claude Code: skills and hooks).

Run against the mock API: `VITE_ULTRA_API_MODE=http VITE_ULTRA_API_BASE=http://localhost:5650 npm run dev`.

## Layout

| Path | Role |
|---|---|
| `src/core/` | contract, catalog, API client, runtime, engine, theme — names no tenant |
| `src/components/` (all of it: `pages/` the routed screens, `workspace/` the persona workspace, `<generic>/` catalog components, `<purpose>/` a tenant's own) | every component |
| `src/components/<purpose>/<use-case>/` | bespoke (tier 4) components of one client, filed by purpose; the owner is in `tenants.config.json` → `componentOwners` |
| `src/data/` | mock data: one folder per tenant (`data/<tenant>/`, its scripts in `data/<tenant>/flows/`) |
| `src/markets/` | manifests and tenant pages — the container layer; `index.ts` is the registry |
| `api/` | Vercel functions (ElevenLabs TTS proxy) |

## Sign-in

`/login/ultra` is the platform door to the market and client picker; each client
has its own door at `/login/<slug>` (`docs/demo-credentials.md`). Sessions are per
browser tab. The demo credentials ship in the bundle (`src/config/access.ts`) and
are **not** a security boundary — real sign-in belongs at the API before live
client data flows.
