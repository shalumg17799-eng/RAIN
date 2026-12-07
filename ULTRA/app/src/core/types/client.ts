/**
 * ClientManifest — one tenant (NFCU, PenFed, USSFCU…). Owns branding and the
 * set of personas it exposes. (Was `config/clients.js` + the CLIENT_PERSONAS /
 * CLIENT_DEFAULT_PERSONA maps scattered in PersonaContext.)
 */

import type { NavKey, PersonaModule } from './persona';
import type { BrandTheme } from '../theme/tokens';

export interface ClientBranding {
  name: string;
  shortName: string;
  nameLines: string[];
  tagline: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  navLabels?: Partial<Record<NavKey, string>>;
  /** Where the client lands after sign-in. Optional; the default is /ask. */
  homePath?: string;
  /**
   * Replaces the default "Powered by Radiant Digital" mark in the sidebar footer
   * and the capability deep-dive modal. Set when a client's demo leads with a
   * product brand of its own rather than with Radiant's.
   */
  footerMark?: {
    logo: string;
    alt: string;
    /** Optional lead-in, e.g. "Powered by". Omit for a bare mark. */
    label?: string;
  };
}

export interface ClientManifest {
  id: string;
  marketId: string;
  branding: ClientBranding;
  /** Personas this client exposes, in display order. */
  personas: PersonaModule[];
  /** Default persona id when the client is first entered. */
  defaultPersonaId: string;
  /**
   * Pages every persona of this client may open, whether or not it lists them
   * in its own nav (Aramco's site, permit and muster pages are reachable from
   * any Aramco persona's answers). Optional; see `usePageAccess`.
   */
  pageSlots?: NavKey[];
  /**
   * Optional per-client brand theme (colors, fonts, chart palette, dark variant).
   * Overrides the market theme; `branding.primaryColor` seeds the brand if omitted.
   */
  theme?: BrandTheme;
  /**
   * Live backend this client answers from, instead of the scripted manifests.
   * Absent (every client but one today): recorded, same as the rest of the
   * platform. Present: `PersonaWorkspace` routes this client's `ask`/`actions`/
   * `briefing` calls to `base` (see `core/api`'s `getApi(base)`) instead of the
   * persona's own `chatFlows`, independent of every other client's mode.
   */
  backend?: { base: string };
  /**
   * Runs once, the first time this client is entered, before any of its
   * pages render. For a client whose UI reads all its data from its own
   * backend rather than from its manifests (RAIN: `data/rain/_shared/
   * backendData.ts`'s `loadRainData`), this is where that fetch happens:
   * `ProtectedShell` shows `BackendDataScreens`' loading screen while it
   * runs and its error screen, with retry, if it rejects. Absent (every
   * other client), nothing runs and the client's own pages render at once.
   */
  boot?: () => Promise<void>;
}
