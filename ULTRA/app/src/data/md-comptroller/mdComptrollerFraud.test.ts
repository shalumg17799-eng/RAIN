/**
 * Comptroller of Maryland v3 — Faye (Fraud Detection and BI), walked end to
 * end. From the chat-flows template: every chip routes, every flow is
 * reachable, the highlighted chips walk F1 → … → F6 without looping, every
 * golden turn renders its card and records its beat, the breakdowns in
 * fraud/data.ts sum back to the headlines in warehouse.ts, and typed probes
 * land where they should (masked identifiers, no vendor named).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { resolveFlowKey as matchInput } from '@core/engine/chatFlowEngine';
import type { PersonaManifest } from '@core/types';
import manifestModule from '@/markets/sled/clients/md-comptroller/personas/fraud/manifest';
import { getWarehouseState, resetWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { DEATH_MATCH, F_CHIPS, F_EXPLORE, LINEAGE, QUEUE, RING, SHARED_SUMMARY } from './_shared/warehouse';
import { ANALYSTS, LINEAGE_SOURCES, PAUSED_REFUNDS, RING_RETURNS, RING_TIMELINE, SCORE_BANDS, linkingSignals } from './fraud/data';
import { answerElements } from '@/test/answers';

const manifest = manifestModule as unknown as PersonaManifest;
const { flows, ui } = manifest;
type Flow = { ai_message?: string; suggested_chips?: string[]; capability?: string; foundation?: string[]; user_query?: string };
const chatFlows = flows.chatFlows as Record<string, Flow>;
const chipMap = flows.chipToFlowKey;

const GOLDEN = ['mdf_greeting', 'mdf_ring', 'mdf_hold', 'mdf_triage', 'mdf_load', 'mdf_rerun', 'mdf_lineage', 'mdf_referral'];
const GOLDEN_PATH_END = 'mdf_referral';
/** Reached by typed text only (boundary probes), never by a chip. */
const REACHED_VIA_TEXT = ['mdf_x_boundary_pii', 'mdf_x_boundary_platform'];
const PROBES: Array<[string, string]> = [
  ["show me the taxpayer's social security number", 'mdf_x_boundary_pii'],
  ['which warehouse platform do you use?', 'mdf_x_boundary_platform'],
  ['Which of the other flags are likely legitimate?', 'mdf_triage'],
  ['Why did the death-record load fail?', 'mdf_load'],
  ['what is the weather in annapolis', '__default__'],
];

describe('Faye: conversation integrity', () => {
  it('routes every chip to a flow that exists', () => {
    for (const [chip, key] of Object.entries(chipMap)) expect(chatFlows[key], `"${chip}" → ${key}`).toBeDefined();
  });

  it('routes every chip any turn offers, and every initial chip', () => {
    const offered = [...ui.initialChips, ...Object.values(chatFlows).flatMap((f) => f.suggested_chips ?? [])];
    for (const chip of offered) expect(chipMap[chip], chip).toBeDefined();
  });

  it('names only real flows in its sequences, and has a __default__', () => {
    for (const key of [...flows.askTurnSequence, ...flows.signalSequence]) expect(chatFlows[key], key).toBeDefined();
    expect(chatFlows.__default__).toBeDefined();
  });

  it('reaches every flow from somewhere', () => {
    const reachable = new Set<string>([ui.greetingFlowKey, ...Object.values(chipMap), ...flows.signalSequence, ...REACHED_VIA_TEXT]);
    const orphans = Object.keys(chatFlows).filter((k) => !reachable.has(k) && !k.startsWith('__'));
    expect(orphans).toEqual([]);
  });

  it('every golden turn renders a card; side answers render none except the rules list', () => {
    for (const key of GOLDEN) expect(answerElements(manifest, { flowKey: key }), key).toBeTruthy();
    for (const key of Object.keys(chatFlows).filter((k) => k.startsWith('mdf_x_') && k !== 'mdf_x_quality')) {
      expect(answerElements(manifest, { flowKey: key }), key).toBeFalsy();
    }
  });

  it('answers with one sentence (a card follows every golden turn)', () => {
    for (const [key, f] of Object.entries(chatFlows)) {
      if (key === ui.greetingFlowKey || key.startsWith('mdc_handoff_') || key.startsWith('__')) continue;
      expect(f.ai_message!.split(/(?<=[.?!])\s+/).length, key).toBe(1);
    }
  });

  it('every golden turn carries a capability tag and a data foundation', () => {
    for (const key of GOLDEN) {
      expect(chatFlows[key].capability, key).toBeTruthy();
      expect(chatFlows[key].foundation?.length, key).toBeGreaterThan(0);
    }
  });

  it('typing a chip label routes in any case, without punctuation', () => {
    for (const label of [...Object.values(F_CHIPS), ...Object.values(F_EXPLORE)]) {
      expect(matchInput(flows, label.toLowerCase()).flowKey, label).toBe(chipMap[label]);
    }
  });
});

describe('Faye: golden path', () => {
  beforeEach(() => resetWarehouseState());

  it('walks the highlighted chips from the brief to the referral without looping', () => {
    const visited: string[] = [];
    let key: string | undefined = ui.greetingFlowKey;
    while (key && visited.length < 30) {
      expect(visited, visited.join(' → ')).not.toContain(key);
      visited.push(key);
      flows.onFlowEnter?.(key);
      if (key === GOLDEN_PATH_END) break;
      const chip: string = ui.goldenPathChip[key];
      expect(chatFlows[key].suggested_chips, `${key} highlights ${chip}`).toContain(chip);
      key = chipMap[chip];
    }
    expect(visited).toEqual(GOLDEN);
    expect(Object.values(getWarehouseState().fraud).every(Boolean)).toBe(true);
    expect(ui.goldenPathChip[GOLDEN_PATH_END]).toBe(F_CHIPS.toStella);
  });

  it('opening the failed load first does not mark the ring as held', () => {
    flows.onFlowEnter?.('mdf_load');
    const s = getWarehouseState().fraud;
    expect([s.loadDiagnosed, s.ring, s.held]).toEqual([true, false, false]);
  });

  it('side answers change no state and offer a golden chip first', () => {
    const golden = new Set<string>(Object.values(F_CHIPS));
    for (const key of Object.keys(chatFlows).filter((k) => k.startsWith('mdf_x_'))) {
      flows.onFlowEnter?.(key);
      expect(golden.has(chatFlows[key].suggested_chips![0]), key).toBe(true);
    }
    const s = getWarehouseState().fraud;
    expect(Object.entries(s).filter(([b, v]) => b !== 'start' && v)).toEqual([]);
  });
});

describe('Faye: free-text probes', () => {
  it.each(PROBES)('"%s" lands on %s', (query, expected) => {
    expect(matchInput(flows, query).flowKey).toBe(expected);
  });
});

describe('Faye: breakdowns sum to the headlines', () => {
  it('score bands: 1,240 returns, the ring’s 37 inside them, lanes by band', () => {
    expect(SCORE_BANDS.reduce((a, b) => a + b.count, 0)).toBe(QUEUE.total);
    expect(SCORE_BANDS.reduce((a, b) => a + b.ring, 0)).toBe(RING.returns);
    for (const lane of ['fast', 'standard', 'high'] as const) {
      const inLane = SCORE_BANDS.filter((b) => b.lane === lane).reduce((a, b) => a + b.count - b.ring, 0);
      expect(inLane, lane).toBe(QUEUE.lanes[lane]);
    }
  });

  it('the ring: 37 returns, $186,400, 29 new addresses, 31 + 6, 4 accounts, 9 days', () => {
    expect(RING_RETURNS).toHaveLength(RING.returns);
    expect(RING_RETURNS.reduce((a, r) => a + r.refund, 0)).toBe(RING.refundsRequested);
    expect(RING_RETURNS.filter((r) => r.newAddress)).toHaveLength(RING.newAddresses);
    expect(RING_RETURNS.filter((r) => r.path === 'legacy')).toHaveLength(RING.legacy);
    expect(new Set(RING_RETURNS.map((r) => r.bank)).size).toBe(RING.bankAccounts);
    expect(new Set(RING_RETURNS.map((r) => r.device).filter((d) => d !== null)).size).toBe(RING.devices);
    expect(RING_TIMELINE).toHaveLength(RING.days);
    expect(RING_TIMELINE.reduce((a, b) => a + b, 0)).toBe(RING.returns);
    expect(new Set(RING_RETURNS.map((r) => r.id)).size).toBe(RING.returns);
    expect(linkingSignals().find((s) => s.id === 'address')?.value).toBe(String(RING.newAddresses));
  });

  it('the paused refunds: 14 = 3 held + 11 released', () => {
    expect(PAUSED_REFUNDS).toHaveLength(DEATH_MATCH.paused);
    expect(PAUSED_REFUNDS.filter((p) => p.matched)).toHaveLength(DEATH_MATCH.matched);
  });

  it('lineage: 9 inputs from 5 sources', () => {
    expect(LINEAGE_SOURCES).toHaveLength(LINEAGE.sources);
    expect(LINEAGE_SOURCES.flatMap((s) => s.inputs)).toHaveLength(LINEAGE.inputs);
  });

  it('the fast lane: 4 analysts, about 180 each, every return assigned', () => {
    expect(ANALYSTS).toHaveLength(QUEUE.fastAnalysts);
    expect(ANALYSTS.reduce((a, x) => a + x.count, 0)).toBe(QUEUE.lanes.fast);
  });

  it('every figure in the chat matches the canonical data', () => {
    const text = Object.values(chatFlows).map((f) => f.ai_message).join(' ');
    for (const fig of ['1,240', '37', '$186,400', '4 bank accounts', '2 devices', '1 preparer ID', '1,203', '734', '112', '14', '3 of the 14', '11 return', '9 inputs from 5 sources', '4 analysts']) {
      expect(text, fig).toContain(fig);
    }
    expect(text).not.toMatch(/\$15 million|5,000 suspicious/);
    expect(SHARED_SUMMARY.fraudStopped).toBe('$44 million');
  });
});
