import BoardTrustStrip, { type BoardTrust } from '@/components/leadership/liquidity-watch/BoardTrustStrip';
import { DECK_NAMESPACES, deckEvent } from '@core/contract/events';

export interface SlideAssuranceProps {
  active: boolean;
  pres: typeof import('@/data/ussfcu/ceo/presentation.json');
  trust: BoardTrust;
}

export default function SlideAssurance({ active, pres, trust }: SlideAssuranceProps) {
  const s = pres.slides.assurance;
  return (
    <section className={`slide navyd${active ? ' active' : ''}`}>
      <div className="shead">
        <div><div className="eyebrow">{s.eyebrow}</div><h2 style={{ marginTop: 14 }}>{s.title}</h2></div>
      </div>
      <p className="assur-lead">{s.lead}</p>
      <div className="sbody" style={{ justifyContent: 'flex-start' }}>
        {/* The same trust-strip component as Conversation Mode, rendered as the
            full-width board ribbon. Single source of truth (trustStrip.json).
            The Lineage-on-Demand widget opens the deck lineage overlay, lifted to
            the deck level (PresentationMode) so it renders full-size, not scaled. */}
        <BoardTrustStrip
          trust={trust}
          variant="ribbon"
          onTrace={() => window.dispatchEvent(new CustomEvent(deckEvent(DECK_NAMESPACES.ussfcuCeo, 'open-lineage')))}
        />
      </div>
    </section>
  );
}
