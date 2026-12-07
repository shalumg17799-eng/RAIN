/** Ask AI: every chip's words and each view's opening prompts, split from flows.lib1.ts to keep it under 400 lines. */
import type { PersonaKey } from './measures';

// ─── chips ─────────────────────────────────────────────────────────
export const CHIP = {
  raiseSet: 'What should I raise at SET this month?',
  owner: 'Who owns this number, and where does it come from?',
  // Jeff
  offTarget: 'Which measures are off target, and since when?',
  ttdFamily: 'Show Time to Disposition for Family Law.',
  ownerFamily: 'Who owns the Family Law number, and where does it come from?',
  compareCivil: 'Compare courthouses that hear civil cases.',
  krisMoved: 'Which KRIs moved into yellow or red?',
  noteJeff: "Prepare a note for Mina on this month's KRIs.",
  scorecard: 'Open the scorecard',
  traceTtd: 'Trace Time to Disposition',
  civilPair: 'Show Civil clearance beside case age',
  kriPanel: 'Open the KRI panel',
  division: 'Open a division space',
  courthouses: 'Open the courthouse comparison',
  // Nancy
  engagement: 'How did engagement change between the 2024 and 2026 surveys?',
  supervisors: 'Where are supervisors stretched the most?',
  longest: 'Which roles take longest to fill?',
  workforceKris: 'Which workforce KRIs moved into yellow or red?',
  csTraining: 'How far along is customer service training for public-facing staff?',
  noteNancy: 'Prepare a note for Mina on the workforce KRIs.',
  turnoverPair: 'Compare total turnover with regrettable separations',
  workSites: 'Where are the high-risk work locations?',
  // Both
  sendNote: 'Approve and send the note',
  editNote: 'Edit the note',
  // The last turn for both (Oct 23 review): the conversation as a SET presentation.
  deck: 'Create my SET presentation',
  // The CX Director (Oct 30 requirements, steps 2 to 6)
  cxFamily: 'How is Family Law doing for court users?',
  cxLoseTime: 'Where do court users who need an interpreter lose time?',
  cxGap: "What's behind the interpreter gap?",
  cxCantAnswer: "What can't you answer yet?",
  cxShare: 'Share the court user view with HR and Language Access',
  cxApprove: 'Approve and share the note',
  cxIndex: 'Open the Experience Index',
  cxCourtWide: 'How is the experience moving Court-wide?',
  cxVoices: 'Which voice is moving the wrong way?',
  // Nancy (steps 8 to 13)
  retention: 'How is interpreter retention tracking?',
  hrControl: "What can HR control, and what can't it?",
  csFamily: 'Is customer service training reaching Family Law?',
  reply: 'Reply to the CX Director',
  replyApprove: 'Approve and send the reply',
  // Jeff (step 14)
  cxPlan: 'How is the CX program moving the Strategic Plan?',
} as const;

/**
 * The opening prompts. Each answer shows the next chip on the path first with
 * at most two others (Oct 30 requirements), so the opening list is the same
 * three-chip shape: the CX Director's path, then Nancy's (interpreter retention
 * first; "What should I raise at SET this month?" stays, no longer first).
 */
export const STARTERS: Record<PersonaKey, string[]> = {
  cx: [CHIP.cxFamily, CHIP.cxIndex, CHIP.cxCourtWide],
  jeff: [CHIP.raiseSet, CHIP.offTarget, CHIP.ttdFamily, CHIP.owner, CHIP.compareCivil, CHIP.krisMoved, CHIP.noteJeff],
  nancy: [CHIP.retention, CHIP.raiseSet, CHIP.hrControl, CHIP.engagement, CHIP.supervisors, CHIP.longest, CHIP.workforceKris, CHIP.csFamily, CHIP.noteNancy],
};

/** A persona's first opening prompt. */
export const firstStarter = (p: PersonaKey) => STARTERS[p][0];

