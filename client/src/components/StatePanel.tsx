import type { ReactNode } from 'react';
import styles from './StatePanel.module.css';

type StatePanelProps = {
  icon?: ReactNode;
  title: string;
  message?: string;
  action?: ReactNode;
  tone?: 'default' | 'error';
};

export function StatePanel({ icon, title, message, action, tone = 'default' }: StatePanelProps) {
  return (
    <div className={`${styles.panel} ${tone === 'error' ? styles.error : ''}`} role="group">
      {icon && <div className={styles.icon} aria-hidden="true">{icon}</div>}
      <h2 className={styles.title}>{title}</h2>
      {message && <p className={styles.message}>{message}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
