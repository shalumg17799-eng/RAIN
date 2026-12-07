/** Declarations split out of PackageCards.jsx to keep it under 400 lines; behaviour unchanged. */
import { fireChip } from '@/components/common/fireChip';
import { CHIPS, assetUrl } from '@/data/md-comptroller/_shared/story';
import { reach } from '@/components/tax-agency/shared/demoState';

/** Run the chip so the conversation moves too; fall back to the store when the chip isn't on screen. */
export function acceptRewrite() {
  if (!fireChip(CHIPS.rewrite)) reach('rewriteAccepted');
}

/** Close the preview, then run the chip so the conversation moves too; fall back to the store. */
export function closeThenAccept(onClose) {
  onClose();
  setTimeout(() => {
    if (!fireChip(CHIPS.rewrite)) reach('rewriteAccepted');
  }, 80);
}

/** A PDF page fitted to the frame's width, so a one-page document reads without zooming. */
export const fitWidth = (file) => (file.endsWith('.pdf') ? `${assetUrl(file)}#view=FitH&navpanes=0` : assetUrl(file));
