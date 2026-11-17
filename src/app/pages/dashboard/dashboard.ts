import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvisoService } from '../../common/aviso.service';
import { AuthService } from '../../common/auth/auth.service';
import { MATERIAL } from '../../common/material';
import { Saldo } from './model/saldo.model';
import { SaldoService } from './services/saldo.service';

/** Tela inicial: saldo de cada conta e saldo geral. */
@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, RouterLink, ...MATERIAL],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly saldoService = inject(SaldoService);
  private readonly aviso = inject(AvisoService);
  protected readonly auth = inject(AuthService);

  readonly saldo = signal<Saldo | null>(null);

  ngOnInit(): void {
    this.saldoService.buscar().subscribe({
      next: (saldo) => this.saldo.set(saldo),
      error: (erro) => this.aviso.erro(erro),
    });
  }
}
