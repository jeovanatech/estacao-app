import { toLocalDate } from '@estacao/domain';
import type { CategoryRecord, ConnectionStatus, DataCategory, SourceAdapter, SourceBatch } from '../core/adapter';
import { generateMockDataset, type MockDataset } from './generator';

const BATCH_SIZE = 1000;

/** Adaptador de dados simulados. Nunca reporta "conectado". */
export class MockAdapter implements SourceAdapter {
  readonly id = 'mock' as const;
  readonly sourceSystem = 'mock' as const;
  readonly units = ['pousada', 'restaurante'] as const;
  private dataset: MockDataset | undefined;

  constructor(private readonly options: { until?: Date; seed?: number } = {}) {}

  capabilities(): readonly DataCategory[] {
    return ['rooms', 'reservations', 'stay_nights', 'sales', 'payments', 'customers'];
  }

  async healthCheck(): Promise<ConnectionStatus> {
    return { state: 'simulado' };
  }

  async *pull<C extends DataCategory>(category: C): AsyncIterable<SourceBatch<C>> {
    const data = this.load();
    const map: { [K in DataCategory]: CategoryRecord[K][] } = {
      rooms: data.rooms,
      reservations: data.reservations,
      stay_nights: data.stayNights,
      sales: data.sales,
      payments: data.payments,
      customers: data.customers,
    };
    const all = map[category] as CategoryRecord[C][];
    for (let i = 0; i < all.length; i += BATCH_SIZE) {
      const records = all.slice(i, i + BATCH_SIZE);
      yield { category, raw: records, records, rejected: [] };
    }
  }

  private load(): MockDataset {
    this.dataset ??= generateMockDataset({ until: toLocalDate(this.options.until ?? new Date()), seed: this.options.seed });
    return this.dataset;
  }
}
