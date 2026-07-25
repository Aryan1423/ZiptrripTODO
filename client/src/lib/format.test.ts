import { describe, expect, it } from 'vitest';
import { formatDate, isOverdue } from './format.ts';
import { isValidId } from '../validation/todo.ts';

describe('formatDate', () => {
  it('returns empty string for null', () => {
    expect(formatDate(null)).toBe('');
  });

  it('formats a valid ISO date', () => {
    expect(formatDate('2026-03-04')).toContain('2026');
  });
});

describe('isOverdue', () => {
  it('is false when there is no due date', () => {
    expect(isOverdue(null, false)).toBe(false);
  });

  it('is false when the todo is completed', () => {
    expect(isOverdue('2000-01-01', true)).toBe(false);
  });

  it('is true for a past due date on an active todo', () => {
    expect(isOverdue('2000-01-01', false)).toBe(true);
  });

  it('is false for a far-future due date', () => {
    expect(isOverdue('2999-01-01', false)).toBe(false);
  });
});

describe('isValidId', () => {
  it('accepts a UUID v4', () => {
    expect(isValidId('11111111-1111-4111-8111-111111111111')).toBe(true);
  });

  it('rejects malformed ids', () => {
    expect(isValidId('not-a-uuid')).toBe(false);
    expect(isValidId('')).toBe(false);
    expect(isValidId(null)).toBe(false);
  });
});
