import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Mostra mensagens rápidas (snackbar) de sucesso e de erro da API. */
@Injectable({ providedIn: 'root' })
export class AvisoService {
  private readonly snackBar = inject(MatSnackBar);

  sucesso(mensagem: string): void {
    this.snackBar.open(mensagem, 'OK', { duration: 2500 });
  }

  erro(erro: unknown): void {
    this.snackBar.open(this.mensagemDoErro(erro), 'Fechar', { duration: 5000 });
  }

  // A API devolve {"mensagem": "..."} nos erros de regra e {"violations": [...]} na validação.
  private mensagemDoErro(erro: unknown): string {
    if (erro instanceof HttpErrorResponse) {
      if (erro.error?.mensagem) return erro.error.mensagem;
      if (erro.error?.violations?.length) return erro.error.violations[0].message;
      if (erro.status === 0) return 'API fora do ar (http://localhost:8080)';
    }
    return 'Erro inesperado';
  }
}
