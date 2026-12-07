import { ChevronRight, MonitorPlay } from 'lucide-react';
import { pctWidth } from '@/components/workforce-training/shared/widths';
import type { TechState } from '@/components/workforce-training/technician/techState';
import { MARCUS } from '@/data/corven/_shared/constants';
import { PC9_LOCKOUT_TECH } from '@/data/corven/_shared/courses/pc9LockoutTech';
import {
  LMS_RECORD,
  TRAINING_IDS,
  marcusTraining,
  techPackage,
  type TrainingItem,
  type TrainingProgress,
} from '@/data/corven/_shared/training';
import { LOOK, lmsStatus, shortDate } from './lmsLook';

interface LmsHomeProps {
  items: TrainingItem[];
  progress: TrainingProgress;
  state: TechState;
  onOpen: (id: string) => void;
  onTranscript: () => void;
}

/** The learner's home page: Required for You, In progress, and the latest of the transcript. */
export default function LmsHome({ items, progress, state, onOpen, onTranscript }: LmsHomeProps) {
  const inProgress = progress.started && !progress.passed;
  const total = PC9_LOCKOUT_TECH.slides.length;
  const at = Math.min(total, state.slide + 1);
  return (
    <>
      <h1 className="lms-h1">Welcome back, Marcus</h1>
      <p className="lms-sub">Field Service Technician II · {MARCUS.yard}</p>

      <section className="lms-sec" aria-labelledby="lms-required">
        <div className="lms-sec-head">
          <h2 id="lms-required">Required for You</h2>
          <span>Sorted by due date</span>
        </div>
        <div className="lms-tiles">
          {items.map((item) => {
            const look = LOOK[item.id];
            if (!look) return null;
            const Icon = look.icon;
            const st = lmsStatus(item, progress);
            return (
              <button key={item.id} type="button" className="lms-tile" onClick={() => onOpen(item.id)}>
                <span className={`lms-thumb ${look.thumb}`}>
                  <Icon aria-hidden="true" />
                  <span className="lms-due">
                    {item.id === TRAINING_IDS.renewal ? 'Expires' : 'Due'} {shortDate(item.due)}
                  </span>
                </span>
                <span className="lms-tile-body">
                  <span className="lms-tile-title">{item.id === TRAINING_IDS.pc9 ? techPackage().title : item.title}</span>
                  <span className="lms-tile-meta">
                    {look.type} · {item.minutes} min
                  </span>
                  <span className={`lms-status ${st.cls}`}>{st.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="lms-sec" aria-labelledby="lms-progress">
        <div className="lms-sec-head">
          <h2 id="lms-progress">In progress</h2>
        </div>
        {inProgress ? (
          <div className="lms-row">
            <MonitorPlay aria-hidden="true" />
            <div className="grow">
              <p className="lms-strong">{techPackage().title}</p>
              <p className="lms-tile-meta">
                Slide {at} of {total}
              </p>
              <div className="lms-bar" aria-hidden="true">
                <i style={pctWidth((at / total) * 100)} />
              </div>
            </div>
            <button type="button" className="lms-btn small" onClick={() => onOpen(TRAINING_IDS.pc9)}>
              Resume
            </button>
          </div>
        ) : (
          <p className="lms-empty">Nothing in progress.</p>
        )}
      </section>

      <section className="lms-sec" aria-labelledby="lms-transcript">
        <div className="lms-sec-head">
          <h2 id="lms-transcript">Transcript</h2>
          <button type="button" className="lms-link" onClick={onTranscript}>
            View all
          </button>
        </div>
        <TranscriptTable progress={progress} limit={4} />
      </section>
    </>
  );
}

interface LmsTranscriptProps {
  progress: TrainingProgress;
  onHome: () => void;
}

/** The full transcript page. */
export function LmsTranscript({ progress, onHome }: LmsTranscriptProps) {
  const { completed } = marcusTraining(progress);
  return (
    <>
      <div className="lms-crumbs">
        <button type="button" className="lms-link" onClick={onHome}>
          Home
        </button>
        <ChevronRight size={14} aria-hidden="true" />
        <span>Transcript</span>
      </div>
      <h1 className="lms-h1">Transcript</h1>
      <p className="lms-sub">{completed.length} completions in the last 12 months</p>
      <div className="lms-sec">
        <TranscriptTable progress={progress} />
      </div>
    </>
  );
}

interface TranscriptTableProps {
  progress: TrainingProgress;
  /** Show only the most recent rows. */
  limit?: number;
}

function TranscriptTable({ progress, limit }: TranscriptTableProps) {
  const { completed } = marcusTraining(progress);
  const rows = limit ? completed.slice(0, limit) : completed;
  const result = (c: TrainingItem) => {
    if (c.id === TRAINING_IDS.pc9) return `Passed, score ${LMS_RECORD.score}`;
    if (c.id === TRAINING_IDS.vendor) return 'Superseded';
    return 'Completed';
  };
  return (
    <table className="lms-table">
      <thead>
        <tr>
          <th scope="col">Course</th>
          <th scope="col">Type</th>
          <th scope="col">Completed</th>
          <th scope="col">Result</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((c) => (
          <tr key={c.id} className={c.completedLabel === 'Today' ? 'new' : ''}>
            <td>
              <span className="lms-strong">{c.id === TRAINING_IDS.pc9 ? techPackage().title : c.title}</span>
            </td>
            <td>{LOOK[c.id]?.type ?? c.type}</td>
            <td className="num">{c.completedLabel === 'Today' ? `Today, ${LMS_RECORD.date}` : c.completedLabel}</td>
            <td>{result(c)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
