import { z } from 'zod';

export const TITLE_MAX = 200;
export const DESCRIPTION_MAX = 2000;
export const TAG_MAX_LENGTH = 30;
export const TAGS_MAX = 20;

const priority = z.enum(['low', 'medium', 'high']);

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format.')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && value === date.toISOString().slice(0, 10);
  }, 'Due date must be a valid calendar date.');

const title = z
  .string({ required_error: 'Title is required.' })
  .transform((v) => v.trim())
  .pipe(
    z
      .string()
      .min(1, 'Title is required.')
      .max(TITLE_MAX, `Title must be ${TITLE_MAX} characters or fewer.`)
  );

const description = z
  .string()
  .max(DESCRIPTION_MAX, `Description must be ${DESCRIPTION_MAX} characters or fewer.`)
  .transform((v) => v.trim())
  .transform((v) => (v.length === 0 ? null : v))
  .nullable();

const tags = z
  .array(z.string())
  .max(TAGS_MAX * 4, 'Too many tags supplied.')
  .transform((list) => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const raw of list) {
      const tag = raw.trim().slice(0, TAG_MAX_LENGTH);
      if (!tag) continue;
      const key = tag.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(tag);
      if (out.length >= TAGS_MAX) break;
    }
    return out;
  });

export const createTodoSchema = z
  .object({
    title,
    description: description.optional().default(null),
    completed: z.boolean().optional().default(false),
    priority: priority.optional().default('medium'),
    dueDate: isoDate.nullable().optional().default(null),
    tags: tags.optional().default([]),
  })
  .strict('Unknown field in request body.');

export const updateTodoSchema = z
  .object({
    title: title.optional(),
    description: description.optional(),
    completed: z.boolean().optional(),
    priority: priority.optional(),
    dueDate: isoDate.nullable().optional(),
    tags: tags.optional(),
  })
  .strict('Unknown field in request body.')
  .refine((body) => Object.keys(body).length > 0, {
    message: 'Provide at least one field to update.',
  });

export const listQuerySchema = z.object({
  q: z.string().trim().max(200).optional().default(''),
  status: z.enum(['all', 'active', 'completed']).optional().default('all'),
  sort: z.enum(['createdAt', 'dueDate', 'priority', 'title']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const idSchema = z
  .string()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);

export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type ListQueryInput = z.infer<typeof listQuerySchema>;
