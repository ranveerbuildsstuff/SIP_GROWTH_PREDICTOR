import { describe, it, expect } from 'vitest';
import { quantifyOpportunities } from '../opportunity';
import { sampleFeedbackItems } from '../../../tests/fixtures/sampleFeedback';

describe('Opportunity Scorer', () => {
  it('returns empty array when feedback input is empty', () => {
    const result = quantifyOpportunities([]);
    expect(result).toEqual([]);
  });

  it('aggregates themes, percentages, and calculates 0-100 scores', () => {
    const result = quantifyOpportunities(sampleFeedbackItems);

    expect(result.length).toBeGreaterThan(0);
    // Highest opportunity score should be first (sorted descending)
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i]!.opportunityScore).toBeGreaterThanOrEqual(
        result[i + 1]!.opportunityScore,
      );
    }

    // Verify properties of top area
    const top = result[0]!;
    expect(top.frequencyCount).toBeGreaterThan(0);
    expect(top.frequencyPct).toBeGreaterThan(0);
    expect(top.avgSeverity).toBeGreaterThanOrEqual(1);
    expect(top.avgSeverity).toBeLessThanOrEqual(5);
    expect(top.reachScore).toBeGreaterThanOrEqual(1);
    expect(top.reachScore).toBeLessThanOrEqual(5);
    expect(top.solvabilityScore).toBeGreaterThanOrEqual(1);
    expect(top.solvabilityScore).toBeLessThanOrEqual(5);
    expect(top.opportunityScore).toBeGreaterThanOrEqual(0);
    expect(top.opportunityScore).toBeLessThanOrEqual(100);
    expect(top.title).toBeDefined();
    expect(top.targetProductOutcome).toBeDefined();
  });

  it('correctly calculates total frequency percentage across all themes', () => {
    const result = quantifyOpportunities(sampleFeedbackItems);
    const sumPct = result.reduce((acc, curr) => acc + curr.frequencyPct, 0);
    // Should sum close to 100% (allowing small floating point rounding)
    expect(Math.round(sumPct)).toBe(100);
  });
});
