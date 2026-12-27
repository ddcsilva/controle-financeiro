"""Testes de integração HTTP com Kestrel, Identity, JWT e SQLite temporário."""
from datetime import date
from http.cookiejar import CookieJar
import json
import os
from pathlib import Path
import re
import secrets
import subprocess
import tempfile
import unittest
from urllib.error import HTTPError
from urllib.request import HTTPCookieProcessor, Request, build_opener, urlopen

RAIZ = Path(__file__).resolve().parents[1]
DLL = RAIZ / 'ControleFinanceiro.Local/bin/Debug/net10.0/ControleFinanceiro.Local.dll'
ANO = date.today().year


class Isolamento(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        subprocess.run(['dotnet', 'build', 'ControleFinanceiro.Local', '--verbosity', 'quiet'],
                       cwd=RAIZ, check=True)
        pasta = tempfile.TemporaryDirectory()
        cls.addClassCleanup(pasta.cleanup)
        host = Path(pasta.name) / 'host'
        host.mkdir()
        (host.parent / 'ControleFinanceiro-UI/dist/ControleFinanceiro-UI').mkdir(parents=True)
        processo = subprocess.Popen(['dotnet', str(DLL)], cwd=host, stdout=subprocess.PIPE,
                                    text=True, env={**os.environ, 'CONTROLE_PORTA': '0'})
        cls.addClassCleanup(processo.stdout.close)
        cls.addClassCleanup(processo.wait, timeout=10)
        cls.addClassCleanup(processo.terminate)
        for linha in processo.stdout:
            endereco = re.search(r'Now listening on: (http://127\.0\.0\.1:\d+)', linha)
            if endereco:
                cls.api = endereco[1] + '/api/'
                break
        else:
            raise RuntimeError('A API de teste não iniciou.')

    def chamar(self, conta, metodo, rota, dados=None, esperado=200):
        headers = {'Content-Type': 'application/json'}
        if conta:
            headers['Authorization'] = 'Bearer ' + conta['tokenUsuarioLogado']
        corpo = json.dumps(dados).encode() if dados is not None else None
        pedido = Request(self.api + rota, data=corpo, headers=headers, method=metodo)
        try:
            resposta = urlopen(pedido, timeout=10)
        except HTTPError as erro:
            resposta = erro
        with resposta:
            self.assertEqual(resposta.status, esperado, f'{metodo} {rota}')
            conteudo = resposta.read()
            if esperado == 200:
                return json.loads(conteudo)
            return conteudo

    def conta(self, numero):
        senha = secrets.token_urlsafe(18)
        email = f'conta{numero}@example.com'
        dados = dict(email=email, senha=senha, nomeUsuario=f'Pessoa{numero}',
                     cpf=str(numero) * 11, profissao='Teste', foto='AQID')
        cadastro = self.chamar(None, 'POST', 'Usuarios/RegistrarUsuario', dados)
        erro = self.chamar(None, 'POST', 'Usuarios/RegistrarUsuario', dados, 400)
        self.assertNotIn(senha.encode(), erro)
        login = self.chamar(None, 'POST', 'Usuarios/LogarUsuario', dict(email=email, senha=senha))
        self.assertEqual(login['usuarioId'], cadastro['usuarioId'])
        self.validar_cookie(email, senha, login['usuarioId'])
        return login

    def validar_cookie(self, email, senha, usuario):
        cookies = CookieJar()
        navegador = build_opener(HTTPCookieProcessor(cookies))
        pedido = Request(self.api + 'Usuarios/LogarUsuario',
                         data=json.dumps(dict(email=email, senha=senha)).encode(),
                         headers={'Content-Type': 'application/json', 'X-Controle-Usuario': 'login'})
        with navegador.open(pedido, timeout=10) as resposta:
            self.assertNotIn('tokenUsuarioLogado', json.load(resposta))
            self.assertIn('httponly', resposta.headers['Set-Cookie'].lower())
            self.assertIn('samesite=strict', resposta.headers['Set-Cookie'].lower())
        for headers in ({}, {'X-Controle-Usuario': 'outra-aba'}):
            with self.assertRaises(HTTPError) as erro:
                navegador.open(Request(self.api + 'Meses', headers=headers), timeout=10)
            self.assertEqual(erro.exception.code, 401)
            erro.exception.close()
        headers = {'X-Controle-Usuario': usuario}
        with navegador.open(Request(self.api + 'Meses', headers=headers), timeout=10) as resposta:
            self.assertEqual(resposta.status, 200)
        with navegador.open(Request(self.api + 'Usuarios/Sair', headers=headers, method='POST'), timeout=10) as resposta:
            self.assertEqual(resposta.status, 204)
        self.assertEqual(len(cookies), 0)

    def test_anonimo(self):
        for rota in ('Cartoes/1', 'Ganhos/1', 'Despesas/1', 'Categorias', 'Funcoes', 'Meses',
                     'Tipos', 'Usuarios/1', 'Usuarios/RetornarFotoUsuario/1',
                     'Dashboard/PegarDadosCardsDashboard/1', 'Dashboard/PegarDadosAnuaisPeloUsuarioId/1/2026',
                     'Despesas/FiltrarDespesas/Mercado', 'Cartoes/FiltrarCartoes/1111',
                     'Ganhos/FiltrarGanhos/Salario'):
            self.chamar(None, 'GET', rota, esperado=401)
        for metodo, rota in [('POST', 'Usuarios/SalvarFoto'), ('PUT', 'Usuarios/AtualizarUsuario'),
                             ('POST', 'Despesas'), ('PUT', 'Despesas/1'), ('DELETE', 'Despesas/1')]:
            self.chamar(None, metodo, rota, {}, 401)
        self.chamar(dict(tokenUsuarioLogado='invalido'), 'GET', 'Meses', esperado=401)

    def test_contas(self):
        admin, comum = self.conta(1), self.conta(2)
        self.chamar(comum, 'GET', 'Funcoes', esperado=403)
        self.chamar(comum, 'POST', 'Categorias', {}, 403)
        for nome, tipo in [('Mercado', 1), ('Salario', 2)]:
            self.chamar(admin, 'POST', 'Categorias', dict(nome=nome, tipoId=tipo, icone='work'))
        categorias = {c['nome']: c['categoriaId'] for c in self.chamar(admin, 'GET', 'Categorias')}
        recursos = dict(Cartoes=('cartaoId', '4111'), Ganhos=('ganhoId', 'Salario'),
                        Despesas=('despesaId', 'Mercado'))
        for i, conta in enumerate((admin, comum), 1):
            conta['total'] = i * 100
            movimento = dict(descricao=f'Conta {i}', mesId=1, dia=1, ano=ANO)
            conta['Cartoes'] = dict(nome='Exemplo', numero='4111111111111111', bandeira='Visa', limite=1000)
            conta['Ganhos'] = dict(**movimento, categoriaId=categorias['Salario'], valor=conta['total'])
            for tipo, (chave, _) in recursos.items():
                if tipo == 'Despesas':
                    conta[tipo] = dict(**movimento, categoriaId=categorias['Mercado'],
                                      cartaoId=conta['Cartoes']['cartaoId'], valor=i)
                self.chamar(conta, 'POST', tipo, conta[tipo])
                registros = self.chamar(conta, 'GET', f"{tipo}/Pegar{tipo}PeloUsuarioId/{conta['usuarioId']}")
                self.assertEqual(len(registros), 1)
                self.assertEqual(registros[0]['usuarioId'], conta['usuarioId'])
                conta[tipo][chave] = registros[0][chave]

        for conta, outra in [(admin, comum), (comum, admin)]:
            eu, terceiro = conta['usuarioId'], outra['usuarioId']
            for rota in ('Usuarios/', 'Usuarios/RetornarFotoUsuario/',
                         'Dashboard/PegarDadosCardsDashboard/'):
                self.chamar(conta, 'GET', rota + terceiro, esperado=404)
            anual = 'Dashboard/PegarDadosAnuaisPeloUsuarioId/'
            self.chamar(conta, 'GET', f'{anual}{terceiro}/{ANO}', esperado=404)
            perfil = self.chamar(conta, 'GET', 'Usuarios/' + eu)
            self.assertNotIn('passwordHash', perfil)
            self.chamar(conta, 'PUT', 'Usuarios/AtualizarUsuario', dict(perfil, id=terceiro), 404)
            self.chamar(conta, 'PUT', 'Usuarios/AtualizarUsuario', perfil)
            for tipo, (chave, filtro) in recursos.items():
                item, alheio = conta[tipo], outra[tipo]
                rota = f'{tipo}/{item[chave]}'
                proibida = f'{tipo}/{alheio[chave]}'
                self.chamar(conta, 'GET', f'{tipo}/Pegar{tipo}PeloUsuarioId/{terceiro}', esperado=404)
                self.chamar(conta, 'GET', proibida, esperado=404)
                self.chamar(conta, 'PUT', proibida, dict(alheio, usuarioId=eu), 404)
                self.chamar(conta, 'DELETE', proibida, esperado=404)
                self.chamar(conta, 'POST', tipo, dict(item, usuarioId=terceiro, **{chave: 0}), 403)
                self.chamar(conta, 'PUT', rota, dict(item, usuarioId=terceiro), 403)
                self.chamar(conta, 'PUT', rota, dict(item, usuarioId=eu))
                self.assertEqual(self.chamar(conta, 'GET', rota)['usuarioId'], eu)
                resultado = self.chamar(conta, 'GET', f'{tipo}/Filtrar{tipo}/{filtro}')
                self.assertEqual([r[chave] for r in resultado], [item[chave]])
            despesa = dict(conta['Despesas'], cartaoId=outra['Cartoes']['cartaoId'])
            self.chamar(conta, 'POST', 'Despesas', dict(despesa, despesaId=0), 404)
            self.chamar(conta, 'PUT', f"Despesas/{despesa['despesaId']}", despesa, 404)
            cartao = conta['Cartoes']
            aninhado = dict(cartao, despesas=[dict(outra['Despesas'], valor=9999)])
            self.chamar(conta, 'PUT', f"Cartoes/{cartao['cartaoId']}", aninhado)

        self.chamar(admin, 'DELETE', f"Categorias/{categorias['Mercado']}", esperado=409)
        for i, conta in enumerate((admin, comum), 1):
            eu = conta['usuarioId']
            cards = self.chamar(conta, 'GET', 'Dashboard/PegarDadosCardsDashboard/' + eu)
            self.assertEqual(cards, dict(ganhoTotal=i*100, despesaTotal=i, saldo=i*99, qtdCartoes=1))
            grafico = self.chamar(conta, 'GET', f'{anual}{eu}/{ANO}')
            self.assertEqual(grafico['ganhos'], [dict(mesId=1, valores=i*100)])
            self.assertEqual(grafico['despesas'], [dict(mesId=1, valores=i)])
            for tipo in ('Ganhos', 'Cartoes'):
                self.chamar(conta, 'DELETE', f'{tipo}/{conta[tipo][recursos[tipo][0]]}')
            self.chamar(conta, 'GET', f"Despesas/{conta['Despesas']['despesaId']}", esperado=404)


if __name__ == '__main__':
    unittest.main(verbosity=2)
