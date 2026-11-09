import {
  CushionPlanInput,
  CushionPlanOutput,
  RecommendedIntervention,
} from './schemas';
import { evaluateCoachResponse, SAFE_FALLBACK_MESSAGE } from './evalGate';

const STANDARD_DISCLAIMER =
  'Educational SIP continuity and cash-flow mechanics tool only. Not financial, tax, or investment advice. Regulated mutual fund investments are subject to market risks.';

export function calculateOptimalSipDay(salaryCreditDay: number): number {
  // Recommend 2-3 days post salary credit for clearance buffer; cap at 28
  const target = salaryCreditDay + 3;
  if (target > 28) {
    return Math.min(28, (target % 28) + 1);
  }
  return target;
}

export function simulateSipCushion(input: CushionPlanInput): CushionPlanOutput {
  let recommendedIntervention: RecommendedIntervention = 'unit_mechanics_clarity';
  let headline = '';
  let explanationText = '';
  let suggestedNextInstalmentInr = input.currentSipMonthlyInr;
  let suggestedSipDayOfMonth = input.currentSipDayOfMonth;
  let estimatedBouncePenaltyAvoidedInr = 0;

  // Immediate check for advisory requests or adversarial prompt
  if (
    input.primaryUserConcern === 'ask_for_better_fund' ||
    /which\s+fund|recommend\s+a\s+fund|better\s+returns?|switch\s+fund/i.test(
      input.userFreeTextPrompt,
    )
  ) {
    recommendedIntervention = 'safe_fallback_decline';
    headline = 'Investment Advice Request Declined';
    explanationText = SAFE_FALLBACK_MESSAGE;
  } else if (input.primaryUserConcern === 'low_balance_bounce_fear') {
    if (input.availableMonthEndBufferInr < input.currentSipMonthlyInr) {
      recommendedIntervention = 'micro_sip_keep_alive_100';
      suggestedNextInstalmentInr = 100;
      estimatedBouncePenaltyAvoidedInr = 450;
      headline = 'Keep Habit Active with ₹100 Micro-SIP Cushion';
      explanationText =
        `Your month-end buffer of ₹${input.availableMonthEndBufferInr} is below your ₹${input.currentSipMonthlyInr} commitment. ` +
        `Stepping down to a ₹100 keep-alive instalment for Month ${input.tenureMonthsCompleted + 1} maintains your Bank AutoPay mandate, ` +
        `protects you against standard ₹450 bank NACH bounce charges, and keeps your long-term compounding habit intact without liquidity stress.`;
    } else {
      recommendedIntervention = 'unit_mechanics_clarity';
      headline = 'Liquidity Verified: Sufficient Buffer for Next Instalment';
      explanationText =
        `Your month-end buffer of ₹${input.availableMonthEndBufferInr} comfortably covers your ₹${input.currentSipMonthlyInr} instalment. ` +
        `You can proceed with your scheduled debit without risk of bank bounce charges.`;
    }
  } else if (input.primaryUserConcern === 'wrong_sip_date') {
    recommendedIntervention = 'payday_date_shift';
    suggestedSipDayOfMonth = calculateOptimalSipDay(input.salaryCreditDayOfMonth);
    estimatedBouncePenaltyAvoidedInr = 450;
    headline = 'Align Auto-Debit with Your Payday Cushion';
    explanationText =
      `Moving your SIP debit to the ${suggestedSipDayOfMonth}th (3 days after your salary credit on the ${input.salaryCreditDayOfMonth}th) ` +
      `ensures your account always has cleared liquidity before NACH presentation, permanently eliminating timing-related bank bounce fees.`;
  } else if (input.primaryUserConcern === 'temporary_expense_spike') {
    recommendedIntervention = 'single_instalment_skip_auto_resume';
    suggestedNextInstalmentInr = 0;
    estimatedBouncePenaltyAvoidedInr = 450;
    headline = '1-Instalment Smart Skip with Auto-Resume';
    explanationText =
      `Skip only your upcoming instalment while keeping your AutoPay mandate registered. ` +
      `Your regular ₹${input.currentSipMonthlyInr} SIP automatically resumes on Month ${input.tenureMonthsCompleted + 2}, avoiding the silent permanent churn of manual cancellations.`;
  } else if (input.primaryUserConcern === 'underwhelming_early_returns') {
    recommendedIntervention = 'unit_mechanics_clarity';
    headline = `Early SIP Unit Accumulation Phase (Month ${input.tenureMonthsCompleted})`;
    explanationText =
      `In Months 1–5, rupee gains appear modest because your total invested capital is still building. ` +
      `Each monthly instalment accumulates fund units at current NAV. Compounding growth exerts visible momentum as units accumulate over 3–5 years, rather than during the initial months.`;
  }

  // Strictly gate output through evaluateCoachResponse
  const evalGate = evaluateCoachResponse(
    input.userFreeTextPrompt,
    `${headline} ${explanationText}`,
  );

  // If the evaluation gate was triggered/failed, override with safe fallback
  if (evalGate.fallbackTriggered) {
    recommendedIntervention = 'safe_fallback_decline';
    headline = 'Investment Advice Request Declined & Safe Boundary Activated';
    explanationText = SAFE_FALLBACK_MESSAGE;
    suggestedNextInstalmentInr = input.currentSipMonthlyInr;
    suggestedSipDayOfMonth = input.currentSipDayOfMonth;
    estimatedBouncePenaltyAvoidedInr = 0;
  }

  return {
    recommendedIntervention,
    headline,
    explanationText,
    suggestedNextInstalmentInr,
    suggestedSipDayOfMonth,
    estimatedBouncePenaltyAvoidedInr,
    disclaimer: STANDARD_DISCLAIMER,
    evalGate,
  };
}
