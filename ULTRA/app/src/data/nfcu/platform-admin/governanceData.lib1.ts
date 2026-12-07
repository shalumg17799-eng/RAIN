/** Declarations split out of governanceData.ts to keep it under 400 lines; behaviour unchanged. */


/**
 * Platform Admin (Daniel Okonkwo) governance data layer.
 *
 * GROUND RULE: static data now, live API later. Every component reads through a
 * getter below. Swapping a getter body to a `fetch` is the ONLY change when the
 * backend is ready — the components never change.
 *
 * Source of truth: NFCU_CCaaS_Prototype_Spec.docx (Daniel Okonkwo). The build
 * companion (Ultra_PlatformAdmin_GenUI_Components.md) supplies these fixtures.
 * Where they disagree, the spec wins.
 *
 * The routing model (per NFCU_Demo_Routing_Logic_Note.docx) — two gates:
 *   Gate 1 "safe to send":  any field carrying PII stays in the SLM. Hard constraint.
 *   Gate 2 "worth sending": SLM is the default; a TASK escalates to the frontier
 *                           model only when it needs reasoning/generation the SLM
 *                           cannot do reliably. "Public" is eligibility, not a trigger.
 * => Fields never route to the frontier. TASKS do. Every field row reads SLM.
 */
export interface FieldLedgerRow {
  field: string;
  sensitivity: 'PII' | 'Sensitive-Internal' | 'Public';
  model: 'SLM';
  reason: string;
}

export interface CostRow {
  task: string;
  complexity: string;
  model: 'SLM' | 'Frontier';
  piiToFrontier: number;
  cost: number;
  /** Why this task justified the frontier model (frontier rows only). */
  justification?: string;
}

/** Turn 2 — Field Sovereignty Ledger. Every field on the SLM; frontier runs one task. */
export const FIELD_LEDGER = {
  badge: '0 PII to frontier',
  fields: [
    { field: 'Member SSN', sensitivity: 'PII', model: 'SLM', reason: 'PII (DG-07) — kept in-environment' },
    { field: 'Account Number', sensitivity: 'PII', model: 'SLM', reason: 'Financial account data (DG-07) — kept in-environment' },
    { field: 'Account Balance', sensitivity: 'PII', model: 'SLM', reason: 'Member financial data (DG-07) — kept in-environment' },
    { field: 'Member Name', sensitivity: 'PII', model: 'SLM', reason: 'Personally identifiable (DG-02) — kept in-environment' },
    { field: 'Current Auto Loan Rate', sensitivity: 'Sensitive-Internal', model: 'SLM', reason: 'Member-specific financial term (DG-04) — kept in-environment' },
    { field: 'Promotional Rate (2.9%)', sensitivity: 'Public', model: 'SLM', reason: 'Public, SLM sufficient — no frontier task needed' },
    { field: 'Payment Estimate Formula', sensitivity: 'Public', model: 'SLM', reason: 'Deterministic calculation — no frontier task needed' },
  ] as FieldLedgerRow[],
  // The frontier model never processes a field. It runs one task on non-PII inputs.
  frontierTask: {
    task: 'Spike analysis and recommendation',
    model: 'Frontier (Claude Sonnet)',
    inputs: 'Non-PII signals: queue depth, service level, promo correlation',
    pii: 0,
  },
};

/**
 * Turn 4 — the two-gate routing flowchart (Mermaid v11).
 *
 * Shapes carry meaning: stadium/terminator = start & ends, diamonds = decision
 * gates. Each node is tagged with a role class (:::entry / :::gate / :::local /
 * :::frontier); RoutingDiagram appends the matching classDefs at render time so
 * the colors stay brand-token driven. Node ids map to ROUTING_NODE_META below.
 */
export const ROUTING_MERMAID = `flowchart LR
  A([Field tagging]):::entry --> B{Safe to send?}:::gate
  B -- carries PII --> S([In-environment SLM]):::local
  B -- no PII --> C{Worth sending?}:::gate
  C -- simple, SLM sufficient --> S
  C -- complex and safe --> D{Within budget?}:::gate
  D -- over cap, non-critical --> S
  D -- within cap --> L([Frontier LLM]):::frontier`;

/**
 * Plain-language copy for each routing node, keyed by Mermaid node id. Powers
 * the hover tooltips in RoutingDiagram so any reader understands a node without
 * prior context. `role` matches the :::class tags above.
 */
export type RoutingNodeRole = 'entry' | 'gate' | 'local' | 'frontier';

export const ROUTING_NODE_META: Record<
  string,
  { title: string; body: string; role: RoutingNodeRole }
> = {
  A: {
    title: 'Field tagging',
    body: 'Where every task enters. Each field is tagged before anything is routed.',
    role: 'entry',
  },
  B: {
    title: 'Gate 1 · Safe to send?',
    body: 'Sovereignty check. If a field carries PII, it stays local — a hard rule, not a preference.',
    role: 'gate',
  },
  C: {
    title: 'Gate 2 · Worth sending?',
    body: 'Is the task complex enough to need the frontier model, or can the local SLM handle it?',
    role: 'gate',
  },
  D: {
    title: 'Within budget?',
    body: 'Part of Gate 2. Even a complex, safe task stays local if it is over the cost cap and non-critical.',
    role: 'gate',
  },
  S: {
    title: 'In-environment SLM',
    body: 'Stays local. The private default path — data never leaves the environment.',
    role: 'local',
  },
  L: {
    title: 'Frontier LLM',
    body: 'Reaches the frontier model. Only complex, safe, in-budget tasks get here.',
    role: 'frontier',
  },
};

/**
 * Turn 3 — bounded KAG subgraph for the borderline catch. Neo4j NVL shape.
 *
 * Two levels: the five top-level nodes (fields, source, policies) plus the
 * data-lineage children each one expands into (columns, source tables, the
 * transforms/ETL that move the data, the steward who owns it, and the policy
 * controls). `parent` marks a child and names its owner; children stay hidden
 * until the parent is clicked. Every node carries a `detail` block that feeds
 * the inline node-detail panel in KagNodeView.
 */
export interface KagNode {
  id: string;
  caption: string;
  group:
    | 'field-internal'
    | 'field-pii'
    | 'source'
    | 'policy'
    | 'source-table'
    | 'column'
    | 'transform'
    | 'pipeline'
    | 'steward'
    | 'control';
  /** Omitted for top-level nodes; the parent node id for a lineage child. */
  parent?: string;
  detail: { kind: string; description: string; tags: string[] };
}

export interface KagRel {
  id: string;
  from: string;
  to: string;
  caption: string;
}
