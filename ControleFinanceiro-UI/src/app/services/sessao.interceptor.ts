import { Sessao } from '../models/Respostas';
import { Injectable, inject } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

// Só dados de exibição e o identificador da aba. O token fica em um cookie HttpOnly.
export function iniciarSessao(dados: Sessao): void {
  sessionStorage.setItem('UsuarioId', dados.usuarioId);
  sessionStorage.setItem('EmailUsuarioLogado', dados.emailUsuarioLogado);
  sessionStorage.setItem('Funcao', dados.funcao);
}

export function limparSessao(): void {
  for (const chave of ['UsuarioId', 'EmailUsuarioLogado', 'Funcao']) {
    sessionStorage.removeItem(chave);
  }
}

@Injectable()
export class SessaoInterceptor implements HttpInterceptor {
  private router = inject(Router);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!req.url.startsWith('api/')) return next.handle(req);
    const login =
      req.url === 'api/Usuarios/LogarUsuario' || req.url === 'api/Usuarios/RegistrarUsuario';
    const usuario = login ? 'login' : sessionStorage.getItem('UsuarioId');
    if (!usuario) return next.handle(req);
    const pedido = req.clone({ setHeaders: { 'X-Controle-Usuario': usuario } });
    return next.handle(pedido).pipe(
      tap({
        error: (erro) => {
          if (!login && erro.status === 401 && usuario === sessionStorage.getItem('UsuarioId')) {
            limparSessao();
            this.router.navigate(['usuarios/loginusuario']);
          }
        },
      }),
    );
  }
}
