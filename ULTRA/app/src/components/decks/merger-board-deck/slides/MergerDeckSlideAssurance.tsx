import CeoDataTrustStrip from '@/components/leadership/merger-integration/CeoDataTrustStrip';
import { useDeck } from '@/components/decks/board-deck-engine/deckContext';
import type { CeoDeckSlideProps } from '@/components/decks/merger-board-deck/MergerDeckPresentationMode';

export default function SlideAssurance({ active, pres, trust, lineage }: CeoDeckSlideProps) {
  const { askProps, openLineage } = useDeck();
  const s = pres.slides.assurance;
  return (
    <section className={`slide navyd${active ? ' active' : ''}`}>
      <div className="shead">
        <div><div className="eyebrow">{s.eyebrow}</div><h2 style={{ marginTop: 14 }}>{s.title}</h2></div>
      </div>
      {/* Every other slide has an "ask about this" affordance; this one had
          none, so the deck's one governance slide was also its one dead end. */}
      <p {...askProps('assur_pipeline', 'assur-lead')}>{s.lead}</p>
      <div className="sbody" style={{ justifyContent: 'flex-start' }}>
        {/* The same trust-strip component as Conversation Mode, rendered as the
            full-width board ribbon. Single source of truth (trustStrip.json).
            The Lineage-on-Demand widget opens the deck lineage overlay, lifted to
            the deck level (PresentationMode) so it renders full-size, not scaled. */}
        <CeoDataTrustStrip trust={trust} lineage={lineage} variant="ribbon" onTrace={openLineage} />
      </div>
    </section>
  );
}
