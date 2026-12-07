/** Declarations split out of CxIndex.jsx to keep it under 400 lines; behaviour unchanged. */
import { HOLD_BELOW_SHARE, MEASURES } from '@/data/sclac/_shared/cxIndex';

/**
 * The Court Experience Index views (CX program feedback, Oct 15): the answer
 * band, the coverage gauge, the five voices, the journey band and the measure
 * registry. Every value carries its data label; no direction word is shown on
 * illustrative values; the overall score is a preview while fewer than half
 * the measures have data.
 */
export const total = MEASURES.length;

export const needed = Math.ceil(total * HOLD_BELOW_SHARE);

export const ILLUSTRATIVE_LOAD = 'Oct 1, 2026 (illustrative)';

export const STEPS = [
  ['Siloed data', 'Every channel in its own system'],
  ['Unify', 'One data layer, owners named'],
  ['Insight', 'The Court Experience Index'],
  ['Action', 'Owned, approval-gated changes'],
  ['Impact', 'The index moves, on Court data'],
];
