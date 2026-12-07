// @ultra-shell: the persona workspace in a side panel. Rule 5 lets the shell read context.
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageSquare, PanelRightClose, PanelRightOpen, X } from 'lucide-react';
import PersonaWorkspace from '@/components/workspace/PersonaWorkspace';
import { usePersona } from '@/context/PersonaContext';
import { useBranding } from '@/context/BrandingContext';
import { useActivePersona } from '@core/runtime/useActivePersona';
import { PanelContext } from './helpers';
import { applyView, getKpiState, setPanelOpen, useKpiState, viewHref } from './store';
import { closeAskSheet, consumeAsk, useTrackerState } from '@/components/court-performance/transformation/store';
import { EVENTS } from '@core/contract/events';
import type { ViewSpec } from '@/data/sclac/kpi/flows';

/**
 * Ask AI as a side panel on every screen but the briefing (requirements,
 * screen 7). It is the same conversation as Today's briefing: the persona's
 * thread is held above the router (`features.persistConversation`), so it
 * follows the user from page to page. When an answer names a view, the main
 * area opens it beside the answer.
 */

/** Opens the view an answer in the panel asks for. Answers that landed before this page mounted are ignored. */
function ViewFollower() {
  const navigate = useNavigate();
  const location = useLocation();
  const { viewSeq } = useKpiState();
  const seen = useRef(getKpiState().viewSeq);
  useEffect(() => {
    if (viewSeq === seen.current) return;
    seen.current = viewSeq;
    // The store (store.js) holds the latest view an answer asked for.
    const { view } = getKpiState() as { view: ViewSpec | null };
    if (!view || view.path === '/ask') return;
    applyView(view);
    const href = viewHref(view);
    if (href !== location.pathname + location.search) navigate(href);
  }, [viewSeq]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function Conversation() {
  const persona = usePersona();
  const { clientId } = useBranding();
  const active = useActivePersona(clientId, persona.id);
  const ready = active.status === 'ready' && !!active.manifest;
  // A question from the tracker's "Ask a question" strip. This effect runs after
  // the workspace's own, so its listener is already in place.
  const { pendingAsk } = useTrackerState();
  useEffect(() => {
    if (!pendingAsk || !ready) return;
    // The tracker store (store.js) holds the pending question as { text, at }.
    const ask = consumeAsk() as { text: string; at: number } | null;
    if (ask) window.dispatchEvent(new CustomEvent(EVENTS.sclacAsk, { detail: { text: ask.text } }));
  }, [pendingAsk, ready]);
  if (!ready) return null;
  return (
    <PanelContext.Provider value>
      {/* `ready` above means the manifest is loaded. */}
      <PersonaWorkspace manifest={active.manifest!} variant="panel" />
    </PanelContext.Provider>
  );
}

export default function AskPanel() {
  const { panelOpen: chosen } = useKpiState();
  const [sheet, setSheet] = useState(false);
  const isDesktop = useMedia('(min-width: 1024px)');
  // Open by default from 1280px; between 1024 and 1280 the screens need the room, so it starts as the rail.
  const isWide = useMedia('(min-width: 1280px)');
  const panelOpen = chosen ?? isWide;
  // The tracker's strip asked a question on a phone: the sheet opens for it.
  const { askSheet } = useTrackerState();
  const sheetOpen = sheet || askSheet;
  const closeSheet = () => {
    setSheet(false);
    closeAskSheet();
  };
  return (
    <>
      <ViewFollower />
      {isDesktop ? (
        panelOpen ? (
          <aside aria-label="Ask AI" className="flex h-full w-[380px] flex-shrink-0 flex-col border-l border-border-subtle bg-surface">
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5">
              <h2 className="flex items-center gap-1.5 text-[13px] font-bold text-brand">
                <MessageSquare className="h-4 w-4" aria-hidden="true" /> Ask AI
              </h2>
              <button type="button" onClick={() => setPanelOpen(false)} aria-label="Collapse Ask AI" className="rounded-md p-1 text-text-muted hover:bg-surface-2 hover:text-text">
                <PanelRightClose className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex min-h-0 flex-1">
              <Conversation />
            </div>
          </aside>
        ) : (
          <div className="flex h-full flex-shrink-0 flex-col items-center border-l border-border-subtle bg-surface px-1.5 py-3">
            <button type="button" onClick={() => setPanelOpen(true)} aria-label="Open Ask AI" className="flex flex-col items-center gap-1 rounded-lg p-1.5 text-brand hover:bg-brand/10">
              <PanelRightOpen className="h-4 w-4" aria-hidden="true" />
              <span className="text-[10px] font-bold [writing-mode:vertical-rl]">Ask AI</span>
            </button>
          </div>
        )
      ) : (
        <>
          <button
            type="button"
            onClick={() => setSheet(true)}
            className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2.5 text-[13px] font-semibold text-white shadow-lg"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" /> Ask AI
          </button>
          {sheetOpen && (
            <div role="dialog" aria-modal="true" aria-label="Ask AI" className="fixed inset-0 z-[70] flex flex-col bg-surface">
              <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5">
                <h2 className="text-[14px] font-bold text-brand">Ask AI</h2>
                <button type="button" onClick={closeSheet} aria-label="Close Ask AI" className="rounded-md p-1 text-text-muted hover:bg-surface-2">
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex min-h-0 flex-1">
                <Conversation />
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}

/** The panel sits beside the page from the lg breakpoint (1024px); below it, a sheet. */
function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}
