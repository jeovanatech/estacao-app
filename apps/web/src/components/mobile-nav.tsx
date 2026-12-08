'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from './icons';

const ITEMS = [
  { href: '/dashboard', label: 'Início', icon: 'dashboard' },
  { href: '/vendas', label: 'Vendas', icon: 'vendas' },
  { href: '/financeiro', label: 'Financeiro', icon: 'financeiro' },
  { href: '/alertas', label: 'Alertas', icon: 'alertas' },
  { href: '/menu', label: 'Menu', icon: 'menu' },
];

/** Barra inferior do celular: cinco destinos fixos, sempre com nome escrito. */
export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="mnav" aria-label="Navegação">
      {ITEMS.map((i) => (
        <Link key={i.href} href={i.href} aria-current={pathname.startsWith(i.href) ? 'page' : undefined}>
          <Icon name={i.icon} size={22} />{i.label}
        </Link>
      ))}
      <style>{`
        .mnav { display: none; }
        @media (max-width: 860px) {
          .mnav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 10; display: flex; padding: 4px 8px calc(10px + env(safe-area-inset-bottom)); background: var(--glass); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border-top: 1px solid var(--line); }
          .mnav a { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; min-height: 54px; justify-content: center; font-size: 12px; font-weight: 500; color: var(--tx-2); }
          .mnav a[aria-current='page'] { color: var(--acc); }
          main { padding-bottom: 96px !important; }
        }
      `}</style>
    </nav>
  );
}
