import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './ui/Layout';
import MetricsPage from './pages/MetricsPage';
import DiscoveryPage from './pages/DiscoveryPage';
import EvidencePage from './pages/EvidencePage';
import ResearchPage from './pages/ResearchPage';
import MvpPage from './pages/MvpPage';
import DeckAndResultsPage from './pages/DeckAndResultsPage';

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
          <Route path="deck" element={<DeckAndResultsPage />} />
          {/* Catch-all redirect to metrics */}
          <Route path="*" element={<Navigate to="/metrics" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
