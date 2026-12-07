/**
 * The CEO's membership panel drawn by shared blocks. It keeps the exhibit
 * furniture the spec asks for (source, as-of date, confidence, and whether the
 * figures are real or illustrative), and every figure is read from the
 * persona's data file.
 */
import { spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';

const muted = (text: string) => ({ type: 'text', props: { tone: 'muted', size: 'sm', text } });

interface Exhibit {
  source?: string;
  as_of?: string;
  confidence?: number;
  provenance?: string;
}

/** The exhibit footer: source and as-of date, the confidence figure, and the illustrative marker unless the figures are real. */
function exhibitFooter(e: Exhibit) {
  return [
    ...(e.source || e.as_of ? [muted([e.source, e.as_of ? `as of ${e.as_of}` : null].filter(Boolean).join(' · '))] : []),
    ...(e.confidence != null ? [{ type: 'confidence_badge', props: { score: e.confidence } }] : []),
    ...(e.provenance === 'esfcu' || e.provenance === 'industry' ? [] : [{ type: 'illustrative_note', props: { size: 'sm' } }]),
  ];
}

interface BusinessHealth extends Exhibit {
  note: string;
  membership: { display: string; real: boolean; growth_yoy_pct: number; sparkline: number[] };
  capital: { net_worth_ratio_pct: number; status: string; threshold_pct: number; real: boolean };
  division: { members: number; primary_depositor_rate_pct: number; merged_effective: string; field_of_membership: string; real_note: string };
  segments: Array<{ segment: string; members: number }>;
  footprint: { branches: number; state: string };
}

/** Membership, the Howard University division and capital, then the field of membership by segment. */
export function membershipCard(bh: BusinessHealth): ContractSpec {
  const maxSeg = Math.max(...bh.segments.map((s) => s.members));
  return spec('stack', {
    gap: 'sm',
    title: 'Membership, the Howard University division, and capital',
    children: [
      muted(bh.note),
      {
        type: 'grid',
        props: {
          columns: 3,
          gap: 'sm',
          children: [
            {
              type: 'metric_card',
              props: {
                title: 'Members',
                figure: bh.membership.display,
                ...(bh.membership.real ? { eyebrow: 'Real' } : {}),
                trend: { dir: 'up', tone: 'improving', delta: `+${bh.membership.growth_yoy_pct}% YoY` },
                series: bh.membership.sparkline,
              },
            },
            {
              type: 'metric_card',
              props: {
                title: 'HU Division',
                figure: bh.division.members.toLocaleString('en-US'),
                status: 'warning',
                statusLabel: `${bh.division.primary_depositor_rate_pct}% are primary depositors`,
                footnote: `Merged ${bh.division.merged_effective} · ${bh.division.field_of_membership}`,
              },
            },
            {
              type: 'metric_card',
              props: {
                title: 'Net Worth',
                figure: `${bh.capital.net_worth_ratio_pct}%`,
                ...(bh.capital.real ? { eyebrow: 'Real' } : {}),
                status: 'good',
                statusLabel: bh.capital.status,
                footnote: `Well above the ${bh.capital.threshold_pct}% threshold — the room the board has to act.`,
              },
            },
          ],
        },
      },
      muted(`Field of membership — ${bh.footprint.branches} branches across ${bh.footprint.state}`),
      {
        type: 'data_table',
        props: {
          caption: 'Field of membership by segment',
          columns: [
            { key: 'segment', label: 'Segment' },
            { key: 'members', label: 'Members', kind: 'bar', max: maxSeg },
          ],
          rows: bh.segments.map((s) => ({ segment: s.segment, members: s.members })),
        },
      },
      muted(bh.division.real_note),
      ...exhibitFooter(bh),
    ],
  });
}
