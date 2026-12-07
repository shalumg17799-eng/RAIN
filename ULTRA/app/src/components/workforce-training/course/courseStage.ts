import type { CSSProperties } from 'react';
import type { CourseDefinition, CourseSlide } from '@/data/corven/_shared/courses/types';

/**
 * The course player's stage: its fixed size, the style helpers for the values
 * that change at run time, and the props every slide renderer shares. Plain
 * values, kept out of the component files so fast refresh keeps working.
 */

/** The fixed stage the slides are drawn on, scaled to fit. */
export const STAGE_W = 1280;
export const STAGE_H = 720;

/** Progress bar duration when no voice is available. */
export const FALLBACK_MS = 9000;

/** The player's three modes: Marcus full screen, inside the LMS frame, or Priya reviewing. */
export type CourseMode = 'learner' | 'embedded' | 'review';

/** Question index → the option index picked most recently. */
export type AnswerMap = Readonly<Record<number, number | undefined>>;

/** What every slide renderer receives from the player. */
export interface SlideContext {
  course: CourseDefinition;
  index: number;
  onGo: (index: number) => void;
  onSubmit: () => void;
  onClose: () => void;
  embedded: boolean;
  review?: boolean;
}

export interface SlideProps {
  slide: CourseSlide;
}

/** The sizer box: the stage's footprint at the current scale. */
export const sizerStyle = (scale: number): CSSProperties => ({ width: STAGE_W * scale, height: STAGE_H * scale });

/** The stage itself, scaled from its top-left corner. */
export const stageStyle = (scale: number): CSSProperties => ({ transform: `scale(${scale})` });

/** The reveal order of an item (`--i` drives its animation delay in the stylesheet). */
export const revealStyle = (i: number): CSSProperties & Record<'--i', number> => ({ '--i': i });

/** The gauge needle, turned to the reading. */
export const needleTransform = (angle: number): string => `rotate(${angle} 150 150)`;
