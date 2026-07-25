import type { Priority } from '../types/todo.ts';
import styles from './PriorityBadge.module.css';

const LABEL: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`${styles.badge} ${styles[priority]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {LABEL[priority]}
      <span className="sr-only"> priority</span>
    </span>
  );
}
