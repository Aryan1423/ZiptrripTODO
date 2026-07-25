import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { todoFormSchema, type TodoFormValues } from '../validation/todo.ts';
import type { Priority } from '../types/todo.ts';
import { SelectField, TextArea, TextField } from './fields.tsx';
import { TagInput } from './TagInput.tsx';
import { Button } from './Button.tsx';
import styles from './TodoForm.module.css';

export type TodoFormInitial = {
  title: string;
  description: string;
  priority: Priority;
  dueDate: string;
  tags: string[];
};

type TodoFormProps = {
  initial: TodoFormInitial;
  submitLabel: string;
  submitVariant?: 'primary' | 'accent';
  pending?: boolean;
  serverFieldErrors?: Record<string, string>;
  showReset?: boolean;
  idPrefix: string;
  onSubmit: (values: TodoFormValues) => void;
};

export function TodoForm({
  initial,
  submitLabel,
  submitVariant = 'accent',
  pending = false,
  serverFieldErrors,
  showReset = false,
  idPrefix,
  onSubmit,
}: TodoFormProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<TodoFormValues>({
    resolver: zodResolver(todoFormSchema),
    defaultValues: initial,
    mode: 'onBlur',
  });

  useEffect(() => {
    reset(initial);
  }, [initial, reset]);

  useEffect(() => {
    if (!serverFieldErrors) return;
    for (const [field, message] of Object.entries(serverFieldErrors)) {
      if (field === 'title' || field === 'description' || field === 'priority' || field === 'dueDate') {
        setError(field, { type: 'server', message });
      }
    }
  }, [serverFieldErrors, setError]);

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        label="Title"
        required
        id={`${idPrefix}-title`}
        error={errors.title?.message}
        {...register('title')}
      />
      <TextArea
        label="Description"
        id={`${idPrefix}-description`}
        error={errors.description?.message}
        {...register('description')}
      />
      <div className={styles.row}>
        <SelectField
          label="Priority"
          id={`${idPrefix}-priority`}
          error={errors.priority?.message}
          {...register('priority')}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </SelectField>
        <TextField
          label="Due date"
          type="date"
          id={`${idPrefix}-dueDate`}
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />
      </div>
      <Controller
        control={control}
        name="tags"
        render={({ field }) => (
          <TagInput
            label="Tags"
            hint="Press Enter or comma to add. Duplicates are removed."
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <div className={styles.actions}>
        {showReset && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => reset(initial)}
            disabled={pending || !isDirty}
          >
            Reset
          </Button>
        )}
        <Button type="submit" variant={submitVariant} loading={pending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
