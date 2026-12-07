/**
 * What the Data Sources page says is real and what is illustrative.
 * Bound in each persona's `pages.dataSourcesPanel` with `dataPosturePanel(…)`.
 */
import type { DataPosture } from '@/components/common/DataPosturePanel';

export const MDH_DATA_POSTURE: DataPosture = {
  lines: [
    'A prototype. Every system, figure and case on these pages is mock data; no constituent or provider record is shown.',
    'The headline figures follow the prototype specification: the 8,435 invited, 2,183 applied and 128 enrolled, the 640 stuck cases, 310 procedural denials, 180 overdue reviews, 420 high-risk applicants and the 23-day handoff wait.',
    'Illustrative, chosen to reconcile with those figures: the delay at each step other than the handoff, the regional split, the medium and standard risk counts, the 60-day projection, the denial reasons and the agent’s per-task counts.',
    'Case numbers are invented identifiers. No constituent is named.',
  ],
};
