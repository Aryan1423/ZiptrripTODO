import { createTodoRepository } from './storage.ts';
import { openDatabase, resolveDatabasePath } from './db.ts';
import { createTodoSchema } from './validation.ts';

try {
  process.loadEnvFile(new URL('../../.env', import.meta.url));
} catch {
}

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const samples = [
  {
    title: 'Prepare interview questions for Ziptrrip candidate',
    description: 'Draft 6 questions covering React, Node and system design.',
    priority: 'high' as const,
    dueDate: daysFromNow(1),
    tags: ['work', 'hiring'],
  },
  {
    title: 'Review pull request #482',
    description: 'Check the SQLite migration and error handling.',
    priority: 'medium' as const,
    dueDate: daysFromNow(-1),
    tags: ['work', 'code-review'],
  },
  {
    title: 'Book dentist appointment',
    description: null,
    priority: 'low' as const,
    dueDate: daysFromNow(10),
    tags: ['personal'],
  },
  {
    title: 'Write weekly status update',
    description: 'Summarise progress on the todo app assessment.',
    priority: 'medium' as const,
    dueDate: null,
    tags: ['work'],
    completed: true,
  },
  {
    title: 'Buy groceries',
    description: 'Milk, eggs, coffee, spinach.',
    priority: 'low' as const,
    dueDate: daysFromNow(2),
    tags: ['personal', 'errand'],
  },
];

const db = openDatabase(resolveDatabasePath());
const repo = createTodoRepository(db);

const existing = repo.counts().total;
if (existing > 0) {
  console.log(`Database already has ${existing} todos — skipping seed.`);
  console.log('Delete the database file (see .env DATABASE_PATH) to reseed.');
} else {
  for (const sample of samples) {
    const parsed = createTodoSchema.parse(sample);
    repo.create(parsed);
  }
  console.log(`Seeded ${samples.length} todos.`);
}

db.close();
