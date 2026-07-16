import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
});

export const profiles = sqliteTable('profiles', {
  userId: text('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  monthlyIncome: real('monthly_income').notNull().default(0),
  expenses: real('expenses').notNull().default(0),
  existingEmis: real('existing_emis').notNull().default(0),
  savings: real('savings').notNull().default(0),
  dependents: integer('dependents').notNull().default(0),
  preferredLanguage: text('preferred_language').notNull().default('en'),
});

export const loans = sqliteTable('loans', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  content: text('content').notNull(),
  riskScore: real('risk_score').notNull().default(0),
  category: text('category').notNull().default('SAFE'), // SAFE, MODERATE, PREDATORY
  keyTerms: text('key_terms').notNull(), // JSON string representing extracted key terms
  flaggedClauses: text('flagged_clauses').notNull(), // JSON string representing flagged clauses and alerts
  analyzedAt: text('analyzed_at').notNull(),
});
