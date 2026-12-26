# Project structure

```
fraudshield/
├── mock-server/                 # mock backend (Express), replaced by the real API + ML service later
│   ├── server.js                # reads env settings and starts the app
│   ├── app.js                   # middleware (latency, errors, token -> user), access checks, routes
│   ├── permissions.js           # role table + 401/403 middleware (the real access control)
│   ├── scoring.js               # computeRiskScore(url) — pure heuristic (stand-in for the ML model)
│   ├── db.js                    # JSON-file "database"
│   ├── seed.js                  # regenerates db.json (npm run seed)
│   ├── db.json                  # users, scans, cases
│   └── routes/                  # auth, users, scan, registry (+ search), collection (generic CRUD), comments
├── src/
│   ├── main.jsx                 # entry point: renders <AppProviders />
│   ├── index.css                # Tailwind layers
│   ├── app/                     # COMPOSITION ROOT — the only place that knows all features
│   │   ├── api.js               # creates httpClient once, injects it into feature API factories (DI)
│   │   ├── store.js             # setupStore({ api }) — reducers + thunk extraArgument + listener
│   │   ├── listeners.js         # cross-feature orchestration (scan -> auto-case)
│   │   ├── router.jsx           # nested route table, lazy feature pages
│   │   ├── providers.jsx        # Redux Provider + ThemeProvider + RouterProvider
│   │   ├── ProtectedRoute.jsx   # guard: signed in? has the permission?
│   │   ├── layout/              # AppLayout, Header, Sidebar (compose widgets of several features)
│   │   └── pages/               # NotFound, Forbidden (403), Logout, RouteError
│   ├── features/
│   │   ├── auth/                # login, session, profile, user menu
│   │   ├── scanner/             # URL scan, risk breakdown, scan history
│   │   ├── search/              # reactive server-side search (/search, /search/:recordId)
│   │   ├── registry/            # 5000-row grid (Assignment 2)
│   │   ├── cases/               # review queue: filters, workflow, assignment, comments
│   │   ├── team/                # workload per person (manager, administrator)
│   │   ├── users/               # administration: users, roles & permissions
│   │   ├── dashboard/           # KPIs and charts derived from scanner + cases (no own state)
│   │   ├── notifications/       # bell, unread counter, toasts (reacts to case actions)
│   │   └── settings/            # risk threshold (Redux) + appearance (ThemeContext)
│   ├── shared/                  # knows nothing about features or app
│   │   ├── api/httpClient.js    # axios factory: token + error-normalizing interceptors
│   │   ├── ui/                  # Button, Card, Spinner, ErrorState, EmptyState, Badge, Modal, TextField, SelectField, TabNav
│   │   ├── hooks/               # useDebouncedInput, useUrlFilters, useAsyncStatus, …
│   │   ├── context/             # ThemeContext (theme, density)
│   │   └── lib/                 # constants, permissions, risk levels, formatters, storage, createApiThunk
│   └── test/setup.js            # jest-dom matchers for Vitest
├── docs/                        # architecture.md, routing.md, project-structure.md, diagrams/ (PNG)
├── eslint.config.js             # lint rules
├── eslint.boundaries.js         # architecture rules (allowed imports)
└── vite.config.js               # alias "@" -> src, /api proxy, Vitest config
```

## Inside a feature

Every feature follows the same layout (folders that a feature does not need are omitted —
e.g. `dashboard` has no `api/`, `notifications` has no `api/`):

| Folder        | Layer                                                                                                     | May use                                           | Must not use                    |
| ------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------- |
| `components/` | **Presenter** — props in, JSX out, PropTypes                                                              | `shared/ui`, `shared/lib`, local state for inputs | Redux, API, router data loading |
| `containers/` | **Container** — picks state, chooses Spinner / ErrorState / EmptyState / data                             | own `hooks/`, `components/`, `shared/`            | API directly                    |
| `hooks/`      | facade over Redux for containers (`useScanner`, `useCasesList`, …)                                        | own `model/`, `react-redux`                       | API directly                    |
| `model/`      | business logic — slice, thunks, selectors, pure rules (`workflow.js`, `validation.js`, `aggregations.js`) | `shared/lib`, injected `extra.api`                | React components                |
| `api/`        | data access — factory `createXApi(http)` with HTTP calls only                                             | injected `http` client                            | state, UI                       |
| `index.js`    | **public API** — the only file other code may import                                                      | everything of the feature                         | —                               |

## Import rules (enforced by `npm run lint`)

1. Outside a feature, import only `@/features/<name>` — never `@/features/<name>/model/...`.
2. Direction `app → features → shared`. `shared/` must not import `features/` or `app/`;
   features must not import `app/`.
3. Features do not import each other. Allowed read-only exceptions (`ALLOWED_FEATURE_DEPS`):
   - `notifications → cases` — `extraReducers` react to `createCase` / `changeCaseStatus`;
   - `dashboard → scanner, cases` and `team → cases` — selectors and load thunks for statistics;
   - `cases, settings, users → auth` — `useCan(permission)` and the current user.
4. Inside a feature, relative imports must not leave the feature (`../../` is forbidden); use `@/...`.
5. Tests may import internals of their own feature (they live next to the code they test).

## Where to find things

| I want to…                        | File                                                            |
| --------------------------------- | --------------------------------------------------------------- |
| change the scoring heuristic      | `mock-server/scoring.js`                                        |
| point the app to the real backend | `VITE_API_URL` in `.env` (see `.env.example`), `src/app/api.js` |
| see how features are connected    | `src/app/listeners.js`, `src/app/store.js`                      |
| change the case workflow          | `src/features/cases/model/workflow.js`                          |
| change what a role may do         | `src/shared/lib/permissions.js` + `mock-server/permissions.js`  |
| add a page or a guard             | `src/app/router.jsx`                                            |
| add a reusable UI component       | `src/shared/ui/` + export in `src/shared/ui/index.js`           |
