/**
 * TrustStrip — the data-trust governance surface both CEO decks and their
 * chat answers draw (USSFCU's board strip, ESFCU's CEO and CRO strips).
 *
 * Four variants from one trust payload: the chat card, the compact chip row,
 * the expanded assurance card and the deck's full-width ribbon. What differs
 * per tenant is supplied, never branched on:
 *   • `widgets` — the four tiles, as descriptors (see below);
 *   • `states` — the state vocabulary: label, colour and icon per state
 *     (status is always text plus icon, never colour alone);
 *   • `renderTrace` — the lineage modal a traceable tile opens.
 *
 * A descriptor:
 *   { key, icon, name, nameRoomy?, nameCompact?, ribbonTitle?, ribbonIcon,
 *     ribbonAttrs?,      // attributes for the ribbon tile (default className "tw")
 *     state(w), value(w), valueCompact(w), sub(w)?, subRoomy(w)?,
 *     body(w)?,          // extra children in the expanded card
 *     cardBody(w)?,      // extra children in the chat card
 *     ribbon(w),         // the ribbon tile's body
 *     traceable?, hint?, hintCompact?,
 *     highlight(w)?      // { value, sub } shown when `highlight` is on
 *   }
 */
import { Fragment, useState } from 'react';
import type { ComponentType, CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Clock } from 'lucide-react';
import { pressable } from '@core/a11y';

/** An icon component: lucide icons fit. */
type TrustIcon = ComponentType<{ className?: string; style?: CSSProperties }>;

/** How one state reads: its word, colour, chip classes and icon. */
export interface TrustStateStyle {
  label: string;
  color: string;
  bg: string;
  text: string;
  Icon: TrustIcon;
}

/** The state vocabulary, by state id; `good` is the fallback. */
export type TrustStates = Record<string, TrustStateStyle>;

/** The trust payload every variant draws; `W` is its `widgets` record. */
export interface TrustPayload<W> {
  validated_at?: string;
  data_trust_score: number;
  widgets: W;
}

/** One tile, as a descriptor every variant reads (see the header comment). */
export interface TrustWidgetDescriptor<W, T extends TrustPayload<W> = TrustPayload<W>> {
  key: string;
  icon: TrustIcon;
  name: string;
  nameRoomy?: string;
  nameCompact?: string;
  ribbonTitle?: string;
  ribbonIcon?: ReactNode;
  /** Attributes for the ribbon tile (default className "tw"). */
  ribbonAttrs?: HTMLAttributes<HTMLDivElement>;
  traceable?: boolean;
  hint?: string;
  hintCompact?: string;
  // Method signatures, so a persona's descriptors fit whatever its payload type.
  state(w: W): string;
  value(w: W): ReactNode;
  valueCompact(w: W): ReactNode;
  sub?(w: W): ReactNode;
  subRoomy?(w: W): ReactNode;
  body?(w: W): ReactNode;
  cardBody?(w: W): ReactNode;
  ribbon(w: W, trust: T): ReactNode;
  highlight?(w: W): { value: ReactNode; sub: ReactNode };
}

export interface TrustStripProps<W, T extends TrustPayload<W> = TrustPayload<W>> {
  trust: T;
  widgets: TrustWidgetDescriptor<W, T>[];
  states: TrustStates;
  /** The lineage modal a traceable tile opens. */
  renderTrace?: (trace: { open: boolean; onClose: () => void }) => ReactNode;
  title?: string;
  expanded?: boolean;
  compact?: boolean;
  /** 'card' (default) or 'ribbon' (Presentation Mode). */
  variant?: string;
  /** The ribbon's trace hand-off. */
  onTrace?: () => void;
  highlight?: boolean;
}

export interface StatePillProps {
  state: string;
  states: TrustStates;
}

export interface WidgetTileProps {
  icon: TrustIcon;
  name: string;
  value: ReactNode;
  sub?: ReactNode;
  state: string;
  states: TrustStates;
  children?: ReactNode;
  onClick?: () => void;
  hint?: string;
  roomy?: boolean;
}

interface CompactStatProps {
  name: string;
  value: ReactNode;
  state: string;
  states: TrustStates;
  onClick?: () => void;
}

export function StatePill({ state, states }: StatePillProps) {
  const s = states[state] || states.good;
  const Icon = s.Icon;
  return (
    <span className={`inline-flex items-center gap-1 text-[9.5px] font-semibold px-1.5 py-0.5 rounded ${s.bg} ${s.text}`}>
      <Icon className="w-2.5 h-2.5" />
      {s.label}
    </span>
  );
}

export function WidgetTile({ icon: Icon, name, value, sub, state, states, children, onClick, hint, roomy = false }: WidgetTileProps) {
  const clickable = typeof onClick === 'function';
  return (
    <div
      onClick={onClick}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      // `clickable` has checked onClick is a function.
      onKeyDown={clickable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick!(); } } : undefined}
      className={`rounded-xl bg-surface border border-border-subtle flex flex-col ${roomy ? 'p-4' : 'p-2.5'} ${clickable ? 'cursor-pointer hover:border-brand/25 transition-colors duration-200' : ''}`}
    >
      <div className={`flex items-center justify-between gap-2 ${roomy ? 'mb-2.5' : 'mb-1.5'}`}>
        <div className="flex items-center gap-1.5 min-w-0">
          <Icon className={`flex-shrink-0 text-brand ${roomy ? 'w-3.5 h-3.5' : 'w-3 h-3'}`} />
          <p className={`font-semibold text-text-subtle uppercase tracking-wide truncate ${roomy ? 'text-[9.5px] tracking-[0.08em]' : 'text-[8.5px]'}`}>{name}</p>
        </div>
        <StatePill state={state} states={states} />
      </div>
      <p className={`font-bold text-text leading-tight ${roomy ? 'text-[15px]' : 'text-[13px]'}`}>{value}</p>
      {sub ? <p className={`text-text-subtle ${roomy ? 'text-[11px] mt-1.5 leading-relaxed' : 'text-[9.5px] mt-0.5 leading-snug'}`}>{sub}</p> : null}
      {children}
      {hint ? <p className={`inline-flex items-center gap-1 font-semibold text-brand ${roomy ? 'mt-3 text-[10px]' : 'mt-1.5 text-[9.5px]'}`}>{hint} <span aria-hidden>→</span></p> : null}
    </div>
  );
}

/** Compact chip for the in-conversation strip — icon + short value, low weight. */
function CompactStat({ name, value, state, states, onClick }: CompactStatProps) {
  const s = states[state] || states.good;
  const Icon = s.Icon;
  const clickable = typeof onClick === 'function';
  return (
    <div
      onClick={onClick}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      // `clickable` has checked onClick is a function.
      onKeyDown={clickable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick!(); } } : undefined}
      title={`${name} · ${value}`}
      className={`flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-2 py-1.5 min-w-0 ${clickable ? 'cursor-pointer hover:border-brand/30' : ''}`}
    >
      <Icon className="h-3 w-3 flex-shrink-0" style={{ color: s.color }} />
      <div className="min-w-0 leading-tight">
        <p className="text-[8px] font-semibold uppercase tracking-wide text-text-subtle truncate">{name}</p>
        <p className="text-[10px] font-semibold text-text-muted truncate">{value}</p>
      </div>
    </div>
  );
}

export default function TrustStrip<W, T extends TrustPayload<W> = TrustPayload<W>>({
  trust,
  widgets,
  states,
  renderTrace,
  title = 'Data Trust Strip',
  expanded = false,
  compact = false,
  variant = 'card',
  onTrace,
  highlight = false,
}: TrustStripProps<W, T>) {
  const w = trust.widgets;
  const validatedTime = trust.validated_at?.slice(11, 16);
  const [traceOpen, setTraceOpen] = useState(false);
  const openTrace = () => setTraceOpen(true);

  const lineage = renderTrace ? renderTrace({ open: traceOpen, onClose: () => setTraceOpen(false) }) : null;

  if (variant === 'ribbon') {
    return (
      <div className="trust">
        {widgets.map((d) => (
          <div
            key={d.key}
            {...(d.ribbonAttrs ?? { className: 'tw' })}
            {...pressable(d.traceable ? onTrace : null)}
            style={d.traceable && onTrace ? { cursor: 'pointer' } : undefined}
          >
            <div className="ic">{d.ribbonIcon}</div>
            <div className="th">{d.ribbonTitle ?? d.name}</div>
            {d.ribbon(w, trust)}
          </div>
        ))}
      </div>
    );
  }

  if (compact) {
    return (
      <motion.div
        initial={{ y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="rounded-xl border border-border bg-surface-2/70 px-3 py-2.5"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <ShieldCheck className="h-3 w-3 flex-shrink-0 text-brand/70" />
            <span className="text-[9.5px] font-semibold uppercase tracking-wide text-text-muted">Data Trust</span>
            <span className="text-[10px] font-bold tabular-nums text-verified">{trust.data_trust_score}%</span>
          </div>
          <span className="inline-flex flex-shrink-0 items-center gap-1 text-[9px] text-text-subtle">
            <Clock className="h-2.5 w-2.5" /> Validated {validatedTime} ET
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {widgets.map((d) => (
            <CompactStat
              key={d.key}
              name={d.nameCompact ?? d.name}
              value={d.valueCompact(w)}
              state={d.state(w)}
              states={states}
              onClick={d.traceable ? openTrace : undefined}
            />
          ))}
        </div>
        {lineage}
      </motion.div>
    );
  }

  const header = (
    <div className={`flex items-center justify-between gap-2 ${expanded ? 'mb-3.5' : 'mb-2.5'}`}>
      <div className="flex min-w-0 items-center gap-1.5">
        <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-brand" />
        <span className="text-[11px] font-bold uppercase tracking-wide text-brand">{title}</span>
      </div>
      <span className="inline-flex flex-shrink-0 items-center gap-1.5 text-[10px] font-semibold text-text-muted">
        <span className="font-bold tabular-nums text-verified">{trust.data_trust_score}%</span>
        <span className="text-text-subtle">·</span>
        <Clock className="h-2.5 w-2.5" /> Validated {validatedTime} ET
      </span>
    </div>
  );

  if (expanded) {
    return (
      <motion.div
        initial={{ y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-2xl border border-brand/10 bg-brand/[0.02] p-4"
      >
        {header}
        <div className="grid grid-cols-1 gap-3.5">
          {widgets.map((d) => {
            const hl = highlight && d.highlight ? d.highlight(w) : null;
            const tile = (
              <WidgetTile
                roomy
                icon={d.icon}
                name={d.nameRoomy ?? d.name}
                value={hl ? hl.value : d.value(w)}
                sub={hl ? hl.sub : (d.subRoomy ?? d.sub)?.(w)}
                state={d.state(w)}
                states={states}
                onClick={d.traceable ? openTrace : undefined}
                hint={d.traceable ? d.hint : undefined}
              >
                {d.body?.(w)}
              </WidgetTile>
            );
            // Only a widget that opts into `highlight` gets the pulse wrapper —
            // the others must not pick up a second animated container.
            return d.highlight ? (
              <motion.div
                key={d.key}
                initial={highlight ? { boxShadow: '0 0 0 0 rgba(180,83,9,0)' } : false}
                animate={highlight ? { boxShadow: ['0 0 0 0 rgba(180,83,9,0)', '0 0 0 6px rgba(180,83,9,0.18)', '0 0 0 0 rgba(180,83,9,0)'] } : {}}
                transition={{ duration: 1.6, times: [0, 0.4, 1], delay: 0.25 }}
                className="rounded-xl"
              >
                {tile}
              </motion.div>
            ) : (
              <Fragment key={d.key}>{tile}</Fragment>
            );
          })}
        </div>
        {lineage}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-2xl border border-brand/10 bg-brand/[0.02] p-3"
    >
      {header}
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {widgets.map((d) => (
          <WidgetTile
            key={d.key}
            icon={d.icon}
            name={d.name}
            value={d.value(w)}
            sub={d.sub?.(w)}
            state={d.state(w)}
            states={states}
            onClick={d.traceable ? openTrace : undefined}
            hint={d.traceable ? d.hintCompact : undefined}
          >
            {d.cardBody?.(w)}
          </WidgetTile>
        ))}
      </div>
      {lineage}
    </motion.div>
  );
}
