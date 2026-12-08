/** Esqueleto no tamanho final dos cards: a página aparece na hora e nada pula quando os dados chegam. */
export default function Loading() {
  return (
    <div className="grid" aria-busy="true" aria-label="Carregando">
      {['s12', 's8', 's4', 's6', 's3', 's3', 's3', 's3'].map((c, i) => (
        <div key={i} className={`card ${c}`} style={{ height: c === 's12' ? 120 : 180, background: 'linear-gradient(90deg, var(--surface) 0, var(--surface-2) 50%, var(--surface) 100%)', backgroundSize: '600px 100%', animation: 'sk 1.4s linear infinite' }} />
      ))}
      <style>{`@keyframes sk { from { background-position: -300px 0 } to { background-position: 300px 0 } }`}</style>
    </div>
  );
}
