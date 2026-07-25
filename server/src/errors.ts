import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export type ErrorBody = {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
};

export class ApiError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }

  static notFound(message = 'The requested todo was not found.') {
    return new ApiError(404, 'NOT_FOUND', message);
  }

  static badRequest(message: string, fields?: Record<string, string>) {
    return new ApiError(400, 'VALIDATION_ERROR', message, fields);
  }
}

export function zodToFields(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.join('.') : '_';
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export function notFoundHandler(_req: Request, res: Response) {
  const body: ErrorBody = {
    error: { code: 'NOT_FOUND', message: 'Route not found.' },
  };
  res.status(404).json(body);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    const body: ErrorBody = {
      error: { code: err.code, message: err.message, ...(err.fields ? { fields: err.fields } : {}) },
    };
    res.status(err.status).json(body);
    return;
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'type' in err &&
    (err as { type?: string }).type === 'entity.parse.failed'
  ) {
    const body: ErrorBody = {
      error: { code: 'INVALID_JSON', message: 'Request body is not valid JSON.' },
    };
    res.status(400).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const body: ErrorBody = {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'The request contains invalid data.',
        fields: zodToFields(err),
      },
    };
    res.status(400).json(body);
    return;
  }

  console.error('[unexpected error]', err);
  const body: ErrorBody = {
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' },
  };
  res.status(500).json(body);
}
