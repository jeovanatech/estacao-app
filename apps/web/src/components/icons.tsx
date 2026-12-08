/** Ícones de traço fino, desenhados para a grade de 24 px. Sempre acompanhados de texto. */
export const ICONS: Record<string, string> = {
  dashboard: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  vendas: 'M4 19l5-6 4 3 7-9M15 7h5v5',
  crm: 'M4 5h16v11H9l-5 4z',
  clientes: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2.5 20c.6-3.4 3.3-5 6.5-5s5.9 1.6 6.5 5M16.5 4.2a4 4 0 0 1 0 6.6M21.5 20c-.4-2.3-1.7-3.8-3.5-4.5',
  financeiro: 'M3 7h18v12H3zM3 11h18M7 15h4',
  auditoria: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.8-4.8',
  compras: 'M5 7h14l-1.2 12.5H6.2zM9 7a3 3 0 0 1 6 0',
  estoque: 'M3.5 8L12 3.5 20.5 8v8L12 20.5 3.5 16zM3.5 8L12 12.5 20.5 8M12 12.5v8',
  alertas: 'M12 4l9 16H3zM12 10v4.5M12 17.2v.3',
  'planos-de-acao': 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  relatorios: 'M6 3h8.5L19 7.5V21H6zM14 3v5h5M9 13h7M9 17h5',
  'integracao-hits': 'M8 12h8M7 8H6a4 4 0 0 0 0 8h1M17 8h1a4 4 0 0 1 0 8h-1',
  configuracoes: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.5v5M8 14.5v5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  painel: 'M3.5 4.5h17v15h-17zM9.5 4.5v15',
  chevronRight: 'M9 6l6 6-6 6',
  chevronLeft: 'M15 6l-6 6 6 6',
  sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  lua: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  auto: 'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18',
};

export function Icon({ name, size = 20, className = 'ic' }: { name: keyof typeof ICONS | string; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name] ?? ''} />
    </svg>
  );
}
