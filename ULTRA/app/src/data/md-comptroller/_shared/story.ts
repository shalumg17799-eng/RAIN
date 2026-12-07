/**
 * Comptroller of Maryland — v2 demo data ("The right message, to the right
 * audiences"). One morning, one win (Maryland Tax Connect), five stages:
 * Gather, Create, Approve, Publish, Measure.
 *
 * Every figure the v2 screens show is written down here, once. Real, public
 * facts carry a source id from `SOURCES` in ./constants; everything else is
 * illustrative and is labeled that way wherever it renders.
 *
 * Reconciliations this file guarantees (pinned in mdComptrollerData.test):
 *   • the business account figure is 164,318 everywhere (record, one-pager);
 *   • the approval board's header counts follow spec §9.6: 0/6/1 → 3/3/1 → 4/3/0;
 *   • email and mail reach ≈ 9× social reach (≈ 189K vs ≈ 21K) in the results;
 *   • each audience's channel reach sums to its "reached" total.
 *
 * Decisions taken where the spec contradicts itself (recorded, not silent):
 *   • The preparer bulletin releases Tue 9 AM (schedule and data model), so its
 *     approval deadline is Tue 9 AM too — the spec's "by Wednesday" in Turn 5
 *     would land after the release.
 *   • Marcus approves both pieces in his lane from the reminder (the nudge
 *     offers both buttons), which is what leaves the one-pager "with Dana".
 *   • "Top channel" means the channel that drove the most new accounts or
 *     actions, not the most reach — the only reading under which the families'
 *     top channel (citizen email) and the 9× email-and-mail insight both hold.
 *
 * Timeless: weekdays and times of day only, never a calendar "today".
 */

// ─── The eleven chips (spec §8) ─────────────────────────────────────────────

import type { AssetId, AudienceId } from './story.lib1';
import { PIECES } from './story.lib2';
export { pipelineCards } from './story.lib';

export { CHIPS, CHIP_SEQUENCE, RESTART_CHIP, EXPLORE, PIPELINE_BASE, RECENT_WINS, FIGURE, AUDIENCES, audience, REACH_COMPARE, SOCIAL_FOLLOWERS, ASSET_BASE } from './story.lib1';
export type { PhaseId, PipelineCard, RecentWin, AudienceId, AudienceChannel, Audience, AssetId, AssetFile } from './story.lib1';
export { PIECES, piece, assetUrl, SPANISH_FILE, ONEPAGER_DRAFT_FILE, PIECE_CHECKS, ONEPAGER_FLAG, PACKAGE_BADGE, MAILER_PREVIEW, EMAIL_SEGMENTS } from './story.lib2';
export type { Piece } from './story.lib2';

// ─── Turn 5: the approval board (spec §9) ───────────────────────────────────

export type ReviewerId = 'stella' | 'marcus' | 'dana' | 'lucia';

export interface Reviewer {
  id: ReviewerId;
  name: string;
  initials: string;
  role: string;
  queue: number;
  usualHours: string;
  channel: string;
  illustrative: true;
}

export const REVIEWERS: Reviewer[] = [
  { id: 'stella', name: 'Stella R.', initials: 'SR', role: 'Strategic Communications Lead', queue: 7, usualHours: 'Through the day', channel: 'Ultra', illustrative: true },
  { id: 'marcus', name: 'Marcus Bell', initials: 'MB', role: 'Policy and Legal', queue: 6, usualHours: '2–3 PM', channel: 'Teams', illustrative: true },
  { id: 'dana', name: 'Dana Ortiz', initials: 'DO', role: 'Front office', queue: 3, usualHours: '3–4 PM', channel: 'Email', illustrative: true },
  { id: 'lucia', name: 'Lucía Reyes', initials: 'LR', role: 'Spanish language', queue: 2, usualHours: '10–11 AM', channel: 'Teams', illustrative: true },
];

export const reviewer = (id: ReviewerId): Reviewer => REVIEWERS.find((r) => r.id === id)!;

/** Who reviews what, and why (rule-based routing, spec §9.2 and §9.4 item 7). */
export const ROUTING: Record<AssetId, Partial<Record<ReviewerId, string>>> = {
  article: { lucia: 'Spanish review: ES version present', stella: 'Final sign-off: every piece' },
  video: { dana: 'Front office: video speaks for the agency', lucia: 'Spanish review: ES captions present', stella: 'Final sign-off: every piece' },
  social: { lucia: 'Spanish review: ES versions present', stella: 'Final sign-off: every piece' },
  email: { lucia: 'Spanish review: ES versions present', stella: 'Final sign-off: every piece' },
  mailer: { dana: 'Front office: print spend', lucia: 'Spanish review: ES version present', stella: 'Final sign-off: every piece' },
  bulletin: { marcus: 'Policy review: contains tax guidance for practitioners', stella: 'Final sign-off: every piece' },
  onepager: {
    marcus: 'Policy review: claims about the penalty-free window and payment plans',
    dana: 'Front office: goes to the General Assembly',
    stella: 'Final sign-off: every piece',
  },
};

/** Board column order: the parallel reviewers, then the final sign-off. */
export const BOARD_COLUMNS: ReviewerId[] = ['marcus', 'dana', 'lucia', 'stella'];

export const APPROVAL_CLOCK = {
  started: '10:12 AM',
  projected: 'Today 4:15 PM',
  typical: '4.5 days',
  inputs: [
    'Marcus Bell: 6 in queue, usually reviews 2–3 PM, out Friday',
    'Dana Ortiz: 3 in queue, usually reviews 3–4 PM',
    'Lucía Reyes: 2 in queue, usually reviews 10–11 AM',
    'Stella R.: final sign-off, available all day',
  ],
};

export const AT_RISK = {
  asset: 'bulletin' as AssetId,
  headline: 'At risk: Preparer bulletin',
  deadline: 'Needs Marcus by Tue 9 AM',
  why: '6 items in his queue. At his usual pace he reaches it Wednesday, and he is out Friday.',
  slot: 'Releases Tue 9 AM to the practitioner email list',
};

export const NUDGE = {
  to: 'Marcus Bell',
  channel: 'Teams',
  suggested: 'He usually clears reviews between 2 and 3 PM.',
  message:
    'Marcus, 2 Tax Connect pieces need your policy review before Tuesday at 9 AM: the preparer bulletin and the legislator one-pager. Sources and language are already checked. What needs your eye: 2 claims, the penalty-free window and payment plans, with sources linked. About 3 minutes. You can approve right from this message.',
  buttons: ['Open brief', 'Approve bulletin', 'Approve one-pager'],
  sentAt: '10:22 AM',
};

export const REVIEWER_BRIEFS: Record<ReviewerId, { headline: string; summary: string[]; claims: string[]; changed: string; minutes: number }> = {
  marcus: {
    headline: '2 claims to check: the penalty-free window and payment plans. About 3 minutes.',
    summary: [
      'Tax Connect is live for every individual filer.',
      'The bulletin tells practitioners what changes for their clients.',
      'The one-pager tells legislators what it means in their district.',
    ],
    claims: [
      'No penalties for deadlines in the August 21–31 window (release, June 15, 2026)',
      'Payment plans can be set up in Tax Connect (release, June 15, 2026)',
    ],
    changed: 'New pieces. The one-pager’s opening line was rewritten to lead with constituents.',
    minutes: 3,
  },
  dana: {
    headline: '2 claims to check: paper returns this season and the print cutoff. About 6 minutes.',
    summary: ['A 60-second video for social and the website.', 'A 6 × 11 postal mailer to paper filers.', 'The legislator one-pager.'],
    claims: ['65,705 paper returns this season (release, May 20, 2026)', 'Print run and vendor slot: Thu 5 PM cutoff'],
    changed: 'New pieces.',
    minutes: 6,
  },
  lucia: {
    headline: 'Spanish versions of 5 pieces; no new claims. About 8 minutes.',
    summary: ['Spanish versions of the article, social set, email, and mailer.', 'Spanish captions for the video.'],
    claims: ['Same facts as English; no added claims'],
    changed: 'New pieces.',
    minutes: 8,
  },
  stella: {
    headline: 'Final sign-off on all 7 pieces; every check passes. About 5 minutes.',
    summary: ['All 7 pieces, built from the Tax Connect record.', 'Every check passes.'],
    claims: ['Every figure traced to its source'],
    changed: 'One rewrite accepted on the one-pager.',
    minutes: 5,
  },
};

export const BACKUP_REVIEWER = { name: 'J. Park', role: 'Policy and Legal (backup)', queue: 1 };

/**
 * Per piece, per reviewer cell state at each board moment (spec §9.6):
 *   routed  — after CHIP 7
 *   stella  — after CHIP 9 (Stella and Lucía approve)
 *   phone   — ~3 s later, Marcus approves from his phone
 */
export type CellState = 'approved' | 'review' | 'risk' | 'none' | 'blocked';
export type BoardMoment = 'routed' | 'stella' | 'phone';

export function cellState(asset: AssetId, who: ReviewerId, moment: BoardMoment): CellState {
  if (!ROUTING[asset][who]) return 'none';
  if (who === 'stella' || who === 'lucia') return moment === 'routed' ? 'review' : 'approved';
  if (who === 'marcus') {
    if (moment === 'phone') return 'approved';
    return asset === AT_RISK.asset ? 'risk' : 'review';
  }
  return 'review'; // Dana: on track for 4:15 PM, still in review at the end of the turn
}

export type PieceStatus = 'approved' | 'review' | 'risk';

export function pieceStatus(asset: AssetId, moment: BoardMoment): PieceStatus {
  const states = BOARD_COLUMNS.map((r) => cellState(asset, r, moment)).filter((s) => s !== 'none');
  if (states.every((s) => s === 'approved')) return 'approved';
  if (states.includes('risk')) return 'risk';
  return 'review';
}

export function boardCounts(moment: BoardMoment) {
  const statuses = PIECES.map((p) => pieceStatus(p.id, moment));
  return {
    pieces: PIECES.length,
    approved: statuses.filter((s) => s === 'approved').length,
    review: statuses.filter((s) => s === 'review').length,
    risk: statuses.filter((s) => s === 'risk').length,
  };
}

/** Approval time per cell, once approved. */
export const APPROVED_AT: Partial<Record<ReviewerId, string>> = { stella: '10:24 AM', lucia: '10:26 AM', marcus: '2:04 PM' };

export const MOBILE_APPROVAL = {
  who: 'Marcus Bell',
  text: 'Marcus approved the preparer bulletin from his phone',
  also: 'and the legislator one-pager',
  at: '2:04 PM',
  /** Seconds after CHIP 9 before the live update lands. */
  delaySeconds: 3,
};

export function pieceTimeline(asset: AssetId, moment: BoardMoment, nudged: boolean) {
  const steps: Array<{ label: string; who: string; at: string; done: boolean }> = [
    { label: 'Drafted', who: 'Ultra', at: '10:02 AM', done: true },
    { label: 'Checked', who: 'Ultra', at: '10:03 AM', done: true },
    { label: 'Routed', who: 'Ultra', at: '10:12 AM', done: true },
  ];
  if (asset === AT_RISK.asset || asset === 'onepager') steps.push({ label: 'Reminder sent', who: 'Stella R. via Ultra', at: NUDGE.sentAt, done: nudged });
  steps.push({ label: 'Stella approved', who: 'Stella R.', at: APPROVED_AT.stella!, done: moment !== 'routed' });
  if (ROUTING[asset].lucia) steps.push({ label: 'Lucía approved', who: 'Lucía Reyes', at: APPROVED_AT.lucia!, done: moment !== 'routed' });
  if (ROUTING[asset].marcus) steps.push({ label: 'Marcus approved (simulated)', who: 'Marcus Bell, by phone', at: APPROVED_AT.marcus!, done: moment === 'phone' });
  if (ROUTING[asset].dana) steps.push({ label: 'Dana approves', who: 'Dana Ortiz', at: 'Projected 3:40 PM', done: false });
  steps.push({ label: 'Ready to schedule', who: '', at: '', done: pieceStatus(asset, moment) === 'approved' });
  return steps;
}

export const BLOCKED_DRAFTS_NOTE = '2 drafts from last week stay blocked until their rewrites are applied.';

export const AUDIT_LOG = [
  { at: '10:02 AM', who: 'Ultra', what: 'Drafted 7 pieces from the Tax Connect record' },
  { at: '10:03 AM', who: 'Ultra', what: 'Ran source, taxpayer-first, plain-language, and accessibility checks: 6 pass, 1 flag' },
  { at: '10:09 AM', who: 'Stella R.', what: 'Accepted the one-pager rewrite' },
  { at: '10:12 AM', who: 'Ultra', what: 'Routed to 4 reviewers under the approval rules' },
  { at: '10:12 AM', who: 'Ultra', what: 'Predicted the preparer bulletin will miss Tue 9 AM' },
  { at: '10:22 AM', who: 'Stella R.', what: 'Sent a reminder to Marcus Bell in Teams' },
  { at: '10:24 AM', who: 'Stella R.', what: 'Approved 7 pieces (final sign-off)' },
  { at: '10:26 AM', who: 'Lucía Reyes', what: 'Approved 5 Spanish versions' },
  { at: '2:04 PM', who: 'Marcus Bell', what: 'Approved the preparer bulletin and the one-pager from his phone (simulated)' },
];

// ─── Turn 6: the channel schedule ───────────────────────────────────────────

export type ReleaseStatus = 'scheduled' | 'ready' | 'held';

export interface Release {
  id: string;
  audience: AudienceId;
  day: 'Tue' | 'Wed' | 'Thu' | 'Before session';
  time: string;
  title: string;
  asset: AssetId;
  destination: string;
  /** Feed preview available (social blocks). */
  feed?: 'linkedin' | 'facebook';
  note?: string;
}

export const SCHEDULE_DAYS = ['Tue', 'Wed', 'Thu', 'Before session'] as const;

export const RELEASES: Release[] = [
  { id: 'r-bulletin', audience: 'preparers', day: 'Tue', time: '9:00 AM', title: 'Preparer bulletin', asset: 'bulletin', destination: 'Practitioner email list' },
  { id: 'r-linkedin', audience: 'business', day: 'Wed', time: '10:00 AM', title: 'LinkedIn post', asset: 'social', destination: 'Social scheduler', feed: 'linkedin' },
  { id: 'r-bizemail', audience: 'business', day: 'Wed', time: '10:00 AM', title: 'Business email segment', asset: 'email', destination: 'Email list' },
  { id: 'r-article', audience: 'families', day: 'Thu', time: '8:00 AM', title: 'Web article', asset: 'article', destination: 'Website' },
  { id: 'r-email', audience: 'families', day: 'Thu', time: '10:00 AM', title: 'Citizen email, individuals', asset: 'email', destination: 'Email list' },
  { id: 'r-social', audience: 'families', day: 'Thu', time: '12:00 PM', title: 'Facebook, Instagram, and X with video', asset: 'video', destination: 'Social scheduler', feed: 'facebook' },
  { id: 'r-mailer', audience: 'families', day: 'Thu', time: '5:00 PM', title: 'Postal mailer · print cutoff', asset: 'mailer', destination: 'Print vendor', note: 'In homes the following week' },
  { id: 'r-onepager', audience: 'legislators', day: 'Before session', time: 'Liaison', title: 'Legislator one-pager', asset: 'onepager', destination: 'Legislative liaison' },
];

/** Release status follows the approval board: approved pieces hold a slot a person releases. */
export function releaseStatus(r: Release, moment: BoardMoment): ReleaseStatus {
  const approved = pieceStatus(r.asset, moment) === 'approved';
  if (!approved) return 'held';
  return r.id === 'r-bulletin' ? 'scheduled' : 'ready';
}

// ─── Turn 7: results by audience (two weeks later, illustrative) ────────────

export interface AudienceResult {
  audience: AudienceId;
  planned: number;
  reached: number;
  topChannel: string;
  /** Reach by channel; sums to `reached`. */
  channels: Array<{ label: string; reach: number; kind: 'email' | 'mail' | 'social' | 'web' | 'liaison' }>;
  note: string;
}

export const RESULTS: AudienceResult[] = [
  {
    audience: 'families',
    planned: 400_000,
    reached: 452_000,
    topChannel: 'Citizen email',
    channels: [
      { label: 'Web article', reach: 289_895, kind: 'web' },
      { label: 'Citizen email', reach: 80_000, kind: 'email' },
      { label: 'Postal mailer', reach: 65_705, kind: 'mail' },
      { label: 'Facebook, Instagram, and X', reach: 16_400, kind: 'social' },
    ],
    note: 'Citizen email drove the most new accounts.',
  },
  {
    audience: 'business',
    planned: 60_000,
    reached: 48_500,
    topChannel: 'Business email',
    channels: [
      { label: 'Business email', reach: 38_000, kind: 'email' },
      { label: 'Web article', reach: 5_900, kind: 'web' },
      { label: 'LinkedIn', reach: 4_600, kind: 'social' },
    ],
    note: 'LinkedIn came in 30% under plan.',
  },
  {
    audience: 'preparers',
    planned: 4_000,
    reached: 5_200,
    topChannel: 'Preparer bulletin',
    channels: [{ label: 'Preparer bulletin', reach: 5_200, kind: 'email' }],
    note: 'Most opens within 24 hours.',
  },
  {
    audience: 'legislators',
    planned: 188,
    reached: 188,
    topChannel: 'Legislative liaison',
    channels: [{ label: 'One-pager via liaison', reach: 188, kind: 'liaison' }],
    note: '31 opened the district view.',
  },
];

export const PAPER_FILERS = { delivered: 65_705, scans: 3_950, accounts: 1_120 };
export const LINKEDIN_PLAN = { planned: 6_600, reached: 4_600 };
export const LEGISLATOR_OPENS = 31;

export const socialReach = () =>
  RESULTS.flatMap((r) => r.channels).filter((c) => c.kind === 'social').reduce((s, c) => s + c.reach, 0);
export const emailAndMailReach = () =>
  RESULTS.flatMap((r) => r.channels).filter((c) => c.kind === 'email' || c.kind === 'mail').reduce((s, c) => s + c.reach, 0);

export const INSIGHTS = [
  { id: 'i1', title: 'Email and mail reached 9 times more people than social for this story.', detail: 'About 189,000 through email and mail against about 21,000 through social.' },
  { id: 'i2', title: 'Preparers acted within 24 hours. Keep them first.', detail: '5,200 reached against a plan of 4,000; most opens came the first day.' },
  { id: 'i3', title: 'Business owners came in under plan. Add a notice inside Tax Connect business accounts next time.', detail: '48,500 reached against a plan of 60,000. LinkedIn was 30% under plan.' },
];

export const NEXT_STORY = {
  title: 'Up next: eCheck results',
  detail: 'Plan pre-filled from what worked. 4 audiences, email and mail first.',
  facts: '40,231 free eCheck payments · about $780,000 saved (release, May 20, 2026)',
};

export const fmt = (n: number) => n.toLocaleString('en-US');
export const fmtK = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 10_000 ? `${Math.round(n / 1000)}K` : fmt(n));
