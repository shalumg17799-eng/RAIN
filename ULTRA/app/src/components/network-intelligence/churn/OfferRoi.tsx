import { OFFERS, REFRESH } from '@/data/lyte-fiber/_shared/constants';
import { ActionList } from '@/components/network-intelligence/shared/DraftActions';
import { GroupLabel, CardShell, Pill, SourceRow, TableScroll, td, th } from '@/components/network-intelligence/shared/kit';

/**
 * Step 5, "What should I do?": the offer return table by segment (save rate,
 * cost, 90-day hold rate) with the recommended row highlighted, and the three
 * drafted actions (Marshall save campaign, KGV-07 field ticket, Kingsville
 * service credit), each with Approve, Edit and View evidence.
 */
export interface OfferRoiProps {
  points?: string[];
  actions?: string[];
}

export function OfferTable() {
  return (
    <TableScroll>
      <table className="w-full min-w-[34rem]">
        <caption className="sr-only">Retention offer return by segment</caption>
        <thead>
          <tr className="border-b border-border-subtle">
            <th scope="col" className={th}>Offer</th>
            <th scope="col" className={th}>Segment</th>
            <th scope="col" className={`${th} text-right`}>Save rate</th>
            <th scope="col" className={`${th} text-right`}>Cost a month</th>
            <th scope="col" className={`${th} text-right`}>Held 90 days</th>
          </tr>
        </thead>
        <tbody>
          {OFFERS.map((o) => (
            <tr key={o.id} className={`border-b border-border-subtle last:border-0 ${o.recommended ? 'bg-brand/[0.06]' : ''}`}>
              <td className={`${td} font-semibold text-text`}>
                {o.offer} {o.recommended && <Pill tone="good">Recommended</Pill>}
              </td>
              <td className={td}>{o.segment}</td>
              <td className={`${td} text-right font-semibold tabular-nums text-text`}>{o.saveRate}%</td>
              <td className={`${td} text-right tabular-nums`}>${o.monthlyCost}</td>
              <td className={`${td} text-right tabular-nums`}>{o.hold90}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableScroll>
  );
}

export default function OfferRoi({ points, actions = ['marshall_campaign', 'kgv07_ticket', 'kingsville_credit'] }: OfferRoiProps) {
  return (
    <CardShell eyebrow="Automated action · retention" title="Offer return by segment, and the drafts ready for approval" points={points}>
      <GroupLabel>Offer return by segment</GroupLabel>
      <OfferTable />
      <p className="mt-1 text-[11.5px] text-text-subtle">Cost: foregone revenue a month. Held: still active after 90 days.</p>
      <div className="mt-4">
        <GroupLabel>Drafted, awaiting your approval</GroupLabel>
        <ActionList ids={actions} />
      </div>
      <SourceRow
        sources={[
          { name: 'Salesforce', asOf: REFRESH.salesforce },
          { name: 'Billing', asOf: REFRESH.billing },
          { name: 'GoCare', asOf: REFRESH.gocare },
          { name: 'Churn model', asOf: REFRESH.fabric },
        ]}
      />
    </CardShell>
  );
}
