import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PrivacyNotice } from './components/PrivacyNotice';
import { SetupScreen } from './components/SetupScreen';
import { AppProvider, useApp } from './context/AppContext';
import { Designer } from './pages/Designer';
import { Help } from './pages/Help';
import { Home } from './pages/Home';
import { Settings } from './pages/Settings';
import { Students } from './pages/Students';
import { Templates } from './pages/Templates';

function AppGate(): JSX.Element {
  const { onboarding } = useApp();
  if (!onboarding.privacyAccepted) return <PrivacyNotice />;
  if (!onboarding.setupComplete) return <SetupScreen />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/students" element={<Students />} />
        <Route path="/designer" element={<Designer />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App(): JSX.Element {
  return (
    <HashRouter>
      <AppProvider>
        <AppGate />
      </AppProvider>
    </HashRouter>
  );
}
