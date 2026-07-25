# Architecture

## Overview

A small npm-workspaces monorepo with two workspaces:

- `client/` — a **multi-page** React + Vite frontend.
- `server/` — an Express + TypeScript API with SQLite persistence.

In development, Vite serves the two pages and proxies `/api` to Express. In
production, `npm run build` produces a static client and Express serves both the
API and the built pages, so the whole app runs from one origin/port.

```
 dev:   browser ──▶ Vite (5173)  ──/api proxy──▶ Express (3001) ──▶ SQLite
 prod:  browser ──▶ Express (3001) ─▶ static client (dist) + /api ─▶ SQLite
```

## Multi-page frontend design (the core requirement)

This is a **true MPA**, not a single-page app:

- Two HTML entry points: `client/index.html` and `client/todo.html`.
- Each references its **own** React entry module:
  - `index.html` → `src/entries/list.tsx` → mounts `ListPage`
  - `todo.html` → `src/entries/detail.tsx` → mounts `DetailPage`
- Vite is configured for multiple inputs:
  ```ts
  build: { rollupOptions: { input: {
    main: 'index.html',
    detail: 'todo.html',
  } } }
  ```
  The production build emits **both** `dist/index.html` and `dist/todo.html`.
- **No React Router and no client-side routing.** Navigating from the list to a
  todo uses a normal `<a href="/todo.html?id=…">` anchor (and `location.assign`
  for button-triggered navigation) — a full browser document load.
- The detail page reads its id from the query string with `URLSearchParams` and
  classifies it: missing → "no task selected", malformed (not a UUID) → "invalid
  link" (no network call), unknown → 404 after fetch.

### Why MPA here
The requirement is explicit, and the two views are independent enough that
separate documents keep each page's JS/CSS focused. Vite's multi-page mode gives
this with zero routing code.

## State management

- **Server state:** TanStack Query owns fetching, caching, background refresh and
  mutation status. Query keys: `['todos','list',params]` and `['todos','detail',id]`.
  Mutations invalidate `['todos']` so lists and counts stay consistent; the detail
  cache is updated directly on toggle/update.
- **UI state:** Local `useState` for list params (search/status/sort/order),
  dialog open state, and the quick-add fields. No global client store is needed.
- **Forms:** React Hook Form manages the edit form; Zod (via
  `@hookform/resolvers`) validates. Server field errors are mapped back onto inputs.

## Backend flow

```
request
  └─ express.json()            parse body (malformed JSON -> 400)
      └─ /api/todos router      Zod validates query/body/params
          └─ TodoRepository     synchronous SQLite access (node:sqlite)
              └─ SQLite file    data/todos.sqlite (WAL)
  └─ errorHandler               ApiError/Zod/parse -> structured JSON; else 500
```

- **Routes** (`routes.ts`) are thin: validate input, call the repository, shape
  the response. Handlers are synchronous and throw `ApiError`; Express 4 forwards
  synchronous throws to the central error handler, so no try/catch boilerplate or
  async wrapper is needed (`node:sqlite` is synchronous).
- **Validation** (`validation.ts`) is the single source of truth for write shape:
  strict schemas reject unknown fields; transforms trim/normalize title,
  description and tags; a refinement enforces real calendar dates.
- **Storage** (`storage.ts`) is a small repository over parameterized SQL. Tags
  are stored as a JSON string column. Sorting is done in SQL (priority via a
  `CASE` expression; nulls-last for due dates). Counts (including overdue) are a
  single aggregate query.
- **Errors** (`errors.ts`) centralizes error shaping. Stack traces are never sent
  to clients; unexpected errors are logged server-side and returned as an opaque
  `500`.

## Persistence choice

`node:sqlite` (Node's built-in SQLite, Node ≥ 22.5) was chosen over
`better-sqlite3` or an ORM because it:

- provides reliable file persistence that survives restarts,
- requires **no native compilation** and **no extra dependency**,
- keeps the data layer to plain SQL (no ORM), matching the "fewest layers" goal.

The schema is created idempotently on startup (`CREATE TABLE IF NOT EXISTS`), so
a fresh clone works with no migration step. WAL journaling is enabled.

Trade-off: `node:sqlite` is a newer core module and pins the minimum Node
version. This is documented in the README's limitations.

## Validation approach

Two layers, server-authoritative:

1. **Client (convenience):** immediate feedback via Zod + React Hook Form.
2. **Server (authoritative):** every write is re-validated with Zod. The client
   is never trusted. Unknown fields are rejected so stray input cannot persist.

The two schemas are intentionally **not** shared through a common package: the
client form works with form-shaped values (e.g. `description` as `''`) while the
server works with API-shaped values (`null`). Duplicating two small schemas is
simpler than a shared build target — consistent with the project's minimalism.

## Key trade-offs

- **MPA over SPA:** required, and it keeps each page independent; the cost is a
  full reload between pages (acceptable and expected here).
- **`node:sqlite` over `better-sqlite3`:** zero-dependency and no native build,
  at the cost of a higher minimum Node version.
- **`tsx` at runtime over a `tsc` emit step:** the server runs TypeScript
  directly (dev and prod), avoiding ESM extension juggling and a build artifact;
  `tsc --noEmit` still gates types in CI/`build`.
- **No shared validation package:** small duplication instead of monorepo build
  wiring.
- **Local UI state over a global store:** the app is small; TanStack Query covers
  server state, so no Redux/Zustand is warranted.
