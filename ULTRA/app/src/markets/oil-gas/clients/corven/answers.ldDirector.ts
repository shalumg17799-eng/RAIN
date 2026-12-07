/**
 * Priya Raman's answers (learning administrator), drawn with shared blocks:
 * the PC-9 gap, the message to the crew supervisors, the rollout, the Q3
 * certification cliff and the readiness report. The request and the approval
 * board she shares with Elena are in `./answers`.
 */
import { spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';
import {
  APPROVAL_CHAIN,
  APPROVAL_TIMELINE,
  CERT,
  CERT_CLIFF,
  certCliffTotal,
  CLIFF_AND_GAP_OVERLAP,
  coveragePct,
  coverageWithCompleted,
  CREW_SUPERVISORS,
  DEMO_TODAY_DATE,
  DEMO_TODAY_LABEL,
  GAP_BY_DEPARTMENT,
  lowestCoverageRegions,
  PC9,
  PC9_VARIANTS,
  pc9AssignmentTotal,
  pc9Totals,
  projectedCoverageAfterWave,
  regionGap,
  regionName,
  REGIONS,
  RENEWAL_LEAD_DAYS,
  REWORK,
  ROLLOUT_GROUPS,
  rolloutTotals,
  SUPERVISOR_MESSAGE,
  SUPERVISORS_BEHIND_BY_REGION,
  supervisorsBehind,
  techniciansCompleted,
  TOP_CREWS,
  topCrewsGap,
  WAVE_1_NOT_STARTED,
  WAVES,
  waveTechs,
} from '@/data/corven/_shared/constants';
import { callout, card, grid, muted, receipt, asOf, stat, table, type Tone } from '@/markets/oil-gas/clients/corven/answers';

/** Regions, lowest PC-9 coverage first. */
const byCoverage = () => [...REGIONS].sort((a, b) => coveragePct(a) - coveragePct(b));

const coverageTone = (pct: number): Tone => (pct < 60 ? 'critical' : pct < 75 ? 'warning' : 'good');

// ─── The gap ─────────────────────────────────────────────────────────────

/** The PC-9 gap by region, with the near-misses beside it, then by department and by crew. */
export function gapByRegion(): ContractSpec {
  const totals = pc9Totals();
  const low = lowestCoverageRegions(2);
  const rows = byCoverage();
  return card(
    `PC-9 readiness · since ${PC9.rolloutStartLabel}`,
    `${totals.gap} of ${totals.techs} PC-9 technicians are unrated or overdue`,
    [
      table(
        'PC-9 coverage by region, lowest first',
        [
          { key: 'region', label: 'Region' },
          { key: 'techs', label: 'On PC-9', align: 'right' },
          { key: 'gap', label: 'Gap', align: 'right' },
          { key: 'coverage', label: 'Coverage %', kind: 'bar', max: 100, toneKey: 'coverageTone' },
          { key: 'nearMisses', label: 'Near-misses', align: 'right', toneKey: 'nearMissTone' },
        ],
        [
          ...rows.map((r) => ({
            region: r.name,
            techs: r.techs,
            gap: r.gap,
            coverage: coveragePct(r),
            coverageTone: coverageTone(coveragePct(r)),
            nearMisses: r.nearMisses,
            nearMissTone: r.nearMisses >= 3 ? 'critical' : null,
          })),
          {
            region: 'All regions',
            techs: totals.techs,
            gap: totals.gap,
            coverage: totals.coverage,
            coverageTone: null,
            nearMisses: totals.nearMisses,
            nearMissTone: null,
          },
        ],
        { highlightRows: rows.flatMap((r, i) => (low.regions.some((l) => l.id === r.id) ? [i] : [])) },
      ),
      grid(
        [
          callout(
            `${low.nearMisses} of ${totals.nearMisses} near-misses are in the two lowest-coverage regions`,
            `${low.regions.map((r) => r.name).join(' and ')}.`,
            'critical',
          ),
          callout(`${REWORK.pc9Pct}% rework on PC-9 jobs`, `Against ${REWORK.legacyPct}% on the legacy control units.`, 'warning'),
        ],
        2,
      ),
      muted('A correlation across regions, not a proven cause. It is the reason wave 1 goes to the lowest-coverage regions first.'),
      spec('stack', {
        title: `The same ${totals.gap} by department`,
        gap: 'sm',
        children: [
          grid(
            GAP_BY_DEPARTMENT.map((d) => stat(d.name, String(d.gap), { caption: `${Math.round((d.gap / totals.gap) * 100)}% of the gap` })),
          ),
        ],
      }),
      table(
        `The crews carrying most of it · ${TOP_CREWS.length} of ${CREW_SUPERVISORS}`,
        [
          { key: 'supervisor', label: 'Crew supervisor', subKey: 'where' },
          { key: 'untrained', label: 'Untrained', align: 'right' },
        ],
        TOP_CREWS.map((c) => ({
          supervisor: c.supervisor,
          where: `${regionName(c.regionId)} · ${c.yard}`,
          untrained: `${c.gap} of ${c.crew}`,
        })),
        { titled: true },
      ),
      muted(
        `These ${TOP_CREWS.length} crews hold ${topCrewsGap()} of the ${totals.gap}. The rest are spread across the other ${CREW_SUPERVISORS - TOP_CREWS.length} crews.`,
      ),
      asOf('Today, 5:30 AM'),
    ],
  );
}

// ─── The message to the crew supervisors ─────────────────────────────────

export type SupervisorMessageVariant = 'draft' | 'sent' | 'reminder';

/** The message to the supervisors whose crews are behind, before and after it goes, and the wave 1 reminder. */
export function supervisorMessage(variant: SupervisorMessageVariant = 'draft'): ContractSpec {
  const totals = pc9Totals();
  const recipients = supervisorsBehind();

  if (variant === 'reminder') {
    return card('Reminder sent', `${WAVE_1_NOT_STARTED.crews} supervisors asked to chase ${WAVE_1_NOT_STARTED.technicians} technicians`, [
      muted(
        `The wave 1 technicians who have not opened it yet, grouped by crew. Their supervisors get the names and the ${WAVES[0].due} due date, not a company-wide blast.`,
      ),
      grid([
        stat('Technicians', `${WAVE_1_NOT_STARTED.technicians}`, { caption: 'not started', icon: 'users' }),
        stat('Supervisors told', `${WAVE_1_NOT_STARTED.crews} crews`, { icon: 'message-square' }),
        stat('Still due', WAVES[0].due, { icon: 'clock' }),
      ]),
      muted('Nobody who has already finished is contacted, and no supervisor is told about a crew that is not theirs.'),
      receipt('Priya Raman', 'Sent', APPROVAL_TIMELINE.tracked),
      asOf(`Today, ${APPROVAL_TIMELINE.tracked}`),
    ]);
  }

  const sent = variant === 'sent';
  return card(
    sent ? `Sent · ${recipients} supervisors` : `Draft · ${recipients} of ${CREW_SUPERVISORS} crew supervisors`,
    SUPERVISOR_MESSAGE.subject,
    [
      muted(
        sent
          ? `Delivered by ${SUPERVISOR_MESSAGE.channel}. Each supervisor sees only their own crew's names and due dates.`
          : `Every crew supervisor with at least one technician in the ${totals.gap}. The other ${CREW_SUPERVISORS - recipients} crews are fully rated and are not contacted.`,
      ),
      table(
        'Who it goes to, by region',
        [
          { key: 'region', label: 'Region' },
          { key: 'supervisors', label: 'Supervisors', align: 'right' },
          { key: 'behind', label: 'Technicians behind', align: 'right' },
        ],
        [
          ...SUPERVISORS_BEHIND_BY_REGION.map((r) => ({
            region: regionName(r.regionId),
            supervisors: r.supervisors,
            behind: regionGap(r.regionId),
          })),
          { region: 'All regions', supervisors: recipients, behind: totals.gap },
        ],
        { titled: true },
      ),
      callout(
        sent ? 'What they received · delivered' : `Draft message · asks for ${SUPERVISOR_MESSAGE.minutesAsked} minutes`,
        SUPERVISOR_MESSAGE.body.join(' '),
        sent ? 'good' : 'info',
      ),
      sent
        ? receipt('Priya Raman', 'Sent', SUPERVISOR_MESSAGE.sentAt)
        : muted('Drafted from the gap, not from a distribution list. Nothing is sent until you say so.'),
      asOf(`Today, ${SUPERVISOR_MESSAGE.sentAt}`),
    ],
  );
}

// ─── The rollout ─────────────────────────────────────────────────────────

/** PC-9 coverage at each point of the rollout, as a bar chart. */
function coverageChart(title: string, steps: Array<{ label: string; pct: number }>): ContractSpec {
  return spec('chart', {
    kind: 'bar',
    title,
    unit: '%',
    yMin: 0,
    yMax: 100,
    height: 180,
    series: [{ name: 'PC-9 coverage', points: steps.map((s) => ({ label: s.label, value: s.pct })) }],
    pointStatus: Object.fromEntries(steps.map((s, i) => [s.label, i === 0 ? 'warning' : 'good'])),
  });
}

/** The publication receipt (`published`) and the same rollout later that morning (`tracking`). */
export function deployment(variant: 'published' | 'tracking' = 'published'): ContractSpec {
  const { coverage } = pc9Totals();

  if (variant === 'tracking') {
    const totals = rolloutTotals();
    const done = techniciansCompleted();
    return card(`Rollout · ${totals.completed} of ${totals.assigned} complete`, 'PC-9 training, since it went live', [
      muted(
        `Launched ${APPROVAL_TIMELINE.published}. ${totals.started} of ${totals.assigned} have opened it and ${totals.completed} have finished, with the wave 1 due date still ${WAVES[0].due}.`,
      ),
      grid([
        stat('Delivered', `${totals.assigned}`, { caption: 'assignments', icon: 'message-square' }),
        stat('Started', `${totals.started}`, { caption: 'people', icon: 'activity' }),
        stat('Completed', `${totals.completed}`, { caption: 'people', icon: 'check-circle' }),
      ]),
      table(
        'Where the assignments stand',
        [
          { key: 'group', label: 'Group', subKey: 'role' },
          { key: 'assigned', label: 'Assigned', align: 'right' },
          { key: 'started', label: 'Started', align: 'right' },
          { key: 'completed', label: 'Completed', align: 'right' },
          { key: 'due', label: 'Due', align: 'right' },
        ],
        [
          ...ROLLOUT_GROUPS.map((g) => ({
            group: g.label,
            role: g.role,
            assigned: g.assigned,
            started: g.started,
            completed: g.completed,
            due: g.due,
          })),
          { group: 'All groups', role: null, assigned: totals.assigned, started: totals.started, completed: totals.completed, due: '—' },
        ],
      ),
      coverageChart('PC-9 coverage so far, against the projection', [
        { label: 'Before launch', pct: coverage },
        { label: `Now, ${APPROVAL_TIMELINE.tracked}`, pct: coverageWithCompleted(done) },
        { label: `By ${WAVES[0].due}`, pct: projectedCoverageAfterWave(1) },
        { label: `By ${WAVES[1].due}`, pct: projectedCoverageAfterWave(2) },
      ]),
      callout(
        `${WAVE_1_NOT_STARTED.technicians} of the ${ROLLOUT_GROUPS[0].assigned} wave 1 technicians have not opened it yet`,
        `Across ${WAVE_1_NOT_STARTED.crews} crews. Their supervisors can be reminded with the names, rather than everyone getting another email.`,
        'warning',
      ),
      muted('Completion is an input, not the outcome. The outcome is the near-miss rate on the PC-9, and that is the readiness report.'),
      asOf(`Today, ${APPROVAL_TIMELINE.tracked}`),
    ]);
  }

  const nonTech = PC9_VARIANTS.filter((v) => v.id !== 'tech');
  return card(`Published after approval · ${pc9AssignmentTotal()} assignments live`, 'PC-9 training, published in two waves', [
    table(
      'Technicians, lowest coverage first',
      [
        { key: 'wave', label: 'Wave', subKey: 'regions' },
        { key: 'techs', label: 'Technicians', align: 'right' },
        { key: 'due', label: 'Due', align: 'right' },
      ],
      WAVES.map((w) => ({
        wave: w.label,
        regions: REGIONS.filter((r) => r.wave === w.wave)
          .map((r) => r.name)
          .join(' · '),
        techs: waveTechs(w.wave),
        due: w.due,
      })),
    ),
    grid(
      nonTech.map((v) => stat(v.role, `${v.audience} people`, { caption: `due ${WAVES[1].due}`, icon: 'users' })),
      2,
    ),
    coverageChart('PC-9 coverage if completed on schedule', [
      { label: 'Today', pct: coverage },
      { label: `By ${WAVES[0].due}`, pct: projectedCoverageAfterWave(1) },
      { label: `By ${WAVES[1].due}`, pct: projectedCoverageAfterWave(2) },
    ]),
    muted('Each course went to the LMS as a SCORM 1.2 package, which any SCORM 1.2 LMS can import.'),
    muted(
      `Approved by ${APPROVAL_CHAIN.length} named reviewers at ${APPROVAL_TIMELINE.round3Cleared} · published ${DEMO_TODAY_DATE} at ${APPROVAL_TIMELINE.published}`,
    ),
    asOf(`Today, ${APPROVAL_TIMELINE.published}`),
  ]);
}

// ─── The Q3 certification cliff ──────────────────────────────────────────

export function certCliff(): ContractSpec {
  return card(`Certification cliff · ${CERT.window}`, `${certCliffTotal()} ${CERT.name} certs lapse this quarter`, [
    muted(CERT.originNote),
    spec('chart', {
      kind: 'bar',
      title: 'Certs lapsing by month',
      height: 180,
      series: [{ name: 'Certs lapsing', points: CERT_CLIFF.map((m) => ({ label: m.month, value: m.count })) }],
    }),
    grid(
      [
        callout(
          'Renewal scheduled',
          `All ${certCliffTotal()}, each at least ${RENEWAL_LEAD_DAYS} days before that person's expiry.`,
          'good',
        ),
        callout(
          `${CLIFF_AND_GAP_OVERLAP} are also in the PC-9 gap`,
          'Their renewal credits the PC-9 lessons, so nothing is taught twice.',
          'info',
        ),
      ],
      2,
    ),
    asOf('Today, 4:10 AM'),
  ]);
}

// ─── The readiness report ────────────────────────────────────────────────

/** Outcomes first, each with a baseline and a target; coverage and assignments underneath. */
export function readinessReport(): ContractSpec {
  const t = pc9Totals();
  return card(`Workforce readiness report · ${DEMO_TODAY_LABEL}`, 'PC-9 rollout and Q3 certification', [
    table(
      'Outcomes we will measure',
      [
        { key: 'outcome', label: 'Outcome' },
        { key: 'baseline', label: 'Baseline' },
        { key: 'target', label: 'Target' },
      ],
      [
        {
          outcome: 'PC-9 near-misses',
          baseline: `${t.nearMisses} since ${PC9.rolloutStartLabel}`,
          target: 'No repeat of the step-4 reversal',
        },
        { outcome: 'Rework on PC-9 jobs', baseline: `${REWORK.pc9Pct}%`, target: `Back to the ${REWORK.legacyPct}% legacy rate` },
        { outcome: 'Technicians on the PC-9 without training', baseline: `${t.gap}`, target: `0 by ${WAVES[1].due}, if on schedule` },
        {
          outcome: 'High-Pressure certs that would lapse uncovered',
          baseline: `${certCliffTotal()}`,
          target: '0 — every renewal is scheduled',
        },
      ],
      { titled: true },
    ),
    table(
      'PC-9 coverage by region · today',
      [
        { key: 'region', label: 'Region' },
        { key: 'coverage', label: 'Coverage %', kind: 'bar', max: 100 },
      ],
      byCoverage().map((r) => ({ region: r.name, coverage: coveragePct(r) })),
      { titled: true },
    ),
    table(
      'Assigned by role',
      [
        { key: 'role', label: 'Role' },
        { key: 'n', label: 'People', align: 'right' },
      ],
      PC9_VARIANTS.map((v) => ({ role: `${v.role} · PC-9`, n: v.audience })),
      { titled: true },
    ),
    muted(
      'Appendix: hours trained and completion rates are recorded as inputs. They are not the headline, because a completed course is not the same as a step done right at the pump.',
    ),
    asOf('Today, 9:20 AM'),
  ]);
}
