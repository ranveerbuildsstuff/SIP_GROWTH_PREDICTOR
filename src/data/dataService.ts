import {
  FeedbackItem,
  FeedbackSource,
  UserSegment,
  FrictionTheme,
  IntentSignal,
  GoldenSetItem,
  AiCorrectionCase,
  OpportunityArea,
} from '../domain/schemas';
import { quantifyOpportunities } from '../domain/opportunity';
import {
  computeGoldenSetBenchmark,
  GoldenSetBenchmarkSummary,
} from '../domain/goldenSet';
import { groundedSipCorpus } from './corpus';
import { goldenSetBenchmarkItems } from './goldenSetData';
import { aiCorrectionCases } from './aiCorrectionsData';
import {
  primaryResearchInterviews,
  mvpUserTestLogs,
  ResearchInterview,
  MvpUserTest,
} from './researchData';

export type TenureCohortKey = 'M1' | 'M2-M3' | 'M4-M6' | 'M7-M12';

export interface CorpusFilterOptions {
  source?: FeedbackSource | 'all';
  tenureCohort?: TenureCohortKey | 'all';
  segment?: UserSegment | 'all';
  theme?: FrictionTheme | 'all';
  intentSignal?: IntentSignal | 'all';
  searchQuery?: string;
}

export interface CorpusSummary {
  totalCount: number;
  sourceBreakdown: Record<FeedbackSource, number>;
  tenureCohortBreakdown: Record<TenureCohortKey, number>;
  segmentBreakdown: Record<UserSegment, number>;
  themeBreakdown: Record<FrictionTheme, number>;
  intentBreakdown: Record<IntentSignal, number>;
  averageSeverityScore: number;
  averageCheckedFrequency: number;
  opportunities: OpportunityArea[];
}

export interface GoldenSetBenchmarkResult {
  items: GoldenSetItem[];
  metrics: GoldenSetBenchmarkSummary;
}

/**
 * Returns aggregated summary statistics and opportunity rankings
 * over the grounded SIP feedback corpus.
 */
export function getCorpusSummary(items: FeedbackItem[] = groundedSipCorpus): CorpusSummary {
  const totalCount = items.length;

  const sourceBreakdown: Record<FeedbackSource, number> = {
    play_store: 0,
    app_store: 0,
    reddit: 0,
    tradingqna: 0,
    youtube: 0,
  };

  const tenureCohortBreakdown: Record<TenureCohortKey, number> = {
    M1: 0,
    'M2-M3': 0,
    'M4-M6': 0,
    'M7-M12': 0,
  };

  const segmentBreakdown: Record<UserSegment, number> = {
    young_salaried_first_job: 0,
    irregular_gig_income: 0,
    student_pocket_money: 0,
    family_influenced_novice: 0,
  };

  const themeBreakdown: Record<FrictionTheme, number> = {
    nach_bounce_penalty_fear: 0,
    binary_pause_lapsing: 0,
    early_returns_flatline: 0,
    autopay_mandate_friction: 0,
    date_salary_mismatch: 0,
    external_finfluencer_panic: 0,
  };

  const intentBreakdown: Record<IntentSignal, number> = {
    paused_sip: 0,
    stopped_sip: 0,
    considering_pause: 0,
    switched_to_keep_alive: 0,
    continuing_anxiously: 0,
  };

  let totalSeverity = 0;
  let totalCheckedFreq = 0;

  for (const item of items) {
    sourceBreakdown[item.source] = (sourceBreakdown[item.source] || 0) + 1;
    segmentBreakdown[item.segment] = (segmentBreakdown[item.segment] || 0) + 1;
    themeBreakdown[item.theme] = (themeBreakdown[item.theme] || 0) + 1;
    intentBreakdown[item.intentSignal] =
      (intentBreakdown[item.intentSignal] || 0) + 1;

    totalSeverity += item.severityScore;
    totalCheckedFreq += item.checkedFrequencyPerMonth;

    if (item.tenureMonths === 1) {
      tenureCohortBreakdown.M1 += 1;
    } else if (item.tenureMonths <= 3) {
      tenureCohortBreakdown['M2-M3'] += 1;
    } else if (item.tenureMonths <= 6) {
      tenureCohortBreakdown['M4-M6'] += 1;
    } else {
      tenureCohortBreakdown['M7-M12'] += 1;
    }
  }

  const averageSeverityScore =
    totalCount > 0 ? Number((totalSeverity / totalCount).toFixed(2)) : 0;
  const averageCheckedFrequency =
    totalCount > 0 ? Number((totalCheckedFreq / totalCount).toFixed(1)) : 0;

  const opportunities = quantifyOpportunities(items);

  return {
    totalCount,
    sourceBreakdown,
    tenureCohortBreakdown,
    segmentBreakdown,
    themeBreakdown,
    intentBreakdown,
    averageSeverityScore,
    averageCheckedFrequency,
    opportunities,
  };
}

/**
 * Filter corpus items by multi-dimensional criteria.
 */
export function filterCorpus(
  filters?: CorpusFilterOptions,
  items: FeedbackItem[] = groundedSipCorpus,
): FeedbackItem[] {
  if (!filters) {
    return items;
  }

  const { source, tenureCohort, segment, theme, intentSignal, searchQuery } =
    filters;
  const query = searchQuery?.toLowerCase().trim();

  return items.filter((item) => {
    if (source && source !== 'all' && item.source !== source) {
      return false;
    }

    if (segment && segment !== 'all' && item.segment !== segment) {
      return false;
    }

    if (theme && theme !== 'all' && item.theme !== theme) {
      return false;
    }

    if (intentSignal && intentSignal !== 'all' && item.intentSignal !== intentSignal) {
      return false;
    }

    if (tenureCohort && tenureCohort !== 'all') {
      if (tenureCohort === 'M1' && item.tenureMonths !== 1) return false;
      if (
        tenureCohort === 'M2-M3' &&
        (item.tenureMonths < 2 || item.tenureMonths > 3)
      ) {
        return false;
      }
      if (
        tenureCohort === 'M4-M6' &&
        (item.tenureMonths < 4 || item.tenureMonths > 6)
      ) {
        return false;
      }
      if (
        tenureCohort === 'M7-M12' &&
        (item.tenureMonths < 7 || item.tenureMonths > 12)
      ) {
        return false;
      }
    }

    if (query) {
      const inText = item.rawText.toLowerCase().includes(query);
      const inHandle = item.authorHandle.toLowerCase().includes(query);
      const inWorkaround = item.externalWorkaround.toLowerCase().includes(query);
      if (!inText && !inHandle && !inWorkaround) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Returns the 20-item hand-labelled golden set and its benchmark agreement metrics.
 */
export function getGoldenSetWithBenchmark(): GoldenSetBenchmarkResult {
  const items = goldenSetBenchmarkItems;
  const metrics = computeGoldenSetBenchmark(items);
  return { items, metrics };
}

/**
 * Returns the 3 documented AI correction cases.
 */
export function getAiCorrections(): AiCorrectionCase[] {
  return aiCorrectionCases;
}

/**
 * Returns the 6 structured primary research interview transcripts.
 */
export function getResearchInterviews(): ResearchInterview[] {
  return primaryResearchInterviews;
}

/**
 * Returns the 3 MVP usability test logs.
 */
export function getMvpUserTests(): MvpUserTest[] {
  return mvpUserTestLogs;
}

/**
 * Helper to fetch a single feedback item by ID.
 */
export function getFeedbackItemById(
  id: string,
  items: FeedbackItem[] = groundedSipCorpus,
): FeedbackItem | undefined {
  return items.find((item) => item.id === id);
}
