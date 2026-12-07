import { Download } from 'lucide-react';
import { downloadScormPackage } from './scormPackage';
import { PC9_TECH_SCORM } from './pc9Scorm';

/** Downloads the real package, so "import it into your own LMS" can be done on the call. */
export default function ScormDownloadButton({ className = '' }: { className?: string }) {
  const { pkg, payload } = PC9_TECH_SCORM;
  return (
    <button
      type="button"
      onClick={() => downloadScormPackage(pkg, payload)}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-[13px] font-semibold text-text hover:border-brand/40 hover:text-brand ${className}`}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      Download the SCORM package
      <span className="font-normal text-text-muted">{pkg.file}</span>
    </button>
  );
}
