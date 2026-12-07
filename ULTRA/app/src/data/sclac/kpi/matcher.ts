/**
 * Ask AI: typed questions. A question of one's own ("what is clearance
 * at Pasadena?", "who owns the vacancy rate?") is parsed for the measure, a
 * division or courthouse, and the intent, and answered from the generated
 * flows. Keep-out topics, individual staff detail and courthouse rankings are
 * declined before anything else is matched. Anything unparsed falls to the
 * persona's honest default, never to a near-miss answer.
 */
import { MEASURES, type PersonaKey } from './measures';
import { SITES } from './places';
import { divisionKey, otherKey, ownerKey, siteKey, valueKey } from './flows';
import { STORY_INTENTS } from './flows.cx';
import { PREFIX } from './measures';

export const loose = (t: string) => t.toLowerCase().replace(/[?.!,"“”'’]/g, '').replace(/\s+/g, ' ').trim();

/** Topics the demo stays out of (requirements, "Keep out"). */
const KEEP_OUT = /\bidea box\b|\bbudget\b|vacancy hold|hiring freeze|separation incentive|buy-?outs?\b|contract negotiation|negotiations?\b|bargaining|\bmou\b/i;
/** Individual or small-team staff detail. */
const INDIVIDUAL = /\b(which|what|name the|list the|show me the)\s+(employees?|staff( members?)?|people|person|supervisors?|managers?|interpreters?|clerks?)\s+(who|that|with|are|is|have|has|did|didnt)\b|\bby (name|employee|individual|person)\b|\bindividual (employee|staff|scores?|results?)\b|\bwho (is|are) (out of compliance|the lowest|the worst|leaving)\b|\bsmall team\b/i;
/** Labor-sensitive proposals (Nancy's rules). */
const LABOR = /\bunion\b|labor agreement|\b(change|tighten|loosen|propose|proposal|new)\b.*\b(attendance|meet and confer)\b|\b(attendance|meet and confer)\b.*\b(change|proposal|propose|should we)\b/i;
/** Rankings of courthouses. */
const RANKING = /\b(worst|weakest|lowest[- ]performing|underperform\w*|poorest|bottom)\b.*\b(courthouse|court|site|location)s?\b|\brank(ing)?\b.*\bcourthouses?\b/i;

/** Extra words people use for each measure. Names themselves always match. */
const ALIASES: Record<string, string[]> = {
  'aggregate-satisfaction': ['aggregate satisfaction', 'satisfaction rating', 'court user satisfaction', 'user satisfaction'],
  'online-self-service': ['online', 'self-service', 'self service utilization', 'online utilization'],
  'interpreter-requests-filled': ['interpreter requests', 'interpreter fill', 'requests filled', 'language access'],
  'languages-remote': ['languages', 'remote options', 'remote video', 'asl'],
  'ada-digital-accessibility': ['ada', 'digital accessibility', 'wcag', 'accessibility compliance'],
  'self-help-wait': ['self-help wait', 'self help wait', 'wait time', 'self-help'],
  'facilities-disruptions': ['facilities', 'disruption'],
  'public-trust': ['public trust', 'trust', 'confidence', 'public confidence'],
  'transparency-datasets': ['datasets', 'reports on schedule', 'published on schedule'],
  'records-requests': ['records request', 'records requests', 'rule 10.500'],
  'community-engagement': ['community engagement', 'community events', 'outreach events', 'community reach'],
  'stakeholder-satisfaction': ['stakeholder'],
  'security-staffing': ['security staffing', 'sheriff'],
  'clearance-rate': ['clearance'],
  'time-to-disposition': ['time to disposition', 'disposition', 'ttd', 'time standard'],
  'custody-case-aging': ['custody', 'case aging', 'in-custody'],
  'virtual-share': ['virtual hearings', 'held virtually', 'virtual share', 'remote hearings'],
  'virtual-gap': ['satisfaction gap', 'virtual gap'],
  'hearing-appearance': ['appearance', 'parties present'],
  'vacancy-rate': ['vacancy rate', 'vacancies', 'vacancy', 'vacant positions'],
  upskilling: ['upskilling', 'development course', 'optional training'],
  'workforce-diversity': ['diversity', 'representation'],
  'judicial-threats': ['threats', 'workplace violence', 'judicial officer'],
  'compliance-training': ['compliance training', 'mandatory training', 'compliance'],
  'total-turnover': ['turnover', 'attrition'],
  'regrettable-separation': ['regrettable', 'separations'],
  'time-role-vacant': ['time vacant', 'days vacant', 'time to fill', 'longest to fill', 'role is vacant'],
  'offer-decline': ['offer decline', 'declined offers', 'offers declined'],
  'internal-fill': ['internal fill', 'filled internally', 'promotions'],
  'tech-on-time': ['on-time delivery', 'on time delivery', 'technology project', 'epmo projects', 'project delivery'],
  'it-security': ['it security', 'cyber', 'vulnerabilit'],
  'cost-per-case': ['cost per case', 'cost efficiency', 'operating cost'],
  engagement: ['engagement score', 'engagement survey', 'engagement'],
  'requisition-referral': ['requisition', 'eligible list', 'referral time'],
  'work-location-risk': ['work location', 'risk assessment', 'location risk'],
  'students-outreach': ['students', 'student outreach'],
  'attendance-compliance': ['attendance compliance', 'attendance standard', 'attendance'],
  'meet-confer': ['meet and confer', 'meet & confer'],
  'supervisor-coaching': ['coaching', 'supervisor feedback', 'supervisor coaching'],
  'span-of-control': ['span of control', 'direct reports'],
  'cs-training-coverage': ['customer service training', 'training coverage'],
  'training-effect': ['training effect', 'effect on complaints'],
  'er-early-resolution': ['resolved early', 'early resolution', 'early intervention', 'employee relations'],
  'investigation-time': ['investigations', 'investigation'],
};

/** Longest-first [alias, measureId] list, so "regrettable separations" beats "separations". */
const MEASURE_WORDS: Array<[string, string]> = MEASURES.flatMap((m) => [[loose(m.name), m.id] as [string, string], ...(ALIASES[m.id] ?? []).map((a) => [loose(a), m.id] as [string, string])]).sort(
  (a, b) => b[0].length - a[0].length,
);

const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Each alias must start at a word boundary ("ada" is not inside "adapt"). */
const MEASURE_RES: Array<[RegExp, string]> = MEASURE_WORDS.map(([w, id]) => [new RegExp(`(^|\\W)${esc(w)}`), id]);

export function findMeasure(text: string): string | null {
  const t = loose(text);
  const hit = MEASURE_RES.find(([re]) => re.test(t));
  return hit ? hit[1] : null;
}

const DIVISION_WORDS: Array<[RegExp, string]> = [
  [/\bdivision (one|1)\b|\bcriminal\b|\btraffic\b|\bfelony\b|\bmisdemeanor\b/, 'D1'],
  [/\bdivision (two|2)\b|\bfamily\b|\bprobate\b|\bmental health\b/, 'D2'],
  [/\bdivision (three|3)\b|\bcivil\b|\bsmall claims\b|\bunlawful detainer\b/, 'D3'],
  [/\bdivision (four|4)\b|\bjuvenile\b|\bdependency\b/, 'D4'],
  [/\bdivision (five|5)\b|\bcourtroom support\b/, 'D5'],
  [/\bdivision (six|6)\b|\bjuror\b|\bjury\b|\bappeals?\b|\bappellate\b/, 'D6'],
];
export function findDivision(text: string): string | null {
  const t = loose(text);
  return DIVISION_WORDS.find(([re]) => re.test(t))?.[1] ?? null;
}

const SITE_ALIASES: Record<string, string> = {
  'long beach': 'governor-george-deukmejian-courthouse',
  deukmejian: 'governor-george-deukmejian-courthouse',
  mosk: 'stanley-mosk-courthouse',
  foltz: 'clara-shortridge-foltz-criminal-justice-center',
  'criminal justice center': 'clara-shortridge-foltz-criminal-justice-center',
  'antelope valley': 'michael-d-antonovich-antelope-valley-courthouse',
  lancaster: 'michael-d-antonovich-antelope-valley-courthouse',
  edelman: 'edmund-d-edelman-childrens-courthouse',
  mccourtney: 'alfred-j-mccourtney-juvenile-justice-center',
  'van nuys': 'van-nuys-east-courthouse',
};
const SITE_WORDS: Array<[string, string]> = [
  ...SITES.map((s) => [loose(s.name.replace(/ Courthouse$/, '')), s.id] as [string, string]),
  ...Object.entries(SITE_ALIASES),
].sort((a, b) => b[0].length - a[0].length);
export function findSite(text: string): string | null {
  const t = loose(text);
  return SITE_WORDS.find(([w]) => new RegExp(`\\b${esc(w)}\\b`).test(t))?.[1] ?? null;
}

/**
 * "Create a presentation for SET", "make me slides", "write a talk track": the
 * last turn. A request needs a verb of making (or names the SET deck or the
 * executive briefing outright), so "the presentation of the clearance rate" or
 * "what is on deck" are still questions about the data. It is tested after the
 * declines, so "make a slide on the budget" is still declined.
 */
export const DECK_INTENT =
  /\b(create|make|build|prepare|draft|generate|put together|write|give me|need)\b.*\b(presentation|slides?|deck|talk ?track|powerpoint)\b|\bset (presentation|deck|slides?)\b|\b(executive|full) briefing\b/i;

const OWNER_INTENT = /\bwho owns\b|\bowner\b|\bowned\b|\bwhere does\b|\bcome from\b|\bcomes from\b|\bsource\b|\bcalculat|\bdefin/i;

export interface MatcherInput {
  persona: PersonaKey;
  routes: Record<string, string>;
  flows: Record<string, unknown>;
}

/**
 * Free text → flowKey. Always returns a key (falling back to `__default__`),
 * so the engine's fuzzy rungs never put a near-miss answer on screen.
 */
export function makeKpiMatcher({ persona, routes, flows }: MatcherInput) {
  const looseRoutes = Object.fromEntries(Object.entries(routes).map(([k, v]) => [loose(k), v]));
  const pre = PREFIX[persona];
  const has = (k: string) => k in flows;
  return (input: string): string => {
    const t = loose(input);
    if (looseRoutes[t]) return looseRoutes[t];
    if (KEEP_OUT.test(t)) return 'decline_keepout';
    if (INDIVIDUAL.test(input)) return 'decline_individual';
    if (persona === 'nancy' && LABOR.test(t)) return 'decline_labor';
    if (RANKING.test(t)) return 'decline_ranking';
    if (DECK_INTENT.test(t) && has(`${pre}deck`)) return `${pre}deck`;

    const owner = OWNER_INTENT.test(t);
    if (/\bthis (number|measure|kpi|kri)\b/.test(t) && owner) return `${pre}owner`;

    // The connected story's turns (Oct 30 requirements), before the measure words.
    if (!owner) {
      const story = STORY_INTENTS[persona].find(([re, key]) => re.test(t) && has(key));
      if (story) return story[1];
    }

    const m = findMeasure(t);
    if (m) {
      const mine = MEASURES.find((x) => x.id === m)!.personas.includes(persona);
      if (!mine) return otherKey(m);
      if (owner) return ownerKey(m);
      const s = findSite(t);
      if (s && has(siteKey(m, s))) return siteKey(m, s);
      const d = findDivision(t.replace(loose(MEASURES.find((x) => x.id === m)!.name), ''));
      if (d && has(divisionKey(m, d))) return divisionKey(m, d);
      return valueKey(m);
    }

    if (/\bset\b|senior executive/.test(t) && /\braise\b|\bbring\b|\bbrief\b|\bmention\b/.test(t) && has(`${pre}raise_set`)) return `${pre}raise_set`;
    if (/\bnote\b|\bmemo\b|\bemail\b|\bmessage\b/.test(t) && /\bmina\b/.test(t) && has(`${pre}note`)) return `${pre}note`;
    if (/\bkris?\b|\brisk indicators?\b/.test(t)) return persona === 'cx' ? '__default__' : persona === 'jeff' ? (/\bmoved|yellow|red\b/.test(t) ? 'kj_kris_moved' : 'kj_kri_panel') : 'kn_kris';
    if (/\boff target\b|\bbelow target\b|\bmissing target\b|\bslipping\b/.test(t)) return persona === 'cx' ? 'kc_scorecard' : persona === 'jeff' ? 'kj_off_target' : 'kn_scorecard';
    if (/\bcompare\b|\bcourthouses?\b|\bsites?\b/.test(t)) return persona === 'nancy' ? (/\brisk\b/.test(t) ? 'kn_sites' : 'kn_courthouses') : persona === 'jeff' && /\bcivil\b/.test(t) ? 'kj_compare_civil' : `${pre}courthouses`;
    if (/\bdivisions?\b/.test(t)) return `${pre}division`;
    if (/\bscorecard\b|\bkpis\b|\bmeasures\b/.test(t)) return `${pre}scorecard`;
    if (persona === 'nancy' && /\bsupervisors?\b/.test(t)) return 'kn_supervisors';
    if (persona === 'nancy' && /\b(fill|hire|hiring|recruit)\w*\b/.test(t)) return 'kn_longest';
    return '__default__';
  };
}
