/** Declarations split out of story.ts to keep it under 400 lines; behaviour unchanged. */
import type { PipelineCard } from './story.lib1';
import { PIPELINE_BASE } from './story.lib1';
import { PIECES } from './story.lib2';

/** The five phase counts for the demo state. Pure, so it is tested directly. */
export function pipelineCards(s: Record<string, boolean>): PipelineCard[] {
  const B = PIPELINE_BASE;
  const tc = PIECES.length; // the 7 Tax Connect pieces
  // Tax Connect pieces still waiting on someone, by board moment.
  // Two weeks later (measured) every piece has cleared review and published.
  const inReview = !s.routed || s.measured ? 0 : s.phoneApproved ? 3 : s.stellaApproved ? 4 : tc;
  const approvedTc = tc - inReview;

  const gather = B.gather - (s.planBuilt ? 1 : 0);
  const create = B.create + (s.planBuilt && !s.routed ? tc : 0);
  const approve = B.approve + inReview;
  // Approved pieces wait here, with or without a release slot yet.
  const scheduled = B.scheduled + (s.routed && !s.measured ? approvedTc : 0);
  const published = B.published + (s.measured ? tc : 0);

  return [
    {
      id: 'gather',
      label: 'Wins awaiting a story',
      value: gather,
      note: s.planBuilt ? 'Tax Connect moved to drafting' : 'No story in 90 days',
      good: !!s.planBuilt,
    },
    {
      id: 'create',
      label: 'Pieces being created',
      value: create,
      note: s.packaged && !s.rewriteAccepted && !s.routed ? '1 flagged for a rewrite' : 'Sourced and on brand',
      good: !(s.packaged && !s.rewriteAccepted && !s.routed),
    },
    {
      id: 'approve',
      label: 'Awaiting approval',
      value: approve,
      note: s.phoneApproved ? 'Projected all clear 4:15 PM' : s.routed ? '1 at risk of missing its slot' : `Incl. ${B.approve} sent back for rewrites`,
      good: !!s.phoneApproved,
    },
    {
      id: 'scheduled',
      label: 'Approved, ready to release',
      value: scheduled,
      note: s.scheduled ? 'Slots set; a person releases each' : 'A person releases each one',
      good: true,
    },
    {
      id: 'published',
      label: 'Published, last 30 days',
      value: published,
      note: s.measured ? 'Tax Connect reached all 4 audiences' : 'Web, email, social, and mail',
      good: true,
    },
  ];
}
