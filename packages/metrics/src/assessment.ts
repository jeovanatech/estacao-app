/**
 * Leitura de um indicador frente à meta: transforma número em situação.
 *
 * As tolerâncias são REGRA DE NEGÓCIO PROVISÓRIA (precisam de validação da Estação)
 * e por isso são parâmetros, nunca constantes espalhadas pela interface.
 */
export type Assessment = 'bom' | 'perto' | 'atencao' | 'insuficiente';

export interface AssessmentRule {
  /** true quando subir é bom (faturamento); false quando subir é ruim (CMV, despesas). */
  higherIsBetter: boolean;
  /**
   * Margem para "perto da meta".
   * - `relative`: fração da meta (0.05 = até 5% abaixo da meta ainda é "perto").
   * - `absolute`: diferença na mesma unidade do valor (0.01 = 1 ponto percentual para razões).
   */
  tolerance: { kind: 'relative' | 'absolute'; amount: number };
}

export function assess(value: number | null, goal: number | null, rule: AssessmentRule): Assessment {
  if (value === null || goal === null) return 'insuficiente';
  const gap = rule.higherIsBetter ? goal - value : value - goal; // > 0 = pior que a meta
  if (gap <= 0) return 'bom';
  const allowed = rule.tolerance.kind === 'relative' ? Math.abs(goal) * rule.tolerance.amount : rule.tolerance.amount;
  return gap <= allowed ? 'perto' : 'atencao';
}

/** Projeção linear para o fim do período, a partir do acumulado até hoje. */
export function linearProjection(accumulated: number, elapsedDays: number, totalDays: number): number | null {
  if (elapsedDays <= 0 || totalDays <= 0) return null;
  return (accumulated / elapsedDays) * totalDays;
}
