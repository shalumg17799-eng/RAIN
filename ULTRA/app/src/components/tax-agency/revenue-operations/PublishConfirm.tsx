import { CheckCircle2 } from 'lucide-react';
import { CmModal, PrimaryButton, SecondaryButton } from '@/components/tax-agency/shared/taxAgencyUi';
import { cancelPublish, confirmPublish } from './publishGate';
import { PUBLISH_TARGETS } from '@/data/md-comptroller/revops/data';
import { REFUNDS } from '@/data/md-comptroller/_shared/warehouse';

/** The confirm dialog for publishing the reconciled refund figure (Rhea's overlay). */
export interface PublishConfirmProps {
  onClose: () => void;
}

export default function PublishConfirm({ onClose }: PublishConfirmProps) {
  const cancel = () => {
    cancelPublish();
    onClose();
  };
  const confirm = () => {
    onClose();
    confirmPublish();
  };
  return (
    <CmModal
      eyebrow="Confirm before publishing"
      title={`Publish ${REFUNDS.reconciled.toLocaleString('en-US')} as the refund figure of record?`}
      onClose={cancel}
      actions={
        <>
          <PrimaryButton onClick={confirm} focusOnMount>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Confirm and publish
          </PrimaryButton>
          <SecondaryButton onClick={cancel}>Cancel</SecondaryButton>
        </>
      }
    >
      <p className="text-[13px] leading-relaxed text-text-muted">
        Refunds issued, fiscal year to date, from the {REFUNDS.systemOfRecord.toLowerCase()}: both systems, less {REFUNDS.dedupedReissues} returns
        reissued across the cutover. Once published, these read the same number:
      </p>
      <ul className="mt-2 space-y-1">
        {PUBLISH_TARGETS.map((t) => (
          <li key={t} className="flex items-center gap-2 text-[13px] text-text">
            <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand" aria-hidden="true" />
            {t}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[12px] text-text-subtle">Logged with your name and time. Illustrative: nothing changes in a real system.</p>
    </CmModal>
  );
}
