import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterOutlet, NavigationEnd } from '@angular/router';
import { MatSidenavContainer, MatSidenav, MatSidenavContent } from '@angular/material/sidenav';
import { filter, map, startWith } from 'rxjs';
import { AuthGuardService } from '../../../services/auth-guard.service';
import { HeaderComponent } from '../header/header.component';
import { IconComponent } from '../../ui/icon';

const financeiro = [
  { url: 'dashboard/index', nome: 'Dashboard', icon: 'layoutDashboard' },
  { url: 'cartoes/listagemcartoes', nome: 'Cartões', icon: 'creditCard' },
  { url: 'ganhos/listagemganhos', nome: 'Ganhos', icon: 'trendingUp' },
  { url: 'despesas/listagemdespesas', nome: 'Despesas', icon: 'trendingDown' },
] as const;
const administracao = [
  { url: 'categorias/listagemcategorias', nome: 'Categorias', icon: 'shapes' },
  { url: 'funcoes/listagemfuncoes', nome: 'Funções', icon: 'shieldCheck' },
] as const;
const perfil = { url: 'usuarios/atualizarusuario', nome: 'Meu perfil', icon: 'userRound' } as const;

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  imports: [
    HeaderComponent,
    MatSidenavContainer,
    MatSidenav,
    MatSidenavContent,
    RouterLink,
    RouterOutlet,
    IconComponent,
  ],
})
export class DashboardComponent {
  private readonly router = inject(Router);
  readonly admin = inject(AuthGuardService).VerificarAdministrador();
  readonly grupos = [
    { nome: 'Financeiro', itens: financeiro },
    ...(this.admin ? [{ nome: 'Administração', itens: administracao }] : []),
    { nome: 'Conta', itens: [perfil] },
  ];
  readonly pagina = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => {
        const secao = this.router.url.split('/')[1];
        for (const grupo of this.grupos) {
          const item = grupo.itens.find((i) => i.url.startsWith(secao + '/'));
          if (item) return { grupo: grupo.nome, nome: item.nome };
        }
        return { grupo: 'Financeiro', nome: 'Dashboard' };
      }),
    ),
    { requireSync: true },
  );
  readonly compacto = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 960px)')
      .pipe(map((tamanho) => tamanho.matches)),
    { requireSync: true },
  );
  readonly aberto = signal(false);
  readonly recolhido = signal(false);

  alternar() {
    const estado = this.compacto() ? this.aberto : this.recolhido;
    estado.update((valor) => !valor);
  }
}
