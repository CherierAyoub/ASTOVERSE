import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/space-grotesk/wght.css';
import './styles.css';
import './platform.css';

import { apiFetch } from './lib/api.js';
import { useCompetitionClock } from './hooks/useCompetitionClock.js';
import {
  AdminAuditPage,
  AdminLayout,
  AdminLoginPage,
  AdminOverviewPage,
  AdminScoresPage,
  AdminSubmissionsPage,
  AdminTeamsPage,
} from './pages/admin/AdminPages.jsx';

function RequireAdmin({ admin, checked, children }) {
  if (!checked) return <div className="shell-width" style={{ padding: '3rem 0' }}>Verifying organizer session…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}

function AdminApp() {
  const [admin, setAdmin] = useState(null);
  const [adminChecked, setAdminChecked] = useState(false);
  const { eventState, secondsRemaining, refreshClock } = useCompetitionClock();

  useEffect(() => {
    apiFetch('/api/admin/me')
      .then((data) => setAdmin(data.admin))
      .catch(() => setAdmin(null))
      .finally(() => setAdminChecked(true));
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/login" replace />} />
      <Route path="/admin/login" element={<AdminLoginPage onAdminLogin={setAdmin} />} />
      <Route
        path="/admin"
        element={(
          <RequireAdmin admin={admin} checked={adminChecked}>
            <AdminLayout admin={admin} eventState={eventState} secondsRemaining={secondsRemaining} onAdminLogout={setAdmin} />
          </RequireAdmin>
        )}
      >
        <Route index element={<Navigate to="/admin/overview" replace />} />
        <Route path="overview" element={<AdminOverviewPage refreshClock={refreshClock} />} />
        <Route path="competition" element={<AdminOverviewPage refreshClock={refreshClock} />} />
        <Route path="teams" element={<AdminTeamsPage />} />
        <Route path="teams/:teamId" element={<AdminTeamsPage />} />
        <Route path="submissions" element={<AdminSubmissionsPage />} />
        <Route path="submissions/:submissionId" element={<AdminSubmissionsPage />} />
        <Route path="scores" element={<AdminScoresPage refreshClock={refreshClock} />} />
        <Route path="results-reveal" element={<AdminScoresPage refreshClock={refreshClock} />} />
        <Route path="audit-log" element={<AdminAuditPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin/login" replace />} />
    </Routes>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AdminApp />
    </BrowserRouter>
  </StrictMode>,
);
