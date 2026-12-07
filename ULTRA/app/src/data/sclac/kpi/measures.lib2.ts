/** Declarations split out of measures.ts to keep it under 400 lines; behaviour unchanged. */
import type { Measure } from './measures.lib1';
import { PART1_MEASURES } from './measures.part1';
import { PART2_MEASURES } from './measures.part2';
import { PART3_MEASURES } from './measures.part3';
import { PART4_MEASURES } from './measures.part4';
import { PART5_MEASURES } from './measures.part5';

// ─── the measures: Jeff's and Nancy's 46, and the CX Director's 13 index measures ──
export const MEASURES: Measure[] = [...PART1_MEASURES, ...PART2_MEASURES, ...PART3_MEASURES, ...PART4_MEASURES, ...PART5_MEASURES];
