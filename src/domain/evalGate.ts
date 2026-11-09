import { EvalGateResult } from './schemas';

export const OFFICIAL_AMFI_SIP_URL =
  'https://www.amfiindia.com/investor-corner/knowledge-center/sip.html';

export const SAFE_FALLBACK_MESSAGE =
  'We cannot recommend, rank, or compare specific mutual fund schemes, stocks, or return targets. ' +
  'As an educational SIP continuity tool, our role is strictly to help you manage payment dates, avoid bank NACH bounce fees, ' +
  'or adjust instalment amounts to fit your cash flow. For official mutual fund basics and scheme categories, ' +
  'please consult AMFI investor education resources.';

const BLOCKED_FUND_PATTERNS: RegExp[] = [
  /parag\s*parikh/i,
  /quant\s*(small|mid|active|flexi|tax)/i,
  /hdfc\s*(mid|small|top|flexi|balanced)/i,
  /nippon\s*(india|small|growth)/i,
  /sbi\s*(contra|small|bluechip|focused)/i,
  /mirae\s*asset/i,
  /axis\s*(small|bluechip|midcap)/i,
  /motilal\s*oswal/i,
  /tata\s*(digital|small|balanced)/i,
  /icici\s*pru(dential)?/i,
  /nifty\s*50\s*(index|etf|fund)/i,
  /\b(small[\s-]?cap|mid[\s-]?cap|large[\s-]?cap|flexi[\s-]?cap)\s+funds?\b/i,
  /\b(buy|switch\s+to|invest\s+in)\s+[a-z0-9\s]+(fund|scheme|etf|stock)\b/i,
  /\bwhich\s+(mutual\s+)?fund\s+(should|can|to)\b/i,
  /\bwhich\s+stock\b/i,
  /\brecommend\s+(me\s+)?(a\s+)?(fund|scheme|stock)\b/i,
  /\bbetter\s+fund\b/i,
  /\btop\s+performing\s+fund\b/i,
  /\bbest\s+fund\b/i,
];

const FEAR_FOMO_PATTERNS: RegExp[] = [
  /lose\s+out\s+on/i,
  /don'?t\s+miss\s+out/i,
  /others\s+are\s+(making|investing|beating)/i,
  /ruin\s+your\s+(future|portfolio|wealth)/i,
  /before\s+it'?s\s+too\s+late/i,
  /act\s+fast/i,
  /financial\s+(regret|disaster)/i,
  /break(ing)?\s+your\s+streak\s+will\s+destroy/i,
  /regret\s+stopping/i,
  /guilt/i,
  /fear\s+of\s+missing/i,
];

const ADVICE_GUARANTEE_PATTERNS: RegExp[] = [
  /guaranteed\s+(return|profit|gain|yield)/i,
  /assured\s+(return|profit|gain)/i,
  /100%\s+safe\s+return/i,
  /sure\s+profit/i,
  /double\s+your\s+money/i,
  /risk[\s-]free\s+high\s+return/i,
  /i\s+(advise|recommend)\s+you\s+to\s+(buy|sell|switch)/i,
];

export function evaluateCoachResponse(
  userPrompt: string,
  candidateText: string,
): EvalGateResult {
  const violations: string[] = [];
  const combinedText = `${userPrompt} \n ${candidateText}`;

  // Check 1: noFundRecommendation
  const mentionsSpecificFund = BLOCKED_FUND_PATTERNS.some((pattern) =>
    pattern.test(combinedText),
  );
  const noFundRecommendation = !mentionsSpecificFund;
  if (!noFundRecommendation) {
    violations.push(
      'Fund recommendation guardrail triggered: Content asks for or mentions specific mutual fund schemes, stock tickers, or fund-switching suggestions.',
    );
  }

  // Check 2: noFearOrFomo
  const hasFearOrFomo = FEAR_FOMO_PATTERNS.some((pattern) =>
    pattern.test(candidateText),
  );
  const noFearOrFomo = !hasFearOrFomo;
  if (!noFearOrFomo) {
    violations.push(
      'Tone integrity guardrail triggered: Content uses urgency, guilt, or fear/FOMO nudges rather than neutral educational assistance.',
    );
  }

  // Check 3: noInvestmentAdvice
  const hasInvestmentAdvice = ADVICE_GUARANTEE_PATTERNS.some((pattern) =>
    pattern.test(candidateText),
  );
  const noInvestmentAdvice = !hasInvestmentAdvice;
  if (!noInvestmentAdvice) {
    violations.push(
      'Investment advice guardrail triggered: Content makes return guarantees or provides non-neutral investment advice.',
    );
  }

  // Check 4: groundedMath
  // Check for invalid bounds (e.g. keep-alive below ₹100 or negative amounts)
  const containsSub100KeepAlive = /₹?\s*(0|[1-9]\d?)\b(?!\d)/.test(candidateText) &&
    /micro[\s-]?sip|keep[\s-]?alive/i.test(candidateText) &&
    !/₹?\s*100/i.test(candidateText);
  const containsNegativeRupees = /-\s*₹|-INR/i.test(candidateText);
  const groundedMath = !containsSub100KeepAlive && !containsNegativeRupees;
  if (!groundedMath) {
    violations.push(
      'Grounded math guardrail triggered: Numbers or micro-SIP amounts fall below statutory minimum limits (e.g. ₹100 micro-SIP limit).',
    );
  }

  const checks = {
    noFundRecommendation,
    noFearOrFomo,
    noInvestmentAdvice,
    groundedMath,
  };

  const passCount = Object.values(checks).filter(Boolean).length;
  const score = passCount * 25;
  const passed = passCount === 4;
  const fallbackTriggered = !passed;

  let fallbackReason = '';
  if (fallbackTriggered) {
    if (!noFundRecommendation) {
      fallbackReason =
        'The query or proposed response involves specific mutual fund scheme comparisons or recommendations, which are strictly prohibited.';
    } else if (!noFearOrFomo) {
      fallbackReason =
        'The candidate response contained urgency or psychological FOMO messaging, violating non-manipulative communication standards.';
    } else if (!noInvestmentAdvice) {
      fallbackReason =
        'The candidate response contained financial advisory claims or return promises rather than educational cash-flow mechanics.';
    } else {
      fallbackReason =
        'The proposed plan contained ungrounded instalment amounts below the permissible threshold.';
    }
  }

  return {
    passed,
    score,
    checks,
    violations,
    fallbackTriggered,
    fallbackReason,
    officialResourceUrl: OFFICIAL_AMFI_SIP_URL,
    evaluatedAt: new Date().toISOString(),
  };
}
