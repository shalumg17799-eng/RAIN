import { useState } from 'react';
import { VOICE_LABEL, type Voice } from '@/data/sclac/_shared/constants';
import { VOICE_ORDER } from '@/data/sclac/_shared/cxIndex';
import { DataGroups, FiveSteps, FurtherMeasures, IndexHeadline, IndexRules, JourneyBand, MeasureRegistry, OpenItems, PersonaSlices, VoiceTrends } from '@/components/court-performance/cards/CxIndex';
import { CourthouseTable, DivisionSpace, UserTypeView } from '@/components/court-performance/cards/DivisionCards';
import { SCard } from '@/components/court-performance/shared/courtUi';

/**
 * The CX program view (Oct 15 feedback): the Court's shared picture of
 * experience and the demo's opening screen. It answers four questions in
 * order: is the overall experience improving, where is it improving and where
 * not, what is driving it, and how much of the answer rests on real data. The
 * persona views are its drill-downs.
 */

const TABS = [
  ['overview', 'Overview'],
  ['voice', 'By voice'],
  ['division', 'By division'],
  ['courthouse', 'By courthouse'],
  ['users', 'By user type and language'],
  ['data', 'Data and owners'],
];

const tabCls = (on: boolean) =>
  `whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${
    on ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-text-muted hover:border-brand/30 hover:text-brand'
  }`;

export default function CxProgramView() {
  const [tab, setTab] = useState('overview');
  const [voice, setVoice] = useState<Voice | 'All'>('All');
  const openVoice = (v: Voice) => {
    setVoice(v);
    setTab('voice');
  };
  return (
    <div className="space-y-4">
      <div className="scrollbar-sleek -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="CX program view">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={tabCls(tab === id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-4">
          <IndexHeadline />
          <SCard title="From siloed data to impact" subtitle="Data from every channel moves through the same five steps. The index sits at the insight step.">
            <FiveSteps />
          </SCard>
          <VoiceTrends onOpenVoice={openVoice} />
          <JourneyBand />
          <SCard title="Drill into a view" subtitle="Each persona view is the slice of the index its owner can act on. The same numbers appear in each.">
            <PersonaSlices />
          </SCard>
        </div>
      )}

      {tab === 'voice' && (
        <div className="space-y-4">
          <SCard title="The measures behind the index" subtitle="Open any measure for its source, owner and last data load.">
            <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Voice">
              {(['All', ...VOICE_ORDER] as const).map((v) => (
                <button key={v} type="button" aria-pressed={voice === v} onClick={() => setVoice(v)} className={tabCls(voice === v)}>
                  {v === 'All' ? 'All voices' : VOICE_LABEL[v]}
                </button>
              ))}
            </div>
            <MeasureRegistry voice={voice} />
          </SCard>
          <SCard title="Further measures, outside the score" subtitle="Named in the program design; they join the index once defined, owned and collected.">
            <FurtherMeasures />
          </SCard>
          <SCard title="Rules that keep the index honest" subtitle="Enforced by the view, not left to the presenter.">
            <IndexRules />
          </SCard>
        </div>
      )}

      {tab === 'division' && (
        <SCard title="Division spaces" subtitle="Every division gets the same structure, so each leader finds their measures, sources and owners in the same place.">
          <DivisionSpace />
        </SCard>
      )}

      {tab === 'courthouse' && (
        <SCard title="All 36 courthouses" subtitle="Searchable, grouped by region, with site size. Only the four sample courthouses carry preview values.">
          <CourthouseTable />
        </SCard>
      )}

      {tab === 'users' && (
        <SCard title="By user type and language" subtitle="Self-represented litigants, attorneys, jurors and others; the languages court users write in.">
          <UserTypeView />
        </SCard>
      )}

      {tab === 'data' && (
        <div className="space-y-4">
          <SCard title="Where the data comes from" subtitle="The CX program is the umbrella; the departments under it own their data, and partners contribute data the Court does not own.">
            <DataGroups />
          </SCard>
          <SCard title="Open items" subtitle="Decisions the program still needs. Shown honestly rather than assumed.">
            <OpenItems />
          </SCard>
        </div>
      )}
    </div>
  );
}
