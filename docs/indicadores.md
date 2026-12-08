# Metodologia dos indicadores

Toda razão guarda numerador e denominador (`Ratio`). Agregações somam numeradores e
denominadores; **nunca** fazem média simples de percentuais. Denominador zero resulta em
"informação insuficiente".

| Indicador | Fórmula | Escopos |
| --- | --- | --- |
| Faturamento | soma das contas não canceladas | Geral, Pousada, Restaurante |
| Taxa de ocupação | diárias vendidas ÷ (quartos ativos × dias) | Geral, Pousada |
| Diária média | receita de diárias ÷ diárias vendidas | Geral, Pousada |
| Ticket médio do restaurante | faturamento do restaurante ÷ contas fechadas | Geral, Restaurante |
| Margem operacional | (receita − despesas) ÷ receita | todos |
| Taxa de recorrência | clientes do período que já compraram antes ÷ clientes do período | todos |
| CMV gerencial | pagamentos elegíveis de mercadorias ÷ faturamento do mesmo escopo e período | Geral, Restaurante |

## CMV gerencial

Metodologia da administração da Estação, baseada em caixa:

CMV gerencial (%) = pagamentos elegíveis de mercadorias no período ÷ faturamento do período × 100

- Categorias elegíveis são configuradas pelo gestor (`cmv_category_rule`).
- Trimestral e semestral: soma dos pagamentos ÷ soma do faturamento dos meses.
- Meta inicial de 30%, configurável por unidade (`goal`).
- Desvio em pontos percentuais e em reais (pagamentos acima do que a meta permitiria).
- Diferente do CMV contábil (movimentação de estoque) e do CMV teórico (fichas técnicas).

Os escopos de cada indicador estão em `packages/metrics/src/registry.ts`. As regras do CMV
por unidade (incluindo se a pousada tem CMV próprio) serão validadas com dados reais.
