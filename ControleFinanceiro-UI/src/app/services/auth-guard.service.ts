import { Injectable, inject } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthGuardService implements CanActivate {
  private router = inject(Router);

  constructor() {
    // Remover dados da versão anterior ao primeiro acesso.
    for (const chave of ['TokenUsuarioLogado', 'UsuarioId', 'EmailUsuarioLogado']) {
      localStorage.removeItem(chave);
    }
  }

  canActivate(): boolean | UrlTree {
    return !!sessionStorage.getItem('UsuarioId') || this.router.parseUrl('/usuarios/loginusuario');
  }

  VerificarAdministrador(): boolean {
    return sessionStorage.getItem('Funcao') === 'Administrador';
  }
}
