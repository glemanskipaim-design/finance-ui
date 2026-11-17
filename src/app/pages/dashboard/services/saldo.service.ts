import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Saldo } from '../model/saldo.model';

@Injectable({ providedIn: 'root' })
export class SaldoService {
  private readonly http = inject(HttpClient);

  buscar(): Observable<Saldo> {
    return this.http.get<Saldo>('/api/saldo');
  }
}
