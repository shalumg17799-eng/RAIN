import { useState, useEffect, useRef, useCallback, useMemo, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import './presentation.css';
import { SLIDE_IDS, type Briefing, type SlideId } from '@/data/sclac/kpi/briefing';
import type { DeckPersona } from '@/data/sclac/kpi/measures';
import DeckLineageOverlay from '@/components/presentation/DeckLineageOverlay';
import PresentationChatSheet, { type DeckChatMessage } from './CourtDeckChatSheet';
import ClosingModal from './CourtDeckClosingModal';
import { makeChatResolver } from './presentationChat';
import { DeckContext, makeDeckValue } from './deckContext';
import useNarration from './useNarration';
import { random } from '@core/clock';
import { NS, RALEWAY, STAGE_W, STAGE_H, DUR } from './PresentationMode.lib';
import type { SlideProps } from './slides/slideParts';
 // fallback auto-advance duration per slide (ms) when audio is off

let chatMsgSeq = 0;
const nextChatId = () => `pmc-${++chatMsgSeq}`;

/** A scripted answer from the briefing's chat bank (presentationChat.js shapes it). */
interface DeckAnswer {
  id: string;
  q: string;
  a: string;
  sources?: string[];
  confidence?: number;
  followups?: string[];
  action?: 'lineage' | null;
}

/** What `makeChatResolver` (untyped JS) returns, as the deck uses it. */
interface DeckChatResolver {
  slideIdForIndex: (idx: number) => SlideId;
  greeting: () => string;
  suggestionsFor: (slideId: SlideId) => string[];
  findById: (id: string) => DeckAnswer | null;
  resolve: (text: string, slideId: SlideId) => DeckAnswer;
}

/** A window event from a slide; `detail` carries what it opens on. */
type DeckEvent<T> = Event & { detail?: T };

export interface PresentationModeProps {
  onClose?: () => void;
  slides: ComponentType<SlideProps>[];
  briefing: Briefing;
  persona: DeckPersona;
}

/**
 * The SCLAC Executive Briefing: a full-screen, SET-ready deck (Oct 23 review:
 * "make that the last turn", the U.S. Senate CEO pattern). Forked from the
 * ESFCU deck shell: the fixed 1280x720 stage and its scaling, keyboard and
 * dot navigation, Play with narration, the transcript, "Ask AI about this
 * briefing", the source trace, the closing panel on the next steps, and the
 * long-form report saved through the print dialog. Portaled to <body> so it
 * covers the app shell.
 *
 * Everything it shows comes from `executiveBriefing(p)`, built from the same
 * selectors as the screens; the slides read it through the deck context.
 */
export default function PresentationMode({ onClose, slides, briefing, persona }: PresentationModeProps) {
  const SLIDES = slides;
  const N = SLIDES.length;
  const pres = briefing;
  const eventNamespace = NS;
  const chat = useMemo<DeckChatResolver>(() => makeChatResolver(briefing.chat, SLIDE_IDS), [briefing]);
  // Slide interactions (ask-about, open-step, open-lineage) and the briefing
  // itself reach the slides through the deck context.
  const deckValue = useMemo(() => makeDeckValue(NS, briefing), [briefing]);
  const { resolve, findById, suggestionsFor, greeting, slideIdForIndex } = chat;
  // Speaker notes for the current slide (mirrors slideIdForIndex).
  const narrationForIndex = useCallback((i: number) => briefing.narration[slideIdForIndex(i)] || '', [briefing, slideIdForIndex]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..100 for the current slide
  const [scale, setScale] = useState(1);
  const [lineageOpen, setLineageOpen] = useState(false);
  const [lineageId, setLineageId] = useState<string | null>(null);
  // Audio briefing (narration) on/off; off from the start where the browser can play neither the voiceover nor its own voice.
  const [audioOn, setAudioOn] = useState(() => typeof window !== 'undefined' && (typeof Audio !== 'undefined' || 'speechSynthesis' in window));

  const narr = useNarration({ persona });

  // Raleway, the approved SET deck's typeface, loaded once on first open.
  useEffect(() => {
    if (document.querySelector('link[data-sclac-raleway]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = RALEWAY;
    l.dataset.sclacRaleway = 'true';
    document.head.appendChild(l);
  }, []);

  // Presentation Mode chat (scripted). Conversation state lives here so history
  // persists across slide navigation and sheet open/close.
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<DeckChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [chatChips, setChatChips] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [closingOpen, setClosingOpen] = useState(false);
  const [closingStep, setClosingStep] = useState(0);
  // Spec §15a names a Transcript control in the bottom bar. It was missing, and
  // the speaker notes it should show were already loaded — they only ever went
  // to the TTS engine, never to the screen. That left the briefing's spoken
  // content unavailable to anyone who cannot or would rather not listen.
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  // Long-form report view (the Download PDF leave-behind).
  const [reportOpen, setReportOpen] = useState(false);
  const [reportScale, setReportScale] = useState(1);

  const stagewrapRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const progRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const idxRef = useRef(0);
  const chatOpenRef = useRef(false);
  const chatGenRef = useRef(0);
  const openChatRef = useRef<((seed?: string) => void) | null>(null);
  const playingRef = useRef(false);
  const audioOnRef = useRef(true);
  // `go` is defined below but the narration callback closes over it, so it is
  // reached through a ref; `autoAdvancedRef` tells the slide-change effect that
  // the deck moved itself and narration should continue rather than stop.
  const goRef = useRef<((i: number) => void) | null>(null);
  const autoAdvancedRef = useRef(false);

  useEffect(() => { playingRef.current = playing; }, [playing]);
  useEffect(() => { audioOnRef.current = audioOn; }, [audioOn]);

  const slideId = slideIdForIndex(idx);

  // Clamp (no wrapping) so advancing past the last slide never loops to slide 1.
  // Every move between slides goes through here. A manual move stops the
  // briefing (narration never auto-plays on a click); an auto-advance keeps it
  // running, and the slide-change effect starts the next slide's narration.
  // With the chat open, its suggested questions follow the slide.
  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(N - 1, i));
    setIdx(n);
    progRef.current = 0;
    setProgress(0);
    if (chatOpenRef.current) setChatChips(suggestionsFor(slideIdForIndex(n)));
    if (!autoAdvancedRef.current) { narr.cancel(); setPlaying(false); }
  }, [N, narr, suggestionsFor, slideIdForIndex]);

  // The Leadership Next Steps (final) slide ends in the closing modal.
  const openClosing = useCallback((step = 0) => {
    narr.cancel();
    setChatOpen(false);
    setLineageOpen(false);
    setPlaying(false);
    setClosingStep(step);
    setClosingOpen(true);
  }, [narr]);

  // Next on the last slide opens the closing modal instead of wrapping.
  const next = useCallback(() => {
    if (idx >= N - 1) openClosing(0);
    else go(idx + 1);
  }, [go, idx, N, openClosing]);
  const prev = useCallback(() => go(idx - 1), [go, idx]);

  // Narrate the current slide's highlights on demand. When it ends it simply
  // stops on the same slide — no auto-advance. The CEO drives navigation, and
  // audio only plays when Play is clicked for a given slide.
  const speakSlide = useCallback((i: number) => {
    if (!audioOnRef.current || !narr.supported) return;
    progRef.current = 0;
    setProgress(0);
    narr.speak(slideIdForIndex(i), narrationForIndex(i), {
      nextSlideId: i + 1 < N ? slideIdForIndex(i + 1) : undefined,
      nextText: i + 1 < N ? narrationForIndex(i + 1) : undefined,
      onProgress: (p: number) => setProgress(Math.round(p * 100)),
      // Spec §15a: "A play control auto-advances with a progress bar." Narration
      // end is the cue — the deck moves on and keeps speaking until the last
      // slide, where it stops rather than looping.
      onEnd: () => {
        if (!playingRef.current) return;
        if (idxRef.current >= N - 1) { setPlaying(false); return; }
        goRef.current?.(idxRef.current + 1);
      },
    });
  }, [narr, N, narrationForIndex, slideIdForIndex]);

  // The deck moving itself: no stop, and the next slide's narration starts at once.
  const autoAdvance = useCallback((i: number) => {
    autoAdvancedRef.current = true;
    go(i);
    autoAdvancedRef.current = false;
    if (playingRef.current) speakSlide(Math.max(0, Math.min(N - 1, i)));
  }, [go, speakSlide, N]);
  useEffect(() => { goRef.current = autoAdvance; }, [autoAdvance]);

  // Scale the fixed 1280x720 stage to fit the letterbox (viewport minus chrome).
  useEffect(() => {
    function fit() {
      const el = stagewrapRef.current;
      if (!el) return;
      const f = Math.min((el.clientWidth - 32) / STAGE_W, (el.clientHeight - 16) / STAGE_H);
      setScale(f > 0 ? f : 1);
      // The report stacks slides vertically, so it is width-constrained only.
      // Capped at 1 so the leave-behind never renders larger than designed.
      const r = Math.min(1, (el.clientWidth - 48) / STAGE_W);
      setReportScale(r > 0 ? r : 1);
    }
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [reportOpen]);

  // Focus moves into the deck when it opens and back to where it was when it
  // closes; Tab stays inside it (a modal dialog).
  useEffect(() => {
    const before = document.activeElement;
    rootRef.current?.focus();
    return () => { if (before instanceof HTMLElement && document.contains(before)) before.focus(); };
  }, []);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const trapTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const items = [...root.querySelectorAll<HTMLElement>('button:not([disabled]):not([tabindex="-1"]), input, [tabindex="0"]')].filter((el) => el.offsetParent !== null && !el.closest('[aria-hidden="true"]'));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === root)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    root.addEventListener('keydown', trapTab);
    return () => root.removeEventListener('keydown', trapTab);
  }, []);

  // Lock background scroll while the deck is open.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prevOverflow; };
  }, []);

  // Keyboard navigation. While the closing modal is open it owns the keyboard
  // (its own capture-phase Escape), so the deck ignores keys to avoid navigating
  // the slide behind it.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // A slide element (a card that opens its trace or step) already handled the key.
      if (closingOpen || e.defaultPrevented) return;
      // In the long-form report there are no slides to step through, and Escape
      // should return to the deck rather than dump the CEO out of the briefing.
      if (reportOpen) {
        if (e.key === 'Escape') { e.preventDefault(); setReportOpen(false); }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { prev(); }
      else if (e.key === 'Escape') { if (transcriptOpen) setTranscriptOpen(false); else onClose?.(); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, onClose, closingOpen, reportOpen, transcriptOpen]);

  // Open the lineage overlay from the Assurance slide's Lineage-on-Demand widget.
  // Lineage and chat are mutually exclusive — one contextual surface at a time.
  useEffect(() => {
    const open = (e: DeckEvent<{ id?: string }>) => { narr.cancel(); setPlaying(false); setChatOpen(false); setLineageId(e.detail?.id ?? null); setLineageOpen(true); };
    window.addEventListener(`${eventNamespace}:open-lineage`, open);
    return () => window.removeEventListener(`${eventNamespace}:open-lineage`, open);
  }, [narr, eventNamespace]);

  // Keep a live chat-open flag for `go`.
  useEffect(() => { chatOpenRef.current = chatOpen; }, [chatOpen]);

  // Open the chat sheet from an interactive slide element (seeded question).
  useEffect(() => {
    const h = (e: DeckEvent<{ seed?: string }>) => openChatRef.current?.(e.detail?.seed);
    window.addEventListener(`${eventNamespace}:open-chat`, h);
    return () => window.removeEventListener(`${eventNamespace}:open-chat`, h);
  }, [eventNamespace]);

  // Open the step-detail modal from the final slide's next-step cards.
  useEffect(() => {
    const h = (e: DeckEvent<{ step?: number }>) => { narr.cancel(); setChatOpen(false); setLineageOpen(false); setPlaying(false); setClosingStep(e.detail?.step ?? 0); setClosingOpen(true); };
    window.addEventListener(`${eventNamespace}:open-closing`, h);
    return () => window.removeEventListener(`${eventNamespace}:open-closing`, h);
  }, [narr, eventNamespace]);

  // Fallback auto-advance (fixed 7s wall-clock) — only when audio narration is
  // off or unsupported. When audio is on, narration end drives the advance.
  useEffect(() => {
    if (!playing) return undefined;
    if (audioOn && narr.supported) return undefined;
    timerRef.current = setInterval(() => {
      progRef.current += 100;
      setProgress(Math.min(100, (progRef.current / DUR) * 100));
      if (progRef.current >= DUR) {
        // Same contract as the narration path, for when TTS is unavailable.
        if (idxRef.current >= N - 1) setPlaying(false);
        else { progRef.current = 0; goRef.current?.(idxRef.current + 1); }
      }
    }, 100);
    return () => clearInterval(timerRef.current ?? undefined);
  }, [playing, N, audioOn, narr.supported]);

  // Keep a live idx for handlers fired from window events.
  useEffect(() => { idxRef.current = idx; }, [idx]);

  // The briefing does NOT auto-start — it begins only when the CEO clicks Play.
  // Just disable audio if TTS is unavailable, and cancel narration on unmount.
  useEffect(() => () => narr.cancel(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // Pause narration when the tab is hidden; resume if still playing on return.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) narr.pause();
      else if (playingRef.current && audioOnRef.current) narr.resume();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [narr]);

  const togglePlay = () => {
    if (playing) {
      narr.pause();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    playingRef.current = true;
    if (audioOnRef.current && narr.supported) {
      if (narr.isPaused()) narr.resume();
      else speakSlide(idx);
    } else {
      progRef.current = 0;
      setProgress(0);
    }
  };

  // Silence/enable the audio briefing without stopping the deck.
  const toggleAudio = () => {
    setAudioOn((on) => {
      const next = !on;
      audioOnRef.current = next;
      if (!next) {
        narr.cancel();
        progRef.current = 0;
        setProgress(0);
      } else if (playingRef.current) {
        speakSlide(idxRef.current);
      }
      return next;
    });
  };

  // Download PDF → the long-form leave-behind: every slide, the same design,
  // laid out as one scrolling page in the deck's `printmode` scope, then handed
  // to the browser's print dialog (Save as PDF). Same data, no new dependency.
  const openReport = () => {
    narr.cancel();
    setPlaying(false);
    setChatOpen(false);
    setLineageOpen(false);
    setClosingOpen(false);
    setReportOpen(true);
  };

  const printReport = () => {
    // Let the report layout paint before the print dialog snapshots it.
    window.requestAnimationFrame(() => window.setTimeout(() => window.print(), 60));
  };

  // ─── Scripted chat ───────────────────────────────────────────────
  // Push the user question, simulate "thinking", then push the scripted answer
  // and its follow-up chips. Generation-guard drops stale timeouts.
  const deliver = (userText: string, ans: DeckAnswer) => {
    const gen = ++chatGenRef.current;
    setChatMessages((prev) => [...prev, { id: nextChatId(), role: 'user', text: userText }]);
    setIsTyping(true);
    setChatChips([]);
    setTimeout(() => {
      if (gen !== chatGenRef.current) return;
      setIsTyping(false);
      setChatMessages((prev) => [...prev, { id: nextChatId(), role: 'ai', text: ans.a, sources: ans.sources, confidence: ans.confidence }]);
      setChatChips(ans.followups || []);
      if (ans.action === 'lineage') { setChatOpen(false); setLineageId(null); setLineageOpen(true); }
    }, 1100 + random() * 600);
  };

  const sendAsk = (text: string) => {
    const t = (text || '').trim();
    if (!t) return;
    deliver(t, resolve(t, slideIdForIndex(idxRef.current)));
  };

  const seedAsk = (id: string) => {
    const q = findById(id);
    if (q) deliver(q.q, q);
  };

  const openChat = (seed?: string) => {
    narr.cancel();
    setLineageOpen(false);
    setPlaying(false);
    setChatOpen(true);
    if (seed) { seedAsk(seed); return; }
    setChatMessages((prev) => (prev.length ? prev : [{ id: nextChatId(), role: 'ai', text: greeting() }]));
    setChatChips((prev) => (prev.length ? prev : suggestionsFor(slideIdForIndex(idxRef.current))));
  };
  // Window events reach the latest openChat through this ref, updated after each render.
  useEffect(() => { openChatRef.current = openChat; });

  const submitAsk = () => {
    const t = chatInput.trim();
    if (!t) return;
    narr.cancel();
    setLineageOpen(false);
    setPlaying(false);
    setChatOpen(true);
    sendAsk(t);
    setChatInput('');
  };

  const deck = (
    <div
      ref={rootRef}
      className={`sclac-pm-root${reportOpen ? ' printmode' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${pres.meta.eyebrow}: ${pres.meta.title}`}
      tabIndex={-1}
    >
      {/* The report's page size, only while the report is open: printing elsewhere is untouched. */}
      {reportOpen ? <style>{'@page { size: 1280px 720px; margin: 0; }'}</style> : null}
      {/* Header */}
      <div className="topbar">
        <div className="brand">
          <span className="hlogo"><img src="/logos/sclac-seal.png" alt="Superior Court of California, County of Los Angeles" /></span>
          <span className="hsub">{pres.meta.eyebrow} · {pres.meta.title}</span>
        </div>
        <div className="topright">
          <span className="conf-line">{pres.meta.prepared}</span>
          <button type="button" className="pdfbtn" onClick={openReport} title="Open the long-form report to save as PDF">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>
            <span className="pdfbtn-label">Download PDF</span>
          </button>
          <button type="button" className="x" onClick={onClose} title="Exit to conversation" aria-label="Close briefing">&#10005;</button>
        </div>
      </div>

      {/* Long-form report bar — only in report mode, hidden when printing. */}
      {reportOpen ? (
        <div className="pm-reportbar">
          <span className="pm-reportbar-title">
            {pres.meta.reportTitle || 'Long-form report'}
            <span className="pm-reportbar-sub">{pres.meta.prepared}</span>
          </span>
          <span className="pm-reportbar-actions">
            <button type="button" className="pm-reportbar-print" onClick={printReport}>Save as PDF</button>
            <button type="button" className="pm-reportbar-back" onClick={() => setReportOpen(false)}>Back to the deck</button>
          </span>
        </div>
      ) : null}

      {/* Stage — one slide at a time in the deck, every slide stacked in the report. */}
      <div className="stagewrap" ref={stagewrapRef}>
        {reportOpen ? (
          <div
            className="pm-reportflow"
            style={{ width: STAGE_W * reportScale, height: STAGE_H * SLIDES.length * reportScale }}
          >
            <div className="stage" style={{ transform: `scale(${reportScale})`, transformOrigin: 'top left' }}>
              {SLIDES.map((Slide, i) => (
                <Slide key={i} active />
              ))}
            </div>
          </div>
        ) : (
          <div className="stage" style={{ transform: `scale(${scale})` }}>
            {SLIDES.map((Slide, i) => (
              <Slide key={i} active={i === idx} />
            ))}
          </div>
        )}
      </div>

      {/* Bottom control bar */}
      <div className="controls">
        <div className="progress"><div className="bar" style={{ width: `${progress}%` }} /></div>
        <button type="button" className="play" onClick={togglePlay} aria-label={playing ? 'Pause briefing' : 'Play briefing'}>
          {playing ? (
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>
        <button type="button" className="navbtn" onClick={prev} aria-label="Previous slide">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <button type="button" className="navbtn" onClick={next} aria-label="Next slide">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <button type="button" className={`navbtn audiobtn${audioOn ? ' on' : ''}`} onClick={toggleAudio} aria-label={audioOn ? 'Mute audio briefing' : 'Play audio briefing'} title={audioOn ? 'Mute audio briefing' : 'Play audio briefing'}>
          {audioOn ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" /></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M22 9l-6 6M16 9l6 6" /></svg>
          )}
        </button>
        <button
          type="button"
          className={`navbtn transcriptbtn${transcriptOpen ? ' on' : ''}`}
          onClick={() => { setChatOpen(false); setLineageOpen(false); setTranscriptOpen((o) => !o); }}
          aria-pressed={transcriptOpen}
          aria-label={transcriptOpen ? 'Hide transcript' : 'Show transcript'}
          title="Transcript"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 10h16M4 14h10M4 18h7" /></svg>
        </button>
        <div className="askinput">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>
          <input
            type="text"
            value={chatInput}
            placeholder="Ask AI about this briefing…"
            aria-label="Ask AI about this briefing"
            onFocus={() => openChat()}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); submitAsk(); } }}
          />
          <button type="button" className="send" onClick={submitAsk} aria-label="Send question">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" /></svg>
          </button>
        </div>
        <div className="counter">
          <div className="dots">
            {SLIDES.map((_, i) => (
              <button key={i} type="button" className={`d${i === idx ? ' on' : ''}`} onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} />
            ))}
          </div>
          <div className="cnum">{idx + 1} / {N}</div>
        </div>
      </div>

      {/* Transcript — the spoken briefing as text, for the current slide and
          every other. Sibling of the scaled stage so it renders at full size. */}
      {transcriptOpen ? (
        <div className="pm-transcript" role="dialog" aria-label="Briefing transcript">
          <div className="pm-transcript-head">
            <span>Transcript — {pres.meta.eyebrow}</span>
            <button type="button" onClick={() => setTranscriptOpen(false)} aria-label="Close transcript">&#10005;</button>
          </div>
          <div className="pm-transcript-body">
            {SLIDES.map((_, i) => {
              const sid = slideIdForIndex(i);
              return (
                <button
                  key={sid}
                  type="button"
                  className={`pm-transcript-row${i === idx ? ' on' : ''}`}
                  onClick={() => { go(i); }}
                >
                  <span className="pm-transcript-n">{i + 1}</span>
                  <span className="pm-transcript-txt">{briefing.narration[sid]}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Lineage overlay — sibling of the scaled stage so it renders full-size. */}
      {/* Keyed so each opening starts on the figure it was opened for. */}
      <DeckLineageOverlay key={`${lineageOpen}-${lineageId}`} open={lineageOpen} onClose={() => setLineageOpen(false)} figures={briefing.lineage}
        initialId={lineageId}
        title="Where this number comes from"
        closeLabel="Close"
        okLabel="Traceable to its owner"
        showConfidence={false}
        dialogLabel="Where this number comes from"
      />

      {/* Ask-AI bottom sheet — sibling of the scaled stage, above the control bar. */}
      <PresentationChatSheet
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        slideId={slideId}
        messages={chatMessages}
        isTyping={isTyping}
        chips={chatChips}
        onChip={sendAsk}
      />

      {/* Step-detail modal — reached from the final slide's next-step cards.
          Dismissing returns to the slide; "Return to briefing home" exits the
          whole deck (onClose is the deck's own onClose). */}
      {/* Keyed so each opening starts on the clicked step, with nothing yet taken. */}
      <ClosingModal
        key={closingOpen ? `open-${closingStep}` : 'closed'}
        closing={pres.closing}
        open={closingOpen}
        stepIndex={closingStep}
        onDismiss={() => setClosingOpen(false)}
        onReturnHome={() => { setClosingOpen(false); onClose?.(); }}
        onDownload={openReport}
      />
    </div>
  );

  return createPortal(
    <DeckContext.Provider value={deckValue}>{deck}</DeckContext.Provider>,
    document.body,
  );
}
