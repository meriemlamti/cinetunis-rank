import { ApplicationConfig, LOCALE_ID, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { erreurInterceptor } from './core/interceptors/erreur.interceptor';
import { AuthService } from './core/services/auth.service';

// Dates et nombres en français : 4,83 et « 4 août 1947 »
registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'fr-FR' },
    // HttpClient disponible partout par injection de dépendances.
    // Chaque requête passe par les intercepteurs, dans l'ordre : token, puis gestion des erreurs.
    provideHttpClient(withFetch(), withInterceptors([authInterceptor, erreurInterceptor])),
    provideRouter(
      routes,
      // Les paramètres de route (:id) arrivent directement dans les input() des pages
      withComponentInputBinding(),
      // Chaque nouvelle page s'affiche depuis le haut
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    // Avant le premier affichage : on retrouve l'utilisateur si un token est enregistré,
    // pour que les guards sachent déjà s'il est connecté.
    provideAppInitializer(() => inject(AuthService).restaurerSession()),
  ],
};
