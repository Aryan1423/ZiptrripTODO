import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import styles from './IconButton.module.css';

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  loading?: boolean;
  tone?: 'default' | 'destructive';
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, loading, tone = 'default', children, disabled, className, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={`${styles.iconButton} ${tone === 'destructive' ? styles.destructive : ''} ${
        className ?? ''
      }`}
      {...rest}
    >
      {loading ? <Loader2 className={styles.spinner} size={18} aria-hidden="true" /> : children}
    </button>
  );
});
