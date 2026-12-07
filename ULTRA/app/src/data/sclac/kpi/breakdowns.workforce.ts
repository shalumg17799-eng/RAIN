/**
 * Ask AI: the workforce tables by job family and division (vacancy and
 * regrettable separations), split from breakdowns.ts to keep it under 400
 * lines; behaviour unchanged.
 */
import { num } from './measures';
import { MIN_STAFF_GROUP, division, type DivisionId } from './places';
import type { Table } from './breakdowns.lib';

/**
 * Vacancy by job family, September 2026, summing to that month's Court-wide
 * rate (10.2%). Court interpreters: about 94 full-time vacancies against just
 * under 260 interpreters on staff, so 94 of 354 positions (27%); court
 * reporters 23% (Oct 30 requirements; this replaces the July 2025 row).
 */
export const JOB_FAMILIES = [
  { name: 'Court clerks', authorized: 2980, vacant: 250 },
  { name: 'Judicial assistants', authorized: 1200, vacant: 86 },
  { name: 'Court reporters', authorized: 400, vacant: 92 },
  { name: 'Court interpreters', authorized: 354, vacant: 94 },
  { name: 'Administrative and support', authorized: 1480, vacant: 110 },
  { name: 'IT and technical', authorized: 300, vacant: 40 },
  { name: 'Legal and research', authorized: 314, vacant: 45 },
];
export const JOB_FAMILY_PERIOD = 'Sep 2026';
export const jobFamilyRate = (name: string) => {
  const j = JOB_FAMILIES.find((x) => x.name === name)!;
  return (j.vacant / j.authorized) * 100;
};
/** Staff on board in a job family (authorized less vacant). */
export const onStaff = (name: string) => {
  const j = JOB_FAMILIES.find((x) => x.name === name)!;
  return j.authorized - j.vacant;
};
export const vacancyByJobFamily = (): Table => ({
  id: 'jobfamily',
  title: `By job family, ${JOB_FAMILY_PERIOD}`,
  columns: ['Job family', 'Vacancy rate', 'Vacant of authorized'],
  rows: JOB_FAMILIES.map((j) => ({ label: j.name, value: `${((j.vacant / j.authorized) * 100).toFixed(0)}%`, raw: (j.vacant / j.authorized) * 100, extra: `${num(j.vacant)} of ${num(j.authorized)}` })),
  note: `Court-wide in ${JOB_FAMILY_PERIOD}: ${((JOB_FAMILIES.reduce((a, j) => a + j.vacant, 0) / JOB_FAMILIES.reduce((a, j) => a + j.authorized, 0)) * 100).toFixed(1)}%.`,
});

/**
 * Regrettable separations by job family, Q1 to Q3 2026 (Oct 30 requirements):
 * interpreters and court reporters are 9% of headcount and 38% of regrettable
 * separations. Headcount shares come from staff on board; aggregate only.
 */
export const REGRETTABLE_BY_FAMILY: Array<{ name: string; share: number }> = [
  { name: 'Court interpreters', share: 21 },
  { name: 'Court reporters', share: 17 },
  { name: 'Court clerks', share: 27 },
  { name: 'Judicial assistants', share: 13 },
  { name: 'Administrative and support', share: 12 },
  { name: 'IT and technical', share: 6 },
  { name: 'Legal and research', share: 4 },
];
export const REGRETTABLE_PERIOD = 'Q1 to Q3 2026';
const headcount = () => JOB_FAMILIES.reduce((a, j) => a + j.authorized - j.vacant, 0);
export const headcountShare = (name: string) => (100 * onStaff(name)) / headcount();
/** Interpreters and court reporters together: share of headcount and of regrettable separations. */
export const interpretersAndReporters = () => {
  const names = ['Court interpreters', 'Court reporters'];
  return {
    headcount: Math.round(names.reduce((a, n) => a + headcountShare(n), 0)),
    regrettable: REGRETTABLE_BY_FAMILY.filter((r) => names.includes(r.name)).reduce((a, r) => a + r.share, 0),
  };
};
export const regrettableByFamily = (): Table => ({
  id: 'jobfamily',
  title: `By job family, ${REGRETTABLE_PERIOD}`,
  columns: ['Job family', 'Share of regrettable separations', 'Share of headcount'],
  rows: REGRETTABLE_BY_FAMILY.map((r) => ({ label: r.name, value: `${r.share}%`, raw: r.share, extra: `${headcountShare(r.name).toFixed(0)}%` })),
  note: `Interpreters and court reporters are ${interpretersAndReporters().headcount}% of headcount and ${interpretersAndReporters().regrettable}% of regrettable separations. Aggregate only.`,
});
/** By division, Q1 to Q3 2026; a division with too few regrettable separations to report is suppressed. */
export const REGRETTABLE_BY_DIVISION: Array<{ id: DivisionId; share: number | null }> = [
  { id: 'D1', share: 30 },
  { id: 'D2', share: 31 },
  { id: 'D3', share: 28 },
  { id: 'D4', share: null },
  { id: 'D5', share: 46 },
  { id: 'D6', share: 29 },
];
export const regrettableByDivision = (): Table => ({
  id: 'division',
  title: `By division, ${REGRETTABLE_PERIOD}`,
  columns: ['Division', 'Regrettable share of separations'],
  rows: REGRETTABLE_BY_DIVISION.map((d) => ({ label: `Division ${division(d.id).number}: ${division(d.id).name}`, value: d.share == null ? '—' : `${d.share}%`, raw: d.share ?? undefined, flag: d.share == null ? `Suppressed: fewer than ${MIN_STAFF_GROUP} separations` : null })),
  note: `Aggregate only; groups under ${MIN_STAFF_GROUP} are suppressed.`,
});

