import { boolean, date, index, integer, pgEnum, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { businessUnit, id, money, trace } from './_shared';

/** Dados operacionais vindos do HITS (somente leitura na origem). */

export const room = pgTable('room', {
  id: id(), ...trace,
  code: text().notNull(),
  roomType: text().notNull(),
  active: boolean().notNull().default(true),
}, (t) => [uniqueIndex().on(t.sourceSystem, t.sourceId)]);

export const reservationStatus = pgEnum('reservation_status', ['confirmada', 'hospedado', 'finalizada', 'cancelada', 'no_show']);

export const reservation = pgTable('reservation', {
  id: id(), ...trace,
  customerSourceId: text(),
  checkIn: date().notNull(),
  checkOut: date().notNull(),
  status: reservationStatus().notNull(),
  channel: text(),
  createdOn: date().notNull(),
}, (t) => [uniqueIndex().on(t.sourceSystem, t.sourceId), index().on(t.checkIn)]);

/** Uma linha por diária vendida. */
export const stayNight = pgTable('stay_night', {
  id: id(), ...trace,
  reservationSourceId: text().notNull(),
  roomSourceId: text().notNull(),
  date: date().notNull(),
  amount: money().notNull(),
}, (t) => [uniqueIndex().on(t.sourceSystem, t.sourceId), index().on(t.date)]);

/** Conta ou comanda. */
export const sale = pgTable('sale', {
  id: id(), ...trace,
  unit: businessUnit().notNull(),
  date: date().notNull(),
  total: money().notNull(),
  covers: integer(),
  customerSourceId: text(),
  cancelled: boolean().notNull().default(false),
}, (t) => [uniqueIndex().on(t.sourceSystem, t.sourceId), index().on(t.unit, t.date)]);

export const saleItem = pgTable('sale_item', {
  id: id(), ...trace,
  saleSourceId: text().notNull(),
  productSourceId: text(),
  description: text().notNull(),
  quantity: integer().notNull(),
  total: money().notNull(),
}, (t) => [uniqueIndex().on(t.sourceSystem, t.sourceId)]);

export const supplier = pgTable('supplier', {
  id: id(), ...trace,
  name: text().notNull(),
  document: text(),
}, (t) => [uniqueIndex().on(t.sourceSystem, t.sourceId)]);

export const financialCategory = pgTable('financial_category', {
  id: id(), ...trace,
  code: text().notNull(),
  name: text().notNull(),
  parentCode: text(),
}, (t) => [uniqueIndex().on(t.sourceSystem, t.sourceId)]);

/** Pagamentos efetivamente realizados (base do CMV gerencial). */
export const payment = pgTable('payment', {
  id: id(), ...trace,
  unit: businessUnit().notNull(),
  paidOn: date().notNull(),
  amount: money().notNull(),
  categoryCode: text().notNull(),
  supplierSourceId: text(),
  documentNumber: text(),
}, (t) => [uniqueIndex().on(t.sourceSystem, t.sourceId), index().on(t.unit, t.paidOn)]);

export const customer = pgTable('customer', {
  id: id(), ...trace,
  name: text().notNull(),
  birthDate: date(),
  firstSeenOn: date(),
}, (t) => [uniqueIndex().on(t.sourceSystem, t.sourceId)]);
