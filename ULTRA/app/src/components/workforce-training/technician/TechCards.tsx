import { MonitorPlay, GraduationCap, ExternalLink } from 'lucide-react';
import TrainingCard from '@/components/workforce-training/shared/TrainingCard';
import ScormDownloadButton from '@/components/workforce-training/scorm/ScormDownloadButton';
import { Bar, Meta } from '@/components/workforce-training/shared/TrainingBits';
import { openOverlay } from '@/components/workforce-training/shared/overlayStore';
import { useTechState } from './techState';
import { PC9_LOCKOUT_TECH, lessonOfSlide } from '@/data/corven/_shared/courses/pc9LockoutTech';
import { LMS, LMS_RECORD, PASSED_LABEL, techPackage } from '@/data/corven/_shared/training';
import { MODULE_LESSONS, SOP, SOP_CHANGE } from '@/data/corven/_shared/constants';

export { KnowledgeCheckCard } from './KnowledgeCheckCard';
export type { KnowledgeCheckCardProps } from './KnowledgeCheckCard';

/**
 * What stays in the thread once the course player is closed: the course, how
 * far he is through it, and a way back in. His place is the shared slide
 * position, so Resume opens on the slide he left.
 */
export function CourseLaunchCard() {
  const state = useTechState();
  const course = PC9_LOCKOUT_TECH;
  const total = course.slides.length;
  const at = Math.min(total, state.slide + 1);
  const lesson = lessonOfSlide(state.slide);
  const started = state.furthest > 0;
  return (
    <TrainingCard
      eyebrow={`Full course · ${SOP.id} rev ${course.sopRevision}`}
      title={course.title}
      source="SOP and Equipment Document Library · Learning Management System"
      freshness={`Regenerated today, ${SOP_CHANGE.regeneratedAt}`}
    >
      <div className="grid grid-cols-3 gap-2">
        <Meta icon={MonitorPlay} label="Slides" value={`${total}`} />
        <Meta label="Duration" value={`${course.minutes} minutes`} />
        <Meta label="Lessons" value={`${MODULE_LESSONS.length}`} />
      </div>
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-[12px] text-text-muted">
          <span>
            {state.passed
              ? `${PASSED_LABEL}`
              : started
              ? `Slide ${at} of ${total}${lesson > 0 ? ` · lesson ${lesson}: ${MODULE_LESSONS[lesson - 1].title}` : ''}`
              : 'Not started'}
          </span>
          <span className="tabular-nums">{Math.round((at / total) * 100)}%</span>
        </div>
        <Bar pct={(at / total) * 100} tone={state.passed ? 'good' : 'brand'} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => openOverlay('course', { mode: 'learner' })}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-brand-hover"
        >
          <MonitorPlay className="h-4 w-4" aria-hidden="true" />
          {state.passed ? 'Review the course' : started ? 'Resume the course' : 'Open the course'}
        </button>
        <p className="text-[12px] text-text-muted">Narration, captions, back and next, one practice, and the knowledge check.</p>
      </div>
    </TrainingCard>
  );
}

/**
 * The system-of-record receipt for the LMS turn: the package the course was
 * published as, and what his transcript holds. Before he has passed it says so
 * plainly, and shows only that the course is there.
 */
export function LmsRecordCard() {
  const { passed } = useTechState();
  const pkg = techPackage();
  const rows: [string, string][] = passed
    ? [
        ['Status', `Completed, ${PASSED_LABEL.toLowerCase()}`],
        ['Score', `${LMS_RECORD.score}`],
        ['Time', `${LMS_RECORD.minutes} minutes`],
        ['Recorded', LMS_RECORD.date],
      ]
    : [
        ['Status', 'Assigned, not completed yet'],
        ['Due', 'June 22'],
        ['Duration', `${pkg.minutes} minutes`],
        ['Enrolled', `${pkg.enrolled} technicians`],
      ];
  return (
    <TrainingCard
      eyebrow={`${LMS.name} · your LMS`}
      title={pkg.title}
      source="Learning Management System"
      freshness={passed ? 'Just now' : `Imported today, ${pkg.importedAt}`}
    >
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {rows.map(([k, v]) => (
          <div key={k} className="rounded-lg border border-border-subtle bg-surface-2 px-3 py-2">
            <dt className="text-[10.5px] font-medium uppercase tracking-[0.06em] text-text-muted">{k}</dt>
            <dd className="mt-0.5 text-[13px] font-semibold leading-snug text-text">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[12px] leading-relaxed text-text-muted">
        Published as <span className="font-medium text-text">{pkg.file}</span>, {pkg.standard}, version {pkg.version}. Built from{' '}
        {LMS_RECORD.sop}, reviewed and approved by {LMS_RECORD.approvedBy}.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => openOverlay('lms', { view: 'learner' })}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-[13px] font-semibold text-text hover:border-brand/40 hover:text-brand"
        >
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          Open {LMS.name}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <ScormDownloadButton />
      </div>
    </TrainingCard>
  );
}
