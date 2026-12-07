/**
 * Eric's three priority signals (spec: Priority Signals). Each card opens the
 * turn that answers it; the full spec wording is kept in `description`.
 */
import type { Signal } from '@core/types';
import { CONVERSION_PCT, DENIALS, FUNNEL, STUCK, num } from '../_shared/constants';
import { CHIP } from './script';

export interface MdhSignal extends Signal {
  /** The chip the card asks when clicked. */
  chip: string;
}

export const LTSS_SIGNALS: MdhSignal[] = [
  {
    id: 'SIG-MDH-LTSS-1',
    type: 'enrollment_funnel',
    title: 'Enrollment Funnel Collapse: Invited to Enrolled',
    severity: 'critical',
    impact: 'high',
    primary: true,
    description: `Of ${num(FUNNEL.invited)} constituents invited to apply for LTSS last year, ${num(FUNNEL.applied)} applied and ${FUNNEL.enrolled} enrolled, a ${CONVERSION_PCT}% conversion. Tracing the drop-offs across E&E, LTSSMaryland, and the Constituent Portal shows the largest loss is between application and enrollment. The cause is coordination: cases stall in handoffs between systems with no owner, even when the constituent qualifies.`,
    metric_text: `${FUNNEL.enrolled} of ${num(FUNNEL.invited)} enrolled`,
    affected_count: FUNNEL.invited - FUNNEL.enrolled,
    sources: ['E&E', 'LTSSMaryland', 'Constituent Portal'],
    timestamp: 'Today, 6:10 AM',
    trend: 'Loss concentrates at the E&E-to-LTSSMaryland handoff',
    confidence: { score: 93, rationale: 'Funnel counts are direct from E&E and LTSSMaryland; the handoff attribution joins the two on the person.', threshold: 70 },
    chip: CHIP.funnel,
  },
  {
    id: 'SIG-MDH-LTSS-2',
    type: 'stuck_cases',
    title: 'Stuck Eligibility Cases With No Owner',
    severity: 'critical',
    impact: 'high',
    description: `${STUCK.cases} LTSS cases are eligibility-approved in E&E but have no service plan or provider assignment in LTSSMaryland after ${STUCK.days} days. No single system flags them. The constituent is covered on paper but receiving no care. The pattern concentrates where the E&E-to-LTSSMaryland handoff requires a manual step.`,
    metric_text: `${STUCK.cases} cases, ${STUCK.days}+ days`,
    affected_count: STUCK.cases,
    sources: ['E&E', 'LTSSMaryland'],
    timestamp: 'Today, 6:10 AM',
    trend: 'Covered on paper, no care',
    confidence: { score: 92, rationale: 'Approved status in E&E matched to an empty service plan in LTSSMaryland, case by case.', threshold: 70 },
    chip: CHIP.stuckNow,
  },
  {
    id: 'SIG-MDH-LTSS-3',
    type: 'procedural_denials',
    title: 'Procedural Denials and Missing Reviews',
    severity: 'warning',
    impact: 'medium',
    description: `${DENIALS.procedural} applications were denied this year for procedural reasons, missing documentation or lapsed deadlines, rather than eligibility, and ${DENIALS.overdueReviews} active cases are overdue for their required level-of-care review. Timely outreach can recover both. Today they surface only through an audit or a complaint.`,
    metric_text: `${DENIALS.procedural} denials · ${DENIALS.overdueReviews} reviews`,
    affected_count: DENIALS.procedural + DENIALS.overdueReviews,
    sources: ['E&E', 'LTSSMaryland'],
    timestamp: 'Today, 6:10 AM',
    trend: 'Recoverable with timely outreach',
    confidence: { score: 89, rationale: 'Denial reason codes from E&E; review due dates from LTSSMaryland.', threshold: 70 },
    chip: CHIP.denials,
  },
];
