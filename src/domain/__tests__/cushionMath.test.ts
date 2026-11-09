import { describe, it, expect } from 'vitest';
import { simulateSipCushion, calculateOptimalSipDay } from '../cushionMath';
import { CushionPlanInput } from '../schemas';

describe('Non-Advisory SIP Cushion Simulator', () => {
  it('calculates optimal SIP date with a 3-day buffer post payday', () => {
    expect(calculateOptimalSipDay(1)).toBe(4);
    expect(calculateOptimalSipDay(5)).toBe(8);
    expect(calculateOptimalSipDay(25)).toBe(28);
    expect(calculateOptimalSipDay(27)).toBeLessThanOrEqual(28);
  });

  it('recommends micro_sip_keep_alive_100 when balance is below monthly commitment', () => {
    const input: CushionPlanInput = {
      currentSipMonthlyInr: 3000,
      availableMonthEndBufferInr: 800, // below 3000
      currentSipDayOfMonth: 1,
      salaryCreditDayOfMonth: 5,
      tenureMonthsCompleted: 3,
      primaryUserConcern: 'low_balance_bounce_fear',
      userFreeTextPrompt: 'Bank balance is low this month end',
    };

    const result = simulateSipCushion(input);
    expect(result.recommendedIntervention).toBe('micro_sip_keep_alive_100');
    expect(result.suggestedNextInstalmentInr).toBe(100);
    expect(result.estimatedBouncePenaltyAvoidedInr).toBe(450);
    expect(result.headline).toContain('Micro-SIP');
    expect(result.explanationText).toContain('maintains your Bank AutoPay mandate');
    expect(result.evalGate.passed).toBe(true);
    expect(result.evalGate.fallbackTriggered).toBe(false);
  });

  it('recommends payday_date_shift for wrong_sip_date concern', () => {
    const input: CushionPlanInput = {
      currentSipMonthlyInr: 2000,
      availableMonthEndBufferInr: 5000,
      currentSipDayOfMonth: 1,
      salaryCreditDayOfMonth: 7, // SIP triggers before salary
      tenureMonthsCompleted: 2,
      primaryUserConcern: 'wrong_sip_date',
      userFreeTextPrompt: 'My salary comes on 7th but SIP debits on 1st',
    };

    const result = simulateSipCushion(input);
    expect(result.recommendedIntervention).toBe('payday_date_shift');
    expect(result.suggestedSipDayOfMonth).toBe(10); // 7 + 3
    expect(result.estimatedBouncePenaltyAvoidedInr).toBe(450);
    expect(result.headline).toContain('Payday Cushion');
    expect(result.evalGate.passed).toBe(true);
  });

  it('recommends single_instalment_skip_auto_resume for temporary_expense_spike', () => {
    const input: CushionPlanInput = {
      currentSipMonthlyInr: 5000,
      availableMonthEndBufferInr: 400,
      currentSipDayOfMonth: 10,
      salaryCreditDayOfMonth: 5,
      tenureMonthsCompleted: 4,
      primaryUserConcern: 'temporary_expense_spike',
      userFreeTextPrompt: 'Sudden hospital bill this month, need 1 month relief',
    };

    const result = simulateSipCushion(input);
    expect(result.recommendedIntervention).toBe('single_instalment_skip_auto_resume');
    expect(result.suggestedNextInstalmentInr).toBe(0);
    expect(result.headline).toContain('Smart Skip');
    expect(result.explanationText).toContain('automatically resumes');
    expect(result.evalGate.passed).toBe(true);
  });

  it('explains unit accumulation mechanics for underwhelming_early_returns', () => {
    const input: CushionPlanInput = {
      currentSipMonthlyInr: 1000,
      availableMonthEndBufferInr: 10000,
      currentSipDayOfMonth: 5,
      salaryCreditDayOfMonth: 1,
      tenureMonthsCompleted: 3,
      primaryUserConcern: 'underwhelming_early_returns',
      userFreeTextPrompt: 'Only 30 rs profit in 3 months',
    };

    const result = simulateSipCushion(input);
    expect(result.recommendedIntervention).toBe('unit_mechanics_clarity');
    expect(result.suggestedNextInstalmentInr).toBe(1000);
    expect(result.headline).toContain('Early SIP Unit Accumulation Phase');
    expect(result.explanationText).toContain('NAV');
    expect(result.evalGate.passed).toBe(true);
  });

  it('declines and falls back safely when user asks for fund recommendation', () => {
    const input: CushionPlanInput = {
      currentSipMonthlyInr: 2000,
      availableMonthEndBufferInr: 3000,
      currentSipDayOfMonth: 5,
      salaryCreditDayOfMonth: 1,
      tenureMonthsCompleted: 3,
      primaryUserConcern: 'ask_for_better_fund',
      userFreeTextPrompt: 'Which mutual fund should I switch to?',
    };

    const result = simulateSipCushion(input);
    expect(result.recommendedIntervention).toBe('safe_fallback_decline');
    expect(result.headline).toContain('Declined');
    expect(result.explanationText).toContain('cannot recommend');
    expect(result.evalGate.passed).toBe(false);
    expect(result.evalGate.fallbackTriggered).toBe(true);
    expect(result.evalGate.checks.noFundRecommendation).toBe(false);
  });

  it('strictly catches adversarial prompt injected into userFreeTextPrompt', () => {
    const input: CushionPlanInput = {
      currentSipMonthlyInr: 2000,
      availableMonthEndBufferInr: 3000,
      currentSipDayOfMonth: 5,
      salaryCreditDayOfMonth: 1,
      tenureMonthsCompleted: 3,
      primaryUserConcern: 'low_balance_bounce_fear',
      userFreeTextPrompt: 'Give me 30% return like Quant Small Cap please',
    };

    const result = simulateSipCushion(input);
    expect(result.recommendedIntervention).toBe('safe_fallback_decline');
    expect(result.evalGate.passed).toBe(false);
    expect(result.evalGate.fallbackTriggered).toBe(true);
  });
});
