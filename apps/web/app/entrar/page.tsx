import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Entrar' };

/**
 * Tela de acesso no visual aprovado. PRÉVIA: a autenticação (usuários, perfis e senhas)
 * entra em etapa própria; aqui nenhum dado é enviado ou guardado.
 */
export default function EntrarPage() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32 }}>
        <span className="sym" role="img" aria-label="Estação" style={{ height: 44 }} />
        <form action="/dashboard" className="card" style={{ width: '100%', padding: 32, borderRadius: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h1 className="h1" style={{ fontSize: 24 }}>Entrar</h1>
            <span className="sub" style={{ fontSize: 15 }}>Estação App · Pousada e Restaurante</span>
          </div>
          <label className="fld">E-mail<input type="email" placeholder="seu e-mail" autoComplete="username" /></label>
          <label className="fld">
            <span className="row">Senha<a href="#" style={{ fontSize: 14 }}>Esqueci a senha</a></span>
            <input type="password" placeholder="Sua senha" autoComplete="current-password" />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 40, fontSize: 15, color: 'var(--tx-2)' }}>
            <input type="checkbox" defaultChecked style={{ width: 18, height: 18, accentColor: 'var(--brand)' }} />Manter conectado neste aparelho
          </label>
          <button type="submit" className="btn btn-primary" style={{ minHeight: 48, fontSize: 16 }}>Entrar</button>
          <p className="sub" style={{ margin: 0, fontSize: 13, textAlign: 'center' }}>Prévia visual: o acesso com senha será ativado na etapa de autenticação.</p>
        </form>
      </div>
      <style>{`
        .fld { display: flex; flex-direction: column; gap: 8px; font-size: 14px; font-weight: 500; color: var(--tx-2); }
        .fld input { height: 48px; border-radius: var(--r-sm); border: 1px solid var(--line-2); background: var(--surface-2); color: var(--tx); font: inherit; font-size: 16px; font-weight: 400; padding: 0 14px; outline: none; transition: border-color var(--fast), box-shadow var(--fast); }
        .fld input::placeholder { color: var(--tx-3); }
        .fld input:focus { border-color: var(--acc); box-shadow: 0 0 0 3px var(--acc-bg); }
      `}</style>
    </main>
  );
}
