import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Droplets } from 'lucide-react';
import { now } from '@core/clock';
import { UnitDiagram } from '@/components/workforce-training/technician/LessonContent';
import { SOP } from '@/data/corven/_shared/constants';
import { GAUGE_START_PSI } from '@/data/corven/_shared/courses/pc9LockoutTech';
import type { CourseStep } from '@/data/corven/_shared/courses/types';
import { needleTransform, type SlideProps } from './courseStage';
import SlideStepLine from './SlideStepLine';

/**
 * The slides a learner does something on: hotspots on the unit, the PG-3 gauge
 * bleeding down, and the ordering exercise. Each holds its own practice state,
 * and the player keys slides by id, so every visit starts fresh.
 */

/** The unit schematic with its isolation points as buttons. */
export function HotspotSlide({ slide }: SlideProps) {
  const points = slide.hotspots ?? [];
  const [active, setActive] = useState<number | null>(null);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  const select = (n: number) => {
    setActive(n);
    setSeen((prev) => new Set(prev).add(n));
  };
  const point = points.find((p) => p.n === active);
  return (
    <div className="cv-two">
      <div className="cv-diagram">
        <UnitDiagram active={active} onSelect={select} seen={seen} />
        <p className="note">Illustrative drawing. In production this slide uses the unit's own photo set.</p>
      </div>
      <div>
        <div className="cv-point" aria-live="polite">
          {point ? (
            <>
              <p className="k">Step {point.n}</p>
              <p className="l">{point.label}</p>
              <p className="d">{point.detail}</p>
            </>
          ) : (
            <p className="hint">{slide.body?.[0]}. Each one is numbered by the lockout step that uses it.</p>
          )}
        </div>
        <div className="cv-pointnav">
          {points.map((p) => (
            <button
              key={p.n}
              type="button"
              className={`${active === p.n ? 'on' : ''}${seen.has(p.n) ? ' seen' : ''}`}
              aria-pressed={active === p.n}
              onClick={() => select(p.n)}
            >
              {p.n} {p.label}
            </button>
          ))}
        </div>
        <p className="cv-seen">
          {seen.size} of {points.length} points viewed
        </p>
      </div>
    </div>
  );
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** PG-3 falling to 0 psi, and only then step 5. */
export function GaugeSlide({ slide }: SlideProps) {
  const [psi, setPsi] = useState(GAUGE_START_PSI);
  const [bleeding, setBleeding] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  const bleed = () => {
    if (bleeding) return;
    if (prefersReducedMotion()) {
      setPsi(0);
      return;
    }
    setBleeding(true);
    const started = now();
    const DURATION = 2600;
    timer.current = setInterval(() => {
      const t = Math.min(1, (now() - started) / DURATION);
      // Ease out: a real bleed-down is fast, then slow.
      const left = Math.round(GAUGE_START_PSI * (1 - t) ** 2.2);
      setPsi(left);
      if (t >= 1) {
        clearInterval(timer.current);
        setBleeding(false);
      }
    }, 60);
  };
  const reset = () => {
    clearInterval(timer.current);
    setBleeding(false);
    setPsi(GAUGE_START_PSI);
  };

  const zero = psi === 0;
  const angle = -120 + (psi / GAUGE_START_PSI) * 240;
  const [first, then] = slide.steps ?? [];
  return (
    <div className="cv-two">
      <div>
        <ol className="cv-steps">
          {first && <SlideStepLine step={first} i={0} />}
          {then && <SlideStepLine step={then} i={1} dim={!zero} />}
        </ol>
        {slide.callout && <p className="cv-callout">{slide.callout}</p>}
      </div>
      <div className="cv-gauge">
        <svg viewBox="0 0 300 228" role="img" aria-label={`Gauge PG-3 reading ${psi} psi`}>
          <path className="g-track" d="M 46 210 A 120 120 0 1 1 254 210" fill="none" strokeWidth="18" strokeLinecap="round" />
          <path className="g-zero" d="M 46 210 A 120 120 0 0 1 30 150" fill="none" strokeWidth="18" strokeLinecap="round" />
          {[0, 1000, 2000, 3000].map((v) => {
            const a = ((-120 + (v / GAUGE_START_PSI) * 240 - 90) * Math.PI) / 180;
            return (
              <text key={v} x={150 + Math.cos(a) * 96} y={150 + Math.sin(a) * 96 + 5} className="g-tick" textAnchor="middle" fontSize="13">
                {v === 0 ? '0' : `${v / 1000}k`}
              </text>
            );
          })}
          <g transform={needleTransform(angle)}>
            <line className="g-needle" x1="150" y1="150" x2="150" y2="74" strokeWidth="5" strokeLinecap="round" />
          </g>
          <circle className="g-hub" cx="150" cy="150" r="11" />
          <text className="g-label" x="150" y="196" textAnchor="middle" fontSize="15" fontWeight="700">
            PG-3
          </text>
        </svg>
        <p className={`read${zero ? ' zero' : ''}`} aria-live="polite">
          {psi.toLocaleString('en-US')} <small>psi</small>
        </p>
        <p className="cap">{zero ? 'PG-3 reads zero. Now isolate control power.' : 'Accumulator pressure. Starting value is illustrative.'}</p>
        {zero ? (
          <button type="button" className="cv-btn ghost" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Show it again
          </button>
        ) : (
          <button type="button" className="cv-btn" onClick={bleed} disabled={bleeding}>
            <Droplets aria-hidden="true" />
            {bleeding ? 'Bleeding down' : 'Bleed the accumulator'}
          </button>
        )}
      </div>
    </div>
  );
}

type NumberedStep = CourseStep & { n: number };

/** Practice: put four steps in order by selecting them in sequence. Not scored. */
export function OrderingSlide({ slide }: SlideProps) {
  // Every step in the exercise carries its SOP number: that number is the answer key.
  const options = (slide.steps ?? []).filter((o): o is NumberedStep => o.n != null);
  const key = [...options].map((o) => o.n).sort((a, b) => a - b);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const full = picked.length === options.length;
  const right = full && picked.every((n, i) => n === key[i]);
  const pick = (n: number) => {
    if (checked || picked.includes(n)) return;
    setPicked((p) => [...p, n]);
  };
  const reset = () => {
    setPicked([]);
    setChecked(false);
  };
  const textOf = (n: number) => options.find((o) => o.n === n)?.text;
  return (
    <>
      <p className="cv-intro sm">{slide.body?.[0]}</p>
      <div className="cv-order">
        <div>
          <h3>Steps</h3>
          {options.map((o) => (
            <button key={o.n} type="button" className="cv-opt" disabled={picked.includes(o.n) || checked} onClick={() => pick(o.n)}>
              {o.text}
            </button>
          ))}
        </div>
        <div>
          <h3>Your order</h3>
          {key.map((_, i) => {
            const n = picked[i];
            const state = checked && n != null ? (n === key[i] ? ' right' : ' wrong') : '';
            return (
              <div key={i} className={`cv-slot${n != null ? ' filled' : ''}${state}`}>
                <span className="n">{i + 1}</span>
                <span>{n != null ? textOf(n) : 'Select a step'}</span>
              </div>
            );
          })}
          <div className="cv-order-actions">
            {!checked && (
              <button type="button" className="cv-btn" disabled={!full} onClick={() => setChecked(true)}>
                Check my order
              </button>
            )}
            {(picked.length > 0 || checked) && (
              <button type="button" className="cv-btn ghost" onClick={reset}>
                <RotateCcw aria-hidden="true" />
                Start again
              </button>
            )}
          </div>
          {checked && (
            <p className={`cv-verdict ${right ? 'good' : 'bad'}`} role="status">
              {right
                ? `That is the order in ${SOP.id}: valves, accumulator, control power, engine.`
                : 'Not yet. Look again at the slots marked in red. The accumulator is bled before control power is isolated.'}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
