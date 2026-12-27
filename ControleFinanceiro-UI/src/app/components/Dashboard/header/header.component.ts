import { HttpClient } from '@angular/common/http';
import { limparSessao } from '../../../services/sessao.interceptor';
import { Router, RouterLink } from '@angular/router';
import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { MatMenu, MatMenuTrigger, MatMenuItem } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { IconComponent } from '../../ui/icon';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  imports: [IconComponent, MatMenu, MatMenuTrigger, MatMenuItem, RouterLink],
})
export class HeaderComponent {
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly aviso = inject(MatSnackBar);
  readonly pagina = input.required<{ nome: string; grupo: string }>();
  readonly compacto = input.required<boolean>();
  readonly expandido = input.required<boolean>();
  readonly menuClick = output();
  readonly data = new Date().toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  readonly funcao =
    sessionStorage.getItem('Funcao') === 'Administrador' ? 'Administrador' : 'Usuário';
  get email() {
    return sessionStorage.getItem('EmailUsuarioLogado') ?? '';
  }

  EfetuarLogout(): void {
    this.http.post('api/Usuarios/Sair', {}).subscribe({
      next: () => {
        limparSessao();
        this.router.navigate(['usuarios/loginusuario']);
      },
      error: () =>
        this.aviso.open('Não foi possível encerrar a sessão. Tente novamente.', 'Fechar'),
    });
  }
}
