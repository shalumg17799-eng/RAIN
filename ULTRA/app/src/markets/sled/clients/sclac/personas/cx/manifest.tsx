/**
 * Persona: the CX Director, Customer Experience Program (Oct 30
 * requirements). A future role: no name, and nothing on screen says whether
 * one office, a council or a hybrid will run the program. Opens the demo on
 * Today's briefing for the Family Law pilot, with the Court Experience Index
 * as its main measure: the 32 inputs by voice, the court user journey and
 * the language groups, and the note that hands the court user view to HR
 * and Language Access Services.
 */
import type { PersonaManifest } from '@core/types';
import { PEOPLE } from '@/data/sclac/_shared/constants';
import { buildKpiManifest } from '../kpi';

const manifest: PersonaManifest = buildKpiManifest({
  persona: 'cx',
  id: PEOPLE.cx.id,
  identity: { name: PEOPLE.cx.name, initials: PEOPLE.cx.initials, role: PEOPLE.cx.role, greeting: PEOPLE.cx.greeting },
  inputPlaceholder: 'Ask about the experience, a courthouse, a language, or who owns a number…',
});

export default manifest;
