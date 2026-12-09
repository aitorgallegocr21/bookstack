import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/pages/dashboard-page/dashboard-page').then(
        (m) => m.DashboardPage
      ),
  },
  {
    path: 'books',
    loadComponent: () =>
      import('./features/books/pages/books-page/books-page').then((m) => m.BooksPage),
  },
  {
    path: 'series',
    loadComponent: () =>
      import('./features/series/pages/series-page/series-page').then((m) => m.SeriesPage),
  },
  {
    path: 'stats',
    loadComponent: () =>
      import('./features/analytics/pages/stats-page/stats-page').then((m) => m.StatsPage),
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./features/settings/pages/settings-page/settings-page').then((m) => m.SettingsPage),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./features/about/pages/about-page/about-page').then((m) => m.AboutPage),
  },
  {
    path: 'reader/:id',
    loadComponent: () =>
      import('./features/reader/pages/reader-page/reader-page').then((m) => m.ReaderPageComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
