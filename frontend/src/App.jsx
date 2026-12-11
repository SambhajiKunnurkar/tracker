import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import ApplicationsPage from './pages/ApplicationsPage';
import ApplicationDetailPage from './pages/ApplicationDetailPage';
import FollowUpsPage from './pages/FollowUpsPage';
import ActivityLogPage from './pages/ActivityLogPage';
import ArchivePage from './pages/ArchivePage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/applications" element={<ApplicationsPage />} />
                <Route
                  path="/applications/:id"
                  element={<ApplicationDetailPage />}
                />
                <Route path="/follow-ups" element={<FollowUpsPage />} />
                <Route path="/activity" element={<ActivityLogPage />} />
                <Route path="/archive" element={<ArchivePage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            className:
              '!rounded-xl !border !border-slate-200 !bg-white !text-slate-900 !shadow-lg dark:!border-slate-800 dark:!bg-slate-900 dark:!text-slate-100',
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
