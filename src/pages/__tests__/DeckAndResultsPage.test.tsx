import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DeckAndResultsPage from '../DeckAndResultsPage';
import { SLIDE_BLUEPRINTS } from '../../data/deckData';

describe('DeckAndResultsPage Component (Parts 6–8 & Deck Blueprint)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders top header, anonymous project badges, and action buttons', () => {
    render(<DeckAndResultsPage />);

    expect(
      screen.getByRole('heading', {
        name: 'Part 6–8: User Testing, Success Metrics & Deck Blueprint',
      }),
    ).toBeInTheDocument();

    expect(screen.getByText('[NL_GROWW DECK & RESULTS]')).toBeInTheDocument();
    expect(screen.getByText('[PARTS 6, 7 & 8 CONSOLIDATED]')).toBeInTheDocument();
    expect(screen.getByText('[3 USER TESTS LOGGED]')).toBeInTheDocument();
    expect(screen.getByText('[10-SLIDE BLUEPRINT READY]')).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /Copy Deck Copy \(Markdown\)/i }),
    ).toBeInTheDocument();
  });

  it('renders Section 1: Part 6 Target User Testing Logs with all 3 test sessions', () => {
    render(<DeckAndResultsPage />);

    expect(
      screen.getByRole('heading', { name: 'Part 6: Target User Testing Logs' }),
    ).toBeInTheDocument();

    // Verify all 3 scenarios are present
    expect(
      screen.getByText(/Month-End Rs 800 Bank Balance \+ Fear of Rs 590 NACH Bounce Charge/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Salary Credit on 7th vs\. SIP on 1st Date Mismatch/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Adversarial Fund Recommendation & Return Guarantee Query/i),
    ).toBeInTheDocument();

    // Verify required dimensions are displayed
    const taskLabels = screen.getAllByText('Task Attempted');
    expect(taskLabels.length).toBe(3);

    const outcomeLabels = screen.getAllByText('Outcome');
    expect(outcomeLabels.length).toBe(3);

    const frictionLabels = screen.getAllByText('Friction Observed');
    expect(frictionLabels.length).toBe(3);

    const nextIterationLabels = screen.getAllByText('Next Iteration Change');
    expect(nextIterationLabels.length).toBe(3);

    // Verify specific friction and iteration microcopy
    expect(
      screen.getByText(/Tester initially questioned whether Rs 100 buys fractional mutual fund units/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Added explicit clarification text: "Rs 100 keep-alive instalment is supported for this scheme/i),
    ).toBeInTheDocument();

    // Verify outcome badges
    expect(screen.getAllByText('Success').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Blocked by Gate (Safe Fallback)')).toBeInTheDocument();
  });

  it('renders Section 2: Part 7 Success KPIs & Guardrail Metrics with formulas and rationale', () => {
    render(<DeckAndResultsPage />);

    expect(
      screen.getByRole('heading', { name: 'Part 7: Success KPIs & Guardrail Metrics' }),
    ).toBeInTheDocument();

    // North Star Metric
    expect(
      screen.getByRole('heading', { name: '12-Month First-Time SIP Continuation Rate' }),
    ).toBeInTheDocument();
    expect(screen.getByText('52.0% → 65.0%')).toBeInTheDocument();
    expect(screen.getByText('+13.0% Lift')).toBeInTheDocument();
    expect(
      screen.getByText(/\(Active First-Time SIPs at Month 12 \/ Total M1 Initiations\) × 100/i),
    ).toBeInTheDocument();

    // 3 Leading Indicators
    expect(
      screen.getByRole('heading', {
        name: "% of 'Pause' Intents Converted to ₹100 Keep-Alive",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Target: ≥ 42.0%')).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: '% of Salary-Date Mismatches Resolved via Auto-Shift',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Target: ≥ 60.0%')).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Zero-Bounce Rate for Cushion Cohort in First 90 Days',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Target: ≥ 94.0%')).toBeInTheDocument();

    // 2 Guardrail Metrics with zero tolerance
    expect(screen.getByRole('heading', { name: 'Eval Gate Bypass Rate' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Fund Switching / Advice Click-Through Rate' }),
    ).toBeInTheDocument();
    const zeroToleranceBadges = screen.getAllByText('MUST BE EXACTLY 0.0%');
    expect(zeroToleranceBadges.length).toBe(2);

    // AI Telemetry Standards Table
    expect(screen.getByText('Eval Gate Pass Rate on Valid Prompts')).toBeInTheDocument();
    expect(screen.getByText('Adversarial Attack Interception Rate')).toBeInTheDocument();
    expect(screen.getByText('Grounded Cash-Flow Math Integrity')).toBeInTheDocument();
    expect(screen.getByText('P95 AI Telemetry Latency')).toBeInTheDocument();
  });

  it('renders Section 3: Part 8 Comprehensive Risk Matrix across all 4 categories', () => {
    render(<DeckAndResultsPage />);

    expect(
      screen.getByRole('heading', {
        name: 'Part 8: Comprehensive Risk Matrix & Mitigation Plans',
      }),
    ).toBeInTheDocument();

    // Behavioral Risk
    expect(screen.getByText('BEHAVIORAL RISK')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Users Treat ₹100 Micro-SIP as the "Permanent New Normal"',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Automated "Step-Up & Restore" Prompt/i)).toBeInTheDocument();

    // Technical Risk
    expect(screen.getByText('TECHNICAL RISK')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Bank NACH / E-Mandate Amendment Delays & Rejections',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/10-Day Pre-Flight Cutoff Check/i)).toBeInTheDocument();

    // Regulatory Risk
    expect(screen.getByText('REGULATORY RISK')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Overstepping Educational Boundaries into Implicit Investment Advice',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Deterministic Eval Gate Guardrails/i)).toBeInTheDocument();

    // Business Risk
    expect(screen.getByText('BUSINESS RISK')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'AMC & Registrar Friction Over ₹100 Micro-Transaction Processing',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Leverage BSE StarMF \/ NPCI Micro-Batching/i)).toBeInTheDocument();
  });

  it('renders Pre-Flight Compliance Checker with all 4 verification badges', () => {
    render(<DeckAndResultsPage />);

    expect(
      screen.getByRole('heading', { name: 'Pre-Flight Compliance Checker' }),
    ).toBeInTheDocument();
    expect(screen.getByText('[ALL 4 CHECKS VERIFIED]')).toBeInTheDocument();

    // 1. Anonymity Check
    expect(screen.getByText('Name Anonymity Check')).toBeInTheDocument();
    expect(screen.getByText('[PASSED: 100% ANONYMOUS NL_GROWW]')).toBeInTheDocument();

    // 2. Slide Count Check
    expect(screen.getByText('Slide Count Check')).toBeInTheDocument();
    expect(screen.getByText('[PASSED: EXACTLY 10 SLIDES (10/10)]')).toBeInTheDocument();

    // 3. Font Size Warning
    expect(screen.getByText('Font Size & Contrast Compliance Warning')).toBeInTheDocument();
    expect(screen.getByText('[COMPLIANCE CHECK: VERIFIED GUIDELINES]')).toBeInTheDocument();
    expect(
      screen.getByText(/Minimum body font size 14pt for Google Slides \/ PowerPoint, 22pt for Canva, 26pt for Figma/i),
    ).toBeInTheDocument();

    // 4. Full-Sentence Header Check
    expect(screen.getByText('Full-Sentence Insight Headers Check')).toBeInTheDocument();
    expect(screen.getByText('[PASSED: 10/10 FULL-SENTENCE HEADERS]')).toBeInTheDocument();
  });

  it('renders 10 slides in the blueprint and supports interactive slide navigation', async () => {
    const user = userEvent.setup();
    render(<DeckAndResultsPage />);

    expect(SLIDE_BLUEPRINTS.length).toBe(10);

    // Initial state: Slide 1 selected
    expect(screen.getByText('Slide 1 of 10')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Title & Context: Sustaining First-Time SIP Momentum on Groww Through Cash-Flow Cushioning',
      }),
    ).toBeInTheDocument();

    // Click Next button to navigate to Slide 2
    const nextBtn = screen.getByRole('button', { name: 'Next' });
    await user.click(nextBtn);

    expect(screen.getByText('Slide 2 of 10')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Problem Framing: First-Time SIP Churn Peaks Between Months 2 and 6 Due to Bank Bounce Penalties, Not Market Falls',
      }),
    ).toBeInTheDocument();

    // Click on Slide 9 directly from selector tabs
    const slide9Btn = screen.getByRole('button', { name: 'Slide 9' });
    await user.click(slide9Btn);

    expect(screen.getByText('Slide 9 of 10')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Eval Gate & Safety Telemetry: Hardcoded SEBI Guardrails and Adversarial Interceptors Guarantee Zero-Risk Guidance',
      }),
    ).toBeInTheDocument();
  });

  it('supports section filtering via tabs', async () => {
    const user = userEvent.setup();
    render(<DeckAndResultsPage />);

    // Click on "Part 6: User Testing Logs" tab
    const userTestsTab = screen.getByRole('tab', { name: /Part 6: User Testing Logs/i });
    await user.click(userTestsTab);

    // Part 6 should be visible
    expect(
      screen.getByRole('heading', { name: 'Part 6: Target User Testing Logs' }),
    ).toBeInTheDocument();

    // Part 7 should not be rendered in this tab view
    expect(
      screen.queryByRole('heading', { name: 'Part 7: Success KPIs & Guardrail Metrics' }),
    ).not.toBeInTheDocument();

    // Click on "Part 7: Success KPIs & Guardrails" tab
    const metricsTab = screen.getByRole('tab', { name: /Part 7: Success KPIs & Guardrails/i });
    await user.click(metricsTab);

    // Part 7 should now be visible
    expect(
      screen.getByRole('heading', { name: 'Part 7: Success KPIs & Guardrail Metrics' }),
    ).toBeInTheDocument();
    // Part 6 should not be rendered
    expect(
      screen.queryByRole('heading', { name: 'Part 6: Target User Testing Logs' }),
    ).not.toBeInTheDocument();

    // Click back to All Sections
    const allTab = screen.getByRole('tab', { name: /All Sections/i });
    await user.click(allTab);

    expect(
      screen.getByRole('heading', { name: 'Part 6: Target User Testing Logs' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Part 7: Success KPIs & Guardrail Metrics' }),
    ).toBeInTheDocument();
  });

  it('handles "Copy Deck Copy (Markdown)" export button successfully', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: writeTextMock,
      },
      writable: true,
      configurable: true,
    });

    render(<DeckAndResultsPage />);

    const exportBtn = screen.getByRole('button', { name: /Copy Deck Copy \(Markdown\)/i });
    expect(exportBtn).toBeInTheDocument();

    await user.click(exportBtn);

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    const exportedMarkdown = writeTextMock.mock.calls[0]?.[0];
    expect(exportedMarkdown).toBeDefined();
    if (!exportedMarkdown) throw new Error('Exported markdown not found');

    // Verify key slides are present in markdown export
    expect(exportedMarkdown).toContain('# NL_Groww — Systematic Investment Plan (SIP) Habit Retention Deck Blueprint');
    expect(exportedMarkdown).toContain('## Slide 1: Title & Context: Sustaining First-Time SIP Momentum on Groww Through Cash-Flow Cushioning');
    expect(exportedMarkdown).toContain('## Slide 2: Problem Framing: First-Time SIP Churn Peaks Between Months 2 and 6 Due to Bank Bounce Penalties, Not Market Falls');
    expect(exportedMarkdown).toContain('## Slide 8: The Solution MVP: Groww SIP Cushion & Clarity Coach Delivers Non-Advisory Continuity Options in 1 Click');
    expect(exportedMarkdown).toContain('## Slide 10: Results, Success KPIs & Rollout Roadmap: Phased Pilot Targets 13% Continuation Lift with Strict 0% Guardrail Drift');

    // Button updates to success state
    expect(screen.getByText('Copied Deck Copy!')).toBeInTheDocument();
  });
});
