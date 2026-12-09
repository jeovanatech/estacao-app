import type { SourceSystem } from './entities';
import { BUSINESS_UNITS, type BusinessUnit, type Scope, unitsInScope } from './units';

/**
 * Situação da fonte de dados de cada operação.
 * A pousada e o restaurante podem vir de sistemas diferentes (HITS só cobre a pousada),
 * então cada uma tem sua origem e sua última atualização.
 */
export type UnitSourceStatus = 'sem_fonte' | 'simulado' | 'atualizado' | 'desatualizado' | 'erro';

export interface UnitSource {
  unit: BusinessUnit;
  /** null quando a operação ainda não tem fonte definida. */
  sourceSystem: SourceSystem | null;
  /** Fim do último período com dados completos (inclusive), em data local AAAA-MM-DD. */
  dataUntil: string | null;
  lastSyncAt: Date | null;
  status: UnitSourceStatus;
}

export const SOURCE_LABEL: Record<SourceSystem, string> = {
  mock: 'Dados simulados',
  hits_mcp: 'HITS (MCP)',
  hits_api: 'HITS (API)',
  hits_file: 'HITS (arquivo exportado)',
  hits_browser: 'HITS (navegador)',
  app: 'Lançado no app',
};

/** Depois deste tempo sem sincronizar, a operação aparece como desatualizada. */
export const STALE_AFTER_MS = 3 * 60 * 60 * 1000;

export function sourceStatus(s: Omit<UnitSource, 'status'>, now: Date, lastError?: boolean): UnitSourceStatus {
  if (!s.sourceSystem) return 'sem_fonte';
  if (s.sourceSystem === 'mock') return 'simulado';
  if (lastError) return 'erro';
  if (!s.lastSyncAt || now.getTime() - s.lastSyncAt.getTime() > STALE_AFTER_MS) return 'desatualizado';
  return 'atualizado';
}

export interface ScopeCoverage {
  /** true quando todas as operações do escopo têm dados até o fim do período pedido. */
  complete: boolean;
  missing: BusinessUnit[];
  /** Dados reais e simulados nunca são somados: misturar os dois também bloqueia. */
  mixesSimulatedAndReal: boolean;
}

/**
 * Decide se um escopo pode ser mostrado como resultado.
 * O Geral só é consolidado quando as duas operações cobrem o período inteiro, para que
 * números só da pousada nunca apareçam como se fossem de toda a Estação.
 */
export function scopeCoverage(scope: Scope, sources: readonly UnitSource[], periodEnd: string): ScopeCoverage {
  const units = unitsInScope(scope);
  const byUnit = new Map(sources.map((s) => [s.unit, s]));
  const missing = units.filter((u) => {
    const s = byUnit.get(u);
    return !s || !s.sourceSystem || !s.dataUntil || s.dataUntil < periodEnd;
  });
  const kinds = new Set(units.map((u) => byUnit.get(u)?.sourceSystem).filter(Boolean).map((k) => (k === 'mock' ? 'sim' : 'real')));
  const mixes = kinds.size > 1;
  return { complete: missing.length === 0 && !mixes, missing, mixesSimulatedAndReal: mixes };
}

export const ALL_UNITS = BUSINESS_UNITS;
