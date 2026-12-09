import type { BusinessUnit, Customer, Payment, Reservation, Room, Sale, SourceSystem, StayNight } from '@estacao/domain';

/**
 * Contrato único para toda fonte de dados (simulada, arquivos, API, robô autorizado).
 * O restante do app conhece apenas este contrato, nunca o formato do HITS.
 * Toda fonte é SOMENTE LEITURA: não existe método de escrita.
 */
export type DataCategory = 'rooms' | 'reservations' | 'stay_nights' | 'sales' | 'payments' | 'customers';

export interface CategoryRecord {
  rooms: Room;
  reservations: Reservation;
  stay_nights: StayNight;
  sales: Sale;
  payments: Payment;
  customers: Customer;
}

export type ConnectionStatus =
  | { state: 'nao_conectado'; reason: string }
  | { state: 'simulado' }
  | { state: 'conectado'; checkedAt: Date }
  | { state: 'erro'; checkedAt: Date; message: string };

export interface PullOptions {
  /** Busca apenas registros alterados desde esta data, quando a fonte permitir. */
  since?: Date;
}

export interface SourceBatch<C extends DataCategory> {
  category: C;
  /** Registro original, guardado em raw_record para auditoria. */
  raw: unknown[];
  records: CategoryRecord[C][];
  rejected: { raw: unknown; reason: string }[];
}

export interface SourceAdapter {
  readonly id: 'mock' | 'hits-mcp' | 'hits-files' | 'hits-api' | 'hits-browser';
  readonly sourceSystem: SourceSystem;
  /** Operações que esta fonte cobre. O HITS cobre só a pousada. */
  readonly units: readonly BusinessUnit[];
  capabilities(): readonly DataCategory[];
  healthCheck(): Promise<ConnectionStatus>;
  pull<C extends DataCategory>(category: C, options?: PullOptions): AsyncIterable<SourceBatch<C>>;
}

/** Em produção, o adaptador simulado é recusado. */
export function assertAdapterAllowed(adapter: SourceAdapter, appEnv: string): void {
  if (appEnv === 'production' && adapter.id === 'mock') {
    throw new Error('Dados simulados não podem ser usados no ambiente de produção.');
  }
}
