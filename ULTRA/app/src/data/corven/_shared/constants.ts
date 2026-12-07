/**
 * Corven Energy Services — the canonical numbers behind the automated-training
 * demo. Every figure a card, a tile, a signal or a chat turn quotes starts here.
 *
 * THE STORY THE NUMBERS TELL. One change — the PC-9 pressure-pump control
 * system rolled out from February 2 — is read at three altitudes from the same
 * data:
 *
 *   Marcus Bell (technician)   one of the 214 technicians with the PC-9 gap,
 *                              one of the 438 certs in the Q3 cliff, and the
 *                              name on one of the 11 PC-9 near-misses.
 *   Dana Whitfield (his crew    5 of her 14 techs are in the 214; both of her
 *     supervisor, not a persona) crew's near-misses are among the 11.
 *   Priya Raman (L&D director)  the whole 612-technician PC-9 fleet across six
 *                              regions, and the 438-cert cliff.
 *   Elena Marsh (instructional  builds what Priya requests: the three PC-9
 *     designer)                courses and the rev D amendment, and walks them
 *                              through approval.
 *
 * Load-bearing reconciliations (asserted in corvenData.test.ts):
 *   612 on PC-9 fleets = 398 trained + 214 with the gap
 *   214 = 115 in wave 1 (Permian + Bakken) + 99 in wave 2
 *   289 PC-9 assignments = 214 technicians + 31 supervisors + 44 maintenance
 *   438 certs lapsing in Q3 = 121 July + 187 August + 130 September
 *   398 trained = 142 re-flagged by SOP rev D + 256 no action
 *   16,000 employees = 612 on PC-9 fleets + 15,388 untouched by rev D
 *
 * ILLUSTRATIVE. Corven is a composite built for the demo, not a real company,
 * and every person, unit, SOP number and figure is invented.
 */


// Split by topic to keep each file under the standard's 400 lines. Import from
// here, so callers never need to know which file a figure lives in.
export * from './constants/rollout';
export * from './constants/field';
export * from './constants/requests';
export * from './constants/approvals';
