import { useDeck } from '@/components/decks/court-kpi-deck/deckContext';
import { SlideFrame, BandWord, TrendMark, LineChart, Icon, type SlideProps } from './slideParts';
import type { Counts, Figure } from '@/data/sclac/kpi/briefing';
import { figureOf, wordsOf } from './text';
export { SlideTitle, SlideStanding } from './Slides.parts';

// ─── 3. What the numbers say ───────────────────────────────────────

export function SlideEvidence({ active }: SlideProps) {
  const { briefing: b, traceProps } = useDeck();
  const e = b.evidence;
  const figures = Object.fromEntries(e.findings.map((f) => [f.measureId, b.figures[f.measureId]]));
  return (
    <SlideFrame active={active} n={3} headline="What the Numbers Say" sub="Four findings stand out; select one to see where its number comes from.">
      <div className="evid">
        <p className="strip">
          <span className="cic inv">
            <Icon name="data" />
          </span>
          <span>
            <b>EVIDENCE BASE</b>&nbsp;&nbsp;{e.strip}
          </span>
        </p>
        <div className="find4">
          {e.findings.map((f) => {
            const m = b.lineage.find((l) => l.id === f.measureId);
            const fig = figures[f.measureId];
            return (
              <div key={f.title} {...traceProps(f.measureId, 'fcard')}>
                <p className="ft">
                  <span className="cic">
                    <Icon name={f.icon} />
                  </span>
                  {f.title}
                </p>
                <p className="fb">{f.body}</p>
                {fig ? (
                  <p className="ffig">
                    <span className="ffv">{figureOf(fig.value)}</span>
                    <span className="ffm">
                      <BandWord band={fig.band} word={fig.word} /> <TrendMark trend={fig.trend} />
                    </span>
                    <span className="ffs">{m ? `${m.label} · ${fig.period}` : fig.period}</span>
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
        <p className="goodnews">
          <b>The good news:</b> {e.goodNews}
        </p>
      </div>
    </SlideFrame>
  );
}

// ─── 4. How it has moved ───────────────────────────────────────────

export function SlideTrend({ active }: SlideProps) {
  const { briefing: b } = useDeck();
  const t = b.trend;
  return (
    <SlideFrame active={active} n={4} headline={t.title} sub={t.note}>
      <div className="trend2">
        <div className="recon">
          {t.rows.map((r) => (
            <div key={r.label} className="rrow">
              <span className="rs">{r.label}</span>
              <span className="rv">{r.value}</span>
              <span className={`rg tn-${r.tone}`}>{r.note}</span>
            </div>
          ))}
          <div className="rresult">
            <span className="rk">{t.result.k}</span>
            <span className="rl">{t.result.l}</span>
          </div>
          <p className="lin" aria-label="Where these numbers come from">
            {t.lineage.map((x, i) => (
              <span key={x} className="lchip-wrap">
                <span className="lchip">{x}</span>
                {i < t.lineage.length - 1 ? <span className="larrow" aria-hidden="true">→</span> : null}
              </span>
            ))}
          </p>
        </div>
        <div className="chartcard">
          <h3>{t.chart.title}</h3>
          <LineChart points={t.chart.points} target={t.chart.target} targetLabel={t.chart.targetLabel} unit={t.chart.unit} width={540} height={320} tone="bad" />
          <p className="csrc">
            <span>Source: {t.chart.source}</span>
            <span>Through {b.meta.period}</span>
          </p>
        </div>
      </div>
    </SlideFrame>
  );
}

// ─── 5. The scorecard ──────────────────────────────────────────────

export function SlideScorecard({ active }: SlideProps) {
  const { briefing: b } = useDeck();
  const sc = b.scorecard;
  const max = Math.max(...sc.groups.map((g) => g.counts.total));
  return (
    <SlideFrame active={active} n={5} headline={sc.title} sub={sc.note}>
      <div className="score2">
        <div className="bars" role="list" aria-label={sc.title}>
          {sc.groups.map((g) => (
            <div key={g.label} className="brow" role="listitem" aria-label={`${g.label}: ${g.counts.below} below target, ${g.counts.watch} on watch, ${g.counts.good} on target${g.counts.none ? `, ${g.counts.none} monitoring` : ''}`}>
              <span className="bl">{g.label}</span>
              <span className="btrack" style={{ width: `${(g.counts.total / max) * 100}%` }}>
                {[
                  ['below', 'seg-red'],
                  ['watch', 'seg-amber'],
                  ['good', 'seg-green'],
                  ['none', 'seg-none'],
                ].map(([k, cls]) =>
                  g.counts[k as keyof Counts] ? (
                    <span key={k} className={`seg ${cls}`} style={{ flex: g.counts[k as keyof Counts] }}>
                      {g.counts[k as keyof Counts]}
                    </span>
                  ) : null,
                )}
              </span>
            </div>
          ))}
          <p className="legend">
            <span>
              <i className="seg-red" /> Below target
            </span>
            <span>
              <i className="seg-amber" /> Watch
            </span>
            <span>
              <i className="seg-green" /> On target
            </span>
            <span>
              <i className="seg-none" /> Monitoring
            </span>
          </p>
        </div>
        <div className="howto">
          <p className="ht">How to read this</p>
          <ul>
            {sc.read.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      </div>
    </SlideFrame>
  );
}

// ─── 6. Risks, and where the numbers come from ─────────────────────

export function SlideRisks({ active }: SlideProps) {
  const { briefing: b, traceProps, openLineage } = useDeck();
  const r = b.risks;
  return (
    <SlideFrame active={active} n={6} headline="Risks We Are Watching" sub="The KRIs outside tolerance or on watch, and where every number comes from.">
      <div className="risks2">
        <div className="krilist">
          {r.kris.map((k) => (
            <div key={k.id} {...traceProps(k.id, 'kcard')}>
              <p className="kn">{k.name}</p>
              <p className="kv">
                <span className="kfig">{figureOf(k.value)}</span>
                <span className="kw">{wordsOf(k.value)}</span>
                <span className="kp">{k.period}</span>
              </p>
              <p className="km">
                <BandWord band={k.band} word={k.word} /> <TrendMark trend={k.trend} />
              </p>
              <p className="ko">Owner: {k.owner}</p>
            </div>
          ))}
        </div>
        <div className="regcol">
          <p className="ht">Where the numbers come from</p>
          {r.registry.map((x) => (
            <div key={x.l} className="regt">
              <span className="rk2">{x.k}</span>
              <span>
                <b>{x.l}</b>
                <br />
                <span className="rs2">{x.s}</span>
              </span>
            </div>
          ))}
          <button type="button" className="tracebtn" onClick={() => openLineage()}>
            Trace any figure to its source <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </SlideFrame>
  );
}

// ─── 7. Recommendation and decision requested ──────────────────────

export function SlideRecommendation({ active }: SlideProps) {
  const { briefing: b, traceProps } = useDeck();
  const rec = b.recommendation;
  return (
    <SlideFrame active={active} n={7} headline="Recommendation and Decision Requested" sub="Three priorities were weighed on the same evidence; one is recommended.">
      <div className="recs">
        <div className="ropts">
          {rec.options.map((o, i) => (
            <div key={o.title} {...traceProps(o.measureId, `ropt${o.recommended ? ' rec' : ''}`)}>
              <p className="oh">
                <span className="onum">Option {i + 1}</span>
                {o.recommended ? <span className="recbadge">Recommended</span> : o.badge ? <span className="alsobadge">{o.badge}</span> : null}
              </p>
              <h4>{o.title}</h4>
              <p className="ofig">
                <span className="ofv">{figureOf(b.figures[o.measureId].value)}</span>
                <span className="ofs">
                  {wordsOf(b.figures[o.measureId].value) ? `${wordsOf(b.figures[o.measureId].value)} · ` : ''}
                  {b.figures[o.measureId].period}
                </span>
              </p>
              <p className="owhy">{o.why}</p>
              {o.attrs.filter((a) => a.l !== 'Now').map((a) => (
                <p key={a.l} className="attr">
                  <span className="al">{a.l}</span>
                  <span className={`av ${a.tone === 'bad' ? 'tn-bad' : a.tone === 'good' ? 'tn-good' : a.tone === 'warn' ? 'bd-amber' : ''}`}>{a.v}</span>
                </p>
              ))}
            </div>
          ))}
        </div>
        <div className="recstats">
          {rec.stats.map((s) => (
            <p key={s.l}>
              <b>{s.k}</b> <span>{s.l}</span>
            </p>
          ))}
        </div>
        <p className="decision">
          <b>Decision requested:</b> {rec.decision.replace(/^SET is asked/, 'SET is asked')}
        </p>
      </div>
    </SlideFrame>
  );
}

// ─── 8. What happens next ──────────────────────────────────────────

export function SlideNextSteps({ active }: SlideProps) {
  const { briefing: b, closeProps } = useDeck();
  return (
    <SlideFrame active={active} n={8} headline="What Happens Next" sub="Three actions, each with an owner. Select one to assign it, schedule it or draft the memo.">
      <div className="nsteps">
        {b.nextSteps.map((s, i) => (
          <div key={s.title} {...closeProps('nstep', i)} aria-label={`Recommended action ${s.n}: ${s.title}. Opens assign, schedule and memo.`}>
            <span className="nn">{s.n}</span>
            <div className="nbody">
              <h4>{s.title}</h4>
              <p>{s.desc}</p>
              <p className="otags">
                {s.owners.map((o) => (
                  <span key={o} className="otag">
                    {o}
                  </span>
                ))}
              </p>
            </div>
            <span className="nchip">{s.timeframe}</span>
            <span className="narrow" aria-hidden="true">
              →
            </span>
          </div>
        ))}
      </div>
    </SlideFrame>
  );
}

// ─── Appendix ──────────────────────────────────────────────────────

export function SlideAppendix({ active }: SlideProps) {
  const { briefing: b } = useDeck();
  return (
    <section className={`slide dark appx ${active ? 'active' : ''}`} aria-hidden={!active} aria-label="Appendix">
      <div className="appx-in">
        <h1>Appendix</h1>
        <p className="tsub">Referenced in discussion; not presented.</p>
        <ul>
          <li>
            <b>A1</b> Every {b.persona === 'jeff' ? 'KPI, by Strategic Plan goal' : 'KPI, by HR program'}
          </li>
          <li>
            <b>A2</b> Every KRI, with its owner
          </li>
          <li>
            <b>A3</b> Anticipated questions
          </li>
        </ul>
      </div>
    </section>
  );
}

export interface MeasureTableProps {
  rows: Array<{ group: string; f: Figure }>;
  /** The group column's heading; no column without it. */
  showGroup?: string;
}

function MeasureTable({ rows, showGroup }: MeasureTableProps) {
  return (
    <table className="mtable">
      <thead>
        <tr>
          {showGroup ? <th scope="col">{showGroup}</th> : null}
          <th scope="col">Measure</th>
          <th scope="col">Latest</th>
          <th scope="col">Band</th>
          <th scope="col">Trend</th>
          <th scope="col">Owning area</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ group, f }) => (
          <tr key={f.id}>
            {showGroup ? <td className="grp">{group}</td> : null}
            <th scope="row">{f.name}</th>
            <td className="num">
              {f.value} <span className="per">{f.period}</span>
            </td>
            <td>
              <BandWord band={f.band} word={f.word} />
            </td>
            <td>
              <TrendMark trend={f.trend} />
            </td>
            <td>{f.area}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function SlideA1({ active }: SlideProps) {
  const { briefing: b } = useDeck();
  return (
    <SlideFrame active={active} n={10} headline={`A1: Every KPI, by ${b.persona === 'jeff' ? 'Strategic Plan Goal' : 'HR Program'}`} sub={`${b.appendix.kpiRows.length} KPIs, data through ${b.meta.period}.`} className="appxt">
      <MeasureTable rows={b.appendix.kpiRows} showGroup={b.persona === 'jeff' ? 'Goal' : 'Program'} />
    </SlideFrame>
  );
}

export function SlideA2({ active }: SlideProps) {
  const { briefing: b } = useDeck();
  return (
    <SlideFrame active={active} n={11} headline="A2: Every KRI" sub={`${b.appendix.kriRows.length} key risk indicators, kept apart from the KPIs.`} className="appxt">
      <MeasureTable rows={b.appendix.kriRows.map((f) => ({ group: '', f }))} />
    </SlideFrame>
  );
}

export function SlideA3({ active }: SlideProps) {
  const { briefing: b } = useDeck();
  return (
    <SlideFrame active={active} n={12} headline="A3: Anticipated Questions" sub="Prepared for the questions SET is likely to ask.">
      <div className="qa">
        {b.appendix.qa.map((x) => (
          <div key={x.q} className="qa-i">
            <p className="qq">
              <b>Q:</b> {x.q}
            </p>
            <p className="qa-a">{x.a}</p>
          </div>
        ))}
      </div>
    </SlideFrame>
  );
}
