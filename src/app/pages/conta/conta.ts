import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AvisoService } from '../../common/aviso.service';
import { MATERIAL } from '../../common/material';
import { Conta as ContaModel } from './model/conta.model';
import { ContaService } from './services/conta.service';

/** Cadastro de contas: lista à esquerda, detalhe (formulário) à direita. */
@Component({
  selector: 'app-conta',
  imports: [ReactiveFormsModule, ...MATERIAL],
  templateUrl: './conta.html',
  styleUrl: './conta.css',
})
export class Conta implements OnInit {
  private readonly contaService = inject(ContaService);
  private readonly aviso = inject(AvisoService);

  readonly contas = signal<ContaModel[]>([]);
  readonly ordemCrescente = signal(true);
  readonly contasOrdenadas = computed(() => {
    const fator = this.ordemCrescente() ? 1 : -1;
    return [...this.contas()].sort((a, b) => fator * a.descricao.localeCompare(b.descricao));
  });

  // null = nenhuma aberta; {id: undefined} = nova; {id: 5} = editando a 5.
  readonly selecionada = signal<ContaModel | null>(null);

  readonly form = new FormGroup({
    descricao: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.contaService.listar().subscribe({
      next: (contas) => this.contas.set(contas),
      error: (erro) => this.aviso.erro(erro),
    });
  }

  alternarOrdem(): void {
    this.ordemCrescente.update((crescente) => !crescente);
  }

  nova(): void {
    this.abrir({ descricao: '' });
  }

  abrir(conta: ContaModel): void {
    this.selecionada.set(conta);
    this.form.reset({ descricao: conta.descricao });
  }

  fechar(): void {
    this.selecionada.set(null);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const conta: ContaModel = { id: this.selecionada()?.id, ...this.form.getRawValue() };
    this.contaService.salvar(conta).subscribe({
      next: () => {
        this.aviso.sucesso('Conta salva');
        this.fechar();
        this.carregar();
      },
      error: (erro) => this.aviso.erro(erro),
    });
  }

  excluir(): void {
    const conta = this.selecionada();
    if (!conta?.id || !confirm(`Excluir a conta "${conta.descricao}"?`)) return;

    this.contaService.excluir(conta.id).subscribe({
      next: () => {
        this.aviso.sucesso('Conta excluída');
        this.fechar();
        this.carregar();
      },
      error: (erro) => this.aviso.erro(erro),
    });
  }
}
