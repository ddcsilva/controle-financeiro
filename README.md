<a id="controle-financeiro"></a>

# <img src="ControleFinanceiro-UI/src/assets/marca.svg" width="34" alt=""> Controle Financeiro

![Angular 22](https://img.shields.io/badge/Angular%2022-57606A?style=flat)
![ASP.NET Core 10](https://img.shields.io/badge/ASP.NET%20Core%2010-57606A?style=flat)
![SQLite](https://img.shields.io/badge/SQLite-57606A?style=flat)
![SQL Server](https://img.shields.io/badge/SQL%20Server-57606A?style=flat)

Track income and card expenses in Brazilian reais. The dashboard shows your current balance, your five most recent transactions and a month-by-month comparison of income and spending for the year you choose.

[Getting started](#getting-started) · [Try a transaction](#usage) · [Mobile view](#interface) · [Technical decisions](#technical-decisions) · [Tests](#tests)

![Desktop dashboard showing a balance of R$ 20.245,00, two cards, monthly income and expenses, and five recent transactions](docs/imagens/painel-desktop.png)

The interface is in Brazilian Portuguese. The examples below use the labels you’ll see on screen. All screenshots show fictional data.

<a id="como-executar"></a>

## Getting started

On Linux, use **Node.js 24** (24.15.0 or newer), **npm 11** and the **.NET 10 SDK**. The first run downloads dependencies, builds the interface and starts the API with a local SQLite database.

```sh
git clone https://github.com/ddcsilva/controle-financeiro.git
cd controle-financeiro
./rodar-local.sh
```

Open [Controle Financeiro](http://127.0.0.1:5268/) and select **Criar conta**. Use fictional details. Select **Escolher foto** to upload a sample profile image up to 2 MB. The first account in a new database can manage categories and roles.

Press `Ctrl+C` to stop the server. Your data stays in `.local/GerenciadorFinanceiro.db` between runs. Keep the database and session key private.

<details>
<summary>View the sign-in screen</summary>

![Sign-in form with email and password fields, a password visibility toggle and the Criar conta link](docs/imagens/login-desktop.png)

</details>

<a id="experimente-o-fluxo-completo"></a>

## Usage

Try this with the first account in an empty database.

1. In **Categorias**, create **Salário** with type **Ganho** and icon `work`. Create **Mercado** with type **Despesa** and icon `shopping_cart`.
2. In **Cartões**, add a fictional card and set its limit. Use a test number such as `4111 1111 1111 1111`.
3. On the dashboard, select **Novo lançamento → Novo ganho**. Enter `3500` under **Valor** for an income of R$ 3.500,00. Select **Salário**, add a description and date, and click **Salvar**.
4. Select **Novo lançamento → Nova despesa**. Enter `245,50` for an expense of R$ 245,50. Select **Mercado** and your test card, add a description and a date in the same month, and click **Salvar**.

**Saldo total** should now show **R$ 3.254,50**. Select the year of your entries in **Fluxo financeiro** to see both amounts for that month. Changing the year updates the chart. The balance still includes every transaction.

## Interface

The 19 screens adapt to desktop and mobile. On desktop, switch between list and grid views. On a phone, open the menu in the upper left. Each expense appears as a card with labeled fields and **Editar** and **Excluir** actions. Search, sorting and pagination remain available.

<p>
  <img src="docs/imagens/painel-celular.png" width="32%" align="top" alt="Mobile dashboard with the Novo lançamento shortcut above the balance and monthly chart">
  <img src="docs/imagens/despesas-celular.png" width="32%" align="top" alt="Mobile expense cards with search, sorting and separate edit and delete buttons">
</p>

## Tech stack

| Component | Technology | Role |
| --- | --- | --- |
| [Web interface](ControleFinanceiro-UI/README.md) | Angular 22, TypeScript, Angular Material, Chart.js | Forms, responsive lists and the annual chart |
| [API](ControleFinanceiro.API/ControleFinanceiro.API) | C#, ASP.NET Core 10, Identity | Authentication, permissions and transaction validation |
| [Data access](ControleFinanceiro.DAL) | Entity Framework Core 10, SQLite, SQL Server | Queries, relationships and per-account constraints |

<a id="engenharia"></a>

## Technical decisions

**Account ownership.** Administrators manage shared categories and roles. Like every other user, they can access only their own cards, transactions, totals and profile. The [expense controller](ControleFinanceiro.API/ControleFinanceiro.API/Controllers/DespesasController.cs) scopes queries to the authenticated account and checks that the selected card belongs to that account before saving. [Composite indexes](ControleFinanceiro.DAL/Mapeamentos/CartaoMap.cs) let two people each name a card “Pessoal” while keeping card names and numbers unique within each account.

**Sessions across tabs.** The browser keeps the token in an `HttpOnly` cookie. Each tab sends the account ID it expects in `X-Controle-Usuario`. The API checks it against the signed identity so an older tab cannot silently switch to another account. See the [session guide in Portuguese](docs/execucao.md#sessão-e-permissões).

**One API, two database options.** The original project relied on Windows and SQL Server LocalDB. The [local server](ControleFinanceiro.Local/ControleFinanceiro.Local.csproj) reuses the same controllers, models, validators and repositories with SQLite. It starts with a separate database and does not import SQL Server records.

> Before upgrading an existing SQL Server database, back it up and review the `20261226190000_CartoesPorUsuario` migration. The [technical guide in Portuguese](docs/execucao.md) covers migrations, publishing and dependency checks.

**Charts and search.** The [annual chart](ControleFinanceiro-UI/src/app/components/Dashboard/index) fills missing months with zeros and exposes the same values in a table for screen readers. [List filtering](ControleFinanceiro-UI/src/app/components/tabela.ts) searches all authorized rows in memory and refreshes autocomplete suggestions after a deletion.

<a id="testes"></a>

## Tests

After installing the project dependencies, run these commands from the repository root. The API suite needs Python 3. The browser suite uses Google Chrome and the .NET 10 SDK.

```sh
python3 testes/isolamento.py
npm --prefix ControleFinanceiro-UI run lint
npm --prefix ControleFinanceiro-UI test
npm --prefix ControleFinanceiro-UI run e2e
```

| Suite | What it checks |
| --- | --- |
| [API integration](testes/isolamento.py) | Anonymous requests and access between two accounts against a temporary database |
| [Vitest](ControleFinanceiro-UI/src/app) | Components, validation messages and chart data for months without transactions |
| [Playwright](ControleFinanceiro-UI/e2e/financeiro.spec.ts) | Four scenarios on desktop and an emulated phone covering account switching, transactions, pagination and keyboard navigation |

Each browser scenario gets a free port, a temporary SQLite database and a separate session key. The [frontend guide](ControleFinanceiro-UI/README.md) includes live reload and audit commands.

<a id="origem-e-histórico"></a>

## Origin and credits

This project began as an exercise from the [Angular, .NET Core Web API and Angular Material course](https://bit.ly/angwebapi2021) by [Programação Binária](https://bit.ly/canalytpor).

When I revisited the project, I added a Linux setup with SQLite, tightened account ownership checks, upgraded the application to Angular 22 and .NET 10, and redesigned the screens for desktop and mobile.

The portfolio history was reconstructed from saved copies of the code. The first commit was retrospectively dated December 26, 2022. The original 2020 database migration is preserved. The December 26, 2026 commits document the modernization.

[Danilo Silva](https://github.com/ddcsilva)
