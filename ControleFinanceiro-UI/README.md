# Controle Financeiro

![Angular 22](https://img.shields.io/badge/Angular%2022-57606A?style=flat)
![TypeScript](https://img.shields.io/badge/TypeScript-57606A?style=flat)
![Chart.js](https://img.shields.io/badge/Chart.js-57606A?style=flat)

This Angular app lets you record income and card expenses, review your five latest transactions and compare monthly totals. The dashboard’s year selector changes the chart while the balance covers all years.

[Getting started](#getting-started) · [Development](#development) · [Tests](#tests) · [Full project and credits](../README.md)

<a id="instalação"></a>

## Getting started

Use the .NET 10 SDK for the local API. The frontend was tested with Node.js 24.22.3 and npm 11.19.1. See the `engines` field in [package.json](package.json) for supported Node.js versions.

From `ControleFinanceiro-UI`, install the versions pinned in [package-lock.json](package-lock.json).

```sh
npm ci --ignore-scripts
```

<a id="desenvolvimento"></a>

## Development

Start the application from the repository root in one terminal.

```sh
./rodar-local.sh
```

In a second terminal, run the following from `ControleFinanceiro-UI`.

```sh
npm start
```

Open [the development server](http://127.0.0.1:4201/) for live reload. The [proxy](proxy.conf.json) forwards `/api` requests to [the local server](http://127.0.0.1:5268/). Both addresses share the database and session cookie. Use fictional data for development.

On desktop, use **Ver em lista** and **Ver em grade** to switch views. On a phone, open the menu at the upper left and select **Despesas**. Each expense appears as a card. Choose **Ordenar registros** to sort by a field.

### Production build

Run this command from `ControleFinanceiro-UI`.

```sh
npm run build
```

Angular writes `index.html` directly to `dist/ControleFinanceiro-UI`, where the .NET server looks for the compiled site.

## Tech stack

| Component | Implementation |
| --- | --- |
| Interface | Angular 22.3.4 standalone components, Angular Material and CDK 22.3.5 |
| Tooling | Angular CLI 22.3.2 and TypeScript 6.0.3 |
| Forms and data | RxJS 7 and Zone.js change detection for asynchronous form updates |
| Charts | ng2-charts and Chart.js |
| Local assets | Plus Jakarta Sans, Lucide and Material Icons served with the site |

<a id="verificações"></a>

## Tests

Run the commands below from `ControleFinanceiro-UI`.

| Command | What it checks |
| --- | --- |
| `npm run lint` | ESLint for TypeScript and Angular templates, plus type checking for the browser tests |
| `npm test` | Unit tests with Vitest and jsdom |
| `npm run e2e` | Playwright scenarios in Google Chrome on desktop and an emulated touchscreen phone |
| `npm audit` | Known vulnerabilities across installed dependencies |
| `npm audit --omit=dev` | Known vulnerabilities in production dependencies |

The browser tests require Google Chrome and the .NET 10 SDK. The command builds the site in `dist/e2e/browser` and compiles the local API. The [test fixture](e2e/servidor.ts) starts each scenario on a free port with a temporary SQLite database and session key. The local API on port 5268 can keep running during the tests.
