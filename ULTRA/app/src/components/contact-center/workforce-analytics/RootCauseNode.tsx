import type { Dispatch, SetStateAction } from 'react';
import SourceBadge from '@/components/chat/SourceBadge';

const KIND_STYLES: Record<string, { bg: string; border: string; ring: string; text: string; chipBg: string; label: string }> = {
  root: {
    bg: 'bg-critical-50',
    border: 'border-critical-300',
    ring: 'ring-critical-400/40',
    text: 'text-critical-800',
    chipBg: 'bg-critical-100',
    label: 'ROOT',
  },
  impact: {
    bg: 'bg-warning-50',
    border: 'border-warning-300',
    ring: 'ring-warning-400/40',
    text: 'text-warning-800',
    chipBg: 'bg-warning-100',
    label: 'IMPACT',
  },
  outcome: {
    bg: 'bg-info-50',
    border: 'border-info-300',
    ring: 'ring-info-400/40',
    text: 'text-info-800',
    chipBg: 'bg-info-100',
    label: 'OUTCOME',
  },
};

// `baseline`, `hoveredKpi` and `onHover` come from the tree (and the tree's from
// the workspace), so the node draws only what it is given.
/** One node of the root-cause tree, positioned on the tree's canvas. */
export interface RootCauseTreeNode {
  id: string;
  /** `root`, `impact` or `outcome`; anything else draws as impact. */
  kind: string;
  label: string;
  x: number;
  y: number;
  metric?: string;
  sources?: string[];
}

/** The intraday baseline's KPI → tree-node links. */
export interface RootCauseBaseline {
  kpi_to_tree?: Record<string, { nodes?: string[] } | undefined>;
}

export interface RootCauseNodeProps {
  node: RootCauseTreeNode;
  width: number;
  height: number;
  highlighted: boolean;
  baseline?: RootCauseBaseline | null;
  hoveredKpi?: string | null;
  onHover?: Dispatch<SetStateAction<string | null>>;
}

export default function RootCauseNode({ node, width, height, highlighted, baseline, hoveredKpi, onHover }: RootCauseNodeProps) {
  const style = KIND_STYLES[node.kind] || KIND_STYLES.impact;

  // Reverse-lookup: is any KPI in the hovered-KPI's linkage pointing at me?
  const kpiLinked = !!(hoveredKpi && baseline?.kpi_to_tree?.[hoveredKpi]?.nodes?.includes(node.id));

  const top = node.metric ? (
    <div className="flex items-baseline justify-between gap-1">
      <span className={`text-[9px] font-bold uppercase tracking-wide ${style.text} px-1 py-px rounded-sm ${style.chipBg}`}>
        {style.label}
      </span>
      <span className={`text-xs font-bold tabular-nums ${style.text}`}>{node.metric}</span>
    </div>
  ) : (
    <span className={`text-[9px] font-bold uppercase tracking-wide ${style.text} px-1 py-px rounded-sm ${style.chipBg} inline-block`}>
      {style.label}
    </span>
  );

  return (
    <div
      onMouseEnter={() => onHover?.(node.id)}
      onMouseLeave={() => onHover?.((cur) => (cur === node.id ? null : cur))}
      className={`absolute rounded-lg border ${style.border} ${style.bg} px-2 py-1.5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition-all duration-300 ${
        kpiLinked
          ? `ring-2 ring-brand/45 scale-[1.04] z-10`
          : highlighted
          ? `ring-2 ${style.ring} scale-[1.03]`
          : 'opacity-70'
      }`}
      style={{ left: node.x, top: node.y, width, minHeight: height }}
      title={node.sources?.join(' + ')}
    >
      <div className="flex flex-col gap-0.5">
        {top}
        <p className="text-[10.5px] font-semibold text-text leading-tight line-clamp-2">
          {node.label}
        </p>
        {node.sources?.length ? (
          <div className="flex flex-wrap gap-0.5">
            {node.sources.slice(0, 2).map((s, i) => <SourceBadge key={i} source={s} />)}
          </div>
        ) : null}
      </div>
    </div>
  );
}
