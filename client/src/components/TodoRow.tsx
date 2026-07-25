import { ArrowUpRight, CalendarClock, Trash2 } from 'lucide-react';
import type { Todo } from '../types/todo.ts';
import { formatDate, isOverdue } from '../lib/format.ts';
import { PriorityBadge } from './PriorityBadge.tsx';
import { IconButton } from './IconButton.tsx';
import styles from './TodoRow.module.css';

type TodoRowProps = {
  todo: Todo;
  onToggle: (todo: Todo) => void;
  onRequestDelete: (todo: Todo) => void;
  toggling?: boolean;
  deleting?: boolean;
};

export function TodoRow({ todo, onToggle, onRequestDelete, toggling, deleting }: TodoRowProps) {
  const overdue = isOverdue(todo.dueDate, todo.completed);
  const detailHref = `/todo.html?id=${encodeURIComponent(todo.id)}`;

  return (
    <li className={`${styles.row} ${deleting ? styles.busy : ''}`}>
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={todo.completed}
        disabled={toggling || deleting}
        onChange={() => onToggle(todo)}
        aria-label={
          todo.completed ? `Mark "${todo.title}" as active` : `Mark "${todo.title}" as complete`
        }
      />

      <div className={styles.main}>
        <a href={detailHref} className={`${styles.title} ${todo.completed ? styles.done : ''}`}>
          {todo.title}
        </a>
        {todo.description && <p className={styles.description}>{todo.description}</p>}
        {todo.tags.length > 0 && (
          <ul className={styles.tags}>
            {todo.tags.map((tag) => (
              <li key={tag} className={styles.tag}>
                #{tag}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.meta}>
        <PriorityBadge priority={todo.priority} />
        {todo.dueDate && (
          <span className={`${styles.due} ${overdue ? styles.overdue : ''}`}>
            <CalendarClock size={14} aria-hidden="true" />
            {overdue ? `Overdue · ${formatDate(todo.dueDate)}` : formatDate(todo.dueDate)}
          </span>
        )}
      </div>

      <div className={styles.actions}>
        <IconButton
          label={`Open "${todo.title}"`}
          onClick={() => {
            window.location.assign(detailHref);
          }}
        >
          <ArrowUpRight size={18} aria-hidden="true" />
        </IconButton>
        <IconButton
          label={`Delete "${todo.title}"`}
          tone="destructive"
          loading={deleting}
          onClick={() => onRequestDelete(todo)}
        >
          <Trash2 size={18} aria-hidden="true" />
        </IconButton>
      </div>
    </li>
  );
}
