import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe personnalisé : transforme une note (0 à 5) en étoiles, arrondie à la demi-étoile.
 *   {{ 4.83 | etoiles }} → "★★★★★"
 *   {{ 3.6 | etoiles }}  → "★★★½☆"
 *   {{ null | etoiles }} → "Pas encore noté"
 */
@Pipe({ name: 'etoiles' })
export class EtoilesPipe implements PipeTransform {
  transform(note: number | null | undefined): string {
    if (note === null || note === undefined) return 'Pas encore noté';
    const arrondie = Math.round(Math.min(Math.max(note, 0), 5) * 2) / 2;
    const pleines = Math.floor(arrondie);
    const demi = arrondie % 1 !== 0;
    return '★'.repeat(pleines) + (demi ? '½' : '') + '☆'.repeat(5 - pleines - (demi ? 1 : 0));
  }
}
