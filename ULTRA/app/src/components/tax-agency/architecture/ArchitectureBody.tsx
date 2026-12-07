import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ClipboardCheck, Eye, FileClock, GitBranch, Layers, Lock, ShieldCheck } from 'lucide-react';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel } from '@/components/tax-agency/warehouse/warehouseBits';
import { FEEDS_TOTAL, FOUNDATION_SOURCES, LINEAGE, V3_PERSONAS } from '@/data/md-comptroller/_shared/warehouse';

/**
 * /data-foundation — the one-picture architecture (spec §12.1): sources, one
 * governed warehouse (raw → conformed → marts, with governance across every
 * layer), and the three people who decide from it. Every box is clickable
 * and says what happens there. Vendor-agnostic by design: no platform is
 * named, because the office's platform and standards are a discovery
 * question (spec §12.1, §17).
 */

const SOURCE_DETAIL: Record<string, string> = {
  legacy: 'Legacy-era records from the systems Tax Connect replaced on September 1, 2026: prior-year returns, refunds, and collections history, frozen and read-only.',
  taxConnect: 'Returns, payments, refunds, accounts, and device and session data from the Integrated Tax System, loaded hourly with contract tests on every release.',
  matches: 'Death records, employer withholding, prior-year returns, and incarceration matches, on monthly and weekly schedules.',
  payments: 'Bank deposits, refund disbursements, and bank account history.',
  vendor: "The fraud detection vendor's scores and rule hits for every return.",
  crm: 'MyCOMConnect cases and contacts, for collections outreach and service context.',
  finance: "FMIS, the state's accounting system of record: the R*STARS general ledger and ADPICS procurement and payments. It feeds the finance mart until the new statewide ERP replaces it, and the warehouse keeps reporting steady across the cutover.",
};

const LAYERS = [
  { id: 'raw', label: 'Raw', short: 'As received, contract tests', detail: 'Every feed lands as received. Contract tests check columns by name, types, and row counts; a feed that fails pauses whatever depends on it and alerts its owner.' },
  { id: 'conformed', label: 'Conformed', short: 'One taxpayer, one return', detail: 'Legacy-era records and Tax Connect aligned to one taxpayer and one return, so a question about either system is answered once, and a refund reissued across the cutover is counted once.' },
  { id: 'marts', label: 'Marts', short: 'Revenue, refunds, collections, fraud, finance', detail: 'The governed marts every view reads: revenue, refunds, collections, fraud, and finance. Each is the system of record for its figures, and every figure carries its source and as-of time.' },
];

const GOVERNANCE = [
  { icon: Layers, label: 'Catalog and owners', detail: `Every table is getting a named owner: ${LINEAGE.documentedPct}% have lineage and an owner documented today, on the way to 100%.` },
  { icon: GitBranch, label: 'Lineage', detail: 'Every score and figure traces back through marts, conformed, and raw layers to its sources.' },
  { icon: ClipboardCheck, label: 'Quality and holds', detail: `Freshness, completeness, and validity checks on all ${FEEDS_TOTAL} feeds, with automatic holds on dependent actions.` },
  { icon: Lock, label: 'Access and masking', detail: 'Role-based access; personal identifiers masked by default; federal tax information under IRS Publication 1075 controls, visible only with clearance.' },
  { icon: FileClock, label: 'Audit log', detail: 'Every view, change, publish, and release is logged with who did it and when.' },
];

/** Spec §8 (v4): what changes in a flagged refund's path, and in spending and the move to the new ERP (expected impact is illustrative). */
const INTERVENTIONS = [
  { today: 'One-at-a-time adjudication', change: 'Link analysis groups returns into rings', cap: 'Anomaly Detection', impact: 'Rings found in minutes' },
  { today: 'About half of flags are legitimate', change: 'A triage score routes likely-legitimate returns to a fast-review lane', cap: 'Predictive Intelligence', impact: 'Legitimate refunds held 3 days, not 9.5' },
  { today: 'Manual load checks', change: 'A load monitor checks freshness and completeness and pauses dependent releases', cap: 'Friction Observability', impact: 'No silent match gaps' },
  { today: 'Schema changes with each release', change: 'Contract tests and lineage on every feed', cap: 'Friction Observability', impact: 'Breaks caught before reports' },
  { today: 'Division reports disagree', change: 'Reconciled marts with a source on every figure', cap: 'Friction Observability', impact: 'One executive number' },
  { today: 'Payments made through 2 routes', change: 'A cross-route duplicate payment check before each payment run', cap: 'Anomaly Detection', impact: 'Duplicates held before they go out' },
  { today: 'FMIS data quality unknown before migration', change: 'A readiness scorecard with owners, cleaned in the warehouse ahead of cutover', cap: 'Friction Observability', impact: 'The new ERP starts on clean data; reporting stays steady through the switch' },
];

const DECISIONS = [
  { id: V3_PERSONAS.revops, name: 'Rhea', role: 'Executive view', reads: 'Revenue, refund, collections, and finance marts', detail: 'One trusted view across six divisions and state spending, with every number showing its source, through both the tax and the finance transitions.' },
  { id: V3_PERSONAS.fraud, name: 'Faye', role: 'Fraud and BI workspace', reads: 'Fraud mart, load monitor, catalog', detail: 'Rings found across sources, legitimate refunds released sooner, and data problems caught before they cost anything.' },
  { id: V3_PERSONAS.comms, name: 'Stella', role: 'Communications', reads: 'Aggregate figures only', detail: 'Results become taxpayer-first stories from the same governed record, with no case details.' },
];

interface BoxProps {
  selected: boolean;
  onClick: () => void;
  children?: ReactNode;
  className?: string;
}

function Box({ selected, onClick, children, className = '' }: BoxProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full rounded-lg border px-2.5 py-1.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        selected ? 'border-brand bg-brand/10 ring-1 ring-brand/30' : 'border-border-subtle bg-surface hover:border-brand/40 hover:bg-brand/[0.04]'
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Flow() {
  return (
    <div className="flex items-center justify-center text-text-subtle" aria-hidden="true">
      <ArrowDown className="h-4 w-4 lg:hidden" />
      <ArrowRight className="hidden h-5 w-5 lg:block" />
    </div>
  );
}

/** What a box stands for: a source, a warehouse layer, a governance control, or a persona. */
type SelectionKind = 'source' | 'layer' | 'gov' | 'persona';

interface Selection {
  kind: SelectionKind;
  id: string;
}

export default function ArchitectureBody() {
  const [sel, setSel] = useState<Selection>({ kind: 'layer', id: 'conformed' });
  const is = (kind: SelectionKind, id: string) => sel.kind === kind && sel.id === id;

  // `sel` is only ever set from a box drawn from these lists, so each lookup finds its entry.
  let detail: { title: string; body: string; persona?: (typeof DECISIONS)[number] };
  if (sel.kind === 'source') {
    const src = FOUNDATION_SOURCES.find((s) => s.id === sel.id)!;
    detail = { title: src.full, body: SOURCE_DETAIL[sel.id] };
  } else if (sel.kind === 'layer') {
    const l = LAYERS.find((x) => x.id === sel.id)!;
    detail = { title: `${l.label} layer`, body: l.detail };
  } else if (sel.kind === 'gov') {
    const g = GOVERNANCE.find((x) => x.label === sel.id)!;
    detail = { title: g.label, body: g.detail };
  } else {
    const d = DECISIONS.find((x) => x.id === sel.id)!;
    detail = { title: `${d.name}: ${d.role}`, body: `${d.detail} Reads: ${d.reads}.`, persona: d };
  }

  return (
    <div className="space-y-3">
      <Canvas
        eyebrow="One governed warehouse"
        title="Where old and new data meet, and three people decide from it"
        intro="Select any box to see what happens there. No platform is named: the design runs on whatever the office already uses."
        aside={<Pill tone="brand">Vendor-agnostic</Pill>}
      >
        <div className="grid grid-cols-1 items-stretch gap-2 lg:grid-cols-[1fr_auto_1.3fr_auto_1fr]">
          <div>
            <GroupLabel>Sources</GroupLabel>
            <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
              {FOUNDATION_SOURCES.map((s) => (
                <Box key={s.id} selected={is('source', s.id)} onClick={() => setSel({ kind: 'source', id: s.id })}>
                  <span className="block text-[12.5px] font-semibold text-text">{s.full}</span>
                </Box>
              ))}
            </div>
          </div>

          <Flow />

          <div className="flex flex-col rounded-xl border border-brand/25 bg-brand/[0.03] p-2.5">
            <GroupLabel>Governed data warehouse</GroupLabel>
            <div className="flex flex-1 flex-col justify-center gap-1">
              {LAYERS.map((l, i) => (
                <div key={l.id} className="flex flex-col gap-1">
                  <Box selected={is('layer', l.id)} onClick={() => setSel({ kind: 'layer', id: l.id })}>
                    <span className="block text-[13px] font-semibold text-brand">{l.label}</span>
                    <span className="block text-[12px] leading-snug text-text-muted">{l.short}</span>
                  </Box>
                  {i < LAYERS.length - 1 && (
                    <div className="flex justify-center text-text-subtle" aria-hidden="true">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-2.5 rounded-lg border border-dashed border-brand/30 p-2">
              <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-brand">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Governance on every layer
              </p>
              <div className="flex flex-wrap gap-1.5">
                {GOVERNANCE.map((g) => {
                  const Icon = g.icon;
                  return (
                    <button
                      key={g.label}
                      type="button"
                      aria-pressed={is('gov', g.label)}
                      onClick={() => setSel({ kind: 'gov', id: g.label })}
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                        is('gov', g.label) ? 'border-brand bg-brand/10 text-brand' : 'border-border bg-surface text-text-muted hover:border-brand/40'
                      }`}
                    >
                      <Icon className="h-3 w-3" aria-hidden="true" />
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <Flow />

          <div>
            <GroupLabel>Decisions</GroupLabel>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
              {DECISIONS.map((d) => (
                <Box key={d.id} selected={is('persona', d.id)} onClick={() => setSel({ kind: 'persona', id: d.id })}>
                  <span className="block text-[12.5px] font-semibold text-text">
                    {d.name} · {d.role}
                  </span>
                  <span className="block text-[11.5px] text-text-muted">{d.reads}</span>
                </Box>
              ))}
            </div>
          </div>
        </div>

        <div aria-live="polite" className="mt-3 rounded-xl border border-border bg-surface-2/50 p-3">
          <p className="text-[13.5px] font-semibold text-text">{detail.title}</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-text-muted">{detail.body}</p>
          {detail.persona && (
            <Link to={`/ask?persona=${detail.persona.id}`} className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand hover:underline">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Open {detail.persona.name}&apos;s view
            </Link>
          )}
        </div>
      </Canvas>

      <Canvas eyebrow="A flagged refund, today and with the warehouse" illustrative illustrativeNote="Expected impact is illustrative">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-[12.5px]">
            <caption className="sr-only">What changes at each step of a flagged refund, with the capability and the expected impact</caption>
            <thead>
              <tr className="text-[11px] uppercase tracking-[0.08em] text-text-subtle">
                <th scope="col" className="py-1.5 pr-3 font-bold">Today</th>
                <th scope="col" className="py-1.5 pr-3 font-bold">With the warehouse</th>
                <th scope="col" className="py-1.5 pr-3 font-bold">Capability</th>
                <th scope="col" className="py-1.5 font-bold">Expected impact</th>
              </tr>
            </thead>
            <tbody>
              {INTERVENTIONS.map((r) => (
                <tr key={r.today} className="border-t border-border-subtle align-top">
                  <td className="py-2 pr-3 font-medium text-text">{r.today}</td>
                  <td className="py-2 pr-3 text-text-muted">{r.change}</td>
                  <td className="py-2 pr-3 text-text-muted">{r.cap}</td>
                  <td className="py-2 font-semibold text-text">{r.impact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Canvas>

      <Canvas eyebrow="Governance, in one line each">
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {GOVERNANCE.map((g) => {
            const Icon = g.icon;
            return (
              <li key={g.label} className="flex items-start gap-2 text-[12.5px]">
                <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-text">{g.label}.</span> <span className="text-text-muted">{g.detail}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </Canvas>
    </div>
  );
}
