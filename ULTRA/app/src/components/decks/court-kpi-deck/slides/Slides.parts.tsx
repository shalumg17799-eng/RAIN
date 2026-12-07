/** Components split out of Slides.jsx to keep it under 400 lines; behaviour unchanged. */
import { useDeck } from '@/components/decks/court-kpi-deck/deckContext';
import { SlideFrame, BandWord, TrendMark, Icon, type IconProps, type SlideProps } from './slideParts';
import type { Counts } from '@/data/sclac/kpi/briefing';
import { figureOf, wordsOf } from './text';

/**
 * The SCLAC Executive Briefing, slide by slide. The order and grammar follow
 * the deck SCLAC's executives approved for SET (where we stand, what the
 * evidence says, the chart, the recommendation with the decision requested,
 * what happens next, the appendix ending on anticipated questions); the
 * mechanics follow the U.S. Senate CEO's briefing (a recommended option, next
 * steps that open the assign / schedule / memo panel, figures that trace to
 * their source). Every value is read from `useDeck().briefing`.
 */

// ─── 1. Title ──────────────────────────────────────────────────────
export function SlideTitle({ active }: SlideProps) {
  const { briefing: b } = useDeck();
  return (
    <section className={`slide dark title ${active ? 'active' : ''}`} aria-hidden={!active} aria-label={`${b.meta.title}: ${b.meta.subtitle}`}>
      <div className="title-grid">
        <div className="title-l">
          <p className="ey">{b.meta.court}</p>
          <h1>{b.meta.title}</h1>
          <p className="tsub">{b.meta.subtitle}</p>
          <span className="tdots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <p className="tmeta">{b.meta.prepared}</p>
          <p className="tmeta strong">{b.meta.presenter}</p>
        </div>
        <div className="title-r" aria-hidden="true">
          <img src="/logos/sclac-seal.png" alt="" />
        </div>
      </div>
    </section>
  );
}

// ─── 2. Where we stand: the one-page summary ───────────────────────
export interface CountCardProps {
  icon: IconProps['name'];
  label: string;
  counts: Counts;
  kpi?: boolean;
}

export function CountCard({ icon, label, counts, kpi = true }: CountCardProps) {
  const rows: [number, string, string][] = [
    [counts.below, kpi ? 'below target' : 'outside tolerance', 'bd-red'],
    [counts.watch, 'on watch', 'bd-amber'],
    [counts.good, kpi ? 'on target' : 'within tolerance', 'bd-green'],
    ...(counts.none ? [[counts.none, 'monitoring, no band', 'bd-none'] as [number, string, string]] : []),
  ];
  return (
    <div className="ccard">
      <p className="clabel">
        <span className="cic">
          <Icon name={icon} />
        </span>
        {label}
      </p>
      <p className="cbig">{counts.total}</p>
      <ul className="clines">
        {rows.map(([n, w, cls]) => (
          <li key={w}>
            <span className={`cdot ${cls}`} aria-hidden="true" />
            <b className={cls}>{n}</b> {w}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SlideStanding({ active }: SlideProps) {
  const { briefing: b, traceProps } = useDeck();
  const s = b.standing;
  const h = s.hero;
  const values = b.lineage.find((l) => l.id === h.id);
  return (
    <SlideFrame active={active} n={2} headline="Where We Stand" sub={`${s.kpis.total} KPIs and ${s.kris.total} KRIs, data through ${b.meta.prepared.replace(/^.*through /, '')}. The one to look at first is below.`}>
      <div className="stand">
        <div className="cards3">
          <CountCard icon="chart" label="KPIs" counts={s.kpis} />
          <CountCard icon="clock" label="KRIs" counts={s.kris} kpi={false} />
          <div className="ccard">
            <p className="clabel">
              <span className="cic">
                <Icon name="data" />
              </span>
              {s.third.label}
            </p>
            <p className="cbig">{s.third.big}</p>
            <ul className="clines plain">
              {s.third.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </div>
        <div {...traceProps(h.id, 'lookfirst')} aria-label={`Look at first: ${h.name}, ${h.value}. Where this number comes from.`}>
          <div className="lf-l">
            <p className="ey">Look at first</p>
            <p className="lf-name">{h.name}</p>
            <p className="lf-val">
              <span className="lf-fig">{figureOf(h.value)}</span>
              <span className="lf-w">
                {wordsOf(h.value) ? `${wordsOf(h.value)} · ` : ''}
                {h.period}
              </span>
            </p>
          </div>
          <div className="lf-r">
            <p>
              <BandWord band={h.band} word={h.word} className="inv" /> <TrendMark trend={h.trend} showVs className="inv" />
            </p>
            <p className="lf-why">{s.heroWhy}</p>
            <p className="lf-own">
              {h.target}
              {h.since ? ` · ${h.word.toLowerCase()} since ${h.since}` : ''}
            </p>
            <p className="lf-own">Owner: {h.owner}</p>
            {values ? <p className="lf-src">Source: {values.source}</p> : null}
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}
