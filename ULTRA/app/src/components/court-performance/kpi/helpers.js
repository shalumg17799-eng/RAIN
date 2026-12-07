import { createContext } from 'react';
import { usePersona } from '@/context/PersonaContext';
import { divisionLabel, site as siteById } from '@/data/sclac/kpi/places';

/** True inside the Ask AI side panel: answers there link to the view the main area opened. */
export const PanelContext = createContext(false);

/** The Ask AI routes (screens 2 to 6), the CX Director's Experience Index, and Jeff's Strategy and Transformation tracker. */
export const KPI_PAGES = ['cx-program', 'scorecard', 'kri-panel', 'divisions', 'courthouses', 'kpi/:measureId', 'transformation'];

const KEY_OF = { sclac_cx: 'cx', sclac_nancy: 'nancy', sclac_jeff: 'jeff' };

/** 'sclac_jeff' → 'jeff'; null for any other persona. */
export const personaKeyOf = (id) => KEY_OF[id] ?? null;

/** The view key of the persona on screen ('jeff' outside the three). */
export function usePersonaKey() {
  const persona = usePersona();
  return personaKeyOf(persona?.id) ?? 'jeff';
}

/** "Court-wide", a division, or a courthouse: the scorecard filter in words. */
export const scopeLabel = (scope) =>
  !scope || scope.kind === 'court' ? 'Court-wide' : scope.kind === 'division' ? divisionLabel(scope.id) : siteById(scope.id)?.name ?? 'Court-wide';
