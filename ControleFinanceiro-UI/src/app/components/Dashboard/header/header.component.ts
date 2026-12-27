import { HttpClient } from '@angular/common/http';
import { limparSessao } from 'src/app/services/sessao.interceptor';
import { Router } from '@angular/router';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatToolbar } from '@angular/material/toolbar';
import { MatButton } from '@angular/material/button';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
  imports: [MatToolbar, MatButton],
})
export class HeaderComponent {
  private router = inject(Router);
  private http = inject(HttpClient);

  emailUsuarioLogado = sessionStorage.getItem('EmailUsuarioLogado');

  EfetuarLogout(): void {
    this.http.post('api/Usuarios/Sair', {}).subscribe(() => {
      limparSessao();
      this.router.navigate(['usuarios/loginusuario']);
    });
  }
}
