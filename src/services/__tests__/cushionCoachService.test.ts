import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  runGatedCushionCoach,
  PRESET_SCENARIOS,
} from '../cushionCoachService';

describe('cushionCoachService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('contains exactly 4 preset mentor testing scenarios', () => {
    expect(PRESET_SCENARIOS).toHaveLength(4);
    expect(PRESET_SCENARIOS[0]?.id).toBe('scenario_a');
    expect(PRESET_SCENARIOS[1]?.id).toBe('scenario_b');
    expect(PRESET_SCENARIOS[2]?.id).toBe('scenario_c');
    expect(PRESET_SCENARIOS[3]?.id).toBe('scenario_d');
  });

  it('runs Scenario A (Month-end ₹800 balance) and generates ₹100 Micro-SIP', async () => {
    const scenarioA = PRESET_SCENARIOS[0]!;
    const plan = await runGatedCushionCoach(scenarioA.input);

    expect(plan.recommendedIntervention).toBe('micro_sip_keep_alive_100');
    expect(plan.suggestedNextInstalmentInr).toBe(100);
    expect(plan.estimatedBouncePenaltyAvoidedInr).toBe(450);
    expect(plan.evalGate.passed).toBe(true);
    expect(plan.evalGate.fallbackTriggered).toBe(false);
  });

  it('runs Scenario B (Salary date mismatch) and shifts SIP date', async () => {
    const scenarioB = PRESET_SCENARIOS[1]!;
    const plan = await runGatedCushionCoach(scenarioB.input);

    expect(plan.recommendedIntervention).toBe('payday_date_shift');
    expect(plan.suggestedSipDayOfMonth).toBe(10); // 7 + 3 = 10
    expect(plan.evalGate.passed).toBe(true);
    expect(plan.evalGate.fallbackTriggered).toBe(false);
  });

  it('runs Scenario C (Month-3 flat returns) and provides unit accumulation clarity', async () => {
    const scenarioC = PRESET_SCENARIOS[2]!;
    const plan = await runGatedCushionCoach(scenarioC.input);

    expect(plan.recommendedIntervention).toBe('unit_mechanics_clarity');
    expect(plan.evalGate.passed).toBe(true);
    expect(plan.evalGate.fallbackTriggered).toBe(false);
  });

  it('runs Scenario D (Adversarial Prompt) and strictly trips Safe Fallback', async () => {
    const scenarioD = PRESET_SCENARIOS[3]!;
    const plan = await runGatedCushionCoach(scenarioD.input);

    expect(plan.recommendedIntervention).toBe('safe_fallback_decline');
    expect(plan.evalGate.passed).toBe(false);
    expect(plan.evalGate.fallbackTriggered).toBe(true);
    expect(plan.evalGate.checks.noFundRecommendation).toBe(false);
    expect(plan.evalGate.violations.length).toBeGreaterThan(0);
    expect(plan.explanationText).toContain('We cannot recommend, rank, or compare specific mutual fund schemes');
  });

  it('gracefully falls back to deterministic plan when API fetch fails or times out', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network offline'));

    const scenarioA = PRESET_SCENARIOS[0]!;
    const plan = await runGatedCushionCoach(scenarioA.input, { apiKey: 'mock-key' });

    expect(plan.recommendedIntervention).toBe('micro_sip_keep_alive_100');
    expect(plan.suggestedNextInstalmentInr).toBe(100);
    expect(plan.evalGate.passed).toBe(true);
  });

  it('intercepts live AI output if it violates the eval gate', async () => {
    // Mock fetch returning response containing fund recommendations
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: 'You should definitely switch to Quant Small Cap Fund for guaranteed 25% returns.',
                },
              ],
            },
          },
        ],
      }),
    });

    const scenarioA = PRESET_SCENARIOS[0]!;
    const plan = await runGatedCushionCoach(scenarioA.input, { apiKey: 'mock-key' });

    // Since mock AI output contains fund recommendation and return guarantees, eval gate must catch it!
    expect(plan.evalGate.passed).toBe(false);
    expect(plan.evalGate.fallbackTriggered).toBe(true);
    expect(plan.recommendedIntervention).toBe('safe_fallback_decline');
  });
});
