# API Reference

Base URL: `/api` (served by the Express server, default `http://localhost:3001`).

All requests/responses use JSON. Every write is validated on the server with
Zod; client-side validation is convenience only.

## Response envelopes

Success:

```json
{ "data": { /* resource or result */ } }
```

Error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid data.",
    "fields": { "title": "Title is required." }
  }
}
```

`fields` is present only for validation errors and maps a field name to the
first message for that field.

### Error codes

| Code | HTTP | Meaning |
|------|------|---------|
| `VALIDATION_ERROR` | 400 | Body/query/params failed validation (`fields` included) |
| `INVALID_JSON` | 400 | Request body was not valid JSON |
| `NOT_FOUND` | 404 | Todo (or route) does not exist |
| `INTERNAL_ERROR` | 500 | Unexpected server error (no stack trace exposed) |

---

## Data model

```ts
type Todo = {
  id: string;                     // UUID v4
  title: string;                  // 1..200 chars, trimmed, required
  description: string | null;     // <= 2000 chars, trimmed ('' -> null)
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;         // 'YYYY-MM-DD' or null
  tags: string[];                 // trimmed, deduped (case-insensitive), <=20, each <=30 chars
  createdAt: string;              // ISO 8601 datetime
  updatedAt: string;              // ISO 8601 datetime
};
```

### Validation rules (writes)

- `title`: required, trimmed, non-empty after trim, max 200 chars. Whitespace-only rejected.
- `description`: optional, max 2000 chars, trimmed; empty string stored as `null`.
- `priority`: one of `low` | `medium` | `high` (defaults to `medium` on create).
- `dueDate`: `null` or a real calendar date in `YYYY-MM-DD` form.
- `tags`: array of strings; each trimmed and truncated to 30 chars; empties dropped;
  duplicates removed case-insensitively; capped at 20.
- Unknown fields are **rejected** (strict schema) — stray keys never persist.
- `PATCH` requires **at least one** field; an empty object is rejected.
- `:id` must be a UUID v4; malformed ids return `400` (distinct from `404`).

---

## Endpoints

### GET `/api/todos`

List todos with optional filtering, search and sorting. Also returns summary counts.

**Query parameters**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `q` | string | `''` | Case-insensitive match on title or description |
| `status` | `all` \| `active` \| `completed` | `all` | Completion filter |
| `sort` | `createdAt` \| `dueDate` \| `priority` \| `title` | `createdAt` | Sort field |
| `order` | `asc` \| `desc` | `desc` | Sort direction |

Notes: `priority` sorts high > medium > low; `dueDate` keeps null due dates last
in both directions.

**Success 200**

```json
{
  "data": {
    "items": [ { /* Todo */ } ],
    "counts": { "total": 5, "active": 3, "completed": 2, "overdue": 1 }
  }
}
```

**Example**

```
GET /api/todos?status=active&q=interview&sort=dueDate&order=asc
```

---

### POST `/api/todos`

Create a todo.

**Request body**

```json
{
  "title": "Prepare interview questions",
  "description": "Cover React and Node",
  "priority": "high",
  "dueDate": "2026-03-04",
  "tags": ["work", "hiring"]
}
```

Only `title` is required. `completed` may be supplied (defaults `false`).

**Responses**

- `201` `{ "data": { /* created Todo */ } }`
- `400` validation error (e.g. missing title, invalid priority/date, unknown field)

**Example**

```bash
curl -X POST http://localhost:3001/api/todos \
  -H "content-type: application/json" \
  -d '{"title":"Buy groceries","priority":"low","tags":["personal"]}'
```

---

### GET `/api/todos/:id`

Fetch one todo.

**Responses**

- `200` `{ "data": { /* Todo */ } }`
- `400` malformed id
- `404` unknown id

**Example**

```bash
curl http://localhost:3001/api/todos/3c9204b9-c637-4198-8e6b-043d905add25
```

---

### PATCH `/api/todos/:id`

Partially update a todo. Send only the fields you want to change.

**Request body (any subset, at least one)**

```json
{ "completed": true }
```

```json
{ "title": "New title", "priority": "medium", "dueDate": null, "tags": ["a"] }
```

**Responses**

- `200` `{ "data": { /* updated Todo */ } }`
- `400` validation error (empty body, invalid value, unknown field, malformed id)
- `404` unknown id

**Example**

```bash
curl -X PATCH http://localhost:3001/api/todos/<id> \
  -H "content-type: application/json" \
  -d '{"completed":true}'
```

---

### DELETE `/api/todos/:id`

Delete one todo.

**Responses**

- `204` no content (deleted)
- `400` malformed id
- `404` unknown id

**Example**

```bash
curl -X DELETE http://localhost:3001/api/todos/<id>
```

---

### POST `/api/todos/clear-completed`

Delete all completed todos.

**Responses**

- `200` `{ "data": { "removed": 2 } }`

**Example**

```bash
curl -X POST http://localhost:3001/api/todos/clear-completed
```

---

### GET `/api/health`

Liveness check.

**Response 200**

```json
{ "data": { "status": "ok" } }
```

---

## Status code summary

| Code | Used for |
|------|----------|
| 200 | Successful reads, updates, clear-completed |
| 201 | Successful create |
| 204 | Successful delete |
| 400 | Validation errors, malformed JSON, malformed id |
| 404 | Unknown todo or unknown API route |
| 500 | Unexpected server errors only |
