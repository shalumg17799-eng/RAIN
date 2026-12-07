/**
 * How an MDH persona's script becomes its ChatFlowConfig: the routes (every
 * chip and query-bar label, plus each turn's own question), loose matching for
 * typed labels, the golden run and each turn's capability tag. Tenant-owned;
 * the pattern is Lyte's, copied rather than imported so neither tenant's live
 * demo can move the other's.
 */
import type { ChatFlowConfig } from '@core/types';
import { TRIGGER_BY_CAPABILITY } from '@/data/mdh/_shared/capabilities';

/** One scripted turn, as each persona's script writes it. */
export interface MdhTurn {
  user_query?: string;
  ai_message: string;
  data_sources_used: string[];
  suggested_chips: string[];
  confidence: number;
  capability: string;
}

export interface MdhScript {
  turns: Record<string, MdhTurn>;
  routes: Record<string, string>;
  /** The golden run: each turn and the highlighted chip that leaves it (null on the last). */
  run: Array<[flowKey: string, chip: string | null]>;
  /** Side turns' highlights, back into the run. */
  sideNext: Record<string, string>;
}

export interface MdhFlowSet {
  flows: ChatFlowConfig;
  goldenPathChip: Record<string, string>;
  flowKeyToCapabilityTrigger: Record<string, string>;
}

/** Typed labels match with or without punctuation, in any case. */
export const loose = (t: string): string =>
  t.toLowerCase().replace(/[?.!,:’']/g, '').replace(/\s+/g, ' ').trim();

export function buildMdhFlows({ turns, routes, run, sideNext }: MdhScript): MdhFlowSet {
  const all: Record<string, string> = { ...routes };
  for (const [flowKey, turn] of Object.entries(turns)) if (turn.user_query && !flowKey.startsWith('__')) all[turn.user_query] = flowKey;

  const byLoose = new Map(Object.entries(all).map(([label, flowKey]) => [loose(label), flowKey]));
  const chipToFlowKey: Record<string, string> = { ...all };
  for (const [label, flowKey] of Object.entries(all)) chipToFlowKey[label.toLowerCase()] = flowKey;

  const goldenPathChip: Record<string, string> = { ...sideNext };
  for (const [flowKey, chip] of run) if (chip) goldenPathChip[flowKey] = chip;

  const flowKeyToCapabilityTrigger = Object.fromEntries(
    Object.entries(turns)
      .filter(([k, t]) => !k.startsWith('__') && TRIGGER_BY_CAPABILITY[t.capability])
      .map(([k, t]) => [k, TRIGGER_BY_CAPABILITY[t.capability]]),
  );

  const flows: ChatFlowConfig = {
    chatFlows: turns as unknown as ChatFlowConfig['chatFlows'],
    chipToFlowKey,
    // The run after the greeting advances the turn counter.
    askTurnSequence: run.slice(1).map(([flowKey]) => flowKey),
    signalSequence: [],
    strictMatch: true,
    matchUtterance: (input: string) => byLoose.get(loose(input)) ?? null,
  };

  return { flows, goldenPathChip, flowKeyToCapabilityTrigger };
}
