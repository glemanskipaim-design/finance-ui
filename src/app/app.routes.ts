import { Routes } from '@angular/router';
import { authGuard } from './common/auth/auth.guard';
import { Layout } from './common/layout/layout';
import { Categoria } from './pages/categoria/categoria';
import { Conta } from './pages/conta/conta';
import { Dashboard } from './pages/dashboard/dashboard';
import { Login } from './pages/login/login';
import { Transacao } from './pages/transacao/transacao';
import { Transferencia } from './pages/transferencia/transferencia';

export const routes: Routes = [
  { path: 'login', component: Login },
  {
    // Todas as telas internas passam pelo guard (precisa estar logado).
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: '', component: Dashboard },
      { path: 'contas', component: Conta },
      { path: 'categorias', component: Categoria },
      { path: 'transacoes', component: Transacao },
      { path: 'transferencia', component: Transferencia },
    ],
  },
  { path: '**', redirectTo: '' },
];
