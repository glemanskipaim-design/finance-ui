import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { MATERIAL } from '../material';

/** Moldura das telas internas: barra de cima com o menu e o botão Sair. */
@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ...MATERIAL],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly menu = [
    { rota: '/', titulo: 'Início', icone: 'home' },
    { rota: '/contas', titulo: 'Contas', icone: 'account_balance' },
    { rota: '/categorias', titulo: 'Categorias', icone: 'label' },
    { rota: '/transacoes', titulo: 'Transações', icone: 'receipt_long' },
    { rota: '/transferencia', titulo: 'Transferência', icone: 'swap_horiz' },
  ];

  sair(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
