/**
 * PC-9 Lockout/Tagout for the Field Service Technician: the one fully
 * authored course in the demo. 15 slides, 12 minutes, six lessons.
 *
 * WHAT MARCUS SEES IS THE AFTERNOON COPY. His session follows Priya's morning,
 * so this is version 1.1: rev D is already in (slide 6 and question 2), and
 * slide 10 already carries her edit. Both are fixed, whatever was or was not
 * clicked in her session. The generator's draft of slide 10 is kept on the
 * slide's `flag` so review mode can show what she changed.
 *
 * The step text, the questions and the lesson minutes are not retyped here:
 * they come from `constants.ts`, so the inline module, the knowledge check in
 * the conversation and these slides cannot drift apart.
 *
 * ILLUSTRATIVE. The PC-9, the SOP and every document reference are invented.
 */
import {
  FIELD_VERIFICATION,
  KNOWLEDGE_CHECK,
  LOCKOUT_STEPS,
  MARCUS,
  MARCUS_MISSED_STEP,
  MODULE_LESSONS,
  MODULE_MINUTES,
  MODULE_SKIPPED,
  PASS_MARK,
  SOP,
  SOP_CHANGE,
  VENDOR_COURSE_MINUTES,
} from '../constants';
import type { CourseDefinition, CourseSlide } from './types';
import narrationJson from './pc9LockoutTechNarration.json';

const narration = narrationJson.narration as Record<string, string>;
const say = (id: string) => narration[id] ?? '';

/** 1-based SOP step as a course step. */
const step = (n: number) => ({ n, text: LOCKOUT_STEPS[n - 1] });

const missed = MARCUS_MISSED_STEP; // 4: the accumulator bleed
const skippedMinutes = MODULE_SKIPPED.reduce((s, m) => s + m.minutes, 0);

/** Where the bleed-down animation starts. A drawing aid, not a rating. */
export const GAUGE_START_PSI = 3000;

/** The unit schematic's isolation points, numbered by the SOP step that uses them. */
export const UNIT_HOTSPOTS = [
  { n: 2, label: 'Console', detail: 'Stop the pump here and confirm zero rate. This is also where you run try-out.', x: 34, y: 52 },
  { n: 3, label: 'Valves', detail: 'Suction and discharge. Close both and lock them.', x: 166, y: 52 },
  { n: 4, label: 'Accumulator', detail: 'Bleed to zero and read 0 psi on gauge PG-3. Do this before the cabinet.', x: 34, y: 121 },
  { n: 5, label: 'Disconnect', detail: 'The PC-9 cabinet disconnect. Isolate control power only after PG-3 reads zero.', x: 132, y: 121 },
  { n: 6, label: 'Engine', detail: 'Isolate the engine last of the five.', x: 186, y: 163 },
] as const;

const quizAsk = (lesson: string) => [
  { q: 'Can I change my answer?', a: `Yes. Pick again as often as you like. You need ${PASS_MARK.correct} of ${PASS_MARK.of} to pass, and retries are unlimited.` },
  { q: 'Where was this covered?', a: lesson },
];

const slides: CourseSlide[] = [
  {
    id: 'pc9-s01',
    lesson: 0,
    kind: 'title',
    heading: `PC-9 Lockout/Tagout on your unit, ${MARCUS.unit}`,
    body: [
      `${MODULE_MINUTES} minutes, ${MODULE_LESSONS.length} lessons`,
      `Built from ${SOP.id} rev ${SOP.nextRev} and the ${MARCUS.yard} PC-9`,
      `Starts with the step from ${MARCUS.nearMissDate}`,
    ],
    narration: say('pc9-s01'),
    source: { doc: SOP.id, ref: `rev ${SOP.nextRev}` },
    ask: [
      {
        q: `Why is this only ${MODULE_MINUTES} minutes?`,
        a: `Because it leaves out what you are already rated on: ${MODULE_SKIPPED.map((s) => `${s.title.toLowerCase()}, ${s.minutes} minutes`).join(', and ')}. That is ${skippedMinutes} minutes you do not sit through again. The vendor course that covered all of it was ${VENDOR_COURSE_MINUTES}.`,
      },
      {
        q: 'What was this built from?',
        a: `Three Corven documents: the PC-9 lockout procedure ${SOP.id} at rev ${SOP.nextRev}, chapter 7 of the PC-9 Operator Manual, and the Hazardous Energy Control Standard. Every slide names the paragraph it came from.`,
      },
    ],
  },
  {
    id: 'pc9-s02',
    lesson: 0,
    kind: 'objectives',
    heading: 'Three things you will be able to do',
    body: [
      'Lock out the PC-9 in the right order, with the accumulator bled before control power',
      'Prove zero stored pressure on gauge PG-3',
      'Tag every isolation point and run a clean try-out',
    ],
    narration: say('pc9-s02'),
    source: { doc: 'Course', ref: 'Generated from lessons 1 to 5' },
    ask: [
      {
        q: 'Is there a test at the end?',
        a: `Yes. ${KNOWLEDGE_CHECK.length} questions, and you need all ${PASS_MARK.correct}. You can retry as often as you like, and you can take them here or in the conversation.`,
      },
      {
        q: 'Does this make me rated on the PC-9?',
        a: `Not by itself. Passing makes you pending field verification. Dana watches you run steps ${FIELD_VERIFICATION.steps} on the unit and signs you off, and that is what rates you Proficient.`,
      },
    ],
  },
  {
    id: 'pc9-s03',
    lesson: 1,
    kind: 'sequence',
    heading: 'The step that matters',
    body: [`${MARCUS.nearMissDate}, ${MARCUS.unit}, in the order it happened`],
    steps: [
      { text: 'Pump stopped, both valves closed and locked', tone: 'plain', note: 'Steps 2 and 3' },
      { n: missed + 1, text: LOCKOUT_STEPS[missed], tone: 'bad', note: 'Done first' },
      { n: missed, text: 'Bleed the high-rate accumulator', tone: 'bad', note: 'Done second' },
      { text: 'Residual pressure found on the valve actuators at try-out. Nobody was hurt.', tone: 'found', note: 'Step 8' },
    ],
    callout: 'The right order is the other way round: bleed the accumulator, then isolate control power.',
    narration: say('pc9-s03'),
    source: { doc: MARCUS.nearMissId, ref: 'CES-HSE-STD-009 section 3.1' },
    ask: [
      {
        q: 'Was anyone hurt?',
        a: `No. The pressure that was left was found at try-out, before anyone worked on the unit. It is logged as near-miss ${MARCUS.nearMissId}.`,
      },
      {
        q: 'Why did that order work on the old units?',
        a: 'On the older control units the order did not matter. The PC-9 vents the accumulator through its own control system, so it needs control power to do it.',
      },
    ],
  },
  {
    id: 'pc9-s04',
    lesson: 1,
    kind: 'content',
    heading: 'Why order matters on the PC-9',
    body: [
      'The PC-9 vents the high-rate accumulator through its own control system',
      'With control power off, the accumulator cannot vent',
      'Stored pressure stays on the valve actuators',
    ],
    callout: 'Bleed first. Power second.',
    narration: say('pc9-s04'),
    source: { doc: 'PC-9-OM-07', ref: 'section 7.4' },
    ask: [
      {
        q: 'What is the accumulator?',
        a: 'A vessel that stores hydraulic pressure for the valve actuators. It holds that pressure even when the pump is stopped.',
      },
      {
        q: 'What if I cut control power first by mistake?',
        a: 'The procedure does not cover recovering from that, so I will not guess. Stop, keep everyone clear and call your crew supervisor.',
      },
    ],
  },
  {
    id: 'pc9-s05',
    lesson: 2,
    kind: 'hotspot',
    heading: `Your unit: the five isolation points on ${MARCUS.unit}`,
    body: ['Select each point, in the order you will use them'],
    hotspots: UNIT_HOTSPOTS.map((h) => ({ ...h })),
    narration: say('pc9-s05'),
    source: { doc: 'PC-9-OM-07', ref: `section 7.2, unit ${MARCUS.unit} photo set` },
    ask: [
      { q: 'Where is PG-3?', a: 'On the accumulator skid, point 4 on this drawing. It reads accumulator pressure directly.' },
      {
        q: 'Is this my actual unit?',
        a: `The layout is ${MARCUS.unit} at the ${MARCUS.yard}. The drawing itself is illustrative. In production this slide uses the unit's own photo set.`,
      },
    ],
  },
  {
    id: 'pc9-s06',
    lesson: 3,
    kind: 'gauge',
    heading: 'Bleed the accumulator, read 0 psi on PG-3, then control power',
    steps: [
      { n: missed, text: LOCKOUT_STEPS[missed - 1], tone: 'good', note: 'First' },
      { n: missed + 1, text: LOCKOUT_STEPS[missed], tone: 'good', note: 'Then' },
    ],
    callout: `New in rev ${SOP.nextRev}: confirm 0 psi on PG-3 before you touch the cabinet.`,
    narration: say('pc9-s06'),
    source: { doc: SOP.id, ref: `step ${SOP_CHANGE.step}` },
    revision: 'D',
    ask: [
      {
        q: `What changed in rev ${SOP.nextRev}?`,
        a: `Step ${SOP_CHANGE.step} now ends with a check: confirm 0 psi on gauge PG-3 before isolating control power. It was issued this morning by ${SOP_CHANGE.issuedBy}, after the Bakken near-miss review found that a bleed-down with no gauge check had left residual pressure.`,
      },
      {
        q: 'What if PG-3 will not drop to zero?',
        a: 'Then the accumulator is not bled, and you do not go on to step 5. The procedure says no more than that, so stop and call your crew supervisor.',
      },
    ],
  },
  {
    id: 'pc9-s07',
    lesson: 3,
    kind: 'ordering',
    heading: 'Practice: put steps 3 to 6 in order',
    body: ['Select the steps in the order you would do them on the unit. Not scored.'],
    // Presented out of order; the SOP number is the answer key.
    steps: [step(5), step(3), step(6), step(4)],
    narration: say('pc9-s07'),
    source: { doc: SOP.id, ref: 'steps 3 to 6' },
    ask: [
      { q: 'Does this practice count toward my score?', a: `No. Only the ${KNOWLEDGE_CHECK.length} questions at the end are scored.` },
      {
        q: 'Which of these do people get wrong?',
        a: 'Steps 4 and 5. Both PC-9 near-misses on the Midland yard crew this spring were control power isolated before the accumulator was bled.',
      },
    ],
  },
  {
    id: 'pc9-s08',
    lesson: 4,
    kind: 'sequence',
    heading: `The full ${LOCKOUT_STEPS.length}-step lockout`,
    steps: LOCKOUT_STEPS.map((text, i) => ({
      n: i + 1,
      text,
      tone: i + 1 === missed || i + 1 === missed + 1 ? ('good' as const) : ('plain' as const),
    })),
    narration: say('pc9-s08'),
    source: { doc: SOP.id, ref: `steps 1 to ${LOCKOUT_STEPS.length}` },
    ask: [
      {
        q: 'Which steps does Dana verify?',
        a: `Steps ${FIELD_VERIFICATION.steps}. She watches you bleed the accumulator, read 0 psi on PG-3 and then isolate control power.`,
      },
      { q: 'Who do I notify in step 1?', a: 'Your crew and the treater, before the unit comes down.' },
    ],
  },
  {
    id: 'pc9-s09',
    lesson: 5,
    kind: 'content',
    heading: 'Tag every isolation point, then try-out',
    body: [
      'Your personal lock and tag go on every isolation point: valves, accumulator, cabinet and engine',
      'Try-out: attempt a start from the console',
      'No response means zero energy',
    ],
    callout: 'Locks and tags show what you did. Try-out shows it worked.',
    narration: say('pc9-s09'),
    source: { doc: SOP.id, ref: 'steps 7 to 8' },
    ask: [
      { q: 'Why try a start on a locked-out unit?', a: 'Because it is the proof. If anything is still live, you find out at the console and not with your hands on the unit.' },
      { q: 'Can I share a lock with my crew?', a: 'No. Step 7 is your personal lock and tag, at every isolation point.' },
    ],
  },
  {
    id: 'pc9-s10',
    lesson: 5,
    kind: 'content',
    heading: 'If try-out fails',
    body: [
      'If the console responds, stop work.',
      'Keep everyone clear and call your crew supervisor before anyone attempts the lockout again.',
      'Every isolation point is re-checked before the next try-out.',
    ],
    callout: 'A response at the console means energy is still present somewhere.',
    narration: say('pc9-s10'),
    source: { doc: SOP.id, ref: 'step 8, CES-HSE-STD-009 section 5' },
    flag: {
      reason: 'The SOP says to stop and re-check every isolation point. It does not say who to tell.',
      resolved: 'edited',
      draft: ['If the console responds, stop.', 'Keep everyone clear, re-check each isolation point, and tell your supervisor.'],
    },
    ask: [
      { q: 'Who do I call?', a: `Your crew supervisor. For the ${MARCUS.yard} crew that is Dana Whitfield.` },
      {
        q: 'Can I just restart the sequence?',
        a: 'No. A console response means energy is still present somewhere. Nobody works on the unit, and nobody attempts the lockout again, until your supervisor is there.',
      },
    ],
  },
  {
    id: 'pc9-s11',
    lesson: 5,
    kind: 'summary',
    heading: 'Three things to remember',
    body: [
      'Bleed the accumulator before control power. Always in that order.',
      'Zero means 0 psi on PG-3, not a quiet pump.',
      'Try-out is the proof. If the console responds, stop and call your supervisor.',
    ],
    narration: say('pc9-s11'),
    source: { doc: 'Course', ref: 'Generated from lessons 1 to 5' },
    ask: [
      { q: 'What comes next?', a: `${KNOWLEDGE_CHECK.length} questions. You need all ${PASS_MARK.correct}, and you can retry as often as you like.` },
      { q: 'Can I go back over a lesson?', a: 'Yes. Use Back, the slide dots or the lesson menu. Your place is kept.' },
    ],
  },
  {
    id: 'pc9-s12',
    lesson: 6,
    kind: 'quiz',
    heading: 'Question 1',
    questionIndex: 0,
    narration: say('pc9-s12'),
    source: { doc: 'Knowledge check', ref: 'Generated from lessons 1 to 5' },
    ask: quizAsk('Lesson 3, bleed the accumulator before control power, and lesson 4, the full lockout in order.'),
  },
  {
    id: 'pc9-s13',
    lesson: 6,
    kind: 'quiz',
    heading: 'Question 2',
    questionIndex: 1,
    narration: say('pc9-s13'),
    source: { doc: 'Knowledge check', ref: 'Generated from lessons 1 to 5' },
    revision: 'D',
    ask: quizAsk('Lesson 2, the isolation points on your unit, and lesson 3, where rev D added the PG-3 check.'),
  },
  {
    id: 'pc9-s14',
    lesson: 6,
    kind: 'quiz',
    heading: 'Question 3',
    questionIndex: 2,
    narration: say('pc9-s14'),
    source: { doc: 'Knowledge check', ref: 'Generated from lessons 1 to 5' },
    ask: quizAsk('Lesson 5, tag, then try-out, and what to do when try-out fails.'),
  },
  {
    id: 'pc9-s15',
    lesson: 6,
    kind: 'result',
    heading: 'Your result',
    narration: say('pc9-s15'),
    source: { doc: 'Learning Management System', ref: 'Completion record' },
    ask: [
      {
        q: 'What happens next?',
        a: `Dana verifies steps ${FIELD_VERIFICATION.steps} with you on the unit at the ${FIELD_VERIFICATION.when} safety meeting. After her sign-off you are rated Proficient in the skills matrix.`,
      },
      { q: 'Is this in my LMS record?', a: 'Once you pass, yes. Status, score and time are written to Corven Learning against your name.' },
    ],
  },
];

export const PC9_LOCKOUT_TECH: CourseDefinition = {
  id: 'pc9-lockout-tech',
  title: `PC-9 Lockout/Tagout, ${MARCUS.unit}`,
  version: '1.1',
  sopRevision: 'D',
  minutes: MODULE_MINUTES,
  passMark: PASS_MARK,
  slides,
};

/** Index of the first slide of a lesson (1..6). Lesson 0 is the cover. */
export function firstSlideOfLesson(lesson: number): number {
  const i = slides.findIndex((s) => s.lesson === lesson);
  return i < 0 ? 0 : i;
}

/** The lesson a slide index belongs to. 0 for the title and objectives. */
export function lessonOfSlide(index: number): number {
  return slides[Math.max(0, Math.min(slides.length - 1, index))].lesson;
}

/** Async getter: the seam a generated course would arrive through. */
export async function getCourse(): Promise<CourseDefinition> {
  return PC9_LOCKOUT_TECH;
}
