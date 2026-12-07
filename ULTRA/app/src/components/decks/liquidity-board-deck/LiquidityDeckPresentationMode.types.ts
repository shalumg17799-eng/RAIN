/** Types for the USSFCU board deck's presentation mode (LiquidityDeckPresentationMode.tsx). */
import type { LineageFigure } from '@/components/presentation/LineageFlowCard';
import type { BoardTrust } from '@/components/leadership/liquidity-watch/BoardTrustStrip';

export interface LiquidityDeckPresentationModeProps {
  onClose?: () => void;
  pres: typeof import('@/data/ussfcu/ceo/presentation.json');
  lineage: { figures: LineageFigure[] };
  narration: typeof import('@/data/ussfcu/ceo/presentationNarration.json');
  trust: BoardTrust;
}

/** A scripted answer, as presentationChat's resolver shapes it. */
export interface ChatAnswer {
  a: string;
  sources?: string[];
  confidence?: number;
  followups?: string[];
  action?: string | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  sources?: string[];
  confidence?: number;
}
