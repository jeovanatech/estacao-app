# Estação App

Plataforma de inteligência comercial, financeira e operacional da Estação Bananeiras
(pousada e restaurante, Bananeiras/PB). Funciona como camada de inteligência sobre o
sistema de gestão HITS, que continua sendo o sistema principal de registro.

> **Situação:** Etapa 1 (fundação técnica). O app ainda usa **dados simulados**, sem
> valor de diagnóstico. Nenhuma integração real com o HITS está ativa.

## Estrutura

```
apps/
  web/            Next.js: interface (shell e Dashboard chegam na Etapa 3)
  worker/         rotinas em segundo plano: sincronização, indicadores, alertas
packages/
  domain/         tipos de negócio, dinheiro em centavos, datas em America/Fortaleza, períodos
  metrics/        motor de indicadores (funções puras e testadas)
  integrations/   contrato de adaptador, dados simulados, importação de relatórios
  db/             esquema Drizzle (PostgreSQL) e migrações
  ui/             tokens do design system e formatação pt-BR
docs/             arquitetura, metodologia dos indicadores e decisões
```

Regra de dependência: `web`/`worker` → `metrics` → `domain` ← `integrations`.
A interface nunca conhece o formato do HITS.

## Como rodar

Requisitos: Node 22+ e pnpm 10.

```bash
pnpm install
pnpm test        # testes dos cálculos
pnpm typecheck
pnpm --filter @estacao/web dev
```

Copie `.env.example` para `.env` para desenvolvimento local. Em produção, credenciais
ficam apenas no painel de variáveis secretas da hospedagem, nunca no código.

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Metodologia dos indicadores](docs/indicadores.md)
- [Integração com o HITS](docs/integracao-hits.md)
- [Registro de decisões](docs/decisoes.md)
