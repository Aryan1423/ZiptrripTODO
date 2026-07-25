import styles from './Skeleton.module.css';

export function TodoListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul className={styles.list} aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className={styles.row}>
          <span className={styles.check} />
          <span className={styles.lines}>
            <span className={styles.lineTitle} />
            <span className={styles.lineSub} />
          </span>
          <span className={styles.chip} />
        </li>
      ))}
    </ul>
  );
}

export function DetailSkeleton() {
  return (
    <div className={styles.form} aria-hidden="true">
      <span className={styles.blockTitle} />
      <span className={styles.block} />
      <span className={styles.blockTall} />
      <span className={styles.block} />
    </div>
  );
}
