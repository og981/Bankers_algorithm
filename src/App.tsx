import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SimulationProvider } from './context/SimulationContext';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { LearnPage } from './pages/LearnPage';
import { SimulatorEntryPage } from './pages/SimulatorEntryPage';
import { SimulatorConfigPage } from './pages/SimulatorConfigPage';
import { SimulatorRunPage } from './pages/SimulatorRunPage';
import { ResourceRequestPage } from './pages/ResourceRequestPage';
import { QuizPage } from './pages/QuizPage';
import { HistoryPage } from './pages/HistoryPage';
import { AboutPage } from './pages/AboutPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/simulator" element={<SimulatorEntryPage />} />
        <Route path="/simulator/configure" element={<SimulatorConfigPage />} />
        <Route path="/simulator/run" element={<SimulatorRunPage />} />
        <Route path="/request" element={<ResourceRequestPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export function App() {
  return (
    <SimulationProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppRoutes />
      </BrowserRouter>
    </SimulationProvider>
  );
}

export default App;

