/**
 * TrackLynk answers drawn by shared blocks.
 *
 * The evidence-and-trust table only reads a frozen fixture, so it is composed
 * here from the catalog (stack, data_table, text, illustrative_note), each
 * figure read from the client's data. The maps, the live muster board, the
 * expandable flagged-jobs table, the asset card, the hand-off action cards,
 * the permit detail, the headcount reconciliation and the unit roll-up stay
 * bespoke: their look (state-tinted tiles, the sources-to-figure flow, red
 * flagged rows and bars) is not one the shared blocks draw.
 */
import { spec } from '@core/catalog/bespoke';
import reconciliation from '@/data/aramco/hse-gm/reconciliation.json';

const muted = (text: string) => ({ type: 'text', props: { text, tone: 'muted', size: 'sm' } });

/** Every headline figure with its source and freshness; reconciled figures say so. */
export const evidenceTrust = spec('stack', {
  gap: 'sm',
  title: 'Can I trust these numbers?',
  children: [
    muted('Every figure carries its source and its freshness. Anything reconciled from more than one source says so, and the reconciliation is logged for audit.'),
    { type: 'illustrative_note', props: {} },
    {
      type: 'data_table',
      props: {
        caption: 'Headline figures with source and freshness',
        columns: [
          { key: 'figure', label: 'Figure' },
          { key: 'value', label: 'Value' },
          { key: 'source', label: 'Source', subKey: 'reconciled' },
          { key: 'freshness', label: 'Freshness' },
        ],
        rows: reconciliation.trustedFigures.map((f) => ({ figure: f.label, value: f.value, source: f.source, reconciled: f.reconciled ? 'Reconciled' : null, freshness: f.freshness })),
      },
    },
  ],
});
