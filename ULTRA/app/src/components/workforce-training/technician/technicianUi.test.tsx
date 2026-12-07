/**
 * Marcus's screens, rendered.
 *
 * `corvenFlows.test.ts` proves the conversation is wired and
 * `corvenData.test.ts` proves the numbers reconcile. Neither mounts a
 * component. This file does: every new surface of the staff learner's path is
 * rendered, clicked through and checked against the two rules a review would
 * catch first: the device rule (no phone inside the conversation) and the pass
 * rule (nothing reports a pass until all three answers are right).
 *
 * It is not a substitute for the browser walkthrough: jsdom has no layout, so
 * nothing here knows whether a row wraps or a slide overflows its stage.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within, waitFor, act } from '@testing-library/react';
import MyTrainingDashboard from './MyTrainingDashboard';
import MicroModuleCard from './MicroModuleCard';
import PhoneStage from './PhoneStage';
import { KnowledgeCheckCard, CourseLaunchCard, LmsRecordCard } from './TechCards';
import { certRenewal, passed } from '@/markets/oil-gas/clients/corven/answers.technician';
import CoursePlayer from '@/components/workforce-training/course/CoursePlayer';
import LmsMock from '@/components/workforce-training/lms/LmsMock';
import TrainingOverlayHost from '@/components/workforce-training/shared/TrainingOverlayHost';
import { closeOverlay, getOverlay, openOverlay, registerSender } from '@/components/workforce-training/shared/overlayStore';
import { answer, getTechState, markPassed, markScheduled, resetTechState, setSlide } from './techState';
import { KNOWLEDGE_CHECK } from '@/data/corven/_shared/constants';
import { PC9_LOCKOUT_TECH } from '@/data/corven/_shared/courses/pc9LockoutTech';

const answerAll = () => KNOWLEDGE_CHECK.forEach((q, i) => answer(i, q.answer));

beforeEach(() => {
  resetTechState();
  closeOverlay();
  // jsdom has neither; every browser the demo runs in has both.
  globalThis.ResizeObserver ??= class {
    observe() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  globalThis.requestAnimationFrame ??= (fn) => setTimeout(fn, 0);
});

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

describe('My Training dashboard', () => {
  it('reads as required training: tiles, rows in recommended order, a reason on every row', () => {
    render(<MyTrainingDashboard visible onSignalClick={() => {}} />);
    expect(screen.getByRole('heading', { name: 'My Training' })).toBeInTheDocument();
    expect(screen.getByText('Monday, June 15, 2026')).toBeInTheDocument();
    expect(screen.getByText('Do this first')).toBeInTheDocument();
    expect(screen.getByText(/68 minutes/)).toBeInTheDocument();
    expect(screen.getByText(/down from 188 untailored/)).toBeInTheDocument();

    const rows = screen.getAllByRole('listitem').filter((li) => within(li).queryByText('Why this matters'));
    expect(rows).toHaveLength(4);
    expect(rows[0]).toHaveTextContent('PC-9 Lockout/Tagout on PP-417');
    expect(rows[0]).toHaveTextContent('12 min');
    expect(rows[0]).toHaveTextContent('7 days left');
    expect(rows[1]).toHaveTextContent('58 days left');
    expect(rows[2]).toHaveTextContent('Overdue 15 days');
    expect(rows[3]).toHaveTextContent('Clears itself');
    expect(rows[3]).toHaveTextContent('Nothing to do');
  });

  it('dispatches the turn for a row, and opens the LMS for a course that only lives there', () => {
    const send = vi.fn();
    render(<MyTrainingDashboard visible onSignalClick={send} />);
    fireEvent.click(screen.getByRole('button', { name: /Start, 12 min/ }));
    expect(send).toHaveBeenLastCalledWith('Start my PC-9 lockout module');
    fireEvent.click(screen.getByRole('button', { name: /See my renewal plan/ }));
    expect(send).toHaveBeenLastCalledWith('Renew my high-pressure cert');
    fireEvent.click(screen.getAllByRole('button', { name: 'Why this matters' })[0]);
    expect(send).toHaveBeenLastCalledWith('Why was this assigned to me?');
    fireEvent.click(screen.getByRole('button', { name: /Open in the LMS/ }));
    expect(getOverlay()).toMatchObject({ kind: 'lms', view: 'learner' });
  });

  it('sorts by due date the way an LMS would', () => {
    render(<MyTrainingDashboard visible onSignalClick={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Due date' }));
    const rows = screen.getAllByRole('listitem').filter((li) => within(li).queryByText('Why this matters'));
    expect(rows[0]).toHaveTextContent('PC-9 Introduction, vendor e-learning');
    expect(screen.queryByText('Do this first')).not.toBeInTheDocument();
  });

  it('reflects the work after the golden path: 1 overdue, 7 of 9, the module in Completed', () => {
    render(<MyTrainingDashboard visible onSignalClick={() => {}} />);
    act(() => {
      markPassed();
      markScheduled();
    });
    const rows = screen.getAllByRole('listitem').filter((li) => within(li).queryByText('Why this matters'));
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('Scheduled, starts June 29');
    expect(screen.getByText(/56 minutes/)).toBeInTheDocument();
    expect(screen.getByText('of 9')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Completed/ }));
    expect(screen.getByText('Passed 3 of 3, pending field verification')).toBeInTheDocument();
    expect(screen.getByText('Cleared, replaced by your PC-9 module')).toBeInTheDocument();
  });

  it('renders nothing once the conversation starts, and resets his progress when it unmounts', () => {
    const { rerender, unmount } = render(<MyTrainingDashboard visible={false} onSignalClick={() => {}} />);
    expect(screen.queryByText('My Training')).not.toBeInTheDocument();
    act(() => markPassed());
    rerender(<MyTrainingDashboard visible={false} onSignalClick={() => {}} />);
    expect(getTechState().passed).toBe(true);
    unmount();
    expect(getTechState().passed).toBe(false);
  });
});

describe('the module in the conversation', () => {
  it('draws no device and carries no phone-only copy', () => {
    const { container } = render(<MicroModuleCard />);
    expect(container).not.toHaveTextContent(/offline/i);
    expect(container).not.toHaveTextContent(/tap through/i);
    expect(screen.getByText('Skipped, already rated')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Here' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('steps through six lessons and hands off to the knowledge check', () => {
    const send = vi.fn();
    const off = registerSender(send);
    render(<MicroModuleCard />);
    fireEvent.click(screen.getByRole('button', { name: /Begin/ }));
    expect(screen.getByText('Lesson 1 of 6')).toBeInTheDocument();
    for (let i = 0; i < 5; i += 1) fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    expect(screen.getByText('Lesson 6 of 6')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Take the knowledge check/ }));
    expect(send).toHaveBeenCalledWith('Take the knowledge check');
    fireEvent.click(screen.getByRole('button', { name: 'Full course' }));
    expect(send).toHaveBeenLastCalledWith('Open it as a full course');
    off();
  });

  it('shows the reviewed wording for a failed try-out', () => {
    setSlide(PC9_LOCKOUT_TECH.slides.findIndex((s) => s.lesson === 5));
    render(<MicroModuleCard />);
    expect(screen.getByText(/call your crew supervisor before anyone attempts the lockout again/)).toBeInTheDocument();
  });
});

describe('the thread cards', () => {
  /**
   * `data-reserve` is the invisible height-reserving copy inside `StableSlot`
   * (see TechCards). Ignoring it here is also the assertion that there is
   * exactly ONE real copy of each message: without the filter these queries
   * would find two, and `getByText` would throw.
   */
  // The selector has to cover the reserved node's DESCENDANTS too: Testing
  // Library's `ignore` filters the matching element, not the subtree under it.
  const VISIBLE = { ignore: '[data-reserve], [data-reserve] *' };

  it('marks what is still open on a retry, and says so plainly', () => {
    answer(0, KNOWLEDGE_CHECK[0].answer);
    answer(1, (KNOWLEDGE_CHECK[1].answer + 1) % 3);
    render(<KnowledgeCheckCard variant="retry" />);
    expect(screen.getByText(/1 of 3 so far/, VISIBLE)).toBeInTheDocument();
    expect(screen.getByText('Wrong answer')).toBeInTheDocument();
    expect(screen.getByText('Not answered')).toBeInTheDocument();
    // The question that is right is labelled, not left blank, so the retry
    // card keeps all three outlines and cannot reflow when one is fixed.
    expect(screen.getByText('Correct')).toBeInTheDocument();
  });

  /**
   * The October 14 defect: answering question 1 grew its block and pushed the
   * options below it most of a row, so the next click landed on the wrong
   * answer. Every mutable slot now reserves its tallest state up front, which
   * in the DOM means a hidden `data-reserve` twin is present from first paint
   * — before anything has been answered — for the banner and for all three
   * explanations.
   */
  it('reserves the feedback space before anything is answered', () => {
    const { container } = render(<KnowledgeCheckCard />);
    const reserved = container.querySelectorAll('[data-reserve]');
    expect(reserved).toHaveLength(KNOWLEDGE_CHECK.length);
    for (const node of reserved) expect(node.getAttribute('aria-hidden')).toBe('true');
    // Reserved, but not shown: no explanation is visible until a pick is made.
    expect(screen.queryByText(KNOWLEDGE_CHECK[0].why, VISIBLE)).toBeNull();
    // And the reserved copy holds the tallest text, which is the explanation.
    expect(reserved[0].textContent).toBe(KNOWLEDGE_CHECK[0].why);
  });

  it('shows the explanation in place once an answer is picked, and only once', () => {
    render(<KnowledgeCheckCard />);
    const q = KNOWLEDGE_CHECK[0];
    fireEvent.click(screen.getByRole('radio', { name: q.options[q.answer] }));
    expect(screen.getByText(q.why, VISIBLE)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: q.options[(q.answer + 1) % 3] }));
    expect(screen.getByText(/Not quite/, VISIBLE)).toBeInTheDocument();
    expect(screen.queryByText(q.why, VISIBLE)).toBeNull();
  });

  it('prints the LMS receipt on the passed answer and the delivery badge on the renewal', () => {
    // Both are composed from catalog blocks now; the words are what matters.
    expect(JSON.stringify(passed())).toContain('Completed, score 100, 12 minutes, June 15, 2026');
    expect(JSON.stringify(certRenewal('plan'))).toContain('Certification of record, tracked in the LMS');
  });

  it('opens the full course read-only from the reviewer preview', () => {
    render(<MicroModuleCard reviewer />);
    fireEvent.click(screen.getByRole('button', { name: /Open the full course as the reviewer/ }));
    expect(getOverlay()).toMatchObject({ kind: 'course', mode: 'review' });
    expect(getTechState().furthest).toBe(0);
  });

  it('reopens the course and the LMS from the cards that stay in the thread', () => {
    setSlide(7);
    render(
      <>
        <CourseLaunchCard />
        <LmsRecordCard />
      </>,
    );
    expect(screen.getByText(/Slide 8 of 15/)).toBeInTheDocument();
    expect(screen.getByText('Assigned, not completed yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Resume the course/ }));
    expect(getOverlay()).toMatchObject({ kind: 'course' });
    fireEvent.click(screen.getByRole('button', { name: /Open Corven Learning/ }));
    expect(getOverlay()).toMatchObject({ kind: 'lms' });
  });
});

describe('the course player', () => {
  it('renders all 15 slides with back and next, and resumes where he left off', () => {
    setSlide(3);
    render(<CoursePlayer onClose={() => {}} />);
    expect(screen.getByText('4 of 15')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('3 of 15')).toBeInTheDocument();
    act(() => setSlide(0));
    for (let i = 0; i < PC9_LOCKOUT_TECH.slides.length; i += 1) {
      const slide = PC9_LOCKOUT_TECH.slides[i];
      expect(screen.getByText(`${i + 1} of 15`), slide.id).toBeInTheDocument();
      expect(screen.getByText(new RegExp(`^Source:`)), slide.id).toBeInTheDocument();
      if (i < 14) fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    }
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(getTechState().slide).toBe(14);
  });

  it('never starts audio by itself, and offers captions and a transcript', () => {
    render(<CoursePlayer onClose={() => {}} />);
    expect(screen.getByRole('button', { name: 'Play narration' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Captions' }));
    expect(screen.getByRole('region', { name: 'Narration captions' })).toHaveTextContent(PC9_LOCKOUT_TECH.slides[0].narration);
    fireEvent.click(screen.getByRole('button', { name: 'Transcript' }));
    expect(within(screen.getByRole('complementary', { name: 'Transcript' })).getAllByRole('button')).toHaveLength(16);
  });

  it('answers a scripted question about the slide on screen', async () => {
    setSlide(5); // the gauge slide
    render(<CoursePlayer onClose={() => {}} />);
    fireEvent.focus(screen.getByRole('textbox', { name: 'Ask about this slide' }));
    fireEvent.click(screen.getByRole('button', { name: 'What changed in rev D?' }));
    await waitFor(() => expect(screen.getByText(/confirm 0 psi on gauge PG-3 before isolating control power/)).toBeInTheDocument(), {
      timeout: 2000,
    });
  });

  it('runs the practice exercise and the quiz, and only offers Submit at 3 of 3', async () => {
    const send = vi.fn();
    const off = registerSender(send);
    const onClose = vi.fn();
    setSlide(6); // ordering
    render(<CoursePlayer onClose={onClose} />);
    for (const n of [3, 4, 5, 6]) fireEvent.click(screen.getByRole('button', { name: PC9_LOCKOUT_TECH.slides[6].steps?.find((s) => s.n === n)?.text ?? '' }));
    fireEvent.click(screen.getByRole('button', { name: 'Check my order' }));
    expect(screen.getByRole('status')).toHaveTextContent(/That is the order/);

    act(() => setSlide(14));
    expect(screen.getByText('Not yet')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Submit my knowledge check/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Go to question 1' }));
    expect(screen.getByText('12 of 15')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: KNOWLEDGE_CHECK[0].options[KNOWLEDGE_CHECK[0].answer] }));
    expect(getTechState().answers[0]).toBe(KNOWLEDGE_CHECK[0].answer);

    act(() => {
      answerAll();
      setSlide(14);
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit my knowledge check/ }));
    expect(onClose).toHaveBeenCalled();
    await waitFor(() => expect(send).toHaveBeenCalledWith('Submit my knowledge check'));
    // Submitting hands off to the conversation. It does not record the pass itself.
    expect(getTechState().passed).toBe(false);
    off();
  });

  it('shows the recorded result once he has passed', () => {
    answerAll();
    markPassed();
    setSlide(14);
    render(<CoursePlayer onClose={() => {}} />);
    expect(screen.getByText('Passed 3 of 3')).toBeInTheDocument();
    expect(screen.getByText(/Recorded in the LMS: completed, score 100/)).toBeInTheDocument();
    expect(screen.getByText(/Pending field verification with Dana, Tuesday 6:30 AM/)).toBeInTheDocument();
  });
});

describe('Corven Learning, the mock LMS', () => {
  it('is visibly another product, with required learning sorted by due date', () => {
    render(<LmsMock onClose={() => {}} />);
    expect(screen.getByText('You are now in Corven Learning (LMS)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Return to Corven Workforce Readiness/ })).toBeInTheDocument();
    const tiles = within(screen.getByRole('region', { name: 'Required for You' })).getAllByRole('button');
    expect(tiles.map((t) => t.textContent)).toEqual([
      expect.stringContaining('Due Apr 30'),
      expect.stringContaining('Due May 31'),
      expect.stringContaining('Due Jun 22'),
      expect.stringContaining('Expires Aug 12'),
    ]);
    expect(tiles[2]).toHaveTextContent('Not started');
    expect(screen.getByText('Nothing in progress.')).toBeInTheDocument();
  });

  it('says where the course came from, plays it in its own frame and shows what it reports', () => {
    setSlide(4);
    render(<LmsMock onClose={() => {}} />);
    fireEvent.click(within(screen.getByRole('region', { name: 'Required for You' })).getAllByRole('button')[2]);
    expect(screen.getByText(/Source: Corven Workforce Readiness\./)).toBeInTheDocument();
    expect(screen.getByText(/Generated from CES-PP-SOP-114 rev D/)).toBeInTheDocument();
    expect(screen.getByText('SCORM 1.2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Resume/ }));
    expect(screen.getByText('5 of 15')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Show tracking data/ }));
    const data = screen.getByRole('complementary', { name: 'Tracking data' });
    expect(data).toHaveTextContent('cmi.core.lesson_status');
    expect(data).toHaveTextContent('incomplete');
    expect(data).toHaveTextContent('pc9-s05');
  });

  it('will not launch what was not generated, and says why', () => {
    render(<LmsMock onClose={() => {}} />);
    const tiles = () => within(screen.getByRole('region', { name: 'Required for You' })).getAllByRole('button');
    fireEvent.click(tiles()[1]);
    expect(screen.getByRole('button', { name: 'Catalog course, not generated' })).toBeDisabled();
    fireEvent.click(screen.getAllByRole('button', { name: 'Home' })[0]);
    fireEvent.click(tiles()[3]);
    expect(screen.getByRole('button', { name: 'Available June 29' })).toBeDisabled();
  });

  it('shows the completion on the tile and the transcript once he has passed', () => {
    markPassed();
    render(<LmsMock onClose={() => {}} page="transcript" />);
    expect(screen.getByText('Passed, score 100')).toBeInTheDocument();
    expect(screen.getByText('7 completions in the last 12 months')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Home' })[0]);
    expect(screen.getByText('Completed today, score 100')).toBeInTheDocument();
    expect(screen.getByText('Superseded, cleared today')).toBeInTheDocument();
  });
});

describe('the phone stage', () => {
  it('shows only a phone: the notification, then lesson 1, then My Training', () => {
    render(<PhoneStage onClose={() => {}} />);
    const stage = screen.getByRole('dialog');
    expect(stage).toHaveTextContent('New: PC-9 lockout module');
    expect(stage).toHaveTextContent('12 minutes, built for PP-417. Due June 22.');
    fireEvent.click(screen.getByRole('button', { name: /New: PC-9 lockout module/ }));
    expect(stage).toHaveTextContent('Lesson 1 of 6');
    expect(stage).toHaveTextContent('Works offline. Progress syncs when you are back in coverage.');
    expect(getTechState().slide).toBe(PC9_LOCKOUT_TECH.slides.findIndex((s) => s.lesson === 1));
    fireEvent.click(screen.getByRole('button', { name: 'Back to My Training' }));
    expect(stage).toHaveTextContent('4 required · 2 overdue');
    expect(stage).toHaveTextContent('Do this first');
  });
});

describe('the overlay host', () => {
  it('shows nothing until an overlay is asked for, then the one that was asked for', () => {
    const onClose = vi.fn();
    const { container } = render(<TrainingOverlayHost onClose={onClose} />);
    expect(container).toBeEmptyDOMElement();
    act(() => openOverlay('phone'));
    expect(screen.getByRole('dialog', { name: /phone/ })).toBeInTheDocument();
    act(() => openOverlay('lms', { view: 'learner' }));
    expect(screen.getByRole('dialog', { name: /Corven Learning/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Return to Corven Workforce Readiness/ }));
    expect(onClose).toHaveBeenCalled();
    expect(getOverlay()).toBeNull();
  });
});
