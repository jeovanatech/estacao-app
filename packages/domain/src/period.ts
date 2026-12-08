import { addDays, localDate, type LocalDate } from './time';

/** Intervalo de datas locais, início inclusivo e fim exclusivo. */
export interface Period {
  start: LocalDate;
  end: LocalDate;
}

export type PeriodPreset = 'hoje' | 'semana' | 'mes' | 'trimestre' | 'semestre' | 'ano';

export const PERIOD_LABEL: Record<PeriodPreset | 'personalizado', string> = {
  hoje: 'Hoje',
  semana: 'Semana',
  mes: 'Mês',
  trimestre: 'Trimestre',
  semestre: 'Semestre',
  ano: 'Ano',
  personalizado: 'Período personalizado',
};

function ymd(y: number, m: number, d = 1): LocalDate {
  // m é 1..12 e pode transbordar para o ano seguinte
  const date = new Date(Date.UTC(y, m - 1, d));
  return localDate(date.toISOString().slice(0, 10));
}

function parts(date: LocalDate): { y: number; m: number; d: number } {
  const [y, m, d] = date.split('-').map(Number);
  return { y: y!, m: m!, d: d! };
}

/** Período corrente que contém `today`. Semana começa na segunda-feira. */
export function presetPeriod(preset: PeriodPreset, today: LocalDate): Period {
  const { y, m } = parts(today);
  switch (preset) {
    case 'hoje':
      return { start: today, end: addDays(today, 1) };
    case 'semana': {
      const dow = new Date(`${today}T00:00:00Z`).getUTCDay();
      const start = addDays(today, -((dow + 6) % 7));
      return { start, end: addDays(start, 7) };
    }
    case 'mes':
      return { start: ymd(y, m), end: ymd(y, m + 1) };
    case 'trimestre': {
      const q = Math.floor((m - 1) / 3) * 3 + 1;
      return { start: ymd(y, q), end: ymd(y, q + 3) };
    }
    case 'semestre': {
      const s = m <= 6 ? 1 : 7;
      return { start: ymd(y, s), end: ymd(y, s + 6) };
    }
    case 'ano':
      return { start: ymd(y, 1), end: ymd(y + 1, 1) };
  }
}

/** Período imediatamente anterior, de mesma duração em meses ou dias. */
export function previousPeriod(period: Period): Period {
  const a = parts(period.start);
  const b = parts(period.end);
  if (a.d === 1 && b.d === 1) {
    const months = (b.y - a.y) * 12 + (b.m - a.m);
    return { start: ymd(a.y, a.m - months), end: period.start };
  }
  const days = Math.round((Date.parse(`${period.end}T00:00:00Z`) - Date.parse(`${period.start}T00:00:00Z`)) / 86_400_000);
  return { start: addDays(period.start, -days), end: period.start };
}

/** Mesmo período no ano anterior. */
export function samePeriodLastYear(period: Period): Period {
  const a = parts(period.start);
  const b = parts(period.end);
  return { start: ymd(a.y - 1, a.m, a.d), end: ymd(b.y - 1, b.m, b.d) };
}

export function contains(period: Period, date: LocalDate): boolean {
  return date >= period.start && date < period.end;
}

/** Lista os meses (como períodos) cobertos por um intervalo. */
export function monthsIn(period: Period): Period[] {
  const out: Period[] = [];
  let { y, m } = parts(period.start);
  let cursor = ymd(y, m);
  while (cursor < period.end) {
    const next = ymd(y, m + 1);
    out.push({ start: cursor, end: next });
    ({ y, m } = parts(next));
    cursor = next;
  }
  return out;
}
