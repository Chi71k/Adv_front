# FraudShield — Security Analyst Console

FraudShield is the frontend (React SPA) of the master's thesis system **"Development of an intelligent
system for detecting fraudulent web resources using machine learning"**. A security analyst checks
URLs, reviews suspicious resources in a case queue and monitors detection statistics.

> **Mock scoring heuristic.** In this assignment the ML model is replaced by a transparent heuristic
> (`mock-server/scoring.js`). In the full system the `/api/scan` endpoint is served by the Python ML
> service (thesis). The frontend does not change when the mock is replaced: only the server behind
> `/api` does.

- Assignment 1 — _Design and Implementation of a Modular Frontend Application Architecture_ (AITU, LO1).
- **Assignment 2 — _Performance Profiling and Optimization of a Data-Intensive Frontend Application_
  (AITU, LO3)**: the **URL Registry** page (5000 scanned URLs) was first written naively
  (tag `v1-baseline`), profiled, and then optimized (tag `v2-optimized`).
  See [Assignment 2: performance](#assignment-2-performance) and
  [docs/performance-report.md](docs/performance-report.md).
- **Assignment 3 — _Reactive Data Processing and Advanced Client-Side Routing_ (AITU, LO1, LO2)**:
  server-side URL search with debounce and request cancellation, nested routes with filters in the
  URL, and three roles. See [Assignment 3](#assignment-3-reactive-search-routing-and-roles) and
  [docs/routing.md](docs/routing.md).

## Tech stack

| Area           | Choice                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------ |
| UI             | React 18, Vite 5, Tailwind CSS 3, own shared UI kit (no MUI/Ant)                                                         |
| State          | Redux Toolkit 2 (`createSlice`, `createAsyncThunk`, `createSelector`, `createEntityAdapter`, `createListenerMiddleware`) |
| UI preferences | React Context API (`ThemeContext`: theme + density)                                                                      |
| Routing        | React Router 6 with `lazy()` feature pages                                                                               |
| HTTP           | axios — one shared instance (`src/shared/api/httpClient.js`)                                                             |
| Charts         | Recharts 2                                                                                                               |
| Mock API       | Express 4 + `db.json` (CRUD + `POST /api/scan`)                                                                          |
| Quality        | ESLint 9 (+ architecture boundaries), Prettier 3, Vitest 2 + React Testing Library                                       |

Requirements: **Node.js 18+** and npm. The benchmark scripts (`perf/`) need **Node.js 22.19+**
(Lighthouse 13) and Google Chrome (set `CHROME_PATH` if it is not in the default location).

## Getting started

```bash
npm install
npm run dev:all      # mock API (http://localhost:4000) + SPA (http://localhost:5173)
```

| Script                            | What it does                                                   |
| --------------------------------- | -------------------------------------------------------------- |
| `npm run mock`                    | start the mock API only                                        |
| `npm run mock:flaky`              | mock API where 30% of requests fail (error-state demo)         |
| `npm run dev`                     | start the Vite dev server only (proxies `/api` to the mock)    |
| `npm run dev:all`                 | both of the above via `concurrently`                           |
| `npm run seed`                    | regenerate `mock-server/db.json` (4 users, 48 scans, 14 cases) |
| `npm test`                        | run unit + integration tests (Vitest)                          |
| `npm run lint`                    | ESLint incl. architecture boundary rules                       |
| `npm run format` / `format:check` | Prettier                                                       |
| `npm run build`                   | production build                                               |
| `npm run build:profile`           | production build with React Profiler timings (`dist-profile/`) |
| `npm run perf -- --label <name>`  | full measurement: bundle + Lighthouse + runtime scenarios      |
| `npm run perf:compare`            | before/after table → `perf/results/comparison.md`              |

### Test accounts

| Email                    | Password     | Role                   |
| ------------------------ | ------------ | ---------------------- |
| `admin@fraudshield.kz`   | `admin123`   | Administrator          |
| `manager@fraudshield.kz` | `manager123` | Manager                |
| `analyst@fraudshield.kz` | `analyst123` | Regular user (analyst) |
| `second@fraudshield.kz`  | `analyst123` | Regular user (analyst) |

### Demo URLs

All risky domains below are **invented for the demo** (lookalikes of brands); do not open them.

| Expected   | URL                                         | Score |
| ---------- | ------------------------------------------- | ----- |
| safe       | `https://kaspi.kz/shop`                     | 0.00  |
| safe       | `https://docs.example.org/guide`            | 0.00  |
| safe       | `https://shop.example.com/catalog`          | 0.00  |
| suspicious | `http://free-bonus.click/win`               | 0.55  |
| suspicious | `http://secure-login.example.top/verify`    | 0.55  |
| suspicious | `http://192.168.10.24/halyk/secure-login`   | 0.60  |
| fraudulent | `http://kaspl.kz/login/verify-account`      | 0.70  |
| fraudulent | `http://paypa1.com@login-secure.top/verify` | 0.75  |
| fraudulent | `https://halyk-bonus-verify.xyz/account`    | 0.85  |

With the default threshold (0.70) every fraudulent URL creates a case and a notification
automatically. Lower the threshold in **Settings → Detection** (administrator) to 0.50 and suspicious URLs will create cases too.

### Simulating loading and errors

- Every mock response is delayed by **400–800 ms**, so loading states are always visible.
- `npm run mock:flaky` makes 30% of requests fail (`MOCK_FAIL_RATE=0.3`; any value 0–1 works).
- Any request with `?fail=1` fails, e.g. <http://localhost:4000/api/cases?fail=1>.
- Every failed request shows the shared `ErrorState`; lists offer a **Retry** button.

## Assignment 3: reactive search, routing and roles

| Task                | What to look at                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------- |
| Reactive data       | **URL Search** page: `src/features/search/`, `src/shared/hooks/useDebouncedInput.js`        |
| Routing             | `src/app/router.jsx`; filters in the URL: `src/shared/hooks/useUrlFilters.js`               |
| Roles               | `src/shared/lib/permissions.js`, `src/app/ProtectedRoute.jsx`, `mock-server/permissions.js` |
| Unauthorized access | tests `src/app/access.test.jsx` (client), `mock-server/app.test.js` (server)                |

Route map, permission table and data-flow diagram: [docs/routing.md](docs/routing.md).

Quick demo: sign in as `analyst` and open `/admin/users` → 403 page. Sign in as `manager` → **Team**
appears and cases can be closed. Sign in as `admin` → **Administration**, change a user's role.

## Assignment 2: performance

### Versions

| Git ref                           | What it is                                                        |
| --------------------------------- | ----------------------------------------------------------------- |
| `v1-baseline` (branch `baseline`) | URL Registry written without optimizations (5000 rows in the DOM) |
| `v2-optimized` (branch `main`)    | the same page after three optimization commits                    |

```bash
git log --oneline v1-baseline..v2-optimized   # the optimization commits
```

| Commit         | What it does                                                                            |
| -------------- | --------------------------------------------------------------------------------------- |
| rendering      | `React.memo` + `useCallback` + `useMemo`; the 1-second timer moved to its own component |
| virtualization | `react-window`: only the visible rows are rendered                                      |
| loading        | `React.lazy` + `<Suspense>` for pages: each page is a separate JS file                  |

### Measurements

`npm run perf -- --label <name>` builds the app and runs everything below; results go to `perf/results/`.

| Tool                                                                                                                   | Script                    |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| React `<Profiler>` + headless Chrome (4x CPU slowdown): render time, re-render count, long tasks, click/keypress delay | `perf/run-benchmarks.mjs` |
| Lighthouse for `/login` and `/registry`                                                                                | `perf/lighthouse.mjs`     |
| Bundle size + treemap                                                                                                  | `perf/bundle-report.mjs`  |
| Before/after table → `perf/results/comparison.md`                                                                      | `perf/compare.mjs`        |

Each number is the median of 5 runs. Summary: [docs/performance-report.md](docs/performance-report.md).

## Architecture in short

Feature-based architecture with a composition root:

```
app/        composition root: store, DI of the API, listeners, router, layout
features/   auth · scanner · search · cases · team · users · dashboard · registry · notifications · settings
shared/     UI kit, httpClient, hooks, ThemeContext, pure helpers
```

- Dependency direction **app → features → shared**, enforced by ESLint (`eslint.boundaries.js`).
- Inside a feature: `components` (presenters) ← `containers` ← `hooks` / `model` ← `api`.
- Outside code imports a feature **only through its `index.js`** (public API).
- Features do not call each other. The key scenario _scan → auto-case → notification → dashboard_
  is orchestrated by a listener in `src/app/listeners.js`.
- **Dependency injection:** the HTTP client is created once (`src/app/api.js`) and passed to thunks via
  `getDefaultMiddleware({ thunk: { extraArgument: { api } } })`; tests inject a fake API.
- Redux holds domain state (scans, cases, notifications, risk threshold); Context holds UI-only
  preferences (theme, density).

Details and diagrams: [`docs/architecture.md`](docs/architecture.md) and
[`docs/project-structure.md`](docs/project-structure.md).

### Architecture rules

1. Presenters (`components/`) get props and return JSX; no Redux, no API calls.
2. A feature is imported only via `@/features/<name>` (no deep imports).
3. Features do not import each other; cross-feature logic lives in `app/`. The documented
   read-only exceptions are `notifications → cases` (reacts to its actions),
   `dashboard → scanner, cases` and `team → cases` (derive statistics from their selectors), and
   `cases, settings, users → auth` (ask what the current user may do).
4. `shared/` never imports `features/` or `app/`.
5. Every async slice uses `status: 'idle' | 'loading' | 'succeeded' | 'failed'` and `error: string | null`.

### Adding a new feature

1. Create `src/features/<name>/` with `api/`, `model/`, `hooks/`, `containers/`, `components/`, `index.js`.
2. Register its API factory in `src/app/api.js` and its reducer in `src/app/store.js`.
3. Add its route in `src/app/router.jsx` and its name to `FEATURES` in `eslint.boundaries.js`.
4. If it must react to another feature, add a listener in `src/app/listeners.js`.
