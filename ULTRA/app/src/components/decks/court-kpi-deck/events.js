/** The window event that opens the Executive Briefing over the page (manifest `features.overlayOpenEvent`). */
import { EVENTS } from '@core/contract/events';
export const BRIEFING_OPEN_EVENT = EVENTS.sclacOpenBriefing;

export const openBriefing = () => window.dispatchEvent(new CustomEvent(BRIEFING_OPEN_EVENT));
