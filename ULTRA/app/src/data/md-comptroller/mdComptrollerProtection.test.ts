/**
 * Comptroller of Maryland v3 — Stella's act (spec §10 S1–S2).
 *
 * Pins the protection run (S1 → S2 → S2a, ending with no highlight), the
 * greeting's resolution (S variants until a v2 beat is reached, then v2's),
 * the cards, the hand-off back to Rhea, the season figure (the agency's May
 * 2026 $44 million, never the spec's interim April numbers), and the rule the
 * act exists to show: no copy describes how fraud is found, except the one
 * flagged sentence, which is shown struck through as what the check caught.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import chatFlows from './comms/chatFlows.json';
import signals from './comms/signals.json';
import manifest from '../../markets/sled/clients/md-comptroller/personas/comms/manifest';
import { resolveFlowKey } from '../../core/engine/chatFlowEngine';
import { CHIPS } from './_shared/story';
import { S_CHIPS, S_EXPLORE, SHARED_SUMMARY, V3_PERSONAS } from './_shared/warehouse';
import { PROTECTION_FLAG, PROTECTION_PIECES, PROTECTION_ROUTED, draftBody } from './_shared/protection';
import { getWarehouseState, resetWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { resetDemoState, reach as reachV2 } from '@/components/tax-agency/shared/demoState';
import { answerElements } from '@/test/answers';

type Flow = { ai_message: string; suggested_chips?: string[]; capability?: string; foundation?: string[] };
const flows = chatFlows as Record<string, Flow>;
const cfg = manifest.flows;
const S_KEYS = Object.keys(flows).filter((k) => k === 'mdc_s1' || k.startsWith('mdc_s_'));
const sentences = (t: string) => t.split(/(?<=[.?!])\s+/).filter(Boolean);
const render = (flowKey: string) => answerElements(manifest, { role: 'ai', flowKey });

describe('protection run (spec §10 S1 → S2 → S2a)', () => {
  beforeEach(() => {
    resetWarehouseState();
    resetDemoState();
  });

  it('walks the highlighted chips from S1 to the routed receipt, and ends there', () => {
    let key = cfg.resolveFlowKey!(manifest.ui.greetingFlowKey);
    expect(key).toBe('mdc_s1');
    for (const chip of [S_CHIPS.protection, S_CHIPS.sendForApproval]) {
      expect(manifest.ui.goldenPathChip[key], `after ${key}`).toBe(chip);
      expect(flows[key].suggested_chips).toContain(chip);
      key = cfg.chipToFlowKey[chip];
      expect(flows[key], chip).toBeTruthy();
      cfg.onFlowEnter?.(key);
    }
    expect(key).toBe('mdc_s_routed');
    expect(manifest.ui.goldenPathChip[key]).toBeUndefined();
    expect(getWarehouseState().comms.protectionRouted).toBe(true);
  });

  it('carries a capability tag on each turn of the run, each with a callout', () => {
    expect(flows.mdc_s1.capability).toBe('Proactive Intelligence');
    expect(flows.mdc_s_package.capability).toBe('Anomaly Detection');
    expect(flows.mdc_s_routed.capability).toBe('Automated Action');
    for (const k of ['mdc_s1', 'mdc_s_package', 'mdc_s_routed']) expect(manifest.ui.flowKeyToCapabilityTrigger[k], k).toBeTruthy();
  });

  it('every S turn offers only routed chips, renders a card, and lights the strip', () => {
    for (const k of S_KEYS) {
      for (const c of flows[k].suggested_chips ?? []) expect(cfg.chipToFlowKey[c], `${k} offers "${c}"`).toBeTruthy();
      expect(flows[k].foundation?.length, k).toBeGreaterThan(0);
      if (!k.includes('greeting')) expect(render(k)?.length, k).toBeGreaterThan(0);
    }
  });

  it('every new chip routes, typed in any case and with or without punctuation', () => {
    for (const label of [...Object.values(S_CHIPS), S_EXPLORE.whoNeeds, S_EXPLORE.publicRelease, S_EXPLORE.previewBulletin]) {
      const key = cfg.chipToFlowKey[label];
      expect(flows[key], label).toBeTruthy();
      expect(cfg.chipToFlowKey[label.toLowerCase().replace(/[?.!,']/g, '')], label).toBe(key);
    }
  });

  it('keeps the v2 morning one chip away from the opening', () => {
    expect(flows.mdc_s1.suggested_chips).toContain(CHIPS.wins);
    expect(cfg.chipToFlowKey[CHIPS.wins]).toBe('mdc_wins');
  });

  it('a side question leads back to the highlighted chip of the turn it left', () => {
    expect(manifest.ui.goldenPathChip.mdc_s_who_needs).toBe(S_CHIPS.protection);
    expect(manifest.ui.goldenPathChip.mdc_s_public_release).toBe(S_CHIPS.protection);
    expect(manifest.ui.goldenPathChip.mdc_s_preview_bulletin).toBe(S_CHIPS.sendForApproval);
  });

  it('the new signal leads the row and opens the package', () => {
    expect(signals[0].id).toBe('SIG-MDC-004');
    expect(manifest.ui.signalToChip['SIG-MDC-004']).toBe(S_CHIPS.protection);
    expect((signals[0].metric_text ?? '').length).toBeLessThanOrEqual(32);
  });
});

describe('greeting resolution', () => {
  beforeEach(() => {
    resetWarehouseState();
    resetDemoState();
  });

  it('S1, then the package and routed variants as the act moves', () => {
    const greet = () => cfg.resolveFlowKey!('mdc_greeting');
    expect(greet()).toBe('mdc_s1');
    cfg.onFlowEnter?.('mdc_s_package');
    expect(greet()).toBe('mdc_s_greeting_package');
    cfg.onFlowEnter?.('mdc_s_routed');
    expect(greet()).toBe('mdc_s_greeting_routed');
    expect(manifest.ui.goldenPathChip.mdc_s_greeting_routed).toBeUndefined();
  });

  it('once a v2 beat is reached, "Back to briefing" follows v2 as before', () => {
    cfg.onFlowEnter?.('mdc_s_package');
    reachV2('wins');
    expect(cfg.resolveFlowKey!('mdc_greeting')).toBe('mdc_greeting_figure');
  });

  it('greetings: at most two sentences and 260 characters', () => {
    for (const k of ['mdc_s1', 'mdc_s_greeting_package', 'mdc_s_greeting_routed']) {
      expect(flows[k].ai_message.length, k).toBeLessThanOrEqual(260);
      expect(sentences(flows[k].ai_message).length, k).toBeLessThanOrEqual(2);
    }
  });

  it('one lead sentence on every S answer that renders a card', () => {
    for (const k of S_KEYS.filter((x) => x !== 'mdc_s1' && !x.includes('greeting'))) {
      expect(sentences(flows[k].ai_message), k).toHaveLength(1);
    }
  });
});

describe('cards', () => {
  it('no card button reuses an S chip label (fireChip clicks the first match)', () => {
    const src = readFileSync(join(__dirname, '../../components/tax-agency/protection/ProtectionCards.tsx'), 'utf8');
    for (const chip of [...Object.values(S_CHIPS), ...Object.values(S_EXPLORE)]) {
      expect(src.includes(`>${chip}<`), chip).toBe(false);
      expect(src.includes(`>\n${chip}`), chip).toBe(false);
    }
  });
});

describe('hand-off back to Rhea', () => {
  it('switches persona and adds no turn', () => {
    const { flowKey } = resolveFlowKey(cfg, S_EXPLORE.toRhea);
    const seen: string[] = [];
    const listen = (e: Event) => seen.push((e as CustomEvent).detail.personaId);
    window.addEventListener('mdc:switch-persona', listen);
    expect(cfg.interceptFlow?.(String(flowKey), () => {})).toBe(true);
    window.removeEventListener('mdc:switch-persona', listen);
    expect(seen).toEqual([V3_PERSONAS.revops]);
    expect(cfg.interceptFlow?.('mdc_wins', () => {})).toBe(false);
    expect(flows.mdc_s_routed.suggested_chips).toContain(S_EXPLORE.toRhea);
  });
});

describe('the season figure and the no-method rule', () => {
  const sCopy = S_KEYS.map((k) => flows[k].ai_message).join('\n');
  const pieceCopy = PROTECTION_PIECES.flatMap((p) => [p.en.headline, p.es.headline, p.en.cta, p.es.cta, ...draftBody(p, 'en'), ...draftBody(p, 'es')]).join('\n');

  it('uses the shared summary’s $44 million everywhere, never the spec’s April numbers', () => {
    expect(SHARED_SUMMARY.fraudStopped).toBe('$44 million');
    expect(flows.mdc_s1.ai_message).toContain('$44 million');
    expect(JSON.stringify(signals)).toContain('$44 million');
    const all = [sCopy, pieceCopy, JSON.stringify(signals)].join('\n');
    expect(all).not.toMatch(/\$15 million|\$15M|5,000/);
  });

  it('no S answer and no piece describes how fraud is found', () => {
    const METHOD = /bank account|device|fingerprint|preparer ID|link analysis|linked returns/i;
    expect(sCopy).not.toMatch(METHOD);
    expect(pieceCopy).not.toMatch(METHOD);
    expect(PROTECTION_FLAG.after).not.toMatch(METHOD);
    // The flagged sentence is exactly what the check exists to catch.
    expect(PROTECTION_FLAG.before).toMatch(METHOD);
  });

  it('the bulletin carries the rewrite in place of the flagged sentence', () => {
    const bulletin = PROTECTION_PIECES.find((p) => p.id === PROTECTION_FLAG.piece)!;
    expect(draftBody(bulletin, 'en')).toContain(PROTECTION_FLAG.after);
    expect(draftBody(bulletin, 'en').join(' ')).not.toContain('__FLAGGED__');
  });

  it('4 pieces, each in English and Spanish, routed to 4 reviewers', () => {
    expect(PROTECTION_PIECES).toHaveLength(4);
    for (const p of PROTECTION_PIECES) {
      expect(p.en.body.length, p.id).toBeGreaterThan(0);
      expect(p.es.body.length, p.id).toBeGreaterThan(0);
    }
    expect(PROTECTION_ROUTED).toMatchObject({ pieces: 4, versions: 8, reviewers: 4 });
    expect(flows.mdc_s_routed.ai_message).toContain('4 pieces, 8 language versions, and 4 reviewers');
  });
});
