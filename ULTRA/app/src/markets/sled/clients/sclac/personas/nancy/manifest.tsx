/**
 * Persona: Nancy Griffin, Chief Human Resources Officer (Oct 18 requirements,
 * "Ask AI", her view). 15 KPIs and 6 workforce KRIs, her six SET
 * submissions first, at Court-wide, division or job-family level only.
 */
import type { PersonaManifest } from '@core/types';
import { PEOPLE } from '@/data/sclac/_shared/constants';
import { buildKpiManifest } from '../kpi';

const manifest: PersonaManifest = buildKpiManifest({
  persona: 'nancy',
  id: PEOPLE.nancy.id,
  identity: { name: 'Nancy Griffin', initials: 'NG', role: 'Chief Human Resources Officer', greeting: 'Nancy' },
  inputPlaceholder: 'Ask about engagement, recruitment, training, or a workforce KRI…',
});

export default manifest;
