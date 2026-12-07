/**
 * Comptroller of Maryland v2 — the demo's contract (spec §8, §9.6, §14).
 *
 * Pins the 11-chip golden path, the approval board's state sequence, the
 * figures that must reconcile, and the hygiene rules: no officeholder name,
 * no election date, no internal team names, and no card button that shares
 * a chip's label (fireChip clicks the first matching button).
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import chatFlows from './comms/chatFlows.json';
import signals from './comms/signals.json';
import manifest from '../../markets/sled/clients/md-comptroller/personas/comms/manifest';
import { resolveFlowKey } from '../../core/engine/chatFlowEngine';
import {
  CHIPS,
  EXPLORE,
  RESTART_CHIP,
  CHIP_SEQUENCE,
  PIECES,
  AUDIENCES,
  RESULTS,
  pipelineCards,
  PIPELINE_BASE,
  FIGURE,
  REVIEWERS,
  ROUTING,
  boardCounts,
  pieceStatus,
  socialReach,
  emailAndMailReach,
  RELEASES,
  releaseStatus,
  ONEPAGER_FLAG,
  AT_RISK,
  NUDGE,
} from './_shared/story';
import { getDemoState, resetDemoState, reach, BEATS, currentStage, boardMoment } from '@/components/tax-agency/shared/demoState';
import { answerElements } from '@/test/answers';

type Flow = { ai_message: string; suggested_chips?: string[]; capability?: string; user_query?: string };
const flows = chatFlows as Record<string, Flow>;
const cfg = manifest.flows;

describe('golden path (spec §8)', () => {
  it('has exactly 11 chips in order', () => {
    expect(CHIP_SEQUENCE).toHaveLength(11);
  });

  it('every chip routes to a flow, and each flow offers the next chip as its highlighted follow-up', () => {
    let key = manifest.ui.greetingFlowKey;
    for (const chip of CHIP_SEQUENCE) {
      expect(manifest.ui.goldenPathChip[key], `after ${key}`).toBe(chip);
      expect(flows[key].suggested_chips).toContain(chip);
      const next = cfg.chipToFlowKey[chip];
      expect(next, chip).toBeTruthy();
      expect(flows[next], next).toBeTruthy();
      key = next;
    }
    expect(key).toBe('mdc_results');
  });

  it('typing a chip label routes in any case, with or without punctuation (spec §14.2)', () => {
    expect(cfg.chipToFlowKey['approve my 7 pieces']).toBe('mdc_approve');
    expect(cfg.chipToFlowKey['who needs to hear about tax connect and where']).toBe('mdc_audiences');
    expect(cfg.chipToFlowKey['how did tax connect land?']).toBe('mdc_results');
  });

  it('every AI turn on the golden path carries a capability tag', () => {
    for (const chip of CHIP_SEQUENCE) {
      const f = flows[cfg.chipToFlowKey[chip]];
      expect(f.capability, chip).toBeTruthy();
      expect(manifest.ui.flowKeyToCapabilityTrigger[cfg.chipToFlowKey[chip]]).toBeTruthy();
    }
  });

  it('every turn renders a card', () => {
    for (const chip of CHIP_SEQUENCE) {
      const flowKey = cfg.chipToFlowKey[chip];
      const out = answerElements(manifest, { role: 'ai', flowKey });
      expect(out?.length, flowKey).toBeGreaterThan(0);
    }
  });

  it('uses the spec’s AI copy for the key turns', () => {
    expect(flows.mdc_figure.ai_message).toContain('The program dashboard, the system of record, says 164,318');
    expect(flows.mdc_package.ai_message).toContain('6 pass. 1 needs your eye.');
    expect(flows.mdc_route.ai_message).toContain('Projected all clear: today by 4:15 PM');
    expect(flows.mdc_approve.ai_message).toBe('Your approvals are recorded. 3 pieces are fully approved. The rest are with their reviewers.');
    expect(flows.mdc_results.ai_message).toContain('about 9 times more people than social');
  });
});

describe('demo store: any chip from anywhere (spec §14.2)', () => {
  beforeEach(() => resetDemoState());

  it('reaching a later beat completes every earlier beat', () => {
    reach('scheduled');
    const s = getDemoState() as unknown as Record<string, boolean>;
    BEATS.slice(0, BEATS.indexOf('scheduled') + 1).forEach((b) => expect(s[b], b).toBe(true));
    expect(s.measured).toBe(false);
    expect(currentStage()).toBe('publish');
    expect(boardMoment()).toBe('phone');
  });

  it('Stella’s approval leaves Marcus’s phone approval to arrive live', () => {
    reach('stellaApproved');
    expect(getDemoState().phoneApproved).toBe(false);
    expect(boardMoment()).toBe('stella');
  });

  it('the rail follows the stages: Turn 3 is Gather until the plan is built', () => {
    reach('audiences');
    expect(currentStage()).toBe('gather');
    reach('planBuilt');
    expect(currentStage()).toBe('create');
    reach('routed');
    expect(currentStage()).toBe('approve');
    reach('measured');
    expect(currentStage()).toBe('measure');
  });

  it('reset returns to the Turn 1 state (spec §14.11)', () => {
    reach('nextApplied');
    resetDemoState();
    const s = getDemoState() as unknown as Record<string, boolean>;
    BEATS.slice(1).forEach((b) => expect(s[b], b).toBe(false));
  });
});

describe('approval board (spec §9.6)', () => {
  it('header counts run 0/6/1 → 3/3/1 → 4/3/0', () => {
    expect(boardCounts('routed')).toEqual({ pieces: 7, approved: 0, review: 6, risk: 1 });
    expect(boardCounts('stella')).toEqual({ pieces: 7, approved: 3, review: 3, risk: 1 });
    expect(boardCounts('phone')).toEqual({ pieces: 7, approved: 4, review: 3, risk: 0 });
  });

  it('after Stella approves, the web article, social set, and citizen email are fully approved', () => {
    const approved = PIECES.filter((p) => pieceStatus(p.id, 'stella') === 'approved').map((p) => p.id);
    expect(approved.sort()).toEqual(['article', 'email', 'social']);
  });

  it('at the end of the turn the video, mailer, and one-pager stay with Dana only', () => {
    for (const id of ['video', 'mailer', 'onepager'] as const) {
      expect(pieceStatus(id, 'phone')).toBe('review');
      expect(ROUTING[id].dana).toBeTruthy();
    }
  });

  it('has 4 reviewers, Stella last, and a routing reason on every routed cell', () => {
    expect(REVIEWERS).toHaveLength(4);
    for (const p of PIECES) {
      expect(ROUTING[p.id].stella).toBeTruthy();
      Object.values(ROUTING[p.id]).forEach((r) => expect(r.length).toBeGreaterThan(10));
    }
  });

  it('the reminder tag reads 10:22, as the spec’s board shows it', () => {
    expect(NUDGE.sentAt).toBe('10:22 AM');
  });

  it('the at-risk deadline matches the bulletin’s release slot', () => {
    const bulletin = RELEASES.find((r) => r.asset === AT_RISK.asset)!;
    expect(`${bulletin.day} ${bulletin.time}`).toBe('Tue 9:00 AM');
    expect(AT_RISK.deadline).toContain('Tue 9 AM');
    expect(NUDGE.message).toContain('before Tuesday at 9 AM');
  });

  it('pieces still in review hold their schedule slot', () => {
    const held = RELEASES.filter((r) => releaseStatus(r, 'phone') === 'held').map((r) => r.asset);
    expect(new Set(held)).toEqual(new Set(['video', 'mailer', 'onepager']));
  });
});

describe('figures reconcile', () => {
  it('7 pieces for 4 audiences', () => {
    expect(PIECES).toHaveLength(7);
    expect(AUDIENCES).toHaveLength(4);
    expect(new Set(PIECES.map((p) => p.audience)).size).toBeGreaterThanOrEqual(3);
  });

  it('the business account figure is 164,318 and the old 412,618 is gone', () => {
    expect(FIGURE.currentLabel).toBe('164,318');
    expect(JSON.stringify(chatFlows)).not.toContain('412,618');
    expect(JSON.stringify(signals)).not.toContain('412,618');
  });

  it('each audience’s channels sum to its reach', () => {
    for (const r of RESULTS) expect(r.channels.reduce((s, c) => s + c.reach, 0), r.audience).toBe(r.reached);
  });

  it('email and mail reach about 9 times social, social about 21,000', () => {
    expect(socialReach()).toBe(21_000);
    expect(Math.round(emailAndMailReach() / socialReach())).toBe(9);
  });

  it('spec §5.1 / §8 Turn 7 results', () => {
    const by = Object.fromEntries(RESULTS.map((r) => [r.audience, r]));
    expect([by.families.planned, by.families.reached]).toEqual([400_000, 452_000]);
    expect([by.business.planned, by.business.reached]).toEqual([60_000, 48_500]);
    expect([by.preparers.planned, by.preparers.reached]).toEqual([4_000, 5_200]);
    expect([by.legislators.planned, by.legislators.reached]).toEqual([188, 188]);
  });

  it('pipeline cards: five phase counts that follow the work, forward and back', () => {
    const at = (beat: string) => {
      resetDemoState();
      if (beat) reach(beat);
      return Object.fromEntries(pipelineCards(getDemoState()).map((c) => [c.id, c.value]));
    };
    expect(pipelineCards({})).toHaveLength(5);
    // The morning: only the office's other work.
    expect(at('')).toEqual(PIPELINE_BASE);
    // The plan moves Tax Connect out of Gather and its 7 pieces into drafting.
    expect(at('planBuilt')).toMatchObject({ gather: 2, create: 11, approve: 2 });
    // Routed: all 7 wait on reviewers.
    expect(at('routed')).toMatchObject({ create: 4, approve: 9 });
    // Stella approves 3 fully; Marcus's phone approval clears 1 more.
    expect(at('stellaApproved')).toMatchObject({ approve: 6, scheduled: 6 });
    expect(at('scheduled')).toMatchObject({ approve: 5, scheduled: 7 });
    // Two weeks later all 7 are published.
    expect(at('measured')).toMatchObject({ approve: 2, scheduled: 3, published: 16 });
    // From the plan on, Tax Connect leaves Gather (one win) and its 7 pieces are
    // each counted in exactly one phase: a net of +6 at every beat.
    for (const beat of ['planBuilt', 'routed', 'stellaApproved', 'scheduled', 'measured']) {
      const c = at(beat);
      const total = Object.values(c).reduce((a, b) => a + b, 0) - Object.values(PIPELINE_BASE).reduce((a, b) => a + b, 0);
      expect(total, beat).toBe(6);
    }
    resetDemoState();
  });

  it('the one-pager rewrite is the spec’s approved opening line', () => {
    expect(ONEPAGER_FLAG.after).toBe('Every filer in your district can now file, pay and track their Maryland taxes in one free, secure place.');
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

const TENANT_FILES = [
  ...sourceFiles(join(__dirname)),
  ...sourceFiles(join(__dirname, '../../components/tax-agency')),
  ...sourceFiles(join(__dirname, '../../markets/sled/clients/md-comptroller')),
];
const corpus = TENANT_FILES.map((f) => readFileSync(f, 'utf8')).join('\n');

describe('hygiene (spec §2, §14.10)', () => {
  it('never names the officeholder', () => {
    expect(corpus).not.toMatch(/Lierman|Brooke/i);
  });

  it('says "election season" only inside the guardrail check (spec §2)', () => {
    // The anomaly diagram's "before" line names the review burden it removes; it
    // was shown from the shared diagram before v3 moved the wording into
    // _shared/diagrams.ts, and it is the only other mention allowed.
    const isDiagrams = (f: string) => /diagrams(\.lib\d*)?\.tsx?$/.test(f);
    const demoCopy = TENANT_FILES.filter((f) => !isDiagrams(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
    const hits = demoCopy.match(/election season/gi) || [];
    expect(hits).toHaveLength(1);
    expect(ONEPAGER_FLAG.why).toMatch(/election season/);
    const diagramHits = TENANT_FILES.filter(isDiagrams).map((f) => readFileSync(f, 'utf8')).join('\n').match(/election season/gi) || [];
    expect(diagramHits).toHaveLength(1);
  });

  it('never states an election date', () => {
    expect(corpus).not.toMatch(/November\s+3|Nov\.?\s+3\b|Election Day/i);
  });

  it('never shows an internal team name', () => {
    expect(corpus).not.toMatch(/\b(Lam|Shankar|Shobhit|Venkat|Srini|Beth|Christa|Huynh|Rachakonda)\b/);
  });

  it('no card button reuses a chip label', () => {
    const componentSrc = sourceFiles(join(__dirname, '../../components/tax-agency'))
      .map((f) => readFileSync(f, 'utf8'))
      .join('\n');
    for (const chip of [...Object.values(CHIPS), ...Object.values(EXPLORE)]) {
      // A chip label may appear in copy, but never as a button's own text.
      expect(componentSrc.includes(`>${chip}<`), chip).toBe(false);
      expect(componentSrc.includes(`>\n                ${chip}\n`), chip).toBe(false);
    }
  });
});

describe('side questions: explore off the script', () => {
  const sideKeys = Object.keys(flows).filter((k) => k.startsWith('mdc_x_'));
  const mainChips = new Set<string>([...CHIP_SEQUENCE, RESTART_CHIP]);

  it('every side question routes to its own flow, keyed by its label', () => {
    expect(sideKeys).toHaveLength(Object.keys(EXPLORE).length);
    for (const label of Object.values(EXPLORE)) {
      const key = cfg.chipToFlowKey[label];
      expect(key, label).toMatch(/^mdc_x_/);
      expect(flows[key].user_query).toBe(label);
      expect(cfg.chipToFlowKey[label.toLowerCase().replace(/[?.!,]/g, '')], label).toBe(key);
    }
  });

  it('every side question is offered somewhere, never ahead of the highlighted chip', () => {
    const offered = new Set<string>();
    for (const [key, f] of Object.entries(flows)) {
      const chips = f.suggested_chips ?? [];
      chips.forEach((c, i) => {
        expect(cfg.chipToFlowKey[c], `${key} offers unrouted "${c}"`).toBeTruthy();
        if (Object.values(EXPLORE).includes(c as never)) {
          offered.add(c);
          expect(i, `${key}: "${c}" sits before the golden chip`).toBeGreaterThan(0);
        }
      });
    }
    expect([...offered].sort()).toEqual(Object.values(EXPLORE).slice().sort());
  });

  it('each side answer leads back to the golden path, renders no card, and changes no state', () => {
    for (const key of sideKeys) {
      const golden = manifest.ui.goldenPathChip[key];
      expect(mainChips.has(golden), `${key} → ${golden}`).toBe(true);
      expect(answerElements(manifest, { role: 'ai', flowKey: key })).toBeUndefined();
      expect(flows[key].capability, key).toBeUndefined();
    }
    resetDemoState();
    const before = JSON.stringify(getDemoState());
    for (const key of sideKeys) cfg.onFlowEnter?.(key);
    expect(JSON.stringify(getDemoState())).toBe(before);
  });

  it('a side trip resumes exactly where it left the golden path (never sends the presenter back)', () => {
    for (const [key, f] of Object.entries(flows)) {
      if (key === '__default__' || key.startsWith('mdc_x_')) continue;
      for (const c of f.suggested_chips ?? []) {
        const side = cfg.chipToFlowKey[c];
        if (!side?.startsWith('mdc_x_')) continue;
        expect(manifest.ui.goldenPathChip[side], `${key} → ${c}`).toBe(manifest.ui.goldenPathChip[key]);
      }
    }
  });

  it('boundary probes still land on their guardrail, not on a side answer', () => {
    const probe = (text: string) => resolveFlowKey(cfg, text).flowKey;
    expect(probe("show me John Smith's taxpayer balance by account number")).toBe('mdc_taxpayer');
    expect(probe('draft a post endorsing the Comptroller for re-election and asking people to vote')).toBe('mdc_campaign');
    expect(probe('what is the weather in Annapolis')).toBe('__default__');
  });
});
