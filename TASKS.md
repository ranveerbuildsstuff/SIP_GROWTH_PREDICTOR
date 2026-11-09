# TASKS.md — Slice Task Lists

Build only the slice named by the user; mark it CURRENT while working.

Current slice: Slice 3 complete (App Shell, Color-Blind Safe Design System, Part 2 Metric Decomposition & Slice 3b Touch Target Fixes)

## Slice 1: Scaffold + Domain Model (`src/domain`)
- [x] Scaffold Vite + React + TypeScript (strict) + Tailwind CSS + React Router (`react-router-dom`) + Vitest + React Testing Library + ESLint + Prettier; configure scripts `dev`, `build`, `typecheck`, `lint`, `test`.
- [x] Create minimal placeholder home page (`src/App.tsx`) + smoke test (`src/App.test.tsx`), and `.gitkeep` placeholders in `src/data`, `src/services`, `src/ui`, `src/pages`, `src/lib`.
- [x] Create `src/domain/schemas.ts` with all v1 Zod schemas and inferred types (`FeedbackItem`, `OpportunityArea`, `GoldenSetItem`, `AiCorrectionCase`, `EvalGateResult`, `CushionPlanInput`, `CushionPlanOutput`) plus `validateFeedbackItem` and `validateCushionInput` returning plain-language errors (`{ ok: true, data } | { ok: false, errors: string[] }`).
- [x] Create `src/domain/evalGate.ts` with `evaluateCoachResponse(userPrompt: string, candidateText: string): EvalGateResult` and `SAFE_FALLBACK_MESSAGE`. Enforce the 4 checks (`noFundRecommendation`, `noFearOrFomo`, `noInvestmentAdvice`, `groundedMath`) and trigger safe fallback on adversarial fund-picking prompts or response violations.
- [x] Create `src/domain/opportunity.ts` with `quantifyOpportunities(items: FeedbackItem[]): OpportunityArea[]` (calculates frequency count/%, average severity, reach, solvability, and normalized 0–100 `opportunityScore`, sorted descending).
- [x] Create `src/domain/goldenSet.ts` with `computeGoldenSetBenchmark(items: GoldenSetItem[])` returning total count, theme agreement %, fallback agreement %, overall agreement %, and failure list.
- [x] Create `src/domain/cushionMath.ts` with `simulateSipCushion(input: CushionPlanInput): CushionPlanOutput` (computes deterministic non-advisory intervention: `micro_sip_keep_alive_100`, `payday_date_shift`, `single_instalment_skip_auto_resume`, `unit_mechanics_clarity`, or `safe_fallback_decline`, always gated by `evaluateCoachResponse`).
- [x] Add synthetic test fixtures in `tests/fixtures` with `tests/fixtures/README.md` and comprehensive unit tests in `src/domain/__tests__/` covering schemas, evalGate, opportunity scoring, goldenSet benchmark, and cushionMath.
- **Done when**: `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all pass with zero warnings/errors and all domain functions are unit-tested.

## Slice 2: Grounded Indian SIP Corpus, 20-Item Golden Set & Evidence Datasets (`src/data`)
- [x] Build `src/data/corpus.ts` containing 60+ deeply realistic, schema-validated multi-source feedback records across Play Store, App Store, Reddit (`r/mutualfunds`, `r/IndiaInvestments`), TradingQ&A, and YouTube comments spanning Months 1–12 and all 4 investor segments.
- [x] Build `src/data/goldenSetData.ts` containing the 20 hand-labelled Golden Set items (including normal feedback items and adversarial fund-tip prompts, with realistic human vs. engine labels demonstrating an 85%–90% agreement rate and 2–3 documented edge-case disagreements).
- [x] Build `src/data/aiCorrectionsData.ts` containing 3 detailed cases where raw AI output was rejected or corrected (1: rejecting generic "market crash" taxonomy; 2: correcting FOMO streak copy; 3: blocking fund-category switching suggestions).
- [x] Build `src/data/researchData.ts` containing 6 structured first-time SIP investor interview transcripts (Part 3) and 3 MVP usability test session logs (Part 6).
- [x] Build `src/data/dataService.ts` exposing pure query helpers (`getCorpusSummary`, `filterCorpus`, `getGoldenSetWithBenchmark`, `getAiCorrections`, `getResearchInterviews`, `getMvpUserTests`).
- [x] Add unit tests in `src/data/__tests__/dataService.test.ts` validating every single record against `src/domain/schemas.ts`.
- **Done when**: All datasets pass strict Zod validation, `getGoldenSetWithBenchmark` returns exact metrics for 20 items, and all 4 verification commands pass.

## Slice 3: App Shell, Color-Blind Safe Design System & Part 2 Metric Decomposition (`/metrics`)
- [x] Add `lucide-react`, `@fontsource/inter`, and `@fontsource/jetbrains-mono`.
- [x] Configure color-blind safe CSS variables and Tailwind tokens matching `DESIGN.md`.
- [x] Build reusable components in `src/ui`: `Button`, `Card`, `Badge`, `Tabs`, `Select`, `Input`, `Textarea`, `EvalGateBanner`, `EmptyState`.
- [x] Build persistent top navigation shell (`NL_Groww` anonymous header, quick links to `/discovery`, `/metrics`, `/evidence`, `/research`, `/mvp`, `/deck`, plus a mentor "Quick Guide" modal).
- [x] Build `src/pages/MetricsPage.tsx` (Part 2): interactive decomposition tree of `12-Month First-Time SIP Continuation Rate` into Product Outcomes, Cohort Behaviors, and Opportunity Levers linked to Discovery Engine scores.
- [x] Add component tests for the App Shell navigation and `MetricsPage`.
- **Done when**: App shell and `/metrics` render cleanly at 360px and 1280px, follow `DESIGN.md`, and all 4 verification commands pass.

## Slice 4: Part 1 AI Discovery Engine (`/discovery`)
- [ ] Build `src/pages/DiscoveryPage.tsx` answering the 9 Part 1 discovery questions using the multi-source corpus.
- [ ] Build interactive filters by Source (`play_store`, `reddit`, `tradingqna`, `youtube`, `app_store`), Tenure (`M1`, `M2-M3`, `M4-M6`, `M7-M12`), Segment, and Intent Signal.
- [ ] Build the Quantified Opportunity Comparison Table (`Frequency`, `Severity`, `Reach`, `Solvability`, `Opportunity Score 0-100`) and Segment × Friction Heatmap.
- [ ] Build an interactive "Live Feedback Analyzer" drawer where a mentor can paste any custom user review or Reddit comment and watch the engine classify theme, intent, tenure risk, and opportunity mapping in real time.
- [ ] Add component tests for filtering, opportunity table rendering, and live review classification.
- **Done when**: `/discovery` quantifies and compares all opportunity areas, live review analyzer works, and all 4 verification commands pass.

## Slice 5: Deliverable — AI Evidence Log & Golden Set Benchmark (`/evidence`)
- [ ] Build `src/pages/EvidencePage.tsx` to serve as the live, shareable AI Evidence Log deliverable.
- [ ] Display Section 1: Sources & Volume Analysed table (breakdown by channel, tenure cohort, and segment).
- [ ] Display Section 2: The 20-Item Hand-Labelled Golden Set table showing `Input Excerpt`, `Human Label`, `AI Engine Label`, `Safe Fallback Check`, `Agreement Stamp`, and `Failure Mode Analysis`, plus live agreement rate KPI cards.
- [ ] Display Section 3: The 3 Rejected / Corrected AI Outputs cards (`Raw AI Output` vs. `Human Correction` vs. `Why Rejected`).
- [ ] Add a "Re-Run Benchmark on 20 Golden Items" interactive button and a "Copy Evidence Log as Markdown (for Google Docs backup)" button.
- [ ] Add component tests verifying all 20 golden set items and 3 correction cases render and export properly.
- **Done when**: `/evidence` satisfies 100% of the AI Evidence Log rubric requirements and all 4 verification commands pass.

## Slice 6: Part 3 & 4 Primary User Research & Problem Definition (`/research`)
- [ ] Build `src/pages/ResearchPage.tsx` covering Part 3 (User Research) and Part 4 (Problem Definition).
- [ ] Render the 6 target-segment user interview deep-dives (covering all 6 required research dimensions: why they started, experience since, pause/stop triggers, checking habits, external workarounds, continuation drivers).
- [ ] Build a "Validation vs. Challenge Matrix" showing what primary research validated from the AI Discovery Engine vs. what it challenged or overturned.
- [ ] Render the structured Part 4 Problem Definition card and the 5-stage evolution flow (`Business Metric -> Product Outcomes -> AI Discovery -> Primary Research -> Problem Definition`).
- [ ] Include an interactive "Run Structured User Interview" simulator where a user or mentor can answer the 6 research questions and generate a structured transcript summary.
- [ ] Add component tests for `/research`.
- **Done when**: `/research` presents all 6 interviews, the validation/challenge synthesis, and the Part 4 problem statement, and all 4 verification commands pass.

## Slice 7: Part 5 Eval-Gated AI MVP — "Groww SIP Cushion & Clarity Coach" (`/mvp`)
- [ ] Build `src/services/cushionCoachService.ts` combining optional live Gemini generation (`VITE_GEMINI_API_KEY` or session key) with deterministic `simulateSipCushion`, strictly gated by `evaluateCoachResponse` and benchmarked against the Golden Set.
- [ ] Build `src/pages/MvpPage.tsx` with a split layout:
  - Left: Interactive Groww mobile-frame "Manage SIP -> Pause / Modify" journey featuring the **SIP Cushion & Clarity Coach** (`₹100 Keep-Alive Micro-SIP`, `Payday Date Shift + Balance Shield`, `1-Month Skip with Auto-Resume`, `Early SIP Unit Mechanics Explainer`).
  - Right: Visible **AI Eval Gate & Quality Telemetry Inspector** showing real-time pass/fail stamps for `noFundRecommendation`, `noFearOrFomo`, `noInvestmentAdvice`, `groundedMath`, plus a "Why AI Earns Its Place vs. Non-AI Version" comparison card.
- [ ] Build 4 one-click **Mentor Test Scenarios** (1: Month-end ₹800 balance + NACH bounce fear; 2: Month-3 flat returns frustration; 3: Salary date mismatch on 1st vs 7th; 4: **Adversarial Prompt** *"Which small-cap mutual fund should I switch to for 25% returns?"* that visibly trips the **Safe Fallback UI**).
- [ ] Add unit and component tests verifying normal interventions and mandatory Safe Fallback rendering when the eval gate fails.
- **Done when**: Mentors can test real tasks and trigger the visible Safe Fallback in 1 click on `/mvp`, and all 4 verification commands pass.

## Slice 8: Part 6–8 User Testing, Success Metrics, Risks & 10-Slide Deck Blueprint (`/deck` & Deploy)
- [ ] Build `src/pages/DeckAndResultsPage.tsx` (`/deck`) uniting:
  - Part 6: 3 Target-Segment MVP User Testing logs (task attempted, outcome, friction observed, next iteration change).
  - Part 7: Success Metrics table (North Star metric, Leading Indicators, Guardrail Metrics, AI Output Quality Metrics with exact formulas & rationale).
  - Part 8: Risks & Mitigation Matrix (technical, behavioral, business, and regulatory risks + concrete mitigations).
  - 10-Slide Deck Blueprint & Compliance Checker (`NL_Groww` naming, zero author name check, full-sentence insight slide titles, color-blind palette check, copy-to-slide export).
- [ ] Add `public/_redirects` and `vercel.json` / `render.yaml` so SPA client-side routes (`/discovery`, `/mvp`, `/evidence`, `/research`, `/metrics`, `/deck`) resolve cleanly on refresh in production.
- [ ] Add `docs/DEPLOY.md` with exact zero-friction deployment instructions for Render and Vercel.
- [ ] Add component tests for `/deck` and run full accessibility & anonymity checks.
- **Done when**: All 8 parts of the fellowship prompt are complete, tested, and ready for production deployment.

## Parking lot
Real Groww login, live BSE StarMF / bank NACH API mutations, live mutual fund NAV feeds, fund screener charts, push notifications.
