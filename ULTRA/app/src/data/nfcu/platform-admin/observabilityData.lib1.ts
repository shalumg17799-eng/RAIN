/** Declarations split out of observabilityData.ts to keep it under 400 lines; behaviour unchanged. */
import { now } from '@core/clock';

export type ComponentState = 'healthy' | 'degraded' | 'failed' | 'recovering';

export type LayerId =
  | 'application_layer'
  | 'data_layer'
  | 'infrastructure_layer'
  | 'network_layer';

export interface CategoryRow {
  category: string;
  layer: LayerId;
}

export interface PlatformComponent {
  component: string;
  layer: LayerId;
  category: string;
  state: ComponentState;
  /** Metric names and count vary by category — by design, per ui_api_docs.md. */
  metrics: Record<string, number>;
  /** Display label; the API returns ids only, so the UI falls back to `component`. */
  label?: string;
  lastUpdated: string;
}

export interface ActivityEvent {
  component: string;
  message: string;
  timestamp: string;
}

/** Human-readable layer names for the gauges/labels. */
export const LAYER_LABELS: Record<LayerId, string> = {
  application_layer: 'Application',
  data_layer: 'Data',
  infrastructure_layer: 'Infrastructure',
  network_layer: 'Network',
};

/** Category → human-readable name. */
export const CATEGORY_LABELS: Record<string, string> = {
  ai_agents: 'AI Agents',
  api_services_member: 'Member API Services',
  orchestration: 'Orchestration',
  knowledge_graph: 'Knowledge Graph (KAG)',
  routing_log: 'Routing Log',
  cost_records: 'Cost Records',
  vector_store: 'Vector Store',
  slm_inference: 'SLM Inference Pool',
  model_gateway: 'Model Gateway',
  container_platform: 'Container Platform',
  frontier_egress: 'Frontier Egress',
  private_endpoints: 'Private Endpoints',
  api_gateway: 'API Gateway',
};

/** Metric key → display label + unit, so panels don't parse snake_case at render. */
export const METRIC_META: Record<string, { label: string; unit: string; max?: number }> = {
  containment_rate_percent: { label: 'Containment Rate', unit: '%', max: 100 },
  avg_response_time_ms: { label: 'Avg Response Time', unit: 'ms' },
  escalation_rate_percent: { label: 'Escalation Rate', unit: '%', max: 100 },
  frontier_task_share_percent: { label: 'Frontier Task Share', unit: '%', max: 100 },
  tasks_per_minute: { label: 'Tasks per Minute', unit: '/min' },
  response_time_ms: { label: 'Response Time', unit: 'ms' },
  error_rate_percent: { label: 'Error Rate', unit: '%', max: 100 },
  throughput_rps: { label: 'Throughput', unit: 'rps' },
  cpu_percent: { label: 'CPU Usage', unit: '%', max: 100 },
  memory_percent: { label: 'Memory Usage', unit: '%', max: 100 },
  gpu_utilization_percent: { label: 'GPU Utilization', unit: '%', max: 100 },
  inference_latency_ms: { label: 'Inference Latency', unit: 'ms' },
  queue_depth: { label: 'Queue Depth', unit: '' },
  tokens_per_second: { label: 'Tokens per Second', unit: 't/s' },
  temperature_celsius: { label: 'Temperature', unit: '°C' },
  active_connections: { label: 'Active Connections', unit: '' },
  query_latency_ms: { label: 'Query Latency', unit: 'ms' },
  replication_lag_ms: { label: 'Replication Lag', unit: 'ms' },
  cache_hit_rate_percent: { label: 'Cache Hit Rate', unit: '%', max: 100 },
  requests_per_second: { label: 'Requests per Second', unit: 'rps' },
  p95_latency_ms: { label: 'p95 Latency', unit: 'ms' },
  pii_blocked_count: { label: 'PII Blocked at Gate 1', unit: '' },
  egress_requests_per_minute: { label: 'Egress Requests', unit: '/min' },
  tls_handshake_ms: { label: 'TLS Handshake', unit: 'ms' },
  throughput_mbps: { label: 'Network Throughput', unit: 'Mbps' },
  index_size_gb: { label: 'Index Size', unit: 'GB' },
  embedding_latency_ms: { label: 'Embedding Latency', unit: 'ms' },
  pod_restarts: { label: 'Pod Restarts', unit: '' },
  node_count: { label: 'Nodes Ready', unit: '' },
};

/**
 * Metrics that are healthier when LOW (latency, errors, queues). Everything else
 * reads healthier when high. Drives sparkline tone; without it a rising error
 * rate would render as "good".
 */
export const LOWER_IS_BETTER = new Set([
  'avg_response_time_ms', 'response_time_ms', 'error_rate_percent', 'escalation_rate_percent',
  'inference_latency_ms', 'queue_depth', 'query_latency_ms', 'replication_lag_ms',
  'p95_latency_ms', 'tls_handshake_ms', 'temperature_celsius', 'cpu_percent',
  'memory_percent', 'gpu_utilization_percent', 'embedding_latency_ms', 'pod_restarts',
  'frontier_task_share_percent', 'egress_requests_per_minute',
]);

/**
 * Cumulative counters, not gauges. They only ever climb, and a line chart of a
 * monotonic counter is meaningless — these render as a value + delta instead.
 * `pii_blocked_count` is the one that matters: it's the Gate 1 tally on the
 * egress gateway, and showing it wobbling up and down would be visibly wrong to
 * the exact audience most interested in it.
 */
export const COUNTER_METRICS = new Set(['pii_blocked_count', 'pod_restarts']);

/**
 * All timestamps are offsets back from a single module-scope T0, never absolute
 * literals. Two reasons: the log renders relative times ("4m ago"), so hardcoded
 * dates rot — the Data Sources page already shows "Last sync: 2022h ago" from
 * exactly this mistake. And every component's events share one T0, so the
 * incident timeline still lines up when the presenter clicks from Card Disputes
 * to the SLM pool and says "same incident, other end".
 */
export const T0 = now();

export const minutesAgo = (m: number) => new Date(T0 - m * 60_000).toISOString();

export const BASE_TS = minutesAgo(0);
