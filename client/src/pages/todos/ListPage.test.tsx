import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { ToasterProvider } from '../../components/Toaster.tsx';
import { ListPage } from './ListPage.tsx';

function renderList() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <ToasterProvider>
        <ListPage />
      </ToasterProvider>
    </QueryClientProvider>
  );
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('ListPage', () => {
  it('renders the empty state when there are no todos', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({ data: { items: [], counts: { total: 0, active: 0, completed: 0, overdue: 0 } } })
      )
    );

    renderList();
    expect(await screen.findByText('No tasks yet')).toBeInTheDocument();
  });

  it('renders an error state and a retry button when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({ error: { code: 'INTERNAL_ERROR', message: 'boom' } }, 500)
      )
    );

    renderList();
    await waitFor(() =>
      expect(screen.getByText("Couldn't load your tasks")).toBeInTheDocument()
    );
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('renders todo rows with an accessible link to the detail page', async () => {
    const todo = {
      id: '11111111-1111-4111-8111-111111111111',
      title: 'Ship the feature',
      description: null,
      completed: false,
      priority: 'high',
      dueDate: null,
      tags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({ data: { items: [todo], counts: { total: 1, active: 1, completed: 0, overdue: 0 } } })
      )
    );

    renderList();
    const link = await screen.findByRole('link', { name: 'Ship the feature' });
    expect(link).toHaveAttribute('href', `/todo.html?id=${todo.id}`);
  });
});
