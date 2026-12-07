/** One scripted turn, as each MDH persona's script writes it. */
import type { CapabilityId } from '@core/types';

export interface MdhFlow {
  user_query?: string;
  ai_message: string;
  data_sources_used: string[];
  suggested_chips: string[];
  confidence: number;
  capability: CapabilityId;
}
