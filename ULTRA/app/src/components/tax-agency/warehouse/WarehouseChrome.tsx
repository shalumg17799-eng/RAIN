// @ultra-shell: the workspace footer (session guard, reset). Rule 5 lets the shell read context.
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { Activity, BadgeDollarSign, Banknote, ClipboardCheck, Database, FileWarning, Gauge, Network, Receipt, ShieldCheck, Timer, Users, Wallet } from 'lucide-react';
import DataOverviewBar from '@/components/cards/DataOverviewBar';
import PrototypeFooter from '@/components/common/PrototypeFooter';
import TopInsightsBar from '@/components/chat/TopInsightsBar';
import type { TopInsightsBarProps } from '@/components/chat/TopInsightsBar';
import { usePersona } from '@/context/PersonaContext';
import { useConversationSession } from '@/context/ConversationSessionContext';
import type { ConversationSessionValue } from '@/context/ConversationSessionContext';
import type { StatTile } from '@core/types';
import { useWarehouseState, warehouseFacts } from './warehouseState';
import { resetComptrollerDemo } from './reset';
import { resetWarehouseState } from './warehouseState';
import { resetDemoState } from '@/components/tax-agency/shared/demoState';
import {
  FOUNDATION_LAYERS,
  FOUNDATION_SOURCES,
  V3_PERSONAS,
  fayeKpis,
  rheaKpis,
} from '@/data/md-comptroller/_shared/warehouse';
import type { Kpi } from '@/data/md-comptroller/_shared/warehouse';
import { HANDOFF_EVENT, RESET_THREADS_EVENT, markWorkspaceMounted } from './handoff';

/**
 * The v3 furniture every Comptroller persona shares: the KPI strips, the
 * signal rows that follow the demo store, and the footer — the data foundation
 * strip, the illustrative notice and the one Reset that returns all three
 * personas to the morning.
 */

const KPI_ICON: Record<string, LucideIcon> = {
  revenue: BadgeDollarSign,
  refunds: Receipt,
  eReturns: Timer,
  receivables: Banknote,
  fraud: ShieldCheck,
  feeds: Activity,
  spend: Wallet,
  readiness: ClipboardCheck,
  queue: Users,
  precision: Gauge,
  holdDays: Timer,
  rings: Network,
  loads: Database,
  lineage: FileWarning,
};

function toStats(kpis: Kpi[]): StatTile[] {
  return kpis.map((k) => ({
    id: k.id,
    label: k.short,
    value: k.value,
    trend: k.note,
    positive: k.good,
    icon: KPI_ICON[k.id] ?? Gauge,
    iconTone: k.good ? 'brand' : 'warning',
    chipText: null,
  }));
}

/**
 * Rhea's executive strip (spec v4 §7). Moves when the figure is published or the load reruns.
 * Eight tiles overflow one row at laptop widths, so they sit in two even rows
 * rather than seven and an orphan.
 */
/** A KPI strip's props, as the workspace passes them. */
export interface KpiStripProps {
  visible?: boolean;
  onStatClick?: (chip: string) => void;
}

export function RheaKpiStrip({ visible = true, onStatClick = undefined }: KpiStripProps) {
  const s = useWarehouseState();
  const stats = toStats(rheaKpis(warehouseFacts(s)));
  const half = Math.ceil(stats.length / 2);
  return (
    <>
      <DataOverviewBar visible={visible} onStatClick={onStatClick} stats={stats.slice(0, half)} />
      <DataOverviewBar visible={visible} onStatClick={onStatClick} stats={stats.slice(half)} />
    </>
  );
}

/** Faye's fraud and warehouse strip (spec §7). */
export function FayeKpiStrip({ visible = true, onStatClick = undefined }: KpiStripProps) {
  const s = useWarehouseState();
  return <DataOverviewBar visible={visible} onStatClick={onStatClick} stats={toStats(fayeKpis(warehouseFacts(s)))} />;
}

/** Rhea's signals, told what has been done: the published figure and the rerun load drop out. */
/** A signal row's props; the rest of the briefing's props pass through. */
export interface SignalsBarProps {
  signals?: NonNullable<TopInsightsBarProps['signals']>;
  [rest: string]: unknown;
}

export function RheaSignalsBar({ signals = [], ...rest }: SignalsBarProps) {
  const s = useWarehouseState();
  const { published, loadRerun } = warehouseFacts(s);
  const open = signals.filter((sig) => !(sig.id === 'SIG-MDR-001' && published)).filter((sig) => !(sig.id === 'SIG-MDR-002' && loadRerun));
  return <TopInsightsBar signals={open} {...rest} />;
}

/** Faye's signals: the held ring and the rerun load drop out. */
export function FayeSignalsBar({ signals = [], ...rest }: SignalsBarProps) {
  const s = useWarehouseState();
  const { held, loadRerun, triaged } = warehouseFacts(s);
  const open = signals
    .filter((sig) => !(sig.id === 'SIG-MDF-001' && held))
    .filter((sig) => !(sig.id === 'SIG-MDF-002' && loadRerun))
    .filter((sig) => !(sig.id === 'SIG-MDF-003' && triaged));
  return <TopInsightsBar signals={open} {...rest} />;
}

const PERSONA_KEY = Object.fromEntries(Object.entries(V3_PERSONAS).map(([key, id]) => [id, key]));

/**
 * The data foundation strip (spec §10): the six source families and the three
 * warehouse layers, lit for the turn on screen. An off-script answer lights
 * nothing; Stella's v2 morning, which reads the content repository, shows no
 * strip at all.
 */
export interface DataFoundationStripProps {
  personaId: string;
}

export function DataFoundationStrip({ personaId }: DataFoundationStripProps) {
  const s = useWarehouseState();
  const key = PERSONA_KEY[personaId];
  // warehouseState.js is untyped: `lit` holds each persona's foundation ids, or null off the warehouse.
  const lit = (s.lit as Record<string, string[] | null | undefined>)[key];
  // Stella's v2 morning reads the content repository, not the warehouse.
  if (!lit && key === 'comms') return null;
  const on = new Set(lit ?? []);
  const pill = (id: string, label: string, full: string = label) => (
    <span
      key={id}
      title={full}
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium leading-tight transition-colors duration-300 ${
        on.has(id) ? 'border-brand/30 bg-brand/10 text-brand' : 'border-border-subtle bg-surface text-text-subtle'
      }`}
    >
      {label}
      {on.has(id) && <span className="sr-only"> (used)</span>}
    </span>
  );
  return (
    // Hidden on phones: three lines of pills would squeeze the conversation.
    <div role="group" aria-label="Data foundation for this answer" className="mb-1.5 hidden flex-wrap items-center justify-center gap-1.5 sm:flex">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">Data</span>
      {FOUNDATION_SOURCES.map((src) => pill(src.id, src.label, src.full))}
      <span aria-hidden="true" className="text-[11px] text-text-subtle">→</span>
      {FOUNDATION_LAYERS.map((layer) => pill(layer.id, layer.label))}
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-tight ${
          on.has('governance') ? 'border-brand/30 bg-brand/10 text-brand' : 'border-border-subtle bg-surface text-text-subtle'
        }`}
      >
        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
        Governed
      </span>
    </div>
  );
}

/** Listens for a hand-off chip and switches persona from inside the router. */
function HandoffListener() {
  const navigate = useNavigate();
  useEffect(() => {
    const go = (e: Event) => {
      const personaId = (e as CustomEvent<{ personaId?: string } | undefined>).detail?.personaId;
      if (personaId) navigate(`/ask?persona=${personaId}`);
    };
    window.addEventListener(HANDOFF_EVENT, go);
    return () => window.removeEventListener(HANDOFF_EVENT, go);
  }, [navigate]);
  return null;
}

/**
 * The thread store's provider lives inside the app shell, which unmounts on
 * sign-out, so a new provider instance means a new sign-in: the demo starts
 * from the morning. A persona switch keeps the same provider and the work.
 */
let lastSession: ConversationSessionValue | null = null;

function SessionGuard() {
  const session = useConversationSession();
  useEffect(() => {
    if (lastSession && lastSession !== session) {
      resetWarehouseState();
      resetDemoState();
    }
    lastSession = session;
  }, [session]);
  useEffect(() => markWorkspaceMounted(), []);
  useEffect(() => {
    const drop = (e: Event) => {
      const keep = (e as CustomEvent<{ keep?: string } | undefined>).detail?.keep;
      Object.values(V3_PERSONAS)
        .filter((id) => id !== keep)
        .forEach((id) => {
          session.clear(id);
          session.clear(`${id}:confirmedActions`);
        });
    };
    window.addEventListener(RESET_THREADS_EVENT, drop);
    return () => window.removeEventListener(RESET_THREADS_EVENT, drop);
  }, [session]);
  return null;
}

/**
 * Beneath the chat input for Rhea and Faye: the data foundation strip, the
 * illustrative notice (spec §15) and Reset, which returns all three personas to
 * the morning (spec §15) before the workspace re-greets this one.
 */
export interface V3FooterProps {
  onRestart: () => void;
  children?: ReactNode;
}

export function V3Footer({ onRestart, children = null }: V3FooterProps) {
  const persona = usePersona();
  const session = useConversationSession();
  const restartAll = () => {
    resetComptrollerDemo(session);
    onRestart();
  };
  return (
    <>
      <DataFoundationStrip personaId={persona?.id} />
      <PrototypeFooter
        text="Illustrative prototype. All data is synthetic. Public facts are cited."
        onRestart={restartAll}
        restartTitle="Reset all three personas to the morning"
      >
        <HandoffListener />
        <SessionGuard />
        {children}
      </PrototypeFooter>
    </>
  );
}

