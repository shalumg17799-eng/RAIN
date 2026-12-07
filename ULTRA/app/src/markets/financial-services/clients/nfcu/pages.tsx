/**
 * NFCU's shared-page overrides (see PersonaManifest.pages): the Workforce
 * Planning View and the quality-signal view, over NFCU's data.
 */
import type { PersonaManifest } from '@core/types';
import { WorkforceJourneyPage, QualitySignalsPage } from '@/components/contact-center/workforce-analytics/pages/WorkforcePages';
import nfcuWorkforceMap from '@/data/nfcu/nfcuWorkforceMap.json';
import nfcuQualityData from '@/data/nfcu/nfcuQualityData.json';

export const NFCU_PAGES: NonNullable<PersonaManifest['pages']> = {
  journey: () => <WorkforceJourneyPage map={nfcuWorkforceMap} />,
  risk: () => <QualitySignalsPage qualityData={nfcuQualityData} />,
};
