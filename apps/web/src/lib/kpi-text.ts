import type { Assessment } from '@estacao/metrics';
import type { Kpi } from '@/server/dashboard';
import { brlShort, change, pct, points } from './format';

export const STATUS_TEXT: Record<Assessment, string> = {
  bom: '✓ Bom',
  perto: '≈ Perto da meta',
  atencao: '! Atenção',
  insuficiente: '? Falta informação',
};

/** Transforma um indicador nas cinco respostas da anatomia: o que é, situação, meta, anterior, ação. */
export function kpiText(k: Kpi, comparedTo: string) {
  const value = k.value === null ? 'Falta informação' : k.format === 'brl' ? brlShort(k.value) : pct(k.value);
  let meta = 'Sem meta cadastrada';
  if (k.goal !== null && k.value !== null) {
    if (k.key === 'resultado') meta = `Meta de margem: ${pct(k.goal)}`;
    else if (k.format === 'percent') {
      const diff = k.value - k.goal;
      const worse = k.higherIsBetter ? diff < 0 : diff > 0;
      meta = Math.abs(diff) < 0.0005 ? `Na meta de ${pct(k.goal)}` : `${points(diff)} ${diff > 0 ? 'acima' : 'abaixo'} da meta de ${pct(k.goal)}${worse ? '' : ''}`;
    } else {
      const diff = k.value - k.goal;
      meta = Math.abs(diff) < 50 ? `Na meta de ${brlShort(k.goal)}` : `${brlShort(Math.abs(diff))} ${diff > 0 ? 'acima' : 'abaixo'} da meta de ${brlShort(k.goal)}`;
    }
  }
  let prev = `Sem dados de ${comparedTo}`;
  if (k.change !== null) {
    prev = k.changeKind === 'pp'
      ? `${k.change >= 0 ? '↑' : '↓'} ${points(k.change)} vs. ${comparedTo}`
      : `${change(k.change)} vs. ${comparedTo}`;
  }
  const metaWorse = k.status === 'atencao';
  return { value, meta, prev, metaWorse };
}
