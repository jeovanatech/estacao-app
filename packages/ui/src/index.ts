/** Formatação padrão pt-BR, BRL e fuso America/Fortaleza para toda a interface. */
export const LOCALE = 'pt-BR';
export const TIME_ZONE = 'America/Fortaleza';

const percent = new Intl.NumberFormat(LOCALE, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dateTime = new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, dateStyle: 'short', timeStyle: 'short' });

export function formatPercent(value: number | null): string {
  return value === null ? 'Informação insuficiente' : percent.format(value);
}

/** Diferença em pontos percentuais, com sinal: "+3,4 p.p." */
export function formatPercentagePoints(value: number | null): string {
  if (value === null) return 'Informação insuficiente';
  const pp = (value * 100).toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: 'always' });
  return `${pp} p.p.`;
}

export function formatDateTime(instant: Date): string {
  return dateTime.format(instant);
}
