import { ArrowRight, Presentation } from 'lucide-react';
import { executiveBriefing } from '@/data/sclac/kpi/briefing';
import { usePersonaKey } from '@/components/court-performance/kpi/helpers';
import { openBriefing } from './events';

/**
 * The Executive Briefing in the conversation (the U.S. Senate CEO's board
 * briefing card, for SCLAC): its eight sections, each with the figure it
 * leads with, and the button that opens it full screen. The header carries
 * the briefing's own deep teal (#074661) and mist (#93C3CD), the approved SET
 * deck's colours, so the card reads as the deck it opens.
 */
export default function BriefingPreview() {
  const p = usePersonaKey();
  const b = executiveBriefing(p);
  const rec = b.recommendation.options.find((o) => o.recommended);
  const sections = [
    ['Where we stand', `${b.standing.kpis.below} below target · ${b.standing.kpis.watch} watch · ${b.standing.kpis.good} on target${b.standing.kpis.none ? ` · ${b.standing.kpis.none} no target` : ''}`],
    ['What the numbers say', `${b.evidence.findings.length} findings and the good news`],
    ['How it has moved', b.trend.title.replace(/^How (the )?/, '').replace(/ Has Moved$/, '').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())],
    ['The scorecard', `${b.scorecard.groups.length} ${p === 'jeff' ? 'Strategic Plan goals' : 'HR programs'}`],
    ['Risks we are watching', `${b.risks.kris.length} KRIs, each with its owner`],
    ['Recommendation', rec?.title ?? ''],
    ['What happens next', `${b.nextSteps.length} actions with owners`],
    ['Appendix', 'Every KPI and KRI, anticipated questions'],
  ];
  return (
    <section aria-label="Executive Briefing" className="@container overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#074661] px-4 py-3 text-white">
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#93C3CD]">Executive Briefing · SET-ready</p>
          <p className="text-[15px] font-bold leading-tight">
            {b.meta.title} · {b.meta.period}
          </p>
          <p className="text-[11.5px] text-white/80">{b.meta.presenter}</p>
        </div>
        <button
          type="button"
          onClick={openBriefing}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[12.5px] font-bold text-[#074661] hover:bg-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Presentation className="h-4 w-4" aria-hidden="true" /> View full briefing
        </button>
      </div>
      <ol className="grid grid-cols-1 gap-px bg-border-subtle @md:grid-cols-2 @3xl:grid-cols-4">
        {sections.map(([title, line], i) => (
          <li key={title} className="bg-surface">
            <button type="button" onClick={openBriefing} className="flex h-full w-full items-start gap-2.5 px-3 py-2.5 text-left hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#074661] text-[10.5px] font-bold text-white">{i + 2}</span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold leading-snug text-text">{title}</span>
                <span className="block text-[11.5px] leading-snug text-text-muted">{line}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="flex items-center gap-1.5 border-t border-border-subtle px-4 py-2 text-[11.5px] text-text-muted">
        Play reads each slide's talk track; every figure traces to its owner and source. <ArrowRight className="h-3 w-3" aria-hidden="true" />
      </p>
    </section>
  );
}
