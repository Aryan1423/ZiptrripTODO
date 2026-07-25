import type { ListParams, ListResult, Todo } from '../types/todo.ts';

const BASE = '/api';

export type ApiErrorShape = {
  code: string;
  message: string;
  fields?: Record<string, string>;
};

export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, body: ApiErrorShape) {
    super(body.message);
    this.status = status;
    this.code = body.code;
    this.fields = body.fields;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        ...(init?.body ? { 'content-type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(0, {
      code: 'NETWORK_ERROR',
      message: 'Could not reach the server. Check your connection and try again.',
    });
  }

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  const body = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const err = (body?.error as ApiErrorShape) ?? {
      code: 'UNKNOWN',
      message: 'Something went wrong.',
    };
    throw new ApiError(res.status, err);
  }

  return body?.data as T;
}

function buildQuery(params: ListParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  search.set('status', params.status);
  search.set('sort', params.sort);
  search.set('order', params.order);
  return search.toString();
}

export const todosApi = {
  list: (params: ListParams) => request<ListResult>(`/todos?${buildQuery(params)}`),
  get: (id: string) => request<Todo>(`/todos/${id}`),
  create: (input: Partial<Todo>) =>
    request<Todo>('/todos', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: string, input: Partial<Todo>) =>
    request<Todo>(`/todos/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
  remove: (id: string) => request<void>(`/todos/${id}`, { method: 'DELETE' }),
  clearCompleted: () =>
    request<{ removed: number }>('/todos/clear-completed', { method: 'POST' }),
};
