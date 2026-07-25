import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { todosApi } from '../api/client.ts';
import { todoKeys } from '../lib/queryClient.ts';
import type { Todo } from '../types/todo.ts';

export function useTodoQuery(id: string, enabled: boolean) {
  return useQuery({
    queryKey: todoKeys.detail(id),
    queryFn: () => todosApi.get(id),
    enabled,
    retry: false,
  });
}

export function useUpdateTodo(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Todo>) => todosApi.update(id, input),
    onSuccess: (updated) => {
      qc.setQueryData(todoKeys.detail(id), updated);
      qc.invalidateQueries({ queryKey: todoKeys.all });
    },
  });
}

export function useDeleteTodoById(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => todosApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: todoKeys.all }),
  });
}
