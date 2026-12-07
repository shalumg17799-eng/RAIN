/**
 * The rev D comparison's two committed files, typed.
 *
 * `pc9SopRevDInput.json` is what the live comparison is given (written from
 * `sopDiffInput()` and pinned to it by sopRevisions.test.ts), and
 * `pc9SopRevDFallback.json` is the answer shown, labelled, when the live run
 * cannot happen. Components never import JSON, so they read both through here.
 *
 * The result keeps the server's snake_case keys: it is the model's answer as
 * `/api/sop-diff` returns it, and the fallback has the same shape on purpose.
 *
 * ILLUSTRATIVE. The procedure, its revisions and the course are invented.
 */
import fallbackJson from './pc9SopRevDFallback.json';
import inputJson from './pc9SopRevDInput.json';

/** One procedure step the revision changed. */
export interface SopDiffChangedStep {
  step: number;
  before: string;
  after: string;
  what_changed: string;
}

/** A hotspot detail a rewritten slide replaces, by point number. */
export interface SopDiffPoint {
  n: number;
  detail: string;
}

/** One slide the comparison touched: rewritten, or following the procedure's text. */
export interface SopDiffSlide {
  slide_id: string;
  lesson: number;
  /** 'rewrite' when the slide's authored text changes. */
  action: string;
  reason: string;
  heading?: string;
  body?: string[];
  callout?: string;
  points?: SopDiffPoint[];
  narration?: string;
}

/** A knowledge-check question the comparison replaced. */
export interface SopDiffQuestion {
  question: number;
  reason: string;
  q: string;
  options: string[];
  answer: number;
  why: string;
}

/** What the comparison returns, live or committed. */
export interface SopDiffResult {
  summary: string;
  changed_steps: SopDiffChangedStep[];
  applies_to?: string;
  slides: SopDiffSlide[];
  questions: SopDiffQuestion[];
}

/** The committed answer: prepared by hand, or recorded from a real run. */
export interface SopDiffFallback {
  /** 'prepared' or 'recorded'. */
  provenance: string;
  note?: string;
  /** Set on a recorded run. */
  model?: string;
  /** ISO time of a recorded run. */
  recordedAt?: string;
  result: SopDiffResult;
}

/** A hotspot on a slide of the course as it stood before rev D. */
export interface SopDiffInputHotspot {
  n: number;
  label: string;
  detail: string;
}

/** A slide of the course as the comparison reads it (version 1.0). */
export interface SopDiffInputSlide {
  id: string;
  lesson: number;
  kind: string;
  heading: string;
  body?: string[];
  callout?: string;
  steps?: Array<{ n?: number; text: string; fromSop?: boolean }>;
  hotspots?: SopDiffInputHotspot[];
  question?: number;
  source: string;
}

/** A knowledge-check question of the course as it stood before rev D. */
export interface SopDiffInputQuestion {
  question: number;
  q: string;
  options: string[];
  answer: number;
  why: string;
}

/** The committed input file, as far as the cards read it. */
export interface SopDiffCommittedInput {
  change: string;
  course: {
    id: string;
    title: string;
    version: string;
    builtFrom: string;
    lessons: Array<{ lesson: number; title: string }>;
    slides: SopDiffInputSlide[];
    knowledgeCheck: SopDiffInputQuestion[];
  };
}

const FALLBACK: SopDiffFallback = fallbackJson;
const INPUT: SopDiffCommittedInput = inputJson;

/** The committed answer shown, labelled, when the live comparison cannot run. */
export function getSopDiffFallback(): SopDiffFallback {
  return FALLBACK;
}

/** The course before rev D, exactly as the live comparison is given it. */
export function getSopDiffInput(): SopDiffCommittedInput {
  return INPUT;
}
