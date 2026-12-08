/**
 * Gráficos leves, desenhados no servidor em SVG puro: zero JavaScript no navegador.
 * Bibliotecas de gráfico ficam para análises interativas, carregadas sob demanda.
 */
export function Sparkline({ values, label }: { values: number[]; label: string }) {
  const w = 480, h = 120, pad = 8;
  if (values.length < 2) return <div className="sub" style={{ height: 130, display: 'grid', placeItems: 'center' }}>Poucos dias para desenhar o gráfico.</div>;
  // acumulado do período: mostra o ritmo sem o serrilhado de dias fracos
  const acc: number[] = [];
  values.reduce((s, v, i) => ((acc[i] = s + v), s + v), 0);
  const max = Math.max(...acc) || 1;
  const pts = acc.map((v, i) => [(i / (acc.length - 1)) * w, h - pad - (v / max) * (h - pad * 2)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1]!;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 130 }} role="img" aria-label={label}>
      <g stroke="var(--grid)">{[0.2, 0.55, 0.9].map((f) => <line key={f} x1="0" x2={w} y1={h * f} y2={h * f} />)}</g>
      <path d={`${line} L${w} ${h} L0 ${h}Z`} fill="var(--chart-a)" opacity="0.12" />
      <path d={line} fill="none" stroke="var(--chart-a)" strokeWidth="2" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="4" fill="var(--chart-a)" />
    </svg>
  );
}

export function GoalBars({ items, goal, format, label }: { items: { label: string; value: number | null }[]; goal: number; format: (v: number) => string; label: string }) {
  const w = 640, h = 220, base = 190, top = 40;
  const max = Math.max(goal * 1.25, ...items.map((i) => i.value ?? 0));
  const y = (v: number) => base - (v / max) * (base - top);
  const step = w / items.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 220 }} role="img" aria-label={label}>
      {items.map((it, i) => {
        const x = i * step + step / 2;
        const over = it.value !== null && it.value > goal;
        return (
          <g key={it.label}>
            {it.value !== null && <rect x={x - 20} y={y(it.value)} width="40" height={base - y(it.value)} rx="4" fill={over ? 'var(--warn)' : 'var(--chart-b)'} />}
            {it.value !== null && <text x={x} y={y(it.value) - 8} textAnchor="middle" fontSize="13" fontWeight="600" fill={over ? 'var(--warn)' : 'var(--tx-2)'}>{format(it.value)}</text>}
            <text x={x} y={h - 6} textAnchor="middle" fontSize="13" fill="var(--tx-3)">{it.label}</text>
          </g>
        );
      })}
      <line x1="0" x2={w} y1={y(goal)} y2={y(goal)} stroke="var(--tx-3)" strokeDasharray="4 5" />
    </svg>
  );
}
