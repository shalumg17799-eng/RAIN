/**
 * The sign-in doors, driven through App's real routes: each client's own door
 * at `/login/<slug>`, the platform door and market picker at `/login/ultra`,
 * the refusal a client-scoped session gets at the platform door, and where
 * unknown or bare paths land.
 *
 * Every credential comes from `config/access.ts` (demo values that ship in the
 * bundle). The signed-in shell and its pages are stubbed: these tests are about
 * which door opens and into which scope, not about what the app draws inside.
 */
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { MotionGlobalConfig } from 'framer-motion';
import App from '@/App';
import {
  CLIENT_CREDENTIALS,
  DEMO_USERNAME,
  DEMO_PASSWORD,
  ADMIN_ACCESS_KEY,
  ULTRA_SLUG,
} from '@/config/access';
import { CLIENTS } from '@/config/clients';
import type { ClientConfig } from '@/context/ClientContext';
import { getMarkets } from '@core/runtime/registry';
import { STORAGE_KEYS } from '@core/contract/storageKeys';

vi.mock('@/components/layout/AppShell', async () => {
  const { Outlet } = await import('react-router-dom');
  const { useClient } = await import('@/context/ClientContext');
  return {
    default: function ShellStub() {
      const { clientId } = useClient();
      return (
        <div data-testid="app-shell" data-client={clientId}>
          <Outlet />
        </div>
      );
    },
  };
});
const { page } = vi.hoisted(() => ({
  page: (name: string) => ({ default: () => <p>{name} page</p> }),
}));
vi.mock('@/components/pages/AskTheAI', () => page('ask'));
vi.mock('@/components/pages/MemberJourney', () => page('journey'));
vi.mock('@/components/pages/RiskSignals', () => page('risk'));
vi.mock('@/components/pages/DataSources', () => page('data sources'));
vi.mock('@/components/pages/MyReports', () => page('my reports'));
vi.mock('@/components/pages/Governance', () => page('governance'));

/** `CLIENTS`, read by any id. */
const CLIENTS_BY_ID: Record<string, ClientConfig | undefined> = CLIENTS;

const NFCU = CLIENT_CREDENTIALS.nfcu;
const ARAMCO = CLIENT_CREDENTIALS.aramco;

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true;
});

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});

afterEach(() => {
  vi.useRealTimers();
});

/** Open the app at `path`, as a fresh tab would. */
function open(path: string) {
  window.history.replaceState({}, '', path);
  return render(<App />);
}

/** Fill the visible sign-in form and wait out its deliberate delay. */
function signIn(username: string, password: string) {
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: username } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
  act(() => {
    vi.advanceTimersByTime(400);
  });
}

const scope = () => sessionStorage.getItem(STORAGE_KEYS.session);
const path = () => window.location.pathname;

describe('client doors: /login/<slug>', () => {
  it.each(Object.entries(CLIENT_CREDENTIALS))('%s: its door carries its own name, tagline and logo', (clientId, cred) => {
    // Every credentialed client is in CLIENTS (config/access.test.ts pins it).
    const client = CLIENTS_BY_ID[clientId]!;
    const { container } = open(`/login/${cred.slug}`);
    const heading = screen.getByRole('heading', { level: 1 });
    for (const line of client.nameLines?.length ? client.nameLines : [client.name]) {
      expect(heading).toHaveTextContent(line);
    }
    expect(heading).not.toHaveTextContent('Ultra App');
    expect(screen.getByText(client.tagline)).toBeInTheDocument();
    expect(container.querySelector(`img[src="${client.logo}"]`)).not.toBeNull();
    expect(screen.getByRole('link', { name: /back to ultra sign-in/i })).toHaveAttribute('href', `/login/${ULTRA_SLUG}`);
  });

  it('a slug is matched case-insensitively', () => {
    open(`/login/${NFCU.slug.toUpperCase()}`);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(CLIENTS.nfcu.nameLines[0]);
  });

  it('a wrong password shows an error and does not sign in', () => {
    open(`/login/${NFCU.slug}`);
    signIn(NFCU.slug, `${NFCU.password}x`);
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid username or password.');
    expect(scope()).toBeNull();
    expect(path()).toBe(`/login/${NFCU.slug}`);
    expect(screen.queryByTestId('app-shell')).toBeNull();
  });

  it('the platform credential does not open a client door', () => {
    open(`/login/${NFCU.slug}`);
    signIn(DEMO_USERNAME, DEMO_PASSWORD);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(scope()).toBeNull();
  });

  it("another client's credential does not open this door", () => {
    open(`/login/${NFCU.slug}`);
    signIn(ARAMCO.slug, ARAMCO.password);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(scope()).toBeNull();
  });

  it('the right credential signs in to that client only and lands on its home', () => {
    open(`/login/${NFCU.slug}`);
    signIn(`  ${NFCU.slug.toUpperCase()} `, NFCU.password);
    expect(scope()).toBe('nfcu');
    expect(path()).toBe('/ask');
    expect(screen.getByTestId('app-shell')).toHaveAttribute('data-client', 'nfcu');
    expect(screen.getByText('ask page')).toBeInTheDocument();
  });

  it('the client scope wins over a stored client from another tenant', () => {
    localStorage.setItem(STORAGE_KEYS.selectedClient, 'aramco');
    open(`/login/${NFCU.slug}`);
    signIn(NFCU.slug, NFCU.password);
    expect(screen.getByTestId('app-shell')).toHaveAttribute('data-client', 'nfcu');
  });

  it('a session already scoped to this client skips the form', () => {
    sessionStorage.setItem(STORAGE_KEYS.session, 'nfcu');
    open(`/login/${NFCU.slug}`);
    expect(path()).toBe('/ask');
    expect(screen.getByTestId('app-shell')).toHaveAttribute('data-client', 'nfcu');
  });

  it("the client's direct link opens its tenant and strips the token", () => {
    open(`/login/${NFCU.slug}?access=${encodeURIComponent(NFCU.password)}`);
    expect(scope()).toBe('nfcu');
    expect(path()).toBe('/ask');
    expect(window.location.search).not.toContain('access');
  });

  it("another client's password in the direct link does not open it", () => {
    open(`/login/${NFCU.slug}?access=${encodeURIComponent(ARAMCO.password)}`);
    expect(scope()).toBeNull();
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
  });
});

describe('the platform door: /login/ultra', () => {
  // NFCU is a registered client, so its market and entry exist.
  const nfcuMarket = getMarkets().find((m) => m.clients.some((c) => c.id === 'nfcu'))!;
  const nfcuBranding = nfcuMarket.clients.find((c) => c.id === 'nfcu')!.branding;

  it('shows the Ultra sign-in, not a client', () => {
    const { container } = open(`/login/${ULTRA_SLUG}`);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ultra App');
    expect(screen.getByText('Enterprise AI Platform')).toBeInTheDocument();
    expect(container.querySelector(`img[src="${CLIENTS.nfcu.logo}"]`)).toBeNull();
  });

  it('a wrong credential shows an error and does not sign in', () => {
    open(`/login/${ULTRA_SLUG}`);
    signIn(DEMO_USERNAME, 'not-it');
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid username or password.');
    expect(scope()).toBeNull();
    expect(screen.queryByText('Choose a market to get started')).toBeNull();
  });

  it("a client's credential does not open the platform door", () => {
    open(`/login/${ULTRA_SLUG}`);
    signIn(NFCU.slug, NFCU.password);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(scope()).toBeNull();
  });

  it('the platform credential opens the market picker, not the last client', () => {
    localStorage.setItem(STORAGE_KEYS.selectedClient, 'nfcu');
    open(`/login/${ULTRA_SLUG}`);
    signIn(DEMO_USERNAME, DEMO_PASSWORD);
    expect(scope()).toBe('ultra');
    expect(path()).toBe(`/login/${ULTRA_SLUG}`);
    expect(screen.getByText('Choose a market to get started')).toBeInTheDocument();
    for (const market of getMarkets()) {
      expect(screen.getByRole('button', { name: (n) => n.startsWith(market.name) })).toBeInTheDocument();
    }
  });

  it('picking a market lists its clients; picking a client enters it under platform scope', async () => {
    open(`/login/${ULTRA_SLUG}`);
    signIn(DEMO_USERNAME, DEMO_PASSWORD);
    // The market grid's exit runs on the animation frame loop; waiting for it
    // needs real timers (findBy polls with setTimeout).
    vi.useRealTimers();
    fireEvent.click(screen.getByRole('button', { name: (n) => n.startsWith(nfcuMarket.name) }));
    expect(await screen.findByRole('button', { name: /all markets/i })).toBeInTheDocument();
    for (const c of nfcuMarket.clients) {
      expect(screen.getByRole('button', { name: `Copy ${c.branding.name} direct link` })).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole('button', { name: (n) => n.startsWith(nfcuBranding.name) && n.includes('Launch') }));
    expect(path()).toBe('/ask');
    expect(screen.getByTestId('app-shell')).toHaveAttribute('data-client', 'nfcu');
    expect(scope()).toBe('ultra');
  });

  it('the admin access key opens the picker directly', () => {
    open(`/login/${ULTRA_SLUG}?access=${encodeURIComponent(ADMIN_ACCESS_KEY)}`);
    expect(scope()).toBe('ultra');
    expect(screen.getByText('Choose a market to get started')).toBeInTheDocument();
    expect(window.location.search).not.toContain('access');
  });

  it('a client-scoped session is refused, told whose it is, and sent back to its own tenant', () => {
    sessionStorage.setItem(STORAGE_KEYS.session, 'nfcu');
    open(`/login/${ULTRA_SLUG}`);
    expect(screen.getByText('Access denied')).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`scoped to ${CLIENTS.nfcu.name}`))).toBeInTheDocument();
    expect(screen.queryByLabelText('Username')).toBeNull();
    expect(screen.queryByText('Choose a market to get started')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: `Back to ${CLIENTS.nfcu.shortName}` }));
    expect(path()).toBe('/ask');
    expect(screen.getByTestId('app-shell')).toHaveAttribute('data-client', 'nfcu');
  });

  it('a platform-scoped session can still reach a client door and sign in there', () => {
    sessionStorage.setItem(STORAGE_KEYS.session, 'ultra');
    open(`/login/${ARAMCO.slug}`);
    const form = screen.getByRole('button', { name: 'Sign In' }).closest('form');
    expect(within(form!).getByLabelText('Username')).toBeInTheDocument();
    signIn(ARAMCO.slug, ARAMCO.password);
    expect(scope()).toBe('aramco');
    expect(screen.getByTestId('app-shell')).toHaveAttribute('data-client', 'aramco');
  });
});

describe('where other paths go', () => {
  it('an unknown slug falls back to the platform door', () => {
    open('/login/no-such-client');
    expect(path()).toBe(`/login/${ULTRA_SLUG}`);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ultra App');
  });

  it('bare /login goes to the platform door', () => {
    open('/login');
    expect(path()).toBe(`/login/${ULTRA_SLUG}`);
  });

  it('a locked visitor to an app route is sent to the platform door', () => {
    open('/ask');
    expect(path()).toBe(`/login/${ULTRA_SLUG}`);
    expect(screen.queryByTestId('app-shell')).toBeNull();
  });

  it('a signed-in visitor to an unknown app route lands on the briefing', () => {
    sessionStorage.setItem(STORAGE_KEYS.session, 'nfcu');
    open('/no-such-page');
    expect(path()).toBe('/ask');
  });
});
