/** Formatação pt-BR para a interface. Valores monetários chegam em centavos. */
const brl0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const pct1 = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pct0 = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });

export const brl = (cents: number) => brl0.format(cents / 100);

/** R$ 71,8 mil · R$ 1,2 mi · R$ 468 */
export function brlShort(cents: number): string {
  const v = cents / 100;
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `R$ ${(v / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
  if (abs >= 10_000) return `R$ ${(v / 1_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`;
  return brl0.format(v);
}

export const pct = (v: number | null) => (v === null ? '—' : pct1.format(v));
export const pctRound = (v: number | null) => (v === null ? '—' : pct0.format(v));

/** Diferença em pontos: "3,4 pontos" (sem sinal; o sentido vai no texto). */
export function points(v: number): string {
  const n = Math.round(Math.abs(v * 100) * 10) / 10;
  return `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${n === 1 ? 'ponto' : 'pontos'}`;
}

/** "↑ 12,4%" ou "↓ 3,1%" */
export function change(v: number | null): string {
  if (v === null) return 'sem comparação';
  return `${v >= 0 ? '↑' : '↓'} ${Math.abs(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}
