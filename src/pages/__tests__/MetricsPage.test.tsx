import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MetricsPage from '../MetricsPage';

describe('MetricsPage Component (Part 2)', () => {
  it('renders North Star metric title, baseline and target percentages', () => {
    render(<MetricsPage />);

    expect(
      screen.getByRole('heading', {
        name: '12-Month First-Time SIP Continuation Rate',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('52.0%')).toBeInTheDocument();
    expect(screen.getByText('65.0%')).toBeInTheDocument();
    expect(screen.getByText('+13.0 percentage points')).toBeInTheDocument();
  });

  it('renders the 4 product outcome branches in the decomposition tree by default', () => {
    render(<MetricsPage />);

    expect(
      screen.getByText('Cash-Flow Protection & Bank Penalty Shield'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Habit Continuity & Non-Binary Pauses'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Early Expectations & Unit Mechanics Clarity'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Mandate Synchronization & Payday Alignment'),
    ).toBeInTheDocument();
  });

  it('filters branches when a branch filter button is clicked', async () => {
    const user = userEvent.setup();
    render(<MetricsPage />);

    const cashflowBtn = screen.getByRole('button', { name: /^Cash-Flow Protection/i });
    await user.click(cashflowBtn);

    expect(
      screen.getByText('Cash-Flow Protection & Bank Penalty Shield'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Habit Continuity & Non-Binary Pauses'),
    ).not.toBeInTheDocument();

    const allBtn = screen.getByRole('button', { name: /All 4 Outcomes/i });
    await user.click(allBtn);

    expect(
      screen.getByText('Habit Continuity & Non-Binary Pauses'),
    ).toBeInTheDocument();
  });

  it('switches to Opportunity Scoreboard tab and displays calculated opportunity areas', async () => {
    const user = userEvent.setup();
    render(<MetricsPage />);

    const scoreboardTab = screen.getByRole('tab', { name: /Opportunity Scoreboard/i });
    await user.click(scoreboardTab);

    expect(
      screen.getByText(/Quantified Opportunity Ranking/i),
    ).toBeInTheDocument();
    // NACH bounce fear is the highest rank opportunity
    expect(
      screen.getByText(/Bank NACH Auto-Debit Bounce Penalty Fear/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Binary Pause Turns into Silent 12-Month Permanent Lapse/i),
    ).toBeInTheDocument();
  });

  it('switches to KPIs & Guardrails tab and displays leading indicators and guardrail metrics', async () => {
    const user = userEvent.setup();
    render(<MetricsPage />);

    const kpiTab = screen.getByRole('tab', { name: /Success KPIs & Guardrails/i });
    await user.click(kpiTab);

    expect(screen.getByText(/Leading Indicators/i)).toBeInTheDocument();
    expect(screen.getByText(/Keep-Alive Micro-SIP Adoption Rate/i)).toBeInTheDocument();
    expect(screen.getByText(/Guardrail Metrics \(Non-Negotiable\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Zero Fund\/Stock Recommendations/i)).toBeInTheDocument();
  });
});
