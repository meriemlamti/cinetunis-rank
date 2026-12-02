import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EtoilesPipe } from '../../pipes/etoiles.pipe';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { Genre, TypeOeuvre } from '../../../core/models/oeuvre.model';

/** Le minimum dont la carte a besoin : fonctionne avec une Oeuvre complète ou une OeuvreFilmographie. */
export interface OeuvreCarte {
  id: number;
  titre: string;
  type: TypeOeuvre;
  annee: number;
  genre?: Genre;
  afficheUrl: string | null;
  noteMoyenne?: number | null;
}

/** Couleurs de secours quand une œuvre n'a pas d'affiche (toujours la même pour un titre donné). */
const PALETTES = [
  ['#7a2e1d', '#1a0e0a'], ['#1d4e7a', '#0a121a'], ['#6b5a1d', '#16130a'],
  ['#4a1d7a', '#110a1a'], ['#1d7a5a', '#0a1a14'], ['#7a1d4a', '#1a0a11'],
];

/**
 * Carte d'une œuvre (affiche + infos au survol).
 * Composant de présentation : il reçoit ses données par @Input (input()), il ne fait aucun appel HTTP.
 */
@Component({
  selector: 'app-carte-oeuvre',
  imports: [RouterLink, EtoilesPipe, LibellePipe],
  templateUrl: './carte-oeuvre.html',
  styleUrl: './carte-oeuvre.css',
})
export class CarteOeuvre {
  /** L'œuvre à afficher (obligatoire) */
  readonly oeuvre = input.required<OeuvreCarte>();
  /** Texte facultatif sous le titre (ex. le personnage joué) */
  readonly legende = input<string | null>(null);

  /** Fond de la carte : l'affiche, ou un dégradé calculé à partir du titre */
  protected readonly fond = computed(() => {
    const o = this.oeuvre();
    if (o.afficheUrl) return `url('${o.afficheUrl}')`;
    const somme = [...o.titre].reduce((s, c) => s + c.charCodeAt(0), 0);
    const [c1, c2] = PALETTES[somme % PALETTES.length];
    return `linear-gradient(160deg, ${c1}, ${c2})`;
  });
}
