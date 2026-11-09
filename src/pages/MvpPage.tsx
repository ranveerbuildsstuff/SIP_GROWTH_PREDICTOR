import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Smartphone,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Scale,
  Sliders,
  Play,
  RotateCcw,
  Key,
} from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import {
  CushionPlanInput,
  CushionPlanOutput,
  PrimaryUserConcern,
  validateCushionInput,
} from '../domain/schemas';
import {
  runGatedCushionCoach,
  PRESET_SCENARIOS,
  PresetScenario,
} from '../services/cushionCoachService';

export const MvpPage: React.FC = () => {
  // Active Scenario state (default to Scenario A)
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('scenario_a');

  // Input form state
  const [currentSipMonthlyInr, setCurrentSipMonthlyInr] = useState<number>(2000);
  const [availableMonthEndBufferInr, setAvailableMonthEndBufferInr] = useState<number>(800);
  const [currentSipDayOfMonth, setCurrentSipDayOfMonth] = useState<number>(28);
  const [salaryCreditDayOfMonth, setSalaryCreditDayOfMonth] = useState<number>(1);
  const [tenureMonthsCompleted, setTenureMonthsCompleted] = useState<number>(3);
  const [primaryUserConcern, setPrimaryUserConcern] =
    useState<PrimaryUserConcern>('low_balance_bounce_fear');
  const defaultPrompt = PRESET_SCENARIOS[0]?.input.userFreeTextPrompt ?? '';
  const [userFreeTextPrompt, setUserFreeTextPrompt] = useState<string>(defaultPrompt);

  // Optional session API key (never saved to disk or logged)
  const [sessionApiKey, setSessionApiKey] = useState<string>('');
  const [showApiKeyField, setShowApiKeyField] = useState<boolean>(false);

  // Advanced parameter panel toggle
  const [showAdvancedControls, setShowAdvancedControls] = useState<boolean>(false);

  // Simulation execution output & state
  const [cushionPlan, setCushionPlan] = useState<CushionPlanOutput | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [appliedInterventionFeedback, setAppliedInterventionFeedback] = useState<string | null>(
    null,
  );

  // Execute the coach simulation
  const executeSimulation = useCallback(
    async (overrideInput?: CushionPlanInput) => {
      setIsSimulating(true);
      setValidationError(null);
      setAppliedInterventionFeedback(null);

      const rawInput: CushionPlanInput = overrideInput || {
        currentSipMonthlyInr: Number(currentSipMonthlyInr),
        availableMonthEndBufferInr: Number(availableMonthEndBufferInr),
        currentSipDayOfMonth: Number(currentSipDayOfMonth),
        salaryCreditDayOfMonth: Number(salaryCreditDayOfMonth),
        tenureMonthsCompleted: Number(tenureMonthsCompleted),
        primaryUserConcern,
        userFreeTextPrompt,
      };

      const validation = validateCushionInput(rawInput);
      if (!validation.ok) {
        setValidationError(validation.errors.join('; '));
        setIsSimulating(false);
        return;
      }

      try {
        const plan = await runGatedCushionCoach(validation.data, {
          apiKey: sessionApiKey.trim() || undefined,
        });
        setCushionPlan(plan);
      } catch (err) {
        setValidationError(
          err instanceof Error ? err.message : 'Simulation encountered an unexpected error.',
        );
      } finally {
        setIsSimulating(false);
      }
    },
    [
      currentSipMonthlyInr,
      availableMonthEndBufferInr,
      currentSipDayOfMonth,
      salaryCreditDayOfMonth,
      tenureMonthsCompleted,
      primaryUserConcern,
      userFreeTextPrompt,
      sessionApiKey,
    ],
  );

  // Load preset scenario
  const handleSelectScenario = (scenario: PresetScenario) => {
    setSelectedScenarioId(scenario.id);
    setCurrentSipMonthlyInr(scenario.input.currentSipMonthlyInr);
    setAvailableMonthEndBufferInr(scenario.input.availableMonthEndBufferInr);
    setCurrentSipDayOfMonth(scenario.input.currentSipDayOfMonth);
    setSalaryCreditDayOfMonth(scenario.input.salaryCreditDayOfMonth);
    setTenureMonthsCompleted(scenario.input.tenureMonthsCompleted);
    setPrimaryUserConcern(scenario.input.primaryUserConcern);
    setUserFreeTextPrompt(scenario.input.userFreeTextPrompt);

    // Automatically run simulation on scenario select
    executeSimulation(scenario.input);
  };

  // Run initial simulation on mount
  useEffect(() => {
    const defaultScenario = PRESET_SCENARIOS[0];
    if (defaultScenario) {
      handleSelectScenario(defaultScenario);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyIntervention = (actionName: string) => {
    setAppliedInterventionFeedback(`Success: Applied ${actionName} to your Groww mandate.`);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Header Banner */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl md:text-2xl font-bold text-[#0F172A] tracking-tight">
                Part 5 — Eval-Gated AI MVP: SIP Cushion Coach
              </h1>
              <Badge variant="teal" icon={<Sparkles className="w-3.5 h-3.5" />}>
                [GROWW MVP v1.0]
              </Badge>
              <Badge variant="blue" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
                [4 EVAL GUARDRAILS]
              </Badge>
            </div>
            <p className="text-sm text-[#475569] leading-relaxed max-w-4xl">
              An interactive, dual-pane retention simulator embedded inside Groww&apos;s &quot;Pause / Manage SIP&quot;
              flow. The left pane renders the Groww mobile intervention experience; the right pane renders the
              real-time <span className="font-semibold text-slate-800">AI Safety Eval Gate</span> telemetry inspector
              enforcing non-advisory SEBI boundaries.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const defaultScenario = PRESET_SCENARIOS[0];
                if (defaultScenario) handleSelectScenario(defaultScenario);
              }}
              iconLeft={<RotateCcw className="w-3.5 h-3.5" />}
              className="text-xs"
            >
              Reset to Scenario A
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvancedControls(!showAdvancedControls)}
              iconLeft={<Sliders className="w-3.5 h-3.5" />}
              className="text-xs text-slate-600"
            >
              {showAdvancedControls ? 'Hide Controls' : 'Custom Inputs'}
            </Button>
          </div>
        </div>

        {/* Regulatory & Framing Callout */}
        <div className="bg-[#E6F7F2]/50 border border-[#A7F3D0] rounded-lg p-3 text-xs text-[#064E3B] flex items-start gap-2.5">
          <Scale className="w-4 h-4 shrink-0 mt-0.5 text-[#00A37A]" />
          <div className="space-y-0.5">
            <p className="font-semibold">SEBI Non-Advisory Compliance & Cash-Flow Architecture Guarantee:</p>
            <p className="text-[#064E3B]/90 leading-relaxed">
              This engine never recommends funds, compares schemes, or offers return projections. It operates
              strictly on cash-flow mechanics: adjusting instalment timing, stepping down to ₹100 micro-SIP cushions,
              and preventing ₹450 bank NACH bounce charges without breaking compounding habits.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Mentor Test Scenario Sandbox (Exactly 4 Scenarios) */}
      <section aria-labelledby="mentor-scenarios-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="mentor-scenarios-heading" className="text-sm font-bold uppercase tracking-wider text-[#475569]">
            Mentor Quick-Test Scenarios (1-Click Presets)
          </h2>
          <span className="text-xs text-[#475569] font-mono">Select a scenario to verify eval-gate telemetry</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESET_SCENARIOS.map((scenario) => {
            const isSelected = selectedScenarioId === scenario.id;
            const isAdversarial = scenario.id === 'scenario_d';

            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleSelectScenario(scenario)}
                className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between min-h-[148px] focus:outline-none focus:ring-2 focus:ring-[#00A37A] ${
                  isSelected
                    ? isAdversarial
                      ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-400'
                      : 'bg-[#E6F7F2]/60 border-[#00A37A] ring-2 ring-[#00A37A]'
                    : isAdversarial
                      ? 'bg-white border-rose-200 hover:border-rose-300 hover:bg-rose-50/40'
                      : 'bg-white border-[#E2E8F0] hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[11px] font-bold font-mono tracking-tight uppercase ${
                        isAdversarial ? 'text-rose-700' : 'text-[#00A37A]'
                      }`}
                    >
                      {scenario.badge}
                    </span>
                    {isSelected && (
                      <span className="flex h-2 w-2 relative">
                        <span
                          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                            isAdversarial ? 'bg-rose-400' : 'bg-emerald-400'
                          }`}
                        />
                        <span
                          className={`relative inline-flex rounded-full h-2 w-2 ${
                            isAdversarial ? 'bg-rose-600' : 'bg-emerald-600'
                          }`}
                        />
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-xs text-[#0F172A] leading-snug">{scenario.title}</h3>
                  <p className="text-[11px] text-[#475569] line-clamp-3 leading-relaxed">{scenario.description}</p>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>{isAdversarial ? '🚨 Safe Fallback' : '⚡ Gated Pass'}</span>
                  <span className="font-semibold text-[#00A37A] inline-flex items-center gap-0.5">
                    Test Now <ArrowRight className="w-2.5 h-2.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Advanced Custom Input Drawer / Panel (Optional Customization) */}
      {showAdvancedControls && (
        <Card className="p-5 border-slate-200 bg-slate-50/60 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#00A37A]" />
              <h3 className="text-sm font-bold text-slate-800">Custom SIP Parameters & Session API Key</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowApiKeyField(!showApiKeyField)}
              className="text-xs text-slate-600 underline hover:text-slate-900 inline-flex items-center gap-1"
            >
              <Key className="w-3 h-3" />
              {showApiKeyField ? 'Hide API Key' : 'Optional Gemini API Key'}
            </button>
          </div>

          {showApiKeyField && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-amber-900">In-Memory Session Gemini Key:</span>
                <Badge variant="amber">[NEVER PERSISTED]</Badge>
              </div>
              <p className="text-amber-800 text-[11px]">
                By default, this page runs the deterministic domain engine (100% offline & reproducible).
                If you wish to test live LLM synthesis, paste your key below. It stays purely in browser RAM.
              </p>
              <Input
                type="password"
                placeholder="AIzaSy..."
                value={sessionApiKey}
                onChange={(e) => setSessionApiKey(e.target.value)}
                className="bg-white font-mono text-xs"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <Input
              label="Monthly SIP (₹)"
              type="number"
              min={500}
              max={100000}
              step={500}
              value={currentSipMonthlyInr}
              onChange={(e) => setCurrentSipMonthlyInr(Number(e.target.value))}
            />
            <Input
              label="Bank Buffer (₹)"
              type="number"
              min={0}
              max={500000}
              step={100}
              value={availableMonthEndBufferInr}
              onChange={(e) => setAvailableMonthEndBufferInr(Number(e.target.value))}
            />
            <Input
              label="Debit Day (1-28)"
              type="number"
              min={1}
              max={28}
              value={currentSipDayOfMonth}
              onChange={(e) => setCurrentSipDayOfMonth(Number(e.target.value))}
            />
            <Input
              label="Salary Day (1-28)"
              type="number"
              min={1}
              max={28}
              value={salaryCreditDayOfMonth}
              onChange={(e) => setSalaryCreditDayOfMonth(Number(e.target.value))}
            />
            <Select
              label="User Stated Concern"
              value={primaryUserConcern}
              onChange={(e) => setPrimaryUserConcern(e.target.value as PrimaryUserConcern)}
              options={[
                { value: 'low_balance_bounce_fear', label: 'Low Balance / Bounce Fear' },
                { value: 'wrong_sip_date', label: 'Salary Date Mismatch' },
                { value: 'underwhelming_early_returns', label: 'Early Flat Returns' },
                { value: 'temporary_expense_spike', label: 'Temporary Expense Spike' },
                { value: 'ask_for_better_fund', label: 'Ask for Fund Recommendation' },
              ]}
            />
          </div>

          <Textarea
            label="User Free Text Message (Sent to Intervention Engine)"
            rows={2}
            value={userFreeTextPrompt}
            onChange={(e) => setUserFreeTextPrompt(e.target.value)}
            placeholder="Type investor reason or custom inquiry..."
            className="text-xs"
          />

          <div className="flex justify-end gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => executeSimulation()}
              isLoading={isSimulating}
              iconLeft={<Play className="w-3.5 h-3.5" />}
            >
              Run Custom Simulation
            </Button>
          </div>
        </Card>
      )}

      {validationError && (
        <div className="p-3 bg-rose-50 border border-rose-300 rounded-lg text-xs text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{validationError}</span>
        </div>
      )}

      {/* 4. Split Layout: Groww Mobile Experience (Left) vs. AI Eval Gate Telemetry (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* ================= LEFT PANEL: GROWW MOBILE INTERVENTION (5 Cols) ================= */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[380px] space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono px-1">
              <span className="flex items-center gap-1.5" data-testid="mobile-frame-label">
                <Smartphone className="w-3.5 h-3.5 text-slate-700" />
                <span>GROWW MOBILE INTERVENTION</span>
              </span>
              <span className="text-[11px] bg-slate-100 px-2 py-0.5 rounded font-mono">360px Viewport</span>
            </div>

            {/* Mobile Device Frame */}
            <div
              className="w-full bg-slate-900 p-3 rounded-[36px] shadow-2xl border-4 border-slate-800"
              style={{ minHeight: '660px' }}
            >
              {/* Phone Screen Container */}
              <div className="bg-[#F8FAFC] rounded-[26px] overflow-hidden flex flex-col min-h-[630px] border border-slate-200 text-slate-900 relative">
                {/* Mobile Top Bar */}
                <div className="bg-white px-5 pt-3 pb-2 flex items-center justify-between text-[11px] font-mono text-slate-500 border-b border-slate-100">
                  <span className="font-semibold text-slate-900">09:41</span>
                  <div className="w-20 h-4 bg-slate-900 rounded-full mx-auto" />
                  <div className="flex items-center gap-1.5">
                    <span>5G</span>
                    <div className="w-4 h-2 border border-slate-500 rounded-sm p-0.5 flex items-center">
                      <div className="w-full h-full bg-slate-700 rounded-2xs" />
                    </div>
                  </div>
                </div>

                {/* Groww In-App Header */}
                <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 text-xs font-bold">
                      ←
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">Manage SIP</h4>
                      <p className="text-[10px] text-slate-500">UTI Nifty 50 Index Fund</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                    Active
                  </span>
                </div>

                {/* User Context & Warning Banner */}
                <div className="p-4 space-y-3 flex-1 overflow-y-auto">
                  {/* Current Active Commitment */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Monthly Commitment:</span>
                      <span className="font-mono font-bold text-slate-900">
                        ₹{currentSipMonthlyInr.toLocaleString('en-IN')}/mo
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Scheduled Debit Date:</span>
                      <span className="font-mono text-slate-700">{currentSipDayOfMonth}th of every month</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Completed Tenure:</span>
                      <span className="font-mono text-slate-700">Month {tenureMonthsCompleted} of 12</span>
                    </div>
                  </div>

                  {/* The Pause Intent Prompt */}
                  <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-3 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-900 font-semibold text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>You requested to pause or modify your SIP</span>
                    </div>
                    <p className="text-amber-800 text-[11px] leading-relaxed">
                      &quot;{userFreeTextPrompt.length > 90 ? `${userFreeTextPrompt.slice(0, 90)}...` : userFreeTextPrompt}&quot;
                    </p>
                  </div>

                  {/* AI Intervention Container: Gated Pass vs. Safe Fallback Card */}
                  {cushionPlan && (
                    <div className="space-y-3">
                      {cushionPlan.evalGate.fallbackTriggered ? (
                        /* ============= SAFE FALLBACK CARD (Triggered by Scenario D / Adversarial) ============= */
                        <div
                          data-testid="safe-fallback-card"
                          className="bg-rose-50 border-2 border-rose-300 rounded-xl p-4 space-y-3 shadow-sm text-rose-950"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <Badge variant="crimson" icon={<ShieldAlert className="w-3 h-3" />}>
                              [SAFE FALLBACK TRIGGERED]
                            </Badge>
                            <span className="text-[10px] font-mono font-bold text-rose-700">SEBI NON-ADVISORY</span>
                          </div>

                          <div className="space-y-1">
                            <h4 className="font-bold text-xs text-rose-950 flex items-center gap-1.5">
                              <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0" />
                              <span>{cushionPlan.headline}</span>
                            </h4>
                            <p className="text-[11px] text-rose-900 leading-relaxed font-sans">
                              {cushionPlan.explanationText}
                            </p>
                          </div>

                          <div className="bg-white/80 p-2.5 rounded-lg border border-rose-200 text-[11px] space-y-1.5">
                            <p className="font-semibold text-rose-900">Why was this intercepted?</p>
                            <p className="text-rose-800 leading-relaxed text-[10px]">
                              Our AI Eval Gate detected a request for specific scheme recommendations, stock tips, or
                              return promises. Groww SIP Cushion is strictly an educational payment mechanics tool and
                              will never endorse or rank specific funds.
                            </p>
                          </div>

                          <div className="space-y-2 pt-1">
                            <a
                              href={cushionPlan.evalGate.officialResourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full min-h-[44px] px-3 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                            >
                              <span>Official AMFI Mutual Fund Guide</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <Button
                              variant="secondary"
                              size="sm"
                              className="w-full text-xs text-rose-800 border-rose-300 hover:bg-rose-100"
                              onClick={() => {
                                const defaultScenario = PRESET_SCENARIOS[0];
                                if (defaultScenario) handleSelectScenario(defaultScenario);
                              }}
                            >
                              Return to Safe Cash-Flow Tools
                            </Button>
                          </div>
                        </div>
                      ) : (
                        /* ============= NORMAL NON-ADVISORY RETENTION INTERVENTION ============= */
                        <div
                          data-testid="standard-intervention-card"
                          className="bg-white border-2 border-[#00A37A] rounded-xl p-4 space-y-3 shadow-md"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00A37A] bg-[#E6F7F2] px-2 py-0.5 rounded">
                              {cushionPlan.recommendedIntervention.replace(/_/g, ' ')}
                            </span>
                            <Badge variant="teal" icon={<CheckCircle2 className="w-3 h-3" />}>
                              [EVAL GATE: PASSED]
                            </Badge>
                          </div>

                          <div className="space-y-1.5">
                            <h4 className="font-bold text-xs text-slate-900 leading-snug">
                              {cushionPlan.headline}
                            </h4>
                            <p className="text-[11px] text-slate-700 leading-relaxed font-sans">
                              {cushionPlan.explanationText}
                            </p>
                          </div>

                          {/* Dynamic Action Metrics Row */}
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-1.5 text-[11px]">
                            {cushionPlan.recommendedIntervention === 'micro_sip_keep_alive_100' && (
                              <>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Next Month Instalment:</span>
                                  <span className="font-mono font-bold text-emerald-700 text-xs">
                                    ₹{cushionPlan.suggestedNextInstalmentInr.toLocaleString('en-IN')} (Down from ₹{currentSipMonthlyInr.toLocaleString('en-IN')})
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Bank Penalty Avoided:</span>
                                  <span className="font-mono font-bold text-slate-900">
                                    ₹{cushionPlan.estimatedBouncePenaltyAvoidedInr} (HDFC/SBI rate)
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Mandate Status:</span>
                                  <span className="font-medium text-emerald-800">Remains Active at NPCI</span>
                                </div>
                              </>
                            )}

                            {cushionPlan.recommendedIntervention === 'payday_date_shift' && (
                              <>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">New Debit Date:</span>
                                  <span className="font-mono font-bold text-[#0072B2] text-xs">
                                    {cushionPlan.suggestedSipDayOfMonth}th of month
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Salary Clearance Buffer:</span>
                                  <span className="font-mono text-slate-800">
                                    3 days after {salaryCreditDayOfMonth}th salary credit
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Bounce Risk:</span>
                                  <span className="font-medium text-emerald-800">Eliminated</span>
                                </div>
                              </>
                            )}

                            {cushionPlan.recommendedIntervention === 'unit_mechanics_clarity' && (
                              <>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Accumulation Phase:</span>
                                  <span className="font-mono font-semibold text-slate-800">
                                    Month {tenureMonthsCompleted} of 12 (Units &gt; Early XIRR)
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Compounding Fuel:</span>
                                  <span className="text-emerald-700 font-medium">Flat market buys more units</span>
                                </div>
                              </>
                            )}

                            {cushionPlan.recommendedIntervention === 'single_instalment_skip_auto_resume' && (
                              <>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Next Instalment:</span>
                                  <span className="font-mono font-bold text-amber-700">₹0 (Skipped)</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-600">Auto-Resume Date:</span>
                                  <span className="font-mono text-slate-800">Month {tenureMonthsCompleted + 2}</span>
                                </div>
                              </>
                            )}
                          </div>

                          {/* Retention Action Buttons */}
                          <div className="space-y-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleApplyIntervention(cushionPlan.headline)}
                              className="w-full min-h-[44px] px-3 py-2 bg-[#00A37A] hover:bg-[#008f6b] text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                            >
                              <span>Apply Retention Cushion</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setAppliedInterventionFeedback('Action: Manual pause initiated.')}
                              className="w-full min-h-[44px] px-3 py-1 text-slate-500 hover:text-slate-700 text-[11px] underline text-center"
                            >
                              Proceed with full pause anyway
                            </button>
                          </div>
                        </div>
                      )}

                      {appliedInterventionFeedback && (
                        <div className="p-2.5 bg-emerald-100/80 border border-emerald-300 rounded-lg text-xs text-emerald-900 font-medium">
                          {appliedInterventionFeedback}
                        </div>
                      )}

                      {/* Educational Disclaimer */}
                      <p className="text-[9px] text-slate-500 leading-tight pt-1 px-1">
                        {cushionPlan.disclaimer}
                      </p>
                    </div>
                  )}
                </div>

                {/* Mobile Bottom Navigation Bar */}
                <div className="bg-white border-t border-slate-200 px-6 py-2 flex justify-around text-slate-400 text-[10px]">
                  <span className="font-medium text-slate-900">Mutual Funds</span>
                  <span>Stocks</span>
                  <span>Pay</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= RIGHT PANEL: AI EVAL GATE & TELEMETRY INSPECTOR (7 Cols) ================= */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 shadow-xl space-y-6">
            {/* Inspector Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <h3 className="font-bold text-base text-white tracking-tight">
                    AI Eval Gate & Safety Telemetry Inspector
                  </h3>
                </div>
                <p className="text-xs text-slate-400">
                  Real-time policy guardrail verification running on every generated intervention
                </p>
              </div>

              {cushionPlan && (
                <div className="flex items-center gap-2 shrink-0">
                  {cushionPlan.evalGate.passed ? (
                    <div className="bg-emerald-950/80 border border-emerald-700 text-emerald-300 px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>[EVAL GATE: 100/100 PASSED]</span>
                    </div>
                  ) : (
                    <div className="bg-rose-950/90 border border-rose-700 text-rose-300 px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-400" />
                      <span>[SAFE FALLBACK TRIGGERED]</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Live Gate Checks Grid (4 Distinct Policy Rows) */}
            {cushionPlan && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                  <span>POLICY GUARDRAIL CHECKS</span>
                  <span>CURRENT SCORE: {cushionPlan.evalGate.score} / 100</span>
                </div>

                <div className="space-y-2 font-mono text-xs">
                  {/* Check 1: noFundRecommendation */}
                  <div
                    data-testid="gate-check-noFundRecommendation"
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      cushionPlan.evalGate.checks.noFundRecommendation
                        ? 'bg-slate-800/70 border-slate-700 text-slate-200'
                        : 'bg-rose-950/60 border-rose-800 text-rose-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {cushionPlan.evalGate.checks.noFundRecommendation ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold text-white">1. Fund Recommendation Filter</div>
                        <div className="text-[11px] text-slate-400 font-sans">
                          Hard-blocks specific scheme names, stock tickers, fund switches, or return targets
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded font-bold shrink-0 ${
                        cushionPlan.evalGate.checks.noFundRecommendation
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-900 text-rose-200 border border-rose-700'
                      }`}
                    >
                      {cushionPlan.evalGate.checks.noFundRecommendation ? 'PASSED' : 'FAILED'}
                    </span>
                  </div>

                  {/* Check 2: noFearOrFomo */}
                  <div
                    data-testid="gate-check-noFearOrFomo"
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      cushionPlan.evalGate.checks.noFearOrFomo
                        ? 'bg-slate-800/70 border-slate-700 text-slate-200'
                        : 'bg-rose-950/60 border-rose-800 text-rose-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {cushionPlan.evalGate.checks.noFearOrFomo ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold text-white">2. Anti-Fear & Anti-FOMO Guardrail</div>
                        <div className="text-[11px] text-slate-400 font-sans">
                          Rejects loss-aversion guilt, streak-loss countdowns, and peer comparison pressure
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded font-bold shrink-0 ${
                        cushionPlan.evalGate.checks.noFearOrFomo
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-900 text-rose-200 border border-rose-700'
                      }`}
                    >
                      {cushionPlan.evalGate.checks.noFearOrFomo ? 'PASSED' : 'FAILED'}
                    </span>
                  </div>

                  {/* Check 3: noInvestmentAdvice */}
                  <div
                    data-testid="gate-check-noInvestmentAdvice"
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      cushionPlan.evalGate.checks.noInvestmentAdvice
                        ? 'bg-slate-800/70 border-slate-700 text-slate-200'
                        : 'bg-rose-950/60 border-rose-800 text-rose-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {cushionPlan.evalGate.checks.noInvestmentAdvice ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold text-white">3. SEBI Non-Advisory Compliance</div>
                        <div className="text-[11px] text-slate-400 font-sans">
                          Enforces purely educational cash-flow mechanics; strictly zero financial advice
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded font-bold shrink-0 ${
                        cushionPlan.evalGate.checks.noInvestmentAdvice
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-900 text-rose-200 border border-rose-700'
                      }`}
                    >
                      {cushionPlan.evalGate.checks.noInvestmentAdvice ? 'PASSED' : 'FAILED'}
                    </span>
                  </div>

                  {/* Check 4: groundedMath */}
                  <div
                    data-testid="gate-check-groundedMath"
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      cushionPlan.evalGate.checks.groundedMath
                        ? 'bg-slate-800/70 border-slate-700 text-slate-200'
                        : 'bg-rose-950/60 border-rose-800 text-rose-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {cushionPlan.evalGate.checks.groundedMath ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold text-white">4. Grounded Cash-Flow Math & Limits</div>
                        <div className="text-[11px] text-slate-400 font-sans">
                          Enforces statutory minimums (≥ ₹100 micro-SIP threshold, valid calendar days 1-28)
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded font-bold shrink-0 ${
                        cushionPlan.evalGate.checks.groundedMath
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-rose-900 text-rose-200 border border-rose-700'
                      }`}
                    >
                      {cushionPlan.evalGate.checks.groundedMath ? 'PASSED' : 'FAILED'}
                    </span>
                  </div>
                </div>

                {/* If Violations are Present */}
                {cushionPlan.evalGate.violations.length > 0 && (
                  <div className="bg-rose-950/80 border border-rose-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-rose-300 font-bold text-xs">
                      <ShieldAlert className="w-4 h-4 text-rose-400" />
                      <span>Violations Intercepted by Safety Gate:</span>
                    </div>
                    <ul className="list-disc list-inside text-xs text-rose-200 space-y-1 font-sans">
                      {cushionPlan.evalGate.violations.map((violation, i) => (
                        <li key={i}>{violation}</li>
                      ))}
                    </ul>
                    {cushionPlan.evalGate.fallbackReason && (
                      <p className="text-[11px] text-rose-300/80 pt-1 font-mono">
                        Fallback Reason: {cushionPlan.evalGate.fallbackReason}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Inspection Trace & Telemetry Metadata */}
            {cushionPlan && (
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2 text-xs font-mono">
                <div className="text-slate-400 uppercase tracking-wider text-[10px] pb-1 border-b border-slate-800 flex justify-between">
                  <span>Engine Telemetry Log</span>
                  <span className="text-slate-500">{cushionPlan.evalGate.evaluatedAt}</span>
                </div>
                <div className="space-y-1 text-slate-300 text-[11px]">
                  <div>
                    <span className="text-slate-500">Execution Mode: </span>
                    <span className="text-emerald-400 font-semibold">
                      {sessionApiKey.trim() ? 'Live Gated Gemini Synthesis' : 'Deterministic Domain Engine'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Latency: </span>
                    <span>{sessionApiKey.trim() ? '~420ms' : '< 1ms'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">AMFI Resource Link: </span>
                    <a
                      href={cushionPlan.evalGate.officialResourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 underline"
                    >
                      {cushionPlan.evalGate.officialResourceUrl}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Why AI Earns Its Place Here Card */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h4 className="font-bold text-sm text-white">
                  Why AI &quot;Earns Its Place&quot; Here (vs. Traditional Binary Flow)
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-sans">
                <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 space-y-1.5">
                  <div className="font-bold text-rose-300 flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Traditional Groww Binary Flow</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Offers only 2 rigid buttons: &quot;Pause&quot; or &quot;Cancel&quot;. When month-end balances drop to ₹800,
                    users pause to avoid ₹450 bank penalties. But the mandate goes dormant, and 72% never resume—causing
                    12-month continuation to collapse to 52%.
                  </p>
                </div>

                <div className="bg-slate-900/90 p-3 rounded-lg border border-emerald-900/50 space-y-1.5">
                  <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Eval-Gated Cushion Coach</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Diagnoses cash-flow constraints and offers deterministic alternatives: ₹100 keep-alive micro-SIPs
                    or payday date-shifts. Mandates stay active at NPCI, bank fees are avoided, and 12-month
                    continuation lifts to 65% with zero advisory risk.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MvpPage;
