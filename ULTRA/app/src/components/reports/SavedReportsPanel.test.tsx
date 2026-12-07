/**
 * The "My reports" list: its empty state, a saved report's draft/sent states,
 * click-to-edit fields that write back to the persona-keyed store, delete,
 * and that one persona never sees another's reports.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import SavedReportsPanel from './SavedReportsPanel';
import type { SavedReport } from './SavedReportsPanel';
import { resetReportsState, saveReport, reportsFor } from './reportsState';

const PERSONA = 'author';
const report = {
  key: 'manager-report',
  subject: 'Survey findings for the program manager',
  headline: 'Satisfaction rose four points after the redesign.',
  headlineLabel: 'Key finding',
  methodology: 'Based on 1,204 cleaned responses.',
  author: 'Survey Author',
  savedAt: 'Mar 4, 10:20',
  sendLabel: 'Send to manager',
};

function save(overrides = {}) {
  let id: string | undefined;
  act(() => {
    id = saveReport(PERSONA, { ...report, ...overrides });
  });
  return id;
}

beforeEach(() => {
  act(() => resetReportsState());
});

describe('SavedReportsPanel', () => {
  it('says there is nothing saved yet, with the hint it was given', () => {
    render(<SavedReportsPanel personaId={PERSONA} emptyHint="Use “Save to my reports” in the chat." />);
    expect(screen.getByText('No saved reports yet')).toBeInTheDocument();
    expect(screen.getByText('Use “Save to my reports” in the chat.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('lists a saved report as a draft with its subject, headline and time', () => {
    save();
    render(<SavedReportsPanel personaId={PERSONA} emptyHint="" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Draft')).toBeInTheDocument();
    expect(screen.getByText(report.subject)).toBeInTheDocument();
    expect(screen.getByText(report.headline)).toBeInTheDocument();
    expect(screen.getByText(report.savedAt)).toBeInTheDocument();
    // Closed until asked: the editor and methodology are not drawn yet.
    expect(screen.queryByText(report.methodology)).toBeNull();
  });

  it('saving under the same key refreshes the draft rather than adding a second', () => {
    save();
    save({ headline: 'Satisfaction rose five points.' });
    render(<SavedReportsPanel personaId={PERSONA} emptyHint="" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Satisfaction rose five points.')).toBeInTheDocument();
  });

  it("does not show another persona's reports", () => {
    save();
    render(<SavedReportsPanel personaId="administrator" emptyHint="" />);
    expect(screen.getByText('No saved reports yet')).toBeInTheDocument();
  });

  it('Edit opens the fields and methodology; Close folds them away', () => {
    save();
    render(<SavedReportsPanel personaId={PERSONA} emptyHint="" />);
    const edit = screen.getByRole('button', { name: 'Edit' });
    expect(edit).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(edit);
    expect(screen.getByRole('button', { name: 'Close' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Key finding')).toBeInTheDocument();
    expect(screen.getByText(report.methodology)).toBeInTheDocument();
    expect(screen.getByText('Saved by')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText(report.methodology)).toBeNull();
  });

  it('an edited subject is saved on Enter and shows in the list', () => {
    const id = save();
    render(<SavedReportsPanel personaId={PERSONA} emptyHint="" />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: /edit subject/i }));
    const input = screen.getByRole('textbox', { name: 'Subject' });
    fireEvent.change(input, { target: { value: '  Findings for the board  ' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(reportsFor(PERSONA).find((r: SavedReport) => r.id === id).subject).toBe('Findings for the board');
    expect(screen.queryByRole('textbox', { name: 'Subject' })).toBeNull();
    expect(screen.getAllByText('Findings for the board').length).toBeGreaterThan(0);
  });

  it('a blank edit is discarded, and Escape cancels without saving', () => {
    const id = save();
    render(<SavedReportsPanel personaId={PERSONA} emptyHint="" />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    fireEvent.click(screen.getByRole('button', { name: /edit subject/i }));
    const subject = screen.getByRole('textbox', { name: 'Subject' });
    fireEvent.change(subject, { target: { value: '   ' } });
    fireEvent.blur(subject);
    expect(reportsFor(PERSONA).find((r: SavedReport) => r.id === id).subject).toBe(report.subject);

    fireEvent.click(screen.getByRole('button', { name: /edit key finding/i }));
    const headline = screen.getByRole('textbox', { name: 'Key finding' });
    expect(headline.tagName).toBe('TEXTAREA');
    fireEvent.change(headline, { target: { value: 'Something else' } });
    fireEvent.keyDown(headline, { key: 'Escape' });
    expect(screen.queryByRole('textbox', { name: 'Key finding' })).toBeNull();
    expect(reportsFor(PERSONA).find((r: SavedReport) => r.id === id).headline).toBe(report.headline);
  });

  it('Send marks the report sent: the pill changes, the button goes, the audit row says Sent', () => {
    save();
    render(<SavedReportsPanel personaId={PERSONA} emptyHint="" />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send to manager' }));
    expect(screen.getByText('Sent')).toBeInTheDocument();
    expect(screen.queryByText('Draft')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Send to manager' })).toBeNull();
    expect(screen.getByText('Sent by')).toBeInTheDocument();
  });

  it('Delete removes the report and returns to the empty state', () => {
    save();
    render(<SavedReportsPanel personaId={PERSONA} emptyHint="Nothing here." />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(reportsFor(PERSONA)).toHaveLength(0);
    expect(screen.getByText('No saved reports yet')).toBeInTheDocument();
  });

  it('lists the newest report first', () => {
    save({ key: 'first', subject: 'Older report' });
    save({ key: 'second', subject: 'Newer report' });
    render(<SavedReportsPanel personaId={PERSONA} emptyHint="" />);
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Newer report');
    expect(items[1]).toHaveTextContent('Older report');
  });
});
