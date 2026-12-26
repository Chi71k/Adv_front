# FraudShield — Architecture

## 1. System context (thesis system)

The assignment implements the **frontend client**. The ML service is mocked by a heuristic in the
Express mock server; the REST contract (`POST /api/scan`) stays the same when the real service arrives.

```mermaid
flowchart LR
    User([Security analyst]) --> Browser
    subgraph Browser
        SPA["FraudShield React SPA<br/>(implemented in this assignment)"]
    end
    SPA -- "REST /api (axios)" --> API
    subgraph Backend
        API["REST API<br/>(Express mock in this assignment)"]
        ML["ML service, Python<br/>(thesis, future)"]
        DB[("Database<br/>(db.json in this assignment)")]
    end
    API -- "/scan" --> ML
    API --> DB

    classDef done fill:#dcfce7,stroke:#16a34a,color:#14532d;
    classDef mock fill:#fef9c3,stroke:#ca8a04,color:#713f12;
    classDef future fill:#f1f5f9,stroke:#64748b,stroke-dasharray: 4 3,color:#334155;
    class SPA done;
    class API,DB mock;
    class ML future;
```

Legend: green = implemented, yellow = mocked, dashed = future work.

## 2. Layered frontend architecture

```mermaid
flowchart TB
    subgraph APP["app/ — composition root"]
        direction LR
        store["store.js<br/>configureStore + DI"]
        apiDI["api.js<br/>createHttpClient + feature APIs"]
        listeners["listeners.js<br/>cross-feature orchestration"]
        router["router.jsx + ProtectedRoute"]
        layout["layout/<br/>Header, Sidebar"]
    end

    subgraph FEATURES["features/ — independent modules"]
        direction LR
        subgraph F["each feature"]
            direction TB
            index["index.js (public API)"]
            containers["containers/ (Container)"]
            components["components/ (Presenter)"]
            hooks["hooks/"]
            model["model/ (slice, thunks, selectors)"]
            api["api/ (HTTP only)"]
            index --> containers
            containers --> components
            containers --> hooks
            hooks --> model
            model -. "extra.api (DI)" .-> api
        end
    end

    subgraph SHARED["shared/ — no feature knowledge"]
        direction LR
        http["api/httpClient.js"]
        ui["ui/ kit"]
        sh["hooks/"]
        ctx["context/ThemeContext"]
        lib["lib/ (pure helpers)"]
    end

    APP --> FEATURES
    FEATURES --> SHARED
    APP --> SHARED
```

Feature modules: `auth`, `scanner`, `cases`, `dashboard`, `notifications`, `settings`; later assignments
added `registry` (A2), `search`, `team` and `users` (A3, see [routing.md](routing.md)).
`dashboard` has no `api/` and no slice: it only derives data with selectors.

## 3. Key scenario: scan → auto-case → notification → dashboard

```mermaid
sequenceDiagram
    autonumber
    actor A as Analyst
    participant S as scanner (ScanContainer)
    participant ST as Redux store
    participant L as app/listeners.js
    participant API as Mock API / ML service
    participant C as cases slice
    participant N as notifications slice
    participant D as dashboard selectors

    A->>S: enters URL, clicks "Scan"
    S->>ST: dispatch(scanUrl(url))
    ST-->>S: scanUrl.pending (status = loading, spinner)
    ST->>API: POST /api/scan (extra.api.scanner)
    API-->>ST: { riskScore, label, features }
    ST-->>S: scanUrl.fulfilled (result + history)
    ST->>L: listener on scanUrl.fulfilled
    L->>ST: selectRiskThreshold(state)
    alt riskScore >= threshold
        L->>ST: dispatch(createCase(scan))
        ST->>API: POST /api/cases
        API-->>ST: new case
        ST->>C: createCase.fulfilled (adapter.upsertOne)
        ST->>N: createCase.fulfilled (extraReducers: alert + toast)
    end
    ST-->>D: state changed, memoized selectors recompute KPIs and charts
    Note over S,D: scanner never imports cases or notifications
```

The same mechanism handles `changeCaseStatus.fulfilled` with status `confirmed_fraud`: notifications
adds an alert, dashboard recomputes "fraudulent" statistics and open-case count.

## 4. Feature dependencies

```mermaid
flowchart LR
    app["app/"]
    auth[auth]
    scanner[scanner]
    cases[cases]
    dashboard[dashboard]
    notifications[notifications]
    settings[settings]
    shared["shared/"]

    app --> auth & scanner & cases & dashboard & notifications & settings
    notifications -. "reacts to actions (read-only)" .-> cases
    dashboard -. "reads selectors (read-only)" .-> scanner
    dashboard -. "reads selectors (read-only)" .-> cases
    auth & scanner & cases & dashboard & notifications & settings --> shared
```

- Solid arrows: normal dependencies (direction `app → features → shared`).
- Assignment 3 added `team → cases` and `cases, settings, users → auth` (permission checks).
- Dashed arrows: allowed feature-to-feature edges, through `index.js`, encoded in
  `ALLOWED_FEATURE_DEPS` in `eslint.boundaries.js`. Any other edge fails `npm run lint`.
- `scanner`, `auth`, `registry` and `search` depend on no other feature.

## 5. State map

| Slice           | Owner         | Async state                                      | Notes                                                     |
| --------------- | ------------- | ------------------------------------------------ | --------------------------------------------------------- |
| `auth`          | auth          | `status`, `error`                                | user + fake token, persisted in localStorage by the thunk |
| `scanner`       | scanner       | `scan.{status,error}`, `history.{status,error}`  | all scans, newest first                                   |
| `cases`         | cases         | `list.{status,error}`, `mutation.{status,error}` | `createEntityAdapter`, analysts (filters are in the URL)  |
| `notifications` | notifications | — (synchronous)                                  | items + toast queue, filled by `extraReducers`            |
| `settings`      | settings      | —                                                | `riskThreshold`, persisted by a listener                  |
| `search`        | search        | `list.{status,error}`, `record.{status,error}`   | latest request only (`requestId`), filters are in the URL |
| `users`         | users         | `list.{status,error}`, `mutation.{status,error}` | administrator only                                        |
| _(dashboard)_   | —             | combines scanner + cases                         | no state, only `createSelector`                           |
| ThemeContext    | shared        | —                                                | theme, density (UI only, not in Redux)                    |

## Rendered diagrams

PNG versions of the diagrams above (for the report) are in [`docs/diagrams/`](diagrams/). They were
rendered from this file with `@mermaid-js/mermaid-cli`.
