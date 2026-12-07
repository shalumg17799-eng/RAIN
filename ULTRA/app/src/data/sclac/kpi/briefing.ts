/**
 * The Executive Briefing: the conversation as a SET-ready deck (Oct 23
 * review: "make that the last turn", the U.S. Senate CEO pattern). Its shape
 * follows the deck SCLAC's executives approved for SET: where we stand, what
 * the numbers say, the evidence, the scorecard, the risks, a recommendation
 * with the decision requested, next steps, and an appendix that ends on the
 * anticipated questions.
 *
 * Every figure is read from the selectors the screens use (`latestOf`,
 * `trendOf`, `STORY`, the registry), so the deck cannot disagree with them.
 * Owners are units from the registry, never people; timeframes are relative to
 * the meeting, never calendar dates. Only the format of the Court's own decks
 * is borrowed; none of their content or names.
 */
import { LATEST_MONTH } from './bands';
import { caseTypeView } from './breakdowns';
import { FOCUS_AREAS, HR_PROGRAMS, NANCY_ORDER, NANCY_SUBMISSIONS, faLabel, goalNumber, kpisFor, krisFor, measure, ownerName, type DeckPersona, type Measure } from './measures';
import { STORY, krisRaised, latestBand, latestOf } from './selectors';
import { CUTS, FAMILY } from './experience';
import { INTERPRETER_POSITIONS } from './measures.part5';
import { byPriority, trendOf } from './trend';
import { countsOf, say, spokenChange, cap, spokenPeriod, figure, isAre, lc, lcFirst, SLIDE_IDS, SLIDE_LABELS } from './briefing.lib';
import type { LineageFigure, Finding, Briefing, NextStep, SlideId, BriefingOption, ChatBank } from './briefing.lib';
export { spokenPeriod, SLIDE_IDS, SLIDE_LABELS, figure, countsOf } from './briefing.lib';
export type { SlideId, Counts, Figure, Finding, EvidenceRow, BriefingOption, NextStep, LineageFigure, ChatQuestion, ChatBank, Briefing } from './briefing.lib';

const SPOKEN_FREQ: Record<string, string> = { monthly: 'monthly', quarterly: 'quarterly', annual: 'annual', wave: 'survey-wave' };

function lineageOf(m: Measure): LineageFigure {
  const l = latestOf(m);
  return {
    id: m.id,
    label: m.name,
    value: l.value,
    chain: [
      { stage: 'Source', system: m.instrument, note: `${m.frequency}` },
      { stage: 'Owner', system: ownerName(m), note: 'Accountable for the number and its definition' },
      { stage: 'Calculation', system: m.calculation, note: `Target: ${m.target}` },
      { stage: 'Measures registry', system: `${m.type} · ${faLabel(m.fa)}`, note: `Band rule: ${m.bands}` },
      { stage: 'On screen', system: 'Ask AI and this briefing', note: `${l.value} · ${l.period}` },
    ],
    source: m.instrument,
    asOf: l.period,
  };
}

// ─── the persona's story ───────────────────────────────────────────

interface Story {
  scope: string;
  findings: Finding[];
  goodNews: string;
  trend: Briefing['trend'];
  /** The trend slide's result line, as it is said aloud. */
  resultSpoken: string;
  optionIds: [string, string, string];
  optionWhy: [string, string, string];
  /** The recommended option's title, when it is an action rather than a measure. */
  optionTitle?: string;
  decision: string;
  stats: Array<{ k: string; l: string }>;
  steps: NextStep[];
  qa: Array<{ id: string; q: string; a: string; aliases: string[]; slide: SlideId }>;
}

/**
 * Jeff's SET presentation (Oct 30 requirements): one recommendation, measuring
 * interpreter demand in the Family Law pilot, with three next steps and their
 * owners as the spec words them. The civil backlog moves to "Also raise".
 */
function jeffStory(): Story {
  const interp = measure('interpreter-requests-filled');
  const same = measure('interpreter-same-day');
  const fam = CUTS['interpreter-requests-filled'].family!;
  const cc = STORY.civilClearance();
  const c = STORY.compliance();
  const cu = STORY.custody();
  const t = STORY.trust();
  const th = STORY.threats();
  const i = STORY.interpreter();
  const ttd = measure('time-to-disposition');
  // The civil story reads civil unlimited's own row; the measure's headline row is Family Law.
  const ttdCivil = caseTypeView(ttd, 'civil_unlimited');
  return {
    scope: 'Court-wide KPIs',
    findings: [
      { title: 'Court users who need an interpreter are falling behind in Family Law', body: `${fam}% of Family Law interpreter requests were filled against a 95% target, and ${FAMILY.sameDay}% arrive on the hearing day, up from ${FAMILY.sameDayPrior}%.`, measureId: 'interpreter-requests-filled', icon: 'people' },
      { title: 'The civil backlog is growing and aging', body: `Civil unlimited clearance fell from ${cc.from}% to ${cc.to}% (FY 2024-25) while median case age rose from ${cc.ageFrom} to ${cc.ageTo} days.`, measureId: 'clearance-rate', icon: 'gavel' },
      { title: 'Compliance training is the clearest red', body: `${c.value}% completed by the August deadline against a ${c.floor}% floor, ${trendOf(measure('compliance-training')).delta} ${trendOf(measure('compliance-training')).vs}.`, measureId: 'compliance-training', icon: 'graduation' },
      { title: 'Custody case aging moved into watch', body: `${cu.value} in-custody defendants pending over 365 days in September, ${trendOf(measure('custody-case-aging')).delta} on a year ago.`, measureId: 'custody-case-aging', icon: 'clock' },
    ],
    goodNews: `Public confidence rose from ${t.from}% to ${t.to}%, well above its target, and ${measure('judicial-threats').name} fell from about ${th.perMonth2025} to about ${th.perMonth2026} threats a month, back inside its band.`,
    trend: {
      title: 'How Interpreter Demand Shows Up in Family Law',
      note: 'Requests filled, requests made on the hearing day and vacancy, read together.',
      rows: [
        { label: `Interpreter requests filled, Court-wide · ${latestOf(interp).period}`, value: latestOf(interp).value, note: 'Target 95%', tone: 'neutral' },
        { label: `Interpreter requests filled, Family Law · ${latestOf(interp).period}`, value: `${fam}%`, note: 'Below the 95% target', tone: 'bad' },
        { label: `Family Law requests made on the hearing day · ${latestOf(same).period}`, value: `${FAMILY.sameDay}%`, note: `Up from ${FAMILY.sameDayPrior}% a year earlier`, tone: 'bad' },
        { label: `Interpreter positions vacant · ${latestOf(interp).period}`, value: `${i.vacancy}%`, note: `${INTERPRETER_POSITIONS.vacant} of ${INTERPRETER_POSITIONS.authorized} positions`, tone: 'bad' },
      ],
      result: { k: `${FAMILY.sameDay}%`, l: 'of Family Law interpreter requests arrive on the hearing day, so demand is counted only then' },
      chart: {
        title: 'Interpreter requests filled, Court-wide, 24 months',
        measureId: 'interpreter-requests-filled',
        points: interp.series.map((x) => ({ label: x.label, value: x.value })),
        target: 95,
        targetLabel: 'Target 95%',
        unit: '%',
        source: `${interp.instrument} · monthly`,
      },
      lineage: [interp.instrument, 'Measures registry', 'Ask AI', 'This briefing'],
    },
    resultSpoken: `${cap(say(Math.round(FAMILY.sameDay / 10)))} in ten Family Law interpreter requests arrive on the hearing day, so demand is counted only when it is already urgent.`,
    optionIds: ['interpreter-requests-filled', 'clearance-rate', 'compliance-training'],
    optionWhy: [
      `Court users who need an interpreter are falling behind in Family Law, the CX pilot, and demand is not counted until the hearing day; the pilot can count it.`,
      `The KPI furthest below target that is still worsening, with case age rising beside it.`,
      `The one KRI outside tolerance, down ${trendOf(measure('compliance-training')).delta.replace('−', '')} on a year ago.`,
    ],
    optionTitle: 'Measure interpreter demand in the Family Law pilot',
    decision: `SET is asked to approve measuring interpreter demand in the Family Law pilot, so the interpreter staffing plan is built on counted demand.`,
    stats: [
      { k: `${fam}%`, l: 'interpreter requests filled in Family Law (target 95%)' },
      { k: `${FAMILY.sameDay}%`, l: `of Family Law requests made on the hearing day, up from ${FAMILY.sameDayPrior}%` },
      { k: `${INTERPRETER_POSITIONS.vacant} of ${INTERPRETER_POSITIONS.authorized}`, l: 'interpreter positions vacant' },
    ],
    steps: [
      { n: 1, title: 'Record interpreter need at intake in the Family Law pilot', desc: 'The CX program records interpreter need at intake in the pilot, so demand is counted before the hearing day.', owners: ['Customer Experience Program'], timeframe: 'With the pilot baseline', evidence: `${FAMILY.sameDay}% of requests made on the hearing day` },
      { n: 2, title: "Look at making the case system's interpreter field required", desc: 'Language Access Services and CTS look at making the interpreter field required.', owners: ['Operations, Language Access Services'], timeframe: 'Before the next SET', evidence: 'Interpreter need is an optional field today' },
      { n: 3, title: 'Use the counted demand in the interpreter staffing plan', desc: 'HR and Language Access Services use the counted demand in the interpreter staffing plan.', owners: ['Human Resources, Recruitment and Staffing'], timeframe: 'Once the pilot reports', evidence: `${INTERPRETER_POSITIONS.vacant} of ${INTERPRETER_POSITIONS.authorized} interpreter positions vacant` },
    ],
    qa: [
      { id: 'qa_interp_first', slide: 'recommendation', q: 'Why does interpreter demand come first?', a: `Because the CX Director and HR found it together: in Family Law, the CX pilot, court users who need an interpreter are falling behind. ${fam}% of interpreter requests are filled against a 95% target, and ${FAMILY.sameDay}% arrive on the hearing day. Staffing plans need counted demand, and the pilot can count it.`, aliases: ['why interpreters', 'why interpreter demand', 'why family law', 'why not civil first'] },
      { id: 'qa_civil', slide: 'recommendation', q: 'Why is the civil backlog not the recommendation?', a: `It is still worth raising: civil unlimited clearance fell from ${cc.from}% to ${cc.to}% against a 100% target, and median case age rose from ${cc.ageFrom} to ${cc.ageTo} days. Civil unlimited Time to Disposition is in watch too, at ${ttdCivil.value}% within 12 months. It is on the list to raise, beside the recommendation.`, aliases: ['why civil', 'the civil backlog', 'civil backlog'] },
      { id: 'qa_compliance', slide: 'risks', q: 'Is compliance training a KPI or a risk?', a: `A KRI. It is the one outside tolerance: ${c.value}% against a ${c.floor}% floor, ${spokenChange(trendOf(measure('compliance-training')))}. Human Resources, Learning and Development owns it, from the learning records, quarterly.`, aliases: ['compliance training', 'is compliance a kpi'] },
      { id: 'qa_improving', slide: 'evidence', q: 'What is getting better?', a: `Public confidence rose from ${t.from}% to ${t.to}%, well above its target; ${measure('judicial-threats').name} fell from about ${th.perMonth2025} to about ${th.perMonth2026} threats a month; and the self-help wait is ${spokenChange(trendOf(measure('self-help-wait')))}.`, aliases: ['what is improving', 'good news', 'what is going well'] },
      { id: 'qa_current', slide: 'risks', q: 'How current is this data?', a: `Monthly measures run to ${spokenPeriod(LATEST_MONTH)}, quarterly ones to Q3 2026, annual ones to their latest year (clearance is FY 2024-25), and surveys to their 2026 wave.`, aliases: ['how current', 'how recent', 'how old is the data', 'data as of'] },
    ],
  };
}

function nancyStory(): Story {
  const c = STORY.compliance();
  const r = STORY.regrettable();
  const e = STORY.engagement();
  const s = STORY.coaching();
  const i = STORY.interpreter();
  const cs = STORY.csTraining();
  const reg = measure('regrettable-separation');
  const regT = trendOf(reg);
  const tt = measure('total-turnover');
  return {
    scope: 'workforce KPIs',
    findings: [
      { title: 'Compliance training is the clearest red', body: `${c.value}% completed by the August deadline against a ${c.floor}% floor, ${trendOf(measure('compliance-training')).delta} ${trendOf(measure('compliance-training')).vs}.`, measureId: 'compliance-training', icon: 'graduation' },
      { title: 'Regrettable separations climb while turnover holds', body: `Up ${say(r.climbs)} quarters from ${r.from}% to ${r.value}% of separations; total turnover holds at ${r.turnover}% a month.`, measureId: 'regrettable-separation', icon: 'people' },
      { title: 'Engagement rose, and the benchmark gap narrowed', body: `${e.from}% to ${e.to}% favorable; the gap to the government benchmark narrowed from ${e.gapFrom} to ${e.gapTo} points while participation slipped from ${e.partFrom}% to ${e.partTo}%.`, measureId: 'engagement', icon: 'heart' },
      { title: 'Coaching is up, but supervisors are stretched', body: `Coaching rose ${s.rise} points to ${s.to}%, while ${s.span}% of frontline supervisors carry 20 or more direct reports.`, measureId: 'span-of-control', icon: 'chart' },
    ],
    goodNews: `Customer service training reaches ${cs.value}% of public-facing staff, up ${trendOf(measure('cs-training-coverage')).delta.replace('+', '')} on a year ago, and complaints on the one tracked theme fell ${Math.abs(cs.effect)}%. Interpreters (${i.vacancy}% vacant) and court reporters (${i.reporters}% vacant) still take longest to fill.`,
    trend: {
      title: 'How Retention Has Moved',
      note: 'Regrettable separations and total turnover, read together.',
      rows: [
        { label: `Regrettable separations · ${reg.series[reg.series.length - 1 - r.climbs].label}`, value: `${r.from}%`, note: 'Before the climb', tone: 'neutral' },
        { label: `Regrettable separations · ${latestOf(reg).period}`, value: `${r.value}%`, note: `${regT.delta} ${regT.vs} · ${figure(reg).word}`, tone: 'bad' },
        { label: `Total turnover · ${latestOf(tt).period}`, value: `${r.turnover}%`, note: `A month · ${figure(tt).word}`, tone: 'good' },
        { label: `Offer decline rate · ${latestOf(measure('offer-decline')).period}`, value: latestOf(measure('offer-decline')).value, note: figure(measure('offer-decline')).word, tone: 'neutral' },
      ],
      result: { k: `${r.value}%`, l: `of separations are people the Court wanted to keep, up ${say(r.climbs)} quarters in a row` },
      chart: {
        title: 'Regrettable separations, share of all separations, 8 quarters',
        measureId: 'regrettable-separation',
        points: reg.series.map((p) => ({ label: p.label, value: p.value })),
        target: latestBand(reg).target,
        targetLabel: `Tolerance ${latestBand(reg).target?.toFixed(1)}%`,
        unit: '%',
        source: 'HR case system · quarterly',
      },
      lineage: ['HR case system', 'Measures registry', 'Ask AI', 'This briefing'],
    },
    resultSpoken: `So ${r.value}% of separations are people the Court wanted to keep, up ${say(r.climbs)} quarters in a row, while total turnover holds.`,
    optionIds: ['regrettable-separation', 'compliance-training', 'cs-training-coverage'],
    optionWhy: [
      `Worsening for ${say(r.climbs)} quarters while total turnover holds: the Court is losing the people it wanted to keep.`,
      `The one KRI outside tolerance, down ${trendOf(measure('compliance-training')).delta.replace('−', '')} on a year ago.`,
      `Below target, but already improving: ${trendOf(measure('cs-training-coverage')).delta} on a year ago.`,
    ],
    decision: `SET is asked to confirm retention (regrettable separations) and compliance training as this quarter's workforce priorities, with Human Resources reporting back at the next SET.`,
    stats: [
      { k: `${r.value}%`, l: `of separations regrettable, up ${say(r.climbs)} quarters` },
      { k: `${r.turnover}%`, l: 'total turnover a month, within tolerance' },
      { k: `${c.value}%`, l: `compliance training against a ${c.floor}% floor` },
    ],
    steps: [
      { n: 1, title: 'Focus retention on regrettable separations', desc: 'Start from the top departure reasons; the measure is reported Court-wide only.', owners: [ownerName(reg)], timeframe: 'Before the next SET' },
      { n: 2, title: 'Present a compliance training recovery plan', desc: `From ${c.value}% back to the ${c.floor}% floor, with the units furthest behind named.`, owners: [ownerName(measure('compliance-training'))], timeframe: 'Before the next SET' },
      { n: 3, title: 'Send the workforce KRI note to Enterprise Risk Management', desc: `${cap(say(krisRaised('nancy').length))} workforce KRIs in watch or outside tolerance, each with its band and owner.`, owners: ['Enterprise Risk Management'], timeframe: 'This week' },
    ],
    qa: [
      { id: 'qa_retention_first', slide: 'recommendation', q: 'Turnover is within tolerance. Why worry about separations?', a: `Because the pair disagrees: total turnover holds at ${r.turnover}% a month, but the share of separations the Court regrets rose ${say(r.climbs)} quarters in a row, from ${r.from}% to ${r.value}%. Fewer people leave, but more of them are the ones the Court wanted to keep.`, aliases: ['why retention', 'why separations', 'turnover is fine'] },
      { id: 'qa_cs_training', slide: 'standing', q: 'Why is customer service training not the recommendation?', a: `It is below target at ${cs.value}% against ${cs.target}%, but it is already improving, ${spokenChange(trendOf(measure('cs-training-coverage')))}. Regrettable separations are worsening, so they lead.`, aliases: ['customer service training', 'cs training'] },
      { id: 'qa_engagement', slide: 'evidence', q: 'Engagement rose, but participation fell. Can we trust it?', a: `Engagement rose from ${e.from}% to ${e.to}% favorable, on ${e.nTo?.toLocaleString('en-US')} responses in 2026 against ${e.nFrom?.toLocaleString('en-US')} in 2024. Participation slipped from ${e.partFrom}% to ${e.partTo}%, so the rise is real but rests on fewer voices.`, aliases: ['participation', 'engagement'] },
      { id: 'qa_supervisors', slide: 'evidence', q: 'Where are supervisors stretched?', a: `${s.span}% of frontline supervisors carry 20 or more direct reports. Coaching still rose ${s.rise} points to ${s.to}%, ${s.under} points under its benchmark.`, aliases: ['supervisors', 'span of control', 'stretched'] },
      { id: 'qa_current', slide: 'risks', q: 'How current is this data?', a: `Monthly measures run to ${spokenPeriod(LATEST_MONTH)}, quarterly ones to Q3 2026, annual ones to their latest year, and the engagement survey to its 2026 wave.`, aliases: ['how current', 'how recent', 'how old is the data', 'data as of'] },
    ],
  };
}

/** "Civil unlimited 71% within 12 months" → "71%". */
function splitFigure(text: string) {
  return text.match(/\d[\d,.]*%?/)?.[0] ?? text;
}

// ─── the briefing ──────────────────────────────────────────────────

export function executiveBriefing(p: DeckPersona): Briefing {
  const story = p === 'jeff' ? jeffStory() : nancyStory();
  const kpis = kpisFor(p);
  const kris = krisFor(p);
  const all = [...kpis, ...kris];
  const k = countsOf(kpis);
  const r = countsOf(kris);
  // The deck leads with what it recommends, so "look at first" and the
  // recommendation can never point at different measures.
  const hero = figure(measure(story.optionIds[0]));
  const worstKri = byPriority(kris)[0];
  const presenter = p === 'jeff' ? 'Jeff Rinard, Chief Strategy Officer' : 'Nancy Griffin, Chief Human Resources Officer';
  const deckTitle = p === 'jeff' ? 'Strategic KPIs' : 'Workforce KPIs';
  const raised = krisRaised(p);

  // Slide 2's third card: the goals with a KPI below target (Jeff), or the SET submissions (Nancy).
  const goalsBelow = FOCUS_AREAS.filter((f) => kpis.some((m) => m.fa === f.id && countsOf([m]).below));
  const third =
    p === 'jeff'
      ? { label: 'Strategic Plan goals', big: String(FOCUS_AREAS.length), lines: [`${say(goalsBelow.length)} have a KPI below target`, goalsBelow.map((f) => `Goal ${goalNumber(f.id)}`).join(', ')] }
      : { label: 'SET submissions', big: String(NANCY_SUBMISSIONS.length), lines: [`${say(NANCY_SUBMISSIONS.filter((id) => countsOf([measure(id)]).below + countsOf([measure(id)]).watch).length)} in watch or below target`, 'Briefed in the order HR submits them'] };

  const heroWhy = story.optionWhy[0];

  // Slide 5: KPIs by goal (Jeff) or HR program (Nancy).
  const groups =
    p === 'jeff'
      ? FOCUS_AREAS.map((f) => ({ label: `Goal ${goalNumber(f.id)} · ${f.name}`, counts: countsOf(kpis.filter((m) => m.fa === f.id)) }))
      : HR_PROGRAMS.map((g) => ({ label: g, counts: countsOf(NANCY_ORDER.map(measure).filter((m) => m.program === g)) })).filter((g) => g.counts.total);

  // Slide 6: the registry behind the numbers.
  const owners = new Set(all.map((m) => (p === 'jeff' ? m.area : m.unit))).size;
  const sources = new Set(all.map((m) => m.instrument)).size;
  const freq = all.reduce((a, m) => ({ ...a, [m.freq]: (a[m.freq] ?? 0) + 1 }), {} as Record<string, number>);
  const registry = [
    { k: String(all.length), l: 'measures with a named owner', s: `${kpis.length} KPIs and ${kris.length} KRIs, each with its calculation, target and band rule` },
    { k: String(owners), l: p === 'jeff' ? 'owning areas' : 'owning HR units', s: 'Each number has one accountable owner' },
    { k: String(sources), l: 'source systems and instruments', s: Object.entries(freq).map(([f, n]) => `${n} ${SPOKEN_FREQ[f]}`).join(' · ') },
  ];

  // Slide 7: three candidates, one recommended (the first).
  const options: BriefingOption[] = story.optionIds.map((id, idx) => {
    const f = figure(measure(id));
    return {
      title: idx === 0 ? (story.optionTitle ?? 'Retention: regrettable separations') : id === 'clearance-rate' ? 'The civil backlog' : f.name,
      why: story.optionWhy[idx],
      measureId: id,
      recommended: idx === 0,
      ...(idx > 0 && story.optionTitle ? { badge: 'Also raise' } : {}),
      attrs: [
        { l: 'Now', v: `${splitFigure(f.value)} · ${f.period}` },
        { l: 'Band', v: f.word, tone: f.band === 'red' || f.word === 'Below target' || f.word === 'Outside tolerance' ? 'bad' : f.band === 'yellow' ? 'warn' : 'good' },
        { l: 'Trend', v: `${f.trend.word}${f.trend.delta ? ` · ${f.trend.delta}` : ''}`, tone: f.trend.tone === 'worsening' ? 'bad' : f.trend.tone === 'improving' ? 'good' : undefined },
        { l: 'Owner', v: f.owner },
      ],
    };
  });

  const kpiRows =
    p === 'jeff'
      ? FOCUS_AREAS.flatMap((f) => kpis.filter((m) => m.fa === f.id).map((m) => ({ group: `Goal ${goalNumber(f.id)}`, f: figure(m) })))
      : HR_PROGRAMS.flatMap((g) => NANCY_ORDER.map(measure).filter((m) => m.program === g).map((m) => ({ group: g, f: figure(m) })));

  // ─── the talk track, one paragraph a slide ──────────────────────
  const narration: Record<SlideId, string> = {
    title: `This is the ${deckTitle} briefing for SET, with data through ${spokenPeriod(LATEST_MONTH)}. It covers where we stand, what the numbers say, the risks we are watching, and one decision.`,
    standing: `Of our ${say(k.total)} ${story.scope}, ${say(k.below)} ${isAre(k.below)} below target, ${say(k.watch)} ${isAre(k.watch)} on watch and ${say(k.good)} ${isAre(k.good)} on target${k.none ? `; ${say(k.none)} ${k.none === 1 ? 'is a monitoring measure' : 'are monitoring measures'} with no target` : ''}. Of ${say(r.total)} KRIs, ${say(r.below)} ${isAre(r.below)} outside tolerance${worstKri.id !== hero.id ? `, and ${worstKri.name} is the clearest red, at ${lc(latestOf(worstKri).value)}` : ''}. The one to look at first is ${hero.name}, at ${lc(hero.value)}, ${spokenChange(hero.trend)}, and ${hero.trend.tone === 'improving' ? 'improving' : hero.trend.tone === 'worsening' ? 'worsening' : 'steady'}.`,
    evidence: `Four things stand out. ${story.findings.map((f) => `${f.title}: ${lc(f.body)}`).join(' ')} The good news: ${lc(story.goodNews)}`,
    trend: `${cap(story.trend.title.toLowerCase())}. ${story.trend.rows.map((x) => `${x.label.replace(' · ', ' in ')}: ${x.value}.`).join(' ')} ${story.resultSpoken}`,
    scorecard: `By ${p === 'jeff' ? 'Strategic Plan goal' : 'HR program'}: ${groups.filter((g) => g.counts.below + g.counts.watch).map((g) => `${g.label.replace(/^Goal (\d) · .*/, 'Goal $1')} has ${[g.counts.below ? `${say(g.counts.below)} below target` : '', g.counts.watch ? `${say(g.counts.watch)} on watch` : ''].filter(Boolean).join(' and ')}`).join('; ')}. The rest are on target.`,
    risks: `On risk, ${say(r.below)} of our ${say(r.total)} KRIs ${isAre(r.below)} outside tolerance and ${say(r.watch)} ${isAre(r.watch)} on watch. ${raised.map((m) => `${m.name} is at ${lc(latestOf(m).value)}, owned by ${ownerName(m)}.`).join(' ')} Every number here has a named owner and a source; any figure can be traced.`,
    recommendation: `We considered three priorities. We recommend ${lc(options[0].title)}: ${lc(options[0].why)} So the decision we ask for: ${story.decision.replace(/^SET is asked to /, 'that SET ')}`,
    nextSteps: `Three next steps follow. ${story.steps.map((s) => `${s.title}, owned by ${s.owners.join(' and ')}, ${lcFirst(s.timeframe)}.`).join(' ')}`,
    appendix: 'The appendix holds every KPI and KRI, and the questions we expect.',
    a1: `Every KPI, by ${p === 'jeff' ? 'goal' : 'program'}, with its value, band and trend.`,
    a2: 'Every KRI, with its band, trend and owner.',
    a3: `The questions we expect. ${story.qa.map((q) => q.q).join(' ')}`,
  };

  // ─── Ask AI about this briefing ─────────────────────────────────
  const qa = story.qa.map((x) => ({ id: x.id, q: x.q, a: x.a, aliases: x.aliases, sources: ['Measures registry'] }));
  const chat: ChatBank = {
    global: {
      greeting: `Ask me anything about this briefing: where the ${story.scope} stand, what moved, where a number comes from, or the recommendation. You can also click a figure or a card.`,
      default: { a: 'I can speak to anything in this briefing: where we stand, what moved, the risks, where the numbers come from, or the recommendation. Try one of these:', followups: ['Where do we stand?', 'What do you recommend?', 'Where do these numbers come from?'] },
      questions: [
        { id: 'g_summary', q: 'Where do we stand?', a: narration.standing, aliases: ['summary', 'overall', 'where do we stand', 'how are we doing'], sources: ['Measures registry'], followups: ['What do you recommend?', 'What is getting better?'] },
        { id: 'g_recommend', q: 'What do you recommend?', a: `${options[0].title}: ${options[0].why} ${story.decision}`, aliases: ['recommendation', 'what should we do', 'decision'], sources: ['Measures registry'], followups: ['Who owns the next steps?', 'Where do these numbers come from?'] },
        { id: 'g_owners', q: 'Who owns the next steps?', a: story.steps.map((s) => `${s.n}. ${s.title}: ${s.owners.join(' and ')}, ${lcFirst(s.timeframe)}.`).join(' '), aliases: ['owners', 'who owns', 'who is responsible'], sources: ['Measures registry'] },
        { id: 'g_lineage', q: 'Where do these numbers come from?', a: `Every measure in this briefing comes from the measures registry: ${registry[0].k} ${registry[0].l}, ${registry[1].k} ${registry[1].l} and ${registry[2].k} ${registry[2].l}. Opening the trace for each figure.`, aliases: ['lineage', 'source', 'sources', 'can i trust these numbers', 'trust'], sources: ['Measures registry'], action: 'lineage' },
        ...qa,
      ],
    },
    slides: {
      standing: { suggested: ['Where do we stand?', qa[0].q, 'How current is this data?'], questions: [] },
      evidence: { suggested: [qa.find((x) => /better|engagement|supervisors/i.test(x.q))?.q ?? qa[2].q, 'Where do these numbers come from?'], questions: [] },
      trend: { suggested: [qa[0].q, 'Where do these numbers come from?'], questions: [] },
      risks: { suggested: [qa.find((x) => x.id === 'qa_compliance')?.q ?? 'How current is this data?', 'How current is this data?', 'Where do these numbers come from?'], questions: [] },
      recommendation: { suggested: [qa[0].q, 'Who owns the next steps?'], questions: [] },
      nextSteps: { suggested: ['Who owns the next steps?', 'What do you recommend?'], questions: [] },
      a3: { suggested: qa.slice(0, 3).map((x) => x.q), questions: [] },
    },
  };

  const lineageIds = [...new Set([hero.id, ...story.findings.map((f) => f.measureId), ...raised.map((m) => m.id)])];

  return {
    persona: p,
    meta: {
      eyebrow: 'Executive Briefing',
      title: deckTitle,
      subtitle: 'Where we stand and what we ask of SET',
      court: 'Superior Court of California, County of Los Angeles',
      prepared: `Prepared for the SET · Data through ${spokenPeriod(LATEST_MONTH)}`,
      presenter,
      footer: `SCLAC Ask AI · ${deckTitle}`,
      period: LATEST_MONTH,
      reportTitle: `${deckTitle}: long-form briefing`,
    },
    standing: { kpis: k, kris: r, third, hero, heroWhy },
    evidence: {
      strip: `${all.length} measures from ${owners} ${p === 'jeff' ? 'owning areas' : 'HR units'} and ${sources} sources; the four findings below are the ones that moved a band or disagree with their pair.`,
      findings: story.findings,
      goodNews: story.goodNews,
    },
    trend: story.trend,
    scorecard: {
      title: p === 'jeff' ? 'The Scorecard by Strategic Plan Goal' : 'The Scorecard by HR Program',
      note: `${k.total} KPIs; each bar is one ${p === 'jeff' ? 'goal' : 'program'}.`,
      groups,
      read: [
        `${cap(say(k.below))} KPI${k.below === 1 ? '' : 's'} below target, ${say(k.watch)} on watch, ${say(k.good)} on target${k.none ? `, ${say(k.none)} monitoring with no band` : ''}.`,
        p === 'jeff'
          ? `${cap(say(goalsBelow.length))} of five goals have a KPI below target: ${goalsBelow.map((f) => `Goal ${goalNumber(f.id)}`).join(', ')}.`
          : `Below target: ${kpis.filter((m) => countsOf([m]).below).map((m) => `${m.name} (${m.program})`).join('; ')}.`,
        `KRIs are kept apart from KPIs; they are on the next slide.`,
      ],
    },
    risks: { kris: raised.map(figure), registry },
    recommendation: { options, decision: story.decision, stats: story.stats },
    nextSteps: story.steps,
    appendix: { kpiRows, kriRows: kris.map(figure), qa: story.qa.map(({ q, a }) => ({ q, a })) },
    figures: Object.fromEntries([...new Set([hero.id, ...story.findings.map((f) => f.measureId), ...story.optionIds, ...raised.map((m) => m.id)])].map((id) => [id, figure(measure(id))])),
    narration,
    chat,
    lineage: lineageIds.map((id) => lineageOf(measure(id))),
    closing: {
      signoff: 'Prepared with Ask AI · Superior Court of California, County of Los Angeles',
      primaryCta: 'Return to the briefing',
      secondaryCta: 'Download the briefing',
      steps: story.steps.map((s) => ({
        eyebrow: `Recommended action ${s.n}`,
        title: s.title,
        body: s.desc,
        marks: [
          { l: 'Owners', v: s.owners.join(', ') },
          { l: 'Timeframe', v: s.timeframe },
          { l: 'Evidence', v: s.evidence ?? (s.n === 1 ? `${splitFigure(figure(measure(story.optionIds[0])).value)} · ${figure(measure(story.optionIds[0])).word}` : s.n === 2 ? `${STORY.compliance().value}% against a ${STORY.compliance().floor}% floor` : `${say(raised.length)} KRIs in watch or outside tolerance`) },
        ],
      })),
    },
  };
}

/** The whole talk track, slide by slide, for the transcript and "Copy". */
export const briefingTalkTrack = (b: Briefing) => SLIDE_IDS.map((id, i) => `Slide ${i + 1}, ${SLIDE_LABELS[id]}: ${b.narration[id]}`).join('\n\n');
