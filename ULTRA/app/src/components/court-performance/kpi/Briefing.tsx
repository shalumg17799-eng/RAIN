import { useEffect, useId, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import ActionCard from '@/components/cards/ActionCard';
import { noteText } from '@/data/sclac/kpi/flows';
import { measure, type PersonaKey } from '@/data/sclac/kpi/measures';
import { attentionCards, briefingNotes, latestBand, latestOf, statusLine, type AttentionCard } from '@/data/sclac/kpi/selectors';
import { approveNote, dismissNote, draftNote, saveNoteEdit, toggleNoteEdit, useKpiState } from './store';
import { trendOf, type Trend } from '@/data/sclac/kpi/trend';
import TrendPill from './viz/TrendPill';
import HeroKpi from './viz/HeroKpi';
import { KpiTable, MetricCard } from '@/components/kpi';
import type { KpiTableRow } from '@/components/kpi/KpiTable';
import { statusOfBand } from './viz/kit';
import { openBriefing } from '@/components/decks/court-kpi-deck/events';
import { splitValue } from './scoped';
import { usePersonaKey } from './helpers';
import { INBOX } from '@/data/sclac/kpi/handoff';
import { ReceivedNote } from './cx/cards';
import IndexHero from './cx/IndexHero';
import { statusOf } from './cx/kit';

/**
 * Today's briefing: the attention cards under the assistant's summary
 * (measures that crossed a band, KRIs in yellow or red, a pair that
 * disagrees), and the drafted note for Mina. Each card opens its measure.
 */

export interface AttentionCardsProps {
  p: PersonaKey;
  shared?: boolean;
}

export function AttentionCards({ p, shared = false }: AttentionCardsProps) {
  const all = attentionCards(p, { shared });
  // The CX Director's briefing leads with the Family Law index; Jeff's and Nancy's with the first card.
  // Only the lead slot is ever null (the CX Director's, which renders the index instead).
  const [first, ...rest] = (p === 'cx' ? [null, ...all] : all) as [AttentionCard | null, ...AttentionCard[]];
  const notes = briefingNotes(p, { shared });
  const inbox = shared ? INBOX[p] : null;
  return (
    <div className="space-y-3">
      {/* A note another view approved is the top card, headed with its sender (Oct 30 requirements). */}
      {inbox && <ReceivedNote id={inbox} />}
      {/* The first thing to raise leads as the hero (Oct 23 review: something the eye goes to first). */}
      {p === 'cx' ? (
        <IndexHero />
      ) : (
        <HeroKpi m={measure(first!.measureIds[0])} eyebrow="Raise first at SET" why={first!.body} value={first!.value} band={first!.band} action={p === 'nancy' && shared ? undefined : { label: 'View full briefing', onClick: openBriefing }} />
      )}
      <ul className="grid gap-2.5 @xl:grid-cols-2 @6xl:grid-cols-4" aria-label={p === 'cx' ? 'Also on the briefing' : 'Also raise at SET'}>
        {rest.map((c) => {
          const m = measure(c.measureIds[0]);
          const l = c.value ? { value: c.value.text, period: c.value.period } : latestOf(m);
          const { figure, words } = splitValue(l.value);
          const t = c.value ? { word: 'No comparison yet' } : trendOf(m);
          return (
            <li key={c.id} className="min-w-0">
              <MetricCard
                to={`/kpi/${m.id}`}
                size="md"
                title={c.title}
                figure={figure}
                words={words}
                period={l.period}
                status={m.type === 'Index' ? statusOf(c.word.toLowerCase()) : statusOfBand(c.band)}
                statusLabel={c.word}
                // Only the part-of-Court value's placeholder says 'No comparison yet' without being a Trend.
                trend={t.word === 'No comparison yet' ? undefined : (t as Trend)}
                series={c.value ? undefined : m.series.map((x) => x.value)}
                target={m.caseTypes || c.value ? null : latestBand(m).target}
                footnote={c.body}
                ariaLabel={`${c.title}: ${l.value}, ${l.period}. ${c.word}. ${c.body} Opens ${m.name}.`}
              />
            </li>
          );
        })}
      </ul>
      {notes.length > 0 && (
        <section aria-labelledby={`notes-${p}`} className="rounded-xl border border-border-subtle bg-surface px-3 py-2.5">
          <h3 id={`notes-${p}`} className="mb-1 text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Also this month
          </h3>
          <ul className="space-y-1">
            {notes.map((n) => (
              <li key={n.measureId} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-snug text-text">
                <span className="min-w-0 flex-1">{n.text}</span>
                <TrendPill trend={trendOf(measure(n.measureId))} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** A compact list of measures, each with its value and band word. */
export interface MeasureListProps {
  ids: string[];
}

export function MeasureList({ ids }: MeasureListProps) {
  const rows = ids.map((id): KpiTableRow => {
    const m = measure(id);
    const b = latestBand(m);
    const l = latestOf(m);
    const { figure, words } = splitValue(l.value);
    // The band word carries when the run began ("Watch since Apr 2025"): the off-target answer says since when (Oct 30 review, fix 13).
    return { key: id, name: m.name, to: `/kpi/${id}`, kind: m.type, figure, words, period: l.period, status: statusOfBand(b.band), statusLabel: statusLine(m), trend: trendOf(m) };
  });
  return <KpiTable rows={rows} caption="Measures in this answer" />;
}

/** The drafted note for Mina: nothing is sent until Approve. */
/** The note drafts and approval log in the store (store.js). */
interface NoteState {
  note: Record<string, 'Draft' | 'Approved' | 'Dismissed' | undefined>;
  noteEditing: Record<string, boolean | undefined>;
  noteEdits: Record<string, string | undefined>;
  log: Array<{ persona: string; who: string; at: string; what: string; edited: boolean }>;
}

export function NoteCard() {
  const p = usePersonaKey();
  const s = useKpiState() as NoteState;
  const status = s.note[p];
  const editing = s.noteEditing[p];
  const draft = s.noteEdits[p] ?? noteText(p);
  const [text, setText] = useState(draft);
  const fieldId = useId();
  useEffect(() => {
    draftNote(p);
  }, [p]);
  const who = p === 'jeff' ? 'Jeff Rinard' : 'Nancy Griffin';
  const entry = s.log.find((e) => e.persona === p);
  return (
    <ActionCard
      action={{ id: `note-${p}`, title: p === 'jeff' ? "Note to Mina: this month's KRIs" : 'Note to Mina: the workforce KRIs', system: 'Teams', description: 'On approval: sent to Mina in Teams.' }}
      icon={MessageSquare}
      isConfirmed={status === 'Approved'}
      isDismissed={status === 'Dismissed'}
      confirmLabel="Approve and send"
      editLabel={editing ? 'Cancel edit' : 'Edit'}
      confirmedText={`Sent by ${who}${entry ? ` at ${entry.at}` : ''}`}
      confirmedNote="Logged with the KRIs and bands it names."
      confirmedTextClassName="text-success"
      onConfirm={() => {
        if (editing) saveNoteEdit(p, text);
        approveNote(p, who);
      }}
      onEdit={() => toggleNoteEdit(p)}
      onDismiss={() => dismissNote(p)}
    >
      {editing ? (
        <div>
          <label htmlFor={fieldId} className="mb-1 block text-[11px] font-semibold text-text-muted">
            Edit the note
          </label>
          <textarea
            id={fieldId}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            className="w-full rounded-lg border border-border p-2.5 text-xs text-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          <button type="button" onClick={() => saveNoteEdit(p, text)} className="mt-1.5 rounded-lg bg-surface-2 px-3 py-1 text-[11px] font-semibold text-text hover:bg-border">
            Save changes
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-border-subtle bg-surface p-3">
          <p className="text-[11px] text-text-muted">To: Mina, Enterprise Risk Management</p>
          <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-text">{draft}</p>
        </div>
      )}
    </ActionCard>
  );
}
