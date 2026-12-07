import { COUNTIES, STATE, num, usdM } from '@/data/rain/_shared/constants';
import type { Access } from '@/data/rain/_shared/contract';
import { WORKBENCHES } from '@/data/rain/_shared/contract';
import WorkbenchLayout from '../shell/WorkbenchLayout';
import { RainCard, ResponsiveTable } from '../shell/rainKit';
import { CountyMap } from '../cards/state';
import { usePaneContext } from './useWorkbench';

/**
 * Value Insights at state scope: the state lead's aggregated, de-identified
 * view by county. The provider-scope view (PMPM, the gap waterfall, segments),
 * which only the CEO persona used, was removed with the CEO persona.
 */
export default function ValueInsights({ access }: { access: Access }) {
  usePaneContext({ label: `State scope: ${STATE.networks} networks, ${num(STATE.members)} members`, chips: [] });
  return (
    <WorkbenchLayout meta={WORKBENCHES.valueInsights} access={access} label="Aggregated, de-identified">
      <RainCard eyebrow="State scope" title={`${STATE.networks} participating networks · ${STATE.sites} sites · ${num(STATE.members)} members`} label="Aggregated, de-identified">
        <ResponsiveTable
          caption="Cost and use by county"
          rows={COUNTIES}
          rowKey={(c) => c.id}
          columns={[
            { key: 'name', label: 'County', render: (c) => <span className="font-semibold">{c.name}</span> },
            { key: 'members', label: 'Members', align: 'right', render: (c) => num(c.members) },
            { key: 'ed', label: 'Avoidable ED / 1,000', align: 'right', render: (c) => c.edPer1000 },
            { key: 'lv', label: 'Low-value care', align: 'right', render: (c) => usdM(c.lowValue, 2) },
            { key: 'bp', label: 'BP control', align: 'right', render: (c) => `${c.bpControlPct}%` },
          ]}
        />
        <p className="mt-2 text-[12px] text-text-muted">
          Avoidable ED {STATE.edPer1000} per 1,000 and {usdM(STATE.lowValue)} in low-value care across the four networks. No identified patient data at state scope.
        </p>
      </RainCard>
      <CountyMap mode="ed" />
    </WorkbenchLayout>
  );
}
