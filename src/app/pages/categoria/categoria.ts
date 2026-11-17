import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AvisoService } from '../../common/aviso.service';
import { MATERIAL } from '../../common/material';
import { Categoria as CategoriaModel } from './model/categoria.model';
import { CategoriaService } from './services/categoria.service';

/** Cadastro de categorias: lista à esquerda, detalhe (formulário) à direita. */
@Component({
  selector: 'app-categoria',
  imports: [ReactiveFormsModule, ...MATERIAL],
  templateUrl: './categoria.html',
  styleUrl: './categoria.css',
})
export class Categoria implements OnInit {
  private readonly categoriaService = inject(CategoriaService);
  private readonly aviso = inject(AvisoService);

  readonly categorias = signal<CategoriaModel[]>([]);
  readonly ordemCrescente = signal(true);
  readonly categoriasOrdenadas = computed(() => {
    const fator = this.ordemCrescente() ? 1 : -1;
    return [...this.categorias()].sort((a, b) => fator * a.descricao.localeCompare(b.descricao));
  });

  // null = nenhuma aberta; {id: undefined} = nova; {id: 5} = editando a 5.
  readonly selecionada = signal<CategoriaModel | null>(null);

  readonly form = new FormGroup({
    descricao: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.categoriaService.listar().subscribe({
      next: (categorias) => this.categorias.set(categorias),
      error: (erro) => this.aviso.erro(erro),
    });
  }

  alternarOrdem(): void {
    this.ordemCrescente.update((crescente) => !crescente);
  }

  nova(): void {
    this.abrir({ descricao: '' });
  }

  abrir(categoria: CategoriaModel): void {
    this.selecionada.set(categoria);
    this.form.reset({ descricao: categoria.descricao });
  }

  fechar(): void {
    this.selecionada.set(null);
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const categoria: CategoriaModel = { id: this.selecionada()?.id, ...this.form.getRawValue() };
    this.categoriaService.salvar(categoria).subscribe({
      next: () => {
        this.aviso.sucesso('Categoria salva');
        this.fechar();
        this.carregar();
      },
      error: (erro) => this.aviso.erro(erro),
    });
  }

  excluir(): void {
    const categoria = this.selecionada();
    if (!categoria?.id || !confirm(`Excluir a categoria "${categoria.descricao}"?`)) return;

    this.categoriaService.excluir(categoria.id).subscribe({
      next: () => {
        this.aviso.sucesso('Categoria excluída');
        this.fechar();
        this.carregar();
      },
      error: (erro) => this.aviso.erro(erro),
    });
  }
}
