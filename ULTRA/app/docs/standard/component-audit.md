# Component library and contracts: audit, migration and verification

The record behind [components.md](components.md): what the code held before
this work (2026-11-10, branch `feat/component-contracts` off `8b6da9a`), what
changed, how it was verified, and what is left. Numbers come from the code and
the gates, not estimates.

## 1. Sources and their limits

- **Charan's USSFCU inventory (53 components) was not available.** Neither the
  repository nor the supplied documents hold it; the only related document is
  the 23 Sept 2026 Q&A with him ("Re: Clarification on Gen UI Components":
  DataTrustStrip, the three data patterns). The inventory below is derived from
  the code. For orientation: USSFCU's component folder held 46 files around 23
  Sept and 57 at this work's baseline (the Finance persona added 14 on 25
  Sept), so the 53 cannot be reconciled without the document itself.
- Facts come from `npm run catalog` (the registry and every recorded answer of
  every persona), import-graph scans of `src/` and the gates.

## 2. Clients, personas, routes and flows

6 markets, 15 clients, 56 persona registrations (the four shared
financial-services personas are registered under several clients). Turns are
scripted chat turns; the last column counts the answer components the turns
draw (catalog / bespoke).

| Market | Client | Personas | Persona (id) — role | Layout | Turns | Catalog / bespoke components |
|---|---|---:|---|---|---:|---|
| financial-services | financial_services | 4 | Maya J. (`ops`) — Operations & Analytics | split | 35 | 3 / 6 |
|  |  |  | Priya K. (`cx`) — CX Transformation | split | 17 | 9 / 0 |
|  |  |  | Derek T. (`retention`) — Member Retention | split | 15 | 9 / 0 |
|  |  |  | James R. (`risk`) — Risk & Fraud | split | 15 | 9 / 0 |
| financial-services | penfed | 5 | Maya J. (`ops`) — Operations & Analytics | split | 35 | 3 / 6 |
|  |  |  | Priya K. (`cx`) — CX Transformation | split | 17 | 9 / 0 |
|  |  |  | Derek T. (`retention`) — Member Retention | split | 15 | 9 / 0 |
|  |  |  | James R. (`risk`) — Risk & Fraud | split | 15 | 9 / 0 |
|  |  |  | Sowmya Ha (`penfed_capmarkets`) — Capital Markets Risk | inline | 46 | 3 / 17 |
| financial-services | ussfcu | 9 | James R. (`risk`) — Risk & Fraud | split | 15 | 9 / 0 |
|  |  |  | Evelyn Marsh (`ussfcu_evelyn`) — VP, Compliance & Public Policy | inline | 23 | 3 / 16 |
|  |  |  | Nadia Hassan (`ussfcu_nadia`) — Compliance Analyst | inline | 18 | 3 / 9 |
|  |  |  | Timothy L. Anderson (`ussfcu_ceo`) — President & Chief Executive Officer | inline | 16 | 3 / 13 |
|  |  |  | Sylvia Reyes (`ussfcu_cfo`) — Chief Financial Officer | inline | 26 | 3 / 20 |
|  |  |  | Fiona F. (`ussfcu_finance`) — Finance Team | inline | 14 | 0 / 6 |
|  |  |  | Maya J. (`ops`) — Operations & Analytics | split | 35 | 3 / 6 |
|  |  |  | Priya K. (`cx`) — CX Transformation | split | 17 | 9 / 0 |
|  |  |  | Derek T. (`retention`) — Member Retention | split | 15 | 9 / 0 |
| financial-services | nfcu | 7 | Priya Kapoor (`nfcu_supervisor`) — Contact Center Operations Manager | inline | 109 | 3 / 11 |
|  |  |  | Daniel Okonkwo (`nfcu_platform_admin`) — AI Governance Admin, LLMOps | inline | 37 | 0 / 17 |
|  |  |  | Derek Whitfield (`nfcu_analyst`) — Workforce Planning Analyst | split | 15 | 3 / 7 |
|  |  |  | Janelle Moreau (`nfcu_workforce`) — Quality & Member Experience Analyst | split | 16 | 3 / 3 |
|  |  |  | Marcus Tillman (`nfcu_director`) — Director, Contact Center Operations | inline | 110 | 3 / 15 |
|  |  |  | Elena Ruiz (`nfcu_member`) — Navy Federal Member (Self-Service) | inline | 19 | 0 / 4 |
|  |  |  | David Torres (`nfcu_agent`) — Contact Center Agent (Agent-Assist) | inline | 21 | 0 / 4 |
| financial-services | esfcu | 2 | Girado Smith (`esfcu_ceo`) — President & Chief Executive Officer | inline | 18 | 3 / 17 |
|  |  |  | Renata Alvarez (`esfcu_cro`) — Chief Risk Officer | inline | 17 | 3 / 18 |
| healthcare | riverside_health | 1 | Dana W. (`care_ops`) — Care Operations | inline | 7 | 0 / 0 |
| commercial | newfold_digital | 2 | Marisol Castellano (`newfold_director`) — Director, Global Customer Care | inline | 29 | 0 / 14 |
|  |  |  | Sofia Reyes (`newfold_ops`) — Contact Center Operations Manager | inline | 26 | 0 / 17 |
| oil_gas | aramco | 4 | Connor "Complex" (`aramco_complex_manager`) — Complex Manager, Refining and Petrochemical Site | inline | 8 | 2 / 7 |
|  |  |  | Gina "GM" (`aramco_hse_gm`) — General Manager, Health, Safety and Environment | inline | 32 | 3 / 36 |
|  |  |  | Sally "Shift Super" (`aramco_shift_supervisor`) — Shift Supervisor, Units 2 and 3 | inline | 10 | 0 / 10 |
|  |  |  | Penny "Permit" (`aramco_permit_issuer`) — Permit Issuing Authority, Turnaround | inline | 9 | 2 / 7 |
| telecom | att | 2 | Bianca R. (`att_billing_operator`) — Billing Operator — Anomaly Resolution | inline | 24 | 3 / 21 |
|  |  |  | Aria N. (`att_platform_admin`) — Platform Admin — System Configuration | inline | 22 | 3 / 19 |
| telecom | lyte_fiber | 3 | Cora C. (`lyte_cx`) — VP of Customer Experience | inline | 21 | 18 / 12 |
|  |  |  | Rowan R. (`lyte_revenue`) — Chief Revenue Officer | inline | 18 | 7 / 10 |
|  |  |  | Parker P. (`lyte_planning`) — Director of Network Planning | inline | 16 | 13 / 8 |
| sled | doit | 3 | Sarah Chen (`doit_author`) — Survey Author | inline | 37 | 0 / 19 |
|  |  |  | Marcus Johnson (`doit_admin`) — Survey Administrator | inline | 40 | 0 / 20 |
|  |  |  | Maryland Resident (`doit_resident`) — Resident — anonymous | full | 3 | 0 / 2 |
| sled | amisa | 2 | Dr. Dereck Rhoads (`amisa_director`) — Executive Director | inline | 22 | 0 / 18 |
|  |  |  | Ana Lucía Restrepo (`amisa_hr`) — HR Director — member school | full | 7 | 0 / 7 |
| sled | md_comptroller | 3 | Rhea M. (`md_comptroller_revops`) — Chief Deputy, Revenue Operations | inline | 22 | 0 / 18 |
|  |  |  | Faye D. (`md_comptroller_fraud`) — Director, Fraud Detection and BI | inline | 21 | 0 / 9 |
|  |  |  | Stella R. (`md_comptroller_comms`) — Strategic Communications Lead | inline | 57 | 0 / 34 |
| sled | sclac | 3 | CX Director (`sclac_cx`) — Customer Experience Program | inline | 240 | 744 / 15 |
|  |  |  | Nancy Griffin (`sclac_nancy`) — Chief Human Resources Officer | inline | 139 | 0 / 97 |
|  |  |  | Jeff Rinard (`sclac_jeff`) — Chief Strategy Officer | inline | 346 | 0 / 317 |
| sled | rain | 6 | Gregory Haskins, MBA (`rain_ceo`) — Chief Executive Officer | inline | 25 | 37 / 18 |
|  |  |  | Dr. Naomi Castellanos (`rain_cmo`) — Chief Medical Officer and Value-Based Care Quality Lead | inline | 23 | 69 / 10 |
|  |  |  | Raj Malhotra (`rain_cio`) — Chief Information Officer and Data and AI Governance Lead | inline | 19 | 46 / 14 |
|  |  |  | Dr. Lauren Pike (`rain_state`) — Program Lead, Rural Health Outcomes Accelerator | inline | 19 | 49 / 11 |
|  |  |  | Teresa Lopez, CHW (`rain_chw`) — Community Health Worker and Care Coordinator | inline | 12 | 33 / 4 |
|  |  |  | Brandon Kee (`rain_access`) — Patient Access Coordinator | inline | 9 | 19 / 3 |

**Routes.** Sign-in: `/login/ultra`, `/login/:slug` (one door per client).
Shared: `/ask`, `/journey`, `/risk`, `/governance`, `/my-reports`,
`/data-sources`, `/catalog` (platform gallery), `/patient` (RAIN). Tenant
routes (guarded per persona by `navSlots`/`pageSlots`): `/agent-observability`,
`/agent-inventory`, `/live-site`, `/permits`, `/muster`, `/patterns`,
`/dashboard`, `/history`, `/admin`, `/fraud-operations`, `/portfolio-risk`,
`/scenarios`. Major flows per persona: cold load and briefing, signals and KPI
tiles, the golden path (highlighted chips), free-text questions (the matching
ladder and `__default__` turn), action confirmations, sidebar pages, persona and
client switching, presentation decks (USSFCU, ESFCU, SCLAC), sign-out to the
client's door.

## 3. Components at the baseline

| | Count |
|---|---:|
| Component files | 562 (475 in tenant folders, 87 shared) |
| Catalog types (tiers 2–3), each with a zod schema and example | 25 |
| Bespoke types (tier 4) | 243 |
| Bespoke declarations in persona manifests | 292 (29 types declared in 2–6 personas each, always the same component) |
| Bespoke types with a props schema | **0** — 131 had no observed props at all; the rest had a depth-3 shape inferred for the docs only |
| Validation of bespoke props at runtime | none, on any path |
| API boundary | the `AiTurn` envelope only |
| Tenant code importing another tenant's components | 7 import statements: 4 USSFCU personas → PenFed's `CapmKpiCarousel`; AMISA → DoIT's `SavedReportReceiptCard`, `reportsState`, `MyReportsPage` |

**Duplicates and look-alikes, and the decision on each**

| Components | Finding | Decision |
|---|---|---|
| PenFed `CapmKpiCarousel` (also used by 4 USSFCU personas) · ESFCU `shared/KpiCarousel` | same component; ESFCU's fork adds a per-tile provenance block, a two-up phone grid and its navy in the hover shadow | **merged** → `components/kpi/KpiCarousel` (`layout` variant `row`/`two-up`, `tileDetail`/`tileTitle` slots, brand-token shadow); ESFCU keeps only its marker (`ProvenanceKpiCarousel`) |
| NFCU `PlatformAdminKpiCarousel` | same props, different structure (button tiles, section header, page animation) | **kept separate** |
| USSFCU `slides/DeckPhoto` · ESFCU `shared/presentation/DeckPhoto` | same component; different fallback gradient; ESFCU adds a11y on failure | **merged** → `components/presentation/DeckPhoto` (`fallback` prop; USSFCU passes its gradient) |
| DoIT `SavedReportReceiptCard` (declared as `doit.*` and `amisa.*`) and `reportsState` | one component and store under two identities | **merged** → `components/reports/`, one identity `reports.saved_report_receipt`, both old ids aliased |
| DoIT `MyReportsPage` / `SavedReportsPanel` (used by AMISA) | depends on DoIT's `TrustBits`, whose defaults are DoIT copy | **left**, recorded below |
| RAIN `ValueBasedCareSignals` (was `RainSignals`) · Lyte `LyteSignals` (and their kits) | near-identical; RAIN's kit is a superset fork of Lyte's | **left**: merging needs the kits merged too |
| ESFCU CEO/CRO `SlideMembers`, CEO `SlideTrajectory` vs CRO `SlideIssue` | identical structure, different copy and ask-seeds | left: the deck engines are separate on purpose (standardization plan) |
| `AmisaDataPosture`/`EsfcuDataPosture`, `DoitDataPosture`/`AttDataPosture` | same structure, tenant copy only, already composed from shared `BackdropFacts`/`DataPostureNotice` | correct as is (content separated from presentation) |
| Newfold `ScenarioTable` / `StaffingScenarioTable` / NFCU `NFCUDirectorScenariosTable`; Aramco `HsePageHeader` / AT&T `WorkbenchPageHeader`; ESFCU `LaunchPresentation` / `LaunchRiskBriefing` | 60–76% similar, different columns, behaviour or copy | kept separate (do not merge on looks) |
| AT&T vs ESFCU reconciliation panels, the two trust strips, `ConfidenceTierBadge` | same-name-different-contract cases | already renamed in the earlier standardization |

## 4. Existing issues found (not introduced by this work)

| Issue | Status |
|---|---|
| The recorded API (and so `npm run mock-api`) put a flow's older flat `ui_components_to_render` hints into `components[]`; ~130 such entries were unknown types or failed their schema, so a client of the API saw skipped cards or invalid-data notices where the demo shows a card, and 3 NFCU action-card hints carried a confidence object instead of a number | **fixed** at the boundary (`core/api/recorded.ts`), tested for every persona |
| 8 bespoke descriptions were fragments or a helper's comment ("Run the chip so…", "F2: the ring.", "The restraint card.") | **fixed** in the contracts |
| SCLAC `shared.tsx` binds ~39 types for `buildManifest`, used only by the unregistered Mina persona; no registered persona reaches them | left; contracts cover registered personas |
| AMISA's My Reports page reuses DoIT's page module (the last cross-tenant import) and shows DoIT's default approval timestamp in its governance row | left; needs `TrustBits`' governance row parameterised |
| NFCU director/supervisor live KPIs tick, so their screenshots differ run to run (0.01–0.04%) | pre-existing; not a regression |
| Baseline gate | clean: 63 files / 2,628 tests, lint 0/0, catalog in sync, audit within baseline, build passing |

## 5. Baseline captured before any change

- `npm run check`, all green (numbers above); startup JavaScript 1,055,169 bytes.
- A browser baseline of every registered persona from the production build:
  the briefing plus up to three golden-path turns (the highlighted chip each
  time), screenshot and conversation text per step, console errors recorded —
  56 briefings and 163 turns, **0 console errors** (`npm run visual -- capture
  --turns 3`, extended for this work).

## 6. Plan and compatibility strategy (as executed)

1. Extend the existing registry rather than add one: catalog entries gain
   `variants`; tier-4 types gain a contract module per client; bindings shrink
   to `{ type, component }`; aliases live in the market registry.
2. Draft each contract from what the app actually sends (every recorded
   answer), the component's own defaults and doc comment
   (`npm run contracts:infer`), then own it by hand.
3. Pilot USSFCU: contracts, slim bindings, the shared carousel; compare with
   the baseline (render nets, browser capture) before going further. Result:
   219 screens, 211 pixel-identical, 8 within 0.04% (NFCU's live KPIs and
   animation timing, none on a changed surface), conversation text identical
   for all 163 turns, no console errors.
4. Every other client the same way; consolidate the duplicates above; alias
   the merged identity.
5. Validate at the data boundary (HTTP), never inside components; keep
   recorded demos byte-for-byte.
6. Gates and ratchets so it stays this way.

## 7. What changed

- **Registry**: 242 bespoke contracts in 15 modules (`src/markets/**/contracts.ts`,
  index `src/markets/contracts.ts`), aliases in `src/markets/aliases.ts`,
  variants on 7 catalog types and 18 bespoke types, documented defaults on 31,
  `core/catalog/contract.ts` (identity, variant, alias) and
  `core/catalog/contracts.ts` (lookup, `checkSpec`, `guardComponents`). 281
  bindings slimmed to `{ type, component }`.
- **Global library**: `components/kpi/KpiCarousel`, `components/presentation/DeckPhoto`,
  `components/reports/{SavedReportReceiptCard, reportsState}`.
- **Data boundary**: the HTTP adapter checks every component against its
  contract; the recorded API sends contract components only.
- **Tooling**: `npm run contracts:infer`; `scaffold:component --bespoke`
  writes the contract and the binding; `find:component --type` shows the
  contract, variants, defaults and aliases; `npm run catalog` exports contracts
  and writes `docs/catalog/components.md`; the audit gains
  `bespokeWithoutContract` (0) and `crossTenantImports` (7 → 1); a dev-time
  warning when a persona's answers break a contract; `visual --turns`.
- **Tests** (+80): `contracts.test.tsx` (registry integrity, every recorded
  answer, variants, aliases, unknown types, malformed payloads, unsupported
  variants, versions), `contractsMissingData.test.tsx` (every bespoke type with
  optional fields removed and collections emptied), API tests (boundary guard,
  alias resolution, mock JSON ≡ API response for all 56 personas).

## 8. Coverage matrix

Every check below ran for every listed persona. **Contract**: every recorded answer validates against its contract (`contracts.test.tsx`). **Nets**: card and page render nets (`personaCards`, `personaPages`) unchanged unless noted. **API**: mock JSON served over HTTP draws the same components (`api.test.ts`). **Browser**: the production build, briefing plus golden-path turns, compared with the baseline screenshots and conversation text; console errors captured.

| Client | Persona | Contract | Nets | API | Browser screens (identical / total) | Conversation text | Console errors |
|---|---|---|---|---|---|---|---|
| financial_services | ops | pass | unchanged | pass | 4 / 4 | identical | 0 |
| financial_services | cx | pass | unchanged | pass | 4 / 4 | identical | 0 |
| financial_services | retention | pass | unchanged | pass | 4 / 4 | identical | 0 |
| financial_services | risk | pass | unchanged | pass | 4 / 4 | identical | 0 |
| penfed | ops | pass | unchanged | pass | 4 / 4 | identical | 0 |
| penfed | cx | pass | unchanged | pass | 4 / 4 | identical | 0 |
| penfed | retention | pass | unchanged | pass | 4 / 4 | identical | 0 |
| penfed | risk | pass | unchanged | pass | 4 / 4 | identical | 0 |
| penfed | penfed_capmarkets | pass | KPI tiles: shadow class only | pass | 4 / 4 | identical | 0 |
| ussfcu | risk | pass | unchanged | pass | 4 / 4 | identical | 0 |
| ussfcu | ussfcu_evelyn | pass | KPI tiles: shadow class only | pass | 4 / 4 | identical | 0 |
| ussfcu | ussfcu_nadia | pass | KPI tiles: shadow class only | pass | 4 / 4 | identical | 0 |
| ussfcu | ussfcu_ceo | pass | KPI tiles: shadow class only | pass | 4 / 4 | identical | 0 |
| ussfcu | ussfcu_cfo | pass | KPI tiles: shadow class only | pass | 4 / 4 | identical | 0 |
| ussfcu | ussfcu_finance | pass | unchanged | pass | 4 / 4 | identical | 0 |
| ussfcu | ops | pass | unchanged | pass | 4 / 4 | identical | 0 |
| ussfcu | cx | pass | unchanged | pass | 4 / 4 | identical | 0 |
| ussfcu | retention | pass | unchanged | pass | 4 / 4 | identical | 0 |
| nfcu | nfcu_supervisor | pass | unchanged | pass | 2 / 4 (max 0.02%) | identical | 0 |
| nfcu | nfcu_platform_admin | pass | unchanged | pass | 4 / 4 | identical | 0 |
| nfcu | nfcu_analyst | pass | unchanged | pass | 4 / 4 | identical | 0 |
| nfcu | nfcu_workforce | pass | unchanged | pass | 4 / 4 | identical | 0 |
| nfcu | nfcu_director | pass | unchanged | pass | 1 / 4 (max 0.02%) | identical | 0 |
| nfcu | nfcu_member | pass | unchanged | pass | 4 / 4 | identical | 0 |
| nfcu | nfcu_agent | pass | unchanged | pass | 4 / 4 | identical | 0 |
| esfcu | esfcu_ceo | pass | KPI tiles: shadow class only | pass | 4 / 4 | identical | 0 |
| esfcu | esfcu_cro | pass | KPI tiles: shadow class only | pass | 4 / 4 | identical | 0 |
| riverside_health | care_ops | pass | unchanged | pass | 4 / 4 | identical | 0 |
| newfold_digital | newfold_director | pass | unchanged | pass | 4 / 4 | identical | 0 |
| newfold_digital | newfold_ops | pass | unchanged | pass | 4 / 4 | identical | 0 |
| aramco | aramco_complex_manager | pass | unchanged | pass | 3 / 4 (max 11.97%; re-captured in isolation twice: identical) | identical | 0 |
| aramco | aramco_hse_gm | pass | unchanged | pass | 3 / 4 (max 0.17%) | identical | 0 |
| aramco | aramco_shift_supervisor | pass | unchanged | pass | 4 / 4 | identical | 0 |
| aramco | aramco_permit_issuer | pass | unchanged | pass | 4 / 4 | identical | 0 |
| att | att_billing_operator | pass | unchanged | pass | 4 / 4 | identical | 0 |
| att | att_platform_admin | pass | unchanged | pass | 4 / 4 | identical | 0 |
| lyte_fiber | lyte_cx | pass | unchanged | pass | 4 / 4 | identical | 0 |
| lyte_fiber | lyte_revenue | pass | unchanged | pass | 4 / 4 | identical | 0 |
| lyte_fiber | lyte_planning | pass | unchanged | pass | 4 / 4 | identical | 0 |
| doit | doit_author | pass | unchanged | pass | 4 / 4 | identical | 0 |
| doit | doit_admin | pass | unchanged | pass | 4 / 4 | identical | 0 |
| doit | doit_resident | pass | unchanged | pass | 4 / 4 | identical | 0 |
| amisa | amisa_director | pass | unchanged | pass | 4 / 4 | identical | 0 |
| amisa | amisa_hr | pass | unchanged | pass | 4 / 4 | identical | 0 |
| md_comptroller | md_comptroller_revops | pass | unchanged | pass | 4 / 4 | identical | 0 |
| md_comptroller | md_comptroller_fraud | pass | unchanged | pass | 4 / 4 | identical | 0 |
| md_comptroller | md_comptroller_comms | pass | unchanged | pass | 3 / 3 | identical | 0 |
| sclac | sclac_cx | pass | unchanged | pass | 4 / 4 | identical | 0 |
| sclac | sclac_nancy | pass | unchanged | pass | 4 / 4 | identical | 0 |
| sclac | sclac_jeff | pass | unchanged | pass | 4 / 4 | identical | 0 |
| rain | rain_ceo | pass | unchanged | pass | 4 / 4 | identical | 0 |
| rain | rain_cmo | pass | unchanged | pass | 4 / 4 | identical | 0 |
| rain | rain_cio | pass | unchanged | pass | 4 / 4 | identical | 0 |
| rain | rain_state | pass | unchanged | pass | 4 / 4 | identical | 0 |
| rain | rain_chw | pass | unchanged | pass | 0 / 2 (max 0.02%) | identical | 0 |
| rain | rain_access | pass | unchanged | pass | 2 / 2 | identical | 0 |

Spot checks in the browser (production build): DoIT Administrator "Save to reports" → the shared receipt card under `reports.saved_report_receipt` → My Reports lists the saved report; the USSFCU and ESFCU board decks open with their photographs, and a forced image failure draws USSFCU's own navy fallback; the ESFCU KPI carousel is two-up with provenance at 375 px while USSFCU's stays one row; USSFCU CEO in HTTP mode against `npm run mock-api` (briefing and a turn from the API, the bespoke reconciliation card drawn after the boundary check, no notices). No console errors in any of them.

## 9. Results

| Check | Baseline | After |
|---|---|---|
| `tsc --noEmit` | clean | clean |
| Tests | 63 files / 2,628 passed, 1 skipped | **65 files / 2,708 passed**, 1 skipped (+80) |
| Lint | 0 errors / 0 warnings | 0 / 0 |
| Catalog in sync | yes | yes (+ `components.md`) |
| Standard audit | at baseline | improved: duplicate names 24 → 23, `.jsx` 521 → 520, inline styles 657 → 656, bespoke without reason 204 → 203; new: bespoke without contract **0**, cross-tenant imports 7 → **1** |
| Registration | 15 clients | 15 clients |
| Build | passes | passes |
| Startup JavaScript (entry + preloads) | 1,055,169 B | **1,055,161 B** |
| Browser (219 screens, 163 turns' text) | — | 210 pixel-identical; 8 within 0.17% (NFCU live KPIs, animation timing); 1 at 12% under the 4-worker parallel capture, re-captured twice in isolation: identical. Text identical for all 163 turns. 0 console errors |
| Render nets | — | card net unchanged; page net changed only the KPI-tile hash of the 7 carousel personas, proven to be the hover-shadow class string alone (old and new markup compared for each; the brand token resolves to the same colour for each tenant) |

**Intended changes visible to a user:** none in recorded demos. Over HTTP: a
malformed component draws the invalid-data notice (before: a notice for
catalog types, nothing for bespoke ones), and the recorded API no longer sends
the legacy hints described in §4. In USSFCU's deck, a photo that fails to load
now carries its alt text for screen readers (ESFCU's already did).

**Not verified:** a real backend (none exists; §8 of components.md); SCLAC's
unregistered Mina persona; touch devices beyond the 375 px emulation; SCLAC's
presentation deck (not touched by this work).

## 9a. Client-named components (follow-up, same day)

The naming rule (standard §7: "generic PascalCase, no client or persona
prefix") still had 42 component files named after their client. Folders per
client are by design (§8); names are not. Each family was handled by what it
is, not by look:

| Was | Now | How |
|---|---|---|
| `AmisaDataPosture`, `AramcoDataPosture`, `AttDataPosture`, `DoitDataPosture`, `EsfcuDataPosture`, `LyteDataPosture`, `ComptrollerDataPosture` (7 copies of one composition) | `common/DataPosturePanel` + each client's wording in `data/<client>/_shared/dataPosture.ts`, bound with `dataPosturePanel(…)` | **merged**; wording moved verbatim; page net identical for every persona |
| the identical "finished signals removed" row inside `DoitBriefingBars` / `AmisaBriefingBars` | `briefing/OpenSignalsRow` (the all-done sentence a prop); `doit/shared/SurveyBriefingBars`, `amisa/shared/DirectorBriefingBars` | **merged** the shared part; renamed the rest |
| `DoitCard` / `AmisaCard` (different markup: AMISA's carries the illustrative chip and provenance) | `doit/shared/IntelligenceCard`, `amisa/shared/LabelledIntelligenceCard` | renamed, kept apart |
| `AmisaTrustBits`, `DoitModal`, `AramcoBackdropPanel`, `NewfoldBrandSignals` | `amisa/shared/PrivacyBits`, `doit/shared/DialogShell`, `aramco/PublicFactsPanel`, `newfold/BrandSignals` | renamed |
| 13 `NFCU*` files | `nfcu/AgentOvertimeTable`, `CohortChart`, `ComplianceChart`, `StabilizationScenariosTable`, `MigrationPhaseTimeline`, `OvertimeBudgetBar`, `QualityCards`, `QualityScoreTable`, `QualitySignalsTable`, `QueueHealthTable`, `TaxSeasonScenarioTable`, `TaxSeasonChart`, `TeamRollupTable` | renamed; the migration timeline and scenario tables are named for what they show, because Newfold's same-named copies have different data models |
| `LyteMap`, `LyteMapCanvas`, `LyteMapFrame`, `LytePage`, `LyteFooter`, `LyteKpiRow`, `LyteSignals`, `LyteCard` | `lyte-fiber/map/CoverageMap*`, `pages/IntelligenceRoutePage`, `shared/ChatFooter`, `shared/KpiRow`, `shared/PrioritySignalCards`, `CardShell` | renamed |
| `SclacDataPanels`, `SclacJourneyPage`, `SclacPage`, `SclacActionCard`, `SclacFooter`, `SclacSignals` | `sclac/pages/DataPanels`, `JourneyPage`, `InsightsRoutePage`, `ApprovalActionCard`, `ChatFooter`, `PrioritySignalsBar` | renamed |

Client-named component files 42 → **5** (RAIN's, left while its work is
uncommitted). Proof: the page net unchanged for all 56 personas; the card net
changed on 34 lines, every one a component name with the same hash; typecheck,
lint, the contract tests (renamed implementations resolve) and the build pass.

## 9b. Components filed by purpose, not client (same day)

No folder under `src/components` is named after a client any more. The 13
client folders (535 files) moved to purpose folders; each client's own folders
are recorded in `tenants.config.json` → `componentOwners`, which lint (rule 9
imports, tokens), the audit (`crossTenantImports`), the catalog inventory, the
scaffolds and `npm run remove` read. `scripts/lib/component-folders.mjs` keeps
the full old → new table.

| Purpose folder | Holds | Owner |
|---|---|---|
| `ai-governance/{platform-admin,model-governance}` | LLMOps governance, observability, model governance | nfcu |
| `billing-operations/` (+`pages/`) | billing anomaly workbench and platform admin | att |
| `compliance/{population-review,file-review,disclosures}` | compliance deep query, file review, TRID calendar and checklist | ussfcu |
| `contact-center/{workforce-analytics,member-self-service,agent-assist}` | queue, staffing and quality tables; member and agent views | nfcu |
| `contact-center/brand-care/{director,operations,quality,workforce}` | multi-brand care | newfold_digital |
| `court-performance/{cards,kpi,transformation,shared,pages}` | court KPI answers, tracker, pages | sclac |
| `decks/{liquidity-board-deck,merger-board-deck,fraud-risk-deck,board-deck-engine,court-kpi-deck}` | presentation decks | ussfcu / esfcu / esfcu / esfcu / sclac |
| `finance/{capital-markets,reconciliation-close,shutdown-scenarios}` | capital markets risk; CFO reconciliation; finance scenarios (+`pages/`) | penfed / ussfcu / ussfcu |
| `fraud/member-fraud-risk` (+`pages/`) | CRO fraud views and fraud operations | esfcu |
| `leadership/{liquidity-watch,merger-integration,briefing-shared}` | CEO briefing views | ussfcu / esfcu / esfcu |
| `network-intelligence/{churn,revenue,planning,foundation,map,shared,pages}` | fiber corporate intelligence | lyte_fiber |
| `school-benchmarks/{director,school-hr,shared}` | association benchmarking | amisa |
| `site-safety/` (+`pages/`) | HSE site picture, muster, permits, RTLS | aramco |
| `surveys/{author,admin,resident,shared}` | survey authoring and administration | doit |
| `tax-agency/{campaign-stages,revenue-operations,refund-fraud,warehouse,architecture,protection,shared,pages}` | comptroller communications, revenue operations, fraud, warehouse | md_comptroller |
| `value-based-care/{workbenches,shell,cards,patient,pages}` | value-based care cockpit | rain |

Found on the way: the shared chat message (`chat/ChatMessage`) imported four
components from NFCU's folder by relative path (`../nfcu/confidence/…`), which
the old rule-9 lint did not see. They contain nothing NFCU-specific and every
persona's thread draws them, so they now live in the shared library
(`chat/confidence/{ConfidenceTierBadge,ConfidencePopover,EscalationNotice,ReviewBadge}`,
`chat/MessageFeedback`). The new lint rule matches owned folders by path and
would flag such an import.

Every import was resolved from the old layout and rewritten (298 files,
including relative, dynamic and `vi.mock` imports). Proof: typecheck, lint
0/0, build; the card and page render nets unchanged without a snapshot update
(every persona's chat cards and shared pages byte-identical); the content-scan
tests re-pointed at the new folders; `tenants.test.ts` now fails on any folder
named after a client (probed) and on any purpose-folder file with no owner.
Look-alikes that now sit side by side were compared before deciding:
USSFCU's and ESFCU's board-briefing previews differ in structure (ESFCU's takes
its brief as data and adds recommended actions with owners and timeframes), so
they stay apart. Their home hero signal rows match in design and behaviour —
ESFCU's `leadership/briefing-shared/HomeSignals` is a generalised fork of
USSFCU's `leadership/liquidity-watch/LiquidityHomeSignals` — but merging them would
change USSFCU's markup and hover (its gold is hard-coded in three shades where
ESFCU's is one constant, and ESFCU's row stacks on phones); listed under
remaining work rather than merged unverified. The KPI carousel, deck photo,
data-posture panel and signal row were consolidated earlier the same day.

## 9c. One contract per identity and variant (same day)

The contracts from §7 were tightened and the variant made explicit:

- **Named variants.** A spec may carry `variant` beside `type` and `props`
  (`AiTurn` schema, `ContractSpec`, `spec(type, props, version, variant)`).
  The boundary applies the variant's selecting props; an undeclared variant or
  contradicting props draw the invalid-data notice; the catalog renderer does
  the same; recorded answers that name a variant must carry its props (tested).
- **State fields typed exactly.** Every client contract was redrafted from the
  recorded answers (titles, descriptions, why-not-catalog notes, non-empty
  collections and implementations kept): 26 state fields whose values are the
  standard words now use the shared `status` vocabulary, 33 that hold domain
  words (`pass · flag · watch`, `on_time · late · past_due`) are enums of those
  values, free text (`"Well capitalized"`, state codes) stays a string. The two
  shared financial-services charts now list every client that draws them.
- **Missing data, catalog too.** The missing-data test now draws every catalog
  type's example with its optional fields removed. It found one defect:
  `trend_chart` declared `format` optional but crashed without it (an API
  omitting it would have shown "couldn't be rendered"); the adapter now
  defaults to plain numbers. No recorded answer was affected.
- **Same component, same data, any source.** USSFCU and NFCU (and ESFCU, PenFed
  and the financial-services personas) draw signals through one `signal_card`
  contract; the API tests serve every persona's recorded turns over HTTP and
  read back identical components, now including a named variant.

## 10. Remaining work

- Merging RAIN's and Lyte's signal rows and kits (`value-based-care/shell` vs
  `network-intelligence/shared`). RAIN's five client-named files were renamed on
  2026-11-11 (`RainSignals` → `ValueBasedCareSignals`, and so on); with the 23
  duplicate file names renamed the same day, both audit counts are 0.
- Merge the two hero signal rows (`leadership/liquidity-watch/LiquidityHomeSignals`
  into `leadership/briefing-shared/HomeSignals`, then promote it to the shared
  library): needs an accent token per tenant for the gold and a decision on
  stacking the row on phones for USSFCU.

- AMISA's My Reports page still imports DoIT's page: parameterise `TrustBits`'
  governance row (its default timestamp is DoIT copy), then move
  `MyReportsPage`/`SavedReportsPanel` into `components/reports/`.
- RAIN and Lyte signal rows and kits: one shared signal row once RAIN's
  in-progress work lands.
- 203 bespoke types still have no `whyNotCatalog` (the ratchet holds it);
  promoting bespoke types into the catalog is design work per tenant.
- 41 bespoke descriptions still read "…, drawn in this tenant's answers"
  (the component had no description to draw from); improving them is copy work.
- Some client contracts describe a whole shared data blob passed to several
  components (NFCU's and Newfold's `metrics`), of which each component reads a
  part; narrowing each to the fields it reads means changing what the answers
  pass, per component.
- The home view's signal rows and KPI tiles still read the persona's local
  data in HTTP mode (`GET /briefing` supplies the greeting only); the briefing
  payload already carries standard signals and KPI tiles for when the shell
  reads them from the API.
- Over HTTP, inline-layout personas draw recommended actions both from the
  local flow and from the turn (pre-existing; recorded mode unaffected).
