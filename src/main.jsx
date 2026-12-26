import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProviders } from '@/app/providers';
import { store } from '@/app/store';
import { refreshSession } from '@/features/auth';
import './index.css';

store.dispatch(refreshSession()); // no-op when nobody is signed in

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProviders />
  </StrictMode>,
);
