/**
 * BSA/AML verification completion by day, as the compliance chart draws it:
 * one row per day of agent_performance.json compliance_timeline, with the
 * script-change day flagged rather than named in its label.
 */
import agentPerformance from './agent_performance.json';

export interface ComplianceDay {
  day: string;
  rate: number;
  scriptChange?: true;
}

export const complianceTimeline: ComplianceDay[] = agentPerformance.compliance_timeline.map((d) => ({
  day: d.date.replace(/\s*\(script change\)$/, ''),
  rate: d.verification_completion_rate,
  ...(d.date.includes('script change') ? { scriptChange: true as const } : {}),
}));
