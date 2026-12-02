import { Component, ElementRef, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CarteOeuvre, OeuvreCarte } from '../carte-oeuvre/carte-oeuvre';

/**
 * Rangée horizontale de cartes façon plateforme de streaming, avec flèches de défilement.
 * En mode « numerotee » (Top 10), un grand chiffre est affiché devant chaque affiche.
 */
@Component({
  selector: 'app-rangee-oeuvres',
  imports: [CarteOeuvre, RouterLink],
  templateUrl: './rangee-oeuvres.html',
  styleUrl: './rangee-oeuvres.css',
})
export class RangeeOeuvres {
  readonly titre = input.required<string>();
  readonly oeuvres = input.required<OeuvreCarte[]>();
  readonly numerotee = input(false);
  /** Lien « Tout voir » : route et paramètres d'URL (facultatif) */
  readonly lien = input<string | null>(null);
  readonly lienParams = input<Record<string, string>>({});

  /** Référence vers la piste qui défile (le <div #piste> du template) */
  private readonly piste = viewChild.required<ElementRef<HTMLElement>>('piste');

  protected defiler(sens: 1 | -1): void {
    const el = this.piste().nativeElement;
    el.scrollBy({ left: sens * el.clientWidth * 0.8, behavior: 'smooth' });
  }
}
