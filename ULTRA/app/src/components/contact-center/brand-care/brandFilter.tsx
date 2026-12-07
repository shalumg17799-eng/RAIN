// @ultra-shell: binds the header's brand filter (shell state) to Newfold's cards, which take it as a prop.
/**
 * Newfold's brand filter (the selector in the header) applied to its cards.
 *
 * The filter is shell state, so the container reads it and the cards take it as
 * a prop (standard rule 5: panels and cards do not read context). Same names as
 * the cards they wrap.
 */
import type { ComponentProps } from 'react';
import { useBrandFocus } from '@/context/BrandFocusContext';
import NewfoldBrandSignalsCard from '@/components/contact-center/brand-care/BrandSignals';
import BrandRollupTableCard from '@/components/contact-center/brand-care/director/BrandRollupTable';

export function BrandSignals(props: ComponentProps<typeof NewfoldBrandSignalsCard>) {
  const { brand } = useBrandFocus();
  return <NewfoldBrandSignalsCard {...props} brand={brand} />;
}

export function BrandRollupTable(props: ComponentProps<typeof BrandRollupTableCard>) {
  const { brand } = useBrandFocus();
  return <BrandRollupTableCard {...props} brand={brand} />;
}
