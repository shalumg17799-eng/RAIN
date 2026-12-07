/**
 * Persona: Navy Federal Member self-service (Elena Ruiz) — NFCU. Member-facing
 * assistant; inline layout, signature cards compose into the thread.
 */

import type { PersonaManifest } from '@core/types';

import nfcuMemberFlows from '@/data/nfcu/flows/nfcu_member';
import signals from '@/data/nfcu/member/signals.json';
import dataSources from '@/data/nfcu/member/dataSources.json';
import capabilityCallouts from '@/data/nfcu/member/capabilityCallouts.json';

import MemberDeclineTrail from '@/components/contact-center/member-self-service/MemberDeclineTrail';
import { NFCU_PAGES } from '@/markets/financial-services/clients/nfcu/pages';
import nfcuCapabilityDiagrams from '@/data/nfcu/capabilityDiagrams';
import { bespoke, spec } from '@core/catalog/bespoke';
import { memberActionConfirm, memberFixForecast } from '@/markets/financial-services/clients/nfcu/cards';

const flows = (nfcuMemberFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'nfcu_member',
  clientId: 'nfcu',
  marketId: 'financial-services',

  identity: { name: 'Elena Ruiz', initials: 'ER', role: 'Navy Federal Member (Self-Service)', greeting: 'Elena' },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Friction Observability',
    'Anomaly Detection',
    'Predictive Intelligence',
    'Automated Action',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  capabilityDiagrams: nfcuCapabilityDiagrams,

  pages: NFCU_PAGES,
  features: { focusedNav: true },

  ui: {
    greetingFlowKey: 'nfcu_member_greeting',
    initialChips: [
      "What's my balance?",
      'Why was my payment declined?',
      'Will I be charged a late fee?',
      'Fix my direct deposit',
      'Is my paycheck deposited yet?',
    ],
    // The Oral Demo Talk Track v3 click sequence (Persona 6), the source of
    // truth. The late-fee answer is folded into the salary turn, so the path
    // goes salary → fix; the late-fee turn stays reachable off-path.
    goldenPathChip: {
      nfcu_member_greeting: "What's my balance?",
      nfcu_member_step2_balance: 'Why was my auto loan payment declined?',
      nfcu_member_step3_decline: "Why isn't my salary being applied?",
      nfcu_member_step4_salary: 'Do the fix and retry the payment',
      nfcu_member_step5_latefee: 'Do the fix and retry the payment',
    },
    flowKeyToCapabilityTrigger: {
      nfcu_member_greeting: 'home_load',
      nfcu_member_step2_balance: 'ask_turn_1',
      nfcu_member_step3_decline: 'ask_turn_2',
      nfcu_member_step4_salary: 'ask_turn_3',
      nfcu_member_step5_latefee: 'ask_turn_4',
      nfcu_member_step6_fix: 'ask_turn_5',
      nfcu_member_step7_anything_else: 'ask_turn_6',
    },
    stats: [
      { id: 'balance', label: 'Available Balance', value: '$1,847.20', trend: 'Checking · real-time', positive: true, icon: 'dollar-sign', iconTone: 'info', chipText: "What's my balance?" },
      { id: 'pending', label: 'Pending Transactions', value: '2', trend: 'Core Banking', positive: true, icon: 'arrow-left-right', iconTone: 'category2', chipText: 'Show my recent transactions' },
      { id: 'next_payment', label: 'Auto Loan Next Payment', value: '$412.00', trend: 'Due Jul 1', positive: true, icon: 'calendar', iconTone: 'category1', chipText: 'When is my next auto loan payment due?' },
      { id: 'card_balance', label: 'Credit Card Balance', value: '$1,203.55', trend: 'Core Banking', positive: true, icon: 'credit-card', iconTone: 'neutral', chipText: null },
      { id: 'declined', label: 'Declined Payments (30d)', value: '1', trend: 'Needs attention', positive: false, icon: 'alert-triangle', iconTone: 'critical', chipText: 'Why was my payment declined?' },
      { id: 'early_credit', label: 'Early Salary Credit Pending', value: '$3,140.00', trend: 'Held — routing missing', positive: false, icon: 'wallet', iconTone: 'warning', chipText: 'Is my paycheck deposited yet?' },
    ],
    signalToChip: {
      'SIG-NFCU-MEM-001': 'Tell me why it was declined',
      'SIG-NFCU-MEM-002': "Why isn't my salary being applied?",
      'SIG-NFCU-MEM-003': 'Will I be charged a late fee?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  answers: (msg) => {
    const out = [];
    const k = msg.flowKey;
    if (k === 'nfcu_member_step3_decline') out.push(spec("nfcu.member_decline_trail", { variant: "trail" }));
    if (k === 'nfcu_member_step4_salary') out.push(spec("nfcu.member_decline_trail", { variant: "exception" }));
    if (k === 'nfcu_member_step5_latefee') out.push(memberFixForecast());
    if (k === 'nfcu_member_step6_fix') out.push(memberActionConfirm());
    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "nfcu.member_decline_trail", component: MemberDeclineTrail }),
  ],
};

export default manifest;
