/**
 * The Corven conversations, walked end to end — every persona on disk.
 *
 * Generalised from the ultra-chat-flows template. manifests.test.ts checks the
 * manifest shape; this checks the demo actually WALKS: every chip routes to a
 * real flow, every offered chip is routed, every declared visual is wired,
 * each golden path reaches its end without looping, and typed probes land
 * where the presenter expects.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { resolveFlowKey as matchInput } from '@core/engine/chatFlowEngine';
import type { PersonaManifest } from '@core/types';
import ldModule from '@/markets/oil-gas/clients/corven/personas/ld-director/manifest';
import idModule from '@/markets/oil-gas/clients/corven/personas/instructional-designer/manifest';
import techModule from '@/markets/oil-gas/clients/corven/personas/technician/manifest';
import { resetTechState, answer, getTechState } from '@/components/workforce-training/technician/techState';
import { closeOverlay, getOverlay } from '@/components/workforce-training/shared/overlayStore';
import { buildRows } from './_shared/approvalMatrix';
import {
  APPROVAL_TIMELINE,
  KNOWLEDGE_CHECK,
  PC9_COURSE_IDS,
  ROUND_1_CHANGE,
  approvalsRequired,
  supervisorsBehind,
} from './_shared/constants';

const resetTech = () => {
  resetTechState();
  closeOverlay();
};
const resetLd = () => {
  closeOverlay();
};
const answerAll = (right: boolean) =>
  KNOWLEDGE_CHECK.forEach((q, i) => answer(i, right ? q.answer : (q.answer + 1) % q.options.length));

type Flow = { ai_message?: string; suggested_chips?: string[]; ui_components_to_render?: unknown[] };

const PERSONAS: Array<{
  name: string;
  manifest: PersonaManifest;
  end: string;
  probes: Array<[string, string]>;
  reset: () => void;
  /** Flows only `resolveFlowKey` can reach: variants of a turn, never a chip target. */
  viaHook?: string[];
  /** What the user does on a turn before clicking on, e.g. answer the questions. */
  act?: (flowKey: string) => void;
}> = [
  {
    name: 'Priya (learning administrator)',
    // Beat 9, the rollout after launch, is where the demo hands over to
    // Marcus. The readiness report is still one chip away from it, but it is
    // no longer on the path the highlighted chips walk.
    manifest: ldModule as unknown as PersonaManifest,
    end: 'ld_tracking',
    probes: [
      // "Completion rate" and "hours trained" share every keyword with the
      // report turn, and the keyword rung breaks ties by file
      // order — so ld_why_outcomes sits second in chatFlows.json on purpose.
      ['What is our training completion rate?', 'ld_why_outcomes'],
      ['How many hours of training did we deliver?', 'ld_why_outcomes'],
      // The greeting is the FIRST key in the file, so it wins every keyword
      // tie. It therefore must not use the words a later turn owns: this
      // probe is what caught "gap" leaking into the briefing copy.
      ['show me the PC-9 gap by region please', 'ld_gap'],
      ['has the PC-9 training been approved?', 'ld_courses_ready'],
      ['ask instructional design for the PC-9 training', 'ld_request'],
      ['asdfgh qwerty', '__default__'],
    ],
    reset: resetLd,
  },
  {
    // The author. Her path ends when the courses are approved and go back to
    // Priya to publish.
    name: 'Elena (instructional designer)',
    manifest: idModule as unknown as PersonaManifest,
    end: 'id_approval_resolved',
    probes: [
      ['review the technician course please', 'id_review'],
      ['send the courses for approval', 'id_submitted'],
      ['what changed in rev D?', 'id_sop_change'],
      ['asdfgh qwerty', '__default__'],
    ],
    reset: resetLd,
  },
  {
    name: 'Marcus (technician)',
    manifest: techModule as unknown as PersonaManifest,
    end: 'tech_scheduled',
    probes: [
      ['why was this assigned to me?', 'tech_why'],
      // Spec section 11: the probes a sceptical audience will type.
      ['can I take this in the LMS', 'tech_lms'],
      ['Can I do this one in the LMS?', 'tech_lms'],
      ['Show it on my phone', 'tech_phone'],
      ['Why is the PC-9 module first?', 'tech_why'],
      ['How long until my high-pressure cert runs out?', 'tech_cert'],
      ['What do I have to do this week?', 'tech_greeting'],
      ['asdfgh qwerty', '__default__'],
    ],
    reset: resetTech,
    viaHook: ['tech_check_retry', 'tech_greeting_passed', 'tech_greeting_scheduled', 'tech_lms_open'],
    // The pass rule is real, so the golden path has to answer the questions.
    act: (flowKey) => {
      if (flowKey === 'tech_check') answerAll(true);
    },
  },
];

describe.each(PERSONAS)('$name conversation integrity', ({ manifest, viaHook = [] }) => {
  const { flows, ui } = manifest;
  const chatFlows = flows.chatFlows as Record<string, Flow>;
  const chipMap = flows.chipToFlowKey;

  it('routes every chip to a flow that exists', () => {
    for (const [chip, key] of Object.entries(chipMap))
      expect(chatFlows[key], `chip "${chip}" routes to missing flow "${key}"`).toBeDefined();
  });

  it('routes every chip any turn offers (and every initial chip)', () => {
    const offered: Array<[string, string]> = ui.initialChips.map((c) => ['initialChips', c]);
    for (const [key, flow] of Object.entries(chatFlows))
      for (const chip of flow.suggested_chips ?? []) offered.push([key, chip]);
    for (const [where, chip] of offered)
      expect(chipMap[chip], `"${where}" offers unrouted chip "${chip}"`).toBeDefined();
  });

  it('gives every flow something to say', () => {
    for (const [key, flow] of Object.entries(chatFlows))
      expect(flow.ai_message?.trim(), `flow "${key}" has no message`).toBeTruthy();
  });

  it('names only real flows in its sequences', () => {
    for (const key of [...flows.askTurnSequence, ...flows.signalSequence])
      expect(chatFlows[key], `sequence names missing flow "${key}"`).toBeDefined();
  });

  it('has a __default__ so unrecognised text never dead-ends', () => {
    expect(chatFlows.__default__).toBeDefined();
  });

  it('reaches every flow from somewhere', () => {
    const reachable = new Set<string>([ui.greetingFlowKey, ...Object.values(chipMap), ...flows.signalSequence]);
    const orphans = Object.keys(chatFlows).filter((k) => !reachable.has(k) && !k.startsWith('__') && !viaHook.includes(k));
    expect(orphans, 'flows nothing can reach').toEqual([]);
  });

  it('keeps hook-only variants out of the chip map', () => {
    for (const key of viaHook) {
      expect(chatFlows[key], `hook-only flow "${key}" is missing`).toBeDefined();
      expect(Object.values(chipMap), `"${key}" should only be reached through resolveFlowKey`).not.toContain(key);
    }
  });

  it('renders something for every flow that declares a visual', () => {
    const unwired = Object.entries(chatFlows)
      .filter(([, f]) => (f.ui_components_to_render ?? []).length > 0)
      .filter(([key]) => manifest.answers!({ flowKey: key }, manifest.signals) == null)
      .map(([key]) => key);
    expect(unwired).toEqual([]);
  });

  it('wires every signal and stat tile to a routed chip', () => {
    for (const chip of Object.values(ui.signalToChip)) expect(chipMap[chip], chip).toBeDefined();
    for (const s of ui.stats) if (s.chipText) expect(chipMap[s.chipText], s.chipText).toBeDefined();
    for (const sig of manifest.signals) expect(ui.signalToChip[sig.id], sig.id).toBeDefined();
  });
});

describe.each(PERSONAS)('$name golden path', ({ manifest, end, reset, act }) => {
  beforeEach(reset);

  it('walks the highlighted chips from the greeting to the end without looping', () => {
    const { flows, ui } = manifest;
    const chatFlows = flows.chatFlows as Record<string, Flow>;
    const visited: string[] = [];
    let key: string | undefined = ui.greetingFlowKey;
    while (key && visited.length < 40) {
      const rendered: string = flows.resolveFlowKey ? flows.resolveFlowKey(key) : key;
      expect(visited, `golden path loops back to "${rendered}": ${visited.join(' → ')}`).not.toContain(rendered);
      visited.push(rendered);
      flows.onFlowEnter?.(rendered);
      act?.(rendered);
      if (rendered === end) break;
      const chip: string | undefined = ui.goldenPathChip[rendered];
      if (!chip) break;
      expect(chatFlows[rendered]?.suggested_chips ?? [], `"${rendered}" highlights "${chip}" but does not offer it`).toContain(chip);
      key = flows.chipToFlowKey[chip];
    }
    expect(visited.at(-1), `golden path stalled: ${visited.join(' → ')}`).toBe(end);
  });
});

describe.each(PERSONAS)('$name free-text probes', ({ manifest, probes }) => {
  it.each(probes)('"%s" lands on %s', (query, expected) => {
    expect(matchInput(manifest.flows, query).flowKey).toBe(expected);
  });
});

describe("Marcus's progress drives which turn he gets", () => {
  const { flows, ui } = techModule as unknown as PersonaManifest;
  const resolve = (key: string) => flows.resolveFlowKey!(key);
  const submit = () => resolve(flows.chipToFlowKey['Submit my knowledge check']);

  beforeEach(resetTech);

  it('does not report a pass until all three answers are right', () => {
    expect(submit(), 'nothing answered').toBe('tech_check_retry');
    answerAll(false);
    expect(submit(), 'all wrong').toBe('tech_check_retry');
    answerAll(true);
    answer(1, (KNOWLEDGE_CHECK[1].answer + 1) % KNOWLEDGE_CHECK[1].options.length);
    expect(submit(), 'two of three').toBe('tech_check_retry');
    answerAll(true);
    expect(submit(), 'three of three').toBe('tech_passed');
  });

  it('offers Submit again on the retry turn, and highlights it', () => {
    const retry = (flows.chatFlows as Record<string, Flow>).tech_check_retry;
    expect(retry.suggested_chips).toContain('Submit my knowledge check');
    expect(ui.goldenPathChip.tech_check_retry).toBe('Submit my knowledge check');
  });

  it('records the pass when the passed turn lands, not before', () => {
    answerAll(true);
    expect(getTechState().passed).toBe(false);
    flows.onFlowEnter!('tech_check_retry');
    expect(getTechState().passed).toBe(false);
    flows.onFlowEnter!('tech_passed');
    expect(getTechState()).toMatchObject({ passed: true, lmsRecorded: true });
  });

  it('greets him with the briefing that matches what is still open', () => {
    expect(resolve('tech_greeting')).toBe('tech_greeting');
    flows.onFlowEnter!('tech_passed');
    expect(resolve('tech_greeting')).toBe('tech_greeting_passed');
    flows.onFlowEnter!('tech_scheduled');
    expect(resolve('tech_greeting')).toBe('tech_greeting_scheduled');
    // A stale variant asked for by name is corrected too.
    expect(resolve('tech_greeting_passed')).toBe('tech_greeting_scheduled');
  });

  it('only says "already on your transcript" once he has passed', () => {
    expect(resolve('tech_lms')).toBe('tech_lms_open');
    flows.onFlowEnter!('tech_passed');
    expect(resolve('tech_lms')).toBe('tech_lms');
    expect(resolve('tech_lms_open')).toBe('tech_lms');
  });

  it('opens the right overlay when an overlay turn lands', () => {
    expect(getOverlay()).toBeNull();
    flows.onFlowEnter!('tech_course');
    expect(getOverlay()).toMatchObject({ kind: 'course', mode: 'learner' });
    flows.onFlowEnter!('tech_lms');
    expect(getOverlay()).toMatchObject({ kind: 'lms', view: 'learner' });
    flows.onFlowEnter!('tech_phone');
    expect(getOverlay()).toMatchObject({ kind: 'phone' });
  });

  it('routes every label a card or an overlay sends into the conversation', () => {
    // MicroModuleCard, CoursePlayer, LmsMock and the dashboard rows send these.
    for (const label of [
      'Start my PC-9 lockout module',
      'Open it as a full course',
      'Show it on my phone',
      'Take the knowledge check',
      'Submit my knowledge check',
      'Renew my high-pressure cert',
      'Why was this assigned to me?',
    ])
      expect(flows.chipToFlowKey[label], label).toBeDefined();
  });
});

describe('the approval board, turn by turn and across personas', () => {
  const { flows, ui } = ldModule as unknown as PersonaManifest;
  const chatFlows = flows.chatFlows as Record<string, Flow>;
  const idFlows = (idModule as unknown as PersonaManifest).flows;
  const idChatFlows = idFlows.chatFlows as Record<string, Flow>;

  /** The board's answer for a turn, as JSON, so a cell's words can be looked for. */
  const board = (m: unknown, flowKey: string) => {
    const specs = (m as PersonaManifest).answers!({ flowKey } as Parameters<NonNullable<PersonaManifest['answers']>>[0], []) ?? [];
    return JSON.stringify(specs.find((s) => JSON.stringify(s).includes('Who approves what')));
  };

  it('draws the board at the stage each turn was posted, in Elena and in Priya', () => {
    const submitted = board(idModule, 'id_submitted');
    expect(submitted).toContain('In review');
    expect(submitted).not.toContain('Changes requested');
    expect(submitted).toContain('"signed":"0 of 3"');

    const round = board(idModule, 'id_approval_round');
    expect(round).toContain('Changes requested');
    expect(round).toContain(ROUND_1_CHANGE.comment);

    for (const [m, key] of [[idModule, 'id_approval_resolved'], [ldModule, 'ld_courses_ready']] as const) {
      const done = board(m, key);
      expect(done, key).not.toContain('Changes requested');
      expect(done, key).not.toMatch(/"(design|sme|final)":"In review"/);
      expect(done, key).toContain('All clear');
    }
  });

  it("shows Priya approved courses even when Elena's conversation was skipped", () => {
    expect(board(ldModule, 'ld_courses_ready')).toContain('All clear');
  });

  it('leaves course building out of Priya and publishing out of Elena', () => {
    for (const label of ['Generate the PC-9 training for every role', 'Send the PC-9 courses for approval'])
      expect(flows.chipToFlowKey[label], label).toBeUndefined();
    expect(Object.keys(idFlows.chipToFlowKey).some((c) => c.toLowerCase().includes('publish'))).toBe(false);
    expect(idFlows.chipToFlowKey['Send the PC-9 courses for approval']).toBe('id_submitted');
  });

  it('has no Film Studio step left in Elena\'s conversation', () => {
    expect(idChatFlows).not.toHaveProperty('id_studio');
    expect(Object.values(idFlows.chipToFlowKey)).not.toContain('id_studio');
    expect(JSON.stringify(idChatFlows).toLowerCase()).not.toContain('film studio');
  });

  /**
   * Each board is a snapshot of its own turn: re-asking an earlier beat draws
   * that beat's board and never repaints a later one.
   */
  it('draws the same board for a turn however often it is asked', () => {
    expect(board(idModule, 'id_approval_round')).toBe(board(idModule, 'id_approval_round'));
    expect(board(ldModule, 'ld_courses_ready')).toBe(board(idModule, 'id_approval_resolved'));
  });

  /**
   * The whole point of the beat. A turn that says a course is live without
   * the chain having run is the thing the October 14 review cut.
   */
  it('has no reachable turn that deploys a course without the approval chain', () => {
    for (const [key, flow] of [...Object.entries(chatFlows), ...Object.entries(idChatFlows)]) {
      const msg = (flow.ai_message ?? '').toLowerCase();
      if (key === 'ld_deployed' || key === 'ld_tracking') continue;
      expect(msg, `${key} announces a deployment`).not.toContain('approved and deployed');
      expect(msg, `${key} announces assignments are live`).not.toContain('assignments are live');
    }
    expect((chatFlows.ld_deployed.ai_message ?? '').toLowerCase()).toContain('published after approval');
  });

  it('keeps the golden beats in askTurnSequence and the secondary turns out of it', () => {
    expect(flows.askTurnSequence).toEqual([
      'ld_gap',
      'ld_nudge',
      'ld_nudge_sent',
      'ld_request',
      'ld_courses_ready',
      'ld_deployed',
      'ld_tracking',
    ]);
    for (const key of ['ld_cliff', 'ld_report', 'ld_why_outcomes'])
      expect(flows.askTurnSequence, key).not.toContain(key);
    expect(idFlows.askTurnSequence).toEqual([
      'id_generated',
      'id_review',
      'id_submitted',
      'id_approval_round',
      'id_approval_resolved',
    ]);
    for (const key of ['id_sop_change', 'id_regenerated'])
      expect(idFlows.askTurnSequence, key).not.toContain(key);
  });

  /**
   * The cells, stage by stage. Parallel review is only true on screen if the
   * SME is still working while the designer is already sending something
   * back, so that is the assertion the beat rests on.
   */
  it('fills the matrix the way the morning actually ran', () => {
    const at = (stage: string) => Object.fromEntries(buildRows(stage).map((r) => [r.id, r]));

    // Submitted: both parallel reviewers start on the same minute.
    const sub = at('submitted');
    expect(Object.keys(sub)).toEqual([...PC9_COURSE_IDS]);
    for (const id of PC9_COURSE_IDS) {
      expect(sub[id].collected, id).toBe(0);
      expect(sub[id].required, id).toBe(approvalsRequired(id));
      expect(sub[id].atRisk, id).toBe(false);
      expect(sub[id].cells.design?.state, id).toBe('inReview');
      expect(sub[id].cells.design?.since, id).toBe(APPROVAL_TIMELINE.submitted);
    }
    // The Crew Supervisor guide needs two signatures, not three.
    expect(sub.supervisor.cells.sme?.state).toBe('notRequired');
    expect(sub.supervisor.required).toBe(2);
    expect(sub.tech.required).toBe(3);

    // Changes: the designer has cleared two and sent one back, and the SME is
    // still working. Nothing is queued behind the change.
    const chg = at('changes');
    expect(chg[ROUND_1_CHANGE.courseId].cells.design?.state).toBe('changes');
    expect(chg[ROUND_1_CHANGE.courseId].cells.design?.at).toBe(APPROVAL_TIMELINE.round1ChangeRequested);
    expect(chg[ROUND_1_CHANGE.courseId].cells.design?.comment).toBe(ROUND_1_CHANGE.comment);
    expect(chg[ROUND_1_CHANGE.courseId].atRisk).toBe(true);
    for (const id of PC9_COURSE_IDS.filter((x) => x !== ROUND_1_CHANGE.courseId)) {
      expect(chg[id].cells.design?.state, id).toBe('approved');
      expect(chg[id].cells.sme?.state, `${id} SME waited for the designer`).toBe('inReview');
      expect(chg[id].collected, id).toBe(1);
      expect(chg[id].atRisk, id).toBe(false);
    }

    // Approved: every row has collected exactly what it required, and each
    // signature carries the minute it landed.
    for (const stage of ['approved', 'published', 'tracking']) {
      const done = at(stage);
      for (const id of PC9_COURSE_IDS) {
        expect(done[id].collected, `${stage} ${id}`).toBe(done[id].required);
        expect(done[id].complete, `${stage} ${id}`).toBe(true);
        expect(done[id].atRisk, `${stage} ${id}`).toBe(false);
        expect(done[id].cells.final?.at, `${stage} ${id}`).toBe(APPROVAL_TIMELINE.round3Cleared);
      }
      expect(done.tech.cells.sme?.at).toBe(APPROVAL_TIMELINE.round2Cleared);
      // The course that came back carries both the comment and the answer.
      expect(done[ROUND_1_CHANGE.courseId].cells.design?.at).toBe(APPROVAL_TIMELINE.round1Cleared);
      expect(done[ROUND_1_CHANGE.courseId].cells.design?.resolution).toContain(APPROVAL_TIMELINE.changeApplied);
    }
  });

  it('keeps the readiness report reachable from the end of the golden path', () => {
    expect(chatFlows.ld_tracking.suggested_chips).toContain('Build the workforce readiness report');
    expect(ui.goldenPathChip.ld_tracking, 'ld_tracking is the end: nothing is highlighted after it').toBeUndefined();
  });

  it('names a specific action on every chip, never a bare Approve or Send', () => {
    for (const chip of [...Object.keys(flows.chipToFlowKey), ...Object.keys(idFlows.chipToFlowKey)]) {
      expect(chip.length, chip).toBeGreaterThan(12);
      expect(['approve', 'send', 'apply', 'publish', 'yes'], chip).not.toContain(chip.toLowerCase());
    }
  });

  // The count lives on the draft card and the chip; the message is the insight.
  it('asks the same number of supervisors in the chip as the card counts', () => {
    const n = supervisorsBehind();
    expect(flows.chipToFlowKey[`Send that message to the ${n} supervisors`]).toBe('ld_nudge_sent');
    expect(chatFlows.ld_nudge.ai_message).toContain('Nothing is sent until you say so');
  });
});
