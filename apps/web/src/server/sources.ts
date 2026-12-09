import 'server-only';
import type { LocalDate, UnitSource } from '@estacao/domain';

/**
 * Origem e atualização de cada operação.
 * Hoje as duas operações usam a fonte simulada. Com o HITS conectado, a pousada passa a ler
 * a última sincronização bem-sucedida (`sync_run` com unit = 'pousada'), e o restaurante
 * fica "sem fonte" até a sua integração ser definida.
 */
export function unitSources(today: LocalDate): UnitSource[] {
  return [
    { unit: 'pousada', sourceSystem: 'mock', dataUntil: today, lastSyncAt: null, status: 'simulado' },
    { unit: 'restaurante', sourceSystem: 'mock', dataUntil: today, lastSyncAt: null, status: 'simulado' },
  ];
}
