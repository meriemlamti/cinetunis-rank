import { Component } from '@angular/core';

@Component({
  selector: 'app-pied-de-page',
  template: `
    <footer>
      <strong>CinéTunis Rank</strong> · Projet du module Développement Angular.
      Affiches et images : <a href="https://www.themoviedb.org" target="_blank" rel="noopener">The Movie Database (TMDB)</a>.
      Ce projet n'est ni approuvé ni certifié par TMDB.
    </footer>
  `,
  styles: `
    footer { padding: 30px var(--marge); color: var(--texte-doux); font-size: 13px; border-top: 1px solid #222; }
    a { color: var(--accent); }
  `,
})
export class PiedDePage {}
