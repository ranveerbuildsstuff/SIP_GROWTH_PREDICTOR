import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DiscoveryPage from '../DiscoveryPage';

describe('DiscoveryPage Component (Part 1 AI Discovery Engine)', () => {
  it('renders top title, subtitle, and high-level summary KPI cards', () => {
    render(<DiscoveryPage />);

    expect(
      screen.getByRole('heading', { name: 'Part 1 — AI Discovery Engine' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('70').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(/Binary Pause Turns into Silent 12-Month Permanent Lapse/i).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('M7–M12')).toBeInTheDocument();
    expect(screen.getByText(/3\.91/)).toBeInTheDocument();
  });

  it('renders the 4 multi-dimensional filter dropdowns and search input', () => {
    render(<DiscoveryPage />);

    expect(screen.getByLabelText('Source Channel')).toBeInTheDocument();
    expect(screen.getByLabelText('Tenure Cohort')).toBeInTheDocument();
    expect(screen.getByLabelText('User Segment')).toBeInTheDocument();
    expect(screen.getByLabelText('Intent Signal')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Search feedback text, author handle, or external workaround/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/70 of 70 matching/i)).toBeInTheDocument();
  });

  it('renders the Quantified Opportunity Comparison Table with calculated rankings', () => {
    render(<DiscoveryPage />);

    expect(
      screen.getByText('Quantified Opportunity Comparison Table'),
    ).toBeInTheDocument();

    const tables = screen.getAllByRole('table');
    const table = tables[0];
    expect(table).toBeDefined();
    if (!table) throw new Error('Table not found');

    expect(
      within(table).getByText('Bank NACH Auto-Debit Bounce Penalty Fear'),
    ).toBeInTheDocument();
    expect(
      within(table).getByText('Binary Pause Turns into Silent 12-Month Permanent Lapse'),
    ).toBeInTheDocument();
    expect(within(table).getByText('#1')).toBeInTheDocument();
    expect(within(table).getByText('#2')).toBeInTheDocument();
  });

  it('renders the Segment × Friction Distribution Matrix heatmap table', () => {
    render(<DiscoveryPage />);

    expect(
      screen.getByText('Segment × Friction Distribution Matrix'),
    ).toBeInTheDocument();
    expect(screen.getByText('Young Salaried')).toBeInTheDocument();
    expect(screen.getByText('Irregular / Gig')).toBeInTheDocument();
    expect(screen.getByText('Student')).toBeInTheDocument();
    expect(screen.getByText('Family Novice')).toBeInTheDocument();
  });

  it('dynamically filters items and recalculates opportunities when a filter is changed', async () => {
    const user = userEvent.setup();
    render(<DiscoveryPage />);

    const sourceSelect = screen.getByLabelText('Source Channel');
    await user.selectOptions(sourceSelect, 'reddit');

    expect(screen.getByText(/16 of 70 matching/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reset Filters/i })).toBeInTheDocument();

    // Reset filters
    await user.click(screen.getByRole('button', { name: /Reset Filters/i }));
    expect(screen.getByText(/70 of 70 matching/i)).toBeInTheDocument();
  });

  it('filters corpus items dynamically when typing in search input', async () => {
    const user = userEvent.setup();
    render(<DiscoveryPage />);

    const searchInput = screen.getByPlaceholderText(
      /Search feedback text, author handle, or external workaround/i,
    );
    await user.type(searchInput, 'HDFC');

    // Matching count should reduce
    expect(screen.queryByText(/70 of 70 matching/i)).not.toBeInTheDocument();
    expect(screen.getByText(/matching/i)).toBeInTheDocument();
  });

  it('switches to Grounded Evidence Corpus tab and renders feedback cards', async () => {
    const user = userEvent.setup();
    render(<DiscoveryPage />);

    const corpusTabBtn = screen.getByRole('tab', { name: /Grounded Evidence Corpus/i });
    await user.click(corpusTabBtn);

    expect(
      screen.getByText(/Showing 70 grounded feedback records matching current criteria/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/100% Anonymized \(AMFI\/SEBI Compliance\)/i),
    ).toBeInTheDocument();
  });

  it('switches to 9 PM Discovery Findings tab and displays all 9 findings', async () => {
    const user = userEvent.setup();
    render(<DiscoveryPage />);

    const findingsTabBtn = screen.getByRole('tab', { name: /9 PM Discovery Findings/i });
    await user.click(findingsTabBtn);

    expect(
      screen.getByRole('heading', { name: 'The 9 Foundational PM Discovery Questions' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Question 1')).toBeInTheDocument();
    expect(screen.getByText('Question 2')).toBeInTheDocument();
    expect(screen.getByText('Question 3')).toBeInTheDocument();
    expect(screen.getByText('Question 4')).toBeInTheDocument();
    expect(screen.getByText('Question 5')).toBeInTheDocument();
    expect(screen.getByText('Question 6')).toBeInTheDocument();
    expect(screen.getByText('Question 7')).toBeInTheDocument();
    expect(screen.getByText('Question 8')).toBeInTheDocument();
    expect(screen.getByText('Question 9')).toBeInTheDocument();
  });

  it('opens Live Review Analyzer drawer, runs classification, toggles JSON, and closes', async () => {
    const user = userEvent.setup();
    render(<DiscoveryPage />);

    const openBtn = screen.getByRole('button', { name: /Live Review Analyzer/i });
    await user.click(openBtn);

    const drawer = screen.getByRole('dialog', { name: 'Live Feedback Analyzer' });
    expect(drawer).toBeInTheDocument();

    // Verify sample review prompt chips
    const sampleChip = within(drawer).getByRole('button', {
      name: 'Binary Pause Habit Break',
    });
    await user.click(sampleChip);

    // Verify textarea populated
    const textarea = within(drawer).getByLabelText(
      'Unstructured Review or Social Thread Text',
    );
    expect(textarea).toHaveValue(
      'I had unexpected bike repair expenses this month, so I paused my SIP. But Groww gives no option to just pay 100 rupees. Once paused, I know I will forget to resume next month.',
    );

    // Run classification
    const classifyBtn = within(drawer).getByRole('button', {
      name: /Run AI Classification/i,
    });
    await user.click(classifyBtn);

    // Classification result should be visible
    expect(
      within(drawer).getByText('Classified Friction Theme'),
    ).toBeInTheDocument();

    // Toggle JSON view
    const toggleJsonBtn = within(drawer).getByRole('button', { name: /Raw JSON/i });
    await user.click(toggleJsonBtn);
    expect(within(drawer).getByText(/"classifiedTheme"/i)).toBeInTheDocument();

    // Close drawer
    const closeBtn = within(drawer).getByRole('button', {
      name: 'Close Live Feedback Analyzer',
    });
    await user.click(closeBtn);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

