import { inject } from '@angular/core';
import { CanActivateFn, CanDeactivateFn, Router } from '@angular/router';

/** Une page qui sait dire si on peut la quitter (ex. formulaire avec des modifications non enregistrées) */
export interface QuittableSansPerte {
  peutQuitter(): boolean;
}

/** Guard canDeactivate : demande confirmation avant de quitter un formulaire modifié mais pas enregistré. */
export const modificationsNonEnregistreesGuard: CanDeactivateFn<QuittableSansPerte> = (page) => page.peutQuitter();
import { AuthService } from '../services/auth.service';

/**
 * Guard : la page est réservée aux utilisateurs connectés.
 * Sinon → redirection vers /connexion?retour=<page demandée>, pour y revenir après la connexion.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.estConnecte()) return true;
  return inject(Router).createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};

/**
 * Guard : la page est réservée aux administrateurs.
 * Non connecté → connexion ; connecté mais USER → accueil.
 * (C'est un confort d'interface : la vraie protection reste l'API, qui répond 403.)
 */
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.estConnecte()) return router.createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
  return auth.estAdmin() ? true : router.createUrlTree(['/']);
};

/** Guard : les pages connexion et inscription n'ont pas de sens si l'on est déjà connecté. */
export const invitesGuard: CanActivateFn = () => {
  return inject(AuthService).estConnecte() ? inject(Router).createUrlTree(['/profil']) : true;
};
