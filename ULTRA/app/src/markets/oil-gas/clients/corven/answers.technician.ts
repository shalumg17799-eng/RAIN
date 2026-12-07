/**
 * Marcus Bell's answers (field technician), drawn with shared blocks: why the
 * module was assigned, where his PC-9 rating stands after the check, and the
 * tailored cert renewal. The course, the course launcher, the knowledge check
 * and the LMS record stay custom cards: each is interactive.
 */
import type { ContractSpec } from '@core/contract/spec';
import {
  CERT,
  CERT_RENEWAL,
  DANA,
  FIELD_VERIFICATION,
  MARCUS,
  MARCUS_OVERDUE,
  MODULE_MINUTES,
  MODULE_SKIPPED,
  VENDOR_COURSE_MINUTES,
} from '@/data/corven/_shared/constants';
import { LMS_RECORD, PASSED_LABEL } from '@/data/corven/_shared/training';
import { callout, card, grid, muted, asOf, stat, table } from '@/markets/oil-gas/clients/corven/answers';

/** His evidence trail: the four records that put this module in front of him. */
export function whyAssigned(): ContractSpec {
  const saved = MODULE_SKIPPED.reduce((s, m) => s + m.minutes, 0);
  return card('Why this was assigned', 'Four records, one gap', [
    table(
      'The records behind the assignment',
      [
        { key: 'system', label: 'Record' },
        { key: 'finding', label: 'What it shows' },
      ],
      [
        { system: 'Skills matrix', finding: 'PC-9 control system: required for your role, never rated' },
        { system: 'HSE', finding: `${MARCUS.nearMissId}, ${MARCUS.nearMissDate}: control power isolated before the accumulator was bled` },
        {
          system: 'Field data',
          finding: `${MARCUS.pc9Reworked} of ${MARCUS.pc9Jobs} PC-9 jobs reworked · crew average 1 in ${MARCUS.crewReworkOneIn}`,
        },
        { system: 'LMS', finding: `${CERT.name} expires ${MARCUS.certExpires} · ${MARCUS_OVERDUE.length} courses overdue` },
      ],
    ),
    callout(
      'What it leaves out',
      `${MODULE_SKIPPED.map((s, i) => (i === 0 ? s.title : s.title.toLowerCase())).join(' and ')}: ${saved} minutes you're already rated on. ${MODULE_MINUTES} minutes instead of the ${VENDOR_COURSE_MINUTES}-minute vendor course.`,
      'info',
    ),
    asOf('Today, 5:30 AM'),
  ]);
}

/** After the check: where the PC-9 rating stands, what was written to the LMS, and the overdue list it cleared. */
export function passed(): ContractSpec {
  return card('PC-9 lockout · your progress', `${PASSED_LABEL}. Next: field verification`, [
    table(
      'Your path to Proficient',
      [
        { key: 'step', label: 'Step' },
        { key: 'state', label: 'Status', kind: 'status', toneKey: 'tone' },
      ],
      [
        { step: `${MODULE_MINUTES}-minute module`, state: 'Done', tone: 'good' },
        { step: `Knowledge check · ${PASSED_LABEL}`, state: 'Done', tone: 'good' },
        { step: `Field verification with Dana · ${FIELD_VERIFICATION.short}`, state: 'Next', tone: 'info' },
        { step: 'Rated Proficient', state: 'To do', tone: 'neutral' },
      ],
      { highlightRows: [2] },
    ),
    callout(
      'Written to the LMS',
      `${LMS_RECORD.status[0].toUpperCase()}${LMS_RECORD.status.slice(1)}, score ${LMS_RECORD.score}, ${LMS_RECORD.minutes} minutes, ${LMS_RECORD.date}.`,
      'good',
    ),
    table(
      'Overdue',
      [
        { key: 'course', label: 'Course' },
        { key: 'state', label: 'Status', kind: 'status', toneKey: 'tone' },
      ],
      MARCUS_OVERDUE.map((c, i) => ({
        course: `${c.title} · ${c.minutes} min`,
        state: i === 0 ? 'Cleared' : `Due since ${c.dueSince}`,
        tone: i === 0 ? 'good' : 'warning',
      })),
      { titled: true },
    ),
    asOf('Just now'),
  ]);
}

/** The tailored cert renewal (`plan`), and the same plan once it is on his calendar (`scheduled`). */
export function certRenewal(variant: 'plan' | 'scheduled' = 'plan'): ContractSpec {
  const scheduled = variant === 'scheduled';
  return card(
    scheduled ? 'Added to your calendar' : `${CERT.name} · expires ${MARCUS.certExpires}`,
    `${CERT_RENEWAL.tailoredMinutes}-minute renewal instead of ${CERT_RENEWAL.standardMinutes}`,
    [
      muted(CERT_RENEWAL.creditedNote),
      muted('Certification of record, tracked in the LMS.'),
      table(
        'Renewal time',
        [
          { key: 'plan', label: 'Plan' },
          { key: 'minutes', label: 'Minutes', kind: 'bar', max: CERT_RENEWAL.standardMinutes },
        ],
        [
          { plan: 'Standard', minutes: CERT_RENEWAL.standardMinutes },
          { plan: 'Yours', minutes: CERT_RENEWAL.tailoredMinutes },
        ],
        { highlightRows: [1] },
      ),
      table(
        'Lessons',
        [
          { key: 'lesson', label: 'Lesson' },
          { key: 'when', label: 'When' },
          { key: 'minutes', label: 'Minutes', align: 'right' },
          ...(scheduled ? [{ key: 'state', label: 'Calendar', kind: 'status', toneKey: 'tone' }] : []),
        ],
        CERT_RENEWAL.lessons.map((l) => ({ lesson: l.title, when: `Mon ${l.date}`, minutes: l.minutes, state: 'Scheduled', tone: 'good' })),
        { titled: true },
      ),
      grid(
        [
          stat('Practical', CERT_RENEWAL.practicalDate, { caption: `with Dana Whitfield, ${DANA.yard}`, icon: 'user-check' }),
          scheduled
            ? stat('Reminders', 'On your phone', { caption: 'the morning of each', icon: 'calendar' })
            : stat('Finishes', `${CERT_RENEWAL.daysBeforeExpiry} days`, { caption: 'before expiry', icon: 'calendar-clock' }),
        ],
        2,
      ),
      asOf(scheduled ? 'Just now' : 'Today, 4:10 AM'),
    ],
  );
}
