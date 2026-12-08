import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icons';
import { NAVIGATION } from '@/navigation';

const MODULES = NAVIGATION.flatMap((a) => a.modules.map((m) => ({ ...m, area: a.label }))).filter((m) => m.key !== 'dashboard');
const slug = (href: string) => href.replace(/^\//, '');

export const dynamicParams = false;
export function generateStaticParams() {
  return MODULES.map((m) => ({ modulo: slug(m.href) }));
}

export async function generateMetadata({ params }: { params: Promise<{ modulo: string }> }): Promise<Metadata> {
  const { modulo } = await params;
  return { title: MODULES.find((m) => slug(m.href) === modulo)?.label ?? 'Módulo' };
}

/** Módulos ainda não construídos: a navegação já existe, o conteúdo chega nas próximas etapas. */
export default async function ModulePage({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = await params;
  const m = MODULES.find((x) => slug(x.href) === modulo);
  if (!m) notFound();
  return (
    <>
      <Link href="/dashboard" className="link" style={{ alignSelf: 'flex-start' }}>← Dashboard</Link>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="sub">{m.area}</span>
        <h1 className="h1">{m.label}</h1>
      </div>
      <div className="card" style={{ padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12, maxWidth: 560 }}>
        <span style={{ width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', background: 'var(--surface-2)', border: '1px solid var(--line)', color: 'var(--acc)' }}><Icon name={m.key} /></span>
        <h2 className="h2">Em construção</h2>
        <p className="sub" style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>Este módulo entra nas próximas etapas, seguindo o mesmo padrão do Dashboard: visão executiva, análise e plano de ação.</p>
        <Link href="/dashboard" className="btn">Voltar ao Dashboard</Link>
      </div>
    </>
  );
}
