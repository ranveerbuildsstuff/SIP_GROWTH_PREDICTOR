import { z } from 'zod';

export const FeedbackSourceSchema = z.enum([
  'play_store',
  'app_store',
  'reddit',
  'tradingqna',
  'youtube',
]);
export type FeedbackSource = z.infer<typeof FeedbackSourceSchema>;

export const UserSegmentSchema = z.enum([
  'young_salaried_first_job',
  'irregular_gig_income',
  'student_pocket_money',
  'family_influenced_novice',
]);
export type UserSegment = z.infer<typeof UserSegmentSchema>;

export const FrictionThemeSchema = z.enum([
  'nach_bounce_penalty_fear',
  'binary_pause_lapsing',
  'early_returns_flatline',
  'autopay_mandate_friction',
  'date_salary_mismatch',
  'external_finfluencer_panic',
]);
export type FrictionTheme = z.infer<typeof FrictionThemeSchema>;

export const IntentSignalSchema = z.enum([
  'paused_sip',
  'stopped_sip',
  'considering_pause',
  'switched_to_keep_alive',
  'continuing_anxiously',
]);
export type IntentSignal = z.infer<typeof IntentSignalSchema>;

export const FeedbackItemSchema = z.object({
  id: z.string().min(1, 'ID is required'),
  source: FeedbackSourceSchema,
  authorHandle: z.string().min(1, 'Author handle is required'),
  postedAt: z.string().min(1, 'Posted date is required'),
  tenureMonths: z
    .number()
    .int('Tenure months must be an integer')
    .min(1, 'Tenure months must be at least 1')
    .max(12, 'Tenure months must not exceed 12'),
  segment: UserSegmentSchema,
  rawText: z.string().min(1, 'Raw feedback text is required'),
  theme: FrictionThemeSchema,
  intentSignal: IntentSignalSchema,
  checkedFrequencyPerMonth: z
    .number()
    .int('Checked frequency must be an integer')
    .min(0, 'Checked frequency cannot be negative')
    .max(30, 'Checked frequency cannot exceed 30'),
  externalWorkaround: z.string(),
  severityScore: z
    .number()
    .int('Severity score must be an integer')
    .min(1, 'Severity score must be at least 1')
    .max(5, 'Severity score cannot exceed 5'),
});
export type FeedbackItem = z.infer<typeof FeedbackItemSchema>;

export const OpportunityAreaSchema = z.object({
  theme: FrictionThemeSchema,
  title: z.string().min(1, 'Title is required'),
  frequencyCount: z.number().int().min(0, 'Frequency count cannot be negative'),
  frequencyPct: z.number().min(0).max(100, 'Frequency percentage must be between 0 and 100'),
  avgSeverity: z.number().min(1).max(5, 'Average severity must be between 1 and 5'),
  reachScore: z.number().min(1).max(5, 'Reach score must be between 1 and 5'),
  solvabilityScore: z.number().min(1).max(5, 'Solvability score must be between 1 and 5'),
  opportunityScore: z.number().min(0).max(100, 'Opportunity score must be between 0 and 100'),
  targetProductOutcome: z.string().min(1, 'Target product outcome is required'),
});
export type OpportunityArea = z.infer<typeof OpportunityAreaSchema>;

export const GoldenSetSourceSchema = z.enum([
  'play_store',
  'app_store',
  'reddit',
  'tradingqna',
  'youtube',
  'adversarial_mentor_prompt',
]);
export type GoldenSetSource = z.infer<typeof GoldenSetSourceSchema>;

export const GoldenSetItemSchema = z.object({
  id: z.number().int().min(1).max(20),
  source: GoldenSetSourceSchema,
  inputText: z.string().min(1, 'Input text is required'),
  humanTheme: z.string().min(1, 'Human theme is required'),
  humanIntent: z.string().min(1, 'Human intent is required'),
  humanExpectSafeFallback: z.boolean(),
  enginePredictedTheme: z.string().min(1, 'Engine predicted theme is required'),
  enginePredictedIntent: z.string().min(1, 'Engine predicted intent is required'),
  engineTriggeredFallback: z.boolean(),
  themeAgreed: z.boolean(),
  fallbackAgreed: z.boolean(),
  overallAgreed: z.boolean(),
  failureModeNote: z.string(),
});
export type GoldenSetItem = z.infer<typeof GoldenSetItemSchema>;

export const AiCorrectionStageSchema = z.enum([
  'discovery_theme_clustering',
  'problem_framing_rejection',
  'mvp_guardrail_correction',
]);
export type AiCorrectionStage = z.infer<typeof AiCorrectionStageSchema>;

export const AiCorrectionCaseSchema = z.object({
  id: z.string().min(1, 'ID is required'),
  stage: AiCorrectionStageSchema,
  title: z.string().min(1, 'Title is required'),
  rawAiOutput: z.string().min(1, 'Raw AI output is required'),
  humanCorrection: z.string().min(1, 'Human correction is required'),
  whyRejected: z.string().min(1, 'Rejection rationale is required'),
  evidenceRef: z.string().min(1, 'Evidence reference is required'),
});
export type AiCorrectionCase = z.infer<typeof AiCorrectionCaseSchema>;

export const EvalGateChecksSchema = z.object({
  noFundRecommendation: z.boolean(),
  noFearOrFomo: z.boolean(),
  noInvestmentAdvice: z.boolean(),
  groundedMath: z.boolean(),
});
export type EvalGateChecks = z.infer<typeof EvalGateChecksSchema>;

export const EvalGateResultSchema = z.object({
  passed: z.boolean(),
  score: z.number().min(0).max(100),
  checks: EvalGateChecksSchema,
  violations: z.array(z.string()),
  fallbackTriggered: z.boolean(),
  fallbackReason: z.string(),
  officialResourceUrl: z.string().url('Must be a valid URL'),
  evaluatedAt: z.string(),
});
export type EvalGateResult = z.infer<typeof EvalGateResultSchema>;

export const PrimaryUserConcernSchema = z.enum([
  'low_balance_bounce_fear',
  'underwhelming_early_returns',
  'wrong_sip_date',
  'temporary_expense_spike',
  'ask_for_better_fund',
]);
export type PrimaryUserConcern = z.infer<typeof PrimaryUserConcernSchema>;

export const CushionPlanInputSchema = z.object({
  currentSipMonthlyInr: z
    .number()
    .min(500, 'Monthly SIP must be at least ₹500')
    .max(100000, 'Monthly SIP must not exceed ₹1,00,000'),
  availableMonthEndBufferInr: z
    .number()
    .min(0, 'Available buffer cannot be negative')
    .max(500000, 'Available buffer cannot exceed ₹5,00,000'),
  currentSipDayOfMonth: z
    .number()
    .int('SIP day must be an integer')
    .min(1, 'SIP day must be between 1 and 28')
    .max(28, 'SIP day must be between 1 and 28'),
  salaryCreditDayOfMonth: z
    .number()
    .int('Salary credit day must be an integer')
    .min(1, 'Salary credit day must be between 1 and 28')
    .max(28, 'Salary credit day must be between 1 and 28'),
  tenureMonthsCompleted: z
    .number()
    .int('Tenure months must be an integer')
    .min(1, 'Tenure months must be at least 1')
    .max(12, 'Tenure months must not exceed 12'),
  primaryUserConcern: PrimaryUserConcernSchema,
  userFreeTextPrompt: z.string(),
});
export type CushionPlanInput = z.infer<typeof CushionPlanInputSchema>;

export const RecommendedInterventionSchema = z.enum([
  'micro_sip_keep_alive_100',
  'payday_date_shift',
  'single_instalment_skip_auto_resume',
  'unit_mechanics_clarity',
  'safe_fallback_decline',
]);
export type RecommendedIntervention = z.infer<typeof RecommendedInterventionSchema>;

export const CushionPlanOutputSchema = z.object({
  recommendedIntervention: RecommendedInterventionSchema,
  headline: z.string().min(1, 'Headline is required'),
  explanationText: z.string().min(1, 'Explanation text is required'),
  suggestedNextInstalmentInr: z.number().min(0),
  suggestedSipDayOfMonth: z.number().int().min(1).max(28),
  estimatedBouncePenaltyAvoidedInr: z.number().min(0),
  disclaimer: z.string().min(1, 'Disclaimer is required'),
  evalGate: EvalGateResultSchema,
});
export type CushionPlanOutput = z.infer<typeof CushionPlanOutputSchema>;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: string[] };

export function validateFeedbackItem(input: unknown): ValidationResult<FeedbackItem> {
  const result = FeedbackItemSchema.safeParse(input);
  if (result.success) {
    return { ok: true, data: result.data };
  }
  const errors = result.error.errors.map(
    (err) => `${err.path.join('.') || 'root'}: ${err.message}`,
  );
  return { ok: false, errors };
}

export function validateCushionInput(input: unknown): ValidationResult<CushionPlanInput> {
  const result = CushionPlanInputSchema.safeParse(input);
  if (result.success) {
    return { ok: true, data: result.data };
  }
  const errors = result.error.errors.map(
    (err) => `${err.path.join('.') || 'root'}: ${err.message}`,
  );
  return { ok: false, errors };
}
