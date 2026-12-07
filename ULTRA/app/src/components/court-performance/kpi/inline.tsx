import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, PanelLeftOpen } from 'lucide-react';
import { measure, ownerName, type PersonaKey } from '@/data/sclac/kpi/measures';
import type { CardSpec, KpiFlow, ViewSpec } from '@/data/sclac/kpi/flows';
import type { TrackerFlow } from '@/data/sclac/transformation/flows';
import { AttentionCards, MeasureList, NoteCard } from './Briefing';
import { KpiCard, KriCard, PairBox } from './MeasureCard';
import KriPanelView from './KriPanel';
import { DivisionSpaceCard } from './DivisionSpacesView';
import { CourthouseComparisonCard } from './Courthouses';
import { breakdowns } from '@/data/sclac/kpi/breakdowns';
import { applyView, viewHref } from './store';
import { BreakdownTable } from './kpiParts';
import { PanelContext } from './helpers';
import TrackerAnswerCard from '@/components/court-performance/transformation/AnswerCard';
import BriefingPreview from '@/components/decks/court-kpi-deck/BriefingPreview';
import { CxGapCard, CxIndexCard, CxJourneyCard, CxLanguagesCard, CxNotCollectedCard, CxPlanCard, HandoffCard, HrControlCard } from './cx/cards';

/**
 * What an Ask AI answer shows beside it. On Today's briefing the view
 * renders inline under the answer; inside the side panel the main area has
 * already opened that view, so the answer carries a one-line link instead.
 */

export interface OpenViewProps {
  view?: ViewSpec | null;
  quiet?: boolean;
}

export function OpenView({ view, quiet = false }: OpenViewProps) {
  const navigate = useNavigate();
  if (!view || view.path === '/ask') return null;
  return (
    <button
      type="button"
      onClick={() => {
        applyView(view);
        navigate(viewHref(view));
      }}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${
        quiet ? 'border-border text-text-muted hover:border-brand/40 hover:text-brand' : 'border-brand/30 bg-brand/[0.05] text-brand hover:bg-brand/10'
      }`}
    >
      {quiet ? <PanelLeftOpen className="h-3.5 w-3.5" aria-hidden="true" /> : null}
      {quiet ? `Opened beside: ${view.label}` : `Open ${view.label}`}
      {!quiet && <ArrowRight className="h-3 w-3" aria-hidden="true" />}
    </button>
  );
}

export interface OwnerCardProps {
  id: string;
}

function OwnerCard({ id }: OwnerCardProps) {
  const m = measure(id);
  return (
    <div className="@container rounded-xl border border-border bg-surface p-3.5">
      <h4 className="text-[13px] font-semibold text-text">Where this number comes from: {m.name}</h4>
      <dl className="mt-2 grid gap-x-4 gap-y-1 text-[12px] @md:grid-cols-[150px_1fr]">
        <dt className="font-semibold text-text-muted">Owning area</dt>
        <dd className="text-text">{ownerName(m)}</dd>
        <dt className="font-semibold text-text-muted">Collection instrument</dt>
        <dd className="text-text">{m.instrument}</dd>
        <dt className="font-semibold text-text-muted">Frequency</dt>
        <dd className="text-text">{m.frequency}</dd>
        <dt className="font-semibold text-text-muted">Target</dt>
        <dd className="text-text">{m.target}</dd>
      </dl>
      <div className="mt-3">
        <PairBox m={m} compact />
      </div>
    </div>
  );
}

export interface CardProps {
  card: CardSpec;
}

function Card({ card }: CardProps) {
  const ids = card.measureIds ?? [];
  switch (card.type) {
    case 'briefing':
      return null;
    case 'list':
      return <MeasureList ids={ids} />;
    case 'measure':
      return (
        <div className="space-y-2.5">
          {ids.map((id) => (measure(id).type === 'KRI' ? <KriCard key={id} m={measure(id)} /> : <KpiCard key={id} m={measure(id)} scope={card.scope} />))}
        </div>
      );
    case 'pair': {
      const m = measure(ids[0]);
      if (m.type === 'KRI') {
        // Every KRI with a pair card names the measure it is read with.
        const other = measure(m.readWith!);
        return (
          <div className="grid gap-2.5 @lg:grid-cols-2">
            <KriCard m={m} />
            <KriCard m={other} />
          </div>
        );
      }
      return <KpiCard m={m} scope={card.scope} />;
    }
    case 'survey': {
      const m = measure(ids[0]);
      return (
        <div className="space-y-2.5">
          <KpiCard m={m} />
          {breakdowns(m)
            .filter((t) => t.id === 'waves')
            .map((t) => (
              <BreakdownTable key={t.id} table={t} />
            ))}
        </div>
      );
    }
    case 'kris':
      return <KriPanelView compact only={ids.length ? ids : undefined} />;
    case 'owner':
      return <OwnerCard id={ids[0]} />;
    case 'note':
      return <NoteCard />;
    case 'division':
      return <DivisionSpaceCard divisionId={card.divisionId} />;
    case 'compare':
      return <CourthouseComparisonCard code={card.code} />;
    // The connected story (Oct 30 requirements)
    case 'breakdown':
      return (
        <div className="space-y-2.5">
          <div className="grid gap-2.5 @lg:grid-cols-2">
            {ids.map((id) => (measure(id).type === 'KRI' ? <KriCard key={id} m={measure(id)} /> : <KpiCard key={id} m={measure(id)} scope={card.scope} />))}
          </div>
          {(card.tables ?? []).map(([mid, tid]) => {
            const t = breakdowns(measure(mid)).find((x) => x.id === tid);
            return t ? <BreakdownTable key={`${mid}-${tid}`} table={t} /> : null;
          })}
        </div>
      );
    case 'cxIndex':
      return <CxIndexCard scope={card.cxScope} />;
    case 'cxLanguages':
      return <CxLanguagesCard scope={card.cxScope} />;
    case 'cxJourney':
      return <CxJourneyCard scope={card.cxScope} lang={card.cxLang} />;
    case 'cxGap':
      return <CxGapCard />;
    case 'cxNotCollected':
      return <CxNotCollectedCard />;
    case 'hrControl':
      return <HrControlCard />;
    case 'cxPlan':
      return <CxPlanCard />;
    default:
      return null;
  }
}

/** One answer's inline content. Briefing cards render through the greeting. */
export interface KpiInlineProps {
  /** The answer: a KPI flow, or a Strategy and Transformation flow with `tracker`. */
  flow: KpiFlow | TrackerFlow;
  p: PersonaKey;
}

export function KpiInline({ flow, p }: KpiInlineProps) {
  const inPanel = useContext(PanelContext);
  const card = flow.card;
  // Strategy and Transformation answers: cited records and the drafted action, in the panel too.
  if ((flow as TrackerFlow).tracker) return <TrackerAnswerCard flow={flow as TrackerFlow} inPanel={inPanel} />;
  if (card?.type === 'briefing')
    return inPanel ? null : (
      <div className="@container">
        <AttentionCards p={p} shared={!!card.shared} />
      </div>
    );
  if (card?.type === 'note') return <NoteCard />;
  // A drafted note shows in the side panel too: it is approved where it is drafted.
  // A 'handoff' card always names its note.
  if (card?.type === 'handoff') return <HandoffCard id={card.note!} />;
  // The Executive Briefing shows its card in the side panel too: it opens over the page.
  if (card?.type === 'deck') return <BriefingPreview />;
  if (inPanel) return <OpenView view={flow.view} quiet />;
  return (
    <div className="@container space-y-2.5">
      {card && <Card card={card} />}
      <OpenView view={flow.view} />
    </div>
  );
}

