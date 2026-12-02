import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

/**
 * Intercepteur HTTP des erreurs.
 * Si l'API répond 401 alors qu'on était connecté, la session a expiré (le JWT dure 24 h) :
 * on ferme la session et on renvoie vers la page de connexion, en retenant la page demandée.
 * Les autres erreurs sont laissées au composant, qui affiche son propre message.
 */
export const erreurInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: unknown) => {
      // Pas de redirection pour la connexion elle-même, ni pour la vérification du token au démarrage
      const surAuth = ['/auth/login', '/auth/register', '/auth/me'].some((fin) => req.url.endsWith(fin));
      if (err instanceof HttpErrorResponse && err.status === 401 && auth.token() && !surAuth) {
        auth.fermerSession();
        router.navigate(['/connexion'], { queryParams: { retour: router.url, expire: 1 } });
      }
      return throwError(() => err);
    }),
  );
};
