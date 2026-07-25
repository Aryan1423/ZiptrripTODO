import { createApp } from './app.ts';
import { createTodoRepository } from './storage.ts';
import { openDatabase, resolveDatabasePath } from './db.ts';

try {
  process.loadEnvFile(new URL('../../.env', import.meta.url));
} catch {
}

const port = Number(process.env.PORT ?? 3001);
const databasePath = resolveDatabasePath();

const db = openDatabase(databasePath);
const repo = createTodoRepository(db);
const app = createApp(repo);

const server = app.listen(port, () => {
  console.log(`Ziptrrip Todo API listening on http://localhost:${port}`);
  console.log(`Database: ${databasePath}`);
});

function shutdown(signal: string) {
  console.log(`\n${signal} received — shutting down.`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
