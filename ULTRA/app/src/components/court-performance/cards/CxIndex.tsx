import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronRight, Info } from 'lucide-react';
import { VOICE_LABEL, type Voice } from '@/data/sclac/_shared/constants';
import { AVAILABILITY_LABEL, FURTHER_MEASURES, JOURNEY_STAGES, MEASURES, VOICE_ORDER, availabilityCounts, dataTypeOf, fmtIndex, fmtMeasure, measureIndex, measureSeries, measuresOf, previewOf, stageSummary, type Measure } from '@/data/sclac/_shared/cxIndex';
import { DataTypeBadge, Gated } from '@/components/court-performance/shared/labels';
import { HATCH } from '@/components/court-performance/shared/hatch';
import { useCourtOnly } from '@/components/court-performance/shared/store';
import { MeasureLink } from '@/components/court-performance/shared/MeasureDrawer';
import { SCard } from '@/components/court-performance/shared/courtUi';
import { ILLUSTRATIVE_LOAD } from './CxIndex.lib';
import { CoverageGauge, IndexLine } from './CxIndex.parts';
export { IndexLine, CoverageGauge, IndexHeadline, FiveSteps, VoiceTrends } from './CxIndex.parts';

/** Third band: a court user's visit, each stage shaded by its measures. */
export function JourneyBand() {
  const rows = JOURNEY_STAGES.map(stageSummary);
  const scored = rows.filter((r): r is typeof r & { index: number } => r.index != null).sort((a, b) => a.index - b.index);
  const weakest = scored[0]?.stage;
  return (
    <SCard title="Where in the visit the experience is weakest" subtitle="Each stage of a court user's visit, from the measures that touch it. A stage with no data says so, which is part of the answer.">
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {rows.map((r, i) => (
          <li
            key={r.stage}
            className={`flex min-w-0 flex-col gap-1 overflow-hidden rounded-xl border ${r.stage === weakest ? 'border-warning/60' : 'border-border-subtle'} ${r.index == null ? 'border-dashed bg-surface' : 'bg-surface-2'}`}
          >
            <div className="h-1.5" style={r.index == null ? undefined : { background: HATCH }} aria-hidden="true" />
            <div className="flex flex-1 flex-col gap-1 px-2.5 pb-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-text-subtle">Stage {i + 1}</p>
            <p className="text-xs font-semibold leading-snug text-text">{r.stage}</p>
            {r.index == null ? (
              <p className="text-[11.5px] font-semibold text-text-subtle">No data yet</p>
            ) : (
              <Gated type="illustrative">
                <p className="text-lg font-bold tabular-nums text-text-muted">{fmtIndex(r.index)}</p>
              </Gated>
            )}
            {r.stage === weakest && <p className="text-[10.5px] font-semibold text-warning">Lowest of the stages with data</p>}
            <ul className="mt-auto space-y-0.5 pt-1">
              {r.measures.map((m) => (
                <li key={m.id} className="text-[10.5px] leading-snug text-text-muted">
                  <MeasureLink id={m.id} />
                  {m.availability !== 'data' && <span className="text-text-subtle"> · no data</span>}
                </li>
              ))}
            </ul>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-text-muted">
        <DataTypeBadge type="illustrative" /> Stage values are illustrative.
      </p>
    </SCard>
  );
}

export interface MeasureDetailProps {
  m: Measure;
}

function MeasureDetail({ m }: MeasureDetailProps) {
  return (
    <dl className="grid gap-x-4 gap-y-1 rounded-lg bg-surface-2 p-3 text-[11.5px] sm:grid-cols-2">
      {[
        ['Measure', m.name],
        ['Voice', VOICE_LABEL[m.voice]],
        ['Source', m.source],
        ['Owner group', m.ownerGroup],
        ['At the Court today', `${m.statusToday} (${AVAILABILITY_LABEL[m.availability].toLowerCase()})`],
        ['Last data load', m.availability === 'data' ? (dataTypeOf(m) === 'court' ? 'As reported by the Court' : ILLUSTRATIVE_LOAD) : 'No load yet'],
        ...(m.note ? [['Note', m.note]] : []),
      ].map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-[10px] font-semibold uppercase tracking-wide text-text-subtle">{k}</dt>
          <dd className="text-text">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface MeasureRegistryProps {
  voice?: Voice | 'All';
}

/** By voice: the measure list, each with source, owner, status and last load. Every row opens. */
export function MeasureRegistry({ voice = 'All' }: MeasureRegistryProps) {
  const [open, setOpen] = useState<string | null>(null);
  const list = MEASURES.filter((m) => voice === 'All' || m.voice === voice);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-xs">
        <caption className="sr-only">Court Experience Index measures</caption>
        <thead>
          <tr className="border-b border-border-subtle text-text-muted">
            <th scope="col" className="py-2 pr-2 font-semibold">Measure</th>
            <th scope="col" className="py-2 pr-2 font-semibold">Voice</th>
            <th scope="col" className="py-2 pr-2 font-semibold">Owner group</th>
            <th scope="col" className="py-2 pr-2 font-semibold">At the Court today</th>
            <th scope="col" className="py-2 pr-2 text-right font-semibold">Latest quarter</th>
            <th scope="col" className="py-2 pr-2 text-right font-semibold">Index</th>
            <th scope="col" className="py-2 font-semibold">Label</th>
          </tr>
        </thead>
        <tbody>
          {list.map((m) => {
            const type = dataTypeOf(m);
            const isOpen = open === m.id;
            return [
              <tr key={m.id} className="border-b border-border-subtle/60 align-top">
                <td className="py-1.5 pr-2">
                  <button type="button" onClick={() => setOpen(isOpen ? null : m.id)} aria-expanded={isOpen} className="inline-flex items-start gap-1 text-left font-medium text-text hover:text-brand">
                    {isOpen ? <ChevronDown className="mt-0.5 h-3 w-3 flex-shrink-0" aria-hidden="true" /> : <ChevronRight className="mt-0.5 h-3 w-3 flex-shrink-0" aria-hidden="true" />}
                    {m.name}
                  </button>
                </td>
                <td className="py-1.5 pr-2 text-text-muted">{VOICE_LABEL[m.voice]}</td>
                <td className="py-1.5 pr-2 text-text-muted">{m.ownerGroup}</td>
                <td className="py-1.5 pr-2 text-text-muted">{m.statusToday}</td>
                <td className="py-1.5 pr-2 text-right tabular-nums text-text">
                  {type !== 'none' ? (
                    <Gated type={type}>{fmtMeasure(m.id)}</Gated>
                  ) : previewOf(m.id) ? (
                    <Gated type="illustrative">
                      <span className="text-text-muted">{previewOf(m.id)}</span>
                      <span className="block text-[9.5px] text-text-subtle">preview, not scored</span>
                    </Gated>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="py-1.5 pr-2 text-right tabular-nums text-text">{type === 'none' ? '—' : <Gated type={type}>{fmtIndex(measureIndex(m.id))}</Gated>}</td>
                <td className="py-1.5">
                  <DataTypeBadge type={type} />
                </td>
              </tr>,
              isOpen && (
                <tr key={`${m.id}-d`}>
                  <td colSpan={7} className="pb-2">
                    <MeasureDetail m={m} />
                  </td>
                </tr>
              ),
            ];
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Measures named in the feedback that sit outside the 32 and outside the score. */
export function FurtherMeasures() {
  return (
    <ul className="grid gap-1.5 sm:grid-cols-2">
      {FURTHER_MEASURES.map((m) => (
        <li key={m.name} className="rounded-lg border border-dashed border-border px-3 py-2 text-xs">
          <p className="font-semibold text-text">{m.name}</p>
          <p className="text-[10.5px] leading-snug text-text-muted">{m.shows}</p>
          <p className="mt-0.5 text-[10.5px] text-text-subtle">
            {VOICE_LABEL[m.voice]} · {m.kind} · {m.cadence} · {m.source} · {m.statusToday}
          </p>
        </li>
      ))}
    </ul>
  );
}

const GROUPS = [
  ['HR', 'Employee experience', 'Engagement survey, training, Ask HR, complaints about staff, vacancies', 'Owned by the Court'],
  ['IT', 'Digital experience: website, e-services, kiosks and system reliability', 'Kiosk feedback, digital adoption, remote hearings, case system data, the data warehouse', 'Owned by the Court'],
  ['Operations', 'Service delivery', 'Self-help waits, filing rejections, hearing appearance, interpreters, wayfinding', 'Owned by the Court'],
  ['Call centers (IT Service Desk and division call centers)', 'Phone and remote help', 'Service Desk: call queues, wait and handle times, ServiceNow tickets. Division call centers: case-type questions, once each division tracks them', 'Owned by the Court'],
  ['EPMO', 'Strategy delivery and measurement', 'Project portfolio, delivery and benefits measures; the Access and Fairness survey once it launches', 'Owned by the Court'],
  ['Judicial officers', 'Procedural fairness, and internal users of court services', 'Judge satisfaction (proposed); hearing experience', 'Partner, not owned: needs a liaison agreement'],
  ['Executive sponsors', 'Sponsorship', 'Decisions on targets and data access', 'COO and Chief Human Resources Officer'],
];

/** Where the data comes from: the CX program is the umbrella; departments own their data. */
export function DataGroups() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-xs">
        <caption className="sr-only">Groups that contribute data to the index</caption>
        <thead>
          <tr className="border-b border-border-subtle text-text-muted">
            <th scope="col" className="py-2 pr-2 font-semibold">Group</th>
            <th scope="col" className="py-2 pr-2 font-semibold">Role in the experience</th>
            <th scope="col" className="py-2 pr-2 font-semibold">Data it contributes</th>
            <th scope="col" className="py-2 font-semibold">Relationship</th>
          </tr>
        </thead>
        <tbody>
          {GROUPS.map(([g, role, data, rel]) => (
            <tr key={g} className="border-b border-border-subtle/60 align-top">
              <td className="py-1.5 pr-2 font-medium text-text">{g}</td>
              <td className="py-1.5 pr-2 text-text-muted">{role}</td>
              <td className="py-1.5 pr-2 text-text-muted">{data}</td>
              <td className="py-1.5 text-text-muted">{rel}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[11.5px] leading-relaxed text-text-muted">
        Divisions will share their data with the CX program, but several do not track it in a consistent form yet. Part of the work is helping each division record the
        same few fields. Call centers are managed by location; a design question for the program is whether the experience should be consistent across them.
      </p>
    </div>
  );
}

const OPEN_ITEMS = [
  'Who will own the CX program view? EPMO is the natural steward: it will own the Access and Fairness survey and tracks the portfolio.',
  'Should the overall score stay held back until at least half the measures have data? Recommended: yes.',
  'When will EPMO launch the Access and Fairness survey?',
  'Who owns website analytics and feedback: Communications, IT or both?',
  'Who would run the judge satisfaction survey?',
  'Which few fields should every division call center start tracking so its data can join the index?',
];

export function OpenItems() {
  return (
    <ul className="space-y-1.5">
      {OPEN_ITEMS.map((t) => (
        <li key={t} className="flex gap-2 text-xs leading-relaxed text-text">
          <span className="mt-0.5 rounded border border-dashed border-text-subtle/60 px-1 text-[9.5px] font-bold uppercase text-text-subtle">To confirm</span>
          <span className="min-w-0">{t}</span>
        </li>
      ))}
    </ul>
  );
}

const RULES = [
  ['Indexed to a baseline of 100', 'Each measure against its own baseline quarter, so minutes, percentages and survey points combine. 104 means 4% better for people.'],
  ['Coverage beside the score, always', 'The overall score is held back until at least half the measures have data.'],
  ['"Improving" means beyond normal variation', 'Only when a change is larger than the usual quarter-to-quarter swing, two quarters running, and only on Court data. Otherwise "holding steady".'],
  ['Each voice is shown, not just the blend', 'A divergence between voices is flagged as a signal of its own.'],
  ['Same measures, same weights, every period', 'One fifth per voice. Adding or changing a measure resets its baseline and is marked on the trend line.'],
  ['Every point traces to its source', 'Open any measure for its source, owner and last data load.'],
];

/** The rules that keep the index honest, and the practices behind the strategy KPIs. */
export function IndexRules() {
  return (
    <ol className="grid gap-1.5 sm:grid-cols-2">
      {RULES.map(([t, d], i) => (
        <li key={t} className="flex gap-2 rounded-lg border border-border-subtle px-3 py-2">
          <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-surface-2 text-[10px] font-bold text-text-muted">{i + 1}</span>
          <span className="min-w-0 text-xs">
            <span className="block font-semibold text-text">{t}</span>
            <span className="block leading-snug text-text-muted">{d}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

const PERSONA_LINKS = [
  ['sclac_jeff', 'Jeff Rinard, Chief Strategy Officer', 'The whole index against the Strategic Plan focus areas: which KPIs have targets and data, and readiness to report.'],
  ['sclac_nancy', 'Nancy Griffin, Chief Human Resources Officer', 'The staff voice: engagement, training, supervisor support and complaints about staff.'],
  ['sclac_mina', 'Mina, Enterprise Risk Management', 'Data sources, owners and coverage: who owns each number and when it last loaded.'],
];

/** The persona views are the slices their owners can act on; the same numbers appear in each. */
export function PersonaSlices() {
  return (
    <div className="grid gap-2 md:grid-cols-3">
      {PERSONA_LINKS.map(([id, who, what]) => (
        <Link key={id} to={`/ask?persona=${id}`} className="group flex flex-col gap-1 rounded-xl border border-border-subtle bg-surface p-3 hover:border-brand/40">
          <span className="text-xs font-semibold text-text group-hover:text-brand">{who}</span>
          <span className="text-[11px] leading-snug text-text-muted">{what}</span>
          <span className="mt-auto inline-flex items-center gap-1 pt-1 text-[11px] font-semibold text-brand">
            Open this view <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </Link>
      ))}
      <div className="flex flex-col gap-1 rounded-xl border border-dashed border-border p-3">
        <span className="text-xs font-semibold text-text-muted">Division leaders (later)</span>
        <span className="text-[11px] leading-snug text-text-muted">Their division's slice of every voice: their own measures, owners and gaps.</span>
      </div>
    </div>
  );
}

// ─── chat cards ─────────────────────────────────────────────────────

/** Mina: how much of the index rests on data today. */
export function CoverageCard() {
  return (
    <SCard title="How much of the index rests on data today" subtitle="The coverage gauge, then each voice's share of measures with data.">
      <CoverageGauge />
      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {VOICE_ORDER.map((v) => {
          const a = availabilityCounts(measuresOf(v));
          return (
            <div key={v} className="rounded-lg border border-border-subtle px-2.5 py-2">
              <p className="text-[11px] font-semibold text-text">{VOICE_LABEL[v]}</p>
              <p className="text-[11px] tabular-nums text-text-muted">
                {a.data} of {a.total} with data
              </p>
            </div>
          );
        })}
      </div>
    </SCard>
  );
}

/** Nancy: the staff and judges voice, in aggregate only, and the shared thread. */
export function StaffVoiceCard() {
  const courtOnly = useCourtOnly();
  const list = measuresOf('Employee');
  return (
    <SCard
      title="The staff and judges voice"
      subtitle="Aggregate only. Labour-sensitive measures are shown as trends, never as figures."
      right={<DataTypeBadge type="illustrative" />}
    >
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {list.map((m) => {
          const type = dataTypeOf(m);
          return (
            <li key={m.id} className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle px-3 py-2 text-xs">
              <span className="min-w-0">
                <MeasureLink id={m.id} className="block font-medium text-text" />
                <span className="block text-[10.5px] text-text-subtle">
                  {m.source} · {m.statusToday}
                </span>
              </span>
              {type === 'none' || m.availability !== 'data' ? (
                <span className="text-[11px] text-text-subtle">No data yet</span>
              ) : courtOnly ? (
                <span className="text-[11px] italic text-text-subtle">Hidden: illustrative</span>
              ) : (
                <span className="flex flex-shrink-0 items-center gap-2">
                  <span className="text-right tabular-nums text-text-muted">{m.trendOnly ? 'Trend' : fmtMeasure(m.id)}</span>
                  <IndexLine values={measureSeries(m.id).map((p) => p.value)} width={60} height={22} />
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex gap-2.5 rounded-lg border border-brand/20 bg-brand/[0.04] p-3">
        <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
        <p className="text-[11.5px] leading-relaxed text-text">
          <strong>The shared thread.</strong> Complaints about staff interactions appear twice: as a court user signal in the index, and as a training signal here. It is the
          clearest case that customer and employee experience move together.
        </p>
      </div>
    </SCard>
  );
}
