// Unauthorized access scenarios on the REAL route table (in-memory router, fake API).
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/shared/context/ThemeContext';
import { routes } from './router';
import { setupStore } from './store';

const page = { items: [], total: 0, page: 1, pages: 1 };
const createFakeApi = () => ({
  auth: {
    login: vi.fn(async () => ({ token: 't', user: { id: 'u1', name: 'Ann', role: 'analyst' } })),
  },
  cases: {
    fetchCases: vi.fn().mockResolvedValue([]),
    fetchAnalysts: vi.fn().mockResolvedValue([]),
  },
  users: {
    fetchUsers: vi
      .fn()
      .mockResolvedValue([{ id: 'u1', name: 'Ann', email: 'a@b.kz', role: 'admin' }]),
  },
  search: { search: vi.fn().mockResolvedValue(page) },
});

function open(url, role, api = createFakeApi()) {
  const user = role ? { id: 'u1', name: 'Ann', email: 'a@b.kz', role } : null;
  const auth = { user, token: role ? 't' : null, status: 'idle', error: null };
  const store = setupStore({ api, preloadedState: { auth } });
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  render(
    <Provider store={store}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Provider>,
  );
  return { api, store, router };
}

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = vi.fn();
});

describe('route access by role', () => {
  const DENIED = '403: access denied';
  // url, text of the opened page, roles that may see it
  it.each([
    ['/team', 'Team workload', ['manager', 'admin']],
    ['/admin/users', 'Users (1)', ['admin']],
    ['/admin/access', 'Who can do what', ['admin']],
    ['/settings/detection', 'Reset to default', ['admin']],
    ['/settings/appearance', 'Density', ['analyst', 'manager', 'admin']],
    ['/cases', 'Review queue (0)', ['analyst', 'manager', 'admin']],
  ])('%s', async (url, text, allowedRoles) => {
    for (const role of ['analyst', 'manager', 'admin', 'unknown-role']) {
      if (role === 'unknown-role' && allowedRoles.includes('analyst')) continue;
      open(url, role);
      const expected = allowedRoles.includes(role) ? text : DENIED;
      expect(await screen.findByText(expected)).toBeInTheDocument();
      cleanup();
    }
  });

  it('does not request protected data for a forbidden page', async () => {
    const { api } = open('/admin/users', 'manager');
    await screen.findByText(DENIED);
    expect(api.users.fetchUsers).not.toHaveBeenCalled();
  });

  it('shows only the allowed links in the menu', async () => {
    open('/settings/appearance', 'manager');
    expect(await screen.findByRole('link', { name: 'Team' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Administration' })).toBeNull();
  });
});

describe('session', () => {
  it('guest -> login -> back to the requested page with its filters', async () => {
    const { router } = open('/cases?status=new', null);
    expect(router.state.location.pathname).toBe('/login');
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.kz');
    await userEvent.type(screen.getByLabelText('Password'), 'x');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await screen.findByText('Review queue (0)');
    const { pathname, search } = router.state.location;
    expect(pathname + search).toBe('/cases?status=new');
  });

  it('a 401 answer signs the user out', async () => {
    const api = createFakeApi();
    api.cases.fetchCases.mockRejectedValue({ message: 'Please sign in', status: 401 });
    const { router, store } = open('/cases', 'analyst', api);
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    expect(store.getState().auth.token).toBeNull();
  });

  it('sign-out clears loaded data and does not remember the page', async () => {
    const { router, store } = open('/admin/users', 'admin');
    await screen.findByText('Users (1)');
    await userEvent.click(screen.getByRole('link', { name: 'Log out' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    expect(router.state.location.state).toBeNull();
    expect(store.getState().users.items).toEqual([]);
  });
});
