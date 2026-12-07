/**
 * Platform Admin (Daniel Okonkwo) agent-observability data layer.
 *
 * GROUND RULE: static data now, live API later. Every component reads through a
 * getter below. Swapping a getter body to a `fetch` is the ONLY change when the
 * backend is ready — the components never change. Same contract as
 * governanceData.ts, which this file deliberately mirrors.
 *
 * The getters map 1:1 onto the documented endpoints (ui_api_docs.md):
 *   getCategories()          → GET /api/categories
 *   getComponents(filter)    → GET /api/components?category=&layer=
 *   getComponent(id)         → GET /api/components/{id}
 *   getComponentMetrics(id)  → GET /api/components/{id}/metrics    (poll 5s)
 *   getComponentActivity(id) → GET /api/components/{id}/activity   (poll 3–5s)
 *   getSystemOverview()      → DERIVED — no endpoint exists for this.
 *
 * WHAT THIS OBSERVES: the NFCU AI platform stack across the four layers, not
 * generic infrastructure. The application layer IS the contact-center AI agents;
 * the data layer is the KAG and the routing/cost stores; infrastructure is the
 * in-environment SLM pool and the model gateway; the network layer is the
 * egress path to the frontier model. That last one is the point of the page:
 * `frontier-egress-gateway` reports `pii_blocked_count` — Gate 1 as live
 * telemetry, which is what ties observability back to the sovereignty claim.
 *
 * SELF-HEALING SCOPE: agents detect, diagnose (RCA + confidence) and RECOMMEND.
 * A human approves before anything executes. The NFCU spec does not claim
 * autonomous remediation and neither does this page.
 *
 * ⚠ CROSS-SURFACE INVARIANT: the three AI agents below also appear in
 * GOVERNANCE.agents (governanceData.ts, turn 6). Their health MUST agree —
 * turn 6 'Watch' ↔ 'degraded' here. Card Disputes is the degraded one, and this
 * page is where turn 6's unexplained "Watch" gets its diagnosis.
 * observabilityData.test.ts enforces this; don't edit one surface alone.
 */

import { COMPONENTS, ACTIVITY } from './observabilityData.lib2';
import type { ActivityFixture } from './observabilityData.lib2';
import { minutesAgo, METRIC_META, COUNTER_METRICS, LAYER_LABELS } from './observabilityData.lib1';
import type { ComponentState, CategoryRow, LayerId } from './observabilityData.lib1';
export { LAYER_LABELS, CATEGORY_LABELS, METRIC_META, LOWER_IS_BETTER, COUNTER_METRICS } from './observabilityData.lib1';
export type { ComponentState, LayerId, CategoryRow, PlatformComponent, ActivityEvent } from './observabilityData.lib1';

/** Fallback for the healthy components with no incident to report. */
const STEADY_ACTIVITY: ActivityFixture[] = [
  { message: 'Health check passed — all metrics within tolerance', timestamp: minutesAgo(2) },
  { message: 'No agent intervention required', timestamp: minutesAgo(2) },
];

/**
 * State history per component (oldest → newest), for the state timeline. Only
 * components with a story deviate from steady healthy.
 */
const STATE_HISTORY: Record<string, ComponentState[]> = {
  'card-disputes-assist': ['healthy', 'healthy', 'healthy', 'healthy', 'degraded', 'degraded', 'degraded', 'degraded'],
  'slm-inference-pool-02': ['healthy', 'healthy', 'healthy', 'degraded', 'degraded', 'degraded', 'degraded', 'degraded'],
  'neo4j-kag-replica-02': ['healthy', 'healthy', 'healthy', 'healthy', 'healthy', 'degraded', 'degraded', 'degraded'],
  'context-assembler': ['healthy', 'healthy', 'failed', 'failed', 'recovering', 'recovering', 'recovering', 'recovering'],
};

/** System health trend — % healthy over the last 12 intervals. */
const HEALTH_TREND = [97.1, 97.1, 94.3, 94.3, 91.4, 91.4, 91.4, 88.6, 88.6, 88.6, 88.6, 88.6];

export interface RootCause {
  finding: string;
  /** Percent, 0–100. Shown to 1dp. */
  confidence: number;
  evidence: string[];
  /** What the RCA agent considered and eliminated — this is what makes it read
   *  as diagnosis rather than a threshold alert. */
  ruledOut: string[];
  recommendation: string;
  /** The governing rule the recommendation was checked against. */
  policy: string;
  /** `awaiting_approval` is the resting state: agents recommend, humans approve.
   *  `completed` records an action a human already approved. */
  status: 'awaiting_approval' | 'completed';
  /** Present only when status === 'completed'. */
  outcome?: string;
}

/**
 * Structured RCA per component. The event log narrates this; the RCA card
 * renders it. Both read from here so they can't tell different stories.
 */
const ROOT_CAUSES: Record<string, RootCause> = {
  'card-disputes-assist': {
    finding: 'Upstream SLM queue saturation',
    confidence: 86.0,
    evidence: [
      'slm-inference-pool-02 queue depth 47, against a baseline of 3',
      'Avg response time 2,840ms, against a baseline of 1,010ms',
      'Containment fell to 61.2%, below the 65% threshold',
    ],
    ruledOut: [
      'Model drift — accuracy within tolerance across 14 days',
      'Frontier routing — task share 8.8%, below the policy ceiling',
    ],
    recommendation: 'Scale slm-inference-pool-02 to 4 replicas',
    policy: 'DG-11 — scale-out within approved cost envelope',
    status: 'awaiting_approval',
  },
  'slm-inference-pool-02': {
    finding: 'SLM inference queue saturation',
    confidence: 91.0,
    evidence: [
      'GPU utilization 94.8%, above the 90% threshold',
      'Queue depth 47 against a capacity target of 10',
      'Throughput fell from 1,840 to 410 tokens/sec',
    ],
    ruledOut: [
      'Node failure — all 3 pool members reporting healthy',
      'Memory pressure — within limits at 88.1%',
    ],
    recommendation: 'Scale to 4 replicas',
    policy: 'DG-11 — scale-out within approved cost envelope',
    status: 'awaiting_approval',
  },
  'neo4j-kag-replica-02': {
    finding: 'Page cache eviction thrash',
    confidence: 74.0,
    evidence: [
      'Cache hit rate fell from 96.1% to 71.3%',
      'Query latency 184.6ms, above the 100ms threshold',
    ],
    ruledOut: ['Replication lag — primary in sync', 'Query plan regression — plans unchanged'],
    recommendation: 'Increase page cache to 8GB',
    policy: 'DG-11 — scale-out within approved cost envelope',
    status: 'awaiting_approval',
  },
  'context-assembler': {
    finding: 'Context window overflow',
    confidence: 88.0,
    evidence: ['Error rate peaked at 2.4%, above the 1.0% threshold', 'Failures clustered on multi-turn sessions'],
    ruledOut: ['Downstream timeout — tool router healthy'],
    recommendation: 'Restart pod with a raised truncation limit',
    policy: 'DG-09 — in-place restart, no data migration',
    status: 'completed',
    outcome: 'Approved by D. Okonkwo · restart succeeded · verification passed',
  },
};

// ─── Live simulation ────────────────────────────────────────────────────────
// Seeded, not random: a demo has to tell the same story every run. mulberry32
// keyed by component+metric+tick means values move but are reproducible, and a
// reload never invents a different platform.

function mulberry32(seed: number) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * ±`spread`% jitter around a baseline, clamped to [0, max] where known.
 *
 * Counters are special-cased: they climb monotonically from the baseline rather
 * than oscillating around it, because a cumulative tally that ticks *down* is
 * self-evidently fake — and `pii_blocked_count` is the number this audience
 * will scrutinise hardest.
 */
function jitter(baseline: number, key: string, tick: number, spread = 0.06): number {
  const metric = key.split('|')[1] ?? '';
  const meta = METRIC_META[metric];

  if (COUNTER_METRICS.has(metric)) {
    // Monotonic: a deterministic increment every few ticks, never a decrease.
    let total = baseline;
    for (let t = 1; t <= Math.max(0, tick); t += 1) {
      if (mulberry32(hash(`${key}:${t}`))() > 0.72) total += 1;
    }
    return total;
  }

  const rand = mulberry32(hash(`${key}:${tick}`))();
  const delta = (rand - 0.5) * 2 * spread * (baseline || 1);
  let value = baseline + delta;
  if (value < 0) value = 0;
  if (meta?.max != null && value > meta.max) value = meta.max;
  // Integer-valued metrics stay integers; 2dp otherwise.
  const isCount = /depth|connections|node_count/.test(metric);
  return isCount ? Math.round(value) : Math.round(value * 100) / 100;
}

/** History window a metric panel plots (oldest → newest). */
export const METRIC_WINDOW = 20;

/**
 * A metric's recent series, ending at `tick`. Derived from the same seeded
 * jitter as the live value, so the last point of the series always equals the
 * value shown on the tile — they can't drift apart.
 */
export function metricSeries(componentId: string, metric: string, baseline: number, tick: number) {
  const out: Array<{ t: number; value: number }> = [];
  for (let i = METRIC_WINDOW - 1; i >= 0; i -= 1) {
    const t = tick - i;
    out.push({ t, value: jitter(baseline, `${componentId}|${metric}`, t) });
  }
  return out;
}

// ─── Data access ────────────────────────────────────────────────────────────
// Swap the bodies below to API calls when ready. Components stay untouched.
// The `tick` argument is a simulation artifact — a live API drops it and just
// returns whatever the simulator currently reports.

export async function getCategories(): Promise<CategoryRow[]> {
  const seen = new Map<string, LayerId>();
  for (const c of COMPONENTS) if (!seen.has(c.category)) seen.set(c.category, c.layer);
  return [...seen.entries()]
    .map(([category, layer]) => ({ category, layer }))
    .sort((a, b) => a.category.localeCompare(b.category));
}

export async function getComponents(filter: { category?: string; layer?: LayerId } = {}) {
  return COMPONENTS.filter(
    (c) => (!filter.category || c.category === filter.category) && (!filter.layer || c.layer === filter.layer),
  );
}

export async function getComponent(componentId: string) {
  return COMPONENTS.find((c) => c.component === componentId) ?? null;
}

/**
 * NOTE ON `series`: the documented endpoint returns point values only — Grafana's
 * charts come from its own TSDB. A live client would keep a ring buffer of polls,
 * which means charts start empty and fill over minutes: useless for a 2-minute
 * demo. So the getter ships pre-baked history alongside the current reading, and
 * the last point of every series IS the current reading by construction (both
 * come from the same jitter call). When the real endpoint lands, this getter
 * keeps the buffer instead of computing it — the shape the components see is
 * unchanged either way.
 */
export async function getComponentMetrics(componentId: string, tick = 0) {
  const c = COMPONENTS.find((x) => x.component === componentId);
  if (!c) return null;
  const metrics: Record<string, number> = {};
  const series: Record<string, Array<{ t: number; value: number }>> = {};
  for (const [key, baseline] of Object.entries(c.metrics)) {
    metrics[key] = jitter(baseline, `${componentId}|${key}`, tick);
    series[key] = metricSeries(componentId, key, baseline, tick);
  }
  return {
    component: c.component,
    layer: c.layer,
    category: c.category,
    state: c.state,
    metrics_count: Object.keys(metrics).length,
    metrics,
    series,
  };
}

export async function getComponentActivity(componentId: string) {
  const events = ACTIVITY[componentId] ?? STEADY_ACTIVITY;
  const withComponent = events.map((e) => ({ ...e, component: componentId }));
  return { component: componentId, total_events: withComponent.length, events: withComponent };
}

/** Null for a healthy component — nothing to diagnose, so no card renders. */
export async function getRootCause(componentId: string): Promise<RootCause | null> {
  return ROOT_CAUSES[componentId] ?? null;
}

export async function getComponentStateHistory(componentId: string): Promise<ComponentState[]> {
  const c = COMPONENTS.find((x) => x.component === componentId);
  return STATE_HISTORY[componentId] ?? Array<ComponentState>(8).fill(c?.state ?? 'healthy');
}

/**
 * DERIVED, not authored. Totals, health counts and per-layer health are all
 * computed from COMPONENTS so they cannot contradict the tables below them —
 * the same discipline that keeps the cost report's rows summing to its footer.
 * observabilityData.test.ts asserts it.
 */
export async function getSystemOverview() {
  const byState = (s: ComponentState) => COMPONENTS.filter((c) => c.state === s).length;
  const layers = (Object.keys(LAYER_LABELS) as LayerId[]).map((id) => {
    const members = COMPONENTS.filter((c) => c.layer === id);
    const healthy = members.filter((c) => c.state === 'healthy').length;
    return {
      id,
      label: LAYER_LABELS[id],
      total: members.length,
      healthy,
      // Percent of this layer's components reporting healthy.
      health: members.length ? Math.round((healthy / members.length) * 1000) / 10 : 100,
    };
  });
  return {
    total: COMPONENTS.length,
    healthy: byState('healthy'),
    degraded: byState('degraded'),
    failed: byState('failed'),
    recovering: byState('recovering'),
    layers,
    trend: HEALTH_TREND,
  };
}

/**
 * The cross-surface bridge: turn 6's agent health ↔ this page's component
 * states. Exported so the test can assert the two never diverge, and so the
 * page can cite turn 6's task counts without duplicating them.
 */
export const AGENT_STATE_BRIDGE: Record<string, { turn6Health: string; componentId: string }> = {
  'Auto Loan Assist': { turn6Health: 'Healthy', componentId: 'auto-loan-assist' },
  'Mortgage Servicing': { turn6Health: 'Healthy', componentId: 'mortgage-servicing-assist' },
  'Card Disputes': { turn6Health: 'Watch', componentId: 'card-disputes-assist' },
  // CR-06 — the enterprise initiatives turn 8 added.
  'Core Banking Copilot': { turn6Health: 'Healthy', componentId: 'core-banking-copilot' },
  'Member Assistant': { turn6Health: 'Healthy', componentId: 'member-assistant' },
  'Collections Assist': { turn6Health: 'Healthy', componentId: 'collections-assist' },
};

/** turn-6 'Watch' ↔ 'degraded' here; 'Healthy' ↔ 'healthy'. */
export function turn6HealthToState(health: string): ComponentState {
  return health === 'Healthy' ? 'healthy' : 'degraded';
}
