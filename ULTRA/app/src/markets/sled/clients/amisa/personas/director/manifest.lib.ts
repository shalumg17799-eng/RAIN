/** Declarations split out of manifest.tsx to keep it under 400 lines; behaviour unchanged. */
import type { ChatFlowConfig } from '@core/types';
import chatFlows from '@/data/amisa/director/chatFlows.json';
import { getDirectorState, markDone, applySweep, keepEverything } from '@/components/school-benchmarks/shared/directorState';
import { saveReport } from '@/components/reports/reportsState';
import { HR_PUBLISHED_VALID, HR_SURVEY } from '@/data/amisa/_shared/constants';

export const flows: ChatFlowConfig = {
  chatFlows: chatFlows as unknown as ChatFlowConfig['chatFlows'],

  /**
   * ONE FLAT NAMESPACE. `resolveFlowKey` never sees the current step, so a label
   * reused with a DIFFERENT destination mis-routes silently. A label reused with
   * the SAME destination is fine — several below do exactly that.
   *
   * Note what is deliberately absent: a bare "Approve", "Publish" or "Apply".
   * The substring rung matches with no word boundary and no length floor, so a
   * short chip label would swallow any free text containing it.
   */
  chipToFlowKey: {
    // Entry points
    'What can the association actually see?': 'director_boundary',
    'Show me who is missing': 'director_participation',
    'How many schools have finished the Human Resources section?': 'director_completion',
    'Review data quality': 'director_quality',
    'Approvals (1 pending)': 'director_approvals',
    'Back to my briefing': 'director_greeting',

    // Approvals — the confirm label differs from the label that opens it.
    'Approve and schedule': 'director_approved',
    'Send it back with a comment': 'director_sent_back',

    // The sweep
    'Why was the salary field flagged?': 'director_narrative_detail',
    'Apply cleaning': 'director_quality_applied',
    'Keep everything': 'director_quality_kept',

    // The benchmark. The full question is the chip, because it is the question
    // Dr. Rhoads actually asked and hearing his own words read back matters
    // more than a tidy label.
    "What is the average teacher salary for a master's degree with 3 years of experience?":
      'director_benchmark',
    'Compare to peers': 'director_peers',
    'Show a school with too few peers': 'director_suppressed',

    // Publishing
    'Draft the school summary': 'director_summary',
    'Publish to participating schools': 'director_publish_confirm',
    'Yes, publish it': 'director_published',
    'Go back': 'director_summary',
    'Save to my reports': 'director_saved',
  },

  askTurnSequence: [
    'director_participation',
    'director_approvals',
    'director_quality',
    'director_quality_applied',
    'director_benchmark',
    'director_peers',
    'director_summary',
    'director_published',
  ],

  signalSequence: ['director_participation', 'director_quality', 'director_approvals'],

  /**
   * Free text that matches nothing should say so. Without this the engine's
   * substring and keyword rungs find a home for almost any input — usually the
   * node he is already on, which reads as the assistant repeating itself rather
   * than admitting it did not understand.
   */
  strictMatch: true,

  /**
   * The briefing describes the day he is actually having.
   *
   * He can take the three items in any order, so every flow that names "what is
   * left" has variants and this picks between them from the progress store.
   * Without it, finishing everything and clicking "Back to my briefing" replays
   * the 6 a.m. message asking him to do it all again.
   */
  resolveFlowKey: (flowKey) => {
    const { done } = getDirectorState();
    const allDone = done.quality && done.approval && done.published;
    if (flowKey === 'director_greeting') {
      if (allDone) return 'director_greeting_clear';
      if (done.quality) return 'director_greeting_quality_done';
      return 'director_greeting';
    }
    if (flowKey === '__default__') {
      return done.quality ? '__default_quality_done__' : '__default__';
    }
    return flowKey;
  },

  /**
   * Record progress when the turn lands, not when a dialog is confirmed.
   *
   * `applySweep` is called here rather than from the card's button for the same
   * reason: "Apply cleaning" is offered both as a chip on the sweep turn and as
   * a confirm inside the card, and a click on the chip would otherwise freeze
   * nothing while the receipt claims it did.
   *
   * Ordering trap this avoids: `resolveFlowKey` runs BEFORE the message is
   * built and `onFlowEnter` after, so marking `quality` done on the applied turn
   * cannot rewrite the very turn announcing it.
   */
  onFlowEnter: (flowKey) => {
    // Two different freezes. `applySweep` keeps his selection; `keepEverything`
    // clears it first, because the turn it belongs to says out loud that
    // nothing was excluded and the receipt below has to agree.
    if (flowKey === 'director_quality_applied') {
      applySweep();
      markDone('quality');
    }
    if (flowKey === 'director_quality_kept') {
      keepEverything();
      markDone('quality');
    }
    if (flowKey === 'director_approved' || flowKey === 'director_sent_back') markDone('approval');
    if (flowKey === 'director_published') markDone('published');
    if (flowKey === 'director_saved') {
      const { summaryTitle, summaryHeadline } = getDirectorState();
      saveReport('amisa_director', {
        key: 'amisa-hr-summary',
        subject: summaryTitle,
        headline: summaryHeadline,
        headlineLabel: 'Headline',
        methodology: `${HR_PUBLISHED_VALID} valid records of ${HR_SURVEY.totalResponses}. ${HR_SURVEY.name}.`,
        author: 'Dereck Rhoads',
        savedAt: 'September 30, 7:41 AM',
        sendLabel: 'Publish to participating schools',
      });
    }
  },
};
