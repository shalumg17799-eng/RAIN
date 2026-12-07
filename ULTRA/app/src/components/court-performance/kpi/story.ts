import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PersonaNotification } from '@core/types';
import { usePersona } from '@/context/PersonaContext';
import { useConversationSession } from '@/context/ConversationSessionContext';
import { handoff, INBOX, type HandoffId } from '@/data/sclac/kpi/handoff';
import { PERSONA_ID, type PersonaKey } from '@/data/sclac/kpi/measures';
import { approveHandoff, getKpiState, markHandoffSeen, resetStory, subscribeKpi, useKpiState } from './store';
import type { CxScope, Language } from '@/data/sclac/kpi/experience';

/**
 * The connected story's moving parts (Oct 30 requirements): delivering a note
 * to the next persona, Reset demo, and the bell's badge.
 *
 * Each persona's conversation is kept when the user moves between pages (the
 * side panel follows them), keyed by persona id. A note changes what the
 * receiving persona's briefing says, so delivering it drops that persona's
 * kept conversation and the next visit opens on the new briefing. The
 * conversation store is registered here by the SCLAC footer, which every
 * SCLAC workspace renders.
 */

interface Conversations {
  clear: (key: string) => void;
}
let conversations: Conversations | null = null;
/** The connected story's part of the KPI store, typed. */
export interface StoryState {
  handoff: Partial<Record<HandoffId, 'Draft' | 'Approved'>>;
  handoffSeen: Partial<Record<HandoffId, boolean>>;
  cxScope: CxScope;
  cxLang: Language;
}
export const useStory = () => useKpiState() as unknown as StoryState;

/** Called by the SCLAC footer with the app's conversation store. */
export const registerConversations = (session: Conversations) => {
  conversations = session;
};
const forget = (personaId: string) => {
  conversations?.clear(personaId);
  conversations?.clear(`${personaId}:confirmedActions`);
};

/** Approve a note: it goes to the top of the receiving persona's briefing, and their bell shows it. */
export function approveAndDeliver(id: HandoffId) {
  approveHandoff(id);
  forget(PERSONA_ID[handoff(id).to]);
}

/**
 * Reset demo: the notes clear, every persona's conversation is dropped, and
 * the demo opens on the CX Director with Family Law selected. A persona being
 * left keeps its conversation as it unmounts, so that one is dropped again
 * once the switch has happened.
 */
export function resetDemo({ personaId, navigate, restart }: { personaId: string | undefined; navigate: (to: string) => void; restart: () => void }) {
  resetStory();
  Object.values(PERSONA_ID).forEach(forget);
  if (personaId === PERSONA_ID.cx) {
    restart();
    return;
  }
  navigate(`/ask?persona=${PERSONA_ID.cx}`);
  if (personaId) setTimeout(() => forget(personaId), 300);
}

/** Reset demo for the SCLAC footer: who is on screen, the router and the kept conversations, read here so the footer stays a plain component. */
export function useResetDemo(restart: () => void) {
  const navigate = useNavigate();
  const persona = usePersona() as { id?: string } | null;
  const session = useConversationSession() as Conversations;
  useEffect(() => registerConversations(session), [session]);
  return () => resetDemo({ personaId: persona?.id, navigate, restart });
}

// ─── the bell ──────────────────────────────────────────────────────

const AT: Record<HandoffId, string> = { cxToHr: '9:12 AM', hrToCx: '9:41 AM' };
const cache: Partial<Record<PersonaKey, { key: string; items: PersonaNotification[] }>> = {};

/** The header bell's live items for one persona: the note it received, once approved. */
export function notificationSource(p: PersonaKey) {
  const id = INBOX[p];
  return {
    subscribe: subscribeKpi,
    getSnapshot: (): PersonaNotification[] => {
      const s = getKpiState() as { handoff: Record<string, string>; handoffSeen: Record<string, boolean> };
      const approved = !!id && s.handoff[id] === 'Approved';
      const seen = !!id && !!s.handoffSeen[id];
      const key = `${approved}:${seen}`;
      const hit = cache[p];
      if (hit && hit.key === key) return hit.items;
      const items: PersonaNotification[] =
        id && approved
          ? [{ id: `handoff-${id}`, title: handoff(id).bell, detail: `${handoff(id).heading}: ${handoff(id).subject}. It leads Today's briefing.`, at: AT[id], unread: !seen, tone: 'info', onSelect: () => markHandoffSeen(id) }]
          : [];
      cache[p] = { key, items };
      return items;
    },
  };
}
