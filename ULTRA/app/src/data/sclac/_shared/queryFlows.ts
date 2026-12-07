/**
 * Ask a question of your own (build spec, "The demo succeeds if…").
 *
 * The scripted scenes cover the talk track; this covers the room. Every KPI in
 * the dictionary gets generated answers — its value (across the four sample
 * courthouses and at each one), its trend, and where it comes from — written from the seed
 * by the same selectors the cards use. `matchQuery` parses free text into one of
 * those flows (ChatFlowConfig.matchUtterance). No language model is involved, so
 * every answer is checkable and the demo stays offline; anything it cannot
 * parse reaches `__default__`, which says so.
 */
import type { ChatFlow } from '@core/types';
import { BASELINE_PERIOD, COURTHOUSES, LATEST_PERIOD, type Courthouse } from './constants';
import {
  KPIS,
  courtWide,
  fmt,
  fmtTarget,
  isSeeded,
  kpi,
  monthLabel,
  rankCourthouses,
  series,
  source,
  targetStatus,
  valueAt,
} from './selectors';

export type QueryIntent = 'value' | 'trend' | 'source';
type Scope = Courthouse | 'all';

const SCOPE_SLUG: Record<Scope, string> = {
  all: 'all',
  'Stanley Mosk': 'mosk',
  'Long Beach': 'longbeach',
  Compton: 'compton',
  'Van Nuys': 'vannuys',
};
const SLUG_SCOPE = Object.fromEntries(Object.entries(SCOPE_SLUG).map(([k, v]) => [v, k])) as Record<string, Scope>;

export const queryFlowKey = (kpiId: string, intent: QueryIntent, scope: Scope = 'all') =>
  `scl_q_${kpiId}_${intent}_${SCOPE_SLUG[scope]}`;

/** Parse a generated key back into its parts (the card switchboard uses this). */
export function parseQueryFlowKey(key: string): { kpiId: string; intent: QueryIntent; scope: Scope } | null {
  const m = /^scl_q_(K\d{2})_(value|trend|source)_([a-z]+)$/.exec(key);
  if (!m) return null;
  return { kpiId: m[1], intent: m[2] as QueryIntent, scope: SLUG_SCOPE[m[3]] ?? 'all' };
}

// ─── answer text ────────────────────────────────────────────────────

/** Lower-case a KPI name for mid-sentence use, keeping proper nouns (CTS). */
export const lcName = (s: string) => (/^(CTS)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const lc = lcName;
const latestLabel = monthLabel(LATEST_PERIOD, 'long');
const baselineLabel = monthLabel(BASELINE_PERIOD, 'long');

/** "courthouse; case area; language" → "courthouse, case area and language". */
const listed = (s: string) => {
  const parts = s.split(/;\s*/).map((p) => lc(p.trim())).filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0] ?? '';
};

/** How a source's status reads mid-sentence. */
const STATUS_PHRASE: Record<string, string> = {
  Exists: 'which the Court collects today',
  Partial: 'which the Court collects only in part',
  'Access needed': 'which exists but is not shared yet',
  'Not collected': 'which the Court does not collect yet',
  Unknown: 'whose status is not yet confirmed',
};

/** "owned by …" with the registry's placeholder owners read as plain English. */
const ownerPhrase = (owner: string) => {
  if (/^to be (decided|confirmed)/i.test(owner)) return 'with its owner to be confirmed (accountable: Mina)';
  if (/^owner unknown/i.test(owner)) return `with no known owner${owner.includes('CTS') ? ' (the data is likely with CTS)' : ''}`;
  if (/^unknown/i.test(owner)) return 'with no known owner';
  return `owned by ${owner}`;
};

/** Source line for an answer that shows a figure: names the source, and labels the figure. */
function sourceLine(kpiId: string) {
  const k = kpi(kpiId);
  try {
    const s = source(k.sourceId);
    // The KPI's own status decides it: a source can exist while the KPI built on it is not measured yet.
    const label =
      k.dataStatus === 'Exists'
        ? ' The value is illustrative: the source exists, but this prototype holds no Court file.'
        : ' The value is an illustrative preview: the KPI has no Court source yet.';
    return `Source: ${s.name}, ${STATUS_PHRASE[s.status] ?? 'whose status is not yet confirmed'}.${label}`;
  } catch {
    return `Source: ${k.sourceId}.`;
  }
}

function targetSentence(kpiId: string) {
  const k = kpi(kpiId);
  if (k.target == null) return 'It has no target yet; the dictionary sets one after baseline.';
  const st = targetStatus(kpiId);
  return `The target is ${fmtTarget(kpiId)}${k.targetProvisional ? ' (provisional)' : ''}, so the preview is ${st === 'Below' ? 'below target' : 'on target'}.`;
}

/**
 * "against 56.9% in October 2025". No direction word: the values are
 * illustrative, and improving or declining is claimed only on Court data.
 */
function moveWord(kpiId: string, from: number, to: number, when: string) {
  if (to === from) return `the same as in ${when}`;
  return `against ${fmt(kpiId, from)} in ${when}`;
}

function valueText(kpiId: string, scope: Scope): string {
  const k = kpi(kpiId);
  if (!isSeeded(kpiId)) {
    let src = k.sourceId;
    try {
      const s = source(k.sourceId);
      src = `${s.sourceId} ${s.name}, ${STATUS_PHRASE[s.status] ?? 'whose status is not yet confirmed'}`;
    } catch {
      /* keep the id */
    }
    const where = scope === 'all' ? '' : ` for ${scope}`;
    return `${k.name} is in the KPI dictionary, but its values are not in today's data${where}, so I won't put a number on it. It would come from ${src}. ${targetSentence(kpiId)}`;
  }
  const cw = courtWide(kpiId) as number;
  const cwBase = courtWide(kpiId, BASELINE_PERIOD) as number;
  if (scope === 'all') {
    const by = COURTHOUSES.map((c) => `${c} ${fmt(kpiId, valueAt(kpiId, c)?.value)}`).join(', ');
    return `${k.name} is ${fmt(kpiId, cw)} across the four sample courthouses for ${latestLabel}, ${moveWord(kpiId, cwBase, cw, baselineLabel)}. ${targetSentence(kpiId)} By sample courthouse: ${by}. ${sourceLine(kpiId)}`;
  }
  const v = valueAt(kpiId, scope)?.value as number;
  const b = valueAt(kpiId, scope, BASELINE_PERIOD)?.value as number;
  const ranked = rankCourthouses(kpiId);
  const pos = ranked.findIndex((r) => r.courthouse === scope);
  const rankText = `#${ranked.length - pos} of the four sample courthouses, a prompt for discussion rather than a ranking`;
  return `${k.name} at ${scope} was ${fmt(kpiId, v)} in ${latestLabel}, ${moveWord(kpiId, b, v, baselineLabel)}. That is ${rankText}; across the sample it is ${fmt(kpiId, cw)}. ${targetSentence(kpiId)} ${sourceLine(kpiId)}`;
}

function trendText(kpiId: string, scope: Scope): string {
  const k = kpi(kpiId);
  if (!isSeeded(kpiId)) return valueText(kpiId, scope);
  const pts = series(kpiId, scope === 'all' ? undefined : scope).filter((p) => p.value != null) as Array<{ period: string; value: number }>;
  const first = pts[0];
  const last = pts[pts.length - 1];
  const n = pts.length;
  const per = (last.value - first.value) / Math.max(1, n - 1);
  const quarterly = k.frequency === 'Quarterly';
  const step = k.unit === '%' ? `${Math.abs(per * 100).toFixed(1)} points` : k.unit === 'Minutes' ? `${Math.abs(per).toFixed(1)} minutes` : Math.abs(per).toFixed(2);
  const where = scope === 'all' ? 'across the four sample courthouses' : `at ${scope}`;
  const cadence = quarterly ? `across ${n} quarterly audits` : `over the last ${n} months`;
  return `As an illustrative trend, ${lc(k.name)} ${where} went from ${fmt(kpiId, first.value)} in ${monthLabel(first.period, 'long')} to ${fmt(kpiId, last.value)} in ${monthLabel(last.period, 'long')} ${cadence}, about ${step} a ${quarterly ? 'quarter' : 'month'}. No direction is claimed until the values are Court data. ${targetSentence(kpiId)} ${sourceLine(kpiId)}`;
}

function sourceText(kpiId: string): string {
  const k = kpi(kpiId);
  const calc = lc(k.calculation).replace(/\s\/\s/g, ' divided by ');
  const bench = k.benchmarkSource ?? '';
  const parts = [
    `${k.name}: ${lc(k.definition.replace(/\.$/, ''))}.`,
    `It is calculated as ${calc}, ${k.frequency.toLowerCase()}, by ${listed(k.grain)}.`,
    k.target != null
      ? `The target is ${fmtTarget(kpiId)}${bench ? `; benchmark: ${bench.replace(/\.$/, '')}` : ''}.`
      : /context measure/i.test(bench)
        ? 'It is a context measure, with no target.'
        : 'It has no target yet; the dictionary sets one after baseline.',
  ];
  try {
    const s = source(k.sourceId);
    parts.push(`Its source is ${s.name} (${s.department}), ${ownerPhrase(s.owner)}, ${STATUS_PHRASE[s.status] ?? 'whose status is not yet confirmed'}.`);
  } catch {
    parts.push(`Its source is ${k.sourceId}.`);
  }
  if (k.kri) parts.push(`It is paired with ${lc(k.kri)} in the risk register.`);
  return parts.join(' ');
}

// ─── flows ──────────────────────────────────────────────────────────

/**
 * Follow-ups stay on the KPI, so they resolve the same way for every persona:
 * where it comes from, how it has trended, and the sample courthouse with the
 * lowest preview value.
 */
const chipsFor = (kpiId: string, intent: QueryIntent, scope: Scope): string[] => {
  const nm = lc(kpi(kpiId).name);
  const out: string[] = [];
  if (intent !== 'source') out.push(`Where does ${nm} come from?`);
  if (isSeeded(kpiId)) {
    if (intent !== 'trend') out.push(`How has ${nm} trended?`);
    const weakest = rankCourthouses(kpiId)[0]?.courthouse;
    if (weakest && scope !== weakest) out.push(`What is ${nm} at ${weakest}?`);
  } else if (intent === 'source') {
    out.push(`What is ${nm}?`);
  }
  return out.slice(0, 3);
};

const sourcesUsed = (kpiId: string, intent: QueryIntent) => {
  const k = kpi(kpiId);
  return intent === 'source' ? ['KPI dictionary', `${k.sourceId} source registry`] : ['KPI values (Seed_KPI_Values)', 'KPI dictionary', k.sourceId];
};

function flow(kpiId: string, intent: QueryIntent, scope: Scope): ChatFlow {
  const text = intent === 'source' ? sourceText(kpiId) : intent === 'trend' ? trendText(kpiId, scope) : valueText(kpiId, scope);
  return {
    ai_message: text,
    data_sources_used: sourcesUsed(kpiId, intent),
    suggested_chips: chipsFor(kpiId, intent, scope),
    capability: intent === 'source' ? 'Friction Observability' : 'Converged Conversation',
  };
}

/** Every generated flow, keyed by `queryFlowKey`. */
export function buildQueryFlows(): Record<string, ChatFlow> {
  const out: Record<string, ChatFlow> = {};
  for (const k of KPIS) {
    out[queryFlowKey(k.kpiId, 'source')] = flow(k.kpiId, 'source', 'all');
    out[queryFlowKey(k.kpiId, 'value')] = flow(k.kpiId, 'value', 'all');
    if (isSeeded(k.kpiId)) {
      out[queryFlowKey(k.kpiId, 'trend')] = flow(k.kpiId, 'trend', 'all');
      for (const c of COURTHOUSES) {
        out[queryFlowKey(k.kpiId, 'value', c)] = flow(k.kpiId, 'value', c);
        out[queryFlowKey(k.kpiId, 'trend', c)] = flow(k.kpiId, 'trend', c);
      }
    }
  }
  return out;
}

// ─── parsing ────────────────────────────────────────────────────────

const norm = (t: string) =>
  t
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9%' -]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Extra ways people name the KPIs the demo is about. Matched as whole phrases. */
const EXTRA_ALIASES: Record<string, string[]> = {
  K03: ['access index', 'access score'],
  K05: ['next step clarity', 'next steps clarity', 'clarity', 'know what to do next', 'know what happens next'],
  K06: ['satisfaction', 'post visit satisfaction'],
  K11: ['filing rejection', 'filing rejections', 'rejection rate', 'rejected filings', 'rejections'],
  K12: ['self help wait', 'wait time', 'wait times', 'waiting time', 'how long people wait'],
  K15: ['appearance rate', 'hearing appearance', 'failure to appear', 'show up rate'],
  K19: ['information accuracy', 'public information', 'posted information'],
  K28: ['engagement index', 'employee engagement', 'engagement survey'],
  K40: ['interpreter requests', 'interpreter', 'language access on time'],
  K32: ['feedback review rate', 'review rate', 'feedback review'],
  K33: ['loop closure', 'closure rate'],
  K34: ['signal volume'],
};

const ALIASES: Array<{ phrase: string; kpiId: string }> = KPIS.flatMap((k) => [
  { phrase: norm(k.name), kpiId: k.kpiId },
  { phrase: k.kpiId.toLowerCase(), kpiId: k.kpiId },
  ...(EXTRA_ALIASES[k.kpiId] ?? []).map((p) => ({ phrase: norm(p), kpiId: k.kpiId })),
]).sort((a, b) => b.phrase.length - a.phrase.length);

const COURTHOUSE_ALIASES: Array<[RegExp, Courthouse]> = [
  [/\b(stanley )?mosk\b/, 'Stanley Mosk'],
  [/\blong beach\b/, 'Long Beach'],
  [/\bcompton\b/, 'Compton'],
  [/\bvan nuys\b/, 'Van Nuys'],
];

const hasPhrase = (text: string, phrase: string) => new RegExp(`(^| )${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( |$)`).test(text);

export function findKpi(text: string): string | null {
  const t = norm(text);
  return ALIASES.find((a) => hasPhrase(t, a.phrase))?.kpiId ?? null;
}

export function findCourthouse(text: string): Courthouse | null {
  const t = norm(text);
  return COURTHOUSE_ALIASES.find(([re]) => re.test(t))?.[1] ?? null;
}

export function findIntent(text: string): QueryIntent | null {
  const t = norm(text);
  if (/where (does|did|do) .*(come from)|how (do|is|are) .*(measure|calculat)|how do you measure|definition|defined|what is the source|source of|where is .* from|who owns/.test(t)) return 'source';
  if (/trend|over time|month by month|history|changed|improv|getting better|getting worse|since last/.test(t)) return 'trend';
  return null;
}

export type ScenePattern = [RegExp, string];

/**
 * Build a persona's free-text matcher. Order matters:
 *   1. `overrides`: phrasings that must reach a scripted turn even though they
 *      name a KPI (Jeff's "where does next-step clarity come from?");
 *   2. a KPI named with a courthouse or a source/trend intent → generated answer;
 *   3. a scene phrasing → the scripted turn;
 *   4. a KPI named on its own → its value across the sample.
 */
export function makeMatcher({ overrides = [], scenes = [] }: { overrides?: ScenePattern[]; scenes?: ScenePattern[] }) {
  return function matchQuery(input: string): string | null {
    if (!input) return null;
    const t = norm(input);
    const hit = overrides.find(([re]) => re.test(t));
    if (hit) return hit[1];
    const kpiId = findKpi(input);
    const court = findCourthouse(input);
    const intent = findIntent(input);
    if (kpiId && (court || intent)) {
      const i = intent ?? 'value';
      if (i === 'source') return queryFlowKey(kpiId, 'source');
      if (!isSeeded(kpiId)) return queryFlowKey(kpiId, 'value');
      return queryFlowKey(kpiId, i, court ?? 'all');
    }
    const scene = scenes.find(([re]) => re.test(t));
    if (scene) return scene[1];
    if (kpiId) return queryFlowKey(kpiId, 'value');
    return null;
  };
}
