/**
 * Don's three priority signals (spec: Priority Signals). Each card opens the
 * turn that answers it; the full spec wording is kept in `description`.
 */
import { MODERNIZATION as M } from '../_shared/constants';
import type { MdhSignal } from '../ltss/signals';
import { CHIP } from './script';

export const CIO_SIGNALS: MdhSignal[] = [
  {
    id: 'SIG-MDH-CIO-1',
    type: 'modernization_risk',
    title: 'Modernization Risk: AWS Transform Coverage Gaps',
    severity: 'critical',
    impact: 'high',
    primary: true,
    description: `The AWS Transform assessment of the legacy Medicaid estate left ${M.transformMissed} items missing in its own run, with no provenance and no compliance, data-layout, non-COBOL, or impact analysis. On the ${M.subsystem} subsystem, Radiant agents recovered ${M.rulesRecovered} business rules and ${M.hiddenComplexities} hidden complexities the tooling missed. Modernizing on the assessment alone risks shipping a system that silently diverges from the mainframe.`,
    metric_text: `${M.transformMissed} missed · ${M.rulesRecovered} rules found`,
    affected_count: M.transformMissed,
    sources: ['AWS Transform Assessment', 'Context Engine (KAG)'],
    timestamp: 'Today, 6:20 AM',
    trend: 'Silent divergence from the mainframe',
    confidence: { score: 94, rationale: 'The missing items are counted from Transform’s own run; the recovered rules are catalogued in the KAG.', threshold: 70 },
    chip: CHIP.assessment,
  },
  {
    id: 'SIG-MDH-CIO-2',
    type: 'lock_in',
    title: 'Cloud Lock-In and Cost Exposure',
    severity: 'critical',
    impact: 'high',
    description: 'AWS Transform output targets AWS and meters once the workload runs, coupling MDH to a single cloud and an ongoing cost floor. The context layer that makes the output maintainable, the KAG, is not produced, so MDH would own neither the context nor its portability. Radiant’s Migration Factory produces a cloud-agnostic, owned KAG and a governed backlog.',
    metric_text: 'Single cloud, no owned KAG',
    sources: ['Build Configuration', 'Cost Model'],
    timestamp: 'Today, 6:20 AM',
    trend: 'An ongoing cost floor',
    confidence: { score: 90, rationale: 'Read from the Transform build configuration and the cost model.', threshold: 70 },
    chip: CHIP.lockInCost,
  },
  {
    id: 'SIG-MDH-CIO-3',
    type: 'blind_spots',
    title: 'Cross-System Operational Blind Spots',
    severity: 'warning',
    impact: 'medium',
    description: 'Operational events are not correlated across the estate: an LTSSMaryland handoff delay, an E&E batch slip, and an MCO encounter backlog surface in three separate tools. There is no portfolio view that ties a constituent-facing failure back to the system event that caused it, or that shows compliance posture across every system at once.',
    metric_text: '3 live events, 3 separate tools',
    sources: ['System Monitoring', 'LTSSMaryland', 'E&E', 'MCO encounter'],
    timestamp: 'Today, 6:20 AM',
    trend: 'No portfolio view',
    confidence: { score: 88, rationale: 'Three monitoring feeds joined on time and on the affected cases.', threshold: 70 },
    chip: CHIP.blindSpots,
  },
];
