/**
 * Estrutura do menu lateral, organizada por áreas de gestão.
 * Incluir ou mover um módulo é editar esta lista; as páginas não mudam.
 */
export type ModuleStatus = 'disponivel' | 'em_breve';

export interface NavModule {
  key: string;
  label: string;
  href: string;
  status: ModuleStatus;
}

export interface NavArea {
  key: string;
  label: string;
  modules: NavModule[];
}

export const NAVIGATION: NavArea[] = [
  {
    key: 'visao-geral',
    label: 'Visão geral',
    modules: [{ key: 'dashboard', label: 'Dashboard', href: '/dashboard', status: 'disponivel' }],
  },
  {
    key: 'comercial',
    label: 'Inteligência comercial',
    modules: [
      { key: 'vendas', label: 'Mapa de vendas', href: '/vendas', status: 'em_breve' },
      { key: 'crm', label: 'CRM', href: '/crm', status: 'em_breve' },
      { key: 'clientes', label: 'Clientes', href: '/clientes', status: 'em_breve' },
    ],
  },
  {
    key: 'financeira',
    label: 'Gestão financeira',
    modules: [
      { key: 'financeiro', label: 'Financeiro', href: '/financeiro', status: 'em_breve' },
      { key: 'auditoria', label: 'Auditoria', href: '/auditoria', status: 'em_breve' },
      { key: 'compras', label: 'Compras', href: '/compras', status: 'em_breve' },
      { key: 'estoque', label: 'Estoque', href: '/estoque', status: 'em_breve' },
    ],
  },
  {
    key: 'estrategica',
    label: 'Gestão estratégica',
    modules: [
      { key: 'alertas', label: 'Central de alertas', href: '/alertas', status: 'em_breve' },
      { key: 'planos-de-acao', label: 'Planos de ação', href: '/planos-de-acao', status: 'em_breve' },
      { key: 'relatorios', label: 'Relatórios', href: '/relatorios', status: 'em_breve' },
    ],
  },
  {
    key: 'administracao',
    label: 'Administração',
    modules: [
      { key: 'integracao-hits', label: 'Integração HITS', href: '/integracao-hits', status: 'em_breve' },
      { key: 'configuracoes', label: 'Configurações', href: '/configuracoes', status: 'em_breve' },
    ],
  },
];
