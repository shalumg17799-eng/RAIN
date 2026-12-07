/**
 * The AI Billing Workbench (AT&T) — the wording of its Data Sources posture panel: the real, sourced
 * facts and what is illustrative. Drawn by the shared
 * components/common/DataPosturePanel (moved verbatim from the former AttDataPosture component).
 */

// Telecom / AI Billing Workbench data posture. The chrome is AT&T-branded but
// the data is not AT&T's, and that gap is exactly what this panel exists to
// close — spec §2 states the demo models a representative consumer telecom.
// This is the one screen a presenter must read before demoing.
const ATT_DISCLOSURES = [
  'The interface is AT&T-branded; the data is not AT&T data. This demo models a representative consumer telecom billing operation, and no figure on any screen describes AT&T\'s actual billing, systems, or error rates.',
  'Every value is illustrative: account numbers, customer names, dollar amounts, confidence scores, agent metrics and KPIs are representative and were authored for this prototype.',
  'The subject matter is billing errors. Say the previous two points out loud when presenting — an AT&T-branded screen showing 207 anomalies and $4,830.14 at risk will otherwise be read as a claim about AT&T rather than a demonstration of the workbench.',
  'Source-system naming is vendor-agnostic. The workbench reads whatever billing, rate-card, tax and rebilling systems an operation already runs; no specific vendor is named or required.',
];

export const ATT_DATA_POSTURE = { lines: ATT_DISCLOSURES };
