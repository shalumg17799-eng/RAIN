/**
 * The SCLAC CX build's conversation contract (Mina). Jeff and Nancy are now
 * the Ask AI dashboard, tested in sclac.kpi.test.ts. Build spec criteria
 * 3, 4, 6, 7, 8 and 10, plus the persona specs' scripted figures:
 *
 *  - every chip offered anywhere resolves to a real flow (no dead chips);
 *  - each persona's golden path walks its spec turns in order;
 *  - scripted questions resolve three times in a row to the same answer;
 *  - every answer names a source and carries one of the six capability tags;
 *  - free text reaches the scripted turn or a seed-generated answer;
 *  - the figures Jeff and Nancy quote hold against the seed;
 *  - an action writes the audit trail only when approved;
 *  - no Verizon, Jira, TheyDo, ICX or internal names anywhere in the tenant,
 *    and no "synthetic" labels: the notice is the platform's prototype footer
 *    line and the Data posture panel, as for the other SLED tenants.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { resolveFlowKey } from '@core/engine/chatFlowEngine';
import { CAPABILITIES } from '@core/types/capability';
import type { PersonaManifest } from '@core/types';
import mina from '@/markets/sled/clients/sclac/personas/mina/manifest';
import { ACTION_CHIPS, SCENES } from './mina/chips';
import { queryFlowKey } from './_shared/queryFlows';
import { COURTHOUSES } from './_shared/constants';
import { FEEDBACK, kpi } from './_shared/selectors';
import { approveAction, dismissAction, draftAction, getSclacState, resetSclacState } from '@/components/court-performance/shared/store';
import { countValues } from '@/markets/sled/clients/sclac/personas/shared';

type StoreView = {
  actions: Record<string, string>;
  audit: Array<{ actionId: string; who: string; evidence: { kpiIds: string[]; signalIds: number[] } }>;
};
const store = () => getSclacState() as unknown as StoreView;
const PERSONAS: Array<[string, PersonaManifest]> = [['mina', mina]];
const resolver = (m: PersonaManifest) => (text: string) => resolveFlowKey(m.flows, text).flowKey;

const walk = (m: PersonaManifest, steps = 20) => {
  const resolve = resolver(m);
  const path: string[] = [];
  let key = m.ui.greetingFlowKey;
  for (let i = 0; i < steps; i += 1) {
    const next = resolve(m.ui.goldenPathChip[key]);
    if (!next || path.includes(next)) break;
    path.push(next);
    key = next;
  }
  return path;
};

describe.each(PERSONAS)('%s: no dead chips', (_name, m) => {
  const offered = new Set<string>([...m.ui.initialChips, ...Object.values(m.ui.signalToChip), ...m.ui.stats.map((s) => s.chipText).filter(Boolean) as string[]]);
  for (const f of Object.values(m.flows.chatFlows)) for (const c of f.suggested_chips ?? []) offered.add(c);
  it.each([...offered].map((c) => [c]))('"%s" resolves to a real flow', (chip) => {
    const key = resolver(m)(chip);
    expect(key).toBeTruthy();
    expect(key).not.toBe('__default__');
    expect(m.flows.chatFlows[key as string]).toBeDefined();
  });
});

describe.each(PERSONAS)('%s: every answer cites a source and a capability (criterion 4)', (_name, m) => {
  const keys = Object.keys(m.flows.chatFlows).filter((k) => k !== '__default__');
  it.each(keys.map((k) => [k]))('%s', (key) => {
    const f = m.flows.chatFlows[key];
    expect((f.data_sources_used ?? []).length).toBeGreaterThan(0);
    expect(CAPABILITIES).toContain(f.capability);
    expect(m.ui.flowKeyToCapabilityTrigger[key]).toBeTruthy();
  });
});

describe('golden paths follow the spec turns', () => {
  it('Mina: scene → action → next scene, all eight', () => {
    expect(walk(mina).slice(0, 16)).toEqual([
      'scl_s1', 'scl_a1_slide', 'scl_s2', 'scl_a2_email', 'scl_s3', 'scl_a3_meeting', 'scl_s4', 'scl_a4_ticket',
      'scl_s5', 'scl_a5_audit', 'scl_s6', 'scl_a6_access', 'scl_s7', 'scl_a7_risk', 'scl_s8', 'scl_a8_roadmap',
    ]);
  });
  it('all six capabilities appear in each persona\'s spec turns', () => {
    const turns: Record<string, string[]> = {
      mina: ['scl_s1', 'scl_s2', 'scl_s3', 'scl_s4', 'scl_s5', 'scl_s6', 'scl_s7', 'scl_s8'],
    };
    for (const [name, m] of PERSONAS) {
      const used = new Set(turns[name].map((k) => m.flows.chatFlows[k].capability));
      expect([...used].sort()).toEqual([...CAPABILITIES].sort());
    }
  });
});

describe('criterion 3: scripted questions, three runs in a row', () => {
  const cases: Array<[PersonaManifest, string, string]> = [
    ...Object.entries({ s1: 'scl_s1', s2: 'scl_s2', s3: 'scl_s3', s4: 'scl_s4', s5: 'scl_s5', s6: 'scl_s6', s7: 'scl_s7', s8: 'scl_s8' }).map(
      ([s, key]) => [mina, SCENES[s as keyof typeof SCENES], key] as [PersonaManifest, string, string],
    ),
  ];
  it.each(cases.map(([m, q, k]) => [m.id, q, k, m] as const))('%s "%s" → %s', (_id, q, key, m) => {
    for (let i = 0; i < 3; i += 1) expect(resolver(m)(q)).toBe(key);
  });
});

describe('ask a question of your own', () => {
  it.each([
    [mina, "What's next-step clarity at Long Beach?", queryFlowKey('K05', 'value', 'Long Beach')],
    [mina, 'How has the feedback review rate trended?', queryFlowKey('K32', 'trend')],
    [mina, 'Where does the access index come from?', queryFlowKey('K03', 'source')],
    [mina, 'wait time at Van Nuys', queryFlowKey('K12', 'value', 'Van Nuys')],
    [mina, 'What is the repeat visit rate?', queryFlowKey('K10', 'value')],
    [mina, 'how are we doing on the strategic plan', 'scl_s1'],
    [mina, 'what data is missing', 'scl_s8'],
    [mina, 'which data is waiting on access', 'scl_s6'],
  ] as Array<[PersonaManifest, string, string]>)('%#: "%s"', (m, q, key) => {
    expect(resolver(m)(q)).toBe(key);
  });

  it.each(PERSONAS)('%s: nonsense says it cannot answer', (_n, m) => {
    expect(resolver(m)('asdfgh qwerty')).toBe('__default__');
    expect(resolver(m)('what is the weather')).toBe('__default__');
  });
});



describe('criteria 7 and 8: nothing runs until approved, and the trail carries the evidence', () => {
  beforeEach(() => resetSclacState('Mina (Enterprise Risk Management)'));
  it('a draft writes no audit entry; approval writes one; dismiss writes none', () => {
    draftAction('set_slide');
    draftAction('family_law_email');
    expect(store().audit).toHaveLength(0);
    dismissAction('family_law_email');
    expect(store().audit).toHaveLength(0);
    approveAction('set_slide');
    approveAction('set_slide');
    expect(store().audit).toHaveLength(1);
  });
  it('"Open the ServiceNow ticket" is Mina\'s approval: signals, K32 and Mina on the trail', () => {
    mina.flows.onFlowEnter?.(resolver(mina)(ACTION_CHIPS.ticket) as string);
    const e = store().audit[0];
    expect(e.actionId).toBe('wait_ticket');
    expect(e.evidence.kpiIds).toEqual(['K32']);
    expect(e.evidence.signalIds).toHaveLength(4);
    expect(e.who).toMatch(/^Mina/);
    expect(kpi('K32').name).toBe('Feedback review rate');
  });
  it('every other Mina action chip only drafts', () => {
    for (const chip of Object.values(ACTION_CHIPS).filter((c) => c !== ACTION_CHIPS.ticket)) {
      mina.flows.onFlowEnter?.(resolver(mina)(chip) as string);
    }
    expect(store().audit).toHaveLength(0);
  });
});

describe('criterion 10 and demo hygiene', () => {
  const files: string[] = [];
  const walkDir = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walkDir(p);
      else if (!p.endsWith('.test.ts')) files.push(p);
    }
  };
  // SCLAC's components: its court-performance folder and its KPI briefing deck.
  const SCLAC_COMPONENTS = ['src/components/court-performance', 'src/components/decks/court-kpi-deck'];
  const isSclacComponent = (f: string) => SCLAC_COMPONENTS.some((d) => f.includes(d.replace('src/', '')));
  ['src/data/sclac', ...SCLAC_COMPONENTS, 'src/markets/sled/clients/sclac'].forEach(walkDir);

  it.each(files.map((f) => [f]))('%s', (file) => {
    const text = readFileSync(file, 'utf8');
    expect(text).not.toMatch(/verizon|jira|theydo|\bICX\b|joanne|conversion rate|sales pipeline/i);
    expect(text).not.toMatch(/\b(Lam|Beth|Prafull|Srini|Shankar|Rama)\b/);
  });

  // The CX build's rules. Ask AI (/kpi/) and Jeff's Strategy and
  // Transformation tracker (/transformation/, which the Oct 21 spec requires to
  // say SYNTHETIC, Court-wide and Idea Box) carry their own tests.
  const notCx = (f: string) => f.includes('/kpi/') || f.includes('/transformation/') || f.includes('KpiPages');

  it('the data notice is said the platform way, not as "synthetic" labels', () => {
    const screenFiles = files.filter(
      (f) =>
        (isSclacComponent(f) && !notCx(f)) ||
        /chatFlows\.json$|signals\.json$|capabilityCallouts\.json$|actions\.ts$|process\.ts$|queryFlows\.ts$|dataSources\.json$/.test(f),
    );
    for (const f of screenFiles) {
      const strings = (readFileSync(f, 'utf8').match(/(['"`])(?:(?!\1).)*\1/g) ?? []).join(' ');
      expect(strings, f).not.toMatch(/synthetic/i);
    }
  });

  it('no "court-wide" for sample data, no "cabinet", no "stand-in", no "the AI found", no buyouts on screen', () => {
    const screenFiles = files.filter((f) => (isSclacComponent(f) && !notCx(f)) || /chatFlows\.json$|signals\.json$|capabilityCallouts\.json$|actions\.ts$|process\.ts$|queryFlows\.ts$/.test(f));
    for (const f of screenFiles) {
      const strings = (readFileSync(f, 'utf8').match(/(['"`])(?:(?!\1).)*\1/g) ?? []).join(' ');
      expect(strings, f).not.toMatch(/court-wide|cabinet|stand-in|the AI found|buyout|Idea Box/i);
    }
  });

  it('scripted answers claim no direction on illustrative values', () => {
    for (const [, m] of PERSONAS) {
      for (const [key, f] of Object.entries(m.flows.chatFlows)) {
        expect(f.ai_message, key).not.toMatch(/\b(improv(ed|ing)|declin(ed|ing)|falling|rising|nearly tripled|got (better|worse))\b/i);
      }
    }
  });

  it('every answer line counts measured values, not targets or benchmarks', () => {
    expect(countValues('The access index is 3.84 against a target of 4.1, and next-step clarity is 69.2% against a provisional 80%.')).toBe(2);
    expect(countValues('a 39-minute median self-help wait, 13.7% rejections')).toBe(2);
    expect(countValues('4 of 12 can be reported today')).toBe(0);
    expect(countValues('the 69.2% shown is a preview. The 80% target is provisional')).toBe(1);
  });

  it('the courthouses are the four in the seed', () => {
    expect([...new Set(FEEDBACK.map((s) => s.courthouse))].sort()).toEqual([...COURTHOUSES].sort());
  });
});
