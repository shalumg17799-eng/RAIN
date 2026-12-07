import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Activity, ShieldCheck, Gauge, Route, CheckCircle2, AlertTriangle, type LucideIcon } from 'lucide-react';
import TrustStrip from '@/components/presentation/TrustStrip';
import LineageTraceModal, { type LiquidityLineageTraceModalProps } from './LiquidityLineageTraceModal';
import { askProps } from '@/components/decks/liquidity-board-deck/askAbout';

/** The board's trustStrip.json: the payload every variant draws. */
export type BoardTrust = typeof import('@/data/ussfcu/ceo/trustStrip.json');
type BoardTrustWidgets = BoardTrust['widgets'];

interface TrustStateStyle {
  label: string;
  color: string;
  bg: string;
  text: string;
  Icon: LucideIcon;
}

/** One tile of the strip, as the shared TrustStrip draws it in each variant. */
interface BoardTrustWidget {
  key: string;
  icon: LucideIcon;
  name: string;
  nameCompact: string;
  ribbonTitle: string;
  ribbonIcon: ReactNode;
  ribbonAttrs?: ReturnType<typeof askProps>;
  traceable?: boolean;
  hint?: string;
  hintCompact?: string;
  state: (w: BoardTrustWidgets) => string;
  value: (w: BoardTrustWidgets) => ReactNode;
  valueCompact: (w: BoardTrustWidgets) => ReactNode;
  sub?: (w: BoardTrustWidgets) => ReactNode;
  subRoomy?: (w: BoardTrustWidgets) => ReactNode;
  body?: (w: BoardTrustWidgets) => ReactNode;
  cardBody?: (w: BoardTrustWidgets) => ReactNode;
  ribbon: (w: BoardTrustWidgets, trust: BoardTrust) => ReactNode;
}

// ─── Board Trust Strip (USSFCU CEO) ───────────────────────────────
// The shared TrustStrip with the board's four tiles — pipeline health, open
// audit issues, NCUA exam readiness and lineage on demand — USSFCU's state
// words, and its lineage modal. Same four variants as before: chat card,
// compact chips, expanded assurance card and the deck's ribbon, all from the
// SAME trustStrip.json. Status is ALWAYS text-plus-icon, never color alone.

// Gold-stroked ribbon icons (Presentation Mode), matching the approved mockup.
const RibbonIcons = {
  pipeline: <svg viewBox="0 0 24 24" fill="none" stroke="#E4CE96" strokeWidth="2"><path d="M5 12l4 4L19 6" /></svg>,
  audit: <svg viewBox="0 0 24 24" fill="none" stroke="#E4CE96" strokeWidth="2"><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" /></svg>,
  ncua: <svg viewBox="0 0 24 24" fill="none" stroke="#E4CE96" strokeWidth="2"><path d="M12 3a9 9 0 109 9" /><path d="M12 12l5-3" /></svg>,
  lineage: <svg viewBox="0 0 24 24" fill="none" stroke="#E4CE96" strokeWidth="2"><circle cx="7" cy="7" r="2.5" /><circle cx="17" cy="17" r="2.5" /><path d="M9 7h4a3 3 0 013 3v4" /></svg>,
};

const STATE: Record<string, TrustStateStyle> = {
  good: { label: 'Good', color: 'var(--color-verified)', bg: 'bg-verified/10', text: 'text-verified', Icon: CheckCircle2 },
  warning: { label: 'Warning', color: 'var(--color-warning-500)', bg: 'bg-warning-500/10', text: 'text-warning-700', Icon: AlertTriangle },
  critical: { label: 'Critical', color: 'var(--color-critical-600)', bg: 'bg-critical-600/10', text: 'text-critical-600', Icon: AlertTriangle },
};

/** The NCUA readiness bar under the tile (thin in the card, fuller when expanded). */
const readinessBar = (score: number, className: string) => (
  <div className={className}>
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${score}%` }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
      className="h-full rounded-full bg-brand"
    />
  </div>
);

const R = 26;
const CIRC = 2 * Math.PI * R;

const WIDGETS: BoardTrustWidget[] = [
  {
    key: 'pipeline',
    icon: Activity,
    name: 'Pipeline Health',
    nameCompact: 'Pipeline',
    ribbonTitle: 'Pipeline health',
    ribbonIcon: RibbonIcons.pipeline,
    ribbonAttrs: askProps('assur_pipeline', 'tw'),
    state: (w) => w.pipeline_health.state,
    value: (w) => w.pipeline_health.summary,
    valueCompact: (w) => {
      const src = w.pipeline_health.sources || [];
      return `${src.length}/${src.length} · ${src.filter((s) => s.state !== 'good').length} late`;
    },
    subRoomy: (w) => w.pipeline_health.detail,
    body: (w) => (
      <div className="mt-3 space-y-2 border-t border-border-subtle pt-3">
        {w.pipeline_health.sources.map((s) => {
          const st = STATE[s.state] || STATE.good;
          const Icon = st.Icon;
          return (
            <div key={s.name} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 min-w-0">
                <Icon className="w-3 h-3 flex-shrink-0" style={{ color: st.color }} />
                <span className="text-[11px] text-text-muted truncate">{s.name}</span>
              </span>
              <span className="text-[10px] text-text-subtle tabular-nums flex-shrink-0">
                {s.loaded_at}{s.note ? ` · ${s.note}` : ''}
              </span>
            </div>
          );
        })}
      </div>
    ),
    ribbon: (w, trust) => {
      const sources = w.pipeline_health.sources || [];
      const loaded = sources.filter((s) => s.state !== 'critical').length;
      return (
        <>
          <div className="big good">{loaded} / {sources.length}</div>
          <div className="st">All sources loaded and reconciled at <b style={{ color: 'var(--color-border)' }}>{trust.validated_at?.slice(11, 16)} ET</b>. Verafin loaded 41 min late; one dependent figure held for reconciliation.</div>
          <div className="srcl"><span className="d" />{sources.slice(0, 3).map((s) => s.name).join(' · ')}</div>
        </>
      );
    },
  },
  {
    key: 'audit',
    icon: ShieldCheck,
    name: 'Open Audit Issues',
    nameCompact: 'Audit',
    ribbonTitle: 'Open audit issues',
    ribbonIcon: RibbonIcons.audit,
    ribbonAttrs: askProps('assur_exception', 'tw'),
    state: (w) => w.open_audit_issues.state,
    value: (w) => w.open_audit_issues.summary,
    valueCompact: (w) => `${w.open_audit_issues.open_count} open`,
    subRoomy: (w) => w.open_audit_issues.detail,
    ribbon: (w) => (
      <>
        <div className="big"><span className="good">{w.open_audit_issues.open_count}</span> <span style={{ fontSize: 15, color: 'var(--color-text-subtle)' }}>open</span></div>
        <div className="st">{w.open_audit_issues.detail}</div>
      </>
    ),
  },
  {
    key: 'ncua',
    icon: Gauge,
    name: 'NCUA Exam Readiness',
    nameCompact: 'NCUA',
    ribbonTitle: 'NCUA exam readiness',
    ribbonIcon: RibbonIcons.ncua,
    ribbonAttrs: askProps('assur_ncua', 'tw'),
    state: (w) => w.ncua_exam_readiness.state,
    value: (w) => `${w.ncua_exam_readiness.score} / 100`,
    valueCompact: (w) => `${w.ncua_exam_readiness.score}/100`,
    sub: (w) => w.ncua_exam_readiness.status_label,
    subRoomy: (w) => `${w.ncua_exam_readiness.status_label} · Next window ${w.ncua_exam_readiness.next_window}`,
    cardBody: (w) => readinessBar(w.ncua_exam_readiness.score, 'mt-1.5 h-1 rounded-full bg-surface-2 overflow-hidden'),
    body: (w) => readinessBar(w.ncua_exam_readiness.score, 'mt-3 h-2 rounded-full bg-surface-2 overflow-hidden'),
    ribbon: (w) => {
      const score = w.ncua_exam_readiness.score;
      const dash = (score / 100) * CIRC;
      return (
        <div className="gw">
          <svg width="74" height="74" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r={R} fill="none" stroke="var(--color-text)" strokeWidth="7" />
            <circle cx="32" cy="32" r={R} fill="none" stroke="#7fd3a6" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${dash.toFixed(1)} ${(CIRC - dash).toFixed(1)}`} transform="rotate(-90 32 32)" />
            <text x="32" y="38" textAnchor="middle" fontFamily="Fraunces" fontSize="19" fontWeight="600" fill="var(--color-text-inverse)">{score}</text>
          </svg>
          <div className="st" style={{ marginTop: 0 }}>{w.ncua_exam_readiness.status_label} posture. Next window <b style={{ color: 'var(--color-border)' }}>{w.ncua_exam_readiness.next_window}</b>.</div>
        </div>
      );
    },
  },
  {
    key: 'lineage',
    icon: Route,
    name: 'Lineage on Demand',
    nameCompact: 'Lineage',
    ribbonTitle: 'Lineage on demand',
    ribbonIcon: RibbonIcons.lineage,
    traceable: true,
    hint: 'Trace a figure',
    hintCompact: 'Trace a figure',
    state: (w) => w.lineage_on_demand.state,
    value: (w) => w.lineage_on_demand.summary,
    valueCompact: () => 'Trace a figure',
    subRoomy: (w) => w.lineage_on_demand.detail,
    body: (w) => (
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border-subtle pt-3">
        {w.lineage_on_demand.example_path.map((node, i) => (
          <span key={node} className="flex items-center gap-1.5">
            <span className="text-[10px] font-medium text-brand bg-brand/[0.06] px-2 py-1 rounded-md">{node}</span>
            {i < w.lineage_on_demand.example_path.length - 1 ? <span className="text-text-subtle text-[10px]">→</span> : null}
          </span>
        ))}
      </div>
    ),
    ribbon: (w) => (
      <>
        <div className="st" style={{ marginTop: 2 }}>Click any figure to trace its path.</div>
        <div className="tlin">
          {(w.lineage_on_demand.example_path || []).slice(0, 3).map((node, i, arr) => (
            <span key={node} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="tlchip">{node.replace(/\s*\(.*\)$/, '')}</span>
              {i < arr.length - 1 ? <span className="larrow" style={{ color: 'var(--gold-soft)' }}>&rarr;</span> : null}
            </span>
          ))}
        </div>
        <div className="srcl" style={{ marginTop: 12 }}><span className="d" />Full path, source to screen</div>
      </>
    ),
  },
];

export interface BoardTrustStripProps {
  trust: BoardTrust;
  /** The lineage the trace modal opens on; the deck's ribbon traces through its own overlay instead. */
  lineage?: LiquidityLineageTraceModalProps['lineage'];
  expanded?: boolean;
  compact?: boolean;
  /** 'card' · 'ribbon' (Presentation Mode) */
  variant?: string;
  onTrace?: () => void;
}

export default function BoardTrustStrip({ trust, lineage, expanded = false, compact = false, variant = 'card', onTrace }: BoardTrustStripProps) {
  return (
    <TrustStrip
      trust={trust}
      widgets={WIDGETS}
      states={STATE}
      expanded={expanded}
      compact={compact}
      variant={variant}
      onTrace={onTrace}
      renderTrace={({ open, onClose }: { open: boolean; onClose: () => void }) => (
        // Only the ribbon variant omits lineage, and the ribbon never mounts this modal.
        <LineageTraceModal lineage={lineage!} open={open} onClose={onClose} initialFigureId="loan_to_share" />
      )}
    />
  );
}
