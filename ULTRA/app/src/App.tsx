import { BrowserRouter, Routes, Route, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import type { ReactElement, ReactNode } from 'react';
import type { NavigateFunction } from 'react-router-dom';
import { SessionProvider, useSession } from './context/SessionContext';
import { ClientProvider, useClient } from './context/ClientContext';
import { PersonaProvider } from './context/PersonaContext';
import { BrandingProvider } from './context/BrandingContext';
import { BrandFocusProvider } from './context/BrandFocusContext';
import { ThemeProvider } from '@core/providers/ThemeProvider';
import { findClient } from '@core/runtime/registry';
import { useClientBoot } from '@core/runtime/useClientBoot';
import { clientIdForSlug, ULTRA_SLUG } from './config/access';
import { homePathFor } from './config/clients';
import AppShell from './components/layout/AppShell';
import { LoadingBackendData, BackendUnavailable } from './components/common/BackendDataScreens';
import LoginScreen from './components/pages/LoginScreen';
import ClientLoginScreen from './components/pages/ClientLoginScreen';
import AccessDeniedScreen from './components/pages/AccessDeniedScreen';
import ChooseClientScreen from './components/pages/ChooseClientScreen';
import AskTheAI from './components/pages/AskTheAI';
import MemberJourney from './components/pages/MemberJourney';
import RiskSignals from './components/pages/RiskSignals';
import DataSources from './components/pages/DataSources';
import MyReports from './components/pages/MyReports';
import Governance from './components/pages/Governance';

// Lazy: these routes pull in recharts-heavy observability and registry
// components that only one or two personas render; no one else should download
// them.
const AgentObservability = lazy(() => import('./components/pages/AgentObservability'));
const AgentInventory = lazy(() => import('./components/pages/AgentInventory'));

// Oil & Gas / HSE routes (TrackLynk.AI). Lazy for the same reason: they pull in
// the site-map, permit and muster components that only one market renders.
const LiveSitePicture = lazy(() => import('./components/site-safety/pages/LiveSitePicture'));
const PermitJobDetail = lazy(() => import('./components/site-safety/pages/PermitJobDetail'));
const MusterStatus = lazy(() => import('./components/site-safety/pages/MusterStatus'));

// Telecom / AI Billing Workbench routes. Lazy for the same reason again: the
// Dashboard alone pulls recharts plus the heatmap, explorer and micro-agent
// tables that only this market renders.
const PatternResolution = lazy(() => import('./components/billing-operations/pages/PatternResolution'));
const BillingDashboard = lazy(() => import('./components/billing-operations/pages/BillingDashboard'));
const ResolutionHistory = lazy(() => import('./components/billing-operations/pages/ResolutionHistory'));
const PlatformAdminConsole = lazy(() => import('./components/billing-operations/pages/PlatformAdminConsole'));

// ESFCU risk/fraud route. Lazy for the same reason: it pulls the link graph,
// alert queue and case-triage panels that only the CRO persona renders.
const FraudOperations = lazy(() => import('./components/fraud/member-fraud-risk/pages/FraudOperations'));

// USSFCU Finance (Fiona) routes. Lazy for the same reason: the portfolio and
// scenario pages pull in finance charts only that persona renders.
const FinancePortfolioRisk = lazy(() => import('./components/finance/shutdown-scenarios/pages/FinancePortfolioRisk'));
const FinanceScenarios = lazy(() => import('./components/finance/shutdown-scenarios/pages/FinanceScenarios'));

// SLED / Comptroller of Maryland routes. Lazy, so only that tenant downloads
// the win library, the asset viewers and the print path.
const ComptrollerStagePage = lazy(() => import('./components/tax-agency/pages/StagePage'));
// The v3 pages (Rhea's executive view, Faye's workspace, data health, cases,
// and the architecture page) share one lazy component.
const ComptrollerV3Page = lazy(() => import('./components/tax-agency/pages/V3Page'));
// SLED / Superior Court of Los Angeles County (Insights Factory). One lazy page
// component serves all three routes, so only that tenant downloads it.
const InsightsRoutePage = lazy(() => import('./components/court-performance/pages/InsightsRoutePage'));
// Telecom / Lyte Corporate Intelligence. One lazy page component serves the
// five Lyte routes, so only that tenant downloads them (and the map).
const IntelligenceRoutePage = lazy(() => import('./components/network-intelligence/pages/IntelligenceRoutePage'));
// SLED / RAIN. One lazy page component serves the nine workbench routes; the
// patient's phone-framed SMS view renders inside the session but outside the
// app shell, because the patient does not use Cockpit.
const ValueBasedCarePage = lazy(() => import('./components/value-based-care/pages/ValueBasedCarePage'));
const ValueBasedCarePatientView = lazy(() => import('./components/value-based-care/patient/PatientView'));
// The component catalog gallery (platform sign-ins only). Lazy: it pulls the
// whole catalog and zod's JSON Schema export, which no tenant needs.
const CatalogGallery = lazy(() => import('./components/pages/CatalogGallery'));

declare global {
  interface Window {
    /** The router's navigate(), for the guided-demo runner (see DemoNavigateBridge). */
    demoNavigate?: NavigateFunction | null;
  }
}

/** A lazily loaded route: its path and the element it renders. */
type LazyRoute = [path: string, render: () => ReactElement];

/**
 * Every lazily loaded page, by path. A tenant's pages download only when one of
 * its personas navigates to them, so no other tenant pays for them.
 */
const LAZY_ROUTES: LazyRoute[] = [
  ['/agent-observability', () => <AgentObservability />],
  ['/agent-inventory', () => <AgentInventory />],
  ['/live-site', () => <LiveSitePicture />],
  ['/permits', () => <PermitJobDetail />],
  ['/muster', () => <MusterStatus />],
  ['/patterns', () => <PatternResolution />],
  ['/dashboard', () => <BillingDashboard />],
  ['/history', () => <ResolutionHistory />],
  ['/admin', () => <PlatformAdminConsole />],
  ['/fraud-operations', () => <FraudOperations />],
  ['/portfolio-risk', () => <FinancePortfolioRisk />],
  ['/scenarios', () => <FinanceScenarios />],
  ...(['plan', 'package', 'approve', 'publish', 'measure'] as const).map((stage): LazyRoute => [`/${stage}`, () => <ComptrollerStagePage stage={stage} />]),
  ...(['exec', 'fraud', 'warehouse', 'cases', 'data-foundation'] as const).map((page): LazyRoute => [`/${page}`, () => <ComptrollerV3Page page={page} />]),
  ...(['cx-program', 'scorecard', 'feedback-loop', 'architecture', 'kri-panel', 'divisions', 'courthouses', 'kpi/:measureId', 'transformation'] as const)
    .map((page): LazyRoute => [`/${page}`, () => <InsightsRoutePage page={page} />]),
  ...(['churn', 'competitive', 'expansion', 'onboarding', 'platform'] as const).map((page): LazyRoute => [`/${page}`, () => <IntelligenceRoutePage page={page} />]),
  ...(['value-insights', 'quality-gate', 'low-value-care', 'model-governance', 'county-explorer', 'rhtp-reporting', 'worklist', 'scheduling', 'reminders'] as const)
    .map((page): LazyRoute => [`/${page}`, () => <ValueBasedCarePage page={page} />]),
  ['/catalog', () => <CatalogGallery />],
];

/** The brief fill while a lazy route's chunk loads (one definition for every lazy route). */
function RouteSuspense({ children }: { children?: ReactNode }) {
  return <Suspense fallback={<div className="flex-1 bg-surface-2/50" />}>{children}</Suspense>;
}

// Expose navigate() for the demo runner
function DemoNavigateBridge() {
  const navigate = useNavigate();
  useEffect(() => {
    window.demoNavigate = navigate;
    return () => { window.demoNavigate = null; };
  }, [navigate]);
  return null;
}

/**
 * Where an unauthenticated visitor gets sent: the platform door.
 *
 * This used to resume the last tenant the browser had been in, so a client's
 * bookmark of `/live-site` came back to *their* branded sign-in page. It no
 * longer does — opening the app lands on Ultra whoever was here last. The
 * per-client doors are still real addresses, reached by handing out
 * `/login/<slug>` rather than by being remembered.
 *
 * Signing out is the one thing that lands elsewhere: it leaves by the door of
 * the client being left, picker-chosen or not, and names that door itself —
 * `exitPath` carries it. Starting the app is what always begins at Ultra.
 */
const LOCKED_REDIRECT_PATH = `/login/${ULTRA_SLUG}`;

/**
 * `/login/ultra` — the platform gate, and the market picker behind it.
 *
 * Three ways this route resolves, and only two of them reach the picker:
 *
 *   `?access=…`        unlocked as platform scope before this even renders
 *                      (SessionContext consumes the token), so → picker.
 *   no session         → the platform sign-in form. Correct credentials unlock
 *                      platform scope and land on the picker.
 *   client scope       → refused. Signed in, but at somebody else's door.
 */
function UltraGateRoute() {
  const { isUnlocked, isPlatformScope, scopedClientId } = useSession();
  const { hasClient, clientId } = useClient();

  // A client-scoped session has no business at the platform picker. This used
  // to redirect quietly into their own tenant, which hid the refusal — a user
  // who typed this URL deserves to be told it is not theirs rather than to
  // wonder why the address bar changed.
  if (isUnlocked && !isPlatformScope) {
    return <AccessDeniedScreen clientId={scopedClientId} />;
  }
  if (!isUnlocked) return <LoginScreen />;
  // Picking a market and client is the last thing this route does; once a
  // client is chosen the app takes over. The picker used to be a branch rather
  // than a route, so selecting simply re-rendered — now it has to navigate.
  if (hasClient) return <Navigate to={homePathFor(clientId)} replace />;
  return <ChooseClientScreen />;
}

/** `/login/<slug>` — one client's own gate. */
function ClientGateRoute() {
  const { slug } = useParams();
  const { isUnlocked, scope } = useSession();
  // This route is `/login/:slug`, so the param is always present.
  const clientId = clientIdForSlug(slug!);

  // Unknown slug: no such tenant, so fall back to the platform door rather than
  // rendering a blank branded page for a client that does not exist.
  if (!clientId) return <Navigate to={`/login/${ULTRA_SLUG}`} replace />;
  // Already signed in as this client — nothing to do here.
  if (isUnlocked && scope === clientId) return <Navigate to={homePathFor(clientId)} replace />;

  return <ClientLoginScreen clientId={clientId} />;
}

/**
 * Everything behind the gates: the guard and the client-branded provider stack,
 * as a single pathless layout route.
 *
 * A layout route rather than a wrapper around a nested `<Routes>`, because a
 * descendant `<Routes>` resolves its paths relative to the parent and React
 * Router rejects the absolute `/ask`-style paths the app already uses. This
 * keeps every route absolute and declared in one list.
 */
function ProtectedShell() {
  const { isUnlocked, exitPath } = useSession();
  const { hasClient, clientId } = useClient();
  // Most clients have none: `boot` is undefined, so this settles to 'ready'
  // without ever rendering a loading screen. The one client that reads its
  // data from its own backend (see `ClientManifest.boot`) blocks here instead
  // of behind it, so no persona of that client can render before it answers.
  const client = clientId ? findClient(clientId)?.client : null;
  const clientBoot = useClientBoot(clientId, client?.boot);

  if (!isUnlocked) return <Navigate to={exitPath || LOCKED_REDIRECT_PATH} replace />;
  // Signed in at the platform door but no client picked yet — the picker is a
  // route now, so this is a redirect rather than a branch.
  if (!hasClient) return <Navigate to={`/login/${ULTRA_SLUG}`} replace />;
  if (clientBoot.status === 'loading') return <LoadingBackendData />;
  if (clientBoot.status === 'error') return <BackendUnavailable error={clientBoot.error} onRetry={clientBoot.retry} />;

  return (
    <BrandingProvider>
      <ThemeProvider>
        <PersonaProvider>
          <BrandFocusProvider>
            <DemoNavigateBridge />
            <Outlet />
          </BrandFocusProvider>
        </PersonaProvider>
      </ThemeProvider>
    </BrandingProvider>
  );
}

/** `/` inside the app: the client's own landing page (most land on the briefing). */
function HomeRedirect() {
  const { clientId } = useClient();
  return <Navigate to={homePathFor(clientId)} replace />;
}

function AppRoutes() {
  const { hasClient } = useClient();

  // Default document title is "Ultra App" (the platform identity, used by both
  // pre-app screens). Once a client is selected, BrandingProvider overrides it
  // with that client's name; signing out resets it back.
  useEffect(() => {
    if (!hasClient) document.title = 'Ultra App';
  }, [hasClient]);

  return (
    <Routes>
      {/* The two doors. Both live above BrandingProvider — there is no client
          selected yet, so there are no brand tokens to inherit. */}
      <Route path={`/login/${ULTRA_SLUG}`} element={<UltraGateRoute />} />
      <Route path="/login/:slug" element={<ClientGateRoute />} />
      <Route path="/login" element={<Navigate to={`/login/${ULTRA_SLUG}`} replace />} />

      {/* The signed-in application. Mounts only once a client is resolved. */}
      <Route element={<ProtectedShell />}>
        <Route path="/patient" element={<RouteSuspense><ValueBasedCarePatientView /></RouteSuspense>} />
        <Route element={<AppShell />}>
          <Route index element={<HomeRedirect />} />
          <Route path="/ask" element={<AskTheAI />} />
          <Route path="/journey" element={<MemberJourney />} />
          <Route path="/risk" element={<RiskSignals />} />
          <Route path="/governance" element={<Governance />} />
          {LAZY_ROUTES.map(([path, render]) => (
            <Route key={path} path={path} element={<RouteSuspense>{render()}</RouteSuspense>} />
          ))}
          <Route path="/my-reports" element={<MyReports />} />
          <Route path="/data-sources" element={<DataSources />} />
          {/* Anything unrecognised inside the app goes to the briefing
              rather than to the gate — you are signed in, you just typed
              a route that does not exist. */}
          <Route path="*" element={<Navigate to="/ask" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    // SessionProvider sits above ClientProvider on purpose: its initialiser
    // runs first, so an `?access=` unlock can drop the stored client id before
    // ClientProvider reads it — which is what makes the admin key land on the
    // picker rather than resuming whichever client was open last.
    //
    // BrowserRouter sits above BOTH. It used to mount inside the app, after the
    // gates had already passed, which meant the sign-in screen and the picker
    // had no URLs at all — they could not, there was no router above them. Per-
    // client sign-in needs `/login/<slug>` to be a real address, so the router
    // moved to the top and the gates became routes.
    <BrowserRouter>
      <SessionProvider>
        <ClientProvider>
          <AppRoutes />
        </ClientProvider>
      </SessionProvider>
    </BrowserRouter>
  );
}
