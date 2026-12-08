import { assertAdapterAllowed, MockAdapter, type SourceAdapter } from '@estacao/integrations';
import { DEFAULT_JOBS } from './jobs';

/**
 * Ponto de entrada do worker hospedado. Na Etapa 1 apenas valida a configuração;
 * a fila de tarefas e a gravação no banco entram na Etapa 3 (dados simulados) e 5 (HITS).
 */
function selectAdapter(): SourceAdapter {
  const source = process.env.DATA_SOURCE ?? 'mock';
  if (source === 'mock') return new MockAdapter();
  throw new Error(`Fonte de dados "${source}" ainda não implementada.`);
}

const adapter = selectAdapter();
assertAdapterAllowed(adapter, process.env.APP_ENV ?? 'development');
console.log(`[worker] fonte: ${adapter.id}; rotinas: ${DEFAULT_JOBS.map((j) => j.key).join(', ')}`);
