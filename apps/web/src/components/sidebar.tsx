'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAVIGATION } from '@/navigation';
import { Icon } from './icons';

/**
 * Menu lateral retrátil. Aberto por padrão, com ícone e nome escrito.
 * O estado fechado é guardado no aparelho e aplicado antes da primeira pintura (sem deslocar o layout).
 */
export function Sidebar({ alertCount }: { alertCount: number }) {
  const pathname = usePathname();

  function toggle() {
    const d = document.documentElement;
    const closed = d.dataset.menu === 'fechado';
    if (closed) delete d.dataset.menu;
    else d.dataset.menu = 'fechado';
    try { localStorage.setItem('menu', closed ? 'aberto' : 'fechado'); } catch {}
  }

  return (
    <nav className="sidebar" aria-label="Navegação principal">
      <div className="sb-top">
        <Link href="/dashboard" className="sb-brand" aria-label="Estação · início"><span className="sym" style={{ height: 26 }} /></Link>
        <button type="button" className="sb-toggle" onClick={toggle} aria-label="Recolher ou expandir o menu" title="Recolher ou expandir o menu">
          <Icon name="painel" />
        </button>
      </div>
      {NAVIGATION.map((area) => (
        <div key={area.key} className="sb-area">
          <div className="sb-group">{area.label}</div>
          {area.modules.map((m) => {
            const active = pathname === m.href || pathname.startsWith(`${m.href}/`);
            return (
              <Link key={m.key} href={m.href} className="sb-item" aria-current={active ? 'page' : undefined} title={m.label} prefetch={m.status === 'disponivel'}>
                <Icon name={m.key} />
                <span className="sb-label">{m.label}</span>
                {m.key === 'alertas' && alertCount > 0 && <span className="pill pill-atencao sb-badge">{alertCount}</span>}
              </Link>
            );
          })}
        </div>
      ))}
      <div className="sb-user">
        <span className="sb-avatar" aria-hidden="true">JE</span>
        <span className="sb-label" style={{ display: 'flex', flexDirection: 'column', fontSize: 14, fontWeight: 500 }}>
          Jeovana<span className="sub" style={{ fontSize: 13, fontWeight: 400 }}>Administradora</span>
        </span>
      </div>
      <style>{`
        .sidebar { position: sticky; top: 0; height: 100vh; overflow-y: auto; width: var(--sidebar); flex: none; padding: 16px 12px; display: flex; flex-direction: column; gap: 2px; background: var(--surface); border-right: 1px solid var(--line); }
        html[data-menu='fechado'] .sidebar { width: var(--sidebar-closed); }
        html[data-menu='fechado'] .sb-label, html[data-menu='fechado'] .sb-group, html[data-menu='fechado'] .sb-brand, html[data-menu='fechado'] .sb-badge { display: none; }
        html[data-menu='fechado'] .sb-area { border-top: 1px solid var(--line); margin-top: 8px; padding-top: 8px; }
        html[data-menu='fechado'] .sb-top { justify-content: center; }
        .sb-top { display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding: 0 0 8px 10px; }
        .sb-toggle { width: 40px; height: 40px; border: 0; border-radius: var(--r-sm); background: none; color: var(--tx-3); display: grid; place-items: center; cursor: pointer; }
        .sb-toggle:hover { background: var(--surface-2); color: var(--tx); }
        .sb-group { font-size: 13px; font-weight: 500; color: var(--tx-3); padding: 14px 12px 6px; white-space: nowrap; }
        .sb-item { position: relative; display: flex; align-items: center; gap: 12px; min-height: 42px; padding: 0 12px; border-radius: var(--r-sm); color: var(--tx-2); font-size: 15px; font-weight: 500; white-space: nowrap; transition: background-color var(--fast) ease, color var(--fast) ease; }
        .sb-item:hover { background: var(--surface-2); color: var(--tx); }
        .sb-item[aria-current='page'] { background: var(--acc-bg); color: var(--tx); }
        .sb-item[aria-current='page']::before { content: ''; position: absolute; left: 0; top: 10px; bottom: 10px; width: 3px; border-radius: 3px; background: var(--acc); }
        .sb-badge { margin-left: auto; font-size: 12px; padding: 0 7px; }
        .sb-user { margin-top: auto; display: flex; align-items: center; gap: 10px; padding: 14px 8px 0; border-top: 1px solid var(--line); }
        .sb-avatar { flex: none; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--acc-bg); color: var(--acc); font-size: 13px; font-weight: 600; }
        @media (max-width: 860px) { .sidebar { display: none; } }
      `}</style>
    </nav>
  );
}
