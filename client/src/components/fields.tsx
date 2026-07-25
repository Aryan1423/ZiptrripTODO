import { forwardRef, useId } from 'react';
import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  ReactNode,
} from 'react';
import styles from './fields.module.css';

type BaseProps = {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
};

function Wrapper({
  id,
  label,
  required,
  error,
  hint,
  children,
}: BaseProps & { id: string; children: ReactNode }) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span className={styles.required}> (required)</span>}
      </label>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = BaseProps & InputHTMLAttributes<HTMLInputElement>;

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, required, error, hint, id, ...rest },
  ref
) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <Wrapper id={fieldId} label={label} required={required} error={error} hint={hint}>
      <input
        ref={ref}
        id={fieldId}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [error ? `${fieldId}-error` : null, hint ? `${fieldId}-hint` : null]
            .filter(Boolean)
            .join(' ') || undefined
        }
        {...rest}
      />
    </Wrapper>
  );
});

type TextAreaProps = BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>;

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, required, error, hint, id, ...rest },
  ref
) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <Wrapper id={fieldId} label={label} required={required} error={error} hint={hint}>
      <textarea
        ref={ref}
        id={fieldId}
        className={styles.textarea}
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [error ? `${fieldId}-error` : null, hint ? `${fieldId}-hint` : null]
            .filter(Boolean)
            .join(' ') || undefined
        }
        {...rest}
      />
    </Wrapper>
  );
});

type SelectFieldProps = BaseProps &
  SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode };

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { label, required, error, hint, id, children, ...rest },
  ref
) {
  const generated = useId();
  const fieldId = id ?? generated;
  return (
    <Wrapper id={fieldId} label={label} required={required} error={error} hint={hint}>
      <select ref={ref} id={fieldId} className={styles.select} {...rest}>
        {children}
      </select>
    </Wrapper>
  );
});
