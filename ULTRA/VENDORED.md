# ULTRA/app is vendored here

This folder holds `app/` from the shared ULTRA platform repo
(`https://github.com/venkatradiant/ultra`): upstream `main` as delivered in
the zip of 2026-12-01, plus the RAIN backend connection that exists only in
this repo.

That upstream version carries RAIN's Version 2 care-management story: the CEO
persona is gone and his contract review reaches the CMO as a hand-off, the CHW
runs a care-management call, a pre-visit summary and a day-7 check-in, Linda's
clinician is Dr. Ana Ruiz, her losartan goes from 25 mg to 50 mg, her BP gap
closes on a follow-up home reading, and every screen says "member".

It replaces the earlier snapshot (branch `rain-integration`, commit
`3e34291025d6fab11eedc48499ad9554f678e033`).

It is committed directly into this repo (not a git submodule, not a separate
clone) so that cloning this one branch is enough to build and run the whole
RAIN x ULTRA stack. No access to the ULTRA repo is required.

## What is different from upstream

Upstream bundles all RAIN data in the front end and calls no backend. Here
RAIN reads everything from rain-api and writes its actions back:

- At boot, `GET /api/v4/ui2/data?clientId=rain` loads every section the
  screens show (`constants`, `records`, `governance`, `datasets`, `contracts`,
  `personas`, `sources`, `capabilities`, `geo`, `client`). Nothing renders
  before it answers, and there is no local fallback.
- Each care-team or member action posts to `POST /api/v4/flow/<action>`
  (`handoff`, `contact`, `book`, `reply`, `reading`, `visit`, `followup`,
  `signoff`, `note`, `reset`), then the data is read again.
- Linda's phone asks her data questions through
  `GET /api/v4/ui2/queries?personaId=rain_patient` and `POST /api/v4/ui2/ask`.

No other client is changed: they keep their recorded or scripted data.

### Files that exist only here

| File (under `app/`) | Purpose |
|---|---|
| `Dockerfile`, `nginx.conf` | Build the app and serve it with `/api/v4/` proxied to the backend |
| `src/data/rain/_shared/backendData.ts` (+ `backendData.test.ts`) | The boot load, the in-place refresh and the `rainValue` readers |
| `src/data/rain/_shared/flowApi.ts` | The write-backs (`postFlow`) |
| `src/data/rain/_shared/patientQueries.ts` | Linda's data questions |
| `src/data/rain/personaUi.ts` | Each persona's identity, copy and notifications from the `personas` section |
| `src/core/runtime/useClientBoot.ts` | Runs a client's `boot` before its pages render |
| `src/components/common/BackendDataScreens.tsx` | The loading and backend-unavailable screens |
| `src/core/api/proof.ts` | The console log of backend calls |
| `src/test/fixtures/rain_v4_ui2_data.json` | The payload tests hydrate from: a copy of `rain-api/seed/ultra_v2_target_payload.json` |

### Upstream files changed here for the connection

- Shell: `src/App.tsx`, `src/core/types/client.ts` (`boot`, `backend`),
  `src/core/api/index.ts`, `src/core/log.ts`,
  `src/core/engine/useManifestChat.js` (+ `useManifestChat.http.test.jsx`),
  `src/components/workspace/PersonaWorkspace.tsx` and `PersonaWorkspace.lib.ts`.
- Tooling: `vite.config.js` (dev proxy for `/api/v4`), `src/test/setup.js` and
  `scripts/export-catalog.ts` (both hydrate from the fixture), `.env.example`.
- RAIN client: `src/markets/sled/clients/rain/client.manifest.ts` (`boot`) and
  every `personas/*/index.ts` and `personas/*/manifest.tsx`.
- RAIN data: `src/data/rain/contracts.ts` and
  `src/data/rain/_shared/{constants,datasets,records,governance,sources,capabilities,geo,context,patient}.ts`
  read from the loaded payload; `src/data/rain/rain.test.ts` also checks the fixture's text.
- RAIN screens: `src/components/value-based-care/shell/{store.ts,linda.ts,ValueBasedCareFooter.tsx}`,
  `patient/PatientChat.tsx` and `workbenches/Scheduling.tsx`.
- `docs/catalog/inventory.md` is regenerated here with `npm run catalog`.

### Upstream files not carried

Upstream's bundled RAIN data is removed, so the backend is the one source:
`src/data/rain/{cmo,cio,state,chw,access,patient}.json` and
`src/data/rain/_shared/seeded.ts`. The one-off script that exported that
bundled data is kept at `scripts/e2e/export-ultra-rain-ui-data.ts` in this
repo; it runs only from a pristine upstream checkout.

## If ULTRA's platform code changes upstream

This copy does not update automatically. To pull in a newer version of
`app/` from upstream:

1. Get the upstream `app/` you want (a clone of
   `https://github.com/venkatradiant/ultra.git`, which needs access to that
   repo, or a zip of it).
2. If RAIN's bundled data changed, export it from that pristine copy with
   `scripts/e2e/export-ultra-rain-ui-data.ts` and bring the backend payload
   and the test fixture in line with it.
3. Diff the upstream `app/` against this one and carry over the changes you
   want. Keep the files listed under "Files that exist only here", re-apply
   the connection in the files listed under "Upstream files changed here",
   and do not bring back the bundled RAIN data.
4. From `app/`, run `npm run check`.
5. Commit the result to this repo as a normal change.

There is currently no automated sync between the two repos.
