import { HoldReceipt } from './QueueCards';
import { ReferralPackage } from './GovernanceCards';

/**
 * /cases — the held cluster, the referral package, the fast-review
 * assignments, and the shared summary (spec §12.2).
 */
export default function CasesPageBody() {
  return (
    <div className="space-y-3">
      <HoldReceipt />
      <ReferralPackage />
    </div>
  );
}
