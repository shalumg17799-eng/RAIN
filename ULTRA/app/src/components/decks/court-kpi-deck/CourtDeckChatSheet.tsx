import { useEffect, useRef } from 'react';
import { SLIDE_LABELS, type SlideId } from '@/data/sclac/kpi/briefing';

/** A line in the briefing's chat thread. */
export interface DeckChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  sources?: string[];
  confidence?: number;
}

export interface PresentationChatSheetProps {
  open: boolean;
  onClose?: () => void;
  slideId: SlideId;
  messages: DeckChatMessage[];
  isTyping: boolean;
  chips: string[];
  onChip: (text: string) => void;
}

// Bottom-sheet chat for the SCLAC Executive Briefing (forked from the ESFCU
// deck). Presentational only: the deck owns the conversation and the resolver.
// Capture-phase Escape closes the sheet, not the deck. Answers carry their
// sources; there is no confidence score, because Ask AI's data has none.
export default function PresentationChatSheet({ open, onClose, slideId, messages, isTyping, chips, onChip }: PresentationChatSheetProps) {
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose?.(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [messages, isTyping, open]);

  if (!open) return null;
  const label = SLIDE_LABELS[slideId] || 'Executive Briefing';

  return (
    <>
      <button type="button" className="pm-chat-scrim" aria-label="Close chat" tabIndex={-1} onClick={onClose} />
      <div className="pm-chat-sheet" role="dialog" aria-label="Ask AI about this briefing">
        <div className="pm-chat-head">
          <span className="pm-chat-ctx">Viewing · {label}</span>
          <span className="pm-chat-title">Ask AI about this briefing</span>
          <button type="button" className="pm-chat-x" onClick={onClose} aria-label="Close chat">&#10005;</button>
        </div>

        <div className="pm-chat-thread" ref={threadRef} aria-live="polite">
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="pm-chat-row user">
                <div className="pm-chat-bubble user">{m.text}</div>
              </div>
            ) : (
              <div key={m.id} className="pm-chat-row ai">
                <div className="pm-chat-bubble ai">
                  <p className="pm-chat-text">{m.text}</p>
                  {m.sources?.length ? (
                    <div className="pm-chat-meta">
                      {m.sources.map((s) => (
                        <span key={s} className="pm-chat-src">{s}</span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ),
          )}
          {isTyping ? (
            <div className="pm-chat-row ai">
              <div className="pm-chat-bubble ai typing" aria-label="Answering">
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : null}
        </div>

        {chips?.length && !isTyping ? (
          <div className="pm-chat-chips">
            {chips.map((c) => (
              <button key={c} type="button" className="pm-chat-chip" onClick={() => onChip(c)}>
                {c}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}
