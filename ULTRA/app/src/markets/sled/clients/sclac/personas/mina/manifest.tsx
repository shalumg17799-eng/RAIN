/**
 * Persona: Mina, Enterprise Risk Management KPI Lead — the primary persona
 * (spec Part 1), and the accountable owner of the KPI program (Oct 15 feedback).
 * Eight scripted scenes, one per scene of the build spec's demo script; scene 6
 * is now the data waiting on access (the Idea Box left the demo), and every
 * value is labelled illustrative. Each scene offers its
 * action; an action is a draft with evidence attached and runs only when Mina
 * approves it. Beyond the script, any KPI can be asked about in plain English
 * and is answered from the seed (shared.tsx, queryFlows.ts).
 */
import type { ChatFlowConfig, PersonaManifest, Signal } from '@core/types';
import scripted from '@/data/sclac/mina/chatFlows.json';
import signals from '@/data/sclac/mina/signals.json';
import callouts from '@/data/sclac/mina/capabilityCallouts.json';
import { ACTION_CHIPS, MINA_SCENE_PATTERNS, SCENES, SCENE_ALIASES, SIDE_CHIPS } from '@/data/sclac/mina/chips';
import { queryFlowKey } from '@/data/sclac/_shared/queryFlows';
import { PEOPLE } from '@/data/sclac/_shared/constants';
import { minaStats } from '@/components/court-performance/shared/stats';
import { buildManifest } from '../shared';

const routes: Record<string, string> = {
  [SCENES.s1]: 'scl_s1',
  [SCENES.s2]: 'scl_s2',
  [SCENES.s3]: 'scl_s3',
  [SCENES.s4]: 'scl_s4',
  [SCENES.s5]: 'scl_s5',
  [SCENES.s6]: 'scl_s6',
  [SCENES.s7]: 'scl_s7',
  [SCENES.s8]: 'scl_s8',
  ...Object.fromEntries(Object.entries(SCENE_ALIASES).map(([label, s]) => [label, `scl_${s}`])),
  [ACTION_CHIPS.slide]: 'scl_a1_slide',
  [ACTION_CHIPS.email]: 'scl_a2_email',
  [ACTION_CHIPS.meeting]: 'scl_a3_meeting',
  [ACTION_CHIPS.ticket]: 'scl_a4_ticket',
  [ACTION_CHIPS.note]: 'scl_a4_note',
  [ACTION_CHIPS.fieldAudit]: 'scl_a5_audit',
  [ACTION_CHIPS.access]: 'scl_a6_access',
  [ACTION_CHIPS.riskReview]: 'scl_a7_risk',
  [ACTION_CHIPS.roadmap]: 'scl_a8_roadmap',
  [SIDE_CHIPS.k05Source]: queryFlowKey('K05', 'source'),
  [SIDE_CHIPS.trendByCourthouse]: 'scl_trend_courthouse',
  [SIDE_CHIPS.comments]: 'scl_comments',
  [SIDE_CHIPS.compare]: 'scl_compare',
  [SIDE_CHIPS.audit]: 'scl_audit',
  [SIDE_CHIPS.failedItems]: 'scl_failed_items',
  [SIDE_CHIPS.coverage]: 'scl_coverage',
  [SIDE_CHIPS.allPairings]: 'scl_all_pairings',
  [SIDE_CHIPS.kioskOwner]: 'scl_kiosk_owner',
  [SIDE_CHIPS.export]: 'scl_export',
  [SIDE_CHIPS.restart]: 'scl_restart',
  'Prepare a slide': 'scl_a1_slide',
  'Draft an email to the Family Law lead': 'scl_a2_email',
  'Open a ServiceNow ticket': 'scl_a4_ticket',
};

const manifest: PersonaManifest = buildManifest({
  id: PEOPLE.mina.id,
  identity: { name: 'Mina', initials: 'M', role: 'Enterprise Risk Management', greeting: 'Mina' },
  actor: 'Mina (Enterprise Risk Management)',
  scripted: scripted as unknown as ChatFlowConfig['chatFlows'],
  routes,
  scenes: MINA_SCENE_PATTERNS,
  askTurnSequence: ['scl_s1', 'scl_s2', 'scl_s3', 'scl_s4', 'scl_s5', 'scl_s6', 'scl_s7', 'scl_s8'],
  greetingFlowKey: 'scl_greeting',
  initialChips: [SCENES.s1, 'What is the loudest pain point in Family Law in the last three weeks?', 'Where is next-step clarity lowest, and what are people saying there?', SCENES.s7, SCENES.s8],
  signals: signals as unknown as Signal[],
  signalToChip: {
    'SIG-SCL-001': SCENES.s2,
    'SIG-SCL-002': SCENES.s6,
    'SIG-SCL-003': SCENES.s4,
    'SIG-SCL-004': SCENES.s5,
  },
  callouts: callouts as PersonaManifest['ui']['capabilityCallouts'],
  stats: minaStats(),
  inputPlaceholder: 'Ask about a KPI, a courthouse, a theme, or where a number comes from…',
});

export default manifest;
