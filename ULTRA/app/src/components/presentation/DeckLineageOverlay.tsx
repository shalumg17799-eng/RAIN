import { useState, useEffect } from 'react';
import { backdrop } from '@core/a11y';
import type { LineageFigure } from './LineageFlowCard';

/** A figure the overlay traces; `confidence` is read only when `showConfidence` is on. */
export type DeckLineageFigure = Omit<LineageFigure, 'confidence'> & { confidence?: number };

export interface DeckLineageOverlayProps {
  open: boolean;
  onClose?: () => void;
  /** Every traceable figure; the picker switches between them. */
  figures?: DeckLineageFigure[];
  /** The figure to open on (the first figure when absent). */
  initialId?: string | null;
  title?: string;
  closeLabel?: string;
  okLabel?: string;
  /** Print each figure's confidence. */
  showConfidence?: boolean;
  /** Names the panel as a dialog and closes from a scrim button rather than the backdrop. */
  dialogLabel?: string;
}

/**
 * Deck-native lineage trace: where a figure comes from, source to screen.
 * Opened from a deck's lineage widget and fed the SAME figures as the chat,
 * so the two can never tell different stories about a number. Used by the
 * USSFCU and ESFCU board decks and SCLAC's executive briefing.
 *
 * What differs per deck is copy and one structural choice, all props:
 *   • `title`, `closeLabel`, `okLabel` — the header, close button and footer;
 *   • `showConfidence` — the board decks print each figure's confidence;
 *   • `dialogLabel` — names the panel as a dialog and closes from a scrim
 *     button rather than the backdrop (SCLAC's briefing);
 *   • `initialId` — the figure to open on (the deck re-keys the overlay per
 *     opening, so the initial figure is enough).
 */
export default function DeckLineageOverlay({
  open,
  onClose,
  figures = [],
  initialId,
  title = 'Lineage on demand — source to screen',
  closeLabel = 'Close lineage',
  okLabel = 'Traceable — board & NCUA ready',
  showConfidence = true,
  dialogLabel,
}: DeckLineageOverlayProps) {
  const [activeId, setActiveId] = useState(initialId ?? figures[0]?.id);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose?.(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open || !figures.length) return null;
  const fig = figures.find((f) => f.id === activeId) || figures[0];

  return (
    <div className="pm-lin-backdrop" {...(dialogLabel ? {} : backdrop(onClose))}>
      {dialogLabel ? <button type="button" className="pm-scrim-btn" aria-label="Close" tabIndex={-1} onClick={onClose} /> : null}
      <div className="pm-lin-panel" {...(dialogLabel ? { role: 'dialog', 'aria-label': dialogLabel } : {})}>
        <div className="pm-lin-head">
          <span className="pm-lin-title">{title}</span>
          <button type="button" className="pm-lin-x" onClick={onClose} aria-label={closeLabel}>&#10005;</button>
        </div>
        <div className="pm-lin-body">
          <div className="pm-lin-picker">
            {figures.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`pm-lin-pick${f.id === fig.id ? ' on' : ''}`}
                onClick={() => setActiveId(f.id)}
                aria-pressed={dialogLabel ? f.id === fig.id : undefined}
              >
                <span className="pm-lin-pl">{f.label}</span>
                <span className="pm-lin-pv">{f.value}</span>
              </button>
            ))}
          </div>
          <div className="pm-lin-trace">
            <div className="pm-lin-fig">
              <div>
                <div className="pm-lin-fl">{fig.label}</div>
                <div className="pm-lin-fv">{fig.value}</div>
              </div>
              {showConfidence ? <span className="pm-lin-conf">{fig.confidence}% confidence</span> : null}
            </div>
            <div className="pm-lin-chain">
              {fig.chain.map((node, i) => (
                <div className={`pm-lin-node${i === fig.chain.length - 1 ? ' last' : ''}`} key={`${node.system}-${node.stage}-${i}`}>
                  <div className="pm-lin-dot">{i + 1}</div>
                  <div className="pm-lin-nc">
                    <div className="pm-lin-stage">{node.stage}</div>
                    <div className="pm-lin-sys">{node.system}</div>
                    <div className="pm-lin-note">{node.note}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="pm-lin-foot">
              <span>Source: {fig.source} · as of {fig.asOf}</span>
              <span className="pm-lin-ok">{okLabel}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
