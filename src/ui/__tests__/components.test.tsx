import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from '../Button';
import Card from '../Card';
import Badge from '../Badge';
import EvalGateBanner from '../EvalGateBanner';
import Input from '../Input';
import Select from '../Select';
import Textarea from '../Textarea';
import EmptyState from '../EmptyState';
import type { EvalGateResult } from '../../domain/schemas';

describe('Reusable UI Components', () => {
  describe('Button', () => {
    it('renders with variants and handles click events', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(
        <Button variant="primary" onClick={handleClick}>
          Proceed
        </Button>,
      );

      const btn = screen.getByRole('button', { name: 'Proceed' });
      expect(btn).toBeInTheDocument();
      await user.click(btn);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('disables button when disabled or loading', () => {
      render(
        <Button disabled isLoading>
          Loading
        </Button>,
      );
      const btn = screen.getByRole('button');
      expect(btn).toBeDisabled();
    });
  });

  describe('Badge', () => {
    it('renders mono stamp text with variant styling', () => {
      render(<Badge variant="teal">[EVAL GATE: PASSED]</Badge>);
      expect(screen.getByText('[EVAL GATE: PASSED]')).toBeInTheDocument();
    });
  });

  describe('Card', () => {
    it('renders card content properly', () => {
      render(
        <Card>
          <p>Card body content</p>
        </Card>,
      );
      expect(screen.getByText('Card body content')).toBeInTheDocument();
    });
  });

  describe('EvalGateBanner', () => {
    const passedResult: EvalGateResult = {
      passed: true,
      score: 100,
      checks: {
        noFundRecommendation: true,
        noFearOrFomo: true,
        noInvestmentAdvice: true,
        groundedMath: true,
      },
      violations: [],
      fallbackTriggered: false,
      fallbackReason: '',
      officialResourceUrl: 'https://www.amfiindia.com',
      evaluatedAt: new Date().toISOString(),
    };

    const failedResult: EvalGateResult = {
      passed: false,
      score: 0,
      checks: {
        noFundRecommendation: false,
        noFearOrFomo: true,
        noInvestmentAdvice: true,
        groundedMath: true,
      },
      violations: ['Output mentions specific fund recommendation'],
      fallbackTriggered: true,
      fallbackReason: 'Adversarial query asking for fund selection',
      officialResourceUrl: 'https://www.amfiindia.com',
      evaluatedAt: new Date().toISOString(),
    };

    it('renders passed state with check badges', () => {
      render(<EvalGateBanner result={passedResult} />);
      expect(screen.getByText(/Safety & Quality Verification/i)).toBeInTheDocument();
      expect(screen.getByText('[EVAL GATE: PASSED]')).toBeInTheDocument();
      expect(screen.getByText('No Fund Advice')).toBeInTheDocument();
    });

    it('renders fallback state with violations and reason', () => {
      render(<EvalGateBanner result={failedResult} />);
      expect(screen.getByText('[SAFE FALLBACK TRIGGERED]')).toBeInTheDocument();
      expect(
        screen.getByText('Adversarial query asking for fund selection'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('Output mentions specific fund recommendation'),
      ).toBeInTheDocument();
    });
  });

  describe('Form Controls & EmptyState', () => {
    it('renders Input with error message', () => {
      render(<Input label="Monthly SIP" errorMessage="Value cannot be zero" />);
      expect(screen.getByLabelText('Monthly SIP')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent('Value cannot be zero');
    });

    it('renders Select and Textarea', () => {
      render(
        <div>
          <Select
            label="Tenure"
            options={[
              { value: 'm1', label: 'Month 1' },
              { value: 'm2', label: 'Month 2' },
            ]}
          />
          <Textarea label="Notes" />
        </div>,
      );
      expect(screen.getByLabelText('Tenure')).toBeInTheDocument();
      expect(screen.getByLabelText('Notes')).toBeInTheDocument();
    });

    it('renders EmptyState with action button', async () => {
      const handleAction = vi.fn();
      const user = userEvent.setup();

      render(
        <EmptyState
          title="No data found"
          description="Try adjusting your filters"
          actionLabel="Reset filters"
          onAction={handleAction}
        />,
      );

      expect(screen.getByText('No data found')).toBeInTheDocument();
      const actionBtn = screen.getByRole('button', { name: 'Reset filters' });
      await user.click(actionBtn);
      expect(handleAction).toHaveBeenCalledTimes(1);
    });
  });
});
