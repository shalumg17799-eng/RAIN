import { useEffect, useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, MessageSquare, Send } from 'lucide-react';
import { DATA_MONTH, GOALS, OFFICES } from '@/data/sclac/transformation/tables';
import { TRACKER_QUESTIONS } from '@/data/sclac/transformation/flows';
import { filterLabel, isAll, tiles as computeTiles, type TrackerFilter } from '@/data/sclac/transformation/selectors';
import Tiles from './Tiles';
import { AdoptionPanel, BenefitsPanel, CapacityPanel, HealthPanel, OnTimePanel, PriorityPanel, ReadinessPanel, ValuePanel } from './Panels';
import RecordsDrawer from './RecordsDrawer';
import { goToPanel } from './ui';
import { askInPanel, setTrackerFilter, useTrackerState } from './store';
import { downloadTrackerCsv } from './exportCsv';
import { Select } from '@/components/kpi';

/**
 * Strategy and Transformation KPI Tracker (Oct 21 demo spec), Jeff only: one
 * screen answering "are we delivering the plan, where is it stuck, and is the
 * organization absorbing the change". Summary before detail: tiles, then
 * charts, then records in the drawer. The goal and lead office filters change
 * every tile; lead office is only ever a filter, never a comparison.
 */

export interface FiltersProps {
  filter: TrackerFilter;
}

function Filters({ filter }: FiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Select
        label="Goal"
        width="w-60"
        value={filter.goal}
        onChange={(v: string) => setTrackerFilter({ ...filter, goal: v })}
        groups={[{ label: null, options: [{ value: 'all', label: 'All goals' }] }, ...GOALS.map((g) => ({ label: `Goal ${g.id} · ${g.name}`, options: [{ value: g.id, label: `Goal ${g.id} (all)` }, ...g.subGoals.map((sg) => ({ value: sg, label: `Goal ${sg}` }))] }))]}
      />
      <Select label="Lead office" width="w-36" value={filter.office} onChange={(v: string) => setTrackerFilter({ ...filter, office: v })} options={[{ value: 'all', label: 'All' }, ...OFFICES.map((o) => ({ value: o, label: o }))]} />
      <span className="inline-flex h-9 items-center rounded-lg border border-border bg-surface-2 px-3 text-[12.5px] font-semibold text-text">{DATA_MONTH}</span>
      {!isAll(filter) && (
        <button type="button" onClick={() => setTrackerFilter(null)} className="text-[12px] font-semibold text-brand underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
          Clear filters
        </button>
      )}
    </div>
  );
}

function AskStrip() {
  const [text, setText] = useState('');
  const id = useId();
  const send = (q: string) => {
    const v = q.trim();
    if (!v) return;
    askInPanel(v);
    setText('');
  };
  return (
    <section aria-labelledby={`${id}-h`} className="rounded-xl border border-brand/25 bg-brand/[0.03] p-4">
      <h3 id={`${id}-h`} className="flex items-center gap-1.5 text-[14px] font-bold text-text">
        <MessageSquare className="h-4 w-4 text-brand" aria-hidden="true" /> Ask a question
      </h3>
      <p className="mt-0.5 text-[12px] text-text-muted">Answers appear in Ask AI with the records they cite. Suggested actions are drafts and wait for your approval.</p>
      <form
        className="mt-2.5 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <label htmlFor={id} className="sr-only">
          Ask about the tracker
        </label>
        <input
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Which projects are off track and who owns them?"
          className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-[13px] text-text placeholder:text-text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
        />
        <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-brand px-3 py-2 text-[12.5px] font-semibold text-white hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          <Send className="h-3.5 w-3.5" aria-hidden="true" /> Ask
        </button>
      </form>
      <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Suggested questions">
        {TRACKER_QUESTIONS.map((q) => (
          <li key={q}>
            <button type="button" onClick={() => send(q)} className="rounded-full border border-border bg-surface px-2.5 py-1 text-left text-[12px] text-text hover:border-brand/40 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
              {q}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function TrackerPage() {
  // store.js is untyped JS: its filter is the tracker's goal and lead office filter.
  const { filter } = useTrackerState() as { filter: TrackerFilter };
  const [params] = useSearchParams();
  const group = params.get('group');
  const t = computeTiles(filter);
  const byId = Object.fromEntries(t.map((x) => [x.meta.id, x]));
  // An answer opened this tab at its panel: go there once the page has drawn.
  useEffect(() => {
    if (!group || group === 'top') return undefined;
    const timer = setTimeout(() => goToPanel(group), 60);
    return () => clearTimeout(timer);
  }, [group, params]);
  // `relative`: its sr-only text must not stretch the app shell (an absolutely
  // positioned element with no positioned ancestor makes the shell scroll).
  return (
    <div className="relative space-y-4">
      <div id="top" className="flex flex-col gap-3 @3xl:flex-row @3xl:items-end @3xl:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-text">Strategy and Transformation KPIs</h2>
          <p className="max-w-3xl text-sm text-text-muted">Are we delivering what the Strategic Plan promised, where is it stuck, and is the organization absorbing the change?</p>
        </div>
        <button
          type="button"
          onClick={() => downloadTrackerCsv(filter)}
          className="inline-flex flex-shrink-0 items-center gap-1.5 self-start rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[12px] font-semibold text-text hover:border-brand/40 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand @3xl:self-auto"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export CSV
        </button>
      </div>
      <Filters filter={filter} />
      <p className="sr-only" aria-live="polite">
        Showing {filterLabel(filter)}.
      </p>
      <Tiles tiles={t} />
      <div className="grid gap-4 @3xl:grid-cols-2">
        <ValuePanel filter={filter} tile={byId.value} />
        <HealthPanel filter={filter} tile={byId.health} />
        <PriorityPanel filter={filter} tile={byId.prioritized} />
        <CapacityPanel filter={filter} tile={byId.capacity} />
        <AdoptionPanel filter={filter} tile={byId.adoption} />
        <OnTimePanel filter={filter} tile={byId.onTime} />
        <ReadinessPanel filter={filter} tile={byId.readiness} />
        <BenefitsPanel filter={filter} />
      </div>
      <AskStrip />
      <RecordsDrawer />
    </div>
  );
}
