/**
 * Each persona's identity, input placeholder, greeting subtitle and
 * notifications. Served by the backend (GET /api/v4/ui2/data → section "personas").
 */
import type { PersonaIdentity, PersonaNotification } from '@core/types';
import type { PersonaKey } from './_shared/constants';
import { isRainDataLoaded, rainValue } from './_shared/backendData';

export interface RainPersonaUi {
  identity: PersonaIdentity;
  inputPlaceholder: string;
  greetingSubtitle: string;
  notifications: PersonaNotification[];
}

/** An operator's copy, or the patient's (`'patient'`: Linda Garcia, rain_patient). */
export const personaUi = (key: PersonaKey | 'patient') => rainValue<RainPersonaUi>('personas', key);

const PLACEHOLDER_IDENTITY: PersonaIdentity = { name: 'RAIN', initials: 'R', role: '', greeting: '' };

/**
 * `PersonaModule.identity` (personas/<key>/index.ts): read eagerly, at module
 * import time, because every client's registry entry (branding, persona
 * list) is imported upfront for the market/client picker, not lazily behind
 * `ClientManifest.boot`. Backed by the same backend data `personaUi` reads,
 * with a placeholder until it has loaded. Safe because `ProtectedShell`
 * never lets a RAIN page render before `boot` has (`data/rain` otherwise
 * always throws rather than fall back to anything local; this is the one
 * read that cannot wait for that, so it is the one exception).
 */
export const personaIdentity = (key: PersonaKey | 'patient'): PersonaIdentity =>
  isRainDataLoaded() ? personaUi(key).identity : PLACEHOLDER_IDENTITY;
