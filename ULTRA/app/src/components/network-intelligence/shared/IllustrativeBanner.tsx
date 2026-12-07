import { Info } from 'lucide-react';

/**
 * The "Illustrative data" banner on first load (spec Step 1 and §15): the
 * figures in this demo concept are sample data, not Lyte's.
 */
export default function IllustrativeBanner() {
  return (
    <div role="note" className="mb-3 flex items-start gap-2 rounded-xl border border-info/30 bg-info-subtle px-3 py-2 text-[12px] leading-snug text-info-700">
      <Info className="mt-px h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
      <p>
        <span className="font-semibold">Illustrative data.</span> Lyte Corporate Intelligence is a demo concept. Subscriber, churn, competitor, market and financial figures are sample data, not Lyte data. Competitors are unnamed and the acquired company is fictional.
      </p>
    </div>
  );
}
