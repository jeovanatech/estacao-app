import { integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { businessUnit, id, sourceSystem } from './_shared';

export const syncStatus = pgEnum('sync_status', ['em_andamento', 'sucesso', 'parcial', 'falha']);

/** Cada execução de sincronização. */
export const syncRun = pgTable('sync_run', {
  id: id(),
  sourceSystem: sourceSystem().notNull(),
  /** Operação sincronizada. Cada operação pode ter fonte e horário próprios. */
  unit: businessUnit(),
  category: text().notNull(),
  status: syncStatus().notNull().default('em_andamento'),
  startedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp({ withTimezone: true }),
  attempt: integer().notNull().default(1),
  received: integer().notNull().default(0),
  inserted: integer().notNull().default(0),
  updated: integer().notNull().default(0),
  rejected: integer().notNull().default(0),
  error: text(),
});

/** Registro bruto exatamente como chegou da origem. */
export const rawRecord = pgTable('raw_record', {
  id: id(),
  syncRunId: uuid().notNull().references(() => syncRun.id),
  category: text().notNull(),
  sourceId: text(),
  payload: jsonb().notNull(),
  receivedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const rejectedRecord = pgTable('rejected_record', {
  id: id(),
  syncRunId: uuid().notNull().references(() => syncRun.id),
  category: text().notNull(),
  payload: jsonb().notNull(),
  reason: text().notNull(),
});

export const importFile = pgTable('import_file', {
  id: id(),
  syncRunId: uuid().references(() => syncRun.id),
  fileName: text().notNull(),
  /** Impede reimportar o mesmo arquivo. */
  sha256: text().notNull().unique(),
  reportType: text().notNull(),
  uploadedBy: uuid(),
  uploadedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const columnMapping = pgTable('column_mapping', {
  id: id(),
  reportType: text().notNull().unique(),
  mapping: jsonb().notNull(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const integrationLog = pgTable('integration_log', {
  id: id(),
  syncRunId: uuid().references(() => syncRun.id),
  level: text().notNull(),
  message: text().notNull(),
  context: jsonb(),
  at: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
