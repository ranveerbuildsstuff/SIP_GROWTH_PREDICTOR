import { describe, it, expect } from 'vitest';
import {
  FeedbackItemSchema,
  CushionPlanInputSchema,
  validateFeedbackItem,
  validateCushionInput,
} from '../schemas';

describe('Domain Schemas', () => {
  const validFeedback = {
    id: 'fb-101',
    source: 'play_store',
    authorHandle: 'investor_anon_1',
    postedAt: '2026-01-10T12:00:00Z',
    tenureMonths: 3,
    segment: 'young_salaried_first_job',
    rawText: 'Bank deducted 450 rs ECS bounce fee because salary arrived late.',
    theme: 'nach_bounce_penalty_fear',
    intentSignal: 'stopped_sip',
    checkedFrequencyPerMonth: 5,
    externalWorkaround: 'None',
    severityScore: 5,
  };

  it('validates valid FeedbackItem correctly', () => {
    expect(FeedbackItemSchema.safeParse(validFeedback).success).toBe(true);
    const res = validateFeedbackItem(validFeedback);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.id).toBe('fb-101');
      expect(res.data.theme).toBe('nach_bounce_penalty_fear');
    }
  });

  it('rejects invalid FeedbackItem with plain language errors', () => {
    const invalidFeedback = {
      ...validFeedback,
      tenureMonths: 15, // Out of bounds (1..12)
      severityScore: 10, // Out of bounds (1..5)
    };
    const res = validateFeedbackItem(invalidFeedback);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.length).toBeGreaterThanOrEqual(2);
      expect(res.errors.some((e) => e.includes('Tenure months'))).toBe(true);
      expect(res.errors.some((e) => e.includes('Severity score'))).toBe(true);
    }
  });

  it('validates CushionPlanInput within bounds', () => {
    const validPlan = {
      currentSipMonthlyInr: 2000,
      availableMonthEndBufferInr: 500,
      currentSipDayOfMonth: 1,
      salaryCreditDayOfMonth: 5,
      tenureMonthsCompleted: 3,
      primaryUserConcern: 'low_balance_bounce_fear',
      userFreeTextPrompt: 'Can I reduce this month to 100?',
    };
    expect(CushionPlanInputSchema.safeParse(validPlan).success).toBe(true);
    const res = validateCushionInput(validPlan);
    expect(res.ok).toBe(true);
  });

  it('rejects out of bounds CushionPlanInput with descriptive errors', () => {
    const invalidPlan = {
      currentSipMonthlyInr: 200, // Below 500
      availableMonthEndBufferInr: -50, // Negative
      currentSipDayOfMonth: 30, // Exceeds 28
      salaryCreditDayOfMonth: 0, // Below 1
      tenureMonthsCompleted: 15, // Exceeds 12
      primaryUserConcern: 'invalid_concern',
      userFreeTextPrompt: '',
    };
    const res = validateCushionInput(invalidPlan);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes('Monthly SIP must be at least ₹500'))).toBe(true);
      expect(res.errors.some((e) => e.includes('Available buffer cannot be negative'))).toBe(true);
      expect(res.errors.some((e) => e.includes('SIP day must be between 1 and 28'))).toBe(true);
    }
  });
});
