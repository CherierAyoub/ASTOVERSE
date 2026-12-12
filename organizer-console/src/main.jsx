import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/space-grotesk/wght.css';
import './styles.css';
import './platform.css';

import { apiFetch } from './lib/api.js';
import { useCompetitionClock } from './hooks/useCompetitionClock.js';
import { ArchiveShell } from './components/ArchiveShell.jsx';
import { AccessPage } from './pages/AccessPage.jsx';
import { MissionControlPage } from './pages/MissionControlPage.jsx';
import { ArchivePage } from './pages/ArchivePage.jsx';
import { PhaseWorkspacePage } from './pages/PhaseWorkspacePage.jsx';
import { ReceiptPage } from './pages/ReceiptPage.jsx';
import { CosmicVaultPage } from './pages/CosmicVaultPage.jsx';
import { ResultsPage } from './pages/ResultsPage.jsx';
import {
  AdminAuditPage,
  AdminLayout,
  AdminLoginPage,
  AdminOverviewPage,
  AdminScoresPage,
  AdminSubmissionsPage,
  AdminTeamsPage,
} from './pages/admin/AdminPages.jsx';

function RequireTeam({ team, checked, children }) {
  if (!checked) return <div className="shell-width" style={{ padding: '3rem 0' }}>Restoring team session…</div>;
  if (!team) return <Navigate to="/access" replace />;
  return children;
}

function RequireAdmin({ admin, checked, children }) {
  if (!checked) return <div className="shell-width" style={{ padding: '3rem 0' }}>Verifying organizer session…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}

function AppRouter() {
  const [team, setTeam] = useState(null);
  const [teamChecked, setTeamChecked] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [adminChecked, setAdminChecked] = useState(false);

  const { eventState, secondsRemaining, refreshClock } = useCompetitionClock();

  useEffect(() => {
    apiFetch('/api/auth/me')
      .then((d) => setTeam(d.team))
      .catch(() => setTeam(null))
      .finally(() => setTeamChecked(true));

    apiFetch('/api/admin/me')
      .then((d) => setAdmin(d.admin))
      .catch(() => setAdmin(null))
      .finally(() => setAdminChecked(true));
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Navigate to={team ? '/mission-control' : '/access'} replace />} />
      <Route path="/access" element={<AccessPage team={team} onVerified={setTeam} />} />

      {/* Participant Protected Routes */}
      <Route
        path="/mission-control"
        element={
          <RequireTeam team={team} checked={teamChecked}>
            <ArchiveShell team={team} eventState={eventState} secondsRemaining={secondsRemaining} onLogout={setTeam}>
              <MissionControlPage team={team} eventState={eventState} secondsRemaining={secondsRemaining} />
            </ArchiveShell>
          </RequireTeam>
        }
      />
      <Route
        path="/archive"
        element={
          <RequireTeam team={team} checked={teamChecked}>
            <ArchiveShell team={team} eventState={eventState} secondsRemaining={secondsRemaining} onLogout={setTeam}>
              <ArchivePage />
            </ArchiveShell>
          </RequireTeam>
        }
      />
      <Route
        path="/archive/:evidenceKey"
        element={
          <RequireTeam team={team} checked={teamChecked}>
            <ArchiveShell team={team} eventState={eventState} secondsRemaining={secondsRemaining} onLogout={setTeam}>
              <ArchivePage />
            </ArchiveShell>
          </RequireTeam>
        }
      />
      <Route
        path="/mission/:phaseSlug"
        element={
          <RequireTeam team={team} checked={teamChecked}>
            <ArchiveShell team={team} eventState={eventState} secondsRemaining={secondsRemaining} onLogout={setTeam}>
              <PhaseWorkspacePage mode="workspace" eventState={eventState} />
            </ArchiveShell>
          </RequireTeam>
        }
      />
      <Route
        path="/mission/:phaseSlug/data-lab"
        element={
          <RequireTeam team={team} checked={teamChecked}>
            <ArchiveShell team={team} eventState={eventState} secondsRemaining={secondsRemaining} onLogout={setTeam}>
              <PhaseWorkspacePage mode="data-lab" eventState={eventState} />
            </ArchiveShell>
          </RequireTeam>
        }
      />
      <Route
        path="/mission/:phaseSlug/review"
        element={
          <RequireTeam team={team} checked={teamChecked}>
            <ArchiveShell team={team} eventState={eventState} secondsRemaining={secondsRemaining} onLogout={setTeam}>
              <PhaseWorkspacePage mode="review" eventState={eventState} />
            </ArchiveShell>
          </RequireTeam>
        }
      />
      <Route
        path="/receipt/:receiptCode"
        element={
          <RequireTeam team={team} checked={teamChecked}>
            <ArchiveShell team={team} eventState={eventState} secondsRemaining={secondsRemaining} onLogout={setTeam}>
              <ReceiptPage />
            </ArchiveShell>
          </RequireTeam>
        }
      />
      <Route
        path="/cosmic-vault"
        element={
          <RequireTeam team={team} checked={teamChecked}>
            <ArchiveShell team={team} eventState={eventState} secondsRemaining={secondsRemaining} onLogout={setTeam}>
              <CosmicVaultPage eventState={eventState} />
            </ArchiveShell>
          </RequireTeam>
        }
      />
      <Route
        path="/results"
        element={
          <RequireTeam team={team} checked={teamChecked}>
            <ArchiveShell team={team} eventState={eventState} secondsRemaining={secondsRemaining} onLogout={setTeam}>
              <ResultsPage />
            </ArchiveShell>
          </RequireTeam>
        }
      />

      {/* Organizer / Admin Routes */}
      <Route path="/admin/login" element={<AdminLoginPage onAdminLogin={setAdmin} />} />
      <Route
        path="/admin"
        element={
          <RequireAdmin admin={admin} checked={adminChecked}>
            <AdminLayout admin={admin} eventState={eventState} secondsRemaining={secondsRemaining} onAdminLogout={setAdmin} />
          </RequireAdmin>
        }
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

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  </StrictMode>
);
