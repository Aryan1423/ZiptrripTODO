import { useId } from 'react';
import { ArrowDownUp, Search } from 'lucide-react';
import type { ListParams, SortField, SortOrder, StatusFilter } from '../types/todo.ts';
import styles from './Toolbar.module.css';

type ToolbarProps = {
  params: ListParams;
  onChange: (patch: Partial<ListParams>) => void;
};

const STATUSES: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

const SORTS: { value: SortField; label: string }[] = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
];

export function Toolbar({ params, onChange }: ToolbarProps) {
  const searchId = useId();
  const sortId = useId();

  return (
    <div className={styles.toolbar}>
      <div className={styles.search}>
        <label htmlFor={searchId} className="sr-only">
          Search tasks
        </label>
        <Search className={styles.searchIcon} size={16} aria-hidden="true" />
        <input
          id={searchId}
          type="search"
          className={styles.searchInput}
          placeholder="Search tasks…"
          value={params.q}
          onChange={(e) => onChange({ q: e.target.value })}
        />
      </div>

      <div
        className={styles.segmented}
        role="radiogroup"
        aria-label="Filter by status"
      >
        {STATUSES.map((status) => (
          <button
            key={status.value}
            type="button"
            role="radio"
            aria-checked={params.status === status.value}
            className={`${styles.segment} ${
              params.status === status.value ? styles.segmentActive : ''
            }`}
            onClick={() => onChange({ status: status.value })}
          >
            {status.label}
          </button>
        ))}
      </div>

      <div className={styles.sort}>
        <label htmlFor={sortId} className="sr-only">
          Sort by
        </label>
        <select
          id={sortId}
          className={styles.select}
          value={params.sort}
          onChange={(e) => onChange({ sort: e.target.value as SortField })}
        >
          {SORTS.map((sort) => (
            <option key={sort.value} value={sort.value}>
              Sort: {sort.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={styles.orderButton}
          aria-label={`Order ${params.order === 'asc' ? 'ascending' : 'descending'} — click to toggle`}
          title={`Order: ${params.order === 'asc' ? 'Ascending' : 'Descending'}`}
          onClick={() =>
            onChange({ order: (params.order === 'asc' ? 'desc' : 'asc') as SortOrder })
          }
        >
          <ArrowDownUp size={16} aria-hidden="true" />
          {params.order === 'asc' ? 'Asc' : 'Desc'}
        </button>
      </div>
    </div>
  );
}
