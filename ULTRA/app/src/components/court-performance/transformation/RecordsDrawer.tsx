import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { DataTable } from '@/components/court-performance/kpi/kpiParts';
import { BENEFITS, DIVISION_CAPACITY, LAUNCHES, PULSE_QUARTERS, USERS_INVOLVED_TARGET } from '@/data/sclac/transformation/tables';
import { STAFF } from '@/data/sclac/transformation/portfolio';
import {
  adoptionRows,
  benefitProgress,
  benefitRows,
  capacityStrain,
  completedRows,
  completeness,
  filterLabel,
  isAll,
  pastTarget,
  pct,
  project,
  projectsWhere,
  readiness,
  usersInvolved,
  type TrackerFilter,
} from '@/data/sclac/transformation/selectors';
import type { Bucket, Project, Status } from '@/data/sclac/transformation/tables';
import { GOALS } from '@/data/sclac/transformation/tables';
import { closeDrawer, openDrawer, useTrackerState } from './store';

/**
 * The records behind a chart (criterion 2): the spec §5 rows, filtered like
 * the tab. A modal dialog: focus moves in on open, Escape closes, focus goes
 * back to the control that opened it. Every view carries the banner.
 */

/** What the records drawer is showing (the store holds it as `drawer`). */
export interface TrackerDrawer {
  kind: 'benefits' | 'status' | 'bucket' | 'division' | 'adoption' | 'ontime' | 'readiness' | 'records';
  status?: Status;
  bucket?: Bucket;
  division?: string;
  /** The launch to mark in the adoption records. */
  launch?: string;
  tab?: string;
  /** The record to mark with ◂. */
  focus?: string;
  /** Cited record ids ('records' only). */
  ids?: string[];
  title?: string;
}

/** store.js is untyped JS: the part of its state the drawer reads. */
interface DrawerState {
  drawer: TrackerDrawer | null;
  filter: TrackerFilter;
}

const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
const benefitOf = (id: string) => {
  const b = BENEFITS.find((x) => x.projectId === id);
  if (!b) return '—';
  if (!b.measure) return 'Not defined';
  return pct(benefitProgress(b).progress!); // every benefit with a measure has a baseline, target and actual
};

export interface ProjectTableProps {
  projects: Project[];
  caption: string;
}

function ProjectTable({ projects, caption }: ProjectTableProps) {
  if (!projects.length) return <p className="text-[12px] text-text-muted">No projects in this view.</p>;
  return (
    <DataTable
      caption={caption}
      columns={['Project', 'Goal', 'Lead office', 'Priority bucket', 'Status', 'Benefit progress', 'Team size', 'Users involved before build', 'Sponsor']}
      rows={projects.map((p) => [`${p.id} ${p.name}${p.sample ? '' : ' (placeholder)'}`, p.subGoal, p.office, p.bucket, p.status, benefitOf(p.id), p.teamSize, p.usersInvolved ? 'Yes' : 'No', p.sponsor])}
      dense
    />
  );
}

export interface TabsProps {
  tab: string;
  tabs: [string, string][];
  onChange: (id: string) => void;
}

function Tabs({ tab, tabs, onChange }: TabsProps) {
  return (
    <div role="tablist" aria-label="Records" className="mb-3 flex flex-wrap gap-1.5">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={tab === id}
          onClick={() => onChange(id)}
          className={`rounded-full border px-3 py-1 text-[12px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${tab === id ? 'border-brand bg-brand text-white' : 'border-border text-text-muted hover:border-brand/40 hover:text-brand'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export interface BodyProps {
  d: TrackerDrawer;
  filter: TrackerFilter;
}

function Body({ d, filter }: BodyProps) {
  switch (d.kind) {
    case 'benefits': {
      const rows = benefitRows(filter);
      return (
        <>
          <p className="mb-2 text-[12px] text-text-muted">Progress = (actual − baseline) ÷ (target − baseline), capped at 100% and floored at 0%. Lowest first; projects with no defined benefit are flagged, not scored.</p>
          <DataTable
            caption="Benefits register"
            columns={['Project', 'Benefit measure', 'Baseline', 'Target', 'Actual', 'Progress']}
            rows={rows.map((r) => [`${r.projectId} ${r.projectName}${r.projectId === d.focus ? ' ◂' : ''}`, r.measure ?? 'No benefit defined', r.baseline ?? '', r.target ?? '', r.actual ?? '', r.progress === null ? 'Flagged, not scored' : `${pct(r.progress)}${r.capped ? ' (capped)' : ''}`])}
            dense
          />
        </>
      );
    }
    case 'status':
      return <ProjectTable caption={`${d.status} projects`} projects={projectsWhere(filter, (p) => p.status === d.status)} />;
    case 'bucket':
      return <ProjectTable caption={`${d.bucket} projects`} projects={projectsWhere(filter, (p) => p.bucket === d.bucket)} />;
    case 'division': {
      // Opened from a division row on the capacity panel, so the division is there and has staff (a strain figure).
      const c = capacityStrain(filter).divisions.find((x) => x.division === d.division)!;
      const ids = new Set(projectsWhere(filter, () => true).map((p) => p.id));
      const staff = STAFF.filter((s) => s.division === d.division && s.projectIds.some((id) => ids.has(id)));
      const byCount = [1, 2, 3, 4, 5].map((n) => [n === 5 ? '5' : String(n), staff.filter((s) => s.projectIds.length === n).length]);
      return (
        <>
          <p className="mb-2 text-[12px] text-text">
            {c.onThreePlus} of {c.staff} staff on projects ({pct(c.strain!)}) are on three or more at once, against a target of 15% or less.
          </p>
          <DataTable caption="Staff by number of projects" columns={['Projects at once', 'Staff']} rows={byCount} dense />
          <p className="mt-2 text-[11.5px] text-text-muted">Counts only. Individual assignments stay with the division.</p>
        </>
      );
    }
    case 'adoption': {
      const u = usersInvolved(filter);
      return (
        <>
          <DataTable
            caption="Adoption at 60 days"
            columns={['Initiative', 'Goal', 'Lead office', 'Intended', 'Active', 'Adoption', 'Users involved before build']}
            rows={adoptionRows(filter).map((r) => [`${r.name}${r.id === d.launch ? ' ◂' : ''}`, r.subGoal, r.office, `${r.intended.toLocaleString('en-US')} ${r.unit}`, r.active.toLocaleString('en-US'), pct(r.adoption), r.usersInvolved ? 'Yes' : 'No'])}
            dense
          />
          <p className="mt-2 text-[12px] text-text">
            Secondary measure: {u.yes} of {u.total} projects ({pct(u.value!)}) involved end users before build; the target is {USERS_INVOLVED_TARGET.target}%.
          </p>
        </>
      );
    }
    case 'ontime': {
      const tab = d.tab ?? 'completed';
      // Only 'Not recorded' has no completed projects; every lead office has projects.
      const comp = completeness();
      return (
        <>
          <Tabs tab={tab} tabs={[['completed', 'Completed in the last 12 months'], ['past', 'Past current target'], ['completeness', 'Data completeness']]} onChange={(t) => openDrawer({ ...d, tab: t })} />
          {tab === 'completed' && (
            <>
              <p className="mb-2 text-[12px] text-text-muted">Field names follow the EPMO Project Portal export. Days are completion minus target: negative is early, positive is late.</p>
              <DataTable
                caption="Projects completed in the last 12 months"
                columns={['Project', 'Goal', 'Lead PMO', 'Authorization Date', 'Original Target Date', 'Target Date', 'Completion Date', 'Days vs original', 'Days vs current', 'Target moved']}
                rows={completedRows(filter).map((r) => [`${r.id} ${r.name}${r.id === d.focus ? ' ◂' : ''}`, r.subGoal, r.leadPmo, r.authorizationDate, r.originalTargetDate, r.targetDate, r.completionDate, signed(r.daysVsOriginal), signed(r.daysVsCurrent), r.targetMoved ? 'Yes' : 'No'])}
                dense
              />
            </>
          )}
          {tab === 'past' && (
            <>
              <p className="mb-2 text-[12px] text-text-muted">Projects still in progress whose current target date has passed. They count toward on time to plan only once they complete.</p>
              <DataTable caption="Past current target" columns={['Project', 'Goal', 'Lead office', 'Status', 'Current target date', 'Sponsor']} rows={pastTarget(filter).map((p) => [`${p.id} ${p.name}${p.sample ? '' : ' (placeholder)'}`, p.subGoal, p.office, p.status, p.targetDate, p.sponsor])} dense />
            </>
          )}
          {tab === 'completeness' && (
            <>
              <p className="mb-2 text-[12px] text-text-muted">Projects marked complete without a completion date, or without an original target date, are left out of on time to plan until owners fill them in. A fixable list, in the portal&apos;s own order; not a ranking. Not split by goal.</p>
              <DataTable
                caption="Data completeness by lead office"
                columns={['Lead PMO', 'Projects', 'Completed', 'Completed with no completion date', 'Projects with no original target date']}
                rows={[
                  ...comp.rows.map((r) => [r.leadPmo, r.projects, r.completed, r.noCompletionPct === null ? r.noCompletionDate : `${r.noCompletionDate} (${pct(r.noCompletionPct)})`, r.leadPmo === 'Not recorded' ? r.noOriginalTarget : `${r.noOriginalTarget} (${pct(r.noOriginalPct!)})`]),
                  ['Total', comp.total.projects, comp.total.completed, `${comp.total.noCompletionDate} (${pct(comp.total.noCompletionPct)})`, `${comp.total.noOriginalTarget} (${pct(comp.total.noOriginalPct)})`],
                ]}
                dense
              />
            </>
          )}
        </>
      );
    }
    case 'readiness': {
      const r = readiness(filter);
      // A quarter's score is null only when the view has no pulse responses.
      return (
        <>
          <DataTable caption="Quarterly pulse" columns={['Quarter', isAll(filter) ? 'Court-wide pulse (of 5)' : 'Pulse in this view (of 5)', 'Court-wide']} rows={r.series.map((s, i) => [s.label, s.score!.toFixed(1), PULSE_QUARTERS[i].score.toFixed(1)])} dense />
          <div className="mt-3">
            <DataTable caption="Pulse by goal" columns={['Goal', `Pulse, ${PULSE_QUARTERS[3].label}`]} rows={GOALS.map((g) => [`Goal ${g.id}`, readiness({ goal: g.id, office: filter.office }).value?.toFixed(1) ?? '—'])} dense />
          </div>
        </>
      );
    }
    case 'records': {
      // A records drawer always carries the ids it cites.
      const projects = d.ids!.map((id) => project(id)).filter((p): p is Project => Boolean(p));
      const launches = LAUNCHES.filter((l) => d.ids!.includes(l.name));
      const divisions = DIVISION_CAPACITY.filter((x) => d.ids!.includes(x.division));
      const done = completedRows().filter((r) => d.ids!.includes(r.id));
      return (
        <div className="space-y-3">
          {projects.length > 0 && <ProjectTable caption="Cited projects" projects={projects} />}
          {done.length > 0 && (
            <DataTable caption="Cited completed projects" columns={['Project', 'Lead PMO', 'Original Target Date', 'Target Date', 'Completion Date', 'Days vs current']} rows={done.map((r) => [`${r.id} ${r.name}`, r.leadPmo, r.originalTargetDate, r.targetDate, r.completionDate, signed(r.daysVsCurrent)])} dense />
          )}
          {launches.length > 0 && <DataTable caption="Cited launches" columns={['Initiative', 'Intended', 'Active', 'Adoption', 'Users involved before build']} rows={launches.map((l) => [l.name, `${l.intended.toLocaleString('en-US')} ${l.unit}`, l.active.toLocaleString('en-US'), pct((l.active / l.intended) * 100), l.usersInvolved ? 'Yes' : 'No'])} dense />}
          {divisions.length > 0 && <DataTable caption="Cited divisions" columns={['Division', 'Staff on projects', 'On 3+ projects', 'Strain']} rows={divisions.map((x) => [x.division, x.staff, x.onThreePlus, pct((x.onThreePlus / x.staff) * 100)])} dense />}
        </div>
      );
    }
    default:
      return null;
  }
}

const TITLES: Record<TrackerDrawer['kind'], (d: TrackerDrawer) => string> = {
  benefits: () => 'Benefits register',
  status: (d) => `${d.status} projects`,
  bucket: (d) => `Projects: ${d.bucket}`,
  division: (d) => `Capacity: ${d.division}`,
  adoption: () => 'Adoption at 60 days by launch',
  ontime: () => 'On time to plan: the records',
  readiness: () => 'Change readiness: the records',
  records: (d) => d.title ?? 'Cited records',
};

export default function RecordsDrawer() {
  const { drawer, filter } = useTrackerState() as DrawerState;
  const closeRef = useRef<HTMLButtonElement>(null);
  // Whatever had focus before the drawer opened; not every element can take focus back.
  const opener = useRef<(Element & { focus?: () => void }) | null>(null);
  useEffect(() => {
    if (!drawer) return undefined;
    if (!opener.current) opener.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeDrawer();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);
  useEffect(() => {
    if (drawer || !opener.current) return;
    opener.current.focus?.();
    opener.current = null;
  }, [drawer]);
  if (!drawer) return null;
  // Cited records are shown Court-wide, as the answer that cited them was.
  const f: TrackerFilter = drawer.kind === 'records' ? { goal: 'all', office: 'all' } : filter;
  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <button type="button" aria-label="Close records" tabIndex={-1} onClick={closeDrawer} className="absolute inset-0 bg-black/30" />
      <div role="dialog" aria-modal="true" aria-labelledby="tracker-drawer-title" className="relative flex h-full w-full max-w-[860px] flex-col bg-surface shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle px-4 py-3">
          <div className="min-w-0">
            <h2 id="tracker-drawer-title" className="text-[15px] font-bold text-text">
              {TITLES[drawer.kind]?.(drawer)}
            </h2>
            <p className="text-[11.5px] text-text-muted">{drawer.kind === 'records' ? 'Court-wide' : filterLabel(f)} · September 2026</p>
          </div>
          <button ref={closeRef} type="button" onClick={closeDrawer} aria-label="Close" className="rounded-md p-1 text-text-muted hover:bg-surface-2 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="scrollbar-sleek min-h-0 flex-1 overflow-y-auto px-4 py-3">
          <Body d={drawer} filter={f} />
        </div>
      </div>
    </div>
  );
}
