import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';

// Dates et nombres en français : 4,83 et « 4 août 1947 »
registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'fr-FR' },
    // HttpClient disponible partout par injection de dépendances
    provideHttpClient(withFetch()),
    provideRouter(
      routes,
      // Les paramètres de route (:id) arrivent directement dans les input() des pages
      withComponentInputBinding(),
      // Chaque nouvelle page s'affiche depuis le haut
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
  ],
};
