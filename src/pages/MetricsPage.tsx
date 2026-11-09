import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Target,
  ShieldCheck,
  Zap,
  Filter,
  Layers,
  BarChart3,
  Calendar,
  Wallet,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import Badge from '../ui/Badge';
import Tabs from '../ui/Tabs';
import { quantifyOpportunities } from '../domain/opportunity';
import { groundedSipCorpus } from '../data/corpus';
import type { OpportunityArea } from '../domain/schemas';

interface DecompositionBranch {
  id: string;
  theme: string;
  productOutcome: string;
  outcomeHeadline: string;
  targetMetric: string;
  userBehaviors: {
    title: string;
    description: string;
    tenureCohort: string;
    checkFrequency: string;
    sampleQuote: string;
  }[];
  solutionLevers: {
    name: string;
    mechanism: string;
    interventionType: string;
    projectedContinuationImpact: string;
  }[];
}

const DECOMPOSITION_BRANCHES: DecompositionBranch[] = [
  {
    id: 'cashflow',
    theme: 'nach_bounce_penalty_fear',
    productOutcome: 'Cash-Flow Protection & Bank Penalty Shield',
    outcomeHeadline: 'Users navigate month-end liquidity dips without triggering steep bank NACH bounce fees.',
    targetMetric: 'Reduce bounce-panic SIP pauses by 65%; 0 NACH bank penalties for cushion users',
    userBehaviors: [
      {
        title: 'Month-End Balance Defensive Cancellation',
        description:
          'When bank account balance drops below ₹1,000 near month-end, user panics about ₹450–₹590 bank bounce charges and manually cancels the entire SIP 48h before scheduled debit.',
        tenureCohort: 'Months 2–4',
        checkFrequency: '8–14x / month',
        sampleQuote:
          'HDFC charged me ₹590 bounce fee when salary was delayed by 2 days. I stopped all my SIPs on Groww because I cannot afford surprise bank penalties.',
      },
      {
        title: 'Overestimated Commitment Pressure',
        description:
          'Users perceive SIPs as an all-or-nothing contractual liability rather than a flexible personal savings habit, choosing full cancellation over asking for temporary reduction.',
        tenureCohort: 'Months 1–3',
        checkFrequency: '5–8x / month',
        sampleQuote:
          'I had rent and a medical expense this month. Groww gave me only Pause or Cancel options, so I cancelled completely.',
      },
    ],
    solutionLevers: [
      {
        name: 'Pre-Debit Balance Cushion Check',
        mechanism: 'Scans available liquidity 3 days prior to mandate and alerts user without shame or guilt.',
        interventionType: 'Safe Fallback & Balance Shield',
        projectedContinuationImpact: '+4.2% 12M Continuation',
      },
      {
        name: '1-Click Skip Month with Auto-Resume',
        mechanism: 'Allows single-instalment grace pause that automatically resumes next month with zero re-KYC.',
        interventionType: 'Single Instalment Skip',
        projectedContinuationImpact: '+3.1% 12M Continuation',
      },
    ],
  },
  {
    id: 'habit',
    theme: 'binary_pause_lapsing',
    productOutcome: 'Habit Continuity & Non-Binary Pauses',
    outcomeHeadline: 'Users experiencing temporary cash crunches step down smoothly rather than exiting permanently.',
    targetMetric: '60% of users attempting full pause choose ₹100 Keep-Alive Micro-SIP instead',
    userBehaviors: [
      {
        title: 'The Binary "Pause = Permanent Churn" Trap',
        description:
          'Groww currently provides a binary choice: continue paying ₹2,500/month or Pause/Cancel. Once paused, friction to manually resume in Month 4+ causes 78% to quietly lapse forever.',
        tenureCohort: 'Months 3–6',
        checkFrequency: '4–10x / month',
        sampleQuote:
          'I paused for 2 months during Diwali expenses. Never turned it back on. The app never reminded me gently, and starting again felt like doing all the steps from scratch.',
      },
      {
        title: 'Mandate Fatigue on Resumption',
        description:
          'Users assume pausing requires fresh bank e-mandate re-authorization later, raising cognitive friction and leading to permanent abandonment.',
        tenureCohort: 'Months 4–7',
        checkFrequency: '3–6x / month',
        sampleQuote:
          'I was worried my bank OTP or auto-pay would get messed up if I altered it, so I just let it lapse.',
      },
    ],
    solutionLevers: [
      {
        name: '₹100 Keep-Alive Micro-SIP',
        mechanism:
          'Temporarily steps down next instalment to ₹100 to protect bank balance while keeping habit, streak, and mandate alive.',
        interventionType: 'Micro-SIP Keep-Alive',
        projectedContinuationImpact: '+5.5% 12M Continuation',
      },
      {
        name: 'Automated 60-Day Habit Pulse',
        mechanism: 'Non-intrusive recap of units purchased at ₹100 with clear 1-click step-up option on next payday.',
        interventionType: 'Continuity Reassurance',
        projectedContinuationImpact: '+2.4% 12M Continuation',
      },
    ],
  },
  {
    id: 'expectations',
    theme: 'early_returns_flatline',
    productOutcome: 'Early Expectations & Unit Mechanics Clarity',
    outcomeHeadline: 'Users in Months 1–5 understand rupee-cost averaging and unit accumulation without early XIRR panic.',
    targetMetric: 'Reduce anxiety checking from 12x/mo to <4x/mo; cut Month 3 flatline churn by 50%',
    userBehaviors: [
      {
        title: 'Hyper-Frequent Portfolio Checking',
        description:
          'Novice investors check portfolio 10–20x per month expecting immediate stock-like capital gains, becoming demoralized by +₹38 returns on ₹6,000 invested.',
        tenureCohort: 'Months 2–5',
        checkFrequency: '12–25x / month',
        sampleQuote:
          '3 months and 6,000 rupees invested, and my return is only ₹42. FD would have given more peace of mind. Why should I lock my money here?',
      },
      {
        title: 'Finfluencer Unrealistic Benchmark Comparison',
        description:
          'Users compare early mutual fund SIP performance to 25% small-cap YouTube screenshots, assuming their chosen fund is "broken" or "underperforming".',
        tenureCohort: 'Months 3–6',
        checkFrequency: '15–30x / month',
        sampleQuote:
          'Instagram reels showed 30% returns in mutual funds. My Groww dashboard is showing 0.8% return after 4 months. Feels like a scam.',
      },
    ],
    solutionLevers: [
      {
        name: 'Early SIP Unit Mechanics Explainer',
        mechanism:
          'Neutral educational visualization showing units accumulated at lower NAV without market forecasting.',
        interventionType: 'Grounded Math Coaching',
        projectedContinuationImpact: '+3.8% 12M Continuation',
      },
      {
        name: 'Time Horizon Expectation Anchor',
        mechanism:
          'Replaces early annualized XIRR noise with cumulative units owned and 3-to-5 year disciplined wealth context.',
        interventionType: 'Educational Context',
        projectedContinuationImpact: '+2.1% 12M Continuation',
      },
    ],
  },
  {
    id: 'payday',
    theme: 'date_salary_mismatch',
    productOutcome: 'Mandate Synchronization & Payday Alignment',
    outcomeHeadline: 'Auto-pay mandate triggers 2–3 days post-salary credit, eliminating mid-cycle debit failures.',
    targetMetric: '90% of salary-mismatched investors migrate to safe post-payday SIP debit dates',
    userBehaviors: [
      {
        title: '1st of Month Default Trap',
        description:
          'Users casually select 1st of month during initial setup, but employer deposits salary on 5th or 7th, causing consistent debit failures or overdraft anxiety.',
        tenureCohort: 'Months 1–4',
        checkFrequency: '6–10x / month',
        sampleQuote:
          'My SIP is scheduled for the 1st, but TCS credits salary on the 5th. Every month I have to scramble or borrow to keep balance.',
      },
      {
        title: 'Perceived System Failure',
        description:
          'When mandate fails due to pre-salary timing, user blames Groww or bank tech reliability and stops the mandate out of frustration.',
        tenureCohort: 'Months 2–4',
        checkFrequency: '4–8x / month',
        sampleQuote:
          'Debit failed twice in a row. It says mandate rejected. It is too much headache so I will just invest lump sum whenever I have spare money.',
      },
    ],
    solutionLevers: [
      {
        name: 'Payday Auto-Shift Recommender',
        mechanism:
          'Intelligently suggests moving SIP day to Salary Date + 3 days with seamless auto-pay mandate update.',
        interventionType: 'Date Auto-Shift',
        projectedContinuationImpact: '+4.0% 12M Continuation',
      },
      {
        name: 'Mandate Lifecycle Transparency',
        mechanism: 'Visual tracking of NPCI / bank OTM status with plain-language cut-off dates.',
        interventionType: 'Mandate Health Monitor',
        projectedContinuationImpact: '+1.9% 12M Continuation',
      },
    ],
  },
];

export const MetricsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tree' | 'scoreboard' | 'kpis'>('tree');
  const [selectedBranch, setSelectedBranch] = useState<string>('all');

  // Calculate live opportunity areas from domain logic
  const opportunityAreas: OpportunityArea[] = useMemo(() => {
    return quantifyOpportunities(groundedSipCorpus || []);
  }, []);

  // Filter branches based on selection
  const filteredBranches = useMemo(() => {
    if (selectedBranch === 'all') return DECOMPOSITION_BRANCHES;
    return DECOMPOSITION_BRANCHES.filter((b) => b.id === selectedBranch);
  }, [selectedBranch]);

  // Tab definitions
  const tabs = [
    {
      id: 'tree',
      label: 'Decomposition Tree',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'scoreboard',
      label: 'Opportunity Scoreboard',
      count: opportunityAreas.length,
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'kpis',
      label: 'Success KPIs & Guardrails',
      icon: <ShieldCheck className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-8 py-2">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="blue">PART 2 &amp; 7 FELLOWSHIP DELIVERABLE</Badge>
            <Badge variant="teal">STRICT NON-MARKET-CRASH FRAMING</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Metric Decomposition Tree &amp; Opportunity Levers
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
            Decomposing the business North Star (<strong>12-Month First-Time SIP Continuation Rate</strong>) into product outcomes, cohort behavioral patterns, and quantified opportunity levers powered by our grounded 70-review Indian investor corpus.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="slate" icon={<Calendar className="w-3.5 h-3.5" />}>
            EVAL-GATED PM WORKBENCH
          </Badge>
        </div>
      </div>

      {/* North Star Highlight Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 border-teal-200 bg-gradient-to-br from-white via-white to-teal-50/40 shadow-xs">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#00A37A]">
                Primary Business North Star Metric
              </span>
              <Badge variant="teal" icon={<TrendingUp className="w-3.5 h-3.5" />}>
                TARGET: +13pp UPLIFT
              </Badge>
            </div>
            <CardTitle className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              12-Month First-Time SIP Continuation Rate
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
              The percentage of first-time mutual fund investors on Groww who still maintain an active SIP (with at least one successfully processed instalment in the trailing 30 days) 12 months after starting their first SIP.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-mono uppercase text-slate-500 block">Baseline (M12)</span>
                <span className="text-2xl font-bold font-mono text-slate-700">52.0%</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Industry avg. for novices</span>
              </div>
              <div className="p-3 rounded-lg bg-[#E6F7F2] border border-[#A7F3D0]">
                <span className="text-[10px] font-mono uppercase text-[#064E3B] block">Target (M12)</span>
                <span className="text-2xl font-bold font-mono text-[#00A37A]">65.0%</span>
                <span className="text-[10px] text-[#064E3B] font-medium block mt-0.5">+13.0 percentage points</span>
              </div>
              <div className="p-3 rounded-lg bg-[#E0F2FE] border border-[#BAE6FD]">
                <span className="text-[10px] font-mono uppercase text-[#075985] block">AUM Preserved</span>
                <span className="text-2xl font-bold font-mono text-[#0072B2]">₹140 Cr+</span>
                <span className="text-[10px] text-[#075985] block mt-0.5">Per 100k cohort / year</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-mono uppercase text-slate-500 block">CAC Multiplier</span>
                <span className="text-2xl font-bold font-mono text-slate-700">2.4x</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">LTV / CAC efficiency uplift</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Framing & Thesis Card */}
        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-700">
              <Target className="w-4 h-4 text-[#0072B2]" />
              <span>THE RETENTION HYPOTHESIS</span>
            </div>
            <CardTitle className="text-base">Why SIPs Break (Months 2–6)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-slate-600 leading-relaxed">
            <p>
              Novice investors do <strong>not</strong> stop SIPs because of macroeconomic market crashes. Drop-offs peak between Months 2 and 6 due to two solvable product &amp; cash-flow friction loops:
            </p>
            <div className="p-2.5 rounded bg-amber-50/70 border border-amber-200 text-amber-900 space-y-1">
              <span className="font-semibold block text-[11px]">1. Bank NACH Bounce Fear:</span>
              <span>Steep ₹295–₹590 bank penalties on month-end balance dips trigger defensive pause reflex.</span>
            </div>
            <div className="p-2.5 rounded bg-teal-50/70 border border-teal-200 text-teal-900 space-y-1">
              <span className="font-semibold block text-[11px]">2. The Binary Pause Trap:</span>
              <span>All-or-nothing pause actions convert temporary liquidity dips into permanent 12-month lapses.</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Navigation */}
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={(tabId) => setActiveTab(tabId as 'tree' | 'scoreboard' | 'kpis')}
        ariaLabel="Metric Decomposition Views"
      />

      {/* TAB 1: INTERACTIVE DECOMPOSITION TREE */}
      {activeTab === 'tree' && (
        <div className="space-y-6">
          {/* Branch Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-lg border border-slate-200">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-semibold text-slate-700">Filter Decomposition Branch:</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedBranch('all')}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                  selectedBranch === 'all'
                    ? 'bg-[#00A37A] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All 4 Outcomes
              </button>
              {DECOMPOSITION_BRANCHES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBranch(b.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
                    selectedBranch === b.id
                      ? 'bg-[#0072B2] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {(b.productOutcome.split('&')[0] ?? b.productOutcome).trim()}
                </button>
              ))}
            </div>
          </div>

          {/* Tree Level Hierarchy Indicator */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-center text-xs font-mono">
            <div className="p-2 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
              LEVEL 0: NORTH STAR METRIC
            </div>
            <div className="p-2 rounded bg-[#E6F7F2] text-[#064E3B] font-semibold border border-[#A7F3D0]">
              LEVEL 1: PRODUCT OUTCOMES
            </div>
            <div className="p-2 rounded bg-[#E0F2FE] text-[#075985] font-semibold border border-[#BAE6FD]">
              LEVEL 2: COHORT USER BEHAVIORS
            </div>
            <div className="p-2 rounded bg-[#FEF3C7] text-[#92400E] font-semibold border border-[#FDE68A]">
              LEVEL 3: OPPORTUNITY LEVERS
            </div>
          </div>

          {/* Decomposition Tree Nodes */}
          <div className="space-y-6">
            {filteredBranches.map((branch, idx) => {
              // Find matching quantified opportunity area
              const opp = opportunityAreas.find((o) => o.theme === branch.theme);

              return (
                <div
                  key={branch.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs"
                >
                  {/* Branch Level 1 Header (Product Outcome) */}
                  <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          BRANCH 0{idx + 1}
                        </span>
                        <Badge variant="teal">PRODUCT OUTCOME</Badge>
                        {opp && (
                          <Badge variant="blue">
                            OPP SCORE: {opp.opportunityScore.toFixed(1)}/100
                          </Badge>
                        )}
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                        {branch.productOutcome}
                      </h2>
                      <p className="text-xs text-slate-600">{branch.outcomeHeadline}</p>
                    </div>

                    <div className="text-left md:text-right shrink-0 p-2.5 rounded bg-white border border-slate-200">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block">
                        Target Sub-Metric
                      </span>
                      <span className="text-xs font-semibold text-slate-800">
                        {branch.targetMetric}
                      </span>
                    </div>
                  </div>

                  {/* Branch Content: Behaviors vs Levers (2 Columns) */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                    {/* Left Column: User Behaviors */}
                    <div className="p-4 sm:p-5 space-y-4">
                      <div className="flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-[#0072B2]" />
                        <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-700">
                          Observed User Behaviors (Level 2)
                        </h3>
                      </div>

                      <div className="space-y-3">
                        {branch.userBehaviors.map((b, bIdx) => (
                          <div
                            key={bIdx}
                            className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900">{b.title}</span>
                              <div className="flex items-center gap-1.5">
                                <Badge variant="slate">{b.tenureCohort}</Badge>
                                <span className="text-[10px] font-mono text-slate-500">
                                  {b.checkFrequency}
                                </span>
                              </div>
                            </div>
                            <p className="text-slate-600 leading-relaxed">{b.description}</p>
                            <div className="p-2 rounded bg-white border border-slate-200/80 text-[11px] italic text-slate-600 border-l-2 border-l-[#0072B2]">
                              &ldquo;{b.sampleQuote}&rdquo;
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right Column: Opportunity Levers */}
                    <div className="p-4 sm:p-5 space-y-4 bg-slate-50/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-[#00A37A]" />
                          <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-700">
                            Opportunity Levers &amp; Solutions (Level 3)
                          </h3>
                        </div>
                        {opp && (
                          <span className="text-[11px] font-mono text-slate-500">
                            Freq: {opp.frequencyCount} reviews ({opp.frequencyPct.toFixed(1)}%)
                          </span>
                        )}
                      </div>

                      <div className="space-y-3">
                        {branch.solutionLevers.map((lever, lIdx) => (
                          <div
                            key={lIdx}
                            className="p-3.5 rounded-lg border border-teal-200 bg-[#E6F7F2]/30 space-y-2 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-[#064E3B]">{lever.name}</span>
                              <Badge variant="teal">{lever.interventionType}</Badge>
                            </div>
                            <p className="text-slate-700 leading-relaxed">{lever.mechanism}</p>
                            <div className="flex items-center justify-between pt-1 border-t border-teal-200/60 text-[11px]">
                              <span className="text-slate-500">Estimated Retention Lift:</span>
                              <span className="font-mono font-bold text-[#00A37A]">
                                {lever.projectedContinuationImpact}
                              </span>
                            </div>
                          </div>
                        ))}

                        {opp && (
                          <div className="p-2.5 rounded bg-white border border-slate-200 text-[11px] font-mono text-slate-600 flex items-center justify-between">
                            <span>Corpus Severity: {opp.avgSeverity.toFixed(1)}/5.0</span>
                            <span>Reach: {opp.reachScore}/5</span>
                            <span>Solvability: {opp.solvabilityScore}/5</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: OPPORTUNITY SCOREBOARD (PART 1 CROSS-LINK) */}
      {activeTab === 'scoreboard' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Quantified Opportunity Ranking (`quantifyOpportunities`)
                </CardTitle>
                <Badge variant="blue">LIVE COMPUTATION FROM 70 CORPUS REVIEWS</Badge>
              </div>
              <CardDescription>
                Formula: Normalized Score = Frequency Count × Average Severity × Reach Score × Solvability Score.
                Directly maps consumer frictions to product levers.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-700">
                  <thead className="bg-slate-100 text-slate-700 font-mono uppercase text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Rank</th>
                      <th className="py-2.5 px-3">Opportunity Theme</th>
                      <th className="py-2.5 px-3">Frequency</th>
                      <th className="py-2.5 px-3">Avg Severity</th>
                      <th className="py-2.5 px-3">Reach</th>
                      <th className="py-2.5 px-3">Solvability</th>
                      <th className="py-2.5 px-3 font-bold text-slate-900">Score (0–100)</th>
                      <th className="py-2.5 px-3">Primary Target Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono">
                    {opportunityAreas.map((opp, idx) => {
                      const isTopRank = idx === 0;
                      return (
                        <tr
                          key={opp.theme}
                          className={`hover:bg-slate-50 transition-colors ${
                            isTopRank ? 'bg-[#E6F7F2]/40 font-semibold' : ''
                          }`}
                        >
                          <td className="py-3 px-3">
                            <span
                              className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] font-bold ${
                                idx === 0
                                  ? 'bg-[#00A37A] text-white'
                                  : idx === 1
                                    ? 'bg-[#0072B2] text-white'
                                    : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              #{idx + 1}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-sans font-medium text-slate-900">
                            {opp.title}
                          </td>
                          <td className="py-3 px-3">
                            {opp.frequencyCount} ({opp.frequencyPct.toFixed(1)}%)
                          </td>
                          <td className="py-3 px-3">{opp.avgSeverity.toFixed(2)} / 5</td>
                          <td className="py-3 px-3">{opp.reachScore} / 5</td>
                          <td className="py-3 px-3">{opp.solvabilityScore} / 5</td>
                          <td className="py-3 px-3 font-bold text-sm">
                            <span
                              className={`px-2 py-0.5 rounded ${
                                opp.opportunityScore >= 75
                                  ? 'bg-[#E6F7F2] text-[#064E3B] border border-[#A7F3D0]'
                                  : opp.opportunityScore >= 60
                                    ? 'bg-[#E0F2FE] text-[#075985] border border-[#BAE6FD]'
                                    : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {opp.opportunityScore.toFixed(1)}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-sans text-slate-600 truncate max-w-xs">
                            {opp.targetProductOutcome}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Strategic Insight Takeaway */}
          <div className="p-4 rounded-xl border border-teal-200 bg-[#E6F7F2]/50 text-xs text-[#064E3B] space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-[#00A37A]" />
              <span>Key PM Discovery Takeaway:</span>
            </div>
            <p className="leading-relaxed">
              <strong>NACH Bounce Penalty Fear</strong> (Score 85.3) and <strong>Binary Pause Lapsing</strong> (Score 74.6) constitute over 51% of all churn signals in the first 6 months. By attacking these two friction points with the <strong>SIP Cushion Coach</strong> (₹100 Keep-Alive &amp; Pre-Debit Balance Shield), Groww can achieve the targeted +13pp retention uplift without touching mutual fund market performance.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: KPIS & GUARDRAILS (PART 7 PREVIEW) */}
      {activeTab === 'kpis' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Leading Indicators */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0072B2]" />
                  <CardTitle className="text-base">Leading Indicators (Weeks 2–8)</CardTitle>
                </div>
                <CardDescription>
                  Early observable behavioral metrics that predict 12-month continuation success.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-xs">
                  <li className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        1. Keep-Alive Micro-SIP Adoption Rate
                      </span>
                      <Badge variant="teal">TARGET: &gt; 35%</Badge>
                    </div>
                    <p className="text-slate-600">
                      % of users entering the Pause/Cancel flow who choose the ₹100 Keep-Alive step-down instead of full cancellation.
                    </p>
                  </li>
                  <li className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        2. Payday Alignment Migration Rate
                      </span>
                      <Badge variant="teal">TARGET: &gt; 75%</Badge>
                    </div>
                    <p className="text-slate-600">
                      % of users with salary mismatches who accept the suggested Date Auto-Shift (+2 days post-salary).
                    </p>
                  </li>
                  <li className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        3. Month 2–4 Mandate Debit Success Rate
                      </span>
                      <Badge variant="teal">TARGET: &gt; 94%</Badge>
                    </div>
                    <p className="text-slate-600">
                      Instalments cleared on first attempt with zero bank NACH bounce charges.
                    </p>
                  </li>
                  <li className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        4. Anxiety Check Frequency Dampening
                      </span>
                      <Badge variant="teal">TARGET: &lt; 5x / mo</Badge>
                    </div>
                    <p className="text-slate-600">
                      Reduction in daily app openings during flat market regimes following Unit Mechanics education.
                    </p>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Guardrail Metrics */}
            <Card className="border-rose-200 bg-rose-50/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#BE123C]" />
                  <CardTitle className="text-base text-rose-950">
                    Guardrail Metrics (Non-Negotiable)
                  </CardTitle>
                </div>
                <CardDescription className="text-rose-800">
                  Must never be degraded or compromised while pursuing continuation targets.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-xs">
                  <li className="p-3 rounded-lg border border-rose-200 bg-white space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        1. Zero Fund/Stock Recommendations
                      </span>
                      <Badge variant="crimson">ZERO TOLERANCE</Badge>
                    </div>
                    <p className="text-slate-600">
                      100% adherence to non-advisory educational mandate. Never suggest a scheme or compare returns.
                    </p>
                  </li>
                  <li className="p-3 rounded-lg border border-rose-200 bg-white space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        2. Zero Dark Pattern / Guilt Friction
                      </span>
                      <Badge variant="crimson">HARD STOP</Badge>
                    </div>
                    <p className="text-slate-600">
                      Users must always be able to complete a full cancellation in ≤ 2 clicks if they insist. No guilt traps.
                    </p>
                  </li>
                  <li className="p-3 rounded-lg border border-rose-200 bg-white space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        3. AI Eval Gate Bypass Rate: 0.00%
                      </span>
                      <Badge variant="crimson">100% GATED</Badge>
                    </div>
                    <p className="text-slate-600">
                      Zero ungated AI generation rendered to users. All outputs evaluated against 4 safety checks.
                    </p>
                  </li>
                  <li className="p-3 rounded-lg border border-rose-200 bg-white space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        4. Grievance &amp; Regulatory Escalation Rate
                      </span>
                      <Badge variant="crimson">&lt; 0.01%</Badge>
                    </div>
                    <p className="text-slate-600">
                      SEBI / SCORES complaints and customer support tickets regarding unintended debits must not rise.
                    </p>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default MetricsPage;
