import { useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import type { Priority, Todo } from '../types/todo.ts';
import { TITLE_MAX } from '../validation/todo.ts';
import { Button } from './Button.tsx';
import { TextArea } from './fields.tsx';
import { TagInput } from './TagInput.tsx';
import styles from './QuickAdd.module.css';

type QuickAddProps = {
  pending: boolean;
  onCreate: (input: Partial<Todo>) => Promise<void>;
};

export function QuickAdd({ pending, onCreate }: QuickAddProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Title is required.');
      titleRef.current?.focus();
      return;
    }
    if (trimmed.length > TITLE_MAX) {
      setError(`Title must be ${TITLE_MAX} characters or fewer.`);
      return;
    }
    setError(null);
    await onCreate({
      title: trimmed,
      priority,
      description: description.trim() || null,
      dueDate: dueDate || null,
      tags,
    });
    setTitle('');
    setDescription('');
    setDueDate('');
    setTags([]);
    setPriority('medium');
    setExpanded(false);
    titleRef.current?.focus();
  }

  return (
    <form className={styles.quickAdd} onSubmit={submit} noValidate>
      <div className={styles.primaryRow}>
        <div className={styles.titleField}>
          <label htmlFor="quickadd-title" className="sr-only">
            Add a task
          </label>
          <input
            id="quickadd-title"
            ref={titleRef}
            className={styles.titleInput}
            placeholder="Add a task…"
            value={title}
            maxLength={TITLE_MAX + 20}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'quickadd-error' : undefined}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
          />
        </div>
        <div className={styles.controls}>
          <label htmlFor="quickadd-priority" className="sr-only">
            Priority
          </label>
          <select
            id="quickadd-priority"
            className={styles.select}
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <Button type="submit" variant="primary" loading={pending}>
            <Plus size={16} aria-hidden="true" />
            Add
          </Button>
        </div>
      </div>

      {error && (
        <p id="quickadd-error" className={styles.error} role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        className={styles.disclosure}
        aria-expanded={expanded}
        aria-controls="quickadd-more"
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        {expanded ? 'Fewer fields' : 'More fields'}
      </button>

      {expanded && (
        <div id="quickadd-more" className={styles.more}>
          <TextArea
            label="Description"
            id="quickadd-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className={styles.moreRow}>
            <div className={styles.dueField}>
              <label htmlFor="quickadd-due" className={styles.dueLabel}>
                Due date
              </label>
              <input
                id="quickadd-due"
                type="date"
                className={styles.select}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
          <TagInput label="Tags" value={tags} onChange={setTags} />
        </div>
      )}
    </form>
  );
}
