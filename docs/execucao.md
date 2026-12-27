# Guia técnico

[Voltar ao projeto](../README.md) · [Desenvolver a interface](../ControleFinanceiro-UI/README.md)

## Execução local no Linux

O ambiente de referência usa Node.js 24.22.3, npm 11.19.1 e SDK .NET 10. Execute `./rodar-local.sh` na raiz do repositório e abra [o sistema local](http://127.0.0.1:5268/). Use `Ctrl+C` para encerrar o servidor.

O script instala as dependências da interface se necessário, compila a versão de produção e inicia o servidor `ControleFinanceiro.Local`. Ele escuta apenas em `127.0.0.1` e serve a interface e a API na mesma origem. Para usar a recarga automática durante o desenvolvimento, siga o [guia do Angular](../ControleFinanceiro-UI/README.md).

O SQLite armazena os dados em `.local/GerenciadorFinanceiro.db`. A chave de sessão é criada em `.local/jwt.key` e reaproveitada entre reinicializações. Mantenha esses arquivos privados. Use informações fictícias para experimentar o sistema.

## Sessão e permissões

Apenas login e cadastro aceitam requisições anônimas na API. Ao entrar pelo navegador, o token fica em um cookie `HttpOnly` com `SameSite=Strict`. A sessão usa HTTP no endereço local e exige HTTPS fora dele.

A aplicação envia o identificador da conta esperada pela aba no cabeçalho `X-Controle-Usuario`. A API compara esse valor com a identidade assinada no token. Se o usuário trocar de conta em outra aba, a sessão anterior não deve receber os dados da nova conta. Os clientes que usam `Authorization: Bearer` recebem o token ao fazer login sem esse cabeçalho personalizado.

As categorias são compartilhadas e a API bloqueia a exclusão das que estão em uso. O primeiro usuário cadastrado administra as categorias e funções. Os dados financeiros continuam restritos ao titular.

## SQL Server e publicação

A configuração original usa SQL Server LocalDB no Windows, com o banco `GerenciadorFinanceiro`. A execução com SQLite usa outro banco e não importa os dados antigos. Para usar uma instância diferente, configure `ConnectionStrings__ConexaoBD` no ambiente do processo e mantenha as credenciais fora dos arquivos versionados.

Ao atualizar uma base SQL Server existente, faça backup e revise a migração `20261226190000_CartoesPorUsuario` antes de aplicá-la. O modo local atualiza os índices do SQLite na inicialização. Para gerar o script SQL idempotente com `dotnet-ef` 10.0.16, execute na raiz do repositório.

```bash
dotnet ef migrations script --idempotent --project ControleFinanceiro.DAL --startup-project ControleFinanceiro.API/ControleFinanceiro.API
```

Para preparar os arquivos de publicação com a interface compilada, execute na raiz.

```bash
npm --prefix ControleFinanceiro-UI ci --ignore-scripts
npm --prefix ControleFinanceiro-UI run build
dotnet publish ControleFinanceiro.API/ControleFinanceiro.API -c Release
```

## Auditoria de dependências

```bash
npm --prefix ControleFinanceiro-UI audit
dotnet list ControleFinanceiro.Local package --include-transitive --vulnerable
dotnet list ControleFinanceiro.API/ControleFinanceiro.API.sln package --include-transitive --vulnerable
```
