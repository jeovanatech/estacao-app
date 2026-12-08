import 'server-only';
import {
  addDays, contains, daysBetween, previousPeriod, presetPeriod, samePeriodLastYear, unitsInScope,
  type LocalDate, type Period, type PeriodPreset, type Scope,
} from '@estacao/domain';
import type { MockDataset } from '@estacao/integrations/mock';
import {
  assess, cmvGerencial, cmvDeviation, linearProjection, occupancyRate, averageDailyRate, restaurantAverageTicket,
  revenue, operatingMargin, recurrenceRate, variation, metricsForScope, type Assessment, type AssessmentRule,
} from '@estacao/metrics';
import { SIMULATED_GOALS, SIMULATED_PLANS, type SimulatedPlan } from './simulated';

/**
 * Monta o modelo de tela do Dashboard a partir dos cálculos testados de @estacao/metrics.
 * Nada aqui calcula indicador por conta própria: só escolhe períodos, chama as métricas e organiza o resultado.
 */

/** Tolerâncias PROVISÓRIAS para "perto da meta" (precisam de validação). */
export const ASSESSMENT_RULES = {
  faturamento: { higherIsBetter: true, tolerance: { kind: 'relative', amount: 0.05 } },
  ocupacao: { higherIsBetter: true, tolerance: { kind: 'absolute', amount: 0.05 } },
  cmv: { higherIsBetter: false, tolerance: { kind: 'absolute', amount: 0.01 } },
  ticket: { higherIsBetter: true, tolerance: { kind: 'relative', amount: 0.05 } },
  margem: { higherIsBetter: true, tolerance: { kind: 'absolute', amount: 0.02 } },
} satisfies Record<string, AssessmentRule>;

export interface Kpi {
  key: string;
  label: string;
  what: string;
  value: number | null;
  format: 'brl' | 'percent';
  status: Assessment;
  goal: number | null;
  /** Diferença para a meta, já com o sinal de "pior" ou "melhor" resolvido na interface. */
  previous: number | null;
  change: number | null;
  /** 'pp' compara em pontos percentuais; 'rel' em variação relativa. */
  changeKind: 'pp' | 'rel';
  higherIsBetter: boolean;
  action: { label: string; level: 'analise' | 'plano' };
}

export interface DashboardModel {
  scope: Scope;
  period: Period;
  periodLabel: string;
  today: LocalDate;
  revenue: {
    value: number;
    goal: number;
    projection: number | null;
    status: Assessment;
    vsPrevious: number | null;
    vsLastYear: number | null;
    daily: number[];
  };
  kpis: Kpi[];
  more: Kpi[];
  alerts: { title: string; detail: string }[];
  summary: { text: string; attention: string | null };
  today_: { arrivals: number; departures: number; occupied: number; rooms: number } | null;
  analysis: {
    cmvMonths: { label: string; value: number | null }[];
    cmvGoal: number;
    facts: string[];
    hypotheses: string[];
    missing: string[];
    comparison: { label: string; pousada: string; restaurante: string; change: string; tone: 'ok' | 'warn' | 'neutral' }[];
  };
  plans: SimulatedPlan[];
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTH_NAMES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** Período "até hoje" do preset e o trecho equivalente do período anterior e do ano anterior. */
export function toDatePeriods(preset: PeriodPreset, today: LocalDate) {
  const full = presetPeriod(preset, today);
  const end = addDays(today, 1) < full.end ? addDays(today, 1) : full.end;
  const current = { start: full.start, end };
  const span = daysBetween(current.start, current.end);
  const prevFull = previousPeriod(full);
  const previous = { start: prevFull.start, end: addDays(prevFull.start, Math.min(span, daysBetween(prevFull.start, prevFull.end))) };
  const lastYear = samePeriodLastYear(current);
  return { full, current, previous, lastYear, elapsed: span, total: daysBetween(full.start, full.end) };
}

function sumPayments(data: MockDataset, scope: Scope, period: Period, onlyCategories?: Set<string>): number {
  const units = new Set(unitsInScope(scope));
  let total = 0;
  for (const p of data.payments) {
    if (units.has(p.unit) && contains(period, p.paidOn) && (!onlyCategories || onlyCategories.has(p.categoryCode))) total += p.amount;
  }
  return total;
}

function revenueGoal(scope: Scope, full: Period): number {
  const months = Math.max(1, Math.round(daysBetween(full.start, full.end) / 30.4));
  return unitsInScope(scope).reduce((s, u) => s + SIMULATED_GOALS.monthlyRevenue[u], 0) * months;
}

const CMV_RULES = { eligibleCategoryCodes: new Set(['MERCADORIAS']) };

export function buildDashboard(data: MockDataset, opts: { scope: Scope; preset: PeriodPreset; today: LocalDate }): DashboardModel {
  const { scope, preset, today } = opts;
  const p = toDatePeriods(preset, today);
  const allowed = new Set(metricsForScope(scope).map((m) => m.key));

  // Faturamento
  const rev = revenue(data.sales, scope, p.current);
  const revPrev = revenue(data.sales, scope, p.previous);
  const revLy = revenue(data.sales, scope, p.lastYear);
  const goal = revenueGoal(scope, p.full);
  const projection = linearProjection(rev, p.elapsed, p.total);
  const daily: number[] = [];
  for (let d = p.current.start; d < p.current.end; d = addDays(d, 1)) daily.push(revenue(data.sales, scope, { start: d, end: addDays(d, 1) }));

  // Despesas e resultado
  const expenses = sumPayments(data, scope, p.current);
  const expensesPrev = sumPayments(data, scope, p.previous);
  const margin = operatingMargin(rev, expenses);
  const marginPrev = operatingMargin(revPrev, expensesPrev);

  const kpis: Kpi[] = [];
  const more: Kpi[] = [];
  const cmvScope: Scope = scope === 'pousada' ? 'pousada' : 'restaurante';
  const cmv = cmvGerencial({ payments: data.payments, sales: data.sales, rules: CMV_RULES, scope: cmvScope }, p.current);
  const cmvPrev = cmvGerencial({ payments: data.payments, sales: data.sales, rules: CMV_RULES, scope: cmvScope }, p.previous);

  if (allowed.has('cmv_gerencial')) {
    kpis.push({
      key: 'cmv', label: 'CMV do restaurante', what: 'Parte das vendas do restaurante gasta com mercadorias.',
      value: cmv.value, format: 'percent', goal: SIMULATED_GOALS.cmv, status: assess(cmv.value, SIMULATED_GOALS.cmv, ASSESSMENT_RULES.cmv),
      previous: cmvPrev.value, change: cmv.value !== null && cmvPrev.value !== null ? cmv.value - cmvPrev.value : null, changeKind: 'pp',
      higherIsBetter: false, action: { label: 'Ver o que fazer', level: 'plano' },
    });
  }
  kpis.push({
    key: 'resultado', label: 'Resultado operacional', what: 'O que sobrou depois das despesas do período.',
    value: rev - expenses, format: 'brl', goal: SIMULATED_GOALS.operatingMargin, status: assess(margin.value, SIMULATED_GOALS.operatingMargin, ASSESSMENT_RULES.margem),
    previous: revPrev - expensesPrev, change: variation(rev - expenses, revPrev - expensesPrev), changeKind: 'rel',
    higherIsBetter: true, action: { label: 'Entender o resultado', level: 'analise' },
  });
  if (allowed.has('taxa_ocupacao')) {
    const occ = occupancyRate(data.stayNights, data.rooms, p.current);
    const occPrev = occupancyRate(data.stayNights, data.rooms, p.previous);
    kpis.push({
      key: 'ocupacao', label: 'Ocupação da pousada', what: 'Quartos ocupados no período.',
      value: occ.value, format: 'percent', goal: SIMULATED_GOALS.occupancy, status: assess(occ.value, SIMULATED_GOALS.occupancy, ASSESSMENT_RULES.ocupacao),
      previous: occPrev.value, change: occ.value !== null && occPrev.value !== null ? occ.value - occPrev.value : null, changeKind: 'pp',
      higherIsBetter: true, action: { label: 'Ver dias mais fracos', level: 'analise' },
    });
  }
  if (allowed.has('ticket_medio_restaurante')) {
    const t = restaurantAverageTicket(data.sales, p.current);
    const tPrev = restaurantAverageTicket(data.sales, p.previous);
    kpis.push({
      key: 'ticket', label: 'Ticket médio', what: 'Gasto médio por conta no restaurante.',
      value: t.value, format: 'brl', goal: SIMULATED_GOALS.restaurantTicket, status: assess(t.value, SIMULATED_GOALS.restaurantTicket, ASSESSMENT_RULES.ticket),
      previous: tPrev.value, change: variation(t.value, tPrev.value), changeKind: 'rel',
      higherIsBetter: true, action: { label: 'Ver detalhes', level: 'analise' },
    });
  }

  // Indicadores complementares (atrás do botão "ver todos")
  more.push({ key: 'margem', label: 'Margem operacional', what: '', value: margin.value, format: 'percent', goal: SIMULATED_GOALS.operatingMargin,
    status: assess(margin.value, SIMULATED_GOALS.operatingMargin, ASSESSMENT_RULES.margem), previous: marginPrev.value,
    change: margin.value !== null && marginPrev.value !== null ? margin.value - marginPrev.value : null, changeKind: 'pp', higherIsBetter: true, action: { label: '', level: 'analise' } });
  if (allowed.has('diaria_media')) {
    const adr = averageDailyRate(data.stayNights, p.current), adrPrev = averageDailyRate(data.stayNights, p.previous);
    more.push({ key: 'diaria', label: 'Diária média', what: '', value: adr.value, format: 'brl', goal: null, status: 'insuficiente', previous: adrPrev.value,
      change: variation(adr.value, adrPrev.value), changeKind: 'rel', higherIsBetter: true, action: { label: '', level: 'analise' } });
  }
  more.push({ key: 'despesas', label: 'Despesas totais', what: '', value: expenses, format: 'brl', goal: null, status: 'insuficiente', previous: expensesPrev,
    change: variation(expenses, expensesPrev), changeKind: 'rel', higherIsBetter: false, action: { label: '', level: 'analise' } });
  const rec = recurrenceRate(data.sales, scope, p.current), recPrev = recurrenceRate(data.sales, scope, p.previous);
  more.push({ key: 'recorrencia', label: 'Clientes que voltaram', what: '', value: rec.value, format: 'percent', goal: null, status: 'insuficiente', previous: recPrev.value,
    change: rec.value !== null && recPrev.value !== null ? rec.value - recPrev.value : null, changeKind: 'pp', higherIsBetter: true, action: { label: '', level: 'analise' } });

  // Alertas: gerados só a partir de regras sobre os indicadores
  const alerts: DashboardModel['alerts'] = [];
  for (const k of kpis) {
    if (k.status !== 'atencao') continue;
    if (k.key === 'cmv' && cmv.value !== null) {
      const dev = cmvDeviation(cmv, SIMULATED_GOALS.cmv);
      alerts.push({ title: `CMV ${fmtPp(dev.percentagePoints).replace("+", "")} acima da meta`, detail: `Restaurante · ${fmtBrl(dev.amount ?? 0)} a mais em mercadorias` });
    } else {
      alerts.push({ title: `${k.label} abaixo da meta`, detail: k.what });
    }
  }

  // Resumo por regras (sem IA): fato principal + ponto de atenção
  const revStatus = assess(projection, goal, ASSESSMENT_RULES.faturamento);
  const revSentence = revStatus === 'bom' ? 'O faturamento está no ritmo da meta.' : revStatus === 'perto' ? 'O faturamento está perto do ritmo da meta.' : 'O faturamento está abaixo do ritmo da meta.';
  const worst = kpis.find((k) => k.status === 'atencao');
  const attention = worst ? (worst.key === 'cmv' ? 'O custo de mercadorias do restaurante está acima da meta: vale conferir as compras.' : `${worst.label} pede atenção.`) : null;

  // Hoje
  const todayP = { start: today, end: addDays(today, 1) };
  const today_ = allowed.has('taxa_ocupacao') ? {
    arrivals: data.reservations.filter((r) => r.status !== 'cancelada' && r.checkIn === today).length,
    departures: data.reservations.filter((r) => r.status !== 'cancelada' && r.checkOut === today).length,
    occupied: data.stayNights.filter((n) => contains(todayP, n.date)).length,
    rooms: data.rooms.filter((r) => r.active).length,
  } : null;

  // Análise
  const cmvMonths: DashboardModel['analysis']['cmvMonths'] = [];
  let m = presetPeriod('mes', today);
  const monthList: Period[] = [];
  for (let i = 0; i < 6; i++) { monthList.unshift(m); m = previousPeriod(m); }
  for (const mp of monthList) {
    const end = mp.end > addDays(today, 1) ? addDays(today, 1) : mp.end;
    const r = cmvGerencial({ payments: data.payments, sales: data.sales, rules: CMV_RULES, scope: cmvScope }, { start: mp.start, end });
    cmvMonths.push({ label: MONTHS[Number(mp.start.slice(5, 7)) - 1]!, value: r.value });
  }
  const merc = sumPayments(data, 'restaurante', p.current, CMV_RULES.eligibleCategoryCodes);
  const mercPrev = sumPayments(data, 'restaurante', p.previous, CMV_RULES.eligibleCategoryCodes);
  const restRev = revenue(data.sales, 'restaurante', p.current), restRevPrev = revenue(data.sales, 'restaurante', p.previous);
  const facts = [
    `Compras de mercadorias: ${fmtVar(variation(merc, mercPrev))} em relação ao mesmo trecho do período anterior.`,
    `Vendas do restaurante: ${fmtVar(variation(restRev, restRevPrev))} no mesmo comparativo.`,
  ];
  const hypotheses = (variation(merc, mercPrev) ?? 0) > (variation(restRev, restRevPrev) ?? 0)
    ? ['As compras cresceram mais que as vendas: pode haver reajuste de fornecedor, compra antecipada ou desperdício.']
    : ['As compras acompanharam as vendas: o CMV tende a se manter estável.'];
  const missing = ['Sem inventário de estoque, não dá para separar o que foi comprado do que foi consumido.'];

  const comparison: DashboardModel['analysis']['comparison'] = [
    { label: 'Faturamento', pousada: fmtBrl(revenue(data.sales, 'pousada', p.current)), restaurante: fmtBrl(restRev), change: fmtVar(variation(rev, revPrev)), tone: (variation(rev, revPrev) ?? 0) >= 0 ? 'ok' : 'warn' },
    { label: 'Despesas', pousada: fmtBrl(sumPayments(data, 'pousada', p.current)), restaurante: fmtBrl(sumPayments(data, 'restaurante', p.current)), change: fmtVar(variation(expenses, expensesPrev)), tone: 'neutral' },
    { label: 'CMV', pousada: 'não se aplica', restaurante: cmv.value === null ? '—' : fmtPct(cmv.value), change: cmv.value !== null && cmvPrev.value !== null ? fmtPp(cmv.value - cmvPrev.value) : '—', tone: kpis.find((k) => k.key === 'cmv')?.status === 'atencao' ? 'warn' : 'neutral' },
  ];

  const monthName = MONTH_NAMES[Number(today.slice(5, 7)) - 1]!;
  const periodLabel = preset === 'mes' ? `${monthName[0]!.toUpperCase()}${monthName.slice(1)}` : preset === 'trimestre' ? 'Trimestre' : 'Ano';

  return {
    scope, period: p.current, periodLabel, today,
    revenue: { value: rev, goal, projection, status: revStatus, vsPrevious: variation(rev, revPrev), vsLastYear: variation(rev, revLy), daily },
    kpis, more, alerts,
    summary: { text: revSentence, attention },
    today_,
    analysis: { cmvMonths, cmvGoal: SIMULATED_GOALS.cmv, facts, hypotheses, missing, comparison },
    plans: SIMULATED_PLANS,
  };
}

// Formatação local para frases do resumo (a interface usa src/lib/format.ts)
function fmtBrl(c: number): string {
  return (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
}
function fmtPct(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
function fmtPp(v: number | null): string {
  if (v === null) return '—';
  return `${(v * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: 'always' })} pontos`;
}
function fmtVar(v: number | null): string {
  if (v === null) return 'sem base de comparação';
  return `${v >= 0 ? '↑' : '↓'} ${Math.abs(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}
