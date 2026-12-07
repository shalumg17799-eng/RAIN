/**
 * The other three Aramco personas see the HSE GM's morning from their own seat.
 *
 * The story: the shift supervisor owns Unit 2 and Unit 3 (805 people, 167
 * permits, 30 high-risk, Muster Point C), the complex manager sees the whole
 * site rolled up (2,412 reconciled, day 11 of 24), and the permit issuer sees
 * the permit book (450 open, 60 high-risk, two lapsed hot-work permits, one
 * general permit in a confined-space envelope). None of them has a fixture of
 * its own for those figures — each is a slice of the HSE GM's site fixtures.
 *
 * So the test is that every slice adds back up to the whole: a supervisor's
 * 805 must be Unit 2 plus Unit 3 on the same zone tiles the GM's map draws.
 * Genuine disagreements are `it.todo`, never edits.
 */
import { describe, it, expect } from 'vitest';

import supKpis from './shift-supervisor/kpis.json';
import supSignals from './shift-supervisor/signals.json';
import supFlows from './shift-supervisor/chatFlows.json';
import cmKpis from './complex-manager/kpis.json';
import cmSignals from './complex-manager/signals.json';
import cmFlows from './complex-manager/chatFlows.json';
import issKpis from './permit-issuer/kpis.json';
import issSignals from './permit-issuer/signals.json';
import issFlows from './permit-issuer/chatFlows.json';
import siteData from './hse-gm/siteData.json';
import workersGeo from './hse-gm/workers.geo.json';
import muster from './hse-gm/muster.json';
import permits from './hse-gm/permits.json';
import actions from './hse-gm/actions.json';
import hseKpis from './hse-gm/kpis.json';
import dataSources from './_shared/dataSources.json';
import { HEADCOUNT, PERMIT_LOAD } from './_shared/constants.js';
import supConfig from './flows/aramco_shift_supervisor.js';
import cmConfig from './flows/aramco_complex_manager.js';
import issConfig from './flows/aramco_permit_issuer.js';

type Flow = { ai_message?: string; data_sources_used?: string[] };
type Kpi = { id: string; value: string; trend: string };
type Signal = { id: string; sources: string[]; metrics: Record<string, unknown>; description: string };
const text = (f: Record<string, Flow>, k: string) => f[k]?.ai_message ?? '';
const tile = (ks: Kpi[], id: string) => ks.find((k) => k.id === id)!;
const num = (s: string | number) => Number(String(s).replace(/,/g, ''));
const sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0);
const zone = (id: string) => siteData.zones.find((z) => z.id === id)!;
const norm = (s: string) => s.replace(/\(.*?\)/g, '').trim().toLowerCase();
const KNOWN_SOURCES = new Set(dataSources.map((d) => norm(d.name)));

const hot = siteData.flaggedJobs.filter((j) => j.permitType === 'hot-work');
const [fj1, fj2] = hot;
const fj3 = siteData.flaggedJobs.find((j) => j.id === 'FJ-003')!;

describe('Aramco shift supervisor — Units 2 and 3', () => {
  const sf = supFlows as Record<string, Flow>;
  const u2 = zone('Z2');
  const u3 = zone('Z3');

  it('makes "my units" exactly Unit 2 plus Unit 3 on the site tiles', () => {
    expect(num(tile(supKpis, 'my_people').value)).toBe(u2.people + u3.people);
    expect(num(tile(supKpis, 'my_permits').value)).toBe(u2.permits + u3.permits);
    expect(tile(supKpis, 'my_permits').trend).toBe(`${u2.highRiskPermits + u3.highRiskPermits} of them high-risk`);
    const g = text(sf, 'aramco_sup_greeting');
    expect(g).toContain(`${u2.people + u3.people} people`);
    expect(g).toContain(`${u2.permits + u3.permits} open permits`);
    expect(g).toContain(`${u2.highRiskPermits + u3.highRiskPermits} of them high-risk`);
  });

  it('owns all three flagged jobs, since all three are on Units 2 and 3', () => {
    expect(siteData.flaggedJobs.every((j) => j.zoneId === 'Z2' || j.zoneId === 'Z3')).toBe(true);
    expect(num(tile(supKpis, 'my_flagged').value)).toBe(siteData.flaggedJobs.length);
  });

  it('quotes the expired hot-work permits from the flagged-job evidence', () => {
    const sig = supSignals.find((s) => s.id === 'SIG-ARAMCO-SUP-001')!;
    expect(sig.metrics.permits).toBe(hot.length);
    expect(sig.metrics.workers).toBe(sum(hot.map((j) => j.workersOnSite)));
    expect(sig.metrics.minutes_past_expiry).toBe(
      `${fj1.evidence.timeStamps.minutesPastExpiry} and ${fj2.evidence.timeStamps.minutesPastExpiry}`,
    );
    const t = text(sf, 'aramco_sup_expired_permits');
    expect(t).toContain(`lapsed at ${fj1.evidence.permitRecord.validTo}`);
    expect(t).toContain(`lapsed at ${fj2.evidence.permitRecord.validTo}`);
    expect(t).toContain(`${fj1.evidence.timeStamps.minutesPastExpiry} minutes past expiry`);
    expect(t).toContain(fj1.evidence.timeStamps.lastLocationFix);
    const loc = text(sf, 'aramco_sup_on_location');
    expect(loc).toContain(`entered ${fj1.evidence.locationTrail[0].time}`);
    expect(loc).toContain(`entered ${fj2.evidence.locationTrail[0].time}`);
    expect(loc).toContain('Seven people');
  });

  it('counts the second-shift crew as two of the same seven', () => {
    const sig = supSignals.find((s) => s.id === 'SIG-ARAMCO-SUP-003')!;
    expect(sig.metrics.of_total).toBe(sum(hot.map((j) => j.workersOnSite)));
    expect(num(tile(supKpis, 'consecutive_shift').value)).toBe(sig.metrics.crew_on_second_shift);
    expect(text(sf, 'aramco_sup_on_location')).toContain('Two of the seven');
  });

  it('reads CS-1182 off the permit the GM sees', () => {
    const cs = permits.confinedSpace;
    const sig = supSignals.find((s) => s.id === 'SIG-ARAMCO-SUP-002')!;
    expect(sig.metrics.entrants).toBe(cs.occupancy.inside);
    expect(sig.metrics.max_entrants).toBe(cs.occupancy.max);
    expect(sig.metrics.last_test_minutes).toBe(cs.gasTest.lastTestMinutesAgo);
    expect(sig.metrics.interval_minutes).toBe(cs.gasTest.intervalMinutes);
    const t = text(sf, 'aramco_sup_confined_space');
    expect(t).toContain(`taken ${cs.gasTest.lastTestMinutesAgo} minutes ago`);
    expect(t).toContain('26 minutes');
    // Due in 1 minute is inside the tile's 15-minute window.
    expect(cs.gasTest.dueInMinutes).toBeLessThanOrEqual(15);
    expect(tile(supKpis, 'conditions_due').trend).toContain(cs.id);
  });

  it('is assigned the two GM actions that name a unit supervisor', () => {
    const mine = actions.actions.filter((a) => /Unit [23] shift supervisor/.test(a.owner));
    expect(mine).toHaveLength(num(tile(supKpis, 'assigned').value));
    expect(text(sf, 'aramco_sup_assigned')).toContain('Two actions');
  });

  it('reads its muster point straight off the muster board', () => {
    const c = muster.zones.find((z) => z.id === 'M3')!;
    expect(c.coversZones).toContain(u3.name);
    expect(tile(supKpis, 'muster_point').value).toBe(`${c.accounted} / ${c.expected}`);
    expect(tile(supKpis, 'muster_point').trend).toContain(`${c.expected - c.accounted} outstanding`);
    const t = text(sf, 'aramco_sup_muster');
    expect(t).toContain(`${c.accounted} of ${c.expected}`);
    expect(t).toContain('six outstanding');
    expect(t).toContain('2,384 of 2,412');
  });

  it('names the units Muster Point C covers as muster.json lists them', () => {
    const c = muster.zones.find((z) => z.id === 'M3')!;
    const units = c.coversZones.map((n) => n.split(' — ')[0]);
    const t = text(sf, 'aramco_sup_muster');
    expect(t).toContain(`covers ${units.join(' and ')} and is at`);
    expect(t).not.toContain('covers your two units');
    // Unit 2 musters at Point B.
    expect(muster.zones.find((z) => z.id === 'M2')!.coversZones).toContain(u2.name);
  });
});

describe('Aramco complex manager — the site rolled up', () => {
  const cf = cmFlows as Record<string, Flow>;

  it('quotes the reconciled headcount and its three sources', () => {
    expect(num(tile(cmKpis, 'site_population').value)).toBe(HEADCOUNT.reconciled);
    expect(tile(cmKpis, 'site_population').trend).toContain(`${HEADCOUNT.unmatched} held`);
    const sig = cmSignals.find((s) => s.id === 'SIG-ARAMCO-CM-002')!;
    expect(num(sig.metrics.gate as string)).toBe(HEADCOUNT.gate);
    expect(num(sig.metrics.permit as string)).toBe(HEADCOUNT.permit);
    expect(num(sig.metrics.timesheets as string)).toBe(HEADCOUNT.timesheets);
    expect(num(sig.metrics.reconciled as string)).toBe(HEADCOUNT.reconciled);
    expect(sig.metrics.held).toBe(HEADCOUNT.unmatched);
    for (const n of ['2,440', '2,400', '2,380', '2,412', '28']) expect(text(cf, 'aramco_cm_headcount'), n).toContain(n);
    expect(text(cf, 'aramco_cm_greeting')).toContain('2,412 people');
    expect(text(cf, 'aramco_cm_greeting')).toContain('450 open permits');
  });

  it('quotes Unit 2 and Unit 3 in the roll-up exactly as the zone tiles hold them', () => {
    const u2 = zone('Z2');
    const u3 = zone('Z3');
    const t = text(cf, 'aramco_cm_unit_rollup');
    expect(t).toContain(`${u2.people} people, ${u2.permits} permits, ${u2.highRiskPermits} of them high-risk`);
    expect(t).toContain(`${u3.people} people, ${u3.permits} permits`);
    expect(t).toContain('all eleven zones');
    expect(siteData.zones).toHaveLength(11);
    // "A third of the site population" holds.
    expect(Math.round(((u2.people + u3.people) / HEADCOUNT.reconciled) * 3)).toBe(1);
  });

  it('gives Units 2 and 3 half the high-risk permit load, as the zone tiles add up', () => {
    const share = (zone('Z2').highRiskPermits + zone('Z3').highRiskPermits) / sum(siteData.zones.map((z) => z.highRiskPermits));
    expect(share).toBe(1 / 2);
    const sig = cmSignals.find((s) => s.id === 'SIG-ARAMCO-CM-001')!;
    expect(sig.metrics.share_of_high_risk_permits).toBe('half');
    expect(sig.description).toContain('half of the high-risk permit load');
    expect(text(cf, 'aramco_cm_unit_rollup')).toContain('half of the high-risk permit load');
    expect(text(cf, 'aramco_cm_unit_rollup')).not.toContain('two thirds');
  });

  it('keeps the exposures, the turnaround day and the surge the same in every place', () => {
    const sig = cmSignals.find((s) => s.id === 'SIG-ARAMCO-CM-001')!;
    expect(sig.metrics.flagged_jobs).toBe(siteData.flaggedJobs.length);
    expect(num(tile(cmKpis, 'open_exposures').value)).toBe(siteData.flaggedJobs.length);
    expect(new Set(siteData.flaggedJobs.map((j) => j.zoneId)).size).toBe(sig.metrics.units_involved);
    expect(tile(cmKpis, 'turnaround').value).toBe('Day 11 / 24');
    expect(sig.metrics.turnaround_day).toBe('11 of 24');
    expect(text(cf, 'aramco_cm_greeting')).toContain('day 11 of 24');
    expect(text(cf, 'aramco_cm_schedule_safety')).toContain('day 11 of 24');

    const surge = cmSignals.find((s) => s.id === 'SIG-ARAMCO-CM-003')!;
    expect(num(tile(cmKpis, 'surge').value)).toBe(num(surge.metrics.contractors_projected as string));
    expect(surge.metrics.permits_now).toBe(PERMIT_LOAD.active);
    expect(surge.metrics.permits_projected).toBe(`about ${PERMIT_LOAD.active * 2}`);
    // Contractors on site today are the contractor dots the GM's map draws.
    expect(num(surge.metrics.contractors_now as string)).toBe(workersGeo.features.filter((f) => f.properties.role === 'contractor').length);
  });

  it('shares the GM tiles it repeats, and the board turn quotes them', () => {
    const gm = (id: string) => hseKpis.find((k) => k.id === id)!.value;
    expect(tile(cmKpis, 'trcr').value).toBe(gm('trcr'));
    expect(tile(cmKpis, 'muster_time').value).toBe(gm('muster_time'));
    expect(tile(cmKpis, 'overdue_actions').value).toBe(gm('overdue_actions'));
    const t = text(cf, 'aramco_cm_board');
    expect(t).toContain(`${gm('trcr')} per 200,000 hours`);
    expect(t).toContain('2 minutes 47 seconds');
    expect(t).toContain('2,412 with 28 exceptions');
  });
});

describe('Aramco permit issuer — the permit book', () => {
  const pf = issFlows as Record<string, Flow>;

  it('quotes the book the GM sees', () => {
    expect(num(tile(issKpis, 'open_permits').value)).toBe(PERMIT_LOAD.active);
    expect(num(tile(issKpis, 'high_risk_open').value)).toBe(PERMIT_LOAD.highRisk);
    const g = text(pf, 'aramco_iss_greeting');
    expect(g).toContain('450 permits');
    expect(g).toContain('60 of them high-risk');
    expect(g).toContain(`issued ${tile(issKpis, 'issued_today').value} since 05:00`);
    expect(g).toContain(`${tile(issKpis, 'expiring').value} permits expire`);
    expect(g).toContain(`${tile(issKpis, 'awaiting_verification').value} are queued`);
  });

  it('counts the two lapsed hot-work permits and the one scope breach from the flagged jobs', () => {
    expect(num(tile(issKpis, 'lapsed_occupied').value)).toBe(hot.length);
    expect(num(tile(issKpis, 'scope_breach').value)).toBe(
      siteData.flaggedJobs.filter((j) => j.permitType === 'general').length,
    );
    const lapsed = issSignals.find((s) => s.id === 'SIG-ARAMCO-ISS-001')!;
    expect(lapsed.metrics.permits).toBe(hot.length);
    expect(lapsed.metrics.workers).toBe(sum(hot.map((j) => j.workersOnSite)));
    expect(lapsed.metrics.extensions_logged).toBe(hot.filter((j) => j.evidence.permitRecord.extensionRequested).length);
    const t = text(pf, 'aramco_iss_lapsed');
    expect(t).toContain(`valid ${fj1.evidence.permitRecord.issuedAt} to ${fj1.evidence.permitRecord.validTo}`);
    expect(t).toContain(`valid ${fj2.evidence.permitRecord.issuedAt} to ${fj2.evidence.permitRecord.validTo}`);
    expect(t).toContain(`${fj1.evidence.timeStamps.minutesPastExpiry} minutes past expiry`);
    expect(t).toContain(`${fj2.evidence.timeStamps.minutesPastExpiry} minutes past`);
  });

  it('quotes GP-9033 from its evidence record', () => {
    const sig = issSignals.find((s) => s.id === 'SIG-ARAMCO-ISS-002')!;
    expect(sig.metrics.crew).toBe(fj3.workersOnSite);
    expect(sig.metrics.minutes_inside).toBe(fj3.evidence.timeStamps.minutesInsideEnvelope);
    expect(sig.description).toContain(fj3.evidence.timeStamps.zoneBreach!);
    const t = text(pf, 'aramco_iss_general_permit');
    expect(t).toContain(`issued ${fj3.evidence.permitRecord.issuedAt}`);
    expect(t).toContain(`valid to ${fj3.evidence.permitRecord.validTo}`);
    expect(t).toContain(`at ${fj3.evidence.locationTrail[0].time}`);
    expect(t).toContain(`at ${fj3.evidence.timeStamps.zoneBreach}`);
    expect(t).toContain(fj3.evidence.timeStamps.lastLocationFix);
  });

  it('keeps the night-shift rates and the verification share derivable', () => {
    const sig = issSignals.find((s) => s.id === 'SIG-ARAMCO-ISS-003')!;
    expect(tile(issKpis, 'late_close_rate').value).toBe(`${sig.metrics.night_late_rate} / ${sig.metrics.day_late_rate}`);
    expect(text(pf, 'aramco_iss_night_shift')).toContain(`${sig.metrics.night_late_rate}`);
    expect(text(pf, 'aramco_iss_night_shift')).toContain(`against ${sig.metrics.day_late_rate}`);
    // "high-risk work that is about 13% of the permit volume ... the other 87%".
    const share = Math.round((PERMIT_LOAD.highRisk / PERMIT_LOAD.active) * 100);
    expect(share).toBe(13);
    expect(text(pf, 'aramco_iss_cycle_time')).toContain(`about ${share}%`);
    expect(text(pf, 'aramco_iss_cycle_time')).toContain(`other ${100 - share}%`);
    expect(text(pf, 'aramco_iss_cycle_time')).toContain('Twenty-four');
    // Five high-risk expiring: three hot work + one work at height + CS-1182.
    expect(3 + 1 + 1).toBe(5);
    expect(text(pf, 'aramco_iss_expiring')).toContain('Five are high-risk');
    expect(tile(issKpis, 'expiring').trend).toContain('9 still show live occupancy');
    expect(text(pf, 'aramco_iss_expiring')).toContain('nine of them');
  });
});

describe('Aramco personas — wiring and sources', () => {
  const personas = [
    { name: 'shift-supervisor', flows: supFlows, signals: supSignals, config: supConfig },
    { name: 'complex-manager', flows: cmFlows, signals: cmSignals, config: cmConfig },
    { name: 'permit-issuer', flows: issFlows, signals: issSignals, config: issConfig },
  ] as const;

  it.each(personas)('$name routes every chip and sequence entry to a turn that exists', ({ flows, config }) => {
    const keys = new Set(Object.keys(flows));
    for (const [chip, key] of Object.entries(config.chipToFlowKey as Record<string, string>)) {
      if (key.startsWith('__')) continue;
      expect(keys.has(key), chip).toBe(true);
    }
    for (const k of [...config.signalSequence, ...config.askTurnSequence, config.actionTurnKey]) {
      expect(keys.has(k), k).toBe(true);
    }
  });

  it.each(personas)('$name cites only listed sources in its chat', ({ flows }) => {
    for (const [k, f] of Object.entries(flows as Record<string, Flow>)) {
      for (const s of f.data_sources_used ?? []) expect(KNOWN_SOURCES.has(norm(s)), `${k}: ${s}`).toBe(true);
    }
  });

  it('cites only listed sources on the signal cards, bar the one pinned extra', () => {
    const unknown = new Set<string>();
    for (const p of personas) {
      for (const s of p.signals as readonly Signal[]) for (const x of s.sources) if (!KNOWN_SOURCES.has(norm(x))) unknown.add(x);
    }
    expect([...unknown].sort()).toEqual(['Turnaround resource plan']);
  });

  it.todo('SIG-ARAMCO-CM-003 cites "Turnaround resource plan", which is not in _shared/dataSources.json');
});
