import { Route, Routes } from '@angular/router';
import { authGuard, can } from './core/guards';
import { MASTERS } from './pages/master.config';

const masterRoutes: Route[] = MASTERS.map((config) => ({
  path: config.resource,
  canActivate: [can('/' + config.resource)],
  data: { config },
  loadComponent: () => import('./pages/master-page').then((m) => m.MasterPage),
}));

const saleForm = () => import('./pages/sales/sale-form').then((m) => m.SaleForm);

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/home').then((m) => m.Home) },
      { path: 'profile', loadComponent: () => import('./pages/profile').then((m) => m.Profile) },
      { path: 'forbidden', loadComponent: () => import('./pages/forbidden').then((m) => m.Forbidden) },

      { path: 'pos', canActivate: [can('/pos', 'create')], loadComponent: saleForm },
      {
        path: 'sales',
        canActivate: [can('/sales')],
        loadComponent: () => import('./pages/sales/sales-list').then((m) => m.SalesList),
      },
      { path: 'sales/:id/edit', canActivate: [can('/sales', 'update')], loadComponent: saleForm },
      { path: 'sales/:id', loadComponent: () => import('./pages/sales/invoice').then((m) => m.Invoice) },
      { path: 'reports', canActivate: [can('/reports')], loadComponent: () => import('./pages/reports').then((m) => m.Reports) },

      ...masterRoutes,
    ],
  },
  { path: '**', redirectTo: '' },
];
