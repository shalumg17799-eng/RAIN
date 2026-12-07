/**
 * Comptroller of Maryland v3 — every card renders, before and after the work.
 *
 * Renders each flow's inline cards for all three personas, and every v3 page,
 * twice: with the demo store fresh and with every beat reached. A card that
 * throws, or that prints "undefined" or "NaN" where a figure should be, fails
 * here rather than in front of the room.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import revops from '@/markets/sled/clients/md-comptroller/personas/revops/manifest';
import fraud from '@/markets/sled/clients/md-comptroller/personas/fraud/manifest';
import comms from '@/markets/sled/clients/md-comptroller/personas/comms/manifest';
import V3Page from '@/components/tax-agency/pages/V3Page';
import { BEATS, reach, resetWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { resetDemoState } from '@/components/tax-agency/shared/demoState';
import { answerElements } from '@/test/answers';

const current = { id: 'md_comptroller_revops' };
vi.mock('../../context/PersonaContext', () => ({ usePersona: () => current, usePersonaList: () => [] }));

const BAD = /\bundefined\b|\bNaN\b|\[object Object\]/;

function reachAll() {
  for (const [persona, beats] of Object.entries(BEATS)) for (const b of beats) reach(persona, b);
}

const STATES = [
  ['fresh', () => {}],
  ['every beat reached', reachAll],
];

describe.each(STATES)('cards render (%s)', (_label, setup) => {
  beforeEach(() => {
    resetWarehouseState();
    resetDemoState();
    setup();
  });
  afterEach(cleanup);

  for (const m of [revops, fraud, comms]) {
    const keys = Object.keys(m.flows.chatFlows).filter((k) => !k.startsWith('__'));
    it(`${m.identity.name}: all ${keys.length} turns render without throwing or printing a missing value`, () => {
      current.id = m.id;
      for (const flowKey of keys) {
        const nodes = answerElements(m, { flowKey, id: flowKey, role: 'ai' });
        if (!nodes) continue;
        const { container, unmount } = render(<MemoryRouter>{nodes}</MemoryRouter>);
        expect(container.textContent, flowKey).not.toMatch(BAD);
        unmount();
      }
    });
  }

  it.each([
    ['exec', 'md_comptroller_revops'],
    ['fraud', 'md_comptroller_fraud'],
    ['warehouse', 'md_comptroller_fraud'],
    ['cases', 'md_comptroller_fraud'],
    ['data-foundation', 'md_comptroller_revops'],
    ['data-foundation', 'md_comptroller_comms'],
  ])('page /%s renders for %s', (page, id) => {
    current.id = id;
    const { container } = render(
      <MemoryRouter>
        <V3Page page={page} />
      </MemoryRouter>,
    );
    expect(container.textContent.length).toBeGreaterThan(40);
    expect(container.textContent).not.toMatch(BAD);
  });
});
