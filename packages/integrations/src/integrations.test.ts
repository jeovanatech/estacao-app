import { describe, expect, it } from 'vitest';
import { localDate } from '@estacao/domain';
import { generateMockDataset } from './mock/generator';
import { MockAdapter } from './mock/adapter';
import { assertAdapterAllowed } from './core/adapter';
import { mapPaymentRows } from './hits-files/payments-report';

describe('dados simulados', () => {
  const data = generateMockDataset({ until: localDate('2026-12-07'), months: 3 });

  it('todo registro é marcado como simulado', () => {
    const all = [...data.rooms, ...data.reservations, ...data.stayNights, ...data.sales, ...data.payments, ...data.customers];
    expect(all.length).toBeGreaterThan(100);
    expect(all.every((r) => r.sourceSystem === 'mock' && r.sourceId.startsWith('SIM-'))).toBe(true);
  });

  it('é determinístico com a mesma semente', () => {
    const again = generateMockDataset({ until: localDate('2026-12-07'), months: 3 });
    expect(again.sales.length).toBe(data.sales.length);
    expect(again.sales[10]).toEqual(data.sales[10]);
  });

  it('nunca ocupa o mesmo quarto duas vezes na mesma noite', () => {
    const seen = new Set<string>();
    for (const n of data.stayNights) {
      const key = `${n.roomSourceId}|${n.date}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });

  it('o adaptador simulado se identifica como simulado e é recusado em produção', async () => {
    const adapter = new MockAdapter({ until: new Date('2026-12-07T12:00:00Z') });
    expect(await adapter.healthCheck()).toEqual({ state: 'simulado' });
    expect(() => assertAdapterAllowed(adapter, 'production')).toThrow();
    expect(() => assertAdapterAllowed(adapter, 'development')).not.toThrow();
  });
});

describe('importação de relatório (mapeamento provisório)', () => {
  const mapping = { paidOn: 'Data', amount: 'Valor', category: 'Categoria', unit: 'Unidade', document: 'Documento' };

  it('normaliza formatos brasileiros e rejeita linhas inválidas com motivo', () => {
    const { records, rejected } = mapPaymentRows(
      [
        { Data: '05/01/2026', Valor: 'R$ 1.234,56', Categoria: 'MERCADORIAS', Unidade: 'Restaurante', Documento: '123' },
        { Data: '32/01/2026', Valor: '10,00', Categoria: 'X', Unidade: 'Pousada' },
        { Data: '06/01/2026', Valor: '10,00', Categoria: 'X', Unidade: 'Bar' },
      ],
      mapping,
    );
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({ paidOn: '2026-01-05', amount: 123456, unit: 'restaurante', sourceSystem: 'hits_file' });
    expect(rejected).toHaveLength(2);
  });

  it('gera o mesmo identificador para a mesma linha reimportada', () => {
    const row = { Data: '05/01/2026', Valor: '10,00', Categoria: 'X', Unidade: 'Pousada', Documento: '9' };
    expect(mapPaymentRows([row], mapping).records[0]!.sourceId).toBe(mapPaymentRows([{ ...row }], mapping).records[0]!.sourceId);
  });
});
