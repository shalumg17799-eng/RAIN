/**
 * Corven Energy — the story's arithmetic, pinned.
 *
 * One PC-9 rollout read at three altitudes only works if the altitudes agree:
 * Marcus is one of Dana's 5, Dana's 5 are inside Priya's 214, and every figure
 * a chat turn quotes is the figure its card computes. Chat prose cannot import
 * constants, so each number in prose is a duplicate — this file is what makes
 * changing a constant fail loudly instead of leaving the old number on screen.
 *
 * The reconciliations themselves are listed in `_shared/constants.ts`.
 */
import { describe, it, expect } from 'vitest';
import ldFlows from './ld-director/chatFlows.json';
import idFlows from './instructional-designer/chatFlows.json';
import techFlows from './technician/chatFlows.json';
import ldSignals from './ld-director/signals.json';
import idSignals from './instructional-designer/signals.json';
import techSignals from './technician/signals.json';
import dataSources from './_shared/dataSources.json';
import {
  COMPANY,
  REGIONS,
  coveragePct,
  pc9Totals,
  lowestCoverageRegions,
  PC9_VARIANTS,
  pc9AssignmentTotal,
  waveTechs,
  projectedCoverageAfterWave,
  CERT_CLIFF,
  certCliffTotal,
  CLIFF_AND_GAP_OVERLAP,
  SOP_CHANGE,
  untouchedByRevD,
  CREW,
  crewGap,
  CREW_NEAR_MISSES,
  MARCUS,
  MODULE_LESSONS,
  MODULE_MINUTES,
  MODULE_SKIPPED,
  VENDOR_COURSE_MINUTES,
  LOCKOUT_STEPS,
  KNOWLEDGE_CHECK,
  CERT_RENEWAL,
  REV_D_LESSON,
  REV_D_QUESTION,
  DEMO_TODAY,
  DEMO_TODAY_LABEL,
  DEMO_TODAY_DATE,
  DEMO_TODAY_PHONE,
  MARCUS_OVERDUE,
  MODULE_DUE,
  PASS_MARK,
  daysFromToday,
  GAP_BY_DEPARTMENT,
  departmentGapTotal,
  TOP_CREWS,
  topCrewsGap,
  CREW_SUPERVISORS,
  SUPERVISORS_BEHIND_BY_REGION,
  supervisorsBehind,
  regionGap,
  APPROVAL_CHAIN,
  APPROVAL_TIMELINE,
  APPROVAL_PROJECTION,
  APPROVAL_ELAPSED,
  elapsedLabel,
  minutesBetween,
  COURSE_REQUESTS,
  REQUEST_STEPS,
  APPROVERS,
  APPROVER_GROUPS,
  APPROVER_REASONS,
  COURSE_REVIEWS,
  approvalsRequired,
  approverColumns,
  approverQueueDepth,
  requiresApprover,
  reviewReason,
  PC9_GENERATION,
  ROUND_1_CHANGE,
  PC9_COURSE_IDS,
  ROLLOUT_GROUPS,
  rolloutTotals,
  coverageWithCompleted,
  techniciansCompleted,
  WAVE_1_NOT_STARTED,
} from './_shared/constants';
import {
  MARCUS_COMPLETED,
  MARCUS_REQUIRED,
  SCORM_PACKAGES,
  LMS_RECORD,
  TRAINING_IDS,
  byDueDate,
  marcusSummary,
  marcusTraining,
  techPackage,
  untailoredMinutes,
} from './_shared/training';
import { PC9_LOCKOUT_TECH, firstSlideOfLesson, lessonOfSlide } from './_shared/courses/pc9LockoutTech';
import narrationJson from './_shared/courses/pc9LockoutTechNarration.json';

type Flow = { ai_message?: string; data_sources_used?: string[] };
const all = { ...ldFlows, ...idFlows, ...techFlows } as Record<string, Flow>;
const text = (key: string) => (all[key]?.ai_message ?? '').replace(/\*\*/g, '');

describe('the PC-9 fleet reconciles', () => {
  const t = pc9Totals();

  it('612 on PC-9 fleets = 398 trained + 214 with the gap, 65% covered', () => {
    expect(t.techs).toBe(612);
    expect(t.gap).toBe(214);
    expect(t.trained).toBe(398);
    expect(t.coverage).toBe(65);
  });

  it('holds 7 of 11 near-misses in the two lowest-coverage regions', () => {
    expect(t.nearMisses).toBe(11);
    const low = lowestCoverageRegions(2);
    expect(low.nearMisses).toBe(7);
    expect(low.regions.map((r) => r.id).sort()).toEqual(['bakken', 'permian']);
  });

  // The message is the insight and the region card is the proof, so the
  // message names only what the card's table and callout show.
  it('states the insight the region card proves', () => {
    const byId = Object.fromEntries(REGIONS.map((r) => [r.id, coveragePct(r)]));
    expect(byId).toMatchObject({ bakken: 54, permian: 58, gulf_coast: 83 });
    const gap = text('ld_gap');
    for (const s of ['Bakken', 'Permian Basin', `${lowestCoverageRegions(2).nearMisses} of the ${t.nearMisses}`])
      expect(gap).toContain(s);
  });

  it('splits the 214 into the two waves and projects coverage from them', () => {
    expect(waveTechs(1)).toBe(115);
    expect(waveTechs(2)).toBe(99);
    expect(waveTechs(1) + waveTechs(2)).toBe(t.gap);
    expect(projectedCoverageAfterWave(1)).toBe(84);
    expect(projectedCoverageAfterWave(2)).toBe(100);
  });

  it('assigns the PC-9 variants to 289 people, 214 of them technicians', () => {
    expect(pc9AssignmentTotal()).toBe(289);
    expect(PC9_VARIANTS.find((v) => v.id === 'tech')!.audience).toBe(t.gap);
  });
});

describe('the certification cliff reconciles', () => {
  it('438 = 121 + 187 + 130', () => {
    expect(certCliffTotal()).toBe(438);
    expect(CERT_CLIFF.reduce((n, m) => n + m.count, 0)).toBe(certCliffTotal());
    expect(CLIFF_AND_GAP_OVERLAP).toBeLessThanOrEqual(pc9Totals().gap);
  });
});

describe('the SOP revision touches only who it should', () => {
  it('re-flagged + no action = the trained 398; plus the gap = the fleet; plus untouched = the company', () => {
    const t = pc9Totals();
    expect(SOP_CHANGE.reflagged + SOP_CHANGE.noAction).toBe(t.trained);
    expect(SOP_CHANGE.reflagged + SOP_CHANGE.noAction + t.gap).toBe(t.techs);
    expect(t.techs + untouchedByRevD()).toBe(COMPANY.employees);
    expect(untouchedByRevD()).toBe(15_388);
  });

  it('leaves which lessons changed to the live comparison', () => {
    const s = text('id_sop_change');
    const r = text('id_regenerated');
    // Which lessons changed, and how long it took, is the live comparison's to
    // say (sopDiffState), so the scripted text must not claim either.
    expect(r).not.toContain(`${SOP_CHANGE.regenerateSeconds} seconds`);
    expect(r).not.toMatch(/Lesson \d/);
    expect(s).not.toMatch(/\d of the module's \d lessons/);
  });
});

describe("Dana's crew sits inside Priya's numbers", () => {
  it('has 14 technicians, 5 with the gap, all due in wave 1', () => {
    expect(CREW).toHaveLength(14);
    expect(crewGap()).toHaveLength(5);
    expect(crewGap().every((c) => c.due === 'June 22')).toBe(true);
    // Permian is wave 1 and holds 71 of the gap; her 5 must fit inside it.
    expect(REGIONS.find((r) => r.id === 'permian')!.gap).toBeGreaterThanOrEqual(crewGap().length);
  });

  it('ties both crew near-misses to named technicians in the gap', () => {
    for (const n of CREW_NEAR_MISSES) {
      const tech = CREW.find((c) => c.name === n.who)!;
      expect(tech.nearMiss).toBe(n.id);
      expect(tech.pc9).not.toBe('Proficient');
    }
  });

  it('lists exactly the gap technicians with a cert lapsing in the Q3 window', () => {
    const inCliff = crewGap().filter((c) => /^(July|August|September) /.test(c.certExpires)).map((c) => c.name.split(' ')[0]);
    expect(inCliff.sort()).toEqual(['Marcus', 'Ruben', 'Tomás']);
  });
});

describe("Marcus's module adds up", () => {
  it('is 12 minutes over 6 lessons, and 12 + what it skipped = the 48-minute vendor course', () => {
    expect(MODULE_LESSONS.reduce((s, l) => s + l.minutes, 0)).toBe(MODULE_MINUTES);
    expect(MODULE_MINUTES + MODULE_SKIPPED.reduce((s, l) => s + l.minutes, 0)).toBe(VENDOR_COURSE_MINUTES);
  });

  it('has an 8-step lockout, with his rev D step 4 carrying the PG-3 check', () => {
    expect(LOCKOUT_STEPS).toHaveLength(8);
    expect(LOCKOUT_STEPS[3]).toContain('PG-3');
  });

  it('asks 3 questions, each with a valid answer', () => {
    expect(KNOWLEDGE_CHECK).toHaveLength(3);
    for (const q of KNOWLEDGE_CHECK) expect(q.options[q.answer]).toBeDefined();
  });

  it('renews in 36 minutes and finishes 19 days before the August 12 expiry', () => {
    expect(CERT_RENEWAL.lessons.reduce((s, l) => s + l.minutes, 0)).toBe(CERT_RENEWAL.tailoredMinutes);
    // Practical July 24 → expiry August 12.
    const days = (Date.UTC(2026, 7, 12) - Date.UTC(2026, 6, 24)) / 86_400_000;
    expect(days).toBe(CERT_RENEWAL.daysBeforeExpiry);
    // Demo today June 15 → August 12.
    expect((Date.UTC(2026, 7, 12) - Date.UTC(2026, 5, 15)) / 86_400_000).toBe(MARCUS.certDaysLeft);
  });

  it('quotes the same figures in prose', () => {
    expect(text('tech_greeting')).toContain(`${MARCUS.certDaysLeft} days`);
    expect(text('tech_why')).toContain(`${MARCUS.pc9Reworked} of your ${MARCUS.pc9Jobs}`);
    const c = text('tech_cert');
    for (const s of [`${CERT_RENEWAL.standardMinutes} minutes`, `Yours is ${CERT_RENEWAL.tailoredMinutes}`, `${CERT_RENEWAL.daysBeforeExpiry} days`])
      expect(c).toContain(s);
  });
});

describe("Marcus's My Training dashboard adds up", () => {
  const before = marcusSummary();
  const after = marcusSummary({ passed: true, scheduled: true, started: true });

  it('counts 4 outstanding, 2 overdue (46 and 15 days), 1 due this week', () => {
    expect(before.outstanding).toBe(4);
    expect(before.overdue).toBe(2);
    expect(before.oldestOverdueDays).toBe(46);
    expect(-daysFromToday(MARCUS_OVERDUE[0].due)).toBe(46);
    expect(-daysFromToday(MARCUS_OVERDUE[1].due)).toBe(15);
    expect(before.dueThisWeek).toBe(1);
    expect(daysFromToday(MODULE_DUE.iso)).toBe(7);
    expect(before.certDaysLeft).toBe(MARCUS.certDaysLeft);
  });

  it('takes 68 minutes to clear, against 188 untailored', () => {
    // 12 + 20 + 36. The superseded 48-minute course is not time he owes.
    expect(before.minutesToClear).toBe(MODULE_MINUTES + MARCUS_OVERDUE[1].minutes + CERT_RENEWAL.tailoredMinutes);
    expect(before.minutesToClear).toBe(68);
    expect(untailoredMinutes()).toBe(VENDOR_COURSE_MINUTES + MARCUS_OVERDUE[1].minutes + CERT_RENEWAL.standardMinutes);
    expect(untailoredMinutes()).toBe(188);
  });

  it('shows 5 of 9 completed (56%), and 7 of 9 (78%) with 1 overdue after the golden path', () => {
    expect(MARCUS_COMPLETED).toHaveLength(5);
    expect([before.completed, before.total, before.completedPct]).toEqual([5, 9, 56]);
    expect([after.completed, after.total, after.completedPct]).toEqual([7, 9, 78]);
    expect(after.overdue).toBe(1);
    expect(after.outstanding).toBe(2);
    expect(after.dueThisWeek).toBe(0);
  });

  it('moves the module to Completed and clears the vendor course when he passes', () => {
    const { required, completed } = marcusTraining({ passed: true });
    expect(required.map((i) => i.id)).toEqual([TRAINING_IDS.renewal, TRAINING_IDS.hand]);
    expect(completed.find((i) => i.id === TRAINING_IDS.pc9)!.outcome).toBe('Passed 3 of 3, pending field verification');
    expect(completed.find((i) => i.id === TRAINING_IDS.vendor)).toBeDefined();
  });

  it('recommends the PC-9 module first, and an LMS would list the oldest due date first', () => {
    expect(MARCUS_REQUIRED[0].id).toBe(TRAINING_IDS.pc9);
    expect(byDueDate(MARCUS_REQUIRED).map((i) => i.id)).toEqual([
      TRAINING_IDS.vendor,
      TRAINING_IDS.hand,
      TRAINING_IDS.pc9,
      TRAINING_IDS.renewal,
    ]);
  });

  it('completed every item inside the 12 months before the demo date', () => {
    for (const c of MARCUS_COMPLETED) {
      const days = -daysFromToday(c.completedOn!);
      expect(days, c.title).toBeGreaterThan(0);
      expect(days, c.title).toBeLessThanOrEqual(365);
    }
    // The lockout principles course is the one the module skips.
    const loto = MARCUS_COMPLETED.find((c) => /Lockout\/Tagout Principles/.test(c.title))!;
    expect(loto.minutes).toBe(MODULE_SKIPPED[0].minutes);
    expect(loto.completedOn!.slice(0, 4)).toBe('2025');
    expect(DEMO_TODAY).toBe('2026-06-15');
  });

  it('prints the demo day the same way everywhere it is shown', () => {
    const [weekday, monthDay, year] = DEMO_TODAY_LABEL.split(', ');
    expect(year).toBe(DEMO_TODAY.slice(0, 4));
    expect(DEMO_TODAY_DATE).toBe(`${monthDay}, ${year}`);
    expect(DEMO_TODAY_PHONE).toBe(`${weekday}, ${monthDay}`);
  });

  it('quotes the dashboard figures in the greeting, before and after', () => {
    const g = text('tech_greeting');
    for (const s of [
      `${before.outstanding} required items`,
      `${before.overdue} of them are overdue`,
      `${MODULE_MINUTES} minutes, due ${MODULE_DUE.label}, 7 days left`,
      `${MARCUS.certDaysLeft} days left`,
      `${CERT_RENEWAL.tailoredMinutes}-minute renewal`,
      `${MARCUS_OVERDUE[1].minutes} minutes, 15 days overdue`,
      `${VENDOR_COURSE_MINUTES}-minute vendor`,
    ])
      expect(g, s).toContain(s);
    for (const key of ['tech_greeting_passed', 'tech_greeting_scheduled']) {
      const t = text(key);
      for (const s of ['3 of 3', `${after.outstanding} required items`, `${after.overdue} of them is overdue`, `${MARCUS.certDaysLeft} days left`])
        expect(t, `${key}: ${s}`).toContain(s);
    }
    const p = text('tech_passed');
    for (const s of ['Passed, 3 of 3', `${VENDOR_COURSE_MINUTES}-minute vendor`, `${after.overdue} overdue item, not ${before.overdue}`])
      expect(p, s).toContain(s);
  });

  it('writes no em dashes into what Marcus reads', () => {
    for (const [key, f] of Object.entries(techFlows as Record<string, Flow>)) expect(f.ai_message, key).not.toContain('\u2014');
  });
});

describe('the PC-9 course is one definition', () => {
  const course = PC9_LOCKOUT_TECH;
  const narration = narrationJson.narration as Record<string, string>;

  it('has 15 slides, 12 minutes, and says so in the conversation', () => {
    expect(course.slides).toHaveLength(15);
    expect(course.minutes).toBe(MODULE_MINUTES);
    expect(text('tech_course')).toContain(`${course.slides.length} slides`);
    expect(text('tech_module')).toContain(`${MODULE_MINUTES} minutes in ${MODULE_LESSONS.length} short lessons`);
  });

  it('covers every lesson, in order, after a two-slide introduction', () => {
    const lessons = course.slides.map((s) => s.lesson);
    expect(lessons).toEqual([...lessons].sort((a, b) => a - b));
    expect(lessons.filter((l) => l === 0)).toHaveLength(2);
    for (let l = 1; l <= MODULE_LESSONS.length; l += 1) {
      expect(lessons, `lesson ${l} has no slide`).toContain(l);
      expect(lessonOfSlide(firstSlideOfLesson(l))).toBe(l);
    }
  });

  it('has one quiz slide per question, then a result slide', () => {
    const quiz = course.slides.filter((s) => s.kind === 'quiz');
    expect(quiz.map((s) => s.questionIndex)).toEqual(KNOWLEDGE_CHECK.map((_, i) => i));
    expect(course.slides.at(-1)!.kind).toBe('result');
    expect(course.passMark).toEqual(PASS_MARK);
    expect(PASS_MARK.of).toBe(KNOWLEDGE_CHECK.length);
  });

  it('is the rev D copy: lesson 3 and question 2 carry the marker', () => {
    expect(course.version).toBe('1.1');
    expect(course.sopRevision).toBe('D');
    const marked = course.slides.filter((s) => s.revision === 'D');
    expect(marked.map((s) => s.lesson)).toEqual([REV_D_LESSON, 6]);
    expect(marked[1].questionIndex).toBe(REV_D_QUESTION - 1);
  });

  it('carries the reviewed wording on the one flagged slide, and keeps the draft', () => {
    const flagged = course.slides.filter((s) => s.flag);
    expect(flagged.map((s) => s.id)).toEqual(['pc9-s10']);
    expect(flagged[0].flag!.resolved).toBe('edited');
    expect(flagged[0].body!.join(' ')).toContain('call your crew supervisor');
    expect(flagged[0].flag!.draft!.join(' ')).toContain('tell your supervisor');
  });

  it('gives every slide a source, a narration script and questions to ask', () => {
    expect(Object.keys(narration).sort()).toEqual(course.slides.map((s) => s.id).sort());
    for (const s of course.slides) {
      expect(s.source.doc, s.id).toBeTruthy();
      expect(s.narration, s.id).toBe(narration[s.id]);
      // About 45 seconds at a speaking pace.
      expect(s.narration.split(/\s+/).length, `${s.id} narration is too long`).toBeLessThanOrEqual(120);
      expect(s.narration, s.id).not.toContain('\u2014');
      expect(s.ask!.length, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('publishes three SCORM packages to the same 289 people', () => {
    expect(SCORM_PACKAGES).toHaveLength(PC9_VARIANTS.length);
    expect(SCORM_PACKAGES.reduce((s, p) => s + p.enrolled, 0)).toBe(pc9AssignmentTotal());
    expect(techPackage().enrolled).toBe(pc9Totals().gap);
    expect(techPackage().minutes).toBe(course.minutes);
    expect(techPackage().version).toBe(course.version);
    expect(LMS_RECORD.sessionTime).toMatch(/^\d{4}:\d{2}:\d{2}\.\d{2}$/);
    expect(LMS_RECORD.minutes).toBe(MODULE_MINUTES);
  });
});

describe('signals and sources', () => {
  const names = new Set((dataSources as Array<{ name: string }>).map((d) => d.name));

  it('cites only data sources that exist', () => {
    for (const [key, f] of Object.entries(all))
      for (const s of f.data_sources_used ?? []) expect(names.has(s), `${key} cites unknown source "${s}"`).toBe(true);
    for (const sig of [...ldSignals, ...idSignals, ...techSignals])
      for (const s of sig.sources) expect(names.has(s), `${sig.id} cites unknown source "${s}"`).toBe(true);
  });

  it('keeps metric_text short enough not to truncate, with one primary per persona', () => {
    for (const set of [ldSignals, idSignals, techSignals]) {
      expect(set.filter((s) => (s as { primary?: boolean }).primary)).toHaveLength(1);
      for (const s of set) expect(s.metric_text.length).toBeLessThanOrEqual(32);
    }
  });

  it('quotes signal counts that match the constants', () => {
    expect(ldSignals[0].affected_count).toBe(pc9Totals().gap);
    expect(ldSignals[1].affected_count).toBe(certCliffTotal());
    expect(idSignals[0].affected_count).toBe(pc9AssignmentTotal());
  });

  it('ships the logo it references', () => {
    // Referenced by path from the client branding, never imported, so a missing
    // file would render a broken image with no build error.
    expect(Object.keys(import.meta.glob('../../../public/logos/corven-mark.svg'))).toHaveLength(1);
  });
});

/**
 * The beats the October 14 review added: who is behind at crew level, the
 * message that goes to their supervisors, the approval chain the courses walk
 * and where the rollout stands afterwards. Same rule as everything above —
 * the parts have to sum to the totals the rest of the demo already quotes.
 */
describe('the gap breaks down without inventing people', () => {
  const t = pc9Totals();

  it('splits the same 214 across three departments', () => {
    expect(departmentGapTotal()).toBe(t.gap);
    expect(GAP_BY_DEPARTMENT.map((d) => d.gap)).toEqual([118, 54, 42]);
  });

  it('keeps every named crew inside its own region, and the five inside the 214', () => {
    expect(topCrewsGap()).toBe(60);
    expect(topCrewsGap()).toBeLessThan(t.gap);
    expect(TOP_CREWS).toHaveLength(5);
    for (const c of TOP_CREWS) {
      expect(c.gap, `${c.supervisor} has more untrained than crew`).toBeLessThanOrEqual(c.crew);
      expect(c.gap, `${c.supervisor} exceeds ${c.regionId}`).toBeLessThanOrEqual(regionGap(c.regionId));
    }
    // Crews cannot overflow the region they sit in, added together either.
    for (const r of REGIONS) {
      const claimed = TOP_CREWS.filter((c) => c.regionId === r.id).reduce((s, c) => s + c.gap, 0);
      expect(claimed, `${r.id} crews exceed its gap`).toBeLessThanOrEqual(r.gap);
    }
  });

  it('counts crew supervisors once: the message list, the variant audience and the rev D note agree', () => {
    expect(CREW_SUPERVISORS).toBe(PC9_VARIANTS.find((v) => v.id === 'supervisor')!.audience);
    expect(supervisorsBehind()).toBe(27);
    expect(supervisorsBehind()).toBeLessThanOrEqual(CREW_SUPERVISORS);
    // Every region with a gap has at least one supervisor on the list.
    for (const r of SUPERVISORS_BEHIND_BY_REGION) {
      expect(r.supervisors, r.regionId).toBeGreaterThan(0);
      expect(regionGap(r.regionId), r.regionId).toBeGreaterThan(0);
    }
    // The technicians column of the message card is the region gap itself.
    expect(SUPERVISORS_BEHIND_BY_REGION.reduce((s, r) => s + regionGap(r.regionId), 0)).toBe(pc9Totals().gap);
  });
});

describe('the approval chain is four named rounds in one morning', () => {
  it('runs round 0 to round 3, author first and the Director last', () => {
    expect(APPROVAL_CHAIN.map((a) => a.round)).toEqual([0, 1, 2, 3]);
    // The author is the instructional designer, not the administrator who
    // requested the course.
    expect(APPROVAL_CHAIN[0].name).toBe('Elena Marsh');
    expect(APPROVAL_CHAIN[0].role).toBe('Instructional Designer');
    expect(APPROVAL_CHAIN[3].role).toBe('Director of Learning and Workforce Development');
    // Four distinct people, and the boss is not the author.
    expect(new Set(APPROVAL_CHAIN.map((a) => a.name)).size).toBe(4);
  });

  it('runs generation, both review rounds and publication in clock order', () => {
    const t = APPROVAL_TIMELINE;
    const mins = (s: string) => {
      const [, h, m, ap] = /^(\d+):(\d+) (AM|PM)$/.exec(s)!;
      return ((Number(h) % 12) + (ap === 'PM' ? 12 : 0)) * 60 + Number(m);
    };
    const order = [
      t.messagedSupervisors,
      t.generated,
      t.reviewed,
      t.submitted,
      t.round1ChangeRequested,
      t.changeApplied,
      t.round1Cleared,
      t.round2Cleared,
      t.round3Cleared,
      t.published,
      t.tracked,
    ].map(mins);
    expect(order, 'the morning runs backwards somewhere').toEqual([...order].sort((a, b) => a - b));
    // Generated to published is the number the beat exists to land.
    expect(mins(t.published) - mins(t.generated)).toBe(100);
    // Publication is pinned: Marcus's SCORM import and notification read it.
    expect(t.published).toBe('8:52 AM');
    expect(techPackage().importedAt).toBe(t.published);
  });

  it('sends exactly one course back, and says what was changed', () => {
    expect(PC9_COURSE_IDS).toHaveLength(PC9_VARIANTS.length);
    expect(PC9_VARIANTS.map((v) => v.id)).toEqual([...PC9_COURSE_IDS]);
    expect(PC9_COURSE_IDS).toContain(ROUND_1_CHANGE.courseId);
    expect(ROUND_1_CHANGE.comment.length).toBeGreaterThan(40);
    expect(ROUND_1_CHANGE.applied).toContain('steps 4 and 5');
  });

  // The names and minutes are on the board; the turns carry the one number
  // the morning exists to land, and both personas quote the same one.
  it('quotes one turnaround, request to last signature, in both personas', () => {
    expect(APPROVAL_ELAPSED).toBe('1 hour 36 minutes');
    expect(text('id_approval_resolved')).toContain(APPROVAL_ELAPSED);
    expect(text('ld_courses_ready')).toContain(APPROVAL_ELAPSED);
  });
});

/**
 * The approval board is a matrix, not a queue: courses down the side,
 * approvers across the top, and a cell per pair. Three things have to hold for
 * it to be readable. Every column joins back to the chain, so a reviewer
 * cannot be renamed in one place only. Every cell has a reason, including the
 * empty ones, because a reviewer being absent from a row is a decision. And
 * the n/m at the end of a row counts signatures that are actually required,
 * not the number of people in the chain.
 */
describe('the approval board routes each course to the reviewers it needs', () => {
  const columns = approverColumns();
  const allCourses = [...PC9_COURSE_IDS];

  it('columns are rounds 1 to 3 of the chain, grouped parallel then final', () => {
    expect(columns.map((c) => c.round)).toEqual([1, 2, 3]);
    expect(columns.map((c) => c.name)).toEqual(APPROVAL_CHAIN.slice(1).map((a) => a.name));
    expect(columns.map((c) => c.group)).toEqual(['parallel', 'parallel', 'final']);
    // Exactly one signature ends the chain, and it is the author's boss.
    expect(columns.filter((c) => c.group === 'final')).toHaveLength(1);
    expect(columns.find((c) => c.group === 'final')!.round).toBe(3);
    // Initials are what the avatars show, so they have to match the names.
    for (const c of columns) {
      const expected = c.name.split(' ').map((w) => w[0]).join('');
      expect(c.initials, c.name).toBe(expected);
    }
    // Every group named on a column exists as a column group.
    const groupIds = APPROVER_GROUPS.map((g) => g.id);
    for (const c of columns) expect(groupIds, c.id).toContain(c.group);
  });

  it('gives every generated course a rule, and every course the final signature', () => {
    expect(Object.keys(COURSE_REVIEWS).sort()).toEqual([...allCourses].sort());
    for (const id of allCourses) {
      const requires = COURSE_REVIEWS[id].requires;
      expect(requires, id).toContain('final');
      expect(new Set(requires).size, `${id} repeats an approver`).toBe(requires.length);
      for (const a of requires) expect(APPROVERS.map((x) => x.id), `${id} -> ${a}`).toContain(a);
      // The m of n/m: at least the final signature, never more than the chain.
      expect(approvalsRequired(id), id).toBeGreaterThanOrEqual(1);
      expect(approvalsRequired(id), id).toBeLessThanOrEqual(columns.length);
    }
  });

  it('sends the technical review only where a pressure-pumping procedure is stated', () => {
    // The two PC-9 courses someone performs on the unit, not the supervisor's
    // coaching guide.
    const withSme = allCourses.filter((id) => requiresApprover(id, 'sme'));
    expect(withSme.sort()).toEqual(['maintenance', 'tech']);
    // Design review is on everything that is authored instruction, which here
    // is everything, so the variety in the matrix comes from the SME column.
    for (const id of allCourses) expect(requiresApprover(id, 'design'), id).toBe(true);
    // Rows therefore read 0/3 or 0/2, never 0/1.
    expect(new Set(allCourses.map(approvalsRequired))).toEqual(new Set([2, 3]));
  });

  it('can say why every cell is what it is, filled or empty', () => {
    for (const id of allCourses) {
      for (const c of columns) {
        const why = reviewReason(id, c.id);
        expect(why, `${id} -> ${c.id}`).toBeTruthy();
        expect(why.length, `${id} -> ${c.id} reads as a reason`).toBeGreaterThan(20);
      }
    }
    // The course the designer sends back is one she is actually on, and the
    // reviewer she is not joined by has a stated reason for being absent.
    expect(requiresApprover(ROUND_1_CHANGE.courseId, 'design')).toBe(true);
    expect(requiresApprover(ROUND_1_CHANGE.courseId, 'sme')).toBe(false);
    expect(reviewReason(ROUND_1_CHANGE.courseId, 'sme')).not.toBe(APPROVER_REASONS.sme.required);
  });

  it('counts a queue that falls as courses clear', () => {
    const open = [...PC9_COURSE_IDS];
    // At submission every PC-9 row is open against the reviewers it needs.
    expect(approverQueueDepth('design', open)).toBe(4 + 3);
    expect(approverQueueDepth('sme', open)).toBe(2 + 2);
    expect(approverQueueDepth('final', open)).toBe(5 + 3);
    // Once the package has cleared, each reviewer is back to their own
    // standing backlog and nothing from this table is counted twice.
    for (const a of APPROVERS) expect(approverQueueDepth(a.id, []), a.id).toBe(a.otherQueue);
  });

  it('puts the clock comparison in the card chrome, from the timeline itself', () => {
    // The clock starts at Priya's request, the moment the request card opens.
    expect(APPROVAL_PROJECTION.clockStarted).toBe(APPROVAL_TIMELINE.requested);
    expect(APPROVAL_PROJECTION.clockStarted).toBe(COURSE_REQUESTS.pc9.sentAt);
    expect(APPROVAL_PROJECTION.allClear).toBe(APPROVAL_TIMELINE.round3Cleared);
    expect(APPROVAL_PROJECTION.typical).toBe(PC9_GENERATION.legacyWeeks);
    expect(APPROVAL_ELAPSED).toBe(elapsedLabel(APPROVAL_PROJECTION.clockStarted, APPROVAL_PROJECTION.allClear));
    expect(minutesBetween('7:08 AM', '8:44 AM')).toBe(96);
    expect(minutesBetween('11:40 AM', '1:05 PM')).toBe(85);
    expect(elapsedLabel('7:08 AM', '8:08 AM')).toBe('1 hour');
  });

  it('describes parallel review in prose, and never a round out of three', () => {
    // The structural claim the matrix makes has to be the one the turn makes.
    expect(text('id_submitted')).toContain('at the same time');

    // Nothing anywhere still reads as a queue of three rounds.
    for (const [key, flow] of Object.entries(all))
      expect((flow.ai_message ?? '').toLowerCase(), key).not.toMatch(/round \d of \d/);
  });
});

describe('the rollout after launch reconciles with what was published', () => {
  const r = rolloutTotals();

  it('delivers exactly the 289 assignments, and nobody finishes who never started', () => {
    expect(r.assigned).toBe(pc9AssignmentTotal());
    expect(r.started).toBe(126);
    expect(r.completed).toBe(74);
    for (const g of ROLLOUT_GROUPS) {
      expect(g.started, `${g.id} started > assigned`).toBeLessThanOrEqual(g.assigned);
      expect(g.completed, `${g.id} completed > started`).toBeLessThanOrEqual(g.started);
    }
    // The two technician waves are the two waves the deployment card shows.
    expect(ROLLOUT_GROUPS[0].assigned).toBe(waveTechs(1));
    expect(ROLLOUT_GROUPS[1].assigned).toBe(waveTechs(2));
    // And the third group is everyone who is not a technician.
    expect(ROLLOUT_GROUPS[2].assigned).toBe(pc9AssignmentTotal() - pc9Totals().gap);
  });

  it('turns completions into coverage with the same formula the projection uses', () => {
    expect(techniciansCompleted()).toBe(62);
    expect(coverageWithCompleted(0)).toBe(pc9Totals().coverage);
    expect(coverageWithCompleted(techniciansCompleted())).toBe(75);
    expect(coverageWithCompleted(waveTechs(1))).toBe(projectedCoverageAfterWave(1));
    expect(coverageWithCompleted(pc9Totals().gap)).toBe(100);
  });

  it('counts the wave 1 technicians who have not started from the wave itself', () => {
    expect(WAVE_1_NOT_STARTED.technicians).toBe(ROLLOUT_GROUPS[0].assigned - ROLLOUT_GROUPS[0].started);
    expect(WAVE_1_NOT_STARTED.crews).toBeLessThanOrEqual(CREW_SUPERVISORS);
  });

  it('names the wave 1 stragglers the reminder card counts', () => {
    expect(text('ld_tracking')).toContain(`${WAVE_1_NOT_STARTED.technicians} of its technicians`);
    expect(text('ld_tracking')).toContain(ROLLOUT_GROUPS[0].due);
  });
});

describe("Marcus is told the PC-9 module is new", () => {
  it('tags the assignment as new and names who published it', () => {
    const pc9 = MARCUS_REQUIRED.find((i) => i.id === TRAINING_IDS.pc9)!;
    expect(pc9.assignedToday).toBe(true);
    expect(pc9.origin).toContain('Learning and Workforce Development');
    expect(pc9.origin).toContain('after approval');
    // Only the new one is tagged, or the tag says nothing.
    expect(MARCUS_REQUIRED.filter((i) => i.assignedToday)).toHaveLength(1);
  });

  it('says so in the greeting too', () => {
    const g = text('tech_greeting');
    expect(g).toContain('One is new today');
    expect(g).toContain('Learning and Workforce Development');
    expect(g).toContain('after approval');
  });

  /**
   * Priya no longer walks the rev D beat on her golden path, so Marcus's copy
   * cannot lean on it as something the audience just watched happen.
   */
  it('explains rev D on its own terms rather than as this morning’s news', () => {
    const m = text('tech_module');
    expect(m).not.toContain('updated to rev D this morning');
    expect(m).toContain('current revision of the procedure, rev D');
  });
});

/**
 * Insight, then proof. A turn that renders a card says the one thing the card
 * means and leaves its figures to the card, so the presenter is not reading
 * the same numbers twice. Turns with no card (the greetings, the completion
 * argument, the fallback) are exempt.
 */
describe('every card turn is one insight, not a restatement', () => {
  const noCard = new Set(['ld_greeting', 'ld_why_outcomes', '__default__']);
  const flows = { ...(ldFlows as Record<string, Flow>), ...(idFlows as Record<string, Flow>) };

  it('keeps each card turn to a sentence or two', () => {
    for (const [key, f] of Object.entries(flows)) {
      if (noCard.has(key)) continue;
      const words = (f.ai_message ?? '').split(/\s+/).filter(Boolean).length;
      expect(words, `${key} runs ${words} words`).toBeLessThanOrEqual(40);
      expect(f.ai_message, key).not.toContain('\n');
    }
  });

  it('writes no em dashes in either persona', () => {
    for (const [key, f] of Object.entries(flows)) expect(f.ai_message, key).not.toContain('\u2014');
  });
});

describe('the training request is one object, seen from both ends', () => {
  it('moves through the L&D statuses in order', () => {
    expect(REQUEST_STEPS.map((s) => s.id)).toEqual(['received', 'development', 'review', 'approved', 'published']);
    expect(COURSE_REQUESTS.pc9.id).toMatch(/^TR-\d{4}$/);
  });

  it('opens Elena and is what Priya sent', () => {
    expect(text('id_greeting')).toContain('Priya');
    expect(text('ld_request')).toContain('Elena Marsh');
  });
});
