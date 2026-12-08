import type { Scope } from '@estacao/domain';

/**
 * Catálogo de indicadores. `scopes` define onde cada indicador pode aparecer:
 * indicadores da pousada nunca aparecem no restaurante e vice-versa.
 */
export type MetricKey =
  | 'faturamento'
  | 'meta_faturamento'
  | 'resultado_operacional'
  | 'margem_operacional'
  | 'taxa_ocupacao'
  | 'diaria_media'
  | 'ticket_medio_restaurante'
  | 'cmv_gerencial'
  | 'despesas_totais'
  | 'taxa_recorrencia';

export type MetricFormat = 'brl' | 'percent' | 'number';

export interface MetricDefinition {
  key: MetricKey;
  label: string;
  format: MetricFormat;
  scopes: readonly Scope[];
  /** true quando subir é bom; false quando subir é ruim (ex.: CMV, despesas). */
  higherIsBetter: boolean;
  /** Página de origem para "ver detalhes". */
  sourceModule: string;
}

const ALL: readonly Scope[] = ['geral', 'pousada', 'restaurante'];

export const METRICS: readonly MetricDefinition[] = [
  { key: 'faturamento', label: 'Faturamento', format: 'brl', scopes: ALL, higherIsBetter: true, sourceModule: 'vendas' },
  { key: 'meta_faturamento', label: 'Meta de faturamento', format: 'percent', scopes: ALL, higherIsBetter: true, sourceModule: 'vendas' },
  { key: 'resultado_operacional', label: 'Resultado operacional', format: 'brl', scopes: ALL, higherIsBetter: true, sourceModule: 'financeiro' },
  { key: 'margem_operacional', label: 'Margem operacional', format: 'percent', scopes: ALL, higherIsBetter: true, sourceModule: 'financeiro' },
  { key: 'taxa_ocupacao', label: 'Taxa de ocupação', format: 'percent', scopes: ['geral', 'pousada'], higherIsBetter: true, sourceModule: 'vendas' },
  { key: 'diaria_media', label: 'Diária média', format: 'brl', scopes: ['geral', 'pousada'], higherIsBetter: true, sourceModule: 'vendas' },
  { key: 'ticket_medio_restaurante', label: 'Ticket médio do restaurante', format: 'brl', scopes: ['geral', 'restaurante'], higherIsBetter: true, sourceModule: 'vendas' },
  { key: 'cmv_gerencial', label: 'CMV gerencial', format: 'percent', scopes: ['geral', 'restaurante'], higherIsBetter: false, sourceModule: 'financeiro' },
  { key: 'despesas_totais', label: 'Despesas totais', format: 'brl', scopes: ALL, higherIsBetter: false, sourceModule: 'financeiro' },
  { key: 'taxa_recorrencia', label: 'Taxa de recorrência de clientes', format: 'percent', scopes: ALL, higherIsBetter: true, sourceModule: 'clientes' },
];

export function metricsForScope(scope: Scope): MetricDefinition[] {
  return METRICS.filter((m) => m.scopes.includes(scope));
}
