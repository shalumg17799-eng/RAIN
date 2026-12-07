/**
 * The capability diagrams, per Comptroller persona — and unchanged for
 * everyone else.
 *
 * v3 moved the Comptroller's diagram wording into _shared/diagrams.ts, keyed
 * by persona, and gave the Anomaly and Friction diagrams optional overrides
 * for boxes that were hardcoded with credit-union wording. This renders those
 * diagrams for a non-Comptroller persona (the defaults must render exactly as
 * before) and for each Comptroller persona (its own wording, no NCUA).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import AnomalyDetectionDiagram from '../../components/capabilities/AnomalyDetectionDiagram';
import BehavioralSegmentationDiagram from '../../components/capabilities/BehavioralSegmentationDiagram';
import ProactiveIntelligenceDiagram from '../../components/capabilities/ProactiveIntelligenceDiagram';
import { mdcCapabilityDiagrams } from './_shared/diagrams';
import nfcuCapabilityDiagrams from '../nfcu/capabilityDiagrams';

vi.mock('../../context/BrandingContext', () => ({ useBranding: () => ({ client: {}, clientId: 'x' }) }));

// Each diagram gets the persona manifest's `capabilityDiagrams` entry as
// `content`, exactly as the capability modal passes it.
const KIND = new Map([[AnomalyDetectionDiagram, 'anomaly'], [BehavioralSegmentationDiagram, 'friction'], [ProactiveIntelligenceDiagram, 'proactive']]);
const diagramsFor = (id) => (id.startsWith('md_comptroller_') ? mdcCapabilityDiagrams(id) : nfcuCapabilityDiagrams);

const textOf = (Diagram, id) => {
  const { container } = render(<Diagram content={diagramsFor(id)[KIND.get(Diagram)]} />);
  return container.textContent;
};

describe('capability diagrams', () => {
  afterEach(cleanup);

  it('other tenants keep the default boxes, word for word', () => {
    const anomaly = textOf(AnomalyDetectionDiagram, 'nfcu_supervisor');
    expect(anomaly).toContain('Ranks by member impact, regulatory exposure, urgency');
    expect(anomaly).toContain('NCUA Exam Readiness Posture');
    cleanup();
    const friction = textOf(BehavioralSegmentationDiagram, 'nfcu_supervisor');
    expect(friction).toContain('INTELLIGENT CX');
    expect(friction).toContain('Links segments to friction, churn, and NPS drivers');
    expect(friction).toContain('NCUA/ECOA Alignment');
  });

  it.each([
    ['md_comptroller_revops', 'Variance Scoring', 'FIGURE RECONCILIATION'],
    ['md_comptroller_fraud', 'Cluster Scoring', 'DATA HEALTH'],
    ['md_comptroller_comms', 'Draft Scoring', 'FIGURE TRUST'],
  ])('%s gets its own wording and no credit-union text', (id, anomalyCard, frictionLabel) => {
    const anomaly = textOf(AnomalyDetectionDiagram, id);
    expect(anomaly).toContain(anomalyCard);
    cleanup();
    const friction = textOf(BehavioralSegmentationDiagram, id);
    expect(friction).toContain(frictionLabel);
    cleanup();
    const proactive = textOf(ProactiveIntelligenceDiagram, id);
    for (const t of [anomaly, friction, proactive]) expect(t).not.toMatch(/NCUA|BSA\/AML|member impact|Fair Lending/);
  });

  it('Stella keeps her v2 wording', () => {
    expect(textOf(ProactiveIntelligenceDiagram, 'md_comptroller_comms')).toContain('Case Study Repository');
  });
});
