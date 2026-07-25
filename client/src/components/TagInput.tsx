import { useId, useState } from 'react';
import { X } from 'lucide-react';
import styles from './TagInput.module.css';

type TagInputProps = {
  label: string;
  value: string[];
  onChange: (tags: string[]) => void;
  hint?: string;
};

const MAX_TAGS = 20;
const MAX_LEN = 30;

export function TagInput({ label, value, onChange, hint }: TagInputProps) {
  const [draft, setDraft] = useState('');
  const id = useId();
  const hintId = `${id}-hint`;

  function addTag(raw: string) {
    const tag = raw.trim().slice(0, MAX_LEN);
    if (!tag) return;
    const exists = value.some((t) => t.toLowerCase() === tag.toLowerCase());
    if (exists || value.length >= MAX_TAGS) {
      setDraft('');
      return;
    }
    onChange([...value, tag]);
    setDraft('');
  }

  function removeTag(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {value.length > 0 && (
        <ul className={styles.tags}>
          {value.map((tag, index) => (
            <li key={`${tag}-${index}`} className={styles.tag}>
              <span>{tag}</span>
              <button
                type="button"
                className={styles.remove}
                aria-label={`Remove tag ${tag}`}
                onClick={() => removeTag(index)}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        id={id}
        className={styles.input}
        value={draft}
        aria-describedby={hint ? hintId : undefined}
        placeholder="Add a tag and press Enter"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addTag(draft);
          } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
            removeTag(value.length - 1);
          }
        }}
        onBlur={() => addTag(draft)}
      />
    </div>
  );
}
