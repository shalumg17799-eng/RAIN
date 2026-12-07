/** Declarations split out of story.ts to keep it under 400 lines; behaviour unchanged. */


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
export const CHIPS = {
  wins: 'Show me our recent wins',
  figure: 'Check the mismatched figure',
  audiences: 'Who needs to hear about Tax Connect, and where?',
  plan: 'Build the plan',
  generate: 'Generate the package',
  rewrite: 'Accept the rewrite',
  route: 'Send for approval',
  nudge: 'Nudge Marcus',
  approve: 'Approve my 7 pieces',
  schedule: 'Schedule to channels',
  results: 'How did Tax Connect land?',
} as const;

/** The golden path, in click order. */
export const CHIP_SEQUENCE = [
  CHIPS.wins,
  CHIPS.figure,
  CHIPS.audiences,
  CHIPS.plan,
  CHIPS.generate,
  CHIPS.rewrite,
  CHIPS.route,
  CHIPS.nudge,
  CHIPS.approve,
  CHIPS.schedule,
  CHIPS.results,
] as const;

export const RESTART_CHIP = 'Start the demo again';

/**
 * Side questions, offered after the golden chip on each turn so a viewer can
 * explore off the script. Each answers from this file's figures, changes no
 * demo state, and offers the golden path's next chip first, so the highlight
 * picks up where the presenter left it.
 */
export const EXPLORE = {
  approvalWait: 'Why did approvals take so long last quarter?',
  pipeline: "What's in the pipeline right now?",
  otherWins: 'Tell me about the other untold wins',
  whyTaxConnect: 'Why lead with Tax Connect?',
  oldFigures: 'Which materials quote the old figures?',
  trustDashboard: 'Why trust the dashboard number?',
  socialOnly: 'Why not just post on social?',
  preparersFirst: 'Why do preparers go first?',
  languages: 'Which languages will the pieces be in?',
  whyFlagged: 'Why was the one-pager flagged?',
  checks: 'What do the checks look for?',
  whoReviews: 'Who reviews which piece?',
  whyAtRisk: 'Why is the bulletin at risk?',
  backup: 'Can someone else review the bulletin?',
  marcusChecks: 'What does Marcus need to check?',
  danaQueue: "What's still waiting on Dana?",
  whoReleases: 'Who releases each piece?',
  mailerTiming: 'Why is the mailer timed to Thursday?',
  paperFilers: 'Did the mailer reach paper filers?',
  linkedin: 'Why did LinkedIn come in under plan?',
  nextStory: "What's the next story?",
} as const;

// ─── Content pipeline cards (illustrative) ──────────────────────────────────
//
// Below the priority signals: how many items sit in each phase right now,
// across ALL stories in flight (Tax Connect plus the office's other work).
// The phases are not a one-way track: pieces go back from review to drafting
// when a rewrite is needed, and stories return to Gather when a figure changes,
// so these are counts, not a progress bar.
export type PhaseId = 'gather' | 'create' | 'approve' | 'scheduled' | 'published';

/** Items in each phase from the office's other stories (illustrative). */
export const PIPELINE_BASE: Record<PhaseId, number> = {
  gather: 3, // wins with a record but no story (signal 1)
  create: 4, // pieces in drafting for other stories
  approve: 2, // last week's 2 drafts, sent back for rewrites
  scheduled: 3, // approved pieces waiting for, or holding, a release slot
  published: 9, // pieces published in the last 30 days
};

export interface PipelineCard {
  id: PhaseId;
  label: string;
  value: number;
  note: string;
  /** Green note when true, amber when false. */
  good: boolean;
}

// ─── Turn 1: recent wins (real, sourced) ────────────────────────────────────
export interface RecentWin {
  id: string;
  title: string;
  /** The headline reach figure, as the card shows it. */
  stat: string;
  statLabel: string;
  detail: string;
  /** Source id from SOURCES, or a free label for a real source without a URL. */
  source: string;
  asOf: string;
  /** No published story in 90 days (signal 1). */
  untold: boolean;
}

export const RECENT_WINS: RecentWin[] = [
  {
    id: 'tax-connect',
    title: 'Tax Connect for individuals',
    stat: '3M+',
    statLabel: 'individual filers',
    detail: 'Live for every individual filer since September 1, 2026, after more than 4 billion records moved off a 30-plus-year-old mainframe.',
    source: 'budgetTestimony',
    asOf: 'Sep 1, 2026',
    untold: true,
  },
  {
    id: 'mycomconnect',
    title: 'MyCOMConnect',
    stat: '800,000+',
    statLabel: 'taxpayer contacts',
    detail: 'One front door for taxpayer questions, with most resolved at first contact.',
    source: 'stateOfAgency',
    asOf: 'Since Feb 2025',
    untold: true,
  },
  {
    id: 'unclaimed',
    title: 'Unclaimed property',
    stat: '$121M+',
    statLabel: 'returned in FY 2025',
    detail: 'Money returned to Marylanders and businesses who were owed it.',
    source: 'stateOfAgency',
    asOf: 'FY 2025',
    untold: false,
  },
  {
    id: 'echeck',
    title: 'Free eCheck payments',
    stat: '40,231',
    statLabel: 'payments',
    detail: 'About $780,000 saved in card fees since the free eCheck option launched.',
    source: 'release2026May',
    asOf: 'May 20, 2026',
    untold: true,
  },
  {
    id: 'website',
    title: 'Website redesign',
    stat: '3',
    statLabel: 'languages',
    detail: 'Filing guides in English, Spanish, and Chinese on a rebuilt, accessible site.',
    source: 'taxHub',
    asOf: 'Mar 2025 relaunch',
    untold: false,
  },
];

// ─── Turn 2: the figure (v2 values) ─────────────────────────────────────────
export const FIGURE = {
  label: 'Tax Connect business accounts',
  current: 164_318,
  currentLabel: '164,318',
  asOf: 'Oct 11, 2026',
  sourceLabel: 'Tax Connect program dashboard',
  updatedBy: 'Stella R.',
  rows: [
    {
      id: 'public',
      where: 'Public web page',
      value: 'Nearly 5,000',
      asOf: 'Launch day, Feb 2024',
      note: 'A launch-day count still quoted as current',
      real: true,
      systemOfRecord: false,
    },
    {
      id: 'deck',
      where: 'Legislative briefing deck',
      value: 'More than 150,000',
      asOf: 'Jun 30, 2026',
      note: 'One quarter behind',
      real: false,
      systemOfRecord: false,
    },
    {
      id: 'dashboard',
      where: 'Tax Connect program dashboard',
      value: '164,318',
      asOf: 'Oct 11, 2026',
      note: 'System of record',
      real: false,
      systemOfRecord: true,
    },
  ],
} as const;

// ─── Turn 3: the four audiences (spec §5.1) ─────────────────────────────────
export type AudienceId = 'preparers' | 'business' | 'families' | 'legislators';

export interface AudienceChannel {
  label: string;
  /** One line on why it ranks where it does — shown on hover. */
  reason: string;
}

export interface Audience {
  id: AudienceId;
  label: string;
  short: string;
  cares: string;
  channels: AudienceChannel[];
  timing: string;
  /** Order in the release plan (1 = first). */
  order: number;
  /** Audience size, as the row states it. */
  size: string;
  sizeReal: boolean;
  /** Planned reach for this story (illustrative). */
  planned: number;
}

/** Display order on the plan: the widest audience first. Release order is `order`. */
export const AUDIENCES: Audience[] = [
  {
    id: 'families',
    label: 'Individual filers and families',
    short: 'Filers and families',
    cares: 'A new free account, a free way to pay, and nothing to fear if they file on paper.',
    channels: [
      { label: 'Citizen email', reason: 'Reaches filers who already gave us an address, and drove the most sign-ups last season.' },
      { label: 'Web article', reason: 'Where every search, link, and post lands. It holds the full story.' },
      { label: 'Facebook and Instagram, with video', reason: 'The largest share of our followers, and video is what they share.' },
      { label: 'Postal mailer', reason: 'The only channel that reaches people who still file on paper.' },
    ],
    timing: 'Before filing season opens',
    order: 3,
    size: '3M+ filers · 65,705 paper returns',
    sizeReal: true,
    planned: 400_000,
  },
  {
    id: 'business',
    label: 'Business owners',
    short: 'Business owners',
    cares: 'Faster filing and a real-time balance.',
    channels: [
      { label: 'Business email segment', reason: 'Every Tax Connect business account has an email on file.' },
      { label: 'LinkedIn', reason: 'Where owners and their finance staff follow the agency.' },
      { label: 'Web article', reason: 'The page every business link points to.' },
    ],
    timing: 'Week 1',
    order: 2,
    size: '164,318 business accounts',
    sizeReal: false,
    planned: 60_000,
  },
  {
    id: 'preparers',
    label: 'Tax preparers',
    short: 'Tax preparers',
    cares: 'The details first, so they can advise their clients.',
    channels: [
      { label: 'Preparer bulletin', reason: 'Practitioners read the bulletin before anything public goes out.' },
      { label: 'LinkedIn', reason: 'Preparers share agency posts with their own clients.' },
    ],
    timing: 'First, ahead of everyone',
    order: 1,
    size: '4,000 practitioners',
    sizeReal: false,
    planned: 4_000,
  },
  {
    id: 'legislators',
    label: 'Legislators',
    short: 'Legislators',
    cares: 'What it means for the people in their district.',
    channels: [{ label: 'One-pager through the legislative liaison', reason: 'Members hear from the agency through its liaison, not a mailing list.' }],
    timing: 'Before session',
    order: 4,
    size: '188 members',
    sizeReal: true,
    planned: 188,
  },
];

export const audience = (id: AudienceId): Audience => AUDIENCES.find((a) => a.id === id)!;

/** "Why social alone isn't enough" — both values real. */
export const REACH_COMPARE = {
  social: 34_000,
  socialLabel: '34K',
  socialDetail: 'Social followers across 6 platforms',
  filers: 3_000_000,
  filersLabel: '3M+',
  filersDetail: 'Tax Connect individual filers',
  sharePct: 1,
};

/** Social followers by platform (real; captured Oct 11, 2026). */
export const SOCIAL_FOLLOWERS = [
  { platform: 'Facebook', followers: '18K' },
  { platform: 'LinkedIn', followers: '6.1K' },
  { platform: 'Instagram', followers: '4.2K' },
  { platform: 'X', followers: '3.7K' },
  { platform: 'YouTube', followers: '1.27K' },
  { platform: 'Threads', followers: '549' },
];

// ─── Turn 4: the seven pieces (spec §5.2 and §11) ───────────────────────────
export type AssetId = 'article' | 'video' | 'social' | 'email' | 'mailer' | 'bulletin' | 'onepager';

export const ASSET_BASE = '/md-comptroller/v2';

export interface AssetFile {
  label: string;
  file: string;
}
