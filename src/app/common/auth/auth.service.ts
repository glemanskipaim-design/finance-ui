import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of, tap } from 'rxjs';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
}

/**
 * Login, cadastro e logout.
 * O JWT nunca passa pelo Angular: a API o grava num cookie httpOnly e o navegador
 * o envia sozinho em cada requisição. Aqui só guardamos os dados do usuário logado.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/auth';

  readonly usuario = signal<Usuario | null>(null);

  login(email: string, senha: string): Observable<Usuario> {
    return this.http
      .post<Usuario>(`${this.apiUrl}/login`, { email, senha })
      .pipe(tap((usuario) => this.usuario.set(usuario)));
  }

  registrar(nome: string, email: string, senha: string): Observable<Usuario> {
    return this.http
      .post<Usuario>(`${this.apiUrl}/registrar`, { nome, email, senha })
      .pipe(tap((usuario) => this.usuario.set(usuario)));
  }

  logout(): Observable<void> {
    return this.http
      .post<void>(`${this.apiUrl}/logout`, {})
      .pipe(tap(() => this.usuario.set(null)));
  }

  /** Pergunta à API se o cookie ainda vale (ex.: ao recarregar a página). */
  verificarSessao(): Observable<boolean> {
    return this.http.get<Usuario>(`${this.apiUrl}/me`).pipe(
      tap((usuario) => this.usuario.set(usuario)),
      map(() => true),
      catchError(() => of(false)),
    );
  }
}
