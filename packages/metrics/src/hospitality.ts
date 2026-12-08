import { contains, daysBetween, type Period, type Room, type StayNight } from '@estacao/domain';
import { ratio, type Ratio } from './ratio';

/** Indicadores exclusivos da pousada. */

/** Taxa de ocupação = diárias vendidas ÷ diárias disponíveis (quartos ativos × dias). */
export function occupancyRate(nights: readonly StayNight[], rooms: readonly Room[], period: Period): Ratio {
  const sold = nights.filter((n) => contains(period, n.date)).length;
  const available = rooms.filter((r) => r.active).length * daysBetween(period.start, period.end);
  return ratio(sold, available);
}

/** Diária média (ADR) = receita de diárias ÷ diárias vendidas, em centavos. */
export function averageDailyRate(nights: readonly StayNight[], period: Period): Ratio {
  let revenue = 0;
  let count = 0;
  for (const n of nights) {
    if (contains(period, n.date)) {
      revenue += n.amount;
      count += 1;
    }
  }
  return ratio(revenue, count);
}

/** Ocupação por dia da semana (0 = domingo), para o radar comercial. */
export function occupancyByWeekday(nights: readonly StayNight[], rooms: readonly Room[], period: Period): Ratio[] {
  const activeRooms = rooms.filter((r) => r.active).length;
  const sold = Array<number>(7).fill(0);
  const days = Array<number>(7).fill(0);
  for (let i = 0, total = daysBetween(period.start, period.end); i < total; i++) {
    const date = new Date(`${period.start}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + i);
    days[date.getUTCDay()]! += 1;
  }
  for (const n of nights) {
    if (contains(period, n.date)) sold[new Date(`${n.date}T00:00:00Z`).getUTCDay()]! += 1;
  }
  return sold.map((s, i) => ratio(s, days[i]! * activeRooms));
}
