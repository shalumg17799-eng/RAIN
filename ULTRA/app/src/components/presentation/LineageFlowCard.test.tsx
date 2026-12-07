/**
 * LineageFlowCard draws the figure it is asked for (or the first one), its
 * source-to-report chain in order, and opens the full trace on that same
 * figure; the trace lets the viewer switch figures and closes on Escape.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MotionGlobalConfig } from 'framer-motion';
import LineageFlowCard, { type LineageFigure, type LineageFlowCardProps } from './LineageFlowCard';

const figures: LineageFigure[] = [
  {
    id: 'net-worth',
    label: 'Net worth ratio',
    value: '10.8%',
    confidence: 94,
    source: 'Core ledger',
    asOf: 'Q3 close',
    chain: [
      { stage: 'Core', system: 'Core banking', note: 'Posted balances' },
      { stage: 'General Ledger', system: 'GL', note: 'Month-end close' },
      { stage: 'Brief', system: 'Board brief', note: 'Page 2' },
    ],
  },
  {
    id: 'delinquency',
    label: 'Delinquency',
    value: '0.92%',
    confidence: 64,
    source: 'Collections feed',
    asOf: 'Oct 31',
    chain: [
      { stage: 'Source', system: 'Collections', note: 'Daily extract' },
      { stage: 'Unmapped stage', system: 'Warehouse view' },
    ],
  },
];

const props: Omit<LineageFlowCardProps, 'figureId'> = {
  figures,
  traceLabel: 'Trace to source',
  traceTitle: 'Open the full lineage trace',
  traceableClassName: 'text-verified',
};

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true;
});

describe('LineageFlowCard', () => {
  it('draws the chosen figure: label, value, confidence, source and date', () => {
    render(<LineageFlowCard {...props} figureId="delinquency" />);
    expect(screen.getByText('Delinquency · source to report')).toBeInTheDocument();
    expect(screen.getByText('0.92%')).toBeInTheDocument();
    expect(screen.getByText('64% confidence')).toHaveStyle({ color: 'var(--color-conf-low)' });
    expect(screen.getByText('Source: Collections feed · as of Oct 31')).toBeInTheDocument();
    expect(screen.queryByText('10.8%')).toBeNull();
  });

  it('draws the chain in order, with an arrow between stages but not after the last', () => {
    const { container } = render(<LineageFlowCard {...props} figureId="net-worth" />);
    const systems = [...container.querySelectorAll('p.font-bold')].map((p) => p.textContent).filter((t) => t !== '10.8%');
    expect(systems).toEqual(['Core banking', 'GL', 'Board brief']);
    expect(container.querySelectorAll('.lucide-arrow-right')).toHaveLength(2);
    expect(screen.getByText('94% confidence')).toHaveStyle({ color: 'var(--color-conf-high)' });
  });

  it('an unknown figure id falls back to the first figure', () => {
    render(<LineageFlowCard {...props} figureId="no-such-figure" />);
    expect(screen.getByText('Net worth ratio · source to report')).toBeInTheDocument();
  });

  it('labels the trace button and applies the traceable colour', () => {
    render(<LineageFlowCard {...props} figureId="net-worth" />);
    expect(screen.getByRole('button', { name: /trace to source/i })).toHaveAttribute('title', 'Open the full lineage trace');
    expect(screen.getByText(/Traceable — board/)).toHaveClass('text-verified');
  });

  it('opens the full trace on the same figure, switches figures, and closes on Escape', () => {
    render(<LineageFlowCard {...props} figureId="delinquency" />);
    expect(screen.queryByText(/Lineage on Demand/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /trace to source/i }));

    const modal = screen.getByText(/Lineage on Demand/).closest('.max-w-3xl') as HTMLElement;
    expect(within(modal).getAllByText('0.92%').length).toBeGreaterThan(0);
    expect(within(modal).getByText('Warehouse view')).toBeInTheDocument();

    fireEvent.click(within(modal).getByRole('button', { name: /Net worth ratio/ }));
    expect(within(modal).getByText('Board brief')).toBeInTheDocument();
    expect(within(modal).queryByText('Warehouse view')).toBeNull();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText(/Lineage on Demand/)).toBeNull();
  });

  it('reopening the trace starts on the card figure again', () => {
    render(<LineageFlowCard {...props} figureId="delinquency" />);
    fireEvent.click(screen.getByRole('button', { name: /trace to source/i }));
    fireEvent.click(screen.getByRole('button', { name: /Net worth ratio/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Close lineage trace' }));
    fireEvent.click(screen.getByRole('button', { name: /trace to source/i }));
    const modal = screen.getByText(/Lineage on Demand/).closest('.max-w-3xl') as HTMLElement;
    expect(within(modal).getByText('Warehouse view')).toBeInTheDocument();
  });
});
