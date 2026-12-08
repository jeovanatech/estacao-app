# Diagnóstico de performance — estrutura atual (Etapa 1)

Data: 8 de dezembro de 2026. Nenhuma alteração estrutural foi feita para este diagnóstico.

## Contexto

O que existe hoje é a fundação técnica: monorepo, pacotes de domínio e métricas, esquema do banco, worker e uma página provisória. Ainda não há telas reais, gráficos nem consultas ao banco a partir da interface. Por isso, o diagnóstico tem duas partes: **o que foi medido** na estrutura atual e **os gargalos previstos** para as próximas etapas, com a solução que já fica definida.

As metas (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1) são referências de qualidade, não medições anteriores do app.

## 1. Medições da estrutura atual

Build de produção do Next.js 16, página inicial provisória, medido com Chromium headless.

| Cenário | Carregamento | LCP | CLS | Requisições | Transferido |
|---|---|---|---|---|---|
| Computador (sem limitação) | 0,23 s | 0,18 s | 0,000 | 7 | 189 KB |
| Celular, 4G lento (1,6 Mbps, 150 ms) e CPU 4× mais lenta | 1,51 s | 1,24 s | **0,098** | 7 | 189 KB |

- Rota estática (pré-renderizada), sem consultas ao banco.
- JavaScript total do build: ~560 KB sem compressão, quase todo do próprio React/Next.
- INP não foi medido: a página provisória não tem interações.

## 2. Gargalos encontrados

| # | Onde | Problema | Impacto | Solução proposta |
|---|---|---|---|---|
| 1 | Página provisória | Logo em `<img>` com `width` sem `height` | CLS de 0,098 no celular, no limite da meta | Usar `next/image` com dimensões declaradas. A página provisória será substituída na Etapa 3 já com isso. |
| 2 | `public/logo-estacao-branca.png` | PNG de 54 KB e 763×613 px, exibido com 160 px | Peso desnecessário na primeira dobra | Logo vetorial (SVG) ou versões AVIF/WebP no tamanho exibido. O arquivo vetorial também habilita a animação de abertura traço a traço. |
| 3 | Fontes | Hoje não há fonte web; a proposta usa uma única família (Inter, Geist ou Manrope) | Risco de CLS e atraso no texto | `next/font` auto-hospedado, só os pesos usados, `display: swap` com fallback ajustado. |
| 4 | Esquema do banco | `sale_item` sem índice por venda; `payment` sem índice por categoria | Consultas de CMV e de ticket podem varrer a tabela inteira com o crescimento do histórico | Adicionar índices `sale_item(sale_id)` e `payment(unit, category_id, paid_on)` na Etapa 3, com migração revisável. |
| 5 | CI | Não há verificação automática de performance | Regressões passariam despercebidas | Adicionar Lighthouse CI com orçamento por rota (LCP, CLS, JS inicial) a partir da Etapa 3. Ferramenta gratuita. |

## 3. Gargalos previstos e decisões para evitá-los

| Risco | Por que importa | Decisão |
|---|---|---|
| Efeito de vidro (`backdrop-filter`) em muitos cards | Desfoque é caro para a GPU, principalmente no celular e com rolagem | Desfoque só em camadas fixas (menu, cabeçalho, janelas, login). Cards com gradiente pré-composto. Troca automática por fundo sólido em aparelhos fracos. |
| Biblioteca de gráficos (Recharts) | Pode somar mais de 100 KB de JavaScript por rota | Carregar sob demanda, só nos níveis 2 e 3. Minigráficos do nível 1 em SVG puro gerado no servidor. |
| Cálculo de indicadores a cada visita | Agregações sobre meses de vendas e pagamentos deixam a página lenta | O worker grava `metric_snapshot` por (indicador, escopo, período). A página só lê snapshots já prontos. |
| Muitas consultas por página | Latência soma, principalmente com banco em São Paulo | Uma consulta por card, executadas em paralelo, com streaming (`Suspense`) para cada card aparecer quando estiver pronto. |
| Recarregar dados ao trocar filtro ou voltar | Sensação de lentidão | Cache por (unidade, período), invalidado ao fim de cada sincronização. Estado do filtro na URL para o voltar funcionar. |
| Sincronização com o HITS | Se rodasse na requisição, travaria a tela | Já está no worker, com tentativas em 5, 15 e 60 minutos. A interface só mostra o estado. |
| Abertura animada | Poderia atrasar o acesso | Uma vez por sessão, sem bloquear: o app carrega por trás e qualquer toque pula. |
| Fotos | Imagens grandes pesam no login e nos cards de módulo | AVIF/WebP no tamanho exibido, `priority` só na foto do login, lazy no resto. |
| Conexões lentas | O gestor pode acessar fora da pousada, pelo celular | Shell leve primeiro, esqueletos com tamanho final, nenhum card bloqueia os outros. Testar sempre com 4G lento. |

## 4. Acessibilidade e facilidade de navegação

Na estrutura atual não há telas para avaliar. A proposta visual revisada já incorpora:

- texto mínimo de 14 px e corpo de 16 px;
- toque mínimo de 44 px e botões de 48 px;
- ícones sempre com texto no menu;
- situação dos indicadores em palavras e símbolos, não só em cor;
- cinza secundário ajustado para contraste AA;
- três níveis de informação, com o nível executivo como padrão.

## 5. Como será medido daqui em diante

- Em cada etapa: medição de LCP, INP e CLS nas rotas novas, no computador e no celular com 4G lento, registrada no relatório da etapa.
- Em produção: métricas reais de uso (Web Vitals) coletadas pelo próprio app, sem serviço pago adicional.
- Orçamento de JavaScript inicial por rota de até 170 KB comprimidos.

## 6. Próximos passos sugeridos (dependem de aprovação)

1. Aprovar a proposta visual revisada.
2. Etapa 3 já com: `next/image` e `next/font`, índices novos, carregamento por card com streaming, Lighthouse CI.
3. Receber o logo em formato vetorial (SVG, AI ou PDF).
