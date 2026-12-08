import type { DataCategory } from '@estacao/integrations';

/**
 * Rotinas executadas em segundo plano, sem ninguém usando o app.
 * Frequências padrão; serão configuráveis na página Integração HITS.
 */
export interface ScheduledJob {
  key: string;
  description: string;
  /** Expressão cron no fuso America/Fortaleza. */
  cron: string;
  categories?: readonly DataCategory[];
}

export const DEFAULT_JOBS: readonly ScheduledJob[] = [
  { key: 'sync-operacional', description: 'Reservas, diárias e vendas', cron: '*/15 * * * *', categories: ['reservations', 'stay_nights', 'sales'] },
  { key: 'sync-financeiro', description: 'Pagamentos', cron: '0 * * * *', categories: ['payments'] },
  { key: 'sync-cadastros', description: 'Quartos e clientes', cron: '0 3 * * *', categories: ['rooms', 'customers'] },
  { key: 'recalculo-indicadores', description: 'Recalcular indicadores após sincronizações', cron: '5,20,35,50 * * * *' },
  { key: 'alertas', description: 'Avaliar regras de alerta', cron: '10 * * * *' },
  { key: 'resumo-diario', description: 'Resumo inteligente do dia', cron: '0 6 * * *' },
];
