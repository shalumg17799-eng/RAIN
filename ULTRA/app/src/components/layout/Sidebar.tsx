// @ultra-shell: the shell sidebar (nav from the active persona). Rule 5 lets the shell read context.
import { NavLink, useLocation } from 'react-router-dom';
import { Activity, BarChart3, BellRing, Boxes, Briefcase, CalendarClock, CalendarPlus, ClipboardList, Database, FileCheck, FileText, Gauge, History, Layers, LayoutDashboard, LayoutGrid, Map as MapIcon, MapPin, MessageSquare, Network, PackageCheck, PieChart, RefreshCcw, Route, ShieldAlert, ShieldCheck, Siren, SlidersHorizontal, Target, TrendingDown, TrendingUp, Users, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useBranding } from '@/context/BrandingContext';
import type { ClientConfig } from '@/context/ClientContext';
import { usePersona } from '@/context/PersonaContext';
import { useActivePersona } from '@core/runtime/useActivePersona';

export interface SidebarProps {
  /** The mobile drawer is open (always shown at lg). */
  open?: boolean;
  onClose?: () => void;
}

/** One link the sidebar can draw. */
interface NavSlot {
  to: string;
  icon: LucideIcon;
  label: string | undefined;
  /** Another path prefix that keeps this link lit. */
  alsoActive?: string;
}

export default function Sidebar({ open = false, onClose }: SidebarProps) {
  const location = useLocation();
  const { client, clientId } = useBranding();
  const persona = usePersona();
  // Nav is data-driven by the active persona's manifest (nav relabels +
  // focused-nav flag), falling back to the client's default labels. No tenant or
  // persona ids appear here — that's the North Star seam.
  const { manifest } = useActivePersona(clientId, persona?.id);

  const labels = {
    ...{ journey: 'Member Journey', risk: 'Risk Signals' },
    ...client?.navLabels,
    ...manifest?.navLabels,
  };
  const isFocusedPersona = !!manifest?.features?.focusedNav;
  const navSlots = manifest?.features?.navSlots;

  // Every nav slot the app can render, keyed by NavKey. `navSlots` (an explicit
  // ordered allow-list on the persona) selects and orders a subset of these.
  const NAV_SLOTS: Record<string, NavSlot> = {
    // A client with its own landing page (SCLAC's CX Program) sends `/` there,
    // so its Ask link must go to /ask directly. Everyone else keeps `/`.
    ask: { to: (client as ClientConfig & { homePath?: string }).homePath ? '/ask' : '/', icon: MessageSquare, label: labels.ask ?? 'Ask the AI' },
    journey: { to: '/journey', icon: Route, label: labels.journey },
    risk: { to: '/risk', icon: ShieldAlert, label: labels.risk },
    governance: { to: '/governance', icon: Gauge, label: labels.governance },
    agentObservability: { to: '/agent-observability', icon: Activity, label: labels.agentObservability ?? 'Agent Observability' },
    agentInventory: { to: '/agent-inventory', icon: Boxes, label: labels.agentInventory ?? 'Agent Inventory' },
    liveSite: { to: '/live-site', icon: MapPin, label: labels.liveSite ?? 'Live Site Picture' },
    permits: { to: '/permits', icon: FileCheck, label: labels.permits ?? 'Permit and Job Detail' },
    muster: { to: '/muster', icon: Users, label: labels.muster ?? 'Muster Status' },
    patterns: { to: '/patterns', icon: Layers, label: labels.patterns ?? 'Patterns' },
    dashboard: { to: '/dashboard', icon: LayoutDashboard, label: labels.dashboard ?? 'Dashboard' },
    history: { to: '/history', icon: History, label: labels.history ?? 'Resolution History' },
    adminConsole: { to: '/admin', icon: SlidersHorizontal, label: labels.adminConsole ?? 'Platform Administration' },
    // ESFCU risk/fraud. Siren rather than ShieldAlert: `risk` already owns
    // ShieldAlert, and the CRO shows both slots at once.
    fraudOperations: { to: '/fraud-operations', icon: Siren, label: labels.fraudOperations ?? 'Fraud Operations' },
    // USSFCU Finance (Fiona) pages.
    portfolioRisk: { to: '/portfolio-risk', icon: PieChart, label: labels.portfolioRisk ?? 'Portfolio and Limits' },
    scenarios: { to: '/scenarios', icon: TrendingDown, label: labels.scenarios ?? 'Scenarios and Modeling' },
    myReports: { to: '/my-reports', icon: FileText, label: labels.myReports ?? 'My Reports' },
    // SLED / Comptroller of Maryland pages.
    audiencePlan: { to: '/plan', icon: Users, label: labels.audiencePlan ?? 'Audience Plan' },
    packageReview: { to: '/package', icon: PackageCheck, label: labels.packageReview ?? 'Package' },
    approvalBoard: { to: '/approve', icon: FileCheck, label: labels.approvalBoard ?? 'Approval Board' },
    channelSchedule: { to: '/publish', icon: CalendarClock, label: labels.channelSchedule ?? 'Channel Schedule' },
    results: { to: '/measure', icon: BarChart3, label: labels.results ?? 'Results' },
    // SLED / Comptroller of Maryland v3 pages.
    execView: { to: '/exec', icon: Gauge, label: labels.execView ?? 'Executive View' },
    fraudWorkspace: { to: '/fraud', icon: ShieldAlert, label: labels.fraudWorkspace ?? 'Fraud Workspace' },
    warehouseHealth: { to: '/warehouse', icon: Activity, label: labels.warehouseHealth ?? 'Data Health and Lineage' },
    caseFiles: { to: '/cases', icon: Briefcase, label: labels.caseFiles ?? 'Cases' },
    dataFoundation: { to: '/data-foundation', icon: Network, label: labels.dataFoundation ?? 'Architecture' },
    // SLED / Superior Court of Los Angeles County pages.
    cxProgram: { to: '/cx-program', icon: Gauge, label: labels.cxProgram ?? 'CX Program' },
    // SCLAC's Measure detail (/kpi/<measure>) opens from the scorecard, so the scorecard stays lit there.
    scorecard: { to: '/scorecard', icon: LayoutGrid, label: labels.scorecard ?? 'Strategic Plan Scorecard', alsoActive: '/kpi/' },
    feedbackLoop: { to: '/feedback-loop', icon: RefreshCcw, label: labels.feedbackLoop ?? 'Feedback Loop' },
    architecture: { to: '/architecture', icon: Network, label: labels.architecture ?? 'Architecture' },
    kriPanel: { to: '/kri-panel', icon: ShieldAlert, label: labels.kriPanel ?? 'KRI panel' },
    divisionSpaces: { to: '/divisions', icon: Boxes, label: labels.divisionSpaces ?? 'Division spaces' },
    courthouseComparison: { to: '/courthouses', icon: MapPin, label: labels.courthouseComparison ?? 'Courthouse comparison' },
    transformation: { to: '/transformation', icon: Target, label: labels.transformation ?? 'Strategy and Transformation' },
    // Telecom / Lyte Corporate Intelligence pages.
    churnRetention: { to: '/churn', icon: Users, label: labels.churnRetention ?? 'Churn and Retention' },
    competitiveDynamics: { to: '/competitive', icon: TrendingDown, label: labels.competitiveDynamics ?? 'Competitive Dynamics' },
    marketExpansion: { to: '/expansion', icon: MapPin, label: labels.marketExpansion ?? 'Market and Expansion' },
    acquisitionOnboarding: { to: '/onboarding', icon: Database, label: labels.acquisitionOnboarding ?? 'Data Foundation' },
    platformArchitecture: { to: '/platform', icon: Network, label: labels.platformArchitecture ?? 'Architecture' },
    // SLED / RAIN value-based care workbenches.
    valueInsights: { to: '/value-insights', icon: TrendingUp, label: labels.valueInsights ?? 'Value Insights' },
    qualityGate: { to: '/quality-gate', icon: Target, label: labels.qualityGate ?? 'Quality Gate and Campaigns' },
    lowValueCare: { to: '/low-value-care', icon: ShieldAlert, label: labels.lowValueCare ?? 'Low-Value Care' },
    modelGovernance: { to: '/model-governance', icon: ShieldCheck, label: labels.modelGovernance ?? 'Model Governance' },
    countyExplorer: { to: '/county-explorer', icon: MapIcon, label: labels.countyExplorer ?? 'County Explorer' },
    rhtpReporting: { to: '/rhtp-reporting', icon: FileText, label: labels.rhtpReporting ?? 'RHTP Reporting' },
    worklist: { to: '/worklist', icon: ClipboardList, label: labels.worklist ?? 'Worklist' },
    scheduling: { to: '/scheduling', icon: CalendarPlus, label: labels.scheduling ?? 'Scheduling' },
    reminders: { to: '/reminders', icon: BellRing, label: labels.reminders ?? 'Reminders' },
    dataSources: { to: '/data-sources', icon: Database, label: 'Data Sources' },
  };

  const navItems = Array.isArray(navSlots)
    ? navSlots.map((k) => NAV_SLOTS[k]).filter(Boolean)
    : isFocusedPersona
    ? [NAV_SLOTS.ask, NAV_SLOTS.dataSources]
    : [
        NAV_SLOTS.ask,
        NAV_SLOTS.journey,
        NAV_SLOTS.risk,
        ...(labels.governance ? [NAV_SLOTS.governance] : []),
        NAV_SLOTS.dataSources,
      ];

  return (
    <>
      {/* Mobile backdrop — above the header (z-50) so the drawer overlays it */}
      {open && (
        <div
          className="fixed inset-0 z-[55] bg-black/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-[60] lg:z-30 w-[264px] flex-shrink-0 bg-surface border-r border-border-subtle flex flex-col h-[100dvh] transition-transform duration-300 ease-out lg:translate-x-0 ${
          open ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:shadow-none'
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border-subtle/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src={client.logo} alt={client.name} className="w-11 h-11 flex-shrink-0 object-contain" />
            <div className="flex flex-col min-w-0 gap-0">
              {client.nameLines.map((line, i) => (
                <span key={i} className="text-brand font-bold text-[11px] tracking-tight truncate leading-[1.2]">{line}</span>
              ))}
              <span className="text-[8.5px] font-semibold text-text-subtle uppercase tracking-widest truncate leading-[1.2] mt-[1px]">{client.tagline}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 -mr-1 rounded-lg text-text-subtle hover:bg-surface-2 hover:text-text-muted transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

      {/* Navigation */}
      <nav className="flex-1 py-5 px-3 overflow-y-auto scrollbar-sleek">
        <p className="text-[9px] font-bold text-text-subtle uppercase tracking-widest px-3 mb-3">Navigation</p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.to) || (!!item.alsoActive && location.pathname.startsWith(item.alsoActive));
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-brand text-white shadow-[0_2px_8px_color-mix(in_srgb,var(--color-brand)_25%,transparent)]'
                      : 'text-text-muted hover:bg-surface-2 hover:text-text'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

        {/* Footer — Radiant by default. A client whose demo leads with its own
            product brand supplies `footerMark` and that takes this slot. */}
        <div className="px-5 py-4 border-t border-border-subtle/80">
          {client.footerMark ? (
            <div className="flex flex-col gap-1 min-w-0">
              {client.footerMark.label && (
                <span className="text-[9.5px] text-text-subtle">{client.footerMark.label}</span>
              )}
              {/* h-8: these lockups are stacked (mark above wordmark), so they
                  need more height than a horizontal mark to stay legible. */}
              <img
                src={client.footerMark.logo}
                alt={client.footerMark.alt}
                className="h-8 w-auto object-contain self-start"
              />
            </div>
          ) : (
            <p className="text-[10px] text-text-subtle">
              Powered by <span className="font-semibold text-text-muted">Radiant Digital</span>
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
