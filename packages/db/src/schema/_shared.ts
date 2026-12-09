import { bigint, pgEnum, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const sourceSystem = pgEnum('source_system', ['mock', 'hits_mcp', 'hits_api', 'hits_file', 'hits_browser', 'app']);
export const businessUnit = pgEnum('business_unit_key', ['pousada', 'restaurante']);
export const scope = pgEnum('scope', ['geral', 'pousada', 'restaurante']);

/** Valores em centavos de real. */
export const money = (name?: string) => (name ? bigint(name, { mode: 'number' }) : bigint({ mode: 'number' }));

/**
 * Campos de rastreio de todo registro vindo de fonte externa.
 * A unicidade (source_system, source_id) impede duplicidade.
 */
export const trace = {
  sourceSystem: sourceSystem().notNull(),
  sourceId: text().notNull(),
  sourceUpdatedAt: timestamp({ withTimezone: true }),
  ingestedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  syncRunId: uuid(),
  checksum: text(),
};

export const id = () => uuid().primaryKey().defaultRandom();
export const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
};
