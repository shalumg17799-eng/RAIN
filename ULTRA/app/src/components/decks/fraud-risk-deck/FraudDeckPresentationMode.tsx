import PresentationMode, { type DeckSlideProps } from '@/components/decks/board-deck-engine/BoardDeckPresentationMode';
import type { LineageTraceFigure } from '@/components/presentation/LineageTraceModal';
import type { CroTrust } from '@/components/fraud/member-fraud-risk/fraudTrustStripWidgets';

import SlideCover from './slides/SlideCover';
import SlideIssue from './slides/SlideIssue';
import SlideExposure from './slides/SlideExposure';
import SlideMembers from './slides/FraudDeckSlideMembers';
import SlideAssurance from './slides/FraudDeckSlideAssurance';
import SlideOptions from './slides/SlideOptions';
import SlideNextSteps from './slides/FraudDeckSlideNextSteps';
import { DECK_NAMESPACES } from '@core/contract/events';

/** The risk deck's copy (presentation.json). */
export type CroDeckPres = typeof import('@/data/esfcu/cro/presentation.json');

/** What every slide of the risk deck is drawn with. */
export interface CroDeckSlideProps extends DeckSlideProps {
  pres: CroDeckPres;
  trust: CroTrust;
  lineage: { figures: LineageTraceFigure[] };
}

export interface CroPresentationModeProps {
  onClose: () => void;
  pres: CroDeckPres;
  narrationData: typeof import('@/data/esfcu/cro/presentationNarration.json');
  chatBank: typeof import('@/data/esfcu/cro/presentationChat.json');
  lineage: { figures: LineageTraceFigure[] };
  trust: CroTrust;
}

/**
 * The CRO's risk briefing — the shared deck shell bound to her seven slides.
 * Her data arrives as props from the manifest, as the CEO deck's does.
 *
 * Spec §15a's sequence, and the same navy/paper alternation as the CEO deck:
 * cover and assurance are full-bleed navy, the rest are paper.
 *
 * The slide ids are deliberately DIFFERENT from the CEO's where they can be
 * (`cover`/`issue`/`exposure`/`options` rather than `situational`/`evidence`/
 * `trajectory`/`resolution`). `members`, `assurance` and `nextSteps` still
 * collide, which is why the TTS proxy is keyed by persona as well as tenant —
 * its responses are CDN-cached for a year by URL, so a shared id and a shared
 * URL would mean one deck narrating the other's script until the cache expired.
 * Distinct ids are the second line of defence, not the first.
 */
const SLIDES = [
  SlideCover,
  SlideIssue,
  SlideExposure,
  SlideMembers,
  SlideAssurance,
  SlideOptions,
  SlideNextSteps,
];

const SLIDE_IDS = ['cover', 'issue', 'exposure', 'members', 'assurance', 'options', 'nextSteps'];

export default function CroPresentationMode({ onClose, pres, narrationData, chatBank, lineage, trust }: CroPresentationModeProps) {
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
      eventNamespace={DECK_NAMESPACES.esfcuCro}
      ttsPersona="cro"
    />
  );
}
