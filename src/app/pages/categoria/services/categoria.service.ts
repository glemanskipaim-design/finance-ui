import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Categoria } from '../model/categoria.model';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/categoria';

  listar(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.apiUrl);
  }

  /** Sem id: cria (POST). Com id: atualiza (PUT). */
  salvar(categoria: Categoria): Observable<Categoria> {
    return categoria.id
      ? this.http.put<Categoria>(`${this.apiUrl}/${categoria.id}`, categoria)
      : this.http.post<Categoria>(this.apiUrl, categoria);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
