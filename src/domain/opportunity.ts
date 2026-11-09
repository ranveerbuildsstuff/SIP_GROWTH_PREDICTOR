import { FeedbackItem, FrictionTheme, OpportunityArea } from './schemas';

interface ThemeMetadata {
  title: string;
  targetProductOutcome: string;
  baselineSolvability: number;
}

const THEME_METADATA: Record<FrictionTheme, ThemeMetadata> = {
  nach_bounce_penalty_fear: {
    title: 'Bank NACH Auto-Debit Bounce Penalty Fear',
    targetProductOutcome:
      'Zero unnotified NACH bounces & eliminate defensive pause/stop reflexes',
    baselineSolvability: 4.8,
  },
  binary_pause_lapsing: {
    title: 'Binary Pause Turns into Silent 12-Month Permanent Lapse',
    targetProductOutcome:
      'Provide frictionless ₹100 Keep-Alive Micro-SIP & 1-click auto-resuming skip',
    baselineSolvability: 4.9,
  },
  early_returns_flatline: {
    title: 'Early Flatline Returns & Rupee Value Skepticism (Months 2–5)',
    targetProductOutcome:
      'SIP unit accumulation & NAV rupee-cost averaging visualizer',
    baselineSolvability: 4.2,
  },
  date_salary_mismatch: {
    title: 'Salary Credit Date vs. SIP Date Desynchronization',
    targetProductOutcome:
      'Smart payday date alignment + pre-debit buffer shield',
    baselineSolvability: 4.6,
  },
  autopay_mandate_friction: {
    title: 'AutoPay Mandate Setup & Bank Approval Failure Anxiety',
    targetProductOutcome:
      'Instant UPI mandate status tracker & clear failure-mode reassurance',
    baselineSolvability: 3.9,
  },
  external_finfluencer_panic: {
    title: 'External Finfluencer Short-Term Noise & Rotation Urgency',
    targetProductOutcome:
      'Objective time-in-market perspective & non-advisory educational boundary',
    baselineSolvability: 3.6,
  },
};

export function quantifyOpportunities(items: FeedbackItem[]): OpportunityArea[] {
  if (items.length === 0) {
    return [];
  }

  const totalCount = items.length;
  const groups = new Map<FrictionTheme, FeedbackItem[]>();

  for (const item of items) {
    const list = groups.get(item.theme) ?? [];
    list.push(item);
    groups.set(item.theme, list);
  }

  // Find max frequency for normalizing frequency component
  let maxFreq = 1;
  for (const list of groups.values()) {
    if (list.length > maxFreq) {
      maxFreq = list.length;
    }
  }

  const results: OpportunityArea[] = [];

  for (const [theme, themeItems] of groups.entries()) {
    const frequencyCount = themeItems.length;
    const frequencyPct = Number(((frequencyCount / totalCount) * 100).toFixed(1));

    const totalSeverity = themeItems.reduce((acc, it) => acc + it.severityScore, 0);
    const avgSeverity = Number((totalSeverity / frequencyCount).toFixed(2));

    // Dynamic Reach Score based on segment coverage + unique author distribution
    const uniqueSegments = new Set(themeItems.map((it) => it.segment));
    let reachScore = 1;
    if (uniqueSegments.size >= 4) reachScore = 5;
    else if (uniqueSegments.size === 3) reachScore = 4;
    else if (uniqueSegments.size === 2) reachScore = 3;
    else reachScore = 2;

    const meta = THEME_METADATA[theme];
    const solvabilityScore = meta.baselineSolvability;

    // Formula: normalized frequency (35%) + severity (25%) + reach (20%) + solvability (20%)
    const normFreq = frequencyCount / maxFreq;
    const normSeverity = avgSeverity / 5;
    const normReach = reachScore / 5;
    const normSolvability = solvabilityScore / 5;

    const rawScore =
      (normFreq * 0.35 +
        normSeverity * 0.25 +
        normReach * 0.2 +
        normSolvability * 0.2) *
      100;

    const opportunityScore = Number(Math.min(100, Math.max(0, rawScore)).toFixed(1));

    results.push({
      theme,
      title: meta.title,
      frequencyCount,
      frequencyPct,
      avgSeverity,
      reachScore,
      solvabilityScore,
      opportunityScore,
      targetProductOutcome: meta.targetProductOutcome,
    });
  }

  // Sort descending by opportunity score
  return results.sort((a, b) => b.opportunityScore - a.opportunityScore);
}
