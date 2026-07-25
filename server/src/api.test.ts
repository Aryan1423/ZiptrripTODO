import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from './app.ts';
import { createTodoRepository } from './storage.ts';
import { openDatabase } from './db.ts';

let server: Server;
let base: string;

before(async () => {
  const db = openDatabase(':memory:');
  const repo = createTodoRepository(db);
  const app = createApp(repo);
  await new Promise<void>((resolve) => {
    server = app.listen(0, resolve);
  });
  const { port } = server.address() as AddressInfo;
  base = `http://127.0.0.1:${port}`;
});

after(() => {
  server?.close();
});

async function api(path: string, init?: RequestInit) {
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  return { status: res.status, body };
}

test('empty list returns data envelope with zero counts', async () => {
  const { status, body } = await api('/api/todos');
  assert.equal(status, 200);
  assert.deepEqual(body.data.items, []);
  assert.equal(body.data.counts.total, 0);
});

test('create a todo returns 201 and normalizes tags', async () => {
  const { status, body } = await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({
      title: '  Write tests  ',
      priority: 'high',
      tags: ['Work', 'work', ' focus ', ''],
    }),
  });
  assert.equal(status, 201);
  assert.equal(body.data.title, 'Write tests');
  assert.equal(body.data.priority, 'high');
  assert.deepEqual(body.data.tags, ['Work', 'focus']);
  assert.equal(body.data.completed, false);
});

test('reject empty / whitespace-only title', async () => {
  const { status, body } = await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title: '   ' }),
  });
  assert.equal(status, 400);
  assert.equal(body.error.code, 'VALIDATION_ERROR');
  assert.ok(body.error.fields.title);
});

test('reject invalid priority', async () => {
  const { status } = await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title: 'x', priority: 'urgent' }),
  });
  assert.equal(status, 400);
});

test('reject invalid due date', async () => {
  const { status } = await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title: 'x', dueDate: '2024-13-40' }),
  });
  assert.equal(status, 400);
});

test('reject unknown fields', async () => {
  const { status } = await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title: 'x', hacker: true }),
  });
  assert.equal(status, 400);
});

test('get / update / toggle / delete lifecycle', async () => {
  const created = await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title: 'Lifecycle task' }),
  });
  const id = created.body.data.id as string;

  const read = await api(`/api/todos/${id}`);
  assert.equal(read.status, 200);
  assert.equal(read.body.data.title, 'Lifecycle task');

  const updated = await api(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ title: 'Renamed', completed: true }),
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.title, 'Renamed');
  assert.equal(updated.body.data.completed, true);

  const del = await api(`/api/todos/${id}`, { method: 'DELETE' });
  assert.equal(del.status, 204);

  const gone = await api(`/api/todos/${id}`);
  assert.equal(gone.status, 404);
});

test('reject empty update body', async () => {
  const created = await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title: 'Needs update' }),
  });
  const id = created.body.data.id as string;
  const { status, body } = await api(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({}),
  });
  assert.equal(status, 400);
  assert.equal(body.error.code, 'VALIDATION_ERROR');
});

test('malformed id returns 400, unknown id returns 404', async () => {
  const malformed = await api('/api/todos/not-a-uuid');
  assert.equal(malformed.status, 400);

  const unknown = await api('/api/todos/11111111-1111-4111-8111-111111111111');
  assert.equal(unknown.status, 404);
});

test('list filtering by status and search query', async () => {
  await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title: 'Interview prep', description: 'call recruiter' }),
  });
  const active = await api('/api/todos?status=active&q=interview');
  assert.equal(active.status, 200);
  assert.ok(active.body.data.items.every((t: { completed: boolean }) => t.completed === false));
  assert.ok(
    active.body.data.items.some((t: { title: string }) =>
      t.title.toLowerCase().includes('interview')
    )
  );
});
