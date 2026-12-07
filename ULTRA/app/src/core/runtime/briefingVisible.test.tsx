/**
 * Every persona's briefing is readable on its first frame.
 *
 * The briefing blocks (signals, KPI tiles, extras, a briefing panel) used to
 * fade in from `opacity: 0`. Whenever the browser held back animation frames —
 * a background window, screen sharing, a busy machine — the fade never ran and
 * a freshly switched persona looked empty until a reload. A block may still
 * slide in; it may not start invisible.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ComponentType } from 'react';
import { getMarkets } from './registry';
import { loadManifest } from './manifestCache';
import { PersonaHarness } from '@/test/harness';
import TopInsightsBar from '@/components/chat/TopInsightsBar';
import DataOverviewBar from '@/components/cards/DataOverviewBar';

type Part = ComponentType<Record<string, unknown>>;

const entries = getMarkets().flatMap((market) =>
  market.clients.flatMap((client) => client.personas.map((persona) => ({ client, persona }))),
);

describe('briefing starts visible', () => {
  beforeAll(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterAll(() => vi.restoreAllMocks());

  it.each(entries.map((e) => [`${e.client.id}/${e.persona.id}`, e]))('%s', async (_label, { client, persona }) => {
    const manifest = await loadManifest(persona);
    const parts: [string, Part | undefined, Record<string, unknown>][] = [
      ['signals', (manifest.signalsComponent || TopInsightsBar) as Part, {
        signals: manifest.signals, visible: true, signalToChip: manifest.ui.signalToChip,
        onInsightClick() {}, onSignalClick() {}, onViewFullBriefing() {},
      }],
      ['stats', (manifest.statsComponent || DataOverviewBar) as Part, { visible: true, stats: manifest.ui.stats, onStatClick() {} }],
      ['initialExtras', manifest.initialExtras as Part | undefined, {}],
      ['briefingPanel', manifest.briefing?.panelComponent as Part | undefined, {
        baseline: manifest.briefing?.baseline, intradayTiers: manifest.briefing?.tiers,
        signalToChip: manifest.ui.signalToChip, onSignalClick() {},
      }],
    ];
    const hidden: string[] = [];
    for (const [name, Part, props] of parts) {
      if (!Part) continue;
      const html = renderToStaticMarkup(
        <PersonaHarness clientId={client.id} personaId={persona.id}><Part {...props} /></PersonaHarness>,
      );
      if (/opacity:0(?![.\d])/.test(html)) hidden.push(name);
    }
    expect(hidden).toEqual([]);
  }, 60_000);
});
