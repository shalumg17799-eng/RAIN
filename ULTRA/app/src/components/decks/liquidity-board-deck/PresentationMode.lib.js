/** Declarations split out of PresentationMode.jsx to keep it under 400 lines; behaviour unchanged. */
import SlideSituational from './slides/LiquidityDeckSlideSituational';
import SlideEvidence from './slides/LiquidityDeckSlideEvidence';
import SlideTrajectory from './slides/LiquidityDeckSlideTrajectory';
import SlideAssurance from './slides/LiquidityDeckSlideAssurance';
import SlideMembers from './slides/LiquidityDeckSlideMembers';
import SlideResolution from './slides/LiquidityDeckSlideResolution';
import SlideNextSteps from './slides/LiquidityDeckSlideNextSteps';
import { slideIdForIndex } from './presentationChat';

export const SLIDES = [
  SlideSituational,
  SlideEvidence,
  SlideTrajectory,
  SlideAssurance,
  SlideMembers,
  SlideResolution,
  SlideNextSteps,
];

export const STAGE_W = 1280;

export const STAGE_H = 720;

export const DUR = 7000;

// fallback auto-advance duration per slide (ms) when audio is off

// Speaker notes for the current slide (mirrors slideIdForIndex).
export const narrationForIndex = (narration, i) => narration.narration[slideIdForIndex(i)] || '';
