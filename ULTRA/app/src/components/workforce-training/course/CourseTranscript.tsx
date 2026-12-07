import { X } from 'lucide-react';
import type { CourseSlide } from '@/data/corven/_shared/courses/types';

interface CourseTranscriptProps {
  slides: CourseSlide[];
  /** The slide on screen. */
  current: number;
  onGo: (index: number) => void;
  onClose: () => void;
}

/** Every slide's narration, as a side panel; a row jumps to its slide. */
export default function CourseTranscript({ slides, current, onGo, onClose }: CourseTranscriptProps) {
  return (
    <aside className="cv-side" aria-label="Transcript">
      <div className="cv-side-head">
        <span>Transcript</span>
        <button type="button" onClick={onClose} aria-label="Close the transcript">
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="cv-side-body">
        {slides.map((s, i) => (
          <button key={s.id} type="button" className={`cv-tr${i === current ? ' on' : ''}`} onClick={() => onGo(i)} aria-current={i === current ? 'true' : undefined}>
            <span className="h">
              {i + 1}. {s.heading}
            </span>
            <span className="p">{s.narration}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
