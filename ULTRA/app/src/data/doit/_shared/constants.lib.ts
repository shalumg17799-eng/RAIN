/** Declarations split out of constants.ts to keep it under 400 lines; behaviour unchanged. */


/**
 * Canonical numbers for the Maryland DoIT (VOCE) tenant.
 *
 * Every figure here is ILLUSTRATIVE. Nothing describes real Maryland program
 * data — the Data Sources screen carries that statement.
 *
 * One rule governs this file: a number the viewer watches the UI compute must
 * agree with every number quoted about it afterwards. That is why
 * `computeValidCount` exists rather than a hardcoded total — the cleaning card,
 * the cleaning receipt and the report's methodology line all call it, so they
 * cannot drift from each other no matter which fixes the author accepts.
 */

// ─── Survey 1 — Maryland Resident Experience Survey (closed) ────────
export const SURVEY_1_TOTAL = 212;

export type CleaningKey = 'incomplete' | 'duplicates' | 'speeders' | 'junk' | 'zipcodes';

export type CleaningSelection = Record<CleaningKey, boolean>;

/**
 * Speeders start UNCHECKED and the other four checked.
 *
 * That is a content decision, not an accident: it makes the golden path compute
 * 212 − 8 − 2 = 202 on screen, which is the figure every downstream card and the
 * cross-survey total quote. A viewer who just watched the card derive 202 will
 * believe a report footnote that says 202. Checking the speeders row instead
 * yields 188, and the methodology line follows it there.
 */
export const DEFAULT_CLEANING: CleaningSelection = {
  incomplete: true,
  duplicates: true,
  speeders: false,
  junk: true,
  zipcodes: true,
};
