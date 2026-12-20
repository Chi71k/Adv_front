// Route table.
// BASELINE (Assignment 2): all pages are imported eagerly, so the whole app (including
// Recharts) is downloaded and parsed before the first screen is shown.
import { Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { LoginPage, ProfilePage } from '@/features/auth';
import { ScannerPage } from '@/features/scanner';
import { CaseDetailsPage, CasesListPage } from '@/features/cases';
import { SettingsPage } from '@/features/settings';
import { DashboardPage } from '@/features/dashboard';
import { RegistryPage } from '@/features/registry';
import { Spinner } from '@/shared/ui';
import { AppLayout } from './layout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { NotFoundPage } from './pages/NotFoundPage';

export const router = createBrowserRouter(
  [
    {
      path: '/login',
      element: (
        <Suspense fallback={<Spinner />}>
          <LoginPage />
        </Suspense>
      ),
    },
    {
      path: '/',
      element: (
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <DashboardPage /> },
        { path: 'scanner', element: <ScannerPage /> },
        { path: 'cases', element: <CasesListPage /> },
        { path: 'cases/:caseId', element: <CaseDetailsPage /> },
        { path: 'registry', element: <RegistryPage /> },
        { path: 'settings', element: <SettingsPage /> },
        { path: 'profile', element: <ProfilePage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  {
    // Opt into React Router v7 behaviour now (removes console warnings, eases future upgrade).
    future: {
      v7_relativeSplatPath: true,
      v7_fetcherPersist: true,
      v7_normalizeFormMethod: true,
      v7_partialHydration: true,
      v7_skipActionErrorRevalidation: true,
    },
  },
);
