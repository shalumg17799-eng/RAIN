/**
 * Strategy and Transformation KPI Tracker: typed questions. Tried before the
 * Ask AI measure matcher (Jeff only), so "off track", "projects" and
 * "capacity" reach the tracker rather than a near-miss Scorecard answer. The
 * Idea Box is on the keep-out list (Oct 30 review): the KPI matcher declines it.
 */
import { GOALS, OFFICES } from './tables';

const loose = (t: string) => t.toLowerCase().replace(/[?.!,"“”'’]/g, '').replace(/\s+/g, ' ').trim();

const SUB_GOALS = new Set(GOALS.flatMap((g) => g.subGoals));

const RULES: Array<[RegExp, string]> = [
  [/\b(strategy and transformation|transformation (tracker|kpis?|tab)|kpi tracker)\b/, 'tr_open'],
  [/\b(cant|can not|cannot) you answer|\bwhat (cant|cannot) you\b|\bdata gaps?\b|\bwhat is missing from the data\b|\bblind spots?\b/, 'tr_gaps'],
  [/\bmissing (completion |target |original |the )?dates?\b|\bno (completion|original target) dates?\b|\bwithout (a )?completion date\b|\bdata completeness\b|\bcompleteness\b/, 'tr_missing_dates'],
  [/\bno priority\b|\bunranked\b|\bwithout (a )?priority\b|\bnot (yet )?prioriti[sz]ed\b|\bpriority (bucket|mix)\b|\bprioriti[sz]ed portfolio\b/, 'tr_unranked'],
  [/\bkpis?\b.*\boff ?track\b|\boff ?track\b.*\bkpis?\b|\bwhich kpis\b|\bhow are (the|my) kpis\b/, 'tr_off_track'],
  [/\bprojects?\b.*\b(off ?track|red|mandates?|general orders?)\b|\b(off ?track|red)\b.*\bprojects?\b|\bportfolio health\b/, 'tr_projects'],
  [/\bstretched\b|\bcapacity\b|\boverloaded\b|\b(three|3) or more projects\b|\bstrain\b/, 'tr_stretched'],
  [/\bagainst (our|the) plan\b|\bon time to plan\b|\bdeliver(ing)? to (our|the) plan\b|\boriginal (estimate|target)s?\b|\btargets? moved\b|\bfinish(ed)? on time\b/, 'tr_plan'],
  [/\bbenefits?\b|\bvalue realized\b|\bfurthest behind\b/, 'tr_benefits'],
  [/\badopt(ed|ion|ing)?\b|\binvolve(d)? (end )?users\b|\blaunch(es)?\b/, 'tr_adoption'],
  [/\bchange readiness\b|\bpulse\b|\bready for (the )?change\b/, 'tr_readiness'],
  [/\b(all goals|clear (the )?filters?|reset (the )?filters?|remove (the )?filters?)\b/, 'tr_goal__all'],
];

/** The tracker flowKey for a typed question, or null to fall through. */
export function matchTracker(input: string): string | null {
  const t = loose(input);
  // "Show me Goal 1 only", "filter to goal 3.2", "just EPMO". Read before `loose` drops the dot.
  const goal = input.toLowerCase().match(/\b(?:goal|fa|focus area) ?([1-5](?:\.[1-4])?)\b/);
  if (goal && /\b(show|filter|only|just|view|limit|switch)\b/.test(t)) {
    const g = goal[1];
    if (!g.includes('.') || SUB_GOALS.has(g)) return `tr_goal__${g}`;
  }
  const office = OFFICES.find((o) => new RegExp(`\\b${o.toLowerCase()}\\b`).test(t));
  if (office && /\b(show|filter|only|just|led by|view)\b/.test(t) && !/\bmissing|complet/.test(t)) return `tr_office__${office}`;
  for (const [re, key] of RULES) if (re.test(t)) return key;
  return null;
}
