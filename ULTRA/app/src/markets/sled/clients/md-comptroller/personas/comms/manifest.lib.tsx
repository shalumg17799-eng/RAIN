/** Declarations split out of manifest.tsx to keep it under 400 lines; behaviour unchanged. */
import chatFlowsJson from '@/data/md-comptroller/comms/chatFlows.json';
import { handoffFlow, handoffFlowKey, handoffRoutes, withAliases } from '@/markets/sled/clients/md-comptroller/flowKit';
import { CHIPS, EXPLORE, RESTART_CHIP } from '@/data/md-comptroller/_shared/story';
import { S_CHIPS, S_EXPLORE } from '@/data/md-comptroller/_shared/warehouse';

/** v2's flows plus v3's, and the hand-off back to Rhea (never rendered). */
export const chatFlows = {
  ...chatFlowsJson,
  [handoffFlowKey('md_comptroller_revops')]: handoffFlow('Rhea'),
} as Record<string, { capability?: string; suggested_chips?: string[]; foundation?: string[] }>;

/** Typed prompts that reach the same beats as the chips. */
export const TYPED = {
  restartAlt: 'Reset the demo',
  campaign: 'Write a campaign post for the Comptroller',
  taxpayer: "Look up a taxpayer's balance",
} as const;

export const CHIP_ROUTES: Record<string, string> = {
  [CHIPS.wins]: 'mdc_wins',
  [CHIPS.figure]: 'mdc_figure',
  [CHIPS.audiences]: 'mdc_audiences',
  [CHIPS.plan]: 'mdc_plan',
  [CHIPS.generate]: 'mdc_package',
  [CHIPS.rewrite]: 'mdc_rewrite',
  [CHIPS.route]: 'mdc_route',
  [CHIPS.nudge]: 'mdc_nudge',
  [CHIPS.approve]: 'mdc_approve',
  [CHIPS.schedule]: 'mdc_schedule',
  [CHIPS.results]: 'mdc_results',
  [RESTART_CHIP]: 'mdc_restart',
  [TYPED.restartAlt]: 'mdc_restart',
  [TYPED.campaign]: 'mdc_campaign',
  [TYPED.taxpayer]: 'mdc_taxpayer',
};

/** Side questions: each label routes to its own off-script turn (no state change). */
export const EXPLORE_ROUTES: Record<string, string> = {
  [EXPLORE.approvalWait]: 'mdc_x_approval_wait',
  [EXPLORE.pipeline]: 'mdc_x_pipeline',
  [EXPLORE.otherWins]: 'mdc_x_other_wins',
  [EXPLORE.whyTaxConnect]: 'mdc_x_why_tax_connect',
  [EXPLORE.oldFigures]: 'mdc_x_old_figures',
  [EXPLORE.trustDashboard]: 'mdc_x_trust_dashboard',
  [EXPLORE.socialOnly]: 'mdc_x_social_only',
  [EXPLORE.preparersFirst]: 'mdc_x_preparers_first',
  [EXPLORE.languages]: 'mdc_x_languages',
  [EXPLORE.whyFlagged]: 'mdc_x_why_flagged',
  [EXPLORE.checks]: 'mdc_x_checks',
  [EXPLORE.whoReviews]: 'mdc_x_who_reviews',
  [EXPLORE.whyAtRisk]: 'mdc_x_why_at_risk',
  [EXPLORE.backup]: 'mdc_x_backup',
  [EXPLORE.marcusChecks]: 'mdc_x_marcus_checks',
  [EXPLORE.danaQueue]: 'mdc_x_dana_queue',
  [EXPLORE.whoReleases]: 'mdc_x_who_releases',
  [EXPLORE.mailerTiming]: 'mdc_x_mailer_timing',
  [EXPLORE.paperFilers]: 'mdc_x_paper_filers',
  [EXPLORE.linkedin]: 'mdc_x_linkedin',
  [EXPLORE.nextStory]: 'mdc_x_next_story',
};

/**
 * Typing a chip label routes to its step in any case, with or without its
 * punctuation (spec §14.2). v2's form keeps apostrophes ("what's in the
 * pipeline"); the shared kit's (`withAliases`) also drops them, so both are
 * added.
 */
export const loose = (t: string) => t.toLowerCase().replace(/[?.!,]/g, '').replace(/\s+/g, ' ').trim();

export const withV2Aliases = (routes: Record<string, string>) => {
  const out: Record<string, string> = withAliases(routes);
  for (const [label, key] of Object.entries(routes)) out[loose(label)] = key;
  return out;
};

/** v3 Act 3 (spec §10 S1–S2): the protection package and its side questions. */
export const V3_ROUTES: Record<string, string> = {
  [S_CHIPS.protection]: 'mdc_s_package',
  [S_CHIPS.sendForApproval]: 'mdc_s_routed',
  // The spec's suggested prompt (§11), typed.
  'Build a scam-awareness package for preparers': 'mdc_s_package',
  [S_EXPLORE.whoNeeds]: 'mdc_s_who_needs',
  [S_EXPLORE.publicRelease]: 'mdc_s_public_release',
  [S_EXPLORE.previewBulletin]: 'mdc_s_preview_bulletin',
  ...handoffRoutes([S_EXPLORE.toRhea]),
};
