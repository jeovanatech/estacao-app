# Diretrizes permanentes — Performance, UX e usabilidade

Estas diretrizes valem para **todas** as implementações do Estação App. Nenhuma tela, componente ou efeito visual entra no projeto sem respeitá-las. Em caso de conflito entre estética e velocidade ou facilidade de uso, vence a velocidade e a facilidade de uso.

## Os quatro pilares

1. **Performance:** rápido para acessar e operar.
2. **Usabilidade:** intuitivo para diferentes perfis de gestores, sem treinamento extenso.
3. **Estética:** sofisticado, contemporâneo e fiel à marca Estação.
4. **Inteligência:** dados interpretados e convertidos em decisões.

## 1. Metas de performance

Medidas no percentil 75, em celular intermediário com 4G lento e em computador comum.

| Métrica | Meta |
|---|---|
| LCP (maior conteúdo visível) | até 2,5 s |
| INP (resposta à interação) | até 200 ms |
| CLS (estabilidade do layout) | até 0,1 |
| Resposta visual a um clique | imediata (menos de 100 ms) |
| JavaScript inicial por rota | até 170 KB comprimidos |

Regras práticas:

- **Carregamento progressivo.** O shell (menu, cabeçalho, filtros) aparece primeiro; cada card carrega sozinho, com esqueleto do mesmo tamanho do conteúdo final. O usuário navega antes de tudo terminar.
- **Dados prontos, não calculados na hora.** Indicadores vêm de tabelas de snapshot já calculadas pelo worker. A página não roda agregações pesadas a cada visita.
- **Cache.** Respostas por (unidade, período) ficam em cache e são invalidadas quando uma sincronização termina. Voltar a uma página já vista é instantâneo.
- **Sem consultas repetidas.** Uma consulta por card no máximo; nada de N+1. Toda consulta nova é revisada com `EXPLAIN` e índice adequado.
- **Sincronização em segundo plano.** O HITS é lido pelo worker. A interface só mostra "Atualizando…" num chip discreto; nunca trava a tela.
- **Componentes de servidor por padrão.** Só vira componente de cliente o que tem interação. Gráficos são carregados sob demanda.
- **Imagens otimizadas.** Fotos em AVIF/WebP, no tamanho exibido, com `width` e `height` declarados (evita CLS), lazy fora da primeira dobra. Fotos só em abertura, login, boas-vindas e cards de acesso a módulos.
- **Fonte.** Uma única família tipográfica (Inter recomendada; Geist e Manrope em avaliação), auto-hospedada via `next/font`, só com os pesos usados e fallback de métricas ajustadas. Sem serifas nem itálicos decorativos.

## 2. Vidro, profundidade e movimento sem custo

- **Desfoque (`backdrop-filter`) só em camadas fixas:** menu lateral, cabeçalho fixo, janelas e login. No máximo 3 camadas com desfoque na tela. Cards usam gradiente translúcido pré-composto, que dá o mesmo efeito sobre o fundo fixo sem custo de GPU.
- **Animações só com `transform` e `opacity`.** Nada de animar `width`, `height`, `top`, sombras ou desfoque em loop.
- **Durações de 150 a 300 ms.** Exceção: a abertura da marca (até ~4 s), exibida **uma vez por sessão**; nas demais entradas, fade de 300 ms. A abertura nunca bloqueia o carregamento: o app carrega por trás dela e qualquer toque pula a animação.
- **`prefers-reduced-motion`:** todas as animações se desligam.
- Em aparelhos fracos (detecção por `hardwareConcurrency`/`deviceMemory`), o desfoque é trocado por fundo sólido translúcido.

## 3. Perfil de usuário e usabilidade

Um dos principais usuários é o proprietário, por volta de 60 anos. O app deve ser usado sem treinamento.

- **Texto:** mínimo de 14 px; corpo de 16 px. Contraste WCAG AA em todo texto (4,5:1; 3:1 para números grandes).
- **Toque:** áreas de no mínimo 44 × 44 px; botões principais com 48 px de altura.
- **Ícone sempre com texto** no menu e nos botões principais. Nada de ação escondida só em ícone.
- **Menus em português claro**, sem siglas sem explicação (CMV sempre com dica "O que é?").
- **Navegação previsível:** mesmo menu em todas as telas; "← Voltar" visível em toda página interna; o botão voltar do navegador sempre funciona (estado de filtros e nível na URL).
- **Filtros simples:** sempre com o nome escrito ("Unidade: Geral", "Período: Dezembro"), com períodos prontos.
- **Pouca informação por vez:** o nível executivo mostra no máximo 4 indicadores principais e 2 a 3 alertas; o resto fica a um clique.
- **Confirmação clara** em ações importantes, e "Desfazer" quando possível.
- **Sem gestos obrigatórios** (arrastar, pinçar, toque longo). Tudo tem botão visível.
- **Cor nunca sozinha:** situação sempre com símbolo e palavra (✓ Bom, ≈ Perto da meta, ! Atenção, ? Falta informação). Laranja só para atenção. Sem amarelo.

## 4. Três níveis de profundidade

Toda área de análise segue a mesma lógica, na mesma interface:

| Nível | Pergunta | Conteúdo |
|---|---|---|
| 1 · Visão executiva | O que preciso saber hoje? | Poucos indicadores com contexto, resumo em uma frase, alertas prioritários |
| 2 · Análise | Por que isso está acontecendo? | Comparativos, gráficos, histórico, causas (fato, hipótese, falta informação) |
| 3 · Plano de ação | O que vamos fazer a respeito? | Ações com responsável, meta, prazo, progresso de execução e resultado medido |

O nível 1 é o padrão ao abrir o app. Os níveis 2 e 3 estão a um clique, a partir do próprio indicador.

## 5. Anatomia de um indicador

Sempre que possível, todo indicador mostra:

1. **O que representa**, numa frase simples.
2. **Se é positivo ou negativo**, em palavras.
3. **Como está em relação à meta.**
4. **Como está em relação ao período anterior.**
5. **Ação recomendada**, a um clique (leva ao nível 2 ou 3).

## 6. Checklist de cada entrega

- [ ] Metas de performance medidas na rota alterada (desktop e celular com 4G lento) e registradas no relatório da etapa.
- [ ] JavaScript inicial da rota dentro do orçamento.
- [ ] Imagens com dimensões declaradas; nada desloca o layout ao carregar.
- [ ] Contraste AA, toque ≥ 44 px, texto ≥ 14 px, ícone com texto.
- [ ] Testado com teclado e com `prefers-reduced-motion`.
- [ ] Nenhuma consulta nova sem índice; nenhuma consulta repetida por card.
- [ ] Indicadores novos seguem a anatomia da seção 5 e o nível correto da seção 4.
