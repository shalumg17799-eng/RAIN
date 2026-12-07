import type { ReactNode } from 'react';

/**
 * Layout blocks SCLAC's answers use around their cards in the chat column, as
 * contract types (`sclac.card_block`, `sclac.follow_up`, `sclac.stack`): a
 * block per card, a spaced follow-up under a drafted action, and a stack of
 * several cards. The spacing is decided here, never sent in the data.
 */

export interface CardBlockProps {
  children?: ReactNode;
}

/** One answer card's block. */
export function CardBlock({ children }: CardBlockProps) {
  return <div>{children}</div>;
}

export interface FollowUpProps {
  children?: ReactNode;
}

/** A card that follows a drafted action (the theme spike, the audit trail). */
export function FollowUp({ children }: FollowUpProps) {
  return <div className="mt-3">{children}</div>;
}

export interface StackProps {
  children?: ReactNode;
}

/** Several cards under one answer. */
export function Stack({ children }: StackProps) {
  return <div className="space-y-3">{children}</div>;
}
