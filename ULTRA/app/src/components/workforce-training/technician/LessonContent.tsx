import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, XCircle, Lock } from 'lucide-react';
import {
  MODULE_LESSONS,
  MODULE_MINUTES,
  LOCKOUT_STEPS,
  MARCUS,
  MARCUS_MISSED_STEP,
  KNOWLEDGE_CHECK,
  SOP,
} from '@/data/corven/_shared/constants';
import { PC9_LOCKOUT_TECH, UNIT_HOTSPOTS } from '@/data/corven/_shared/courses/pc9LockoutTech';

/**
 * The six lessons of the PC-9 module as readable content, with no frame of any
 * kind around them.
 *
 * Used by the inline module in the conversation (`size="md"`) and by the phone
 * stage (`size="sm"`), so the two show the same lesson and differ only in
 * scale. The wording of "if try-out fails" is read from the course definition,
 * so the lesson always carries the reviewed text and not a second copy of it.
 */

export type LessonSize = 'md' | 'sm';

interface SizeClasses {
  h: string;
  p: string;
  small: string;
  step: string;
  gauge: string;
  gaugeNum: string;
}

const SIZES: Record<LessonSize, SizeClasses> = {
  md: { h: 'text-[17px]', p: 'text-[14px]', small: 'text-[12.5px]', step: 'text-[13.5px]', gauge: 'h-24 w-24', gaugeNum: 'text-[26px]' },
  sm: { h: 'text-[15px]', p: 'text-[12.5px]', small: 'text-[11px]', step: 'text-[12px]', gauge: 'h-16 w-16', gaugeNum: 'text-[17px]' },
};

const tryOutFails = PC9_LOCKOUT_TECH.slides.find((s) => s.id === 'pc9-s10');

interface TextProps {
  size: LessonSize;
  children?: ReactNode;
}

function H({ size, children }: TextProps) {
  return <h4 className={`mb-2 font-semibold leading-snug text-text ${SIZES[size].h}`}>{children}</h4>;
}
function P({ size, children }: TextProps) {
  return <p className={`mb-2.5 leading-relaxed text-text-muted ${SIZES[size].p}`}>{children}</p>;
}

export interface LessonBodyProps {
  /** 0 is the overview; 1..6 the lessons (6 and above draw the knowledge-check lead-in). */
  lesson: number;
  size?: LessonSize;
}

export function LessonBody({ lesson, size = 'md' }: LessonBodyProps) {
  const z = SIZES[size];
  const missed = MARCUS_MISSED_STEP; // 4

  switch (lesson) {
    case 0:
      return (
        <div>
          <p className={`font-semibold uppercase tracking-[0.06em] text-brand ${z.small}`}>For Marcus · {MARCUS.unit}</p>
          <H size={size}>PC-9 Lockout/Tagout on your unit</H>
          <P size={size}>
            {MODULE_MINUTES} minutes, {MODULE_LESSONS.length} lessons. Built from {SOP.id} rev {SOP.nextRev} and the {MARCUS.yard} PC-9.
          </P>
          <ul className="space-y-1.5">
            {MODULE_LESSONS.map((l, i) => (
              <li key={l.title} className={`flex gap-2.5 text-text ${z.p}`}>
                <span className="w-4 flex-shrink-0 tabular-nums text-text-subtle">{i + 1}</span>
                <span className="min-w-0">
                  {l.title}
                  <span className="text-text-muted"> · {l.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    case 1:
      return (
        <div>
          <H size={size}>The step that matters</H>
          <P size={size}>
            On {MARCUS.nearMissDate}, on {MARCUS.unit}, control power was isolated before the accumulator was bled. Nobody was hurt.
            Here is why it matters on the PC-9:
          </P>
          <div className="mb-3 space-y-1.5">
            <StepRow n={missed + 1} text={LOCKOUT_STEPS[missed]} tone="bad" note="Done first" size={size} />
            <StepRow n={missed} text={LOCKOUT_STEPS[missed - 1]} tone="bad" note="Done second" size={size} />
          </div>
          <div className={`rounded-lg border border-critical/25 bg-critical/[0.06] px-3 py-2.5 leading-relaxed text-text ${z.p}`}>
            <AlertTriangle className="mr-1.5 inline h-4 w-4 text-critical" aria-hidden="true" />
            With control power off, the PC-9 cannot vent the accumulator. Stored pressure stays on the valve actuators.
          </div>
        </div>
      );
    case 2:
      return (
        <div>
          <H size={size}>Your unit: {MARCUS.unit}</H>
          <P size={size}>The isolation points on the {MARCUS.yard} PC-9, in the order you will use them.</P>
          <div className={size === 'md' ? 'mx-auto max-w-md' : ''}>
            <UnitDiagram />
          </div>
          <p className={`mt-1.5 italic text-text-subtle ${z.small}`}>
            Illustrative drawing. In production this lesson uses the unit's own photo set.
          </p>
        </div>
      );
    case 3:
      return (
        <div>
          <H size={size}>Bleed the accumulator before control power</H>
          <StepRow n={missed} text={LOCKOUT_STEPS[missed - 1]} tone="good" note="First" size={size} />
          <div className="my-2.5 flex items-center justify-center gap-4 rounded-lg bg-surface-2 py-3.5">
            <div className={`flex flex-col items-center justify-center rounded-full border-4 border-brand bg-surface ${z.gauge}`}>
              <span className={`font-bold tabular-nums leading-none text-text ${z.gaugeNum}`}>0</span>
              <span className={`mt-0.5 text-text-muted ${size === 'md' ? 'text-[11px]' : 'text-[9px]'}`}>psi · PG-3</span>
            </div>
            <p className={`max-w-[14rem] leading-snug text-text-muted ${z.p}`}>Read zero on PG-3 before you touch the cabinet.</p>
          </div>
          <StepRow n={missed + 1} text={LOCKOUT_STEPS[missed]} tone="good" note="Then" size={size} />
          <p className={`mt-2.5 text-text-muted ${z.small}`}>
            <span className="font-semibold text-brand">New in rev {SOP.nextRev} this morning:</span> confirm 0 psi on PG-3.
          </p>
        </div>
      );
    case 4:
      return (
        <div>
          <H size={size}>The full {LOCKOUT_STEPS.length}-step lockout</H>
          <ol className="space-y-1">
            {LOCKOUT_STEPS.map((s, i) => (
              <li
                key={s}
                className={`flex gap-2.5 rounded-md px-2 py-1.5 leading-snug ${z.step} ${
                  i + 1 === missed || i + 1 === missed + 1 ? 'bg-warning/[0.1] text-text' : 'text-text-muted'
                }`}
              >
                <span className="w-4 flex-shrink-0 font-semibold tabular-nums text-text">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      );
    case 5:
      return (
        <div>
          <H size={size}>Tag, then try-out</H>
          <P size={size}>Your lock and tag go on every isolation point: valves, accumulator, cabinet and engine.</P>
          <div className="mb-2.5 flex items-start gap-2.5 rounded-lg border border-border-subtle bg-surface-2 px-3 py-2.5">
            <Lock className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
            <p className={`leading-relaxed text-text ${z.p}`}>
              Try-out: attempt a start from the console. <span className="font-semibold">No response</span> means zero energy.
            </p>
          </div>
          <P size={size}>{(tryOutFails?.body ?? []).join(' ')}</P>
        </div>
      );
    default:
      return (
        <div>
          <H size={size}>Knowledge check</H>
          <P size={size}>
            {KNOWLEDGE_CHECK.length} questions on what you just covered. You need all {KNOWLEDGE_CHECK.length}, and you can retry as
            often as you like.
          </P>
          <div className={`flex items-center gap-2 rounded-lg border border-success/30 bg-success/[0.07] px-3 py-2.5 text-text ${z.p}`}>
            <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-success" aria-hidden="true" />
            Lessons 1 to 5 complete
          </div>
        </div>
      );
  }
}

export interface StepRowProps {
  n: number;
  text: string;
  tone: 'good' | 'bad';
  note: string;
  size?: LessonSize;
}

export function StepRow({ n, text, tone, note, size = 'md' }: StepRowProps) {
  const z = SIZES[size];
  const Icon = tone === 'bad' ? XCircle : CheckCircle2;
  const cls = tone === 'bad' ? 'border-critical/25 bg-critical/[0.05]' : 'border-success/30 bg-success/[0.06]';
  return (
    <div className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 ${cls}`}>
      <Icon className={`mt-0.5 h-4 w-4 flex-shrink-0 ${tone === 'bad' ? 'text-critical' : 'text-success'}`} aria-hidden="true" />
      <div className="min-w-0">
        <p className={`font-semibold uppercase tracking-wide text-text-muted ${size === 'md' ? 'text-[11px]' : 'text-[10px]'}`}>
          {note} · step {n}
        </p>
        <p className={`leading-snug text-text ${z.step}`}>{text}</p>
      </div>
    </div>
  );
}

/**
 * A schematic of the unit with its isolation points numbered in SOP order.
 * `active` highlights one point; `onSelect` makes the points buttons (the
 * course player's hotspot slide).
 */
export interface UnitDiagramProps {
  /** The point to highlight, by SOP step number. */
  active?: number | null;
  /** Makes the points buttons (the course player's hotspot slide). */
  onSelect?: ((n: number) => void) | null;
  /** Points already visited; the others are drawn dimmed. */
  seen?: ReadonlySet<number> | null;
}

export function UnitDiagram({ active = null, onSelect = null, seen = null }: UnitDiagramProps) {
  return (
    <svg viewBox="0 0 250 190" className="w-full" role="img" aria-label={`Schematic of unit ${MARCUS.unit} with isolation points`}>
      <rect x="6" y="20" width="238" height="160" rx="10" className="fill-surface-2 stroke-border" />
      <rect x="18" y="30" width="80" height="44" rx="6" className="fill-surface stroke-border" />
      <rect x="150" y="30" width="84" height="44" rx="6" className="fill-surface stroke-border" />
      <rect x="18" y="96" width="92" height="50" rx="6" className="fill-surface stroke-border" />
      <rect x="116" y="96" width="82" height="50" rx="6" className="fill-surface stroke-border" />
      <rect x="172" y="150" width="68" height="26" rx="6" className="fill-surface stroke-border" />
      {UNIT_HOTSPOTS.map((p) => {
        const isActive = active === p.n;
        const missedPoint = p.n === MARCUS_MISSED_STEP;
        const fill = missedPoint ? 'fill-accent' : 'fill-brand';
        const stroke = missedPoint ? 'stroke-accent' : 'stroke-brand';
        const dimmed = seen && !seen.has(p.n) && !isActive;
        const interactive = typeof onSelect === 'function';
        return (
          <g
            key={p.n}
            role={interactive ? 'button' : undefined}
            tabIndex={interactive ? 0 : undefined}
            aria-label={interactive ? `Step ${p.n}: ${p.label}` : undefined}
            aria-pressed={interactive ? isActive : undefined}
            onClick={interactive ? () => onSelect(p.n) : undefined}
            onKeyDown={
              interactive
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelect(p.n);
                    }
                  }
                : undefined
            }
            className={interactive ? 'cursor-pointer' : undefined}
          >
            {isActive && <circle cx={p.x} cy={p.y} r="13" className={`fill-none stroke-2 opacity-[0.45] ${stroke}`} />}
            <circle cx={p.x} cy={p.y} r="9" className={dimmed ? `${fill} opacity-60` : fill} />
            <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="10" fontWeight="700" fill="white">
              {p.n}
            </text>
            <text x={p.x + 16} y={p.y + 3.5} fontSize="8.5" fontWeight={isActive ? 700 : 400} className="fill-text">
              {p.label}
            </text>
          </g>
        );
      })}
      <text x="12" y="13" fontSize="9" fontWeight="600" className="fill-text-muted">
        {MARCUS.unit} · PC-9 pressure-pumping unit
      </text>
    </svg>
  );
}
