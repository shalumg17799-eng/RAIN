import type { CourseDefinition, CourseSlide } from '@/data/corven/_shared/courses/types';

/**
 * The scripted "ask about this slide" for the course player. Plain functions,
 * kept out of the component files so fast refresh keeps working on them.
 */

/** One message in the ask sheet. `from` is the slide an answer came from. */
export interface AskMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  from?: CourseSlide | null;
}

/** A scripted answer, and the slide it belongs to. */
export interface AskHit {
  q: string;
  a: string;
  from: CourseSlide;
}

let askSeq = 0;
export const nextAskId = (): string => `cva-${++askSeq}`;

const STOP = new Set(['the', 'a', 'an', 'is', 'are', 'to', 'for', 'of', 'on', 'in', 'at', 'i', 'my', 'me', 'do', 'does', 'what', 'this', 'it', 'if', 'and', 'or', 'can']);
const words = (t: string): string[] =>
  String(t)
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 1 && !STOP.has(w));

/** Best scripted answer for typed text: this slide first, then the whole course. */
export function matchAsk(course: CourseDefinition, slide: CourseSlide, text: string): AskHit | null {
  const asked = words(text);
  const score = (q: { q: string; a: string }) => {
    const corpus = words(`${q.q} ${q.a}`);
    return asked.filter((w) => corpus.some((c) => c.startsWith(w) || w.startsWith(c))).length;
  };
  // A one-word question ("PG-3?") only has one word to match on.
  const need = Math.min(2, Math.max(1, asked.length));
  let best: AskHit | null = null;
  let bestScore = 0;
  const consider = (q: { q: string; a: string }, from: CourseSlide, bonus: number) => {
    const sc = score(q) + bonus;
    if (score(q) >= need && sc > bestScore) {
      best = { ...q, from };
      bestScore = sc;
    }
  };
  for (const q of slide.ask ?? []) consider(q, slide, 0.5);
  for (const s of course.slides) if (s !== slide) for (const q of s.ask ?? []) consider(q, s, 0);
  return best;
}
