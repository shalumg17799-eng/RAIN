import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ACCOUNTABLE_OWNER, BASELINE_PERIOD, COURTHOUSES, LATEST_PERIOD, OWNER_TBC, VOICES, VOICE_LABEL, type DataStatus, type Voice } from '@/data/sclac/_shared/constants';
import {
  FEEDBACK,
  FOCUS_AREAS,
  FOCUS_AREA_SHORT,
  MVP_KPIS,
  courtWide,
  courtWideN,
  fmt,
  fmtTarget,
  isSeeded,
  kpi,
  monthLabel,
  series,
  source,
  targetStatus,
  themeCounts,
  valueAt,
  voiceOf,
} from '@/data/sclac/_shared/selectors';
import { DataStatusPill, KpiMeta, Label, SCard, Sparkline, SrTable, TargetStatusChip } from '@/components/court-performance/shared/courtUi';
import { DataTypeBadge, Gated } from '@/components/court-performance/shared/labels';
import { READINESS_LABEL, readinessOf } from '@/data/sclac/_shared/selectors';

/**
 * The Strategic Plan scorecard (scene 1, Jeff step 2, /scorecard): the 12
 * first-scorecard KPIs in five focus-area columns. Each tile leads with the KPI
 * name (its code sits in the reference line), then its readiness, the preview
 * value with its "Illustrative" label beside it, a dashed sparkline, and its
 * source status. A sample size shows only where the source exists: a count of
 * responses beside "No source yet" would contradict itself. K28 shows its
 * slot (the real survey is the CHRO's, so no number is invented) and K34 is
 * counted from the illustrative signals.
 */

function specialValue(kpiId: string) {
  if (kpiId === 'K28') return { value: 'Awaiting 2026 file', note: 'Annual survey' };
  if (kpiId === 'K34') return { value: `${FEEDBACK.length} signals`, note: `${themeCounts().length} themes; channels proposed`, illustrative: true };
  return null;
}

export interface KpiTileProps {
  kpiId: string;
  highlight?: boolean;
  onOpen?: (kpiId: string) => void;
}

export function KpiTile({ kpiId, highlight = false, onOpen }: KpiTileProps) {
  const k = kpi(kpiId);
  const special = specialValue(kpiId);
  const latest = courtWide(kpiId);
  const base = courtWide(kpiId, BASELINE_PERIOD);
  const status = special ? 'No target yet' : targetStatus(kpiId);
  const showN = k.dataStatus === 'Exists' && courtWideN(kpiId) != null;
  const hasValue = !special && latest != null;

  return (
    <article
      className={`flex min-w-0 flex-col gap-1.5 rounded-lg border bg-surface p-2.5 ${highlight ? 'border-warning/50 ring-1 ring-warning/20' : 'border-border-subtle'}`}
      aria-label={k.name}
    >
      <p className="text-[11.5px] font-semibold leading-snug text-text">{k.name}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-text-subtle">{READINESS_LABEL[readinessOf(kpiId)]}</p>
      {special ? (
        <div>
          <p className="text-[15px] font-bold leading-tight text-text">{special.illustrative ? <Gated type="illustrative">{special.value}</Gated> : special.value}</p>
          <p className="mt-0.5 text-[10.5px] text-text-subtle">{special.note}</p>
          {special.illustrative && <DataTypeBadge type="illustrative" className="mt-1" />}
        </div>
      ) : hasValue ? (
        <div className="flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-1.5">
              <Gated type="illustrative">
                <span className="text-[20px] font-bold leading-none tabular-nums text-text">{fmt(kpiId, latest)}</span>
              </Gated>
              <DataTypeBadge type="illustrative" />
            </p>
            <p className="mt-1 text-[10.5px] leading-snug text-text-subtle">
              {k.target == null ? 'No target yet' : `Target ${fmtTarget(kpiId)}${k.targetProvisional ? ' (provisional)' : ''}`} · preview baseline {fmt(kpiId, base)}
            </p>
          </div>
          <Sparkline values={series(kpiId).map((p) => p.value)} width={64} height={24} className="text-text-subtle" dashed />
        </div>
      ) : (
        <p className="text-[12.5px] font-semibold text-text-subtle">No value yet</p>
      )}
      <div className="flex flex-wrap gap-1">
        {hasValue && <TargetStatusChip status={status} />}
        <DataStatusPill status={k.dataStatus} />
      </div>
      <KpiMeta kpiId={kpiId} voice={voiceOf(kpiId)} />
      <div className="mt-auto flex items-center justify-between gap-1 border-t border-border-subtle pt-1.5">
        <span className="text-[10.5px] text-text-subtle">
          Ref. {k.kpiId} · {k.sourceId}
          {/* showN has already checked that courtWideN(kpiId) is not null. */}
          {showN && ` · n ${courtWideN(kpiId)!.toLocaleString()}`}
        </span>
        {onOpen && (
          <button
            type="button"
            onClick={() => onOpen(kpiId)}
            className="rounded px-1 text-[10.5px] font-semibold text-brand hover:bg-brand/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            Definition
          </button>
        )}
      </div>
    </article>
  );
}

export interface KpiDictionaryEntryProps {
  kpiId: string;
}

/** The KPI dictionary entry: definition, formula, grain, target source, owner, status, KRI. */
export function KpiDictionaryEntry({ kpiId }: KpiDictionaryEntryProps) {
  const k = kpi(kpiId);
  let src = null;
  try {
    src = source(k.sourceId);
  } catch {
    src = null;
  }
  const rows = [
    ['Definition', k.definition],
    ['Calculation', k.calculation],
    ['Grain and frequency', `${k.grain.replace(/;\s*/g, ', ')} · ${k.frequency}`],
    ['Target or benchmark', `${fmtTarget(kpiId)}${k.benchmarkSource && k.target != null ? ` · ${k.benchmarkSource}` : ''}`],
    ['Source', src ? `${src.name} (${src.department}) · ${src.owner}` : k.sourceId],
    ['Owner', `${k.ownerRole ?? OWNER_TBC}, under ${ACCOUNTABLE_OWNER} (accountable)`],
    ['Data status', k.dataStatus],
    ['Paired risk indicator', k.kri ?? 'None yet'],
    ...(k.components ? [['Components', k.components.map((c) => `${c.name}: ${c.source}`).join('; ')]] : []),
    ...(k.example ? [['Court example', k.example]] : []),
  ];
  return (
    <div className="space-y-3">
      <KpiMeta kpiId={kpiId} voice={voiceOf(kpiId)} />
      <dl className="divide-y divide-border-subtle rounded-lg border border-border-subtle">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-1 gap-0.5 px-3 py-2 sm:grid-cols-[150px_1fr] sm:gap-3">
            <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-text-subtle">{label}</dt>
            <dd className="text-xs leading-relaxed text-text">{label === 'Data status' ? <DataStatusPill status={value as DataStatus} /> : value}</dd>
          </div>
        ))}
      </dl>
      {isSeeded(kpiId) && (
        <p className="flex flex-wrap items-center gap-1.5 text-xs leading-relaxed text-text-muted">
          <DataTypeBadge type="illustrative" />
          <span>
            {monthLabel(LATEST_PERIOD, 'long')} preview: <strong className="text-text">{fmt(kpiId, courtWide(kpiId))}</strong> across the four sample courthouses.{' '}
            {COURTHOUSES.map((c) => `${c} ${fmt(kpiId, valueAt(kpiId, c)?.value)}`).join(' · ')}
          </span>
        </p>
      )}
    </div>
  );
}

export interface KpiDictionaryDrawerProps {
  kpiId: string | null;
  onClose: () => void;
}

export function KpiDictionaryDrawer({ kpiId, onClose }: KpiDictionaryDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!kpiId) return undefined;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [kpiId, onClose]);
  if (!kpiId) return null;
  const k = kpi(kpiId);
  return (
    <div className="fixed inset-0 z-[65] flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`KPI dictionary: ${k.name}`}
        className="scrollbar-sleek relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-surface p-5 shadow-2xl"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-text-subtle">KPI dictionary</p>
            <h3 className="text-sm font-semibold text-text">
              {k.kpiId} {k.name}
            </h3>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close KPI dictionary"
            className="rounded-lg p-1.5 text-text-subtle hover:bg-surface-2 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <KpiDictionaryEntry kpiId={kpiId} />
      </aside>
    </div>
  );
}

export interface FocusAreaGridProps {
  highlight?: string[];
  showVoiceFilter?: boolean;
  ribbon?: boolean;
}

/**
 * Five focus-area columns. `highlight` marks tiles (the three below target);
 * `showVoiceFilter` adds the voice filter (/scorecard); `ribbon` adds each
 * column's data-status ribbon (Jeff's plan altitude).
 */
export function FocusAreaGrid({ highlight = [], showVoiceFilter = false, ribbon = false }: FocusAreaGridProps) {
  const [voice, setVoice] = useState<Voice | 'All'>('All');
  const [open, setOpen] = useState<string | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const visible = MVP_KPIS.filter((k) => voice === 'All' || voiceOf(k.kpiId) === voice);

  return (
    <div className="relative">
      {showVoiceFilter && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by voice">
          {(['All', ...VOICES] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={voice === v}
              onClick={() => setVoice(v)}
              className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${
                voice === v ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-text-muted hover:border-brand/30 hover:text-brand'
              }`}
            >
              {v === 'All' ? 'All voices' : VOICE_LABEL[v]}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
        {FOCUS_AREAS.map((fa) => {
          const all = MVP_KPIS.filter((k) => k.focusArea === fa.id);
          const tiles = visible.filter((k) => k.focusArea === fa.id);
          return (
            <section key={fa.id} aria-label={`${fa.id} ${fa.name}`} className="flex min-w-0 flex-col gap-2 rounded-xl bg-surface-2 p-2">
              <header className="px-1">
                <Label>{fa.id}</Label>
                <p className="-mt-1 text-xs font-semibold leading-snug text-text">{FOCUS_AREA_SHORT[fa.id]}</p>
                {ribbon && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {(['Exists', 'Partial', 'Not collected', 'Unknown'] as const).map((st) => {
                      const n = all.filter((k) => k.dataStatus === st).length;
                      return n ? <DataStatusPill key={st} status={st} count={n} /> : null;
                    })}
                  </div>
                )}
              </header>
              {tiles.length ? (
                tiles.map((k) => <KpiTile key={k.kpiId} kpiId={k.kpiId} highlight={highlight.includes(k.kpiId)} onOpen={setOpen} />)
              ) : (
                <p className="px-1 py-3 text-[11px] text-text-subtle">No KPIs for this voice.</p>
              )}
            </section>
          );
        })}
      </div>

      <SrTable
        caption="Strategic Plan scorecard, September 2026"
        columns={['KPI', 'Focus area', 'Voice', 'Readiness', 'Preview value', 'Label', 'Target', 'Status']}
        rows={MVP_KPIS.map((k) => [
          `${k.name} (${k.kpiId})`,
          `${k.focusArea} ${FOCUS_AREA_SHORT[k.focusArea]}`,
          VOICE_LABEL[voiceOf(k.kpiId)],
          READINESS_LABEL[readinessOf(k.kpiId)],
          specialValue(k.kpiId)?.value ?? fmt(k.kpiId, courtWide(k.kpiId)),
          courtWide(k.kpiId) != null || specialValue(k.kpiId)?.illustrative ? 'Illustrative' : 'No value',
          fmtTarget(k.kpiId),
          specialValue(k.kpiId) ? 'No target yet' : targetStatus(k.kpiId),
        ])}
      />
      <KpiDictionaryDrawer kpiId={open} onClose={close} />
    </div>
  );
}

export interface ScorecardCardProps {
  highlight?: string[];
  ribbon?: boolean;
}

/** Scene 1 and Jeff step 2: the scorecard in a card. */
export function ScorecardCard({ highlight = [], ribbon = false }: ScorecardCardProps) {
  return (
    <SCard
      title="Strategic Plan scorecard"
      subtitle={`Preview values across the four sample courthouses (the Court has 36), ${monthLabel(LATEST_PERIOD, 'long')}. Every value is illustrative until its source exists.`}
      right={<DataTypeBadge type="illustrative" />}
      evidence={{ title: 'Strategic Plan scorecard', kpiIds: highlight.length ? highlight : MVP_KPIS.map((k) => k.kpiId).filter(isSeeded), sourceIds: ['S06', 'S05', 'S24'] }}
    >
      <FocusAreaGrid highlight={highlight} ribbon={ribbon} />
    </SCard>
  );
}
