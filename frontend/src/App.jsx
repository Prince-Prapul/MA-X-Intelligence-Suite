
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './views/LandingPage';
import HealthcareDashboard from './views/HealthcareDashboard';
import FinanceDashboard from './views/FinanceDashboard';
import RetailDashboard from './views/RetailDashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/healthcare" element={<HealthcareDashboard />} />
        <Route path="/finance" element={<FinanceDashboard />} />
        <Route path="/retail" element={<RetailDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
