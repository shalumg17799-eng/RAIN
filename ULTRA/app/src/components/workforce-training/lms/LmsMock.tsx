import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, LogOut, TableProperties } from 'lucide-react';
import './lmsMock.css';
import CoursePlayer from '@/components/workforce-training/course/CoursePlayer';
import { closeThenSend } from '@/components/workforce-training/shared/overlayStore';
import { useTechState, progressOf } from '@/components/workforce-training/technician/techState';
import { LMS, MARCUS_REQUIRED, TRAINING_IDS, byDueDate, techPackage } from '@/data/corven/_shared/training';
import LmsHome, { LmsTranscript } from './LmsHome';
import LmsCoursePage from './LmsCoursePage';
import LmsTrackingData from './LmsTrackingData';

interface LmsMockProps {
  onClose: () => void;
  /** The page it opens on: 'home' (default), 'course', 'player' or 'transcript'. */
  page?: string;
}

/**
 * Corven Learning: the LMS Marcus already uses, mocked.
 *
 * WHY IT EXISTS. "Works with what you have" is a claim until someone sees the
 * generated course sitting in an ordinary LMS, in the ordinary Required for You
 * list, with an ordinary completion on the transcript. So this overlay is
 * unmistakably a different product: its own palette, its own type, its own top
 * bar, and a strip above it that says you have left the platform.
 *
 * VENDOR NEUTRAL. It follows the conventions a mainstream enterprise LMS uses
 * (required learning first, sorted by due date, the due date on the tile, an
 * explicit Overdue status, a transcript) and carries no vendor's name, logo or
 * trade dress. The Data Sources posture statement says so.
 *
 * ONE COURSE IS PLAYABLE. The PC-9 course launches the same 15 slides in the
 * LMS's own player frame (the course player in embedded mode), with a toggle
 * that shows what the package reports. The renewal lessons and the hand safety
 * refresher are listed but do not launch, and say why.
 *
 * It reads `techState`, so it shows the truth for the moment it is opened:
 * "Completed today, score 100" only once he has actually passed.
 */

export default function LmsMock({ onClose, page: initialPage = 'home' }: LmsMockProps) {
  const state = useTechState();
  const progress = progressOf(state);
  const [page, setPage] = useState(initialPage);
  const [courseId, setCourseId] = useState<string>(TRAINING_IDS.pc9);
  const [tracking, setTracking] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    rootRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Escape steps back out: player, then course page, then out of the LMS. The
  // embedded course player gets first refusal (it listens in the capture phase
  // and stops the event when it had something of its own to close).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (page === 'player') setPage('course');
      else if (page === 'course') setPage('home');
      else onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [page, onClose]);

  const items = byDueDate(MARCUS_REQUIRED);
  const open = (id: string) => {
    setCourseId(id);
    setPage('course');
  };
  const pkg = techPackage();
  const courseItem = MARCUS_REQUIRED.find((i) => i.id === courseId);

  const lms = (
    <div ref={rootRef} className="cv-lms" role="dialog" aria-modal="true" aria-label={`${LMS.name}, learning management system`} tabIndex={-1}>
      <div className="lms-strip">
        <span className="where">
          <LogOut aria-hidden="true" />
          {LMS.strip}
        </span>
        <button type="button" onClick={onClose}>
          <ArrowLeft aria-hidden="true" />
          {LMS.back}
        </button>
      </div>

      <header className="lms-top">
        <div className="lms-logo">
          <span className="mk" aria-hidden="true">
            CL
          </span>
          {LMS.name}
        </div>
        <nav className="lms-nav" aria-label={`${LMS.name} sections`}>
          <button type="button" className={page !== 'transcript' ? 'on' : ''} onClick={() => setPage('home')}>
            Home
          </button>
          <button type="button" className={page === 'transcript' ? 'on' : ''} onClick={() => setPage('transcript')}>
            Transcript
          </button>
        </nav>
        <div className="lms-who">
          <span>Marcus Bell</span>
          <span className="av" aria-hidden="true">
            MB
          </span>
        </div>
      </header>

      {page === 'player' ? (
        <div className="lms-player">
          <div className="lms-player-bar">
            <span className="ttl">{pkg.title}</span>
            <span className="tag">
              {pkg.standard} · v{pkg.version}
            </span>
            <span className="sp" />
            <button type="button" className={tracking ? 'on' : ''} aria-pressed={tracking} onClick={() => setTracking((v) => !v)}>
              <TableProperties aria-hidden="true" />
              {tracking ? 'Hide tracking data' : 'Show tracking data'}
            </button>
            <button type="button" onClick={() => setPage('course')}>
              <LogOut aria-hidden="true" />
              Exit course
            </button>
          </div>
          <div className="lms-player-main">
            <div className="lms-frame">
              <CoursePlayer mode="embedded" onClose={() => setPage('course')} onSubmit={() => closeThenSend(onClose, 'Submit my knowledge check')} />
            </div>
            {tracking && <LmsTrackingData state={state} />}
          </div>
        </div>
      ) : (
        <div className="lms-page">
          <div className="lms-wrap">
            {page === 'home' && <LmsHome items={items} progress={progress} state={state} onOpen={open} onTranscript={() => setPage('transcript')} />}
            {page === 'course' && courseItem && (
              <LmsCoursePage
                item={courseItem}
                progress={progress}
                onHome={() => setPage('home')}
                onLaunch={() => setPage('player')}
              />
            )}
            {page === 'transcript' && <LmsTranscript progress={progress} onHome={() => setPage('home')} />}
          </div>
        </div>
      )}
    </div>
  );

  return createPortal(lms, document.body);
}
