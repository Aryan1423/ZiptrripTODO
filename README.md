# Ziptrrip Todo

A focused task manager built as a **genuine multi-page
application**: two real HTML pages (a list and a detail view) served by a
TypeScript Express API with SQLite persistence.

- Frontend: **React + TypeScript + Vite** (multi-page, **no React Router, no SPA routing**)
- Server state: **TanStack Query**
- Forms & validation: **React Hook Form + Zod**
- Icons: **Lucide React**
- Backend: **Node.js + Express + TypeScript + Zod**
- Persistence: **SQLite** via Node's built-in `node:sqlite` driver (no ORM, no native build step)

The two pages are true document navigations:

| Page | Entry HTML | React entry | Purpose |
|------|-----------|-------------|---------|
| Todo list | `client/index.html` | `src/entries/list.tsx` | Browse, search, filter, sort, quick-add, toggle, delete |
| Todo detail | `client/todo.html?id=<uuid>` | `src/entries/detail.tsx` | View & edit one todo; id read from the URL query string |

Opening a todo from the list is a normal `<a href="/todo.html?id=…">` link — a
full browser navigation, not a client-side route change.

---

## Features (overview)

- Quick-add with an optional "More fields" panel (description, due date, tags)
- Toggle complete / active, edit, delete (with confirmation), clear completed
- Search (title + description), filter (All / Active / Completed)
- Sort by Newest, Oldest, Due date, Priority, Title (asc/desc)
- Summary counts: Total, Active, Completed, Overdue
- Priority (low/medium/high) and overdue highlighting
- Detail page: full edit form, status toggle, timestamps, danger zone
- Full state coverage: loading, background refresh, empty, filtered-empty,
  error, not-found, invalid/missing id, pending create/update/delete, validation
- Accessible: labels, focus rings, keyboard operation, live-region announcements,
  reduced-motion support, WCAG AA contrast

Full details: [`docs/FEATURES.md`](docs/FEATURES.md).

---

## Technology stack

| Area | Choice | Why |
|------|--------|-----|
| Frontend framework | React 18 + TypeScript | Requested; typed components |
| Bundler / MPA | Vite (multi-page `rollupOptions.input`) | Two real HTML entry points |
| Server state | TanStack Query | Caching, background refresh, mutation states |
| Forms | React Hook Form + `@hookform/resolvers` | Form handling + Zod integration |
| Validation | Zod (client + server) | One schema style on both sides |
| Icons | Lucide React | Consistent vector icons |
| Styling | Plain CSS + CSS Modules with design tokens | No Tailwind dependency needed |
| Backend | Express + TypeScript | Requested; small route layer |
| Persistence | `node:sqlite` (built-in) | Reliable file persistence, no ORM, no native compile |
| Runtime TS | `tsx` | Run/typecheck TS without a separate emit step |
| Tests | Node test runner (server) + Vitest/RTL (client) | Native where possible |

---

## Prerequisites

- **Node.js >= 22.5.0** .
  Check with `node --version`.
- npm 10+ (ships with recent Node).

No external database server is required.

---

## Installation

```bash
npm install
```

This installs both workspaces (`server` and `client`).

### Environment configuration

Copy the example environment file (optional — sensible defaults are used):

```bash
# Windows (cmd)
copy .env.example .env
# macOS / Linux
cp .env.example .env
```

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `3001` | Port for the API + built client |
| `DATABASE_PATH` | `./data/todos.sqlite` | SQLite file location (created on first run) |
| `VITE_API_PROXY_TARGET` | `http://localhost:3001` | Dev-only: Vite proxy target for `/api` |

### Database setup

No manual setup needed — the schema is created automatically on first run.
To load sample data:


## Development

Run the API and the Vite dev server together:

```bash
npm run dev
```

- Client (dev): http://localhost:5173/index.html and http://localhost:5173/todo.html?id=<uuid>
- API: http://localhost:3001/api/todos
- Vite proxies `/api` to the Express server automatically.

---

## Production build & run

```bash
npm run build 
npm start       
```

Then open:

- http://localhost:3001/index.html — todo list
- http://localhost:3001/todo.html?id=<uuid> — todo detail
- http://localhost:3001/ — redirects to the list page

---

## Application URLs

| URL | Description |
|-----|-------------|
| `/index.html` | Todo list page |
| `/todo.html?id=<uuid>` | Todo detail page (id from query string) |
| `/api/todos` | List / create todos |
| `/api/todos/:id` | Read / update / delete one todo |
| `/api/todos/clear-completed` | Bulk delete completed todos |
| `/api/health` | Health check |

---

## Repository structure

```
.
├── client/                 # React multi-page frontend (Vite)
│   ├── index.html          # list page entry
│   ├── todo.html           # detail page entry
│   ├── vite.config.ts      # multi-page + proxy + vitest config
│   └── src/
│       ├── entries/        # one React entry per HTML page
│       ├── pages/          # ListPage, DetailPage
│       ├── components/     # reusable UI (Button, TodoRow, TodoForm, …)
│       ├── api/            # typed fetch client
│       ├── hooks/          # TanStack Query hooks
│       ├── lib/            # query client, formatting
│       ├── types/          # shared types
│       ├── validation/     # Zod form schema + id validation
│       └── styles/         # tokens.css, global.css
├── server/                 # Express API
│   └── src/
│       ├── app.ts          # app assembly (+ static client in prod)
│       ├── index.ts        # startup / graceful shutdown
│       ├── routes.ts       # /api/todos handlers
│       ├── validation.ts   # Zod schemas
│       ├── storage.ts      # SQLite data access
│       ├── db.ts           # node:sqlite init
│       ├── errors.ts       # ApiError + central error handler
│       ├── seed.ts         # sample data
│       └── api.test.ts     # API tests
├── docs/                   # FEATURES, API, ARCHITECTURE
├── .env.example
└── package.json            # npm workspaces + root scripts
```

---

## Documentation

- [`docs/FEATURES.md`](docs/FEATURES.md) — every user-facing feature
- [`docs/API.md`](docs/API.md) — full API reference
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — design and trade-offs

---

## Known limitations

- **Single-user, no authentication.** The API is unauthenticated and intended
  for local/single-user use. Do not expose it publicly without adding auth.
- **No pagination.** The list returns all todos; fine for personal task volumes.
  An upgrade path would add `limit`/`offset`.
- **Concurrency.** WAL mode is enabled and the app assumes a single server
  process. It is not designed for multi-node deployment.
- **Dark mode** is not implemented in v1.
- `npm audit` reports advisories in development tooling. They do not affect the
  production server or client bundle.
