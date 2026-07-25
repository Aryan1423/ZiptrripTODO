import { useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, FileQuestion, Link2Off } from 'lucide-react';
import { ApiError } from '../../api/client.ts';
import { isValidId } from '../../validation/todo.ts';
import type { TodoFormValues } from '../../validation/todo.ts';
import { useDeleteTodoById, useTodoQuery, useUpdateTodo } from '../../hooks/useTodo.ts';
import { useToast } from '../../components/Toaster.tsx';
import { TodoForm, type TodoFormInitial } from '../../components/TodoForm.tsx';
import { DetailSkeleton } from '../../components/Skeleton.tsx';
import { StatePanel } from '../../components/StatePanel.tsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx';
import { Button } from '../../components/Button.tsx';
import { PriorityBadge } from '../../components/PriorityBadge.tsx';
import { formatDateTime } from '../../lib/format.ts';
import type { Todo } from '../../types/todo.ts';
import styles from './DetailPage.module.css';

function getIdFromUrl(): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

const BackLink = () => (
  <a href="/index.html" className={styles.backLink}>
    <ArrowLeft size={16} aria-hidden="true" />
    All tasks
  </a>
);

export function DetailPage() {
  const rawId = useMemo(() => getIdFromUrl(), []);
  const hasId = rawId !== null && rawId.trim() !== '';
  const validId = hasId && isValidId(rawId);

  const { notify } = useToast();
  const query = useTodoQuery(validId ? rawId! : '', validId);
  const updateMutation = useUpdateTodo(rawId ?? '');
  const deleteMutation = useDeleteTodoById(rawId ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [serverFieldErrors, setServerFieldErrors] = useState<Record<string, string>>();
  const todo = query.data;
  const formInitial = useMemo(() => (todo ? toInitial(todo) : null), [todo]);

  if (!hasId) {
    return (
      <Shell>
        <StatePanel
          icon={<Link2Off size={28} />}
          title="No task selected"
          message="This page needs a task id in the address, e.g. /todo.html?id=…"
          action={<BackButton />}
        />
      </Shell>
    );
  }

  if (!validId) {
    return (
      <Shell>
        <StatePanel
          tone="error"
          icon={<Link2Off size={28} />}
          title="Invalid task link"
          message="The task id in this link is malformed. It may have been mistyped or truncated."
          action={<BackButton />}
        />
      </Shell>
    );
  }

  async function handleSave(values: TodoFormValues) {
    setServerFieldErrors(undefined);
    try {
      await updateMutation.mutateAsync({
        title: values.title,
        description: values.description.trim() || null,
        priority: values.priority,
        dueDate: values.dueDate || null,
        tags: values.tags,
      });
      notify('Changes saved.');
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setServerFieldErrors(err.fields);
        notify('Please fix the highlighted fields.', 'error');
      } else {
        notify('Could not save changes. Please try again.', 'error');
      }
    }
  }

  async function handleToggle() {
    if (!todo) return;
    try {
      await updateMutation.mutateAsync({ completed: !todo.completed });
      notify(todo.completed ? 'Marked as active.' : 'Marked as complete.');
    } catch {
      notify('Could not update status.', 'error');
    }
  }

  async function handleDelete() {
    try {
      await deleteMutation.mutateAsync();
      window.location.assign('/index.html');
    } catch {
      notify('Could not delete the task.', 'error');
      setConfirmDelete(false);
    }
  }

  return (
    <Shell>
      {query.isLoading ? (
        <DetailSkeleton />
      ) : query.isError ? (
        query.error instanceof ApiError && query.error.status === 404 ? (
          <StatePanel
            icon={<FileQuestion size={28} />}
            title="Task not found"
            message="This task may have been deleted, or the id is unknown."
            action={<BackButton />}
          />
        ) : (
          <StatePanel
            tone="error"
            icon={<AlertCircle size={28} />}
            title="Couldn't load this task"
            message={
              query.error instanceof ApiError
                ? query.error.message
                : 'Something went wrong while loading the task.'
            }
            action={
              <Button variant="secondary" onClick={() => query.refetch()}>
                Try again
              </Button>
            }
          />
        )
      ) : todo ? (
        <article className={styles.detail}>
          <div className={styles.topBar}>
            <BackLink />
            <Button
              variant={todo.completed ? 'secondary' : 'accent'}
              onClick={handleToggle}
              loading={updateMutation.isPending}
            >
              {todo.completed ? 'Mark active' : 'Mark complete'}
            </Button>
          </div>

          <div className={styles.headingRow}>
            <h1 className={styles.title}>{todo.title}</h1>
            <div className={styles.metaChips}>
              <PriorityBadge priority={todo.priority} />
              <span className={`${styles.statusChip} ${todo.completed ? styles.completed : styles.active}`}>
                {todo.completed ? 'Completed' : 'Active'}
              </span>
            </div>
          </div>

          <dl className={styles.timestamps}>
            <div>
              <dt>Created</dt>
              <dd>{formatDateTime(todo.createdAt)}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{formatDateTime(todo.updatedAt)}</dd>
            </div>
          </dl>

          <section aria-label="Edit task" className={styles.formSection}>
            <h2 className={styles.sectionTitle}>Edit task</h2>
            <TodoForm
              idPrefix="detail"
              initial={formInitial!}
              submitLabel="Save changes"
              submitVariant="accent"
              pending={updateMutation.isPending}
              serverFieldErrors={serverFieldErrors}
              showReset
              onSubmit={handleSave}
            />
          </section>

          <section aria-label="Danger zone" className={styles.danger}>
            <div>
              <h2 className={styles.dangerTitle}>Delete this task</h2>
              <p className={styles.dangerText}>
                Permanently removes this task. This action cannot be undone.
              </p>
            </div>
            <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
              Delete task
            </Button>
          </section>
        </article>
      ) : null}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete task?"
        message={
          todo ? `"${todo.title}" will be permanently deleted. This cannot be undone.` : ''
        }
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </Shell>
  );
}

function toInitial(todo: Todo): TodoFormInitial {
  return {
    title: todo.title,
    description: todo.description ?? '',
    priority: todo.priority,
    dueDate: todo.dueDate ?? '',
    tags: todo.tags,
  };
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <header className="app-bar">
        <div className="app-bar__inner">
          <span className="app-bar__title">Ziptrrip Todo</span>
          <span className="app-bar__tagline">Task details</span>
        </div>
      </header>
      <main className="page page--detail">{children}</main>
    </div>
  );
}

function BackButton() {
  return (
    <Button variant="secondary" onClick={() => window.location.assign('/index.html')}>
      <ArrowLeft size={16} aria-hidden="true" />
      Back to all tasks
    </Button>
  );
}
