import { useState } from 'react';

// Editorial photo panel for a presentation deck, with a graceful fallback.
// Attempts the supplied image; if there is none, or it cannot load (offline /
// CSP), it draws `fallback` — by default a duotone of the tenant's brand — so
// the slide always reads as designed, never broken. A deck whose photography
// is not licensed yet ships with no `src`; the designer points `src` at the
// brand-kit originals when they arrive and nothing else has to change. Used by
// the CEO and CRO board decks.
export interface DeckPhotoProps {
  className?: string;
  /** The photograph; absent (or failing to load), the fallback is drawn. */
  src?: string;
  alt: string;
  caption?: string;
  /** Class for the caption. */
  capClass?: string;
  /** CSS background drawn in place of the photo. */
  fallback?: string;
}

const BRAND_DUOTONE = 'linear-gradient(135deg,#0A4A80 0%,var(--color-brand) 55%,var(--color-text) 100%)';

export default function DeckPhoto({ className, src, alt, caption, capClass, fallback = BRAND_DUOTONE }: DeckPhotoProps) {
  const [failed, setFailed] = useState(!src);
  return (
    <div
      className={className}
      style={failed ? { background: fallback } : undefined}
      role={failed ? 'img' : undefined}
      aria-label={failed ? alt : undefined}
    >
      {!failed && <img src={src} alt={alt} onError={() => setFailed(true)} />}
      {caption ? <span className={capClass}>{caption}</span> : null}
    </div>
  );
}
