/**
 * Timothy's business-health card as shared blocks. Every figure is read from
 * his data file (data/ussfcu/ceo/businessHealth.json), never retyped here.
 */
import { spec } from '@core/catalog/bespoke';
import bh from '@/data/ussfcu/ceo/businessHealth.json';

function fmtUsd(v: number) {
  if (v >= 1000000) return `$${(v / 1000000).toFixed(1)}M`;
  if (v >= 1000) return `$${(v / 1000).toFixed(0)}K`;
  return `$${v}`;
}

const maxRegion = Math.max(...bh.members_by_region.map((r) => r.members));

/** Business health: members with their trend, net income against plan, net worth, and members by region. */
export const businessHealthCard = spec('stack', {
  gap: 'sm',
  title: 'Business health — a strong, well-run institution',
  children: [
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
              figure: bh.membership.value.toLocaleString('en-US'),
              trend: { dir: 'up', tone: 'improving', delta: `+${bh.membership.growth_ytd_pct}% YTD` },
              series: bh.membership.sparkline,
            },
          },
          {
            type: 'metric_card',
            props: {
              title: 'Net Income YTD',
              figure: fmtUsd(bh.net_income.actual_usd),
              trend: { dir: 'up', tone: 'improving', delta: `+${bh.net_income.vs_plan_pct}% vs plan` },
              footnote: `Plan ${fmtUsd(bh.net_income.plan_usd)}`,
            },
          },
          {
            type: 'metric_card',
            props: {
              title: 'Net Worth',
              figure: `${bh.capital.net_worth_ratio_pct}%`,
              status: 'good',
              statusLabel: bh.capital.status,
            },
          },
        ],
      },
    },
    { type: 'text', props: { tone: 'muted', size: 'sm', text: 'Members by region — concentrated in the DMV, national tail growing' } },
    {
      type: 'data_table',
      props: {
        caption: 'Members by region',
        columns: [
          { key: 'region', label: 'Region' },
          { key: 'members', label: 'Members', kind: 'bar', max: maxRegion },
        ],
        rows: bh.members_by_region.map((r) => ({ region: r.region, members: r.members })),
      },
    },
  ],
});
