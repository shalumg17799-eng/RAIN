/**
 * Comptroller of Maryland v3 — fixes from the final 360 audit, pinned.
 *
 * Typed prompts (the spec's §11 suggestions, chip labels without their
 * punctuation, and S2's "Send for approval"), card buttons that still work
 * when their chip has scrolled away or on a page, the lineage view that must
 * not show the rerun early, Rhea's tiles reflecting Faye's referral, legacy
 * feeds shown frozen after the cutover, and the referral's prerequisites.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { resolveFlowKey } from '@/core/engine/chatFlowEngine';
import revops from '@/markets/sled/clients/md-comptroller/personas/revops/manifest';
import fraud from '@/markets/sled/clients/md-comptroller/personas/fraud/manifest';
import comms from '@/markets/sled/clients/md-comptroller/personas/comms/manifest';
import { handoffFlowKey } from '@/markets/sled/clients/md-comptroller/flowKit';
import { getWarehouseState, reach, resetWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { askOrDo, markWorkspaceMounted, ASK_EVENT } from '@/components/tax-agency/warehouse/handoff';
import { resetDemoState } from '@/components/tax-agency/shared/demoState';
import { LineageView } from '@/components/tax-agency/refund-fraud/GovernanceCards';
import { DIVISIONS, FEEDS } from './_shared/warehouse';
import { divisionStatus } from './revops/data';

vi.mock('../../context/PersonaContext', () => ({ usePersona: () => ({ id: 'md_comptroller_fraud' }) }));

const route = (m, text) => {
  const { flowKey } = resolveFlowKey(m.flows, text);
  return m.flows.resolveFlowKey ? m.flows.resolveFlowKey(flowKey) : flowKey;
};

beforeEach(() => {
  resetWarehouseState();
  resetDemoState();
});
afterEach(cleanup);

describe('typed prompts land on their turns', () => {
  it.each([
    [fraud, "Show me rings in this week's queue.", 'mdf_ring'],
    [fraud, 'Which feeds failed overnight?', 'mdf_load'],
    [fraud, 'Which flags are likely legitimate?', 'mdf_triage'],
    [fraud, 'Show lineage for this score.', 'mdf_lineage'],
    [revops, 'How are collections tracking', 'mdr_collections'],
    [revops, 'Reconcile refunds across systems.', 'mdr_reconcile'],
    [comms, 'Build a scam-awareness package for preparers.', 'mdc_s_package'],
    [comms, 'What fraud results can we tell the public?', 'mdc_s1'],
  ])('%#: "%s"', (m, text, key) => {
    expect(route(m, text)).toBe(key);
  });

  it('chip labels typed without punctuation never fall back to a greeting', () => {
    for (const m of [revops, fraud, comms]) {
      for (const [label, key] of Object.entries(m.flows.chipToFlowKey)) {
        if (label !== label.trim() || label.toLowerCase() !== label && m.flows.chipToFlowKey[label.toLowerCase()] === undefined) continue;
        const bare = label.replace(/[?.!,]/g, '');
        expect(resolveFlowKey(m.flows, bare).flowKey, `${m.identity.name}: "${bare}"`).toBe(key);
      }
    }
  });

  it('"Back to Rhea\'s view." switches persona instead of restarting the demo', () => {
    expect(resolveFlowKey(comms.flows, "Back to Rhea's view.").flowKey).toBe(handoffFlowKey('md_comptroller_revops'));
  });

  it('"Send for approval" after the protection package routes the protection package', () => {
    expect(route(comms, 'Send for approval')).toBe('mdc_route');
    reach('comms', 'protectionPackage');
    expect(route(comms, 'Send for approval')).toBe('mdc_s_routed');
  });
});

describe('card buttons act with or without the conversation', () => {
  it('on a page (no workspace) the fallback updates the store', () => {
    askOrDo('Hold the cluster', () => reach('fraud', 'held'));
    expect(getWarehouseState().fraud.held).toBe(true);
  });

  it('in the conversation the button asks the chip, wherever it has scrolled', () => {
    const unmount = markWorkspaceMounted();
    const seen = [];
    const listen = (e) => seen.push(e.detail.text);
    window.addEventListener(ASK_EVENT, listen);
    let fell = false;
    askOrDo('Rerun the load', () => {
      fell = true;
    });
    window.removeEventListener(ASK_EVENT, listen);
    unmount();
    expect(seen).toEqual(['Rerun the load']);
    expect(fell).toBe(false);
    for (const m of [revops, fraud, comms]) expect(m.features.askEvent).toBe(ASK_EVENT);
  });
});

describe('the story stays consistent', () => {
  it('the lineage view does not show the rerun before it happens', () => {
    reach('fraud', 'loadDiagnosed');
    let text = render(<LineageView />).container.textContent;
    expect(text).not.toMatch(/rerun completed|Rerun 6:31|rerun 6:31/i);
    expect(text).toContain('missed 5:40 AM');
    cleanup();
    reach('fraud', 'loadRerun');
    text = render(<LineageView />).container.textContent;
    expect(text).toMatch(/rerun completed/i);
  });

  it('the referral needs the ring held and the load rerun', () => {
    reach('fraud', 'referred');
    const s = getWarehouseState().fraud;
    expect([s.held, s.loadRerun, s.loadDiagnosed]).toEqual([true, true, true]);
  });

  it("Rhea's Fraud Detection and BI tile reflects Faye's referral", () => {
    const fdbi = DIVISIONS.find((d) => d.id === 'fdbi');
    expect(divisionStatus(fdbi, { referred: true, loadRerun: true }).note).toMatch(/referred/);
  });

  it('legacy feeds are frozen archives, never live loads, after the cutover', () => {
    for (const f of FEEDS.filter((x) => x.source.startsWith('Legacy'))) {
      expect(f.schedule).toMatch(/read-only/);
      expect(f.freshness).toMatch(/Frozen/);
    }
  });
});
