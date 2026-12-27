import { AuthGuardService } from './../../../services/auth-guard.service';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { HeaderComponent } from '../header/header.component';
import { MatSidenavContainer, MatSidenav, MatSidenavContent } from '@angular/material/sidenav';
import { MatList, MatListItem } from '@angular/material/list';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatDivider } from '@angular/material/divider';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  imports: [
    HeaderComponent,
    MatSidenavContainer,
    MatSidenav,
    MatList,
    MatListItem,
    RouterLink,
    MatIcon,
    MatDivider,
    MatSidenavContent,
    RouterOutlet,
  ],
})
export class DashboardComponent implements OnInit {
  private authGuard = inject(AuthGuardService);

  isAdministrador: boolean;

  ngOnInit(): void {
    this.isAdministrador = this.authGuard.VerificarAdministrador();
  }
}
