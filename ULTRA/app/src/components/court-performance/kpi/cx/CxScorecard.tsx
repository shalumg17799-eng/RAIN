import { Link } from 'react-router-dom';
import { CircleDashed } from 'lucide-react';
import { CUTS, INDEX_INPUTS, VOICES, headline, scopeName, type CxScope, type IndexInput } from '@/data/sclac/kpi/experience';
import { measure } from '@/data/sclac/kpi/measures';
import { latestOf } from '@/data/sclac/kpi/selectors';
import { useStory } from '@/components/court-performance/kpi/story';
import { IndexBand } from './ExperienceIndex';
import { MeasureTile } from './cards';
import { fmtIndex } from './kit';

/**
 * The CX Director's Scorecard (Oct 30 requirements): the 32 index measures
 * grouped by voice, same card design, each with its pair. A measure not
 * collected yet shows its owner and source and no value or trend. With
 * Family Law selected, a measure shows its Family Law figure where the data
 * has one and says "Court-wide" where it does not.
 */

/** The CX Director's pairs (spec): requests filled with hard-to-fill vacancy; complaints with training; self-help wait with satisfaction. */
const CX_PAIR: Record<string, string> = {
  'interpreter-requests-filled': 'hard-to-fill-vacancy',
  'hard-to-fill-vacancy': 'interpreter-requests-filled',
  'staff-complaints': 'cs-training-coverage',
  'cs-training-coverage': 'staff-complaints',
  'self-help-wait': 'aggregate-satisfaction',
  'aggregate-satisfaction': 'self-help-wait',
};

function pairOf(id: string) {
  const other = CX_PAIR[id] ?? measure(id).readWith;
  if (!other || other.startsWith('ctx-')) return null;
  return measure(other);
}

function Reporting({ id, scope }: { id: string; scope: CxScope }) {
  const m = measure(id);
  const cut = scope === 'family' ? CUTS[id]?.family : undefined;
  const value = cut != null ? { text: m.format(cut), period: `Family Law · ${latestOf(m).period}`, raw: cut } : undefined;
  const pair = pairOf(id);
  return (
    <li className="min-w-0 space-y-1 self-start">
      <MeasureTile id={id} value={value} />
      <p className="px-1 text-[11.5px] text-text-muted">
        {scope === 'family' && cut == null && id !== 'interpreter-same-day' ? 'Court-wide figure. ' : ''}
        {pair ? (
          <>
            Read with{' '}
            <Link to={`/kpi/${pair.id}`} className="font-semibold text-text hover:text-brand hover:underline">
              {pair.name.replace('Language Access: ', '')}
            </Link>
            : {latestOf(pair).value}
          </>
        ) : null}
      </p>
    </li>
  );
}

function NotCollected({ input }: { input: IndexInput }) {
  return (
    <li className="min-w-0">
      <Link to={`/kpi/${input.id}`} className="block h-full rounded-xl border border-dashed border-border bg-surface-2/60 p-3 hover:border-brand/40">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-text-muted">
          <CircleDashed className="h-3.5 w-3.5" aria-hidden="true" />
          Not collected yet
        </p>
        <p className="mt-1 text-[13px] font-semibold text-text">{input.name}</p>
        <p className="mt-1 text-[11.5px] text-text-muted">Owner: {input.owner}</p>
        <p className="text-[11.5px] text-text-muted">Source: {input.source}</p>
      </Link>
    </li>
  );
}

export default function CxScorecard() {
  const { cxScope } = useStory();
  const h = headline(cxScope, 'all');
  return (
    <div className="@container space-y-5">
      <IndexBand scope={cxScope} lang="all" compact />
      {VOICES.map((v) => {
        const inputs = INDEX_INPUTS.filter((i) => i.voice === v.id);
        return (
          <section key={v.id} aria-labelledby={`voice-${v.id}`}>
            <h3 id={`voice-${v.id}`} className="mb-2 text-[13px] font-bold text-text">
              {v.label} <span className="font-normal text-text-muted">· {inputs.filter((i) => i.collected).length} reporting, {inputs.filter((i) => !i.collected).length} not collected yet</span>
            </h3>
            <ul className="grid gap-2.5 @2xl:grid-cols-2 @6xl:grid-cols-3">
              {inputs.map((i) => (i.collected ? <Reporting key={i.id} id={i.id} scope={cxScope} /> : <NotCollected key={i.id} input={i} />))}
            </ul>
          </section>
        );
      })}
      <p className="text-[11.5px] text-text-muted">
        {scopeName(cxScope)} index {fmtIndex(h.value)}, read with {h.coverage}.
      </p>
    </div>
  );
}

/** Measure detail for an input not collected yet: its definition, owner and source, and no value. */
export function NotCollectedDetail({ input }: { input: IndexInput }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Court Experience Index · {VOICES.find((v) => v.id === input.voice)?.label}</p>
        <h2 className="text-lg font-semibold text-text">{input.name}</h2>
      </div>
      <div className="rounded-xl border border-dashed border-border bg-surface p-4">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold text-text">
          <CircleDashed className="h-4 w-4 text-text-muted" aria-hidden="true" />
          Not collected yet: no value and no trend
        </p>
        <dl className="mt-3 grid gap-x-4 gap-y-1 text-[12.5px] sm:grid-cols-[140px_1fr]">
          <dt className="font-semibold text-text-muted">Owner</dt>
          <dd className="text-text">{input.owner}</dd>
          <dt className="font-semibold text-text-muted">Source</dt>
          <dd className="text-text">{input.source}</dd>
          <dt className="font-semibold text-text-muted">In the index</dt>
          <dd className="text-text">Counts toward the index once it reports; until then the index reads its other measures.</dd>
        </dl>
      </div>
    </div>
  );
}
