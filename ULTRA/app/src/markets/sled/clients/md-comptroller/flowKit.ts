/**
 * Helpers the three Comptroller personas share when they wire their flows.
 * Tenant-owned: nothing outside this client imports it.
 */

import type { PersonaManifest } from '@core/types';
import { HANDOFFS } from '@/data/md-comptroller/_shared/warehouse';
import { HANDOFF_EVENT } from '@/components/tax-agency/warehouse/handoff';

/** Typing a chip label routes to its step in any case, with or without its punctuation. */
const loose = (t: string) => t.toLowerCase().replace(/[?.!,']/g, '').replace(/\s+/g, ' ').trim();

export function withAliases(routes: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = { ...routes };
  for (const [label, key] of Object.entries(routes)) {
    out[label.toLowerCase()] = key;
    out[loose(label)] = key;
  }
  return out;
}

/**
 * `matchUtterance` for every Comptroller persona: a typed chip label routes to
 * its turn with or without its punctuation ("How are collections tracking"),
 * before the fuzzy rungs can land it on a greeting that shares a word.
 */
export function looseMatcher(routes: Record<string, string>) {
  const byLoose = new Map(Object.entries(routes).map(([label, key]) => [loose(label), key]));
  return (input: string): string | null => byLoose.get(loose(input)) ?? null;
}

/** Every turn carries its capability tag; the tag opens that capability's diagram. */
const TRIGGER_BY_CAPABILITY: Record<string, string> = {
  'Proactive Intelligence': 'briefing',
  'Converged Conversation': 'converged',
  'Friction Observability': 'friction',
  'Predictive Intelligence': 'predictive',
  'Anomaly Detection': 'anomaly',
  'Automated Action': 'action',
};

export function capabilityTriggers(flows: Record<string, { capability?: string }>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(flows)
      .filter(([key, f]) => !key.startsWith('__') && f.capability && TRIGGER_BY_CAPABILITY[f.capability])
      .map(([key, f]) => [key, TRIGGER_BY_CAPABILITY[f.capability as string]]),
  );
}

/**
 * The hand-off chips switch persona instead of adding a turn. The flowKey they
 * route to is never rendered: `interceptFlow` takes it over and asks the
 * footer (which lives inside the router) to navigate.
 */
export const handoffFlowKey = (personaId: string) => `mdc_handoff_${personaId}`;

/** chipToFlowKey entries for the hand-offs a persona offers. */
export function handoffRoutes(labels: string[]): Record<string, string> {
  return Object.fromEntries(labels.map((label) => [label, handoffFlowKey(HANDOFFS[label])]));
}

/** The interceptor: a hand-off key switches persona; anything else runs as normal. */
export function interceptHandoff(flowKey: string): boolean {
  if (!flowKey.startsWith('mdc_handoff_')) return false;
  const personaId = flowKey.slice('mdc_handoff_'.length);
  window.dispatchEvent(new CustomEvent(HANDOFF_EVENT, { detail: { personaId } }));
  return true;
}

/** A hand-off flow entry, so the key exists in `chatFlows` (it is never shown). */
export const handoffFlow = (to: string) => ({
  ai_message: `Switching to ${to}'s view.`,
  data_sources_used: [],
  suggested_chips: [],
  confidence: 100,
});

export type Ui = PersonaManifest['ui'];

/** The sources and layers a turn reads (its chatFlows.json `foundation`), for the strip. */
export function foundationOf(flows: Record<string, { foundation?: string[] }>, flowKey: string): string[] | null {
  return flows[flowKey]?.foundation ?? null;
}
