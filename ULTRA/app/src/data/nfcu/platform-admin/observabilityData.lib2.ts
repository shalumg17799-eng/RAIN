/** Declarations split out of observabilityData.ts to keep it under 400 lines; behaviour unchanged. */
import { BASE_TS, minutesAgo } from './observabilityData.lib1';
import type { PlatformComponent, ActivityEvent } from './observabilityData.lib1';

/**
 * The platform. `metrics` here are the BASELINE values — getComponentMetrics()
 * jitters them per tick so the page reads as live. States are authored, never
 * random: a demo must show the same story every time it's run.
 */
export const COMPONENTS: PlatformComponent[] = [
  // ─── application_layer · ai_agents ────────────────────────────────────────
  // These three mirror GOVERNANCE.agents (turn 6). Health must agree — see the
  // invariant note at the top of this file.
  {
    component: 'auto-loan-assist', label: 'Auto Loan Assist',
    layer: 'application_layer', category: 'ai_agents', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { containment_rate_percent: 78.4, avg_response_time_ms: 940, escalation_rate_percent: 21.6, frontier_task_share_percent: 11.2, tasks_per_minute: 6.8 },
  },
  {
    component: 'mortgage-servicing-assist', label: 'Mortgage Servicing',
    layer: 'application_layer', category: 'ai_agents', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { containment_rate_percent: 74.1, avg_response_time_ms: 1120, escalation_rate_percent: 25.9, frontier_task_share_percent: 13.4, tasks_per_minute: 5.9 },
  },
  {
    // The narrative subject. Turn 6 says "Watch" and never explains why; the
    // event log on this component is where it gets diagnosed.
    component: 'card-disputes-assist', label: 'Card Disputes',
    layer: 'application_layer', category: 'ai_agents', state: 'degraded',
    lastUpdated: BASE_TS,
    metrics: { containment_rate_percent: 61.2, avg_response_time_ms: 2840, escalation_rate_percent: 38.8, frontier_task_share_percent: 8.8, tasks_per_minute: 3.1 },
  },
  {
    component: 'member-servicing-assist', label: 'Member Servicing',
    layer: 'application_layer', category: 'ai_agents', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { containment_rate_percent: 81.6, avg_response_time_ms: 870, escalation_rate_percent: 18.4, frontier_task_share_percent: 9.6, tasks_per_minute: 8.2 },
  },
  {
    component: 'fraud-triage-assist', label: 'Fraud Triage',
    layer: 'application_layer', category: 'ai_agents', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { containment_rate_percent: 69.8, avg_response_time_ms: 1340, escalation_rate_percent: 30.2, frontier_task_share_percent: 16.1, tasks_per_minute: 4.4 },
  },
  {
    component: 'collections-assist', label: 'Collections Assist',
    layer: 'application_layer', category: 'ai_agents', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { containment_rate_percent: 72.3, avg_response_time_ms: 1010, escalation_rate_percent: 27.7, frontier_task_share_percent: 10.4, tasks_per_minute: 3.8 },
  },
  // CR-06: the enterprise reframe. These two are the non-contact-center agents
  // turn 8 now reports, so the page and the turn describe the same estate. They
  // also prove the "one layer, many foundries" point on the platform view —
  // Core Banking runs on Backbase AI, Member Assistant on Anthropic, and both
  // sit in the same application layer as the Copilot Studio agents.
  {
    component: 'core-banking-copilot', label: 'Core Banking Copilot',
    layer: 'application_layer', category: 'ai_agents', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { containment_rate_percent: 70.4, avg_response_time_ms: 1180, escalation_rate_percent: 29.6, frontier_task_share_percent: 10.6, tasks_per_minute: 2.9 },
  },
  {
    component: 'member-assistant', label: 'Member Assistant',
    layer: 'application_layer', category: 'ai_agents', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { containment_rate_percent: 83.1, avg_response_time_ms: 820, escalation_rate_percent: 16.9, frontier_task_share_percent: 11.7, tasks_per_minute: 5.6 },
  },

  // ─── application_layer · api_services_member ──────────────────────────────
  {
    component: 'member-profile-api', label: 'Member Profile API',
    layer: 'application_layer', category: 'api_services_member', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { response_time_ms: 84, error_rate_percent: 0.2, throughput_rps: 142.6, cpu_percent: 34.1, memory_percent: 51.8 },
  },
  {
    component: 'account-summary-api', label: 'Account Summary API',
    layer: 'application_layer', category: 'api_services_member', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { response_time_ms: 112, error_rate_percent: 0.4, throughput_rps: 98.3, cpu_percent: 41.7, memory_percent: 58.2 },
  },
  {
    component: 'auth-api', label: 'Authentication API',
    layer: 'application_layer', category: 'api_services_member', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { response_time_ms: 46, error_rate_percent: 0.1, throughput_rps: 210.4, cpu_percent: 28.9, memory_percent: 44.3 },
  },

  // ─── application_layer · orchestration ────────────────────────────────────
  {
    component: 'turn-orchestrator', label: 'Turn Orchestrator',
    layer: 'application_layer', category: 'orchestration', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { response_time_ms: 62, error_rate_percent: 0.3, throughput_rps: 74.2, cpu_percent: 46.8, memory_percent: 62.1 },
  },
  {
    component: 'tool-router', label: 'Tool Router',
    layer: 'application_layer', category: 'orchestration', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { response_time_ms: 38, error_rate_percent: 0.2, throughput_rps: 88.7, cpu_percent: 32.4, memory_percent: 47.9 },
  },
  {
    component: 'context-assembler', label: 'Context Assembler',
    layer: 'application_layer', category: 'orchestration', state: 'recovering',
    lastUpdated: BASE_TS,
    metrics: { response_time_ms: 240, error_rate_percent: 1.8, throughput_rps: 52.1, cpu_percent: 68.3, memory_percent: 74.6 },
  },

  // ─── data_layer · knowledge_graph ─────────────────────────────────────────
  {
    component: 'neo4j-kag-primary', label: 'Neo4j KAG — Primary',
    layer: 'data_layer', category: 'knowledge_graph', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 42.6, memory_percent: 61.4, active_connections: 84, query_latency_ms: 24.8, cache_hit_rate_percent: 94.2 },
  },
  {
    component: 'neo4j-kag-replica-01', label: 'Neo4j KAG — Replica 01',
    layer: 'data_layer', category: 'knowledge_graph', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 28.3, memory_percent: 54.1, active_connections: 41, query_latency_ms: 19.2, cache_hit_rate_percent: 96.1 },
  },
  {
    component: 'neo4j-kag-replica-02', label: 'Neo4j KAG — Replica 02',
    layer: 'data_layer', category: 'knowledge_graph', state: 'degraded',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 79.4, memory_percent: 86.2, active_connections: 118, query_latency_ms: 184.6, cache_hit_rate_percent: 71.3 },
  },

  // ─── data_layer · routing_log ─────────────────────────────────────────────
  {
    component: 'pg-routing-log-primary', label: 'Routing Log — Primary',
    layer: 'data_layer', category: 'routing_log', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 38.1, memory_percent: 57.9, active_connections: 96, query_latency_ms: 12.4, replication_lag_ms: 18 },
  },
  {
    component: 'pg-routing-log-replica', label: 'Routing Log — Replica',
    layer: 'data_layer', category: 'routing_log', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 24.7, memory_percent: 48.3, active_connections: 34, query_latency_ms: 9.8, replication_lag_ms: 42 },
  },

  // ─── data_layer · cost_records ────────────────────────────────────────────
  {
    component: 'pg-litellm-cost', label: 'LiteLLM Cost Records',
    layer: 'data_layer', category: 'cost_records', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 19.6, memory_percent: 41.2, active_connections: 22, query_latency_ms: 8.1, replication_lag_ms: 12 },
  },

  // ─── data_layer · vector_store ────────────────────────────────────────────
  {
    component: 'vector-index-policy-docs', label: 'Policy Docs Index',
    layer: 'data_layer', category: 'vector_store', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 33.4, memory_percent: 66.8, query_latency_ms: 31.2, index_size_gb: 18.4, embedding_latency_ms: 42.6 },
  },
  {
    component: 'vector-index-transcripts', label: 'Transcript Index',
    layer: 'data_layer', category: 'vector_store', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 47.2, memory_percent: 72.1, query_latency_ms: 48.9, index_size_gb: 64.2, embedding_latency_ms: 58.3 },
  },

  // ─── infrastructure_layer · slm_inference ─────────────────────────────────
  {
    component: 'slm-inference-pool-01', label: 'SLM Inference Pool 01',
    layer: 'infrastructure_layer', category: 'slm_inference', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { gpu_utilization_percent: 64.2, memory_percent: 58.4, inference_latency_ms: 182, queue_depth: 3, tokens_per_second: 1840, temperature_celsius: 68.4 },
  },
  {
    // The upstream cause of Card Disputes degrading — queue saturation here is
    // what the RCA on that agent points to. The two event logs corroborate.
    component: 'slm-inference-pool-02', label: 'SLM Inference Pool 02',
    layer: 'infrastructure_layer', category: 'slm_inference', state: 'degraded',
    lastUpdated: BASE_TS,
    metrics: { gpu_utilization_percent: 94.8, memory_percent: 88.1, inference_latency_ms: 2140, queue_depth: 47, tokens_per_second: 410, temperature_celsius: 84.2 },
  },
  {
    component: 'slm-inference-pool-03', label: 'SLM Inference Pool 03',
    layer: 'infrastructure_layer', category: 'slm_inference', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { gpu_utilization_percent: 58.6, memory_percent: 52.3, inference_latency_ms: 164, queue_depth: 2, tokens_per_second: 1920, temperature_celsius: 65.1 },
  },

  // ─── infrastructure_layer · model_gateway ─────────────────────────────────
  {
    component: 'litellm-gateway-01', label: 'LiteLLM Gateway 01',
    layer: 'infrastructure_layer', category: 'model_gateway', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { requests_per_second: 48.2, p95_latency_ms: 218, error_rate_percent: 0.3, cpu_percent: 44.6, memory_percent: 56.2 },
  },
  {
    component: 'litellm-gateway-02', label: 'LiteLLM Gateway 02',
    layer: 'infrastructure_layer', category: 'model_gateway', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { requests_per_second: 51.7, p95_latency_ms: 204, error_rate_percent: 0.2, cpu_percent: 47.1, memory_percent: 58.9 },
  },

  // ─── infrastructure_layer · container_platform ────────────────────────────
  {
    component: 'aks-node-pool-ai', label: 'AKS Node Pool — AI',
    layer: 'infrastructure_layer', category: 'container_platform', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 62.4, memory_percent: 68.1, pod_restarts: 2, node_count: 12 },
  },
  {
    component: 'aks-node-pool-data', label: 'AKS Node Pool — Data',
    layer: 'infrastructure_layer', category: 'container_platform', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { cpu_percent: 48.7, memory_percent: 59.3, pod_restarts: 0, node_count: 8 },
  },

  // ─── network_layer · frontier_egress ──────────────────────────────────────
  {
    // THE component. `pii_blocked_count` is Gate 1 rendered as telemetry — the
    // sovereignty claim ("0 PII to frontier") observable in real time. If this
    // ever reads healthy while PII escapes, the demo's whole claim breaks.
    component: 'frontier-egress-gateway', label: 'Frontier Egress Gateway',
    layer: 'network_layer', category: 'frontier_egress', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { pii_blocked_count: 34, egress_requests_per_minute: 8.4, p95_latency_ms: 642, tls_handshake_ms: 48, throughput_mbps: 12.6 },
  },
  {
    component: 'egress-policy-enforcer', label: 'Egress Policy Enforcer',
    layer: 'network_layer', category: 'frontier_egress', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { pii_blocked_count: 34, egress_requests_per_minute: 8.4, p95_latency_ms: 12, tls_handshake_ms: 0, throughput_mbps: 12.6 },
  },

  // ─── network_layer · private_endpoints ────────────────────────────────────
  {
    component: 'azure-pe-openai', label: 'Private Endpoint — Azure OpenAI',
    layer: 'network_layer', category: 'private_endpoints', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { p95_latency_ms: 18, tls_handshake_ms: 22, throughput_mbps: 48.2, error_rate_percent: 0.0 },
  },
  {
    component: 'azure-pe-storage', label: 'Private Endpoint — Storage',
    layer: 'network_layer', category: 'private_endpoints', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { p95_latency_ms: 12, tls_handshake_ms: 16, throughput_mbps: 128.6, error_rate_percent: 0.0 },
  },
  {
    component: 'azure-pe-neo4j', label: 'Private Endpoint — Neo4j',
    layer: 'network_layer', category: 'private_endpoints', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { p95_latency_ms: 9, tls_handshake_ms: 14, throughput_mbps: 64.1, error_rate_percent: 0.0 },
  },

  // ─── network_layer · api_gateway ──────────────────────────────────────────
  {
    component: 'apim-contact-center', label: 'APIM — Contact Center',
    layer: 'network_layer', category: 'api_gateway', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { requests_per_second: 184.2, p95_latency_ms: 62, error_rate_percent: 0.4, throughput_mbps: 96.4 },
  },
  {
    component: 'apim-member-portal', label: 'APIM — Member Portal',
    layer: 'network_layer', category: 'api_gateway', state: 'healthy',
    lastUpdated: BASE_TS,
    metrics: { requests_per_second: 96.8, p95_latency_ms: 74, error_rate_percent: 0.6, throughput_mbps: 52.8 },
  },
];

/**
 * Per-component agent activity. Chronological, oldest → newest (the UI reverses).
 *
 * The remediation arc stops at "awaiting approval" → "approved by D. Okonkwo"
 * → "completed". Agents never execute unattended; that's a deliberate scope
 * line, not an omission.
 */
// `component` is stamped on by the getter, so the fixture doesn't repeat the id
// on all ~50 rows.
export type ActivityFixture = Omit<ActivityEvent, 'component'>;

export const ACTIVITY: Record<string, ActivityFixture[]> = {
  'card-disputes-assist': [
    { message: 'Containment rate crossed lower threshold (65%) — 61.2%', timestamp: minutesAgo(30) },
    { message: 'State changed to DEGRADED', timestamp: minutesAgo(30) },
    { message: 'Orchestrator opened investigation INV-4471', timestamp: minutesAgo(30) },
    { message: 'RCA Agent: correlating with upstream dependencies', timestamp: minutesAgo(29) },
    { message: 'RCA Result: upstream_slm_queue_saturation, Confidence: 86.0%', timestamp: minutesAgo(29) },
    { message: 'Contributing signal: slm-inference-pool-02 queue depth 47 (baseline 3)', timestamp: minutesAgo(29) },
    { message: 'Contributing signal: avg response time 2840ms (baseline 1010ms)', timestamp: minutesAgo(29) },
    { message: 'Ruled out: model drift — accuracy within tolerance over 14d', timestamp: minutesAgo(29) },
    { message: 'Ruled out: frontier routing — task share 8.8%, below policy ceiling', timestamp: minutesAgo(29) },
    { message: 'Recommended action: scale slm-inference-pool-02 to 4 replicas — awaiting approval', timestamp: minutesAgo(28) },
    { message: 'Notified: D. Okonkwo (AI Governance Admin)', timestamp: minutesAgo(28) },
    { message: 'Gate 1 verified during incident: 0 PII fields routed to frontier', timestamp: minutesAgo(28) },
    { message: 'Awaiting human approval — no action executed', timestamp: minutesAgo(1) },
  ],
  'slm-inference-pool-02': [
    { message: 'GPU utilization crossed upper threshold (90%) — 94.8%', timestamp: minutesAgo(34) },
    { message: 'Queue depth 47 exceeds capacity target of 10', timestamp: minutesAgo(34) },
    { message: 'State changed to DEGRADED', timestamp: minutesAgo(34) },
    { message: 'RCA Agent: analyzing inference workload distribution', timestamp: minutesAgo(33) },
    { message: 'RCA Result: slm_inference_queue_saturation, Confidence: 91.0%', timestamp: minutesAgo(33) },
    { message: 'Contributing signal: card disputes batch re-scoring started', timestamp: minutesAgo(33) },
    { message: 'Contributing signal: tokens/sec fell 1840 → 410', timestamp: minutesAgo(33) },
    { message: 'Downstream impact: card-disputes-assist DEGRADED', timestamp: minutesAgo(33) },
    { message: 'Recommended action: scale to 4 replicas — awaiting approval', timestamp: minutesAgo(32) },
    { message: 'Policy check: scale-out within approved cost envelope (DG-11)', timestamp: minutesAgo(32) },
    { message: 'Awaiting human approval — no action executed', timestamp: minutesAgo(1) },
  ],
  'neo4j-kag-replica-02': [
    { message: 'Query latency crossed upper threshold (100ms) — 184.6ms', timestamp: minutesAgo(21) },
    { message: 'State changed to DEGRADED', timestamp: minutesAgo(21) },
    { message: 'RCA Agent: analyzing query plan and cache behaviour', timestamp: minutesAgo(20) },
    { message: 'RCA Result: cache_eviction_thrash, Confidence: 74.0%', timestamp: minutesAgo(20) },
    { message: 'Contributing signal: cache hit rate fell 96.1% → 71.3%', timestamp: minutesAgo(20) },
    { message: 'Recommended action: increase page cache to 8GB — awaiting approval', timestamp: minutesAgo(20) },
    { message: 'Read traffic shifted to neo4j-kag-replica-01 — no member impact', timestamp: minutesAgo(20) },
    { message: 'Awaiting human approval — no action executed', timestamp: minutesAgo(1) },
  ],
  'context-assembler': [
    { message: 'Error rate crossed upper threshold (1.0%) — 2.4%', timestamp: minutesAgo(51) },
    { message: 'State changed to FAILED', timestamp: minutesAgo(51) },
    { message: 'RCA Agent: analyzing failure signature', timestamp: minutesAgo(51) },
    { message: 'RCA Result: context_window_overflow, Confidence: 88.0%', timestamp: minutesAgo(50) },
    { message: 'Recommended action: restart pod with raised truncation limit — awaiting approval', timestamp: minutesAgo(50) },
    { message: 'Action approved by D. Okonkwo', timestamp: minutesAgo(47) },
    { message: 'Starting action: restart pod context-assembler', timestamp: minutesAgo(47) },
    { message: 'Action completed: restart pod — SUCCESS', timestamp: minutesAgo(46) },
    { message: 'State changed to RECOVERING', timestamp: minutesAgo(46) },
    { message: 'Verification: error rate 1.8% and falling — monitoring for 60s', timestamp: minutesAgo(46) },
    { message: 'Verification passed: error rate within tolerance', timestamp: minutesAgo(45) },
  ],
  'frontier-egress-gateway': [
    { message: 'Gate 1 blocked frontier egress: PII detected in field member_ssn (DG-07)', timestamp: minutesAgo(27) },
    { message: 'Task rerouted to in-environment SLM — no egress', timestamp: minutesAgo(27) },
    { message: 'Gate 1 blocked frontier egress: PII detected in field account_number (DG-07)', timestamp: minutesAgo(22) },
    { message: 'Task rerouted to in-environment SLM — no egress', timestamp: minutesAgo(22) },
    { message: 'Gate 2 allowed: spike analysis — non-PII signals only, frontier eligible', timestamp: minutesAgo(17) },
    { message: 'Egress permitted to Claude Sonnet (Azure) — 0 PII fields in payload', timestamp: minutesAgo(17) },
    { message: 'Gate 1 blocked frontier egress: PII detected in field member_dob (DG-07)', timestamp: minutesAgo(10) },
    { message: 'Task rerouted to in-environment SLM — no egress', timestamp: minutesAgo(10) },
    { message: 'Daily assertion: 34 PII blocks, 0 PII fields egressed', timestamp: minutesAgo(2) },
  ],
};
