import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { HealthInsights } from './pages/HealthInsights';
import { DietLifestyle } from './pages/DietLifestyle';
import { ReportsVault } from './pages/ReportsVault';
import { Tracking } from './pages/Tracking';
import './index.css';

function App() {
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
