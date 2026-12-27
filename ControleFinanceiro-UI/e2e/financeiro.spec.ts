import { expect, Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { test } from './servidor';

const foto = {
  name: 'perfil.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64',
  ),
};

async function conferirLargura(page: Page) {
  const largos = await page
    .locator(
      'body, mat-sidenav-content, main, form, .surface, .page-title, .fields, .input-shell, table:not(.sr-only)',
    )
    .evaluateAll((elementos) =>
      elementos
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((el) => el.tagName + '.' + el.className),
    );
  expect(largos, 'Contêineres com rolagem horizontal em ' + page.url()).toEqual([]);
}

async function abrirMenu(page: Page) {
  const abrir = page.getByRole('button', { name: 'Abrir menu' });
  if (await abrir.isVisible()) await abrir.click();
}

async function sair(page: Page) {
  await abrirMenu(page);
  await page.locator('#menu-principal').getByRole('button', { name: 'Sair da conta' }).click();
  await page.waitForURL('**/usuarios/loginusuario');
}

function tela(page: Page) {
  const campo = (nome: string) => page.locator(`[formcontrolname="${nome}"]`);
  const linha = (texto: string) => page.locator('tbody tr').filter({ hasText: texto });
  const ir = async (rota: string) => {
    if (
      rota.includes('/listagem') ||
      rota === 'dashboard/index' ||
      rota === 'usuarios/atualizarusuario'
    ) {
      await abrirMenu(page);
      await page.locator(`#menu-principal nav a[href="/${rota}"]`).click();
    } else {
      await page.locator(`main a[href="/${rota}"]`).click();
    }
    await page.waitForURL('**/' + rota);
    await conferirLargura(page);
  };
  const preencher = async (dados: Record<string, string>) => {
    for (const [nome, valor] of Object.entries(dados)) await campo(nome).fill(valor);
  };
  const escolher = async (nome: string, valor: string) => {
    await campo(nome).click();
    await page.getByRole('option').filter({ hasText: valor }).click();
  };
  const enviar = async (destino: string) => {
    await conferirLargura(page);
    await page.locator('button[type=submit]').click();
    await page.waitForURL('**/' + destino, { timeout: 8000 });
  };
  const cadastrar = async (nomeusuario: string, cpf: string, senha: string) => {
    await ir('usuarios/registrarusuario');
    await campo('foto').setInputFiles(foto);
    await preencher({
      nomeusuario,
      cpf,
      profissao: 'Estudante',
      email: nomeusuario + '@example.com',
      senha,
    });
    await expect(campo('cpf')).toHaveValue(/\d{3}\.\d{3}\.\d{3}-\d{2}/);
    await enviar('dashboard/index');
    await expect(page.locator('canvas')).toBeVisible();
  };
  const editar = async (registro: string, dados: Record<string, string>, destino: string) => {
    await linha(registro)
      .getByRole('link', { name: /^Editar / })
      .click();
    await preencher(dados);
    await enviar(destino);
  };
  const excluir = async (registro: string, confirmar = true) => {
    await linha(registro)
      .getByRole('button', { name: /^Excluir / })
      .click();
    await page
      .getByRole('button', { name: confirmar ? 'Excluir' : 'Cancelar', exact: true })
      .click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    if (confirmar) await expect(linha(registro)).toHaveCount(0);
    else await expect(linha(registro)).toBeVisible();
  };
  return { campo, linha, ir, preencher, escolher, enviar, cadastrar, editar, excluir };
}

test('cadastro, foto, perfil, permissões e troca de conta', async ({ page }) => {
  const { campo, ir, preencher, enviar, cadastrar, linha } = tela(page);
  const senha = randomUUID() + 'Aa1!';
  await page.goto('/');
  await cadastrar('primeiro', '00000000000', senha);
  await ir('usuarios/atualizarusuario');
  await expect(campo('username')).toHaveValue('primeiro');
  await campo('foto').setInputFiles(foto);
  await preencher({ profissao: 'Engenheiro' });
  await enviar('dashboard/index');
  await ir('cartoes/listagemcartoes');
  await ir('cartoes/novocartao');
  await preencher({ nome: 'Pessoal', bandeira: 'Visa', numero: '4111111111111111', limite: '900' });
  await enviar('cartoes/listagemcartoes');
  await expect(linha('Pessoal')).toBeVisible();
  await ir('cartoes/novocartao');
  await preencher({ nome: 'Pessoal', bandeira: 'Visa', numero: '4111111111111111', limite: '900' });
  await page.locator('button[type=submit]').click();
  await expect(page.getByText('Cartão já cadastrado.')).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(linha('Pessoal')).toHaveCount(1);
  await sair(page);
  await cadastrar('segundo', '11111111111', senha);
  await expect(page.locator('a[href="/funcoes/listagemfuncoes"]')).toHaveCount(0);
  await expect(page.locator('.metric[href="/cartoes/listagemcartoes"] strong')).toHaveText(
    '0 cadastrados',
  );
  await ir('cartoes/listagemcartoes');
  await expect(page.locator('mat-progress-bar')).toHaveCount(0);
  await expect(page.locator('tbody tr')).toHaveCount(0);
  await sair(page);
  await preencher({ email: 'primeiro@example.com', senha: randomUUID() });
  await page.locator('button[type=submit]').click();
  await expect(page.getByText('Usuário ou senha inválidos.')).toBeVisible();
  await preencher({ email: 'primeiro@example.com', senha });
  await enviar('dashboard/index');
  await page.reload();
  await expect(page.locator('.metric[href="/cartoes/listagemcartoes"] strong')).toHaveText(
    '1 cadastrado',
  );
  await ir('usuarios/atualizarusuario');
  await expect(campo('profissao')).toHaveValue('Engenheiro');
  await page.context().clearCookies();
  await abrirMenu(page);
  await page.locator('#menu-principal a[href="/cartoes/listagemcartoes"]').click();
  await expect(page).toHaveURL(/usuarios\/loginusuario$/);
  await expect(campo('email')).toBeVisible();
});

test('funções, categorias, cartões, ganhos, despesas e painel anual', async ({ page }) => {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  const { campo, linha, ir, preencher, escolher, enviar, cadastrar, editar, excluir } = tela(page);
  const ano = new Date().getFullYear();
  await page.goto('/');
  await cadastrar('financeiro', '00000000000', randomUUID() + 'Aa1!');
  await ir('funcoes/listagemfuncoes');
  await ir('funcoes/novafuncao');
  await preencher({ name: 'Leitor', descricao: 'Consulta' });
  await enviar('funcoes/listagemfuncoes');
  await editar('Leitor', { descricao: 'Consultas' }, 'funcoes/listagemfuncoes');
  await excluir('Consultas');
  for (const [nome, icone, tipo] of [
    ['Salário', 'work', 'Ganho'],
    ['Mercado', 'shopping_cart', 'Despesa'],
  ]) {
    await ir('categorias/listagemcategorias');
    await ir('categorias/novacategoria');
    await preencher({ nome, icone });
    await escolher('tipoId', tipo);
    await enviar('categorias/listagemcategorias');
    await expect(linha(nome)).toBeVisible();
  }
  await editar('Mercado', { nome: 'Compras' }, 'categorias/listagemcategorias');
  await expect(linha('Compras')).toBeVisible();
  async function ordenarNome() {
    const nome = page.getByRole('columnheader', { name: 'Nome' });
    if (await nome.isVisible()) await nome.click();
    else {
      await page.getByRole('button', { name: 'Ordenar registros' }).click();
      await page.getByRole('menuitem', { name: 'Nome' }).click();
    }
  }
  await ordenarNome();
  await expect(page.locator('tbody tr').first()).toContainText('Compras');
  await ordenarNome();
  await expect(page.locator('tbody tr').first()).toContainText('Salário');
  const filtro = page.locator('mat-sidenav-content input');
  await filtro.fill('comp');
  await page.getByRole('option', { name: 'Compras' }).click();
  await expect(linha('Salário')).toHaveCount(0);
  await filtro.clear();
  await expect(linha('Salário')).toBeVisible();
  await filtro.press('Escape');
  await ir('cartoes/listagemcartoes');
  await ir('cartoes/novocartao');
  await preencher({
    nome: 'Cartão Visa',
    bandeira: 'Visa',
    numero: '4111111111111111',
    limite: '1500',
  });
  await expect(campo('numero')).toHaveValue('4111 1111 1111 1111');
  await enviar('cartoes/listagemcartoes');
  await editar('Cartão Visa', { limite: '1800' }, 'cartoes/listagemcartoes');
  await expect(linha('Cartão Visa')).toContainText('1.800,00');

  for (const ganho of [true, false]) {
    const lista = ganho ? 'ganhos/listagemganhos' : 'despesas/listagemdespesas';
    await ir(lista);
    await ir(ganho ? 'ganhos/novoganho' : 'despesas/novadespesa');
    if (!ganho) await escolher('cartaoId', '411111');
    await escolher('categoriaId', ganho ? 'Salário' : 'Compras');
    await escolher('mesId', 'Dezembro');
    const descricao = ganho ? 'Salário de teste' : 'Compras de teste';
    await preencher({ descricao, valor: ganho ? '3000' : '12.75', dia: '5', ano: String(ano) });
    await enviar(lista);
    const valor = ganho ? '3500' : '245,50';
    await editar(descricao, { valor }, lista);
    await expect(linha(descricao)).toContainText(ganho ? '3.500,00' : '245,50');
  }
  await ir('dashboard/index');
  await expect(page.locator('.metric').getByText('R$ 3.500,00')).toBeVisible();
  await expect(page.locator('.metric').getByText('R$ 245,50')).toBeVisible();
  await expect(page.locator('.metric').getByText('R$ 3.254,50')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await conferirLargura(page);
  await expect(page.locator('.movement')).toHaveCount(2);
  await page.locator('mat-select').click();
  const anual = page.waitForResponse(
    (r) => r.url().includes('PegarDadosAnuais') && r.url().endsWith('/' + (ano - 1)),
  );
  await page.getByRole('option', { name: String(ano - 1) }).click();
  expect((await anual).ok()).toBe(true);
  await expect(page.locator('canvas')).toHaveAccessibleName(
    'Ganhos e despesas mensais de ' + (ano - 1),
  );
  await ir('categorias/listagemcategorias');
  await linha('Compras')
    .getByRole('button', { name: /^Excluir / })
    .click();
  await page.getByRole('button', { name: 'Excluir', exact: true }).click();
  await expect(page.getByText('A categoria está em uso.')).toBeVisible();
  await expect(linha('Compras')).toBeVisible();
  await ir('despesas/listagemdespesas');
  await excluir('Compras de teste', false);
  await excluir('Compras de teste');
  await ir('ganhos/listagemganhos');
  await excluir('Salário de teste');
  await ir('cartoes/listagemcartoes');
  await excluir('Cartão Visa');
  await ir('categorias/listagemcategorias');
  await excluir('Compras');
  await ir('dashboard/index');
  await expect(page.locator('.balance').getByText('R$ 0,00')).toBeVisible();
  expect(erros).toEqual([]);
});

test('paginação, busca em todas as páginas e retorno à primeira página', async ({ page }) => {
  const { cadastrar, ir, preencher, enviar, linha } = tela(page);
  await page.goto('/');
  await cadastrar('usuario', '00000000000', randomUUID() + 'Aa1!');
  await ir('cartoes/listagemcartoes');
  for (let i = 1; i <= 6; i++) {
    await ir('cartoes/novocartao');
    await preencher({
      nome: 'Cartão ' + i,
      bandeira: 'Visa',
      numero: '411111111111111' + i,
      limite: '500',
    });
    await enviar('cartoes/listagemcartoes');
  }
  const registros = page.locator('tbody tr');
  await expect(registros).toHaveCount(5);
  const grade = page.getByRole('button', { name: 'Ver em grade' });
  if (await grade.isVisible()) {
    await grade.click();
    await expect(grade).toHaveAttribute('aria-pressed', 'true');
    await conferirLargura(page);
    await page.getByRole('button', { name: 'Ver em lista' }).click();
  }
  await page.getByRole('button', { name: 'Ordenar registros' }).click();
  await page.getByRole('menuitem', { name: 'Nome' }).click();
  await expect(registros.first()).toContainText('Cartão 1');
  await page.getByRole('button', { name: 'Ordenar registros' }).click();
  await page.getByRole('menuitem', { name: 'Nome' }).click();
  await expect(registros.first()).toContainText('Cartão 6');
  const primeiro = await registros.first().locator('td').nth(2).innerText();
  await page.getByRole('button', { name: 'Próxima página' }).click();
  await expect(registros).toHaveCount(1);
  await expect(linha(primeiro)).toHaveCount(0);
  const filtro = page.locator('mat-sidenav-content input');
  await filtro.fill(primeiro);
  await expect(linha(primeiro)).toBeVisible();
  await filtro.clear();
  await expect(registros).toHaveCount(5);
});

test('atalhos, menu por teclado e mudança de largura durante a navegação', async ({ page }) => {
  const { cadastrar } = tela(page);
  await page.goto('/');
  await cadastrar('navegacao', '00000000000', randomUUID() + 'Aa1!');
  const alternar = page.locator('header button[aria-controls="menu-principal"]');
  if ((await alternar.getAttribute('aria-expanded')) === 'true') {
    await alternar.press('Enter');
    await expect(alternar).toHaveAttribute('aria-expanded', 'false');
    await alternar.press('Enter');
    await expect(alternar).toHaveAttribute('aria-expanded', 'true');
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(alternar).toHaveAttribute('aria-expanded', 'false');
  await conferirLargura(page);
  await alternar.press('Enter');
  const fechar = page.getByRole('button', { name: 'Fechar menu' });
  await expect(fechar).toBeVisible();
  await fechar.press('Escape');
  await expect(alternar).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Novo lançamento' }).click();
  await page.getByRole('menuitem', { name: 'Novo ganho' }).click();
  await page.waitForURL('**/ganhos/novoganho');
  await conferirLargura(page);
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.getByRole('button', { name: 'Opções da conta' }).click();
  await page.getByRole('menuitem', { name: 'Meu perfil' }).click();
  await page.waitForURL('**/usuarios/atualizarusuario');
  await expect(page.locator('[formcontrolname=username]')).toHaveValue('navegacao');
  await conferirLargura(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(alternar).toHaveAttribute('aria-expanded', 'true');
  await conferirLargura(page);
});
