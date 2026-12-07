/**
 * Comptroller of Maryland v3 — one warehouse, three decision-makers.
 *
 * Pins the registration (three personas, Rhea first), the figures that must
 * reconcile across Rhea's, Faye's and Stella's screens, the store's
 * any-beat-from-anywhere rule and its one reset, the hand-off chips, and the
 * guardrails: no real attendee or internal names, no meeting date, no
 * warehouse vendor, no audit findings and no figures that only the budget
 * analysis states.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { mdComptrollerClient } from '../../markets/sled/clients/md-comptroller/client.manifest';
import revops from '../../markets/sled/clients/md-comptroller/personas/revops/manifest';
import fraud from '../../markets/sled/clients/md-comptroller/personas/fraud/manifest';
import { resolveFlowKey } from '../../core/engine/chatFlowEngine';
import { interceptHandoff } from '../../markets/sled/clients/md-comptroller/flowKit';
import {
  DEATH_MATCH,
  FEEDS,
  FEEDS_TOTAL,
  FOUNDATION_IDS,
  F_CHIPS,
  HANDOFFS,
  QUEUE,
  QUEUE_REMAINING,
  REFUNDS,
  REFUND_ROWS,
  RING,
  R_CHIPS,
  S_EXPLORE,
  V3_PERSONAS,
  COLLECTIONS_BY_TYPE,
  fayeKpis,
  rheaKpis,
} from './_shared/warehouse';
import { BEATS, getWarehouseState, reach, resetWarehouseState, warehouseFacts } from '@/components/tax-agency/warehouse/warehouseState';
import { resetComptrollerDemo } from '@/components/tax-agency/warehouse/reset';
import { getDemoState, reach as reachV2 } from '@/components/tax-agency/shared/demoState';

type Flow = { ai_message: string; suggested_chips?: string[]; capability?: string };

describe('registration (v3)', () => {
  it('has Rhea, Faye and Stella, in run-of-show order, with Rhea as the default', () => {
    expect(mdComptrollerClient.personas.map((p) => p.id)).toEqual([V3_PERSONAS.revops, V3_PERSONAS.fraud, V3_PERSONAS.comms]);
    expect(mdComptrollerClient.defaultPersonaId).toBe(V3_PERSONAS.revops);
  });

  it('names the product line for all three personas, not v2 alone', () => {
    expect(mdComptrollerClient.branding.tagline).toBe('Trusted Revenue Data · Illustrative');
  });
});

describe('figures reconcile (spec §10, §12.4)', () => {
  it('refunds: legacy + Tax Connect − reissues = reconciled; COMStat is the partial load', () => {
    expect(REFUNDS.legacy + REFUNDS.taxConnect - REFUNDS.dedupedReissues).toBe(REFUNDS.reconciled);
    expect(REFUNDS.comstat).toBeLessThan(REFUNDS.reconciled);
    expect(REFUND_ROWS.map((r) => r.value)).toEqual([98_300, 116_900, 207_100, 214_600]);
  });

  it('queue: the ring plus the three lanes is the whole queue, and 734 is 59% of it', () => {
    expect(QUEUE.ring + QUEUE_REMAINING).toBe(QUEUE.total);
    expect(QUEUE.lanes.fast + QUEUE.lanes.standard + QUEUE.lanes.high).toBe(QUEUE_REMAINING);
    expect(Math.round((QUEUE.lanes.fast / QUEUE.total) * 100)).toBe(QUEUE.likelyLegitPct);
    expect(Math.abs(QUEUE.lanes.fast / QUEUE.fastAnalysts - QUEUE.perAnalyst)).toBeLessThan(5);
  });

  it('ring: Tax Connect plus legacy is every return in it', () => {
    expect(RING.taxConnect + RING.legacy).toBe(RING.returns);
    expect(RING.returns).toBe(QUEUE.ring);
    expect(RING.newAddresses).toBeLessThan(RING.returns);
  });

  it('death-record match: matched plus released is every paused refund', () => {
    expect(DEATH_MATCH.matched + DEATH_MATCH.released).toBe(DEATH_MATCH.paused);
  });

  it('23 feeds, one failing until the rerun', () => {
    expect(FEEDS_TOTAL).toBe(23);
    expect(FEEDS.filter((f) => f.failsUntilRerun)).toHaveLength(1);
    expect(new Set(FEEDS.map((f) => f.id)).size).toBe(FEEDS_TOTAL);
  });

  it('collections: each tax type’s percent matches its plan and actual', () => {
    for (const t of COLLECTIONS_BY_TYPE) {
      expect(Math.abs((t.actual / t.plan - 1) * 100 - t.planPct), t.id).toBeLessThan(0.15);
    }
  });

  it('the KPI strips move with the work: the rerun heals the feeds, publishing settles the refunds', () => {
    const before = rheaKpis();
    const after = rheaKpis({ loadRerun: true, published: true });
    expect(before.find((k) => k.id === 'feeds')?.value).toBe('22 of 23');
    expect(after.find((k) => k.id === 'feeds')?.value).toBe('23 of 23');
    expect(after.find((k) => k.id === 'refunds')?.good).toBe(true);
    expect(fayeKpis().find((k) => k.id === 'loads')?.value).toBe('5 of 6');
    expect(fayeKpis({ loadRerun: true }).find((k) => k.id === 'loads')?.value).toBe('6 of 6');
  });

  it('public KPIs cite the agency’s own release, and carry the May figures, not the spec’s', () => {
    const k = rheaKpis();
    expect(k.find((x) => x.id === 'fraud')).toMatchObject({ value: '$44M', source: 'processingRelease' });
    expect(k.find((x) => x.id === 'eReturns')).toMatchObject({ value: '90%', source: 'processingRelease' });
  });
});

describe('demo store: any beat from anywhere, one reset', () => {
  beforeEach(() => resetWarehouseState());

  it('reaching a beat completes its prerequisites only, for that persona only', () => {
    reach('fraud', 'loadRerun');
    let s = getWarehouseState();
    expect(s.fraud.loadDiagnosed).toBe(true);
    expect(s.fraud.ring).toBe(false);
    expect(s.fraud.held).toBe(false);
    expect(s.revops.collections).toBe(false);
    expect(warehouseFacts(s).loadRerun).toBe(true);
    reach('fraud', 'referred');
    s = getWarehouseState();
    expect([s.fraud.ring, s.fraud.held, s.fraud.referred]).toEqual([true, true, true]);
    reach('revops', 'published');
    expect(getWarehouseState().revops.reconciled).toBe(true);
    expect(Object.keys(BEATS)).toEqual(['revops', 'fraud', 'comms']);
  });

  it('one reset returns all three personas, both stores and every stashed thread', () => {
    reach('revops', 'published');
    reach('fraud', 'referred');
    reachV2('packaged');
    const cleared: string[] = [];
    resetComptrollerDemo({ clear: (k: string) => cleared.push(k) });
    expect(getWarehouseState().revops.published).toBe(false);
    expect(getWarehouseState().fraud.referred).toBe(false);
    expect((getDemoState() as Record<string, boolean>).packaged).toBe(false);
    for (const id of Object.values(V3_PERSONAS)) expect(cleared).toContain(id);
  });
});

describe('hand-offs', () => {
  it('each hand-off chip switches to the right persona and adds no turn', () => {
    expect(HANDOFFS[R_CHIPS.toFaye]).toBe(V3_PERSONAS.fraud);
    expect(HANDOFFS[F_CHIPS.toStella]).toBe(V3_PERSONAS.comms);
    expect(HANDOFFS[S_EXPLORE.toRhea]).toBe(V3_PERSONAS.revops);
    const seen: string[] = [];
    const listen = (e: Event) => seen.push((e as CustomEvent).detail.personaId);
    window.addEventListener('mdc:switch-persona', listen);
    for (const [m, label] of [[revops, R_CHIPS.toFaye], [fraud, F_CHIPS.toStella]] as const) {
      const { flowKey } = resolveFlowKey(m.flows, label);
      expect(m.flows.interceptFlow?.(String(flowKey), () => {})).toBe(true);
      // Typed, lower case, without the apostrophe.
      expect(resolveFlowKey(m.flows, label.toLowerCase().replace("'", '')).flowKey).toBe(flowKey);
    }
    window.removeEventListener('mdc:switch-persona', listen);
    expect(seen).toEqual([V3_PERSONAS.fraud, V3_PERSONAS.comms]);
    expect(interceptHandoff('mdr_greeting')).toBe(false);
  });
});

describe('greetings (house rule: two short sentences)', () => {
  for (const m of [revops, fraud]) {
    it(`${m.identity.name}: at most two sentences and 260 characters, with a capability tag`, () => {
      const g = (m.flows.chatFlows as Record<string, Flow>)[m.ui.greetingFlowKey];
      expect(g.ai_message.length).toBeLessThanOrEqual(260);
      expect(g.ai_message.split(/(?<=[.?!])\s+/).length).toBeLessThanOrEqual(2);
      expect(g.capability).toBe('Proactive Intelligence');
      expect((g as Flow & { foundation?: string[] }).foundation?.length).toBeGreaterThan(0);
    });
  }
});

describe('data foundation strip', () => {
  it('every warehouse turn lights only known sources and layers', () => {
    for (const m of [revops, fraud]) {
      for (const [key, f] of Object.entries(m.flows.chatFlows as Record<string, { foundation?: string[] }>)) {
        for (const id of f.foundation ?? []) expect(FOUNDATION_IDS, `${key}: ${id}`).toContain(id);
      }
    }
  });
});

// ─── Hygiene ────────────────────────────────────────────────────────────────

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return sourceFiles(p);
    return /\.(jsx?|tsx?|json)$/.test(f) && !f.includes('.test.') ? [p] : [];
  });
}

/** Everything this client ships: data, components, and its market folder. */
const TENANT = [
  ...sourceFiles(join(__dirname)),
  ...sourceFiles(join(__dirname, '../../components/tax-agency')),
  ...sourceFiles(join(__dirname, '../../markets/sled/clients/md-comptroller')),
];
const corpus = TENANT.map((f) => readFileSync(f, 'utf8')).join('\n');

/** The v3 files alone, for checks v2 copy may legitimately trip. */
const V3 = TENANT.filter((f) => /\/(revops|fraud|warehouse)\b|warehouse\.ts$|V3Page/.test(f));
const v3corpus = V3.map((f) => readFileSync(f, 'utf8')).join('\n');

describe('hygiene (spec §2, §15)', () => {
  it('covers the v3 files', () => {
    expect(V3.length).toBeGreaterThan(10);
  });

  it('never names the real attendees, the brief’s authors, or the officeholder', () => {
    expect(corpus).not.toMatch(/\b(Erica|Roach|Brandy|Richmond|Ashik|Pathan|Shubham|Renesha|Alphonso|Abadir|Lierman)\b/);
  });

  it('never names the internal team', () => {
    expect(corpus).not.toMatch(/\b(Lam|Shankar|Shobhit|Venkat|Srini|Beth|Christa|Huynh|Rama)\b/);
  });

  it('never states the meeting date', () => {
    expect(corpus).not.toMatch(/October\s+28|Oct\.?\s+28/i);
  });

  it('names no warehouse vendor or platform', () => {
    expect(corpus).not.toMatch(/\b(Snowflake|Databricks|Teradata|Redshift|BigQuery|Synapse|Oracle|Informatica|Fabric)\b/);
  });

  it('quotes no audit finding and no figure only the budget analysis states', () => {
    expect(v3corpus).not.toMatch(/\bOLA\b|78,000|6,499|\$13\.2M|3,025,508|583,850|\$395,000|FY ?2030|\b92%/);
  });
});
