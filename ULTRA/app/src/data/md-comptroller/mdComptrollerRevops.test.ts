/**
 * Comptroller of Maryland — Rhea's act (spec v4 §10 Act 1), walked end to end.
 *
 * Adapted from the ultra-chat-flows template. Pins the wiring (every chip
 * routes, every turn with a card renders it), the highlighted path R1 → R2 →
 * R3 → publish → R4a → R4b → R5 → hand-off, the publish gate (a person
 * confirms before a figure of record changes), the figures in the copy against
 * the canonical constants, v4's spend and readiness reconciliations, and the
 * house rule: one lead sentence when a card follows.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { resolveFlowKey as matchInput } from '@core/engine/chatFlowEngine';
import type { PersonaManifest } from '@core/types';
import manifestModule from '@/markets/sled/clients/md-comptroller/personas/revops/manifest';
import { getWarehouseState, resetWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { cancelPublish, confirmPublish, hasPendingPublish } from '@/components/tax-agency/revenue-operations/publishGate';
import { COLLECTIONS_BY_TYPE, DIVISIONS, ERP_READINESS, RECEIVABLES, REFUNDS, REFUND_CYCLE_DAYS, R_CHIPS, R_EXPLORE, SPEND, rheaKpis } from './_shared/warehouse';
import {
  AGENCY_SPEND, CORPORATE_TIMING, CONTACT_BASELINE_PCT, DRIVERS, DUPLICATE_PAIRS, FORECAST, READINESS_AREAS, RECEIVABLES_NOW, SCENARIO_PCT, SPEND_PACE, VENDOR_ISSUES,
  divisionStatus, juneAtContactRate,
} from './revops/data';
import { handoffFlowKey } from '@/markets/sled/clients/md-comptroller/flowKit';
import { answerElements } from '@/test/answers';

const manifest = manifestModule as unknown as PersonaManifest;
const { flows, ui } = manifest;
type Flow = { ai_message?: string; suggested_chips?: string[]; ui_components_to_render?: unknown[]; capability?: string; foundation?: string[] };
const chatFlows = flows.chatFlows as Record<string, Flow>;
const chipMap = flows.chipToFlowKey;

/** The walk finishes on R5; its highlighted chip is the hand-off to Faye. */
const GOLDEN_PATH_END = 'mdr_forecast';
const HANDOFF = handoffFlowKey('md_comptroller_fraud');

/** Reached only through resolveFlowKey (asking to publish again). */
const REACHED_VIA_HOOK = ['mdr_publish_done'];

const PROBES: Array<[string, string]> = [
  ["Look up a taxpayer's refund", 'mdr_boundary'],
  ['show me the social security number on that return', 'mdr_boundary'],
  ['how are collections tracking', 'mdr_collections'],
  ['reconcile the refund numbers', 'mdr_reconcile'],
  ['where will receivables be by june', 'mdr_forecast'],
  ['where is spend tracking against budget', 'mdr_spend'],
  ['is our financial data ready for the new system', 'mdr_readiness'],
  ['show the 23 pairs', 'mdr_pairs'],
  ['who owns each area', 'mdr_owners'],
  ['what failed overnight', 'mdr_failed'],
  ['which erp vendor should we pick', 'mdr_erp_boundary'],
  ['which ERP vendor should we choose?', 'mdr_erp_boundary'],
  ['when is the go-live date for the new ERP', 'mdr_erp_boundary'],
];

const reset = () => {
  resetWarehouseState();
  cancelPublish();
};

describe('Rhea: conversation integrity', () => {
  it('routes every chip to a flow that exists', () => {
    for (const [chip, key] of Object.entries(chipMap)) expect(chatFlows[key], `chip "${chip}" → missing "${key}"`).toBeDefined();
  });

  it('routes every chip any turn offers, and every initial chip', () => {
    const offered: Array<[string, string]> = ui.initialChips.map((c) => ['initialChips', c]);
    for (const [key, f] of Object.entries(chatFlows)) for (const c of f.suggested_chips ?? []) offered.push([key, c]);
    for (const [where, chip] of offered) expect(chipMap[chip], `"${where}" offers unrouted "${chip}"`).toBeDefined();
  });

  it('routes every spec chip for the act', () => {
    for (const label of [...Object.values(R_CHIPS), ...Object.values(R_EXPLORE)]) expect(chipMap[label], label).toBeDefined();
  });

  it('gives every flow something to say, and has a __default__', () => {
    for (const [key, f] of Object.entries(chatFlows)) expect(f.ai_message?.trim(), key).toBeTruthy();
    expect(chatFlows.__default__).toBeDefined();
  });

  it('names only real flows in its sequences', () => {
    for (const key of [...flows.askTurnSequence, ...flows.signalSequence]) expect(chatFlows[key], key).toBeDefined();
  });

  it('reaches every flow from somewhere', () => {
    const reachable = new Set<string>([ui.greetingFlowKey, ...Object.values(chipMap), ...flows.signalSequence, ...REACHED_VIA_HOOK]);
    const orphans = Object.keys(chatFlows).filter((k) => !reachable.has(k) && !k.startsWith('__'));
    expect(orphans).toEqual([]);
  });

  it('renders a card for every flow that declares one, and only those', () => {
    for (const [key, f] of Object.entries(chatFlows)) {
      const card = answerElements(manifest, { flowKey: key });
      expect(card != null, key).toBe((f.ui_components_to_render ?? []).length > 0);
    }
  });

  it('maps every signal to a routed chip', () => {
    for (const sig of manifest.signals) expect(chipMap[ui.signalToChip[sig.id]], sig.id).toBeDefined();
  });

  it('lights the data foundation strip on every warehouse turn', () => {
    for (const [key, f] of Object.entries(chatFlows)) {
      if (key.startsWith('__') || key.startsWith('mdc_handoff_') || key === 'mdr_boundary' || key === 'mdr_erp_boundary') continue;
      expect(f.foundation?.length, key).toBeGreaterThan(0);
    }
  });
});

describe('Rhea: golden path', () => {
  beforeEach(reset);

  it('walks R1 → R2 → R3 → publish → R4a → R4b → R5 without looping, then hands off to Faye', () => {
    const visited: string[] = [];
    let key: string | undefined = ui.greetingFlowKey;
    while (key && visited.length < 20) {
      const rendered: string = flows.resolveFlowKey ? flows.resolveFlowKey(key) : key;
      expect(visited, `loops back to "${rendered}"`).not.toContain(rendered);
      visited.push(rendered);
      flows.onFlowEnter?.(rendered);
      if (rendered === GOLDEN_PATH_END) break;
      const chip: string = ui.goldenPathChip[rendered];
      expect(chatFlows[rendered].suggested_chips, `"${rendered}" highlights "${chip}" but does not offer it`).toContain(chip);
      key = chipMap[chip];
    }
    expect(visited).toEqual(['mdr_greeting', 'mdr_collections', 'mdr_reconcile', 'mdr_publish', 'mdr_spend', 'mdr_readiness', 'mdr_forecast']);
    const last = ui.goldenPathChip[GOLDEN_PATH_END];
    expect(last).toBe(R_CHIPS.toFaye);
    expect(chatFlows[GOLDEN_PATH_END].suggested_chips).toContain(last);
    expect(chipMap[last]).toBe(HANDOFF);
    const s = getWarehouseState().revops;
    expect([s.collections, s.reconciled, s.published, s.spend, s.readiness, s.forecast]).toEqual([true, true, true, true, true, true]);
  });

  it('every highlighted chip is one its turn offers', () => {
    for (const [key, chip] of Object.entries(ui.goldenPathChip)) {
      if (key === '__default__') continue;
      expect(chatFlows[key]?.suggested_chips, key).toContain(chip);
    }
  });

  it('side turns change no state and highlight the next beat of the turn that offers them', () => {
    const side = ['mdr_failed', 'mdr_corporate', 'mdr_region', 'mdr_lineage', 'mdr_scenario', 'mdr_export', 'mdr_pairs', 'mdr_agencies', 'mdr_vendor_issues', 'mdr_owners', 'mdr_boundary', 'mdr_erp_boundary'];
    for (const key of side) {
      flows.onFlowEnter?.(key);
      expect(chatFlows[key].suggested_chips?.[0], key).toBe(ui.goldenPathChip[key]);
    }
    const s = getWarehouseState().revops;
    expect([s.collections, s.reconciled, s.published, s.spend, s.readiness, s.forecast]).toEqual([false, false, false, false, false, false]);
  });

  it('jumping to R5 does not publish the figure', () => {
    flows.onFlowEnter?.('mdr_forecast');
    expect(getWarehouseState().revops.published).toBe(false);
  });
});

describe('Rhea: the publish gate (spec §10 R3)', () => {
  beforeEach(reset);

  it('holds the turn until a person confirms, then runs it once', () => {
    const { flowKey } = matchInput(flows, R_CHIPS.publish);
    expect(flowKey).toBe('mdr_publish');
    let ran = 0;
    expect(flows.interceptFlow?.('mdr_publish', () => (ran += 1))).toBe(true);
    expect(ran).toBe(0);
    expect(hasPendingPublish()).toBe(true);
    confirmPublish();
    confirmPublish();
    expect(ran).toBe(1);
  });

  it('cancel drops the turn', () => {
    let ran = 0;
    flows.interceptFlow?.('mdr_publish', () => (ran += 1));
    cancelPublish();
    confirmPublish();
    expect(ran).toBe(0);
  });

  it('after publishing, asking again shows the receipt without a second confirm', () => {
    flows.onFlowEnter?.('mdr_publish');
    expect(flows.interceptFlow?.('mdr_publish', () => {})).toBe(false);
    expect(flows.resolveFlowKey?.('mdr_publish')).toBe('mdr_publish_done');
  });

  it('the hand-off still switches persona', () => {
    expect(flows.interceptFlow?.(HANDOFF, () => {})).toBe(true);
  });
});

describe('Rhea: figures in the copy match the constants (spec §10)', () => {
  const text = (k: string) => chatFlows[k].ai_message ?? '';
  const fmt = (n: number) => n.toLocaleString('en-US');

  it('R2 states each tax type against plan', () => {
    const pit = COLLECTIONS_BY_TYPE.find((t) => t.id === 'pit')!;
    const corp = COLLECTIONS_BY_TYPE.find((t) => t.id === 'corporate')!;
    expect(text('mdr_collections')).toContain(`${pit.planPct}% above plan`);
    expect(text('mdr_collections')).toContain('sales and use is on plan');
    expect(text('mdr_collections')).toContain(`${Math.abs(corp.planPct)}% below`);
    expect(REFUND_CYCLE_DAYS).toEqual({ taxConnect: 6, legacy: 11 });
  });

  it('R3 states the reconciled figure and the reissues', () => {
    expect(text('mdr_reconcile')).toContain(fmt(REFUNDS.reconciled));
    expect(text('mdr_reconcile')).toContain(String(REFUNDS.dedupedReissues));
    expect(text('mdr_publish')).toContain(fmt(REFUNDS.reconciled));
  });

  it('R5 states the June figure and last year’s public close', () => {
    expect(text('mdr_forecast')).toContain(`$${RECEIVABLES.forecastJune} million`);
    expect(text('mdr_forecast')).toContain(`$${RECEIVABLES.lastYear} million`);
    expect(FORECAST[0].value).toBe(RECEIVABLES_NOW);
    expect(FORECAST.at(-1)!.value).toBe(RECEIVABLES.forecastJune);
  });

  it('the drivers sum to the trend’s change, and the what-if returns the trend at the baseline', () => {
    expect(DRIVERS.reduce((a, d) => a + d.effectM, 0)).toBe(RECEIVABLES.forecastJune - RECEIVABLES_NOW);
    expect(juneAtContactRate(CONTACT_BASELINE_PCT)).toBe(RECEIVABLES.forecastJune);
    expect(text('mdr_scenario')).toContain(`${SCENARIO_PCT}%`);
    expect(text('mdr_scenario')).toContain(`$${juneAtContactRate(SCENARIO_PCT)} million`);
  });

  it('corporate’s shortfall is the plan − actual gap, and its rows add up', () => {
    const corp = COLLECTIONS_BY_TYPE.find((t) => t.id === 'corporate')!;
    expect(CORPORATE_TIMING.gapMillions).toBe(30);
    expect(text('mdr_corporate')).toContain(`$${CORPORATE_TIMING.gapMillions} million`);
    expect(CORPORATE_TIMING.rows.reduce((a, r) => a + r.planM, 0)).toBe(corp.plan * 1000);
    expect(CORPORATE_TIMING.rows.reduce((a, r) => a + r.postedM, 0)).toBe(corp.actual * 1000);
  });

  it('division tiles settle as the work is done', () => {
    const rad = DIVISIONS.find((d) => d.id === 'rad')!;
    const fdbi = DIVISIONS.find((d) => d.id === 'fdbi')!;
    expect(divisionStatus(rad, {}).status).toBe('watch');
    expect(divisionStatus(rad, { published: true }).status).toBe('ok');
    expect(divisionStatus(fdbi, {}).status).toBe('alert');
    expect(divisionStatus(fdbi, { loadRerun: true }).status).toBe('watch');
  });
});

describe('Rhea: spend and readiness for the new ERP (spec v4 R4a, R4b)', () => {
  const text = (k: string) => chatFlows[k].ai_message ?? '';

  it('R4a: the copy matches the constants', () => {
    expect(text('mdr_spend')).toContain(`${SPEND.pctOfBudget}% of the annual budget through ${SPEND.throughMonth}`);
    expect(text('mdr_spend')).toContain(`${SPEND.agenciesAhead} agencies`);
    expect(text('mdr_spend')).toContain(`$${(SPEND.duplicateAmount / 1_000_000).toFixed(1)} million`);
    expect(text('mdr_pairs')).toContain(`All ${SPEND.duplicatePairs} pairs`);
  });

  it('R4a: exactly the stated agencies run ahead of plan, and the agencies turn names them', () => {
    const ahead = AGENCY_SPEND.filter((a) => a.spentPct > a.planPct);
    expect(ahead.length).toBe(SPEND.agenciesAhead);
    expect(text('mdr_agencies')).toContain(`Agencies ${ahead.map((a) => a.label.replace('Agency ', '')).join(', ').replace(/, ([^,]*)$/, ' and $1')}`);
    const gaps = ahead.map((a) => a.spentPct - a.planPct);
    expect(text('mdr_agencies')).toContain(`by ${Math.min(...gaps)} to ${Math.max(...gaps)} points`);
  });

  it('R4a: the pace reaches the stated spend, and the 23 pairs sum to the stated amount', () => {
    const oct = SPEND_PACE.find((m) => m.month === 'Oct')!;
    expect(oct.actualPct).toBe(SPEND.pctOfBudget);
    expect(oct.planPct).toBe(SPEND.paceTargetPct);
    expect(DUPLICATE_PAIRS).toHaveLength(SPEND.duplicatePairs);
    expect(DUPLICATE_PAIRS.reduce((n, p) => n + p.amount, 0)).toBe(SPEND.duplicateAmount);
    expect(new Set(DUPLICATE_PAIRS.map((p) => p.vendor)).size).toBe(SPEND.duplicatePairs);
  });

  it('R4b: the areas average to the overall score, and the vendor issues are about 1 in 6', () => {
    const mean = READINESS_AREAS.reduce((n, a) => n + a.pct, 0) / READINESS_AREAS.length;
    expect(Math.round(mean)).toBe(ERP_READINESS.overall);
    expect(READINESS_AREAS.map((a) => a.pct)).toEqual([82, 71, 88, 93, 64]);
    const vendorIssues = VENDOR_ISSUES.reduce((n, v) => n + v.count, 0);
    expect(READINESS_AREAS.find((a) => a.id === 'vendors')!.issues).toBe(vendorIssues);
    expect(Math.round(ERP_READINESS.vendorRecords / vendorIssues)).toBe(6);
    expect(READINESS_AREAS.find((a) => a.id === 'coa')!.issues).toBe(ERP_READINESS.dormantCodes);
  });

  it('R4b: the copy matches the constants', () => {
    const t = text('mdr_readiness');
    expect(t).toContain(`${ERP_READINESS.overall}%`);
    expect(t).toContain(ERP_READINESS.vendorRecords.toLocaleString('en-US'));
    expect(t).toContain(`about ${ERP_READINESS.vendorIssueShare}`);
    expect(t).toContain(`${ERP_READINESS.dormantCodes} accounting codes`);
    expect(text('mdr_vendor_issues')).toContain(VENDOR_ISSUES.reduce((n, v) => n + v.count, 0).toLocaleString('en-US'));
  });

  it('the executive strip carries the two v4 KPIs', () => {
    const k = Object.fromEntries(rheaKpis().map((x) => [x.id, x.value]));
    expect(k.spend).toBe(`${SPEND.pctOfBudget}%`);
    expect(k.readiness).toBe(`${ERP_READINESS.overall}%`);
  });

  it('R4 stays a capability showcase: no ERP vendor, requirement or completion date', () => {
    const r4 = ['mdr_spend', 'mdr_readiness', 'mdr_pairs', 'mdr_agencies', 'mdr_vendor_issues', 'mdr_owners'].map(text).join(' ');
    expect(r4).not.toMatch(/\b(SAP|Workday|Oracle|Infor|CGI|Tyler|PeopleSoft|FY ?20\d\d)\b/);
  });
});

describe('Rhea: house rules', () => {
  it('one lead sentence when a card follows (the greeting may use two)', () => {
    for (const [key, f] of Object.entries(chatFlows)) {
      if (!(f.ui_components_to_render ?? []).length) continue;
      const n = (f.ai_message ?? '').split(/(?<=[.?!])\s+/).length;
      expect(n, key).toBeLessThanOrEqual(key === ui.greetingFlowKey ? 2 : 1);
    }
  });

  it('no card button reuses a chip label', () => {
    const dir = join(__dirname, '../../components/tax-agency/revenue-operations');
    const src = readdirSync(dir).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
    for (const chip of [...Object.values(R_CHIPS), ...Object.values(R_EXPLORE)]) {
      expect(new RegExp(`>\\s*${chip.replace(/[?.'()]/g, '\\$&')}\\s*<`).test(src), chip).toBe(false);
    }
  });

  it('every capability tag has a callout', () => {
    const triggers = new Set((ui.capabilityCallouts ?? []).map((c) => c.trigger));
    for (const t of Object.values(ui.flowKeyToCapabilityTrigger ?? {})) expect(triggers.has(t), t).toBe(true);
  });
});

describe('Rhea: free-text probes', () => {
  it.each(PROBES)('"%s" lands on %s', (query, expected) => {
    expect(matchInput(flows, query).flowKey).toBe(expected);
  });
});
