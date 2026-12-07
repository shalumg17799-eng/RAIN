/**
 * Persona: Workforce Planning Analyst (Derek Whitfield) — NFCU. Split layout
 * with per-turn context panel (tax-season chart, scenario table).
 */

import type { PersonaManifest } from '@core/types';

import nfcuAnalystFlows from '@/data/nfcu/flows/nfcu_analyst';
import signals from '@/data/nfcu/analyst/signals.json';
import dataSources from '@/data/nfcu/analyst/dataSources.json';
import capabilityCallouts from '@/data/nfcu/analyst/capabilityCallouts.json';

import TaxSeasonChart from '@/components/contact-center/workforce-analytics/TaxSeasonChart';
import TaxSeasonScenarioTable from '@/components/contact-center/workforce-analytics/TaxSeasonScenarioTable';
import CohortChart from '@/components/contact-center/workforce-analytics/CohortChart';
import OvertimeBudgetBar from '@/components/contact-center/workforce-analytics/OvertimeBudgetBar';
import { NFCU_PAGES } from '@/markets/financial-services/clients/nfcu/pages';
import nfcuCapabilityDiagrams from '@/data/nfcu/capabilityDiagrams';
import ModelGovernancePage from '@/components/ai-governance/pages/ModelGovernancePage';
import analystGovernance from '@/data/nfcu/analyst/governance.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { normalizeSignal } from '@core/contract/signal';

const flows = (nfcuAnalystFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'nfcu_analyst',
  clientId: 'nfcu',
  marketId: 'financial-services',

  identity: { name: 'Derek Whitfield', initials: 'DW', role: 'Workforce Planning Analyst', greeting: 'Derek' },
  capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Friction Observability', 'Predictive Intelligence'],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'split',

  capabilityDiagrams: nfcuCapabilityDiagrams,

  pages: { ...NFCU_PAGES, governance: () => <ModelGovernancePage data={analystGovernance} /> },

  ui: {
    greetingFlowKey: 'nfcu_ana_greeting',
    initialChips: [
      'Walk me through the tax season risk',
      'Show me the training cohort data',
      'What is my overtime trajectory?',
      "Forecast next week's volume by 15-minute interval",
      'Show me schedule adherence by team',
    ],
    // The Oral Demo Talk Track v3 click sequence (Persona 3), the source of truth.
    goldenPathChip: {
      nfcu_ana_greeting: 'Walk me through the tax season risk',
      nfcu_ana_turn_1_tax_season: 'What are my options to close the gap?',
      nfcu_ana_turn_2_what_if: 'Go with the hybrid option',
      nfcu_ana_act_hybrid_confirm: 'Generate the weekly workforce report',
    },
    flowKeyToCapabilityTrigger: {
      nfcu_ana_greeting: 'home_load',
      nfcu_ana_signal_1_tax_season: 'home_load',
      nfcu_ana_signal_2_training: 'home_load',
      nfcu_ana_signal_3_ot_budget: 'home_load',
      nfcu_ana_turn_1_tax_season: 'ask_turn_1',
      nfcu_ana_turn_2_what_if: 'ask_turn_2',
      nfcu_ana_turn_3_cohort: 'ask_turn_3',
    },
    stats: [
      { id: 'ftl', label: 'Force-to-Load Ratio', value: '0.94', trend: 'Target: 1.0', positive: false, icon: 'gauge', iconTone: 'warning', chipText: 'Show me force-to-load ratio by queue' },
      { id: 'adherence', label: 'Schedule Adherence', value: '87.3%', trend: 'Target: 90%', positive: false, icon: 'check-circle', iconTone: 'info', chipText: 'Show me schedule adherence by team' },
      { id: 'ot', label: 'Overtime Hours MTD', value: '342 hrs', trend: '78% of Q2 budget', positive: false, icon: 'alert-triangle', iconTone: 'critical', chipText: 'What is my overtime trajectory?' },
      { id: 'attrition', label: 'Attrition (90-day)', value: '18%', trend: 'Above benchmark', positive: false, icon: 'trending-down', iconTone: 'category1', chipText: 'What is my agent attrition trend?' },
      { id: 'forecast', label: 'Forecast Accuracy (30d)', value: '82%', trend: 'Target: 85%', positive: false, icon: 'target', iconTone: 'info', chipText: 'Compare actual vs. forecast accuracy this month' },
    ],
    signalToChip: {
      'SIG-NFCU-ANA-001': 'Walk me through the tax season risk',
      'SIG-NFCU-ANA-002': 'Show me the training cohort data',
      'SIG-NFCU-ANA-003': 'What is my overtime trajectory?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  contextPanel: {
    1: TaxSeasonChart,
    2: TaxSeasonScenarioTable,
    3: 'actions',
  },

  answers: (msg, sigs) => {
    const out = [];
    const k = msg.flowKey;
    const pushSignal = (id: string, _key: string) => {
      const s = sigs.find((x) => x.id === id);
      if (s) out.push(spec("signal_card", { signal: normalizeSignal(s) }));
    };
    if (k === 'nfcu_ana_signal_1_tax_season') { pushSignal('SIG-NFCU-ANA-001', 'anasig1'); out.push(spec("nfcu.tax_season_chart")); }
    if (k === 'nfcu_ana_signal_2_training') { pushSignal('SIG-NFCU-ANA-002', 'anasig2'); out.push(spec("nfcu.cohort_chart")); }
    if (k === 'nfcu_ana_signal_3_ot_budget') { pushSignal('SIG-NFCU-ANA-003', 'anasig3'); out.push(spec("nfcu.overtime_budget_bar")); }
    if (k === 'nfcu_ana_turn_1_tax_season') out.push(spec("nfcu.tax_season_chart"));
    if (k === 'nfcu_ana_turn_2_what_if') out.push(spec("nfcu.scenario_table"));
    if (k === 'nfcu_ana_turn_3_cohort') out.push(spec("nfcu.cohort_chart"));
    if (k === 'nfcu_ana_ot_trajectory') out.push(spec("nfcu.overtime_budget_bar"));
    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "nfcu.tax_season_chart", component: TaxSeasonChart }),
    bespoke({ type: "nfcu.cohort_chart", component: CohortChart }),
    bespoke({ type: "nfcu.overtime_budget_bar", component: OvertimeBudgetBar }),
    bespoke({ type: "nfcu.scenario_table", component: TaxSeasonScenarioTable }),
  ],
};

export default manifest;
