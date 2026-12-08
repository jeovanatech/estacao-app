import { NAVIGATION } from '@/navigation';
import { usingSimulatedData } from '@/env';

/**
 * Página provisória da Etapa 1 (fundação técnica).
 * O shell definitivo e o Dashboard chegam na Etapa 3, após a aprovação da proposta visual.
 */
export default function Home() {
  return (
    <main style={{ padding: 'var(--space-8)', maxWidth: 960, margin: '0 auto' }}>
      {usingSimulatedData && (
        <p role="status" style={{ background: 'var(--brand-orange-500)', color: '#1a0f08', padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-pill)', display: 'inline-block', fontSize: 'var(--font-size-sm)', fontWeight: 600 }}>
          Dados simulados, sem valor de diagnóstico
        </p>
      )}
      <img src="/logo-estacao-branca.png" alt="Estação Bananeiras" width={160} style={{ display: 'block', margin: 'var(--space-6) 0' }} />
      <h1 style={{ fontWeight: 300, fontSize: 'var(--font-size-display)', margin: 0 }}>Estação App</h1>
      <p style={{ color: 'var(--text-secondary)' }}>Fundação técnica. Estrutura de módulos por área de gestão:</p>
      {NAVIGATION.map((area) => (
        <section key={area.key} style={{ marginTop: 'var(--space-6)' }}>
          <h2 style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{area.label}</h2>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {area.modules.map((m) => (
              <li key={m.key} style={{ border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-pill)', padding: 'var(--space-2) var(--space-4)', color: 'var(--text-secondary)' }}>
                {m.label} <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)' }}>· em breve</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
