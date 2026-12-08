import { createHash } from 'node:crypto';

/** Chave estável para upsert: (source_system, source_id). */
export function recordKey(sourceSystem: string, sourceId: string): string {
  return `${sourceSystem}:${sourceId}`;
}

/** Checksum do conteúdo, para ignorar registros que não mudaram. */
export function checksum(value: unknown): string {
  return createHash('sha256').update(stableStringify(value)).digest('hex');
}

/**
 * Para relatórios sem identificador por linha: chave composta a partir de campos
 * que identificam o lançamento (ex.: data + documento + valor).
 */
export function compositeSourceId(parts: readonly (string | number | undefined)[]): string {
  return checksum(parts.map((p) => p ?? '')).slice(0, 32);
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value instanceof Date) return JSON.stringify(value.toISOString());
  const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(',')}}`;
}
