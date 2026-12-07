import { ChevronRight, PlayCircle } from 'lucide-react';
import { CERT_RENEWAL, MODULE_LESSONS } from '@/data/corven/_shared/constants';
import { LMS_RECORD, TRAINING_IDS, techPackage, type TrainingItem, type TrainingProgress } from '@/data/corven/_shared/training';
import { LOOK, lmsStatus } from './lmsLook';

interface LmsCoursePageProps {
  item: TrainingItem;
  progress: TrainingProgress;
  onHome: () => void;
  onLaunch: () => void;
}

/** One item's page: its facts, its source or why it is required, and launch when it plays. */
export default function LmsCoursePage({ item, progress, onHome, onLaunch }: LmsCoursePageProps) {
  const st = lmsStatus(item, progress);
  const isPc9 = item.id === TRAINING_IDS.pc9;
  const pkg = techPackage();
  const look = LOOK[item.id];
  const title = isPc9 ? pkg.title : item.title;
  return (
    <>
      <div className="lms-crumbs">
        <button type="button" className="lms-link" onClick={onHome}>
          Home
        </button>
        <ChevronRight size={14} aria-hidden="true" />
        <span>{title}</span>
      </div>
      <div className="lms-course">
        <div className="lms-panel">
          <span className={`lms-status ${st.cls}`}>{st.label}</span>
          <h1 className="lms-h1">
            {title}
          </h1>
          <dl className="lms-facts">
            <div>
              <dt>Type</dt>
              <dd>{isPc9 ? pkg.standard : look?.type}</dd>
            </div>
            <div>
              <dt>Version</dt>
              <dd>{isPc9 ? pkg.version : 'Catalog'}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{item.minutes} minutes</dd>
            </div>
            <div>
              <dt>{item.id === TRAINING_IDS.renewal ? 'Certification expires' : 'Due'}</dt>
              <dd>{item.dueLabel}, 2026</dd>
            </div>
          </dl>

          {isPc9 ? (
            <p className="lms-source">
              <b>Source: Corven Workforce Readiness.</b> Generated from {LMS_RECORD.sop}. Reviewed and approved by {LMS_RECORD.approvedBy},{' '}
              {LMS_RECORD.date}.
            </p>
          ) : (
            <p className="lms-note">{item.why}</p>
          )}

          <div className="lms-actions">
            {st.launch ? (
              <button type="button" className="lms-btn" onClick={onLaunch}>
                <PlayCircle aria-hidden="true" />
                {st.launch}
              </button>
            ) : (
              <button type="button" className="lms-btn" disabled>
                {st.blocked}
              </button>
            )}
            {isPc9 && (
              <span className="lms-tile-meta">
                Package {pkg.file}, imported {pkg.importedAt}, replaced {pkg.replacedAt}
              </span>
            )}
          </div>
        </div>

        <div className="lms-panel">
          <h3>{isPc9 ? 'Course outline' : 'About this item'}</h3>
          {isPc9 ? (
            <ul className="lms-outline">
              {MODULE_LESSONS.map((l, i) => (
                <li key={l.title}>
                  <span>
                    {i + 1}. {l.title}
                  </span>
                  <span>{l.minutes} min</span>
                </li>
              ))}
            </ul>
          ) : item.id === TRAINING_IDS.renewal ? (
            <ul className="lms-outline">
              {CERT_RENEWAL.lessons.map((l, i) => (
                <li key={l.title}>
                  <span>
                    {i + 1}. {l.title}
                  </span>
                  <span>{l.date}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="lms-note flush">
              {item.id === TRAINING_IDS.hand
                ? 'A catalog course that was already in the LMS. It was not generated, so it is not playable in this demo.'
                : 'The vendor introduction to the PC-9. It is replaced by the generated PC-9 course and clears when that is passed.'}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
