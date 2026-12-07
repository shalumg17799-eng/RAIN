/**
 * IllustrativeChip + ProvenanceLine — the trust furniture for the Workbench.
 *
 * Spec §2 is unambiguous: there is no named customer and no real public
 * backdrop behind this demo, so every figure is representative. A demo whose
 * whole subject is "can I trust this number?" cannot afford to be vague about
 * which of its own numbers are invented — so no metric, pattern card or table
 * total ships without one of these beside it.
 *
 * Both pieces are the shared ones in `components/common/IllustrativeDataChip`;
 * what is the Workbench's own is the chip's default tooltip.
 */
import IllustrativeDataChip, { type IllustrativeDataChipProps } from '@/components/common/IllustrativeDataChip';

export { ProvenanceLine } from '@/components/common/IllustrativeDataChip';

const WORKBENCH_NOTE = 'Illustrative figure — a representative consumer telecom, not a named customer.';

export default function IllustrativeChip({ note, ...rest }: IllustrativeDataChipProps) {
  return <IllustrativeDataChip note={note || WORKBENCH_NOTE} {...rest} />;
}
