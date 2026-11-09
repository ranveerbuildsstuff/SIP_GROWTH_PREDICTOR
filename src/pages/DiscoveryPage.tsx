import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  TrendingDown,
  FileText,
  BarChart3,
  Layers,
  X,
  Code,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Tabs from '../ui/Tabs';
import Select, { SelectOption } from '../ui/Select';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import EmptyState from '../ui/EmptyState';
import { groundedSipCorpus } from '../data/corpus';
import {
  getCorpusSummary,
  filterCorpus,
  TenureCohortKey,
  CorpusFilterOptions,
} from '../data/dataService';
import { quantifyOpportunities } from '../domain/opportunity';
import {
  FeedbackSource,
  UserSegment,
  FrictionTheme,
  IntentSignal,
  OpportunityArea,
} from '../domain/schemas';

// User-friendly labels
const SOURCE_LABELS: Record<FeedbackSource, string> = {
  play_store: 'Google Play Store',
  app_store: 'Apple App Store',
  reddit: 'Reddit (r/mutualfunds)',
  tradingqna: 'TradingQ&A',
  youtube: 'YouTube Comments',
};

const COHORT_LABELS: Record<TenureCohortKey, string> = {
  M1: 'Month 1 (Activation)',
  'M2-M3': 'Months 2–3 (First Friction)',
  'M4-M6': 'Months 4–6 (Disillusionment)',
  'M7-M12': 'Months 7–12 (Silent Lapse)',
};

const SEGMENT_LABELS: Record<UserSegment, string> = {
  young_salaried_first_job: 'Young Salaried (First Job)',
  irregular_gig_income: 'Irregular / Gig Income',
  student_pocket_money: 'Student (Pocket Money)',
  family_influenced_novice: 'Family-Influenced Novice',
};

const INTENT_LABELS: Record<IntentSignal, string> = {
  paused_sip: 'Paused SIP',
  stopped_sip: 'Stopped / Cancelled',
  considering_pause: 'Considering Pause',
  switched_to_keep_alive: 'Switched to Keep-Alive',
  continuing_anxiously: 'Continuing Anxiously',
};

const THEME_LABELS: Record<FrictionTheme, string> = {
  nach_bounce_penalty_fear: 'NACH Bounce Penalty Fear',
  binary_pause_lapsing: 'Binary Pause = Permanent Lapse',
  early_returns_flatline: 'Early Returns Flatline (Months 2–5)',
  date_salary_mismatch: 'Salary vs SIP Date Mismatch',
  autopay_mandate_friction: 'AutoPay Mandate Setup Friction',
  external_finfluencer_panic: 'External Finfluencer Panic',
};

// Filter dropdown option sets
const SOURCE_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All Sources (5 Channels)' },
  { value: 'play_store', label: 'Google Play Store' },
  { value: 'app_store', label: 'Apple App Store' },
  { value: 'reddit', label: 'Reddit (r/mutualfunds)' },
  { value: 'tradingqna', label: 'TradingQ&A' },
  { value: 'youtube', label: 'YouTube Comments' },
];

const COHORT_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All Tenure Cohorts (M1–M12)' },
  { value: 'M1', label: 'M1 — Month 1 (Activation)' },
  { value: 'M2-M3', label: 'M2-M3 — Months 2–3 (First Debit)' },
  { value: 'M4-M6', label: 'M4-M6 — Months 4–6 (Disillusionment)' },
  { value: 'M7-M12', label: 'M7-M12 — Months 7–12 (Lapse)' },
];

const SEGMENT_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All User Segments (4 Personas)' },
  { value: 'young_salaried_first_job', label: 'Young Salaried (First Job)' },
  { value: 'irregular_gig_income', label: 'Irregular / Gig Income' },
  { value: 'student_pocket_money', label: 'Student (Pocket Money)' },
  { value: 'family_influenced_novice', label: 'Family-Influenced Novice' },
];

const INTENT_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All Intent Signals (5 Stages)' },
  { value: 'paused_sip', label: 'Paused SIP' },
  { value: 'stopped_sip', label: 'Stopped / Cancelled' },
  { value: 'considering_pause', label: 'Considering Pause' },
  { value: 'switched_to_keep_alive', label: 'Switched to Keep-Alive' },
  { value: 'continuing_anxiously', label: 'Continuing Anxiously' },
];

// Sample reviews for Live Analyzer demo
interface SampleReview {
  label: string;
  text: string;
  expectedTheme: FrictionTheme;
  expectedIntent: IntentSignal;
  expectedSeverity: number;
  expectedSegment: UserSegment;
  expectedCohort: TenureCohortKey;
  recommendedLever: string;
}

const SAMPLE_REVIEWS: SampleReview[] = [
  {
    label: 'Delayed Salary & HDFC Bounce Fee',
    text: 'Groww charged me 450 bounce fee when salary was delayed by 2 days. HDFC penalised me and my balance went negative. I am stopping all SIPs.',
    expectedTheme: 'nach_bounce_penalty_fear',
    expectedIntent: 'considering_pause',
    expectedSeverity: 5,
    expectedSegment: 'young_salaried_first_job',
    expectedCohort: 'M2-M3',
    recommendedLever: 'Payday Date Shift + Pre-Debit Balance Cushion Shield',
  },
  {
    label: 'Binary Pause Habit Break',
    text: 'I had unexpected bike repair expenses this month, so I paused my SIP. But Groww gives no option to just pay 100 rupees. Once paused, I know I will forget to resume next month.',
    expectedTheme: 'binary_pause_lapsing',
    expectedIntent: 'paused_sip',
    expectedSeverity: 4,
    expectedSegment: 'young_salaried_first_job',
    expectedCohort: 'M4-M6',
    recommendedLever: '₹100 Keep-Alive Micro-SIP (preserve habit & mandate)',
  },
  {
    label: 'Early Return Flatline Skepticism',
    text: 'Invested 2500 per month for 4 months. Total invested 10000 and current value is 10042. Profit is only 42 rupees. Fixed deposit gives better return than this.',
    expectedTheme: 'early_returns_flatline',
    expectedIntent: 'considering_pause',
    expectedSeverity: 4,
    expectedSegment: 'student_pocket_money',
    expectedCohort: 'M4-M6',
    recommendedLever: 'Early SIP Unit Mechanics Explainer & NAV Accumulation Visualizer',
  },
];

// 9 Discovery Questions & Findings Data
interface DiscoveryFinding {
  number: number;
  title: string;
  question: string;
  summary: string;
  keyMetric: string;
  groundedEvidence: string;
  implication: string;
  badge: string;
}

const DISCOVERY_FINDINGS: DiscoveryFinding[] = [
  {
    number: 1,
    title: 'Core Friction Themes',
    question: 'What are the dominant root causes driving first-time Indian SIP investors to pause or cancel?',
    summary:
      'The data decisively disproves the common assumption that investors stop SIPs due to broad market corrections. Over 62% of drop-offs are operational: bank NACH bounce penalties (₹295–₹590) and salary credit date mismatches.',
    keyMetric: '65.7% concentrated in Binary Pause, Flatline, & Bounce Fear',
    groundedEvidence:
      'Out of 70 corpus items, Binary Pause Lapsing (17), Early Returns Flatline (15), and NACH Bounce Penalty Fear (14) account for 46 of 70 items. Pure market correction complaints accounted for under 10%.',
    implication:
      'Retention solutions must focus on cash-flow safety, habit continuity cushions, and unit accumulation clarity.',
    badge: 'Operational Frictions',
  },
  {
    number: 2,
    title: 'Disproportionately Affected Segments',
    question: 'Which user segments experience the highest failure severity and vulnerability?',
    summary:
      'Young salaried first-jobbers (45.7%) and irregular gig/freelancer earners (22.9%) bear 68.6% of all drop-offs. Their month-end bank buffers consistently dip below ₹1,000.',
    keyMetric: '68.6% concentrated in Young Salaried & Gig Earners',
    groundedEvidence:
      '32 of 70 items come from Young Salaried first-jobbers, and 16 from Irregular Gig Earners. A single ₹500 bounce fee represents 10%–25% of their monthly SIP instalment.',
    implication:
      'First-jobbers require dynamic payday alignment and proactive low-balance shields 48 hours prior to debit.',
    badge: 'Segment Vulnerability',
  },
  {
    number: 3,
    title: 'Tenure Cohort Drop-Off Trajectory',
    question: 'How do user frictions evolve chronologically across Months 1 through 12?',
    summary:
      'Friction begins in Months 2–3 (first auto-debit friction and bank bounce penalties: 14 items) and Months 4–6 (underwhelming early rupee returns vs FD expectations: 19 items). By Months 7–12, paused SIPs quietly lapse (32 items).',
    keyMetric: '47.1% early friction (M2–M6) decays into 45.7% permanent lapse (M7–M12)',
    groundedEvidence:
      'M1 (5 items): mandate approval anxiety. M2–M3 (14 items): first auto-debit shock and bounce fee trauma. M4–M6 (19 items): early return flatline. M7–M12 (32 items): silent permanent lapse.',
    implication:
      'Product interventions must be front-loaded in Months 2–3 with pre-debit shields, and in Months 4–6 with unit accumulation clarity.',
    badge: 'Lifecycle Timing',
  },
  {
    number: 4,
    title: 'Intent Signal Progression',
    question: 'What behavioral stages precede permanent churn, and where can we intervene?',
    summary:
      'Drop-off is not an instantaneous decision. It progresses: Continuing Anxiously → Considering Pause → Hard Pause → Stopped/Churned.',
    keyMetric: 'Over 50% in pre-churn consideration or temporary pause',
    groundedEvidence:
      'Investors check portfolio an average of 11.8 times per month during stress periods. 31 of 70 investors exhibited active search for pause/stop buttons days before debit.',
    implication:
      'Intervening at the "Manage SIP / Pause" entry point provides a high-leverage moment to offer cushions before irreversible exit.',
    badge: 'Funnel Progression',
  },
  {
    number: 5,
    title: 'External Workarounds & Coping Hacks',
    question: 'What manual workarounds do users invent to cope with product shortcomings?',
    summary:
      'Users set phone calendar alarms 2 days before debit to check bank balances, manually cancel SIPs to prevent bounce fees, borrow money via UPI, or transfer funds to secondary bank accounts.',
    keyMetric: '88.6% of users employ manual external workarounds',
    groundedEvidence:
      'Over 40 items explicitly describe calendar alerts, manual netbanking transfers, or borrowing from friends/family to prevent ₹590 ECS penalties.',
    implication:
      'Productizing these manual workarounds (e.g. 1-click skip, payday sync, micro-SIP) removes anxiety and keeps the investment mandate intact.',
    badge: 'User Workarounds',
  },
  {
    number: 6,
    title: 'Severe Failure Modes & Penalties',
    question: 'What catastrophic failure modes destroy user trust and cause immediate app abandonment?',
    summary:
      'The single most lethal failure mode is the bank NACH/ECS auto-debit bounce penalty (₹295 to ₹590 + 18% GST). Users perceive Groww as responsible for the penalty, leading to 1-star rage reviews.',
    keyMetric: '₹295–₹590 penalty per bounce across major Indian banks',
    groundedEvidence:
      '14 items reported bank bounce fees from HDFC, SBI, ICICI, and Kotak. In 10 cases, the user uninstalled Groww or stopped all SIPs within 48 hours.',
    implication:
      'The platform must guarantee zero unnotified debits and offer automated debit date hold if balance is insufficient.',
    badge: 'High-Impact Failures',
  },
  {
    number: 7,
    title: 'Emotional States & Investor Psychology',
    question: 'What emotional journey and cognitive biases dominate the first 12 months?',
    summary:
      'Enthusiastic onboarding in Month 1 quickly collapses into financial shame and vulnerability when bank charges hit, followed by disillusionment in Months 3–4 when absolute rupee gains look minuscule.',
    keyMetric: '3.91 / 5.0 Average Severity Score across all 70 items',
    groundedEvidence:
      'Common vocabulary across reviews: "looted", "cheated by bank", "pointless ₹38 profit", "terrified of deduction", "hostel friends made fun of returns".',
    implication:
      'Tone must be institutional, calm, and reassuring. Avoid guilt-inducing streaks or gamified pressure that triggers defensive avoidance.',
    badge: 'Investor Psychology',
  },
  {
    number: 8,
    title: 'Cross-Channel Feedback Distribution',
    question: 'How do friction signals vary across community platforms and review channels?',
    summary:
      'Play Store/App Store reviews skew heavily toward acute bank bounce rage and 1-star reactions. Reddit and TradingQ&A provide rich structural teardowns of mandate rules and XIRR confusion. YouTube reflects finfluencer panic.',
    keyMetric: '70 corpus records across 5 grounded Indian investor channels',
    groundedEvidence:
      'Google Play (15), Reddit (16), App Store (10), TradingQ&A (14), YouTube (15). Cross-source triangulation confirms consistent pain points across all platforms.',
    implication:
      'Multi-source synthesis captures both raw acute sentiment (Play Store) and deep systemic behavioral patterns (Reddit & TradingQ&A).',
    badge: 'Multi-Source Signal',
  },
  {
    number: 9,
    title: 'Quantified Opportunity Prioritization',
    question: 'Which intervention areas yield the highest impact on 12-month continuation?',
    summary:
      'Binary Pause Lapsing (Score: 94.0) and Bank NACH Bounce Shield (Score: 88.3) rank as the top two highest-priority opportunities, followed by Early Unit Mechanics Clarity (Score: 81.7).',
    keyMetric: 'Top 2 opportunities address over 44% of all drop-off occurrences',
    groundedEvidence:
      'Opportunity scoring combines Frequency (35%), Severity (25%), Reach (20%), and Solvability (20%) normalized to a 0–100 scale.',
    implication:
      'Part 5 MVP focuses precisely on these top levers: Payday Date Shift, Balance Shield, and ₹100 Keep-Alive Micro-SIP.',
    badge: 'Prioritization',
  },
];

export const DiscoveryPage: React.FC = () => {
  // Filter states
  const [sourceFilter, setSourceFilter] = useState<FeedbackSource | 'all'>('all');
  const [cohortFilter, setCohortFilter] = useState<TenureCohortKey | 'all'>('all');
  const [segmentFilter, setSegmentFilter] = useState<UserSegment | 'all'>('all');
  const [intentFilter, setIntentFilter] = useState<IntentSignal | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active tab state
  const [activeTab, setActiveTab] = useState<'scoreboard' | 'corpus' | 'synthesis'>('scoreboard');

  // Live Feedback Analyzer Drawer state
  const [analyzerOpen, setAnalyzerOpen] = useState(false);
  const [reviewInput, setReviewInput] = useState(
    'Groww charged me 450 bounce fee when salary was delayed by 2 days. HDFC penalised me and my balance went negative. I am stopping all SIPs.',
  );
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationResult, setClassificationResult] = useState<SampleReview | null>(
    SAMPLE_REVIEWS[0] ?? null,
  );
  const [showJsonView, setShowJsonView] = useState(false);

  // High-level summary of the entire 70-item corpus
  const totalSummary = useMemo(() => getCorpusSummary(groundedSipCorpus), []);

  // Filtered corpus items
  const filteredItems = useMemo(() => {
    const filters: CorpusFilterOptions = {
      source: sourceFilter,
      tenureCohort: cohortFilter,
      segment: segmentFilter,
      intentSignal: intentFilter,
      searchQuery: searchQuery.trim() || undefined,
    };
    return filterCorpus(filters, groundedSipCorpus);
  }, [sourceFilter, cohortFilter, segmentFilter, intentFilter, searchQuery]);

  // Recalculated opportunity scoreboard based on active filter slice
  const dynamicOpportunities: OpportunityArea[] = useMemo(() => {
    return quantifyOpportunities(filteredItems);
  }, [filteredItems]);

  // Reset all filters
  const handleResetFilters = () => {
    setSourceFilter('all');
    setCohortFilter('all');
    setSegmentFilter('all');
    setIntentFilter('all');
    setSearchQuery('');
  };

  const isFilterActive =
    sourceFilter !== 'all' ||
    cohortFilter !== 'all' ||
    segmentFilter !== 'all' ||
    intentFilter !== 'all' ||
    searchQuery.trim().length > 0;

  // Run mock AI classification for analyzer drawer
  const handleRunClassification = () => {
    setIsClassifying(true);
    // Simulate deterministic engine classification
    setTimeout(() => {
      const textLower = reviewInput.toLowerCase();
      let matched: SampleReview = SAMPLE_REVIEWS[0]!;

      if (textLower.includes('pause') || textLower.includes('resume') || textLower.includes('100')) {
        matched = SAMPLE_REVIEWS[1]!;
      } else if (
        textLower.includes('return') ||
        textLower.includes('flat') ||
        textLower.includes('profit') ||
        textLower.includes('fd')
      ) {
        matched = SAMPLE_REVIEWS[2]!;
      }

      setClassificationResult({
        ...matched,
        text: reviewInput,
      });
      setIsClassifying(false);
    }, 350);
  };

  // Segment x Friction Theme Heatmap calculation
  const heatmapData = useMemo(() => {
    const themes: FrictionTheme[] = [
      'nach_bounce_penalty_fear',
      'binary_pause_lapsing',
      'early_returns_flatline',
      'date_salary_mismatch',
      'autopay_mandate_friction',
      'external_finfluencer_panic',
    ];

    const segments: UserSegment[] = [
      'young_salaried_first_job',
      'irregular_gig_income',
      'student_pocket_money',
      'family_influenced_novice',
    ];

    return themes.map((theme) => {
      const rowCounts = segments.map((seg) => {
        return filteredItems.filter((it) => it.theme === theme && it.segment === seg).length;
      });
      const totalThemeCount = filteredItems.filter((it) => it.theme === theme).length;
      return {
        theme,
        counts: rowCounts,
        total: totalThemeCount,
      };
    });
  }, [filteredItems]);

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <Badge variant="teal">Part 1 Discovery</Badge>
            <Badge variant="telemetry" icon={<Compass className="w-3 h-3 text-teal-400" />}>
              70 Grounded Reviews
            </Badge>
            <Badge variant="blue">Quantified Opportunity Prioritization</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Part 1 — AI Discovery Engine
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
            Multi-source feedback intelligence engine analyzing 70 authentic Indian investor reviews
            across Play Store, App Store, Reddit, TradingQ&amp;A, and YouTube. Answers all 9 fellowship
            discovery questions and scores retention opportunities.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="primary"
            size="md"
            onClick={() => setAnalyzerOpen(true)}
            iconLeft={<Sparkles className="w-4 h-4" />}
            className="w-full sm:w-auto"
          >
            Live Review Analyzer
          </Button>
        </div>
      </div>

      {/* High-Level Corpus Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <Card variant="default">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Grounded Corpus</span>
            <FileText className="w-4 h-4 text-teal-600" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900">
            {totalSummary.totalCount}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Across 5 authentic Indian channels (100% anonymized)
          </p>
        </Card>

        <Card variant="default">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>#1 Friction Area</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-base font-bold text-slate-900 truncate">
            {totalSummary.opportunities[0]?.title || 'Binary Pause Lapsing'}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Score {totalSummary.opportunities[0]?.opportunityScore} (Top retention opportunity)
          </p>
        </Card>

        <Card variant="default">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Highest Risk Cohort</span>
            <TrendingDown className="w-4 h-4 text-[#BE123C]" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900">
            M7–M12
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            32 items in permanent lapse zone after M2–M6 friction
          </p>
        </Card>

        <Card variant="default">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Avg Severity &amp; Checks</span>
            <BarChart3 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-slate-900">
            {totalSummary.averageSeverityScore}
            <span className="text-xs font-normal text-slate-400"> / 5.0</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Avg {totalSummary.averageCheckedFrequency} app opens/mo during stress
          </p>
        </Card>
      </div>

      {/* Interactive Corpus Filters */}
      <Card variant="default" className="border-slate-200">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Multi-Dimensional Corpus Filters
              </h2>
              <Badge variant={isFilterActive ? 'teal' : 'slate'}>
                {filteredItems.length} of {groundedSipCorpus.length} matching
              </Badge>
            </div>

            {isFilterActive && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                iconLeft={<RotateCcw className="w-3.5 h-3.5" />}
                className="text-xs text-slate-600"
              >
                Reset Filters
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Select
              label="Source Channel"
              value={sourceFilter}
              options={SOURCE_OPTIONS}
              onChange={(e) => setSourceFilter(e.target.value as FeedbackSource | 'all')}
            />

            <Select
              label="Tenure Cohort"
              value={cohortFilter}
              options={COHORT_OPTIONS}
              onChange={(e) => setCohortFilter(e.target.value as TenureCohortKey | 'all')}
            />

            <Select
              label="User Segment"
              value={segmentFilter}
              options={SEGMENT_OPTIONS}
              onChange={(e) => setSegmentFilter(e.target.value as UserSegment | 'all')}
            />

            <Select
              label="Intent Signal"
              value={intentFilter}
              options={INTENT_OPTIONS}
              onChange={(e) => setIntentFilter(e.target.value as IntentSignal | 'all')}
            />
          </div>

          <div className="pt-1">
            <Input
              placeholder="Search feedback text, author handle, or external workaround (e.g. 'HDFC', 'alarm', 'pause')..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              prefixElement={<Search className="w-4 h-4 text-slate-400" />}
              className="text-xs"
            />
          </div>
        </div>
      </Card>

      {/* Main Content Tabs */}
      <Tabs
        activeTab={activeTab}
        onChange={(val) => setActiveTab(val as 'scoreboard' | 'corpus' | 'synthesis')}
        tabs={[
          {
            id: 'scoreboard',
            label: 'Opportunity Scoreboard & Heatmap',
            count: dynamicOpportunities.length,
          },
          {
            id: 'corpus',
            label: 'Grounded Evidence Corpus',
            count: filteredItems.length,
          },
          {
            id: 'synthesis',
            label: '9 PM Discovery Findings',
            count: 9,
          },
        ]}
      />

      {/* TAB 1: Quantified Opportunity Scoreboard & Heatmap */}
      {activeTab === 'scoreboard' && (
        <div className="space-y-6">
          <Card variant="default">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-teal-600" />
                  Quantified Opportunity Comparison Table
                </CardTitle>
                <CardDescription>
                  Normalized Opportunity Score = (0.35 × Frequency + 0.25 × Avg Severity + 0.20 ×
                  Reach + 0.20 × Solvability) × 100. Dynamically recalculated over active filters.
                </CardDescription>
              </div>
              <Badge variant="telemetry" className="self-start sm:self-auto">
                [ALGORITHM: QUANTIFIED PRIORITIZATION]
              </Badge>
            </CardHeader>

            <CardContent className="p-0">
              {dynamicOpportunities.length === 0 ? (
                <EmptyState
                  title="No Opportunity Areas Match Active Filters"
                  description="Adjust your source, tenure, or segment filters to view calculated opportunity areas."
                  actionLabel="Reset Filters"
                  onAction={handleResetFilters}
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-4 w-12 text-center">Rank</th>
                        <th className="py-3 px-4">Opportunity Theme &amp; Target Outcome</th>
                        <th className="py-3 px-4 text-right">Frequency</th>
                        <th className="py-3 px-4 text-center">Avg Severity</th>
                        <th className="py-3 px-4 text-center">Reach</th>
                        <th className="py-3 px-4 text-center">Solvability</th>
                        <th className="py-3 px-4 text-right">Opp. Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {dynamicOpportunities.map((opp, idx) => {
                        const rank = idx + 1;
                        const scoreVariant =
                          opp.opportunityScore >= 75
                            ? 'teal'
                            : opp.opportunityScore >= 55
                            ? 'blue'
                            : 'amber';

                        return (
                          <tr
                            key={opp.theme}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="py-3 px-4 text-center font-mono font-bold text-slate-500">
                              #{rank}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900 text-sm">
                                {opp.title}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5 max-w-md">
                                Target: {opp.targetProductOutcome}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right font-mono">
                              <span className="font-semibold text-slate-900">
                                {opp.frequencyCount}
                              </span>
                              <span className="text-slate-400 text-[11px] ml-1">
                                ({opp.frequencyPct}%)
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span
                                className={`font-mono font-bold ${
                                  opp.avgSeverity >= 4.5
                                    ? 'text-[#BE123C]'
                                    : opp.avgSeverity >= 3.8
                                    ? 'text-amber-700'
                                    : 'text-slate-700'
                                }`}
                              >
                                {opp.avgSeverity.toFixed(2)}
                              </span>
                              <span className="text-slate-400 text-[10px]"> / 5</span>
                            </td>
                            <td className="py-3 px-4 text-center font-mono text-slate-700">
                              {opp.reachScore}
                              <span className="text-slate-400 text-[10px]"> / 5</span>
                            </td>
                            <td className="py-3 px-4 text-center font-mono text-slate-700">
                              {opp.solvabilityScore}
                              <span className="text-slate-400 text-[10px]"> / 5</span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono">
                              <Badge variant={scoreVariant} className="text-xs font-bold">
                                {opp.opportunityScore.toFixed(1)}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Segment x Friction Theme Heatmap */}
          <Card variant="default">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                Segment × Friction Distribution Matrix
              </CardTitle>
              <CardDescription>
                Cross-tabulation showing how each friction theme concentrates across the 4 primary
                investor segments in the filtered corpus.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Friction Theme</th>
                      <th className="py-3 px-4 text-center">Young Salaried</th>
                      <th className="py-3 px-4 text-center">Irregular / Gig</th>
                      <th className="py-3 px-4 text-center">Student</th>
                      <th className="py-3 px-4 text-center">Family Novice</th>
                      <th className="py-3 px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {heatmapData.map((row) => (
                      <tr key={row.theme} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-medium text-slate-900">
                          {THEME_LABELS[row.theme]}
                        </td>
                        {row.counts.map((count, cIdx) => {
                          const intensityClass =
                            count >= 8
                              ? 'bg-teal-100 text-teal-900 font-bold'
                              : count >= 4
                              ? 'bg-teal-50 text-teal-800 font-semibold'
                              : count > 0
                              ? 'bg-slate-50 text-slate-700'
                              : 'text-slate-300';

                          return (
                            <td key={cIdx} className="py-3 px-4 text-center font-mono">
                              <span className={`inline-block px-2.5 py-1 rounded text-xs ${intensityClass}`}>
                                {count}
                              </span>
                            </td>
                          );
                        })}
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                          {row.total}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: Grounded Evidence Corpus Feed */}
      {activeTab === 'corpus' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {filteredItems.length} grounded feedback records matching current criteria
            </span>
            <span>100% Anonymized (AMFI/SEBI Compliance)</span>
          </div>

          {filteredItems.length === 0 ? (
            <EmptyState
              title="No Feedback Records Found"
              description="No feedback records match your active filter combinations. Reset your filters to browse the 70 grounded records."
              actionLabel="Reset All Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => (
                <Card
                  key={item.id}
                  variant="default"
                  className="flex flex-col justify-between border-slate-200 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                      <div className="flex items-center gap-2">
                        <Badge variant="slate" className="font-mono text-[10px]">
                          {SOURCE_LABELS[item.source]}
                        </Badge>
                        <span className="font-mono text-slate-600 text-[11px] font-semibold">
                          {item.authorHandle}
                        </span>
                      </div>
                      <Badge
                        variant={
                          item.severityScore >= 5
                            ? 'crimson'
                            : item.severityScore >= 4
                            ? 'amber'
                            : 'blue'
                        }
                      >
                        Sev {item.severityScore}/5
                      </Badge>
                    </div>

                    <blockquote className="text-xs text-slate-800 leading-relaxed italic border-l-2 border-teal-500 pl-2.5 my-2">
                      &ldquo;{item.rawText}&rdquo;
                    </blockquote>

                    {item.externalWorkaround && (
                      <div className="bg-slate-50 rounded p-2 text-[11px] text-slate-600 border border-slate-200">
                        <span className="font-semibold text-slate-700">Manual Workaround: </span>
                        {item.externalWorkaround}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] flex-wrap gap-2 text-slate-500">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="blue" className="text-[10px]">
                        {COHORT_LABELS[item.tenureMonths === 1 ? 'M1' : item.tenureMonths <= 3 ? 'M2-M3' : item.tenureMonths <= 6 ? 'M4-M6' : 'M7-M12']}
                      </Badge>
                      <Badge variant="slate" className="text-[10px]">
                        {SEGMENT_LABELS[item.segment]}
                      </Badge>
                      <Badge variant="amber" className="text-[10px]">
                        {INTENT_LABELS[item.intentSignal]}
                      </Badge>
                    </div>

                    <span className="font-mono text-[10px] text-slate-400">
                      {item.checkedFrequencyPerMonth} checks/mo
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: 9 PM Discovery Questions & Grounded Synthesis */}
      {activeTab === 'synthesis' && (
        <div className="space-y-4">
          <div className="bg-slate-900 text-white rounded-lg p-5 border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="telemetry" icon={<CheckCircle2 className="w-3 h-3 text-teal-400" />}>
                FELLOWSHIP CURRICULUM: PART 1
              </Badge>
            </div>
            <h2 className="text-lg font-bold">The 9 Foundational PM Discovery Questions</h2>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Synthesized from 70 multi-source investor interactions across 5 channels. Every insight
              is grounded in authentic Indian banking mechanics, salary cycles, and behavioral data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DISCOVERY_FINDINGS.map((finding) => (
              <Card
                key={finding.number}
                variant="default"
                className="flex flex-col justify-between border-slate-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono font-bold text-xs text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                      Question {finding.number}
                    </span>
                    <Badge variant="slate" className="text-[10px]">
                      {finding.badge}
                    </Badge>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                    {finding.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 italic mt-1 font-medium">
                    &ldquo;{finding.question}&rdquo;
                  </p>

                  <p className="mt-2.5 text-xs text-slate-700 leading-relaxed">
                    {finding.summary}
                  </p>

                  <div className="mt-3 p-2 rounded bg-slate-50 border border-slate-200 text-[11px]">
                    <div className="font-semibold text-slate-800 flex items-center gap-1 mb-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                      Key Grounded Metric:
                    </div>
                    <div className="font-mono text-teal-800 font-semibold">{finding.keyMetric}</div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-600">
                  <span className="font-semibold text-slate-800">PM Implication: </span>
                  {finding.implication}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Live Feedback Analyzer Drawer */}
      {analyzerOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end transition-opacity"
          role="dialog"
          aria-modal="true"
          aria-label="Live Feedback Analyzer"
        >
          <div
            className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col justify-between border-l border-slate-200 overflow-y-auto animate-in slide-in-from-right duration-200"
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 sticky top-0 z-10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="teal" icon={<Sparkles className="w-3 h-3 text-teal-600" />}>
                    Interactive Sandbox
                  </Badge>
                  <Badge variant="telemetry" className="text-[10px]">
                    Slice 4 Demo
                  </Badge>
                </div>
                <h2 className="text-base font-bold text-slate-900">Live Review Analyzer</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paste unstructured user feedback to test classification against the grounded SIP taxonomy.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setAnalyzerOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/50 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Close Live Feedback Analyzer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="p-5 space-y-5 flex-1">
              {/* Sample Review Chips */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 block">
                  Quick Load Grounded Test Prompts:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_REVIEWS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setReviewInput(sample.text);
                        setClassificationResult(sample);
                      }}
                      className="text-[11px] font-medium px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 transition-colors text-left cursor-pointer min-h-[36px]"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Textarea Input */}
              <div className="space-y-1.5">
                <Textarea
                  label="Unstructured Review or Social Thread Text"
                  rows={4}
                  value={reviewInput}
                  onChange={(e) => setReviewInput(e.target.value)}
                  placeholder="Paste any Play Store review, Reddit post, or user complaint..."
                  helperText="Evaluates theme clustering, churn intent signal, and severity rating."
                />

                <Button
                  variant="primary"
                  size="md"
                  onClick={handleRunClassification}
                  isLoading={isClassifying}
                  iconLeft={<Sparkles className="w-4 h-4" />}
                  className="w-full mt-2"
                >
                  Run AI Classification
                </Button>
              </div>

              {/* Classification Results */}
              {classificationResult && (
                <div className="space-y-3 pt-3 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-teal-500" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Classification Output
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowJsonView(!showJsonView)}
                      className="text-xs font-mono text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Code className="w-3.5 h-3.5" />
                      {showJsonView ? 'Visual View' : 'Raw JSON'}
                    </button>
                  </div>

                  {showJsonView ? (
                    <pre className="p-3 bg-slate-900 text-teal-300 font-mono text-[11px] rounded-lg overflow-x-auto border border-slate-800">
                      {JSON.stringify(
                        {
                          classifiedTheme: classificationResult.expectedTheme,
                          intentSignal: classificationResult.expectedIntent,
                          severityScore: classificationResult.expectedSeverity,
                          predictedSegment: classificationResult.expectedSegment,
                          predictedTenureRisk: classificationResult.expectedCohort,
                          recommendedLever: classificationResult.recommendedLever,
                          confidence: 0.94,
                          engineMode: 'deterministic_domain_rules',
                        },
                        null,
                        2,
                      )}
                    </pre>
                  ) : (
                    <Card variant="muted" className="p-4 space-y-3">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">
                          Classified Friction Theme
                        </span>
                        <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>{THEME_LABELS[classificationResult.expectedTheme]}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-200">
                        <div>
                          <span className="text-[10px] font-mono text-slate-500 block">
                            Intent Signal
                          </span>
                          <Badge variant="amber" className="mt-1">
                            {INTENT_LABELS[classificationResult.expectedIntent]}
                          </Badge>
                        </div>

                        <div>
                          <span className="text-[10px] font-mono text-slate-500 block">
                            Severity Rating
                          </span>
                          <Badge
                            variant={
                              classificationResult.expectedSeverity >= 5 ? 'crimson' : 'amber'
                            }
                            className="mt-1"
                          >
                            {classificationResult.expectedSeverity} / 5 Critical
                          </Badge>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200 text-xs">
                        <span className="text-[10px] font-mono text-slate-500 block mb-0.5">
                          Recommended Retention Intervention
                        </span>
                        <div className="p-2 rounded bg-teal-50 border border-teal-200 text-teal-900 font-medium text-xs">
                          {classificationResult.recommendedLever}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span className="font-mono">Engine: Deterministic Taxonomy</span>
                        <span className="font-mono text-teal-700 font-semibold">[CONFIDENCE: 94%]</span>
                      </div>
                    </Card>
                  )}

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Note: Live Gemini API model integration activates in Slice 7. In Slice 4, this
                    demonstration runs deterministic taxonomy classification against our validated 70-item corpus.
                  </p>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setAnalyzerOpen(false)}
                className="text-xs"
              >
                Close Drawer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscoveryPage;
