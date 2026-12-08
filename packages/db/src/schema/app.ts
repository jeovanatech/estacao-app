import { boolean, date, integer, jsonb, numeric, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { businessUnit, id, money, scope, timestamps } from './_shared';

/** Dados criados e configurados no próprio Estação App. */

export const role = pgEnum('role_key', ['proprietario', 'gestor', 'financeiro', 'recepcao']);

export const appUser = pgTable('app_user', {
  id: id(),
  email: text().notNull().unique(),
  name: text().notNull(),
  role: role().notNull(),
  active: boolean().notNull().default(true),
  ...timestamps,
});

/** Metas por indicador, escopo e período. Histórico preservado: nunca sobrescrever. */
export const goal = pgTable('goal', {
  id: id(),
  metricKey: text().notNull(),
  scope: scope().notNull(),
  validFrom: date().notNull(),
  validUntil: date(),
  /** Percentuais como fração (0.30 = 30%); valores monetários em centavos. */
  target: numeric({ precision: 18, scale: 6 }).notNull(),
  createdBy: uuid().references(() => appUser.id),
  ...timestamps,
});

/** Quais categorias de pagamento entram no CMV gerencial, por unidade. */
export const cmvCategoryRule = pgTable('cmv_category_rule', {
  id: id(),
  unit: businessUnit().notNull(),
  categoryCode: text().notNull(),
  eligible: boolean().notNull(),
  ...timestamps,
}, (t) => [uniqueIndex().on(t.unit, t.categoryCode)]);

/** Complementos do cliente que não existem no HITS. */
export const customerConsent = pgTable('customer_consent', {
  id: id(),
  customerSourceId: text().notNull(),
  channel: text().notNull(),
  granted: boolean().notNull(),
  recordedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const customerPreference = pgTable('customer_preference', {
  id: id(),
  customerSourceId: text().notNull(),
  kind: text().notNull(),
  value: text().notNull(),
  ...timestamps,
});

/** Resultado calculado. Guarda numerador e denominador para permitir agregações corretas. */
export const metricSnapshot = pgTable('metric_snapshot', {
  id: id(),
  metricKey: text().notNull(),
  scope: scope().notNull(),
  periodStart: date().notNull(),
  periodEnd: date().notNull(),
  numerator: numeric({ precision: 20, scale: 4 }).notNull(),
  denominator: numeric({ precision: 20, scale: 4 }).notNull(),
  value: numeric({ precision: 20, scale: 6 }),
  ruleVersion: text().notNull(),
  /** true quando calculado sobre dados simulados. */
  simulated: boolean().notNull(),
  computedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('metric_snapshot_unq').on(t.metricKey, t.scope, t.periodStart, t.periodEnd, t.simulated)]);

export const alertLevel = pgEnum('alert_level', ['critico', 'atencao', 'oportunidade', 'informativo']);
export const alertStatus = pgEnum('alert_status', ['novo', 'em_analise', 'em_acao', 'resolvido', 'descartado']);

export const alert = pgTable('alert', {
  id: id(),
  /** regra + escopo + entidade + período: impede alertas duplicados. */
  dedupeKey: text().notNull().unique(),
  ruleKey: text().notNull(),
  level: alertLevel().notNull(),
  title: text().notNull(),
  description: text().notNull(),
  category: text().notNull(),
  scope: scope().notNull(),
  metricKey: text(),
  evidence: jsonb().notNull(),
  possibleCause: text(),
  estimatedImpact: money(),
  recommendation: text(),
  status: alertStatus().notNull().default('novo'),
  ownerId: uuid().references(() => appUser.id),
  firstSeenAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  simulated: boolean().notNull(),
});

/** Cada nova detecção de um alerta já existente. */
export const alertOccurrence = pgTable('alert_occurrence', {
  id: id(),
  alertId: uuid().notNull().references(() => alert.id),
  detectedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  evidence: jsonb().notNull(),
});

export const actionStatus = pgEnum('action_status', ['pendente', 'em_execucao', 'concluida', 'cancelada']);
export const resultStatus = pgEnum('result_status', ['em_medicao', 'atingido', 'parcial', 'nao_atingido']);

/** Planos de ação: execução e resultado são medidos separadamente. */
export const actionPlan = pgTable('action_plan', {
  id: id(),
  title: text().notNull(),
  description: text(),
  scope: scope().notNull(),
  alertId: uuid().references(() => alert.id),
  ownerId: uuid().references(() => appUser.id),
  dueOn: date(),
  status: actionStatus().notNull().default('pendente'),
  executionProgress: integer().notNull().default(0),
  metricKey: text(),
  baselineValue: numeric({ precision: 20, scale: 6 }),
  targetValue: numeric({ precision: 20, scale: 6 }),
  resultStatus: resultStatus().notNull().default('em_medicao'),
  ...timestamps,
});

export const actionPlanUpdate = pgTable('action_plan_update', {
  id: id(),
  actionPlanId: uuid().notNull().references(() => actionPlan.id),
  authorId: uuid().references(() => appUser.id),
  note: text().notNull(),
  executionProgress: integer(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** Resumo inteligente: fatos, hipóteses, recomendações e lacunas, sempre separados. */
export const insightSummary = pgTable('insight_summary', {
  id: id(),
  scope: scope().notNull(),
  periodStart: date().notNull(),
  periodEnd: date().notNull(),
  facts: jsonb().notNull(),
  hypotheses: jsonb().notNull(),
  recommendations: jsonb().notNull(),
  insufficientInformation: jsonb().notNull(),
  generator: text().notNull(), // 'regras' ou o modelo de IA usado
  simulated: boolean().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** Quem alterou o quê, e quando. */
export const auditLog = pgTable('audit_log', {
  id: id(),
  actorId: uuid().references(() => appUser.id),
  action: text().notNull(),
  entity: text().notNull(),
  entityId: text(),
  before: jsonb(),
  after: jsonb(),
  at: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
