/**
 * NFCU contact-center personas — their versions of the shared pages, declared
 * in each NFCU manifest's `pages` (markets/financial-services/clients/nfcu/pages.tsx
 * binds NFCU's data). The journey page is the Workforce Planning
 * View; the risk page is the quality-signal view. Each persona asks in its own
 * script's words, so every chip here must be a label in that persona's
 * chipToFlowKey (the drawer answers from its flows).
 */
import JourneyMapPage from '@/components/journey/JourneyMapPage';
import SignalsColumnsPage from '@/components/layout/SignalsColumnsPage';
import QualitySignalsTable from '@/components/contact-center/workforce-analytics/QualitySignalsTable';
import { QualityPostureCard, ComplianceCard, FcrTrendChart } from '@/components/contact-center/workforce-analytics/QualityCards';
import { usePersona } from '@/context/PersonaContext';
import type { QualityData } from '@/components/contact-center/workforce-analytics/QualitySignalsTable';

/** The persona's journey-shaped workforce map. */
export type WorkforceMap = typeof import('@/data/nfcu/nfcuWorkforceMap.json');

const WORKFORCE_LABELS = {
  rail: 'Workforce Planning View',
  all: 'All Workforce Issues',
  phase: 'Issues — ',
  empty: 'No issues in this phase',
  placeholder: 'Ask about workforce planning…',
};

const workforceChips: Record<string, string[]> = {
  nfcu_supervisor: [
    "Show me staffing for Friday",
    "Who is available for overtime?",
    "Show me adherence by team this shift",
  ],
  nfcu_director: [
    "Which teams are at risk for the rest of this week?",
    "Show me the overtime budget exposure",
    "Show me the attrition detail",
  ],
  nfcu_analyst: [
    "Walk me through the tax season risk",
    "Which shifts are understaffed this week?",
    "What is my agent attrition trend?",
  ],
  nfcu_workforce: [
    "Which agents are at risk?",
    "How much is this costing us?",
    "What should we tell agents?",
  ],
};

const qualityChips: Record<string, string[]> = {
  nfcu_supervisor: [
    "Show me quality scores by team this week",
    "Show me the sentiment signal",
    "What's driving the sentiment dip?",
    "Show the repeat-contact pattern",
    "Show me sentiment by team",
    "Compare to last month's report",
  ],
  nfcu_director: [
    "Show me quality scores by team this week",
    "Show the member sentiment trend",
    "Show the mortgage repeat-contact pattern",
    "Show me the FCR improvement driver",
    "Show the cross-team cascade risk",
  ],
  nfcu_analyst: [
    "Compare actual vs. forecast accuracy this month",
    "Show me schedule adherence by team",
    "Show me the training cohort data",
    "Which agents are furthest behind?",
    "Generate the weekly workforce report",
  ],
  nfcu_workforce: [
    "Show me quality scores by team this week",
    "Which agents need coaching?",
    "Show me sentiment trends by queue",
    "Walk me through the compliance issue",
    "Show me the repeat contact data",
    "Generate a quality scorecard",
    "Compare FCR this month vs. last month",
  ],
};

/** The Workforce Planning View over `map` (the persona's journey-shaped workforce map). */
export interface WorkforceJourneyPageProps {
  map: WorkforceMap;
}

export function WorkforceJourneyPage({ map }: WorkforceJourneyPageProps) {
  const persona = usePersona();
  const chips = workforceChips[persona.id] ?? workforceChips.nfcu_supervisor;
  return <JourneyMapPage map={map} chips={chips} labels={WORKFORCE_LABELS} personaId={persona.id} />;
}

/** The quality-signal view over `qualityData`. */
export interface QualitySignalsPageProps {
  qualityData: QualityData;
}

export function QualitySignalsPage({ qualityData }: QualitySignalsPageProps) {
  const persona = usePersona();
  return (
    <SignalsColumnsPage
      leftLabel="Active Quality Signals"
      rightLabel="Compliance & Experience Summary"
      left={<QualitySignalsTable qualityData={qualityData} />}
      right={(
        <>
          <QualityPostureCard qualityData={qualityData} />
          <ComplianceCard qualityData={qualityData} />
          <FcrTrendChart qualityData={qualityData} />
        </>
      )}
      chips={qualityChips[persona.id] ?? qualityChips.nfcu_workforce}
      placeholder="Ask about quality signals..."
      personaId={persona.id}
    />
  );
}
