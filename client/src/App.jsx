import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WorkspaceProvider } from './context/WorkspaceContext.jsx';
import { AppShell } from './components/AppShell.jsx';
import LandingPage from './pages/LandingPage.jsx';
import OnboardingPage from './pages/OnboardingPage.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import DiscoverPage from './pages/DiscoverPage.jsx';
import CompanyDetailPage from './pages/CompanyDetailPage.jsx';
import FounderDetailPage from './pages/FounderDetailPage.jsx';
import ComposerPage from './pages/ComposerPage.jsx';
import OutreachPage from './pages/OutreachPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

export default function App() {
  return (
    <WorkspaceProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AppShell />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/overview" element={<OverviewPage />} />
            <Route path="/discover" element={<DiscoverPage savedOnlyDefault={false} />} />
            <Route path="/saved" element={<DiscoverPage savedOnlyDefault={true} />} />
            <Route path="/companies/:slug" element={<CompanyDetailPage />} />
            <Route path="/founders/:id" element={<FounderDetailPage />} />
            <Route path="/compose" element={<ComposerPage />} />
            <Route path="/outreach" element={<OutreachPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </WorkspaceProvider>
  );
}
