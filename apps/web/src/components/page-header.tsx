import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';

export type Query = Record<string, string>;
export const href = (path: string, q: Query, patch: Query) => `${path}?${new URLSearchParams({ ...q, ...patch }).toString()}`;

const UNITS = [['geral', 'Geral'], ['pousada', 'Pousada'], ['restaurante', 'Restaurante']] as const;
const PERIODS = [['mes', 'Mês'], ['trimestre', 'Trimestre'], ['ano', 'Ano']] as const;

/** Cabeçalho padrão das páginas: título, contexto, filtros com nome escrito e aviso de dados simulados. */
export function PageHeader({ title, subtitle, path, query, simulated, back }: { title: string; subtitle: string; path: string; query: Query; simulated: boolean; back?: boolean }) {
  return (
    <header style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {back && <Link href="/dashboard" className="link" style={{ alignSelf: 'flex-start', marginBottom: -8 }}>← Dashboard</Link>}
      <div className="row" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h1 className="h1">{title}</h1>
          <span className="sub" style={{ fontSize: 15 }}>{subtitle}</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {simulated && (
            <span className="pill pill-neutro" role="status" title="Dados de demonstração, sem valor de diagnóstico">
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--warn)' }} />Dados simulados
            </span>
          )}
          <ThemeToggle />
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <span className="sub" style={{ fontSize: 14 }}>Unidade</span>
        <nav className="seg" aria-label="Unidade">
          {UNITS.map(([k, l]) => <Link key={k} href={href(path, query, { unidade: k })} aria-current={query.unidade === k ? 'page' : undefined} scroll={false}>{l}</Link>)}
        </nav>
        <span className="sub" style={{ fontSize: 14, marginLeft: 8 }}>Período</span>
        <nav className="seg" aria-label="Período">
          {PERIODS.map(([k, l]) => <Link key={k} href={href(path, query, { periodo: k })} aria-current={query.periodo === k ? 'page' : undefined} scroll={false}>{l}</Link>)}
        </nav>
      </div>
    </header>
  );
}
