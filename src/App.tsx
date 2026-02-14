import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { HealthInsights } from './pages/HealthInsights';
import { DietLifestyle } from './pages/DietLifestyle';
import { ReportsVault } from './pages/ReportsVault';
import { Tracking } from './pages/Tracking';
import './index.css';
import { getReports, deleteReport } from './lib/api';

function App() {
  // Clear sessionStorage and remove server reports on page load to ensure a fresh state
  useEffect(() => {
    // Clear any cached session data when app mounts
    sessionStorage.clear();

    // Also clear any saved reports on the backend for a clean slate during development
    (async () => {
      try {
        const reports = await getReports();
        if (reports && reports.length) {
          await Promise.all(reports.map((r: any) => deleteReport(r.id)));
          console.log('Cleared server reports on load');
        }
      } catch (err) {
        console.error('Failed to clear server reports on load', err);
      }
    })();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="insights" element={<HealthInsights />} />
          <Route path="diet" element={<DietLifestyle />} />
          <Route path="vault" element={<ReportsVault />} />
          <Route path="tracking" element={<Tracking />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
