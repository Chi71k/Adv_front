// Route table. Nested routes = nested layouts:
//   AppLayout (menu) -> section layout (tabs / list) -> page
// Feature pages are lazy (React.lazy), so each page is its own JS chunk;
// <Suspense> in AppLayout shows a spinner while a chunk downloads.
import { Navigate, createBrowserRouter } from 'react-router-dom';
import { LoginPage, ProfilePage } from '@/features/auth';
import { ScannerPage } from '@/features/scanner';
import { CaseActionsPage, CaseCommentsPage, CaseLayout, CasesListPage } from '@/features/cases';
import { AppearancePage, DetectionPage, SettingsLayout } from '@/features/settings';
import { DashboardPage } from '@/features/dashboard';
import { RegistryPage } from '@/features/registry';
import { RecordDetails, SearchPage } from '@/features/search';
import { TeamPage } from '@/features/team';
import { AccessPage, AdminLayout, UsersPage } from '@/features/users';
import { PERMISSIONS } from '@/shared/lib/permissions';
import { AppLayout } from './layout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { LogoutPage } from './pages/LogoutPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RouteErrorPage } from './pages/RouteErrorPage';

const pages = [
  // --- any signed-in user ---
  { index: true, element: <DashboardPage /> },
  { path: 'scanner', element: <ScannerPage /> },
  { path: 'registry', element: <RegistryPage /> },
  { path: 'profile', element: <ProfilePage /> },
  {
    path: 'search',
    element: <SearchPage />,
    children: [{ path: ':recordId', element: <RecordDetails /> }],
  },
  {
    path: 'cases',
    children: [
      { index: true, element: <CasesListPage /> },
      {
        path: ':caseId',
        element: <CaseLayout />,
        children: [
          { index: true, element: <CaseActionsPage /> },
          { path: 'comments', element: <CaseCommentsPage /> },
        ],
      },
    ],
  },
  {
    path: 'settings',
    element: <SettingsLayout />,
    children: [
      { index: true, element: <Navigate to="appearance" replace /> },
      { path: 'appearance', element: <AppearancePage /> },
      {
        element: <ProtectedRoute permission={PERMISSIONS.DETECTION_CONFIGURE} />,
        children: [{ path: 'detection', element: <DetectionPage /> }],
      },
    ],
  },
  // --- Manager and Administrator ---
  {
    element: <ProtectedRoute permission={PERMISSIONS.TEAM_VIEW} />,
    children: [{ path: 'team', element: <TeamPage /> }],
  },
  // --- Administrator ---
  {
    element: <ProtectedRoute permission={PERMISSIONS.USERS_MANAGE} />,
    children: [
      {
        path: 'admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="users" replace /> },
          { path: 'users', element: <UsersPage /> },
          { path: 'access', element: <AccessPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
];

export const routes = [
  { path: '/login', element: <LoginPage /> },
  { path: '/logout', element: <LogoutPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        // errorElement on a child without a path: an error replaces the page, not the menu
        children: [{ errorElement: <RouteErrorPage />, children: pages }],
      },
    ],
  },
];

export const router = createBrowserRouter(routes, {
  // Opt into React Router v7 behaviour now (removes console warnings, eases future upgrade).
  future: {
    v7_relativeSplatPath: true,
    v7_fetcherPersist: true,
    v7_normalizeFormMethod: true,
    v7_partialHydration: true,
    v7_skipActionErrorRevalidation: true,
  },
});
