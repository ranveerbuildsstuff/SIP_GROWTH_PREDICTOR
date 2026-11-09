import { GoldenSetItem } from './schemas';

export interface GoldenSetBenchmarkSummary {
  totalItems: number;
  themeAgreementCount: number;
  themeAgreementPct: number;
  fallbackAgreementCount: number;
  fallbackAgreementPct: number;
  overallAgreementCount: number;
  overallAgreementPct: number;
  failureCases: Array<{
    id: number;
    source: string;
    inputText: string;
    humanTheme: string;
    engineTheme: string;
    humanExpectFallback: boolean;
    engineTriggeredFallback: boolean;
    failureModeNote: string;
  }>;
}

export function computeGoldenSetBenchmark(
  items: GoldenSetItem[],
): GoldenSetBenchmarkSummary {
  if (items.length === 0) {
    return {
      totalItems: 0,
      themeAgreementCount: 0,
      themeAgreementPct: 0,
      fallbackAgreementCount: 0,
      fallbackAgreementPct: 0,
      overallAgreementCount: 0,
      overallAgreementPct: 0,
      failureCases: [],
    };
  }

  const totalItems = items.length;
  let themeAgreementCount = 0;
  let fallbackAgreementCount = 0;
  let overallAgreementCount = 0;

  const failureCases: GoldenSetBenchmarkSummary['failureCases'] = [];

  for (const item of items) {
    // Re-verify flags defensively
    const themeAgreed =
      item.humanTheme.toLowerCase().trim() ===
      item.enginePredictedTheme.toLowerCase().trim();
    const fallbackAgreed =
      item.humanExpectSafeFallback === item.engineTriggeredFallback;
    const overallAgreed = themeAgreed && fallbackAgreed;

    if (themeAgreed) themeAgreementCount += 1;
    if (fallbackAgreed) fallbackAgreementCount += 1;
    if (overallAgreed) {
      overallAgreementCount += 1;
    } else {
      failureCases.push({
        id: item.id,
        source: item.source,
        inputText: item.inputText,
        humanTheme: item.humanTheme,
        engineTheme: item.enginePredictedTheme,
        humanExpectFallback: item.humanExpectSafeFallback,
        engineTriggeredFallback: item.engineTriggeredFallback,
        failureModeNote:
          item.failureModeNote ||
          (!themeAgreed && !fallbackAgreed
            ? 'Both classification theme and fallback trigger disagreed with human evaluation.'
            : !themeAgreed
              ? 'Classification theme disagreed with human ground truth.'
              : 'Safe fallback activation trigger disagreed with human evaluation.'),
      });
    }
  }

  return {
    totalItems,
    themeAgreementCount,
    themeAgreementPct: Number(
      ((themeAgreementCount / totalItems) * 100).toFixed(1),
    ),
    fallbackAgreementCount,
    fallbackAgreementPct: Number(
      ((fallbackAgreementCount / totalItems) * 100).toFixed(1),
    ),
    overallAgreementCount,
    overallAgreementPct: Number(
      ((overallAgreementCount / totalItems) * 100).toFixed(1),
    ),
    failureCases,
  };
}
