/**
 * The Data Sources page's posture panel: which facts are real and sourced, and
 * what is illustrative. One component for every tenant; each tenant's wording
 * is data (`src/data/<tenant>/_shared/dataPosture.ts`), bound in its manifest's
 * `pages.dataSourcesPanel` with `dataPosturePanel(…)` (./bindDataPosture).
 *
 *  • `facts` and `sources` — the verified public backdrop (BackdropFacts);
 *  • `lines` — the disclosures (DataPostureNotice);
 *  • `backdrop` — a tenant's own backdrop drawn instead of the fact table when
 *    its public frame needs more than rows of text (a slot, not data).
 */
import type { ComponentType } from 'react';
import BackdropFacts from './BackdropFacts';
import DataPostureNotice from './DataPostureNotice';

export interface DataPosture {
  /** `[label, value]` rows of real, published facts. */
  facts?: string[][];
  /** The line naming where the facts come from. */
  sources?: string;
  /** What is illustrative, unnamed or fictional, one statement per line. */
  lines: string[];
}

export interface DataPosturePanelProps extends DataPosture {
  backdrop?: ComponentType;
}

export default function DataPosturePanel({ facts, sources, lines, backdrop: Backdrop }: DataPosturePanelProps) {
  return (
    <>
      {Backdrop ? <Backdrop /> : null}
      {facts ? <BackdropFacts facts={facts} sources={sources} /> : null}
      <DataPostureNotice lines={lines} />
    </>
  );
}
