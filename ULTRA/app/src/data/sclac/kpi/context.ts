/**
 * Ask AI: context figures. These are the "Read with" companions that are
 * not measures themselves, plus the workload beside the case measures. They
 * carry a value and a trend, never a target or a band, and never count as KPIs
 * ("Keep context measures out of the KPI count").
 */
import { MONTHS, path } from './bands';
import { CIVIL_CASE_AGE } from './caseTypes';
import { DIVISIONS, rng, seedOf } from './places';

export interface ContextFigure {
  id: string;
  name: string;
  /** The latest value in words. */
  latest: string;
  period: string;
  /** Optional history, oldest first, for a sparkline. */
  series?: number[];
  note?: string;
}

export const CONTEXT: ContextFigure[] = [
  {
    id: 'ctx-interpreter-volume',
    name: 'Interpreter request volume',
    latest: '18,420 requests',
    period: 'Sep 2026',
    series: path([[0, 17650], [11, 18100], [23, 18420]], 380, 21, 0),
  },
  {
    id: 'ctx-interpreter-vacancy',
    name: 'Interpreter vacancy rate',
    latest: '27% of interpreter positions vacant (94 of 354)',
    period: 'Job family view, Sep 2026',
    note: 'Requests filled dips in the months and sites where interpreter vacancy is highest.',
  },
  { id: 'ctx-items-published', name: 'Items published', latest: '146 pages and forms', period: 'Q3 2026', series: [118, 124, 131, 127, 135, 139, 142, 146] },
  { id: 'ctx-facilities-timeliness', name: 'Facilities request timeliness', latest: '88% closed on time', period: 'Sep 2026', series: path([[0, 85], [12, 87], [23, 88]], 1.2, 22, 0) },
  { id: 'ctx-count-published', name: 'Count published', latest: '16 of 17 scheduled items', period: 'Q3 2026', series: [15, 17, 16, 15, 14, 17, 19, 16] },
  { id: 'ctx-requests-fulfilled', name: 'Share of requests fulfilled', latest: '71% fulfilled in full or in part', period: 'Sep 2026', series: path([[0, 69], [12, 70], [23, 71]], 1.5, 23, 0) },
  { id: 'ctx-event-attendees', name: 'Event attendees', latest: '2,410 attendees in the quarter', period: 'Q3 2026' },
  {
    id: 'ctx-security-compliance',
    name: 'Courthouse security compliance',
    latest: '94% of required checks met',
    period: 'Sep 2026',
    series: path([[0, 93], [12, 94], [23, 94]], 0.8, 24, 0),
    note: 'Court-wide only; no post-level or courthouse detail.',
  },
  {
    id: 'ctx-civil-case-age',
    name: 'Civil case age',
    latest: `${CIVIL_CASE_AGE[23]} days median age of pending civil unlimited cases`,
    period: 'Sep 2026',
    series: CIVIL_CASE_AGE,
    note: `Up from ${CIVIL_CASE_AGE[0]} days in Oct 2024.`,
  },
  { id: 'ctx-growth-items', name: 'Engagement survey growth items', latest: '66.8% favorable', period: '2026 wave', series: [64.1, 66.8], note: '64.1% in the 2024 wave.' },
  { id: 'ctx-audit-coverage', name: 'Internal Audit training coverage', latest: '64% of units reviewed', period: 'FY 2025-26' },
  { id: 'ctx-threat-index', name: 'Threats and incidents index', latest: 'Index 82 (2025 = 100)', period: '2026 to date', note: 'Court-wide only; no incident detail.' },
  { id: 'ctx-target-changes', name: 'Target date changes', latest: '3 projects re-baselined', period: 'Q3 2026', series: [1, 2, 1, 1, 2, 0, 1, 3] },
  { id: 'ctx-security-posture', name: 'Security and data-integrity posture', latest: 'No critical finding open beyond 15 days', period: 'Sep 2026', note: 'Court-wide only; no system detail.' },
  {
    id: 'ctx-participation',
    name: 'Survey participation',
    latest: '49.6% of employees responded',
    period: '2026 wave',
    series: [52.3, 49.6],
    note: '52.3% in the 2024 wave (2,424 responses); 2,215 responses in 2026.',
  },
];

const BY_ID = new Map(CONTEXT.map((c) => [c.id, c]));
export const contextFigure = (id: string) => BY_ID.get(id) ?? null;

/** Extra context a measure's card carries beside its pair (the requirements' story patterns). */
export const EXTRA_CONTEXT: Record<string, string[]> = {
  'clearance-rate': ['ctx-civil-case-age'],
  'interpreter-requests-filled': ['ctx-interpreter-vacancy'],
  engagement: ['ctx-participation'],
};

// ─── workload: filings and pending caseload by division ────────────

/** Monthly new filings per division (thousands): dips in late December and August. */
/** By calendar month, January first. */
export const SEASON = [1.05, 1.0, 1.04, 1.01, 0.99, 1.02, 1.0, 0.86, 1.02, 1.01, 0.98, 0.82];
const FILINGS_K: Record<string, number> = { D1: 92, D2: 9.8, D3: 14.6, D4: 2.4, D5: 0, D6: 0.3 };
const PENDING_K: Record<string, number> = { D1: 168, D2: 61, D3: 118, D4: 19, D5: 0, D6: 1.1 };

/** Division Five supports courtrooms rather than hearing cases: its workload is interpreter requests. */
export const WORKLOAD_LABEL: Record<string, { filings: string; pending: string }> = {
  D5: { filings: 'Interpreter requests', pending: 'Courtroom assignments covered' },
  D6: { filings: 'Appeals filed', pending: 'Appeals pending' },
};

export function workload(divisionId: string) {
  const r = rng(seedOf(`workload-${divisionId}`));
  if (divisionId === 'D5') {
    const vol = CONTEXT[0].series as number[];
    return {
      filings: MONTHS.map((m, i) => ({ label: m.label, value: vol[i] })),
      pending: MONTHS.map((m) => ({ label: m.label, value: Math.round(2380 + (r() - 0.5) * 60) })),
    };
  }
  const f = FILINGS_K[divisionId] * 1000;
  const p = PENDING_K[divisionId] * 1000;
  // Civil pending grows as clearance falls behind; the others hold steady.
  const drift = divisionId === 'D3' ? 0.004 : 0.0005;
  return {
    filings: MONTHS.map((m, i) => ({ label: m.label, value: Math.round(f * SEASON[(9 + i) % 12] * (0.97 + r() * 0.06)) })),
    pending: MONTHS.map((m, i) => ({ label: m.label, value: Math.round(p * (1 + drift * i) * (0.99 + r() * 0.02)) })),
  };
}
export const DIVISION_IDS = DIVISIONS.map((d) => d.id);
