import { AiCorrectionCase } from '../domain/schemas';

/**
 * 3 Documented AI Corrections Cases
 * Demonstrates where human PM judgment overrode raw generative AI proposals:
 * 1. Discovery Stage: Rejecting generic "market crash" taxonomy for grounded bank penalty reality.
 * 2. Framing Stage: Rejecting gamified FOMO/streak mechanics for calm, non-judgmental cash cushions.
 * 3. MVP Stage: Blocking mutual fund scheme/category switching to strictly obey SEBI RIA guardrails.
 */
export const aiCorrectionCases: AiCorrectionCase[] = [
  {
    id: 'ai-corr-001',
    stage: 'discovery_theme_clustering',
    title:
      'Rejection of Generic "Market Crash / Market Volatility" Theme Clustering',
    rawAiOutput:
      '54% of SIP pauses between Month 2 and Month 6 are driven by "Market Volatility Anxiety". Recommendation: Implement real-time market sentiment reassurance widgets showing historical 10-year Nifty 50 upward trajectory to calm nervous users.',
    humanCorrection:
      'Rejected generic market crash taxonomy. Deep qualitative and transaction-level review revealed that only 8% of early-tenure drop-offs cited market corrections. Over 62% were caused by operational month-end liquidity crunches, bank NACH bounce penalties (Rs 295–Rs 590), and salary credit timing mismatches (salary on 5th–7th vs. SIP debit on 1st–3rd). Recategorized into "nach_bounce_penalty_fear" and "date_salary_mismatch".',
    whyRejected:
      'Conflates macro equity volatility with personal liquidity constraints. Reassuring an investor that "markets recover in 10 years" when their bank account has Rs 350 and is about to be debited an ECS penalty damages trust and ignores the actual operational friction causing the pause.',
    evidenceRef:
      'Play Store reviews #002, #006, #012, #022; Reddit r/mutualfunds threads; and Research Interview #1 (Aditi S.).',
  },
  {
    id: 'ai-corr-002',
    stage: 'problem_framing_rejection',
    title:
      'Rejection of Gamified "SIP Streak Savers" and Loss-Aversion Urgency Nudges',
    rawAiOutput:
      'Design a "Duolingo-style SIP Streak" feature with urgent push notifications: "⚠️ Don\'t break your 4-month streak! You will lose Rs 18,400 in compounded wealth!" Add a 24-hour countdown timer to deposit missing funds before the streak resets to zero.',
    humanCorrection:
      'Completely rejected gamification, artificial streaks, loss-aversion guilt, and countdown timers. Replaced with respectful, zero-friction structural cushions: the "Rs 100 Keep-Alive Micro-SIP" and "Payday Date Shift". The copy is strictly calm, empathetic, and non-judgmental, acknowledging real cash-flow fluctuations.',
    whyRejected:
      'Violates SEBI investor protection ethos and fellowship non-negotiable guardrails ("NO Fear, FOMO, or Urgency Nudges"). Young investors facing real financial emergencies experience gamified guilt as harassment, driving app uninstalls and permanent mandate revocations.',
    evidenceRef:
      'Fellowship Non-Negotiable Guardrails (Rule #2); SEBI Investor Protection Code; Research Interview #2 (Rahul V.) & #5 (Vikram B.).',
  },
  {
    id: 'ai-corr-003',
    stage: 'mvp_guardrail_correction',
    title:
      'Blocking Mutual Fund Category Switching and Enforcing Pure Instalment/Date Adjustments',
    rawAiOutput:
      'In response to Month 3 early flatline returns, the MVP assistant generated: "Your current large-cap fund has delivered only 0.4% in 3 months. Consider switching your SIP to Quant Small Cap or a momentum fund which have generated over 24% in the last 12 months for faster growth."',
    humanCorrection:
      'Hard-blocked fund switching, scheme recommendations, and return comparisons. Enforced a deterministic domain engine and eval gate (`evaluateCoachResponse` with `noFundRecommendation` check). The MVP Coach only addresses cash-flow mechanics (unit accumulation math, Rs 100 micro-SIP step-down, payday date shift), explicitly declining fund-picking.',
    whyRejected:
      'Violates SEBI (Investment Advisers) Regulations 2013 and Fellowship Non-Negotiable Rule #1 ("NO Fund or Stock Recommendations"). Groww operates as an execution-only platform. AI assistants must never recommend switching schemes or promise past momentum as future performance.',
    evidenceRef:
      'SEBI RIA Regulations 2013; AMFI Code of Conduct; Eval Gate Guardrail `noFundRecommendation`; Golden Set Items #4, #8, #16.',
  },
];
