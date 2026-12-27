<div align="center">
  <img src="ControleFinanceiro-UI/src/assets/marca.svg" width="60" alt="">
  <h1>Controle Financeiro</h1>
  <p>Controle ganhos, despesas e cartões. Compare os meses do ano e acompanhe seu saldo.</p>
  <p><strong>Angular 22 · TypeScript · ASP.NET Core 10 · Entity Framework Core · SQLite e SQL Server</strong></p>
  <p>
    <a href="#como-executar">Executar localmente</a> ·
    <a href="#interface">Ver as telas</a> ·
    <a href="#engenharia">Explorar o código</a> ·
    <a href="#testes">Rodar os testes</a>
  </p>
</div>

![Painel com saldo, ganhos, despesas, cartões, gráfico mensal e lançamentos recentes](docs/imagens/painel-desktop.png)

Quando retomei este projeto de estudo em Angular e C#, ele dependia do Windows e do SQL Server LocalDB. Também precisei rever como a API separava os dados de cada conta e como as tabelas funcionavam em telas pequenas.

A versão atual roda localmente com SQLite, preserva a opção de SQL Server e oferece **19 telas responsivas**. As capturas desta página usam dados fictícios.

## Como executar

No Linux, use **Node.js 24**, **npm 11** e o **SDK do .NET 10**. A primeira execução precisa de internet para baixar as dependências.

```bash
git clone https://github.com/ddcsilva/controle-financeiro.git
cd controle-financeiro
./rodar-local.sh
```

Abra [http://127.0.0.1:5268](http://127.0.0.1:5268/) e selecione **Criar conta**. Use dados de demonstração e uma imagem de até 2 MB. O primeiro cadastro recebe acesso à administração de categorias e funções.

### Experimente o fluxo completo

1. Em **Categorias**, crie “Salário” como ganho e “Mercado” como despesa. Para os ícones, use `work` e `shopping_cart`.
2. Em **Cartões**, cadastre um cartão fictício e defina o limite.
3. No painel, use **Novo lançamento** para registrar um ganho de R$ 3.500,00 e uma despesa de R$ 245,50.
4. Em uma conta sem outros lançamentos, o saldo será **R$ 3.254,50**. Troque o ano do gráfico para comparar períodos. O saldo total continua considerando todo o histórico.

Para encerrar, pressione `Ctrl+C`. O banco fica em `.local/GerenciadorFinanceiro.db` e persiste entre execuções. O [guia técnico](docs/execucao.md) explica como usar SQL Server, gerar a publicação e verificar as dependências.

## Interface

Em telas grandes, as listagens alternam entre tabela e grade. No celular, cada registro vira um cartão com os campos identificados e as ações de edição e exclusão ao alcance do toque. A busca, a ordenação e a paginação continuam disponíveis.

<div align="center">
  <img src="docs/imagens/painel-celular.png" width="34%" alt="Painel no celular com atalhos, totais, gráfico e movimentações">
  &nbsp;&nbsp;
  <img src="docs/imagens/despesas-celular.png" width="34%" align="top" alt="Busca, ordenação e cartões de despesas com botões Editar e Excluir">
</div>

<details>
  <summary>Ver a tela de acesso</summary>
  <p><img src="docs/imagens/login-desktop.png" alt="Tela de acesso com formulário, opção de mostrar senha e link para criar conta"></p>
</details>

## Engenharia

| Decisão | Como funciona | Código |
| --- | --- | --- |
| Isolar dados por conta | A API obtém o titular pela identidade autenticada. Antes de gravar uma despesa, confere se o cartão pertence à mesma conta. | [DespesasController](ControleFinanceiro.API/ControleFinanceiro.API/Controllers/DespesasController.cs) |
| Permitir nomes de cartão repetidos entre usuários | Índices compostos garantem a unicidade do nome e do número dentro de cada conta. Duas pessoas podem chamar seu cartão de “Pessoal”. | [CartaoMap](ControleFinanceiro.DAL/Mapeamentos/CartaoMap.cs) |
| Compartilhar a lógica entre bancos | O servidor local usa os mesmos controladores, modelos, validadores e repositórios do projeto com SQL Server. | [Projeto local](ControleFinanceiro.Local/ControleFinanceiro.Local.csproj) |
| Comparar meses sem lançamentos | O gráfico preenche os meses ausentes com zero. Uma tabela oferece os mesmos valores a leitores de tela. | [Painel anual](ControleFinanceiro-UI/src/app/components/Dashboard/index) |
| Manter a busca consistente | A filtragem percorre os registros autorizados de todas as páginas e atualiza as sugestões após uma exclusão. | [Listagens](ControleFinanceiro-UI/src/app/components/tabela.ts) |

**Permissões.** As categorias são compartilhadas. Cada pessoa acessa apenas seus próprios cartões, lançamentos, totais e perfil, inclusive quem administra o sistema. A sessão do navegador usa um cookie `HttpOnly`. O [guia técnico](docs/execucao.md) detalha a verificação de conta entre abas.

## Testes

| Suíte | Cobertura |
| --- | --- |
| [Playwright](ControleFinanceiro-UI/e2e/financeiro.spec.ts) | Quatro fluxos em desktop e celular emulado, incluindo troca de conta, lançamentos, paginação e navegação por teclado. |
| [Integração da API](testes/isolamento.py) | Requisições anônimas e acesso cruzado entre duas contas, com banco temporário por execução. |
| [Vitest](ControleFinanceiro-UI/src/app) | Testes unitários dos componentes, serviços e preparação dos dados do gráfico. |

Com Python 3 e Google Chrome instalados, execute na raiz após a instalação das dependências.

```bash
python3 testes/isolamento.py
npm --prefix ControleFinanceiro-UI run lint
npm --prefix ControleFinanceiro-UI test
npm --prefix ControleFinanceiro-UI run e2e
```

Os testes de navegador iniciam a aplicação com uma porta livre, banco SQLite e chave de sessão temporários por cenário. Consulte também o [guia de desenvolvimento da interface](ControleFinanceiro-UI/README.md).

## Origem e histórico

Projeto de estudo baseado no [curso de Angular, .NET Core Web API e Angular Material](https://bit.ly/angwebapi2021), do canal [Programação Binária](https://bit.ly/canalytpor).

O histórico desta edição de portfólio foi reconstruído a partir de cópias do código. A data de 26/12/2022 foi atribuída retrospectivamente à base inicial. A migração original de 2020 foi preservada. Os commits de 26/12/2026 registram a modernização.

[Danilo Silva](https://github.com/ddcsilva)
