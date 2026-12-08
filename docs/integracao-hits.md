# Integração com o HITS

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
