/**
 * ESFCU CRO — what `/fraud-operations` shows: the alert queue, the cases, the
 * link graph, the SAR items and the trust strip with its lineage.
 *
 * The one seam between the page and its fixtures. Synchronous because the
 * fixtures are bundled; pointing it at an API later is a change here (and an
 * async load in the page), nowhere else.
 */
import queue from './alertQueue.json';
import cases from './cases.json';
import linkGraph from './linkGraph.json';
import sarItems from './sarItems.json';
import trust from './trustStrip.json';
import lineage from './lineage.json';

export function getFraudOperations() {
  return { queue, cases, linkGraph, sarItems, trust, lineage };
}
