/**
 * The two notes that carry the connected story between views (Oct 30
 * requirements, steps 6 and 13). Each is drafted by the assistant, waits for
 * approval, and once approved becomes the top card on the receiving persona's
 * briefing, headed with its sender. Neither names staff or quotes anyone; the
 * figures are read from the data, so the note and the cards agree.
 */
import { FAMILY } from './experience';
import { INTERPRETER_POSITIONS } from './measures.part5';
import { latestOf } from './selectors';
import { measure, type PersonaKey } from './measures';

export type HandoffId = 'cxToHr' | 'hrToCx';

export interface Handoff {
  id: HandoffId;
  /** Who drafts it. */
  from: PersonaKey;
  /** Whose briefing it lands on. */
  to: PersonaKey;
  /** The heading on the receiving briefing. */
  heading: string;
  sender: string;
  recipients: string;
  cc?: string;
  subject: string;
  body: string;
  /** What the receiving persona's bell says. */
  bell: string;
}

const referral = () => latestOf(measure('requisition-referral')).value.replace(' median', '');
const selfHelp = () => latestOf(measure('self-help-wait')).value.replace(' median', '');

export function handoff(id: HandoffId): Handoff {
  if (id === 'cxToHr')
    return {
      id,
      from: 'cx',
      to: 'nancy',
      heading: 'From the CX Director',
      sender: 'CX Director, Customer Experience Program',
      recipients: 'Human Resources; Operations, Language Access Services',
      subject: 'Family Law court user evidence for the interpreter work you lead',
      body: [
        'A court user view for the interpreter staffing work HR and Language Access Services lead.',
        `In Family Law, the CX pilot, the experience index holds at ${FAMILY.index()}, but court users who need an interpreter are at ${FAMILY.other()} and falling behind.`,
        `They lose time mostly in waiting, not in going without: ${FAMILY.sameDay}% of Family Law interpreter requests come in on the hearing day (up from ${FAMILY.sameDayPrior}%), ${FAMILY.interpretersFilled}% are filled against a 95% target, and self-help waits are ${FAMILY.selfHelpOther} minutes for languages other than English and Spanish, against ${selfHelp()} overall.`,
        'We can add this evidence to your staffing work, and from January the pilot baseline: interpreter need recorded at intake in Family Law.',
      ].join('\n\n'),
      bell: 'The CX Director shared Family Law court user data',
    };
  return {
    id,
    from: 'nancy',
    to: 'jeff',
    heading: 'From Human Resources',
    sender: 'Human Resources',
    recipients: 'CX Director, Customer Experience Program',
    cc: 'Jeff Rinard, Chief Strategy Officer',
    subject: 'Re: Family Law court user evidence for the interpreter work you lead',
    body: [
      'Thank you for the Family Law court user evidence. It adds the court user side to the interpreter staffing work HR and Language Access Services lead.',
      `Under way: a review of the interpreter recruitment pipeline, and a shorter time to referral, now ${referral()}.`,
      `One ask: measure interpreter demand in the Family Law pilot. Staffing plans need counted demand, and today interpreter need isn't a required field, so demand isn't counted until the day of the hearing. About ${INTERPRETER_POSITIONS.vacant} full-time interpreter positions are vacant.`,
    ].join('\n\n'),
    bell: 'Human Resources replied to the CX Director, copying you',
  };
}

/** The note that lands on a persona's briefing, if any. */
export const INBOX: Record<PersonaKey, HandoffId | null> = { cx: null, nancy: 'cxToHr', jeff: 'hrToCx' };
/** The note a persona drafts, if any. */
export const OUTBOX: Record<PersonaKey, HandoffId | null> = { cx: 'cxToHr', nancy: 'hrToCx', jeff: null };
