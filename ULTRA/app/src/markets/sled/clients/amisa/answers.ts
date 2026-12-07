/**
 * AMISA answers drawn with shared blocks (stack, data_table, callout, text,
 * illustrative_note) instead of a custom card.
 *
 * Every figure is derived from the tenant's data (`@/data/amisa/_shared/*`):
 * the list comes from the roster, reasons from `entitlement()`. Cards that
 * follow the director or HR store during the demo, the approval request both
 * personas see, and the participation card stay custom.
 */
import { spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';
import { SURVEY_WINDOW } from '@/data/amisa/_shared/constants';
import { businessOfficeMissing } from '@/data/amisa/_shared/schools';
import { entitlement } from '@/data/amisa/_shared/suppression';

/** The "Source · Updated" line every AMISA card carries. */
const provenance = (source: string, freshness: string) => ({
  type: 'text',
  props: { tone: 'muted', size: 'sm', text: `Source: ${source} · Updated: ${freshness}` },
});

const illustrative = (note?: string) => ({ type: 'illustrative_note', props: note ? { note, size: 'sm' } : { size: 'sm' } });

/** The follow-up list: participating schools that never opened the Business Office section, with a contact each. */
export function missingSchools(): ContractSpec {
  const missing = businessOfficeMissing();
  return spec('stack', {
    gap: 'sm',
    eyebrow: 'Follow-up · Business Office',
    title: `${missing.length} schools have not started`,
    children: [
      illustrative(),
      { type: 'text', props: { tone: 'muted', text: `The window closes ${SURVEY_WINDOW.closes}. Each row has the coordinator to contact.` } },
      {
        type: 'data_table',
        props: {
          caption: 'Schools that have not started the Business Office section',
          columns: [
            { key: 'school', label: 'School' },
            { key: 'country', label: 'Country' },
            { key: 'contact', label: 'Contact', subKey: 'role' },
            { key: 'status', label: 'Status', kind: 'status', toneKey: 'tone', subKey: 'reason' },
          ],
          rows: missing.map((s) => ({
            school: s.name,
            country: s.country,
            contact: s.contact,
            role: s.contactRole,
            status: 'Not started',
            tone: 'warning',
            reason: entitlement(s, 'businessOffice').reason,
          })),
        },
      },
      {
        type: 'callout',
        props: {
          status: 'warning',
          title: `These ${missing.length} schools will not receive the Business Office benchmark.`,
          body: 'Not as a penalty — office data is visible only to schools that entered it. The platform enforces it, so nobody has to remember to. They still receive every section they did submit.',
        },
      },
      { type: 'text', props: { tone: 'muted', text: `No spreadsheet to build. ${missing.length} emails, and the platform tracks who replies.` } },
      provenance('AMISA Membership Records · contacts are fictional', 'This morning, 6:00 AM'),
    ],
  });
}
