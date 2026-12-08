/**
 * Abertura da marca: só CSS, sem JavaScript próprio. Aparece quando o script de boot marca
 * html[data-abertura] (primeiro acesso da sessão). O app carrega por trás; um toque pula.
 */
export function Abertura() {
  return (
    <div className="abertura" aria-hidden="true">
      <span className="sym abertura-sym" />
      <span className="abertura-linha" />
      <style>{`
        .abertura { display: none; }
        html[data-abertura] .abertura {
          position: fixed; inset: 0; z-index: 50; display: grid; place-content: center; justify-items: center; gap: 22px;
          background: radial-gradient(700px 400px at 50% 40%, var(--amb), transparent 70%), var(--bg);
          animation: ab-out 250ms ease 1050ms forwards;
        }
        .abertura-sym { height: 72px; animation: ab-in 600ms var(--ease) 150ms both; }
        .abertura-linha { width: 64px; height: 1px; background: var(--acc); transform-origin: center; animation: ab-line 350ms var(--ease) 550ms both; }
        @keyframes ab-in { from { opacity: 0; clip-path: inset(100% 0 0 0); transform: scale(.97); } to { opacity: 1; clip-path: inset(0 0 0 0); transform: none; } }
        @keyframes ab-line { from { opacity: 0; transform: scaleX(0); } to { opacity: 1; transform: none; } }
        @keyframes ab-out { to { opacity: 0; visibility: hidden; transform: scale(1.02); } }
      `}</style>
    </div>
  );
}
