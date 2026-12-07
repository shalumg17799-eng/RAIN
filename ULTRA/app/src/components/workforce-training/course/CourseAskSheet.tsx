import type { RefObject } from 'react';
import { X } from 'lucide-react';
import type { CourseSlide } from '@/data/corven/_shared/courses/types';
import type { AskMessage } from './courseAsk';

interface CourseAskSheetProps {
  slide: CourseSlide;
  index: number;
  messages: AskMessage[];
  typing: boolean;
  /** The scrolling thread, so the player can keep it pinned to the latest message. */
  threadRef: RefObject<HTMLDivElement | null>;
  onAsk: (question: string, answer: string, from: CourseSlide) => void;
  onClose: () => void;
}

/** "Ask about this slide": the scripted thread over the stage, with this slide's questions as chips. */
export default function CourseAskSheet({ slide, index, messages, typing, threadRef, onAsk, onClose }: CourseAskSheetProps) {
  const chips = slide.ask ?? [];
  return (
    <div className="cv-sheet" role="dialog" aria-label="Ask about this slide">
      <div className="cv-sheet-head">
        <span className="ctx">
          Slide {index + 1} · {slide.heading}
        </span>
        <span className="ttl">Ask about this slide</span>
        <button type="button" onClick={onClose} aria-label="Close questions">
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="cv-thread" ref={threadRef}>
        {messages.length === 0 && !typing && (
          <p className="cv-msg ai">Ask anything about this slide. Answers come from the course and the documents it was built from.</p>
        )}
        {messages.map((m) => (
          <p key={m.id} className={`cv-msg ${m.role}`}>
            {m.text}
            {m.role === 'ai' && m.from && (
              <span className="src">
                From {m.from.source.doc}, {m.from.source.ref}
              </span>
            )}
          </p>
        ))}
        {typing && (
          <p className="cv-msg ai" aria-label="Answering">
            <span className="cv-typing">
              <span />
              <span />
              <span />
            </span>
          </p>
        )}
      </div>
      {!typing && chips.length > 0 && (
        <div className="cv-chips">
          {chips.map((q) => (
            <button key={q.q} type="button" onClick={() => onAsk(q.q, q.a, slide)}>
              {q.q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
