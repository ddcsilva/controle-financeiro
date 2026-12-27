import { test as base } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { createInterface } from 'node:readline';

// O host .NET grava o SQLite e a chave de sessão ao lado da pasta de trabalho.
// Cada cenário recebe seu próprio diretório e uma porta alocada pelo sistema.
export const test = base.extend({
  baseURL: async ({}, use) => {
    const pasta = mkdtempSync(join(tmpdir(), 'controle-financeiro-'));
    const host = join(pasta, 'host');
    const site = join(pasta, 'ControleFinanceiro-UI/dist');
    mkdirSync(host);
    mkdirSync(site, { recursive: true });
    symlinkSync(resolve('dist/e2e/browser'), join(site, 'ControleFinanceiro-UI'), 'dir');

    const api = spawn(
      'dotnet',
      [resolve('../ControleFinanceiro.Local/bin/Release/net10.0/ControleFinanceiro.Local.dll')],
      {
        cwd: host,
        env: {
          ...process.env,
          ASPNETCORE_CONTENTROOT: host,
          DOTNET_CONTENTROOT: host,
          CONTROLE_PORTA: '0',
          DOTNET_PROCESSOR_COUNT: '2',
        },
        stdio: ['ignore', 'pipe', 'inherit'],
      },
    );
    try {
      const linhas = createInterface({ input: api.stdout });
      for await (const linha of linhas) {
        const url = linha.match(/Now listening on: (http:\/\/127\.0\.0\.1:\d+)/);
        if (url) {
          await use(url[1]);
          return;
        }
      }
      throw new Error('A API local não iniciou.');
    } finally {
      if (api.exitCode === null && api.signalCode === null) {
        const terminou = once(api, 'exit');
        api.kill();
        await terminou;
      }
      rmSync(pasta, { recursive: true, force: true });
    }
  },
});
