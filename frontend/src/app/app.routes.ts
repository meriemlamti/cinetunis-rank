import { Routes } from '@angular/router';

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
    path: '**',
    title: 'Page introuvable – CinéTunis Rank',
    loadComponent: () => import('./pages/introuvable/introuvable').then((m) => m.Introuvable),
  },
];
