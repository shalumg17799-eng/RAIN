/**
 * Persona: Jeff Rinard, Chief Strategy Officer (Oct 18 requirements, "Ask the
 * KPI"). He owns the Strategic Plan and the Court's KPI program: 22 KPIs and
 * 10 KRIs across the five focus areas, by division and by courthouse, with
 * who owns each number, before he walks into SET.
 */
import type { PersonaManifest } from '@core/types';
import { PEOPLE } from '@/data/sclac/_shared/constants';
import { buildKpiManifest } from '../kpi';

const manifest: PersonaManifest = buildKpiManifest({
  persona: 'jeff',
  id: PEOPLE.jeff.id,
  identity: { name: 'Jeff Rinard', initials: 'JR', role: 'Chief Strategy Officer', greeting: 'Jeff' },
  inputPlaceholder: 'Ask about a measure, a division, a courthouse, or who owns a number…',
});

export default manifest;
