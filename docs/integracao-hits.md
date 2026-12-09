# Integração com o HITS

## Abrangência

O HITS é usado só na pousada. O restaurante terá fonte e integração próprias, ainda a definir.
Cada operação tem origem e última atualização próprias (`sync_run.unit`, `UnitSource`).
O escopo Geral só mostra resultado consolidado quando as duas operações cobrem o período
inteiro, e nunca soma dados reais com simulados (`scopeCoverage`).

## Informações do fornecedor (09/12/2026, Gilvan, APP Sistemas)

- Existe API para sistemas próprios, com custo, mediante desenvolvimento e contratação.
- Usuário exclusivo somente leitura: apenas pela conexão MCP IA + HITS.
- O MCP é só para consulta, sem executar ações ou alterar dados, e funciona exclusivamente
  com Claude e ChatGPT.
- Não há documentação técnica pública do MCP. Endereço do servidor, autenticação e lista de
  consultas foram solicitados ao fornecedor. O adaptador `hits-mcp` fica sem implementação
  até lá.
- O conector MCP adicionado no Claude vale só dentro das conversas. A atualização automática
  do app precisa de acesso próprio do servidor (API do Claude com o conector MCP, conexão
  direta ao MCP se permitida, ou a API contratada). A escolha depende da resposta do fornecedor.


Ordem de preferência (a primeira disponível é usada; podem ser combinadas por categoria):

1. API oficial
2. Webhooks ou conectores autorizados
3. Exportações programadas (e-mail, SFTP)
4. Automação de navegação autorizada por escrito pela APP Sistemas
5. Importação manual, apenas para desenvolvimento, validação e contingência

Regras:

- Somente leitura. Nada é gravado no HITS.
- Nenhum endpoint, formato ou autenticação do HITS é presumido antes da documentação oficial.
- Usuário exclusivo de integração, somente leitura. Credenciais apenas em variáveis secretas
  do servidor.
- Sem contornar captcha, verificação em duas etapas ou outros mecanismos de segurança.
- Os nomes de coluna em `packages/integrations/src/hits-files` são provisórios até termos um
  arquivo exportado real.
