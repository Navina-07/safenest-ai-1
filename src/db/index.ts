import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';

const client = createClient({
  url: process.env.DATABASE_URL || 'file:local.db',
});

export const db = drizzle(client, { schema });
export * from './schema';
export type DbType = typeof db;
export type UserType = typeof schema.users.$inferSelect;
export type ProfileType = typeof schema.profiles.$inferSelect;
export type LoanType = typeof schema.loans.$inferSelect;
