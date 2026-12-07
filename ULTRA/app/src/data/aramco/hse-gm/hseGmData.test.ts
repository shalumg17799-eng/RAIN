/**
 * The HSE GM's turnaround morning, asserted.
 *
 * The story: one refinery on a turnaround day, at 06:53. Three headcount
 * systems disagree (gate 2,440 · permits 2,400 · timesheets 2,380) and
 * TrackLynk resolves them to 2,412, holding 28 it cannot match. Those same
 * 2,412 people are the map's worker dots, the zone tiles and the muster board,
 * and the same 28 are the muster's unaccounted. 450 permits (60 high-risk) are
 * spread across eleven zones; three jobs run outside their permit (two expired
 * hot-work permits with seven workers, one general permit inside a
 * confined-space envelope). CS-1182 is the confined-space entry the greeting,
 * the critical alert and the indoor plan all describe.
 *
 * Every one of those figures appears in a KPI tile, a signal card, a chat turn
 * and a fixture at once. These tests pin them to one another — and to
 * `_shared/constants.js`, the narrative spine — so a change in one place fails
 * here instead of in front of an HSE audience.
 *
 * Where two places genuinely disagree today, the test is an `it.todo` naming
 * both values. Nothing here edits the data to make it pass.
 */
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import kpis from './kpis.json';
import signals from './signals.json';
import chatFlows from './chatFlows.json';
import siteData from './siteData.json';
import reconciliation from './reconciliation.json';
import muster from './muster.json';
import permits from './permits.json';
import actions from './actions.json';
import journey from './journey.json';
import currentState from './currentState.json';
import assets from './assets.json';
import cameras from './cameras.json';
import criticalAlert from './criticalAlert.json';
import workersGeo from './workers.geo.json';
import indoorGeo from './indoor.geo.json';
import dataSources from '../_shared/dataSources.json';
import { HEADCOUNT, PERMIT_LOAD, CONFINED_SPACE, MUSTER, SOURCE_NAMES } from '../_shared/constants.js';
import hseConfig from '../flows/aramco_hse_gm.js';

type Flow = { ai_message?: string; data_sources_used?: string[] };
const flows = chatFlows as Record<string, Flow>;
const say = (key: string) => flows[key]?.ai_message ?? '';
const kpi = (id: string) => kpis.find((k) => k.id === id)!;
const num = (s: string | number) => Number(String(s).replace(/,/g, ''));
const sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0);

/** "Permit-to-Work System (electronic)" and "Permit-to-work system" are one source. */
const norm = (s: string) => s.replace(/\(.*?\)/g, '').trim().toLowerCase();
const KNOWN_SOURCES = new Set(dataSources.map((d) => norm(d.name)));

const DEMO_NOW = '2026-08-05T06:53:41Z'; // the critical alert's asOf: nothing in the morning is later
const hhmm = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

describe('Aramco HSE GM — the headcount spine', () => {
  it('reconciles three sources to the one figure the constants define', () => {
    const byId = Object.fromEntries(reconciliation.sources.map((s) => [s.id, s.value]));
    expect(byId['src-gate']).toBe(HEADCOUNT.gate);
    expect(byId['src-permit']).toBe(HEADCOUNT.permit);
    expect(byId['src-timesheets']).toBe(HEADCOUNT.timesheets);
    expect(reconciliation.resolved).toBe(HEADCOUNT.reconciled);
    for (const s of reconciliation.sources) {
      expect(s.value - reconciliation.resolved, s.id).toBe(s.delta);
    }
    // The gate over-reports by exactly the people it cannot place.
    expect(HEADCOUNT.gate - HEADCOUNT.reconciled).toBe(HEADCOUNT.unmatched);
  });

  it('holds 28 exceptions, and the groups add up to them', () => {
    const groups = reconciliation.exceptions.groups;
    expect(sum(groups.map((g) => g.count))).toBe(reconciliation.exceptions.total);
    expect(reconciliation.exceptions.total).toBe(HEADCOUNT.unmatched);
    expect(groups.map((g) => g.count)).toEqual([19, 7, 2]);
  });

  it('quotes the same source figures in the signal, the KPI tile and the chat', () => {
    const sig = signals.find((s) => s.id === 'SIG-ARAMCO-HSE-001')!;
    expect(num(sig.metrics.gate!)).toBe(HEADCOUNT.gate);
    expect(num(sig.metrics.permit!)).toBe(HEADCOUNT.permit);
    expect(num(sig.metrics.timesheets!)).toBe(HEADCOUNT.timesheets);
    expect(num(sig.metrics.reconciled!)).toBe(HEADCOUNT.reconciled);
    expect(sig.metrics.unmatched).toBe(HEADCOUNT.unmatched);
    expect(sig.description).toContain('2,440');
    expect(sig.description).toContain('2,400');
    expect(sig.description).toContain('2,380');

    expect(num(kpi('people_on_site').value)).toBe(HEADCOUNT.reconciled);
    expect(kpi('people_on_site').trend).toContain(`${HEADCOUNT.unmatched} held`);

    for (const key of ['aramco_hse_trust']) {
      for (const n of ['2,440', '2,400', '2,380', '2,412', '28']) expect(say(key), `${key} ${n}`).toContain(n);
    }
    expect(say('aramco_hse_source_reliability')).toContain('2,380');
    expect(say('aramco_hse_source_reliability')).toContain('2,440');
    expect(say('aramco_hse_export_recon')).toContain('2,412');
    // "disagree by about 40" in the greeting is gate minus permit.
    expect(HEADCOUNT.gate - HEADCOUNT.permit).toBe(40);
    expect(say('aramco_hse_greeting')).toContain('about 40');
  });

  it('keeps the trusted-figures strip in step with the KPI tiles', () => {
    const tf = Object.fromEntries(reconciliation.trustedFigures.map((f) => [f.label, f.value]));
    expect(tf['People on site now']).toBe(kpi('people_on_site').value);
    expect(tf['Active permits today']).toBe(kpi('active_permits').value);
    expect(tf['High-risk permits']).toBe(kpi('high_risk_permits').value);
    expect(tf['Jobs in a hazard zone without a valid permit']).toBe(kpi('jobs_without_permit').value);
  });

  it('draws exactly 2,412 worker dots, spread as the zone tiles say', () => {
    expect(workersGeo.features).toHaveLength(HEADCOUNT.reconciled);
    expect(workersGeo.metadata.total).toBe(HEADCOUNT.reconciled);
    const perZone = new Map<string, number>();
    for (const f of workersGeo.features) perZone.set(f.properties.zoneId, (perZone.get(f.properties.zoneId) ?? 0) + 1);
    for (const z of siteData.zones) expect(perZone.get(z.id) ?? 0, z.id).toBe(z.people);
  });

  it('makes the zone tiles add up to the site totals', () => {
    expect(sum(siteData.zones.map((z) => z.people))).toBe(HEADCOUNT.reconciled);
    expect(sum(siteData.zones.map((z) => z.permits))).toBe(PERMIT_LOAD.active);
    expect(sum(siteData.zones.map((z) => z.highRiskPermits))).toBe(PERMIT_LOAD.highRisk);
    expect(siteData.zones).toHaveLength(11);
  });

  it('gives the data-source list the record counts the story quotes', () => {
    const rc = (prefix: string) => dataSources.find((d) => d.name.startsWith(prefix))!.recordCount;
    expect(rc('Permit-to-Work')).toBe(PERMIT_LOAD.active);
    expect(rc('Gate')).toBe(HEADCOUNT.gate);
    expect(rc('Location')).toBe(HEADCOUNT.reconciled);
    expect(rc('Contractor')).toBe(HEADCOUNT.timesheets);
    expect(rc('HSE Action')).toBe(num(kpi('overdue_actions').value));
    expect(rc('HSE Reporting')).toBe(num(kpi('near_misses').value));
  });
});

describe('Aramco HSE GM — permits and flagged jobs', () => {
  it('quotes the turnaround load in the tiles and the greeting', () => {
    expect(num(kpi('active_permits').value)).toBe(PERMIT_LOAD.active);
    expect(num(kpi('high_risk_permits').value)).toBe(PERMIT_LOAD.highRisk);
    expect(kpi('active_permits').trend).toContain(String(PERMIT_LOAD.normalDay));
    expect(say('aramco_hse_greeting')).toContain('450 active permits');
    expect(say('aramco_hse_greeting')).toContain('60 of them high-risk');
  });

  it('flags three jobs: two expired hot work and one zone breach', () => {
    const jobs = siteData.flaggedJobs;
    expect(jobs).toHaveLength(PERMIT_LOAD.flaggedInHazardZone);
    expect(num(kpi('jobs_without_permit').value)).toBe(jobs.length);
    expect(jobs.filter((j) => j.evidence.permitRecord.status === 'expired')).toHaveLength(2);
    expect(kpi('jobs_without_permit').trend).toBe('Flagged now — 2 expired, 1 zone breach');
    expect(jobs.map((j) => j.rank)).toEqual([1, 2, 3]);
  });

  it('ties every flagged job to its permit record, zone and related-permit row', () => {
    const zoneIds = new Set(siteData.zones.map((z) => z.id));
    for (const j of siteData.flaggedJobs) {
      expect(zoneIds.has(j.zoneId), j.id).toBe(true);
      expect(j.evidence.permitRecord.id).toBe(j.permitId);
      const rel = permits.relatedPermits.find((p) => p.flaggedJobId === j.id)!;
      expect(rel.id, j.id).toBe(j.permitId);
      expect(rel.validTo, j.id).toBe(j.evidence.permitRecord.validTo);
      expect(rel.zoneName, j.id).toBe(j.zoneName);
    }
  });

  it('derives minutes past expiry from the expiry and detection times', () => {
    for (const j of siteData.flaggedJobs.filter((x) => x.evidence.timeStamps.permitExpiry)) {
      const detected = hhmm(j.detectedAt.slice(11, 16));
      const expiry = hhmm(j.evidence.timeStamps.permitExpiry!);
      expect(detected - expiry, j.id).toBe(j.evidence.timeStamps.minutesPastExpiry);
    }
    const breach = siteData.flaggedJobs.find((j) => j.id === 'FJ-003')!;
    expect(hhmm('06:53') - hhmm(breach.evidence.timeStamps.zoneBreach!)).toBe(
      breach.evidence.timeStamps.minutesInsideEnvelope,
    );
  });

  it.todo(
    'FJ-001/FJ-002 count minutes past expiry to detectedAt 06:47 (47 and 35), while FJ-003 counts minutes inside the envelope to 06:53 (9) and the last fixes are at 06:52 — one card shows two clocks. Left open: "minutes past expiry at detection" and "minutes inside the envelope now" are two measures; which clock the card uses is a story decision',
  );

  it('quotes job 1 exactly as its evidence records it', () => {
    const fj1 = siteData.flaggedJobs[0];
    const t = say('aramco_hse_evidence_job1');
    expect(t).toContain(fj1.permitId);
    expect(t).toContain(`issued ${fj1.evidence.permitRecord.issuedAt}`);
    expect(t).toContain(`valid to ${fj1.evidence.permitRecord.validTo}`);
    expect(t).toContain(fj1.evidence.locationTrail[0].time);
    expect(t).toContain(`${fj1.evidence.timeStamps.minutesPastExpiry} minutes past expiry`);
    expect(t).toContain(fj1.evidence.timeStamps.lastLocationFix);
    expect(say('aramco_hse_riskiest_job')).toContain(`expired ${fj1.evidence.timeStamps.minutesPastExpiry} minutes ago`);
    expect(fj1.workersOnSite).toBe(4);
    expect(say('aramco_hse_riskiest_job')).toContain('Four workers');
  });

  it('counts seven workers on the two expired permits wherever it says seven', () => {
    const hot = siteData.flaggedJobs.filter((j) => j.permitType === 'hot-work');
    expect(sum(hot.map((j) => j.workersOnSite))).toBe(7);
    expect(actions.actions[0].rationale).toContain('seven workers');
    expect(actions.actions[0].evidence).toContain('Location trail — 7 tags inside the zone');
    expect(actions.actions[0].evidence).toContain(
      `Expiry timestamps — ${hot[0].evidence.timeStamps.minutesPastExpiry} and ${hot[1].evidence.timeStamps.minutesPastExpiry} minutes past`,
    );
  });

  it('keeps each location trail in time order and before the demo moment', () => {
    for (const j of siteData.flaggedJobs) {
      const times = j.evidence.locationTrail.map((e) => hhmm(e.time));
      expect([...times].sort((a, b) => a - b), j.id).toEqual(times);
      expect(Math.max(...times), j.id).toBeLessThanOrEqual(hhmm('06:53'));
    }
  });
});

describe('Aramco HSE GM — CS-1182, the confined-space entry', () => {
  const cs = permits.confinedSpace;

  it('matches the constants for occupancy and the gas-test clock', () => {
    expect(cs.id).toBe(CONFINED_SPACE.permitId);
    expect(cs.zoneName).toBe(CONFINED_SPACE.zone);
    expect(cs.occupancy.inside).toBe(CONFINED_SPACE.entrants);
    expect(cs.occupancy.max).toBe(CONFINED_SPACE.maxEntrants);
    expect(cs.entrants.filter((e) => e.inside)).toHaveLength(cs.occupancy.inside);
    expect(cs.gasTest.lastTestMinutesAgo).toBe(CONFINED_SPACE.gasTestAgeMinutes);
    expect(cs.gasTest.intervalMinutes).toBe(CONFINED_SPACE.gasTestIntervalMinutes);
    expect(cs.gasTest.intervalMinutes - cs.gasTest.lastTestMinutesAgo).toBe(cs.gasTest.dueInMinutes);
  });

  it('puts the last gas reading 14 minutes before 06:53', () => {
    const last = cs.gasTest.readings[cs.gasTest.readings.length - 1];
    expect(hhmm('06:53') - hhmm(last.time)).toBe(cs.gasTest.lastTestMinutesAgo);
    expect(cs.gasTest.readings).toHaveLength(3);
    expect(actions.actions[1].evidence).toContain('Gas test log — 3 readings, all within limits');
    expect(say('aramco_hse_entry_exit_log')).toContain('Three gas tests');
  });

  it('reads the gas tests out at the times the log holds, without calling the interval consistent', () => {
    const times = cs.gasTest.readings.map((r) => r.time);
    const t = say('aramco_hse_entry_exit_log');
    expect(t).toContain(`at ${times.slice(0, -1).join(', ')} and ${times.at(-1)}`);
    expect(t).not.toContain('consistent interval');
  });

  it.todo(
    'CS-1182 gas readings at 06:03, 06:24 and 06:39 (permits.json) leave a 21-minute gap against the 15-minute interval while the permit stays "valid". Left open: whether that gap was a lapse is a story decision; inventing a reading time would hide it',
  );

  it('quotes the conditions the chat reads out', () => {
    const t = say('aramco_hse_confined_space');
    expect(t).toContain(cs.id);
    expect(t).toContain(`${cs.gasTest.lastTestMinutesAgo} minutes ago`);
    expect(t).toContain('two entrants are inside');
    expect(cs.conditions).toHaveLength(3);
    // Exactly one condition is not compliant, and it is the gas test.
    const open = cs.conditions.filter((c) => c.state !== 'compliant');
    expect(open.map((c) => c.id)).toEqual(['cond-gas']);
    expect(say('aramco_hse_standby_person')).toContain('26 minutes');
    expect(cs.conditions.find((c) => c.id === 'cond-standby')!.detail).toContain('26 minutes');
  });

  it.todo(
    'The greeting (chatFlows aramco_hse_greeting) says the Unit 3 confined-space entry "is missing a standby confirmation"; permits.json, the confined-space turn and the actions all say the standby is confirmed and the open condition is the gas test. Left open: TrackLynk_Talk_Track_Aramco-HSE-GM_v2.docx reads the greeting "missing a standby confirmation" word for word (and its Turn 2 says the standby is confirmed), so the talk track owner decides',
  );

  it('keeps the CS-1182 entry and exit log in time order', () => {
    const times = cs.entryExitLog.map((e) => e.time);
    expect(times).toEqual([...times].sort());
  });

  it('makes the man-down alert the same entry, the same entrant and the same plan', () => {
    const a = criticalAlert.alert;
    expect(a.permit.id).toBe(cs.id);
    expect(a.permit.workOrder).toBe(cs.workOrder);
    expect(a.permit.validTo).toBe(cs.validTo);
    const entrant = cs.entrants.find((e) => e.id === a.worker.occupantId)!;
    expect(entrant.enteredAt).toBe(a.worker.enteredAt);
    expect(entrant.company).toBe(a.worker.company);
    // 06:06 to the 06:53 detection is the 47 minutes inside the card shows.
    expect(hhmm(a.detectedAt.slice(0, 5)) - hhmm(a.worker.enteredAt)).toBe(a.worker.minutesInside);
    // "No motion for 41 seconds" is detection minus the impact second.
    expect(Number(a.detectedAt.slice(6)) - Number(a.vitals.since.slice(6))).toBe(41);
    expect(a.vitals.headline).toContain('41 seconds');

    const indoorIds = new Set(indoorGeo.features.map((f) => (f.properties as { id?: string }).id));
    for (const id of [a.location.openingId, a.responder.fixtureId, a.responder.rescueFixtureId, a.worker.occupantId]) {
      expect(indoorIds.has(id), id).toBe(true);
    }
    expect(a.responder.secondEntrant.occupantId).toBe('E-2');
    expect(a.responder.secondEntrant.tagSerial).toBe(a.worker.tagSerial + 1);
    expect(Object.keys(flows)).toContain(a.armOnFlowKey);
  });

  it('starts the Unit 3 muster from the people in Unit 3 and runs it down to zero', () => {
    const m = criticalAlert.alert.unit3Muster;
    const z3 = siteData.zones.find((z) => z.id === m.scopeZoneId)!;
    expect(m.steps[0].outstanding).toBe(z3.people);
    expect(m.steps[m.steps.length - 1].outstanding).toBe(0);
    for (let i = 1; i < m.steps.length; i++) {
      expect(m.steps[i].atSeconds).toBeGreaterThan(m.steps[i - 1].atSeconds);
      expect(m.steps[i].outstanding).toBeLessThan(m.steps[i - 1].outstanding);
    }
    const point = muster.zones.find((p) => p.id === m.musterPointId)!;
    expect(point.name).toBe(m.musterPointName);
    expect(point.coversZones).toContain(z3.name);
  });
});

describe('Aramco HSE GM — the muster', () => {
  it('accounts for 2,384 of 2,412 with the same 28 the reconciliation held', () => {
    expect(muster.accounted).toBe(MUSTER.accounted);
    expect(muster.total).toBe(MUSTER.total);
    expect(muster.total).toBe(HEADCOUNT.reconciled);
    expect(muster.total - muster.accounted).toBe(muster.unaccounted);
    expect(muster.unaccounted).toBe(HEADCOUNT.unmatched);
    expect(muster.elapsedSeconds).toBe(MUSTER.elapsedSeconds);
    expect(muster.projection.fullAccountingMinutes).toBe(MUSTER.projectedFullAccountingMinutes);
  });

  it('makes the five muster points add up to the totals', () => {
    expect(muster.zones).toHaveLength(5);
    expect(sum(muster.zones.map((z) => z.accounted))).toBe(muster.accounted);
    expect(sum(muster.zones.map((z) => z.expected))).toBe(muster.total);
    for (const z of muster.zones) expect(z.accounted, z.id).toBeLessThanOrEqual(z.expected);
  });

  it('gives each muster point the headcount of the zones it covers, where those agree', () => {
    const people = Object.fromEntries(siteData.zones.map((z) => [z.name, z.people]));
    for (const id of ['M2', 'M3', 'M4']) {
      const p = muster.zones.find((z) => z.id === id)!;
      expect(sum(p.coversZones.map((n) => people[n])), id).toBe(p.expected);
    }
  });

  it.todo(
    'Muster Point A expects 618 and Point E 219 (muster.json), but the zones they cover hold 490 (Unit 1 310 + Tank Farm North 180) and 347 (Admin 210 + West Gate 97 + Parking 40) in siteData.json — 128 people moved between the two points. Left open: Point A has 612 accounted, more than the 490 its zones hold, so correcting "expected" would mean inventing accounted counts on the golden-path muster board',
  );

  it('ties each unaccounted group to the exception group it came from', () => {
    const exc = Object.fromEntries(reconciliation.exceptions.groups.map((g) => [g.id, g]));
    expect(sum(muster.unaccountedGroups.map((g) => g.count))).toBe(muster.unaccounted);
    for (const g of muster.unaccountedGroups) {
      expect(exc[g.exceptionGroupId]?.count, g.id).toBe(g.count);
      expect(exc[g.exceptionGroupId]?.priority, g.id).toBe(g.priority);
    }
    const owned = muster.wardens.flatMap((w) => w.owns).sort();
    expect(owned).toEqual(muster.unaccountedGroups.map((g) => g.id).sort());
  });

  it('keeps the control strip arithmetic closed', () => {
    const c = muster.control;
    expect(c.mustered).toBe(muster.accounted);
    expect(c.mustered + c.mustering + c.notStarted).toBe(muster.total);
    const [mm, ss] = c.durationLabel.split(':').map(Number);
    expect(mm * 60 + ss).toBe(muster.elapsedSeconds);
  });

  it('quotes the muster figures in the chat and the 2:47 drill in the tile', () => {
    const t = say('aramco_hse_muster');
    for (const n of ['2,384', '2,412', '90 seconds', '19 near the west gate', '7 at the parking', '2 with no signal', '3 minutes']) {
      expect(t, n).toContain(n);
    }
    const mc = muster.measuredCompletion;
    const [m, s] = mc.label.split(':').map(Number);
    expect(m * 60 + s).toBe(mc.seconds);
    expect(kpi('muster_time').value).toBe(mc.label);
    expect(say('aramco_hse_muster_benchmark')).toContain('2 minutes 47 seconds');
    expect(say('aramco_hse_muster_benchmark')).toContain('all five muster points');
    expect(mc.seconds).toBeLessThan(5 * 60);
  });

  it('describes the 28 the same way in the unmatched turn and the action evidence', () => {
    expect(say('aramco_hse_unmatched_28')).toContain('Nineteen');
    expect(say('aramco_hse_unmatched_28')).toContain('Seven');
    expect(say('aramco_hse_unmatched_28')).toContain('since 06:41');
    expect(actions.actions[2].evidence).toContain('Exception list — 19 stale, 7 no fix, 2 no signal');
    expect(actions.actions[2].evidence).toContain(
      'Reconciliation record — gate 2,440 / permit 2,400 / timesheets 2,380 → 2,412',
    );
  });
});

describe('Aramco HSE GM — equipment', () => {
  const c2101 = assets.assets.find((a) => a.id === assets.featured)!;

  it('quotes the compressor the same way in the signal, the asset card and the chat', () => {
    const sig = signals.find((s) => s.id === 'SIG-ARAMCO-HSE-004')!;
    const vib = c2101.readings.find((r) => r.id === 'vib')!;
    expect(sig.metrics.healthScore).toBe(c2101.healthScore);
    expect(sig.metrics.vibration).toBe(`${vib.value} ${vib.unit}`);
    expect(sig.metrics.rulDays).toBe(c2101.remainingUsefulLife.value);
    expect(sig.metrics.permitsInRadius).toBe(c2101.linkedPermits);
    expect(sig.metrics.hotWorkInRadius).toBe(c2101.linkedHighRiskPermits);
    expect(sig.confidence.score).toBe(c2101.remainingUsefulLife.confidence);
    expect(vib.series[vib.series.length - 1]).toBe(Number(vib.value));
    expect(vib.series).toHaveLength(14);
    const t = say('aramco_hse_asset_health');
    for (const n of ['health score 62', '5.8 mm/s', '4.5 alert', '7.1 trip', '84°C', '82 alert', 'about 21 days', '19 August']) {
      expect(t, n).toContain(n);
    }
    expect(c2101.nextService.due).toBe('2026-08-19');
  });

  it('counts the exclusion-radius permits against Unit 2 and the flagged hot work', () => {
    const z2 = siteData.zones.find((z) => z.id === c2101.zoneId)!;
    expect(c2101.hseImplication).toContain(`of the ${z2.permits} open permits`);
    expect(say('aramco_hse_exclusion_permits')).toContain(`Unit 2's ${z2.permits} open permits`);
    // 2 hot work + 3 general + 1 work at height, as the turn lists them.
    expect(2 + 3 + 1).toBe(c2101.linkedPermits);
    expect(siteData.flaggedJobs.filter((j) => j.zoneId === z2.id && j.permitType === 'hot-work')).toHaveLength(
      c2101.linkedHighRiskPermits,
    );
  });

  it('ends each reading series on the value the card prints', () => {
    for (const a of assets.assets) {
      for (const r of a.readings) {
        expect(r.series[r.series.length - 1], `${a.tag} ${r.id}`).toBe(num(r.value));
      }
    }
    const p = assets.assets.find((a) => a.tag === 'P-1042A')!;
    expect(say('aramco_hse_asset_fleet')).toContain(`healthy at ${p.healthScore}`);
    expect(assets.assets).toHaveLength(3);
    expect(say('aramco_hse_asset_fleet')).toContain('Three monitored assets');
  });

  it.todo(
    'C-2101 vibration is "up 41% in fourteen days" (assets.json trendNote, aramco_hse_asset_health, SIG-ARAMCO-HSE-004) but its own 14-day series runs 3.9 → 5.8 mm/s, +49%. Left open: the talk track\'s off-script ask quotes "up 41% in 14 days", and matching it would mean inventing readings',
  );
});

describe('Aramco HSE GM — signals, tiles and journey', () => {
  it('quotes the surge figures as the turnaround load', () => {
    const sig = signals.find((s) => s.id === 'SIG-ARAMCO-HSE-002')!;
    expect(sig.metrics.permits_now).toBe(PERMIT_LOAD.active);
    expect(sig.metrics.permits_projected).toBe(`about ${PERMIT_LOAD.active * 2}`);
    expect(say('aramco_hse_surge_exposure')).toContain("Today's 450 permits");
  });

  it('counts the contractors on site as the contractors the map draws', () => {
    const contractors = workersGeo.features.filter((f) => f.properties.role === 'contractor').length;
    const sig = signals.find((s) => s.id === 'SIG-ARAMCO-HSE-002')!;
    expect(num(sig.metrics.contractors_now as string)).toBe(contractors);
    // "2,400 people" in the surge turn is the whole site (the permit system's count), not contractors.
    expect(say('aramco_hse_surge_exposure')).toContain(`${HEADCOUNT.permit.toLocaleString('en-US')} people`);
  });

  it.todo(
    'SIG-ARAMCO-HSE-003 has 61 permits awaiting check (hse-gm/signals.json), while the permit issuer and shift supervisor tiles and the issuer chat say 24 are awaiting verification. Left open: no fixture rows count waiting permits, and 61 site-wide versus 24 in one queue may be different scopes',
  );

  it('gives every signal a source, a severity and a timestamp no later than the morning', () => {
    for (const s of signals) {
      expect(['critical', 'warning', 'info'], s.id).toContain(s.severity);
      expect(s.sources.length, s.id).toBeGreaterThan(0);
      expect(s.timestamp <= DEMO_NOW, s.id).toBe(true);
      expect(s.confidence.validated_at, s.id).toBe(s.timestamp);
    }
    expect(signals.filter((s) => s.severity === 'critical')).toHaveLength(1);
  });

  it('keeps every fixture timestamp on the demo morning', () => {
    for (const asOf of [siteData.asOf, muster.asOf, permits.asOf, actions.asOf, assets.asOf, reconciliation.asOf]) {
      expect(asOf.startsWith('2026-08-05'), asOf).toBe(true);
      expect(asOf <= DEMO_NOW, asOf).toBe(true);
    }
    for (const d of dataSources) expect(`${d.lastSync}Z` <= DEMO_NOW, d.name).toBe(true);
  });

  it('dates the camera wall on the demo morning, at the last position fix', () => {
    const [y, mo, d] = siteData.asOf.slice(0, 10).split('-').map(Number);
    const day = new Date(Date.UTC(y, mo - 1, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    const lastFix = siteData.flaggedJobs.flatMap((j) => j.evidence.locationTrail.map((e) => e.time)).sort().at(-1);
    expect(cameras.asOf).toBe(`${day}, ${lastFix} AST`);
  });

  it('ranks three actions before the night shift, one per risk the greeting names', () => {
    expect(actions.actions.map((a) => a.rank)).toEqual([1, 2, 3]);
    expect(actions.actions.map((a) => a.bucket)).toEqual(['safety', 'health', 'compliance']);
    expect(say('aramco_hse_actions')).toContain('Three actions');
    expect(say('aramco_hse_actions')).toContain('the 28 unmatched people');
    expect(Object.keys(flows)).toContain(hseConfig.actionTurnKey);
  });

  it('keeps the journey and current-state counts the chat reads out', () => {
    expect(journey.phases).toHaveLength(5);
    expect(journey.phases.map((p) => p.index)).toEqual([1, 2, 3, 4, 5]);
    expect(journey.phases.map((p) => p.emotion)).toEqual([2, 2, 3, 1, 3]);
    expect(journey.phases.filter((p) => p.momentOfTruth)).toHaveLength(3);
    expect(say('aramco_hse_journey')).toContain(`satisfaction on a turnaround day is ${journey.baselineSatisfaction} out of 10`);
    const signalIds = new Set(signals.map((s) => s.id));
    for (const t of journey.traceability) expect(signalIds.has(t.signalId), t.signalId).toBe(true);
    for (const p of journey.phases) expect(Object.keys(flows), p.id).toContain(p.flowKey);

    expect(currentState.steps).toHaveLength(8);
    expect(currentState.steps.filter((s) => s.state === 'gap')).toHaveLength(3);
    expect(currentState.interventions).toHaveLength(4);
    const stepIds = new Set(currentState.steps.map((s) => s.id));
    for (const i of currentState.interventions) expect(stepIds.has(i.stepId), i.id).toBe(true);
    expect(say('aramco_hse_current_state')).toContain('Eight steps');
    expect(say('aramco_hse_future_state')).toContain('Four interventions');
  });

  it('routes every chip and sequence entry to a turn that exists', () => {
    const keys = new Set(Object.keys(flows));
    for (const [chip, key] of Object.entries(hseConfig.chipToFlowKey)) {
      if (key.startsWith('__')) continue;
      expect(keys.has(key), chip).toBe(true);
    }
    for (const k of [...hseConfig.signalSequence, ...hseConfig.askTurnSequence]) expect(keys.has(k), k).toBe(true);
  });
});

describe('Aramco HSE GM — sources and assets', () => {
  it('resolves every constant source name to a listed data source', () => {
    for (const name of Object.values(SOURCE_NAMES)) expect(KNOWN_SOURCES.has(norm(name)), name).toBe(true);
  });

  it('lists only known sources in the chat, the actions and the permit conditions — bar the pinned extras', () => {
    const cited = new Set<string>();
    for (const f of Object.values(flows)) for (const s of f.data_sources_used ?? []) cited.add(s);
    for (const a of actions.actions) for (const s of a.sources) cited.add(s);
    for (const c of permits.confinedSpace.conditions) for (const s of c.sources) cited.add(s);
    for (const s of signals) for (const x of s.sources) cited.add(x);
    for (const a of assets.assets) for (const x of a.sources) cited.add(x);
    const unknown = [...cited].filter((s) => !KNOWN_SOURCES.has(norm(s))).sort();
    // Pinned so that any new unlisted name fails; see the todo below.
    expect(unknown).toEqual([
      'Condition-monitoring system',
      'Distributed control system',
      'Fire and gas system',
      'Gate access-control projections',
      'Gate dwell data',
      'Turnaround resource plan',
    ]);
  });

  it.todo(
    'Signals, assets and chat cite Condition-monitoring system, Distributed control system, Fire and gas system, Turnaround resource plan, Gate dwell data and Gate access-control projections — none is in _shared/dataSources.json',
  );

  it('plays every camera from a file that exists, and watches a real zone', () => {
    const zoneIds = new Set(siteData.zones.map((z) => z.id));
    const gateIds = new Set(siteData.gates.map((g) => g.id));
    for (const c of cameras.cameras) {
      expect(existsSync(join(process.cwd(), 'public', c.src)), c.src).toBe(true);
      expect(existsSync(join(process.cwd(), 'public', c.poster)), c.poster).toBe(true);
      if (c.zoneId) expect(zoneIds.has(c.zoneId), c.id).toBe(true);
      if (c.gateId) expect(gateIds.has(c.gateId), c.id).toBe(true);
    }
    const alertCam = criticalAlert.alert.actions.find((a) => a.kind === 'camera')!;
    expect(cameras.cameras.map((c) => c.id)).toContain(alertCam.cameraId);
  });
});
