import { SOURCE_LABEL, type UnitSource } from '@estacao/domain';

const STATUS_TEXT: Record<UnitSource['status'], string> = {
  sem_fonte: 'sem fonte de dados',
  simulado: 'dados simulados',
  atualizado: 'atualizado',
  desatualizado: 'desatualizado',
  erro: 'falha na última atualização',
};

function when(d: Date | null): string {
  if (!d) return '';
  return ' às ' + new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Fortaleza' }).format(d);
}

/** Linha discreta com a origem e a última atualização de cada operação. */
export function SourceStatus({ sources }: { sources: UnitSource[] }) {
  return (
    <p className="sub" style={{ fontSize: 13, margin: '0 0 12px' }} aria-label="Origem dos dados">
      {sources.map((s, i) => (
        <span key={s.unit}>
          {i > 0 && ' · '}
          {s.unit === 'pousada' ? 'Pousada' : 'Restaurante'}:{' '}
          {s.sourceSystem && s.sourceSystem !== 'mock' ? `${SOURCE_LABEL[s.sourceSystem]}, ${STATUS_TEXT[s.status]}${s.status === 'atualizado' ? when(s.lastSyncAt) : ''}` : STATUS_TEXT[s.status]}
        </span>
      ))}
    </p>
  );
}
