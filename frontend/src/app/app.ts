import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EnTete } from './layout/en-tete/en-tete';
import { PiedDePage } from './layout/pied-de-page/pied-de-page';

/** Composant racine : la barre de navigation, la page courante (router-outlet) et le pied de page. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, EnTete, PiedDePage],
  template: `
    <app-en-tete />
    <main><router-outlet /></main>
    <app-pied-de-page />
  `,
  styles: `main { min-height: 80vh; }`,
})
export class App {}
