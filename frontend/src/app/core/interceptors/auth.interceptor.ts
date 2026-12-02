import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_URL } from '../api';
import { AuthService } from '../services/auth.service';

/**
 * Intercepteur HTTP : ajoute « Authorization: Bearer <token> » à chaque requête vers NOTRE API.
 * Les services n'ont donc jamais à s'occuper du token.
 * (Les images TMDB ne passent pas par HttpClient, et on n'envoie jamais le token à un autre site.)
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();
  if (!token || !req.url.startsWith(API_URL)) {
    return next(req);
  }
  // Une requête est immuable : on en crée une copie avec le header en plus
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
