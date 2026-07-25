import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { todosApi } from '../api/client.ts';
import { todoKeys } from '../lib/queryClient.ts';
import type { ListParams, Todo } from '../types/todo.ts';

export function useTodosQuery(params: ListParams) {
  return useQuery({
    queryKey: todoKeys.list(params),
    queryFn: () => todosApi.list(params),
    placeholderData: keepPreviousData,
  });
}

function invalidateLists(qc: ReturnType<typeof useQueryClient>) {
  return qc.invalidateQueries({ queryKey: todoKeys.all });
}

export function useCreateTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Todo>) => todosApi.create(input),
    onSuccess: () => invalidateLists(qc),
  });
}

export function useToggleTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      todosApi.update(id, { completed }),
    onSuccess: (updated) => {
      qc.setQueryData(todoKeys.detail(updated.id), updated);
      return invalidateLists(qc);
    },
  });
}

export function useDeleteTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => todosApi.remove(id),
    onSuccess: () => invalidateLists(qc),
  });
}

export function useClearCompleted() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => todosApi.clearCompleted(),
    onSuccess: () => invalidateLists(qc),
  });
}
