import { useSyncExternalStore } from 'react';
import { KNOWLEDGE_CHECK } from '@/data/corven/_shared/constants';
import type { TrainingProgress } from '@/data/corven/_shared/training';

/**
 * Module-scoped store for Marcus's progress through the PC-9 course.
 *
 * ONE STORE, FOUR RENDERINGS. The inline module in the conversation, the
 * full-screen course player, the phone stage and the player embedded in the
 * Corven Learning mock all read and write this. That is what makes "your
 * progress carries over either way" true: the position is a slide index into
 * the one course definition, and each rendering shows that slide its own way.
 *
 * It also holds what the dashboard needs to show the after state: whether the
 * check was passed, whether the LMS has the record, and whether the renewal is
 * on his calendar.
 *
 * Same reason as AMISA's `directorState` for living outside React: cards
 * render through `manifest.inlineComponents`, which is re-invoked per message,
 * so a choice made inside a card has to live outside it or a re-render forgets
 * it. `passed` and `scheduled` are written from the manifest's `onFlowEnter`,
 * never from a button handler, because every confirm label is also a chip and
 * clicking the chip bypasses the button.
 */

export interface TechState {
  slide: number;
  furthest: number;
  answers: Readonly<Record<number, number>>;
  passed: boolean;
  lmsRecorded: boolean;
  scheduled: boolean;
}

const initial = (): TechState => ({
  /** Index into the course's slides. 0 is the title slide. */
  slide: 0,
  /** Furthest slide reached, so "in progress" survives going back to the cover. */
  furthest: 0,
  /** Question index → the option index he picked most recently. */
  answers: {},
  /** The knowledge check was submitted with every answer right. */
  passed: false,
  /** The completion has been written to the LMS transcript. */
  lmsRecorded: false,
  /** The renewal lessons are on his calendar. */
  scheduled: false,
});

let state: TechState = initial();
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function getTechState(): TechState {
  return state;
}

export function resetTechState(): void {
  state = initial();
  emit();
}

export function useTechState(): TechState {
  return useSyncExternalStore(subscribe, getTechState, getTechState);
}

export function setSlide(slide: number): void {
  const next = Math.max(0, slide);
  state = { ...state, slide: next, furthest: Math.max(state.furthest, next) };
  emit();
}

export function answer(question: number, option: number): void {
  state = { ...state, answers: { ...state.answers, [question]: option } };
  emit();
}

/** How many of the questions currently hold the right answer. */
export function correctCount(s: TechState = state): number {
  return KNOWLEDGE_CHECK.filter((q, i) => s.answers[i] === q.answer).length;
}

/** The pass rule: every question right. Read by the manifest's `resolveFlowKey`. */
export function allCorrect(s: TechState = state): boolean {
  return correctCount(s) === KNOWLEDGE_CHECK.length;
}

/** Called from `onFlowEnter('tech_passed')`: passed, and written to the LMS. */
export function markPassed(): void {
  state = { ...state, passed: true, lmsRecorded: true };
  emit();
}

/** Called from `onFlowEnter('tech_scheduled')`. */
export function markScheduled(): void {
  state = { ...state, scheduled: true };
  emit();
}

/** The shape `marcusTraining()` and `marcusSummary()` take. */
export function progressOf(s: TechState = state): Required<TrainingProgress> {
  return { passed: s.passed, scheduled: s.scheduled, started: s.furthest > 0 };
}
