import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Captions,
  ChevronLeft,
  ChevronRight,
  ListOrdered,
  MessageCircleQuestion,
  Pause,
  Play,
  ScrollText,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { now } from '@core/clock';
import './coursePlayer.css';
import SlideView from './CourseSlides';
import CourseAskSheet from './CourseAskSheet';
import CourseLessonMenu, { CourseLessonPopover } from './CourseLessonMenu';
import CourseTranscript from './CourseTranscript';
import useCourseNarration from './useCourseNarration';
import { matchAsk, nextAskId, type AskMessage } from './courseAsk';
import { FALLBACK_MS, sizerStyle, stageStyle, type CourseMode } from './courseStage';
import useStageFit from './useStageFit';
import { pctWidth } from '@/components/workforce-training/shared/widths';
import { closeThenSend } from '@/components/workforce-training/shared/overlayStore';
import { useTechState, setSlide } from '@/components/workforce-training/technician/techState';
import { MODULE_LESSONS } from '@/data/corven/_shared/constants';
import { PC9_LOCKOUT_TECH, firstSlideOfLesson } from '@/data/corven/_shared/courses/pc9LockoutTech';
import type { CourseSlide } from '@/data/corven/_shared/courses/types';

interface CoursePlayerProps {
  /** `learner` full screen (default), `embedded` in the LMS frame, or the read-only `review`. */
  mode?: CourseMode;
  onClose: () => void;
  /** What the result slide's submit does. Defaults to closing and sending the submit turn. */
  onSubmit?: () => void;
}

/**
 * The course player: the PC-9 lockout course as a full CBT.
 *
 * FORKED from the USSFCU presentation deck's shape (a fixed 16:9 stage scaled
 * to fit, a slim header, a control bar) into the Corven folder, with its own
 * scoped stylesheet and its own narration hook, so that deck cannot be
 * affected. Where the deck hard-codes seven slide components, this renders any
 * `CourseDefinition`.
 *
 * PARITY WITH AN AUTHORING TOOL, item by item:
 *   audio          narration per slide, play and pause, mute, a progress bar.
 *                  Captions and a transcript are always available. Audio never
 *                  starts by itself.
 *   on-screen text short lines from the slide's `body`, never the script.
 *   next and back  buttons, arrow keys, a lesson menu, slide dots, "8 of 15".
 *   quizzes        one question per slide, immediate feedback, a result slide.
 *   animation      steps revealed in order, the PG-3 gauge falling to zero.
 *   interaction    hotspots on the unit, and one ordering exercise.
 *   resume         opens on the last slide viewed.
 * And one thing an authoring tool has no equivalent for: ask a question about
 * the slide you are on.
 *
 * MODES. `learner` is Marcus, full screen. `embedded` is the same player inside
 * the Corven Learning player frame, with its own header hidden. `review` is
 * Priya reading the generated course before anyone is assigned it: the same
 * fifteen slides, read-only.
 *
 * WHY REVIEW IS READ-ONLY, AND WHY IT KEEPS ITS OWN PLACE. A reviewer paging
 * through the course must not write to `techState` — that store is one
 * learner's progress, and Priya's read-through would otherwise surface as
 * Marcus's position on a dashboard she never opened. So review mode holds its
 * own slide index, answers nothing, and shows each question with its correct
 * answer already marked instead of offering a quiz. Learner and embedded
 * behaviour is untouched.
 *
 * His place is `techState.slide`, shared with the inline module and the phone.
 */
export default function CoursePlayer({ mode = 'learner', onClose, onSubmit }: CoursePlayerProps) {
  const course = PC9_LOCKOUT_TECH;
  const N = course.slides.length;
  const embedded = mode === 'embedded';
  const review = mode === 'review';
  const state = useTechState();
  const [reviewSlide, setReviewSlide] = useState(0);
  const idx = Math.max(0, Math.min(N - 1, review ? reviewSlide : state.slide));
  const slide = course.slides[idx];

  const { fitRef, scale } = useStageFit();
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [audioOn, setAudioOn] = useState(true);
  const [captions, setCaptions] = useState(false);
  const [transcript, setTranscript] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [askInput, setAskInput] = useState('');
  const [askMessages, setAskMessages] = useState<AskMessage[]>([]);
  const [askTyping, setAskTyping] = useState(false);

  const narr = useCourseNarration();
  const rootRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const askGen = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const idxRef = useRef(idx);
  useEffect(() => {
    idxRef.current = idx;
  });

  const stopAudio = useCallback(() => {
    narr.cancel();
    clearInterval(timerRef.current);
    setPlaying(false);
    setProgress(0);
  }, [narr]);

  // Changing slide always stops the voice: audio never starts by itself.
  const go = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(N - 1, i));
      if (next === idxRef.current) return;
      stopAudio();
      setMenuOpen(false);
      if (review) setReviewSlide(next);
      else setSlide(next);
    },
    [N, stopAudio, review],
  );
  const next = useCallback(() => go(idxRef.current + 1), [go]);
  const prev = useCallback(() => go(idxRef.current - 1), [go]);

  // Full screen only: lock the page behind it, and take focus.
  useEffect(() => {
    if (embedded) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    rootRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [embedded]);

  // `cancel` is stable for the life of the player, so this runs on unmount only.
  const cancelNarration = narr.cancel;
  useEffect(
    () => () => {
      cancelNarration();
      clearInterval(timerRef.current);
    },
    [cancelNarration],
  );

  // Arrow keys move, Escape backs out one layer at a time.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = e.target instanceof HTMLElement ? e.target.tagName : undefined;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') {
        if (askOpen) setAskOpen(false);
        else if (menuOpen) setMenuOpen(false);
        else if (!embedded) onClose?.();
        else return;
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [next, prev, askOpen, menuOpen, embedded, onClose]);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [askMessages, askTyping, askOpen]);

  const togglePlay = () => {
    if (playing) {
      narr.pause();
      clearInterval(timerRef.current);
      setPlaying(false);
      return;
    }
    setPlaying(true);
    if (audioOn && narr.supported) {
      if (narr.isPaused()) {
        narr.resume();
        return;
      }
      narr.speak(slide.id, slide.narration, {
        nextSlideId: course.slides[idx + 1]?.id,
        onProgress: (p) => setProgress(Math.round(p * 100)),
        onEnd: () => setPlaying(false),
      });
      return;
    }
    // Muted, or no voice available: the bar still runs so captions can be read to it.
    const started = now() - (progress / 100) * FALLBACK_MS;
    timerRef.current = setInterval(() => {
      const p = Math.min(100, ((now() - started) / FALLBACK_MS) * 100);
      setProgress(p);
      if (p >= 100) {
        clearInterval(timerRef.current);
        setPlaying(false);
      }
    }, 100);
  };

  const toggleAudio = () => {
    stopAudio();
    setAudioOn((on) => !on);
  };

  // ─── Ask about this slide (scripted) ─────────────────────────────────
  const deliver = (question: string, answer: string, from: CourseSlide | null) => {
    const gen = ++askGen.current;
    setAskMessages((m) => [...m, { id: nextAskId(), role: 'user', text: question }]);
    setAskTyping(true);
    setTimeout(() => {
      if (gen !== askGen.current) return;
      setAskTyping(false);
      setAskMessages((m) => [...m, { id: nextAskId(), role: 'ai', text: answer, from }]);
    }, 800);
  };

  const openAsk = () => {
    stopAudio();
    setMenuOpen(false);
    setAskOpen(true);
  };

  const submitAsk = () => {
    const text = askInput.trim();
    if (!text) return;
    setAskInput('');
    openAsk();
    const hit = matchAsk(course, slide, text);
    if (hit) deliver(text, hit.a, hit.from);
    else
      deliver(
        text,
        'I can only answer from this course and the documents it was built from, and I do not have that. Try one of the questions for this slide.',
        null,
      );
  };

  const submit = onSubmit ?? (() => closeThenSend(onClose, 'Submit my knowledge check'));
  const lessonTitle = slide.lesson > 0 ? `Lesson ${slide.lesson} of ${MODULE_LESSONS.length}` : 'Introduction';

  const player = (
    <div
      ref={rootRef}
      className={`cv-course${embedded ? ' embedded' : ''}`}
      role={embedded ? 'region' : 'dialog'}
      aria-modal={embedded ? undefined : true}
      aria-label={`${course.title}, course player`}
      tabIndex={-1}
    >
      {!embedded && (
        <div className="cv-top">
          <div className="cv-brand">
            <img src="/logos/corven-mark.svg" alt="" />
            <span className="t">{course.title}</span>
            <span className="s">
              {review ? `Reviewer preview · read only · ${lessonTitle}` : `${lessonTitle} · ${course.minutes} minutes`}
            </span>
          </div>
          <div className="cv-topright">
            <button type="button" className={`cv-tbtn${menuOpen ? ' on' : ''}`} onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen}>
              <ListOrdered aria-hidden="true" />
              <span className="lbl">Lessons</span>
            </button>
            <button type="button" className="cv-tbtn icon" onClick={onClose} aria-label="Close the course" title="Close the course">
              <X aria-hidden="true" />
            </button>
          </div>
          {menuOpen && <CourseLessonMenu current={slide.lesson} onPick={(n) => go(firstSlideOfLesson(n))} />}
        </div>
      )}

      <div className="cv-main">
        <div className="cv-stagewrap">
          <div className="cv-fit" ref={fitRef}>
            <div className="cv-sizer" style={sizerStyle(scale)}>
              <div className="cv-stage" style={stageStyle(scale)}>
                {/* Keyed by slide, so each visit replays its reveal and resets its practice. */}
                <SlideView
                  key={slide.id}
                  slide={slide}
                  course={course}
                  index={idx}
                  onGo={go}
                  onSubmit={submit}
                  onClose={onClose}
                  embedded={embedded}
                  review={review}
                />
              </div>
            </div>
          </div>
          {captions && (
            <div className="cv-captions" role="region" aria-label="Narration captions">
              {slide.narration}
            </div>
          )}

          {askOpen && (
            <CourseAskSheet
              slide={slide}
              index={idx}
              messages={askMessages}
              typing={askTyping}
              threadRef={threadRef}
              onAsk={deliver}
              onClose={() => setAskOpen(false)}
            />
          )}
        </div>

        {transcript && <CourseTranscript slides={course.slides} current={idx} onGo={go} onClose={() => setTranscript(false)} />}
      </div>

      <div className="cv-controls">
        <div className="cv-progress" aria-hidden="true">
          <div className="bar" style={pctWidth(progress)} />
        </div>
        <button type="button" className="cv-cbtn" onClick={togglePlay} aria-label={playing ? 'Pause narration' : 'Play narration'} title={playing ? 'Pause narration' : 'Play narration'}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          <span className="lbl">{playing ? 'Pause' : 'Narration'}</span>
        </button>
        <button type="button" className={`cv-cbtn${audioOn ? '' : ' on'}`} onClick={toggleAudio} aria-pressed={!audioOn} aria-label={audioOn ? 'Mute' : 'Unmute'} title={audioOn ? 'Mute' : 'Unmute'}>
          {audioOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
        <button type="button" className={`cv-cbtn${captions ? ' on' : ''}`} onClick={() => setCaptions((v) => !v)} aria-pressed={captions} aria-label="Captions" title="Captions">
          <Captions aria-hidden="true" />
        </button>
        <button type="button" className={`cv-cbtn${transcript ? ' on' : ''}`} onClick={() => setTranscript((v) => !v)} aria-pressed={transcript} aria-label="Transcript" title="Transcript">
          <ScrollText aria-hidden="true" />
        </button>
        {embedded && (
          <button type="button" className={`cv-cbtn${menuOpen ? ' on' : ''}`} onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-label="Lessons" title="Lessons">
            <ListOrdered aria-hidden="true" />
          </button>
        )}

        <div className="cv-ask">
          <MessageCircleQuestion aria-hidden="true" />
          <input
            type="text"
            value={askInput}
            placeholder="Ask about this slide…"
            aria-label="Ask about this slide"
            onFocus={openAsk}
            onChange={(e) => setAskInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submitAsk();
              }
            }}
          />
          <button type="button" className="send" onClick={submitAsk} aria-label="Send question">
            <Send size={14} aria-hidden="true" />
          </button>
        </div>

        <button type="button" className="cv-cbtn" onClick={prev} disabled={idx === 0} aria-label="Back">
          <ChevronLeft aria-hidden="true" />
          <span className="lbl">Back</span>
        </button>
        <div className="cv-count">
          <span className="num" aria-live="polite">
            {idx + 1} of {N}
          </span>
          <div className="cv-dots">
            {course.slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={i === idx ? 'on' : i <= (review ? reviewSlide : state.furthest) ? 'seen' : ''}
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}: ${s.heading}`}
              />
            ))}
          </div>
        </div>
        <button type="button" className="cv-cbtn primary" onClick={next} disabled={idx === N - 1} aria-label="Next">
          <span className="lbl">Next</span>
          <ChevronRight aria-hidden="true" />
        </button>
        {embedded && menuOpen && <CourseLessonPopover current={slide.lesson} onPick={(n) => go(firstSlideOfLesson(n))} />}
      </div>
    </div>
  );

  return embedded ? player : createPortal(player, document.body);
}
