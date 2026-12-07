/**
 * The two MDH intelligence pages (spec: Prototype Structure and Navigation
 * Pages), as sections of contract specs. Each section reuses the visuals the
 * conversation draws, so a page and its turn can never disagree.
 *
 *  • LTSS & Medicaid Intelligence (the journey slot, replacing Member Journey):
 *    the enrollment-to-service funnel, stuck-case detection, program-integrity
 *    patterns, and the enterprise system-health and modernization view.
 *  • Compliance & Program Integrity Signals (the risk slot, replacing Risk
 *    Signals): CMS and Chapter 175 reporting readiness, fraud and anomaly
 *    alerts, overdue reviews, and federal compliance posture.
 *
 * Eric's pages open on constituent access; Don's on the enterprise view.
 */
import { spec } from '@core/catalog/bespoke';
import type { IntelligencePageProps, IntelligencePageSection } from '@/components/constituent-access/pages/IntelligencePage';
import { COMPLIANCE, DENIALS, PI_ALERTS, REPORTING, STUCK, STUCK_AGING, num } from '@/data/mdh/_shared/constants';
import { delayChart, funnel, projection, regionTable, tiers } from './personas/ltss/answers';
import { chain, costTable, coverage, estateHealth, inventory, portability, posture, reconciliation, reportCards } from './personas/cio/answers';

const note = (what: string) => spec('illustrative_note', { note: `${what} are illustrative.`, size: 'sm' });

const piTable = spec('data_table', {
  caption: 'Program-integrity patterns across claims, providers and programs',
  columns: [
    { key: 'pattern', label: 'Pattern', subKey: 'systems' },
    { key: 'cases', label: 'Cases flagged', align: 'right', toneKey: 'status' },
  ],
  rows: PI_ALERTS.map((a) => ({ ...a })),
});

// ─── Sections ───────────────────────────────────────────────────────────────

const ACCESS: IntelligencePageSection = {
  eyebrow: 'Constituent access',
  title: 'The enrollment-to-service funnel, across systems',
  specs: [funnel, spec('grid', { columns: 2, children: [tiers, projection] }), note('The risk tiers other than high, and the projection')],
};

const STUCK_CASES: IntelligencePageSection = {
  eyebrow: 'Stuck-case detection',
  title: `${STUCK.cases} eligibility-approved cases with no service plan after ${STUCK.days} days`,
  specs: [
    spec('grid', {
      columns: 3,
      children: STUCK_AGING.map((b) => spec('stat', { label: b.band, value: num(b.count), caption: 'since approval', status: b.band === 'Over 90 days' ? 'critical' : 'warning' })),
    }),
    delayChart,
    regionTable,
    note('The ageing split, the delay at each step other than the handoff, and the regional split'),
  ],
};

const INTEGRITY: IntelligencePageSection = {
  eyebrow: 'Program integrity',
  title: 'Fraud and anomaly patterns no single system surfaces',
  specs: [piTable, note('The patterns and counts')],
};

const ESTATE: IntelligencePageSection = {
  eyebrow: 'Enterprise view',
  title: 'System health across the Medicaid estate',
  specs: [...estateHealth, chain, note('The system statuses, times and counts')],
};

const MODERNIZATION: IntelligencePageSection = {
  eyebrow: 'Modernization oversight',
  title: 'Provider Enrollment pilot: coverage, parity and portability',
  specs: [coverage, reconciliation, reportCards, costTable, portability, note('The test volumes, components and scores')],
};

const REPORTING_READINESS: IntelligencePageSection = {
  eyebrow: 'Reporting readiness',
  title: 'CMS and Chapter 175 reporting',
  specs: [
    spec('data_table', {
      caption: 'Reports, their sources and readiness',
      columns: [
        { key: 'report', label: 'Report', subKey: 'source' },
        { key: 'state', label: 'Readiness', toneKey: 'status' },
        { key: 'note', label: 'Why' },
      ],
      rows: REPORTING.map((r) => ({ ...r })),
    }),
    note('The readiness of each report'),
  ],
};

const ALERTS: IntelligencePageSection = {
  eyebrow: 'Fraud and anomaly alerts',
  title: 'Program-integrity alerts, across claims, providers and programs',
  specs: [piTable, note('The patterns and counts')],
};

const REVIEWS: IntelligencePageSection = {
  eyebrow: 'Overdue reviews',
  title: `${DENIALS.overdueReviews} level-of-care reviews overdue, ${DENIALS.procedural} procedural denials this year`,
  specs: [
    spec('grid', {
      columns: 2,
      children: [
        spec('stat', { label: 'Overdue level-of-care reviews', value: num(DENIALS.overdueReviews), caption: 'LTSSMaryland', status: 'warning', icon: 'calendar-clock' }),
        spec('stat', { label: 'Procedural denials (YTD)', value: num(DENIALS.procedural), caption: 'E&E', status: 'warning', icon: 'file-warning' }),
      ],
    }),
    spec('chart', {
      kind: 'bar',
      title: 'Procedural denials by reason',
      series: [{ name: 'Denials', points: DENIALS.byReason.map((r) => ({ label: r.reason, value: r.count })) }],
    }),
    note('The split by reason'),
  ],
};

const POSTURE: IntelligencePageSection = {
  eyebrow: 'Federal compliance posture',
  title: `${COMPLIANCE.join(', ')} across every system`,
  specs: [posture, inventory, note('The per-system statuses and the agent inventory')],
};

// ─── The pages ──────────────────────────────────────────────────────────────

const INTELLIGENCE_TITLE = 'LTSS & Medicaid Intelligence';
const INTELLIGENCE_SUBTITLE = 'Cross-system analytics no single program system surfaces natively: the enrollment-to-service funnel, stuck cases, program integrity, and the enterprise view.';
const COMPLIANCE_TITLE = 'Compliance & Program Integrity Signals';
const COMPLIANCE_SUBTITLE = 'CMS and Chapter 175 reporting readiness, fraud and anomaly alerts, overdue reviews, and federal compliance posture across the estate.';

export const LTSS_PAGES: Record<'journey' | 'risk', IntelligencePageProps> = {
  journey: { title: INTELLIGENCE_TITLE, subtitle: INTELLIGENCE_SUBTITLE, sections: [ACCESS, STUCK_CASES, INTEGRITY, ESTATE, MODERNIZATION] },
  risk: { title: COMPLIANCE_TITLE, subtitle: COMPLIANCE_SUBTITLE, sections: [REVIEWS, REPORTING_READINESS, ALERTS, POSTURE] },
};

export const CIO_PAGES: Record<'journey' | 'risk', IntelligencePageProps> = {
  journey: { title: INTELLIGENCE_TITLE, subtitle: INTELLIGENCE_SUBTITLE, sections: [ESTATE, MODERNIZATION, ACCESS, STUCK_CASES, INTEGRITY] },
  risk: { title: COMPLIANCE_TITLE, subtitle: COMPLIANCE_SUBTITLE, sections: [POSTURE, REPORTING_READINESS, ALERTS, REVIEWS] },
};
