import {
  ApplicationConfig,
  ErrorHandler,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withViewTransitions,
} from '@angular/router';
import { BookstackTitleStrategy } from './core/routing/bookstack-title.strategy';
import { COMMAND_PALETTE_SOURCES } from './core/models/command-palette.model';
import { CommandPaletteDataService } from './features/books/services/command-palette-data.service';
import { provideServiceWorker } from '@angular/service-worker';

import { routes } from './app.routes';
import { GlobalErrorHandler } from './core/errors/global-error-handler';
import { I18nService } from './core/i18n/i18n.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    provideAppInitializer(() => inject(I18nService).preloadInitialLocale()),
    provideRouter(
      routes,
      withComponentInputBinding(), // Automatically binds route parameters to component signal inputs
      withViewTransitions({ skipInitialTransition: true })
    ),
    { provide: TitleStrategy, useClass: BookstackTitleStrategy },
    { provide: COMMAND_PALETTE_SOURCES, useExisting: CommandPaletteDataService, multi: true },
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
