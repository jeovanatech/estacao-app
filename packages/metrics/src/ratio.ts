/**
 * Toda métrica de razão guarda numerador e denominador.
 * Agregações (trimestre, semestre, Geral) somam numeradores e denominadores;
 * nunca fazem média simples de percentuais.
 */
export interface Ratio {
  numerator: number;
  denominator: number;
  /** null quando o denominador é zero: "informação insuficiente". */
  value: number | null;
}

export function ratio(numerator: number, denominator: number): Ratio {
  return { numerator, denominator, value: denominator === 0 ? null : numerator / denominator };
}

export function combineRatios(parts: readonly Ratio[]): Ratio {
  let n = 0;
  let d = 0;
  for (const p of parts) {
    n += p.numerator;
    d += p.denominator;
  }
  return ratio(n, d);
}

/** Variação relativa entre dois valores; null quando não comparável. */
export function variation(current: number | null, previous: number | null): number | null {
  if (current === null || previous === null || previous === 0) return null;
  return (current - previous) / Math.abs(previous);
}
