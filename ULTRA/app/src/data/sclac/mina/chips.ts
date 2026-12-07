/**
 * Mina's chip labels (spec §1.10 follow-up options), shared by the manifest,
 * the flows and the tests so a label can never drift between them.
 */
export const SCENES = {
  s1: 'Which KPIs are below target this month?',
  s2: 'What is the loudest pain point in Family Law across all sources in the last three weeks?',
  s3: 'Where is next-step clarity lowest, and what are people saying there?',
  s4: 'Which feedback has no owner yet?',
  s5: 'Do our posted hours and room listings match reality?',
  s6: 'Which data is waiting on access?',
  s7: 'Which KPIs are early warnings for case delay risk?',
  s8: "What can't you answer yet?",
} as const;

/** Shorter forms the spec also uses (follow-ups and §1.11 suggested prompts). */
export const SCENE_ALIASES: Record<string, keyof typeof SCENES> = {
  'What is the loudest pain point in Family Law in the last three weeks?': 's2',
  'Where is next-step clarity lowest?': 's3',
};

export const ACTION_CHIPS = {
  slide: 'Prepare a slide for the SET update',
  email: 'Draft the email to the Family Law lead',
  meeting: 'Schedule a meeting with the Mosk self-help lead',
  ticket: 'Open the ServiceNow ticket',
  note: 'Draft the "you said, we did" note',
  fieldAudit: 'Create a field audit task for Mosk',
  access: 'Request access from IT',
  riskReview: 'Add the pairing to the risk register review',
  roadmap: 'Add the missing sources to the data roadmap',
} as const;

export const SIDE_CHIPS = {
  k05Source: 'Where does next-step clarity come from?',
  trendByCourthouse: 'Show me the trend by courthouse',
  comments: 'Show me the comments',
  compare: 'Compare Mosk to Long Beach',
  audit: 'Show the audit trail',
  failedItems: 'Which items failed most?',
  coverage: 'How much of the index rests on data today?',
  allPairings: 'Show all KPI to KRI pairings',
  kioskOwner: 'Who owns the kiosk data?',
  export: 'Export the registry',
  ownQuestion1: "What's next-step clarity at Long Beach?",
  ownQuestion2: 'How has the feedback review rate trended?',
  restart: 'Start the demo again',
} as const;

/** Paraphrases that reach a scripted scene (the shared matcher tries these after a KPI parse). */
export const MINA_SCENE_PATTERNS: Array<[RegExp, string]> = [
  [/\b(below|under|off|missing|behind) (the )?target|how are we doing|which kpis .*(target)/, 'scl_s1'],
  [/loudest|pain point|biggest complaint|top complaint|what are people (saying|complaining)|theme spike/, 'scl_s2'],
  [/where is .*(lowest|worst)|(lowest|worst) .*(courthouse|where)|which courthouse/, 'scl_s3'],
  [/no owner|unowned|nobody owns|not (been )?reviewed|unreviewed|has no one|without an owner/, 'scl_s4'],
  [/posted hours|room listing|match reality|directory screen|hours .*match/, 'scl_s5'],
  [/waiting on access|access needed|not shared|who controls|need access/, 'scl_s6'],
  [/early warning|leading indicator|case delay/, 'scl_s7'],
  [/can'?t you answer|cannot answer|don'?t you know|edge of (your|the) evidence|what('?s| is) missing|what data .*missing|not collected/, 'scl_s8'],
];
