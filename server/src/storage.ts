import type { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import type { Todo } from './types.ts';
import type { CreateTodoInput, ListQueryInput, UpdateTodoInput } from './validation.ts';

type Row = {
  id: string;
  title: string;
  description: string | null;
  completed: number;
  priority: string;
  due_date: string | null;
  tags: string;
  created_at: string;
  updated_at: string;
};

function rowToTodo(row: Row): Todo {
  let tags: string[] = [];
  try {
    const parsed = JSON.parse(row.tags);
    if (Array.isArray(parsed)) tags = parsed.filter((t): t is string => typeof t === 'string');
  } catch {
    tags = [];
  }
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    completed: row.completed === 1,
    priority: row.priority as Todo['priority'],
    dueDate: row.due_date,
    tags,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const SORT_COLUMNS: Record<ListQueryInput['sort'], string> = {
  createdAt: 'created_at',
  dueDate: 'due_date',
  priority: "CASE priority WHEN 'high' THEN 3 WHEN 'medium' THEN 2 ELSE 1 END",
  title: 'title COLLATE NOCASE',
};

export function createTodoRepository(db: DatabaseSync) {
  return {
    list(query: ListQueryInput): Todo[] {
      const where: string[] = [];
      const params: Record<string, string> = {};

      if (query.status === 'active') where.push('completed = 0');
      else if (query.status === 'completed') where.push('completed = 1');

      if (query.q) {
        where.push("(title LIKE :q OR IFNULL(description, '') LIKE :q)");
        params.q = `%${query.q}%`;
      }

      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const direction = query.order === 'asc' ? 'ASC' : 'DESC';
      const sortExpr = SORT_COLUMNS[query.sort];
      const nullsClause = query.sort === 'dueDate' ? `(due_date IS NULL) ASC,` : '';
      const orderSql = `ORDER BY ${nullsClause} ${sortExpr} ${direction}, created_at DESC`;

      const rows = db.prepare(`SELECT * FROM todos ${whereSql} ${orderSql}`).all(params) as Row[];
      return rows.map(rowToTodo);
    },

    getById(id: string): Todo | null {
      const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as Row | undefined;
      return row ? rowToTodo(row) : null;
    },

    create(input: CreateTodoInput): Todo {
      const now = new Date().toISOString();
      const id = randomUUID();
      db.prepare(
        `INSERT INTO todos (id, title, description, completed, priority, due_date, tags, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        input.title,
        input.description,
        input.completed ? 1 : 0,
        input.priority,
        input.dueDate,
        JSON.stringify(input.tags),
        now,
        now
      );
      return this.getById(id)!;
    },

    update(id: string, input: UpdateTodoInput): Todo | null {
      const existing = this.getById(id);
      if (!existing) return null;

      const merged: Todo = {
        ...existing,
        ...('title' in input && input.title !== undefined ? { title: input.title } : {}),
        ...('description' in input ? { description: input.description ?? null } : {}),
        ...('completed' in input && input.completed !== undefined
          ? { completed: input.completed }
          : {}),
        ...('priority' in input && input.priority !== undefined
          ? { priority: input.priority }
          : {}),
        ...('dueDate' in input ? { dueDate: input.dueDate ?? null } : {}),
        ...('tags' in input && input.tags !== undefined ? { tags: input.tags } : {}),
        updatedAt: new Date().toISOString(),
      };

      db.prepare(
        `UPDATE todos
            SET title = ?, description = ?, completed = ?, priority = ?,
                due_date = ?, tags = ?, updated_at = ?
          WHERE id = ?`
      ).run(
        merged.title,
        merged.description,
        merged.completed ? 1 : 0,
        merged.priority,
        merged.dueDate,
        JSON.stringify(merged.tags),
        merged.updatedAt,
        id
      );
      return this.getById(id);
    },

    remove(id: string): boolean {
      const result = db.prepare('DELETE FROM todos WHERE id = ?').run(id);
      return result.changes > 0;
    },

    removeCompleted(): number {
      const result = db.prepare('DELETE FROM todos WHERE completed = 1').run();
      return Number(result.changes);
    },

    counts(): { total: number; active: number; completed: number; overdue: number } {
      const today = new Date().toISOString().slice(0, 10);
      const row = db
        .prepare(
          `SELECT
             COUNT(*) AS total,
             SUM(CASE WHEN completed = 0 THEN 1 ELSE 0 END) AS active,
             SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) AS completed,
             SUM(CASE WHEN completed = 0 AND due_date IS NOT NULL AND due_date < :today
                      THEN 1 ELSE 0 END) AS overdue
           FROM todos`
        )
        .get({ today }) as Record<string, number | null>;
      return {
        total: Number(row.total ?? 0),
        active: Number(row.active ?? 0),
        completed: Number(row.completed ?? 0),
        overdue: Number(row.overdue ?? 0),
      };
    },
  };
}

export type TodoRepository = ReturnType<typeof createTodoRepository>;
