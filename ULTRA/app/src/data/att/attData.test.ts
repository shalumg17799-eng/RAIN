/**
 * The AI Billing Workbench (AT&T) figures have to agree with each other.
 *
 * The billing operator's story: cycle 2026-02 on Consumer-East-02, 11.7 of a
 * 36-hour SLA left (24.3 elapsed, 67.5% through). 207 anomalies across 12.4M
 * accounts, all grouped into six patterns — 87 + 34 + 24 + 41 + 16 + 5 — with
 * $4,830.14 at risk ($850.14 + $1,020 + $76.80 + $615 + $1,200 + $1,068.20) and
 * a 90.1% average confidence over the 207 rows. The hero is Missing AutoPay
 * Discount: 87 accounts, one CGCM sync failure, $850.14 and 93% from its rows,
 * 17 rows below 90%, applied in one action with rebill IDs written to a
 * five-row Resolution History (3 executed, 1 false positive, 1 escalated = 60%).
 *
 * The platform admin's story: four agents, three healthy; Root Cause Analysis
 * is in Warning on latency (1250ms vs a 499ms fleet average), not accuracy.
 * The fleet fails 0.61% of 124,921 requests; System Sync is 45.0% of root
 * causes (91 of 202); 1,847 operator corrections are ready for a retrain.
 *
 * The impacted-account rows are ported from the source prototype's generator
 * and are authoritative for per-account figures: where a pattern summary,
 * tile or sentence quoted a figure its rows contradict, the quote was
 * corrected to the value derived here. The pattern summaries for PATTERN-002
 * to 005 still come from the spec (see the todo below). These are tests of
 * the story, not of the code.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { CYCLE, SLA, CYCLE_OVERVIEW, THRESHOLD_DEFAULTS } from './_shared/constants';
import dataSources from './_shared/dataSources.json';
import patterns from './billing-operator/patterns.json';
import impactedAccountsJson from './billing-operator/impactedAccounts.json';
import opKpis from './billing-operator/kpis.json';
import opSignals from './billing-operator/signals.json';
import dashboard from './billing-operator/dashboard.json';
import explorer from './billing-operator/anomalyExplorer.json';
import history from './billing-operator/resolutionHistory.json';
import opJourney from './billing-operator/journey.json';
import opFlowsJson from './billing-operator/chatFlows.json';
import admFlowsJson from './platform-admin/chatFlows.json';
import admKpis from './platform-admin/kpis.json';
import admSignalsJson from './platform-admin/signals.json';
import fleet from './platform-admin/agentFleet.json';
import obs from './platform-admin/observability.json';
import adminConsole from './platform-admin/adminConsole.json';
import admJourney from './platform-admin/journey.json';
import opConfig from './flows/att_billing_operator';
import admConfig from './flows/att_platform_admin';

type Flow = { ai_message: string; data_sources_used?: string[] };
type Row = { id: string; name: string; currentAmount: number; correctedAmount: number; confidence: number };
type Sig = {
  id: string;
  timestamp: string;
  sources: string[];
  related_segment?: string;
  metrics: Record<string, string | number>;
  confidence: { score: number; signals_used?: string[] };
};

const opFlows = opFlowsJson as Record<string, Flow>;
const admFlows = admFlowsJson as Record<string, Flow>;
const accounts = impactedAccountsJson as Record<string, Row[]>;
const admSignals = admSignalsJson as unknown as Sig[];
const say = (flows: Record<string, Flow>, key: string) => {
  const f = flows[key];
  if (!f) throw new Error(`no turn ${key}`);
  return f.ai_message;
};
const sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0);
const cents = (n: number) => Math.round(n * 100) / 100;
const usd = (n: number) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const kpi = (list: { id: string; value: string }[], id: string) => list.find((k) => k.id === id)!.value;
const hero = patterns.find((p) => p.hero)!;
const heroRows = accounts[hero.id];
const allRows = Object.values(accounts).flat();
const delta = (r: Row) => r.currentAmount - r.correctedAmount;
const mean = (xs: number[]) => sum(xs) / xs.length;
const src = (rel: string) => readFileSync(join(process.cwd(), rel), 'utf8');

/** The demo's frozen "today": the latest sync on the Data Sources page. */
const DEMO_NOW = '2026-02-16T10:34:00';

describe('AT&T billing — cycle overview', () => {
  it('makes the SLA clock add up: 24.3 + 11.7 = 36, 67.5% through', () => {
    expect(SLA.elapsedHours + SLA.remainingHours).toBeCloseTo(SLA.windowHours, 5);
    expect((SLA.elapsedHours / SLA.windowHours) * 100).toBeCloseTo(SLA.percentage, 5);
    expect(kpi(opKpis, 'sla_remaining')).toBe(`${SLA.remainingHours}h`);
    expect(say(opFlows, 'att_op_sla_remaining')).toContain(`${SLA.remainingHours} hours of the ${SLA.windowHours}-hour`);
    expect(say(opFlows, 'att_op_sla_remaining')).toContain(`${SLA.percentage}% through`);
  });

  it('sums the six patterns’ accounts to the 207 every surface quotes', () => {
    const total = sum(patterns.map((p) => p.impactedAccounts));
    expect(total).toBe(CYCLE_OVERVIEW.totalAnomalies);
    expect(total).toBe(207);
    expect(patterns).toHaveLength(CYCLE_OVERVIEW.patternsDetected);
    expect(kpi(opKpis, 'total_anomalies')).toBe('207');
    expect(kpi(opKpis, 'in_patterns')).toBe(String(CYCLE_OVERVIEW.patternedAnomalies));
    expect(say(opFlows, 'att_op_greeting')).toContain('207 anomalies');
    expect(say(opFlows, 'att_op_patterns')).toContain('207 anomalies into six patterns');
  });

  it('sums the six patterns’ dollars to the $4,830.14 at risk', () => {
    const total = cents(sum(patterns.map((p) => p.totalFinancialDelta)));
    expect(total).toBe(CYCLE_OVERVIEW.totalFinancialImpact);
    expect(total).toBe(4830.14);
    expect(kpi(opKpis, 'revenue_at_risk')).toBe(usd(total));
    for (const key of ['att_op_greeting', 'att_op_look_ahead', 'att_op_journey']) {
      expect(say(opFlows, key), key).toContain(usd(total));
    }
    expect(opJourney.phases[0].opportunity).toContain(`${usd(total)} at risk`);
    expect(dashboard.kpis.find((k) => k.id === 'revenue_risk')!.note).toContain(usd(total));
    expect(src('src/data/att/_shared/dataPosture.ts')).toContain(`${usd(total)} at risk`);
    expect(src('src/data/att/_shared/capabilityDiagrams.js')).toContain(`${usd(total)} at risk`);
    // After the hero's 70 rows are applied, what is left "across the other
    // five patterns" is the total less the hero: $3,980.
    const otherFive = cents(total - hero.totalFinancialDelta);
    expect(say(opFlows, 'att_op_apply_above_90')).toContain(`${usd(otherFive)} at risk across the other five patterns`);
  });

  it('derives the 90.1% average confidence from the 207 rows and quotes it identically in the constants, tile and prose', () => {
    expect(allRows).toHaveLength(207);
    const avg = Math.round(mean(allRows.map((r) => r.confidence)) * 10) / 10;
    expect(avg).toBe(90.1);
    expect(CYCLE_OVERVIEW.averageConfidence).toBe(avg);
    expect(kpi(opKpis, 'avg_confidence')).toBe(`${avg}%`);
    expect(say(opFlows, 'att_op_greeting')).toContain(`average confidence of ${avg}%`);
    expect(say(opFlows, 'att_op_journey')).toContain(`${avg}% confidence`);
    expect(opJourney.phases[0].opportunity).toContain(`${avg}% confidence`);
    expect(src('src/data/att/_shared/capabilityDiagrams.js')).toContain(`${avg}% average confidence`);
  });

  it('keeps the accounts-under-management figure the same everywhere', () => {
    expect(dashboard.kpis.find((k) => k.id === 'accounts_processed')!.value).toBe(CYCLE_OVERVIEW.totalAccounts);
    expect(dataSources.find((d) => d.id === 'ds-att-01')!.recordCount).toBe(Number(CYCLE_OVERVIEW.totalAccounts.replace(/,/g, '')));
    expect(say(opFlows, 'att_op_greeting')).toContain('12.4M accounts');
  });
});

describe('AT&T billing — the six patterns', () => {
  it('gives each pattern exactly as many account rows as it claims, each id once', () => {
    for (const p of patterns) {
      expect(accounts[p.id], p.id).toHaveLength(p.impactedAccounts);
      expect(new Set(accounts[p.id].map((r) => r.id)).size, p.id).toBe(p.impactedAccounts);
    }
  });

  it('quotes each pattern’s accounts, confidence and dollars in the patterns turn', () => {
    const msg = say(opFlows, 'att_op_patterns');
    for (const p of patterns.filter((x) => !x.edgeCase)) {
      expect(msg, p.id).toContain(`${p.impactedAccounts} accounts`);
      expect(msg, p.id).toContain(`${p.averageConfidence}%`);
      expect(msg, p.id).toContain(usd(p.totalFinancialDelta));
    }
  });

  it('matches each signal’s metrics to the pattern it points at', () => {
    for (const s of opSignals as Sig[]) {
      const p = patterns.find((x) => x.id === s.related_segment)!;
      expect(p, s.id).toBeDefined();
      expect(s.metrics.accounts, s.id).toBe(p.impactedAccounts);
      expect(s.metrics.confidence, s.id).toBe(`${p.averageConfidence}%`);
      expect(s.metrics.impact, s.id).toBe(usd(p.totalFinancialDelta));
      expect(s.confidence.score, s.id).toBe(p.averageConfidence);
    }
  });

  it('orders the dollar ranking and the confidence ranking as the data does', () => {
    const byDollars = [...patterns].sort((a, b) => b.totalFinancialDelta - a.totalFinancialDelta);
    const dollarsMsg = say(opFlows, 'att_op_sort_by_impact');
    const positions = byDollars.map((p) => dollarsMsg.indexOf(usd(p.totalFinancialDelta)));
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);

    const byConf = [...patterns].sort((a, b) => b.averageConfidence - a.averageConfidence);
    const confMsg = say(opFlows, 'att_op_highest_confidence');
    const confPos = byConf.map((p) => confMsg.indexOf(`${p.averageConfidence}%`));
    expect(confPos.every((i) => i >= 0)).toBe(true);
    expect([...confPos].sort((a, b) => a - b)).toEqual(confPos);
  });

  it('makes tax fourth by accounts, as the ranking turn says', () => {
    const byAccounts = [...patterns].sort((a, b) => b.impactedAccounts - a.impactedAccounts);
    expect(byAccounts[3].chargeType).toBe('Tax');
  });

  it('derives the fastest path: four patterns ≥ 90%, 161 accounts, $3,146.94, 78%, 65%, 45 minutes', () => {
    const above = patterns.filter((p) => p.averageConfidence >= THRESHOLD_DEFAULTS.high);
    expect(above).toHaveLength(4);
    const accts = sum(above.map((p) => p.impactedAccounts));
    const dollars = cents(sum(above.map((p) => p.totalFinancialDelta)));
    const minutes = sum(above.map((p) => parseInt(p.estimatedResolutionTime, 10)));
    expect(accts).toBe(161);
    expect(dollars).toBe(3146.94);
    expect(minutes).toBe(45);
    const msg = say(opFlows, 'att_op_fastest_path');
    expect(msg).toContain(`${accts} accounts and ${usd(dollars)}`);
    expect(msg).toContain(`${Math.round((accts / CYCLE_OVERVIEW.totalAnomalies) * 100)}% of the accounts`);
    expect(msg).toContain(`${Math.round((dollars / CYCLE_OVERVIEW.totalFinancialImpact) * 100)}% of the dollars`);
    expect(msg).toContain(`about ${minutes} minutes`);
  });

  it('adds the six resolution times to the ~95 minutes and the 8–30 range quoted', () => {
    const mins = patterns.map((p) => parseInt(p.estimatedResolutionTime, 10));
    expect(sum(mins)).toBe(95);
    expect(Math.min(...mins)).toBe(8);
    expect(Math.max(...mins)).toBe(30);
    expect(say(opFlows, 'att_op_sla_remaining')).toContain('between 8 and 30 minutes');
    expect(say(opFlows, 'att_op_sla_remaining')).toContain('about 95 minutes');
    // "Estimated resolution time is 10 minutes — the fastest bulk fix of the six."
    const duplicates = patterns.find((p) => p.id === 'PATTERN-002')!;
    expect(duplicates.estimatedResolutionTime).toBe('10 minutes');
  });

  it('labels each bulk pattern’s confidence tier by the admin thresholds', () => {
    for (const p of patterns.filter((x) => !x.edgeCase)) {
      const tier = p.averageConfidence >= THRESHOLD_DEFAULTS.high ? 'High' : p.averageConfidence >= THRESHOLD_DEFAULTS.medium ? 'Medium' : 'Low';
      expect(p.confidenceLevel, p.id).toBe(tier);
    }
  });

  it('tiers the edge cases by the same thresholds, and says they sit below the 90% line', () => {
    const edge = patterns.find((p) => p.edgeCase)!;
    const tier = edge.averageConfidence >= THRESHOLD_DEFAULTS.high ? 'High' : edge.averageConfidence >= THRESHOLD_DEFAULTS.medium ? 'Medium' : 'Low';
    expect(edge.confidenceLevel).toBe(tier);
    expect(Math.round(mean(accounts[edge.id].map((r) => r.confidence)))).toBe(edge.averageConfidence);
    const msg = say(opFlows, 'att_op_highest_confidence');
    expect(msg).toContain(`the edge cases at ${edge.averageConfidence}%`);
    expect(edge.averageConfidence).toBeLessThan(THRESHOLD_DEFAULTS.high);
    expect(msg).toContain(`below ${THRESHOLD_DEFAULTS.high}% by design`);
    expect(msg).not.toContain(`below ${THRESHOLD_DEFAULTS.medium}%`);
  });

  it('makes the hero’s and the edge cases’ dollars equal the sum of their rows', () => {
    for (const p of patterns.filter((x) => x.hero || x.edgeCase)) {
      expect(p.totalFinancialDelta, p.id).toBe(cents(sum(accounts[p.id].map(delta))));
    }
  });

  it.todo(
    'pattern dollars vs rows, PATTERN-002 to 005: patterns.json ($1,020 / $76.80 / $615 / $1,200) vs the sum of current − corrected in impactedAccounts.json ($1,046.75 / $77.83 / $604.03 / $1,220.50); PATTERN-002’s rows also average 89.8% against its 92%. Kept the spec summaries: every turn, signal, card and the cycle total quote them and only the drill-in table’s computed total shows the row sums, so reconciling them rewrites the golden path — a product call',
  );
});

describe('AT&T billing — the hero pattern (Missing AutoPay Discount)', () => {
  it('sums the 87 ported rows to the $850.14 the apply turn and journey quote', () => {
    expect(heroRows).toHaveLength(87);
    expect(cents(sum(heroRows.map(delta)))).toBe(850.14);
    expect(say(opFlows, 'att_op_apply_fix')).toContain('$850.14');
    expect(say(opFlows, 'att_op_journey')).toContain('$850.14');
    expect(opJourney.phases.find((p) => p.flowKey === 'att_op_apply_fix')).toBeDefined();
  });

  it('counts 17 rows below 90% and 70 at or above, as the trust turns say', () => {
    const below = heroRows.filter((r) => r.confidence < 90);
    expect(below).toHaveLength(17);
    expect(heroRows.length - below.length).toBe(70);
    expect(say(opFlows, 'att_op_trust')).toContain('Seventeen accounts sit below 90%');
    expect(say(opFlows, 'att_op_low_confidence_rows')).toContain('apply to the 70 above 90%');
    expect(say(opFlows, 'att_op_escalate_low')).toContain('17 sub-90%');
    expect(opJourney.phases.find((p) => p.flowKey === 'att_op_hero_pattern')!.opportunity).toContain('17 weakest');
  });

  it('averages the 87 rows to the 93% the trust and apply turns quote', () => {
    const mean = sum(heroRows.map((r) => r.confidence)) / heroRows.length;
    expect(Math.round(mean)).toBe(93);
    expect(say(opFlows, 'att_op_trust')).toContain('93%');
    expect(say(opFlows, 'att_op_apply_fix')).toContain('93% average');
  });

  it('projects 63 calls and 19 hours from the pattern record', () => {
    expect(hero.projectedCallsPrevented).toBe(63);
    expect(hero.projectedHoldHours).toBe(19);
    expect(say(opFlows, 'att_op_hero_pattern')).toContain('63 support calls');
    expect(say(opFlows, 'att_op_look_ahead')).toContain('63 additional support calls');
    expect(say(opFlows, 'att_op_look_ahead')).toContain('19 hours');
    expect(opSignals[0].metrics.callsPrevented).toBe(63);
  });

  it('quotes the hero’s row total, $850.14, wherever the hero’s dollars appear', () => {
    const rowsTotal = cents(sum(heroRows.map(delta)));
    expect(hero.totalFinancialDelta).toBe(rowsTotal);
    expect(hero.action).toContain(`returns ${usd(rowsTotal)} to customers`);
    expect(opSignals[0].action).toContain(`returns ${usd(rowsTotal)} to customers`);
    expect(say(opFlows, 'att_op_patterns')).toContain(`87 accounts, ${hero.averageConfidence}% confidence, ${usd(rowsTotal)}`);
    expect(say(opFlows, 'att_op_hero_pattern')).toContain(`return ${usd(rowsTotal)} to customers`);
    expect(say(opFlows, 'att_op_look_ahead')).toContain(`plus ${usd(rowsTotal)} in credits`);
    expect(say(opFlows, 'att_op_sort_by_impact')).toContain(`Missing AutoPay Discount ${usd(rowsTotal)} (87 accounts)`);
    expect(src('src/data/att/billing-operator/capabilityCallouts.json')).toContain(`${usd(rowsTotal)} issued later as credits`);
    for (const [key, f] of Object.entries(opFlows)) expect(f.ai_message, key).not.toContain('$870');
  });

  it('quotes the hero’s row-average confidence, 93%, on the pattern as well as the trust turns', () => {
    const heroConf = Math.round(mean(heroRows.map((r) => r.confidence)));
    expect(hero.averageConfidence).toBe(heroConf);
    expect(say(opFlows, 'att_op_highest_confidence')).toContain(`Missing AutoPay Discount at ${heroConf}%`);
    expect(say(opFlows, 'att_op_journey')).toContain(`named root cause, ${heroConf}% confidence`);
    expect(opJourney.phases.find((p) => p.flowKey === 'att_op_hero_pattern')!.opportunity).toContain(`${heroConf}% confidence`);
  });

  it('averages the 17 sub-90 rows to the 89% the low-confidence turn quotes', () => {
    const below = heroRows.filter((r) => r.confidence < THRESHOLD_DEFAULTS.high);
    // The table under this turn rounds its average to a whole percent.
    expect(say(opFlows, 'att_op_low_confidence_rows')).toContain(`averaging ${Math.round(mean(below.map((r) => r.confidence)))}%`);
  });

  it('sums the 70 rows at or above 90% to the $687.96 the apply-above-90 turn and card report', () => {
    const above = heroRows.filter((r) => r.confidence >= THRESHOLD_DEFAULTS.high);
    expect(above).toHaveLength(70);
    const dollars = usd(cents(sum(above.map(delta))));
    expect(dollars).toBe('$687.96');
    expect(say(opFlows, 'att_op_apply_above_90')).toContain(`for ${dollars} through the rebilling API`);
    expect(src('src/markets/telecom/clients/att/personas/billing-operator/manifest.tsx')).toContain(
      `{ value: '${dollars}', label: 'returned to customers' }`,
    );
  });
});

describe('AT&T billing — resolution history and explorer', () => {
  it('derives the summary tiles from the five records', () => {
    const recs = history.records;
    const executed = recs.filter((r) => r.action === 'Approved & Executed').length;
    expect(history.summary.totalResolutions).toBe(recs.length);
    expect(history.summary.executed).toBe(executed);
    expect(history.summary.escalations).toBe(recs.filter((r) => r.status === 'Escalated').length);
    expect(history.summary.falsePositives).toBe(recs.filter((r) => r.action === 'Marked False Positive').length);
    expect(history.summary.successRate).toBe(Math.round((executed / recs.length) * 100));
    expect(say(opFlows, 'att_op_close_and_prove')).toContain(`${history.summary.successRate}%`);
    expect(say(opFlows, 'att_op_return_overview')).toContain(`${history.summary.successRate}%`);
    expect(say(opFlows, 'att_op_export_audit')).toContain('five resolutions, three executed');
  });

  it('gives a rebill ID to exactly the executed records, and counts them on the Data Sources page', () => {
    for (const r of history.records) {
      expect(r.rebillId.startsWith('RB-'), r.id).toBe(r.action === 'Approved & Executed');
    }
    expect(dataSources.find((d) => d.name === 'Rebilling API')!.recordCount).toBe(history.summary.executed);
    expect(dataSources.find((d) => d.name === 'Resolution History and Governance Log')!.recordCount).toBe(
      history.summary.totalResolutions,
    );
  });

  it('names the one escalation the escalated-items turn describes', () => {
    const esc = history.records.filter((r) => r.status === 'Escalated');
    expect(esc).toHaveLength(1);
    expect(say(opFlows, 'att_op_escalated_items')).toContain(esc[0].accountId);
    expect(esc[0].rebillId).toBe('N/A');
  });

  it('stamps every resolution on the demo day, before the latest sync', () => {
    for (const r of history.records) {
      const [date, time, ampm] = r.timestamp.split(' ');
      const [h, m] = time.split(':').map(Number);
      const iso = `${date}T${String((h % 12) + (ampm === 'PM' ? 12 : 0)).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
      expect(iso <= DEMO_NOW, r.id).toBe(true);
    }
  });

  it('makes each explorer row’s delta equal current minus previous', () => {
    const money = (s: string) => Number(s.replace(/[$,+]/g, ''));
    for (const e of explorer) {
      expect(cents(money(e.currAmt) - money(e.prevAmt)), e.accountId).toBe(money(e.delta));
    }
  });

  it('gives each explorer and history account its row’s confidence, tier and bill amounts', () => {
    const rowOf = new Map(Object.entries(accounts).flatMap(([pid, rs]) => rs.map((r) => [r.id, { ...r, pid }] as const)));
    const bill = (n: number) => `$${n.toFixed(2)}`;
    const explorerHits = explorer.filter((e) => rowOf.has(e.accountId));
    expect(explorerHits).toHaveLength(4);
    for (const e of explorerHits) expect(e.confidence, e.accountId).toBe(`${rowOf.get(e.accountId)!.confidence}%`);
    const historyHits = history.records.filter((h) => rowOf.has(h.accountId));
    expect(historyHits).toHaveLength(3);
    for (const h of historyHits) {
      const r = rowOf.get(h.accountId)!;
      expect(h.pattern, h.id).toBe(r.pid);
      expect(h.beforeAmount, h.id).toBe(bill(r.currentAmount));
      if (h.afterAmount !== 'Pending') expect(h.afterAmount, h.id).toBe(bill(r.correctedAmount));
      const tier = r.confidence >= THRESHOLD_DEFAULTS.high ? 'High' : r.confidence >= THRESHOLD_DEFAULTS.medium ? 'Medium' : 'Low';
      expect(h.confidenceTier, h.id).toBe(tier);
    }
  });

  it.todo(
    'explorer vs rows, names and line amounts: anomalyExplorer.json names ACC-776512 Michael Chen, ACC-239881 Emily Davis and ACC-554321 Lisa Anderson where impactedAccounts.json has John Peterson (names are not figures, and copying the generator’s name would put John Peterson on four of eight explorer rows); its charge-line deltas (+$30 / +$15 / +$3.20) differ from those rows’ current − corrected ($36.11 / $10.70 / $3.75), and new line amounts cannot be derived without inventing them',
  );
});

describe('AT&T billing — the cycle dashboard', () => {
  it('ends the anomaly trend on the tiles’ Feb figures', () => {
    const feb = dashboard.anomalyTrend.at(-1)!;
    const jan = dashboard.anomalyTrend.at(-2)!;
    expect(dashboard.kpis.find((k) => k.id === 'anomalies_detected')!.value).toBe(feb.detected.toLocaleString('en-US'));
    expect(dashboard.kpis.find((k) => k.id === 'auto_corrected')!.value).toBe(feb.autoFixed.toLocaleString('en-US'));
    expect(kpi(opKpis, 'auto_corrected')).toBe(feb.autoFixed.toLocaleString('en-US'));
    const detectedDelta = Math.round(((feb.detected - jan.detected) / jan.detected) * 1000) / 10;
    expect(dashboard.kpis.find((k) => k.id === 'anomalies_detected')!.delta).toBe(`+${detectedDelta}% vs Jan`);
  });

  it('derives the Auto-Corrected delta from the anomaly trend (11,102 → 11,396, +2.6%)', () => {
    const feb = dashboard.anomalyTrend.at(-1)!;
    const jan = dashboard.anomalyTrend.at(-2)!;
    const pct = Math.round(((feb.autoFixed - jan.autoFixed) / jan.autoFixed) * 1000) / 10;
    expect(pct).toBe(2.6);
    expect(dashboard.kpis.find((k) => k.id === 'auto_corrected')!.delta).toBe(`+${pct}% vs Jan`);
    expect(opKpis.find((k) => k.id === 'auto_corrected')!.trend).toBe(`+${pct}% vs previous cycle`);
  });

  it('makes each charge type’s risk tiers add up to its charge-type total', () => {
    for (const row of dashboard.riskHeatmap) {
      const bar = dashboard.byChargeType.find((c) => c.name === row.chargeType)!;
      expect(row.low + row.medium + row.high, row.chargeType).toBe(bar.value);
    }
  });

  it('names the lowest-confidence micro-agent as the admin turn does (Tax, 79%)', () => {
    const lowest = [...dashboard.microAgents].sort((a, b) => parseFloat(a.avgConfidence) - parseFloat(b.avgConfidence))[0];
    expect(lowest.agent).toBe('Tax Agent');
    expect(say(admFlows, 'att_adm_agents_by_cause')).toContain(`Tax runs the lowest confidence of the five at ${lowest.avgConfidence}`);
  });

  it('buckets the 207 rows into the dashboard’s confidence distribution, and captions it from the same counts', () => {
    const inRange: Record<string, (c: number) => boolean> = {
      '>95%': (c) => c > 95,
      '90-95%': (c) => c >= 90 && c <= 95,
      '85-90%': (c) => c >= 85 && c < 90,
      '80-85%': (c) => c >= 80 && c < 85,
      '70-80%': (c) => c >= 70 && c < 80,
      '<70%': (c) => c < 70,
    };
    for (const b of dashboard.confidenceDistribution) {
      expect(b.count, b.range).toBe(allRows.filter((r) => inRange[b.range](r.confidence)).length);
    }
    const total = sum(dashboard.confidenceDistribution.map((b) => b.count));
    expect(total).toBe(CYCLE_OVERVIEW.totalAnomalies);
    const clear = allRows.filter((r) => r.confidence >= THRESHOLD_DEFAULTS.high).length;
    const under80 = allRows.filter((r) => r.confidence < 80).length;
    expect(src('src/components/billing-operations/DashboardCharts.tsx')).toContain(
      `${clear} of the ${total} scored anomalies clear ${THRESHOLD_DEFAULTS.high}% and auto-resolve. The ${under80} below 80%`,
    );
  });

  it.todo(
    "202 vs 207, root causes: observability.json's root-cause distribution (and att_adm_root_causes / att_adm_harden_sync, '91 of 202') counts 202 anomalies in five categories that are not the operator's pattern tags, while the cycle holds 207; att_adm_keep_schedule calls Tax Rule Change 28.2% of 'this cycle's' root causes against the operator's 24 of 207. A different population per persona — a story decision, not a figure fix",
  );
});

describe('AT&T platform admin — the agent fleet', () => {
  it('derives fleet accuracy and latency from the four agents', () => {
    const acc = sum(fleet.map((a) => a.accuracy)) / fleet.length;
    const lat = sum(fleet.map((a) => a.latencyMs)) / fleet.length;
    expect(Math.round(acc * 10) / 10).toBe(obs.systemMetrics.avgAccuracy);
    expect(lat).toBe(obs.systemMetrics.avgLatency);
    expect(kpi(admKpis, 'fleet_accuracy')).toBe(`${obs.systemMetrics.avgAccuracy}%`);
    expect(kpi(admKpis, 'fleet_latency')).toBe(`${lat}ms`);
  });

  it('counts three healthy agents and one in warning, as the greeting says', () => {
    expect(fleet.filter((a) => a.status === 'healthy')).toHaveLength(3);
    const warn = fleet.filter((a) => a.status === 'warning');
    expect(warn).toHaveLength(1);
    expect(warn[0].name).toBe('Root Cause Analysis Agent');
    expect(say(admFlows, 'att_adm_greeting')).toContain('Three of four agents are healthy');
  });

  it('quotes each agent’s figures from the fleet record', () => {
    const msg = say(admFlows, 'att_adm_greeting');
    for (const a of fleet.filter((x) => x.status === 'healthy')) expect(msg, a.id).toContain(`${a.accuracy}%`);
    const rca = fleet.find((a) => a.id === 'root-cause-analysis')!;
    const s = admSignals[0];
    expect(s.metrics.latency).toBe(`${rca.latencyMs}ms`);
    expect(s.metrics.accuracy).toBe(`${rca.accuracy}%`);
    expect(s.metrics.errorRate).toBe(`${rca.errorRate.toFixed(2)}%`);
    expect(say(admFlows, 'att_adm_diagnose')).toContain(`${rca.latencyMs}ms`);
    expect(say(admFlows, 'att_adm_diagnose')).toContain(`${rca.errorRate.toFixed(2)}%`);
    const bulk = fleet.find((a) => a.id === 'bulk-resolution')!;
    expect(say(admFlows, 'att_adm_greeting')).toContain(`${bulk.errorRate.toFixed(2)}% error rate`);
  });

  it('counts the window’s 124,921 requests as its inferences in tile, prose and Data Sources, at 99.7% uptime', () => {
    const requests = sum(obs.failureMetrics.map((f) => f.total));
    expect(requests).toBe(124921);
    expect(obs.systemMetrics.totalInferences).toBe(requests);
    expect(kpi(admKpis, 'total_inferences')).toBe(requests.toLocaleString('en-US'));
    expect(admKpis.find((k) => k.id === 'failure_rate')!.trend).toContain(`of ${requests.toLocaleString('en-US')}`);
    for (const key of ['att_adm_greeting', 'att_adm_return_health']) {
      expect(say(admFlows, key), key).toContain(`${requests.toLocaleString('en-US')} inferences`);
    }
    expect(dataSources.find((d) => d.name === 'Agent Observability Runtime')!.recordCount).toBe(requests);
    expect(kpi(admKpis, 'uptime')).toBe(`${obs.systemMetrics.uptime}%`);
  });
});

describe('AT&T platform admin — failures, latency and root causes', () => {
  it('sums the failure series to the 766 failures in the window', () => {
    expect(sum(obs.failureMetrics.map((f) => f.failures))).toBe(obs.failureSummary.failures);
    expect(sum(obs.failureMetrics.map((f) => f.total))).toBe(obs.failureSummary.total);
    for (const f of obs.failureMetrics) {
      expect(Math.round((f.failures / f.total) * 10000) / 100, f.date).toBe(f.rate);
    }
    expect(Math.round((obs.failureSummary.failures / obs.failureSummary.total) * 10000) / 100).toBe(obs.failureSummary.windowRate);
    expect(say(admFlows, 'att_adm_error_history')).toContain('766 failures across 124,921 requests');
  });

  it('quotes the one fleet failure rate, 766 / 124,921 = 0.61%, on the tile, signal and every turn', () => {
    const rate = Math.round((obs.failureSummary.failures / obs.failureSummary.total) * 10000) / 100;
    expect(rate).toBe(0.61);
    expect(obs.systemMetrics.avgFailureRate).toBe(rate);
    expect(kpi(admKpis, 'failure_rate')).toBe(`${rate}%`);
    const sig = admSignals[0] as unknown as { description: string };
    expect(sig.description).toContain(`versus ${rate}% fleet-wide`);
    expect(say(admFlows, 'att_adm_diagnose')).toContain(`versus ${rate}% fleet-wide`);
    expect(say(admFlows, 'att_adm_error_history')).toContain(`— ${rate}%`);
  });

  it('quotes the latency series endpoints the latency turn names', () => {
    const first = obs.latencyMetrics[0];
    const last = obs.latencyMetrics.at(-1)!;
    const msg = say(admFlows, 'att_adm_latency_trends');
    expect(msg).toContain(`${first.latency}ms on ${first.date} to ${last.latency}ms on ${last.date}`);
    expect(msg).toContain(`from ${first.p95}ms to ${last.p95}ms`);
    expect(msg).toContain(`from ${first.p99}ms to ${last.p99}ms`);
  });

  it('does the latency turn’s arithmetic from the series: down 29.8%, 420ms over the P99 now against 50ms at the start', () => {
    const first = obs.latencyMetrics[0];
    const last = obs.latencyMetrics.at(-1)!;
    const rca = fleet.find((a) => a.id === 'root-cause-analysis')!;
    const down = Math.round(((first.latency - last.latency) / first.latency) * 1000) / 10;
    expect(down).toBe(29.8);
    const msg = say(admFlows, 'att_adm_latency_trends');
    expect(msg).toContain(`down ${down}%`);
    expect(rca.latencyMs).toBeGreaterThan(first.p99);
    expect(msg).toContain(
      `it now sits ${rca.latencyMs - last.p99}ms above the fleet P99, against ${rca.latencyMs - first.p99}ms above it at the start of the month`,
    );
  });

  it.todo(
    'dates after demo-today: observability.json accuracy, latency and failure series run to Feb 17 and Feb 19 (quoted in att_adm_latency_trends and att_adm_error_history), while the cycle’s latest sync is 2026-02-16 10:34; re-dating the series needs a cadence and start the fixture does not give',
  );

  it('derives every root-cause share from its count over 202', () => {
    const total = sum(obs.rootCauseDistribution.map((r) => r.count));
    expect(total).toBe(202);
    for (const r of obs.rootCauseDistribution) {
      expect(Math.round((r.count / total) * 1000) / 10, r.category).toBe(r.percentage);
    }
    expect(admSignals[1].metrics.count).toBe(obs.rootCauseDistribution[0].count);
    expect(admSignals[1].metrics.total).toBe(total);
    const msg = say(admFlows, 'att_adm_root_causes');
    for (const r of obs.rootCauseDistribution) expect(msg, r.category).toContain(`${r.percentage.toFixed(1)}%`);
    expect(msg).toContain('91 of 202');
  });
});

describe('AT&T platform admin — retraining and configuration', () => {
  it('derives the +4.9% average from the last four retrainings', () => {
    const avg = sum(obs.retrainingHistory.map((r) => r.improvement)) / obs.retrainingHistory.length;
    expect(Math.round(avg * 10) / 10).toBe(adminConsole.retraining.lastFourAverage);
    expect(admSignals[2].metrics.lastFourAvg).toBe(`+${adminConsole.retraining.lastFourAverage}%`);
    expect(say(admFlows, 'att_adm_forecast')).toContain(`averaged plus ${adminConsole.retraining.lastFourAverage}%`);
  });

  it('counts the same 1,847 corrections everywhere', () => {
    expect(obs.retrainingHistory[0].dataPoints).toBe(1847);
    expect(adminConsole.retraining.correctionsCaptured).toBe(1847);
    expect(admSignals[2].metrics.corrections).toBe(1847);
    expect(dataSources.find((d) => d.id === 'ds-att-09')!.recordCount).toBe(1847);
    for (const key of ['att_adm_forecast', 'att_adm_retrain', 'att_adm_should_retrain', 'att_adm_journey']) {
      expect(say(admFlows, key), key).toContain('1,847');
    }
  });

  it('quotes the three improvement areas’ lifts as configured', () => {
    const msg = say(admFlows, 'att_adm_forecast');
    for (const a of adminConsole.retraining.improvementAreas) expect(msg, a.area).toContain(`plus ${a.lift}%`);
  });

  it('keeps the thresholds, SLA and instances on the console equal to the shared constants', () => {
    expect(adminConsole.thresholds.high).toBe(THRESHOLD_DEFAULTS.high);
    expect(adminConsole.thresholds.medium).toBe(THRESHOLD_DEFAULTS.medium);
    expect(adminConsole.cycleConfig.slaHours).toBe(SLA.windowHours);
    expect(adminConsole.cycleConfig.cycle).toBe(CYCLE.id);
    expect(adminConsole.cycleConfig.instances).toEqual(CYCLE.instances);
    expect(admSignals[4].metrics.slaHours).toBe(SLA.windowHours);
    expect(admSignals[4].metrics.instances).toBe(CYCLE.instances.length);
  });

  it('counts nine advanced settings, as the save-all turn says', () => {
    expect(sum(adminConsole.advancedSettings.map((g) => g.settings.length))).toBe(9);
    expect(say(admFlows, 'att_adm_save_all')).toContain('nine advanced settings');
  });

  it('says four of six patterns clear 90%, and 3,221 are pending review', () => {
    expect(patterns.filter((p) => p.averageConfidence >= 90)).toHaveLength(4);
    expect(say(admFlows, 'att_adm_keep_90')).toContain('four of the six patterns');
    expect(say(admFlows, 'att_adm_keep_90')).toContain(kpi(opKpis, 'pending_review'));
  });
});

describe('AT&T — counts, routes, sources and dates', () => {
  it('routes every chip and journey phase to a turn that exists', () => {
    for (const [config, flows] of [
      [opConfig, opFlows],
      [admConfig, admFlows],
    ] as const) {
      for (const [chip, key] of Object.entries(config.chipToFlowKey as Record<string, string>)) {
        if (key.startsWith('__')) continue;
        expect(flows[key], chip).toBeDefined();
      }
    }
    for (const p of opJourney.phases) expect(opFlows[p.flowKey], p.id).toBeDefined();
    for (const p of admJourney.phases) expect(admFlows[p.flowKey], p.id).toBeDefined();
  });

  it('stamps every sync and signal on or before the demo’s frozen now', () => {
    for (const d of dataSources) expect(d.lastSync <= DEMO_NOW, d.name).toBe(true);
    for (const s of [...(opSignals as Sig[]), ...admSignals]) expect(s.timestamp.slice(0, 19) <= DEMO_NOW, s.id).toBe(true);
  });

  /**
   * A cited name resolves when a Data Sources entry starts with it, ignoring
   * case and any parenthetical qualifier. The core systems resolve; the names
   * below are the agents, logs, tables and baselines prose and signals cite
   * that are not on the Data Sources page. Pinned so the list cannot grow
   * unnoticed.
   */
  const KNOWN_UNLISTED = [
    'account payment-method history',
    'agent observability error trends',
    'agent observability latency and error trends',
    'agent observability latency trends',
    'agent observability runtime metrics',
    'agent runtime latency histogram',
    'billing-cycle configuration',
    'bulk-resolution agent',
    'cgcm sync log',
    'correction volume and quality score',
    'cross-source reconciliation',
    'cross-source; no single pattern match',
    'current pattern confidences',
    'device-loan / installment ledger',
    'discount-eligibility rules',
    'error counters',
    'governance export',
    'governance log',
    'historical call-driver data',
    'imei records',
    'journey baseline',
    'jurisdiction rate tables',
    'migration records',
    'ml model registry',
    'model-retraining feedback loop',
    'operator correction labels',
    'operator resolutions',
    'pattern-detection agent',
    'plan catalog',
    'plan-feature entitlements',
    'platform configuration',
    'predictive impact model',
    'process baseline',
    'rate-card and tax tables',
    'rate-card table',
    'rca agent output',
    'resolution history log',
    'retraining feedback loop',
    'retraining history',
    'roaming / usage-rating engine',
    'root-cause distribution analytics',
    'sla clock',
    'usage-rating engine',
    'workbench sessions',
  ];

  it('cites the Data Sources systems, apart from the pinned unlisted names', () => {
    const names = dataSources.map((d) => d.name.toLowerCase());
    const base = (s: string) => s.replace(/\s*\(.*\)\s*$/, '').trim().toLowerCase();
    const cited = new Set<string>();
    for (const f of [...Object.values(opFlows), ...Object.values(admFlows)]) {
      for (const s of f.data_sources_used ?? []) cited.add(base(s));
    }
    for (const s of [...(opSignals as Sig[]), ...admSignals]) {
      for (const x of [...s.sources, ...(s.confidence.signals_used ?? [])]) cited.add(base(x));
    }
    const unlisted = [...cited].filter((c) => !names.some((n) => n.startsWith(c))).sort();
    expect(unlisted).toEqual(KNOWN_UNLISTED);
    for (const core of ['billing system', 'anomaly-detection engine', 'confidence-scoring agent', 'rebilling api']) {
      expect(cited.has(core), core).toBe(true);
    }
  });

  it.todo(
    'data-source coverage: 44 names cited by AT&T prose and signals (CGCM sync log, Discount-eligibility rules, Pattern-detection agent, Resolution History log, Platform configuration, …) do not match any of the ten systems in _shared/dataSources.json — adding them changes the Data Sources page, a product decision',
  );
});

describe('assets', () => {
  it('points the client’s logo and favicon at files that exist under public/', () => {
    const manifest = readFileSync(join(process.cwd(), 'src/markets/telecom/clients/att/client.manifest.ts'), 'utf8');
    const paths = manifest.match(/'\/[\w./-]+\.(?:svg|png|webp|jpe?g|ico)'/g) ?? [];
    expect(paths.length).toBeGreaterThan(0);
    for (const p of paths) expect(existsSync(join(process.cwd(), 'public', p.slice(1, -1))), p).toBe(true);
  });
});
