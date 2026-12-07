import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { BatteryFull, Check, ChevronLeft, ChevronRight, CloudOff, SignalHigh, Wifi, X } from 'lucide-react';
import { LessonBody } from './LessonContent';
import { useTechState, setSlide, progressOf, type TechState } from './techState';
import { pctWidth } from '@/components/workforce-training/shared/widths';
import {
  APPROVAL_TIMELINE,
  DEMO_TODAY_PHONE,
  MARCUS_PHONE_TIME,
  MODULE_LESSONS,
  MODULE_MINUTES,
  MARCUS,
  MODULE_DUE,
  daysFromToday,
} from '@/data/corven/_shared/constants';
import { firstSlideOfLesson, lessonOfSlide } from '@/data/corven/_shared/courses/pc9LockoutTech';
import { TRAINING_IDS, isOverdue, marcusSummary, marcusTraining } from '@/data/corven/_shared/training';

/**
 * Marcus on his phone.
 *
 * THE DEVICE RULE. A phone frame appears only when the story is that he is on
 * his phone, and then it is the only thing on screen: a dark, plain stage and
 * one phone. No sidebar, no thread, no desktop chrome. This is also the only
 * place the phone-only copy lives ("works offline", "syncs when you are back
 * in coverage").
 *
 * THE SPIKE, AND WHAT IT FOUND. The spec's preferred approach was to load the
 * real app at phone width inside the frame. Sign-in and the persona choice are
 * in sessionStorage and would carry into a same-origin frame, but his progress
 * is module state and would not: the framed app would open on a fresh greeting,
 * wait out the typing delay, and show lesson 1 with none of his place kept. It
 * also has no lock screen to show. So this is the fallback the spec names:
 * three purpose-built screens that reuse the same lesson content and the same
 * training list, reading the same `techState`.
 *
 * On an actual phone-width viewport the bezel is dropped, so a real phone never
 * shows a phone inside a phone.
 */
export interface PhoneStageProps {
  onClose: () => void;
}

type Screen = 'lock' | 'list' | 'lesson';

/**
 * The stage's dark tones, derived from the client's brand so they are tokens,
 * not literals: the room behind the phone, the lock screen's gradient (also
 * the lock-screen status bar), and a neutral near-black for the bezel.
 */
const STAGE_BG = 'bg-[color-mix(in_srgb,var(--color-brand)_20%,black)]';
const STATUS_BAR_DARK = 'bg-[color-mix(in_srgb,var(--color-brand)_53%,black)]';
const LOCK_GRADIENT = 'from-[color-mix(in_srgb,var(--color-brand)_53%,black)] to-[color-mix(in_srgb,var(--color-brand)_33%,black)]';
const BEZEL = 'sm:border-[color:color-mix(in_srgb,var(--color-text-muted)_28%,black)]';

export default function PhoneStage({ onClose }: PhoneStageProps) {
  const state = useTechState();
  // The notification brings him straight to lesson 1, unless he is further in.
  const [screen, setScreen] = useState<Screen>('lock');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    rootRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const openLesson = () => {
    if (lessonOfSlide(state.slide) === 0) setSlide(firstSlideOfLesson(1));
    setScreen('lesson');
  };

  const stage = (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="The PC-9 module on Marcus's phone"
      tabIndex={-1}
      className={`fixed inset-0 z-[2147483000] flex items-center justify-center ${STAGE_BG} outline-none sm:p-6`}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close the phone view"
        className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 hover:bg-white/15 hover:text-white"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* The phone. Bezel from sm up; full-bleed on a real phone-width screen. */}
      <div className={`flex h-full w-full flex-col overflow-hidden bg-surface sm:aspect-[9/19] sm:h-[min(820px,calc(100vh-3rem))] sm:w-auto sm:rounded-[2.6rem] sm:border-[11px] ${BEZEL} sm:shadow-[0_30px_90px_rgba(0,0,0,0.6)]`}>
        <StatusBar dark={screen === 'lock'} />
        {screen === 'lock' && <LockScreen onOpen={openLesson} />}
        {screen === 'list' && <ListScreen state={state} onOpenLesson={openLesson} />}
        {screen === 'lesson' && <LessonScreen state={state} onList={() => setScreen('list')} />}
      </div>
    </div>
  );

  return createPortal(stage, document.body);
}

function StatusBar({ dark }: { dark: boolean }) {
  return (
    <div
      className={`hidden flex-none items-center justify-between px-6 pb-1 pt-2.5 text-[12px] font-semibold sm:flex ${
        dark ? `${STATUS_BAR_DARK} text-white` : 'bg-brand text-white'
      }`}
      aria-hidden="true"
    >
      <span className="tabular-nums">{MARCUS_PHONE_TIME}</span>
      <span className="flex items-center gap-1.5">
        <SignalHigh className="h-3.5 w-3.5" />
        <Wifi className="h-3.5 w-3.5" />
        <BatteryFull className="h-4 w-4" />
      </span>
    </div>
  );
}

/** Screen 1: the notification that brings him in. */
function LockScreen({ onOpen }: { onOpen: () => void }) {
  return (
    <div className={`flex min-h-0 flex-1 flex-col bg-gradient-to-b ${LOCK_GRADIENT} px-4 pb-8 text-white`}>
      <div className="pb-8 pt-10 text-center">
        <p className="text-[15px] font-medium text-white/75">{DEMO_TODAY_PHONE}</p>
        <p className="text-[68px] font-semibold leading-none tracking-tight tabular-nums">{MARCUS_PHONE_TIME}</p>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="w-full cursor-pointer rounded-2xl border border-white/10 bg-white/[0.14] p-3.5 text-left backdrop-blur hover:bg-white/20"
      >
        <span className="mb-1.5 flex items-center justify-between text-[11.5px] text-white/70">
          <span className="flex items-center gap-1.5 font-semibold uppercase tracking-wide">
            <img src="/logos/corven-mark.svg" alt="" className="h-4 w-4 rounded" />
            Corven Workforce Readiness
          </span>
          <span>{APPROVAL_TIMELINE.published}</span>
        </span>
        <span className="block text-[15px] font-semibold leading-snug">New: PC-9 lockout module</span>
        <span className="block text-[14px] leading-snug text-white/85">
          {MODULE_MINUTES} minutes, built for {MARCUS.unit}. Due {MODULE_DUE.label}.
        </span>
      </button>
      <p className="mt-auto text-center text-[12.5px] text-white/55">Tap the notification to open lesson 1</p>
    </div>
  );
}

interface AppBarProps {
  title: string;
  sub?: string;
  onBack?: () => void;
  backLabel?: string;
}

function AppBar({ title, sub, onBack, backLabel }: AppBarProps) {
  return (
    <div className="flex flex-none items-center gap-2 bg-brand px-3 pb-3 pt-3 pr-14 text-white sm:pr-3 sm:pt-1.5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          className="-ml-1 flex h-9 w-9 flex-none cursor-pointer items-center justify-center rounded-full hover:bg-white/15"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
      <div className="min-w-0">
        <p className="truncate text-[16px] font-semibold leading-tight">{title}</p>
        {sub && <p className="truncate text-[12px] text-white/80">{sub}</p>}
      </div>
    </div>
  );
}

/** Screen 2: My Training in its phone layout. Same items, same numbers. */
function ListScreen({ state, onOpenLesson }: { state: TechState; onOpenLesson: () => void }) {
  const progress = progressOf(state);
  const { required } = marcusTraining(progress);
  const summary = marcusSummary(progress);
  return (
    <>
      <AppBar title="My Training" sub={`${summary.outstanding} required · ${summary.overdue} overdue`} />
      <div className="min-h-0 flex-1 overflow-y-auto bg-surface-2 px-3 py-3">
        <ul className="space-y-2.5">
          {required.map((item, i) => {
            const days = item.due ? daysFromToday(item.due) : null;
            const overdue = isOverdue(item);
            const superseded = item.status === 'superseded';
            const isPc9 = item.id === TRAINING_IDS.pc9;
            const when = superseded ? 'Clears itself' : overdue ? `${-(days ?? 0)} days overdue` : `${days} days left`;
            const tagClass = `block w-full rounded-xl border bg-surface p-3 text-left ${
              i === 0 && isPc9 ? 'cursor-pointer border-brand/45' : 'border-border'
            } ${superseded ? 'opacity-70' : ''}`;
            const content: ReactNode = (
              <>
                {i === 0 && isPc9 && <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.07em] text-brand">Do this first</span>}
                <span className="block text-[14px] font-semibold leading-snug text-text">{item.title}</span>
                <span className="mt-1.5 flex items-baseline justify-between gap-3">
                  <span className={`text-[20px] font-semibold leading-none tabular-nums text-text ${superseded ? 'line-through decoration-text-subtle' : ''}`}>
                    {item.minutes} <span className="text-[13px]">min</span>
                  </span>
                  <span
                    className={`text-[15px] font-semibold tabular-nums ${
                      superseded ? 'text-text-muted' : overdue ? 'text-critical' : isPc9 ? 'text-warning' : 'text-text'
                    }`}
                  >
                    {when}
                  </span>
                </span>
                <span className="mt-1.5 block text-[12px] leading-snug text-text-muted">{item.why}</span>
                {isPc9 && (
                  <span className="mt-2 flex items-center justify-end gap-0.5 text-[12.5px] font-semibold text-brand">
                    {item.status === 'in-progress' ? 'Resume' : 'Start'}
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </>
            );
            return (
              <li key={item.id}>
                {isPc9 ? (
                  <button type="button" onClick={onOpenLesson} className={tagClass}>
                    {content}
                  </button>
                ) : (
                  <div className={tagClass}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-center text-[11.5px] text-text-muted">
          {summary.completed} of {summary.total} completed in the last 12 months
        </p>
      </div>
    </>
  );
}

/** Screen 3: the lesson, at the size of the screen he is holding. */
function LessonScreen({ state, onList }: { state: TechState; onList: () => void }) {
  const last = MODULE_LESSONS.length;
  const lesson = Math.max(1, lessonOfSlide(state.slide));
  const go = (n: number) => setSlide(firstSlideOfLesson(Math.max(1, Math.min(last, n))));
  return (
    <>
      <AppBar title={`Lesson ${lesson} of ${last}`} sub={`PC-9 lockout · ${MARCUS.unit}`} onBack={onList} backLabel="Back to My Training" />
      <div className="h-1 flex-none bg-surface-2" aria-hidden="true">
        <div className="h-full bg-[var(--color-accent)] transition-all" style={pctWidth((lesson / last) * 100)} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <LessonBody lesson={lesson} size="sm" />
        {lesson === last && (
          <p className="mt-3 flex items-center gap-1.5 text-[12px] text-text-muted">
            <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
            The three questions are in the conversation, or in the full course.
          </p>
        )}
      </div>
      <p className="flex flex-none items-center justify-center gap-1.5 border-t border-border-subtle px-3 py-1.5 text-[11px] text-text-muted">
        <CloudOff className="h-3 w-3" aria-hidden="true" />
        Works offline. Progress syncs when you are back in coverage.
      </p>
      <div className="flex flex-none items-center justify-between border-t border-border-subtle px-3 pb-4 pt-2.5">
        <button
          type="button"
          onClick={() => go(lesson - 1)}
          disabled={lesson === 1}
          className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2.5 text-[14px] font-medium text-text-muted disabled:cursor-default disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>
        <button
          type="button"
          onClick={() => go(lesson + 1)}
          disabled={lesson === last}
          className="flex cursor-pointer items-center gap-1 rounded-lg bg-brand px-4 py-2.5 text-[14px] font-semibold text-white disabled:cursor-default disabled:opacity-30"
        >
          Continue
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
