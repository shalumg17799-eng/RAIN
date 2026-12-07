import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';

export interface DataPostureNoticeProps {
  lines: ReactNode[];
}

/**
 * "Data posture — read before demoing": what in a demo is real and what is
 * illustrative, one line each. Shown on a tenant's Data Sources page.
 *
 * Props: { lines: string[] }
 */
export default function DataPostureNotice({ lines }: DataPostureNoticeProps) {
  return (
    <div className="mb-6 rounded-2xl border border-warning-200 bg-warning-50/60 p-5">
      <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-warning-800">
        <AlertTriangle className="h-3.5 w-3.5" />
        Data posture — read before demoing
      </p>
      <ul className="space-y-2">
        {lines.map((line, i) => (
          <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-warning-900">
            <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-warning-600" />
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}
