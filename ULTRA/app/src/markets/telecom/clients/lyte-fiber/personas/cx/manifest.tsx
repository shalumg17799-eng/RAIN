/**
 * Persona: VP of Customer Experience (Cora C.), Lyte Corporate Intelligence.
 *
 * Act 1, churn risk (spec §10 Steps 1 to 5): the morning briefing, who is
 * likely to cancel and why, network-linked churn at cabinet KGV-07, the
 * reconciled churn figure, and the save campaign drafted for approval. Her
 * run ends on the hand-off to Rowan. Representative and illustrative.
 */
import type { ComponentType } from 'react';
import { coraFlows, CHIP } from '@/data/lyte-fiber/_shared/script';
import { CoraKpiRow } from '@/components/network-intelligence/shared/KpiRow';
import { DATA_SOURCES } from '@/data/lyte-fiber/_shared/sources';
import { buildLytePersona } from '@/markets/telecom/clients/lyte-fiber/buildPersona';

const manifest = buildLytePersona({
  key: 'cx',
  identity: { name: 'Cora C.', initials: 'CC', role: 'VP of Customer Experience', greeting: 'Cora' },
  own: coraFlows(),
  dataSources: DATA_SOURCES,
  greetingFlowKey: 'lc_brief',
  askTurnSequence: ['lc_risk', 'lc_network', 'lc_trust', 'lc_action'],
  initialChips: [CHIP.risk, CHIP.kingsville, CHIP.trust16],
  navSlots: ['ask', 'churnRetention', 'acquisitionOnboarding', 'platformArchitecture', 'dataSources'],
  statsComponent: CoraKpiRow as ComponentType<Record<string, unknown>>,
  inputPlaceholder: 'Ask about churn risk, retention offers, a market, or a figure you need to trust…',
  greetingSubtitle: 'Your churn picture, with every figure traced to Salesforce, billing, Vetro or the Address Database.',
  notifications: [
    { id: 'lc-n1', unread: false, title: 'Regional GM meeting at 9:00', detail: 'October churn is on the agenda.', at: 'Today, 7:00 AM', tone: 'info' },
    { id: 'lc-n2', unread: true, title: 'KGV-07 alarm cleared', detail: 'Third outage in 30 days on the Kingsville cabinet.', at: 'Today, 6:05 AM', tone: 'warning' },
  ],
});

export default manifest;
