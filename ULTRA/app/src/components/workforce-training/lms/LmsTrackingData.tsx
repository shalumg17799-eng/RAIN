import type { TechState } from '@/components/workforce-training/technician/techState';
import { PC9_LOCKOUT_TECH } from '@/data/corven/_shared/courses/pc9LockoutTech';
import { LMS_RECORD } from '@/data/corven/_shared/training';

/** What the package reports back: the same data model any SCORM 1.2 course uses. */
interface LmsTrackingDataProps {
  state: TechState;
}

export default function LmsTrackingData({ state }: LmsTrackingDataProps) {
  const { passed, slide, furthest, answers } = state;
  const slideId = PC9_LOCKOUT_TECH.slides[Math.min(slide, PC9_LOCKOUT_TECH.slides.length - 1)].id;
  const status = passed ? LMS_RECORD.lessonStatus : furthest > 0 ? 'incomplete' : 'not attempted';
  const suspend = JSON.stringify({ slide, answers: [0, 1, 2].map((i) => answers[i] ?? null) });
  return (
    <aside className="lms-track" aria-label="Tracking data">
      <h3>Tracking data</h3>
      <p className="lead">What this course reports to the LMS, live.</p>
      <dl>
        <dt>cmi.core.lesson_status</dt>
        <dd>{status}</dd>
        <dt>cmi.core.score.raw</dt>
        <dd className={passed ? '' : 'unset'}>{passed ? LMS_RECORD.score : 'not yet reported'}</dd>
        <dt>cmi.core.session_time</dt>
        <dd className={passed ? '' : 'unset'}>{passed ? LMS_RECORD.sessionTime : 'not yet reported'}</dd>
      </dl>
      <div className="grp">
        <h3>Resume</h3>
        <dl>
          <dt>cmi.core.lesson_location</dt>
          <dd>{slideId}</dd>
          <dt>cmi.suspend_data</dt>
          <dd>{suspend}</dd>
        </dl>
      </div>
    </aside>
  );
}
