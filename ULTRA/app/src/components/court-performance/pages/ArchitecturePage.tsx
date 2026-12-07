import { ArrowRight, Bot, Building2, Database, KeyRound, LayoutDashboard, MessagesSquare, ShieldCheck, Workflow } from 'lucide-react';
import { PRODUCT_NAME } from '@/data/sclac/_shared/constants';
import { SCard } from '@/components/court-performance/shared/courtUi';

/**
 * /architecture (spec §1.12): the Microsoft tenant blueprint, the agent layer and the Responsible AI guardrails. Capability tags open the platform's deep-dive modal.
 *
 * Content from the build spec: the data architecture (five voices, one
 * model, talk to data), the recommended Microsoft tenant blueprint, the agent
 * layer, where ServiceNow fits and its limits, and the Responsible AI
 * guardrails. Positioned as a layer that reads from CTS systems,
 * not around them. Language models: a mix matched to each task, never one model.
 */

/** The five voices of the enterprise CX framework, with the sources behind each. */
const SOURCE_GROUPS = [
  { name: 'Court users', items: ['Post-visit survey (proposed)', 'Access and Fairness survey (not yet run)', 'Public reviews', 'Feedback workflow (proposed)'] },
  { name: 'Operations', items: ['Division case management systems', 'Self-help queuing system', 'Interpreter scheduling', 'IT Service Desk and division call centers', 'Field audits'] },
  { name: 'Digital', items: ['Kiosk feedback (access needed)', 'Website analytics', 'Remote hearings (LACourtConnect)', 'Hearing reminders'] },
  { name: 'Staff and judges', items: ['Engagement survey', 'HR case management system', 'Judicial officer survey (proposed)'] },
  { name: 'Strategy', items: ['EPMO project portfolio', 'Enterprise risk register', 'Public opinion polling'] },
];

const LAYERS = [
  { icon: KeyRound, layer: 'Sign-in and access', runs: "Microsoft Entra ID (the Court's existing accounts)", why: 'Role-based access: Mina, Jeff and Nancy see what their roles allow; no new passwords.' },
  { icon: Database, layer: 'Data store', runs: "The Court's Azure or Fabric environment", why: "Court data never leaves the Court's tenant; the KPI data model workbook becomes the schema." },
  { icon: Workflow, layer: 'Connectors', runs: `${PRODUCT_NAME} connector agents, with Microsoft and ServiceNow connectors where they exist`, why: 'Pulls kiosk, surveys, case events and audits on a schedule instead of by hand.' },
  { icon: Bot, layer: 'Language models', runs: "A mix of models matched to each task, including OpenAI models through Azure OpenAI, in the Court's tenant", why: "Prompts and court data stay inside the Court's boundary." },
  { icon: MessagesSquare, layer: 'Talk to data and insight', runs: `${PRODUCT_NAME} and its agents`, why: 'The listening and theme coding neither ServiceNow nor standard Power BI covers.' },
  { icon: LayoutDashboard, layer: 'Standard KPI views', runs: 'Power BI', why: 'Familiar for leadership packets and SET updates.' },
  { icon: Building2, layer: 'Actions', runs: 'Outlook, Teams and calendar for email, meetings and reports; ServiceNow for tickets', why: 'Each action lands in the tool its owner already uses.' },
];

const AGENTS = [
  ['Orchestration agent', 'Coordinates the others and routes each question to the right model and data.'],
  ['Connector agents', 'Pull each source on its schedule through standard protocols.'],
  ['Discovery agent', 'Profiles a new source: what it holds, its grain, and how it joins.'],
  ['Data transformation agent', 'Normalizes courthouse, period and definitions into one model.'],
  ['Monitoring agent', 'Watches freshness and quality, and raises spikes and gaps.'],
  ['Reconciliation agent', 'Checks posted information against audits and feedback.'],
  ['Export agent', 'Produces Power BI views and packets, labelled with their data posture.'],
];

const SERVICENOW = [
  ['The CTS service desk already runs on it; the risk office is starting to adopt it.', 'Most court experience signals live outside it: kiosk feedback, public reviews, jury data, case management, surveys. Each needs an integration before it can be counted.'],
  ['Assigning owners, tracking status and keeping an audit trail, which is what loop closure needs.', 'It is built around structured records. Coding open-text feedback into themes and sentiment across sources is not what it does on its own.'],
  ['Strategic portfolio management for projects.', 'KPI collection could repeat the "too much data entry" experience if it depends on manual entry.'],
  ['Dashboards on data already inside ServiceNow.', 'Conversational questions across non-ServiceNow data would need add-on modules or integration work.'],
  ['One platform IT already supports.', 'ServiceNow sits with CTS while KPI ownership sits with the strategy office; the layer should read from CTS systems, not route around them.'],
];

const GUARDRAILS = [
  ['Data observability', 'Every answer cites its source IDs and links to the rows behind it; freshness and status are shown, never assumed.'],
  ['Compliance and regulation', 'No Court data is used without a data use agreement, and Court data stays inside the Court tenant.'],
  ['Role-based access control', 'Entra ID roles decide who sees what; employee survey data stays at unit grain.'],
  ['Privacy and bias', 'No names in fact tables, hashed keys for people and cases, free text redacted before storage, groups under 30 suppressed.'],
  ['Honest limits', 'The registry says what is not collected or unknown, and the assistant says so instead of guessing.'],
];

export default function ArchitecturePage() {
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-4">
        <SCard title="Scattered sources feed one model that Mina questions in plain English" subtitle="Inside the Court's Microsoft tenant: five voices of sources, one model, one place to ask.">
          <div className="grid items-stretch gap-3 lg:grid-cols-[1.3fr_auto_1fr_auto_1fr]">
            <div className="grid gap-2">
              {SOURCE_GROUPS.map((g) => (
                <div key={g.name} className="rounded-lg border border-border-subtle p-2.5">
                  <p className="text-xs font-semibold text-text">{g.name}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-text-muted">{g.items.join(' · ')}</p>
                </div>
              ))}
            </div>
            <ArrowRight className="hidden h-5 w-5 self-center text-text-subtle lg:block" aria-hidden="true" />
            <div className="flex flex-col justify-center rounded-xl border border-border p-3">
              <p className="text-sm font-semibold text-text">Unified data model</p>
              <ul className="mt-1 space-y-0.5 text-[11.5px] text-text-muted">
                <li>14 lookup tables, 11 record tables</li>
                <li>KPI results layer</li>
                <li>Hashed IDs, no names</li>
                <li>Mapped to the 5 focus areas</li>
              </ul>
            </div>
            <ArrowRight className="hidden h-5 w-5 self-center text-text-subtle lg:block" aria-hidden="true" />
            <div className="flex flex-col justify-center gap-2">
              <div className="rounded-xl border-2 border-brand bg-brand/[0.05] p-3">
                <p className="text-sm font-semibold text-text">{PRODUCT_NAME}: talk to data</p>
                <ul className="mt-1 space-y-0.5 text-[11.5px] text-text-muted">
                  <li>Plain-English questions</li>
                  <li>Answers that cite records</li>
                  <li>Themes and sentiment</li>
                  <li>Suggested next steps, approval-gated</li>
                  <li>Illustrative data labelled</li>
                </ul>
              </div>
              <div className="rounded-lg border border-border-subtle p-2.5 text-[11.5px] text-text-muted">
                <span className="font-semibold text-text">Mina, Jeff, Nancy.</span> Mina asks daily as the accountable KPI owner; Jeff and Nancy sponsor.
              </div>
            </div>
          </div>
        </SCard>

        <SCard title="Inside the Court's Microsoft tenant, with ServiceNow for tickets">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <caption className="sr-only">Target architecture layers</caption>
              <thead className="text-[11px] text-text-subtle">
                <tr>
                  <th scope="col" className="py-1.5 pr-3 font-semibold">Layer</th>
                  <th scope="col" className="py-1.5 pr-3 font-semibold">Runs on</th>
                  <th scope="col" className="py-1.5 font-semibold">Why</th>
                </tr>
              </thead>
              <tbody>
                {LAYERS.map(({ icon: Icon, layer, runs, why }) => (
                  <tr key={layer} className="border-t border-border-subtle align-top">
                    <td className="py-2 pr-3 font-medium text-text">
                      <span className="flex items-center gap-1.5">
                        <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
                        {layer}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-text">{runs}</td>
                    <td className="py-2 text-text-muted">{why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SCard>

        <SCard title="An orchestration agent over specialist agents and a knowledge-augmented store" subtitle="The knowledge agents are grounded in the CX program's own deliverables: its personas, the Family Law journey maps and the Phase 1 coding workbook.">
          <ul className="grid gap-2 sm:grid-cols-2">
            {AGENTS.map(([name, what]) => (
              <li key={name} className="rounded-lg border border-border-subtle p-2.5">
                <p className="text-[12.5px] font-semibold text-text">{name}</p>
                <p className="text-[11.5px] text-text-muted">{what}</p>
              </li>
            ))}
          </ul>
        </SCard>

        <SCard title="System of action, with the listening half beside it" subtitle={`ServiceNow keeps tickets, owners, workflow and audit trail. ${PRODUCT_NAME} reads ServiceNow and the Court's other sources, then writes actions back.`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <caption className="sr-only">Where ServiceNow fits and its limits</caption>
              <thead className="text-[11px] text-text-subtle">
                <tr>
                  <th scope="col" className="w-1/2 py-1.5 pr-3 font-semibold">ServiceNow covers well</th>
                  <th scope="col" className="py-1.5 font-semibold">Limitation to flag</th>
                </tr>
              </thead>
              <tbody>
                {SERVICENOW.map(([covers, limit]) => (
                  <tr key={covers} className="border-t border-border-subtle align-top">
                    <td className="py-2 pr-3 text-text">{covers}</td>
                    <td className="py-2 text-text-muted">{limit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[11.5px] text-text-subtle">CTS confirms which APIs and access method it allows before anything connects.</p>
        </SCard>

      </div>

      <aside className="space-y-3 xl:sticky xl:top-0 xl:self-start">
        <SCard title="Guardrails">
          <ul className="space-y-2.5">
            {GUARDRAILS.map(([name, what]) => (
              <li key={name} className="flex gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
                <div>
                  <p className="text-[12.5px] font-semibold text-text">{name}</p>
                  <p className="text-[11.5px] leading-relaxed text-text-muted">{what}</p>
                </div>
              </li>
            ))}
          </ul>
        </SCard>
        <SCard title="A layer on CTS systems, not around them">
          <p className="text-[12px] leading-relaxed text-text-muted">
            CTS runs ServiceNow and the court stack. {PRODUCT_NAME} reads from them through standard protocols and writes actions back into them; it does not replace them.
          </p>
        </SCard>
      </aside>
    </div>
  );
}
