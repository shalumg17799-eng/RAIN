/**
 * A course as data.
 *
 * One definition, several renderers: the inline module in the conversation,
 * the full-screen course player, the phone, and the player embedded in the
 * Corven Learning mock all read the same `CourseDefinition`, and the SCORM
 * manifest is described from it too. That is what stops them disagreeing, and
 * what makes "your progress carries over" true rather than claimed.
 *
 * No course is generated at runtime. The slides are authored once, here.
 */

export type SlideKind =
  | 'title'
  | 'objectives'
  | 'content'
  | 'sequence' // steps revealed in order
  | 'hotspot'
  | 'gauge'
  | 'ordering'
  | 'summary'
  | 'quiz'
  | 'result';

/** One line of a sequence, an ordering exercise or a step list. */
export interface CourseStep {
  /** The SOP step number, when the line is a numbered step. */
  n?: number;
  text: string;
  /** How the line reads: neutral, done wrong, or done right. */
  tone?: 'plain' | 'bad' | 'good' | 'found';
  note?: string;
}

/** A clickable point on the unit schematic. */
export interface CourseHotspot {
  n: number;
  label: string;
  detail: string;
  x: number;
  y: number;
}

export interface CourseSlide {
  /** 'pc9-s10'. Also the key of the slide's narration script. */
  id: string;
  /** 1..6, matches MODULE_LESSONS. 0 for the title and objectives. */
  lesson: number;
  kind: SlideKind;
  heading: string;
  /** On-screen text: short lines. Never the narration script. */
  body?: string[];
  /** One emphasised line under the body. */
  callout?: string;
  /** Spoken script. Also the caption and the transcript. */
  narration: string;
  /** Where the slide came from, e.g. { doc: 'CES-PP-SOP-114', ref: 'step 8' }. */
  source: { doc: string; ref: string };
  /** Set on slides the rev D regeneration touched. */
  revision?: 'D';
  /**
   * A slide the generator flagged for human judgment in review, and how the
   * reviewer resolved it. `draft` is what the generator wrote before the edit.
   */
  flag?: { reason: string; resolved: 'edited' | 'accepted'; draft?: string[] };
  /** Quiz slides index into KNOWLEDGE_CHECK. */
  questionIndex?: number;
  /** Scripted "ask about this slide". */
  ask?: Array<{ q: string; a: string }>;
  steps?: CourseStep[];
  hotspots?: CourseHotspot[];
}

export interface CourseDefinition {
  id: 'pc9-lockout-tech';
  title: string;
  /** 1.1 after rev D. */
  version: '1.0' | '1.1';
  sopRevision: 'C' | 'D';
  /** Must equal MODULE_MINUTES. */
  minutes: number;
  passMark: { correct: number; of: number; retries: 'unlimited' };
  slides: CourseSlide[];
}
