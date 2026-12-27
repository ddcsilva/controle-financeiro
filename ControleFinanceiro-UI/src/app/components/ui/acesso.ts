import { Component } from '@angular/core';

@Component({
  selector: 'app-acesso',
  template: `
    <div class="access">
      <header class="brand"><img src="assets/marca.svg" alt="" />Controle Financeiro</header>
      <aside aria-label="Controle Financeiro">
        <img src="assets/carteira.svg" alt="" />
        <p>Suas finanças em<br />um só lugar.</p>
      </aside>
      <main>
        <div class="auth-body"><ng-content /></div>
      </main>
    </div>
  `,
  styleUrl: './acesso.css',
})
export class AcessoComponent {}
