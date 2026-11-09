import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './ui/Layout';
import MetricsPage from './pages/MetricsPage';
import DiscoveryPage from './pages/DiscoveryPage';
import EvidencePage from './pages/EvidencePage';
import ResearchPage from './pages/ResearchPage';
import MvpPage from './pages/MvpPage';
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
          <Route path="research" element={<ResearchPage />} />
          <Route path="mvp" element={<MvpPage />} />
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
