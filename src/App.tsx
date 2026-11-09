import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './ui/Layout';
import MetricsPage from './pages/MetricsPage';
import DiscoveryPage from './pages/DiscoveryPage';
import EvidencePage from './pages/EvidencePage';
import PlaceholderPage from './pages/PlaceholderPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/metrics" replace />} />
          <Route path="metrics" element={<MetricsPage />} />
          <Route path="discovery" element={<DiscoveryPage />} />
          <Route path="evidence" element={<EvidencePage />} />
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
