import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Page affichée pour toute URL inconnue (route « ** »). */
@Component({
  selector: 'app-introuvable',
  imports: [RouterLink],
  template: `
    <div class="page">
      <h1 class="titre-page">Page introuvable</h1>
      <p class="sous-titre">Cette page n'existe pas.</p>
      <a class="btn btn-accent" routerLink="/">Retour à l'accueil</a>
    </div>
  `,
})
export class Introuvable {}
