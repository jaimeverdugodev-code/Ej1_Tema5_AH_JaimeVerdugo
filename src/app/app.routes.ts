import { Routes } from '@angular/router';

export const routes: Routes = [
  { 
    path: '', 
    redirectTo: 'home', 
    pathMatch: 'full' 
  },
  /**
   * Optimización 2.2.2: Lazy Loading de páginas.
   * Al usar loadComponent, el navegador solo descarga el código de la página 
   * cuando el usuario navega a ella, reduciendo el KPI de 'JS inicial descargado'.
   */
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage),
  },
  {
    // 2.2.2: Navegación limpia mediante parámetros de ruta obligatorios
    path: 'detail/:id',
    loadComponent: () => import('./pages/detail/detail.page').then(m => m.DetailPage),
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings/settings.page').then(m => m.SettingsPage),
  },
  { 
    path: '**', 
    redirectTo: 'home' 
  },
];