import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageShell from './CourtPageShell';
import JourneyMap from '@/components/process/JourneyMap';
import { usePersona } from '@/context/PersonaContext';
import { JOURNEY_TITLES, getDanaJourney, journeyGetter, personaKey } from '@/data/sclac/_shared/process';

/**
 * Meet Dana (spec scene 0, /journey): the court user whose voice is in the
 * data opens the demo, then the active persona's own journey (§1.9, §2.9,
 * §3.9). Both are the platform's shared JourneyMap; Dana's traceability rows
 * show which feedback themes her journey produces, counted from the seed.
 */
export default function JourneyPage() {
  const persona = usePersona();
  const key = personaKey(persona?.id);
  const name = persona?.greeting || persona?.name || 'Mina';
  return (
    <PageShell
      title="Meet Dana"
      subtitle="The court user whose voice is in the data, then your own journey. People get lost at service of process and again at the hearing."
    >
      <div className="space-y-6">
        <JourneyMap
          getter={getDanaJourney}
          title="Dana's Family Law journey"
          idleHint="Hover a step for what Dana is thinking and where her kind of comment lands in the data."
        />
        <div className="flex flex-col gap-3 rounded-xl border border-brand/20 bg-brand/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-text">Here is what {name} could see of journeys like Dana's.</p>
          <Link
            to="/ask"
            className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg bg-brand px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand/90"
          >
            Ask the Data
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <JourneyMap getter={journeyGetter(key)} title={JOURNEY_TITLES[key]} />
      </div>
    </PageShell>
  );
}
