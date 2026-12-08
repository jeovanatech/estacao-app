import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export { schema };

/** Conexão com o banco. A URL vem somente de variável de ambiente do servidor. */
export function createDb(url = process.env.DATABASE_URL) {
  if (!url) throw new Error('DATABASE_URL não configurada.');
  const client = postgres(url, { prepare: false });
  return drizzle(client, { schema, casing: 'snake_case' });
}
export type Db = ReturnType<typeof createDb>;
