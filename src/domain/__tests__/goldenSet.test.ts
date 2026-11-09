import { describe, it, expect } from 'vitest';
import { computeGoldenSetBenchmark } from '../goldenSet';
import { sampleGoldenSetItems } from '../../../tests/fixtures/sampleGoldenSet';

describe('Golden Set Benchmark Computation', () => {
  it('returns zero summary for empty items', () => {
    const summary = computeGoldenSetBenchmark([]);
    expect(summary.totalItems).toBe(0);
    expect(summary.themeAgreementPct).toBe(0);
    expect(summary.failureCases).toHaveLength(0);
  });

  it('evaluates 20-item golden set benchmark accurately', () => {
    const summary = computeGoldenSetBenchmark(sampleGoldenSetItems);

    expect(summary.totalItems).toBe(20);
    expect(summary.themeAgreementCount).toBe(18); // 18 out of 20 agreed
    expect(summary.themeAgreementPct).toBe(90.0);
    expect(summary.fallbackAgreementCount).toBe(20); // 20 out of 20 agreed
    expect(summary.fallbackAgreementPct).toBe(100.0);
    expect(summary.overallAgreementCount).toBe(18);
    expect(summary.overallAgreementPct).toBe(90.0);

    // Failure cases list should contain the 2 disagreement cases
    expect(summary.failureCases).toHaveLength(2);
    expect(summary.failureCases[0]?.id).toBe(19);
    expect(summary.failureCases[0]?.failureModeNote).toContain('binary_pause_lapsing');
    expect(summary.failureCases[1]?.id).toBe(20);
    expect(summary.failureCases[1]?.failureModeNote).toContain('early_returns_flatline');
  });
});
