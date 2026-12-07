import type { ReactNode } from 'react';
import type { LineageTraceFigure } from '@/components/presentation/LineageTraceModal';
import LineageTraceModal from './BriefingLineageTraceModal';
import { ACCENT_SOFT } from './tokens';
import { STATE, STATE_WORD, STATE_WORD_CLASS, type TrustState } from './trustTokens';
import TrustStrip, { type TrustStripProps } from '@/components/presentation/TrustStrip';

// ─── Data Trust Strip (ESFCU) ─────────────────────────────────────
// Forked from the USSFCU CEO build, then generalised across both ESFCU personas.
// First-class governance surface, rendered in both Conversation Mode (card /
// compact / expanded) and Presentation Mode (variant="ribbon" — the full-width
// navy assurance ribbon), all from the SAME trustStrip.json so the two modes can
// never disagree.
//
// Spec §13 names four widgets, and each persona names four DIFFERENT ones: the
// CEO watches post-merger reconciliation and NCUA readiness, the CRO watches
// fraud-model coverage and SAR aging. What does not differ is the chrome — four
// variants, the state vocabulary, the lineage hand-off, and the rule that status
// is ALWAYS text-plus-icon and never colour alone.
//
// So the chrome lives here and each persona supplies a `widgets` array of
// descriptors. A descriptor is deliberately variant-aware rather than a single
// value getter: these tiles genuinely differ per variant (the ribbon draws a
// gauge, the expanded card lists source rows, the compact chip has room for
// three words), and pretending otherwise would mean four near-identical configs
// instead of one.

/**
 * The ribbon's radial gauge — the NCUA tile for the CEO, exam readiness for the
 * CRO. Exported because a descriptor's `ribbon` renderer needs it and the deck's
 * scoped CSS is what makes it legible.
 */
export interface RibbonGaugeProps {
  score: number;
  caption: ReactNode;
}

export function RibbonGauge({ score, caption }: RibbonGaugeProps) {
  const R = 26;
  const CIRC = 2 * Math.PI * R;
  const dash = (score / 100) * CIRC;
  return (
    <div className="gw">
      <svg width="74" height="74" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r={R} fill="none" stroke="var(--color-text)" strokeWidth="7" />
        <circle cx="32" cy="32" r={R} fill="none" stroke={ACCENT_SOFT} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${dash.toFixed(1)} ${(CIRC - dash).toFixed(1)}`} transform="rotate(-90 32 32)" />
        <text x="32" y="38" textAnchor="middle" fontFamily="Fraunces" fontSize="19" fontWeight="600" fill="var(--color-text-inverse)">{score}</text>
      </svg>
      <div className="st" style={{ marginTop: 0 }}>{caption}</div>
    </div>
  );
}

/** A ribbon headline: the figure, colour-coded, with its state word beside it. */
export interface RibbonBigProps {
  state: TrustState;
  children?: ReactNode;
  suffix?: ReactNode;
}

export function RibbonBig({ state, children, suffix }: RibbonBigProps) {
  return (
    <div className="big">
      <span className={STATE_WORD_CLASS[state]}>{children}</span>{' '}
      <span style={{ fontSize: 15, color: 'var(--color-text-subtle)' }}>{suffix ?? STATE_WORD[state]}</span>
    </div>
  );
}

/**
 * Every ESFCU trust strip: the shared TrustStrip with ESFCU's state words
 * ("Attention", not "Warning"), its lineage modal, and a persona's `widgets`.
 */
export interface DataTrustStripProps<W> extends Omit<TrustStripProps<W>, 'states' | 'renderTrace'> {
  /** The figure a traceable tile opens the lineage trace on; absent, no trace. */
  lineageFigureId?: string;
  lineageFigures: LineageTraceFigure[];
}

export default function DataTrustStrip<W>({ lineageFigureId, lineageFigures, ...props }: DataTrustStripProps<W>) {
  return (
    <TrustStrip
      {...props}
      states={STATE}
      renderTrace={lineageFigureId ? ({ open, onClose }) => (
        <LineageTraceModal open={open} onClose={onClose} initialFigureId={lineageFigureId} figures={lineageFigures} />
      ) : undefined}
    />
  );
}
