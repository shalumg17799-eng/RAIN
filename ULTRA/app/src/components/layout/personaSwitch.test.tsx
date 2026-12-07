/**
 * Switching persona from the header menu: wherever you are, you land on the new
 * persona's own briefing, and it is on screen at once.
 *
 * Before: the menu kept the current page, so a persona without that page saw
 * an empty or stale main body, and the greeting "typed" for 1.5 to 2.5 seconds
 * with the whole briefing hidden behind it.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MotionGlobalConfig } from 'framer-motion';
import { Routes, Route, useLocation } from 'react-router-dom';
import TopHeader from './TopHeader';
import AskTheAI from '@/components/pages/AskTheAI';
import { PersonaHarness } from '@/test/harness';
import { usePersona } from '@/context/PersonaContext';
import { getClientPersonas } from '@core/runtime/registry';
import { loadManifest } from '@core/runtime/manifestCache';
import type { ChatFlowConfig } from '@core/types';

function Where() {
  const location = useLocation();
  const persona = usePersona();
  return <output data-testid="where">{`${location.pathname}${location.search}|${persona.id}`}</output>;
}

function Shell() {
  return (
    <>
      <TopHeader />
      <Where />
      <Routes>
        <Route path="/ask" element={<AskTheAI />} />
        <Route path="*" element={<p>Another page</p>} />
      </Routes>
    </>
  );
}

function switchTo(current: RegExp, next: RegExp) {
  fireEvent.click(screen.getAllByRole('button', { name: current })[0]);
  const items = screen.getAllByRole('button', { name: next });
  fireEvent.click(items[items.length - 1]);
}

describe('persona switch', () => {
  beforeAll(async () => {
    MotionGlobalConfig.skipAnimations = true;
    // As after sign-in, when the client's personas are prefetched.
    await Promise.all([...getClientPersonas('rain'), ...getClientPersonas('nfcu')].map((p) => loadManifest(p)));
  });
  afterAll(() => {
    MotionGlobalConfig.skipAnimations = false;
  });

  it('lands on the new persona\'s briefing from any page', () => {
    render(
      <PersonaHarness clientId="rain" personaId="rain_state" path="/value-insights">
        <Shell />
      </PersonaHarness>,
    );
    expect(screen.getByTestId('where').textContent).toBe('/value-insights?persona=rain_state|rain_state');
    switchTo(/Lauren Pike/, /Brandon Kee/);
    expect(screen.getByTestId('where').textContent).toBe('/ask?persona=rain_access|rain_access');
  });

  it('shows the briefing and greeting without a typing pause', async () => {
    const director = getClientPersonas('nfcu').find((p) => p.id === 'nfcu_director')!;
    const manifest = await loadManifest(director);
    const flows = manifest.flows as ChatFlowConfig;
    const greeting = String(flows.chatFlows[manifest.ui.greetingFlowKey].ai_message ?? '').slice(0, 40);
    expect(greeting.length).toBeGreaterThan(10);

    render(
      <PersonaHarness clientId="nfcu" personaId="nfcu_supervisor" path="/journey">
        <Shell />
      </PersonaHarness>,
    );
    switchTo(new RegExp(getClientPersonas('nfcu').find((p) => p.id === 'nfcu_supervisor')!.identity.name), /Marcus Tillman/);
    expect(screen.getByTestId('where').textContent).toBe('/ask?persona=nfcu_director|nfcu_director');
    // The typing pause was 1.5 to 2.5 seconds; well under that, the greeting is there.
    expect(await screen.findByText((text) => text.includes(greeting.slice(0, 30)), undefined, { timeout: 400 })).toBeTruthy();
  });
});
