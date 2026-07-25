import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/client.ts';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 1;
      },
    },
  },
});

export const todoKeys = {
  all: ['todos'] as const,
  list: (params: unknown) => ['todos', 'list', params] as const,
  detail: (id: string) => ['todos', 'detail', id] as const,
};
