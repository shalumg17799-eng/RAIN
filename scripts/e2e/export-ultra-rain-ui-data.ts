// One-off export of Version 2's BUNDLED RAIN data. It does not run from this repo: ULTRA/app here reads RAIN from the backend.
// Copy it into a pristine upstream ULTRA checkout's `app/scripts/` folder (it imports ../src/data/rain/* and the bundled *.json)
// and run it there: npx vite-node --config scripts/vite-node.config.js scripts/export-ultra-rain-ui-data.ts <out.json>
/**
 * Export RAIN's built-in UI data (the Version 2 care-management story) as one JSON file
 * in the section/key layout the RAIN backend serves at GET /api/v4/ui2/data:
 *
 *   npx vite-node --config scripts/vite-node.config.js scripts/export-ultra-rain-ui-data.ts [out.json]
 *
 * The file is the backend's target: what each section must contain for the screens to show
 * the same story once RAIN reads its data from the backend. Run it against the UI's bundled
 * data (before the data modules are switched to read from the backend).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as constants from '../src/data/rain/_shared/constants';
import * as records from '../src/data/rain/_shared/records';
import * as governance from '../src/data/rain/_shared/governance';
import * as sources from '../src/data/rain/_shared/sources';
import * as capabilities from '../src/data/rain/_shared/capabilities';
import * as geo from '../src/data/rain/_shared/geo';
import { DATASETS } from '../src/data/rain/_shared/datasets';
import { CONTRACTS, HANDOFFS, LAUNCHES } from '../src/data/rain/contracts';
import patient from '../src/data/rain/patient.json';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(process.argv[2] ?? resolve(HERE, '../../../rain-api/seed/ultra_v2_ui_export.json'));

/** Every exported value that is data (functions are the UI's helpers, not data). */
function dataExports(mod: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(mod).filter(([, v]) => typeof v !== 'function'));
}
const problems: string[] = [];
function call<T>(label: string, fn: () => T): T | null {
  try {
    return fn();
  } catch (e) {
    problems.push(`${label}: ${(e as Error).message}`);
    return null;
  }
}

const datasets: Record<string, unknown> = {};
for (const [key, build] of Object.entries(DATASETS as Record<string, () => unknown>)) {
  datasets[key] = call(`datasets.${key}`, build);
}

const sections = {
  constants: dataExports(constants),
  records: {
    campaignMembers: call('records.campaignMembers', () => records.getCampaignMembers()),
    slots: call('records.slots', () => records.getSlots()),
    pendingBookings: call('records.pendingBookings', () => records.getPendingBookings()),
    reminders: call('records.reminders', () => records.getReminders()),
    teresaWorklist: call('records.teresaWorklist', () => records.getTeresaWorklist()),
  },
  governance: {
    SUBGROUP: governance.SUBGROUP,
    FEATURES: governance.FEATURES,
    swaps: call('governance.swaps', () => governance.getSwaps()),
    accessPoints: call('governance.accessPoints', () => governance.getAccessPoints()),
  },
  sources: { PUBLIC_SOURCES: sources.PUBLIC_SOURCES, SYNTHETIC_SOURCES: sources.SYNTHETIC_SOURCES, ENGINES: sources.ENGINES },
  capabilities: { CAPABILITY_DIAGRAMS: capabilities.CAPABILITY_DIAGRAMS, CAPABILITY_CALLOUTS: capabilities.CAPABILITY_CALLOUTS },
  geo: dataExports(geo),
  datasets,
  // the five operator contracts plus Linda's phone contract (English and Spanish)
  contracts: { ...CONTRACTS, patient },
  contractIndex: { HANDOFFS, LAUNCHES },
};

mkdirSync(dirname(OUT), { recursive: true });
// functions nested inside data (none expected) are dropped, never serialised as code
const json = JSON.stringify({ meta: { source: 'ULTRA/app bundled RAIN data (Version 2 care-management story)', problems }, sections }, (_k, v) => (typeof v === 'function' ? undefined : v), 1);
writeFileSync(OUT, json);
const summary = Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, Object.keys(v as object).length]));
console.log(`wrote ${OUT} (${Math.round(json.length / 1024)} KB)`, JSON.stringify(summary), problems.length ? `problems: ${problems.join(' | ')}` : 'no problems');
