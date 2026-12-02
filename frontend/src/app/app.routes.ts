import { Routes } from '@angular/router';
import { adminGuard, authGuard, invitesGuard, modificationsNonEnregistreesGuard } from './core/guards/auth.guards';

/**
 * Routes de l'application.
 * loadComponent : chaque page est chargée seulement quand on la visite (lazy loading).
 * :id est un paramètre de route : il arrive dans l'input id() de la page.
 */
export const routes: Routes = [
  {
    path: '',
    title: 'CinéTunis Rank – Films et séries tunisiens',
    loadComponent: () => import('./pages/accueil/accueil').then((m) => m.Accueil),
  },
  {
    path: 'catalogue',
    title: 'Catalogue – CinéTunis Rank',
    loadComponent: () => import('./pages/catalogue/catalogue').then((m) => m.Catalogue),
  },
  {
    path: 'classement',
    title: 'Classement – CinéTunis Rank',
    loadComponent: () => import('./pages/classement/classement').then((m) => m.Classement),
  },
  {
    path: 'oeuvres/:id',
    loadComponent: () => import('./pages/fiche-oeuvre/fiche-oeuvre').then((m) => m.FicheOeuvre),
  },
  {
    path: 'personnes/:id',
    loadComponent: () => import('./pages/fiche-personne/fiche-personne').then((m) => m.FichePersonne),
  },
  {
    path: 'connexion',
    title: 'Connexion – CinéTunis Rank',
    canActivate: [invitesGuard],
    loadComponent: () => import('./pages/connexion/connexion').then((m) => m.Connexion),
  },
  {
    path: 'inscription',
    title: 'Créer un compte – CinéTunis Rank',
    canActivate: [invitesGuard],
    loadComponent: () => import('./pages/inscription/inscription').then((m) => m.Inscription),
  },
  {
    path: 'profil',
    title: 'Mon profil – CinéTunis Rank',
    // Guard : il faut être connecté, sinon redirection vers /connexion
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profil/profil').then((m) => m.Profil),
  },
  {
    path: 'ma-liste',
    title: 'Ma liste – CinéTunis Rank',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/ma-liste/ma-liste').then((m) => m.MaListe),
  },
  // ----- Espace administrateur : toutes les routes enfants sont protégées par adminGuard -----
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'oeuvres' },
      {
        path: 'oeuvres',
        title: 'Admin · Œuvres – CinéTunis Rank',
        loadComponent: () => import('./pages/admin/admin-oeuvres/admin-oeuvres').then((m) => m.AdminOeuvres),
      },
      {
        path: 'oeuvres/nouvelle',
        title: 'Admin · Nouvelle œuvre – CinéTunis Rank',
        canDeactivate: [modificationsNonEnregistreesGuard],
        loadComponent: () => import('./pages/admin/formulaire-oeuvre/formulaire-oeuvre').then((m) => m.FormulaireOeuvre),
      },
      {
        path: 'oeuvres/:id/modifier',
        title: 'Admin · Modifier une œuvre – CinéTunis Rank',
        canDeactivate: [modificationsNonEnregistreesGuard],
        loadComponent: () => import('./pages/admin/formulaire-oeuvre/formulaire-oeuvre').then((m) => m.FormulaireOeuvre),
      },
    ],
  },
  {
    path: '**',
    title: 'Page introuvable – CinéTunis Rank',
    loadComponent: () => import('./pages/introuvable/introuvable').then((m) => m.Introuvable),
  },
];
