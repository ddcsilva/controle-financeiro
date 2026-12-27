# Controle Financeiro

A interface usa Angular 22.3.4, Angular Material e CDK 22.3.5, CLI 22.3.2, TypeScript 6.0.3 e RxJS 7. Os componentes são standalone. Os formulários assíncronos mantêm a detecção de mudanças com Zone.js. Os gráficos usam ng2-charts e Chart.js. O próprio site fornece a fonte Plus Jakarta Sans e os ícones Lucide e Material Icons.

No celular, abra o menu pelo botão do canto superior esquerdo. As listagens viram cartões e o botão de ordenação permite escolher a coluna. Em telas maiores, use os botões de lista e grade para alternar a exibição. O painel mostra o saldo de todo o período e as cinco movimentações mais recentes. A seleção de ano afeta apenas o gráfico.

## Instalação

Ambiente testado com Node.js 24.22.3 e npm 11.19.1. As versões de Node aceitas estão no campo `engines` do [package.json](package.json). Use o arquivo de versões do npm para reproduzir a instalação.

```bash
npm ci --ignore-scripts
```

## Desenvolvimento

Inicie a aplicação local com `./rodar-local.sh` na raiz do repositório. Em outro terminal, na pasta `ControleFinanceiro-UI`, execute `npm start`. Abra [a interface com recarga automática](http://127.0.0.1:4201/). O proxy encaminha as chamadas de `/api` para a API local na porta 5268. Esse modo usa o mesmo banco e compartilha o cookie de sessão com a aplicação local.

Para gerar o site otimizado, execute `npm run build`. O Angular grava o arquivo `index.html` diretamente em `dist/ControleFinanceiro-UI`, onde o servidor .NET procura a interface.

## Verificações

| Comando | O que verifica |
| --- | --- |
| `npm run lint` | ESLint para TypeScript e templates, além da tipagem dos testes de navegador |
| `npm test` | Testes unitários com Vitest e jsdom |
| `npm run e2e` | Fluxos no Google Chrome em desktop e celular emulado com toque, usando Playwright e a API em .NET 10 |
| `npm audit` | Vulnerabilidades conhecidas em todas as dependências instaladas |
| `npm audit --omit=dev` | Vulnerabilidades conhecidas nas dependências de produção |

Os testes de navegador exigem Google Chrome e SDK .NET 10. O comando gera o site em `dist/e2e/browser`, compila a API local e inicia cada cenário em uma porta livre, com seu próprio SQLite e chave de sessão temporários. O servidor da porta 5268 pode continuar em execução durante os testes.
