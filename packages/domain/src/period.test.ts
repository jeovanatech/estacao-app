import { describe, expect, it } from 'vitest';
import { localDate } from './time';
import { monthsIn, presetPeriod, previousPeriod, samePeriodLastYear } from './period';
import { parseBRL, formatBRL, cents } from './money';
import { parseDateBR, toLocalDate } from './time';

const d = localDate;

describe('períodos', () => {
  it('calcula trimestre e semestre correntes', () => {
    expect(presetPeriod('trimestre', d('2026-11-15'))).toEqual({ start: '2026-10-01', end: '2027-01-01' });
    expect(presetPeriod('semestre', d('2026-03-02'))).toEqual({ start: '2026-01-01', end: '2026-07-01' });
  });
  it('semana começa na segunda-feira', () => {
    // 08/12/2026 é uma terça-feira
    expect(presetPeriod('semana', d('2026-12-08'))).toEqual({ start: '2026-12-07', end: '2026-12-14' });
  });
  it('período anterior de um trimestre é o trimestre anterior', () => {
    expect(previousPeriod({ start: d('2026-01-01'), end: d('2026-04-01') })).toEqual({ start: '2025-10-01', end: '2026-01-01' });
  });
  it('mesmo período do ano anterior', () => {
    expect(samePeriodLastYear({ start: d('2026-07-01'), end: d('2027-01-01') })).toEqual({ start: '2025-07-01', end: '2026-01-01' });
  });
  it('lista meses de um semestre', () => {
    expect(monthsIn({ start: d('2026-01-01'), end: d('2026-07-01') })).toHaveLength(6);
  });
});

describe('formatos brasileiros', () => {
  it('converte valores em reais para centavos sem ponto flutuante', () => {
    expect(parseBRL('R$ 1.234,56')).toBe(123456);
    expect(parseBRL('-10,5')).toBe(-1050);
    expect(parseBRL('0,07')).toBe(7);
  });
  it('formata BRL', () => {
    expect(formatBRL(cents(123456)).replace(/\s/g, ' ')).toBe('R$ 1.234,56');
  });
  it('lê datas dd/mm/aaaa', () => {
    expect(parseDateBR('31/01/2026')).toBe('2026-01-31');
  });
  it('usa o dia de Fortaleza, não o de UTC', () => {
    // 02h UTC de 01/02 ainda é 31/01 em Fortaleza (UTC-3)
    expect(toLocalDate(new Date('2026-02-01T02:00:00Z'))).toBe('2026-01-31');
  });
});
