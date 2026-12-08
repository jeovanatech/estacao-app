import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/icons';
import { NAVIGATION } from '@/navigation';

export const metadata: Metadata = { title: 'Menu' };

/** Menu completo para o celular: todas as áreas e módulos, com nome escrito e área de toque generosa. */
export default function MenuPage() {
  return (
    <>
      <h1 className="h1">Menu</h1>
      {NAVIGATION.map((area) => (
        <section key={area.key} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="sub" style={{ fontSize: 13, fontWeight: 500, padding: '0 4px 6px' }}>{area.label}</span>
          <div className="card" style={{ overflow: 'hidden' }}>
            {area.modules.map((m, i) => (
              <Link key={m.key} href={m.href} style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 52, padding: '0 16px', color: 'var(--tx)', fontSize: 16, fontWeight: 500, borderTop: i ? '1px solid var(--line)' : 0 }}>
                <span style={{ color: 'var(--acc)', display: 'flex' }}><Icon name={m.key} /></span>{m.label}
                <span style={{ marginLeft: 'auto', color: 'var(--tx-3)', display: 'flex' }}><Icon name="chevronRight" size={16} /></span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
