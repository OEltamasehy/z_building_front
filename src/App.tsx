import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntdApp } from 'antd';
import enUS from 'antd/locale/en_US';
import arEG from 'antd/locale/ar_EG';
import { Toaster } from 'sonner';
import { queryClient } from '@/config/queryClient';
import { antdTheme, antdThemeDark } from '@/config/antdTheme';
import { ThemeModeProvider, useThemeMode } from '@/hooks/useThemeMode';
import { LanguageProvider } from '@/hooks/useTranslation';
import { useRTL } from '@/hooks/useRTL';
import { RequireAuth } from '@/components/common/RequireAuth';
import { AdminLayout } from '@/layout/AdminLayout';
import Login from '@/pages/Auth/Login';
import Dashboard from '@/pages/Dashboard/Dashboard';
import Users from '@/pages/Users/Users';
import Companies from '@/pages/Companies/Companies';
import { CommentsPage, JobsPage, ListingsPage, PostsPage, RequestsPage, TendersPage } from '@/pages/Content/ContentPages';
import Reports from '@/pages/Reports/Reports';
import Tickets from '@/pages/Tickets/Tickets';
import Library from '@/pages/Library/Library';
import Events from '@/pages/Events/Events';
import Prices from '@/pages/Prices/Prices';
import Broadcasts from '@/pages/Broadcasts/Broadcasts';
import Faq from '@/pages/Faq/Faq';
import Pages from '@/pages/Pages/Pages';
import AuditLog from '@/pages/Audit/AuditLog';
import LegalPage from '@/pages/Legal/LegalPage';
import { LEGAL_SLUGS } from '@/pages/Legal/slugs';

function AppRoutes() {
  const { isDark } = useThemeMode();
  const { isRTL, dir } = useRTL();

  return (
    <ConfigProvider theme={isDark ? antdThemeDark : antdTheme} direction={dir} locale={isRTL ? arEG : enUS}>
      <AntdApp>
        <Toaster position={isRTL ? 'top-left' : 'top-right'} richColors dir={dir} />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            {/* Public, no sign-in: the terms and privacy policy (the link for the store listings). */}
            {LEGAL_SLUGS.map((slug) => (
              <Route key={slug} path={`/${slug}`} element={<LegalPage key={slug} slug={slug} />} />
            ))}
            <Route
              element={
                <RequireAuth>
                  <AdminLayout />
                </RequireAuth>
              }
            >
              <Route path="/" element={<Dashboard />} />
              <Route path="/users" element={<Users />} />
              <Route path="/companies" element={<Companies />} />
              <Route path="/posts" element={<PostsPage />} />
              <Route path="/comments" element={<CommentsPage />} />
              <Route path="/listings" element={<ListingsPage />} />
              <Route path="/requests" element={<RequestsPage />} />
              <Route path="/tenders" element={<TendersPage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/tickets" element={<Tickets />} />
              <Route path="/library" element={<Library />} />
              <Route path="/events" element={<Events />} />
              <Route path="/prices" element={<Prices />} />
              <Route path="/broadcasts" element={<Broadcasts />} />
              <Route path="/faq" element={<Faq />} />
              <Route path="/pages" element={<Pages />} />
              <Route path="/audit" element={<AuditLog />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ThemeModeProvider>
          <AppRoutes />
        </ThemeModeProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
