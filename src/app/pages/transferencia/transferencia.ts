import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AvisoService } from '../../common/aviso.service';
import { hoje } from '../../common/datas';
import { MATERIAL } from '../../common/material';
import { Conta } from '../conta/model/conta.model';
import { ContaService } from '../conta/services/conta.service';
import { TransacaoService } from '../transacao/services/transacao.service';

/** Transferência entre contas: a API cria a saída na origem e a entrada no destino. */
@Component({
  selector: 'app-transferencia',
  imports: [ReactiveFormsModule, ...MATERIAL],
  templateUrl: './transferencia.html',
  styleUrl: './transferencia.css',
})
export class Transferencia implements OnInit {
  private readonly contaService = inject(ContaService);
  private readonly transacaoService = inject(TransacaoService);
  private readonly aviso = inject(AvisoService);
  private readonly router = inject(Router);

  readonly contas = signal<Conta[]>([]);

  readonly form = new FormGroup({
    contaOrigemId: new FormControl<number | null>(null, Validators.required),
    contaDestinoId: new FormControl<number | null>(null, Validators.required),
    valor: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    data: new FormControl(hoje(), { nonNullable: true, validators: [Validators.required] }),
    descricao: new FormControl('', { nonNullable: true }),
  });

  ngOnInit(): void {
    this.contaService.listar().subscribe({
      next: (contas) => this.contas.set(contas),
      error: (erro) => this.aviso.erro(erro),
    });
  }

  transferir(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const dados = this.form.getRawValue();
    this.transacaoService
      .transferir({
        contaOrigemId: dados.contaOrigemId!,
        contaDestinoId: dados.contaDestinoId!,
        valor: dados.valor!,
        data: dados.data,
        descricao: dados.descricao,
      })
      .subscribe({
        next: () => {
          this.aviso.sucesso('Transferência realizada');
          this.router.navigate(['/']);
        },
        error: (erro) => this.aviso.erro(erro),
      });
  }
}
