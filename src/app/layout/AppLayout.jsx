import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Spinner } from '@/shared/ui';
import { ToastHost } from '@/features/notifications';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 p-6">
          {/* Suspense shows a spinner while a lazy feature chunk is downloading */}
          <Suspense fallback={<Spinner label="Loading page…" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <ToastHost />
      {/* Back returns to the same scroll position */}
      <ScrollRestoration />
    </div>
  );
}
