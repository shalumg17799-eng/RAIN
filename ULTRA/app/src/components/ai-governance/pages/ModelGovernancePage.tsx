/**
 * Model governance — the Governance page for the NFCU contact-center
 * personas (supervisor, analyst, workforce, director), each over its own
 * model's governance data. Declared in those manifests' `pages.governance`.
 */
import { motion } from 'framer-motion';
import { Cpu, ShieldCheck } from 'lucide-react';
import { usePersona } from '@/context/PersonaContext';
import ModelAccuracyTile, { type ModelAccuracyTileProps } from '@/components/ai-governance/model-governance/ModelAccuracyTile';
import ConfidenceDistributionChart, { type ConfidenceDistributionChartProps } from '@/components/ai-governance/model-governance/ConfidenceDistributionChart';
import DriftIndicatorCard, { type DriftIndicatorCardProps } from '@/components/ai-governance/model-governance/DriftIndicatorCard';
import EscalationRateTile, { type EscalationRateTileProps } from '@/components/ai-governance/model-governance/EscalationRateTile';
import AccuracyTimelinePanel, { type AccuracyTimelinePoint } from '@/components/ai-governance/model-governance/AccuracyTimelinePanel';
import BiasCheckCard, { type BiasCheck } from '@/components/ai-governance/model-governance/BiasCheckCard';
import AuditTrailFeed, { type AuditEntry } from '@/components/ai-governance/model-governance/AuditTrailFeed';
import EscalationPolicyBar, { type EscalationReviewer } from '@/components/ai-governance/model-governance/EscalationPolicyBar';

/** One persona's model-governance fixture (its `governance.json`). */
export interface ModelGovernanceData {
  model: { name: string; version: string; domain: string };
  accuracy: ModelAccuracyTileProps['accuracy'];
  confidence_distribution: ConfidenceDistributionChartProps['distribution'];
  drift: DriftIndicatorCardProps['drift'];
  escalation_rate: EscalationRateTileProps['escalation'];
  accuracy_timeline_14d: AccuracyTimelinePoint[];
  bias_checks: BiasCheck[];
  reviewer?: EscalationReviewer;
  audit_trail: AuditEntry[];
}

export interface ModelGovernancePageProps {
  data: ModelGovernanceData;
}

/** One persona's model-governance view. `data` is that persona's governance fixture, bound in its manifest. */
export default function ModelGovernancePage({ data }: ModelGovernancePageProps) {
  const persona = usePersona();
  return (
    <div className="flex-1 overflow-y-auto bg-surface-2/50">
      <div className="max-w-[1400px] mx-auto px-6 py-5 space-y-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-start justify-between gap-4"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand" />
              <h1 className="text-lg font-bold text-text">Model Governance — {persona.name}</h1>
            </div>
            <p className="text-[12px] text-text-muted mt-0.5">
              Live observability for the AI models grounding your recommendations.
            </p>
            <EscalationPolicyBar governance={data} />
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-surface border border-border-subtle px-4 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <Cpu className="w-4 h-4 text-brand" />
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-text-subtle">Model</div>
              <div className="text-[12px] font-semibold text-text leading-tight">{data.model.name}</div>
              <div className="text-[10px] font-mono text-text-muted">{data.model.version} · {data.model.domain}</div>
            </div>
          </div>
        </motion.div>

        {/* Top tiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <ModelAccuracyTile accuracy={data.accuracy} />
          <ConfidenceDistributionChart distribution={data.confidence_distribution} />
          <DriftIndicatorCard drift={data.drift} />
          <EscalationRateTile escalation={data.escalation_rate} />
        </div>

        {/* Timeline + side column */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="lg:col-span-2 space-y-3">
            <AccuracyTimelinePanel series={data.accuracy_timeline_14d} />
            <BiasCheckCard checks={data.bias_checks} />
          </div>
          <div id="audit-trail-anchor" className="scroll-mt-4">
            <AuditTrailFeed baseEntries={data.audit_trail} />
          </div>
        </div>
      </div>
    </div>
  );
}
