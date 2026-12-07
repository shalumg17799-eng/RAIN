import SharedLineageTraceModal, { type LineageTraceModalProps } from '@/components/presentation/LineageTraceModal';
import { ACCENT_SOFT } from './tokens';

/** ESFCU's lineage trace: the shared modal in ESFCU's warm accent and navy tint. */
export default function LineageTraceModal(props: LineageTraceModalProps) {
  return <SharedLineageTraceModal accent={ACCENT_SOFT} scrim="rgba(0,26,50,0.55)" {...props} />;
}
