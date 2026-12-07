/**
 * The Court Experience Index: its 32 inputs and its rules (Oct 30
 * requirements, "CX Director measures and the Court Experience Index").
 *
 * Split from experience.ts so the measures registry can seed its new index
 * measures from the same rules without an import cycle.
 *
 * Rules built in here, not left to the talk track:
 *  - each measure is indexed to its own October 2024 to September 2025 average
 *    (the first four quarters), in the direction that is good for people, so
 *    104 means 4% better than baseline and a shorter wait counts as better;
 *  - a voice is the average of its reporting measures, and the index is the
 *    average of the five voices, with weights that never change.
 */
import { QUARTERS, type Point } from './bands';

export type VoiceId = 'court_users' | 'operations' | 'digital' | 'staff' | 'strategy';

export const VOICES: Array<{ id: VoiceId; label: string }> = [
  { id: 'court_users', label: 'Court users' },
  { id: 'operations', label: 'Operations' },
  { id: 'digital', label: 'Digital' },
  { id: 'staff', label: 'Staff and judges' },
  { id: 'strategy', label: 'Strategy' },
];
export const voiceLabel = (v: VoiceId) => VOICES.find((x) => x.id === v)!.label;

/** The spec's voice table, Q4 2024 to Q3 2026: what the seeded measures reproduce. */
export const VOICE_TABLE: Record<VoiceId, number[]> = {
  court_users: [100, 100, 99, 101, 102, 102, 103, 104],
  operations: [100, 99, 101, 100, 100, 101, 100, 100],
  digital: [99, 100, 100, 101, 101, 102, 103, 103],
  staff: [100, 101, 99, 100, 100, 99, 97, 94],
  strategy: [100, 100, 100, 100, 101, 100, 101, 101],
};
export const INDEX_TABLE = [100, 100, 100, 100, 101, 101, 101, 100];

export const QUARTER_LABELS = QUARTERS.map((q) => q.label);
export const BASELINE_QUARTERS = 4;

export type JourneyStage = 'preparing' | 'arriving' | 'help' | 'filing' | 'hearing' | 'after';
export const JOURNEY: Array<{ id: JourneyStage; label: string }> = [
  { id: 'preparing', label: 'Preparing' },
  { id: 'arriving', label: 'Arriving and finding the way' },
  { id: 'help', label: 'Getting help' },
  { id: 'filing', label: 'Filing' },
  { id: 'hearing', label: 'The hearing' },
  { id: 'after', label: 'After the visit' },
];

export interface IndexInput {
  /** The measures registry id; a measure not collected yet has none of its own data. */
  id: string;
  name: string;
  voice: VoiceId;
  /** The court user journey stage it shades; staff and strategy measures sit outside the journey. */
  stage: JourneyStage | null;
  owner: string;
  source: string;
  collected: boolean;
}

const input = (id: string, name: string, voice: VoiceId, stage: JourneyStage | null, owner: string, source: string, collected = true): IndexInput => ({ id, name, voice, stage, owner, source, collected });

/** The 32 inputs in the spec's order. Collected ones are measures in the registry. */
export const INDEX_INPUTS: IndexInput[] = [
  input('aggregate-satisfaction', 'Aggregate Satisfaction Rating', 'court_users', 'after', 'Strategy office (OCSI), Court User Experience', 'Satisfaction surveys by channel'),
  input('public-sentiment', 'Public commentary sentiment', 'court_users', 'after', 'CX program', 'Public reviews and social media'),
  input('first-contact-resolution', 'First-contact resolution', 'court_users', 'help', 'CTS, IT Service Desk', 'ServiceNow'),
  input('access-fairness', 'Access and fairness ratings', 'court_users', 'after', 'CX program', 'Access and Fairness survey', false),
  input('next-step-clarity', 'Next-step clarity', 'court_users', 'after', 'CX program', 'Post-visit survey', false),
  input('self-help-wait', 'Self-help wait time', 'operations', 'help', 'Operations, Self Help Centers', 'Self-help queuing system'),
  input('interpreter-requests-filled', 'Language Access: interpreter requests filled', 'operations', 'hearing', 'Operations, Language Access Services', 'Court Assign (interpreter scheduling)'),
  input('languages-remote', 'Language Access: languages and remote options', 'operations', 'hearing', 'Operations, Language Access Services', 'Court Assign (interpreter scheduling)'),
  input('hearing-appearance', 'Hearing appearance rate', 'operations', 'hearing', 'Operations, division leads', 'Case management systems'),
  input('interpreter-same-day', 'Interpreter requests made on the hearing day', 'operations', 'hearing', 'Operations, Language Access Services', 'Court Assign and request portal'),
  input('service-desk-wait', 'Service Desk call wait', 'operations', 'help', 'CTS, IT Service Desk', 'Call distribution system'),
  input('wayfinding', 'Accessibility and wayfinding score', 'operations', 'arriving', 'Operations, Facilities', 'Accessibility and wayfinding assessment'),
  input('calls-transferred', 'Calls transferred between centers', 'operations', 'help', 'CTS and division call centers', 'Call logs', false),
  input('refiling-after-help', 'Refiling after self-help assistance', 'operations', 'filing', 'Operations, Self Help Centers', 'Case management systems (no field today)', false),
  input('online-self-service', 'Online & Self-Service Utilization', 'digital', 'filing', 'Strategy office (OCSI), Court User Experience', 'E-filing and e-services records'),
  input('ada-digital-accessibility', 'ADA & Digital Accessibility Compliance', 'digital', 'preparing', 'Strategy office (OCSI), with CTS', 'Accessibility scans'),
  input('remote-hearing-wait', 'Remote hearing wait to admission', 'digital', 'hearing', 'CTS', 'Courtroom check-in records'),
  input('system-reliability', 'System reliability', 'digital', 'filing', 'CTS', 'System monitoring'),
  input('website-task-success', 'Website task success', 'digital', 'preparing', 'To be confirmed', 'Website analytics', false),
  input('website-feedback', 'Website feedback', 'digital', 'preparing', 'To be confirmed', 'Website feedback forms', false),
  input('kiosk-feedback', 'Kiosk feedback', 'digital', 'arriving', 'CTS', 'Kiosk feedback', false),
  input('engagement', 'Overall Engagement Score', 'staff', null, 'HR, Organizational Development', 'Engagement survey'),
  input('well-being', 'Well-being', 'staff', null, 'HR, Organizational Development', 'Engagement survey'),
  input('suggestions-acted-on', 'Suggestions acted on', 'staff', null, 'HR, Organizational Development', 'Engagement survey'),
  input('cs-training-coverage', 'Customer service training coverage', 'staff', null, 'HR, Learning and Development', 'Learning records'),
  input('staff-complaints', 'Complaints about staff interactions', 'staff', null, 'HR, Performance Management', 'HR case system'),
  input('hard-to-fill-vacancy', 'Hard-to-fill role vacancy', 'staff', null, 'HR, Recruitment and Staffing', 'HR system'),
  input('span-of-control', 'Supervisor load', 'staff', null, 'Human Resources', 'HR system'),
  input('judge-satisfaction', 'Judge satisfaction', 'staff', null, 'To be confirmed', 'Judicial officer survey (proposed)', false),
  input('public-trust', 'Public Trust & Confidence Index', 'strategy', null, 'Strategy office (OCSI)', 'Public opinion survey'),
  input('plan-kpis-on-target', 'Strategic Plan KPIs on target', 'strategy', null, 'Strategy office (OCSI)', 'Ask AI scorecard'),
  input('portfolio-alignment', 'Portfolio alignment', 'strategy', null, 'EPMO', 'EPMO project portfolio'),
];

/** The eight not collected yet: no value and no trend anywhere. */
export const NOT_COLLECTED = INDEX_INPUTS.filter((i) => !i.collected);
export const REPORTING = INDEX_INPUTS.filter((i) => i.collected);
export const inputOf = (id: string) => INDEX_INPUTS.find((i) => i.id === id);

/**
 * When a survey or assessment wave starts counting, by quarter index. A wave
 * holds until the next one lands (a measure reported once a year keeps its
 * value through the year).
 */
const WAVE_FROM: Record<string, number> = { '2024': 0, '2025': 0, '2026': 6 };

/** A measure's value at each quarter, Q4 2024 to Q3 2026: the quarter's last month, the quarter itself, or the wave in force. */
export function quarterValues(series: Point[]): number[] {
  if (series.length === 24) return QUARTERS.map((_, q) => series[q * 3 + 2].value);
  if (series.length === 8) return series.map((p) => p.value);
  return QUARTERS.map((_, q) => {
    const inForce = series.filter((p) => (WAVE_FROM[p.period.slice(0, 4)] ?? 0) <= q);
    return (inForce[inForce.length - 1] ?? series[0]).value;
  });
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

/** Indexed to the measure's own baseline year, good-for-people up: 104 is 4% better than baseline. */
export function indexValues(values: number[], higherIsBetter: boolean): number[] {
  const base = mean(values.slice(0, BASELINE_QUARTERS));
  return values.map((v) => (higherIsBetter ? (100 * v) / base : 200 - (100 * v) / base));
}

/** The raw values that give these index values against a baseline whose latest value is `latest` (the inverse of indexValues). */
export function rawFromIndex(index: number[], higherIsBetter: boolean, latest: number, decimals: number): number[] {
  const last = index[index.length - 1] / 100;
  const base = higherIsBetter ? latest / last : latest / (2 - last);
  const f = 10 ** decimals;
  return index.map((i) => Math.round((higherIsBetter ? base * (i / 100) : base * (2 - i / 100)) * f) / f);
}
