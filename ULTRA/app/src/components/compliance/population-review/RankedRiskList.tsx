import { motion } from 'framer-motion';
import { ListOrdered, FileWarning, GitBranch } from 'lucide-react';

// Files and patterns ordered by exam exposure, with the regulatory basis and the
// recommended action per item.
interface SeverityStyle {
  border: string;
  bg: string;
  rank: string;
  chip: string;
}

const severityStyles: Record<string, SeverityStyle> = {
  critical: { border: 'border-critical-200', bg: 'bg-critical-50', rank: 'bg-critical-500', chip: 'bg-critical-100 text-critical-800' },
  warning: { border: 'border-warning-200', bg: 'bg-warning-50', rank: 'bg-warning-500', chip: 'bg-warning-100 text-warning-800' },
};

export interface RankedRiskItem {
  id: string;
  rank: number;
  label: string;
  kind: string;
  severity: string;
  basis: string;
  action: string;
}

export interface RankedRiskListData {
  title: string;
  subtitle: string;
  items: RankedRiskItem[];
  summary: string;
}

export interface RankedRiskListProps {
  data: RankedRiskListData;
}

export default function RankedRiskList({ data }: RankedRiskListProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-surface-2 rounded-xl p-4 border border-border-subtle"
    >
      <div className="flex items-center gap-2 mb-3">
        <ListOrdered className="w-4 h-4 text-brand" />
        <div>
          <p className="text-xs font-semibold text-text-muted">{data.title}</p>
          <p className="text-[10px] text-text-subtle">{data.subtitle}</p>
        </div>
      </div>

      <div className="space-y-2">
        {data.items.map((item, idx) => {
          const style = severityStyles[item.severity] || severityStyles.warning;
          const KindIcon = item.kind === 'pattern' ? GitBranch : FileWarning;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.07 }}
              className={`flex items-start gap-3 rounded-lg border ${style.border} ${style.bg} p-3`}
            >
              <span className={`w-6 h-6 rounded-full ${style.rank} text-white flex items-center justify-center flex-shrink-0 text-[11px] font-bold`}>
                {item.rank}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <h4 className="text-[12px] font-semibold text-text truncate">{item.label}</h4>
                  <span className={`flex-shrink-0 flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded ${style.chip}`}>
                    <KindIcon className="w-2.5 h-2.5" />
                    {item.kind}
                  </span>
                </div>
                <p className="text-[10.5px] text-text-muted leading-snug">{item.basis}</p>
                <p className="text-[10px] text-text-subtle leading-snug mt-1">
                  <span className="font-semibold text-text-muted">Action:</span> {item.action}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <p className="text-[9.5px] text-text-subtle mt-2.5 leading-snug">{data.summary}</p>
    </motion.div>
  );
}
