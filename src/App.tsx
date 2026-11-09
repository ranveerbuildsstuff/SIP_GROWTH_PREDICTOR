import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './ui/Layout';
import MetricsPage from './pages/MetricsPage';
import PlaceholderPage from './pages/PlaceholderPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/metrics" replace />} />
          <Route path="metrics" element={<MetricsPage />} />
          <Route
            path="discovery"
            element={
              <PlaceholderPage
                title="Part 1 — AI Discovery Engine"
                part="Part 1"
                slice={4}
                description="Multi-source feedback analyzer spanning 70+ real Indian investor reviews across Google Play, App Store, Reddit, TradingQ&A, and YouTube."
                keyDeliverables={[
                  'Answers to all 9 PM discovery prompts with grounded corpus evidence',
                  'Interactive multi-source & tenure cohort filters (M1, M2-M3, M4-M6, M7-M12)',
                  'Quantified Opportunity Ranking Table (Frequency × Severity × Reach × Solvability)',
                  'Interactive Live Feedback Review Analyzer drawer for mentor testing',
                ]}
              />
            }
          />
          <Route
            path="evidence"
            element={
              <PlaceholderPage
                title="AI Evidence Log & Golden Set Benchmark"
                part="Fellowship Deliverable"
                slice={5}
                description="Publicly verifiable audit trail containing source breakdowns, the 20-item Golden Set, and documented AI failure corrections."
                keyDeliverables={[
                  'Source and volume breakdown table across 5 Indian investor channels',
                  '20-Item Golden Set Benchmark Table with Human vs Engine predictions & agreement stamps',
                  'Live Agreement Rate KPI cards (Theme Agreement, Fallback Agreement, Overall 90.0%)',
                  '3 Documented AI Correction Cases with human reasoning overrides',
                  'Exportable markdown evidence summary for fellowship submission',
                ]}
              />
            }
          />
          <Route
            path="research"
            element={
              <PlaceholderPage
                title="Part 3 & 4 — Primary User Research Lab & Problem Evolution"
                part="Part 3 & 4"
                slice={6}
                description="Deep-dive primary research transcripts with 6 first-time Indian SIP investors and the formal problem definition evolution."
                keyDeliverables={[
                  '6 Structured User Interview transcripts spanning all 6 research dimensions',
                  'Validation vs Challenge Matrix comparing Primary Research against AI Discovery',
                  'Problem Statement Evolution: Business Metric → Product Outcomes → AI Discovery → Primary Research → Problem Definition',
                  'Interactive Structured User Interview Simulator for live mentor exploration',
                ]}
              />
            }
          />
          <Route
            path="mvp"
            element={
              <PlaceholderPage
                title="Part 5 — Groww SIP Cushion & Clarity Coach MVP"
                part="Part 5"
                slice={7}
                description="Interactive Manage-SIP retention intervention embedded in Groww's flow, backed by the 4-guardrail AI Eval Gate."
                keyDeliverables={[
                  'Interactive Groww Mobile Simulation: Pause/Modify flow with Cushion Interventions',
                  '₹100 Keep-Alive Micro-SIP, Payday Date Shift, and Early SIP Unit Mechanics Explainer',
                  'Live AI Eval Gate & Quality Telemetry Inspector panel showing real-time pass/fail stamps',
                  '4 One-Click Mentor Test Scenarios including Adversarial Fund-Picking prompt that trips Safe Fallback',
                ]}
              />
            }
          />
          <Route
            path="deck"
            element={
              <PlaceholderPage
                title="Part 6–8 — Usability Testing, Success KPIs, Risks & 10-Slide Deck"
                part="Part 6–8"
                slice={8}
                description="Complete executive suite with 3 user usability test logs, full risk matrix, and copy-ready 10-slide deck blueprint."
                keyDeliverables={[
                  '3 Target-segment user usability test logs of the SIP Cushion Coach',
                  'Leading Indicators, Guardrail Metrics, and AI Quality Metrics Table with formulas',
                  'Comprehensive 4-Category Risk & Mitigation Matrix (Technical, Behavioral, Business, Regulatory)',
                  '10-Slide Presentation Deck Blueprint with full-sentence insight titles & compliance checker',
                ]}
              />
            }
          />
          {/* Catch-all redirect to metrics */}
          <Route path="*" element={<Navigate to="/metrics" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
