import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AvisoService } from '../../common/aviso.service';
import { hoje } from '../../common/datas';
import { MATERIAL } from '../../common/material';
import { Categoria } from '../categoria/model/categoria.model';
import { CategoriaService } from '../categoria/services/categoria.service';
import { Conta } from '../conta/model/conta.model';
import { ContaService } from '../conta/services/conta.service';
import { TipoTransacao, Transacao as TransacaoModel } from './model/transacao.model';
import { TransacaoService } from './services/transacao.service';

/** Lançamento de receitas e despesas, com filtro por conta e por categoria. */
@Component({
  selector: 'app-transacao',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, ...MATERIAL],
  templateUrl: './transacao.html',
  styleUrl: './transacao.css',
})
export class Transacao implements OnInit {
  private readonly transacaoService = inject(TransacaoService);
  private readonly contaService = inject(ContaService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly aviso = inject(AvisoService);

  readonly colunas = ['data', 'descricao', 'conta', 'categoria', 'valor'];
  readonly transacoes = signal<TransacaoModel[]>([]);
  readonly contas = signal<Conta[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly selecionada = signal<TransacaoModel | null>(null);

  // Filtros (null = todas)
  readonly filtroConta = new FormControl<number | null>(null);
  readonly filtroCategoria = new FormControl<number | null>(null);

  readonly form = new FormGroup({
    descricao: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    valor: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    tipo: new FormControl<TipoTransacao>('D', { nonNullable: true }),
    dataTransacao: new FormControl(hoje(), { nonNullable: true, validators: [Validators.required] }),
    contaId: new FormControl<number | null>(null, Validators.required),
    categoriaId: new FormControl<number | null>(null, Validators.required),
  });

  ngOnInit(): void {
    this.contaService.listar().subscribe((contas) => this.contas.set(contas));
    this.categoriaService.listar().subscribe((categorias) => this.categorias.set(categorias));
    this.carregar();
    // Mudou um filtro: busca de novo na API.
    this.filtroConta.valueChanges.subscribe(() => this.carregar());
    this.filtroCategoria.valueChanges.subscribe(() => this.carregar());
  }

  carregar(): void {
    this.transacaoService.listar(this.filtroConta.value, this.filtroCategoria.value).subscribe({
      next: (transacoes) => this.transacoes.set(transacoes),
      error: (erro) => this.aviso.erro(erro),
    });
  }

  nova(): void {
    this.selecionada.set({} as TransacaoModel);
    this.form.reset({ tipo: 'D', dataTransacao: hoje(), contaId: this.filtroConta.value });
  }

  abrir(t: TransacaoModel): void {
    this.selecionada.set(t);
    this.form.reset({
      descricao: t.descricao,
      valor: t.valor,
      tipo: t.tipo,
      dataTransacao: t.dataTransacao,
      contaId: t.conta.id,
      categoriaId: t.categoria?.id ?? null,
    });
    // Transferência não se edita (só exclui), para as duas pernas não ficarem diferentes.
    if (t.transferencia) this.form.disable();
    else this.form.enable();
  }

  fechar(): void {
    this.selecionada.set(null);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const dados = this.form.getRawValue();
    const transacao: TransacaoModel = {
      id: this.selecionada()?.id,
      descricao: dados.descricao,
      valor: dados.valor!,
      tipo: dados.tipo,
      dataTransacao: dados.dataTransacao,
      conta: { id: dados.contaId!, descricao: '' },
      categoria: { id: dados.categoriaId!, descricao: '' },
    };
    this.transacaoService.salvar(transacao).subscribe({
      next: () => {
        this.aviso.sucesso('Transação salva');
        this.fechar();
        this.carregar();
      },
      error: (erro) => this.aviso.erro(erro),
    });
  }

  excluir(): void {
    const t = this.selecionada();
    const pergunta = t?.transferencia
      ? 'Excluir esta transferência? As duas transações (saída e entrada) serão excluídas.'
      : `Excluir "${t?.descricao}"?`;
    if (!t?.id || !confirm(pergunta)) return;

    this.transacaoService.excluir(t.id).subscribe({
      next: () => {
        this.aviso.sucesso('Transação excluída');
        this.fechar();
        this.carregar();
      },
      error: (erro) => this.aviso.erro(erro),
    });
  }
}

