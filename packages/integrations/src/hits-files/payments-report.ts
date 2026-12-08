import { z } from 'zod';
import { parseBRL, parseDateBR, type Payment } from '@estacao/domain';
import { compositeSourceId } from '../core/dedupe';

/**
 * Exemplo de mapeamento de um relatório exportado (Cenário B).
 * Os nomes de coluna abaixo são PROVISÓRIOS: serão substituídos pelos nomes reais
 * quando tivermos um arquivo exportado do HITS. Nada aqui afirma o formato do HITS.
 */
export interface ColumnMapping {
  paidOn: string;
  amount: string;
  category: string;
  unit: string;
  document?: string;
  supplier?: string;
  sourceId?: string;
}

const unitSchema = z
  .string()
  .transform((v) => v.trim().toLowerCase())
  .pipe(z.enum(['pousada', 'restaurante']));

export function mapPaymentRows(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
): { records: Payment[]; rejected: { raw: unknown; reason: string }[] } {
  const records: Payment[] = [];
  const rejected: { raw: unknown; reason: string }[] = [];
  for (const row of rows) {
    try {
      const paidOn = parseDateBR(row[mapping.paidOn] ?? '');
      const amount = parseBRL(row[mapping.amount] ?? '');
      const unit = unitSchema.parse(row[mapping.unit] ?? '');
      const categoryCode = (row[mapping.category] ?? '').trim();
      if (!categoryCode) throw new Error('Categoria vazia');
      const documentNumber = mapping.document ? row[mapping.document]?.trim() || undefined : undefined;
      const sourceId = mapping.sourceId && row[mapping.sourceId]
        ? row[mapping.sourceId]!.trim()
        : compositeSourceId([paidOn, documentNumber, amount, categoryCode, unit]);
      records.push({
        sourceSystem: 'hits_file', sourceId, unit, paidOn, amount, categoryCode, documentNumber,
        supplierSourceId: mapping.supplier ? row[mapping.supplier]?.trim() || undefined : undefined,
      });
    } catch (error) {
      rejected.push({ raw: row, reason: error instanceof Error ? error.message : String(error) });
    }
  }
  return { records, rejected };
}
