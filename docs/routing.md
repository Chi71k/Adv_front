# Routing, roles and reactive search (Assignment 3)

## 1. Route map

Every box is a route. A child page is shown inside its parent (`<Outlet/>`), so the menu and the tabs
stay on the screen while the page changes.

```mermaid
flowchart LR
    login["/login"]
    logout["/logout"]
    guard{{"ProtectedRoute<br/>signed in?"}}
    layout["/ AppLayout<br/>header + menu"]
    guard -- no --> login
    guard -- yes --> layout

    layout --> any["Dashboard /<br/>/scanner<br/>/registry<br/>/profile"]
    layout --> search["/search SearchPage<br/>?q &verdict &category &page"]
    search --> record["/search/:recordId"]
    layout --> cases["/cases list<br/>?q &status &risk &assignee"]
    layout --> case["/cases/:caseId CaseLayout"]
    case --> actions["Actions (index)"]
    case --> comments["/cases/:caseId/comments"]
    layout --> settings["/settings SettingsLayout"]
    settings --> appearance["/settings/appearance"]
    settings --> g3{{"detection:configure"}} --> detection["/settings/detection"]
    layout --> g1{{"team:view"}} --> team["/team"]
    layout --> g2{{"users:manage"}} --> admin["/admin AdminLayout"]
    admin --> users["/admin/users"]
    admin --> access["/admin/access"]

    classDef guard fill:#fef3c7,stroke:#d97706,color:#78350f;
    classDef lay fill:#e0e7ff,stroke:#4f46e5,color:#312e81;
    classDef page fill:#f8fafc,stroke:#94a3b8,color:#0f172a;
    class guard,g1,g2,g3 guard;
    class layout,search,case,settings,admin lay;
    class login,logout,any,record,cases,actions,comments,appearance,detection,team,users,access page;
```

Yellow = guard, blue = layout with nested pages, grey = page. Feature pages (all except `/login`) are lazy
(`React.lazy`): a page is downloaded on the first visit, and never if the guard refuses it.

Code: `src/app/router.jsx` (table), `src/app/ProtectedRoute.jsx` (guard).

## 2. Navigation state

| State                       | Where it lives          | Why                                                      |
| --------------------------- | ----------------------- | -------------------------------------------------------- |
| filters, search text, page  | query string            | survives refresh, works with Back, can be sent as a link |
| opened record / case        | URL parameter           | same                                                     |
| list to return to           | `location.state.backTo` | "Back to queue" restores the filters                     |
| page requested before login | `location.state.from`   | after sign-in the user continues where they wanted to go |
| scroll position             | `<ScrollRestoration/>`  | Back returns to the same place                           |

Typing in the search field **replaces** the history entry; changing a filter or a page **adds** one.
Values from the URL are validated (`parseFilters`): `?verdict=abc&page=-5` becomes the defaults.

## 3. Roles and permissions

| Permission            | What it allows                 | Administrator | Manager | Regular user (analyst) |
| --------------------- | ------------------------------ | :-----------: | :-----: | :--------------------: |
| `scan:run`            | scan URLs                      |       ✓       |    ✓    |           ✓            |
| `case:review`         | start a review, comment        |       ✓       |    ✓    |           ✓            |
| `case:assign`         | assign cases                   |       ✓       |    ✓    |           –            |
| `case:close`          | confirm fraud / false positive |       ✓       |    ✓    |           –            |
| `team:view`           | `/team`                        |       ✓       |    ✓    |           –            |
| `detection:configure` | `/settings/detection`          |       ✓       |    –    |           –            |
| `users:manage`        | `/admin/*`, change roles       |       ✓       |    –    |           –            |

Reading pages (dashboard, search, registry, case list) are open to every signed-in user.

Access is checked in three places:

1. **Menu and buttons** (`useCan`, `NAV_ITEMS`): hide what the user cannot do. Convenience only.
2. **Router** (`ProtectedRoute`): guest → `/login`; wrong role → 403 page.
3. **Server** (`mock-server/permissions.js`): `401` without a session, `403` without a permission.
   The role is taken from the server database, never from the client. This is the real protection.

`detection:configure` is checked only on the client: the threshold is stored in the browser.

## 4. Search data flow

```mermaid
sequenceDiagram
    actor U as User
    participant I as useDebouncedInput
    participant URL as Query string
    participant H as useLatestRequest
    participant R as Redux (searchSlice)
    participant S as Server

    U->>I: types k, ka, kas, kasp, kaspi
    Note over I: waits 300 ms after the last key
    I->>URL: ?q=kaspi
    URL->>H: filters changed
    H->>R: abort the previous request
    H->>R: dispatch(searchRecords(filters))
    R->>S: GET /api/registry/search?q=kaspi
    S-->>R: { items, total, page, pages }
    Note over R: accepted only if requestId is the latest
    R-->>U: table
```

| RxJS (Angular)    | This project (React + Redux Toolkit)                      |
| ----------------- | --------------------------------------------------------- |
| `BehaviorSubject` | the URL (filters) and the Redux store (results)           |
| `debounceTime`    | `useDebouncedInput`                                       |
| `switchMap`       | `useLatestRequest`: `abort()` in the effect cleanup       |
| `catchError`      | `createApiThunk` → `rejectWithValue` → `status: 'failed'` |
