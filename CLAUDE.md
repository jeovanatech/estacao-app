# Estação App — instruções do projeto

- Antes de qualquer implementação, leia e siga `docs/diretrizes.md` (performance, UX e usabilidade). São requisitos permanentes, não sugestões.
- Decisões aprovadas e pendentes: `docs/decisoes.md`. Arquitetura: `docs/arquitetura.md`. Indicadores: `docs/indicadores.md`. Integração: `docs/integracao-hits.md`.
- Interface em pt-BR, moeda BRL, fuso America/Fortaleza. Dinheiro em centavos inteiros.
- Cálculos são determinísticos e testados; a IA só interpreta resultados.
- Dados simulados ficam isolados, identificados e nunca misturados com dados reais.
- Integração com o HITS é somente leitura. Não inventar endpoints, credenciais ou estruturas do HITS.
- Nenhum serviço pago, decisão irreversível ou regra de negócio não validada sem aprovação da Jeovana.
- Cada etapa termina com o relatório: o que foi desenvolvido, o que está funcional, o que usa dados simulados, o que depende de integração, o que precisa de validação, próximos passos.
