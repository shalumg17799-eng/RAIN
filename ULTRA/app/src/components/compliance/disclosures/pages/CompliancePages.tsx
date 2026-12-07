/**
 * USSFCU Risk & Compliance — Evelyn Marsh (VP) and Nadia Hassan (Analyst).
 * Their journey page is the Compliance Query workbench (Evelyn: the population
 * query; Nadia: the file exception queue); their risk page is the Disclosure
 * Calendar (Evelyn: the portfolio; Nadia: the file she is working). Each
 * persona's manifest binds her own data to these pages.
 */
import type { ReactNode } from 'react';
import AskablePage from '@/components/layout/AskablePage';
import ComplianceQueryWorkbench, { type ComplianceQueryWorkbenchProps } from '@/components/compliance/population-review/ComplianceQueryWorkbench';
import FileExceptionQueue, { type FileExceptionQueueProps } from '@/components/compliance/file-review/FileExceptionQueue';
import DisclosureCalendarPage, { type DisclosureCalendarPageProps } from '@/components/compliance/disclosures/DisclosureCalendarPage';
import { usePersona } from '@/context/PersonaContext';

interface QueryPageProps {
  chips: string[];
  placeholder: string;
  children?: ReactNode;
}

function QueryPage({ chips, placeholder, children }: QueryPageProps) {
  const persona = usePersona();
  return (
    <AskablePage chips={chips} placeholder={placeholder} personaId={persona.id}>
      <div className="flex-1 overflow-y-auto scrollbar-sleek px-6 pt-6 pb-28">{children}</div>
    </AskablePage>
  );
}

export type EvelynQueryPageProps = ComplianceQueryWorkbenchProps;

export function EvelynQueryPage({ regulatoryTests, population }: EvelynQueryPageProps) {
  return (
    <QueryPage
      chips={["How many members match a set of characteristics?", "Apply the compliance tests to this population", "Did we lose these members to another lender?"]}
      placeholder="Ask a population question by characteristic…"
    >
      <ComplianceQueryWorkbench regulatoryTests={regulatoryTests} population={population} />
    </QueryPage>
  );
}

export type NadiaQueryPageProps = FileExceptionQueueProps;

export function NadiaQueryPage({ fileExceptions, fileTimeline }: NadiaQueryPageProps) {
  return (
    <QueryPage
      chips={["Show me today's file exceptions", "Open a member file and build its timeline", "Run the compliance tests on this file"]}
      placeholder="Open a file, run the tests, or build a timeline…"
    >
      <FileExceptionQueue fileExceptions={fileExceptions} fileTimeline={fileTimeline} />
    </QueryPage>
  );
}

export type DisclosurePageProps = Pick<DisclosureCalendarPageProps, 'checklist' | 'calendar'>;

export function EvelynDisclosurePage({ checklist, calendar }: DisclosurePageProps) {
  return (
    <QueryPage
      chips={["What is on the disclosure clock this week?", "Build a member's disclosure checklist and calendar", "Generate the exam evidence package"]}
      placeholder="Ask about the disclosure clock or a checklist…"
    >
      <DisclosureCalendarPage
        heading="Disclosure Calendar — Portfolio"
        description="Every disclosure a member is owed, on its required date under the rules. Past-due and at-risk items are flagged; the same engine surfaces the batch — 20 mortgages waiting on a disclosure — for a single human-in-the-loop approval."
        checklist={checklist}
        calendar={calendar}
      />
    </QueryPage>
  );
}

export function NadiaDisclosurePage({ checklist, calendar }: DisclosurePageProps) {
  return (
    <QueryPage
      chips={["Build the disclosure checklist and calendar", "Document the cure", "Generate the daily exception report"]}
      placeholder="Ask about this file’s disclosures or the cure…"
    >
      <DisclosureCalendarPage
        heading="Disclosure Calendar — File 20-4471"
        description="The disclosure checklist and calendar for the file you are working. The late Loan Estimate is flagged for a documented cure and the Closing Disclosure is plotted at least 3 business days before closing."
        checklist={checklist}
        calendar={calendar}
      />
    </QueryPage>
  );
}
