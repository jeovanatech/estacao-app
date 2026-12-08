import { contains, monthsIn, type Cents, type Payment, type Period, type Sale, type Scope, unitsInScope } from '@estacao/domain';
import { combineRatios, ratio, type Ratio } from './ratio';

/**
 * CMV gerencial (metodologia da Estação):
 * pagamentos elegíveis de mercadorias no período ÷ faturamento do mesmo escopo e período.
 * É um indicador gerencial por caixa, diferente do CMV contábil por movimentação de estoque.
 */
export interface CmvRules {
  /** Categorias financeiras de pagamento que contam como mercadoria. Configuradas pelo gestor. */
  eligibleCategoryCodes: ReadonlySet<string>;
}

export interface CmvInput {
  payments: readonly Payment[];
  sales: readonly Sale[];
  rules: CmvRules;
  scope: Scope;
}

export function cmvGerencial(input: CmvInput, period: Period): Ratio {
  const units = new Set(unitsInScope(input.scope));
  let paid = 0;
  for (const p of input.payments) {
    if (units.has(p.unit) && contains(period, p.paidOn) && input.rules.eligibleCategoryCodes.has(p.categoryCode)) {
      paid += p.amount;
    }
  }
  let revenue = 0;
  for (const s of input.sales) {
    if (!s.cancelled && units.has(s.unit) && contains(period, s.date)) revenue += s.total;
  }
  return ratio(paid, revenue);
}

/**
 * CMV acumulado (trimestral, semestral ou qualquer janela): soma dos pagamentos
 * dividida pela soma das receitas de cada mês. Equivale a recalcular no período inteiro,
 * e devolve também a série mensal para gráficos.
 */
export function cmvAcumulado(input: CmvInput, period: Period): { total: Ratio; months: { period: Period; cmv: Ratio }[] } {
  const months = monthsIn(period).map((m) => ({ period: m, cmv: cmvGerencial(input, m) }));
  return { total: combineRatios(months.map((m) => m.cmv)), months };
}

export interface CmvDeviation {
  /** Diferença em pontos percentuais (ex.: 0.034 = +3,4 p.p.). null sem receita. */
  percentagePoints: number | null;
  /** Pagamentos acima (positivo) ou abaixo (negativo) do que a meta permitiria, em centavos. */
  amount: Cents | null;
}

export function cmvDeviation(cmv: Ratio, goal: number): CmvDeviation {
  if (cmv.value === null) return { percentagePoints: null, amount: null };
  return {
    percentagePoints: cmv.value - goal,
    amount: Math.round(cmv.numerator - goal * cmv.denominator) as Cents,
  };
}
