import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Conta } from '../model/conta.model';

@Injectable({ providedIn: 'root' })
export class ContaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/conta';

  listar(): Observable<Conta[]> {
    return this.http.get<Conta[]>(this.apiUrl);
  }

  /** Sem id: cria (POST). Com id: atualiza (PUT). */
  salvar(conta: Conta): Observable<Conta> {
    return conta.id
      ? this.http.put<Conta>(`${this.apiUrl}/${conta.id}`, conta)
      : this.http.post<Conta>(this.apiUrl, conta);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
