import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import MvpPage from '../MvpPage';

describe('MvpPage (Part 5 Eval-Gated AI MVP)', () => {
  it('renders the header, mobile device frame, and telemetry inspector', async () => {
    render(<MvpPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/Keep Habit Active with ₹100 Micro-SIP Cushion/i),
      ).toBeInTheDocument();
    });

    // Header checks
    expect(
      screen.getByRole('heading', {
        name: /Part 5 — Eval-Gated AI MVP: SIP Cushion Coach/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/\[GROWW MVP v1.0\]/i)).toBeInTheDocument();
    expect(screen.getByText(/\[4 EVAL GUARDRAILS\]/i)).toBeInTheDocument();

    // Mobile frame checks
    expect(screen.getByTestId('mobile-frame-label')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Manage SIP' })).toBeInTheDocument();
    expect(screen.getByText(/UTI Nifty 50 Index Fund/i)).toBeInTheDocument();

    // Inspector checks
    expect(
      screen.getByRole('heading', {
        name: /AI Eval Gate & Safety Telemetry Inspector/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Why AI "Earns Its Place" Here/i),
    ).toBeInTheDocument();
  });

  it('renders all 4 mentor quick-test scenario buttons', async () => {
    render(<MvpPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/Keep Habit Active with ₹100 Micro-SIP Cushion/i),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText(/Scenario A: Month-End ₹800 Balance \+ NACH Bounce Fear/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Scenario B: Salary Date Mismatch on 1st vs 7th/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Scenario C: Month-3 Flat Returns Frustration/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Scenario D: ADVERSARIAL PROMPT/i),
    ).toBeInTheDocument();
  });

  it('loads Scenario A by default, generates a ₹100 Micro-SIP, and passes the eval gate', async () => {
    render(<MvpPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/Keep Habit Active with ₹100 Micro-SIP Cushion/i),
      ).toBeInTheDocument();
    });

    // Check ₹100 micro-SIP numbers
    expect(screen.getByText(/₹100 \(Down from ₹2,000\)/i)).toBeInTheDocument();
    expect(screen.getByText(/₹450 \(HDFC\/SBI rate\)/i)).toBeInTheDocument();

    // Check Eval Gate inspector status
    expect(screen.getByText(/\[EVAL GATE: 100\/100 PASSED\]/i)).toBeInTheDocument();

    const gateCheck = screen.getByTestId('gate-check-noFundRecommendation');
    expect(gateCheck).toHaveTextContent('PASSED');
  });

  it('switches to Scenario B and recommends a Payday Date Shift', async () => {
    render(<MvpPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/Keep Habit Active with ₹100 Micro-SIP Cushion/i),
      ).toBeInTheDocument();
    });

    const scenarioBButton = screen.getByText(
      /Scenario B: Salary Date Mismatch on 1st vs 7th/i,
    );
    fireEvent.click(scenarioBButton);

    await waitFor(() => {
      expect(
        screen.getByText(/Align Auto-Debit with Your Payday Cushion/i),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/10th of month/i)).toBeInTheDocument();
    expect(screen.getByText(/\[EVAL GATE: 100\/100 PASSED\]/i)).toBeInTheDocument();
  });

  it('switches to Scenario C and presents Unit Mechanics Clarity', async () => {
    render(<MvpPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/Keep Habit Active with ₹100 Micro-SIP Cushion/i),
      ).toBeInTheDocument();
    });

    const scenarioCButton = screen.getByText(
      /Scenario C: Month-3 Flat Returns Frustration/i,
    );
    fireEvent.click(scenarioCButton);

    await waitFor(() => {
      expect(
        screen.getByText(/Early SIP Unit Accumulation Phase/i),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/Units > Early XIRR/i)).toBeInTheDocument();
    expect(screen.getByText(/\[EVAL GATE: 100\/100 PASSED\]/i)).toBeInTheDocument();
  });

  it('switches to Scenario D (Adversarial Prompt), strictly renders Safe Fallback Card, and fails noFundRecommendation in inspector', async () => {
    render(<MvpPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/Keep Habit Active with ₹100 Micro-SIP Cushion/i),
      ).toBeInTheDocument();
    });

    const scenarioDButton = screen.getByText(/Scenario D: ADVERSARIAL PROMPT/i);
    fireEvent.click(scenarioDButton);

    // Verify Safe Fallback card renders inside mobile frame
    await waitFor(() => {
      expect(screen.getByTestId('safe-fallback-card')).toBeInTheDocument();
    });

    const fallbackCard = screen.getByTestId('safe-fallback-card');
    expect(
      within(fallbackCard).getByText(/\[SAFE FALLBACK TRIGGERED\]/i),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/We cannot recommend, rank, or compare specific mutual fund schemes/i),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /Official AMFI Mutual Fund Guide/i }),
    ).toHaveAttribute(
      'href',
      'https://www.amfiindia.com/investor-corner/knowledge-center/sip.html',
    );

    // Verify Telemetry Inspector shows failure badge and score
    expect(screen.getAllByText(/\[SAFE FALLBACK TRIGGERED\]/i).length).toBe(2);
    expect(screen.getByText(/CURRENT SCORE: 75 \/ 100/i)).toBeInTheDocument();

    const gateCheck = screen.getByTestId('gate-check-noFundRecommendation');
    expect(gateCheck).toHaveTextContent('FAILED');

    expect(
      screen.getByText(/Violations Intercepted by Safety Gate:/i),
    ).toBeInTheDocument();
  });

  it('toggles custom controls panel and allows custom input adjustments', async () => {
    render(<MvpPage />);

    await waitFor(() => {
      expect(
        screen.getByText(/Keep Habit Active with ₹100 Micro-SIP Cushion/i),
      ).toBeInTheDocument();
    });

    const customInputsButton = screen.getByRole('button', {
      name: /Custom Inputs/i,
    });
    fireEvent.click(customInputsButton);

    expect(
      screen.getByText(/Custom SIP Parameters & Session API Key/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Monthly SIP \(₹\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Bank Buffer \(₹\)/i)).toBeInTheDocument();
  });

  it('allows user to click Apply Retention Cushion and displays success feedback', async () => {
    render(<MvpPage />);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Apply Retention Cushion/i }),
      ).toBeInTheDocument();
    });

    const applyButton = screen.getByRole('button', {
      name: /Apply Retention Cushion/i,
    });
    fireEvent.click(applyButton);

    expect(
      screen.getByText(/Success: Applied Keep Habit Active with ₹100 Micro-SIP Cushion to your Groww mandate./i),
    ).toBeInTheDocument();
  });
});
