import { Router } from 'express';
import type { TodoRepository } from './storage.ts';
import { ApiError, zodToFields } from './errors.ts';
import {
  createTodoSchema,
  idSchema,
  listQuerySchema,
  updateTodoSchema,
} from './validation.ts';

function parseId(raw: string): string {
  const result = idSchema.safeParse(raw);
  if (!result.success) {
    throw ApiError.badRequest('The todo id is malformed.', { id: 'Invalid todo id.' });
  }
  return result.data;
}

export function createTodosRouter(repo: TodoRepository): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const parsed = listQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw ApiError.badRequest('Invalid query parameters.', zodToFields(parsed.error));
    }
    const items = repo.list(parsed.data);
    res.status(200).json({ data: { items, counts: repo.counts() } });
  });

  router.post('/', (req, res) => {
    const parsed = createTodoSchema.safeParse(req.body);
    if (!parsed.success) {
      throw ApiError.badRequest('The request contains invalid data.', zodToFields(parsed.error));
    }
    const created = repo.create(parsed.data);
    res.status(201).json({ data: created });
  });

  router.post('/clear-completed', (_req, res) => {
    const removed = repo.removeCompleted();
    res.status(200).json({ data: { removed } });
  });

  router.get('/:id', (req, res) => {
    const id = parseId(req.params.id);
    const todo = repo.getById(id);
    if (!todo) throw ApiError.notFound();
    res.status(200).json({ data: todo });
  });

  router.patch('/:id', (req, res) => {
    const id = parseId(req.params.id);
    const parsed = updateTodoSchema.safeParse(req.body);
    if (!parsed.success) {
      throw ApiError.badRequest('The request contains invalid data.', zodToFields(parsed.error));
    }
    const updated = repo.update(id, parsed.data);
    if (!updated) throw ApiError.notFound();
    res.status(200).json({ data: updated });
  });

  router.delete('/:id', (req, res) => {
    const id = parseId(req.params.id);
    const removed = repo.remove(id);
    if (!removed) throw ApiError.notFound();
    res.status(204).send();
  });

  return router;
}
