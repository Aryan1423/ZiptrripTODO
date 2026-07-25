import type { TodoCounts } from '../types/todo.ts';
import styles from './Counts.module.css';

export function Counts({ counts }: { counts: TodoCounts }) {
  const items = [
    { label: 'Total', value: counts.total, tone: '' },
    { label: 'Active', value: counts.active, tone: '' },
    { label: 'Completed', value: counts.completed, tone: '' },
    { label: 'Overdue', value: counts.overdue, tone: counts.overdue > 0 ? styles.overdue : '' },
  ];
  return (
    <dl className={styles.counts} aria-label="Task summary">
      {items.map((item) => (
        <div key={item.label} className={styles.pill}>
          <dt className={styles.label}>{item.label}</dt>
          <dd className={`${styles.value} ${item.tone}`}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
