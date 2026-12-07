import { AlertTriangle } from 'lucide-react';
import { Sparkline, StatusBadge, TrendBadge } from '@/components/kpi';
import { LANGUAGES, NOT_COLLECTED, headline, journey, voiceRows, type CxScope, type Language } from '@/data/sclac/kpi/experience';
import { measure } from '@/data/sclac/kpi/measures';
import { setCxLang } from '@/components/court-performance/kpi/store';
import { useStory } from '@/components/court-performance/kpi/story';
import { LATEST_Q, LEVEL_SURFACE, LEVEL_WORD, directionWord, fmtIndex, indexTrend, levelOf, quarterRange, selectionLabel, statusOf, toneOf } from './kit';

/**
 * The Experience Index screen (Oct 30 requirements). Three bands, all read
 * from data/sclac/kpi/experience: the index with its direction word and
 * "24 of 32 measures reporting"; one trend line per voice with any divergence
 * flagged; and the court user journey, each stage shaded by its measures. The
 * language switch applies to every band, and the Court-wide / Family Law
 * switch in the strip above sets the scope.
 */

export function LanguageSwitch({ value, onChange = setCxLang, className = '' }: { value: Language; onChange?: (l: Language) => void; className?: string }) {
  return (
    <div role="radiogroup" aria-label="Language" className={`inline-flex flex-wrap rounded-lg border border-border bg-surface-2 p-0.5 ${className}`}>
      {LANGUAGES.map((l) => {
        const on = value === l.id;
        return (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(l.id)}
            className={`rounded-md px-2.5 py-1 text-[12px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${on ? 'bg-surface text-brand shadow-sm' : 'text-text-muted hover:text-text'}`}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}

/** Band 1: the index, its direction word and the measures reporting. */
interface Selection {
  scope: CxScope;
  lang: Language;
}

export function IndexBand({ scope, lang, compact = false }: Selection & { compact?: boolean }) {
  const h = headline(scope, lang);
  return (
    <section aria-label="Court Experience Index" className="rounded-xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Court Experience Index · {selectionLabel(scope, lang)}</p>
          {h.heldBack ? (
            <p className="mt-1 text-sm text-text">Fewer than half the measures report, so the score is held back; the voices are shown below.</p>
          ) : (
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-4xl font-bold tabular-nums text-text">{fmtIndex(h.value)}</span>
              <span className="text-sm text-text-muted">{LATEST_Q}</span>
              <StatusBadge status={statusOf(h.direction)} label={directionWord(h.direction)} />
            </div>
          )}
          <p className="mt-1.5 text-[12.5px] font-semibold text-text">{h.coverage}</p>
          {!compact && <p className="mt-0.5 text-[12px] text-text-muted">Baseline: each measure's own October 2024 to September 2025 average is 100. 104 means 4% better than baseline.</p>}
        </div>
        {!h.heldBack && (
          <div className="w-44 shrink-0">
            <Sparkline values={h.series} target={100} tone={toneOf(h.direction)} height={44} width={176} />
            <p className="mt-0.5 text-[10.5px] text-text-muted">{quarterRange()} · line at 100</p>
          </div>
        )}
      </div>
      {h.divergence && (
        <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-warning/45 bg-warning/[0.08] px-2.5 py-1.5 text-[12.5px] font-semibold text-warning">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {h.divergence}
        </p>
      )}
    </section>
  );
}

/** Band 2: one trend line per voice. */
export function VoicesBand({ scope, lang }: Selection) {
  const rows = voiceRows(scope, lang);
  return (
    <section aria-labelledby="cx-voices" className="rounded-xl border border-border bg-surface p-4">
      <h3 id="cx-voices" className="text-[13px] font-semibold text-text">
        The five voices <span className="font-normal text-text-muted">· equal weights · {quarterRange()}</span>
      </h3>
      <ul className="mt-2 divide-y divide-border-subtle">
        {rows.map((v) => (
          <li key={v.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 @md:grid-cols-[150px_70px_minmax(0,1fr)_150px]">
            <span className="text-[13px] font-semibold text-text">{v.label}</span>
            <span className="text-right text-xl font-bold tabular-nums text-text @md:text-left">{fmtIndex(v.latest)}</span>
            <Sparkline values={v.series} target={100} tone={toneOf(v.direction)} height={30} width={220} className="col-span-2 w-full @md:col-span-1" />
            <span className="col-span-2 @md:col-span-1 @md:justify-self-end">
              <TrendBadge trend={indexTrend(v.series, v.direction)} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Band 3: the court user journey, each stage shaded by its measures. */
export function JourneyBand({ scope, lang, highlight = [] }: Selection & { highlight?: string[] }) {
  const stages = journey(scope, lang);
  return (
    <section aria-labelledby="cx-journey" className="rounded-xl border border-border bg-surface p-4">
      <h3 id="cx-journey" className="text-[13px] font-semibold text-text">
        The court user journey <span className="font-normal text-text-muted">· {selectionLabel(scope, lang)} · {LATEST_Q}</span>
      </h3>
      <ol className="mt-2 grid gap-2 @md:grid-cols-3 @4xl:grid-cols-6">
        {stages.map((s, i) => {
          const level = levelOf(s.value);
          const lit = s.measureIds.some((id) => highlight.includes(id));
          return (
            <li key={s.id} className={`min-w-0 rounded-lg border p-2.5 ${LEVEL_SURFACE[level]} ${lit ? 'ring-2 ring-brand/50' : ''}`}>
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-text-muted">Stage {i + 1}</p>
              <p className="text-[12.5px] font-semibold leading-tight text-text">{s.label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-text">{fmtIndex(s.value)}</p>
              <p className="text-[11px] font-semibold text-text-muted">{LEVEL_WORD[level]}</p>
              <p className="mt-1 text-[11px] leading-snug text-text-muted">
                {s.measureIds.map((id) => measure(id).name.replace('Language Access: ', '')).join(' · ')}
                {s.notCollected.length ? <span className="block">Not collected yet: {s.notCollected.join(', ')}</span> : null}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** The whole screen. */
export default function ExperienceIndexView() {
  const { cxScope, cxLang } = useStory();
  return (
    <div className="@container space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span id="cx-lang" className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
          Language
        </span>
        <LanguageSwitch value={cxLang} />
      </div>
      <IndexBand scope={cxScope} lang={cxLang} />
      <VoicesBand scope={cxScope} lang={cxLang} />
      <JourneyBand scope={cxScope} lang={cxLang} />
      <p className="text-[11.5px] text-text-muted">
        Not collected yet, so not in the index: {NOT_COLLECTED.map((m) => m.name).join(', ')}. Each opens on the Scorecard with its owner and source.
      </p>
    </div>
  );
}
