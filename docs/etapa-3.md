# Etapa 3 — Shell do aplicativo e Dashboard (dados simulados)

Direção visual aprovada: **Quiet Tech**, fonte única **Inter**.

## O que foi desenvolvido

- **Tema Quiet Tech** em variáveis CSS (`packages/ui/src/tokens.css`): grafite com fundo esverdeado, verdes dessaturados, off-white. Modo escuro (padrão) e claro. O claro segue o sistema até a pessoa escolher no botão de tema (sistema → claro → escuro), e a escolha fica salva no aparelho.
- **Abertura mínima**: o símbolo aparece com uma linha fina, em cerca de 1,3 s. Ela aparece uma vez por sessão, some com qualquer toque e não aparece para quem pediu menos movimento ao sistema.
- **Símbolo original**, sem redesenho, aplicado como máscara em tom monocromático suave. Também é o ícone da aba e do celular.
- **Menu lateral** recolhível, com estado salvo. No celular, barra inferior com Início, Vendas, Financeiro, Alertas e Menu.
- **Dashboard** nos três níveis: Visão executiva, Análise e Plano de ação.
  - Filtros de unidade (Geral, Pousada, Restaurante) e de período (Mês, Trimestre, Ano). Ficam no endereço da página, então o botão Voltar funciona.
  - Indicadores principais: faturamento com projeção, CMV do restaurante, resultado operacional, ocupação da pousada e ticket médio. Cada um mostra o que representa, a situação, a distância da meta, a comparação com o período anterior e a ação recomendada.
  - Indicadores só da pousada somem no filtro Restaurante, e vice-versa.
  - Resumo gerado por regras, sem IA. Até 2 alertas na tela, com link para os demais.
  - Análise: CMV de 6 meses contra a meta, com fatos, hipóteses e informações que faltam. Plano de ação de exemplo.
- **Avaliação de indicadores** (`packages/metrics/src/assessment.ts`): classifica em bom, perto da meta, atenção ou falta informação, e calcula a projeção linear. Tudo determinístico e testado.
- **Login**: prévia visual limpa, sem foto e sem frase. A senha ainda não funciona.
- **Demais módulos**: páginas "Em construção" com navegação real.

## O que está funcional

- Navegação completa, tema claro/escuro, menu, filtros, níveis e Voltar.
- Cálculos do dashboard: 25 testes passando (18 em métricas, 7 no dashboard). Typecheck e build passando.
- Performance medida no build de produção:

| Cenário | LCP | CLS | Pior interação | Troca de nível | Voltar |
|---|---|---|---|---|---|
| Computador, sem abertura | 132 ms | 0 | 56 ms | 68 ms | 37 ms |
| Computador, com abertura | 924 ms | 0 | 64 ms | 75 ms | 45 ms |
| Celular, 4G lento + CPU 4× | ~870 ms | 0 | ≤40 ms | ~315 ms | ~125 ms |

Metas: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. JavaScript transferido: cerca de 147 KB (orçamento 170 KB). Gráficos em SVG gerado no servidor, sem JavaScript no navegador.

## O que usa dados simulados

Tudo o que aparece no dashboard vem de `apps/web/src/server/simulated.ts`, sobre o gerador simulado de `@estacao/integrations`. Todas as telas mostram o selo "Dados simulados". Isso inclui as metas e o plano de ação. Distorções conhecidas do simulador, que **não** são diagnóstico:

- Resultado do mês negativo (−R$ 37,6 mil), porque as despesas fixas caem no dia 5.
- Ocupação baixa na pousada (18,8%).
- Receita da pousada reconhecida no checkout.

## O que depende de integração

- Autenticação: login e perfis.
- Tabela real de metas.
- Integração HITS (Etapa 4) e snapshots no banco.
- Os módulos Vendas, Financeiro, CRM e demais.

## O que precisa de validação (Jeovana)

1. Tolerâncias para "perto da meta", hoje provisórias e concentradas em `ASSESSMENT_RULES`: faturamento e ticket 5% relativo, ocupação 5 pontos, CMV 1 ponto, margem 2 pontos.
2. A comparação "até hoje": o mês corrente até hoje contra o mesmo número de dias do mês anterior e do mesmo mês do ano passado.
3. A projeção linear do faturamento contra a meta.
4. O CMV no filtro Geral, que usa só o restaurante.
5. As metas simuladas: pousada R$ 230 mil/mês, restaurante R$ 180 mil/mês, ocupação 60%, CMV 30%, ticket R$ 170, margem 20%.

## Observação técnica

Tailwind não foi adicionado. O estilo usa variáveis CSS e poucas classes próprias, o que é mais leve e suficiente.

## Próximos passos

- Validar os itens acima.
- Etapa 4: reconhecimento do HITS, que depende do contato com a APP Sistemas.
- Autenticação e tabela de metas.
- Enviar o símbolo em vetor (SVG, AI ou PDF).
