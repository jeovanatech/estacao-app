import type { Metadata } from 'next';
import Link from 'next/link';
import { toLocalDate, SCOPES, type PeriodPreset, type Scope } from '@estacao/domain';
import { GoalBars, Sparkline } from '@/components/charts';
import { Icon } from '@/components/icons';
import { PageHeader, href, type Query } from '@/components/page-header';
import { usingSimulatedData } from '@/env';
import { brlShort, change, pct, pctRound } from '@/lib/format';
import { STATUS_TEXT, kpiText } from '@/lib/kpi-text';
import { buildDashboard, type DashboardModel } from '@/server/dashboard';
import { unitSources } from '@/server/sources';
import { SourceStatus } from '@/components/source-status';
import { scopeCoverage } from '@estacao/domain';
import { simulatedDataset } from '@/server/simulated';

export const metadata: Metadata = { title: 'Dashboard' };

const LEVELS = [
  { key: 'executiva', label: 'Visão executiva', question: 'O que preciso saber hoje?' },
  { key: 'analise', label: 'Análise', question: 'Por que isso está acontecendo?' },
  { key: 'plano', label: 'Plano de ação', question: 'O que vamos fazer a respeito?' },
] as const;
type Level = (typeof LEVELS)[number]['key'];

const PREV_LABEL: Record<PeriodPreset, string> = { mes: 'o mês anterior', trimestre: 'o trimestre anterior', ano: 'o ano anterior', hoje: 'ontem', semana: 'a semana anterior', semestre: 'o semestre anterior' };

function greeting(now: Date) {
  const h = Number(new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Fortaleza' }).format(now));
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const scope = (SCOPES as readonly string[]).includes(String(sp.unidade)) ? (sp.unidade as Scope) : 'geral';
  const preset: PeriodPreset = sp.periodo === 'trimestre' || sp.periodo === 'ano' ? sp.periodo : 'mes';
  const level: Level = LEVELS.some((l) => l.key === sp.nivel) ? (sp.nivel as Level) : 'executiva';
  const query: Query = { unidade: scope, periodo: preset, nivel: level };

  const now = new Date();
  const today = toLocalDate(now);
  // Hoje só há a fonte simulada. Com o HITS, esta leitura passa a vir dos snapshots do banco.
  const sources = unitSources(today);
  const coverage = scopeCoverage(scope, sources, today);
  const model = buildDashboard(simulatedDataset(today), { scope, preset, today });
  const dateText = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Fortaleza' }).format(now);

  return (
    <>
      <PageHeader title={`${greeting(now)}, Jeovana`} subtitle={`${dateText[0]!.toUpperCase()}${dateText.slice(1)} · ${model.periodLabel} até hoje`} path="/dashboard" query={query} simulated={usingSimulatedData} />
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <nav className="seg" aria-label="Nível de detalhe">
          {LEVELS.map((l) => <Link key={l.key} href={href('/dashboard', query, { nivel: l.key })} aria-current={level === l.key ? 'page' : undefined} scroll={false}>{l.label}</Link>)}
        </nav>
        <span style={{ fontSize: 15, color: 'var(--tx-2)' }}>{LEVELS.find((l) => l.key === level)!.question}</span>
      </div>
      <SourceStatus sources={sources} />
      {!coverage.complete && <Indisponivel missing={coverage.missing} mixes={coverage.mixesSimulatedAndReal} query={query} />}
      {coverage.complete && level === 'executiva' && <Executiva m={model} query={query} prev={PREV_LABEL[preset]} />}
      {coverage.complete && level === 'analise' && <Analise m={model} />}
      {coverage.complete && level === 'plano' && <Plano m={model} simulated={usingSimulatedData} />}
    </>
  );
}

/** Mostrado quando o escopo não tem dados de todas as operações: nunca exibe resultado parcial como consolidado. */
function Indisponivel({ missing, mixes, query }: { missing: string[]; mixes: boolean; query: Query }) {
  const nomes = missing.map((u) => (u === 'pousada' ? 'da pousada' : 'do restaurante')).join(' e ');
  return (
    <section className="card enter" role="status" style={{ maxWidth: 720 }}>
      <h2 className="h2">Consolidado indisponível</h2>
      <p className="sub" style={{ fontSize: 16, marginTop: 8 }}>
        {mixes
          ? 'Uma operação está com dados reais e a outra com dados simulados. Os dois tipos nunca são somados.'
          : `Ainda faltam os dados ${nomes} deste período. Somar só uma operação mostraria um resultado que não é o da Estação inteira.`}
      </p>
      <div className="row" style={{ marginTop: 16, flexWrap: 'wrap' }}>
        <Link className="btn" href={href('/dashboard', query, { unidade: 'pousada' })}>Ver a pousada</Link>
        <Link className="btn" href={href('/dashboard', query, { unidade: 'restaurante' })}>Ver o restaurante</Link>
      </div>
    </section>
  );
}

function Executiva({ m, query, prev }: { m: DashboardModel; query: Query; prev: string }) {
  const r = m.revenue;
  return (
    <section className="grid enter">
      <article className="card s8" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row"><span className="lbl">Resumo</span><span className="sub" style={{ fontSize: 13 }}>Gerado por regras, sem IA</span></div>
        <p style={{ margin: 0, fontSize: 19, fontWeight: 500, lineHeight: 1.5, letterSpacing: '-0.01em', maxWidth: '62ch' }}>
          {m.summary.text}{m.summary.attention && <> <span style={{ color: 'var(--warn)' }}>{m.summary.attention}</span></>}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px' }}>
          <Link className="link" href={href('/dashboard', query, { nivel: 'analise' })}>Por que isso está acontecendo →</Link>
          <Link className="link" href={href('/dashboard', query, { nivel: 'plano' })}>O que vamos fazer →</Link>
        </div>
      </article>

      <article className="card s4" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row"><span className="lbl">Precisa de atenção</span>{m.alerts.length > 0 && <span className="pill pill-atencao">{m.alerts.length} {m.alerts.length === 1 ? 'alerta' : 'alertas'}</span>}</div>
        {m.alerts.length === 0 && <p className="sub" style={{ margin: 0, fontSize: 15 }}>Nenhum indicador fora da meta neste período.</p>}
        {m.alerts.slice(0, 2).map((a) => (
          <Link key={a.title} href={href('/dashboard', query, { nivel: 'analise' })} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 12px', minHeight: 48, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--line)', color: 'var(--tx)' }}>
            <span style={{ flex: 'none', width: 8, height: 8, borderRadius: '50%', background: 'var(--warn)' }} />
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}><span style={{ fontSize: 15, fontWeight: 500 }}>{a.title}</span><span className="sub" style={{ fontSize: 13 }}>{a.detail}</span></span>
            <Icon name="chevronRight" size={18} />
          </Link>
        ))}
        {m.alerts.length > 2 && <Link className="link" href="/alertas">Ver todos os alertas →</Link>}
      </article>

      <article className="card s6" style={{ gridRow: 'span 2', padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="row"><span className="lbl">Faturamento</span><span className={`pill pill-${r.status}`}>{r.status === 'bom' ? '✓ No ritmo da meta' : STATUS_TEXT[r.status]}</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 44, fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1 }}>{brlShort(r.value)}</span>
          <span className="sub">Tudo o que a pousada e o restaurante venderam no período, até hoje.</span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end' }}><Sparkline values={r.daily} label="Faturamento acumulado no período" /></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, fontSize: 15, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
          <Stat label="Projeção do período" value={r.projection === null ? '—' : `${pctRound(r.projection / r.goal)} da meta`} hint={`Meta ${brlShort(r.goal)}`} />
          <Stat label={`vs. ${prev}`} value={change(r.vsPrevious)} tone={r.vsPrevious === null ? undefined : r.vsPrevious >= 0 ? 'ok' : 'warn'} />
          <Stat label="vs. ano passado" value={change(r.vsLastYear)} tone={r.vsLastYear === null ? undefined : r.vsLastYear >= 0 ? 'ok' : 'warn'} />
        </div>
      </article>

      {m.kpis.map((k) => <KpiCard key={k.key} k={k} prev={prev} query={query} />)}

      <details className="s12 mais">
        <summary className="btn" style={{ width: 'fit-content', margin: '0 auto', listStyle: 'none' }}>Ver todos os indicadores</summary>
        <div className="grid" style={{ marginTop: 16 }}>
          {m.more.map((k) => {
            const t = kpiText(k, prev);
            return (
              <div key={k.key} className="card s3" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span className="lbl">{k.label}</span>
                <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>{t.value}</span>
                <span style={{ fontSize: 14, color: 'var(--tx-2)' }}>{t.prev}</span>
              </div>
            );
          })}
        </div>
      </details>

      {m.today_ && (
        <article className="card s4" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span className="lbl">Hoje na pousada</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            <Stat big label="chegadas" value={String(m.today_.arrivals)} />
            <Stat big label="saídas" value={String(m.today_.departures)} />
            <Stat big label="quartos ocupados" value={`${m.today_.occupied} de ${m.today_.rooms}`} />
          </div>
        </article>
      )}
      <div className={m.today_ ? 's8' : 's12'} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        {[
          ['vendas', 'Mapa de vendas', 'Ocupação, temporadas e ticket', '/vendas'],
          ['financeiro', 'Financeiro', 'Custos, despesas e resultado', '/financeiro'],
          ['clientes', 'Clientes', 'Quem volta e quem sumiu', '/clientes'],
          ['planos-de-acao', 'Planos de ação', 'Acompanhar execução e resultado', '/planos-de-acao'],
        ].map(([ic, t, d, h]) => (
          <Link key={h} href={h!} className="card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14, color: 'var(--tx)' }}>
            <span style={{ flex: 'none', width: 40, height: 40, borderRadius: 10, display: 'grid', placeItems: 'center', background: 'var(--surface-2)', border: '1px solid var(--line)', color: 'var(--acc)' }}><Icon name={ic!} /></span>
            <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}><b style={{ fontWeight: 600, fontSize: 15 }}>{t}</b><span className="sub" style={{ fontSize: 13 }}>{d}</span></span>
            <span style={{ marginLeft: 'auto', color: 'var(--tx-3)' }}><Icon name="chevronRight" size={18} /></span>
          </Link>
        ))}
      </div>
      <style>{`.mais[open] summary { display: none; } .mais summary::-webkit-details-marker { display: none; }`}</style>
    </section>
  );
}

function KpiCard({ k, prev, query }: { k: DashboardModel['kpis'][number]; prev: string; query: Query }) {
  const t = kpiText(k, prev);
  return (
    <article className="card s3" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span className="lbl">{k.label}</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 10px' }}><span className="val">{t.value}</span><span className={`pill pill-${k.status}`}>{STATUS_TEXT[k.status]}</span></div>
      <span className="sub" style={{ fontSize: 13 }}>{k.what}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
        <span style={{ color: t.metaWorse ? 'var(--warn)' : 'var(--tx-2)' }}>{t.meta}</span>
        <span style={{ color: 'var(--tx-2)' }}>{t.prev}</span>
      </div>
      <Link className="link" style={{ fontSize: 14, marginTop: 'auto' }} href={href('/dashboard', query, { nivel: k.action.level })}>{k.action.label} →</Link>
    </article>
  );
}

function Stat({ label, value, hint, tone, big }: { label: string; value: string; hint?: string; tone?: 'ok' | 'warn'; big?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: big ? 'column-reverse' : 'column', gap: 2 }}>
      <span className="sub" style={{ fontSize: 13 }}>{label}</span>
      <span style={{ fontWeight: big ? 600 : 500, fontSize: big ? 24 : 15, color: tone === 'ok' ? 'var(--acc)' : tone === 'warn' ? 'var(--warn)' : 'var(--tx)' }}>{value}</span>
      {hint && <span className="sub" style={{ fontSize: 13 }}>{hint}</span>}
    </div>
  );
}

function Analise({ m }: { m: DashboardModel }) {
  const a = m.analysis;
  return (
    <section className="grid enter">
      <article className="card s8" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="row" style={{ flexWrap: 'wrap' }}><h2 className="h2">CMV do restaurante, mês a mês</h2><span className="sub" style={{ fontSize: 13 }}>Linha tracejada: meta de {pct(a.cmvGoal)} · mês atual até hoje</span></div>
        <GoalBars items={a.cmvMonths} goal={a.cmvGoal} format={(v) => pct(v)} label="CMV dos últimos seis meses comparado à meta" />
      </article>
      <article className="card s4" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 className="h2">Por que isso está acontecendo</h2>
        {a.facts.map((f) => <Reason key={f} kind="Fato" cls="pill-bom" text={f} />)}
        {a.hypotheses.map((f) => <Reason key={f} kind="Hipótese a confirmar" cls="pill-atencao" text={f} />)}
        {a.missing.map((f) => <Reason key={f} kind="Falta informação" cls="pill-insuficiente" text={f} />)}
      </article>
      <article className="card s12" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 className="h2">Comparativo do período</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
          <thead><tr style={{ color: 'var(--tx-3)', textAlign: 'right' }}><th style={{ textAlign: 'left', fontWeight: 500, padding: '10px 0' }}>Indicador</th><th style={{ fontWeight: 500 }}>Pousada</th><th style={{ fontWeight: 500 }}>Restaurante</th><th style={{ fontWeight: 500 }}>vs. período anterior</th></tr></thead>
          <tbody>
            {a.comparison.map((c) => (
              <tr key={c.label} style={{ borderTop: '1px solid var(--line)', textAlign: 'right' }}>
                <td style={{ textAlign: 'left', padding: '12px 0' }}>{c.label}</td><td>{c.pousada}</td><td>{c.restaurante}</td>
                <td style={{ color: c.tone === 'ok' ? 'var(--acc)' : c.tone === 'warn' ? 'var(--warn)' : 'var(--tx-2)' }}>{c.change}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
    </section>
  );
}

function Reason({ kind, cls, text }: { kind: string; cls: string; text: string }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span className={`pill ${cls}`} style={{ alignSelf: 'flex-start' }}>{kind}</span><span style={{ fontSize: 15, lineHeight: 1.5 }}>{text}</span></div>;
}

const RESULT = { em_andamento: ['Em andamento', 'pill-neutro'], meta_nao_atingida: ['! Meta não atingida', 'pill-atencao'], meta_atingida: ['✓ Meta atingida', 'pill-bom'] } as const;

function Plano({ m, simulated }: { m: DashboardModel; simulated: boolean }) {
  return (
    <section className="grid enter">
      <div className="s12 row" style={{ flexWrap: 'wrap' }}>
        <span className="sub">{simulated ? 'Planos de exemplo, simulados. O cadastro real chega com o módulo Planos de ação.' : ''}</span>
        <Link className="btn btn-primary" href="/planos-de-acao">+ Novo plano de ação</Link>
      </div>
      {m.plans.map((p) => (
        <article key={p.title} className="card s4" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="row" style={{ alignItems: 'flex-start' }}><h2 className="h2">{p.title}</h2><span className={`pill ${RESULT[p.result][1]}`}>{RESULT[p.result][0]}</span></div>
          <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', fontSize: 15 }}>
            <dt className="sub" style={{ fontSize: 15 }}>Responsável</dt><dd style={{ margin: 0 }}>{p.owner}</dd>
            <dt className="sub" style={{ fontSize: 15 }}>Meta</dt><dd style={{ margin: 0 }}>{p.goal}</dd>
            <dt className="sub" style={{ fontSize: 15 }}>Prazo</dt><dd style={{ margin: 0 }}>{p.due}</dd>
          </dl>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="row" style={{ fontSize: 14 }}><span className="sub">Execução</span><span style={{ fontWeight: 600 }}>{pctRound(p.progress)}</span></div>
            <div role="progressbar" aria-valuenow={Math.round(p.progress * 100)} aria-valuemin={0} aria-valuemax={100} style={{ height: 6, borderRadius: 99, background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
              <div style={{ width: `${p.progress * 100}%`, height: '100%', borderRadius: 99, background: 'var(--chart-a)' }} />
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
