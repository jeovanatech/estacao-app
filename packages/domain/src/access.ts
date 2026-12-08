/** Perfis e permissões. Configuráveis no app; estes são os padrões iniciais. */
export const PERMISSIONS = [
  'dashboard.ver',
  'financeiro.ver',
  'auditoria.ver',
  'clientes.ver',
  'clientes.dados_pessoais',
  'alertas.gerir',
  'planos.gerir',
  'integracao.gerir',
  'configuracoes.gerir',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export type RoleKey = 'proprietario' | 'gestor' | 'financeiro' | 'recepcao';

export const DEFAULT_ROLES: Record<RoleKey, { label: string; permissions: Permission[] }> = {
  proprietario: { label: 'Proprietário', permissions: [...PERMISSIONS] },
  gestor: {
    label: 'Gestor',
    permissions: ['dashboard.ver', 'financeiro.ver', 'clientes.ver', 'alertas.gerir', 'planos.gerir'],
  },
  financeiro: {
    label: 'Financeiro',
    permissions: ['dashboard.ver', 'financeiro.ver', 'auditoria.ver', 'alertas.gerir', 'planos.gerir'],
  },
  recepcao: { label: 'Recepção', permissions: ['dashboard.ver', 'clientes.ver'] },
};

export function can(role: RoleKey, permission: Permission): boolean {
  return DEFAULT_ROLES[role].permissions.includes(permission);
}
