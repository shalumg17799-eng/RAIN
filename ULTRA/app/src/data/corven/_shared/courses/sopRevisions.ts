/**
 * What the live rev D comparison is given: both revisions of the PC-9 lockout
 * procedure, and the technician course as it stood before rev D (version 1.0).
 *
 * The course in this repository is version 1.1, rev D already in, because that
 * is what Marcus takes. The comparison needs the course from before, so 1.0 is
 * derived here from 1.1: every step line that is the procedure's own text is
 * put back to its rev C wording, and the few authored lines that rev D
 * introduced are put back to what they said before (`V10_TEXT`). Nothing else
 * differs, so the model is shown the real course and not a summary of it.
 *
 * The server cannot import TypeScript, so `sopDiffInput()` is written to a
 * committed JSON file and pinned to this module by sopRevisions.test.ts, the
 * same arrangement as the film brief.
 *
 * ILLUSTRATIVE. The procedure, its revisions and the course are invented.
 */
import { KNOWLEDGE_CHECK, LOCKOUT_STEPS, MARCUS, MODULE_LESSONS, SOP, SOP_CHANGE } from '../constants';
import type { CourseDefinition, CourseSlide } from './types';

/** The procedure's eight steps at rev C: step 4 has no gauge check. */
export const SOP_REV_C_STEPS: readonly string[] = LOCKOUT_STEPS.map((t, i) => (i + 1 === SOP_CHANGE.step ? SOP_CHANGE.before : t));

/**
 * At rev D, as the procedure states it. Marcus's course carries step 4 without
 * the applicability clause, because his unit has the accumulator package; the
 * procedure itself says who the step is for.
 */
export const SOP_REV_D_STEPS: readonly string[] = LOCKOUT_STEPS.map((t, i) => (i + 1 === SOP_CHANGE.step ? SOP_CHANGE.after : t));

/**
 * Authored text at version 1.0, where it differs from 1.1. Keyed by slide id;
 * `lines` replaces body lines by index and `points` hotspot details by point
 * number, keeping the rest.
 */
const V10_TEXT: Record<string, { heading?: string; callout?: string; lines?: Record<number, string>; points?: Record<number, string> }> = {
  'pc9-s01': { lines: { 1: `Built from ${SOP.id} rev ${SOP.currentRev} and the ${MARCUS.yard} PC-9` } },
  'pc9-s02': { lines: { 1: 'Prove the accumulator is bled before control power is isolated' } },
  'pc9-s05': {
    points: {
      4: 'Bleed to zero. Do this before the cabinet.',
      5: 'The PC-9 cabinet disconnect. Isolate control power only after the accumulator is bled.',
    },
  },
  'pc9-s06': { heading: 'Bleed the accumulator, then control power', callout: 'Bleed first. Power second.' },
  'pc9-s11': { lines: { 1: 'A quiet pump is not a bled accumulator.' } },
};

/** Question 2 at version 1.0, before rev D gave it the PG-3 check to test. */
export const V10_QUESTION_2 = {
  q: `On ${MARCUS.unit}, which isolation point comes straight after the suction and discharge valves?`,
  options: ['The PC-9 cabinet disconnect', 'The high-rate accumulator', 'The engine'],
  answer: 1,
  why: 'Step 4 is the accumulator. Control power at the cabinet is step 5, after it.',
};

/** A course step line, marked when it is the procedure's own text. */
function stepAtV10(step: NonNullable<CourseSlide['steps']>[number]) {
  const fromSop = step.n !== undefined && step.text === LOCKOUT_STEPS[step.n - 1];
  return {
    ...(step.n !== undefined ? { n: step.n } : {}),
    text: fromSop ? SOP_REV_C_STEPS[step.n! - 1] : step.text,
    ...(fromSop ? { fromSop: true } : {}),
  };
}

/** One slide of the 1.0 course, as the model reads it. */
function slideAtV10(s: CourseSlide) {
  const over = V10_TEXT[s.id] ?? {};
  const body = s.body?.map((line, i) => over.lines?.[i] ?? line);
  return {
    id: s.id,
    lesson: s.lesson,
    kind: s.kind,
    heading: over.heading ?? s.heading,
    ...(body ? { body } : {}),
    ...(s.callout ? { callout: over.callout ?? s.callout } : {}),
    ...(s.steps ? { steps: s.steps.map(stepAtV10) } : {}),
    ...(s.hotspots
      ? { hotspots: s.hotspots.map((h) => ({ n: h.n, label: h.label, detail: over.points?.[h.n] ?? h.detail })) }
      : {}),
    ...(s.questionIndex !== undefined ? { question: s.questionIndex + 1 } : {}),
    source: `${s.source.doc}, ${s.source.ref.replace(`rev ${SOP.nextRev}`, `rev ${SOP.currentRev}`)}`,
  };
}

/** The input the server sends, whole. */
export function sopDiffInput(course: CourseDefinition) {
  const check = KNOWLEDGE_CHECK.map((q, i) => (i === 1 ? V10_QUESTION_2 : q));
  return {
    change: 'pc9-sop-114-rev-d',
    procedure: {
      id: SOP.id,
      // The constant's title carries an em dash; the model copies what it reads.
      title: SOP.title.replace(' — ', ', '),
      issued: `${SOP_CHANGE.issued} by ${SOP_CHANGE.issuedBy}`,
      reason: SOP_CHANGE.reason,
      [`rev${SOP.currentRev}`]: SOP_REV_C_STEPS.map((text, i) => ({ step: i + 1, text })),
      [`rev${SOP.nextRev}`]: SOP_REV_D_STEPS.map((text, i) => ({ step: i + 1, text })),
    },
    course: {
      id: course.id,
      title: course.title,
      version: '1.0',
      builtFrom: `${SOP.id} rev ${SOP.currentRev}`,
      lessons: MODULE_LESSONS.map((l, i) => ({ lesson: i + 1, title: l.title })),
      slides: course.slides.map(slideAtV10),
      knowledgeCheck: check.map((q, i) => ({ question: i + 1, q: q.q, options: [...q.options], answer: q.answer, why: q.why })),
    },
  };
}

export type SopDiffInput = ReturnType<typeof sopDiffInput>;
