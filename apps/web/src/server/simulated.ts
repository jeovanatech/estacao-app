/**
 * CAMADA DE DADOS SIMULADOS — nada aqui é real nem pode virar diagnóstico.
 * Metas e planos de ação de exemplo para a interface funcionar antes do HITS e do banco.
 * Some quando DATA_SOURCE deixa de ser 'mock'.
 */
import type { BusinessUnit } from '@estacao/domain';
import { generateMockDataset, type MockDataset } from '@estacao/integrations/mock';
import type { LocalDate } from '@estacao/domain';

let cached: { until: LocalDate; data: MockDataset } | undefined;

/** Gera o conjunto simulado uma vez por dia e reaproveita (evita recalcular a cada visita). */
export function simulatedDataset(today: LocalDate): MockDataset {
  if (!cached || cached.until !== today) cached = { until: today, data: generateMockDataset({ until: today }) };
  return cached.data;
}

/** Metas simuladas. As reais virão da tabela `goal`, cadastradas pela gestão. */
export const SIMULATED_GOALS = {
  /** Meta de faturamento mensal por unidade, em centavos. */
  monthlyRevenue: { pousada: 230_000_00, restaurante: 180_000_00 } satisfies Record<BusinessUnit, number>,
  occupancy: 0.6,
  /** Meta de CMV inicial aprovada: 30%. */
  cmv: 0.3,
  restaurantTicket: 170_00,
  operatingMargin: 0.2,
} as const;

export interface SimulatedPlan {
  title: string;
  owner: string;
  goal: string;
  due: string;
  progress: number;
  result: 'em_andamento' | 'meta_nao_atingida' | 'meta_atingida';
}

export const SIMULATED_PLANS: SimulatedPlan[] = [
  { title: 'Revisar custos de insumos', owner: 'Gerente operacional', goal: 'CMV de volta a 30%', due: '20 de dezembro', progress: 0.4, result: 'em_andamento' },
  { title: 'Pacote de meio de semana', owner: 'Comercial', goal: '50% de ocupação nos dias úteis', due: '15 de dezembro', progress: 1, result: 'meta_nao_atingida' },
  { title: 'Conferência semanal de notas', owner: 'Financeiro', goal: 'Nenhum pagamento em duplicidade', due: '31 de dezembro', progress: 0.25, result: 'em_andamento' },
];
