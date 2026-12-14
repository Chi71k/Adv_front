# Project structure

```
fraudshield/
├── mock-server/                 # mock backend (Express), replaced by the real API + ML service later
│   ├── server.js                # middleware: latency, error simulation, fake-token parsing; mounts routes
│   ├── scoring.js               # computeRiskScore(url) — pure heuristic (stand-in for the ML model)
│   ├── db.js                    # JSON-file "database"
│   ├── seed.js                  # regenerates db.json (npm run seed)
│   ├── db.json                  # users, scans, cases
│   └── routes/                  # auth.js, scan.js, collection.js (generic CRUD), comments.js
├── src/
│   ├── main.jsx                 # entry point: renders <AppProviders />
│   ├── index.css                # Tailwind layers
│   ├── app/                     # COMPOSITION ROOT — the only place that knows all features
│   │   ├── api.js               # creates httpClient once, injects it into feature API factories (DI)
│   │   ├── store.js             # setupStore({ api }) — reducers + thunk extraArgument + listener
│   │   ├── listeners.js         # cross-feature orchestration (scan -> auto-case)
│   │   ├── router.jsx           # routes, lazy feature pages
│   │   ├── providers.jsx        # Redux Provider + ThemeProvider + RouterProvider
│   │   ├── ProtectedRoute.jsx   # auth guard
│   │   ├── layout/              # AppLayout, Header, Sidebar (compose widgets of several features)
│   │   └── pages/               # NotFoundPage
│   ├── features/
│   │   ├── auth/                # login, session, profile, user menu
│   │   ├── scanner/             # URL scan, risk breakdown, scan history
│   │   ├── cases/               # review queue: filters, workflow, assignment, comments
│   │   ├── dashboard/           # KPIs and charts derived from scanner + cases (no own state)
│   │   ├── notifications/       # bell, unread counter, toasts (reacts to case actions)
│   │   └── settings/            # risk threshold (Redux) + appearance (ThemeContext)
│   ├── shared/                  # knows nothing about features or app
│   │   ├── api/httpClient.js    # axios factory: token + error-normalizing interceptors
│   │   ├── ui/                  # Button, Card, Spinner, ErrorState, EmptyState, Badge, Modal, TextField, SelectField
│   │   ├── hooks/               # useDebounce, useLocalStorage, useAsyncStatus
│   │   ├── context/             # ThemeContext (theme, density)
│   │   └── lib/                 # constants, risk levels, formatters, storage, createApiThunk
│   └── test/setup.js            # jest-dom matchers for Vitest
├── docs/                        # architecture.md, project-structure.md, diagrams/ (PNG)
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
   - `dashboard → scanner, cases` — selectors and load thunks for statistics.
4. Inside a feature, relative imports must not leave the feature (`../../` is forbidden); use `@/...`.
5. Tests may import internals of their own feature (they live next to the code they test).

## Where to find things

| I want to…                        | File                                                            |
| --------------------------------- | --------------------------------------------------------------- |
| change the scoring heuristic      | `mock-server/scoring.js`                                        |
| point the app to the real backend | `VITE_API_URL` in `.env` (see `.env.example`), `src/app/api.js` |
| see how features are connected    | `src/app/listeners.js`, `src/app/store.js`                      |
| change the case workflow          | `src/features/cases/model/workflow.js`                          |
| add a reusable UI component       | `src/shared/ui/` + export in `src/shared/ui/index.js`           |
