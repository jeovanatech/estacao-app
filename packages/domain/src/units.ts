/**
 * Unidades de negócio da Estação.
 * "geral" é um escopo de visualização, não uma unidade física: só agrega
 * indicadores que podem ser somados com sentido (ver metrics/registry).
 */
export const BUSINESS_UNITS = ['pousada', 'restaurante'] as const;
export type BusinessUnit = (typeof BUSINESS_UNITS)[number];

export const SCOPES = ['geral', 'pousada', 'restaurante'] as const;
export type Scope = (typeof SCOPES)[number];

export const SCOPE_LABEL: Record<Scope, string> = {
  geral: 'Geral',
  pousada: 'Pousada',
  restaurante: 'Restaurante',
};

export function unitsInScope(scope: Scope): BusinessUnit[] {
  return scope === 'geral' ? [...BUSINESS_UNITS] : [scope];
}
