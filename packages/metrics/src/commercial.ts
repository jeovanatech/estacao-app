import { contains, unitsInScope, type Period, type Sale, type Scope } from '@estacao/domain';
import { ratio, type Ratio } from './ratio';

export function revenue(sales: readonly Sale[], scope: Scope, period: Period): number {
  const units = new Set(unitsInScope(scope));
  let total = 0;
  for (const s of sales) if (!s.cancelled && units.has(s.unit) && contains(period, s.date)) total += s.total;
  return total;
}

/** Ticket médio do restaurante = faturamento ÷ número de contas fechadas. */
export function restaurantAverageTicket(sales: readonly Sale[], period: Period): Ratio {
  let total = 0;
  let count = 0;
  for (const s of sales) {
    if (s.unit === 'restaurante' && !s.cancelled && contains(period, s.date)) {
      total += s.total;
      count += 1;
    }
  }
  return ratio(total, count);
}

/** Margem operacional = (receita − despesas) ÷ receita. */
export function operatingMargin(revenueCents: number, expensesCents: number): Ratio {
  return ratio(revenueCents - expensesCents, revenueCents);
}

/**
 * Taxa de recorrência = clientes identificados no período que já tinham comprado antes
 * ÷ clientes identificados no período.
 */
export function recurrenceRate(sales: readonly Sale[], scope: Scope, period: Period): Ratio {
  const units = new Set(unitsInScope(scope));
  const before = new Set<string>();
  const during = new Set<string>();
  for (const s of sales) {
    if (s.cancelled || !s.customerSourceId || !units.has(s.unit)) continue;
    if (s.date < period.start) before.add(s.customerSourceId);
    else if (contains(period, s.date)) during.add(s.customerSourceId);
  }
  let returning = 0;
  for (const c of during) if (before.has(c)) returning += 1;
  return ratio(returning, during.size);
}
