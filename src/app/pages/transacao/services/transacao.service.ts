import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Transacao, Transferencia } from '../model/transacao.model';

@Injectable({ providedIn: 'root' })
export class TransacaoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/transacao';

  /** Filtros opcionais: vira /api/transacao?contaId=1&categoriaId=2 */
  listar(contaId: number | null, categoriaId: number | null): Observable<Transacao[]> {
    let params = new HttpParams();
    if (contaId) params = params.set('contaId', contaId);
    if (categoriaId) params = params.set('categoriaId', categoriaId);
    return this.http.get<Transacao[]>(this.apiUrl, { params });
  }

  salvar(transacao: Transacao): Observable<Transacao> {
    return transacao.id
      ? this.http.put<Transacao>(`${this.apiUrl}/${transacao.id}`, transacao)
      : this.http.post<Transacao>(this.apiUrl, transacao);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  transferir(transferencia: Transferencia): Observable<unknown> {
    return this.http.post('/api/transferencia', transferencia);
  }
}
