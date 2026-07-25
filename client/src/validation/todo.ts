import { z } from 'zod';

export const TITLE_MAX = 200;
export const DESCRIPTION_MAX = 2000;

export const todoFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(TITLE_MAX, `Title must be ${TITLE_MAX} characters or fewer.`),
  description: z
    .string()
    .max(DESCRIPTION_MAX, `Description must be ${DESCRIPTION_MAX} characters or fewer.`),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z
    .string()
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Enter a valid date.'),
  tags: z.array(z.string()),
});

export type TodoFormValues = z.infer<typeof todoFormSchema>;

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidId(id: string | null | undefined): id is string {
  return typeof id === 'string' && UUID_RE.test(id);
}
