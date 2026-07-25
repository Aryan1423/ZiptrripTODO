import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import styles from './Button.module.css';

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'destructive' | 'destructive-solid';
type Size = 'sm' | 'md';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

const variantClass: Record<Variant, string> = {
  primary: styles.primary,
  accent: styles.accent,
  secondary: styles.secondary,
  ghost: styles.ghost,
  destructive: styles.destructive,
  'destructive-solid': styles.destructiveSolid,
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', loading = false, disabled, children, className, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      className={`${styles.button} ${variantClass[variant]} ${
        size === 'sm' ? styles.sm : styles.md
      } ${className ?? ''}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 className={styles.spinner} size={16} aria-hidden="true" />}
      {children}
    </button>
  );
});
