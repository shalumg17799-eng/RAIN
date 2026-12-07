import PresentationMode, { type DeckSlideProps } from '@/components/decks/board-deck-engine/BoardDeckPresentationMode';
import type { LineageTraceFigure } from '@/components/presentation/LineageTraceModal';
import type { CeoTrust } from '@/components/leadership/merger-integration/mergerTrustStripWidgets';

import SlideSituational from './slides/MergerDeckSlideSituational';
import SlideEvidence from './slides/MergerDeckSlideEvidence';
import SlideTrajectory from './slides/MergerDeckSlideTrajectory';
import SlideAssurance from './slides/MergerDeckSlideAssurance';
import SlideMembers from './slides/MergerDeckSlideMembers';
import SlideResolution from './slides/MergerDeckSlideResolution';
import SlideNextSteps from './slides/MergerDeckSlideNextSteps';
import { DECK_NAMESPACES } from '@core/contract/events';

/** The board deck's copy (presentation.json). */
export type CeoDeckPres = typeof import('@/data/esfcu/ceo/presentation.json');

/** What every slide of the board deck is drawn with. */
export interface CeoDeckSlideProps extends DeckSlideProps {
  pres: CeoDeckPres;
  trust: CeoTrust;
  lineage: { figures: LineageTraceFigure[] };
}

export interface CeoPresentationModeProps {
  onClose: () => void;
  pres: CeoDeckPres;
  narrationData: typeof import('@/data/esfcu/ceo/presentationNarration.json');
  chatBank: typeof import('@/data/esfcu/ceo/presentationChat.json');
  lineage: { figures: LineageTraceFigure[] };
  trust: CeoTrust;
}

/**
 * The CEO's board briefing — the shared deck shell bound to his seven slides.
 * His data (deck copy, narration, Q&A bank, lineage, trust strip) arrives as
 * props from the manifest and is handed to the slides as `slideProps`.
 *
 * Spec §15a slide sequence. Members sits BEFORE assurance (unlike the USSFCU
 * deck) so the full-bleed navy slides — cover and assurance — alternate with
 * paper slides for the rhythm the spec asks for, and so the emotional beat
 * (members and mission) lands before the governance beat.
 *
 * SLIDES and SLIDE_IDS are parallel arrays and must stay in step: the id is how
 * a slide finds its narration, its Q&A bank and its transcript row.
 */
const SLIDES = [
  SlideSituational,
  SlideEvidence,
  SlideTrajectory,
  SlideMembers,
  SlideAssurance,
  SlideResolution,
  SlideNextSteps,
];

const SLIDE_IDS = ['situational', 'evidence', 'trajectory', 'members', 'assurance', 'resolution', 'nextSteps'];

export default function CeoPresentationMode({ onClose, pres, narrationData, chatBank, lineage, trust }: CeoPresentationModeProps) {
  return (
    <PresentationMode
      onClose={onClose}
      slides={SLIDES}
      slideIds={SLIDE_IDS}
      pres={pres}
      narrationData={narrationData}
      chatBank={chatBank}
      lineageFigures={lineage.figures}
      slideProps={{ pres, trust, lineage }}
      eventNamespace={DECK_NAMESPACES.esfcuCeo}
      ttsPersona="ceo"
    />
  );
}
