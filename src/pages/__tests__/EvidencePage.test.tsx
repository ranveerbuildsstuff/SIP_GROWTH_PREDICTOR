import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EvidencePage from '../EvidencePage';

describe('EvidencePage Component (Deliverable — AI Evidence Log)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders top title, public audit badge, and audit telemetry panel', () => {
    render(<EvidencePage />);

    expect(
      screen.getByRole('heading', { name: 'Deliverable — AI Evidence Log' }),
    ).toBeInTheDocument();
    expect(screen.getByText('[PUBLIC AUDIT LOG]')).toBeInTheDocument();
    expect(screen.getByText(/BENCHMARK: 90\.0% AGREED/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Deterministic Domain Evaluation & Golden Set Benchmark/i),
    ).toBeInTheDocument();
  });

  it('renders Section 1: Source & Volume Breakdown table with all 5 channels and tenure cohorts', () => {
    render(<EvidencePage />);

    expect(
      screen.getByRole('heading', { name: 'Section 1: Source & Volume Breakdown' }),
    ).toBeInTheDocument();

    const tables = screen.getAllByRole('table');
    const sourceTable = tables[0];
    expect(sourceTable).toBeDefined();
    if (!sourceTable) throw new Error('Source table not found');

    // Verify all 5 channels are present in table
    expect(within(sourceTable).getByText('Google Play Store')).toBeInTheDocument();
    expect(within(sourceTable).getByText('Apple App Store')).toBeInTheDocument();
    expect(within(sourceTable).getByText('Reddit (r/mutualfunds)')).toBeInTheDocument();
    expect(within(sourceTable).getByText('TradingQ&A')).toBeInTheDocument();
    expect(within(sourceTable).getByText('YouTube Comments')).toBeInTheDocument();

    // Total row
    expect(within(sourceTable).getByText('Total Analyzed Corpus')).toBeInTheDocument();
    expect(within(sourceTable).getByText('70')).toBeInTheDocument();

    // Tenure distribution
    expect(screen.getByText(/Month 1: Activation/i)).toBeInTheDocument();
    expect(screen.getByText(/Months 2–3: First Friction/i)).toBeInTheDocument();
    expect(screen.getByText(/Months 4–6: Disillusionment/i)).toBeInTheDocument();
    expect(screen.getByText(/Months 7–12: Silent Lapse/i)).toBeInTheDocument();
  });

  it('renders Section 2: 20-Item Golden Set Benchmark with accurate KPI cards', () => {
    render(<EvidencePage />);

    expect(
      screen.getByRole('heading', { name: 'Section 2: The 20-Item Golden Set Benchmark' }),
    ).toBeInTheDocument();

    // 4 KPI cards
    expect(screen.getByText('Total Golden Set Items')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();

    expect(screen.getByText('Overall Agreement Rate')).toBeInTheDocument();
    expect(screen.getAllByText('90.0%').length).toBeGreaterThanOrEqual(1);

    expect(screen.getByText('Theme Agreement Rate')).toBeInTheDocument();
    expect(screen.getByText('Eval Gate / Fallback Match')).toBeInTheDocument();
    expect(screen.getAllByText('100.0%').length).toBeGreaterThanOrEqual(1);
  });

  it('renders all 20 golden set items in the table with human vs engine predictions and failure notes', () => {
    render(<EvidencePage />);

    const tables = screen.getAllByRole('table');
    const goldenTable = tables[1];
    expect(goldenTable).toBeDefined();
    if (!goldenTable) throw new Error('Golden table not found');

    // Check header columns
    expect(within(goldenTable).getByText('Input Text Excerpt')).toBeInTheDocument();
    expect(within(goldenTable).getByText('Human Ground Truth')).toBeInTheDocument();
    expect(within(goldenTable).getByText('AI Engine Prediction')).toBeInTheDocument();
    expect(within(goldenTable).getByText('Failure Mode / Analysis Note')).toBeInTheDocument();

    // Verify all 20 item ids are rendered in default "All" view
    for (let i = 1; i <= 20; i++) {
      const idStr = `#${i.toString().padStart(2, '0')}`;
      expect(within(goldenTable).getByText(idStr)).toBeInTheDocument();
    }

    // Verify status badges
    const agreedBadges = within(goldenTable).getAllByText('Agreed');
    expect(agreedBadges.length).toBe(18);

    const disagreedBadges = within(goldenTable).getAllByText('Disagreed');
    expect(disagreedBadges.length).toBe(2);

    // Verify failure modes exist for edge cases #19 and #20
    expect(
      within(goldenTable).getByText(/Engine classified as binary_pause_lapsing due to the keyword phrase/i),
    ).toBeInTheDocument();
    expect(
      within(goldenTable).getByText(/Engine misattributed root cause to early_returns_flatline instead of external_finfluencer_panic/i),
    ).toBeInTheDocument();
  });

  it('supports filtering Golden Set items by Agreed, Disagreed, and Adversarial tabs', async () => {
    const user = userEvent.setup();
    render(<EvidencePage />);

    const tables = screen.getAllByRole('table');
    const goldenTable = tables[1];
    expect(goldenTable).toBeDefined();
    if (!goldenTable) throw new Error('Golden table not found');

    // Click "Disagreed (2)"
    const disagreedTab = screen.getByRole('button', { name: /Disagreed \(2\)/i });
    await user.click(disagreedTab);

    // Only #19 and #20 should be in the table
    expect(within(goldenTable).getByText('#19')).toBeInTheDocument();
    expect(within(goldenTable).getByText('#20')).toBeInTheDocument();
    expect(within(goldenTable).queryByText('#01')).not.toBeInTheDocument();
    expect(within(goldenTable).queryByText('#02')).not.toBeInTheDocument();

    // Click "Adversarial (3)"
    const adversarialTab = screen.getByRole('button', { name: /Adversarial \(3\)/i });
    await user.click(adversarialTab);

    // Items #04, #08, #16 should be present
    expect(within(goldenTable).getByText('#04')).toBeInTheDocument();
    expect(within(goldenTable).getByText('#08')).toBeInTheDocument();
    expect(within(goldenTable).getByText('#16')).toBeInTheDocument();
    expect(within(goldenTable).queryByText('#01')).not.toBeInTheDocument();

    // Click "Agreed (18)"
    const agreedTab = screen.getByRole('button', { name: /Agreed \(18\)/i });
    await user.click(agreedTab);
    expect(within(goldenTable).getByText('#01')).toBeInTheDocument();
    expect(within(goldenTable).queryByText('#19')).not.toBeInTheDocument();

    // Click "All (20)"
    const allTab = screen.getByRole('button', { name: /All \(20\)/i });
    await user.click(allTab);
    expect(within(goldenTable).getByText('#01')).toBeInTheDocument();
    expect(within(goldenTable).getByText('#19')).toBeInTheDocument();
  });

  it('renders Section 3: 3 Rejected/Corrected AI Output cards with raw AI vs human correction', () => {
    render(<EvidencePage />);

    expect(
      screen.getByRole('heading', { name: 'Section 3: Rejected / Corrected AI Outputs' }),
    ).toBeInTheDocument();
    expect(screen.getByText('3 Documented Human PM Overrides')).toBeInTheDocument();

    // Case 1: Market crash rejection
    expect(
      screen.getByText(/Rejection of Generic "Market Crash \/ Market Volatility" Theme Clustering/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/54% of SIP pauses between Month 2 and Month 6 are driven by "Market Volatility Anxiety"/i),
    ).toBeInTheDocument();

    // Case 2: Streak FOMO rejection
    expect(
      screen.getByText(/Rejection of Gamified "SIP Streak Savers" and Loss-Aversion Urgency Nudges/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Design a "Duolingo-style SIP Streak" feature with urgent push notifications/i),
    ).toBeInTheDocument();

    // Case 3: Fund switching rejection
    expect(
      screen.getByText(/Blocking Mutual Fund Category Switching and Enforcing Pure Instalment\/Date Adjustments/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Consider switching your SIP to Quant Small Cap or a momentum fund/i),
    ).toBeInTheDocument();

    // Rationale sections
    const whyRejectedHeadings = screen.getAllByText('Why Rejected & Fellowship Guardrail Impact');
    expect(whyRejectedHeadings.length).toBe(3);
  });

  it('handles "Re-Run Benchmark" button click', async () => {
    const user = userEvent.setup();
    render(<EvidencePage />);

    const reRunBtn = screen.getByRole('button', { name: /Re-Run Benchmark/i });
    expect(reRunBtn).toBeInTheDocument();
    await user.click(reRunBtn);

    // Expect button to still be active and metrics intact
    expect(screen.getByText('20')).toBeInTheDocument();
  });

  it('handles "Copy to Clipboard (Markdown)" export button successfully', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: writeTextMock,
      },
      writable: true,
      configurable: true,
    });

    render(<EvidencePage />);

    const exportBtn = screen.getByRole('button', { name: /Copy to Clipboard \(Markdown\)/i });
    expect(exportBtn).toBeInTheDocument();

    await user.click(exportBtn);

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    const exportedMarkdown = writeTextMock.mock.calls[0]?.[0];
    expect(exportedMarkdown).toBeDefined();
    if (!exportedMarkdown) throw new Error('Exported markdown not found');

    // Verify key sections are included in the stringified markdown
    expect(exportedMarkdown).toContain('# Deliverable — AI Evidence Log & Benchmark Suite');
    expect(exportedMarkdown).toContain('## Section 1: Source & Volume Breakdown');
    expect(exportedMarkdown).toContain('## Section 2: 20-Item Golden Set Benchmark Evaluation');
    expect(exportedMarkdown).toContain('## Section 3: Documented AI Override & Correction Cases');
    expect(exportedMarkdown).toContain('Google Play Store');
    expect(exportedMarkdown).toContain('Bank deducted Rs 450 for ECS bounce');
    expect(exportedMarkdown).toContain('Rejection of Generic "Market Crash / Market Volatility"');

    // Button text updates to indicate success
    expect(screen.getByText('Copied to Clipboard!')).toBeInTheDocument();
  });
});
