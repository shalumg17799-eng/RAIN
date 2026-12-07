/**
 * Elena Marsh's answers (instructional designer), drawn with shared blocks:
 * the generated role variants, where each lesson came from, and the knowledge
 * check as a reviewer reads it. The request, its strip and the approval board
 * are in `./answers`; the course preview and the live SOP comparison stay
 * custom cards.
 */
import type { ContractSpec } from '@core/contract/spec';
import {
  APPROVAL_TIMELINE,
  COURSE_REQUESTS,
  KNOWLEDGE_CHECK,
  MODULE_LESSONS,
  MODULE_MINUTES,
  PASS_MARK,
  PC9_GENERATION,
  PC9_SOURCE_DOCS,
  PC9_VARIANTS,
  pc9AssignmentTotal,
} from '@/data/corven/_shared/constants';
import { card, grid, muted, asOf, stat, table } from '@/markets/oil-gas/clients/corven/answers';

const GENERATED = `Generated today, ${APPROVAL_TIMELINE.generated}`;

/** The generated PC-9 training, one row per role. Not a receipt: nothing is assigned until it is approved. */
export function trainingVariants(): ContractSpec {
  return card(`Generated in ${PC9_GENERATION.minutes} minutes · ready for your review`, 'PC-9 Lockout/Tagout — role variants', [
    muted(
      `Requested by Priya Raman at ${COURSE_REQUESTS.pc9.sentAt}. Built from ${PC9_SOURCE_DOCS.length} Corven documents, where the traditional route is ${PC9_GENERATION.legacyWeeks} of authoring per topic.`,
    ),
    table(
      'One course per role',
      [
        { key: 'role', label: 'Role', subKey: 'detail' },
        { key: 'format', label: 'Format' },
        { key: 'minutes', label: 'Minutes', align: 'right' },
        { key: 'audience', label: 'People', align: 'right' },
      ],
      PC9_VARIANTS.map((v) => ({ role: v.role, detail: v.detail, format: v.format, minutes: v.minutes, audience: v.audience })),
    ),
    table(
      'Built from',
      [
        { key: 'id', label: 'Document' },
        { key: 'title', label: 'Title' },
      ],
      PC9_SOURCE_DOCS.map((d) => ({ id: d.id, title: d.title })),
      { titled: true },
    ),
    grid([
      stat('Assigned to', `${pc9AssignmentTotal()} people`, { icon: 'users' }),
      stat('Tailored', 'Per person', { caption: 'skips what each person is rated on', icon: 'sparkles' }),
      stat('Status', 'Not assigned', { caption: 'until it is approved', icon: 'clock' }),
    ]),
    muted('AI-generated from Corven’s own documents. Reviewed and approved by a person before anyone is assigned it.'),
    asOf(GENERATED),
  ]);
}

/** Where each lesson of the technician module came from: the link the update loop runs on. */
export function sourceTrace(): ContractSpec {
  return card('Field Service Technician variant · source trace', `${MODULE_MINUTES}-minute module, ${MODULE_LESSONS.length} lessons`, [
    table(
      'Each lesson and the paragraph it was written from',
      [
        { key: 'lesson', label: 'Lesson', subKey: 'note' },
        { key: 'source', label: 'Source' },
        { key: 'minutes', label: 'Minutes', align: 'right' },
      ],
      MODULE_LESSONS.map((l, i) => ({ lesson: `${i + 1}. ${l.title}`, note: l.note, source: l.source, minutes: l.minutes })),
    ),
    muted('When a source paragraph is revised, only the lessons that cite it are regenerated.'),
    asOf(GENERATED),
  ]);
}

/** The knowledge check as a reviewer reads it: each question, the right answer and what the learner is told. */
export function reviewerCheck(): ContractSpec {
  return card(
    `Knowledge check · ${KNOWLEDGE_CHECK.length} questions · reviewer view`,
    'The questions, with the answers you are approving',
    [
      muted(
        `Lockout is a critical task, so the pass mark is ${PASS_MARK.correct} of ${PASS_MARK.of} with ${PASS_MARK.retries} retries. A pass still waits on field verification before anyone is rated Proficient.`,
      ),
      table(
        'Questions, correct answers and the explanation each learner gets',
        [
          { key: 'question', label: 'Question', subKey: 'others' },
          { key: 'answer', label: 'Correct answer', kind: 'status', toneKey: 'answerTone' },
          { key: 'why', label: 'They are told' },
        ],
        KNOWLEDGE_CHECK.map((q, i) => ({
          question: `${i + 1}. ${q.q}`,
          others: `Other options: ${q.options.filter((_, oi) => oi !== q.answer).join(' · ')}`,
          answer: q.options[q.answer],
          answerTone: 'good',
          why: q.why,
        })),
      ),
      asOf(GENERATED),
    ],
  );
}
