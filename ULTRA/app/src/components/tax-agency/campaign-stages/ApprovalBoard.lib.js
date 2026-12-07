/** Declarations split out of ApprovalBoard.jsx to keep it under 400 lines; behaviour unchanged. */
import { CheckCircle2, Clock3, AlertTriangle, Minus, Lock } from 'lucide-react';

export const AUDIENCE_SHORT = { families: 'Filers and families', business: 'Business owners', preparers: 'Tax preparers', legislators: 'Legislators' };

export const REVIEWER_TONE = {
  stella: 'bg-[#14284B] text-white',
  marcus: 'bg-chart-3/12 text-chart-3',
  dana: 'bg-warning-800/12 text-warning-800',
  lucia: 'bg-info-700/12 text-info-700',
};

// ─── Cells ──────────────────────────────────────────────────────────────────
export const CELL = {
  approved: { icon: CheckCircle2, cls: 'border-success/35 bg-success/[0.09] text-success', label: 'Approved' },
  review: { icon: Clock3, cls: 'border-info/30 bg-info/[0.07] text-info', label: 'In review' },
  risk: { icon: AlertTriangle, cls: 'border-warning/45 bg-warning/[0.12] text-warning', label: 'At risk' },
  none: { icon: Minus, cls: 'border-transparent bg-transparent text-text-subtle/60', label: 'Not required' },
  blocked: { icon: Lock, cls: 'border-critical/30 bg-critical/[0.06] text-critical', label: 'Blocked' },
};

export const ELAPSED = { stella: '9 min', marcus: '9 min', dana: '9 min', lucia: '9 min' };
