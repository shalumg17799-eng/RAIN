/**
 * How the three Lyte personas wire their flows from the one script
 * (`data/lyte-fiber/_shared/script.ts`). Tenant-owned: nothing outside this
 * client imports it. The patterns are the Comptroller of Maryland's (hand-off
 * chips, loose matching), copied rather than imported so neither tenant's live
 * demo can move the other's.
 */
import type { ChatFlowConfig, PersonaManifest } from '@core/types';
import type { LyteFlow } from '@/data/lyte-fiber/_shared/script';
import { CHIP, GOLDEN, HANDOFFS, ROUTES, SIDE_NEXT, sharedFlows } from '@/data/lyte-fiber/_shared/script';
import { HANDOFF_EVENT, noteFlow } from '@/components/network-intelligence/shared/store';
import type { PersonaKey } from '@/data/lyte-fiber/_shared/constants';
import { PERSONAS } from '@/data/lyte-fiber/_shared/constants';

const HANDOFF_PREFIX = 'lyte_handoff_';

const RESUME: Record<PersonaKey, string> = { cx: CHIP.risk, revenue: CHIP.cable, planning: CHIP.bestReturn };

/** Typed chip labels match with or without their punctuation, in any case. */
const loose = (t: string) => t.toLowerCase().replace(/[?.!,':]/g, '').replace(/\s+/g, ' ').trim();

/** Every capability's callout trigger, as the capability-callout UI expects. */
const TRIGGER_BY_CAPABILITY: Record<string, string> = {
  'Proactive Intelligence': 'briefing',
  'Converged Conversation': 'converged',
  'Friction Observability': 'friction',
  'Predictive Intelligence': 'predictive',
  'Anomaly Detection': 'anomaly',
  'Automated Action': 'action',
};

export interface PersonaFlowSet {
  flows: ChatFlowConfig;
  goldenPathChip: Record<string, string>;
  flowKeyToCapabilityTrigger: Record<string, string>;
  /** The persona's own and shared turns, for `answers` and the tests. */
  turns: Record<string, LyteFlow>;
}

/**
 * Build one persona's ChatFlowConfig: its own turns plus the shared ones,
 * the routes that reach them (and only them), its hand-off, and the golden run.
 */
export function buildFlows(key: PersonaKey, own: Record<string, LyteFlow>, askTurnSequence: string[], signalSequence: string[]): PersonaFlowSet {
  // The act's opening question: where a side trip through a shared turn leads back to.
  const resume = RESUME[key];
  const shared = sharedFlows();
  for (const [flowKey, flow] of Object.entries(shared)) {
    // Step 10 keeps the spec's three follow-ups; it ends Parker's run.
    if (flowKey === 'x_onboard') continue;
    const kept = flow.suggested_chips.filter((c) => c !== resume).slice(0, 2);
    flow.suggested_chips = [resume, ...kept];
  }
  const turns: Record<string, LyteFlow> = { ...own, ...shared };
  const personaId = PERSONAS[key];

  // Routes to turns this persona has, plus each turn's own typed question.
  const routes: Record<string, string> = {};
  for (const [label, flowKey] of Object.entries(ROUTES)) if (turns[flowKey]) routes[label] = flowKey;
  for (const [flowKey, flow] of Object.entries(turns)) if (flow.user_query && !flowKey.startsWith('__')) routes[flow.user_query] = flowKey;

  // Hand-off chips this persona offers route to a key `interceptFlow` takes over.
  const handoffKeys: Record<string, LyteFlow> = {};
  for (const flow of Object.values(turns))
    for (const chip of flow.suggested_chips)
      if (HANDOFFS[chip]) {
        const hk = `${HANDOFF_PREFIX}${HANDOFFS[chip]}`;
        routes[chip] = hk;
        handoffKeys[hk] = {
          ai_message: `Switching to the next leader's view.`,
          data_sources_used: [],
          suggested_chips: [],
          confidence: 100,
          capability: 'Converged Conversation',
        };
      }

  const withAliases: Record<string, string> = { ...routes };
  for (const [label, flowKey] of Object.entries(routes)) {
    withAliases[label.toLowerCase()] = flowKey;
    withAliases[loose(label)] = flowKey;
  }

  const byLoose = new Map(Object.entries(routes).map(([label, flowKey]) => [loose(label), flowKey]));
  const all = { ...turns, ...handoffKeys };

  const golden: Record<string, string> = { ...GOLDEN[key], ...SIDE_NEXT[key] };
  // Shared turns lead back into this persona's act. Parker's run ends on Step
  // 10, so it highlights nothing there; elsewhere Step 10 points at the playbook.
  for (const flowKey of Object.keys(shared)) if (flowKey !== 'x_onboard') golden[flowKey] = resume;
  if (key !== 'planning') golden.x_onboard = CHIP.playbook;

  const flows: ChatFlowConfig = {
    chatFlows: all as unknown as ChatFlowConfig['chatFlows'],
    chipToFlowKey: withAliases,
    askTurnSequence,
    signalSequence,
    strictMatch: true,
    matchUtterance: (input: string) => byLoose.get(loose(input)) ?? null,
    interceptFlow: (flowKey) => {
      if (!flowKey.startsWith(HANDOFF_PREFIX)) return false;
      window.dispatchEvent(new CustomEvent(HANDOFF_EVENT, { detail: { personaId: flowKey.slice(HANDOFF_PREFIX.length) } }));
      return true;
    },
    onFlowEnter: (flowKey) => {
      const flow = all[flowKey];
      if (flow) noteFlow(personaId, flowKey, flow.data_sources_used);
    },
  };

  const flowKeyToCapabilityTrigger = Object.fromEntries(
    Object.entries(all)
      .filter(([k, f]) => !k.startsWith('__') && !k.startsWith(HANDOFF_PREFIX) && TRIGGER_BY_CAPABILITY[f.capability])
      .map(([k, f]) => [k, TRIGGER_BY_CAPABILITY[f.capability]]),
  );

  return { flows, goldenPathChip: golden, flowKeyToCapabilityTrigger, turns: all };
}

export type Ui = PersonaManifest['ui'];
