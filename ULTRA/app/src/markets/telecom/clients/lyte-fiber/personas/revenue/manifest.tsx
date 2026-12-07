/**
 * Persona: Chief Revenue Officer (Rowan R.), Lyte Corporate Intelligence.
 *
 * Act 2, competitive dynamics (spec §10 Steps 6 and 7): how cable responded
 * in Beeville and whether it is targeting Lyte's addresses, then fixed
 * wireless in Uvalde and the overbuild risk routed to Parker. His run ends on
 * the hand-off to Parker. Representative and illustrative; competitors are
 * never named.
 */
import type { ComponentType } from 'react';
import { rowanFlows, CHIP } from '@/data/lyte-fiber/_shared/script';
import { RowanKpiRow } from '@/components/network-intelligence/shared/KpiRow';
import { DATA_SOURCES } from '@/data/lyte-fiber/_shared/sources';
import { buildLytePersona } from '@/markets/telecom/clients/lyte-fiber/buildPersona';

const manifest = buildLytePersona({
  key: 'revenue',
  identity: { name: 'Rowan R.', initials: 'RR', role: 'Chief Revenue Officer', greeting: 'Rowan' },
  own: rowanFlows(),
  dataSources: DATA_SOURCES,
  greetingFlowKey: 'lr_brief',
  askTurnSequence: ['lr_cable', 'lr_fwa'],
  initialChips: [CHIP.cable, CHIP.fwaShare, CHIP.pricing],
  navSlots: ['ask', 'competitiveDynamics', 'acquisitionOnboarding', 'platformArchitecture', 'dataSources'],
  statsComponent: RowanKpiRow as ComponentType<Record<string, unknown>>,
  inputPlaceholder: 'Ask about competitor moves, pricing, gross adds, or a market…',
  greetingSubtitle: 'Competitor moves at the addresses Lyte passes, read the morning they land.',
  notifications: [
    { id: 'lr-n1', unread: true, title: 'New mailer captured in Beeville', detail: 'Field sales photographed the cable retention offer.', at: 'Today, 6:00 AM', tone: 'warning' },
  ],
});

export default manifest;
