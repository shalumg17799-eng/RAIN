import { motion } from 'framer-motion';
import { Check, AlertTriangle, CircleDashed, type LucideIcon } from 'lucide-react';

// Shared member-specific disclosure checklist. Each disclosure carries its
// regulation, required-by rule, and a status. Driven by the `data` prop.
interface StatusMeta {
  icon: LucideIcon;
  dot: string;
  text: string;
  label: string;
  badge: string;
}

const statusMeta: Record<string, StatusMeta> = {
  delivered: { icon: Check, dot: 'bg-success-600 border-success-600', text: 'text-success-700', label: 'Delivered', badge: 'bg-success-100 text-success-800' },
  on_file: { icon: Check, dot: 'bg-success-600 border-success-600', text: 'text-success-700', label: 'On file', badge: 'bg-success-100 text-success-800' },
  pending: { icon: CircleDashed, dot: 'bg-surface border-border', text: 'text-text-muted', label: 'Pending', badge: 'bg-bg text-text-muted' },
  late: { icon: AlertTriangle, dot: 'bg-warning-500 border-warning-500', text: 'text-warning-700', label: 'Late — cure', badge: 'bg-warning-100 text-warning-800' },
  past_due: { icon: AlertTriangle, dot: 'bg-critical-500 border-critical-500', text: 'text-critical-700', label: 'Past due', badge: 'bg-critical-100 text-critical-800' },
};

export interface DisclosureChecklistItem {
  id: string;
  disclosure: string;
  regulation: string;
  required_by: string;
  status: string;
}

export interface DisclosureChecklistData {
  title: string;
  member_label?: string;
  items?: DisclosureChecklistItem[];
  footnote?: string;
}

export interface DisclosureChecklistProps {
  data?: DisclosureChecklistData | null;
}

export default function DisclosureChecklist({ data }: DisclosureChecklistProps) {
  if (!data) return null;
  const { title, member_label, items = [], footnote } = data;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-surface-2 rounded-xl p-4 border border-border-subtle"
    >
      <div className="mb-3">
        <p className="text-xs font-semibold text-text-muted">{title}</p>
        {member_label && <p className="text-[10px] text-text-subtle mt-0.5">{member_label}</p>}
      </div>

      <div className="space-y-1.5">
        {items.map((it, idx) => {
          const meta = statusMeta[it.status] || statusMeta.pending;
          const Icon = meta.icon;
          return (
            <motion.div
              key={it.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05 }}
              className="flex items-center gap-2.5 bg-surface rounded-lg px-3 py-2 border border-border-subtle"
            >
              <span className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 border ${meta.dot}`}>
                <Icon className="w-2.5 h-2.5 text-white" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-text leading-tight">{it.disclosure}</p>
                <p className="text-[9.5px] text-text-subtle leading-snug mt-0.5">{it.regulation} · {it.required_by}</p>
              </div>
              <span className={`flex-shrink-0 text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded ${meta.badge}`}>
                {meta.label}
              </span>
            </motion.div>
          );
        })}
      </div>

      {footnote && <p className="text-[9.5px] text-text-subtle mt-2.5 leading-snug">{footnote}</p>}
    </motion.div>
  );
}
