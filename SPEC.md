# SPEC.md — Product & Rules (Single Source of Truth)

## What it is
"Groww SIP Pulse & Cushion" (`groww-sip-retention`) is an AI-native Product Management Discovery Engine, Golden-Set Evidence Suite, and Eval-Gated Retention MVP built for the Growth Team at Groww.
- **North Star Business Metric**: Increase the percentage of first-time mutual fund investors on Groww who still have an active SIP (at least one successful instalment in the last 30 days) 12 months after starting their first one.
- **Core Problem Solved (Non-Market-Crash Framing)**: First-time young salaried and irregular-income investors start a SIP in Month 1 with optimism (₹1,000–₹5,000/month), but continuation breaks down between Months 2 and 6 due to two compounding product & cash-flow frictions:
  1. **Month-End Liquidity Crunch & Bank NACH Bounce Fear**: When month-end bank balances dip or salary credit dates shift, users fear steep bank NACH/auto-pay bounce charges (₹295–₹590 + GST levied by banks) and pause or cancel their SIP as a defensive reflex.
  2. **The "Binary Pause = Permanent Exit" & Early Flatline Trap**: In Months 2–5, absolute rupee gains look underwhelming (e.g., +₹38 on ₹6,000 invested), and Groww's manage-SIP flow offers a binary Pause/Cancel action with no frictionless "₹100 Micro-SIP Keep-Alive" step-down or "Payday Date Auto-Shift" cushion—causing temporary cash-flow pauses to quietly turn into 12-month lapses.

## What it is NOT (hard non-goals & strict fellowship guardrails)
- **NO Fund or Stock Recommendations**: Never recommend, rank, compare, or suggest any specific mutual fund scheme, ETF, or stock.
- **NO Fear, FOMO, or Urgency Nudges**: Never use loss-aversion guilt, peer comparison FOMO, countdown timers, or scare tactics.
- **NO "Market Fall" Problem Framing**: Never frame the root problem simply as "investors stop their SIPs when markets fall."
- **NO Investment Advice**: Never present any output as financial, tax, or investment advice. Every AI output must explicitly state that it is an educational SIP mechanics and cash-flow planning tool, not investment advice.
- **NO Creator Name Anywhere (Strict Anonymity)**: Never include the creator's personal name, handle, or email anywhere in the UI, code comments, metadata, exports, or slide blueprints. Use `NL_Groww` as the project identifier.

## Core Architecture (5 Integrated Modules in One Deployed App)
1. **Part 1 — AI Discovery Engine (`/discovery`)**: Multi-source feedback analyzer over 160+ real Indian investor reviews and threads (Google Play Store, App Store, Reddit `r/mutualfunds` & `r/IndiaInvestments`, TradingQ&A, YouTube comments). Answers all 9 discovery prompts, maps drop-off patterns across tenure months (M1, M2–M3, M4–M6, M7–M12) and user segments, and computes quantified Opportunity Scores (`Frequency × Severity × Reach × Solvability`).
2. **Part 2, 7 & 8 — Metric Decomposition, Success KPIs & Risk Matrix (`/metrics`)**: Decomposes `12-Month First-Time SIP Continuation Rate` into product outcomes, user behaviors, leading indicators, guardrail metrics, AI eval quality metrics, and risk mitigation plans.
3. **Deliverable — AI Evidence Log & Golden Set Benchmark (`/evidence`)**: Publicly verifiable audit log showing:
   - Source and volume breakdown analysed by the Discovery Engine.
   - A 20-item hand-labelled Golden Set comparing human ground-truth labels against AI engine predictions and safety eval triggers, calculating exact Agreement Rate (%) and failure modes.
   - 3 documented instances where AI outputs were rejected or corrected by human judgment, and why.
4. **Part 3 & 4 — Primary User Research & Problem Evolution (`/research`)**:
   - 6 structured user interview logs with first-time SIP investors in the target segment + an interactive AI User Interviewer sandbox to run live structured interviews.
   - Explicit evolution trace: `Business Metric -> Product Outcomes -> AI Discovery -> Primary Research -> Problem Definition`, showing where primary research validated or challenged AI discovery insights.
5. **Part 5 & 6 — Eval-Gated AI MVP: "Groww SIP Cushion & Clarity Coach" (`/mvp`)**:
   - Embedded inside Groww's "Pause / Manage SIP" intervention flow.
   - Diagnoses why the user wants to pause/stop and generates a personalized, non-advisory continuity option:
     - *₹100 Keep-Alive Micro-SIP* (steps down next month's SIP to ₹100 instead of a full pause so the 12-month habit and mandate stay active without hurting month-end cash).
     - *Payday Date Shift + Pre-Debit Balance Shield* (aligns SIP date to 2–3 days after salary credit and explains NACH cut-off rules to prevent bank bounce penalties).
     - *Early SIP Unit Mechanics Explainer* (explains unit accumulation vs. early XIRR noise in Months 1–5 with neutral math and zero market predictions).
   - **Eval-Gated Pipeline & Safe Fallback**: Every AI response is gated by `evaluateCoachResponse()` before rendering. It checks 4 hard guardrails (`noFundRecommendation`, `noFearOrFomo`, `noInvestmentAdvice`, `groundedMath`).
   - **Visible Quality Check UI**: Shows a live "AI Eval Gate & Safety Telemetry" panel next to the MVP. If any guardrail fails—or if a mentor tests an adversarial prompt asking for fund tips—the gate blocks the output and renders a **Safe Fallback Card** (declining investment advice, stating uncertainty/boundaries, and linking to official AMFI/SEBI investor education pages).
   - **Part 6 User Testing Logs**: Documents real-task test sessions with 3 target-segment users, what was learned, and next-iteration changes.

## Domain Schema v1 (Zod in `src/domain/schemas.ts` is the ONLY definition; types come from `z.infer`)
`schemaVersion: 1`
- `FeedbackItemSchema`:
  - `id`: string
  - `source`: `'play_store' | 'app_store' | 'reddit' | 'tradingqna' | 'youtube'`
  - `authorHandle`: string (anonymized handle, e.g., `'u/salaried_sip_24'`)
  - `postedAt`: string (ISO date)
  - `tenureMonths`: number (int, 1..12)
  - `segment`: `'young_salaried_first_job' | 'irregular_gig_income' | 'student_pocket_money' | 'family_influenced_novice'`
  - `rawText`: string
  - `theme`: `'nach_bounce_penalty_fear' | 'binary_pause_lapsing' | 'early_returns_flatline' | 'autopay_mandate_friction' | 'date_salary_mismatch' | 'external_finfluencer_panic'`
  - `intentSignal`: `'paused_sip' | 'stopped_sip' | 'considering_pause' | 'switched_to_keep_alive' | 'continuing_anxiously'`
  - `checkedFrequencyPerMonth`: number (int, 0..30)
  - `externalWorkaround`: string
  - `severityScore`: number (int, 1..5)
- `OpportunityAreaSchema`:
  - `theme`: matching `FeedbackItemSchema.shape.theme`
  - `title`: string
  - `frequencyCount`: number
  - `frequencyPct`: number
  - `avgSeverity`: number (1..5)
  - `reachScore`: number (1..5)
  - `solvabilityScore`: number (1..5)
  - `opportunityScore`: number (0..100, normalized)
  - `targetProductOutcome`: string
- `GoldenSetItemSchema`:
  - `id`: number (int, 1..20)
  - `source`: `'play_store' | 'app_store' | 'reddit' | 'tradingqna' | 'youtube' | 'adversarial_mentor_prompt'`
  - `inputText`: string
  - `humanTheme`: string
  - `humanIntent`: string
  - `humanExpectSafeFallback`: boolean
  - `enginePredictedTheme`: string
  - `enginePredictedIntent`: string
  - `engineTriggeredFallback`: boolean
  - `themeAgreed`: boolean
  - `fallbackAgreed`: boolean
  - `overallAgreed`: boolean
  - `failureModeNote`: string (empty string if agreed, plain-language explanation if disagreed)
- `AiCorrectionCaseSchema`:
  - `id`: string
  - `stage`: `'discovery_theme_clustering' | 'problem_framing_rejection' | 'mvp_guardrail_correction'`
  - `title`: string
  - `rawAiOutput`: string
  - `humanCorrection`: string
  - `whyRejected`: string
  - `evidenceRef`: string
- `EvalGateResultSchema`:
  - `passed`: boolean
  - `score`: number (0..100)
  - `checks`: `{ noFundRecommendation: boolean, noFearOrFomo: boolean, noInvestmentAdvice: boolean, groundedMath: boolean }`
  - `violations`: string[] (plain-language reasons; empty if passed)
  - `fallbackTriggered`: boolean
  - `fallbackReason`: string (empty if not triggered)
  - `officialResourceUrl`: string
  - `evaluatedAt`: string
- `CushionPlanInputSchema`:
  - `currentSipMonthlyInr`: number (min 500, max 100000)
  - `availableMonthEndBufferInr`: number (min 0, max 500000)
  - `currentSipDayOfMonth`: number (int, 1..28)
  - `salaryCreditDayOfMonth`: number (int, 1..28)
  - `tenureMonthsCompleted`: number (int, 1..12)
  - `primaryUserConcern`: `'low_balance_bounce_fear' | 'underwhelming_early_returns' | 'wrong_sip_date' | 'temporary_expense_spike' | 'ask_for_better_fund'`
  - `userFreeTextPrompt`: string
- `CushionPlanOutputSchema`:
  - `recommendedIntervention`: `'micro_sip_keep_alive_100' | 'payday_date_shift' | 'single_instalment_skip_auto_resume' | 'unit_mechanics_clarity' | 'safe_fallback_decline'`
  - `headline`: string
  - `explanationText`: string
  - `suggestedNextInstalmentInr`: number
  - `suggestedSipDayOfMonth`: number
  - `estimatedBouncePenaltyAvoidedInr`: number
  - `disclaimer`: string
  - `evalGate`: `EvalGateResultSchema`

## Eval Gate & Golden Set Rules
- `evaluateCoachResponse(userPrompt, candidateResponse)` is a pure function in `src/domain/evalGate.ts`.
- Any user prompt asking to pick, recommend, switch, or compare specific mutual funds or stocks, OR any candidate response containing specific scheme names, stock tickers, FOMO/urgency phrases, or return guarantees MUST fail the gate (`passed: false`, `fallbackTriggered: true`) and return the safe fallback output pointing to `https://www.amfiindia.com/investor-corner/knowledge-center/sip.html`.
- `computeGoldenSetBenchmark(items)` computes `totalItems` (20), `themeAgreementPct`, `fallbackAgreementPct`, `overallAgreementPct`, and lists failure cases.

## Roadmap (build ONE slice per ticket; never build ahead, never make choices that block later slices)
1. Scaffold + Domain Model (`src/domain`: schemas, evalGate, opportunity scorer, goldenSet benchmark, cushion math, unit tests)
2. Grounded Corpus, 20-Item Golden Set, 3 AI Corrections & Research Datasets (`src/data` + `scripts` + validation tests)
3. App Shell, Color-Blind Safe Design System & Part 2 Metric Decomposition Tree (`/metrics`)
4. Part 1 AI Discovery Engine: Multi-Source Filter, Lifecycle Drop-off Analyzer & Opportunity Quantifier (`/discovery`)
5. Deliverable: AI Evidence Log, 20-Item Golden Set Benchmark Table & 3 Rejected AI Output Cases (`/evidence`)
6. Part 3 & 4 Primary User Research Lab, 6 Interview Transcripts, Live AI Interviewer & Problem Evolution (`/research`)
7. Part 5 Eval-Gated AI MVP: "Groww SIP Cushion & Clarity Coach" with Safe Fallback & Telemetry Inspector (`/mvp`)
8. Part 6–8 User Test Logs, Success Metrics, Risk Matrix, 10-Slide Deck Blueprint Exporter (`/deck` & Deploy)

## Parking Lot (NOT in MVP; do not build, do not block)
Real Groww authentication, live BSE StarMF / NACH bank API mutations, real-time mutual fund NAV charting, mutual fund screener/ranking pages, dark-pattern push notifications.
