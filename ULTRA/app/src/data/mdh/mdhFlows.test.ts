/**
 * MDH, both personas: each conversation walked end to end.
 * From the ultra-chat-flows template, plus the house rules these scripts rely
 * on: the greeting is two short sentences, a turn that draws a visual leads
 * with one sentence, every turn but the greeting and the default draws, and the
 * spec's own wording that moved out of the sentence is still on screen.
 */
import { describe, it, expect } from 'vitest';
import { resolveFlowKey as matchInput } from '@core/engine/chatFlowEngine';
import type { PersonaManifest } from '@core/types';
import ltssManifest from '@/markets/sled/clients/mdh/personas/ltss/manifest';
import cioManifest from '@/markets/sled/clients/mdh/personas/cio/manifest';
import { MDH_CAPABILITY_CALLOUTS } from '@/data/mdh/_shared/capabilities';
import * as ltss from '@/data/mdh/ltss/script';
import * as cio from '@/data/mdh/cio/script';
import { LTSS_SIGNALS } from '@/data/mdh/ltss/signals';
import { CIO_SIGNALS } from '@/data/mdh/cio/signals';
import type { MdhSignal } from '@/data/mdh/ltss/signals';

interface Case {
  manifest: PersonaManifest;
  script: typeof ltss | typeof cio;
  signals: MdhSignal[];
  end: string;
  probes: Array<[query: string, expectedFlowKey: string]>;
}

const CASES: Record<string, Case> = {
  mdh_ltss: {
    manifest: ltssManifest as unknown as PersonaManifest,
    script: ltss,
    signals: LTSS_SIGNALS,
    end: 'ltss_audit',
    probes: [
      ['show me where the funnel breaks', 'ltss_funnel'],
      ['Why do cases stall at this handoff', 'ltss_handoff'],
      ['Which constituents are highest-risk of falling out?', 'ltss_risk'],
      ['hand the high-risk cases to an agent', 'ltss_agent'],
      ['Show me the audit trail and keep me in control', 'ltss_audit'],
      ["what's the weather in Annapolis", '__default__'],
      ['show me a constituent social security number', '__default__'],
    ],
  },
  mdh_cio: {
    manifest: cioManifest as unknown as PersonaManifest,
    script: cio,
    signals: CIO_SIGNALS,
    end: 'cio_governance',
    probes: [
      ['Show me what the AWS assessment missed', 'cio_assessment'],
      ['prove the modernized system matches the mainframe', 'cio_parity'],
      ['Compare cost and lock-in: AWS-only vs Radiant', 'cio_cost'],
      ['Show me the operational view across the estate', 'cio_estate'],
      ['How is sensitive data governed across every system and AI initiative?', 'cio_governance'],
      ['who owns the context and the code after migration', 'cio_ownership'],
      ["what's the weather in Annapolis", '__default__'],
    ],
  },
};

const sentences = (text: string) => text.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).filter(Boolean);
const textOf = (value: unknown): string => JSON.stringify(value ?? '');

describe.each(Object.entries(CASES))('%s', (_id, { manifest, script, signals, end, probes }) => {
  const { flows, ui } = manifest;
  const chatFlows = flows.chatFlows as Record<string, { ai_message?: string; suggested_chips?: string[] }>;
  const chipMap = flows.chipToFlowKey;
  const draws = (key: string) => manifest.answers?.({ flowKey: key }, manifest.signals) ?? [];

  describe('conversation integrity', () => {
    it('routes every chip to a flow that exists', () => {
      for (const [chip, key] of Object.entries(chipMap)) expect(chatFlows[key], `chip "${chip}" → missing "${key}"`).toBeDefined();
    });

    it('routes every chip any turn offers, every initial chip, every tile and every signal', () => {
      const offered: Array<[string, string]> = ui.initialChips.map((c) => ['initialChips', c]);
      for (const [key, flow] of Object.entries(chatFlows)) for (const chip of flow.suggested_chips ?? []) offered.push([key, chip]);
      for (const tile of ui.stats) if (tile.chipText) offered.push([`tile ${tile.id}`, tile.chipText]);
      for (const signal of signals) offered.push([signal.id, ui.signalToChip[signal.id]]);
      for (const [where, chip] of offered) expect(chipMap[chip], `"${where}" offers unrouted chip "${chip}"`).toBeDefined();
    });

    it('shows the spec query bar, in order', () => {
      expect(ui.initialChips).toEqual([...script.QUERY_BAR]);
    });

    it('names only real flows in its sequences and has a __default__', () => {
      for (const key of flows.askTurnSequence) expect(chatFlows[key]).toBeDefined();
      expect(chatFlows.__default__).toBeDefined();
    });

    it('reaches every flow from somewhere', () => {
      const reachable = new Set<string>([ui.greetingFlowKey, ...Object.values(chipMap)]);
      expect(Object.keys(chatFlows).filter((k) => !reachable.has(k) && !k.startsWith('__'))).toEqual([]);
    });

    it('draws a visual on every turn but the greeting and the default', () => {
      for (const key of Object.keys(script.TURNS)) {
        if (key === ui.greetingFlowKey || key.startsWith('__')) continue;
        expect(draws(key).length, `"${key}" draws nothing`).toBeGreaterThan(0);
      }
    });

    it('opens a real capability callout from every tagged turn', () => {
      const triggers = new Set(MDH_CAPABILITY_CALLOUTS.map((c) => c.trigger));
      for (const [key, trigger] of Object.entries(ui.flowKeyToCapabilityTrigger)) expect(triggers.has(trigger), `"${key}" → "${trigger}"`).toBe(true);
      for (const key of Object.keys(script.TURNS)) if (!key.startsWith('__')) expect(ui.flowKeyToCapabilityTrigger[key], `"${key}" has no tag`).toBeDefined();
    });
  });

  describe('copy rules', () => {
    it('keeps the greeting to two sentences and 260 characters', () => {
      const greeting = chatFlows[ui.greetingFlowKey].ai_message ?? '';
      expect(sentences(greeting).length).toBeLessThanOrEqual(2);
      expect(greeting.length).toBeLessThanOrEqual(260);
    });

    it('leads with one sentence whenever a visual follows', () => {
      for (const key of Object.keys(script.TURNS)) {
        if (!draws(key).length) continue;
        expect(sentences(chatFlows[key].ai_message ?? ''), `"${key}"`).toHaveLength(1);
      }
    });

    it('keeps every spec fact on screen, in the sentence or the visual', () => {
      for (const [key, facts] of Object.entries(script.SPEC_FACTS)) {
        const screen = ((chatFlows[key].ai_message ?? '') + textOf(draws(key))).toLowerCase();
        for (const fact of facts) expect(screen, `"${key}" lost "${fact}"`).toContain(fact.toLowerCase());
      }
    });

    it('keeps signal metric lines short enough not to truncate', () => {
      for (const s of signals) expect(String(s.metric_text).length, s.id).toBeLessThanOrEqual(32);
    });
  });

  describe('golden path', () => {
    it('walks the six spec steps from the greeting to the end without looping', () => {
      const visited: string[] = [];
      let key: string | undefined = ui.greetingFlowKey;
      while (key && visited.length < 30) {
        expect(visited, `loops back to "${key}"`).not.toContain(key);
        visited.push(key);
        if (key === end) break;
        const chip: string | undefined = ui.goldenPathChip[key];
        if (!chip) break;
        expect(chatFlows[key]?.suggested_chips ?? [], `"${key}" highlights "${chip}" but does not offer it`).toContain(chip);
        key = chipMap[chip];
      }
      expect(visited).toEqual(script.RUN.map(([k]) => k));
      expect(visited).toHaveLength(6);
    });

    it('leads every side turn back with a chip it offers', () => {
      for (const [key, chip] of Object.entries(script.SIDE_NEXT)) expect(chatFlows[key].suggested_chips, key).toContain(chip);
    });

    it('opens the run from the lead signal', () => {
      expect(ui.signalToChip[signals[0].id]).toBe(script.RUN[0][1]);
    });
  });

  describe('free-text probes', () => {
    it.each(probes)('"%s" lands on %s', (query, expected) => {
      expect(matchInput(flows, query).flowKey).toBe(expected);
    });
  });
});
