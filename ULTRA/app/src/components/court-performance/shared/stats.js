import { Gauge, Inbox, KeyRound, Target } from 'lucide-react';
import { FEEDBACK, courtWide, fmt, fmtTarget, kpi, newSignals, SOURCES } from '@/data/sclac/_shared/selectors';
import { availabilityCounts } from '@/data/sclac/_shared/cxIndex';
import { lcName as lc } from '@/data/sclac/_shared/queryFlows';

/**
 * Each persona's KPI row (spec §1.7, §2.7, §3.7) as the platform's StatTile
 * data, rendered by the shared DataOverviewBar. A tile with `chipText` asks
 * about that KPI when clicked.
 *
 * Four tiles per persona, one row at every desktop width, so the opening
 * briefing sits above the fold. Each tile says what its value rests on in
 * words ("illustrative preview" or a count of the Court's own registry), and
 * no tile pairs a below-target value with a green "improving".
 */

/** Short labels so a tile never truncates at the standard tile width. */
const SHORT = {
  K32: 'Feedback review',
  K19: 'Information accuracy',
  K12: 'Self-help wait',
  K11: 'Filing rejections',
};

/** A seeded KPI as a tile: its preview value, labelled illustrative. */
const kpiTile = (kpiId, icon) => {
  const k = kpi(kpiId);
  return {
    id: kpiId,
    label: k.target == null ? SHORT[kpiId] ?? k.name : `${SHORT[kpiId] ?? k.name} · target ${fmtTarget(kpiId)}`,
    value: fmt(kpiId, courtWide(kpiId)),
    trend: 'Illustrative preview',
    positive: false,
    tone: 'neutral',
    icon,
    iconTone: /** @type {const} */ ('neutral'),
    chipText: `How has ${lc(k.name)} trended?`,
  };
};

const fixed = (id, label, value, trend, icon, chipText = null) => ({
  id,
  label,
  value,
  trend,
  positive: false,
  tone: 'neutral',
  icon,
  iconTone: /** @type {const} */ ('brand'),
  chipText,
});

/** Mina: data sources, owners and coverage (her slice of the index). */
export const minaStats = () => {
  const a = availabilityCounts();
  return [
    fixed('coverage', 'Index measures with data', `${a.data} of ${a.total}`, `${a.pending} waiting · ${a.none} not collected`, Gauge, 'How much of the index rests on data today?'),
    fixed('access', 'Sources waiting on access', `${SOURCES.filter((s) => s.status === 'Access needed').length}`, 'Kiosk, warehouse, judicial officers', KeyRound, 'Which data is waiting on access?'),
    fixed('noowner', 'Feedback signals with no owner', `${newSignals().length} of ${FEEDBACK.length}`, 'Illustrative signals', Inbox, 'Which feedback has no owner yet?'),
    kpiTile('K05', Target),
  ];
};


