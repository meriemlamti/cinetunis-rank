import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe personnalisé : transforme une durée en minutes en texte lisible.
 *   {{ 107 | duree }}  → "1h47"
 *   {{ 45 | duree }}   → "45 min"
 *   {{ 120 | duree }}  → "2h"
 */
@Pipe({ name: 'duree' })
export class DureePipe implements PipeTransform {
  transform(minutes: number | null | undefined): string {
    if (minutes === null || minutes === undefined || minutes <= 0) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m} min`;
    return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
  }
}
