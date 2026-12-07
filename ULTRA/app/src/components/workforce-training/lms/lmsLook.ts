import { Award, BookOpen, Hand, ShieldCheck, type LucideIcon } from 'lucide-react';
import { CERT_RENEWAL } from '@/data/corven/_shared/constants';
import { LMS_RECORD, TRAINING_IDS, type TrainingItem, type TrainingProgress } from '@/data/corven/_shared/training';

/**
 * How the mock LMS dresses and labels each required item: its tile, its type
 * line, its status pill and whether it launches. Plain values, kept out of the
 * component files so fast refresh keeps working on them.
 */

export interface LmsLook {
  thumb: string;
  icon: LucideIcon;
  type: string;
}

/** What the LMS shows for an item right now, and whether it can be launched. */
export interface LmsStatus {
  label: string;
  cls: string;
  /** The launch button's label, when the item is playable. */
  launch?: string;
  /** Why it does not launch, when it is not. */
  blocked?: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-06-19' → 'Jun 19'. */
export const shortDate = (iso: string | undefined): string => {
  if (!iso) return '';
  const [, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}`;
};

export const LOOK: Readonly<Partial<Record<string, LmsLook>>> = {
  [TRAINING_IDS.pc9]: { thumb: 't1', icon: ShieldCheck, type: 'SCORM 1.2 course' },
  [TRAINING_IDS.renewal]: { thumb: 't2', icon: Award, type: 'Certification, 4 lessons' },
  [TRAINING_IDS.hand]: { thumb: 't4', icon: Hand, type: 'Catalog course' },
  [TRAINING_IDS.vendor]: { thumb: 't3', icon: BookOpen, type: 'Vendor e-learning' },
};

export function lmsStatus(item: TrainingItem, { passed, started }: TrainingProgress): LmsStatus {
  switch (item.id) {
    case TRAINING_IDS.pc9:
      if (passed) return { label: `Completed today, score ${LMS_RECORD.score}`, cls: 'done', launch: 'Review course' };
      return started ? { label: 'In progress', cls: 'progress', launch: 'Resume' } : { label: 'Not started', cls: '', launch: 'Launch' };
    case TRAINING_IDS.renewal:
      return { label: `Available ${CERT_RENEWAL.lessons[0].date}`, cls: 'wait', blocked: `Available ${CERT_RENEWAL.lessons[0].date}` };
    case TRAINING_IDS.hand:
      return { label: 'Overdue', cls: 'overdue', blocked: 'Catalog course, not generated' };
    default:
      return passed
        ? { label: 'Superseded, cleared today', cls: 'done', blocked: 'Superseded' }
        : { label: 'Overdue', cls: 'overdue', blocked: 'Vendor course, not generated' };
  }
}
