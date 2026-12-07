import { useEffect } from 'react';
import { CheckCircle2, Mail, ShieldAlert, Target } from 'lucide-react';
import { MetricCard, Sparkline, StatusBadge, TrendBadge } from '@/components/kpi';
import { CUTS, FAMILY, NOT_COLLECTED, byLanguage, headline, indexSeries, inputOf, voiceLabel, type CxScope, type Language } from '@/data/sclac/kpi/experience';
import { handoff, type Handoff, type HandoffId } from '@/data/sclac/kpi/handoff';
import { faLabel, measure, ownerName } from '@/data/sclac/kpi/measures';
import { INTERPRETER_POSITIONS } from '@/data/sclac/kpi/measures.part5';
import { OUTSIDE_HR } from '@/data/sclac/kpi/flows.cx';
import { TALENT_SEGMENTS } from '@/data/sclac/kpi/breakdowns';
import { bandOfValue, bandWord, indexWord, latestBand, latestOf } from '@/data/sclac/kpi/selectors';
import { trendOf } from '@/data/sclac/kpi/trend';
import { draftHandoff } from '@/components/court-performance/kpi/store';
import { approveAndDeliver, useStory } from '@/components/court-performance/kpi/story';
import { splitValue } from '@/components/court-performance/kpi/scoped';
import { statusOfBand } from '@/components/court-performance/kpi/viz/kit';
import { IndexBand, JourneyBand, VoicesBand } from './ExperienceIndex';
import { LATEST_Q, directionWord, fmtIndex, indexTrend, statusOf, toneOf } from './kit';

/**
 * What the connected story's answers show beside them (Oct 30 requirements,
 * "View beside the answer"), and the two notes. Every value is read from the
 * data the screens use.
 */

/** A measure as a compact card; `value` shows a part of the Court in place of the Court-wide figure. */
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Days to fill a court interpreter role (the critical-role average is the measure's headline). */
const interpreterDays = () => TALENT_SEGMENTS.find((s) => s.label === 'Court interpreters')!.value;

/** A figure for part of the Court (Family Law, a language group) shown in place of the Court-wide one. */
export interface CutValue {
  text: string;
  period: string;
  raw: number;
}

export function MeasureTile({ id, value, link = true }: { id: string; value?: CutValue; link?: boolean }) {
  const m = measure(id);
  const l = latestOf(m);
  const band = value ? bandOfValue(m, value.raw) : latestBand(m).band;
  const word = m.type === 'Index' ? indexWord(m) : bandWord(m, band);
  const t = trendOf(m);
  const { figure, words } = splitValue(value?.text ?? l.value);
  return (
    <MetricCard
      to={link ? `/kpi/${m.id}` : undefined}
      size="sm"
      eyebrow={m.type === 'Index' ? voiceLabel(inputOf(m.id)?.voice ?? 'court_users') : faLabel(m.fa).replace(/ · .*/, '')}
      title={cap(m.name.replace('Language Access: ', ''))}
      figure={figure}
      words={words}
      period={value?.period ?? l.period}
      status={m.type === 'Index' ? statusOf(word.toLowerCase()) : statusOfBand(band)}
      statusLabel={word}
      trend={value || t.word === 'No comparison yet' ? undefined : t}
      series={value ? undefined : m.series.map((p) => p.value)}
      footnote={`Owner: ${ownerName(m)}`}
      ariaLabel={`${m.name}: ${value?.text ?? l.value}, ${value?.period ?? l.period}. ${word}.`}
    />
  );
}

/** Step 2: Family Law by language, with the self-represented share. */
export function CxLanguagesCard({ scope = 'family' }: { scope?: CxScope }) {
  const rows = byLanguage(scope);
  const h = headline(scope, 'all');
  return (
    <div className="space-y-2.5">
      <section aria-label="Family Law index by language" className="rounded-xl border border-border bg-surface p-3.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Court Experience Index · Family Law · {LATEST_Q}</p>
        <div className="mt-2 grid gap-2 @md:grid-cols-4">
          <div className="rounded-lg border border-border-subtle bg-surface-2 p-2.5">
            <p className="text-[12px] font-semibold text-text-muted">All court users</p>
            <p className="text-2xl font-bold tabular-nums text-text">{fmtIndex(h.value)}</p>
            <StatusBadge status={statusOf(h.direction)} label={directionWord(h.direction)} />
          </div>
          {rows.map((r) => (
            <div key={r.id} className={`rounded-lg border p-2.5 ${r.direction === 'declining' && r.id === 'other' ? 'border-critical/45 bg-critical/[0.06]' : 'border-border-subtle bg-surface'}`}>
              <p className="text-[12px] font-semibold text-text-muted">{r.label}</p>
              <p className="text-2xl font-bold tabular-nums text-text">{fmtIndex(r.value)}</p>
              <Sparkline values={indexSeries(scope, r.id)} target={100} tone={toneOf(r.direction)} height={26} width={120} />
              <StatusBadge status={statusOf(r.direction)} label={directionWord(r.direction)} />
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-[12px] text-text-muted">
          <span className="font-semibold text-text">{FAMILY.selfRepresented}%</span> of Family Law cases have at least one self-represented party, so language support is part of the journey, not a side service.
        </p>
      </section>
    </div>
  );
}

/** Step 3: where the time goes, with the three measures behind it. */
export function CxJourneyCard({ scope = 'family', lang = 'other' }: { scope?: CxScope; lang?: Language }) {
  return (
    <div className="space-y-2.5">
      <JourneyBand scope={scope} lang={lang} highlight={['interpreter-requests-filled', 'interpreter-same-day', 'self-help-wait']} />
      <div className="grid gap-2.5 @lg:grid-cols-3">
        <MeasureTile id="interpreter-requests-filled" value={{ text: `${CUTS['interpreter-requests-filled'].family}%`, period: `Family Law · ${latestOf(measure('interpreter-requests-filled')).period}`, raw: CUTS['interpreter-requests-filled'].family! }} />
        <MeasureTile id="interpreter-same-day" />
        <MeasureTile id="self-help-wait" value={{ text: `${CUTS['self-help-wait'].other} minutes`, period: `Other languages · ${latestOf(measure('self-help-wait')).period}`, raw: CUTS['self-help-wait'].other! }} />
      </div>
    </div>
  );
}

/** Step 4: interpreter vacancy and time to fill, with who leads the work. */
export function CxGapCard() {
  const interp = TALENT_SEGMENTS.find((s) => s.label === 'Court interpreters')!;
  return (
    <div className="space-y-2.5">
      <div className="grid gap-2.5 @lg:grid-cols-2">
        <MeasureTile id="hard-to-fill-vacancy" />
        <MetricCard
          size="sm"
          eyebrow="Workforce & Judicial Bench"
          title="Time to fill: court interpreters"
          figure={`${interp.value}`}
          words="days"
          period={latestOf(measure('time-role-vacant')).period}
          status="bad"
          statusLabel={`Against ${latestOf(measure('time-role-vacant')).value} across critical roles`}
          footnote={`Owner: ${ownerName(measure('time-role-vacant'))}`}
        />
      </div>
      <section aria-label="Who leads this work" className="rounded-xl border border-border bg-surface p-3.5 text-[12.5px] text-text">
        <h4 className="text-[13px] font-semibold">Who leads this work</h4>
        <ul className="mt-1.5 space-y-1">
          <li>
            <span className="font-semibold">Operations, Language Access Services:</span> interpreter scheduling and coverage, about {INTERPRETER_POSITIONS.vacant} full-time vacancies against just under {INTERPRETER_POSITIONS.onStaff} interpreters on staff.
          </li>
          <li>
            <span className="font-semibold">Human Resources, Recruitment and Staffing:</span> recruitment, referral and offers.
          </li>
          <li className="text-text-muted">
            Outside the Court's reach: a state credential exam that passes {OUTSIDE_HR.passRateThisYear} to 8% of candidates a year, and a statewide interpreter workforce where {OUTSIDE_HR.statewideOver65} is 65 or older.
          </li>
        </ul>
      </section>
    </div>
  );
}

/** Step 5: the eight measures not collected yet, with owners. */
export function CxNotCollectedCard() {
  return (
    <section aria-label="Measures not collected yet" className="rounded-xl border border-border bg-surface p-3.5">
      <h4 className="text-[13px] font-semibold text-text">
        Not collected yet <span className="font-normal text-text-muted">· {NOT_COLLECTED.length} of 32 index measures · no value and no trend</span>
      </h4>
      <table className="mt-2 w-full text-left text-[12px]">
        <caption className="sr-only">Index measures not collected yet, with voice, owner and source</caption>
        <thead>
          <tr className="text-[11px] uppercase tracking-wider text-text-muted">
            <th scope="col" className="py-1 pr-3 font-semibold">Measure</th>
            <th scope="col" className="py-1 pr-3 font-semibold">Voice</th>
            <th scope="col" className="py-1 pr-3 font-semibold">Owner</th>
            <th scope="col" className="py-1 font-semibold">Source</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {NOT_COLLECTED.map((m) => (
            <tr key={m.id}>
              <th scope="row" className="py-1.5 pr-3 font-semibold text-text">{m.name}</th>
              <td className="py-1.5 pr-3 text-text-muted">{voiceLabel(m.voice)}</td>
              <td className="py-1.5 pr-3 text-text">{m.owner}</td>
              <td className="py-1.5 text-text-muted">{m.source}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[12px] text-text-muted">Interpreter need is not a required field, so demand isn't counted until the day of the hearing; interpreter data sit in three systems; interpreter users can file a complaint but are never surveyed.</p>
    </section>
  );
}

/** The index with its voices (Court-wide answers, "which voice"). */
export function CxIndexCard({ scope = 'court' }: { scope?: CxScope }) {
  return (
    <div className="space-y-2.5">
      <IndexBand scope={scope} lang="all" compact />
      <VoicesBand scope={scope} lang="all" />
    </div>
  );
}

/** Step 10: what HR controls, and what it can't. */
export function HrControlCard() {
  const within = ['requisition-referral', 'offer-decline', 'internal-fill'];
  return (
    <div className="grid gap-2.5 @lg:grid-cols-2">
      <section aria-labelledby="hr-within" className="rounded-xl border border-border bg-surface p-3.5">
        <h4 id="hr-within" className="flex items-center gap-1.5 text-[13px] font-semibold text-text">
          <Target className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          Within HR's reach
        </h4>
        <ul className="mt-2 space-y-1.5">
          {within.map((id) => {
            const m = measure(id);
            const b = latestBand(m).band;
            return (
              <li key={id} className="flex flex-wrap items-baseline justify-between gap-x-2 text-[12.5px]">
                <span className="font-semibold text-text">{m.name}</span>
                <span className="flex items-center gap-1.5 text-text">
                  <span className="font-bold tabular-nums">{latestOf(m).value}</span>
                  <StatusBadge status={statusOfBand(b)} label={bandWord(m, b)} />
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      <section aria-labelledby="hr-outside" className="rounded-xl border border-warning/45 bg-warning/[0.06] p-3.5">
        <h4 id="hr-outside" className="flex items-center gap-1.5 text-[13px] font-semibold text-text">
          <ShieldAlert className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
          Outside HR's reach: risks Enterprise Risk Management tracks
        </h4>
        <ul className="mt-2 space-y-1.5 text-[12.5px] text-text">
          <li>
            <span className="font-semibold">State interpreter credential pass rate:</span> {OUTSIDE_HR.passRateThisYear}% this year, {OUTSIDE_HR.passRateRecent} in recent years. <StatusBadge status="warn" label="Risk" />
          </li>
          <li>
            <span className="font-semibold">Statewide interpreter workforce 65 or older:</span> {OUTSIDE_HR.statewideOver65}. <StatusBadge status="warn" label="Risk" />
          </li>
        </ul>
      </section>
    </div>
  );
}

/** Step 14: the Family Law pilot across Goals 1, 4 and 5, beside the Family Law index. */
export function CxPlanCard() {
  const h = headline('family', 'all');
  const other = indexSeries('family', 'other');
  const remote = measure('languages-remote');
  return (
    <div className="space-y-2.5">
      <section aria-label="Family Law index" className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-border bg-surface p-3.5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Court Experience Index · Family Law pilot</p>
          <p className="text-3xl font-bold tabular-nums text-text">{fmtIndex(h.value)}</p>
        </div>
        <StatusBadge status={statusOf(h.direction)} label={directionWord(h.direction)} />
        <TrendBadge trend={indexTrend(other, 'declining')} />
        <span className="text-[12px] text-text-muted">Other languages at {fmtIndex(other[other.length - 1])}, falling behind</span>
      </section>
      <div className="grid gap-2.5 @3xl:grid-cols-3">
        <section aria-labelledby="g1" className="space-y-2 self-start rounded-xl border border-border bg-surface-2 p-2.5">
          <h4 id="g1" className="text-[12.5px] font-semibold text-text">{faLabel('FA1')}</h4>
          <MeasureTile id="interpreter-requests-filled" value={{ text: `${CUTS['interpreter-requests-filled'].family}%`, period: `Family Law · ${latestOf(measure('interpreter-requests-filled')).period}`, raw: CUTS['interpreter-requests-filled'].family! }} />
          <MeasureTile id="interpreter-same-day" link={false} />
          <MeasureTile id="self-help-wait" />
        </section>
        <section aria-labelledby="g4" className="space-y-2 self-start rounded-xl border border-border bg-surface-2 p-2.5">
          <h4 id="g4" className="text-[12.5px] font-semibold text-text">{faLabel('FA4')}</h4>
          <MeasureTile id="hard-to-fill-vacancy" link={false} />
          <MeasureTile id="time-role-vacant" value={{ text: `${interpreterDays()} days`, period: `Court interpreters · ${latestOf(measure('time-role-vacant')).period}`, raw: interpreterDays() }} />
        </section>
        <section aria-labelledby="g5" className="space-y-2 self-start rounded-xl border border-border bg-surface-2 p-2.5">
          <h4 id="g5" className="text-[12.5px] font-semibold text-text">{faLabel('FA5')}</h4>
          <div className="rounded-xl border border-border bg-surface p-3 text-[12.5px] text-text">
            <p className="font-semibold">Remote interpreting</p>
            <p className="mt-0.5 text-text-muted">{latestOf(remote).value}, in person and by remote video ({latestOf(remote).period}); remote options keep a hearing going when no interpreter can be there in person.</p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-3 text-[12.5px] text-text">
            <p className="font-semibold">Interpreter demand data</p>
            <p className="mt-0.5 text-text-muted">Not counted yet: interpreter need isn't a required field. The pilot records it at intake from January.</p>
          </div>
        </section>
      </div>
    </div>
  );
}

/** A drafted note (steps 6 and 13): nothing is sent until Approve. */
export function HandoffCard({ id }: { id: HandoffId }) {
  const s = useStory();
  const status = s.handoff[id];
  const h = handoff(id);
  useEffect(() => draftHandoff(id), [id]);
  const sent = status === 'Approved';
  return (
    <section aria-label={`Note: ${h.subject}`} className="rounded-xl border border-border bg-surface p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-1.5 text-[13px] font-semibold text-text">
          <Mail className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          {sent ? 'Sent' : 'Draft note: waits for your approval'}
        </h4>
        {sent ? (
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-success">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Approved and delivered
          </span>
        ) : (
          <button type="button" onClick={() => approveAndDeliver(id)} className="rounded-lg bg-brand px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            Approve
          </button>
        )}
      </div>
      <NoteBody h={h} />
    </section>
  );
}

function NoteBody({ h }: { h: Handoff }) {
  return (
    <div className="mt-2 rounded-lg border border-border-subtle bg-surface-2 p-3 text-[12.5px] text-text">
      <dl className="grid grid-cols-[52px_minmax(0,1fr)] gap-x-2 gap-y-0.5 text-[11.5px]">
        <dt className="font-semibold text-text-muted">From</dt>
        <dd>{h.sender}</dd>
        <dt className="font-semibold text-text-muted">To</dt>
        <dd>{h.recipients}</dd>
        {h.cc ? (
          <>
            <dt className="font-semibold text-text-muted">Cc</dt>
            <dd>{h.cc}</dd>
          </>
        ) : null}
        <dt className="font-semibold text-text-muted">Subject</dt>
        <dd className="font-semibold">{h.subject}</dd>
      </dl>
      <p className="mt-2 whitespace-pre-line leading-relaxed">{h.body}</p>
    </div>
  );
}

/** A note on the receiving briefing, the top card, headed with its sender. */
export function ReceivedNote({ id }: { id: HandoffId }) {
  const h = handoff(id);
  return (
    <section aria-label={h.heading} className="rounded-xl border-2 border-brand/40 bg-brand/[0.04] p-3.5">
      <p className="text-[11px] font-bold uppercase tracking-wider text-brand">{h.heading}</p>
      <NoteBody h={h} />
    </section>
  );
}

