export type Priority = 'low' | 'medium' | 'high';

export type Todo = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export type StatusFilter = 'all' | 'active' | 'completed';
export type SortField = 'createdAt' | 'dueDate' | 'priority' | 'title';
export type SortOrder = 'asc' | 'desc';

export type TodoCounts = {
  total: number;
  active: number;
  completed: number;
  overdue: number;
};

export type ListParams = {
  q: string;
  status: StatusFilter;
  sort: SortField;
  order: SortOrder;
};

export type ListResult = {
  items: Todo[];
  counts: TodoCounts;
};
