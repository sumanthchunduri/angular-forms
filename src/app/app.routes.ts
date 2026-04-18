import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'template-driven',
    loadComponent: () =>
      import('./forms/template-driven-demo').then((m) => m.TemplateDrivenDemo),
  },
  {
    path: 'reactive',
    loadComponent: () => import('./forms/reactive-demo').then((m) => m.ReactiveDemo),
  },
  {
    path: 'signal',
    loadComponent: () => import('./forms/signal-demo').then((m) => m.SignalDemo),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'template-driven',
  },
];
