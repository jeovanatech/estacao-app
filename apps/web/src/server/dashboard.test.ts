import { describe, expect, it } from 'vitest';
import { localDate } from '@estacao/domain';
import { generateMockDataset } from '@estacao/integrations/mock';
import { buildDashboard, toDatePeriods } from './dashboard';

const today = localDate('2026-12-08');
const data = generateMockDataset({ until: today, seed: 1 });

describe('toDatePeriods', () => {
  it('compara o mês até hoje com o mesmo trecho do mês anterior e do ano anterior', () => {
    const p = toDatePeriods('mes', today);
    expect(p.current).toEqual({ start: '2026-12-01', end: '2026-12-09' });
    expect(p.previous).toEqual({ start: '2026-11-01', end: '2026-11-09' });
    expect(p.lastYear).toEqual({ start: '2025-12-01', end: '2025-12-09' });
    expect(p.elapsed).toBe(8);
    expect(p.total).toBe(31);
  });
});

describe('buildDashboard', () => {
  it('no Geral mostra os quatro indicadores principais', () => {
    const m = buildDashboard(data, { scope: 'geral', preset: 'mes', today });
    expect(m.kpis.map((k) => k.key)).toEqual(['cmv', 'resultado', 'ocupacao', 'ticket']);
    expect(m.revenue.daily).toHaveLength(8);
  });

  it('na Pousada não aparecem indicadores do restaurante', () => {
    const m = buildDashboard(data, { scope: 'pousada', preset: 'mes', today });
    const keys = m.kpis.map((k) => k.key);
    expect(keys).not.toContain('cmv');
    expect(keys).not.toContain('ticket');
    expect(keys).toContain('ocupacao');
  });

  it('no Restaurante não aparecem indicadores da pousada', () => {
    const m = buildDashboard(data, { scope: 'restaurante', preset: 'mes', today });
    const keys = m.kpis.map((k) => k.key).concat(m.more.map((k) => k.key));
    expect(keys).not.toContain('ocupacao');
    expect(keys).not.toContain('diaria');
    expect(m.today_).toBeNull();
  });

  it('o faturamento do Geral é a soma de pousada e restaurante', () => {
    const g = buildDashboard(data, { scope: 'geral', preset: 'mes', today }).revenue.value;
    const p = buildDashboard(data, { scope: 'pousada', preset: 'mes', today }).revenue.value;
    const r = buildDashboard(data, { scope: 'restaurante', preset: 'mes', today }).revenue.value;
    expect(g).toBe(p + r);
  });

  it('todo indicador em atenção gera um alerta', () => {
    const m = buildDashboard(data, { scope: 'geral', preset: 'mes', today });
    expect(m.alerts).toHaveLength(m.kpis.filter((k) => k.status === 'atencao').length);
  });

  it('é determinístico para os mesmos dados', () => {
    const a = buildDashboard(data, { scope: 'geral', preset: 'trimestre', today });
    const b = buildDashboard(data, { scope: 'geral', preset: 'trimestre', today });
    expect(a).toEqual(b);
  });
});
