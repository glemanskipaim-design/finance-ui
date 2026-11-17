import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from './auth.service';

/** Só deixa entrar nas telas internas quem está logado; senão, manda para o login. */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.usuario()) return true;

  return auth
    .verificarSessao()
    .pipe(map((logado) => (logado ? true : router.createUrlTree(['/login']))));
};
