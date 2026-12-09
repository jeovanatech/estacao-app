import type { ConnectionStatus, DataCategory, SourceAdapter, SourceBatch } from '../core/adapter';

/**
 * Adaptador do HITS via MCP (somente leitura, somente pousada).
 *
 * Ainda sem implementação: a APP Sistemas não publicou o endereço do servidor MCP, a forma
 * de autenticação nem a lista de consultas disponíveis. Nada aqui presume esses detalhes.
 * Quando chegarem, `capabilities()` passa a listar só o que for confirmado na exploração.
 */
export class HitsMcpAdapter implements SourceAdapter {
  readonly id = 'hits-mcp' as const;
  readonly sourceSystem = 'hits_mcp' as const;
  readonly units = ['pousada'] as const;

  capabilities(): readonly DataCategory[] {
    return [];
  }

  async healthCheck(): Promise<ConnectionStatus> {
    return { state: 'nao_conectado', reason: 'Aguardando endereço e forma de acesso do MCP do HITS.' };
  }

  // eslint-disable-next-line require-yield
  async *pull<C extends DataCategory>(category: C): AsyncIterable<SourceBatch<C>> {
    throw new Error(`HITS via MCP ainda não configurado (categoria pedida: ${category}).`);
  }
}
