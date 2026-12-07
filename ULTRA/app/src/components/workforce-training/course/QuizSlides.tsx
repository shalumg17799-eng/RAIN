import { Check, X, CheckCircle2, CircleAlert, UserCheck, DatabaseZap, Send } from 'lucide-react';
import { useTechState, answer, correctCount } from '@/components/workforce-training/technician/techState';
import { KNOWLEDGE_CHECK, FIELD_VERIFICATION, PASS_MARK } from '@/data/corven/_shared/constants';
import { LMS, LMS_RECORD, PASSED_LABEL } from '@/data/corven/_shared/training';
import type { AnswerMap, SlideContext, SlideProps } from './courseStage';

interface QuizSlideProps extends SlideProps {
  review?: boolean;
}

/**
 * One question, immediate feedback, and the answer can be changed.
 *
 * In `review` the reviewer is reading the question, not sitting it: the
 * correct option is marked, the explanation is shown, and nothing is
 * clickable, so paging through cannot write an answer into the learner's
 * store.
 */
export function QuizSlide({ slide, review = false }: QuizSlideProps) {
  const answers: AnswerMap = useTechState().answers;
  const qi = slide.questionIndex ?? 0;
  const q = KNOWLEDGE_CHECK[qi];
  const picked: number | undefined = review ? q.answer : answers[qi];
  const answered = picked !== undefined;
  const right = picked === q.answer;
  return (
    <>
      <p className="cv-q">
        {qi + 1}. {q.q}
      </p>
      <div className="cv-answers" role="radiogroup" aria-label={slide.heading}>
        {q.options.map((opt, oi) => {
          const selected = picked === oi;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={review || undefined}
              disabled={review}
              className={`cv-ans${selected ? (right ? ' right' : ' wrong') : ''}`}
              onClick={review ? undefined : () => answer(qi, oi)}
            >
              <span className="mark">{selected && (right ? <Check aria-hidden="true" /> : <X aria-hidden="true" />)}</span>
              {opt}
            </button>
          );
        })}
      </div>
      <p className={`cv-feedback${answered && !right ? ' wrong' : ''}`} role="status">
        {review
          ? `Correct answer: ${q.options[q.answer]}. ${q.why}`
          : answered
            ? right
              ? q.why
              : 'Not quite. Have another look and pick again.'
            : `Question ${qi + 1} of ${KNOWLEDGE_CHECK.length}. Select an answer.`}
      </p>
    </>
  );
}

/**
 * The last slide tells the truth about where he stands: passed and recorded,
 * ready to submit, or which questions are still open. Submitting does not
 * record anything here. It hands the label to the conversation, and the pass
 * is recorded when that turn lands.
 */
export function ResultSlide({ course, onGo, onSubmit, onClose, embedded, review = false }: SlideContext) {
  const state = useTechState();
  const total = KNOWLEDGE_CHECK.length;
  const correct = correctCount(state);
  const answers: AnswerMap = state.answers;
  const firstQuiz = course.slides.findIndex((s) => s.kind === 'quiz');
  const open = KNOWLEDGE_CHECK.map((q, i) => ({ i, answered: answers[i] !== undefined, right: answers[i] === q.answer })).filter(
    (x) => !x.right,
  );

  // The reviewer sees what the result slide will tell the learner, and the
  // rule it applies — not a score of her own, and no way to record one.
  if (review) {
    return (
      <div className="cv-result">
        <div className="cv-score">
          <p className="big">
            {PASS_MARK.correct}
            <small> of {PASS_MARK.of}</small>
          </p>
          <p className="lab">Pass mark</p>
        </div>
        <div>
          <ul className="cv-next">
            <li className="done">
              <CheckCircle2 aria-hidden="true" />
              <span>
                Lockout is a critical task, so every question must be right, with {PASS_MARK.retries} retries.
              </span>
            </li>
            <li>
              <UserCheck aria-hidden="true" />
              <span>
                A pass is pending field verification: the supervisor watches steps {FIELD_VERIFICATION.steps} on the unit
                before the skills matrix rates anyone Proficient.
              </span>
            </li>
            <li>
              <DatabaseZap aria-hidden="true" />
              <span>Status, score and time are written to {LMS.name} against the learner's name.</span>
            </li>
          </ul>
        </div>
      </div>
    );
  }

  if (state.passed) {
    return (
      <div className="cv-result">
        <div className="cv-score pass">
          <p className="big">
            {total}
            <small> of {total}</small>
          </p>
          <p className="lab">{PASSED_LABEL}</p>
        </div>
        <div>
          <ul className="cv-next">
            <li className="done">
              <DatabaseZap aria-hidden="true" />
              <span>
                Recorded in the LMS: {LMS_RECORD.status}, score {LMS_RECORD.score}, {LMS_RECORD.minutes} minutes, {LMS_RECORD.date}.
              </span>
            </li>
            <li>
              <UserCheck aria-hidden="true" />
              <span>
                Pending field verification with Dana, {FIELD_VERIFICATION.when}. She watches you run steps {FIELD_VERIFICATION.steps}.
              </span>
            </li>
            <li>
              <CheckCircle2 aria-hidden="true" />
              <span>Her sign-off rates you Proficient in the skills matrix.</span>
            </li>
          </ul>
          {!embedded && (
            <div className="cv-result-actions">
              <button type="button" className="cv-btn" onClick={onClose}>
                Back to the conversation
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const ready = correct === total;
  return (
    <div className="cv-result">
      <div className="cv-score">
        <p className="big">
          {correct}
          <small> of {total}</small>
        </p>
        <p className="lab">{ready ? 'All correct' : 'Not yet'}</p>
      </div>
      <div>
        {ready ? (
          <>
            <ul className="cv-next">
              <li className="done">
                <CheckCircle2 aria-hidden="true" />
                <span>All {total} answers are right. Submit to record it in {LMS.name}.</span>
              </li>
              <li>
                <UserCheck aria-hidden="true" />
                <span>Then Dana verifies steps {FIELD_VERIFICATION.steps} with you on the unit, {FIELD_VERIFICATION.when}.</span>
              </li>
            </ul>
            <div className="cv-result-actions">
              <button type="button" className="cv-btn" onClick={onSubmit}>
                <Send aria-hidden="true" />
                Submit my knowledge check
              </button>
            </div>
          </>
        ) : (
          <>
            <ul className="cv-next">
              <li className="open">
                <CircleAlert aria-hidden="true" />
                <span>
                  The pass mark is {PASS_MARK.correct} of {PASS_MARK.of}, with as many tries as you need.
                </span>
              </li>
              {open.map((x) => (
                <li key={x.i} className="open">
                  <CircleAlert aria-hidden="true" />
                  <span>
                    Question {x.i + 1} is {x.answered ? 'wrong' : 'not answered'}.{' '}
                    <button type="button" onClick={() => onGo(firstQuiz + x.i)}>
                      Go to question {x.i + 1}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
