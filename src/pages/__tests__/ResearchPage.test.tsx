import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ResearchPage from '../ResearchPage';

describe('ResearchPage Component (Part 3 & 4 User Research & Problem Definition)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders top title, badges, and fellowship non-market-crash guardrail banner', () => {
    render(<ResearchPage />);

    expect(
      screen.getByRole('heading', {
        name: 'Part 3 & 4 — Primary User Research & Problem Definition',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('[PRIMARY RESEARCH: 6 TRANSCRIPTS]')).toBeInTheDocument();
    expect(screen.getByText('[SYNTHESIS MATRIX]')).toBeInTheDocument();
    expect(screen.getByText('[PROBLEM DEFINITION v1.0]')).toBeInTheDocument();

    // Verify fellowship guardrail banner against forbidden market-crash framing
    expect(
      screen.getByText(/FELLOWSHIP GUARDRAIL VERIFIED: NON-MARKET-CRASH PROBLEM FRAMING/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/month-end bank balance liquidity crunches/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/bank NACH bounce charges \(₹295–₹590\)/i),
    ).toBeInTheDocument();
  });

  it('renders Part 4: 5-Stage Problem Evolution Trace from Metric to Definition', () => {
    render(<ResearchPage />);

    expect(screen.getByText('The 5-Stage Problem Evolution Trace')).toBeInTheDocument();
    expect(screen.getByText('STAGE 1: METRIC')).toBeInTheDocument();
    expect(screen.getByText('STAGE 2: OUTCOMES')).toBeInTheDocument();
    expect(screen.getByText('STAGE 3: AI DISCOVERY')).toBeInTheDocument();
    expect(screen.getByText('STAGE 4: RESEARCH')).toBeInTheDocument();
    expect(screen.getByText('STAGE 5: DEFINITION')).toBeInTheDocument();

    // Verify specific content in stages
    expect(screen.getAllByText(/52% to 65%/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Decomposed into 4 outcomes/i)).toBeInTheDocument();
    expect(screen.getByText(/Synthesized 70\+ multi-source investor reviews/i)).toBeInTheDocument();
  });

  it('renders Part 4: Final PM Problem Definition card with all required sections', () => {
    render(<ResearchPage />);

    expect(screen.getByText('The Final PM Problem Definition')).toBeInTheDocument();
    expect(screen.getByText('1. Target Segment')).toBeInTheDocument();
    expect(screen.getByText('2. Moment / Scenario Solved For')).toBeInTheDocument();
    expect(screen.getByText('3. Product Outcome Influenced')).toBeInTheDocument();
    expect(screen.getByText('4. Root Cause')).toBeInTheDocument();
    expect(
      screen.getByText('5. Existing External Workarounds (Documented in Primary Research)'),
    ).toBeInTheDocument();

    // Verify workaround cards
    expect(screen.getByText('Secondary Wallet Dumping')).toBeInTheDocument();
    expect(screen.getByText('Manual Calendar Alarms')).toBeInTheDocument();
    expect(screen.getByText('Physical Envelope Stashing')).toBeInTheDocument();
    expect(screen.getByText('Compulsive Uninstallation')).toBeInTheDocument();

    // Verify value propositions
    expect(screen.getByText('Value Created for the User')).toBeInTheDocument();
    expect(screen.getByText('Value Created for Groww')).toBeInTheDocument();
    expect(screen.getByText(/\+13% absolute lift/i)).toBeInTheDocument();
  });

  it('switches to 6 User Interview Transcripts tab and renders all 6 research dimensions', async () => {
    const user = userEvent.setup();
    render(<ResearchPage />);

    const interviewsTab = screen.getByRole('tab', {
      name: /6 User Interview Transcripts \(Part 3\)/i,
    });
    await user.click(interviewsTab);

    // Verify participants list contains all 6 interviewees
    expect(screen.getAllByText('Aditi S.').length).toBeGreaterThan(0);
    expect(screen.getByText('Rahul V.')).toBeInTheDocument();
    expect(screen.getByText('Kunal M.')).toBeInTheDocument();
    expect(screen.getByText('Sneha P.')).toBeInTheDocument();
    expect(screen.getByText('Vikram B.')).toBeInTheDocument();
    expect(screen.getByText('Tanvi K.')).toBeInTheDocument();

    // Verify all 6 required dimensions are explicitly rendered in the detail pane
    expect(screen.getByText('1. Why They Started & Expected')).toBeInTheDocument();
    expect(screen.getByText('2. Experience Since Starting')).toBeInTheDocument();
    expect(screen.getByText('3. Pause / Stop Triggers')).toBeInTheDocument();
    expect(screen.getByText('4. Checking Habits & Feelings')).toBeInTheDocument();
    expect(screen.getByText('5. External Workarounds')).toBeInTheDocument();
    expect(screen.getByText('6. Continuation Drivers')).toBeInTheDocument();
  });

  it('supports selecting different interview participants and filtering by segment', async () => {
    const user = userEvent.setup();
    render(<ResearchPage />);

    // Switch to interviews tab
    await user.click(screen.getByRole('tab', { name: /6 User Interview Transcripts/i }));

    // Click on Rahul V.
    const rahulButton = screen.getByRole('button', { name: /Rahul V\./i });
    await user.click(rahulButton);

    // Verify Rahul's details appear in detail banner
    expect(screen.getAllByText('Freelance UX Designer').length).toBeGreaterThan(0);
    expect(screen.getByText(/client delayed invoice clearance/i)).toBeInTheDocument();

    // Test cohort filtering button (Young Salaried with count in parentheses)
    const salariedFilterBtn = screen.getByRole('button', {
      name: /Young Salaried \(First Job\) \(\d+\)/i,
    });
    await user.click(salariedFilterBtn);

    // Aditi S. and Vikram B. should be visible
    expect(screen.getAllByText('Aditi S.').length).toBeGreaterThan(0);
    expect(screen.getByText('Vikram B.')).toBeInTheDocument();
    // Rahul V. should not be in the participant selector list anymore
    expect(screen.queryByRole('button', { name: /Rahul V\./i })).not.toBeInTheDocument();
  });

  it('switches to Validation vs. Challenge Matrix tab and renders validated and challenged insights', async () => {
    const user = userEvent.setup();
    render(<ResearchPage />);

    await user.click(screen.getByRole('tab', { name: /Validation vs\. Challenge Matrix/i }));

    // Verify both columns
    expect(screen.getByText('What Primary Research VALIDATED')).toBeInTheDocument();
    expect(screen.getByText('What Primary Research CHALLENGED')).toBeInTheDocument();

    // Verify validated insights
    expect(
      screen.getByText(/1\. Bank NACH Bounce Fear is the #1 Immediate Pause Trigger/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/2\. The Binary "Pause = Permanent Exit" Decay Trap/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/3\. NPCI Statutory Mandate Communications Induce Overdraft Panic/i),
    ).toBeInTheDocument();

    // Verify challenged insights
    expect(
      screen.getByText(/1\. Inversion of Monitoring Frequency During Corrections/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/2\. Student \/ Low-Capital Churn is Not Just Empty Pockets/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/3\. External Finfluencer Alarmism Acts as an External Multiplier/i),
    ).toBeInTheDocument();

    // Verify MVP architecture takeaways
    expect(screen.getByText('1. ₹100 Keep-Alive Micro-SIP')).toBeInTheDocument();
    expect(screen.getByText('2. Payday Date Auto-Shift')).toBeInTheDocument();
    expect(screen.getByText('3. Early Unit Mechanics Explainer')).toBeInTheDocument();
  });

  it(
    'interacts with the AI User Interviewer Sandbox and simulates Q&A flows',
    async () => {
      const user = userEvent.setup();
      render(<ResearchPage />);

    await user.click(
      screen.getByRole('tab', { name: /Interactive AI Interviewer Sandbox/i }),
    );

    expect(screen.getByText('Interactive AI User Interviewer Sandbox')).toBeInTheDocument();
    expect(screen.getByText('1. Select Investor Persona')).toBeInTheDocument();
    expect(screen.getByText('2. Select Research Dimension')).toBeInTheDocument();

    // Click single question dimension button (Motivation)
    const motivationBtn = screen.getByRole('button', {
      name: /1\. Why they started & expected/i,
    });
    await user.click(motivationBtn);

    // Verify transcript log contains the question and answer
    expect(
      screen.getByText(/What originally motivated you to start a mutual fund SIP on Groww/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Started my first job after college campus placement/i),
    ).toBeInTheDocument();

    // Click "Simulate Full 6-Question Interview"
    const fullInterviewBtn = screen.getByRole('button', {
      name: /Simulate Full 6-Question Interview/i,
    });
    await user.click(fullInterviewBtn);

    // Verify all 6 dimensions are in transcript log
    expect(screen.getAllByText(/Friction Tag:/i).length).toBe(6);

    // Test custom follow-up input
    const input = screen.getByPlaceholderText(/Ask a custom probing follow-up/i);
    await user.type(input, 'Did you ever consider stopping?{enter}');

    expect(screen.getByText('Did you ever consider stopping?')).toBeInTheDocument();
    expect(screen.getByText(/Custom Follow-Up Probe/i)).toBeInTheDocument();
  }, 15000);

  it('handles "Copy Brief (Markdown)" button click successfully', async () => {
    const user = userEvent.setup();
    render(<ResearchPage />);

    const copyBtn = screen.getByRole('button', { name: /Copy Brief \(Markdown\)/i });
    expect(copyBtn).toBeInTheDocument();

    await user.click(copyBtn);
    expect(screen.getByText(/Copied Research Brief/i)).toBeInTheDocument();
  });

  it('strictly adheres to anonymity (zero developer names or personal emails)', () => {
    const { container } = render(<ResearchPage />);
    const textContent = container.textContent || '';

    expect(textContent).not.toMatch(/Ranveer/i);
    expect(textContent).not.toMatch(/@gmail\.com/i);
    expect(textContent).not.toMatch(/@users\.noreply\.github\.com/i);
    expect(textContent).toContain('NL_Groww');
  });
});
