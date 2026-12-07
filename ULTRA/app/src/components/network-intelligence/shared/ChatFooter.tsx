// @ultra-shell: the workspace footer (session guard, hand-off, reset). Rule 5 lets the shell read context.
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PrototypeFooter from '@/components/common/PrototypeFooter';
import { useConversationSession } from '@/context/ConversationSessionContext';
import { PERSONAS } from '@/data/lyte-fiber/_shared/constants';
import { HANDOFF_EVENT, RESET_THREADS_EVENT, markWorkspaceMounted, resetLyteState } from './store';
import { loadCoverageMapCanvas } from '@/components/network-intelligence/map/mapShared';

/**
 * Under the chat input for all three Lyte leaders: the illustrative notice
 * and one Reset that returns all three to the morning. Each answer already
 * lists the systems it read, so the footer does not repeat them. It also
 * hosts the two listeners the flows need from inside the router: the persona
 * hand-off and the new-sign-in guard.
 */

/** The thread store; its JS default is typed without arguments, so name the shape used here. */
type Session = { clear: (key: string) => void };

const ALL = Object.values(PERSONAS);

function clearThreads(session: Session, keep?: string) {
  ALL.filter((id) => id !== keep).forEach((id) => {
    session.clear(id);
    session.clear(`${id}:confirmedActions`);
  });
}

/** Listens for a hand-off chip and switches persona from inside the router. */
function HandoffListener() {
  const navigate = useNavigate();
  useEffect(() => {
    const go = (e: Event) => {
      const personaId = (e as CustomEvent<{ personaId?: string }>).detail?.personaId;
      if (personaId) navigate(`/ask?persona=${personaId}`);
    };
    window.addEventListener(HANDOFF_EVENT, go);
    return () => window.removeEventListener(HANDOFF_EVENT, go);
  }, [navigate]);
  return null;
}

/**
 * The thread store's provider lives inside the app shell, which unmounts on
 * sign-out, so a new provider instance means a new sign-in: the demo starts
 * from the morning. A persona switch keeps the same provider and the work.
 */
let lastSession: Session | null = null;

function SessionGuard() {
  const session = useConversationSession() as unknown as Session;
  useEffect(() => {
    if (lastSession && lastSession !== session) resetLyteState();
    lastSession = session;
  }, [session]);
  useEffect(() => markWorkspaceMounted(), []);
  // Fetch the map code while the leader reads the briefing, so the first map
  // in an answer does not wait on the MapLibre download.
  useEffect(() => {
    const preload = () => void loadCoverageMapCanvas();
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(preload, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(preload, 1500);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    const drop = (e: Event) => clearThreads(session, (e as CustomEvent<{ keep?: string }>).detail?.keep);
    window.addEventListener(RESET_THREADS_EVENT, drop);
    return () => window.removeEventListener(RESET_THREADS_EVENT, drop);
  }, [session]);
  return null;
}

export default function ChatFooter({ onRestart }: { onRestart: () => void }) {
  const session = useConversationSession() as unknown as Session;
  const restartAll = () => {
    resetLyteState();
    clearThreads(session);
    onRestart();
  };
  return (
    <>
      <PrototypeFooter
        text="Demo concept. All subscriber, competitor, market and financial figures are illustrative, not Lyte data."
        onRestart={restartAll}
        restartTitle="Reset all three leaders to the morning"
      >
        <HandoffListener />
        <SessionGuard />
      </PrototypeFooter>
    </>
  );
}
