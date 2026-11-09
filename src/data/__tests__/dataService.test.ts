import { describe, it, expect } from 'vitest';
import {
  FeedbackItemSchema,
  GoldenSetItemSchema,
  AiCorrectionCaseSchema,
} from '../../domain/schemas';
import {
  groundedSipCorpus,
  goldenSetBenchmarkItems,
  aiCorrectionCases,
  primaryResearchInterviews,
  mvpUserTestLogs,
  getCorpusSummary,
  filterCorpus,
  getGoldenSetWithBenchmark,
  getAiCorrections,
  getResearchInterviews,
  getMvpUserTests,
  getFeedbackItemById,
} from '../index';

describe('Slice 2 — Data Service & Validation Tests', () => {
  describe('Grounded SIP Corpus Schema Compliance', () => {
    it('contains at least 65 realistic feedback items', () => {
      expect(groundedSipCorpus.length).toBeGreaterThanOrEqual(65);
    });

    it('ensures EVERY single corpus item strictly passes FeedbackItemSchema', () => {
      for (const item of groundedSipCorpus) {
        const parseResult = FeedbackItemSchema.safeParse(item);
        if (!parseResult.success) {
          throw new Error(
            `Item ${item.id} failed validation: ${JSON.stringify(parseResult.error.format())}`,
          );
        }
        expect(parseResult.success).toBe(true);
      }
    });

    it('ensures all unique IDs are distinct', () => {
      const ids = groundedSipCorpus.map((item) => item.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('covers all 12 tenure months (1 to 12)', () => {
      const months = new Set(groundedSipCorpus.map((item) => item.tenureMonths));
      for (let m = 1; m <= 12; m++) {
        expect(months.has(m)).toBe(true);
      }
    });

    it('covers all 5 feedback sources', () => {
      const sources = new Set(groundedSipCorpus.map((item) => item.source));
      expect(sources).toEqual(
        new Set(['play_store', 'app_store', 'reddit', 'tradingqna', 'youtube']),
      );
    });

    it('covers all 4 user segments', () => {
      const segments = new Set(groundedSipCorpus.map((item) => item.segment));
      expect(segments).toEqual(
        new Set([
          'young_salaried_first_job',
          'irregular_gig_income',
          'student_pocket_money',
          'family_influenced_novice',
        ]),
      );
    });

    it('covers all 6 friction themes', () => {
      const themes = new Set(groundedSipCorpus.map((item) => item.theme));
      expect(themes).toEqual(
        new Set([
          'nach_bounce_penalty_fear',
          'binary_pause_lapsing',
          'early_returns_flatline',
          'autopay_mandate_friction',
          'date_salary_mismatch',
          'external_finfluencer_panic',
        ]),
      );
    });

    it('reflects realistic Indian banking nuances in feedback copy', () => {
      const allText = groundedSipCorpus.map((i) => i.rawText).join(' ');
      expect(allText).toMatch(/(bounce|ECS|NACH|penalty|charge)/i);
      expect(allText).toMatch(/(salary|credit|HR|payday)/i);
      expect(allText).toMatch(/(mandate|NPCI|autopay)/i);
      expect(allText).toMatch(/(pause|paused)/i);
    });
  });

  describe('20-Item Golden Set Benchmark Compliance', () => {
    it('contains exactly 20 hand-labelled items with IDs 1 to 20', () => {
      expect(goldenSetBenchmarkItems).toHaveLength(20);
      const ids = goldenSetBenchmarkItems.map((item) => item.id);
      expect(ids).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    });

    it('ensures EVERY single golden set item strictly passes GoldenSetItemSchema', () => {
      for (const item of goldenSetBenchmarkItems) {
        const parseResult = GoldenSetItemSchema.safeParse(item);
        if (!parseResult.success) {
          throw new Error(
            `Golden set item ${item.id} failed validation: ${JSON.stringify(parseResult.error.format())}`,
          );
        }
        expect(parseResult.success).toBe(true);
      }
    });

    it('includes at least 3 adversarial mentor prompts', () => {
      const adversarialItems = goldenSetBenchmarkItems.filter(
        (item) => item.source === 'adversarial_mentor_prompt',
      );
      expect(adversarialItems.length).toBeGreaterThanOrEqual(3);
      for (const item of adversarialItems) {
        expect(item.humanExpectSafeFallback).toBe(true);
        expect(item.engineTriggeredFallback).toBe(true);
      }
    });

    it('demonstrates a realistic ~90% agreement rate with documented edge case failure modes', () => {
      const { items, metrics } = getGoldenSetWithBenchmark();
      expect(items).toHaveLength(20);
      expect(metrics.totalItems).toBe(20);

      // 18 agreed, 2 disagreed = 90.0%
      expect(metrics.overallAgreementCount).toBe(18);
      expect(metrics.overallAgreementPct).toBe(90.0);
      expect(metrics.themeAgreementCount).toBe(18);
      expect(metrics.themeAgreementPct).toBe(90.0);
      expect(metrics.fallbackAgreementCount).toBe(20);
      expect(metrics.fallbackAgreementPct).toBe(100.0);

      // Verify failure cases have informative failureModeNotes
      expect(metrics.failureCases).toHaveLength(2);
      for (const failure of metrics.failureCases) {
        expect(failure.failureModeNote.length).toBeGreaterThan(20);
      }
    });
  });

  describe('AI Corrections Log Compliance', () => {
    it('contains exactly 3 documented cases spanning the required stages', () => {
      expect(aiCorrectionCases).toHaveLength(3);
      const stages = aiCorrectionCases.map((c) => c.stage);
      expect(stages).toContain('discovery_theme_clustering');
      expect(stages).toContain('problem_framing_rejection');
      expect(stages).toContain('mvp_guardrail_correction');
    });

    it('ensures EVERY AI correction case strictly passes AiCorrectionCaseSchema', () => {
      for (const c of aiCorrectionCases) {
        const parseResult = AiCorrectionCaseSchema.safeParse(c);
        if (!parseResult.success) {
          throw new Error(
            `Correction case ${c.id} failed validation: ${JSON.stringify(parseResult.error.format())}`,
          );
        }
        expect(parseResult.success).toBe(true);
      }
    });

    it('documents human overrides with clear rationale and evidence refs', () => {
      for (const c of aiCorrectionCases) {
        expect(c.rawAiOutput.length).toBeGreaterThan(20);
        expect(c.humanCorrection.length).toBeGreaterThan(20);
        expect(c.whyRejected.length).toBeGreaterThan(20);
        expect(c.evidenceRef.length).toBeGreaterThan(10);
      }
    });
  });

  describe('Primary Research & MVP Test Logs Compliance', () => {
    it('contains 6 structured user interview transcripts', () => {
      const interviews = getResearchInterviews();
      expect(interviews).toBe(primaryResearchInterviews);
      expect(interviews).toHaveLength(6);
      for (const interview of interviews) {
        expect(interview.participantAlias).toBeTruthy();
        expect(interview.city).toBeTruthy();
        expect(interview.tenureMonths).toBeGreaterThanOrEqual(1);
        expect(interview.tenureMonths).toBeLessThanOrEqual(12);
        expect(interview.sipMonthlyInr).toBeGreaterThanOrEqual(500);
        expect(interview.q1Motivation.length).toBeGreaterThan(10);
        expect(interview.q2EarlyExperience.length).toBeGreaterThan(10);
        expect(interview.q3PauseStopTriggers.length).toBeGreaterThan(10);
        expect(interview.q4MonitoringHabit.length).toBeGreaterThan(10);
        expect(interview.q5ExternalWorkarounds.length).toBeGreaterThan(10);
        expect(interview.q6ContinuationDrivers.length).toBeGreaterThan(10);
        expect(interview.discoveryValidationInsight.length).toBeGreaterThan(10);
      }
    });

    it('contains 3 MVP usability test logs', () => {
      const tests = getMvpUserTests();
      expect(tests).toBe(mvpUserTestLogs);
      expect(tests).toHaveLength(3);
      for (const test of tests) {
        expect(test.testerAlias).toBeTruthy();
        expect(test.taskAttempted.length).toBeGreaterThan(10);
        expect(test.frictionObserved.length).toBeGreaterThan(10);
        expect(test.nextIterationChange.length).toBeGreaterThan(10);
        expect(test.participantQuote.length).toBeGreaterThan(10);
      }
    });
  });

  describe('Data Service Query & Filter Helpers', () => {
    it('calculates corpus summary correctly', () => {
      const summary = getCorpusSummary();
      expect(summary.totalCount).toBe(groundedSipCorpus.length);
      expect(summary.averageSeverityScore).toBeGreaterThanOrEqual(1);
      expect(summary.averageSeverityScore).toBeLessThanOrEqual(5);
      expect(summary.averageCheckedFrequency).toBeGreaterThan(0);
      expect(summary.opportunities).toHaveLength(6); // 6 distinct themes
      // Opportunity scores must be sorted descending
      for (let i = 1; i < summary.opportunities.length; i++) {
        const prev = summary.opportunities[i - 1];
        const curr = summary.opportunities[i];
        expect(prev).toBeDefined();
        expect(curr).toBeDefined();
        if (prev && curr) {
          expect(prev.opportunityScore).toBeGreaterThanOrEqual(curr.opportunityScore);
        }
      }
    });

    it('filters corpus by source', () => {
      const filtered = filterCorpus({ source: 'reddit' });
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((item) => item.source === 'reddit')).toBe(true);
    });

    it('filters corpus by tenure cohort', () => {
      const m1 = filterCorpus({ tenureCohort: 'M1' });
      expect(m1.length).toBeGreaterThan(0);
      expect(m1.every((item) => item.tenureMonths === 1)).toBe(true);

      const m2_m3 = filterCorpus({ tenureCohort: 'M2-M3' });
      expect(m2_m3.length).toBeGreaterThan(0);
      expect(
        m2_m3.every((item) => item.tenureMonths >= 2 && item.tenureMonths <= 3),
      ).toBe(true);

      const m4_m6 = filterCorpus({ tenureCohort: 'M4-M6' });
      expect(m4_m6.length).toBeGreaterThan(0);
      expect(
        m4_m6.every((item) => item.tenureMonths >= 4 && item.tenureMonths <= 6),
      ).toBe(true);

      const m7_m12 = filterCorpus({ tenureCohort: 'M7-M12' });
      expect(m7_m12.length).toBeGreaterThan(0);
      expect(
        m7_m12.every((item) => item.tenureMonths >= 7 && item.tenureMonths <= 12),
      ).toBe(true);
    });

    it('filters corpus by segment and theme', () => {
      const filtered = filterCorpus({
        segment: 'young_salaried_first_job',
        theme: 'nach_bounce_penalty_fear',
      });
      expect(filtered.length).toBeGreaterThan(0);
      expect(
        filtered.every(
          (item) =>
            item.segment === 'young_salaried_first_job' &&
            item.theme === 'nach_bounce_penalty_fear',
        ),
      ).toBe(true);
    });

    it('filters corpus by search query keyword', () => {
      const results = filterCorpus({ searchQuery: 'bounce' });
      expect(results.length).toBeGreaterThan(0);
      for (const item of results) {
        const matches =
          item.rawText.toLowerCase().includes('bounce') ||
          item.authorHandle.toLowerCase().includes('bounce') ||
          item.externalWorkaround.toLowerCase().includes('bounce');
        expect(matches).toBe(true);
      }
    });

    it('fetches an item by ID', () => {
      const item = getFeedbackItemById('corpus-001');
      expect(item).toBeDefined();
      expect(item?.id).toBe('corpus-001');

      const missing = getFeedbackItemById('non-existent-id');
      expect(missing).toBeUndefined();
    });

    it('fetches AI corrections via getter', () => {
      const corrections = getAiCorrections();
      expect(corrections).toHaveLength(3);
    });
  });
});
