import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

/** Se a API responder 401 (sessão expirou), limpa o usuário e volta para o login. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((erro: HttpErrorResponse) => {
      const ehChamadaDeAuth = req.url.startsWith('/api/auth/');
      if (erro.status === 401 && !ehChamadaDeAuth) {
        auth.usuario.set(null);
        router.navigate(['/login']);
      }
      return throwError(() => erro);
    }),
  );
};
