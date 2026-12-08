import { describe, expect, it } from 'vitest';
import { cents, localDate, type Payment, type Room, type Sale, type StayNight } from '@estacao/domain';
import { cmvAcumulado, cmvDeviation, cmvGerencial } from './cmv';
import { averageDailyRate, occupancyRate } from './hospitality';
import { recurrenceRate, restaurantAverageTicket } from './commercial';
import { metricsForScope } from './registry';
import { combineRatios, ratio } from './ratio';

const d = localDate;
const trace = (id: string) => ({ sourceSystem: 'mock' as const, sourceId: id });
const sale = (id: string, date: string, total: number, extra: Partial<Sale> = {}): Sale => ({
  ...trace(id), unit: 'restaurante', date: d(date), total: cents(total), cancelled: false, ...extra,
});
const pay = (id: string, date: string, amount: number, categoryCode = 'MERC'): Payment => ({
  ...trace(id), unit: 'restaurante', paidOn: d(date), amount: cents(amount), categoryCode,
});
const rules = { eligibleCategoryCodes: new Set(['MERC']) };

describe('CMV gerencial', () => {
  it('divide pagamentos elegíveis pela receita do mesmo período', () => {
    const r = cmvGerencial(
      { payments: [pay('p1', '2026-01-10', 3_000_00), pay('p2', '2026-01-12', 500_00, 'ALUGUEL')], sales: [sale('s1', '2026-01-05', 10_000_00)], rules, scope: 'restaurante' },
      { start: d('2026-01-01'), end: d('2026-02-01') },
    );
    expect(r.value).toBeCloseTo(0.3);
  });

  it('ignora vendas canceladas', () => {
    const r = cmvGerencial(
      { payments: [pay('p1', '2026-01-10', 1_000_00)], sales: [sale('s1', '2026-01-05', 4_000_00), sale('s2', '2026-01-06', 6_000_00, { cancelled: true })], rules, scope: 'restaurante' },
      { start: d('2026-01-01'), end: d('2026-02-01') },
    );
    expect(r.value).toBeCloseTo(0.25);
  });

  it('trimestre é soma de pagamentos ÷ soma de receitas, não média dos percentuais', () => {
    // Jan: 20/100 = 20%; Fev: 40/100 = 40%; Mar: 90/200 = 45%.
    // Média simples dos percentuais = 35% (errado); soma ÷ soma = 150/400 = 37,5% (correto).
    const input = {
      payments: [pay('a', '2026-01-10', 20_00), pay('b', '2026-02-10', 40_00), pay('c', '2026-03-10', 90_00)],
      sales: [sale('x', '2026-01-10', 100_00), sale('y', '2026-02-10', 100_00), sale('z', '2026-03-10', 200_00)],
      rules,
      scope: 'restaurante' as const,
    };
    const q = cmvAcumulado(input, { start: d('2026-01-01'), end: d('2026-04-01') });
    expect(q.months).toHaveLength(3);
    expect(q.total.value).toBeCloseTo(0.375);
    const simpleAverage = q.months.reduce((acc, m) => acc + (m.cmv.value ?? 0), 0) / 3;
    expect(simpleAverage).toBeCloseTo(0.35);
  });

  it('desvio em pontos percentuais e em reais', () => {
    const dev = cmvDeviation(ratio(33_400_00, 100_000_00), 0.3);
    expect(dev.percentagePoints).toBeCloseTo(0.034);
    expect(dev.amount).toBe(3_400_00);
  });

  it('sem receita, o CMV é "informação insuficiente"', () => {
    expect(cmvGerencial({ payments: [pay('p', '2026-01-10', 100)], sales: [], rules, scope: 'restaurante' }, { start: d('2026-01-01'), end: d('2026-02-01') }).value).toBeNull();
  });
});

describe('pousada', () => {
  const rooms: Room[] = [1, 2, 3, 4].map((i) => ({ ...trace(`r${i}`), code: `${i}`, roomType: 'std', active: true }));
  const night = (id: string, date: string, amount: number): StayNight => ({ ...trace(id), reservationSourceId: 'res', roomSourceId: 'r1', date: d(date), amount: cents(amount) });
  const week = { start: d('2026-03-02'), end: d('2026-03-09') };

  it('ocupação = diárias vendidas ÷ (quartos ativos × dias)', () => {
    const nights = Array.from({ length: 14 }, (_, i) => night(`n${i}`, '2026-03-03', 300_00));
    expect(occupancyRate(nights, rooms, week).value).toBeCloseTo(14 / 28);
  });
  it('diária média', () => {
    expect(averageDailyRate([night('a', '2026-03-03', 300_00), night('b', '2026-03-04', 500_00)], week).value).toBe(400_00);
  });
});

describe('restaurante e clientes', () => {
  it('ticket médio', () => {
    const p = { start: d('2026-01-01'), end: d('2026-02-01') };
    expect(restaurantAverageTicket([sale('a', '2026-01-02', 100_00), sale('b', '2026-01-03', 200_00)], p).value).toBe(150_00);
  });
  it('recorrência considera quem já comprou antes do período', () => {
    const p = { start: d('2026-02-01'), end: d('2026-03-01') };
    const sales = [
      sale('1', '2026-01-10', 1, { customerSourceId: 'ana' }),
      sale('2', '2026-02-10', 1, { customerSourceId: 'ana' }),
      sale('3', '2026-02-11', 1, { customerSourceId: 'bia' }),
    ];
    expect(recurrenceRate(sales, 'restaurante', p).value).toBeCloseTo(0.5);
  });
});

describe('escopo dos indicadores', () => {
  it('restaurante não mostra ocupação nem diária média', () => {
    const keys = metricsForScope('restaurante').map((m) => m.key);
    expect(keys).not.toContain('taxa_ocupacao');
    expect(keys).not.toContain('diaria_media');
  });
  it('pousada não mostra ticket do restaurante nem CMV', () => {
    const keys = metricsForScope('pousada').map((m) => m.key);
    expect(keys).not.toContain('ticket_medio_restaurante');
    expect(keys).not.toContain('cmv_gerencial');
  });
  it('combinar razões soma numeradores e denominadores', () => {
    expect(combineRatios([ratio(1, 2), ratio(3, 8)]).value).toBeCloseTo(0.4);
  });
});
