# Arquitetura

Fluxo de dados:

HITS → conector (adaptador) → dados de origem (`raw_record`) → normalização e validação →
banco do Estação App → motor de indicadores → motor de alertas → camada de inteligência → interface.

## Princípios

- **Adaptadores substituíveis.** Toda fonte implementa `SourceAdapter`
  (`packages/integrations/src/core/adapter.ts`). Trocar dados simulados pelo HITS é trocar
  o adaptador, sem mexer em indicadores ou telas.
- **Somente leitura.** Nenhum adaptador tem método de escrita no HITS.
- **Rastreabilidade.** Todo registro externo guarda `source_system`, `source_id`,
  `source_updated_at`, `ingested_at`, `sync_run_id` e `checksum`. A unicidade
  (`source_system`, `source_id`) impede duplicidade.
- **Cálculos determinísticos.** Indicadores são funções puras em `packages/metrics`, com
  testes. A IA só interpreta indicadores já calculados.
- **Dados simulados isolados.** Ficam em ambiente separado, marcados com `source_system = mock`
  e prefixo `SIM-`. O adaptador simulado é recusado quando `APP_ENV=production`.
- **Dinheiro e datas.** Valores em centavos (inteiros). Datas de negócio no fuso
  America/Fortaleza.

## Atualização automática

O worker roda hospedado, sem depender de computador local. Rotinas padrão em
`apps/worker/src/jobs.ts`. Em falha, a sincronização tenta de novo em 5, 15 e 60 minutos,
preserva os últimos dados válidos e marca os indicadores como desatualizados.
