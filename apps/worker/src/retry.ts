/**
 * Política de novas tentativas da sincronização: intervalos crescentes.
 * Depois da última tentativa, a falha vira alerta para os administradores
 * e os dados anteriores continuam no ar, marcados como desatualizados.
 */
export const RETRY_DELAYS_MINUTES = [5, 15, 60] as const;

export function nextRetryDelay(attempt: number): number | null {
  return RETRY_DELAYS_MINUTES[attempt - 1] ?? null;
}

/** Dados passam a ser "desatualizados" quando a última sincronização bem-sucedida excede o prazo. */
export function isStale(lastSuccessAt: Date | null, now: Date, maxAgeMinutes: number): boolean {
  if (!lastSuccessAt) return true;
  return now.getTime() - lastSuccessAt.getTime() > maxAgeMinutes * 60_000;
}
