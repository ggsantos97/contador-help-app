import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  {
    path: 'invoices',
    loadComponent: () => import('./invoices/pages/invoice-list.page').then((m) => m.InvoiceListPage),
  },
  {
    path: 'invoices/new',
    loadComponent: () => import('./invoices/pages/invoice-create.page').then((m) => m.InvoiceCreatePage),
  },
  {
    path: 'invoices/:id/edit',
    loadComponent: () => import('./invoices/pages/invoice-edit.page').then((m) => m.InvoiceEditPage),
  },
  { path: '**', redirectTo: 'dashboard' },
];
