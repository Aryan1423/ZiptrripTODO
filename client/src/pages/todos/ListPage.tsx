import { useState } from 'react';
import { AlertCircle, ClipboardList, ListChecks, SearchX } from 'lucide-react';
import type { ListParams, Todo } from '../../types/todo.ts';
import { ApiError } from '../../api/client.ts';
import {
  useClearCompleted,
  useCreateTodo,
  useDeleteTodo,
  useToggleTodo,
  useTodosQuery,
} from '../../hooks/useTodos.ts';
import { useToast } from '../../components/Toaster.tsx';
import { QuickAdd } from '../../components/QuickAdd.tsx';
import { Counts } from '../../components/Counts.tsx';
import { Toolbar } from '../../components/Toolbar.tsx';
import { TodoRow } from '../../components/TodoRow.tsx';
import { TodoListSkeleton } from '../../components/Skeleton.tsx';
import { StatePanel } from '../../components/StatePanel.tsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx';
import { Button } from '../../components/Button.tsx';
import styles from './ListPage.module.css';

const DEFAULT_PARAMS: ListParams = {
  q: '',
  status: 'all',
  sort: 'createdAt',
  order: 'desc',
};

export function ListPage() {
  const [params, setParams] = useState<ListParams>(DEFAULT_PARAMS);
  const [deleteTarget, setDeleteTarget] = useState<Todo | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const { notify } = useToast();
  const query = useTodosQuery(params);
  const createMutation = useCreateTodo();
  const toggleMutation = useToggleTodo();
  const deleteMutation = useDeleteTodo();
  const clearMutation = useClearCompleted();

  const isFiltered = params.q !== '' || params.status !== 'all';

  async function handleCreate(input: Partial<Todo>) {
    try {
      await createMutation.mutateAsync(input);
      notify('Task added.');
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Could not add the task. Please try again.';
      notify(message, 'error');
      throw err;
    }
  }

  async function handleToggle(todo: Todo) {
    setTogglingId(todo.id);
    try {
      await toggleMutation.mutateAsync({ id: todo.id, completed: !todo.completed });
    } catch {
      notify('Could not update the task.', 'error');
    } finally {
      setTogglingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      notify('Task deleted.');
      setDeleteTarget(null);
    } catch {
      notify('Could not delete the task.', 'error');
    }
  }

  async function handleClearCompleted() {
    try {
      const result = await clearMutation.mutateAsync();
      notify(`Cleared ${result.removed} completed ${result.removed === 1 ? 'task' : 'tasks'}.`);
      setConfirmClear(false);
    } catch {
      notify('Could not clear completed tasks.', 'error');
    }
  }

  const counts = query.data?.counts;
  const items = query.data?.items ?? [];

  return (
    <div className="app-shell">
      <header className="app-bar">
        <div className="app-bar__inner">
          <span className="app-bar__title">Ziptrrip Todo</span>
          <span className="app-bar__tagline">Stay on top of your tasks</span>
        </div>
      </header>

      <main className="page">
        <h1 className="sr-only">All tasks</h1>

        <section aria-label="Add a task" className={styles.block}>
          <QuickAdd pending={createMutation.isPending} onCreate={handleCreate} />
        </section>

        {counts && (
          <section aria-label="Summary" className={styles.block}>
            <Counts counts={counts} />
          </section>
        )}

        <section aria-label="Filter and search" className={styles.block}>
          <Toolbar params={params} onChange={(patch) => setParams((p) => ({ ...p, ...patch }))} />
        </section>

        <div className={styles.status} aria-live="polite">
          {query.isFetching && !query.isLoading ? 'Updating…' : ''}
        </div>

        <section aria-label="Tasks">
          {query.isLoading ? (
            <TodoListSkeleton />
          ) : query.isError ? (
            <StatePanel
              tone="error"
              icon={<AlertCircle size={28} />}
              title="Couldn't load your tasks"
              message={
                query.error instanceof ApiError
                  ? query.error.message
                  : 'Something went wrong while loading tasks.'
              }
              action={
                <Button variant="secondary" onClick={() => query.refetch()}>
                  Try again
                </Button>
              }
            />
          ) : items.length === 0 ? (
            isFiltered ? (
              <StatePanel
                icon={<SearchX size={28} />}
                title="No tasks match your filters"
                message="Try a different search term or clear your filters."
                action={
                  <Button variant="secondary" onClick={() => setParams(DEFAULT_PARAMS)}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <StatePanel
                icon={<ClipboardList size={28} />}
                title="No tasks yet"
                message="Add your first task using the field above."
              />
            )
          ) : (
            <ul className={styles.list}>
              {items.map((todo) => (
                <TodoRow
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggle}
                  onRequestDelete={setDeleteTarget}
                  toggling={togglingId === todo.id}
                  deleting={deleteMutation.isPending && deleteTarget?.id === todo.id}
                />
              ))}
            </ul>
          )}
        </section>

        {counts && counts.completed > 0 && (
          <div className={styles.footer}>
            <Button
              variant="destructive"
              onClick={() => setConfirmClear(true)}
              loading={clearMutation.isPending}
            >
              <ListChecks size={16} aria-hidden="true" />
              Clear completed ({counts.completed})
            </Button>
          </div>
        )}
      </main>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete task?"
        message={
          deleteTarget
            ? `"${deleteTarget.title}" will be permanently deleted. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="Clear completed tasks?"
        message={`This will permanently delete ${counts?.completed ?? 0} completed ${
          (counts?.completed ?? 0) === 1 ? 'task' : 'tasks'
        }. This cannot be undone.`}
        confirmLabel="Clear completed"
        loading={clearMutation.isPending}
        onConfirm={handleClearCompleted}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
