// All global providers in one place: Redux store, UI theme context, router.
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from '@/shared/context/ThemeContext';
import { store } from './store';
import { router } from './router';

export function AppProviders() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <RouterProvider router={router} future={{ v7_startTransition: true }} />
      </ThemeProvider>
    </Provider>
  );
}
