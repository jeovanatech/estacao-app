/**
 * Datas de negócio são tratadas como "dia local" (YYYY-MM-DD) no fuso
 * America/Fortaleza (UTC-3, sem horário de verão). Instantes são guardados em UTC.
 */
export const BUSINESS_TIMEZONE = 'America/Fortaleza';

export type LocalDate = string & { readonly __brand: 'LocalDate' };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function localDate(value: string): LocalDate {
  if (!ISO_DATE.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    throw new Error(`Data inválida: ${value}`);
  }
  return value as LocalDate;
}

const dayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: BUSINESS_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Dia local de Fortaleza para um instante. */
export function toLocalDate(instant: Date): LocalDate {
  return localDate(dayFormatter.format(instant));
}

export function addDays(date: LocalDate, days: number): LocalDate {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return localDate(d.toISOString().slice(0, 10));
}

/** Dias entre duas datas (fim exclusivo). */
export function daysBetween(start: LocalDate, endExclusive: LocalDate): number {
  return Math.round((Date.parse(`${endExclusive}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000);
}

/** 0 = domingo … 6 = sábado. */
export function weekday(date: LocalDate): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function formatDateBR(date: LocalDate): string {
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}

/** Interpreta "dd/mm/aaaa" vindo de relatórios. */
export function parseDateBR(text: string): LocalDate {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!m) throw new Error(`Data no formato brasileiro não reconhecida: "${text}"`);
  return localDate(`${m[3]}-${m[2]}-${m[1]}`);
}
